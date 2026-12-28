// Acting of the emu film: one block per shot, keyed on the words of the voice. No bird is ever shown dying.
import { Outfit, FrontOpts, Expr, ExprIn } from "../engine/toon";
import { C, StageFn, fr, sd, run, puff, pic, card, confetti, ex, pop, talk, hh, blob, TAU } from "../engine/acting";
import { clamp01, ease, lerp } from "../engine/core";
import { drawEmu, Emu, drawGun, drawFlash, drawFeather, drawCrate, drawWhiteFlag, drawIdea, drawTank, drawShield, drawSplash } from "./draw";
import { truckX, walkX } from "./story";
import { bounce } from "./set";

const KH = "#a9955e", KD = "#7d7046", OL = "#66703f";
const MAJOR: Outfit = { jacket: KH, pants: KD, boots: "#4a3428", hat: "straw", cap: "#b59f68", belt: "#6a4428", buttons: "#e8bd4e", moustache: "#6a4424", skin: "#f0c8a0", legs: "long", medal: "#e8bd4e" };
const SOLD1: Outfit = { jacket: KH, pants: KD, boots: "#4a3428", hat: "straw", cap: OL, belt: "#6a4428", skin: "#e8b890", legs: "long", build: "tall" };
const SOLD2: Outfit = { jacket: KH, pants: KD, boots: "#4a3428", hat: "straw", cap: OL, belt: "#6a4428", skin: "#f2c7a0", legs: "long", moustache: "#c98a3a", build: "stout" };
const FA: Outfit = { jacket: "#c0523f", pants: "#4d5f86", boots: "#4a3428", hat: "straw", skin: "#eab98c", legs: "long", beard: "#8a5a34", build: "stout" };
const FB: Outfit = { jacket: "#e6dcc0", pants: "#6a5a48", boots: "#4a3428", hat: "straw", skin: "#f0c8a0", legs: "long", moustache: "#4a3020" };
const FC: Outfit = { jacket: "#5f8fb0", pants: "#5a4a3a", boots: "#4a3428", hat: "straw", skin: "#d8a070", legs: "long", build: "tall" };
const vet = (o: Outfit): Outfit => ({ ...o, cap: OL, medal: "#e8bd4e" });
const FAV = vet(FA), FBV = vet(FB), FCV = vet(FC);
const CLERK: Outfit = { jacket: "#4a4f6a", pants: "#3b3f52", boots: "#2f2620", hat: "bowler", skin: "#f2c7a0", glasses: true, tie: "#b03a3a", moustache: "#8a8a90", legs: "long" };

const EH = 1.95;
/** emu on a card, soles on the ground; dir -1 looks to screen-left */
const emu = (c: C, i: number, x: number, z: number, e: Emu, dir: 1 | -1 = 1, s = 1, y = 0, noBlob = false) => {
  const q = (v = 0, n = 24) => Math.round(v * n) / n, h = EH * s * (0.92 + 0.16 * hh(i, 11)), bl = e.blink ?? ((c.f + Math.floor(97 * hh(i, 3))) % 83 < 4);
  const E: Emu = { ...e, ph: q((((e.ph ?? 0) % 1) + 1) % 1), run: q(e.run, 12), peck: q(e.peck, 16), beak: q(e.beak, 6), tilt: Math.round((e.tilt ?? 5 * Math.sin(c.f / 14 + i)) / 3) * 3, blink: bl, tone: e.tone ?? i % 3 };
  pic(c, "emu" + JSON.stringify(E), 640, 820, (p) => drawEmu(p, E), x, y + h * 0.476, z, h, { mirror: dir < 0 });
  if (!noBlob) blob(c, x - 0.12 * dir, 0, z, 1.05 * s, 1.5);
};
const runEmu = (c: C, i: number, x: number, z: number, dir: 1 | -1, o: { hz?: number; dust?: boolean; s?: number; run?: number; mood?: Emu["mood"]; hat?: Emu["hat"] } = {}) => {
  const ph = (c.f / 30) * (o.hz ?? 2.1) * (0.92 + 0.16 * hh(i, 7)) + hh(i, 1); emu(c, i, x, z, { ph, run: o.run ?? 1, mood: o.mood ?? "calm", hat: o.hat }, dir, o.s ?? 1);
  if (o.dust !== false) { const a = (((c.f + i * 5) % 15) + 1) / 16; puff(c, x - dir * (0.5 + a), 0, z - 0.02, a, 0.55, "222,150,100"); }
};
const gun = (c: C, x: number, y: number, z: number, h: number, fire: boolean, o: { mirror?: boolean; jam?: number; rot?: number } = {}) => {
  const hop = fire ? (c.f % 4 < 2 ? 1 : 0.2) : 0, jam = Math.round((o.jam ?? 0) * 8) / 8, s = o.mirror ? -1 : 1;
  pic(c, `gun${hop}${jam}`, 520, 340, (p) => drawGun(p, hop, jam), x, y + h * 0.485, z, h, { mirror: o.mirror, rot: o.rot });
  if (fire && c.f % 4 < 2) card(c, `fl${c.f % 3}`, 280, 260, (p) => drawFlash(p, c.f % 3), x + s * h * 0.78, y + h * 0.62, z + 0.02, h * 0.62, h * 0.58);
};
const bullets = (c: C, f0: number, f1: number, x0: number, x1: number, y: number, z: number) => {
  for (let k = 0; k < 5; k++) { const g = (c.f + k * 4) % 20; if (c.f < f0 || c.f > f1) continue; const u = g / 20; card(c, "bul", 120, 30, (p) => p.poly([[6, 15], [80, 5], [114, 15], [80, 25]], "#ffd75a", 5), lerp(x0, x1, u), y + 0.12 * hh(k, 4) - 0.06 + 0.3 * u * (hh(k, 9) - 0.6), z, 0.26 * Math.sign(x1 - x0), 0.065); }
};
const dirtHits = (c: C, f0: number, f1: number, pts: [number, number][]) => { for (let k = 0; k < pts.length * 3; k++) { const n = c.f - f0 - k * 4.3; if (n < 0 || f0 + k * 4.3 > f1) continue; const [x, z] = pts[k % pts.length]; if (n < 13) pic(c, `spl${Math.round(n)}`, 240, 240, (p) => drawSplash(p, Math.round(n) / 13), x + 0.3 * (hh(k, 2) - 0.5), 0.34, z, 0.72); } };
const feathers = (c: C, f0: number, x0: number, z0: number, n: number, w = 2.4) => { for (let i = 0; i < n; i++) { const t = (c.f - f0 - 8 * hh(i, 1)) / 30; if (t < 0) continue; const y = 2.4 * Math.min(1, t * 5) * (0.6 + 0.5 * hh(i, 2)) - Math.max(0, t - 0.15) * (0.55 + 0.3 * hh(i, 3)); if (y < 0.06) continue; card(c, `fea${i % 3}`, 140, 130, (p) => drawFeather(p, i), x0 + w * (hh(i, 4) - 0.5) + 0.22 * Math.sin(t * 4 + i), y, z0 + 0.8 * hh(i, 5), 0.26, 0.24, 0.8 * Math.sin(t * 3.5 + i)); } };
const T = (c: C, seq: [number, Expr][]): ExprIn => ex(c.f, seq);
const hop = (f: number, f0: number, h = 0.16) => { const n = f - f0; return n > 0 && n < 9 ? h * Math.sin((Math.PI * n) / 9) : 0; };
const arm = (f: number, a: number, w: FrontOpts["arm"], b = 1e9): Partial<FrontOpts> => (f >= a - 2 && f < b ? { arm: w, armK: f > b - 6 ? ease((b - f) / 6) : Math.min(1.1, pop(f, a - 2, 5)), armRaw: true } : {});

const S: Record<string, (c: C) => void> = {
  gancho: (c) => {
    const { f } = c;
    fr(c, MAJOR, 1, [-0.85, 0, 0], { expr: T(c, [[0, "determined"], [46, "furious"], [80, "yell"]]), talk: talk(f, 50, 118), look: 1, ...arm(f, 78, "point") }, { y: hop(f, 80) });
    fr(c, SOLD1, 2, [-1.75, 0, -1.5], { expr: "stern", look: 1 }); fr(c, SOLD2, 3, [-0.35, 0, -1.9], { expr: T(c, [[0, "stern"], [92, "nervous"]]), look: 1 });
    emu(c, 0, 0.82, 0, { mood: f < 78 ? "calm" : "smug", tilt: f > 100 ? 14 : undefined, beak: f > 118 && f < 128 ? 1 : 0 }, -1);
    for (let i = 0; i < 9; i++) emu(c, 20 + i, -4 + i * 1.05, -7 - (i % 3) * 1.4, { peck: clamp01(1.4 * Math.sin(f / 13 + i * 2)) }, i % 2 ? 1 : -1);
  },
  ganaron: (c) => {
    const { f } = c, k = pop(f, 148);
    emu(c, 1, 0, 0, { mood: "smug", hat: "shades", medal: true, tilt: -10, beak: talk(f, 160, 180) }, 1, 1.12, hop(f, 151, 0.2));
    emu(c, 2, -1.12, -0.9, { mood: "smug", hat: "helmet" }, 1, 1, hop(f, 156)); emu(c, 3, 1.08, -0.9, { mood: "smug", hat: "helmet" }, -1, 1, hop(f, 159));
    fr(c, SOLD2, 3, [-0.55, 0, -2.6], { expr: "sad" }); fr(c, MAJOR, 1, [0.6, 0, -2.7], { expr: "gloom" });
    pic(c, `wf${(f >> 1) % 16}`, 280, 400, (p) => drawWhiteFlag(p, ((f >> 1) % 16) * 0.393), 0.12, 2.35 * Math.max(0.05, k), -2.75, 1.7); confetti(c, 146, 0, 0, 50);
  },
  invasion: (c) => { const { n } = c; for (let i = 0; i < 46; i++) { const z = 7 - 14 * hh(i, 2) * (0.4 + 0.6 * hh(i, 8)), v = 0.062 + 0.03 * hh(i, 5), W = 9 - z * 0.8, x = ((((i * 1.37 + n * v) % (2 * W)) + 2 * W) % (2 * W)) - W; runEmu(c, i, x, z, 1, { hz: 1.7, dust: z > -6 }); } },
  cosecha: (c) => {
    const { f } = c;
    for (let i = 0; i < 6; i++) { const x = -2.5 + i, up = i === 3 ? ease((f - 280) / 8) : 0; emu(c, i, x * 0.62 - 0.3, -3.75 + 0.25 * (i % 2) - (i === 3 ? -0.4 : 0), { peck: (1 - up) * clamp01(0.75 + 0.6 * Math.sin(f / 3.2 + i * 1.7)), mood: i === 3 && f > 282 ? "smug" : "calm", beak: up && f % 8 < 4 ? 1 : 0 }, i % 2 ? 1 : -1, 0.86); }
    for (let k = 0; k < 26; k++) { const t = ((f + k * 7) % 24) / 24; card(c, "grain", 60, 40, (p) => p.ell(30, 20, 20, 11, "#f3d27a", 6), -1.5 + 3 * hh(k, 1) + 0.6 * (hh(k, 2) - 0.5) * t, 0.3 + 2.2 * t * (1 - t) * (0.6 + hh(k, 3)), -3.2, 0.09, 0.06, t * 9); }
  },
  granjeros: (c) => {
    const { f } = c, v = f >= 368;
    const G: [Outfit, Outfit, number, number][] = [[FA, FAV, -0.86, 1], [FB, FBV, 0, 2], [FC, FCV, 0.82, 3]];
    G.forEach(([a, b, x, s], i) => { const ff = f - i * 3; fr(c, v && ff >= 368 ? b : a, s, [x, 0, -3.3 - (i === 1 ? 0 : 0.35)], { expr: T(c, [[321, i ? "worried" : "vexed"], [366 + i * 3, "determined"]]), talk: i === 0 ? talk(f, 327, 350) : 0, ...arm(f, 370 + i * 3, i === 1 ? "chest" : "hips") }, { y: hop(f, 367 + i * 3, 0.2) }); puff(c, x, 1.7, -3, (f - 365 - i * 3) / 13, 1.0, "240,225,200"); });
    for (let i = 0; i < 7; i++) emu(c, 30 + i, -3.4 + i * 1.1, -7.5 - (i % 2), { peck: clamp01(1.3 * Math.sin(f / 9 + i * 2)) }, i % 2 ? 1 : -1);
  },
  piden: (c) => {
    const { f } = c, k = pop(f, 433, 6);
    fr(c, FBV, 2, [0, 0, -3.3], { expr: T(c, [[404, "thinking"], [417, "sly"], [434, "delighted"]]), talk: talk(f, 406, 474), look: f > 430 ? 1 : 0, ...arm(f, 417, "up") });
    fr(c, FAV, 1, [-0.88, 0, -3.9], { expr: T(c, [[404, "thinking"], [440, "biggrin"]]) }); fr(c, FCV, 3, [0.88, 0, -4.0], { expr: T(c, [[404, "thinking"], [444, "biggrin"]]) });
    if (k > 0.05) pic(c, "ideagun", 520, 480, (p) => drawIdea(p, (q) => drawGun(q, 0), 0.62, 100, 115), 0.42, 2.55 + 0.03 * Math.sin(f / 9), -3.1, 1.15 * k);
  },
  ejercito: (c) => {
    const { f } = c;
    fr(c, MAJOR, 1, [100, 0, 0], { expr: T(c, [[481, "stern"], [500, "thinking"], [511, "biggrin"]]), talk: talk(f, 508, 522), headTilt: f > 508 ? 9 * Math.sin((f - 508) / 2.6) * Math.exp(-(f - 508) / 14) : 0, ...arm(f, 512, "up") }, { y: hop(f, 511) });
    fr(c, SOLD1, 2, [99.3, 0, -1.6], { expr: "stern" }); fr(c, SOLD2, 3, [100.72, 0, -1.6], { expr: T(c, [[481, "stern"], [514, "joy"]]) });
  },
  tropa: (c) => {
    const { f } = c;
    fr(c, MAJOR, 1, [99.35, 0, 0], { expr: T(c, [[543, "determined"], [578, "smug_content"], [646, "delighted"]]), ...arm(f, 556, "hips") }, { y: hop(f, 566) });
    if (f > 588) { fr(c, SOLD1, 2, [100.12, 0, -0.1], { expr: T(c, [[588, "determined"], [650, "awe"]]) }, { y: hop(f, 590, 0.35), sy: Math.min(1, pop(f, 588)) }); }
    if (f > 594) fr(c, SOLD2, 3, [100.85, 0, 0], { expr: T(c, [[594, "joy"], [650, "awe"]]) }, { y: hop(f, 597, 0.35), sy: Math.min(1, pop(f, 594)) });
    puff(c, 100.25, 0, 0.1, (f - 589) / 13, 1); puff(c, 101, 0, 0.1, (f - 595) / 13, 1);
    [[99.55, 614], [100.75, 622]].forEach(([x, f0]) => { const q = clamp01((f - f0) / 6); if (f > f0 - 3) gun(c, x, 2.6 * (1 - q * q), 0.95, 0.72, false); puff(c, x, 0, 1.1, (f - f0 - 6) / 13, 0.9); });
    for (let i = 0; i < 9; i++) { const f0 = 646 + i * 2.6, q = clamp01((f - f0) / 6), row = i < 5 ? 0 : i < 8 ? 1 : 2, x = 99.95 + (i < 5 ? i - 2 : i < 8 ? i - 6 : 0) * 0.47; if (f > f0) pic(c, "crate", 300, 216, drawCrate, x, 0.17 + row * 0.3 + 3 * (1 - q * q), 1.55 - row * 0.02, 0.33); }
    puff(c, 100, 0, 1.7, (f - 655) / 14, 1.4);
  },
  intento1: (c) => {
    const { f } = c, fire = f > 716;
    gun(c, -1.0, 0, 1.0, 0.72, fire && f % 26 < 20); fr(c, SOLD1, 2, [-1.35, 0, 0.55], { expr: T(c, [[694, "determined"], [734, "confused"], [756, "overwhelmed"]]), look: 1 }, { y: -0.4 }); fr(c, MAJOR, 1, [-0.75, 0, -0.35], { expr: T(c, [[694, "sly"], [736, "alarmed"]]), look: 1, ...arm(f, 702, "point", 736) });
    if (fire) bullets(c, 716, 772, -0.4, 5, 0.5, 0.9);
    for (let i = 0; i < 16; i++) { const g = i % 4, x0 = 0.6 + 0.42 * (i % 5) - 0.2, z0 = -1.6 - 0.5 * (i >> 2), t = Math.max(0, f - 728 - 3 * hh(i, 4)), D: [number, number][] = [[0.13, -0.02], [-0.12, -0.05], [0.08, -0.13], [-0.06, -0.15]], x = x0 + D[g][0] * t, z = z0 + D[g][1] * t; if (t > 0) runEmu(c, i, x, z, D[g][0] > 0 ? 1 : -1, { hz: 2.6, mood: "shock" }); else emu(c, i, x, z, { peck: clamp01(1.2 * Math.sin(f / 10 + i * 2)), mood: "calm" }, i % 2 ? 1 : -1); }
  },
  polvo: (c) => {
    const { f } = c, up = f > 800;
    emu(c, 4, 0.18, 0, { mood: up ? "smug" : "calm", tilt: up ? 10 : 0, hat: "none" }, -1, 1.05); emu(c, 5, -0.95, -1.4, { peck: clamp01(1.3 * Math.sin(f / 8)) }, 1); emu(c, 6, 1.1, -1.8, { mood: "smug" }, -1);
    bullets(c, 772, 822, 2.6, -2.6, 1.0, 0.25); dirtHits(c, 772, 826, [[-0.5, 0.4], [0.62, 0.35], [-0.25, 0.8], [0.4, 0.75], [-0.75, 0.1], [0.75, 0.2]]);
  },
  emboscada: (c) => {
    const { f } = c, pk = (f0: number, h: number) => -0.95 + h * Math.min(1.05, pop(f, f0, 7));
    fr(c, SOLD1, 2, [199.1, pk(842, 0.42), 0.35], { expr: "sly", look: 1 }, { noBlob: true }); fr(c, MAJOR, 1, [200, pk(862, 0.5), 0.2], { expr: T(c, [[832, "sly"], [872, "plotting"]]), look: 1 }, { noBlob: true }); fr(c, SOLD2, 3, [201.0, pk(850, 0.46), 0.35], { expr: "nervous", look: 1 }, { noBlob: true });
    gun(c, 200.1, 0, 1.35, 0.5, false);
  },
  caminan: (c) => { const { f } = c, X = walkX(f); for (let i = 0; i < 54; i++) { const row = Math.floor(i / 6), x = X + ((i % 6) - 2.5) * 0.95 + 0.45 * (row % 2) + 0.2 * hh(i, 1), z = 15.5 - row * 1.25, ph = f / 30 * 1.15 + (i % 2) * 0.5; emu(c, i, x, z, { ph, run: 0.45, mood: i === 2 ? "smug" : "calm", hat: i === 2 ? "helmet" : undefined }, -1); } },
  espera: (c) => {
    const { f } = c, F = f >= 1031;
    fr(c, MAJOR, 1, [200, -0.42 + (F ? 0.3 * Math.min(1, pop(f, 1031)) : 0), 0.2], { expr: T(c, [[982, "suspicious"], [996, "nervous"], [1012, "overwhelmed"], [1032, "yell"]]), look: F ? 1 : f % 30 < 15 ? 1 : -1, flush: F ? 0.8 : clamp01((f - 996) / 40), talk: talk(f, 1031, 1052), ...arm(f, 1031, "point") }, { noBlob: true });
    fr(c, SOLD1, 2, [199.05, -0.5, 0.35], { expr: T(c, [[982, "nervous"], [1031, "furious"]]), look: 1 }, { noBlob: true }); fr(c, SOLD2, 3, [201.0, -0.5, 0.35], { expr: T(c, [[982, "worried"], [1031, "furious"]]), look: 1 }, { noBlob: true });
    gun(c, 200.1, 0, 1.25, 0.62, F); if (F) bullets(c, 1031, 1068, 200.7, 204, 0.42, 1.27);
  },
  doce: (c) => {
    const { f } = c;
    for (let i = 0; i < 34; i++) { const g = i % 2 ? 1 : -1, t = Math.max(0, f - 1070 - 4 * hh(i, 4)), x = -2.4 + 4.8 * hh(i, 1) + g * 0.13 * t, z = -0.6 - 8 * hh(i, 2) - 0.03 * t; if (t > 0) runEmu(c, i, x, z, g as 1 | -1, { hz: 2.7, mood: "shock" }); else emu(c, i, x, z, { mood: "calm" }, g as 1 | -1); }
    feathers(c, 1070, 0, 0.6, 26); bullets(c, 1068, 1084, -2.6, 2.6, 1.3, 0.8); puff(c, -0.5, 0.3, 0.5, (f - 1072) / 16, 1.5); puff(c, 0.6, 0.2, 0.4, (f - 1077) / 16, 1.4);
  },
  atasca: (c) => {
    const { f } = c, J = f >= 1131;
    gun(c, 200.1, 0, 1.25, 0.66, !J && f % 4 < 3, { jam: J ? Math.min(1.1, pop(f, 1131)) : 0, rot: J ? 0.05 * Math.sin(f * 1.4) * Math.exp(-(f - 1131) / 8) : 0 });
    fr(c, MAJOR, 1, [200, 0, 0.0], { expr: T(c, [[1108, "yell"], [1133, "shock"], [1150, "furious"]]), look: 0, flush: J ? clamp01((f - 1140) / 16) : 0, ...arm(f, 1148, "fist") }, { noBlob: true }); fr(c, SOLD1, 2, [199.05, -0.4, 0.35], { expr: T(c, [[1108, "determined"], [1134, "confused"]]), look: 1 }, { noBlob: true }); fr(c, SOLD2, 3, [201, -0.4, 0.35], { expr: T(c, [[1108, "determined"], [1136, "cringe"]]), look: -1 }, { noBlob: true });
    for (let k = 0; k < 6; k++) puff(c, 200.45 + 0.1 * Math.sin(k * 3), 0.45 + 0.1 * k, 1.35, (f - 1131 - k * 5) / 20, 0.7, "120,116,124");
  },
  camion: (c) => {
    const { f } = c, q = clamp01((f - 1206) / 8);
    if (f > 1206) gun(c, -0.95, 0.84 + 2.6 * (1 - q * q), 80, 0.8, false); puff(c, -0.95, 0.9, 80.2, (f - 1214) / 13, 0.9);
    fr(c, SOLD1, 2, [-1.6, 0.84, 79.9], { expr: T(c, [[1170, "determined"], [1214, "biggrin"]]), look: 1, ...arm(f, 1172, "reach", 1214) }, { noBlob: true, y: hop(f, 1214) });
    fr(c, MAJOR, 1, [0.42, 0, 81.6], { expr: T(c, [[1170, "idea"], [1216, "smug_content"]]), talk: talk(f, 1180, 1200), ...arm(f, 1200, "up") }, { y: hop(f, 1224) }); fr(c, SOLD2, 3, [1.12, 0, 81.1], { expr: T(c, [[1170, "thinking"], [1224, "delighted"]]), look: -1 });
  },
  persecucion: (c) => {
    const { f, n } = c, x = truckX(f), y = bounce(f), w = 0.12 * Math.sin(f * 0.55);
    gun(c, x - 0.75, 0.84 + y, 80, 0.8, false, { rot: 0.5 * Math.sin(f * 0.42) }); fr(c, SOLD1, 2, [x - 1.5, 0.84 + y + 0.16 * Math.abs(Math.sin(f * 0.55 + 0.6)), 79.95], { expr: T(c, [[1257, "alarmed"], [1310, "overwhelmed"]]), look: 1, ...arm(f, 1250, "reach") }, { noBlob: true, roll: 0.12 * Math.sin(f * 0.42) });
    sd(c, SOLD2, 3, [x + 0.42, 0.42 + y, 80.1], 1, 0, { mode: "stand", expr: "determined" }, { noBlob: true, roll: w * 0.5, scale: 0.92 });
    for (let k = 0; k < 6; k++) { const a = ((f + k * 4) % 24) / 24; puff(c, x - 2 - a * 3.4, 0, 80.5 - (k % 2), a, 1.2, "222,150,100"); }
    for (let i = 0; i < 22; i++) { const front = i % 3 === 0, v = 0.085 + 0.03 * hh(i, 3), x0 = -13.5 + i * 0.72; runEmu(c, i, x + x0 + n * v * (front ? 0.9 : 1), front ? 82 + 0.5 * hh(i, 2) : 76.5 - 3 * hh(i, 2), 1, { hz: 2.9, mood: i === 12 ? "smug" : "calm", hat: i === 12 ? "shades" : undefined, s: 0.95 }); }
  },
  impresionado: (c) => {
    const { f } = c;
    fr(c, MAJOR, 1, [100, 0, 0], { expr: T(c, [[1365, "tired"], [1382, "awe"]]), glassesDrop: 0, talk: talk(f, 1392, 1407), ...arm(f, 1384, "chest") }, { y: hop(f, 1383) }); fr(c, SOLD1, 2, [99.35, 0, -1.5], { expr: "tired" }); fr(c, SOLD2, 3, [100.68, 0, -1.5], { expr: T(c, [[1365, "dazed"], [1388, "worried"]]) });
    feathers(c, 1360, 100, -1.1, 9, 2.4);
  },
  tanque: (c) => {
    const { f } = c, tk = f >= 1466, wx = 0.012 * (f - 1466);
    if (!tk) { emu(c, 2, 0, 0, { mood: "angry", hat: f > 1436 ? "helmet" : "none", ph: f / 30, run: 0 }, 1, 1.15); for (let k = 0; k < 7; k++) { const n = (f - 1424 + k * 5) % 35; if (f < 1424 || n < 0) continue; const u = n / 9, b = u > 1 ? (n - 9) / 14 : 0; if (b > 1) continue; const y0 = 0.8 + 0.7 * hh(k, 2); card(c, "bul", 120, 30, (p) => p.poly([[6, 15], [80, 5], [114, 15], [80, 25]], "#ffd75a", 5), b ? 0.55 + b * 0.9 : 2.6 - u * 2.05, b ? y0 + 1.6 * b - 2.6 * b * b : y0, 0.35, 0.3, 0.075, b ? b * 9 : 0); if (n >= 9 && n < 13) card(c, "fl1", 280, 260, (p) => drawFlash(p, 1), 0.5, y0, 0.37, 0.34, 0.32); } }
    else { pic(c, `tank${(f >> 1) % 12}`, 640, 560, (p) => drawTank(p, ((f >> 1) % 12) * 0.52), -0.22 + wx, 1.0 + 0.02 * Math.sin(f * 1.3), 0, 2.15 * Math.min(1.1, pop(f, 1465, 6))); blob(c, 0, 0, 0, 1.9, 1.5); }
    for (const [x, y] of [[-0.6, 0.4], [0.5, 0.5], [0, 1.2]]) puff(c, x, y, 0.4, (f - 1462) / 16, 1.8, "240,225,200");
    for (let i = 0; i < 6; i++) emu(c, 40 + i, -3 + i * 1.2, -5.5, { mood: "smug", hat: "helmet" }, i % 2 ? 1 : -1, 0.95);
  },
  retirada: (c) => {
    const { f, n } = c;
    [[SOLD1, 2, 1.3], [MAJOR, 1, 0.3], [SOLD2, 3, -0.7]].forEach(([o, s, x0], i) => { const x = (x0 as number) - 0.6 + n * 0.016, ph = (f / 30) * 0.9 + i * 0.3; sd(c, o as Outfit, s as number, [x, 0, -2.4], 1, 0, { mode: "march", phase: ph % 1, stride: 0.8, expr: i === 1 ? "gloom" : "sad" }); });
    { const x = -1.05 + n * 0.016, g = (f >> 1) % 16; pic(c, `wf${g}`, 280, 400, (p) => drawWhiteFlag(p, g * 0.393), x, 1.9, -2.5, 1.5); }
    emu(c, 1, -1.05, 0.7, { mood: "smug", hat: "helmet", medal: true }, 1, 1, hop(f, 1576)); emu(c, 2, 1.05, 0.9, { mood: "smug", hat: "shades" }, -1, 1, hop(f, 1581));
  },
  "otra-vez": (c) => {
    const { f, n } = c, go = Math.min(1, n / 34);
    [[FA, 1, -0.86], [FB, 2, 0], [FC, 3, 0.8]].forEach(([o, s, x], i) => { const X = 300 + (x as number), z = 1.6 - 1.6 * ease(go); fr(c, o as Outfit, s as number, [X, 0, i === 1 ? z + 0.5 : z], { ...(go < 1 ? { mode: "march", phase: ((f / 30) * 1.3 + i * 0.3) % 1 } : {}), expr: T(c, [[1608, "determined"], [1637, "sheepish"], [1655, "nervous"]]), talk: i === 1 ? talk(f, 1636, 1690) : 0, look: 0, ...(i === 1 ? arm(f, 1640, "reach") : i ? arm(f, 1650, "chest") : arm(f, 1646, "up")) }, { y: hop(f, 1637 + i * 3) }); });
  },
  "no-gracias": (c) => {
    const { f } = c;
    fr(c, CLERK, 4, [300, 0, -4.4], { expr: T(c, [[1698, "thinking"], [1716, "awkward"], [1738, "deadpan"], [1754, "fake_smile"]]), talk: talk(f, 1716, 1722) || talk(f, 1738, 1768), headTilt: f > 1734 ? 13 * Math.sin((f - 1734) / 2.4) * Math.exp(-(f - 1734) / 16) : 0, ...arm(f, 1737, "shrug") });
    const u = Math.min(1.05, pop(f, 1758, 8)); if (u > 0) emu(c, 3, 301.35 - 0.62 * u, -4.9, { mood: "smug" }, -1, 1.02, 0, false);
  },
  "lo-mejor": (c) => { const { f } = c; emu(c, 1, 0, 0, { mood: "smug", tilt: f > 1792 ? 16 * Math.min(1, pop(f, 1792)) : 0, beak: talk(f, 1794, 1808) }, 1, 1); emu(c, 2, -1.3, -2, { mood: "calm" }, 1); },
  escudo: (c) => {
    const { f } = c, k = pop(f, 1828, 7);
    pic(c, "shield", 1120, 860, drawShield, 0, 1.6 + 0.02 * Math.sin(f / 11), 0, 1.95 * Math.max(0.02, k), { rot: 0.03 * Math.sin(f / 16) });
    fr(c, MAJOR, 1, [-0.75, 0, 1.0], { expr: T(c, [[1824, "shock"], [1860, "cry"]]), look: 1 }, { scale: 0.62, y: hop(f, 1856) }); fr(c, SOLD2, 3, [0.62, 0, 1.0], { expr: T(c, [[1824, "shock"], [1864, "gloom"]]), look: -1 }, { scale: 0.62, y: hop(f, 1860) });
    confetti(c, 1834, 0, 0.4, 50);
  },
};
export const stage: StageFn = (c) => S[c.name]?.(c);
void run; void TAU;
