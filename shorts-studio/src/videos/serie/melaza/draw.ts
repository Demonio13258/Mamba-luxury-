// Drawings of the molasses film.
import { Pen, INK } from "../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
export const MO = "#6b3214", MOL = "#a85a22", MOD = "#4a2210";
/** wooden bucket 300 x 300: fill 0 empty, 1 molasses, 2 water */
export const drawBucket = (p: Pen, fill: number) => {
  const col = fill === 2 ? "#6fb4d8" : MO;
  p.arc(150, 96, 104, 84, 180, 360, 9); p.poly([[40, 90], [260, 90], [226, 284], [74, 284]], "#c48a4e", 12);
  for (const x of [96, 150, 204]) p.stroke([[x, 100], [150 + (x - 150) * 0.72, 278]], 5, INK);
  p.poly([[50, 140], [250, 140], [246, 166], [55, 166]], "#8a94a2", 7); p.ell(150, 90, 110, 26, "#7a4c26", 11); if (fill) p.ell(150, 88, 92, 17, col, 0);
  if (fill === 1) { p.poly([[196, 92], [236, 90], [240, 150], [228, 182], [216, 150], [204, 142]], MO, 7); p.ell(120, 84, 24, 5, MOL, 0); }
};
/** a leak running down the steel, 200 x 600: k = how far it has run, t = drop phase 0..1 */
export const drawLeak = (p: Pen, k: number, t: number, seed: number) => {
  const L = 60 + 440 * k, x = 100, w = 34 + 10 * (seed % 3), P: P2[] = [[x, 34], [x + 5 * Math.sin(seed), L * 0.5], [x, L]];
  p.stroke(P, w + 16, INK); p.ell(x, L, w * 0.78, w * 0.95, MO, 9); p.stroke([[24, 30], [80, 36], [124, 26], [176, 34]], 26, INK); p.stroke([[24, 30], [80, 36], [124, 26], [176, 34]], 12, MO); p.stroke(P, w - 3, MO); p.stroke([[x - w * 0.2, 56], [x - w * 0.2, L * 0.8]], 7, MOL); p.ell(x - w * 0.25, L - 6, 7, 11, "#e0a060", 0);
  if (k > 0.6) p.ell(x, L + 30 + (590 - L) * t * t, 13, 18, MO, 7);
};
export const drawBomb = (p: Pen, t: number) => { p.ell(200, 250, 130, 130, "#3a3444", 14); p.ell(156, 204, 34, 22, "#8a86a0", 0); p.poly([[236, 116], [286, 134], [272, 178], [222, 160]], "#5a5468", 11); p.stroke([[258, 134], [290, 84], [340, 80]], 12, INK); p.stroke([[258, 134], [290, 84], [340, 80]], 5, "#c9a26a"); const P: P2[] = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU + t, r = i % 2 ? 18 : 42; P.push([350 + r * Math.cos(a), 78 + r * Math.sin(a)]); } p.poly(P, "#ffb52e", 6); };
/** the test: the tank cut open, a finger of water at the bottom, 420 x 420 */
export const drawTest = (p: Pen) => { p.poly([[60, 40], [360, 40], [360, 380], [60, 380]], "#e9edf2", 14); p.poly([[70, 352], [350, 352], [350, 374], [70, 374]], "#4aa3e0", 0); p.stroke([[70, 352], [350, 352]], 6, INK); for (let i = 1; i < 6; i++) p.stroke([[60, 40 + i * 57], [96, 40 + i * 57]], 7, INK); p.stroke([[250, 120], [250, 330]], 14, "#d8453c"); p.poly([[224, 312], [276, 312], [250, 346]], "#d8453c", 0); };
export const drawPatch = (p: Pen, k: number) => { const P: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, r = 1 - 0.1 * ((i * 7) % 5) / 4; P.push([300 + 270 * k * r * Math.cos(a), 300 + 250 * k * r * Math.sin(a)]); } p.poly(P, "#8a4a22", 0); for (let i = 0; i < 6; i++) p.stroke([[300 - 200 * k, 160 + i * 52], [300 + 200 * k, 150 + i * 54]], 9 * k, "#9c5a2c"); };
export const drawBrush = (p: Pen) => { p.stroke([[60, 260], [150, 130]], 40, INK); p.stroke([[60, 260], [150, 130]], 24, "#c48a4e"); p.poly([[120, 130], [170, 70], [230, 118], [180, 180]], "#8a94a2", 10); p.poly([[176, 66], [226, 14], [286, 68], [238, 116]], "#8a4a22", 10); };
export const drawBarrel = (p: Pen) => { p.poly([[60, 30], [240, 30], [270, 170], [240, 330], [60, 330], [30, 170]], "#b0733c", 13); for (const x of [110, 150, 190]) p.stroke([[x, 34], [150 + (x - 150) * 1.3, 170], [x, 326]], 5, INK); for (const [y, a] of [[78, 8], [268, 8]]) { p.stroke([[46 - a + 4, y], [254 + a - 4, y]], 26, INK); p.stroke([[48, y], [252, y]], 14, "#8a94a2"); } p.ell(150, 170, 34, 34, MO, 9); p.poly([[132, 186], [168, 186], [160, 250], [150, 268], [140, 250]], MO, 7); };
export const drawSmell = (p: Pen, t: number) => { for (let k = 0; k < 3; k++) { const P: P2[] = []; for (let i = 0; i <= 14; i++) P.push([70 + k * 90 + 20 * Math.sin(i * 0.8 + t + k), 380 - i * 24]); p.stroke(P, 26, "#c98236"); p.stroke(P, 12, "#f3c98a"); } };
export const drawBill = (p: Pen, k: number) => { const h = 60 + 480 * k; p.poly([[40, 20], [260, 20], [260, h], [220, h - 18], [180, h], [140, h - 18], [100, h], [66, h - 16], [40, h]], "#fbf6ea", 10); for (let y = 60; y < h - 40; y += 38) p.stroke([[70, y], [170 + ((y * 7) % 50), y]], 9, "#8a8494"); if (k > 0.8) { p.ell(150, h - 90, 44, 44, "#d8453c", 8); p.ell(150, h - 90, 24, 24, "#fbf6ea", 0); } };
export const drawCoin = (p: Pen) => { p.ell(60, 60, 46, 46, "#f3c53a", 9); p.ell(60, 60, 28, 28, "#ffe28a", 5); };
/** a jet of water 700 x 400 from the left, t = phase 0..1 */
export const drawJet = (p: Pen, t: number, k = 1) => { const at = (u: number): P2 => [30 + 620 * u * k, 200 - 260 * u * (1 - u) + 150 * u * u], P: P2[] = [], Q: P2[] = []; for (let i = 0; i <= 16; i++) { const u = i / 16, q = at(u), w = 10 + 34 * u + 5 * Math.sin(i * 1.7 - t * TAU * 2); P.push([q[0], q[1] - w]); Q.unshift([q[0], q[1] + w]); } p.poly([...P, ...Q], "#8fd0f0", 10); for (let i = 0; i < 5; i++) { const u = (i / 5 + t) % 1, a = at(u), b = at(Math.min(1, u + 0.12)); p.stroke([a, b], 9, "#ffffff"); } };
export const drawFish = (p: Pen) => { p.poly([[230, 100], [300, 50], [290, 100], [300, 150]], "#e07a34", 10); p.ell(140, 100, 104, 62, "#f09a4a", 12); p.ell(86, 86, 20, 20, "#fff", 7); p.dot(84, 88, 9, INK); p.stroke([[52, 124], [72, 118], [92, 126]], 8, INK); };
export const drawFan = (p: Pen) => { p.stroke([[120, 330], [120, 190]], 26, INK); p.stroke([[120, 330], [120, 190]], 13, "#c48a4e"); p.ell(120, 110, 100, 92, "#f3e3c0", 12); for (let a = 200; a <= 340; a += 28) p.stroke([[120, 180], [120 + 84 * Math.cos((a * Math.PI) / 180), 116 + 84 * Math.sin((a * Math.PI) / 180)]], 5, "#c0523f"); };
export const drawHorse = (p: Pen, ph: number, scared: number) => {
  const s = (a: number) => Math.sin(TAU * (ph + a)), C = "#9a6038", D = "#6e4226";
  for (const [x, a, f] of [[190, 0.1, 1], [420, 0.6, 1], [160, 0.5, 0], [390, 0, 0]] as [number, number, number][]) { const ft: P2 = [x + 80 * s(a), 540 - 46 * Math.max(0, Math.cos(TAU * (ph + a)))], kn: P2 = [(x + ft[0]) / 2 + 22, 450]; p.stroke([[x, 350], kn, ft], 52, INK); p.stroke([[x, 350], kn, ft], 34, f ? D : C); p.ell(ft[0] + 6, ft[1] + 8, 26, 15, "#3a2a26", 8); }
  p.stroke([[110, 280], [50, 330], [40 + 10 * s(0.2), 420]], 46, INK); p.stroke([[110, 280], [50, 330], [40 + 10 * s(0.2), 420]], 28, "#3a2420");
  p.ell(290, 300, 200, 92, C, 14); p.stroke([[430, 270], [500, 170], [530, 110]], 120, INK); p.stroke([[430, 270], [500, 170], [530, 110]], 94, C);
  p.poly([[500, 60], [560, 50], [670, 120], [676, 158], [630, 176], [540, 160], [496, 130]], C, 13); p.poly([[500, 66], [506, 14], [536, 56]], C, 10);
  p.stroke([[500, 50], [452, 120], [420, 210]], 44, INK); p.stroke([[500, 50], [452, 120], [420, 210]], 28, "#3a2420"); p.ell(572, 92, 18, 18, "#fff", 7); p.dot(576, 92, scared ? 5 : 9, INK); p.dot(654, 134, 6, INK); if (scared) p.poly([[620, 170], [664, 164], [650, 196]], "#8a2a30", 8);
};
