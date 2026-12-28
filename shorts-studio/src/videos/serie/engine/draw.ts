// 2D drawings of this short: dog, rat, apple, scissors, bottle, Zzz, dust, confetti, fallen trouser legs, thought bubble.
import { Pen, INK } from "./toon";
type P2 = [number, number];
const TAU = Math.PI * 2;

/** running dog facing screen-right, canvas 520 x 360, feet at y 345 */
export const drawDog = (p: Pen, ph: number, col: string, dark: string) => {
  const s = Math.sin(TAU * ph), c = Math.cos(TAU * ph), by = 8 * c, leg = (x: number, y: number, a: number, far = false) => {
    const k: P2 = [x + 34 * a, y + 48], ft: P2 = [x + 78 * a, y + 92 - 26 * Math.max(0, -a * s)];
    p.stroke([[x, y], k, ft], 30, INK); p.stroke([[x, y], k, ft], 19, far ? dark : col);
  };
  leg(160, 238 + by, -s, true); leg(345, 238 + by, s, true);
  p.stroke([[118, 200 + by], [72, 170 + by], [52, 118 + by + 14 * c]], 28, INK); p.stroke([[118, 200 + by], [72, 170 + by], [52, 118 + by + 14 * c]], 17, col); // tail
  p.ell(238, 214 + by, 138, 58, col, 11, 0, 360, -4);
  p.clip([[130, 225 + by], [350, 215 + by], [350, 290 + by], [130, 290 + by]], () => p.ell(238, 214 + by, 132, 52, dark, 0));
  leg(140, 242 + by, s); leg(325, 242 + by, -s);
  const hy = 138 + by + 5 * s;
  p.ell(385, hy, 66, 58, col, 11);
  p.ell(447, hy + 20, 44, 26, "#f3e3c8", 9);
  p.poly([[440, hy + 36], [482, hy + 38], [452, hy + 62 + 8 * c]], "#8e2f35", 7); // barking mouth
  p.poly([[452, hy + 44], [474, hy + 46], [470, hy + 78 + 8 * c], [456, hy + 74 + 8 * c]], "#ef8f97", 4);
  p.dot(484, hy + 10, 12); p.dot(404, hy - 8, 9);
  p.stroke([[388, hy - 30], [418, hy - 20]], 8);
  p.poly([[350, hy - 48], [330, hy - 4 + 12 * s], [306, hy + 14 + 16 * s], [318, hy - 34]], dark, 9); // ear
  p.band([[338, hy + 44], [372, hy + 62]], "#c0353a", 14, 5);
};
/** rat facing screen-right, canvas 300 x 220, feet y 208 */
export const drawRat = (p: Pen, ph: number, scared: number) => {
  const s = Math.sin(TAU * ph);
  p.stroke([[80, 170], [40, 176 + 6 * s], [14, 140 + 10 * s]], 12, INK); p.stroke([[80, 170], [40, 176 + 6 * s], [14, 140 + 10 * s]], 6, "#e79aa0");
  for (const [x, a] of [[104, s], [168, -s]] as const) p.stroke([[x, 186], [x + 14 * a, 206]], 12);
  p.ell(138, 160, 70, 40, "#8f8a96", 8);
  p.ell(212, 136, 40, 32, "#8f8a96", 8);
  p.ell(190, 104, 19, 19, "#e79aa0", 7); p.ell(224, 102, 16, 17, "#e79aa0", 7);
  p.dot(252, 142, 8, "#e0757d");
  if (scared > 0.5) { p.ell(224, 132, 13, 14, "#ffffff", 4); p.dot(226, 132, 5); p.ell(238, 160, 8, 9, "#5a1f28", 4); }
  else { p.dot(226, 132, 6); p.stroke([[236, 154], [246, 152]], 4); }
};
export const drawApple = (p: Pen, x: number, y: number, r: number, rot: number, bites = 0) => {
  const col = rot > 0.5 ? "#8a6a3a" : "#d6322c";
  p.ell(x - r * 0.32, y, r * 0.74, r * 0.92, col, 7); p.ell(x + r * 0.32, y, r * 0.74, r * 0.92, col, 7);
  p.ell(x, y, r * 0.82, r * 0.82, col, 0);
  if (rot > 0.5) { p.ell(x - r * 0.3, y + r * 0.2, r * 0.26, r * 0.22, "#4f3d22", 0); p.ell(x + r * 0.45, y - r * 0.3, r * 0.17, r * 0.15, "#4f3d22", 0); }
  else p.ell(x - r * 0.45, y - r * 0.35, r * 0.18, r * 0.26, "#ff8f7a", 0);
  if (bites) { p.ell(x + r * 0.78, y - r * 0.1, r * 0.46, r * 0.5, rot > 0.5 ? "#a98d4e" : "#fff0cf", 6); }
  p.stroke([[x, y - r * 0.75], [x + r * 0.12, y - r * 1.25]], 8, "#5a3b22");
  p.ell(x + r * 0.42, y - r * 1.15, r * 0.34, r * 0.15, "#5aa342", 5, 0, 360, -20);
};
/** the worm that looks out of the apple */
export const drawWorm = (p: Pen, x: number, y: number, k: number, t: number) => {
  const h = 62 * k, w = 6 * Math.sin(t * 7);
  p.stroke([[x, y], [x + 10 + w * 0.4, y - h * 0.5], [x + w, y - h]], 28, INK); p.stroke([[x, y], [x + 10 + w * 0.4, y - h * 0.5], [x + w, y - h]], 18, "#a8cf5a");
  p.dot(x + w - 4, y - h - 2, 3.4); p.dot(x + w + 5, y - h - 2, 3.4);
};
/** scissors with the pivot at (x, y), blades pointing along ang (rad), open 0..1 */
export const drawScissors = (p: Pen, x: number, y: number, ang: number, open: number, s = 1) => {
  for (const d of [-1, 1]) {
    const a = ang + d * 0.42 * open, c = Math.cos(a), n = Math.sin(a), q = (u: number, v: number): P2 => [x + s * (u * c - v * n), y + s * (u * n + v * c)];
    p.poly([q(-10, -9), q(105, -3 * d), q(-10, 9)], "#cfd6de", 6);
    const h = q(-62, d * 20);
    p.stroke([q(-6, 0), h], 14, INK);
    p.ell(h[0], h[1], 26 * s, 21 * s, null, 20); p.g.lineWidth = 9; p.g.strokeStyle = "#c0353a"; p.g.stroke();
  }
  p.dot(x, y, 7 * s, "#5a5f68");
};
/** medicine bottle, neck up at angle a, a skull (no words) on its label */
export const drawBottle = (p: Pen, x: number, y: number, a: number, s = 1, skull = 1) => {
  const c = Math.cos(a), n = Math.sin(a), q = (u: number, v: number): P2 => [x + s * (u * c - v * n), y + s * (u * n + v * c)];
  p.poly([q(-34, 62), q(34, 62), q(36, -34), q(13, -62), q(13, -96), q(-13, -96), q(-13, -62), q(-36, -34)], "#5f8f4a", 8);
  p.poly([q(-15, -96), q(15, -96), q(14, -116), q(-14, -116)], "#b98a56", 6);
  p.poly([q(-30, 48), q(30, 48), q(30, -22), q(-30, -22)], "#f6ecd2", 5);
  if (skull) {
    const h = q(0, 4); p.ell(h[0], h[1], 19 * s, 17 * s, "#ffffff", 5); const j = q(0, 23); p.ell(j[0], j[1], 10 * s, 8 * s, "#ffffff", 4);
    for (const d of [-8, 8]) { const e = q(d, 5); p.dot(e[0], e[1], 5 * s); }
  }
};
export const drawZ = (p: Pen) => { const z: P2[] = [[40, 45], [160, 45], [45, 155], [165, 155]]; p.stroke(z, 44, INK); p.stroke(z, 24, "#ffffff"); };
export const drawCloth = (p: Pen, col: string) => { p.poly([[40, 20], [150, 14], [160, 230], [110, 238], [98, 200], [82, 240], [34, 228]], col, 10); p.stroke([[62, 60], [68, 170]], 6); p.stroke([[128, 70], [122, 160]], 6); };
export const drawPuff = (p: Pen, t: number, rgb = "226,196,150") => {
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.4, d = 30 + 62 * t, r = (46 + 14 * (i % 3)) * (0.6 + 0.6 * t);
    p.ell(150 + d * Math.cos(a), 165 + d * 0.6 * Math.sin(a), r, r * 0.86, `rgba(${rgb},${(0.62 * (1 - t)).toFixed(3)})`, 0);
  }
};
export const drawConfetti = (p: Pen, i: number) => p.poly([[20, 30], [70, 20], [80, 66], [28, 76]], ["#e8433f", "#f3c53a", "#3f8fd9", "#4fae5a", "#ffffff"][i % 5], 0);
/** thought bubble with an apple: canvas 460 x 420 */
export const drawThought = (p: Pen) => {
  const b: [number, number, number][] = [[130, 170, 82], [230, 120, 96], [330, 165, 84], [290, 240, 84], [165, 245, 84]];
  for (const [x, y, r] of b) p.ell(x, y, r, r * 0.86, "#ffffff", 20);
  for (const [x, y, r] of b) p.ell(x, y, r - 3, r * 0.86 - 3, "#ffffff", 0);
  p.ell(355, 340, 26, 22, "#ffffff", 9); p.ell(400, 388, 14, 12, "#ffffff", 8);
  drawApple(p, 230, 195, 66, 0);
};
/** squiggle of a turning stomach on 200 x 200 */
export const drawSwirl = (p: Pen, a: number) => {
  const pts: P2[] = [];
  for (let i = 0; i <= 44; i++) { const t = i / 44, r = 72 * t; pts.push([100 + r * Math.cos(a + t * 13), 100 + r * Math.sin(a + t * 13)]); }
  p.stroke(pts, 26, INK); p.stroke(pts, 13, "#b6e05a");
};
export const drawFly = (p: Pen, s: number) => { p.ell(60, 44, 22, 13, "#dfe9f2", 5, 0, 360, 24 * s); p.ell(44, 44, 22, 13, "#dfe9f2", 5, 0, 360, -24 * s); p.ell(52, 62, 17, 13, "#2c2833", 5); };
/** car horn / shout ticks, 200 x 200 */
export const drawTicks = (p: Pen) => { for (const a of [-0.7, 0, 0.7]) { const q = (r: number): P2 => [30 + r * Math.cos(a), 100 + r * Math.sin(a)]; p.stroke([q(70), q(140)], 30, INK); p.stroke([q(70), q(140)], 14, "#ffe27a"); } };
