// Story engine shared by the series: shot table, cameras, easing. A film = Story (timeline) + set (world) + stage (cast).
export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export type Light = "day" | "golden";
export type ShotDef = { id: number; name: string; a: number; b: number; light: Light; sunAz?: number; sunEl?: number };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
/** 0 -> 1 between frames a and b, smootherstep */
export const ramp = (f: number, a: number, b: number) => ease((f - a) / (b - a));
/** body key: 3 f anticipation, fast out over d, overshoot, settle over s */
export const hit = (n: number, d = 4, os = 0.28, s = 8) =>
  n <= 0 ? (n > -3 ? -0.08 * Math.sin((Math.PI * (n + 3)) / 3) : 0)
    : n < d ? 1 - (1 - n / d) ** 2 : n < d + s ? 1 + os * Math.sin((Math.PI * (n - d)) / s) * (1 - (n - d) / s) : 1;

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type Key = [number, V3, V3, number, number?, number?]; // frame the glide STARTS, pos, look, fov, roll (deg), glide frames (0 = cut)
/** one shot: k = camera keys, track = moving origin, creep = slow push-in, dof = lens blur at infinity (px at 1080p) */
export type Shot = { n: string; a: number; light?: Light; az?: number; el?: number; k: Key[]; track?: (f: number) => V3; creep?: number; dof?: number };
const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export class Story {
  SHOTS: ShotDef[];
  constructor(public total: number, public shots: Shot[], public kicks: [number, number][]) {
    this.SHOTS = shots.map((s, i) => ({ id: i + 1, name: s.n, a: s.a, b: shots[i + 1]?.a ?? total, light: s.light ?? "day", sunAz: s.az, sunEl: s.el }));
  }
  shotAt = (f: number) => { let id = 1; for (const s of this.SHOTS) if (f >= s.a) id = s.id; return id; };
  nameAt = (f: number) => this.SHOTS[this.shotAt(f) - 1].name;
  dofAt = (f: number) => ({ cInf: this.shots[this.shotAt(f) - 1].dof ?? 7 });
  camAt = (id: number, f: number): Cam => {
    const C = this.shots[id - 1], s = this.SHOTS[id - 1];
    let [, pos, look, fov, roll = 0] = C.k[0];
    for (let i = 1; i < C.k.length; i++) {
      const [f0, p, l, fv, r = 0, d = 18] = C.k[i];
      if (f < f0) break;
      const u = d ? ease((f - f0) / d) : 1;
      pos = mix3(pos, p, u); look = mix3(look, l, u); fov = lerp(fov, fv, u); roll = lerp(roll, r, u);
    }
    pos = mix3(pos, look, Math.min(0.2, (C.creep ?? 0.0018) * (f - s.a)));
    const t = f / FPS;
    pos = [pos[0] + 0.02 * Math.sin(t * 1.3 + id), pos[1] + 0.015 * Math.sin(t * 1.7 + id * 2), pos[2]];
    for (const [fk, amp] of this.kicks) { const n = f - fk + 1; if (n >= 0 && n < 14 && fk >= s.a && fk < s.b) fov *= 1 - amp * (n < 3 ? n / 3 : Math.exp(-(n - 3) / 5)); }
    const o = C.track?.(f) ?? [0, 0, 0];
    return { pos: [pos[0] + o[0], pos[1] + o[1], pos[2] + o[2]], look: [look[0] + o[0], look[1] + o[1], look[2] + o[2]], fov, roll: (roll * Math.PI) / 180 };
  };
}
