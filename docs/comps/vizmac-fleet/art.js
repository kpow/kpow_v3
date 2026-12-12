/* vizMac fleet: the device drawings. Comp only, but written so it ports
   one-to-one to client/src/components/vizmac/FleetArt.tsx, the way
   tinyfun-section/kit.js became components/tinyfun/DeviceArt.tsx.

   Same drawing language as tinyfun's DeviceArt:
   - flat fills, one ink colour (#0a0a0a) for every outline, 3 px on the body, 1.5-2.5 px on parts
   - a soft floor shadow (ellipse, black at 18%)
   - every part its own <g data-part>, so a page can ring it (.hl) or light it (.on)
   - real screens go in as <image>, never redrawn by hand

   VM.mac(o)   the Mac running vizMac (MacBook front, skull in the menu bar, the web UI open)
   VM.kbd(o)   the keyboard (a tenkeyless board, every key lit its own colour)
   VM.ctl(o)   the desk controller (o.keys=false draws the first build: no key column)
   VM.mini(o)  vizMac mini (the tinyfun 2.0 board in its clear case, purple screen frame and d-pad)
   VM.wled(o)  a WLED light (a 32x8 matrix): something the fleet runs, not something we build
   VM.glyph(id) 20x16 line marks for chips: mac kbd ctl mini wled

   Options: { screen: url, leds: url, hue: "#hex", hl: [parts], label: "" (decorative) } */

(function () {
  const INK = "#0a0a0a";
  const ACC = "#7AA2FF";
  let n = 0;
  const uid = () => "vm" + (++n);
  const has = (o, p) => (o.hl || []).includes(p);
  const part = (o, p, inner) => `<g class="part${has(o, p) ? " hl" : ""}" data-part="${p}">${inner}</g>`;
  const a11y = (o, d) => (o.label === "" ? `aria-hidden="true"` : `role="img" aria-label="${o.label || d}"`);

  /* --------------------------------------------------------------- the Mac */
  function mac(o = {}) {
    const u = uid();
    const tiles = ["#FF9A3C", "#B18CFF", "#5EEAD4", "#FFD166", "#5AA9FF", "#ff6b9a"];
    const tileSvg = tiles
      .map((c, i) => {
        const x = 62 + (i % 3) * 38, y = 70 + Math.floor(i / 3) * 26;
        return `<rect x="${x}" y="${y}" width="34" height="22" rx="3" fill="#1d2130"/><rect x="${x + 4}" y="${y + 4}" width="12" height="3" rx="1.5" fill="${c}"/><rect x="${x + 4}" y="${y + 11}" width="24" height="2.5" rx="1.2" fill="#3a4157"/><rect x="${x + 4}" y="${y + 16}" width="16" height="2.5" rx="1.2" fill="#3a4157"/>`;
      })
      .join("");
    return `<svg class="vm-dev" viewBox="0 0 300 206" ${a11y(o, "A MacBook running vizMac: a skull in the menu bar and the vizMac web UI open on screen")}>
<defs>
  <linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#25305e"/><stop offset=".6" stop-color="#141a33"/><stop offset="1" stop-color="#0e1014"/></linearGradient>
  <radialGradient id="${u}g" cx=".78" cy=".85" r=".6"><stop offset="0" stop-color="${ACC}" stop-opacity=".55"/><stop offset="1" stop-color="${ACC}" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebef"/><stop offset="1" stop-color="#b9bec5"/></linearGradient>
  <linearGradient id="${u}p" x1="0" x2="1"><stop offset="0" stop-color="#ff5f6d"/><stop offset=".35" stop-color="#ffc371"/><stop offset=".7" stop-color="#5EEAD4"/><stop offset="1" stop-color="${ACC}"/></linearGradient>
  <clipPath id="${u}c"><rect x="40" y="18" width="220" height="136" rx="3"/></clipPath>
</defs>
<ellipse cx="150" cy="198" rx="136" ry="6" fill="#000" opacity=".18"/>
<rect x="28" y="6" width="244" height="160" rx="11" fill="#1b1d21" stroke="${INK}" stroke-width="3"/>
<g clip-path="url(#${u}c)">
  <rect x="40" y="18" width="220" height="136" fill="url(#${u}w)"/>
  <rect x="40" y="18" width="220" height="136" fill="url(#${u}g)"/>
  ${part(o, "webui", `<rect class="ring" x="49" y="35" width="134" height="112" rx="8"/>
  <rect x="52" y="38" width="128" height="106" rx="5" fill="#0e1014" stroke="${INK}" stroke-width="1.5"/>
  <rect x="52" y="38" width="128" height="12" rx="5" fill="#262a33"/><rect x="52" y="45" width="128" height="5" fill="#262a33"/>
  <circle cx="59" cy="44" r="2" fill="#ff5f57"/><circle cx="66" cy="44" r="2" fill="#febc2e"/><circle cx="73" cy="44" r="2" fill="#28c840"/>
  <text x="62" y="64" font-family="Slackey, sans-serif" font-size="10" fill="#fff">vizMac</text>
  <rect x="140" y="56" width="32" height="9" rx="4.5" fill="${ACC}"/>
  ${tileSvg}
  <rect x="62" y="124" width="110" height="5" rx="2.5" fill="url(#${u}p)"/>
  <rect x="62" y="133" width="70" height="3" rx="1.5" fill="#3a4157"/>`)}
  <rect x="40" y="18" width="220" height="10" fill="#eef1f6" opacity=".92"/>
  <circle cx="48" cy="23" r="2.2" fill="#30343c"/>
  <rect x="55" y="21.5" width="14" height="3" rx="1.5" fill="#6b7280"/><rect x="73" y="21.5" width="10" height="3" rx="1.5" fill="#9ca3af"/>
  ${part(o, "menubar", `<rect class="ring" x="187" y="16.5" width="18" height="14" rx="4"/>
  <rect x="189.5" y="19" width="13" height="8.5" rx="2.2" fill="${ACC}" stroke="${INK}" stroke-width="1"/>
  <path d="M196 20.4c-1.9 0-3.2 1.2-3.2 2.8 0 .9.4 1.5 1 1.9v1.1h4.4v-1.1c.6-.4 1-1 1-1.9 0-1.6-1.3-2.8-3.2-2.8z" fill="${INK}"/>
  <circle cx="194.8" cy="23.2" r=".7" fill="${ACC}"/><circle cx="197.2" cy="23.2" r=".7" fill="${ACC}"/>`)}
  <rect x="210" y="21.5" width="7" height="3" rx="1.5" fill="#6b7280"/><rect x="221" y="21.5" width="7" height="3" rx="1.5" fill="#6b7280"/><rect x="232" y="21.5" width="20" height="3" rx="1.5" fill="#6b7280"/>
  ${part(o, "menu", `<rect class="ring" x="182" y="29" width="74" height="66" rx="6"/>
  <g opacity="${has(o, "menu") ? 1 : 0}"><rect x="185" y="31" width="68" height="60" rx="4" fill="#f3f4f6" stroke="${INK}" stroke-width="1"/>
  <rect x="190" y="37" width="40" height="3" rx="1.5" fill="#9ca3af"/><rect x="190" y="45" width="52" height="3" rx="1.5" fill="#4b5563"/><rect x="190" y="52" width="46" height="3" rx="1.5" fill="#4b5563"/><rect x="190" y="59" width="50" height="3" rx="1.5" fill="#4b5563"/><rect x="190" y="68" width="44" height="3" rx="1.5" fill="#4b5563"/><rect x="190" y="77" width="36" height="3" rx="1.5" fill="#4b5563"/><rect x="190" y="84" width="30" height="3" rx="1.5" fill="#4b5563"/></g>`)}
</g>
<circle cx="150" cy="12" r="1.6" fill="#30343c"/>
<path d="M8 166H292L286 182Q284 188 277 188H23Q16 188 14 182Z" fill="url(#${u}b)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<rect x="128" y="166" width="44" height="5" rx="2.5" fill="#9aa0a8"/>
</svg>`;
  }

  /* --------------------------------------------------------------- the keyboard */
  // Tenkeyless rows, widths in key units. 0-width entries are gaps.
  const ROWS = [
    [1, -1, 1, 1, 1, 1, -0.5, 1, 1, 1, 1, -0.5, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
  ];
  const NAV = [[1, 1, 1], [1, 1, 1], [1, 1, 1], [], [-1, 1, -1], [1, 1, 1]];

  function kbd(o = {}) {
    const U = 21, X0 = 20, Y0 = 18, GAP = 7;
    const hueAt = o.hue
      ? () => o.hue
      : (x, y) => `hsl(${Math.round((x / 400) * 300 + y * 0.4 + 330) % 360} 95% 62%)`;
    let keys = "";
    const key = (x, y, w) => {
      const c = hueAt(x + w / 2, y);
      keys += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${U - 1}" rx="3" fill="${c}"/>`;
      keys += `<rect x="${x + 2.2}" y="${y + 1.6}" width="${w - 4.4}" height="${U - 5.6}" rx="2.4" fill="#1d2025" stroke="${INK}" stroke-width=".8"/>`;
      keys += `<rect x="${x + 4.5}" y="${y + 4}" width="${Math.min(5, w - 9)}" height="2" rx="1" fill="${c}" opacity=".9"/>`;
    };
    ROWS.forEach((row, r) => {
      let x = X0;
      const y = Y0 + r * U + (r > 0 ? GAP : 0);
      row.forEach((w) => {
        if (w < 0) { x += -w * U; return; }
        key(x, y, w * U);
        x += w * U;
      });
    });
    const NX = X0 + 15 * U + 10;
    NAV.forEach((row, r) => {
      let x = NX;
      const y = Y0 + r * U + (r > 0 ? GAP : 0);
      row.forEach((w) => {
        if (w < 0) { x += -w * U; return; }
        key(x, y, w * U);
        x += w * U;
      });
    });
    const W = NX + 3 * U + 18, H = Y0 + 6 * U + GAP + 16;
    return `<svg class="vm-dev" viewBox="0 0 ${W} ${H + 10}" ${a11y(o, "A tenkeyless keyboard with every key lit its own colour")}>
<ellipse cx="${W / 2}" cy="${H + 4}" rx="${W / 2 - 14}" ry="6" fill="#000" opacity=".18"/>
<rect x="6" y="6" width="${W - 12}" height="${H - 8}" rx="11" fill="#121417" stroke="${INK}" stroke-width="3"/>
<rect x="12" y="12" width="${W - 24}" height="${H - 20}" rx="7" fill="#181b20"/>
${part(o, "keys", `<rect class="ring" x="14" y="12" width="${W - 28}" height="${H - 22}" rx="8"/>${keys}`)}
<rect x="${NX + 6}" y="${Y0 + 3 * U + GAP + 5}" width="${3 * U - 12}" height="9" rx="2" fill="#0d0f12"/>
<text x="${NX + 1.5 * U}" y="${Y0 + 3 * U + GAP + 12}" text-anchor="middle" font-family="Roboto Mono, monospace" font-weight="700" font-size="5.5" fill="#6b7280" letter-spacing="1">VIZMAC</text>
</svg>`;
  }

  /* --------------------------------------------------------------- the desk controller */
  function skull(cx, cy, s, stroke) {
    return `<g transform="translate(${cx} ${cy}) scale(${s})"><path d="M0-13C8.5-13 14-7 14 0.5 14 5.5 11.5 8 10 9.2V14H-10V9.2C-11.5 8-14 5.5-14 0.5-14-7-8.5-13 0-13Z" fill="none" stroke="${stroke}" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="-5.2" cy="1" rx="3.6" ry="3.4" fill="${stroke}"/><ellipse cx="5.2" cy="1" rx="3.6" ry="3.4" fill="${stroke}"/><path d="M-4 14V10M0 14V10M4 14V10" stroke="${stroke}" stroke-width="2"/></g>`;
  }

  function ctl(o = {}) {
    const u = uid();
    const keysOn = o.keys !== false;
    const W = keysOn ? 214 : 160;
    const sx = keysOn ? 22 : 21; // left of the LED window / screen column
    const cw = 118; // that column's width
    const capLegend = [
      `<g transform="translate(0 -1)">${skull(0, 0, 0.42, "#f3f4f6")}<path d="M-6 9L6 15M6 9L-6 15" stroke="#f3f4f6" stroke-width="1.6"/></g>`,
      `<text y="4" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#f3f4f6">1</text>`,
      `<text y="4" text-anchor="middle" font-family="Georgia, serif" font-size="13" fill="#f3f4f6">2</text>`,
      `<text y="5" text-anchor="middle" font-family="Roboto, sans-serif" font-weight="700" font-size="15" fill="#f3f4f6">X</text>`,
    ];
    const caps = keysOn
      ? `<rect x="146" y="92" width="54" height="194" rx="7" fill="#0f1012" stroke="${INK}" stroke-width="1.5"/>` +
        [0, 1, 2, 3]
          .map((i) => {
            const y = 96 + i * 47.5;
            return part(o, "key" + (i + 1), `<rect class="ring" x="147" y="${y - 2}" width="52" height="48" rx="8"/>
<rect x="150" y="${y + 2}" width="46" height="42" rx="6" fill="#050506"/>
<rect class="cap" x="150" y="${y}" width="46" height="41" rx="6" fill="#1e2024" stroke="${INK}" stroke-width="1.5"/>
<rect x="154.5" y="${y + 3}" width="37" height="30" rx="4.5" fill="#2a2d32"/>
<g transform="translate(173 ${y + 17})">${capLegend[i]}</g>`);
          })
          .join("")
      : "";
    const skulls = keysOn
      ? skull(173, 36, 1.12, INK) + skull(173, 72, 1.0, INK)
      : skull(30, 20, 0.5, "#1D1F23");
    const ledY = keysOn ? 22 : 36;
    const scrY = ledY + 70;
    const blockY = scrY + 156;
    const H = blockY + 46;
    return `<svg class="vm-dev" viewBox="0 0 ${W} ${H + 10}" ${a11y(o, keysOn ? "The vizMac desk controller: a 16 by 8 LED window at the top, a screen, a knob and a KO button below it, and a column of four key switches on the right" : "The first vizMac desk controller: a 16 by 8 LED window at the top, a screen, a KO button and a knob below it")}>
<defs>
  <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8eaee"/><stop offset=".55" stop-color="#cdd1d7"/><stop offset="1" stop-color="#b6bbc3"/></linearGradient>
  <linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#c7cbd1"/></linearGradient>
  <radialGradient id="${u}n" cx=".38" cy=".32" r=".7"><stop offset="0" stop-color="#5b5f66"/><stop offset="1" stop-color="#121316"/></radialGradient>
  <clipPath id="${u}l"><rect x="${sx + 3}" y="${ledY + 3}" width="${cw - 6}" height="${(cw - 6) / 2}" rx="2"/></clipPath>
  <clipPath id="${u}c"><rect x="${sx + 6}" y="${scrY + 6}" width="${cw - 12}" height="${((cw - 12) * 4) / 3}" rx="2"/></clipPath>
</defs>
<ellipse cx="${W / 2}" cy="${H + 4}" rx="${W / 2 - 10}" ry="6" fill="#000" opacity=".18"/>
<rect x="9" y="12" width="${W - 12}" height="${H - 6}" rx="16" fill="#1d1f23" stroke="${INK}" stroke-width="3"/>
<rect x="5" y="6" width="${W - 12}" height="${H - 8}" rx="16" fill="url(#${u}s)" stroke="${INK}" stroke-width="3"/>
${skulls}
${part(o, "leds", `<rect class="ring" x="${sx - 4}" y="${ledY - 4}" width="${cw + 8}" height="${(cw - 6) / 2 + 14}" rx="8"/>
<rect x="${sx}" y="${ledY}" width="${cw}" height="${(cw - 6) / 2 + 6}" rx="5" fill="#08090b" stroke="${INK}" stroke-width="2"/>
<g clip-path="url(#${u}l)">${o.leds ? `<image href="${o.leds}" x="${sx + 3}" y="${ledY + 3}" width="${cw - 6}" height="${(cw - 6) / 2 + 2}" preserveAspectRatio="none"/>` : ""}</g>
<rect x="${sx}" y="${ledY}" width="${cw}" height="${(cw - 6) / 2 + 6}" rx="5" fill="#fff" opacity=".06"/>`)}
${part(o, "screen", `<rect class="ring" x="${sx - 4}" y="${scrY - 4}" width="${cw + 8}" height="${((cw - 12) * 4) / 3 + 20}" rx="9"/>
<rect x="${sx - 2}" y="${scrY - 2}" width="${cw + 4}" height="${((cw - 12) * 4) / 3 + 16}" rx="7" fill="#c2c6cc" stroke="${INK}" stroke-width="1.2"/>
<rect x="${sx}" y="${scrY}" width="${cw}" height="${((cw - 12) * 4) / 3 + 12}" rx="5" fill="#0b0c0e"/>
<g clip-path="url(#${u}c)"><rect x="${sx + 6}" y="${scrY + 6}" width="${cw - 12}" height="${((cw - 12) * 4) / 3}" fill="#06070a"/>${o.screen ? `<image href="${o.screen}" x="${sx + 6}" y="${scrY + 6}" width="${cw - 12}" height="${((cw - 12) * 4) / 3}" preserveAspectRatio="xMidYMid slice"/>` : ""}</g>`)}
<rect x="${sx}" y="${blockY}" width="${cw}" height="36" rx="6" fill="url(#${u}k)" stroke="${INK}" stroke-width="1.5"/>
${part(o, "ko", `<circle class="ring" cx="${sx + 24}" cy="${blockY + 18}" r="14"/>
<circle cx="${sx + 24}" cy="${blockY + 18}" r="9.5" fill="#b4b9c0"/><circle class="cap" cx="${sx + 24}" cy="${blockY + 18}" r="7.2" fill="#141518"/>`)}
${part(o, "knob", `<circle class="ring" cx="${sx + 80}" cy="${blockY + 16}" r="24"/>
<circle cx="${sx + 80}" cy="${blockY + 18}" r="19" fill="#050506"/>
<circle cx="${sx + 80}" cy="${blockY + 16}" r="19" fill="#1a1b1e" stroke="${INK}" stroke-width="1.5" stroke-dasharray="2 2"/>
<circle cx="${sx + 80}" cy="${blockY + 16}" r="14" fill="url(#${u}n)"/>
<path d="M${sx + 80} ${blockY + 16}L${sx + 89} ${blockY + 6}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`)}
${caps}
</svg>`;
  }

  /* --------------------------------------------------------------- vizMac mini */
  // d-pad arm pointing up, centred on (0,0) = the d-pad's middle
  const ARM = "M-10-30H10Q12.5-30 12.5-27.5V-16L0-7-12.5-16V-27.5Q-12.5-30-10-30Z";

  function mini(o = {}) {
    const u = uid();
    const hue = o.hue || ACC;
    const CX = 60, CY = 204;
    const arm = (p, rot) =>
      part(o, p, `<g transform="translate(${CX} ${CY}) rotate(${rot})"><circle class="ring" cx="0" cy="-18" r="16"/>
<path d="${ARM}" transform="translate(0 2.4)" fill="#2a1a63"/>
<path class="cap" d="${ARM}" fill="url(#${u}d)" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
<path d="${ARM}" transform="translate(0 -9.5) scale(.5)" fill="none" stroke="#d6c8ff" stroke-width="2.2" opacity=".6"/></g>`);
    return `<svg class="vm-dev" viewBox="0 0 164 306" ${a11y(o, "vizMac mini: a clear handheld with a purple frame around a square screen, a purple cross of four arrow buttons and a round OK button")}>
<defs>
  <linearGradient id="${u}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset=".6" stop-color="#dde2e8"/><stop offset="1" stop-color="#c9cfd8"/></linearGradient>
  <pattern id="${u}t" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="5" height="5" fill="none"/><path d="M0 0V5" stroke="#fff" stroke-width="1.2" opacity=".55"/></pattern>
  <linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a582fb"/><stop offset=".55" stop-color="#7c4fe8"/><stop offset="1" stop-color="#5b2fc9"/></linearGradient>
  <pattern id="${u}r" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><path d="M0 0V6" stroke="#d8c8ff" stroke-width="1.4" opacity=".35"/></pattern>
  <linearGradient id="${u}d" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a582fb"/><stop offset="1" stop-color="#6d3fe0"/></linearGradient>
  <radialGradient id="${u}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${hue}" stop-opacity=".55"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></radialGradient>
  <clipPath id="${u}c"><rect x="37" y="42" width="86" height="86" rx="2"/></clipPath>
</defs>
<ellipse cx="84" cy="296" rx="66" ry="6" fill="#000" opacity=".18"/>
<path d="M74 286v20" stroke="#111" stroke-width="9" stroke-linecap="round"/>
<rect x="12" y="12" width="146" height="278" rx="28" fill="#1b1d21" stroke="${INK}" stroke-width="3"/>
<rect x="6" y="6" width="146" height="278" rx="28" fill="url(#${u}f)" stroke="${INK}" stroke-width="3"/>
<rect x="6" y="6" width="146" height="278" rx="28" fill="url(#${u}t)"/>
${part(o, "glow", `<ellipse class="ring" cx="79" cy="214" rx="66" ry="54"/><ellipse cx="79" cy="214" rx="64" ry="52" fill="url(#${u}g)"/>`)}
<rect x="20" y="20" width="118" height="132" rx="15" fill="#3b1f8a"/>
<rect x="18" y="17" width="118" height="132" rx="15" fill="url(#${u}p)" stroke="${INK}" stroke-width="2.5"/>
<rect x="18" y="17" width="118" height="132" rx="15" fill="url(#${u}r)"/>
<rect x="24" y="23" width="106" height="120" rx="11" fill="none" stroke="#e9ddff" stroke-width="1" opacity=".35"/>
${part(o, "screen", `<rect class="ring" x="29" y="34" width="102" height="102" rx="7"/>
<rect x="33" y="38" width="94" height="94" rx="4" fill="#06070a" stroke="${INK}" stroke-width="1.5"/>
<g clip-path="url(#${u}c)"><rect x="37" y="42" width="86" height="86" fill="#07080f"/>${o.screen ? `<image href="${o.screen}" x="37" y="42" width="86" height="86" preserveAspectRatio="xMidYMid slice"/>` : ""}</g>`)}
${arm("up", 0)}${arm("right", 90)}${arm("down", 180)}${arm("left", 270)}
${part(o, "ok", `<circle class="ring" cx="114" cy="176" r="18"/>
<circle cx="114" cy="178.4" r="12" fill="#2a1a63"/><circle class="cap" cx="114" cy="176" r="12" fill="url(#${u}d)" stroke="${INK}" stroke-width="2"/>
<circle cx="114" cy="176" r="6.5" fill="none" stroke="#c4b5fd" stroke-width="1.2" opacity=".7"/>`)}
<circle cx="132" cy="250" r="7" fill="none" stroke="#9aa3b0" stroke-width="1.5" opacity=".7"/>
<circle cx="30" cy="250" r="7" fill="none" stroke="#9aa3b0" stroke-width="1.5" opacity=".7"/>
</svg>`;
  }

  /* --------------------------------------------------------------- a WLED light */
  function wled(o = {}) {
    let dots = "";
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 32; x++) {
        const t = (x / 31) * 360;
        const v = 0.55 + 0.45 * Math.sin(x / 3 + y / 1.6);
        dots += `<circle cx="${12 + x * 5}" cy="${12 + y * 5}" r="1.9" fill="hsl(${Math.round(t + 20) % 360} 95% ${Math.round(38 + v * 24)}%)"/>`;
      }
    return `<svg class="vm-dev" viewBox="0 0 180 64" ${a11y(o, "A WLED light: a 32 by 8 LED matrix")}>
<ellipse cx="90" cy="58" rx="80" ry="4" fill="#000" opacity=".18"/>
<rect x="4" y="4" width="172" height="48" rx="6" fill="#0b0c0f" stroke="${INK}" stroke-width="2.5"/>
${dots}</svg>`;
  }

  /* --------------------------------------------------------------- 20x16 line marks */
  function glyph(id) {
    const s = `fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
    const g = {
      mac: `<rect x="3" y="2" width="14" height="9.5" rx="1.5" ${s}/><path d="M1 13.5h18" ${s}/><rect x="11.5" y="3.8" width="3.4" height="2.2" rx=".6" fill="currentColor"/>`,
      kbd: `<rect x="1" y="4" width="18" height="9" rx="1.6" ${s}/><path d="M4 7h1M7 7h1M10 7h1M13 7h1M16 7h0.1M6 10.2h8" ${s}/>`,
      ctl: `<rect x="4" y="1" width="12" height="14.5" rx="2" ${s}/><rect x="6.2" y="3" width="5" height="2.6" rx=".5" fill="currentColor"/><rect x="6.2" y="7" width="5" height="4.4" rx=".6" ${s} stroke-width="1.2"/><circle cx="13.6" cy="13.1" r="1.2" fill="currentColor"/>`,
      mini: `<rect x="5" y="1" width="10" height="14.5" rx="2.6" ${s}/><rect x="7.2" y="3.2" width="5.6" height="5" rx=".6" fill="currentColor"/><path d="M8.6 11.8h2.6M9.9 10.5v2.6" ${s} stroke-width="1.3"/>`,
      wled: `<path d="M10 1.5a5 5 0 0 0-3 9v2h6v-2a5 5 0 0 0-3-9zM8 15h4" ${s}/>`,
    };
    return `<svg class="vm-glyph" viewBox="0 0 20 16" aria-hidden="true">${g[id]}</svg>`;
  }

  window.VM = { mac, kbd, ctl, mini, wled, glyph };
})();
