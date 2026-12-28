// Acting of the molasses film. The victims are never shown: the city only takes its hats off.
import { Outfit, FrontOpts, Expr, ExprIn } from "../engine/toon";
import { C, StageFn, fr, sd, run, puff, pic, ex, pop, talk, hh, TAU } from "../engine/acting";
import { clamp01, ease, lerp } from "../engine/core";
import { TK, chaseX } from "./story";
import { drawBucket, drawLeak, drawBomb, drawTest, drawPatch, drawBrush, drawBarrel, drawSmell, drawBill, drawCoin, drawJet, drawFish, drawFan, drawHorse, MO } from "./draw";
import { drawIdea } from "../emus/draw";

const BOSS: Outfit = { jacket: "#43405c", pants: "#383448", boots: "#2a2228", hat: "bowler", cap: "#383448", skin: "#f2c7a0", moustache: "#5a3a24", tie: "#c0353a", legs: "long", build: "stout", watch: true };
const MA: Outfit = { jacket: "#a84a58", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#a84a58", skin: "#f0cdb0" };
const DAD: Outfit = { jacket: "#4d7a6a", pants: "#4a4048", boots: "#2f2620", hat: "cap", cap: "#6a5a48", skin: "#e8b890", moustache: "#3a2618", legs: "long" };
const KID: Outfit = { jacket: "#d9a441", pants: "#4d5f86", boots: "#4a3426", hat: "cap", cap: "#5f8fb0", skin: "#f2c7a0", build: "kid", legs: "long" };
const KID2: Outfit = { jacket: "#5f8fb0", pants: "#6a5240", boots: "#4a3426", hat: "hair", hair: "#8a4a24", skin: "#f0cdb0", build: "kid", legs: "long" };
const WORK: Outfit = { jacket: "#c98a3a", pants: "#3f5f8a", boots: "#4a3426", hat: "cap", cap: "#4a4048", skin: "#d8a070", legs: "long", build: "tall" };
const WORK2: Outfit = { jacket: "#7a8f9a", pants: "#5a4a3a", boots: "#4a3426", hat: "cap", cap: "#8c3b34", skin: "#f0c8a0", beard: "#7a4a2a", legs: "long" };
const COP: Outfit = { jacket: "#3a4f86", pants: "#33405f", boots: "#2a2228", hat: "police", band: "#e8bd4e", skin: "#f0c8a0", moustache: "#c98a3a", legs: "long", buttons: "#e8bd4e" };
const JUDGE: Outfit = { jacket: "#383040", pants: "#383040", boots: "#2a2228", hat: "hair", hair: "#e6e2dc", skin: "#f0cdb0", beard: "#e6e2dc", glasses: true };
const FIRE: Outfit = { jacket: "#c23b34", pants: "#3b3f52", boots: "#2a2228", hat: "straw", cap: "#3a3444", skin: "#f0c8a0", moustache: "#4a3020", legs: "long", buttons: "#e8bd4e", belt: "#3a2a26" };
const FIRE2: Outfit = { ...FIRE, skin: "#d8a070", moustache: undefined, beard: "#5a3a24", build: "stout" };
const OLD: Outfit = { jacket: "#8aa0b8", pants: "#6a5a4c", boots: "#4a3426", hat: "straw", skin: "#f0cdb0", moustache: "#e6e2dc", glasses: true, legs: "long" };
const GIRL: Outfit = { jacket: "#e07a5a", pants: "#4d5f86", boots: "#f4f1ea", hat: "hair", hair: "#5a3a24", hairdo: "bun", dress: "#e07a5a", skin: "#f2c7a0", build: "kid" };
const folkN = [MA, DAD, WORK, { ...MA, jacket: "#5a7ab0", dress: "#5a7ab0" }, WORK2, { ...DAD, jacket: "#8c5a3a", hat: "bowler", cap: "#3a3440" }, { ...MA, jacket: "#7a9a5a", dress: "#7a9a5a", skin: "#d8a070" }] as Outfit[];
const bare = (o: Outfit, h: string): Outfit => ({ ...o, hat: "hair", hair: h, cap: undefined });
const MOURN = [bare(DAD, "#3a2618"), bare(WORK, "#2f2024"), MA, bare(COP, "#8a4a24"), folkN[3]];

const T = (c: C, seq: [number, Expr][]): ExprIn => ex(c.f, seq);
const hop = (f: number, f0: number, h = 0.16) => { const n = f - f0; return n > 0 && n < 9 ? h * Math.sin((Math.PI * n) / 9) : 0; };
const arm = (f: number, a: number, w: FrontOpts["arm"], b = 1e9): Partial<FrontOpts> => (f >= a - 2 && f < b ? { arm: w, armK: f > b - 6 ? ease((b - f) / 6) : Math.min(1.1, pop(f, a - 2, 5)), armRaw: true } : {});
/** a leak on the front of the tank at world x, top at y */
const leak = (c: C, i: number, x: number, y: number, h: number, f0: number) => { const k = Math.round(ease((c.f - f0) / 26) * 20) / 20; if (k <= 0) return; const t = Math.round(((c.f + i * 9) % 26) / 2.6) / 10; pic(c, `lk${k}|${t}|${i % 3}`, 200, 600, (p) => drawLeak(p, k, t, i), x, y - h / 2, TK.z + Math.sqrt((TK.R + 0.1) ** 2 - x * x) + 0.06, h); };
const bucket = (c: C, x: number, y: number, z: number, fill: number, h = 0.42, rot = 0) => pic(c, `bk${fill}`, 300, 300, (p) => drawBucket(p, fill), x, y + h * 0.46, z, h, { rot });
const drops = (c: C, x: number, y: number, z: number, n: number, f0: number, col: string, sp = 1) => { for (let i = 0; i < n; i++) { const t = (c.f - f0 - 5 * hh(i, 1)) / 30; if (t < 0) continue; const a = TAU * hh(i, 2), v = sp * (1 + 2 * hh(i, 3)), Y = y + (3 + 2.5 * hh(i, 4)) * sp * t - 6.5 * t * t; if (Y < 0.03) continue; const s = 0.1 + 0.16 * hh(i, 5); pic(c, "dr" + col, 100, 100, (p) => { p.ell(50, 50, 34, 38, col, 9); p.ell(40, 38, 9, 8, "#ffffff", 0); }, x + Math.cos(a) * v * t, Y, z + Math.abs(Math.sin(a)) * v * t, s * sp ** 0.5); } };
const jitter = (f: number, i: number, k: number) => k * Math.sin(f * 1.9 + i * 2);

const S: Record<string, (c: C) => void> = {
  gancho: (c) => {
    const { f, n } = c, F = 76, P: [number, number][] = [[-0.85, 0], [0, 0.4], [0.82, 0], [-0.5, -1.5], [0.45, -1.6], [-1.3, -2.6], [1.3, -2.7]];
    P.forEach(([x, z], i) => { const st = F + 3 * hh(i, 2); if (f < st) fr(c, i === 1 ? KID : folkN[i], i + 1, [100 + x, 0, z], { expr: T(c, [[0, i % 2 ? "smile" : "content"], [50 + i * 2, "confused"], [64, "terror"]]), look: f > 52 && f < 62 ? (i % 2 ? 1 : -1) : 0, talk: talk(f, 8 + i * 5, 24 + i * 5) }, { y: hop(f, 64 + i) }); else run(c, i === 1 ? KID : folkN[i], i + 1, 100 + x * (1 + 0.012 * (f - st)), z + (f - st) * 0.085, 0, 1, { expr: "terror", hz: 2.1, vel: 0.085, sweat: true }); });
    drops(c, 100, 3, -3, 26, 84, MO, 1.7); void n;
  },
  goteando: (c) => {
    const { f } = c; leak(c, 1, -0.55, 3.1, 1.9, 110); leak(c, 2, 0.5, 3.4, 2.6, 118); leak(c, 0, 1.35, 3.0, 1.6, 140);
    bucket(c, 0.45, 0, -12.6, 1); fr(c, KID, 2, [-0.35, 0, -12.7], { expr: T(c, [[133, "thinking"], [160, "awkward"], [182, "worried"]]), look: f < 160 ? 1 : 0, ...arm(f, 164, "point", 196) });
  },
  prisa: (c) => {
    const { f } = c, tap = Math.abs(Math.sin(f * 0.42));
    fr(c, BOSS, 1, [300, 0, 0], { prop: "pocketwatch", reach: 0.75, expr: T(c, [[204, "stern"], [226, "nervous"], [245, "vexed"]]), look: f % 40 < 20 ? 1 : -1, talk: talk(f, 210, 262) }, { y: 0.03 * tap });
    for (let i = 0; i < 9; i++) { const x = 300 + [-1.35, 1.35, -0.85, 0.9, -1.75, 1.8, -1.1, 1.12, 0.1][i], row = i >= 6 && i < 8 ? 1 : 0, f0 = 206 + i * 5, q = clamp01((f - f0) / 6); if (f > f0) pic(c, "barrel", 300, 350, drawBarrel, x, 0.42 + row * 0.78 + 2.4 * (1 - q * q), -1.0 - (i % 3) * 0.4 + row * 0.2, 0.9); }
  },
  levanta: (c) => {
    const { f } = c;
    [[-3.2, WORK], [-1.1, WORK2], [1.2, WORK], [3.3, WORK2]].forEach(([x, o], i) => fr(c, o as Outfit, i + 2, [x as number, 0, -12.6 + 0.5 * (i % 2)], { prop: ["hammer", 0], reach: 0.5 + 0.5 * Math.sin(f * 0.6 + i), expr: "determined", look: i < 2 ? 1 : -1 }));
    for (let k = 0; k < 8; k++) { const f0 = 279 + k * 7.4; for (const x of [-4.6, 0, 4.6]) puff(c, x, (k / 7) * TK.H, -14, (f - f0) / 13, 2.6, "236,228,214"); }
    fr(c, BOSS, 1, [0.1, 0, -9.4], { expr: T(c, [[274, "vexed"], [326, "delighted"]]), ...arm(f, 288, "point", 326), ...(f >= 326 ? arm(f, 328, "up") : {}) }, { y: hop(f, 331) });
  },
  prueba: (c) => {
    const { f } = c, k = pop(f, 400, 6), pour = f > 376 && f < 398;
    fr(c, BOSS, 1, [-0.45, 0, -12], { expr: T(c, [[366, "sly"], [403, "smug"], [433, "smug_content"]]), look: 1, talk: talk(f, 402, 446), ...arm(f, 370, "reach", 402), ...(f >= 404 ? arm(f, 406, "chest") : {}) });
    fr(c, WORK2, 3, [0.78, 0, -12.7], { expr: T(c, [[366, "neutral"], [410, "skeptic"], [440, "worried"]]), look: -1 });
    bucket(c, 0.2, f < 400 ? 1.0 : 0, -11.9, 2, 0.42, pour ? -1.0 : 0); if (pour) for (let i = 0; i < 5; i++) { const t = ((f + i * 3) % 12) / 12; pic(c, "drw", 100, 100, (p) => p.ell(50, 50, 32, 38, "#6fb4d8", 9), 0.42 + 0.05 * i, 1.05 - 1.0 * t * t, -11.8, 0.14); }
    if (k > 0.05) pic(c, "test", 520, 480, (p) => drawIdea(p, drawTest, 0.56, 142, 84), 0.42, 2.72 + 0.02 * Math.sin(f / 8), -11.8, 1.45 * k);
  },
  listo: (c) => { const { f } = c; fr(c, BOSS, 1, [0, 0, -12], { expr: T(c, [[464, "smug_content"], [469, "biggrin"]]), talk: talk(f, 466, 476), ...arm(f, 468, "up") }, { y: hop(f, 470, 0.2) }); fr(c, WORK2, 3, [0.7, 0, -13.2], { expr: "deadpan", look: -1 }); },
  gime: (c) => {
    const { f } = c;
    [[-1.5, DAD], [-0.5, MA], [0.55, KID], [1.5, WORK]].forEach(([x, o], i) => fr(c, o as Outfit, i + 1, [(x as number) + jitter(f, i, f > 512 ? 0.012 : 0), 0, -6.5 - 0.6 * (i % 2)], { expr: T(c, [[501, "content"], [513 + i * 2, "alarmed"], [540, "fear"]]), look: i < 2 ? 1 : -1 }, { y: hop(f, 514 + i) }));
    for (let i = 0; i < 6; i++) puff(c, -4 + 1.6 * i, 3 + 5 * hh(i, 3), -14.2, ((f - 512 + i * 6) % 30) / 24, 1.5, "230,225,220");
  },
  gotea: (c) => {
    const { f } = c; for (let i = 0; i < 9; i++) leak(c, i, -2.3 + 0.58 * i, 3.4 + 1.2 * hh(i, 5), 1.7 + 1.2 * hh(i, 6), 556 + i * 4);
    fr(c, DAD, 1, [-0.6, 0, -11.5], { expr: T(c, [[556, "alarmed"], [585, "puzzled"]]), look: f % 24 < 12 ? 1 : -1 }); fr(c, KID, 2, [0.55, 0, -11.3], { expr: T(c, [[556, "awe"], [580, "lick"]]), look: 0 });
  },
  vecinos: (c) => {
    const { f } = c; for (let i = 0; i < 7; i++) leak(c, i, -1.9 + 0.62 * i, 2.9 + 0.8 * hh(i, 5), 1.6 + 0.8 * hh(i, 6), 500);
    const go = clamp01((f - 668) / 46);
    fr(c, MA, 1, [-0.8, 0, -11.9], { expr: T(c, [[612, "smile"], [634, "delighted"]]), look: 1, talk: talk(f, 640, 656) }, { y: hop(f, 636) }); bucket(c, -0.38, 0.5 + 0.03 * Math.sin(f / 5), -11.7, 1);
    sd(c, DAD, 2, [0.35 + 1.9 * go, 0, -11.3], 1, 0, { ...(go ? { mode: "march", phase: ((f / 30) * 1.5) % 1 } : {}), expr: T(c, [[612, "sly"], [668, "smug"]]) }); bucket(c, 0.62 + 1.9 * go, 0.42, -11.2, 1, 0.42, 0.08 * Math.sin(f * 0.4));
    fr(c, KID2, 3, [-0.1, 0, -10.7], { expr: T(c, [[612, "lick"], [650, "joy"], [676, "lick"]]), ...arm(f, 640, "up") }, { y: 0.05 * Math.abs(Math.sin(f / 4)) }); bucket(c, -0.12, 0, -10.2, 1, 0.36);
  },
  solucion: (c) => { const { f } = c; leak(c, 1, -0.9, 2.7, 1.9, 600); leak(c, 2, 0.95, 2.9, 2.2, 600); leak(c, 0, 1.6, 2.5, 1.6, 600); fr(c, BOSS, 1, [0, 0, -12], { expr: T(c, [[715, "thinking"], [740, "plotting"], [758, "idea"]]), look: f < 740 ? 1 : 0, ...(f < 752 ? arm(f, 717, "chest") : arm(f, 756, "up")) }, { y: hop(f, 757) }); fr(c, WORK2, 3, [-0.95, 0, -13], { expr: "worried", look: 1 }); },
  pintarlo: (c) => {
    const { f } = c, k = Math.round(ease((f - 773) / 26) * 16) / 16, sw = Math.sin(f * 0.55); leak(c, 1, -0.9, 2.9, 1.9, 600); if (f < 785) leak(c, 2, 0.6, 3.1, 2.2, 600); else leak(c, 2, 0.75, 2.7, 1.5, 794);
    pic(c, `pat${k}`, 600, 600, (p) => drawPatch(p, k), 0.55, 1.95, -14.28, 2.9); pic(c, "brush", 300, 300, drawBrush, 0.5 + 0.22 * sw, 1.6 + 0.22 * Math.cos(f * 0.55), -12.6, 0.72, { rot: 0.3 * sw });
    fr(c, WORK, 2, [-0.35, 0, -12.7], { expr: T(c, [[771, "determined"], [790, "awkward"]]), look: 1, ...arm(f, 760, "reach") }); bucket(c, 0.62, 0, -12.2, 1, 0.45);
  },
  marron: (c) => { const { f } = c; for (let i = 0; i < 9; i++) if (f < 820 + i * 2) leak(c, i, -2.3 + 0.58 * i, 4.4 + 2 * hh(i, 5), 2.4, 600); fr(c, BOSS, 1, [-0.1, 0, 1.6], { expr: T(c, [[806, "delighted"], [838, "smug"]]), look: 0, ...arm(f, 814, "hips") }, { y: hop(f, 832) }); fr(c, MA, 3, [-1.6, 0, -2], { expr: "puzzled", look: 1 }); fr(c, DAD, 4, [1.5, 0, -2.2], { expr: "skeptic", look: -1 }); for (const x of [-4, 0, 4]) puff(c, x, 3 + x * 0.3, -13.6, (f - 830) / 16, 3, "240,230,214"); },
  mediodia: (c) => {
    const { f } = c;
    fr(c, WORK, 2, [-0.75, 0, -1.2], { prop: "sausage", reach: 0.5 + 0.5 * Math.sin(f / 7), expr: T(c, [[866, "chew"], [900, "content"]]) }); fr(c, WORK2, 3, [0.15, 0, -1.5], { prop: "cup", reach: 0.5 + 0.5 * Math.sin(f / 9 + 2), expr: "content" }); fr(c, COP, 4, [1.02, 0, -1.8], { expr: T(c, [[866, "bored"], [905, "whistle"]]) });
    fr(c, KID, 5, [-1.6, 0, -4], { expr: "joy" }, { y: 0.14 * Math.abs(Math.sin(f / 5)) }); sd(c, MA, 6, [2.4 - (f - 866) * 0.03, 0, -5], -1, 0, { mode: "march", phase: (f / 30) % 1, expr: "smile" });
  },
  lleno: (c) => { const { f } = c, k = clamp01((f - 950) / 40); [[-1.3, WORK], [-0.35, COP], [0.6, WORK2], [1.45, KID]].forEach(([x, o], i) => fr(c, o as Outfit, i + 2, [(x as number) + jitter(f, i, 0.02 * k), 0, -10 - 0.4 * (i % 2)], { expr: T(c, [[934, "puzzled"], [952 + i * 2, "alarmed"], [974, "terror"]]), look: i < 2 ? 1 : -1 }, { y: hop(f, 953 + i) })); if (f > 948) for (let i = 0; i < 9; i++) { const g = (f + i * 5) % 26; puff(c, -4.5 + 9 * hh(i + Math.floor((f + i * 5) / 26), 3), 2 + 9 * hh(i, 4), -14, g / 22, 1.6, "210,170,130"); } },
  revienta: (c) => { const { f } = c; if (f < 1033) { drops(c, 0, 5, -12, 60, 996, MO, 4.6); for (let i = 0; i < 9; i++) puff(c, -7 + 1.8 * i, 2 + 6 * hh(i, 2), -11, (f - 996 - i) / 20, 5, "236,214,186"); } [[-1.3, WORK], [-0.4, COP], [0.6, WORK2], [1.5, KID]].forEach(([x, o], i) => run(c, o as Outfit, i + 2, (x as number) * 1.3, -2 + (f - 995) * 0.17, 0, 1, { expr: "shout_xd", hz: 2.2, vel: 0.17 })); },
  ola: (c) => { const { f } = c, n = f - 1033; folkN.slice(0, 5).forEach((o, i) => run(c, i === 1 ? KID2 : o, i + 1, 100 + [-1.6, -0.7, 0.3, 1.2, 2.0][i] * (1 + n * 0.004), -1.5 + 1.1 * (i % 2) + n * 0.055, 0, 1, { expr: i % 2 ? "terror" : "shout_xd", hz: 2.1, vel: 0.06, sweat: true })); drops(c, 100, 5, -5, 24, 1040, MO, 1.6); drops(c, 100, 5, -4, 24, 1086, MO, 1.8); },
  avanza: (c) => {
    const { f } = c, X = chaseX(f) + 440, ph = Math.round((((f / 30) * 2.2) % 1) * 24) / 24;
    pic(c, `hrs${ph}`, 700, 600, (p) => drawHorse(p, ph, 1), X + 0.55, 1.0 + 0.09 * Math.abs(Math.sin(TAU * ph)), 29.6, 2.1); for (let k = 0; k < 3; k++) { const a = ((f + k * 6) % 18) / 18; puff(c, X - 0.4 - 2 * a, 0, 29.8, a, 0.8); }
    run(c, COP, 4, X + 0.95, 31.6, 1, 0, { expr: "terror", hz: 2.2, vel: 0.14, sweat: true }); run(c, WORK2, 3, X - 0.35, 31.2, 1, 0, { expr: "shout_xd", hz: 2.25, vel: 0.14, sweat: true });
    for (let r = 0; r < 4; r++) drops(c, X - 2.2, 2.6, 30.6, 7, 1121 + r * 20, MO, 1.1);
  },
  casas: (c) => { const { f } = c; puff(c, 398, 1, 1, (f - 1215) / 18, 4, "236,220,196"); puff(c, 401.5, 2, 1, (f - 1218) / 18, 4, "236,220,196"); drops(c, 400, 3, -1, 34, 1212, MO, 2.2); for (let i = 0; i < 9; i++) { const n = f - 1216; if (n > 0) pic(c, "plank", 60, 300, (p) => p.poly([[8, 8], [52, 14], [48, 290], [12, 284]], "#c48a4e", 10), 400 + (i - 4) * 0.25 * (1 + n * 0.06), 1.5 + n * 0.3 - n * n * 0.012 + hh(i, 2), 1.5, 1.0, { rot: n * 0.12 * (hh(i, 4) - 0.5) * 3 }); } },
  vagones: (c) => { const { f } = c; drops(c, 430, 2, 1.5, 34, 1248, MO, 1.8); drops(c, 429, 1.5, 2, 20, 1258, MO, 1.4); puff(c, 429, 0.6, 2.2, (f - 1247) / 16, 2.6, "214,160,110"); },
  vias: (c) => { const { f } = c; const x = -9.5 + 4.6 * ease((f - 1266) / 32); fr(c, COP, 4, [460 + x + 2.2, 6.2, -3.9], { expr: T(c, [[1272, "neutral"], [1286, "terror"]]), look: 1 }, { noBlob: true, scale: 0.7, y: hop(f, 1288) }); drops(c, 460, 3, -2, 40, 1282, MO, 2.4); drops(c, 459, 3, -2, 24, 1300, MO, 2); for (const X of [458.6, 461.5]) puff(c, X, 4, -3.4, (f - 1284) / 18, 2.6, "236,220,196"); },
  victimas: (c) => { MOURN.forEach((o, i) => fr(c, o, i + 2, [100 + [-1.25, -0.6, 0.05, 0.7, 1.3][i], 0, [-0.7, 0, -0.7, 0, -0.7][i]], { expr: "sad", blink: 0.85, headTilt: 5 + 1.2 * Math.sin(c.f / 22 + i), look: 0, arm: "chest", armK: 1, lean: 1.5 })); },
  bomba: (c) => {
    const { f } = c, k = pop(f, 1440, 6), t = Math.round(f / 2) % 8;
    fr(c, BOSS, 1, [199.55, 0, 0], { expr: T(c, [[1399, "sheepish"], [1418, "plotting"], [1442, "fake_smile"]]), talk: talk(f, 1405, 1466), look: f > 1424 ? 1 : 0, ...arm(f, 1424, "point") }, { y: hop(f, 1446) }); fr(c, MA, 3, [200.72, 0, -1.2], { expr: T(c, [[1399, "vexed"], [1446, "unimpressed"]]), look: -1 }); fr(c, DAD, 4, [199.0, 0, -1.4], { expr: T(c, [[1399, "stern"], [1450, "skeptic"]]), look: 1 });
    if (k > 0.05) pic(c, `bomb${t}`, 520, 480, (p) => drawIdea(p, (q) => drawBomb(q, t * 0.8), 0.6, 134, 90), 200.3, 2.42, 0.2, 1.1 * k);
  },
  juez: (c) => {
    const { f } = c, hit = f >= 1516, sl = f < 1512 ? 0 : f < 1517 ? (f - 1512) / 5 : Math.max(0, 1 - (f - 1517) / 9);
    fr(c, JUDGE, 5, [200, 0.55, -4.6], { prop: ["hammer", 0], reach: f < 1500 ? 0.35 : f < 1512 ? ease((f - 1500) / 10) : 1 - sl, expr: T(c, [[1478, "unimpressed"], [1490, "stern"], [1515, "yell"]]), headTilt: f < 1500 ? 9 * Math.sin((f - 1478) / 2.6) : 0, talk: talk(f, 1480, 1494) || talk(f, 1508, 1526) }, { noBlob: true });
    if (hit) { const k = Math.round(clamp01((f - 1517) / 12) * 10) / 10; pic(c, `bill${k}`, 300, 560, (p) => drawBill(p, k), 200.41, 1.4, -2.7, 0.82, { rot: -0.08 }); for (let i = 0; i < 16; i++) { const t = (f - 1517 - 10 * hh(i, 1)) / 30; if (t > 0 && t < 1.2) pic(c, "coin", 120, 120, drawCoin, 200 + (i % 2 ? 1 : -1) * (0.3 + 0.32 * hh(i, 2)), 3.2 - 4.2 * t * t - 0.4 * t, -2.6 + 0.5 * hh(i, 3), 0.2, { w: 0.2 * Math.abs(Math.cos(t * 9 + i)) + 0.03 }); } }
  },
  limpiar: (c) => {
    const { f } = c, F = f >= 1597, s = Math.sin(f * 0.45);
    fr(c, DAD, 1, [99.25, 0.06, 0], { expr: T(c, [[1549, "determined"], [1580, "tired"], [1618, "overwhelmed"]]), look: 1, lean: 4 * s, ...arm(f, 1545, "reach") }, { noBlob: true, y: 0.03 * Math.abs(s) }); fr(c, FIRE, 2, [100.15, 0.06, 0.4], { expr: T(c, [[1549, "determined"], [1600, "puzzled"], [1620, "cringe"]]), ...(F ? arm(f, 1617, "shrug") : arm(f, 1545, "reach")), lean: F ? 0 : -4 * s }, { noBlob: true });
    fr(c, MA, 3, [100.95, 0.06, -0.8], { expr: T(c, [[1549, "disgust"], [1620, "gloom"]]), look: -1 }, { noBlob: true, y: 0.05 * Math.max(0, Math.sin(f / 7)), sy: 1 + 0.05 * Math.max(0, Math.sin(f / 7)) });
    if (F && f < 1622) { const u = clamp01((f - 1597) / 9); bucket(c, 99.72, 0.75 + 0.2 * u, 0.7, 2, 0.45, -1.3 * u); for (let i = 0; i < 9; i++) { const t = ((f + i * 2) % 13) / 13; if (u > 0.6) pic(c, "drw", 100, 100, (p) => p.ell(50, 50, 32, 38, "#6fb4d8", 9), 100.0 + 0.04 * i, 0.95 - 0.8 * t * t, 0.8, 0.17); } } else bucket(c, 99.7, 0.12, 1.1, F ? 0 : 2);
    drops(c, 100.1, 0.2, 1, 9, 1606, "#6fb4d8", 0.6);
  },
  bomberos: (c) => {
    const { f } = c, t = Math.round(((f % 14) / 14) * 7) / 7, k = Math.round(clamp01((f - 1664) / 10) * 8) / 8;
    fr(c, FIRE, 2, [299.3, 0, -0.4], { expr: T(c, [[1652, "determined"], [1690, "biggrin"]]), look: 1, ...arm(f, 1650, "point") }, { y: 0.02 * Math.sin(f * 1.3) }); fr(c, FIRE2, 3, [298.75, 0, -1.2], { expr: "determined", look: 1 }); fr(c, KID, 5, [300.95, 0, -1.6], { expr: T(c, [[1652, "awe"], [1690, "joy"]]), look: -1, ...arm(f, 1692, "up") }, { y: f > 1690 ? 0.12 * Math.abs(Math.sin(f / 4)) : 0 });
    if (k) pic(c, `jet${t}|${k}`, 700, 400, (p) => drawJet(p, t, k), 300.55, 0.78, 0.1, 1.05); if (k) for (let i = 0; i < 6; i++) puff(c, 301.3 + 0.3 * hh(i, 1), 0.1, 0.5, ((f + i * 4) % 20) / 18, 1, i % 2 ? "190,130,80" : "214,234,246");
    { const w = 1.5 * (1 - clamp01((f - 1672) / 34)); if (w > 0.05) pic(c, "mud", 400, 200, (p) => { p.ell(200, 150, 180, 44, MO, 11); p.ell(170, 138, 90, 14, "#a85a22", 0); }, 301.2, 0.2, 0.3, 0.55 * w); }
  },
  puerto: (c) => {
    const { f } = c, u = (f - 1738) / 26, j = u > 0 && u < 1;
    fr(c, FIRE, 2, [299.35, 0, -2.6], { expr: T(c, [[1710, "content"], [1733, "awkward"], [1752, "sheepish"]]), ...arm(f, 1744, "shrug") }); fr(c, FIRE2, 3, [300.5, 0, -2.8], { expr: T(c, [[1710, "smile"], [1735, "cringe"]]), look: -1 });
    if (j) pic(c, "fish", 310, 200, drawFish, 299.8 + 0.5 * u, -0.2 + 9.4 * u * (1 - u), -5.7, 0.75, { rot: 1.2 - 2.6 * u }); drops(c, 299.8, 0.1, -5.6, 9, 1738, MO, 0.9); drops(c, 300.3, 0.1, -5.6, 9, 1763, MO, 0.9);
  },
  decadas: (c) => {
    const { f } = c, t = Math.round(((f % 40) / 40) * 16) / 16, sn = f > 1866 && f < 1892 ? Math.abs(Math.sin((f - 1866) / 3.2)) : 0;
    fr(c, OLD, 6, [99.55, 0, 0], { expr: T(c, [[1780, "tired"], [1838, "overwhelmed"], [1868, "suspicious"], [1898, "alarmed"]]), look: f > 1868 && f < 1898 ? 1 : 0, headTilt: f > 1866 ? -6 : undefined, talk: talk(f, 1782, 1816), sink: 0 }, { y: 0.03 * sn + hop(f, 1899) }); fr(c, GIRL, 5, [100.45, 0, 0.1], { prop: "icecream", reach: f < 1866 ? 0.5 + 0.5 * Math.sin(f / 8) : 0.2, expr: T(c, [[1780, "content"], [1870, "puzzled"], [1900, "confused"]]), look: f > 1868 ? -1 : 0 }, { y: 0.02 * sn });
    if (f < 1866) pic(c, "fan", 240, 340, drawFan, 99.95, 1.05, 0.25, 0.5, { rot: 0.5 * Math.sin(f * 0.5) });
    const k = pop(f, 1866, 10); if (k > 0) for (const [x, z] of [[99.0, -0.5], [100.0, -0.6], [101.0, -0.5]]) pic(c, `sm${t}`, 340, 410, (p) => drawSmell(p, t * TAU), x, 0.75, z, 1.1 * k);
  },
};
export const stage: StageFn = (c) => S[c.name]?.(c);
void lerp;
