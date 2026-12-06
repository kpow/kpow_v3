import type { NextFunction, Request, Response, Router } from "express";
import { pool } from "@db";

// Per-unit build progress for hardware build guides (kpow.xyz/tinyfun/build).
// Anyone can read it; only an approved admin can write. One row per board and
// unit; `state` is the guide's own JSON for that unit (ticks, meter readings,
// notes, done/skip marks), stored as-is. The table is created on first use,
// like showz: do NOT run `npm run db:push` for it.
//
//   GET /api/build-progress/:board               {units: {"1": state, ...}, updated: {"1": iso, ...}}
//   PUT /api/admin/build-progress/:board/:unit   body {state}

const BOARDS: Record<string, { units: number }> = {
  m1: { units: 20 },
};
const MAX_STATE_BYTES = 64 * 1024;

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated()) return res.status(401).json({ error: "Not authenticated" });
  if (!req.user?.approved) return res.status(403).json({ error: "Account not approved" });
  next();
}

let ready: Promise<void> | null = null;
function ensureTable(): Promise<void> {
  if (!ready) {
    ready = pool
      .query(
        `CREATE TABLE IF NOT EXISTS build_progress (
           board      varchar(32) NOT NULL,
           unit       integer     NOT NULL,
           state      jsonb       NOT NULL DEFAULT '{}'::jsonb,
           updated_at timestamptz NOT NULL DEFAULT now(),
           PRIMARY KEY (board, unit)
         )`,
      )
      .then(() => undefined)
      .catch((e) => {
        ready = null;
        throw e;
      });
  }
  return ready;
}

export function registerBuildProgressRoutes(router: Router) {
  router.get("/api/build-progress/:board", async (req, res) => {
    const board = req.params.board;
    if (!BOARDS[board]) return res.status(404).json({ error: "unknown board" });
    try {
      await ensureTable();
      const { rows } = await pool.query(
        "SELECT unit, state, updated_at FROM build_progress WHERE board = $1 ORDER BY unit",
        [board],
      );
      const units: Record<string, unknown> = {};
      const updated: Record<string, string> = {};
      for (const r of rows) {
        units[r.unit] = r.state;
        updated[r.unit] = new Date(r.updated_at).toISOString();
      }
      res.set("Cache-Control", "no-cache").json({ units, updated });
    } catch (e) {
      console.error("[build-progress] read:", e);
      res.status(503).json({ error: "build progress is not available" });
    }
  });

  router.put("/api/admin/build-progress/:board/:unit", requireAdmin, async (req, res) => {
    const board = req.params.board;
    const cfg = BOARDS[board];
    if (!cfg) return res.status(404).json({ error: "unknown board" });
    const unit = Number(req.params.unit);
    if (!Number.isInteger(unit) || unit < 1 || unit > cfg.units) return res.status(400).json({ error: "bad unit" });
    const state = req.body?.state;
    if (!state || typeof state !== "object" || Array.isArray(state)) return res.status(400).json({ error: "state must be an object" });
    const json = JSON.stringify(state);
    if (json.length > MAX_STATE_BYTES) return res.status(413).json({ error: "state too large" });
    try {
      await ensureTable();
      const { rows } = await pool.query(
        `INSERT INTO build_progress (board, unit, state, updated_at) VALUES ($1, $2, $3::jsonb, now())
         ON CONFLICT (board, unit) DO UPDATE SET state = EXCLUDED.state, updated_at = now()
         RETURNING updated_at`,
        [board, unit, json],
      );
      res.json({ ok: true, updated: new Date(rows[0].updated_at).toISOString() });
    } catch (e) {
      console.error("[build-progress] write:", e);
      res.status(500).json({ error: "save failed" });
    }
  });
}
