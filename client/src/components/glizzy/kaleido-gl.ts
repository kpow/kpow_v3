// The try-it kaleidoscope's engine (port of docs/comps/glizzy-section/toy.js).
// One WebGL1 fragment shader samples a living source picture through an N-fold
// polar mirror. Written from scratch for the web: not the pendant's engine.
// Rules: soft glides (>= 1 s, 0.2 s under reduced motion), no flashes, pauses
// off-screen, DPR capped at 2. The UI lives in KaleidoToy.tsx.

/* ---------------------------------------------------------------- data */
export const PICS: [name: string, note: string][] = [
  ["Lava Cells", "Glowing cells that melt and merge"],
  ["Flora", "Petals that bloom and fold"],
  ["Marbling", "Ink swirling on water"],
];
/** Own ramps, dark to light; names follow the pendant so they feel familiar. */
export const PALS: [name: string, ramp: number[] | null][] = [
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
export const SYM = ["Radial", "Tunnel"];
/** Sacred-geometry plates, in the device's order (glizzy ko_lines.c). */
export const LINES = ["Off", "Flower of Life", "Seed of Life", "Metatron's Cube", "Golden Wheel", "Fibonacci Spiral"];
export const MORPH = ["Off", "Slow", "Medium", "Fast"];
const MORPH_S = [0, 30, 15, 8];

/** Presets: name, mirrors, symmetry, zoom, spin %, speed, lines, palette, hue, vivid %, contrast %, hue drift %.
 *  No 6-mirror preset (no six-pointed core). */
type Look = [string, number, number, number, number, number, number, number, number, number, number, number];
export const LOOKS: Look[] = [
  ["Rose Window", 8, 0, 1.1, 20, 1, 1, 2, 0, 110, 110, 0],
  ["Ember", 10, 0, 1.3, -15, 1, 4, 3, 0, 120, 115, 0],
  ["Ice", 12, 0, 0.9, 10, 0.8, 3, 4, 0, 100, 105, 0],
  ["Bloom", 5, 0, 1.2, 25, 1, 0, 0, 0, 120, 100, 30],
  ["Tidepool", 7, 0, 1.5, -20, 0.7, 5, 5, 0, 110, 110, 10],
  ["Tunnel", 9, 1, 1.0, 10, 1, 0, 1, 0, 120, 110, 0],
];

export interface ToyParams {
  pic: number;
  look: number;
  edited: boolean;
  mirrors: number;
  sym: number;
  zoom: number;
  spin: number;
  speed: number;
  lines: number;
  pal: number;
  hue: number;
  drift: number;
  vivid: number;
  contrast: number;
  invert: number;
  morph: number;
}
export type ParamKey = Exclude<keyof ToyParams, "look" | "edited" | "pic">;

export const INITIAL: ToyParams = {
  pic: 0, look: 0, edited: false, mirrors: 8, sym: 0, zoom: 1.1, spin: 20, speed: 1, lines: 1,
  pal: 2, hue: 0, drift: 0, vivid: 110, contrast: 110, invert: 0, morph: 0,
};

export type Control =
  | { kind: "range"; key: ParamKey; name: string; hint: string; min: number; max: number; step: number; fmt: (v: number) => string }
  | { kind: "seg"; key: ParamKey; name: string; hint: string; opts: string[]; cols?: number }
  | { kind: "bool"; key: ParamKey; name: string; hint: string };

const x = (v: number) => v.toFixed(2) + "×";
export const SHAPE: Control[] = [
  { kind: "range", key: "mirrors", name: "Mirrors", hint: "Slices around the centre", min: 5, max: 16, step: 1, fmt: (v) => String(v) },
  { kind: "seg", key: "sym", name: "Symmetry", hint: "How the mirrors are laid out", opts: SYM },
  { kind: "range", key: "zoom", name: "Zoom", hint: "How close the mirrors look", min: 0.5, max: 3, step: 0.05, fmt: x },
  { kind: "range", key: "spin", name: "Spin", hint: "Turn speed and direction", min: -100, max: 100, step: 5, fmt: (v) => (v > 0 ? "+" : "") + v + "%" },
  { kind: "range", key: "speed", name: "Speed", hint: "How fast everything moves", min: 0.25, max: 3, step: 0.05, fmt: x },
  { kind: "seg", key: "lines", name: "Geometry", hint: "Sacred geometry that glows in the dark gaps", opts: LINES, cols: 2 },
];
export const COLOUR: Control[] = [
  { kind: "seg", key: "pal", name: "Palette", hint: "Starting colours (Morph moves on from it)", opts: PALS.map((p) => p[0]), cols: 3 },
  { kind: "seg", key: "morph", name: "Morph", hint: "Drift through every palette, slowly", opts: MORPH },
  { kind: "range", key: "hue", name: "Hue", hint: "Shift every colour", min: 0, max: 345, step: 15, fmt: (v) => v + "°" },
  { kind: "range", key: "drift", name: "Hue drift", hint: "Colours cycle over time", min: 0, max: 100, step: 5, fmt: (v) => (v ? v + "%" : "Off") },
  { kind: "range", key: "vivid", name: "Vivid", hint: "Colour strength", min: 0, max: 200, step: 10, fmt: (v) => v + "%" },
  { kind: "range", key: "contrast", name: "Contrast", hint: "Darks darker, lights lighter", min: 50, max: 200, step: 10, fmt: (v) => v + "%" },
  { kind: "bool", key: "invert", name: "Invert", hint: "Photo-negative colours" },
];

/** Palette swatch for the segmented control. */
export function swatch(i: number): string {
  const s = PALS[i][1];
  const h = (n: number) => "#" + n.toString(16).padStart(6, "0");
  return s ? `linear-gradient(135deg,${h(s[2])},${h(s[4])})` : "conic-gradient(#FF4FD8,#FFB340,#4DF5A6,#3DE8FF,#A77BFF,#FF4FD8)";
}

/* ---------------------------------------------------------------- GL */
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `precision highp float;
uniform vec2 R;uniform vec4 V;uniform float T,Src,Zoom,Rot,Fold,Grade,Feather,Mix,PalMix,Hue,Viv,Con,Inv,Sv;uniform vec2 Off;
uniform vec2 A,B;uniform vec3 Ln;uniform vec2 LnI;uniform vec3 Pal[6];uniform sampler2D Img;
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
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float fol(vec2 p){float k=.29,d=abs(length(p)-3.*k);for(int i=0;i<5;i++)for(int j=0;j<5;j++){float fi=float(i)-2.,fj=float(j)-2.;if(abs(fi+fj)>2.5)continue;vec2 c=k*(fi*vec2(1.,0.)+fj*vec2(.5,.8660254));d=min(d,abs(length(p-c)-k));}return d;}
vec2 mcc(float k){if(k<.5)return vec2(0.);float a=mod(k-1.,6.)*1.0471976+.5235988;return (k<6.5?.4:.8)*vec2(cos(a),sin(a));}
float meta(vec2 p){float d=1.;for(int i=0;i<13;i++){vec2 a=mcc(float(i));d=min(d,abs(length(p-a)-.2));for(int j=0;j<13;j++){if(j<=i)continue;d=min(d,seg(p,a,mcc(float(j))));}}return d;}
vec2 fold(vec2 p,vec2 S,out float a,out float h){float r=length(p),w=6.2831853/S.x;h=w*.5;a=mod(atan(p.y,p.x),w);a=min(a,w-a);
 return S.y>.5?vec2(-log(max(r,.002))*.6+T*.05,(a/h)*.9-.15):r*vec2(cos(a),sin(a));}
vec3 shade(vec2 p,vec2 S){float a,h;vec2 q=fold(p,S,a,h);
 float cr=cos(Rot),sr=sin(Rot);vec2 s=mat2(cr,sr,-sr,cr)*q*Zoom+Off;
 vec3 c=grade(src(s));
 if(S.y>.5)c*=smoothstep(.0,.22,length(p));
 return c;}
vec3 lines(vec3 c,vec2 p){float a,h,r=length(p),px=2.5/R.x,d=1.;vec2 q=fold(p,Ln.xy,a,h);
 float gt=T*.03;vec2 g=mat2(cos(gt),sin(gt),-sin(gt),cos(gt))*p;
 if(Ln.z<1.5){d=fol(g);}
 else if(Ln.z<2.5){d=min(abs(length(q-vec2(.5,0.))-.5),abs(r-.97));}
 else if(Ln.z<3.5){d=meta(g);}
 else if(Ln.z<4.5){d=min(abs(fract(r*5.)-.5)/5.,r*sin(a));d=min(d,abs(length(q-vec2(.6,.6*tan(h)*.5))-.18));}
 else{float sp=fract((atan(p.y,p.x)/6.2831853)*Ln.x*.5-log(max(r,.01))*1.4+T*.02);d=abs(sp-.5)*r*.6;}
 float ln=LnI.x*.8*smoothstep(px*1.2,0.,d)+LnI.y*.22*exp(-d/(px*4.));float L=dot(c,vec3(.3,.5,.2));
 return c+drift(r*.8+T*.01)*ln*(1.-smoothstep(.12,.55,L))*.9;}
void main(){vec2 uv=(gl_FragCoord.xy-V.xy)/V.zw;vec2 p=uv*2.-1.;float r=length(p);vec3 c;
 if(Fold<.5){vec3 s=src(Off+p*Sv);c=Grade>.5?grade(s):s;gl_FragColor=vec4(c,1.);return;}
 c=shade(p,A);if(Mix>.002)c=mix(c,shade(p,B),Mix);
 if(Ln.z>.5&&LnI.x>.002)c=lines(c,p);
 c*=smoothstep(1.,1.-Feather,r);gl_FragColor=vec4(c,1.);}`;

const UNIFORMS = "R V T Src Zoom Rot Fold Grade Feather Mix PalMix Hue Viv Con Inv Sv Off A B Ln LnI Pal Img".split(" ");

type RGB = [number, number, number];
type Shape = [mirrors: number, sym: number];
type Plate = [mirrors: number, sym: number, lines: number];
const hex = (h: number): RGB => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const ramp = (i: number): RGB[] => (PALS[i][1] ?? []).map(hex);
/** Hue drift: 100 % = this many radians a second at Speed 1x (the device's 1 rad/s x its 0.75 speed scale x a look's usual 0.75 pace). */
const DRIFT_RATE = 0.56;
/** Geometry light, as the device does it (glizzy ko_lines.c, app_kaleido.c). */
const PULSE_S = 9; // the whole plate breathes over this
const LINE_OUT_S = 0.4; // a change: the old plate fades out ...
const LINE_IN_S = 1; // ... then the new one fades in
const wave = (t: number, s: number) => Math.sin((2 * Math.PI * t) / s);
const ease = (a: number, b: number, k: number) => a + (b - a) * k;

export interface EngineHooks {
  /** P changed inside the engine (Morph moved the palette on). */
  onChange: () => void;
  /** A capture is ready (JPEG data URL). */
  onSnap: (url: string) => void;
}

export class KaleidoEngine {
  private gl: WebGLRenderingContext;
  private cv: HTMLCanvasElement;
  private prog: WebGLProgram;
  private buf: WebGLBuffer | null;
  private tex: WebGLTexture | null;
  private U: Record<string, WebGLUniformLocation | null> = {};
  private sctx: CanvasRenderingContext2D | null;

  // live state (glides toward P)
  private L = { zoom: INITIAL.zoom, hue: 0, vivid: 1.1, contrast: 1.1, invert: 0, palMix: 1, pal: ramp(INITIAL.pal) };
  private shapeA: Shape;
  private shapeB: Shape;
  private mix = 0;
  private mixDur = 1;
  private plate: Plate; // on screen; trails P through a fade
  private lineFade = 0;
  private lineT = PULSE_S / 2; // real seconds (not Speed); opens at the pulse's peak
  private t = 0;
  private rot = 0;
  private off: [number, number] = [0, 0];
  private drag: [number, number] = [0, 0];
  private palClock = 0;
  private hueT = 0; // how far Hue drift has turned the colours, radians

  // loop
  private last = 0;
  private running = false;
  private raf = 0;
  private visible = true;
  private paused: boolean;
  private lastInput = performance.now();
  private dragging = false;
  private wantSnap = false;
  private dead = false;

  /** Returns null when WebGL (or the shader) isn't available: show a still instead. */
  static create(P: ToyParams, screen: HTMLElement, slice: HTMLCanvasElement | null, rm: boolean, hooks: EngineHooks): KaleidoEngine | null {
    const cv = document.createElement("canvas");
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    } catch {
      gl = null;
    }
    if (!gl) return null;
    const sh = (t: number, s: string) => {
      const o = gl!.createShader(t)!;
      gl!.shaderSource(o, s);
      gl!.compileShader(o);
      if (!gl!.getShaderParameter(o, gl!.COMPILE_STATUS)) console.error(gl!.getShaderInfoLog(o));
      return o;
    };
    const pg = gl.createProgram();
    if (!pg) return null;
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
    gl.attachShader(pg, vs);
    gl.attachShader(pg, fs);
    gl.linkProgram(pg);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) {
      gl.deleteProgram(pg);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return null;
    }
    return new KaleidoEngine(gl, cv, pg, P, screen, slice, rm, hooks);
  }

  private constructor(
    gl: WebGLRenderingContext,
    cv: HTMLCanvasElement,
    prog: WebGLProgram,
    private P: ToyParams,
    private screen: HTMLElement,
    private slice: HTMLCanvasElement | null,
    private rm: boolean,
    private hooks: EngineHooks,
  ) {
    this.gl = gl;
    this.cv = cv;
    this.prog = prog;
    this.paused = rm;
    gl.useProgram(prog);
    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const n of UNIFORMS) this.U[n] = gl.getUniformLocation(prog, n);
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.sctx = slice?.getContext("2d") ?? null;

    this.applyLook(P.look, true);
    this.shapeA = [P.mirrors, P.sym];
    this.shapeB = [P.mirrors, P.sym];
    this.plate = this.plateTarget();
    this.L.pal = this.palTarget();
    screen.prepend(cv);
    this.size();
  }

  /* ---------------------------------------------------------------- params */
  private palTarget(): RGB[] {
    return this.P.pal ? ramp(this.P.pal) : this.L.pal;
  }

  private plateTarget(): Plate {
    return [this.P.mirrors, this.P.sym, this.P.lines];
  }

  /** The plate on screen trails the look's: fade out, swap, fade in. */
  private stepLines(dt: number) {
    const to = this.plateTarget(), now = this.plate;
    // Flower of Life and Metatron's Cube don't follow the mirrors: no fade for those
    const follows = to[2] === 2 || to[2] >= 4;
    if (to[2] !== now[2] || (follows && (to[0] !== now[0] || to[1] !== now[1]))) {
      this.lineFade = now[2] ? this.lineFade - dt / (this.rm ? 0.1 : LINE_OUT_S) : 0;
      if (this.lineFade <= 0) {
        this.lineFade = 0;
        this.plate = to;
      }
    } else {
      this.lineFade = Math.min(1, this.lineFade + dt / (this.rm ? 0.1 : LINE_IN_S));
    }
  }

  /** Light of the lines and of their halo, 0..1. Pulse low: line 30 %, halo 8 %. */
  private lineLight(): [number, number] {
    const f = this.lineFade, t = this.lineT;
    const glow = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / PULSE_S);
    const gain = (f * f * (3 - 2 * f) * (0.5 + 0.08 * wave(t, 17))) / 0.58;
    return [gain * (0.3 + 0.7 * glow), gain * (0.08 + 0.92 * glow)];
  }

  private setShape(dur: number) {
    const P = this.P, nb: Shape = [P.mirrors, P.sym];
    if (nb.every((v, i) => v === this.shapeB[i])) return;
    if (this.mix > 0.5) this.shapeA = [...this.shapeB];
    this.shapeB = nb;
    this.mix = 0.0001;
    this.mixDur = this.rm ? 0.2 : dur;
  }

  /** Load preset i into P. quiet = no glide (boot and thumbnails). */
  applyLook(i: number, quiet = false) {
    const l = LOOKS[i];
    Object.assign(this.P, {
      look: i, edited: false, mirrors: l[1], sym: l[2], zoom: l[3], spin: l[4], speed: l[5],
      lines: l[6], pal: l[7], hue: l[8], vivid: l[9], contrast: l[10], drift: l[11], invert: 0,
    });
    if (quiet) {
      this.shapeB = [this.P.mirrors, this.P.sym];
      return;
    }
    // a new look starts at its own hue: glide back the short way from wherever drift got to
    const full = 2 * Math.PI, to = (this.P.hue * Math.PI) / 180, from = this.L.hue + this.hueT - to;
    this.L.hue = to + from - full * Math.round(from / full);
    this.hueT = 0;
    this.setShape(1.2);
    this.kick();
  }

  /** One control changed. Mirrors skips 6 (no six-pointed core). */
  set(key: ParamKey, v: number) {
    const P = this.P;
    if (key === "mirrors" && v === 6) v = P.mirrors < 6 ? 7 : 5;
    P[key] = v;
    if (key !== "pal" && key !== "morph") P.edited = true;
    if (key === "pal") this.palClock = 0;
    if (key === "mirrors" || key === "sym") this.setShape(0.6);
    this.kick();
  }

  setPic(i: number) {
    this.P.pic = i;
    this.kick();
  }

  /** The visitor's own picture: square-cropped 512 canvas (POT, so it can mirror-repeat). */
  setImage(c: HTMLCanvasElement) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    this.kick();
  }

  setPaused(p: boolean) {
    this.paused = p;
    this.kick();
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (v) this.kick();
  }

  snap() {
    this.wantSnap = true;
    this.kick();
  }

  /* ---------------------------------------------------------------- render */
  private uniforms(fold: number, grade: number, w: number, h: number, vx: number, vy: number) {
    const { gl, U, L, P } = this;
    gl.viewport(vx, vy, w, h);
    gl.uniform2f(U.R, w, h);
    gl.uniform4f(U.V, vx, vy, w, h);
    gl.uniform1f(U.T, this.t);
    gl.uniform1f(U.Src, P.pic < 3 ? P.pic : 3);
    gl.uniform1f(U.Zoom, L.zoom);
    gl.uniform1f(U.Rot, this.rot);
    gl.uniform1f(U.Fold, fold);
    gl.uniform1f(U.Grade, grade);
    gl.uniform1f(U.Feather, 0.012);
    gl.uniform1f(U.Mix, this.mix);
    gl.uniform1f(U.PalMix, L.palMix);
    gl.uniform1f(U.Hue, L.hue + this.hueT);
    gl.uniform1f(U.Viv, L.vivid);
    gl.uniform1f(U.Con, L.contrast);
    gl.uniform1f(U.Inv, L.invert);
    gl.uniform1f(U.Sv, L.zoom * 1.25);
    gl.uniform2f(U.Off, this.off[0] + this.drag[0], this.off[1] + this.drag[1]);
    gl.uniform2f(U.A, ...this.shapeA);
    gl.uniform2f(U.B, ...this.shapeB);
    gl.uniform3f(U.Ln, ...this.plate);
    gl.uniform2f(U.LnI, ...this.lineLight());
    gl.uniform3fv(U.Pal, new Float32Array(L.pal.flat()));
  }

  private size() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(this.screen.clientWidth * d) || 400);
    if (this.cv.width !== w) this.cv.width = this.cv.height = w;
  }

  /** Copy the top-left n x n of the GL canvas into a fresh 2D canvas. */
  private grab(n: number): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    c.getContext("2d")?.drawImage(this.cv, 0, 0, n, n, 0, 0, n, n);
    return c;
  }

  /** The painting, unfolded, with the wedge the mirrors copy. */
  private drawSlice() {
    const slice = this.slice, sctx = this.sctx;
    if (!slice || !sctx || !slice.offsetParent) return;
    const n = 256;
    this.uniforms(0, 1, n, n, 0, this.cv.height - n);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    if (slice.width !== n) slice.width = slice.height = n;
    sctx.drawImage(this.cv, 0, 0, n, n, 0, 0, n, n);
    // y flips between GL and canvas
    const c = n / 2, rp = c / 1.25, w = (Math.PI * 2) / this.shapeB[0], a0 = -this.rot, a1 = -this.rot - w / 2;
    sctx.save();
    sctx.fillStyle = "rgba(0,0,0,.5)";
    sctx.beginPath();
    sctx.rect(0, 0, n, n);
    sctx.moveTo(c, c);
    sctx.arc(c, c, rp, -a0, -a1, true);
    sctx.closePath();
    sctx.fill("evenodd");
    sctx.strokeStyle = "#3DE8FF";
    sctx.lineWidth = 2;
    sctx.shadowColor = "rgba(61,232,255,.6)";
    sctx.shadowBlur = 8;
    sctx.beginPath();
    sctx.moveTo(c, c);
    sctx.arc(c, c, rp, -a0, -a1, true);
    sctx.closePath();
    sctx.stroke();
    sctx.restore();
  }

  private frame() {
    this.size();
    this.drawSlice();
    this.uniforms(1, 1, this.cv.width, this.cv.height, 0, 0);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    if (this.wantSnap) {
      this.wantSnap = false;
      this.hooks.onSnap(this.cv.toDataURL("image/jpeg", 0.9));
    }
  }

  /* ---------------------------------------------------------------- loop */
  private step = (now: number) => {
    if (this.dead) return;
    const { P, L } = this;
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    const moving = !this.paused;
    if (moving) {
      this.t += dt * P.speed;
      this.lineT += dt;
      this.hueT = (this.hueT + (P.drift / 100) * DRIFT_RATE * P.speed * dt) % (2 * Math.PI);
      this.rot += ((dt * P.spin) / 100) * 0.35 * P.speed;
      this.off[0] += dt * 0.02 * Math.sin(this.t * 0.05);
      this.off[1] += dt * 0.02 * Math.cos(this.t * 0.037);
    }
    const k = this.rm ? 1 : 1 - Math.exp(-dt * 3.2); // ~1 s glide
    L.zoom = ease(L.zoom, P.zoom, k);
    L.hue = ease(L.hue, (P.hue * Math.PI) / 180, k);
    L.vivid = ease(L.vivid, P.vivid / 100, k);
    L.contrast = ease(L.contrast, P.contrast / 100, k);
    L.invert = ease(L.invert, P.invert, k);
    L.palMix = ease(L.palMix, P.pal ? 1 : 0, k);
    if (P.morph && moving) {
      // drift round the ramps: hold, then a long blend
      this.palClock += dt;
      if (this.palClock > MORPH_S[P.morph]) {
        this.palClock = 0;
        P.pal = (P.pal % (PALS.length - 1)) + 1;
        this.hooks.onChange();
      }
    }
    const tgt = this.palTarget(), kp = this.rm ? 1 : 1 - Math.exp(-dt * (P.morph ? 0.9 : 3.2));
    L.pal = L.pal.map((c, i) => c.map((v, j) => ease(v, tgt[i][j], kp)) as RGB);
    if (this.mix > 0) {
      this.mix += dt / this.mixDur;
      if (this.mix >= 1) {
        this.shapeA = [...this.shapeB];
        this.mix = 0;
      }
    }
    this.stepLines(dt);
    this.frame();
    const settling = this.mix > 0 || this.lineFade < 1 || Math.abs(L.zoom - P.zoom) > 1e-3 || Math.abs(L.palMix - (P.pal ? 1 : 0)) > 1e-3;
    if (this.visible && (moving || settling || this.dragging || now - this.lastInput < 1200)) this.raf = requestAnimationFrame(this.step);
    else this.running = false;
  };

  kick() {
    this.lastInput = performance.now();
    if (!this.running && this.visible && !this.dead) {
      this.running = true;
      this.last = 0;
      this.raf = requestAnimationFrame(this.step);
    }
  }

  /* ---------------------------------------------------------------- thumbnails (rendered once) */
  private thumb(n: number, setup: () => void): string {
    const saved = {
      P: { ...this.P }, A: [...this.shapeA] as Shape, B: [...this.shapeB] as Shape, mix: this.mix,
      plate: this.plate, lineFade: this.lineFade, lineT: this.lineT, pal: this.L.pal, palMix: this.L.palMix, zoom: this.L.zoom, rot: this.rot,
    };
    setup();
    this.size();
    this.uniforms(1, 1, n, n, 0, this.cv.height - n);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
    const url = this.grab(n).toDataURL();
    Object.assign(this.P, saved.P);
    this.shapeA = saved.A;
    this.shapeB = saved.B;
    this.mix = saved.mix;
    this.plate = saved.plate;
    this.lineFade = saved.lineFade;
    this.lineT = saved.lineT;
    this.L.pal = saved.pal;
    this.L.palMix = saved.palMix;
    this.L.zoom = saved.zoom;
    this.rot = saved.rot;
    return url;
  }

  lookThumb(i: number): string {
    return this.thumb(140, () => {
      this.applyLook(i, true);
      this.shapeA = [...this.shapeB];
      this.mix = 0;
      this.plate = this.plateTarget();
      this.lineFade = 1;
      this.lineT = PULSE_S / 2;
      this.L.pal = this.palTarget();
      this.L.palMix = this.P.pal ? 1 : 0;
      this.L.zoom = this.P.zoom;
      this.rot = 0.3;
    });
  }

  /** A built-in source, unfolded and ungraded. */
  picThumb(i: number): string {
    const n = 120, pic = this.P.pic, gl = this.gl;
    this.P.pic = i;
    this.size();
    this.uniforms(0, 0, n, n, 0, this.cv.height - n);
    gl.uniform1f(this.U.Sv, 1.5);
    gl.uniform2f(this.U.Off, 0, 0);
    gl.uniform1f(this.U.T, 3);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.P.pic = pic;
    return this.grab(n).toDataURL();
  }

  /* ---------------------------------------------------------------- drag: the painting slides under the mirrors */
  bindDrag(node: HTMLElement, factor: number): () => void {
    let sx = 0, sy = 0, id = -1;
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      this.dragging = true;
      sx = e.clientX;
      sy = e.clientY;
      id = e.pointerId;
      node.setPointerCapture(id);
      this.kick();
    };
    const move = (e: PointerEvent) => {
      if (!this.dragging || e.pointerId !== id) return;
      const s = (this.L.zoom * factor) / node.clientWidth;
      this.drag = [-(e.clientX - sx) * s, (e.clientY - sy) * s];
      this.kick();
    };
    const up = () => {
      if (!this.dragging) return;
      this.dragging = false;
      this.off[0] += this.drag[0];
      this.off[1] += this.drag[1];
      this.drag = [0, 0];
      this.kick();
    };
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
    return () => {
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
    };
  }

  /** Stop the loop, free GL objects, drop the context and the canvas. */
  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.running = false;
    const gl = this.gl;
    gl.deleteTexture(this.tex);
    gl.deleteBuffer(this.buf);
    gl.deleteProgram(this.prog);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.cv.remove();
  }
}
