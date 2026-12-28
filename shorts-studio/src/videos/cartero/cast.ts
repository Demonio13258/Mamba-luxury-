// Who stands where, doing what, per shot: stage(id, f, cam) -> cards for world.ts. Pure function of the frame.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, townsfolk, Outfit, Expr, ExprIn, FrontOpts, SideOpts, mix, fxShadow, fxContact, fxStars, fxBurst, INK } from "./toon";
import { Place, FxPlace } from "./cards";
import { V3, clamp01, lerp, ease, ramp, hit, camAt, NAP, TREE, packZ, chaseX, lorzZ, carZ, hungryZ, staggerZ, lorzFin, carFin, hicksZ, lastZ, felixFin } from "./story";
import { drawDog, drawRat, drawApple, drawWorm, drawScissors, drawBottle, drawZ, drawCloth, drawPuff, drawConfetti, drawThought, drawSwirl, drawFly, drawTicks } from "./draw";

export type Stage = { places: Place[]; fx: FxPlace[] };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3; golden: boolean };
type P2 = [number, number];
type C = { f: number; cam: CamInfo; out: Stage };
const TAU = Math.PI * 2;
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- the cast ----------------
const TAN = "#e6ad7c";
const FELIX: Outfit = { jacket: "#f6f0e2", pants: "#5b5470", boots: "#7a4a2c", hat: "straw", moustache: "#3a2618", skin: TAN, legs: "long", buttons: "#c9bfa8" };
const FELIX_S: Outfit = { ...FELIX, legs: "short" };
const ath = (jacket: string, pants: string, skin: string, x: Partial<Outfit> = {}): Outfit => ({ jacket, pants, skin, boots: "#4a3426", hat: null, legs: "short", vest: true, ...x });
const LORZ = ath("#d8453c", "#f3ead6", "#f2c7a0", { moustache: "#c98a3a" });
const HICKS = ath("#f4f1ea", "#3f6fb5", "#f0cdb0", { moustache: "#2c2024" });
const BRUNO = ath("#3f7fc0", "#f0e6d0", "#e8b890", { build: "stout", beard: "#8a4a24" });
const LEN = ath("#f3c53a", "#2f6a43", "#8d5a3a");
const MATE1: Outfit = { jacket: "#6a5240", pants: "#3b3f52", boots: "#2f2620", hat: "bowler", skin: "#f0c8a0", moustache: "#6a4424", tie: "#b03a3a", legs: "long" };
const MATE2: Outfit = { jacket: "#4d6a5a", pants: "#3b3f52", boots: "#2f2620", hat: "bowler", skin: "#e8b890", moustache: "#2c2024", legs: "long", build: "tall" };
const DRIVER: Outfit = { jacket: "#c9b48a", pants: "#4a3f38", boots: "#2f2620", hat: "cap", cap: "#8a6a44", skin: "#efc39a", glasses: true, moustache: "#4a3020" };
const VESTS = ["#3f7fc0", "#e07a34", "#5aa352", "#f4f1ea", "#8a5ab0", "#e7b83a", "#3a9a9a", "#d85a7a"], SK = ["#f2c7a0", "#e2ab7e", "#f0d0b4", "#c98d62", "#8d5a3a"];
const runnerOf = (i: number) => ath(VESTS[i % 8], i % 3 ? "#f3ead6" : "#4a4660", SK[(i * 3) % 5], i % 4 === 1 ? { moustache: "#3a2618" } : i % 4 === 2 ? { hat: "cap", cap: ["#c23b3b", "#3f6fb5", "#e7b83a"][i % 3] } : i % 7 === 3 ? { beard: "#5a3a22" } : {});
const folk = (v: number): Outfit => { const o = townsfolk(v); return v % 2 ? o : { ...o, hat: ["tophat", "bowler", "straw"][(v >> 1) % 3], legs: "long", moustache: v % 4 ? "#4a3020" : undefined }; };
const FOLK = Array.from({ length: 12 }, (_, v) => folk(v));

// ---------------- helpers ----------------
const LID = [0.5, 1, 1, 0.5];
const lid = (f: number, i: number) => { const P = 74 + 23 * hh(i, 5), n = Math.floor((f + 90 * hh(i, 6)) % P); return n < 4 ? LID[n] : 0; };
/** expressions that slide over 8 f, half-way on the key frame - 2 */
const ex = (f: number, seq: [number, Expr][]): ExprIn => {
  let e: ExprIn = seq[0][1];
  for (let i = 1; i < seq.length; i++) { const k = ease((f - seq[i][0] + 6) / 8); if (k <= 0) break; e = k >= 1 ? seq[i][1] : { from: e, to: seq[i][1], k: Math.round(k * 20) / 20 }; }
  return e;
};
const tier = (d: number): [number, number, number] => (d < 3.4 ? [1800, 3000, 3.0] : d < 7.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
const ser = (o: object) => JSON.stringify(o, (_, v) => (typeof v === "number" ? Math.round(v * 40) / 40 : v));
const okeys = new Map<Outfit, number>();
const okey = (o: Outfit) => { let k = okeys.get(o); if (k === undefined) { k = okeys.size; okeys.set(o, k); } return k; };
const light2D = (c: CamInfo, m: boolean) => Math.round(Math.atan2(-c.sun.y, c.sun.dot(c.right) * (m ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);
const TAIL = "#c9b68f", CONTACT = "#9d8a72";
const blob = (c: C, x: number, y: number, z: number, sc = 1, long = 1) => {
  const S = c.cam.sun, hl = Math.hypot(S.x, S.z) || 1, ox = -S.x / hl, oz = -S.z / hl, rot = Math.atan2(-ox, -oz), n = c.out.fx.length * 0.0006;
  if (!c.cam.golden) c.out.fx.push({ key: `blob|shadow`, cw: 128, ch: 256, draw: (p) => fxShadow(p, TAIL), x: x + ox * 0.42 * sc, y: y + 0.03 + n, z: z + oz * 0.42 * sc, w: 0.72 * sc * long, h: 1.35 * sc, flat: true, rot });
  c.out.fx.push({ key: `blob|contact`, cw: 128, ch: 128, draw: (p) => fxContact(p, CONTACT), x, y: y + 0.045 + n, z, w: 0.62 * sc * long, h: 0.42 * sc, flat: true, rot: 0 });
};
type X = { scale?: number; roll?: number; sy?: number; noBlob?: boolean; still?: boolean; over?: (p: Pen) => void; ok?: string; y?: number; long?: number };
const put = (c: C, side: boolean, mirror: boolean, o: Outfit, seed: number, at: V3, opts: FrontOpts & SideOpts, x: X) => {
  const sc = x.scale ?? 1, d = c.cam.pos.distanceTo(new THREE.Vector3(at[0], at[1] + 1.2, at[2])) / sc, [w, h, k] = tier(d);
  const all = { ...opts, light: light2D(c.cam, mirror), seed: (seed % 7) + 1 }, t = c.f / 30;
  const draw = (p: Pen) => { if (side) bodySide(p, o, all as SideOpts); else bodyFront(p, o, all as FrontOpts); x.over?.(p); };
  const sy = (x.sy ?? 1) * (1 + 0.012 * Math.sin((TAU * t) / 2.6 + seed * 1.7)), roll = (x.roll ?? 0) + (x.still ? 0 : 0.014 * Math.sin((TAU * t) / 3.7 + seed * 2.1));
  c.out.places.push({ key: `${side ? "S" : "F"}${okey(o)}|${ser(all)}|${x.ok ?? ""}`, draw, x: at[0], y: at[1] + (x.y ?? 0), z: at[2], scale: sc, mirror, roll, size: [w, h, k], sy });
  if (!x.noBlob) blob(c, at[0], at[1], at[2], sc, x.long);
};
/** someone facing the lens; alive by default: blink, breath, drifting head */
const fr = (c: C, o: Outfit, seed: number, at: V3, fo: FrontOpts, x: X = {}) => {
  const t = c.f / 30;
  put(c, false, false, o, seed, at, { mode: "stand", blink: lid(c.f, seed), headTilt: 3 * Math.sin(t * 1.25 + seed * 1.9), look: 0.25 * Math.round(Math.sin(t * 0.8 + seed * 2.3)), ...fo } as FrontOpts & SideOpts, x);
};
const sd = (c: C, o: Outfit, seed: number, at: V3, dx: number, dz: number, so: SideOpts, x: X = {}) =>
  put(c, true, dx * c.cam.right.x + dz * c.cam.right.z < 0, o, seed, at, { mode: "stand", blink: lid(c.f, seed), ...so } as FrontOpts & SideOpts, x);
const puff = (c: C, x: number, y: number, z: number, t: number, s: number, rgb?: string) => {
  if (t <= 0 || t >= 1) return; const q = Math.round(t * 14) / 14;
  c.out.fx.push({ key: `puff|${q}|${rgb ?? ""}`, cw: 300, ch: 300, draw: (p) => drawPuff(p, q, rgb), x, y: Math.max(y + 0.12 * s + 0.35 * t * s, 0.44 * s * (0.7 + 0.7 * t)), z, w: s * (0.7 + 0.7 * t), h: s * (0.7 + 0.7 * t), soft: true });
};
/** running along (dx, dz): two-bone run cycle, hop, lean and dust at the heels */
const run = (c: C, o: Outfit, seed: number, x: number, z: number, dx: number, dz: number, op: { expr?: ExprIn; hz?: number; dust?: number; hop?: number; flush?: number; sweat?: boolean; front?: FrontOpts; over?: (p: Pen) => void; ok?: string; vel?: number } = {}) => {
  const { f, cam } = c, hz = op.hz ?? 1.45, ph = (f / 30) * hz + hh(seed, 9), phase = ph - Math.floor(ph), hop = (op.hop ?? 0.075) * Math.abs(Math.sin(TAU * phase));
  const tx = cam.pos.x - x, tz = cam.pos.z - z, co = (tx * dx + tz * dz) / (Math.hypot(tx, tz) || 1), side = co < 0.6;
  if (side) {
    const m = dx * cam.right.x + dz * cam.right.z < 0;
    put(c, true, m, o, seed, [x, 0, z], { mode: "march", phase, stride: 1.28 * Math.max(0.35, Math.sqrt(1 - co * co)), stomp: 1.35, expr: op.expr ?? "neutral", blink: lid(f, seed), flush: op.flush, ...(op.sweat ? { sweat: ((f + seed * 5) % 16) / 14 } : {}) } as SideOpts & FrontOpts, { y: hop, roll: m ? 0.09 : -0.09, still: true });
  } else put(c, false, false, o, seed, [x, 0, z], { mode: "march", phase, lift: 105, expr: op.expr ?? "neutral", blink: lid(f, seed), headTilt: 5 * Math.sin(TAU * phase), look: 0, flush: op.flush, ...op.front } as FrontOpts & SideOpts, { y: hop, still: true, over: op.over, ok: op.ok });
  const n = op.dust ?? 2, v = op.vel ?? 0.11;
  for (let k = 0; k < n; k++) { const age = (((f + seed * 3) % 7) + k * 7) / 21; puff(c, x - dx * (0.25 + age * 21 * v), 0, z - dz * (0.25 + age * 21 * v), age, 0.55); }
};
const zzz = (c: C, x: number, y: number, z: number, from = 0, s = 1) => {
  for (let i = 0; i < 3; i++) {
    const n = c.f - from - i * 16; if (n < 0) continue;
    const u = (n % 48) / 48, sz = s * (0.13 + 0.22 * u) * Math.min(1, u * 8) * (u > 0.88 ? (1 - u) / 0.12 : 1); if (sz < 0.02) continue;
    c.out.fx.push({ key: "zz", cw: 200, ch: 200, draw: drawZ, x, y: y + 0.95 * u * s, z: z + (0.16 * Math.sin(u * 7) + 0.35 * u) * s, w: sz, h: sz, rot: 0.25 * Math.sin(u * 6) });
  }
};
const card = (c: C, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, rot = 0, soft = false) => c.out.fx.push({ key, cw, ch, draw, x, y, z, w, h, rot, soft });
const green = (o: Outfit, k: number): Outfit => { const q = Math.round(clamp01(k) * 10); let r = GREEN.get(okey(o) * 100 + q); if (!r) { r = { ...o, skin: mix(o.skin!, "#9dc257", (q / 10) * 0.8) }; GREEN.set(okey(o) * 100 + q, r); } return r; };
const GREEN = new Map<number, Outfit>();
/** the crowd on both sides of the arch. mood: 0 watching, 1 cheering, 2 cross */
const crowd = (c: C, mood: (i: number) => 0 | 1 | 2, z0 = -13, z1 = 16) => {
  let i = 0;
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let z = -13; z < 16; z += 0.86, i++) {
    if (z < z0 || z > z1) continue;
    const v = Math.floor(hh(i, 1) * 12), m = mood(i), x = s * (4.15 + r * 0.72 + 0.16 * hh(i, 2)), hop = m === 1 ? 0.12 * Math.abs(Math.sin((c.f / 30) * (6 + 2 * hh(i, 3)) + i)) : m === 2 ? 0.04 * Math.abs(Math.sin((c.f / 30) * 9 + i)) : 0;
    const e: Expr = m === 1 ? (i % 2 ? "laugh" : "joy") : m === 2 ? (i % 3 ? "stern" : "shock") : i % 3 ? "smile" : "neutral";
    fr(c, FOLK[v], i % 7, [x, r * 0.34, z + 0.3 * hh(i, 4)], { expr: e, headTilt: [-6, 0, 6][Math.floor(hh(i + Math.floor((c.f + 60 * hh(i, 7)) / 48), 8) * 3)], look: s > 0 ? -0.5 : 0.5, blink: lid(c.f, i) > 0.7 ? 1 : 0, ...(m === 1 ? { arm: i % 2 ? "up" : "fist" } : m === 2 ? { arm: i % 2 ? "fist" : "point" } : {}) }, { y: hop, noBlob: r > 0, roll: 0.03 * Math.sin((c.f / 30) * 1.9 + i) });
  }
};
const confetti = (c: C, f0: number, x0: number, z0: number, n = 46) => {
  for (let i = 0; i < n; i++) {
    const t = (c.f - f0 - 14 * hh(i, 1)) / 30; if (t < 0) continue;
    const y = 4.2 + 1.4 * hh(i, 2) - 1.25 * ((t + 0) % 3.4); if (y < 0.05) continue;
    card(c, `cf${i % 5}`, 100, 100, (p) => drawConfetti(p, i), x0 + (hh(i, 3) - 0.5) * 4.6 + 0.2 * Math.sin(t * 4 + i), y, z0 + (hh(i, 4) - 0.5) * 4, 0.1 * Math.abs(Math.cos(t * 7 + i)) + 0.02, 0.1, t * 3 + i);
  }
};
/** Felix asleep against the hay: k 1 = lying, 0 = standing; the card turns about the soles */
const LIE = 1.27;
const sleeper = (c: C, o: Outfit, k: number, fo: FrontOpts, x: X = {}) => fr(c, o, 2, NAP, { headTilt: 0, look: 0, ...fo }, { roll: LIE * k, y: 0.3 * clamp01(k), still: true, long: 1 + 1.6 * clamp01(k), noBlob: k > 0.4, ...x });
const SLEEP: FrontOpts = { expr: "content", blink: 1, handR: [345, 520], handL: [255, 540], armK: 1 };
const bruise = INK;

// ---------------- the shots ----------------
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, c: C = { f, cam, out }, t = f / 30, br = Math.sin((TAU * f) / 70);
  switch (id) {
    case 1: {
      sleeper(c, FELIX_S, 1, { ...SLEEP, shoulder: 6 + 6 * br, handR: [345, 520 - 7 * br], handL: [255, 540 - 7 * br] }, { sy: 1 + 0.012 * br });
      zzz(c, NAP[0] + 0.3, 0.85, 214.2, -40, 1);
      for (let i = 0; i < 11; i++) run(c, runnerOf(i), i, -0.9 + 1.7 * hh(i, 2), 216.9 - i * 1.45 + (f - 46) * 0.115, 0, 1, { expr: i % 3 ? "neutral" : "puzzled", dust: 1 });
      break;
    }
    case 2: {
      const n = f - 95;
      ([[HICKS, "#e8b83a"], [runnerOf(0), "#c9ced6"], [runnerOf(1), "#c07a3a"]] as const).forEach(([o, m], i) => fr(c, medal(o, m), i + 3, [-1.32 + i * 0.7, 0, 4 + 0.06 * i], { expr: ex(f, [[95, "smile"], [118 + i * 2, "puzzled"]]), look: f > 112 ? 0.8 : 0, arm: "hips", armK: 1 }));
      fr(c, FELIX_S, 2, [0.86, 0, 4.2], { expr: ex(f, [[95, "sleepy"], [119, "grin"]]), blink: f < 112 ? 0.6 : lid(f, 2), wave: f > 112 ? Math.sin((f - 112) * 0.55) : undefined, arm: f <= 112 ? "chest" : undefined, armK: f > 112 ? hit(f - 112) : 0.6, armRaw: true, headTilt: f < 112 ? 14 : 5 * Math.sin(f * 0.3) }, { y: 0.1 * Math.max(0, Math.sin(clamp01((f - 118) / 9) * Math.PI)) });
      crowd(c, (i) => (i % 3 ? 1 : 0), -13, 4); confetti(c, 80, 0.2, 3.2);
      void n; break;
    }
    case 3: {
      crowd(c, (i) => (hh(i, Math.floor(f / 40)) > 0.6 ? 1 : 0));
      for (let i = 0; i < 14; i++) { const x = -2.1 + (i % 5) * 1.05, z = 1.6 + Math.floor(i / 5) * 1.3; i % 4 ? fr(c, runnerOf(i), i, [x, 0, z], { expr: i % 3 ? "neutral" : "smile", arm: i % 3 === 1 ? "hips" : undefined }, { y: i % 2 ? 0.07 * Math.abs(Math.sin(t * 7 + i)) : 0 }) : run(c, runnerOf(i), i, x, z, 0, 1, { dust: 0, hop: 0.05 }); }
      break;
    }
    case 4: {
      crowd(c, (i) => (i % 5 ? 0 : 1), -13, 6);
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, x = s * (0.98 + 0.62 * Math.floor(i / 2)), z = 5.6 - 0.8 * Math.floor(i / 2); fr(c, i === 1 ? BRUNO : runnerOf(i + 2), i + 1, [x, 0, z], { expr: ex(f, [[226, "neutral"], [262 + i * 3, i % 2 ? "puzzled" : "smirk"]]), look: f > 256 ? -s * 0.8 : 0, arm: i % 2 ? "fold" : "hips", armK: hit(f - 262 - 3 * i), armRaw: true }); }
      const z = lerp(2.6, 6.3, ramp(f, 215, 284)), w = f < 284;
      fr(c, FELIX, 2, [0.02, 0, z], w ? { mode: "stroll", phase: ((f - 226) / 30) * 1.0 % 1, lift: 80, expr: "smile", look: 0 } : { expr: "grin", wave: Math.sin((f - 284) * 0.6), armK: hit(f - 284), armRaw: true });
      break;
    }
    case 5: {
      crowd(c, () => 0, -13, 4);
      fr(c, FELIX, 2, [0.08, 0, 6.4], { expr: ex(f, [[299, "smile"], [352, "grin"]]), look: 0, arm: f > 350 ? "hips" : f < 316 ? "chest" : undefined, armK: f > 350 ? hit(f - 351) : 0.9, armRaw: true, hipX: 5 * Math.sin(t * 5), sink: 5 + 5 * Math.sin(t * 10), headTilt: 4 * Math.sin(t * 2.5) });
      for (let i = 0; i < 4; i++) fr(c, runnerOf(i + 4), i + 4, [(i % 2 ? 1 : -1) * (1.3 + 0.5 * (i >> 1)), 0, 4.2 - (i >> 1)], { expr: "puzzled", look: i % 2 ? -0.8 : 0.8, arm: "hips" });
      break;
    }
    case 6: {
      crowd(c, () => 0, -13, 4);
      const cut = f >= 466, snip = f >= 450 && f < 474 ? 0.5 + 0.5 * Math.cos(((f - 450) / 8) * TAU) : 0.75;
      const bx = -0.36, rk = hit(f - 424, 6, 0.15), dn = ramp(f, 440, 452) * (1 - ramp(f, 476, 486));
      const hd: P2 = [lerp(lerp(370, 500, clamp01(rk)), 585, dn), lerp(lerp(590, 440, clamp01(rk)), 770, dn)];
      if (f < 402) run(c, BRUNO, 3, lerp(-2.0, bx, ramp(f, 372, 402)), 6.42, 1, 0, { expr: "worried", hz: 1.1, hop: 0.07, dust: 0 });
      else if (f < 421) sd(c, BRUNO, 3, [bx, 0, 6.42], 1, 0, { mode: "stand", expr: ex(f, [[402, "worried"], [416, "idea"]]), blink: f > 418 ? 1 : lid(f, 3), reach: 0.5 * ramp(f, 404, 412) });
      else sd(c, BRUNO, 3, [bx, 0, 6.42], 1, 0, { mode: "push", pose: 1, hand: hd, expr: ex(f, [[380, "worried"], [424, "smile"], [470, "grin"]]) });
      if (f >= 422) { const an = lerp(-0.5, 0.05, dn), so = Math.round(snip * 10) / 10, sa = Math.round(an * 20) / 20; card(c, `sci${so}|${sa}`, 300, 300, (p) => drawScissors(p, 130, 150, sa, so, 1.05), bx + (hd[0] - 300) * 0.00216 + 0.09, (975 - hd[1]) * 0.00216, 6.62, 0.5, 0.5); }
      fr(c, cut ? FELIX_S : FELIX, 2, [0.66, 0, 6.4], { expr: ex(f, [[380, "neutral"], [398, "puzzled"], [428, "shock"], [446, "nervous"], [474, "delighted"]]), look: f < 440 ? -0.8 : 0, headTilt: f > 440 && f < 474 ? -8 : 4 * Math.sin(t * 3), arm: f > 476 ? "up" : f > 426 ? "shrug" : "hips", armK: f > 476 ? hit(f - 476) : f > 426 ? hit(f - 427) : 0.9, armRaw: true }, { y: f > 476 ? 0.13 * Math.abs(Math.sin((f - 476) * 0.3)) : 0 });
      if (cut) for (const s of [-1, 1]) { const u = clamp01((f - 466) / 12); card(c, "cloth", 190, 250, (p) => drawCloth(p, FELIX.pants), 0.66 + s * (0.09 + 0.22 * u), 0.42 - 0.34 * u * u, 6.5 + 0.02 * s, 0.27, 0.36 * (1 - 0.35 * u), -s * 1.35 * u); }
      if (f >= 452 && f < 470) { const u = Math.round(((f - 452) / 18) * 10) / 10; card(c, `snip${u}`, 500, 500, (p) => fxBurst(p, Math.max(u, 0.5), "#fff3b0", 8, 50, 200), 0.5, 0.42, 6.7, 0.5, 0.5); }
      break;
    }
    case 7: {
      crowd(c, () => 1, -13, 12);
      for (let i = 0; i < 24; i++) { const z = packZ(f - hh(i, 3) * 3) * (0.94 + 0.1 * hh(i, 5)) - 0.95 * Math.floor(i / 5) + 0.3 * hh(i, 6), x = -1.95 + (i % 5) * 0.98 + 0.2 * (hh(i, 7) - 0.5); if (i === 2) continue; f < 503 ? fr(c, runnerOf(i), i, [x, 0, z], { expr: "stern" }) : run(c, runnerOf(i), i, x, z, 0, 1, { expr: i % 4 ? "stern" : "pained", dust: 2, hz: 1.5 }); }
      run(c, FELIX_S, 2, 0.03, packZ(f) + 0.75, 0, 1, { expr: "joy", dust: 3, hz: 1.5 });
      for (let i = 0; i < 34; i++) { const near = i % 3 === 0, f0 = 501 + 80 * hh(i, 1), u = (f - f0) / 34; if (u > 0) puff(c, -3 + 6 * hh(i, 2), 0.05, packZ(f0) + (near ? 1.3 + 0.9 * hh(i, 4) : -0.6 - 3.2 * hh(i, 4)), u, near ? 1.1 + 0.5 * hh(i, 5) : 1.7 + 1.2 * hh(i, 5), "250,234,206"); }
      break;
    }
    case 8: {
      const x = chaseX(f), veer = f > 640 ? 0 : 0;
      run(c, LEN, 4, x, 70 + veer, -1, 0, { expr: f < 612 ? "nervous" : "shock", hz: 1.9, dust: 3, hop: 0.13, sweat: true, vel: 0.15 });
      [["#b9793f", "#8a5528"], ["#6a6470", "#4a4552"], ["#e2c79a", "#b8935f"]].forEach(([a, b], i) => {
        const ph = Math.round((((f / 30) * 2.7 + i * 0.37) % 1) * 12) / 12, dx = x + 0.98 + i * 0.8 + 0.16 * Math.sin(t * 4 + i * 2) + 1.8 * (1 - ramp(f, 598, 620)), hop = 0.16 * Math.abs(Math.sin(TAU * ph));
        const m = -cam.right.x < 0 ? -1 : 1, s = i === 1 ? 1.3 : 1.15;
        card(c, `dog${i}|${ph}`, 520, 360, (p) => drawDog(p, ph, a, b), dx, 0.33 * s + hop, 70.12 + 0.16 * i, 0.96 * s * m, 0.665 * s, 0.1 * Math.cos(TAU * ph) * m); blob(c, dx, 0, 70.12 + 0.16 * i, 0.8, 1.4);
        if ((f + i * 9) % 24 < 8) card(c, "tick", 200, 200, drawTicks, dx - 0.7, 0.8 + hop, 70.5, 0.3 * m, 0.3);
      });
      break;
    }
    case 9: {
      const z = lorzZ(f);
      if (f < 733) run(c, LORZ, 5, 0.1, z, 0, 1, { expr: "tired", hz: 0.95, hop: 0.035, dust: 1, flush: 0.45, front: { headTilt: 10 * Math.sin(t * 3.1), lean: 4 * Math.sin(t * 3) }, vel: 0.07 });
      else fr(c, LORZ, 5, [0.1, 0, z], { expr: ex(f, [[733, "tired"], [743, "idea"]]), flush: 0.35, sink: 26 * (1 - ramp(f, 738, 746)) * ramp(f, 731, 736), hipX: 0, shoulder: 8 * Math.sin(t * 9), arm: f < 742 ? "hips" : "point", armK: f < 742 ? 1 : hit(f - 742), armRaw: true, look: f > 740 ? 0.8 : 0 });
      seat(c, carZ(f), "driver"); carDust(c, carZ(f));
      break;
    }
    case 10: {
      const z = carZ(f);
      seat(c, z, "driver"); seat(c, z, "lorz"); carDust(c, z);
      for (let i = 0; i < 3; i++) run(c, runnerOf(i + 9), i + 2, -1.9 - 0.25 * i, 112.6 + i * 2.6 + (f - 751) * 0.09, 0, 1, { expr: f > 772 + i * 8 ? "shock" : "pained", dust: 1 });
      break;
    }
    case 11: {
      const z = hungryZ(f), k = clamp01(hit(f - 860, 6));
      run(c, FELIX_S, 2, 0, z, 0, 1, { expr: ex(f, [[822, "neutral"], [856, "worried"], [880, "thinking"]]), hz: 1.2, dust: 2, vel: 0.085, front: f > 857 ? { handR: [lerp(420, 330, k), lerp(600, 575, k)], handL: [lerp(180, 262, k), lerp(600, 585, k)], sink: 14 * k } : {} });
      if (f > 868) { const s = Math.max(0, hit(f - 869, 5, 0.25)); card(c, "think", 460, 420, drawThought, -0.5, 2.18 + 0.03 * Math.sin(t * 4), z - 0.1, 0.92 * s, 0.84 * s); }
      run(c, runnerOf(3), 6, 1.4, z - 7, 0, 1, { dust: 1 }); run(c, runnerOf(5), 3, -1.3, z - 11, 0, 1, { dust: 1 });
      break;
    }
    case 12: case 13: {
      const up = hit(f - 903, 6, 0.12), got = f >= 911, m = f >= 930 ? 0.5 + 0.5 * Math.cos(((f - 930) / 11) * TAU) : 0, rotten = f >= 957;
      const H0: P2 = [400, 610], H1: P2 = [400, 55], H2: P2 = [352, 470], MO: P2 = [334, 338], HO: P2 = [418, 430];
      const a = (p: P2, q: P2, k: number): P2 => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
      let h = f < 903 ? H0 : a(H0, H1, up); if (f >= 912) h = a(H1, H2, ease((f - 912) / 9)); if (f >= 926) h = a(H2, MO, f < 930 ? ease((f - 926) / 4) : m); if (rotten) h = a(MO, HO, clamp01(hit(f - 957, 7, 0.1)));
      const sick = ramp(f, 968, 996), bites = f >= 932 ? 1 : 0, w = rotten ? clamp01(hit(f - 968, 6, 0.3)) : 0;
      fr(c, green(FELIX_S, sick), 2, [-4.55, 0, 190.6], { expr: ex(f, [[899, "delighted"], [928, "chew"], [956, "puzzled"], [972, "shock"], [985, "disgust"]]), look: f < 912 ? 0.3 : rotten && f < 985 ? 0.7 : 0, headTilt: f < 912 ? 8 : rotten ? -5 : 3 * Math.sin(f * 0.6), handR: h, handL: [190, 610], armK: 1, shoulder: f > 984 ? 6 * Math.sin(f * 0.9) : 0 },
        { ok: `ap${got ? ser([h, bites, rotten ? 1 : 0, w, f % 9]) : 0}`, sy: f > 984 ? 1 + 0.02 * Math.sin((f - 984) * 0.8) * Math.exp(-(f - 984) / 12) : 1, y: f > 900 && f < 914 ? 0.1 * Math.sin(((f - 900) / 14) * Math.PI) : 0,
          over: got ? (p) => { if (rotten && w > 0.05) drawWorm(p, h[0] - 8, h[1] - 52, w, t); drawApple(p, h[0] + 6, h[1] - 26, 40, rotten ? 1 : 0, bites); p.dot(h[0], h[1] + 8, 13); } : undefined });
      if (rotten) for (let i = 0; i < 3; i++) { const q = f * 0.33 + i * 2.1; card(c, `fly${f % 2}`, 104, 88, (p) => drawFly(p, f % 2 ? 1 : -1), -4.45 + 0.42 * Math.cos(q), 1.45 + 0.2 * Math.sin(q * 1.7), 191.0 + 0.12 * Math.sin(q), 0.1, 0.085); }
      run(c, runnerOf(6), 1, 0.4, 176 + (f - 899) * 0.11, 0, 1, { dust: 1 });
      break;
    }
    case 14: {
      const z = staggerZ(f), k = f / 30, sq = 0.5 + 0.5 * Math.sin(k * 11);
      fr(c, green(FELIX_S, 1), 2, [-1.2 + 0.12 * Math.sin(k * 4), 0, z], { mode: "stroll", phase: (k * 0.95) % 1, lift: 70, expr: ex(f, [[1020, "pained"], [1040, "dazed"]]), handR: [322 + 8 * sq, 560], handL: [272 - 8 * sq, 572], headTilt: 13 * Math.sin(k * 4.4), lean: 9 * Math.sin(k * 4.4 + 0.6), look: 0 }, { roll: 0.05 * Math.sin(k * 4.4) });
      const a = Math.round((k * 6) * 5) / 5; card(c, `sw${a}`, 200, 200, (p) => drawSwirl(p, a), -1.2 + 0.12 * Math.sin(k * 4) + 0.02, 0.86, z + 0.16, 0.34 * (1 + 0.12 * sq) * clamp01(hit(f - 1036)), 0.34 * (1 + 0.12 * sq) * clamp01(hit(f - 1036)));
      for (let i = 0; i < 3; i++) run(c, runnerOf(i + 2), i, 0.9 + 0.5 * i, z - 5 - 3 * i + (f - 1020) * 0.06, 0, 1, { dust: 1 });
      break;
    }
    case 15: {
      const k = f < 1067 ? 0 : f < 1079 ? ((f - 1067) / 12) ** 2 : 1 + 0.05 * Math.sin((f - 1079) * 0.7) * Math.exp(-(f - 1079) / 6) * -1, shut = ramp(f, 1092, 1102);
      sleeper(c, green(FELIX_S, 1 - 0.6 * ramp(f, 1085, 1130)), k, f < 1080 ? { expr: "dazed", handR: [330, 560], handL: [266, 572] } : { ...SLEEP, expr: shut > 0.5 ? "content" : "tired", blink: shut, shoulder: 6 + 6 * br, handR: [345, 520 - 7 * br] }, { sy: 1 + 0.012 * br });
      for (let i = 0; i < 6; i++) puff(c, NAP[0] + 0.4, 0, 214 + 0.4 * i, (f - 1078 - i) / 20, 0.8);
      if (f > 1100) zzz(c, NAP[0] + 0.3, 0.85, 214.2, 1101);
      for (let i = 0; i < 4; i++) run(c, runnerOf(i + 5), i + 1, 0.2 + 0.6 * hh(i, 2), 207 - i * 3.1 + (f - 1061) * 0.125, 0, 1, { expr: "puzzled", dust: 1 });
      break;
    }
    case 16: case 17: {
      const z = lorzFin(f), cross = f >= 1259;
      crowd(c, (i) => (f < 1176 + 14 * hh(i, 4) ? (i % 4 ? 0 : 1) : f < 1274 + 22 * hh(i, 5) ? 1 : 2), -7, 16);
      if (f < 1194) run(c, LORZ, 5, 0, z, 0, -1, { expr: f < 1168 ? "smug" : "joy", hz: 1.45, dust: 2, front: f > 1180 ? { arm: "up", armK: hit(f - 1180), armRaw: true } : {} });
      else fr(c, LORZ, 5, [0, 0, z], { expr: ex(f, [[1194, "joy"], [1230, "smug"], [1274, "alarmed"], [1294, "nervous"]]), arm: f < 1232 ? "up" : f < 1276 ? "hips" : "shrug", armK: f < 1232 ? 1 : f < 1276 ? hit(f - 1232) : hit(f - 1282), armRaw: true, look: f > 1272 && f < 1290 ? 0.9 : 0, headTilt: 6 * Math.sin(t * (cross ? 5 : 3)), hipX: 6 * Math.sin(t * 6), sink: 6 + 6 * Math.sin(t * 12) }, { y: f < 1232 ? 0.16 * Math.abs(Math.sin((f - 1194) * 0.24)) : 0 });
      tape(c, f); if (f > 1184) confetti(c, 1185, 0, -1.6, 60);
      if (f >= 1244) { const zc = carFin(f); seat(c, zc, "driver", -1, true); if (f > 1282) for (const s of [-1, 1]) card(c, "tick", 200, 200, drawTicks, s * 1.02, 1.35, zc - 1.6, 0.42 * -s * (f % 8 < 5 ? 1 : 0.7), 0.42); }
      break;
    }
    case 18: {
      const z = hicksZ(f), up = 0.12 + 0.24 * clamp01(hit(f - 1399, 6, 0.2)), k = f / 30;
      crowd(c, (i) => (i % 3 ? 1 : 0), -9, 9);
      fr(c, HICKS, 3, [0, 0, z], { mode: "stroll", phase: (k * 1.6) % 1, lift: 60, expr: "dazed", headTilt: 16 * Math.sin(k * 2.7), arm: "up", armK: 0.42, look: 0 }, { y: up, roll: 0.05 * Math.sin(k * 3) });
      for (const s of [-1, 1]) fr(c, s < 0 ? MATE1 : MATE2, s < 0 ? 1 : 6, [s * 0.58, 0, z + 0.05], { mode: "stroll", phase: (k * 1.05 + (s > 0 ? 0.5 : 0)) % 1, lift: 85, expr: f > 1396 ? "pained" : "worried", flush: f > 1396 ? 0.6 : 0.15, lean: -s * 5, look: -s * 0.6, ...(s < 0 ? { handL: [150, f > 1396 ? 400 : 460] as P2, handR: [420, 600] as P2 } : { handR: [450, f > 1396 ? 400 : 460] as P2, handL: [180, 600] as P2 }) }, { scale: 1.04 });
      if (f < 1400) tapeStill(c, f); confetti(c, 1340, 0, 15, 40);
      break;
    }
    case 19: {
      const pour = ramp(f, 1458, 1468) * (1 - ramp(f, 1490, 1498)), show = ramp(f, 1490, 1500), k = f / 30;
      const hb: P2 = [lerp(lerp(395, 505, pour), 430, show), lerp(lerp(520, 372, pour), 400, show)];
      fr(c, HICKS, 3, [0.56, 0, 151.2], { mode: "stand", sink: 60, hipX: 5 * Math.sin(k * 3), expr: ex(f, [[1435, "tired"], [1464, "chew"], [1488, "shock"], [1504, "dazed"]]), headTilt: -6 + 7 * Math.sin(k * (f > 1488 ? 8 : 2.2)), look: 0, flush: f > 1486 ? 0.8 * (1 - ramp(f, 1500, 1512)) : 0, arm: "hips", armK: 0.7 });
      fr(c, MATE1, 1, [-0.42, 0, 151.35], { expr: ex(f, [[1435, "worried"], [1458, "smile"], [1492, "nervous"]]), look: 0.7, handR: hb, headTilt: 5 }, { ok: `bo${ser([hb, pour])}`, over: (p) => { drawBottle(p, hb[0] + 10, hb[1] - 30, lerp(0, 1.95, pour), 0.92, 1); p.dot(hb[0], hb[1], 14); } });
      if (f > 1482) { const flee = Math.max(0, f - 1519), x = lerp(-1.6, -0.1, ramp(f, 1482, 1498)) - flee * 0.09, q = Math.round(((f * 0.16) % 1) * 8) / 8, sc = f > 1503 ? 1 : 0; card(c, `rat${q}|${sc}`, 300, 220, (p) => drawRat(p, q, sc), x, 0.2 + (sc ? 0.12 * Math.max(0, Math.sin(clamp01((f - 1503) / 9) * Math.PI)) : 0), 152.35, 0.5 * (flee ? -1 : 1), 0.367); blob(c, x, 0, 152.35, 0.5, 1.5); }
      if (f > 1486) { const u = Math.round(((f * 0.035) % 1) * 20) / 20; card(c, `st${u}`, 420, 210, (p) => fxStars(p, u), 0.56, 1.86, 151.25, 0.72, 0.36); }
      break;
    }
    case 20: {
      const k = f < 1586 ? 1 : 1 - clamp01(hit(f - 1586, 9, 0.06)), aw = f >= 1583;
      sleeper(c, FELIX_S, k, aw ? { expr: ex(f, [[1583, "shock"], [1598, "alarmed"]]), blink: 0, handR: [430, 400], handL: [170, 400] } : { ...SLEEP, shoulder: 6 + 6 * br, handR: [345, 520 - 7 * br] }, { sy: aw ? 1 + 0.06 * Math.sin((f - 1583) * 0.7) * Math.exp(-(f - 1583) / 7) : 1 + 0.012 * br });
      if (f < 1582) zzz(c, NAP[0] + 0.3, 0.85, 214.2, 1490);
      if (aw && f < 1595) card(c, "tick", 200, 200, drawTicks, NAP[0] + 0.05, lerp(1.35, 2.1, 1 - k), lerp(214.35, 215.9, 1 - k), 0.6 * (f % 6 < 4 ? 1 : 0.8), 0.6, Math.PI / 2);
      break;
    }
    case 21: {
      const sh = f < 1634 ? ramp(f, 1604, 1609) * (1 - ramp(f, 1624, 1632)) : 0, go = 1636;
      if (f < go) fr(c, FELIX_S, 2, NAP, { expr: ex(f, [[1603, "alarmed"], [1608, "pained"], [1628, "determined"]]), headTilt: 15 * sh * Math.sin(f * 1.7), hipX: 18 * sh * Math.sin(f * 1.5), sink: 14 * sh, shoulder: 10 * sh, handR: [420 + 34 * sh * Math.sin(f * 1.9), 480], handL: [180 + 34 * sh * Math.sin(f * 1.9 + 1), 480], look: 0 }, { roll: 0.05 * sh * Math.sin(f * 1.6) });
      else run(c, FELIX_S, 2, NAP[0] + 2.4 * ramp(f, go, 1690), NAP[2] + 0.0026 * (f - go) ** 2 + 0.05 * (f - go), 0.2, 0.98, { expr: "stern", hz: 1.75, dust: 3, vel: 0.15 });
      for (let i = 0; i < 16; i++) puff(c, NAP[0] + 0.25, 0.2 + 1.4 * hh(i, 1), NAP[2] + (hh(i, 2) - 0.5) * 1.1, (f - 1606 - 22 * hh(i, 3)) / 16, 0.75);
      break;
    }
    case 22: {
      const z = lastZ(f);
      for (let i = 0; i < 26; i++) {
        const x = (i % 2 ? 1 : -1) * (0.85 + 1.25 * hh(i, 1)), zz = 212 + i * 1.35, o = runnerOf(i), m = i % 3;
        if (m === 0) fr(c, o, i, [x, 0, zz], { mode: "sit", expr: i % 2 ? "tired" : "dazed", headTilt: 8 * Math.sin(t * 2 + i) }, {});
        else fr(c, o, i, [x, 0, zz], { expr: m === 1 ? "dead" : "tired", blink: 0.6, headTilt: 0, arm: "up", armK: 0.5 + 0.1 * Math.sin(t * 3 + i) }, { roll: (i % 2 ? -1 : 1) * 1.42, y: 0.24, noBlob: true });
      }
      run(c, FELIX_S, 2, -0.05, z, 0, 1, { expr: "stern", hz: 1.6, dust: 3, hop: 0.1 });
      break;
    }
    default: {
      const z = felixFin(f), nod = ramp(f, 1824, 1836), fall = f < 1836 ? 0 : clamp01(((f - 1836) / 11) ** 2);
      crowd(c, (i) => (i % 7 ? 1 : 0), -7, 16); confetti(c, 1780, 0, -1.4, 60);
      if (f < 1800) run(c, FELIX_S, 2, 0, z, 0, -1, { expr: "joy", hz: 1.55, dust: 2, front: f > 1784 ? { arm: "up", armK: hit(f - 1784), armRaw: true } : {} });
      else fr(c, FELIX_S, 2, [0 - 0.95 * fall, 0, z], { expr: ex(f, [[1800, "joy"], [1818, "smile"], [1828, "content"]]), blink: Math.max(nod, lid(f, 2)), arm: f < 1820 ? "up" : undefined, armK: f < 1816 ? 1 : 1 - ramp(f, 1812, 1820), headTilt: 5 * Math.sin(t * 5) * (1 - nod) + 14 * nod, look: 0 }, { y: (f < 1816 ? 0.13 * Math.abs(Math.sin((f - 1800) * 0.26)) : 0) + 0.25 * fall, roll: 1.4 * fall, still: f > 1830, noBlob: fall > 0.4 });
      if (f > 1828) zzz(c, 0.55, 1.5 - 0.7 * fall, z - 0.3, 1828, 0.9);
      for (let i = 0; i < 5; i++) puff(c, 0.2 * i - 1.2, 0, z - 0.2, (f - 1846 - i) / 16, 0.7);
      break;
    }
  }
  void bruise; void camAt; void TREE;
  return out;
};
const MED = new Map<string, Outfit>();
const medal = (o: Outfit, m: string) => { const k = okey(o) + m; let r = MED.get(k); if (!r) { r = { ...o, medal: m }; MED.set(k, r); } return r; };
/** people in the car whose centre is at z; dir = the way it faces along z */
const seat = (c: C, z: number, who: "driver" | "lorz", dir = 1, stand = false) => {
  const j = 0.02 * Math.sin(c.f * 0.9), f = c.f;
  if (who === "driver") {
    const d: V3 = [-0.36 * dir, 0.8 + j, z + 0.18 * dir];
    if (stand && f > 1284) fr(c, DRIVER, 4, [d[0], 0.62, d[2]], { expr: "stern", arm: "point", armK: hit(f - 1284), armRaw: true, headTilt: 5 * Math.sin(f * 0.4) }, { noBlob: true });
    else fr(c, DRIVER, 4, d, { mode: "sit", expr: "smile", handR: [390, 800], handL: [230, 800], look: 0 }, { noBlob: true });
  } else fr(c, LORZ, 5, [0.36, 0.86 + j, z - 0.72], { mode: "sit", expr: ex(f, [[751, "relief"], [775, "smug"]]), handR: [455 + 26 * Math.sin((f - 751) * 0.42), 330], handL: [200, 800], headTilt: 7 * Math.sin(f * 0.12), look: 0 }, { noBlob: true });
};
const carDust = (c: C, z: number) => { for (let i = 0; i < 7; i++) { const age = ((c.f + i * 4) % 28) / 28; puff(c, (i % 2 ? 0.7 : -0.7) + 0.3 * hh(i, 2), 0, z - 1.5 - age * 2.6, age, 1.2); } };
const tapeDraw = (p: Pen) => { p.stroke([[0, 32], [600, 32]], 40, INK); p.stroke([[0, 32], [600, 32]], 24, "#f4f1ea"); };
const tapeStill = (c: C, _f: number) => { void _f; card(c, "tape", 600, 64, tapeDraw, 0, 1.02, 0.0, 6.4, 0.16); };
/** the finish tape: whole until the chest meets it at 1183, then two halves flutter away */
const tape = (c: C, f: number) => {
  if (f < 1184) { tapeStill(c, f); return; }
  const n = f - 1184; if (n > 26) return;
  for (const s of [-1, 1]) card(c, "tape", 600, 64, tapeDraw, s * (1.7 + 0.03 * n), 1.02 - 0.0016 * n * n, -0.02 * n, 3 - 0.05 * n, 0.14, s * (0.05 * n) + 0.1 * Math.sin(n * 0.7));
};
