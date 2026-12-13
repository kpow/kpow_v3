/* vizBot family: the drawings. Comp only, but written so it ports one-to-one
   to client/src/components/vizbot/BotArt.tsx, the way vizmac-fleet/art.js
   became components/vizmac/FleetArt.tsx.

   THE FACE IS THE SYSTEM. One face function draws the new eyes (Oct 25, 3.7.39:
   real lids, brows, hearts, spirals) into any screen box. Every body below calls
   it, so one `mood` drives the hero lineup, the face, party and sleep sections,
   the guide's chooser, the voice page and the share card.

   Same drawing language as tinyfun's DeviceArt and vizMac's FleetArt:
   - flat fills, one ink colour (#0a0a0a) for every outline, 3 px on the body, 1.5-2.5 px on parts
   - a soft floor shadow (ellipse, black at 18%)
   - every part its own <g data-part>, so a page can ring it (.hl) or light it (.on)
   - the face is drawn (it is drawn on the device too: shapes, not pictures)

   VB.lcd169(o)   the 1.69. o.case: "desk" (lime dome, black base; o.plates adds the dino plates),
                  "clear" (clear printed dome lit from inside), "pendant" (black bumper, striped bail, lanyard)
   VB.lcd13(o)    the 1.3 hologram: the face floats in a glass block over the board, on a purple stand
   VB.cores3(o)   the M5Stack CoreS3 cube
   VB.stackchan(o) a CoreS3 head on the StackChan servo base. o.tilt (deg, + = nod down), o.leds
   VB.mini(o)     vizMini: Vizzy the yeti, a 128x64 one-colour OLED, 12 lights through a striped body
   VB.face(o)     the face alone in a screen box (o.w, o.h), for the face section and the OG card
   VB.sign(o)     the WLED sign the bots share (generic: not something we build)
   VB.phone(o), VB.cloud(o)   hub nodes
   VB.glyph(id)   20x16 line marks: lcd169 lcd13 cores3 stackchan mini, voice sleep party face hub up

   Face options (every body): { mood, expr, scene, say, spikes, glance, anim }
     mood:  idle | listen | talk | party | sleep | chill
     expr:  idle happy wink love shocked sad dizzy grumpy listen talk chill sleep (overrides the mood's eyes)
     scene: plasma | fire | lime | ocean | night | black   (the light show behind him)
     spikes (party): crown | ring | wave | petals ; tentacle: angle in deg or null
   Body options: { hl: [parts], on: [parts], label: "" (decorative) }                                   */

(function () {
  const INK = "#0a0a0a";
  const ACC = "#FFD23F";
  let n = 0;
  const uid = () => "vb" + ++n;
  const has = (o, p) => (o.hl || []).includes(p);
  const lit = (o, p) => (o.on || []).includes(p);
  const part = (o, p, inner) =>
    `<g class="part${has(o, p) ? " hl" : ""}${lit(o, p) ? " on" : ""}" data-part="${p}">${inner}</g>`;
  const a11y = (o, d) => (o.label === "" ? `aria-hidden="true"` : `role="img" aria-label="${o.label || d}"`);
  const r1 = (v) => Math.round(v * 100) / 100;

  /* ================================================================ the face */
  const EXPR = {
    idle: { up: 0.1, low: 0.1, brow: 3, pupil: "dot", mouth: "smile" },
    peek: { up: 0.58, low: 0.08, brow: 0, pupil: "dot", mouth: "rest", closed: ["L"], shut: "down" },
    happy: { up: 0.22, low: 0.26, brow: 6, pupil: "dot", mouth: "smile" },
    wink: { up: 0.2, low: 0.22, brow: 6, pupil: "dot", mouth: "smile", closed: ["R"], shut: "up" },
    love: { up: 0.2, low: 0.26, brow: 4, pupil: "heart", mouth: "smile" },
    shocked: { up: 0, low: 0, scale: 1.06, tall: 1.28, brow: -4, lift: 1, pupil: "pin", mouth: "o" },
    sad: { up: 0.26, tilt: 0.16, low: 0.06, brow: -16, pupil: "dot", mouth: "frown", glance: [0, 0.5] },
    dizzy: { up: 0, low: 0, brow: 4, pupil: "spiral", mouth: "squiggle" },
    grumpy: { up: 0.38, tilt: -0.17, low: 0.1, brow: 20, pupil: "dot", mouth: "flat" },
    listen: { up: 0.02, low: 0.05, scale: 1.05, tall: 1.08, brow: -3, lift: 0.8, pupil: "dot", glance: [0, -0.45], mouth: "dot" },
    talk: { up: 0.1, low: 0.1, brow: 3, pupil: "dot", mouth: "talk" },
    chill: { up: 0.47, low: 0.1, brow: 2, pupil: "dot", mouth: "smile", glance: [0, 0.3] },
    sleep: { closed: ["L", "R"], shut: "down", brow: 0, mouth: "rest" },
    blob: { up: 0.3, low: 0.06, brow: 5, pupil: "dot", mouth: null },
  };
  const MOOD_EXPR = { idle: "idle", listen: "listen", talk: "talk", party: "idle", sleep: "sleep", chill: "chill" };

  /* the two eyes, brows included. s = face size. stroke: ink outlines (colour screens) */
  function eyes(u, cx, cy, s, E, stroke) {
    const sc = E.scale || 1;
    const rx = s * 0.245 * sc, ry = s * 0.2 * sc * (E.tall || 1);
    const gap = s * 0.245 * 0.98;
    const sw = stroke ? Math.max(0.9, s * 0.026) : 0;
    const g = E.glance || [0, 0];
    let out = "";
    [-1, 1].forEach((side) => {
      const ex = cx + side * gap, ey = cy;
      const L = side < 0 ? "L" : "R";
      // brow (white bar, inner end lower when the angle is positive)
      if (E.brow !== null && E.brow !== undefined) {
        const by = ey - ry - s * 0.08 - (E.lift || 0) * s * 0.05;
        const bl = rx * 1.15, th = Math.max(1.4, s * 0.034);
        out += `<rect x="${r1(ex - bl / 2)}" y="${r1(by - th / 2)}" width="${r1(bl)}" height="${r1(th)}" rx="${r1(th / 2)}" fill="#fff"${sw ? ` stroke="${INK}" stroke-width="${r1(sw)}"` : ""} transform="rotate(${-side * E.brow} ${r1(ex)} ${r1(by)})"/>`;
      }
      if (E.closed && E.closed.includes(L)) {
        const d = E.shut === "down"
          ? `M${r1(ex - rx * 0.72)} ${r1(ey)}Q${r1(ex)} ${r1(ey + ry * 0.85)} ${r1(ex + rx * 0.72)} ${r1(ey)}`
          : `M${r1(ex - rx * 0.78)} ${r1(ey + ry * 0.3)}Q${r1(ex)} ${r1(ey - ry * 0.6)} ${r1(ex + rx * 0.78)} ${r1(ey + ry * 0.3)}`;
        if (sw) out += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(s * 0.07 + sw * 2)}" stroke-linecap="round"/>`;
        out += `<path d="${d}" fill="none" stroke="#fff" stroke-width="${r1(s * 0.07)}" stroke-linecap="round"/>`;
        return;
      }
      // lids: a band clip. Top edge can tilt (outer side lower when tilt > 0), bottom edge curves up (cheeks)
      const up = E.up || 0, t = E.tilt || 0, low = E.low || 0;
      const fOuter = up + t, fInner = up - t;
      const fLeftX = side < 0 ? fOuter : fInner, fRightX = side < 0 ? fInner : fOuter;
      const top = (f) => (f <= 0.001 ? ey - ry - sw - 2 : ey - ry + 2 * ry * f);
      const yL = top(fLeftX), yR = top(fRightX);
      const m = (yR - yL) / (2 * rx);
      const yb = low <= 0.001 ? ey + ry + sw + 2 : ey + ry - 2 * ry * low * 0.5;
      const ybc = low <= 0.001 ? yb : ey + ry - 2 * ry * low;
      const qc = 2 * ybc - yb;
      const lid = `M${r1(ex - rx - 4)} ${r1(yL - 4 * m)}L${r1(ex + rx + 4)} ${r1(yR + 4 * m)}L${r1(ex + rx + 4)} ${r1(yb)}Q${r1(ex)} ${r1(qc)} ${r1(ex - rx - 4)} ${r1(yb)}Z`;
      const cl = `${u}${L}`;
      let pupil = "";
      const px = ex + g[0] * rx * 0.42, py = ey + g[1] * ry * 0.4 + Math.max(0, up) * ry * 0.45;
      if (E.pupil === "dot") pupil = `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(rx * 0.29)}" fill="${INK}"/>`;
      if (E.pupil === "pin") pupil = `<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(rx * 0.1)}" fill="${INK}"/>`;
      if (E.pupil === "heart") {
        const k = rx * 0.06;
        pupil = `<path transform="translate(${r1(px)} ${r1(py + rx * 0.05)}) scale(${r1(k)})" d="M0 6C-3-1-12-2-12-8.5-12-13-8-15.5-5-15.5-2.5-15.5-.8-14 0-12.5.8-14 2.5-15.5 5-15.5 8-15.5 12-13 12-8.5 12-2-3-1 0 6Z" fill="${INK}"/>`;
      }
      if (E.pupil === "spiral") {
        let d = "";
        for (let i = 0; i <= 60; i++) {
          const a = i * 0.32, rr = (i / 60) * rx * 0.72;
          d += (i ? "L" : "M") + r1(ex + Math.cos(a) * rr * side) + " " + r1(ey + Math.sin(a) * rr * (ry / rx));
        }
        pupil = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(rx * 0.12)}" stroke-linecap="round"/>`;
      }
      const hasLid = up > 0.001 || low > 0.001 || Math.abs(t) > 0.001;
      out += `<clipPath id="${cl}l"><path d="${lid}"/></clipPath><clipPath id="${cl}e"><ellipse cx="${r1(ex)}" cy="${r1(ey)}" rx="${r1(rx)}" ry="${r1(ry)}"/></clipPath>
<g clip-path="url(#${cl}l)"><ellipse cx="${r1(ex)}" cy="${r1(ey)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="#fff"${sw ? ` stroke="${INK}" stroke-width="${r1(sw * 2)}"` : ""}/><g clip-path="url(#${cl}e)">${pupil}${hasLid && sw ? `<path d="${lid}" fill="none" stroke="${INK}" stroke-width="${r1(sw * 2)}"/>` : ""}</g></g>`;
    });
    return out;
  }

  function mouth(cx, my, s, kind, stroke) {
    if (!kind) return "";
    const w = s * 0.085, th = Math.max(1.2, s * 0.032);
    const line = (d, wd) => (stroke ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1((wd || th) + s * 0.04)}" stroke-linecap="round" stroke-linejoin="round"/>` : "") +
      `<path d="${d}" fill="none" stroke="#fff" stroke-width="${r1(wd || th)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (kind === "smile") return line(`M${r1(cx - w)} ${r1(my)}Q${r1(cx)} ${r1(my + w * 0.9)} ${r1(cx + w)} ${r1(my)}`);
    if (kind === "frown") return line(`M${r1(cx - w * 0.8)} ${r1(my + w * 0.45)}Q${r1(cx)} ${r1(my - w * 0.55)} ${r1(cx + w * 0.8)} ${r1(my + w * 0.45)}`);
    if (kind === "flat") return line(`M${r1(cx - w * 0.7)} ${r1(my + w * 0.2)}L${r1(cx + w * 0.7)} ${r1(my + w * 0.05)}`);
    if (kind === "rest") return line(`M${r1(cx - w * 0.45)} ${r1(my + w * 0.2)}L${r1(cx + w * 0.45)} ${r1(my + w * 0.2)}`);
    if (kind === "squiggle") {
      let d = `M${r1(cx - w * 0.9)} ${r1(my)}`;
      for (let i = 1; i <= 6; i++) d += `L${r1(cx - w * 0.9 + (i * w * 1.8) / 6)} ${r1(my + (i % 2 ? -w * 0.35 : w * 0.15))}`;
      return line(d, th * 0.85);
    }
    if (kind === "o" || kind === "dot") {
      const rr = kind === "o" ? s * 0.055 : s * 0.032;
      return `<circle cx="${r1(cx)}" cy="${r1(my + rr * 0.6)}" r="${r1(rr)}" fill="${INK}" stroke="#fff" stroke-width="${r1(th * 0.85)}"/>`;
    }
    if (kind === "talk")
      return `<g class="vb-talk" style="transform-origin:${r1(cx)}px ${r1(my + w * 0.2)}px"><ellipse cx="${r1(cx)}" cy="${r1(my + w * 0.25)}" rx="${r1(w * 0.95)}" ry="${r1(w * 0.72)}" fill="#3b0d0d" stroke="#fff" stroke-width="${r1(th * 0.85)}"/><ellipse cx="${r1(cx)}" cy="${r1(my + w * 0.55)}" rx="${r1(w * 0.4)}" ry="${r1(w * 0.18)}" fill="#f87171"/></g>`;
    return "";
  }

  /* the light show behind him: chunky pixels, like the real panel */
  const SCENES = {
    plasma: (x, y) => [250 + 70 * Math.sin(6 * x + 2 * y) + 40 * Math.cos(5 * y - 3 * x), 88, 44 + 14 * Math.sin(7 * x * y + 1)],
    fire: (x, y) => [8 + 34 * (0.5 + 0.5 * Math.sin(5 * x + 4 * y)), 95, 38 + 16 * Math.cos(6 * y - 2 * x)],
    lime: (x, y) => [((Math.abs(x - 0.5) + Math.abs(y - 0.45)) * 560 + 70) % 360, 90, 52],
    ocean: (x, y) => [196 + 40 * Math.sin(5 * x + 3 * y), 85, 40 + 12 * Math.cos(4 * y + x)],
  };
  function scene(name, X, Y, W, H, cols) {
    if (name === "black") return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000"/>`;
    if (name === "white") return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#f4f4f0"/>`;
    if (name === "night") {
      let st = "";
      [[0.18, 0.14], [0.78, 0.1], [0.62, 0.26], [0.3, 0.82], [0.86, 0.7], [0.1, 0.55]].forEach(([a, b], i) => {
        st += `<circle cx="${r1(X + a * W)}" cy="${r1(Y + b * H)}" r="${r1(W * (i % 2 ? 0.008 : 0.012))}" fill="#c7d2fe" opacity=".7"/>`;
      });
      return `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#0a0f2a"/>${st}`;
    }
    const f = SCENES[name] || SCENES.plasma;
    const c = cols || 8, cw = W / c, rows = Math.ceil(H / cw);
    let out = "";
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < c; i++) {
        const [h, s, l] = f(i / (c - 1), j / Math.max(1, rows - 1));
        out += `<rect x="${r1(X + i * cw)}" y="${r1(Y + j * cw)}" width="${r1(cw + 0.4)}" height="${r1(cw + 0.4)}" fill="hsl(${Math.round(((h % 360) + 360) % 360)} ${s}% ${Math.round(l)}%)"/>`;
      }
    return out;
  }

  /* party mode: the ferrofluid blob in a corner */
  function blob(u, cx, cy, R, o, fill) {
    const spikes = o.spikes || "crown";
    let sp = "";
    const tri = (a, len, wdeg) => {
      const rad = (d) => (d * Math.PI) / 180;
      const b1 = [cx + Math.cos(rad(a - wdeg)) * R * 0.86, cy + Math.sin(rad(a - wdeg)) * R * 0.86];
      const b2 = [cx + Math.cos(rad(a + wdeg)) * R * 0.86, cy + Math.sin(rad(a + wdeg)) * R * 0.86];
      const tp = [cx + Math.cos(rad(a)) * R * len, cy + Math.sin(rad(a)) * R * len];
      return `<path d="M${r1(b1[0])} ${r1(b1[1])}L${r1(tp[0])} ${r1(tp[1])}L${r1(b2[0])} ${r1(b2[1])}Z" fill="${fill}"/>`;
    };
    if (spikes === "crown") [-160, -138, -116, -94, -72, -50, -28].forEach((a, i) => (sp += tri(a, i % 2 ? 1.42 : 1.62, 7)));
    if (spikes === "ring") for (let a = 0; a < 360; a += 24) sp += tri(a, 1.4, 6);
    if (spikes === "wave") for (let a = -180; a <= 0; a += 15) sp += tri(a, 1.18 + 0.2 * Math.sin(a / 12), 5);
    if (spikes === "petals")
      for (let a = -170; a <= -10; a += 32) {
        const rad = (a * Math.PI) / 180;
        sp += `<ellipse cx="${r1(cx + Math.cos(rad) * R * 1.12)}" cy="${r1(cy + Math.sin(rad) * R * 1.12)}" rx="${r1(R * 0.3)}" ry="${r1(R * 0.16)}" fill="${fill}" transform="rotate(${a} ${r1(cx + Math.cos(rad) * R * 1.12)} ${r1(cy + Math.sin(rad) * R * 1.12)})"/>`;
      }
    let ten = "";
    if (o.tentacle !== null && o.tentacle !== undefined) {
      const a = (o.tentacle * Math.PI) / 180;
      const ex = cx + Math.cos(a) * R * 2.3, ey = cy + Math.sin(a) * R * 2.3;
      const mx = cx + Math.cos(a + 0.35) * R * 1.5, my = cy + Math.sin(a + 0.35) * R * 1.5;
      ten = `<path d="M${r1(cx)} ${r1(cy)}Q${r1(mx)} ${r1(my)} ${r1(ex)} ${r1(ey)}" fill="none" stroke="${fill}" stroke-width="${r1(R * 0.24)}" stroke-linecap="round"/><circle cx="${r1(ex)}" cy="${r1(ey)}" r="${r1(R * 0.18)}" fill="${fill}"/>`;
    }
    const body = `M${r1(cx - R)} ${r1(cy)}C${r1(cx - R)} ${r1(cy - R * 1.1)} ${r1(cx + R)} ${r1(cy - R * 1.16)} ${r1(cx + R * 1.03)} ${r1(cy - R * 0.04)}C${r1(cx + R * 1.05)} ${r1(cy + R * 0.86)} ${r1(cx - R * 0.96)} ${r1(cy + R * 0.92)} ${r1(cx - R)} ${r1(cy)}Z`;
    const shine = fill === "#050505" ? `<path d="M${r1(cx - R * 0.62)} ${r1(cy - R * 0.38)}Q${r1(cx - R * 0.3)} ${r1(cy - R * 0.82)} ${r1(cx + R * 0.15)} ${r1(cy - R * 0.8)}" fill="none" stroke="#fff" stroke-width="${r1(R * 0.09)}" stroke-linecap="round" opacity=".55"/>` : "";
    return `<g class="vb-blob"><ellipse cx="${r1(cx + R * 0.1)}" cy="${r1(cy + R * 0.95)}" rx="${r1(R * 0.9)}" ry="${r1(R * 0.16)}" fill="#000" opacity=".35"/>${ten}${sp}<path d="${body}" fill="${fill}"/>${shine}${eyes(u + "b", cx + R * 0.12, cy - R * 0.02, R * 1.45, EXPR.blob, false)}${o.mood === "talk" ? "" : ""}</g>`;
  }

  /* bubble */
  function bubble(X, Y, W, H, text) {
    const fs = Math.max(7, Math.min(14, H * 0.105));
    const tw = Math.min(W - 6, text.length * fs * 0.52 + fs * 1.3);
    const bh = fs * 1.85, bx = X + (W - tw) / 2, by = Y + H - bh - H * 0.06;
    return `<g class="vb-bubble"><path d="M${r1(X + W / 2 - fs * 0.5)} ${r1(by + 0.5)}L${r1(X + W / 2)} ${r1(by - fs * 0.55)}L${r1(X + W / 2 + fs * 0.5)} ${r1(by + 0.5)}Z" fill="#fff" stroke="${INK}" stroke-width="1"/><rect x="${r1(bx)}" y="${r1(by)}" width="${r1(tw)}" height="${r1(bh)}" rx="${r1(fs * 0.5)}" fill="#fff" stroke="${INK}" stroke-width="1"/><rect x="${r1(X + W / 2 - fs * 0.45)}" y="${r1(by + 0.6)}" width="${r1(fs * 0.9)}" height="1.6" fill="#fff"/><text x="${r1(X + W / 2)}" y="${r1(by + bh * 0.68)}" text-anchor="middle" font-family="Roboto, sans-serif" font-weight="700" font-size="${r1(fs)}" fill="${INK}">${text}</text></g>`;
  }

  /* everything inside a screen box: scene, face or blob, bubble, Zzz */
  function screenContent(o, u, X, Y, W, H, mono) {
    const mood = o.mood || "idle";
    const E = EXPR[o.expr || MOOD_EXPR[mood] || "idle"];
    const party = mood === "party";
    let sc = o.scene || (mono ? "black" : "plasma");
    if (mood === "sleep") sc = mono ? "black" : "night";
    if (party && mono) sc = "white";
    if (party && !mono && !o.scene) sc = "fire";
    const cols = W > H * 1.6 ? 12 : W > H * 1.2 ? 10 : 8;
    let out = scene(sc, X, Y, W, H, cols);
    const stroke = !mono && sc !== "black" && sc !== "night";
    if (party) {
      const R = Math.min(W, H) * (o.swell ? 0.3 : 0.25);
      const bx = X + W * (W > H ? 0.25 : 0.32), by = Y + H * 0.68;
      out += blob(u, bx, by, R, o, mono ? "#050505" : "#050505");
      if (o.say) out += bubble(X, Y - H * 0.6, W, H, o.say);
    } else {
      const s = Math.min(W * 0.8, H * (mono ? 1.05 : 0.86));
      const say = o.say !== undefined ? o.say : mood === "listen" ? "Listening..." : mood === "talk" ? "Hi! I'm vizBot!" : "";
      const showSay = say && !mono && H > 40;
      const cx = X + W / 2, cy = Y + H * (showSay ? 0.36 : mono ? 0.46 : 0.43);
      const anim = o.anim === false ? "" : mood === "idle" || mood === "talk" ? " vb-blink" : mood === "listen" ? " vb-perk" : "";
      out += `<g class="vb-eyes${anim}" style="transform-origin:${r1(cx)}px ${r1(cy)}px">${eyes(u, cx, cy, s, E, stroke)}</g>`;
      const ry = s * 0.2 * (E.scale || 1) * (E.tall || 1);
      out += mouth(cx, cy + ry + s * 0.11, s, E.mouth, stroke);
      if (mono && mood === "idle") {
        [[0.12, 0.2], [0.85, 0.3], [0.2, 0.78], [0.9, 0.82], [0.7, 0.12]].forEach(([a, b]) => (out += `<rect x="${r1(X + a * W)}" y="${r1(Y + b * H)}" width="1.4" height="1.4" fill="#fff"/>`));
      }
      if (mood === "sleep") {
        const zx = cx + s * 0.36, zy = cy - s * 0.28;
        out += `<g class="vb-zzz" font-family="Slackey, sans-serif" fill="${mono ? "#fff" : "#c7d2fe"}"><text x="${r1(zx)}" y="${r1(zy)}" font-size="${r1(s * 0.2)}">Z</text><text x="${r1(zx + s * 0.16)}" y="${r1(zy - s * 0.16)}" font-size="${r1(s * 0.14)}">z</text></g>`;
      }
      if (showSay) out += bubble(X, Y, W, H, say);
    }
    if (mood === "sleep" && !mono) out += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" opacity=".22"/>`;
    if (mood === "sleep" && mono) out += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#000" opacity=".35"/>`;
    return out;
  }

  /* a screen: clip + content + glass sheen + its part ring */
  function screen(o, u, X, Y, W, H, rx, mono, ringPad) {
    const p = ringPad === undefined ? 5 : ringPad;
    return part(o, "screen", `<rect class="ring" x="${r1(X - p)}" y="${r1(Y - p)}" width="${r1(W + 2 * p)}" height="${r1(H + 2 * p)}" rx="${r1(rx + p)}"/>
<clipPath id="${u}s"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${rx}"/></clipPath>
<g clip-path="url(#${u}s)">${screenContent(o, u, X, Y, W, H, mono)}<path d="M${X} ${r1(Y + H * 0.55)}L${r1(X + W)} ${r1(Y + H * 0.12)}V${Y}H${X}Z" fill="#fff" opacity=".05"/></g>`);
  }

  /* ================================================================ the 1.69 */
  function lcd169(o = {}) {
    const u = uid();
    const kase = o.case || "desk";
    const glow = o.glow || "#7CFF6B";
    const asleep = o.mood === "sleep";
    const sx = 58, sy = 58, sw = 84, sh = 98;
    if (kase === "pendant") {
      return `<svg class="vb-dev" viewBox="0 0 200 250" ${a11y(o, "The 1.69 as a pendant: a small rounded screen in a black bumper with a striped bail, on a lanyard")}>
<defs><pattern id="${u}st" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="6" fill="#E8F23A"/><rect y="6" width="12" height="6" fill="#1b1d21"/></pattern>
<radialGradient id="${u}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".5"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="100" cy="238" rx="62" ry="5" fill="#000" opacity=".18"/>
<path d="M70 -4L92 30M130 -4L108 30" stroke="#2b2d33" stroke-width="3" stroke-linecap="round"/>
${part(o, "glow", `<ellipse class="ring" cx="100" cy="128" rx="84" ry="92"/><ellipse cx="100" cy="128" rx="82" ry="90" fill="url(#${u}g)" opacity="${asleep ? 0 : 1}"/>`)}
${part(o, "bail", `<rect class="ring" x="80" y="18" width="40" height="44" rx="10"/><path d="M86 56L90 26Q91 22 95 22H105Q109 22 110 26L114 56Z" fill="url(#${u}st)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`)}
<rect x="44" y="56" width="124" height="148" rx="38" fill="#0d0e10" stroke="${INK}" stroke-width="3"/>
<rect x="38" y="50" width="124" height="148" rx="38" fill="#26282d" stroke="${INK}" stroke-width="3"/>
<rect x="44" y="56" width="112" height="136" rx="33" fill="none" stroke="#3a3d44" stroke-width="2"/>
<rect x="${sx - 7}" y="${sy + 2}" width="${sw + 14}" height="${sh + 14}" rx="24" fill="#050506" stroke="${INK}" stroke-width="1.5"/>
${screen(o, u, sx, sy + 9, sw, sh, 17, false)}
${part(o, "pwr", `<rect class="ring" x="157" y="92" width="16" height="30" rx="6"/><rect x="160" y="98" width="6" height="18" rx="2" fill="#3a3d44" stroke="${INK}" stroke-width="1.5"/>`)}
</svg>`;
    }
    const clear = kase === "clear";
    const shell = "M30 214V112C30 50 62 18 100 18C138 18 170 50 170 112V214Z";
    const lime = { fill: "#A4D932", deep: "#7DB51F", hi: "#C6EC6A" };
    let plates = "";
    if (o.plates && !clear) {
      [-62, -40, -20, 0, 20, 40, 62].forEach((deg) => {
        const a = (deg * Math.PI) / 180;
        const cx = 100 + 69 * Math.sin(a), cy = 112 - 93 * Math.cos(a);
        const rot = (Math.atan2(Math.sin(a) * 94, Math.cos(a) * 70) * 180) / Math.PI;
        const k = 1 - Math.abs(deg) / 150;
        plates += `<path d="M${r1(cx - 14 * k)} ${r1(cy + 4)}Q${r1(cx - 3)} ${r1(cy - 18 * k)} ${r1(cx)} ${r1(cy - 22 * k)}Q${r1(cx + 3)} ${r1(cy - 18 * k)} ${r1(cx + 14 * k)} ${r1(cy + 4)}Z" fill="${lime.deep}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" transform="rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})"/>`;
      });
    }
    return `<svg class="vb-dev" viewBox="0 0 200 250" ${a11y(o, clear ? "The 1.69 in a clear printed dome, lit from inside, his face on a small screen near the top" : "The 1.69 on the desk: a lime-green dome with a small screen near the top and a black base")}>
<defs>
  <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lime.hi}"/><stop offset=".45" stop-color="${lime.fill}"/><stop offset="1" stop-color="${lime.deep}"/></linearGradient>
  <radialGradient id="${u}g" cx=".5" cy=".7" r=".62"><stop offset="0" stop-color="${glow}" stop-opacity=".95"/><stop offset=".55" stop-color="${glow}" stop-opacity=".45"/><stop offset="1" stop-color="${glow}" stop-opacity=".08"/></radialGradient>
  <pattern id="${u}t" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(70)"><path d="M0 0V6" stroke="#fff" stroke-width="1.2" opacity=".35"/></pattern>
  <clipPath id="${u}c"><path d="${shell}"/></clipPath>
</defs>
<ellipse cx="100" cy="240" rx="80" ry="6" fill="#000" opacity=".18"/>
${plates}
<path d="${shell}" transform="translate(5 5)" fill="${clear ? "#20242b" : lime.deep}" stroke="${INK}" stroke-width="3"/>
<path d="${shell}" fill="${clear ? "#cfe3ea" : `url(#${u}b)`}" ${clear ? 'fill-opacity=".22"' : ""} stroke="${INK}" stroke-width="3"/>
${part(o, "leds", `<path class="ring" d="M40 206V116C40 60 68 30 100 30C132 30 160 60 160 116V206Z"/><g clip-path="url(#${u}c)"><rect x="30" y="18" width="140" height="200" fill="url(#${u}g)" opacity="${asleep ? 0.12 : clear ? 1 : 0}"/>${clear ? `<rect x="30" y="18" width="140" height="200" fill="url(#${u}t)"/>` : ""}</g>`)}
${clear ? "" : `<path d="M44 92C48 58 70 34 96 30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/>`}
<rect x="${sx - 8}" y="${sy - 8}" width="${sw + 16}" height="${sh + 16}" rx="24" fill="#0b0b0d" stroke="${INK}" stroke-width="2.5"/>
${screen(o, u, sx, sy, sw, sh, 17, false)}
${part(o, "base", `<rect class="ring" x="22" y="198" width="156" height="40" rx="12"/><rect x="26" y="202" width="148" height="32" rx="9" fill="${clear ? glow : "#17181b"}" ${clear ? `fill-opacity="${asleep ? 0.15 : 0.75}"` : ""} stroke="${INK}" stroke-width="3"/><path d="M100 203V233" stroke="${clear ? "#fff" : "#2d2f34"}" stroke-width="1.5" opacity=".6"/>`)}
</svg>`;
  }

  /* ================================================================ the 1.3 hologram */
  function lcd13(o = {}) {
    const u = uid();
    return `<svg class="vb-dev" viewBox="0 0 200 250" ${a11y(o, "The 1.3 hologram: his face floats in a clear glass block above a grey box, on a purple stand")}>
<defs>
  <linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b7cf0"/><stop offset="1" stop-color="#6a45d6"/></linearGradient>
  <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6e4ea"/><stop offset="1" stop-color="#b7b3bf"/></linearGradient>
  <linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#cfe9ff" stop-opacity=".35"/></linearGradient>
</defs>
<ellipse cx="100" cy="240" rx="80" ry="6" fill="#000" opacity=".18"/>
${part(o, "stand", `<rect class="ring" x="18" y="190" width="164" height="50" rx="10"/><path d="M40 196H160L176 218V232H24V218Z" fill="url(#${u}p)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M24 218H176" stroke="${INK}" stroke-width="2"/>`)}
${part(o, "board", `<rect class="ring" x="40" y="138" width="120" height="64" rx="12"/><rect x="50" y="148" width="108" height="50" rx="9" fill="#77737f" stroke="${INK}" stroke-width="3"/><rect x="44" y="142" width="108" height="50" rx="9" fill="url(#${u}g)" stroke="${INK}" stroke-width="3"/><path d="M48 164H148" stroke="#8d8996" stroke-width="1.5"/>`)}
<rect x="54" y="112" width="92" height="34" rx="4" fill="url(#${u}p)" stroke="${INK}" stroke-width="2.5"/>
${part(o, "cube", `<rect class="ring" x="44" y="14" width="112" height="132" rx="8"/>
<rect x="50" y="20" width="100" height="120" rx="4" fill="#cfe9ff" fill-opacity=".16" stroke="${INK}" stroke-width="2.5"/>
${screen(o, u, 56, 26, 88, 88, 3, false, 3)}
<rect x="50" y="20" width="100" height="120" rx="4" fill="url(#${u}f)"/>
<path d="M56 134L144 34M72 138L146 54" stroke="#fff" stroke-width="1.5" opacity=".3"/>
<path d="M50 24H150" stroke="#fff" stroke-width="2" opacity=".5"/>`)}
</svg>`;
  }

  /* ================================================================ the CoreS3 (head drawn once, reused by StackChan) */
  function cubeHead(o, u, x, y) {
    // a 180 x 172 cube front: light grey shell, black glass, 320x240 screen, the touch circle under it
    return `${part(o, "back", `<rect class="ring" x="${x + 6}" y="${y - 10}" width="184" height="176" rx="26"/><rect x="${x + 10}" y="${y - 6}" width="176" height="168" rx="22" fill="#8f8b84" stroke="${INK}" stroke-width="3"/>`)}
<rect x="${x}" y="${y}" width="180" height="172" rx="22" fill="url(#${u}k)" stroke="${INK}" stroke-width="3"/>
${part(o, "top", `<rect class="ring" x="${x - 4}" y="${y - 5}" width="188" height="22" rx="10"/><path d="M${x + 22} ${y + 6}H${x + 158}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`)}
${part(o, "front", `<rect class="ring" x="${x + 4}" y="${y + 4}" width="172" height="164" rx="18"/><rect x="${x + 10}" y="${y + 10}" width="160" height="152" rx="14" fill="#121316" stroke="${INK}" stroke-width="1.5"/>`)}
${screen(o, u, x + 22, y + 20, 136, 102, 3, false, 4)}
${part(o, "cam", `<circle class="ring" cx="${x + 90}" cy="${y + 143}" r="13"/><circle cx="${x + 90}" cy="${y + 143}" r="7.5" fill="none" stroke="#4b4f57" stroke-width="2"/><circle cx="${x + 90}" cy="${y + 143}" r="2.6" fill="#2c3038"/>`)}`;
  }
  const cubeDefs = (u) => `<linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f2ee"/><stop offset=".6" stop-color="#e0ddd6"/><stop offset="1" stop-color="#c9c5bd"/></linearGradient>`;

  function cores3(o = {}) {
    const u = uid();
    return `<svg class="vb-dev" viewBox="0 0 220 214" ${a11y(o, "The M5Stack CoreS3: a light grey cube with a wide touch screen on its front")}>
<defs>${cubeDefs(u)}</defs>
<ellipse cx="110" cy="204" rx="92" ry="6" fill="#000" opacity=".18"/>
${cubeHead(o, u, 16, 22)}
</svg>`;
  }

  /* ================================================================ StackChan */
  function stackchan(o = {}) {
    const u = uid();
    const tilt = o.tilt || 0, pan = o.pan || 0;
    const asleep = o.mood === "sleep";
    const leds = o.leds === "off" || asleep ? "off" : o.leds || "rainbow";
    const COLS = ["#FF5A5F", "#FF9A3C", "#FFD23F", "#3DDC84", "#3FD8FF", "#7AA2FF", "#B967FF"];
    let dots = "";
    for (let i = 0; i < 12; i++) {
      const c = leds === "off" ? "#2a2c31" : leds === "rainbow" ? COLS[i % COLS.length] : leds;
      dots += `<circle cx="${62 + i * 9.6}" cy="236" r="3" fill="${c}"${leds === "off" ? "" : ` stroke="${INK}" stroke-width=".8"`}/>`;
    }
    return `<svg class="vb-dev" viewBox="0 0 236 290" ${a11y(o, "StackChan: a CoreS3 cube as his head, on a dark grey robot base with a row of lights. His head turns and nods")}>
<defs>${cubeDefs(u)}<radialGradient id="${u}l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="118" cy="280" rx="96" ry="6" fill="#000" opacity=".18"/>
${part(o, "base", `<rect class="ring" x="22" y="196" width="192" height="80" rx="14"/>
<path d="M44 218H192L204 262Q205 270 197 270H150Q144 270 142 264L138 254H98L94 264Q92 270 86 270H39Q31 270 32 262Z" fill="#2c2e33" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M40 214H196L190 246H46Z" fill="#45484e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="62" cy="258" r="5.5" fill="#1b1c20" stroke="${INK}" stroke-width="1.5"/><circle cx="174" cy="258" r="5.5" fill="#1b1c20" stroke="${INK}" stroke-width="1.5"/>`)}
${part(o, "leds", `<rect class="ring" x="52" y="228" width="132" height="16" rx="8"/>${dots}`)}
<ellipse cx="118" cy="212" rx="64" ry="9" fill="#5a5d63" stroke="${INK}" stroke-width="2.5"/>
<g class="vb-head" style="transform-origin:118px 206px;transform:translate(${pan * 9}px, ${tilt * 0.9}px) scaleY(${1 - Math.abs(tilt) * 0.004}) rotate(${pan * 2}deg)">
${cubeHead(o, u, 28, 28)}
</g>
</svg>`;
  }

  /* ================================================================ vizMini (Vizzy) */
  function mini(o = {}) {
    const u = uid();
    const lights = o.lights || "#C084FC";
    const asleep = o.mood === "sleep";
    const body = "M44 186C30 150 28 98 50 72C66 52 134 52 150 72C172 98 170 150 156 186C146 200 54 200 44 186Z";
    return `<svg class="vb-dev" viewBox="0 0 200 236" ${a11y(o, "vizMini: a small yeti with two horns and two feet, a black-and-white screen for a face, and lights glowing through his striped body")}>
<defs>
  <clipPath id="${u}c"><path d="${body}"/></clipPath>
  <radialGradient id="${u}g" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="${lights}" stop-opacity=".95"/><stop offset="1" stop-color="${lights}" stop-opacity=".35"/></radialGradient>
  <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8dadf"/><stop offset="1" stop-color="#8e9198"/></linearGradient>
</defs>
<ellipse cx="100" cy="228" rx="64" ry="5" fill="#000" opacity=".18"/>
<rect x="64" y="186" width="28" height="34" rx="9" fill="url(#${u}h)" stroke="${INK}" stroke-width="2.5"/>
<rect x="108" y="186" width="28" height="34" rx="9" fill="url(#${u}h)" stroke="${INK}" stroke-width="2.5"/>
<path d="M58 70C48 58 44 40 50 24C58 40 68 52 78 58Z" fill="url(#${u}h)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M142 70C152 58 156 40 150 24C142 40 132 52 122 58Z" fill="url(#${u}h)" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M38 150Q22 162 30 178Q40 176 46 164Z" fill="#E8F23A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M162 150Q178 162 170 178Q160 176 154 164Z" fill="#E8F23A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
${part(o, "button", `<rect class="ring" x="86" y="34" width="28" height="24" rx="7"/><rect x="92" y="40" width="16" height="14" rx="3" fill="#ffb23f" stroke="${INK}" stroke-width="2"/>`)}
<path d="${body}" fill="#E8F23A" stroke="${INK}" stroke-width="3"/>
${part(o, "lights", `<path class="ring" d="M50 180C38 150 36 102 56 80C70 64 130 64 144 80C164 102 162 150 150 180Z"/>
<g clip-path="url(#${u}c)">${[60, 104, 150].map((y) => `<rect x="20" y="${y}" width="160" height="22" fill="url(#${u}g)" opacity="${asleep ? 0.18 : 0.9}"/><rect x="20" y="${y}" width="160" height="22" fill="#fff" opacity=".12"/>`).join("")}</g>`)}
<path d="${body}" fill="none" stroke="${INK}" stroke-width="3"/>
<rect x="52" y="78" width="96" height="62" rx="14" fill="#c9ccd3" stroke="${INK}" stroke-width="2.5"/>
<rect x="57" y="83" width="86" height="52" rx="10" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>
<rect x="60" y="86" width="80" height="46" rx="5" fill="#000" stroke="${INK}" stroke-width="1.5"/>
${screen(o, u, 64, 90, 72, 38, 2, true, 6)}
</svg>`;
  }

  /* ================================================================ the face alone */
  function face(o = {}) {
    const u = uid();
    const W = o.w || 240, H = o.h || 280;
    return `<svg class="vb-face" viewBox="0 0 ${W} ${H}" ${a11y(o, "vizBot's face")}>${screenContent(o, u, 0, 0, W, H, !!o.mono)}</svg>`;
  }

  /* ================================================================ hub nodes */
  const SPR = {
    ghost: ["..####..", ".######.", "##.##.##", "##.##.##", "########", "########", "########", "#.#..#.#"],
    flame: ["...#....", "...##...", "..###...", "..####..", ".#####..", ".######.", "########", ".######."],
  };
  function sign(o = {}) {
    let d = "";
    const put = (spr, ox, col) =>
      spr.forEach((row, y) => [...row].forEach((c, x) => {
        if (c === "#") d += `<rect x="${10 + (ox + x) * 5}" y="${10 + y * 5}" width="4.2" height="4.2" rx="1" fill="${typeof col === "function" ? col(x, y) : col}"/>`;
      }));
    for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) d += `<rect x="${10 + x * 5}" y="${10 + y * 5}" width="4.2" height="4.2" rx="1" fill="#16181c"/>`;
    put(SPR.ghost, 2, (x, y) => (x < 4 ? "#f3f4f6" : "#ff8a3c"));
    put(SPR.flame, 13, (x, y) => (y < 3 ? "#ff3b3b" : y < 6 ? "#ffb02e" : "#ff3b3b"));
    put(SPR.flame, 23, "#b9f227");
    return `<svg class="vb-dev" viewBox="0 0 180 64" ${a11y(o, "A WLED sign: a long LED matrix showing pixel sprites")}>
<ellipse cx="90" cy="58" rx="80" ry="4" fill="#000" opacity=".18"/>
<rect x="4" y="4" width="172" height="48" rx="6" fill="#0b0c0f" stroke="${INK}" stroke-width="2.5"/>${d}</svg>`;
  }
  function phone(o = {}) {
    return `<svg class="vb-dev" viewBox="0 0 90 160" ${a11y(o, "A phone showing his web page")}>
<ellipse cx="45" cy="154" rx="34" ry="4" fill="#000" opacity=".18"/>
<rect x="9" y="6" width="74" height="142" rx="14" fill="#1b1d21" stroke="${INK}" stroke-width="3"/>
<rect x="6" y="3" width="74" height="142" rx="14" fill="#26282d" stroke="${INK}" stroke-width="3"/>
<rect x="12" y="10" width="62" height="128" rx="9" fill="#f6f7f9"/>
<rect x="33" y="13" width="20" height="5" rx="2.5" fill="#26282d"/>
<rect x="18" y="26" width="34" height="6" rx="3" fill="${INK}"/>
<rect x="18" y="38" width="50" height="22" rx="5" fill="${ACC}" stroke="${INK}" stroke-width="1.2"/>
<circle cx="31" cy="49" r="4" fill="#fff" stroke="${INK}" stroke-width="1"/><circle cx="40" cy="49" r="4" fill="#fff" stroke="${INK}" stroke-width="1"/>
${[66, 84, 102, 120].map((y) => `<rect x="18" y="${y}" width="50" height="13" rx="4" fill="#fff" stroke="#d1d5db"/><rect x="23" y="${y + 5}" width="${20 + (y % 3) * 6}" height="3" rx="1.5" fill="#9ca3af"/>`).join("")}
</svg>`;
  }
  function cloud(o = {}) {
    return `<svg class="vb-dev" viewBox="0 0 150 100" ${a11y(o, "VizCloud, Kevin's server")}>
<ellipse cx="75" cy="94" rx="56" ry="4" fill="#000" opacity=".18"/>
<path d="M38 82C20 82 12 70 14 58C16 46 28 40 38 42C40 24 56 12 74 14C90 16 100 26 103 38C118 34 136 44 136 62C136 74 126 82 114 82Z" fill="#eef2ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="54" y="46" width="42" height="12" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="54" y="60" width="42" height="12" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
<circle cx="62" cy="52" r="2" fill="#22c55e"/><circle cx="62" cy="66" r="2" fill="${ACC}" stroke="${INK}" stroke-width=".6"/>
<path d="M70 52H90M70 66H86" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
</svg>`;
  }

  /* ================================================================ 20x16 line marks */
  function glyph(id) {
    const s = `fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
    const g = {
      lcd169: `<path d="M5 14.5V7.5a5 5 0 0 1 10 0v7z" ${s}/><rect x="7.6" y="5.6" width="4.8" height="5" rx="1" fill="currentColor"/><path d="M4 14.5h12" ${s}/>`,
      lcd13: `<rect x="6.5" y="1.5" width="7" height="6.5" rx=".6" ${s}/><rect x="4.5" y="9" width="11" height="3.4" rx=".8" ${s}/><path d="M3 14.8h14" ${s}/>`,
      cores3: `<rect x="3.5" y="1.5" width="13" height="13" rx="2.4" ${s}/><rect x="6" y="4" width="8" height="6" rx=".6" fill="currentColor"/><circle cx="10" cy="12.2" r=".9" fill="currentColor"/>`,
      stackchan: `<rect x="5" y=".8" width="10" height="9" rx="1.8" ${s}/><rect x="7" y="2.8" width="6" height="4" rx=".5" fill="currentColor"/><path d="M8 10v1.6M12 10v1.6M3.5 15V12.4h13V15" ${s}/>`,
      mini: `<path d="M5 14.5C3.6 11 3.8 6.5 6 5h8c2.2 1.5 2.4 6 1 9.5z" ${s}/><path d="M6 5L5 1.8M14 5l1-3.2" ${s}/><rect x="7" y="7" width="6" height="3.4" rx=".6" fill="currentColor"/>`,
      voice: `<rect x="7.5" y="1.5" width="5" height="8.5" rx="2.5" ${s}/><path d="M4.5 8a5.5 5.5 0 0 0 11 0M10 13.5V15" ${s}/>`,
      sleep: `<path d="M13.5 11.5A6 6 0 0 1 7 2.2a6 6 0 1 0 6.5 9.3z" ${s}/><path d="M13 2h3l-3 3.4h3" ${s} stroke-width="1.3"/>`,
      party: `<path d="M3 15l3.6-10 6.4 6.4z" ${s}/><path d="M12 2.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6zM16 8.5h1.5M15 12l1 1" ${s} stroke-width="1.3"/>`,
      face: `<ellipse cx="6.6" cy="8" rx="3.6" ry="3.2" ${s}/><ellipse cx="13.4" cy="8" rx="3.6" ry="3.2" ${s}/><circle cx="6.8" cy="8.4" r="1.2" fill="currentColor"/><circle cx="13.2" cy="8.4" r="1.2" fill="currentColor"/><path d="M3.6 3.2h3.6M12.8 3.2h3.6" ${s}/>`,
      family: `<rect x="1.5" y="6" width="5" height="8.5" rx="1.4" ${s}/><rect x="7.6" y="3" width="5" height="11.5" rx="1.4" ${s}/><rect x="13.7" y="7.5" width="4.8" height="7" rx="1.4" ${s}/>`,
      hub: `<circle cx="10" cy="8" r="2.6" ${s}/><circle cx="3" cy="3" r="1.6" ${s}/><circle cx="17" cy="3" r="1.6" ${s}/><circle cx="10" cy="14.4" r="1.4" ${s}/><path d="M4.3 4l3.6 2.4M15.7 4l-3.6 2.4M10 10.6v2.4" ${s}/>`,
      pendant: `<path d="M7 1l2 4M13 1l-2 4" ${s}/><rect x="5" y="5" width="10" height="10.5" rx="3" ${s}/><rect x="7.4" y="7.4" width="5.2" height="5.6" rx="1" fill="currentColor"/>`,
      up: `<path d="M10 1.5v8.5M6.3 6.6L10 10.3l3.7-3.7M3.5 11.5v2.5h13v-2.5" ${s}/>`,
    };
    return `<svg class="vb-glyph" viewBox="0 0 20 16" aria-hidden="true">${g[id] || ""}</svg>`;
  }

  window.VB = { lcd169, lcd13, cores3, stackchan, mini, face, sign, phone, cloud, glyph, EXPR };
})();
