/* Try-it kaleidoscope for /glizzy "How it works". Written from scratch for the web:
   one WebGL fragment shader samples a living source picture through an N-fold polar
   mirror. Not the pendant's engine and not a port of it: own sources, own palettes,
   own line plates. Port: components/glizzy/TryKaleido.tsx (this file is its logic).
   Rules: soft glides (>= 1 s, 0.2 s under reduced motion), no flashes, pauses off-screen
   and in hidden tabs, Pause button (WCAG 2.2.2), DPR capped at 2. */
(function () {
  const root = document.getElementById("toy");
  if (!root) return;
  const $ = s => root.querySelector(s);
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- data */
  const PICS = [["Lava Cells", "Glowing cells that melt and merge"], ["Flora", "Petals that bloom and fold"], ["Marbling", "Ink swirling on water"]];
  const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255);
  const PALS = [   // own ramps, dark to light; names follow the pendant so they feel familiar
    ["Source", null],
    ["Neon", [0x000000, 0x1a0636, 0x7a00c8, 0xff2a9a, 0x3de8ff, 0xc8faff]],
    ["Synthwave", [0x000000, 0x1e0430, 0x8a1470, 0xff4a6a, 0xffa040, 0xffe29a]],
    ["Blackbody", [0x000000, 0x2a0400, 0x9a1a00, 0xf06a10, 0xffb840, 0xfff0c0]],
    ["Glacier", [0x000000, 0x031430, 0x0a4a90, 0x1aa8e0, 0x80e4ff, 0xe4fbff]],
    ["Aurora", [0x000000, 0x02201a, 0x0a8a64, 0x30e0b8, 0x8a6cff, 0xf4b8ff]],
    ["Gold Leaf", [0x000000, 0x1c0c00, 0x6a3a08, 0xc88e2a, 0xf2cc6a, 0xfff0c0]],
    ["Oil Slick", [0x000000, 0x0c1030, 0x46208a, 0x10988a, 0xe0c030, 0xff70c0]],
    ["Drift", [0x000000, 0x1c1650, 0x788dff, 0xca64f4, 0xff6da6, 0xffa44b]],
  ];
  const SYM = ["Radial", "Tunnel"], LINES = ["Off", "Rosette", "Web", "Spiral"], MORPH = ["Off", "Slow", "Medium", "Fast"], MORPH_S = [0, 30, 15, 8];
  // presets: mirrors, symmetry, zoom, spin %, speed, lines, palette, hue, vivid %, contrast %
  const LOOKS = [
    ["Rose Window", 8, 0, 1.1, 20, 1, 1, 2, 0, 110, 110],
    ["Ember", 10, 0, 1.3, -15, 1, 2, 3, 0, 120, 115],
    ["Ice", 12, 0, 0.9, 10, .8, 1, 4, 0, 100, 105],
    ["Bloom", 5, 0, 1.2, 25, 1, 0, 0, 0, 120, 100],
    ["Tidepool", 7, 0, 1.5, -20, .7, 3, 5, 0, 110, 110],
    ["Tunnel", 9, 1, 1.0, 10, 1, 0, 1, 0, 120, 110],
  ];
  const P = { pic: 0, look: 0, edited: false, mirrors: 8, sym: 0, zoom: 1.1, spin: 20, speed: 1, lines: 1, pal: 2, hue: 0, vivid: 110, contrast: 110, invert: 0, morph: 0 };
  const SHAPE = [
    ["mirrors", "Mirrors", "Slices around the centre", 5, 16, 1, v => v],
    ["sym", "Symmetry", "How the mirrors are laid out", SYM],
    ["zoom", "Zoom", "How close the mirrors look", .5, 3, .05, v => v.toFixed(2) + "×"],
    ["spin", "Spin", "Turn speed and direction", -100, 100, 5, v => (v > 0 ? "+" : "") + v + "%"],
    ["speed", "Speed", "How fast everything moves", .25, 3, .05, v => v.toFixed(2) + "×"],
    ["lines", "Lines", "Fine lines that glow in the dark gaps", LINES],
  ];
  const COLOUR = [
    ["pal", "Palette", "Starting colours (Morph moves on from it)", PALS.map(p => p[0]), 3],
    ["morph", "Morph", "Drift through every palette, slowly", MORPH],
    ["hue", "Hue", "Shift every colour", 0, 345, 15, v => v + "°"],
    ["vivid", "Vivid", "Colour strength", 0, 200, 10, v => v + "%"],
    ["contrast", "Contrast", "Darks darker, lights lighter", 50, 200, 10, v => v + "%"],
    ["invert", "Invert", "Photo-negative colours", "bool"],
  ];

  /* ---------------------------------------------------------------- GL */
  const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const FS = `precision highp float;
uniform vec2 R;uniform vec4 V;uniform float T,Src,Zoom,Rot,Fold,Grade,Feather,Mix,PalMix,Hue,Viv,Con,Inv,Sv;uniform vec2 Off;
uniform vec3 A,B;uniform vec3 Pal[6];uniform sampler2D Img;
vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}
vec3 lava(vec2 p){p*=.8;float v=0.;for(int k=0;k<7;k++){float f=float(k);vec2 c=vec2(.5+.5*sin(T*.07+f*2.1)+.2*sin(T*.05+f),.5+.5*cos(T*.06+f*1.7)+.2*cos(T*.04+f*2.9));vec2 d=fract(p-c+.5)-.5;v+=.009/(dot(d,d)+.003);}
 float e=smoothstep(.85,1.35,v),rim=exp(-pow((v-1.)*3.,2.));vec3 bg=hsv(.78-.06*v,.85,.04+.3*smoothstep(.25,.95,v));
 return mix(bg,hsv(.97-.07*min(v,3.),.8,.55+.45*e),e)+rim*vec3(1.,.6,.85)*.6;}
vec3 flora(vec2 p){vec2 g=p*.95;vec2 id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.9,78.2)))*437.5);
 float a=atan(f.y,f.x)+T*.12*(h-.5),r=length(f),n=5.+2.*step(.5,h),o=.36+.07*sin(T*.3+h*6.);
 float m=smoothstep(.015,-.015,r-o*(.5+.5*abs(cos(a*n*.5))));
 vec3 c=mix(hsv(.45+.1*h,.7,.12+.18*(1.-r*1.6)),hsv(.82+h*.3,.72,.45+.55*(1.-r/o)),m);return c+exp(-r*r*140.)*vec3(1.,.8,.35)*m;}
vec3 marble(vec2 p){p*=1.15;for(int i=0;i<3;i++){float f=float(i);p+=.42*vec2(sin(p.y*1.7+T*.11+f),cos(p.x*1.9-T*.09+f*1.3));}
 float v=sin(p.x*2.2+p.y*1.1),b=.5+.5*v;vec3 c=mix(vec3(.02,.03,.1),vec3(.08,.45,.9),smoothstep(.2,.8,b));
 c=mix(c,vec3(.85,.5,1.),smoothstep(.86,.98,b));return c+vec3(.2,.9,.9)*exp(-v*v*16.)*.55;}
vec3 src(vec2 s){if(Src<.5)return lava(s);if(Src<1.5)return flora(s);if(Src<2.5)return marble(s);return texture2D(Img,s*.32+.5).rgb;}
vec3 ramp(float t){t=clamp(t,0.,1.)*5.;vec3 c=Pal[0];for(int i=0;i<5;i++){c=mix(c,Pal[i+1],clamp(t-float(i),0.,1.));}return c;}
vec3 grade(vec3 c){float l=smoothstep(.05,.92,dot(c,vec3(.3,.5,.2)));l=clamp((l-.5)*Con+.5,0.,1.);c=mix((c-.5)*Con+.5,ramp(l),PalMix);
 float y=dot(c,vec3(.299,.587,.114));c=mix(vec3(y),c,Viv);
 float h=Hue,cs=cos(h),sn=sin(h);vec3 k=vec3(.57735);c=c*cs+cross(k,c)*sn+k*dot(k,c)*(1.-cs);
 return mix(clamp(c,0.,1.),1.-clamp(c,0.,1.),Inv);}
vec3 drift(float t){return clamp(vec3(.58,.73,.55)+vec3(.5,.35,.53)*cos(6.2831*(vec3(.42,.5,.44)*t+vec3(.61,.21,.89))),0.,1.);}
vec3 shade(vec2 p,vec3 S){float N=S.x,r=length(p),a0=atan(p.y,p.x),w=6.2831853/N,h=w*.5,a=mod(a0,w);a=min(a,w-a);
 vec2 q=r*vec2(cos(a),sin(a));
 if(S.y>.5){q=vec2(-log(max(r,.002))*.6+T*.05,(a/h)*.9-.15);}
 float cr=cos(Rot),sr=sin(Rot);vec2 s=mat2(cr,sr,-sr,cr)*q*Zoom+Off;
 vec3 c=grade(src(s));
 if(S.y>.5)c*=smoothstep(.0,.22,r);
 float px=2.5/R.x,d=1.;
 if(S.z>.5&&S.z<1.5){d=min(abs(length(q-vec2(.5,0.))-.5),abs(r-.97));}
 else if(S.z<2.5&&S.z>1.5){d=min(abs(fract(r*5.)-.5)/5.,r*sin(a));d=min(d,abs(length(q-vec2(.6,.6*tan(h)*.5))-.18));}
 else if(S.z>2.5){float sp=fract((a0/6.2831853)*N*.5-log(max(r,.01))*1.4+T*.02);d=abs(sp-.5)*r*.6;}
 if(S.z>.5){float ln=.8*smoothstep(px*1.2,0.,d)+.22*exp(-d/(px*4.));float L=dot(c,vec3(.3,.5,.2));c+=drift(r*.8+T*.01)*ln*(1.-smoothstep(.12,.55,L))*.9;}
 return c;}
void main(){vec2 uv=(gl_FragCoord.xy-V.xy)/V.zw;vec2 p=uv*2.-1.;float r=length(p);vec3 c;
 if(Fold<.5){vec3 s=src(Off+p*Sv);c=Grade>.5?grade(s):s;gl_FragColor=vec4(c,1.);return;}
 c=shade(p,A);if(Mix>.002)c=mix(c,shade(p,B),Mix);
 c*=smoothstep(1.,1.-Feather,r);gl_FragColor=vec4(c,1.);}`;

  const cv = document.createElement("canvas");
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  const screen = $(".screen");
  if (!gl) { screen.innerHTML = '<img src="img/disc-ember.jpg" alt="A kaleidoscope mandala in orange and violet">'; $(".now").textContent = "Your browser can't run the try-it toy, so here's a still."; return; }
  screen.prepend(cv);
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; "R V T Src Zoom Rot Fold Grade Feather Mix PalMix Hue Viv Con Inv Sv Off A B Pal Img".split(" ").forEach(n => U[n] = gl.getUniformLocation(pg, n));
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const userImgs = [];   // {name, canvas 512}

  /* ---------------------------------------------------------------- live state (glides) */
  const L = { zoom: P.zoom, hue: 0, vivid: 1.1, contrast: 1.1, invert: 0, palMix: 1, pal: hex6(PALS[2][1]) };
  const shapeA = [P.mirrors, P.sym, P.lines], shapeB = shapeA.slice();
  let mix = 0, mixDur = 1, t = 0, rot = 0, off = [0, 0], drag = [0, 0], palClock = 0, morphFrom = 0;
  function hex6(a) { return a ? a.map(hex) : null; }
  const palTarget = () => (P.pal ? hex6(PALS[P.pal][1]) : L.pal);
  function setShape(dur) {
    const nb = [P.mirrors, P.sym, P.lines];
    if (nb.every((v, i) => v === shapeB[i])) return;
    if (mix > .5) shapeA.splice(0, 3, ...shapeB);
    shapeB.splice(0, 3, ...nb); mix = 0.0001; mixDur = RM ? .2 : dur;
  }

  /* ---------------------------------------------------------------- render */
  function uniforms(fold, grade, w, h, vx, vy) {
    gl.viewport(vx, vy, w, h);
    gl.uniform2f(U.R, w, h); gl.uniform4f(U.V, vx, vy, w, h);
    gl.uniform1f(U.T, t); gl.uniform1f(U.Src, P.pic < 3 ? P.pic : 3);
    gl.uniform1f(U.Zoom, L.zoom); gl.uniform1f(U.Rot, rot); gl.uniform1f(U.Fold, fold); gl.uniform1f(U.Grade, grade);
    gl.uniform1f(U.Feather, .012); gl.uniform1f(U.Mix, mix); gl.uniform1f(U.PalMix, L.palMix);
    gl.uniform1f(U.Hue, L.hue); gl.uniform1f(U.Viv, L.vivid); gl.uniform1f(U.Con, L.contrast); gl.uniform1f(U.Inv, L.invert);
    gl.uniform1f(U.Sv, L.zoom * 1.25); gl.uniform2f(U.Off, off[0] + drag[0], off[1] + drag[1]);
    gl.uniform3f(U.A, ...shapeA); gl.uniform3f(U.B, ...shapeB);
    gl.uniform3fv(U.Pal, new Float32Array(L.pal.flat()));
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.max(280, Math.round(screen.clientWidth * d) || 400);
    if (cv.width !== w) { cv.width = cv.height = w; }
  }
  const slice = $(".slice canvas"), sctx = slice.getContext("2d");
  function drawSlice() {   // the painting, unfolded, with the wedge the mirrors copy
    if (!slice.offsetParent) return;
    const n = 256; uniforms(0, 1, n, n, 0, cv.height - n);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (slice.width !== n) slice.width = slice.height = n;
    sctx.drawImage(cv, 0, 0, n, n, 0, 0, n, n);
    const c = n / 2, rp = c / 1.25, w = Math.PI * 2 / shapeB[0], a0 = -rot, a1 = -rot - w / 2;   // y flips between GL and canvas
    sctx.save(); sctx.fillStyle = "rgba(0,0,0,.5)"; sctx.beginPath(); sctx.rect(0, 0, n, n); sctx.moveTo(c, c); sctx.arc(c, c, rp, -a0, -a1, true); sctx.closePath(); sctx.fill("evenodd");
    sctx.strokeStyle = "#3DE8FF"; sctx.lineWidth = 2; sctx.shadowColor = "rgba(61,232,255,.6)"; sctx.shadowBlur = 8;
    sctx.beginPath(); sctx.moveTo(c, c); sctx.arc(c, c, rp, -a0, -a1, true); sctx.closePath(); sctx.stroke(); sctx.restore();
  }
  function frame() {
    size();
    drawSlice();
    uniforms(1, 1, cv.width, cv.height, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (wantSnap) { wantSnap = false; snap(cv.toDataURL("image/jpeg", .9)); }
  }

  /* ---------------------------------------------------------------- loop */
  let last = 0, running = false, visible = true, paused = RM, lastInput = performance.now();
  const ease = (a, b, k) => a + (b - a) * k;
  function step(now) {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    const moving = !paused;
    if (moving) { t += dt * P.speed; rot += dt * P.spin / 100 * .35 * P.speed; off[0] += dt * .02 * Math.sin(t * .05); off[1] += dt * .02 * Math.cos(t * .037); }
    const k = RM ? 1 : 1 - Math.exp(-dt * 3.2);   // ~1 s glide
    L.zoom = ease(L.zoom, P.zoom, k); L.hue = ease(L.hue, P.hue * Math.PI / 180, k); L.vivid = ease(L.vivid, P.vivid / 100, k);
    L.contrast = ease(L.contrast, P.contrast / 100, k); L.invert = ease(L.invert, P.invert, k); L.palMix = ease(L.palMix, P.pal ? 1 : 0, k);
    if (P.morph && moving) {   // drift round the ramps: hold, then a long blend
      palClock += dt; const per = MORPH_S[P.morph];
      if (palClock > per) { palClock = 0; P.pal = P.pal % (PALS.length - 1) + 1; syncCtl("pal"); }
    }
    const tgt = palTarget(); L.pal = L.pal.map((c, i) => c.map((v, j) => ease(v, tgt[i][j], RM ? 1 : 1 - Math.exp(-dt * (P.morph ? .9 : 3.2)))));
    if (mix > 0) { mix += dt / mixDur; if (mix >= 1) { shapeA.splice(0, 3, ...shapeB); mix = 0; } }
    frame();
    const settling = mix > 0 || Math.abs(L.zoom - P.zoom) > 1e-3 || Math.abs(L.palMix - (P.pal ? 1 : 0)) > 1e-3;
    if (visible && (moving || settling || dragging || now - lastInput < 1200)) requestAnimationFrame(step);
    else running = false;
  }
  function kick() { lastInput = performance.now(); if (!running && visible) { running = true; last = 0; requestAnimationFrame(step); } }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }, { rootMargin: "100px" }).observe(root);

  /* ---------------------------------------------------------------- thumbnails (rendered once) */
  function thumb(n, setup) {
    const saved = JSON.stringify([P, shapeA, shapeB, mix, L.pal, L.palMix, L.zoom, rot]);
    setup(); size();
    uniforms(1, 1, n, n, 0, cv.height - n); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const c = document.createElement("canvas"); c.width = c.height = n; c.getContext("2d").drawImage(cv, 0, 0, n, n, 0, 0, n, n);
    const s = JSON.parse(saved); Object.assign(P, s[0]); shapeA.splice(0, 3, ...s[1]); shapeB.splice(0, 3, ...s[2]); mix = s[3]; L.pal = s[4]; L.palMix = s[5]; L.zoom = s[6]; rot = s[7];
    return c;
  }
  function picThumb(i) {
    if (i >= 3) { const c = document.createElement("canvas"); c.width = c.height = 120; c.getContext("2d").drawImage(userImgs[i - 3].canvas, 0, 0, 120, 120); return c; }
    const n = 120, pic = P.pic; P.pic = i; size(); uniforms(0, 0, n, n, 0, cv.height - n); gl.uniform1f(U.Sv, 1.5); gl.uniform2f(U.Off, 0, 0); gl.uniform1f(U.T, 3);
    gl.drawArrays(gl.TRIANGLES, 0, 3); P.pic = pic;
    const c = document.createElement("canvas"); c.width = c.height = n; c.getContext("2d").drawImage(cv, 0, 0, n, n, 0, 0, n, n); return c;
  }
  const lookThumb = i => thumb(140, () => { applyLook(i, true); shapeA.splice(0, 3, ...shapeB); mix = 0; L.pal = palTarget(); L.palMix = P.pal ? 1 : 0; L.zoom = P.zoom; rot = .3; });

  /* ---------------------------------------------------------------- UI */
  const el = (tag, a = {}, html = "") => { const e = document.createElement(tag); for (const k in a) e.setAttribute(k, a[k]); if (html) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  function toast(msg) { const o = $(".toast"); o.textContent = msg; o.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => o.classList.remove("show"), 2600); }
  const tag = $(".ttag");
  function showTag(s) { tag.textContent = s; tag.classList.add("on"); clearTimeout(showTag.t); showTag.t = setTimeout(() => tag.classList.remove("on"), 2200); }
  function now() {
    const pn = P.pic < 3 ? PICS[P.pic][0] : userImgs[P.pic - 3].name;
    $("#tNowPic").textContent = pn; $("#tNowPat").textContent = LOOKS[P.look][0] + (P.edited ? " (edited)" : "");
  }
  function renderPics() {
    const box = $("#tBuilt"), mine = $("#tMine"); box.innerHTML = ""; mine.innerHTML = "";
    const tile = (i, name, note) => {
      const b = el("button", { class: "tile", type: "button", "aria-pressed": String(P.pic === i) });
      const th = el("span", { class: "th" }); th.append(picThumb(i));
      b.append(th, el("span", { class: "tn" }, esc(name)), el("span", { class: "ts" }, esc(P.pic === i ? "On screen" : note)));
      b.onclick = () => { P.pic = i; renderPics(); now(); kick(); };
      return b;
    };
    PICS.forEach((p, i) => box.append(tile(i, p[0], p[1])));
    userImgs.forEach((u, k) => mine.append(tile(k + 3, u.name, "Your image · this tab only")));
    const add = el("button", { class: "tile add", type: "button" }, '<span class="th"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><span class="tn">Add yours</span><span class="ts">A photo from this device</span>');
    add.onclick = pickFile; mine.append(add);
  }
  function renderLooks() {
    const box = $("#tLooks"); box.innerHTML = "";
    LOOKS.forEach((l, i) => {
      const b = el("button", { class: "look", type: "button", "aria-pressed": String(P.look === i && !P.edited) });
      const th = el("span", { class: "th" }); th.append(lookThumb(i));
      b.append(th, el("span", {}, esc(l[0])));
      b.onclick = () => { applyLook(i); kick(); };
      box.append(b);
    });
  }
  function applyLook(i, quiet) {
    const l = LOOKS[i];
    Object.assign(P, { look: i, edited: false, mirrors: l[1], sym: l[2], zoom: l[3], spin: l[4], speed: l[5], lines: l[6], pal: l[7], hue: l[8], vivid: l[9], contrast: l[10], invert: 0 });
    if (quiet) { shapeB.splice(0, 3, P.mirrors, P.sym, P.lines); return; }
    setShape(1.2); syncAll(); now(); showTag(l[0]);
    root.querySelectorAll("#tLooks .look").forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    $(".reset").hidden = true;
  }
  const ctls = {};
  function control(c) {
    const [key, name, hint] = c;
    if (Array.isArray(c[3])) {      // segmented
      const opts = c[3], box = el("div", { class: "seg", role: "group", "aria-label": name });
      box.append(el("span", { class: "nm" }, `<b>${name}</b><small>${hint}</small>`));
      const segs = el("div", { class: "segs" }); segs.style.setProperty("--n", c[4] || Math.min(opts.length, 4));
      opts.forEach((o, i) => {
        const b = el("button", { type: "button", "aria-pressed": String(P[key] === i) });
        if (key === "pal") { const sw = el("span", { class: "sw" }); const s = PALS[i][1]; sw.style.background = s ? `linear-gradient(135deg,#${s[2].toString(16).padStart(6, "0")},#${s[4].toString(16).padStart(6, "0")})` : "conic-gradient(#FF4FD8,#FFB340,#4DF5A6,#3DE8FF,#A77BFF,#FF4FD8)"; b.append(sw); }
        b.append(document.createTextNode(o)); b.onclick = () => set(key, i); segs.append(b);
      });
      box.append(segs); ctls[key] = () => segs.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(P[key] === i)));
      return box;
    }
    if (c[3] === "bool") {
      const box = el("div", { class: "seg row" }); box.append(el("span", { class: "nm" }, `<b>${name}</b><small>${hint}</small>`));
      const sw = el("button", { class: "swt", type: "button", role: "switch", "aria-checked": String(!!P[key]), "aria-label": name });
      sw.onclick = () => set(key, P[key] ? 0 : 1); box.append(sw); ctls[key] = () => sw.setAttribute("aria-checked", String(!!P[key])); return box;
    }
    const [, , , min, max, st, fmt] = c, id = "t-" + key;
    const box = el("label", { class: "sl", for: id }, `<span class="fill"></span><span class="nm"><b>${name}</b><small>${hint}</small></span><span class="v"></span>`);
    const inp = el("input", { type: "range", id, min, max, step: st, value: P[key], "aria-label": name });
    inp.oninput = () => { let v = +inp.value; if (key === "mirrors" && v === 6) v = P.mirrors < 6 ? 7 : 5; set(key, v); };
    box.append(inp);
    ctls[key] = () => { inp.value = P[key]; box.querySelector(".v").textContent = fmt(P[key]); box.querySelector(".fill").style.width = ((P[key] - min) / (max - min) * 100) + "%"; inp.setAttribute("aria-valuetext", fmt(P[key])); };
    return box;
  }
  function set(key, v) {
    P[key] = v; if (key !== "pal" && key !== "morph") P.edited = true;
    if (key === "pal") palClock = 0;
    if (["mirrors", "sym", "lines"].includes(key)) setShape(.6);
    syncCtl(key); now(); kick();
    if (P.edited) { $(".reset").hidden = false; root.querySelectorAll("#tLooks .look").forEach(b => b.setAttribute("aria-pressed", "false")); }
  }
  const syncCtl = k => ctls[k] && ctls[k]();
  const syncAll = () => Object.keys(ctls).forEach(syncCtl);
  SHAPE.forEach(c => $("#tShape").append(control(c)));
  COLOUR.forEach(c => $("#tColour").append(control(c)));
  $(".reset").onclick = () => applyLook(P.look);

  /* transport */
  $("#tPrev").onclick = () => applyLook((P.look + LOOKS.length - 1) % LOOKS.length);
  $("#tNext").onclick = () => applyLook((P.look + 1) % LOOKS.length);
  let tourT = 0; const tourB = $("#tTour");
  tourB.onclick = () => {
    const on = tourB.getAttribute("aria-pressed") !== "true"; tourB.setAttribute("aria-pressed", String(on));
    clearInterval(tourT); if (on) { if (paused) togglePause(); tourT = setInterval(() => applyLook((P.look + 1) % LOOKS.length), 12000); toast("Auto-tour on: a new pattern every 12 s"); }
  };
  const pauseB = $(".pause");
  function togglePause() { paused = !paused; pauseB.setAttribute("aria-pressed", String(paused)); pauseB.setAttribute("aria-label", paused ? "Play" : "Pause");
    pauseB.innerHTML = paused ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'; kick(); }
  pauseB.onclick = togglePause; paused = !paused; togglePause();

  /* captures */
  const caps = []; let wantSnap = false;
  $("#tSnap").onclick = () => { wantSnap = true; kick(); };
  function snap(url) {
    caps.unshift(url); const d = $(".device"); d.classList.add("snapped"); setTimeout(() => d.classList.remove("snapped"), 900);
    toast("Captured. It's in Captures."); renderCaps();
  }
  function renderCaps() {
    const items = caps.map((u, i) => `<a href="${u}" download="glizzy-capture-${caps.length - i}.jpg" aria-label="Download capture ${caps.length - i}"><img src="${u}" alt=""></a>`).join("");
    $("#tFilm").innerHTML = items || '<span class="none">Nothing yet. Press the round button to keep what\'s on the screen.</span>';
    $("#tGrid").innerHTML = items || '<p class="empty"><b>No captures yet</b>Press the round button under the screen. Captures stay in this tab; tap one to download it.</p>';
    const n = $("#tCapN"); n.hidden = !caps.length; n.textContent = caps.length; $("#tCapCount").textContent = caps.length ? caps.length : "";
  }

  /* tabs (below 1024) */
  const tabs = [...root.querySelectorAll(".ttabs [role=tab]")];
  tabs.forEach(b => b.onclick = () => openTab(b.dataset.p));
  function openTab(id) { tabs.forEach(x => x.setAttribute("aria-selected", String(x.dataset.p === id))); root.querySelectorAll(".panel").forEach(p => p.classList.toggle("on", p.id === id)); kick(); }

  /* drag: on the screen or the slice, the painting slides under the mirrors */
  let dragging = false;
  function dragOn(node, scale) {
    let sx = 0, sy = 0;
    node.addEventListener("pointerdown", e => { dragging = true; sx = e.clientX; sy = e.clientY; node.setPointerCapture(e.pointerId); kick(); });
    node.addEventListener("pointermove", e => { if (!dragging) return; const s = scale() / node.clientWidth;
      drag = [-(e.clientX - sx) * s, (e.clientY - sy) * s]; kick(); });
    const up = () => { if (!dragging) return; dragging = false; off[0] += drag[0]; off[1] += drag[1]; drag = [0, 0]; P.edited = P.edited; kick(); };
    node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
  }
  dragOn(screen, () => L.zoom * 1.6);
  dragOn($(".slice"), () => L.zoom * 2.5);

  /* your own picture: square-crop to 512 (POT, so it can mirror-repeat), kept in this tab only */
  function pickFile() { const f = el("input", { type: "file", accept: "image/*" }); f.onchange = () => f.files[0] && addImage(f.files[0]); f.click(); }
  async function addImage(file) {
    if (!/^image\//.test(file.type)) return toast("That isn't a picture. Try a JPEG or PNG.");
    try {
      const bmp = await createImageBitmap(file), s = Math.min(bmp.width, bmp.height), c = document.createElement("canvas"); c.width = c.height = 512;
      c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 512, 512);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      userImgs.splice(0, userImgs.length, { name: file.name.replace(/\.[^.]+$/, "").slice(0, 32) || "Photo", canvas: c });
      P.pic = 3; if (P.pal) set("pal", 0); renderPics(); now(); openTab("tPic"); kick(); toast("Folded. Your picture never leaves this tab.");
    } catch (e) { toast("Couldn't read that picture"); }
  }
  root.addEventListener("dragover", e => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); root.classList.add("drop"); } });
  root.addEventListener("dragleave", e => { if (!root.contains(e.relatedTarget)) root.classList.remove("drop"); });
  root.addEventListener("drop", e => { root.classList.remove("drop"); const f = e.dataTransfer.files[0]; if (f) { e.preventDefault(); addImage(f); } });

  /* public hooks for the beat cards ("Show me") */
  window.Toy = {
    tab: openTab,
    set(k, v) { set(k, v); },
    look: applyLook,
  };

  /* boot */
  size(); renderPics(); renderLooks(); applyLook(0, true); shapeA.splice(0, 3, ...shapeB); L.pal = palTarget();
  syncAll(); now(); renderCaps(); running = true; requestAnimationFrame(step);
  addEventListener("resize", kick);
})();
