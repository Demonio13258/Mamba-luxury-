// Acting helpers shared by the series: every card a pure function of the frame.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Outfit, Expr, ExprIn, FrontOpts, SideOpts, fxShadow, fxContact } from "./toon";
import { Place, FxPlace } from "./cards";
import { V3, ease } from "./core";
import { drawZ, drawPuff, drawConfetti } from "./draw";

export type Stage = { places: Place[]; fx: FxPlace[] };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3; golden: boolean };
/** what a stage function gets: f frame, n frames since the shot began, name of the shot */
export type C = { f: number; n: number; name: string; cam: CamInfo; out: Stage };
export type StageFn = (c: C) => void;
export const TAU = Math.PI * 2;
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- helpers ----------------
const LID = [0.5, 1, 1, 0.5];
export const lid = (f: number, i: number) => { const P = 74 + 23 * hh(i, 5), n = Math.floor((f + 90 * hh(i, 6)) % P); return n < 4 ? LID[n] : 0; };
/** expressions that slide over 8 f, half-way on the key frame - 2 */
export const ex = (f: number, seq: [number, Expr][]): ExprIn => {
  let e: ExprIn = seq[0][1];
  for (let i = 1; i < seq.length; i++) { const k = ease((f - seq[i][0] + 6) / 8); if (k <= 0) break; e = k >= 1 ? seq[i][1] : { from: e, to: seq[i][1], k: Math.round(k * 20) / 20 }; }
  return e;
};
const tier = (d: number): [number, number, number] => (d < 3.4 ? [1800, 3000, 3.0] : d < 7.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
const ser = (o: object) => JSON.stringify(o, (_, v) => (typeof v === "number" ? Math.round(v * 40) / 40 : v));
const okeys = new Map<Outfit, number>();
const okey = (o: Outfit) => { let k = okeys.get(o); if (k === undefined) { k = okeys.size; okeys.set(o, k); } return k; };
const light2D = (c: CamInfo, m: boolean) => Math.round(Math.atan2(-c.sun.y, c.sun.dot(c.right) * (m ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);
export const TAIL = "#c9b68f", CONTACT = "#9d8a72";
export const blob = (c: C, x: number, y: number, z: number, sc = 1, long = 1) => {
  const S = c.cam.sun, hl = Math.hypot(S.x, S.z) || 1, ox = -S.x / hl, oz = -S.z / hl, rot = Math.atan2(-ox, -oz), n = c.out.fx.length * 0.0006;
  if (!c.cam.golden) c.out.fx.push({ key: `blob|shadow`, cw: 128, ch: 256, draw: (p) => fxShadow(p, TAIL), x: x + ox * 0.42 * sc, y: y + 0.03 + n, z: z + oz * 0.42 * sc, w: 0.72 * sc * long, h: 1.35 * sc, flat: true, rot });
  c.out.fx.push({ key: `blob|contact`, cw: 128, ch: 128, draw: (p) => fxContact(p, CONTACT), x, y: y + 0.045 + n, z, w: 0.62 * sc * long, h: 0.42 * sc, flat: true, rot: 0 });
};
type X = { scale?: number; roll?: number; sy?: number; noBlob?: boolean; still?: boolean; over?: (p: Pen) => void; ok?: string; y?: number; long?: number };
export const put = (c: C, side: boolean, mirror: boolean, o: Outfit, seed: number, at: V3, opts: FrontOpts & SideOpts, x: X) => {
  const sc = x.scale ?? 1, d = c.cam.pos.distanceTo(new THREE.Vector3(at[0], at[1] + 1.2, at[2])) / sc, [w, h, k] = tier(d);
  const all = { ...opts, light: light2D(c.cam, mirror), seed: (seed % 7) + 1 }, t = c.f / 30;
  const draw = (p: Pen) => { if (side) bodySide(p, o, all as SideOpts); else bodyFront(p, o, all as FrontOpts); x.over?.(p); };
  const sy = (x.sy ?? 1) * (1 + 0.012 * Math.sin((TAU * t) / 2.6 + seed * 1.7)), roll = (x.roll ?? 0) + (x.still ? 0 : 0.014 * Math.sin((TAU * t) / 3.7 + seed * 2.1));
  c.out.places.push({ key: `${side ? "S" : "F"}${okey(o)}|${ser(all)}|${x.ok ?? ""}`, draw, x: at[0], y: at[1] + (x.y ?? 0), z: at[2], scale: sc, mirror, roll, size: [w, h, k], sy });
  if (!x.noBlob) blob(c, at[0], at[1], at[2], sc, x.long);
};
/** someone facing the lens; alive by default: blink, breath, drifting head */
export const fr = (c: C, o: Outfit, seed: number, at: V3, fo: FrontOpts, x: X = {}) => {
  const t = c.f / 30;
  put(c, false, false, o, seed, at, { mode: "stand", blink: lid(c.f, seed), headTilt: 3 * Math.sin(t * 1.25 + seed * 1.9), look: 0.25 * Math.round(Math.sin(t * 0.8 + seed * 2.3)), ...fo } as FrontOpts & SideOpts, x);
};
export const sd = (c: C, o: Outfit, seed: number, at: V3, dx: number, dz: number, so: SideOpts, x: X = {}) =>
  put(c, true, dx * c.cam.right.x + dz * c.cam.right.z < 0, o, seed, at, { mode: "stand", blink: lid(c.f, seed), ...so } as FrontOpts & SideOpts, x);
export const puff = (c: C, x: number, y: number, z: number, t: number, s: number, rgb?: string) => {
  if (t <= 0 || t >= 1) return; const q = Math.round(t * 14) / 14;
  c.out.fx.push({ key: `puff|${q}|${rgb ?? ""}`, cw: 300, ch: 300, draw: (p) => drawPuff(p, q, rgb), x, y: Math.max(y + 0.12 * s + 0.35 * t * s, 0.44 * s * (0.7 + 0.7 * t)), z, w: s * (0.7 + 0.7 * t), h: s * (0.7 + 0.7 * t), soft: true });
};
/** running along (dx, dz): two-bone run cycle, hop, lean and dust at the heels */
export const run = (c: C, o: Outfit, seed: number, x: number, z: number, dx: number, dz: number, op: { expr?: ExprIn; hz?: number; dust?: number; hop?: number; flush?: number; sweat?: boolean; front?: FrontOpts; over?: (p: Pen) => void; ok?: string; vel?: number } = {}) => {
  const { f, cam } = c, hz = op.hz ?? 1.45, ph = (f / 30) * hz + hh(seed, 9), phase = ph - Math.floor(ph), hop = (op.hop ?? 0.075) * Math.abs(Math.sin(TAU * phase));
  const tx = cam.pos.x - x, tz = cam.pos.z - z, co = (tx * dx + tz * dz) / (Math.hypot(tx, tz) || 1), side = co < 0.6;
  if (side) {
    const m = dx * cam.right.x + dz * cam.right.z < 0;
    put(c, true, m, o, seed, [x, 0, z], { mode: "march", phase, stride: 1.28 * Math.max(0.35, Math.sqrt(1 - co * co)), stomp: 1.35, expr: op.expr ?? "neutral", blink: lid(f, seed), flush: op.flush, ...(op.sweat ? { sweat: ((f + seed * 5) % 16) / 14 } : {}) } as SideOpts & FrontOpts, { y: hop, roll: m ? 0.09 : -0.09, still: true });
  } else put(c, false, false, o, seed, [x, 0, z], { mode: "march", phase, lift: 105, expr: op.expr ?? "neutral", blink: lid(f, seed), headTilt: 5 * Math.sin(TAU * phase), look: 0, flush: op.flush, ...op.front } as FrontOpts & SideOpts, { y: hop, still: true, over: op.over, ok: op.ok });
  const n = op.dust ?? 2, v = op.vel ?? 0.11;
  for (let k = 0; k < n; k++) { const age = (((f + seed * 3) % 7) + k * 7) / 21; puff(c, x - dx * (0.25 + age * 21 * v), 0, z - dz * (0.25 + age * 21 * v), age, 0.55); }
};
export const zzz = (c: C, x: number, y: number, z: number, from = 0, s = 1) => {
  for (let i = 0; i < 3; i++) {
    const n = c.f - from - i * 16; if (n < 0) continue;
    const u = (n % 48) / 48, sz = s * (0.13 + 0.22 * u) * Math.min(1, u * 8) * (u > 0.88 ? (1 - u) / 0.12 : 1); if (sz < 0.02) continue;
    c.out.fx.push({ key: "zz", cw: 200, ch: 200, draw: drawZ, x, y: y + 0.95 * u * s, z: z + (0.16 * Math.sin(u * 7) + 0.35 * u) * s, w: sz, h: sz, rot: 0.25 * Math.sin(u * 6) });
  }
};
export const card = (c: C, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) => c.out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
export const confetti = (c: C, f0: number, x0: number, z0: number, n = 46) => {
  for (let i = 0; i < n; i++) {
    const t = (c.f - f0 - 14 * hh(i, 1)) / 30; if (t < 0) continue;
    const y = 4.2 + 1.4 * hh(i, 2) - 1.25 * ((t + 0) % 3.4); if (y < 0.05) continue;
    card(c, `cf${i % 5}`, 100, 100, (p) => drawConfetti(p, i), x0 + (hh(i, 3) - 0.5) * 4.6 + 0.2 * Math.sin(t * 4 + i), y, z0 + (hh(i, 4) - 0.5) * 4, 0.1 * Math.abs(Math.cos(t * 7 + i)) + 0.02, 0.1, t * 3 + i);
  }
};
/** a drawing on a card, with canvas detail by distance: w, h = metres, cw x ch = drawing units; mirror flips it */
export const pic = (c: C, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, h: number, o: { rot?: number; mirror?: boolean; soft?: boolean; w?: number } = {}) => {
  const d = c.cam.pos.distanceTo(new THREE.Vector3(x, y, z)) / h, need = 3800 / (d * ch), k = [0.35, 0.5, 0.7, 1, 1.4, 2, 2.8].find((q) => q >= need) ?? 2.8, w = o.w ?? (h * cw) / ch;
  c.out.fx.push({ key: `${key}|${k}`, cw: Math.round(cw * k), ch: Math.round(ch * k), k, draw, x, y, z, w: o.mirror ? -w : w, h, rot: o.rot, soft: o.soft });
};
/** 0 -> 1 pop with overshoot from frame f0 */
export const pop = (f: number, f0: number, d = 5) => { const n = f - f0; if (n <= 0) return 0; if (n < d) return 1.12 * (1 - (1 - n / d) ** 2); return 1 + 0.12 * Math.exp(-(n - d) / 3) * Math.cos((n - d) * 0.8); };
/** a face that talks between two frames */
export const talk = (f: number, a: number, b: number) => (f >= a && f < b ? Math.round(5 * Math.abs(Math.sin(f * 0.75))) / 5 : 0);
