// Story timeline of "El Cartero que se Durmio en la Maraton Olimpica": shots, cameras, focus. Frames at 30 fps, cut on
// the words of stories/cartero/voice/words.json (noted beside each shot). World: ground y = 0, the road runs along z,
// start / finish arch at z = 0, runners leave toward +z and come home toward -z.
export const FPS = 30;
export const D0 = 0;
export const TOTAL = 1854;
export type V3 = [number, number, number];
export type Light = "day" | "golden";
export type ShotDef = { id: number; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };

const CUTS: [number, Light, number?, number?][] = [
  [0, "day", 125], [95, "day", 125], [150, "day", 120], [226, "day", 125], [299, "day", 125], [380, "day", 125], [502, "day", 110],
  [600, "day", 120], [692, "day", 120], [751, "day", 120], [822, "day", 120], [899, "day", 120], [955, "day", 120], [1020, "day", 120],
  [1061, "day", 125], [1136, "day", 120], [1258, "day", 120], [1322, "day", 120], [1435, "day", 120],
  [1535, "golden", 60, 16], [1603, "golden", 60, 16], [1682, "golden", 35, 14], [1777, "golden", 9, 8.5],
];
export const SHOTS: ShotDef[] = CUTS.map(([a, light, sunAz, sunEl], i) => ({ id: i + 1, a, b: CUTS[i + 1]?.[0] ?? TOTAL, light, sunAz, sunEl }));
export const SH = { "hook-siesta": 1, "medallas": 2, "salida-publico": 3, "llega-felix": 4, "ropa-de-calle": 5, "tijeras": 6, "disparo": 7, "perros": 8, "lorz-cansado": 9, "lorz-en-coche": 10, "hambre": 11, "manzano": 12, "manzana-podrida": 13, "estomago": 14, "se-tumba": 15, "meta-lorz": 16, "descubierto": 17, "hicks-en-volandas": 18, "conac-y-raticida": 19, "siesta-dorada": 20, "se-sacude": 21, "caidos": 22, "meta-felix": 23 } as const;
export const shotAt = (f: number) => { let id = 1; for (const s of SHOTS) if (f >= s.a) id = s.id; return id; };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
/** 0 -> 1 between frames a and b, smootherstep */
export const ramp = (f: number, a: number, b: number) => ease((f - a) / (b - a));
/** body key: 3 f anticipation, fast out over d, overshoot, settle over s */
export const hit = (n: number, d = 4, os = 0.28, s = 8) =>
  n <= 0 ? (n > -3 ? -0.08 * Math.sin((Math.PI * (n + 3)) / 3) : 0)
    : n < d ? 1 - (1 - n / d) ** 2 : n < d + s ? 1 + os * Math.sin((Math.PI * (n - d)) / s) * (1 - (n - d) / s) : 1;

// ---------------- where moving things are (shared by cast and cameras) ----------------
export const RUN = 3.3 / FPS; // m per frame
export const NAP: V3 = [-4.6, 0, 216];
export const TREE: V3 = [-6.1, 0, 189.4];
export const packZ = (f: number) => 2.5 + 11.2 * Math.max(0, f - 503) / 95;
export const chaseX = (f: number) => 3 - (f - 600) * 0.15;
export const lorzZ = (f: number) => 105 + (f < 733 ? (f - 692) * 0.075 : 41 * 0.075 + 0.35 * (1 - Math.exp(-(f - 733) / 6)));
export const carZ = (f: number) => (f < 751 ? 106.5 - 0.17 * (751 - f) : 112 + (f - 751) * 0.2);
export const hungryZ = (f: number) => 172 + (f - 822) * 0.085;
export const staggerZ = (f: number) => 203 + (f - 1020) * 0.045;
export const lorzFin = (f: number) => (f < 1194 ? 0.1 - (f - 1183) * 0.115 : -1.17 - 1.0 * (1 - Math.exp(-(f - 1194) / 9)));
export const carFin = (f: number) => 1.7 + 9 * (1 - ease((f - 1244) / 48));
export const hicksZ = (f: number) => 15 - (f - 1322) * 0.05;
export const lastZ = (f: number) => 222 + (f - 1682) * 0.16;
export const felixFin = (f: number) => (f < 1800 ? 0 - (f - 1786) * 0.1 : -1.4 - 0.9 * (1 - Math.exp(-(f - 1800) / 9)));

// ---------------- cameras ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = [number, V3, V3, number, number?, number?]; // frame the glide STARTS, pos, look, fov, roll (deg), glide frames (0 = cut)
const CAMS: Record<number, { k: Key[]; track?: (f: number) => V3; creep?: number }> = {
  1: { k: [[0, [-8.1, 1.3, 214.5], [-4.6, 0.8, 214.62], 38, -3], [40, [-12.4, 2.4, 215.3], [-3.6, 0.95, 215.2], 38, 0, 30]], creep: 0.0022 },
  2: { k: [[95, [0.0, 1.45, 12.0], [0.08, 0.9, 4], 40, 2], [112, [0.2, 1.4, 11.8], [0.08, 0.92, 4], 40, 0, 14], [126, [0.7, 1.35, 9.4], [0.62, 0.95, 4], 40, 0, 20]] },
  3: { k: [[150, [11, 10.5, 34], [0, 2.6, 0], 40, 0], [150, [4.5, 4.4, 19.5], [0.2, 1.6, 0], 40, 0, 74]], creep: 0 },
  4: { k: [[226, [0.5, 1.5, 12.6], [0.08, 0.92, 5], 40, -2], [262, [0.3, 1.4, 11.6], [0.08, 0.94, 5.5], 40, 0, 26]] },
  5: { k: [[299, [0.5, 1.2, 9.1], [0.08, 0.98, 6.4], 38, 3], [313, [-0.5, 0.42, 8.9], [0.06, 0.14, 6.4], 38, -4, 14], [332, [0.4, 0.75, 9.3], [0.06, 0.48, 6.4], 38, 2, 14], [350, [0.2, 1.3, 11.4], [0.1, 0.85, 6.4], 38, 0, 18]] },
  6: { k: [[380, [0, 1.35, 12.6], [0.12, 0.86, 6.4], 40, 0], [444, [0.45, 0.95, 11.0], [0.34, 0.72, 6.4], 38, 4, 14], [474, [0.1, 1.25, 12.4], [0.12, 0.84, 6.4], 40, -1, 16]] },
  7: { k: [[502, [0.6, 0.75, 18.4], [0.12, 1.15, 6], 42, 0], [530, [0.6, 1.0, 21.0], [0.12, 1.1, 8], 42, -3, 50]] },
  8: { k: [[600, [0.9, 1.5, 61.6], [0.2, 0.78, 70], 38, 0], [622, [0.5, 1.2, 62.4], [0.24, 0.72, 70], 38, 3, 26]], track: (f) => [chaseX(f), 0, 0] },
  9: { k: [[692, [1.0, 1.3, 5.6], [0.1, 0.92, 0], 40, -2], [730, [1.4, 1.5, 6.4], [0.25, 0.95, -0.4], 40, 0, 20]], track: (f) => [0, 0, lorzZ(f)] },
  10: { k: [[751, [3.6, 1.9, 6.8], [0.1, 1.05, -0.2], 38, 0], [772, [2.9, 1.9, 6.1], [0.16, 1.15, -0.4], 38, -3, 30]], track: (f) => [0, 0, carZ(f)] },
  11: { k: [[822, [0.9, 1.2, 5.9], [0.1, 0.9, 0], 40, 2], [856, [0.35, 1.3, 5.7], [-0.12, 1.12, 0], 40, -2, 22]], track: (f) => [0, 0, hungryZ(f)] },
  12: { k: [[899, [-0.6, 1.5, 196.6], [-4.65, 1.5, 190.6], 40, 0], [917, [-1.6, 1.4, 195.0], [-4.55, 1.12, 190.6], 40, 2, 20]] },
  13: { k: [[955, [-2.9, 1.35, 194.0], [-4.55, 1.12, 190.6], 38, -3], [978, [-3.2, 1.35, 193.3], [-4.52, 1.16, 190.6], 38, 3, 12]] },
  14: { k: [[1020, [0.5, 1.2, 5.3], [0.08, 0.86, 0], 40, -4], [1036, [0.2, 1.1, 5.0], [0.08, 0.86, 0], 40, 4, 24]], track: (f) => [-1.2, 0, staggerZ(f)] },
  15: { k: [[1061, [-12.0, 1.9, 215.6], [-4.4, 0.95, 215.35], 38, 0], [1090, [-10.6, 1.8, 214.9], [-4.6, 0.72, 214.85], 38, 0, 30]] },
  16: { k: [[1136, [0.5, 1.4, -9.2], [-0.1, 1.05, 1], 42, 0], [1196, [0.3, 1.45, -9.4], [-0.12, 1.02, -2], 40, 3, 26]], creep: 0.0014 },
  17: { k: [[1258, [0.7, 1.5, -7.6], [-0.08, 1.02, -2.1], 40, 0], [1270, [1.7, 1.9, -9.4], [-0.15, 1.15, -1], 40, -2, 20]] },
  18: { k: [[1322, [0.4, 1.2, -8.2], [-0.1, 0.95, 0], 40, -2], [1380, [0.45, 1.15, -7.0], [-0.08, 1.0, 0], 40, 3, 26]], track: (f) => [0, 0, hicksZ(f)] },
  19: { k: [[1435, [1.0, 1.15, 157.8], [0.16, 0.8, 151.2], 38, 0], [1466, [0.75, 1.0, 156.5], [0.14, 0.84, 151.2], 38, 3, 16], [1496, [0.8, 0.75, 156.9], [0.1, 0.72, 151.2], 38, -3, 12]] },
  20: { k: [[1535, [-10.6, 1.4, 215.1], [-4.6, 0.7, 215.05], 38, 0], [1579, [-10.6, 1.55, 215.7], [-4.6, 0.92, 215.72], 38, 2, 16]] },
  21: { k: [[1603, [-9.9, 1.35, 216.0], [-4.6, 0.88, 215.95], 38, -2], [1632, [-10.6, 1.5, 217.6], [-4.4, 0.92, 218.4], 38, 0, 24], [1650, [-11.2, 1.6, 218.8], [-3.6, 0.95, 221.6], 38, 2, 30]] },
  22: { k: [[1682, [0.9, 3.0, 9.0], [0.05, 0.6, 0], 42, 0], [1712, [1.4, 6.2, 11.5], [0.05, 0.5, -0.5], 50, 0, 50]], track: (f) => [0, 0, lastZ(f)] },
  23: { k: [[1777, [0.4, 1.25, -9.2], [-0.1, 1.0, 0], 40, 0], [1798, [0.35, 1.3, -7.6], [-0.12, 1.0, -2.2], 40, 2, 20], [1826, [0.0, 1.15, -8.2], [-0.02, 0.8, -2.2], 40, 0, 20]] },
};
/** punch-ins on stressed words: fov x (1 - amp) with a 9 f settle */
const KICKS: [number, number][] = [[31, 0.05], [120, 0.05], [457, 0.06], [503, 0.05], [613, 0.05], [792, 0.05], [984, 0.09], [1105, 0.04], [1182, 0.06], [1292, 0.07], [1400, 0.05], [1487, 0.08], [1583, 0.07], [1743, 0.04], [1785, 0.05]];
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const camAt = (id: number, f: number): Cam => {
  const C = CAMS[id], s = SHOTS[id - 1];
  let [, pos, look, fov, roll = 0] = C.k[0];
  for (let i = 1; i < C.k.length; i++) {
    const [f0, p, l, fv, r = 0, d = 18] = C.k[i];
    if (f < f0) break;
    const u = d ? ease((f - f0) / d) : 1;
    pos = mix3(pos, p, u); look = mix3(look, l, u); fov = lerp(fov, fv, u); roll = lerp(roll, r, u);
  }
  pos = mix3(pos, look, Math.min(0.2, (C.creep ?? 0.0018) * (f - s.a))); // every hold creeps in
  const t = f / FPS; // hand-held breath
  pos = [pos[0] + 0.02 * Math.sin(t * 1.3 + id), pos[1] + 0.015 * Math.sin(t * 1.7 + id * 2), pos[2]];
  for (const [fk, amp] of KICKS) { const n = f - fk + 1; if (n >= 0 && n < 14 && fk >= s.a && fk < s.b) { fov *= 1 - amp * (n < 3 ? n / 3 : Math.exp(-(n - 3) / 5)); } }
  const o = C.track?.(f) ?? [0, 0, 0];
  return { pos: [pos[0] + o[0], pos[1] + o[1], pos[2] + o[2]], look: [look[0] + o[0], look[1] + o[1], look[2] + o[2]], fov, roll: (roll * Math.PI) / 180 };
};
/** lens blur at infinity per shot (px at 1080p); focus = the look target */
const DOF: Record<number, number> = { 1: 9, 2: 9, 3: 2, 4: 7, 5: 11, 6: 8, 7: 5, 8: 6, 9: 8, 10: 8, 11: 9, 12: 8, 13: 12, 14: 10, 15: 6, 16: 6, 17: 6, 18: 8, 19: 11, 20: 10, 21: 7, 22: 3, 23: 7 };
export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => ({ cInf: DOF[shotAt(f)] ?? 6 });
