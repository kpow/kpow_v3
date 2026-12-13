#!/usr/bin/env node
// Prints /resume to PDF with headless Chrome. The page's print CSS does the layout.
//
//   node scripts/resume-pdf.mjs                      -> client/public/kevin-power-resume.pdf (public, no phone)
//   node scripts/resume-pdf.mjs --phone 555.555.5555 -> ~/Desktop/Kevin_Power_Resume.pdf (private, with phone)
//
// Needs the dev server running (npm run dev). --base http://localhost:8080 to point elsewhere.
// Chrome: $CHROME, or a headless shell from puppeteer/playwright's cache.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

const base = opt("base") ?? "http://localhost:8080";
const phone = opt("phone");
const out = phone
  ? join(homedir(), "Desktop", "Kevin_Power_Resume.pdf")
  : resolve("client/public/kevin-power-resume.pdf");

function findChrome() {
  if (process.env.CHROME && existsSync(process.env.CHROME)) return process.env.CHROME;
  const mac = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (existsSync(mac)) return mac;
  const roots = [
    join(homedir(), ".cache/puppeteer/chrome-headless-shell"),
    join(homedir(), "Library/Caches/ms-playwright"),
  ];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const stack = [root];
    while (stack.length) {
      const dir = stack.pop();
      for (const name of readdirSync(dir)) {
        const p = join(dir, name);
        const st = statSync(p);
        if (st.isDirectory()) stack.push(p);
        else if (name === "chrome-headless-shell" && st.mode & 0o111) return p;
      }
    }
  }
  throw new Error("No Chrome found. Set CHROME=/path/to/chrome or chrome-headless-shell.");
}

const url = new URL("/resume", base);
if (phone) url.searchParams.set("phone", phone);

const chrome = findChrome();
execFileSync(chrome, [
  "--headless",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=15000",
  "--run-all-compositor-stages-before-draw",
  `--print-to-pdf=${out}`,
  url.toString(),
], { stdio: "inherit" });

console.log(`wrote ${out}${phone ? " (private: has your phone, don't commit it)" : ""}`);
