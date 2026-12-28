// Drawings of the emu film: the bird itself, the machine gun, feathers, crates, the shield.
import { Pen, INK } from "../engine/toon";
type P2 = [number, number];
const TAU = Math.PI * 2;
export type Emu = { ph?: number; run?: number; peck?: number; mood?: "calm" | "smug" | "angry" | "shock" | "sleepy"; blink?: boolean; hat?: "helmet" | "shades" | "none"; medal?: boolean; tilt?: number; beak?: number; tone?: number };
const FE = ["#8a6a4c", "#7a5c44", "#9a7650"], DK = ["#5c4434", "#523c30", "#6a4e38"];
/** emu facing screen-right, 640 x 820, soles at y 800. ph = stride 0..1, run 0 (stand) .. 1, peck 0..1 = head to the ground */
export const drawEmu = (p: Pen, e: Emu) => {
  const ph = e.ph ?? 0, R = e.run ?? 0, k = e.peck ?? 0, s = Math.sin(TAU * ph), c = Math.cos(TAU * ph), T = e.tone ?? 0, col = FE[T], dk = DK[T];
  const by = -10 * R * Math.abs(c) + 26 * k, bx = 250, cy = 400 + by, lean = 6 * R + 10 * k;
  const leg = (a: number, far: boolean) => {
    const hip: P2 = [bx + (far ? 22 : -14), cy + 70], sw = Math.sin(TAU * (ph + a)), lift = Math.max(0, Math.cos(TAU * (ph + a))) * R;
    const ft: P2 = [hip[0] + 10 + 150 * sw * R, 788 - 120 * lift], kn: P2 = [(hip[0] + ft[0]) / 2 - 34 - 26 * lift, (hip[1] + ft[1]) / 2 + 24 - 30 * lift];
    const L = far ? "#6d5c50" : "#8c7868";
    p.stroke([hip, [hip[0] - 6, hip[1] + 60]], 78, INK); p.stroke([hip, [hip[0] - 6, hip[1] + 60]], 62, far ? dk : col);
    p.stroke([[hip[0] - 6, hip[1] + 70], kn, ft], 30, INK); p.stroke([[hip[0] - 6, hip[1] + 70], kn, ft], 18, L);
    for (const t of [-16, 14, 44]) { p.stroke([ft, [ft[0] + t, 798 - 120 * lift + (t < 0 ? 0 : 2)]], 19, INK); p.stroke([ft, [ft[0] + t, 798 - 120 * lift]], 9, L); }
  };
  leg(0.5, true);
  // neck: from the chest up (or down to the ground)
  const n0: P2 = [bx + 120, cy - 30], hd: P2 = [bx + 176 + 30 * R + 110 * k + 8 * s * R, 128 + by * 0.5 + 590 * k + (e.tilt ?? 0)], n1: P2 = [bx + 182 + 40 * k, (n0[1] + hd[1]) / 2 + 40 - 120 * k], n2: P2 = [hd[0] - 34, hd[1] + 70 - 90 * k];
  const neck = [n0, n1, n2, hd];
  p.stroke(neck, 80, INK); p.stroke(neck, 62, "#6f7f92"); p.stroke([n0, [(n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2 + 4], n1], 96, INK); p.stroke([n0, [(n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2 + 4], n1], 78, dk);
  // body: a shaggy haystack
  const B: P2[] = []; for (let i = 0; i < 44; i++) { const a = (i / 44) * TAU, sh = i % 2 ? 1 : 0.94, d = Math.cos(a) < 0 ? 1.14 : 1; const x = 176 * d * Math.cos(a) * sh, y = 122 * Math.sin(a) * sh * (Math.sin(a) > 0 ? 1.08 : 1), q = (lean * Math.PI) / 180; B.push([bx + x * Math.cos(q) - y * Math.sin(q), cy + x * Math.sin(q) + y * Math.cos(q)]); }
  p.poly(B, col, 13);
  p.clip(B, () => { p.ell(bx - 10, cy + 92, 190, 70, dk, 0); for (let i = 0; i < 22; i++) { const x = bx - 170 + (i * 67) % 340, y = cy - 70 + (i * 41) % 130; p.stroke([[x, y], [x - 24, y + 34]], 6, i % 3 ? dk : "#b8946a"); } });
  for (const [x, y] of [[-196, 20], [-204, 60], [-176, 96]]) { p.stroke([[bx + x + 50, cy + y - 34], [bx + x, cy + y + 10 + 8 * s]], 26, INK); p.stroke([[bx + x + 50, cy + y - 34], [bx + x, cy + y + 10 + 8 * s]], 14, dk); }
  if (e.medal) { p.stroke([[n0[0] - 16, cy - 76], [n0[0] + 22, cy + 4], [n0[0] + 62, cy - 70]], 16, "#c0353a"); p.ell(n0[0] + 22, cy + 24, 32, 32, "#f3c53a", 9); p.ell(n0[0] + 22, cy + 24, 16, 16, "#ffe28a", 0); }
  leg(0, false);
  // head
  const [hx, hy] = hd, dn = k > 0.3;
  const bk = (e.beak ?? 0) * 18;
  if (dn) { p.poly([[hx + 6, hy + 24], [hx + 62, hy + 74], [hx + 30, hy + 44]], "#4a4650", 9); }
  else { p.poly([[hx + 40, hy + 4], [hx + 128, hy + 26 + bk], [hx + 36, hy + 38 + bk * 0.6]], "#3f3b46", 9); p.poly([[hx + 40, hy - 14], [hx + 138, hy + 18], [hx + 40, hy + 22]], "#5a5562", 9); }
  p.ell(hx, hy, 66, 56, "#7f90a4", 12);
  if (e.hat !== "helmet") for (const [a, b] of [[-30, -34], [-8, -48], [18, -44], [-48, -14]]) { p.stroke([[hx + a, hy - 38], [hx + a * 1.2, hy - 52 + b * 0.55]], 13, INK); }
  else { p.poly([[hx - 78, hy - 16], [hx - 60, hy - 70], [hx, hy - 92], [hx + 58, hy - 70], [hx + 78, hy - 18]], "#7a8450", 11); p.stroke([[hx - 88, hy - 14], [hx + 90, hy - 16]], 24, INK); p.stroke([[hx - 84, hy - 14], [hx + 86, hy - 16]], 11, "#66703f"); }
  const m = e.mood ?? "calm", ex = hx + 16, ey = hy - 6;
  if (e.hat === "shades") { p.poly([[ex - 44, ey - 20], [ex + 42, ey - 14], [ex + 32, ey + 20], [ex - 20, ey + 20]], "#241726", 6); p.stroke([[ex - 44, ey - 14], [hx - 60, hy - 10]], 9, INK); p.stroke([[ex - 20, ey - 8], [ex - 4, ey + 8]], 7, "#9fb6d8"); return; }
  if (e.blink || m === "sleepy") { p.stroke([[ex - 22, ey], [ex + 20, ey + 2]], 10, INK); }
  else { const r = m === "shock" ? 30 : 23; p.ell(ex, ey, r, r, "#ffb347", 8); p.dot(ex + 5, ey + 1, m === "shock" ? 7 : 11, INK); p.dot(ex + 9, ey - 5, 4, "#ffffff"); }
  if (m === "angry") { p.stroke([[ex - 30, ey - 34], [ex + 30, ey - 16]], 13, INK); }
  if (m === "smug" && !e.blink) { p.poly([[ex - 28, ey - 30], [ex + 28, ey - 30], [ex + 28, ey - 3], [ex - 28, ey - 5]], "#7f90a4", 0); p.stroke([[ex - 27, ey - 4], [ex + 27, ey - 2]], 9, INK); p.stroke([[ex - 26, ey - 42], [ex + 30, ey - 48]], 10, INK); }
};
/** light machine gun on a tripod, facing right, 520 x 340, feet y 330. hop = recoil 0..1, jam 0..1 bends the barrel */
export const drawGun = (p: Pen, hop: number, jam = 0) => {
  const x = -14 * hop, y = 130 - 6 * hop;
  for (const t of [[120, 330], [230, 334], [300, 326]]) { p.stroke([[205, 160], [t[0], t[1]]], 24, INK); p.stroke([[205, 160], [t[0], t[1]]], 12, "#6b7280"); }
  p.poly([[20 + x, y + 6], [110 + x, y - 14], [110 + x, y + 22], [30 + x, y + 58]], "#9a6438", 11);
  p.poly([[104 + x, y - 26], [250 + x, y - 26], [250 + x, y + 28], [104 + x, y + 28]], "#5b6472", 11);
  p.ell(190 + x, y - 40, 74, 24, "#3f4754", 11); p.ell(190 + x, y - 44, 24, 8, "#7a8494", 0); // pan magazine
  p.stroke([[134 + x, y + 28], [122 + x, y + 72]], 26, INK); p.stroke([[134 + x, y + 28], [122 + x, y + 72]], 13, "#9a6438");
  const b: P2[] = [[250 + x, y], [360 + x, y], [430 + x, y - 60 * jam], [478 + x, y - 6 - 20 * jam]];
  p.stroke(b, 52, INK); p.stroke(b, 34, "#7a8494"); p.stroke([b[2], b[3]], 26, INK); p.stroke([b[2], b[3]], 13, "#3f4754");
};
export const drawFlash = (p: Pen, k: number) => {
  const P: P2[] = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = i % 2 ? 42 : 96 + 24 * Math.sin(i * 5 + k * 9); P.push([130 + r * 1.2 * Math.cos(a), 130 + r * Math.sin(a)]); }
  p.poly(P, "#ffb52e", 9); p.ell(130, 130, 46, 38, "#fff3b0", 0);
};
export const drawFeather = (p: Pen, i: number) => { const col = ["#8a6a4c", "#5c4434", "#b8946a"][i % 3]; p.poly([[20, 100], [50, 40], [110, 14], [128, 26], [104, 78], [54, 112]], col, 7); p.stroke([[12, 124], [118, 24]], 6, INK); };
export const drawCrate = (p: Pen) => { p.poly([[14, 40], [286, 40], [286, 206], [14, 206]], "#8f8a4e", 12); p.stroke([[14, 92], [286, 92]], 7, INK); for (let i = 0; i < 9; i++) { p.poly([[34 + i * 27, 44], [34 + i * 27, 14], [44 + i * 27, 0], [54 + i * 27, 14], [54 + i * 27, 44]], "#e8bd4e", 5); } p.stroke([[60, 150], [240, 150]], 18, INK); p.stroke([[60, 150], [240, 150]], 7, "#d8cf8a"); };
export const drawWhiteFlag = (p: Pen, t: number) => { p.stroke([[40, 390], [40, 14]], 18, INK); p.stroke([[40, 390], [40, 14]], 8, "#b98f5f"); const w = (x: number) => 12 * Math.sin(x * 0.03 - t); p.poly([[46, 24], [120, 24 + w(74)], [200, 26 + w(154)], [260, 24 + w(214)], [258, 164 + w(212)], [190, 168 + w(144)], [116, 164 + w(70)], [46, 166]], "#fbf8f1", 10); };
const bubble = (p: Pen) => { for (const [x, y, r] of [[120, 190, 100], [260, 130, 120], [400, 190, 100], [330, 270, 110], [190, 280, 100]]) p.ell(x, y, r, r * 0.78, "#fff", 12); for (const [x, y, r] of [[120, 190, 96], [260, 130, 116], [400, 190, 96], [330, 270, 106], [190, 280, 96]]) p.ell(x, y, r, r * 0.78, "#fff", 0); };
/** thought bubble 520 x 480 with a drawing scaled into it */
export const drawIdea = (p: Pen, inner: (p: Pen) => void, s: number, ox: number, oy: number) => { bubble(p); p.ell(130, 400, 30, 24, "#fff", 10); p.ell(84, 450, 16, 13, "#fff", 8); p.g.save(); p.g.translate(ox, oy); p.g.scale(s, s); inner(p); p.g.restore(); };
/** an emu driving itself as a tank, 640 x 560 */
export const drawTank = (p: Pen, t: number) => {
  p.g.save(); p.g.translate(100, 6); p.g.scale(0.56, 0.56); drawEmu(p, { mood: "angry", hat: "helmet" }); p.g.restore();
  p.poly([[150, 230], [410, 230], [440, 330], [120, 330]], "#7a8450", 13);
  p.stroke([[420, 276], [600, 262]], 44, INK); p.stroke([[420, 276], [600, 262]], 26, "#66703f");
  p.poly([[50, 330], [560, 330], [590, 400], [30, 400]], "#8c9660", 13);
  p.poly([[40, 396], [586, 396], [610, 440], [560, 520], [90, 520], [24, 440]], "#4a4f3a", 13);
  for (let i = 0; i < 6; i++) { p.ell(96 + i * 88, 462, 34, 34, "#8c9660", 10); const a = t + i; p.stroke([[96 + i * 88, 462], [96 + i * 88 + 24 * Math.cos(a), 462 + 24 * Math.sin(a)]], 7, INK); }
};
/** kangaroo sitting up, facing right, inside 420 x 560 */
const roo = (p: Pen) => {
  const T: P2[] = [[150, 430], [70, 500], [10, 520]]; p.stroke(T, 60, INK); p.stroke(T, 40, "#c98a52");
  p.ell(180, 380, 84, 126, "#c98a52", 12); p.ell(214, 392, 46, 88, "#f0d0a0", 0);
  p.stroke([[170, 470], [230, 520], [300, 524]], 56, INK); p.stroke([[170, 470], [230, 520], [300, 524]], 37, "#c98a52");
  p.stroke([[220, 300], [276, 330], [300, 300]], 38, INK); p.stroke([[220, 300], [276, 330], [300, 300]], 22, "#c98a52");
  for (const x of [186, 226]) p.ell(x, 116, 20, 54, "#c98a52", 11, 0, 360, x < 200 ? -14 : 10);
  p.ell(222, 206, 64, 56, "#c98a52", 12); p.ell(278, 226, 34, 26, "#f0d0a0", 9); p.dot(302, 216, 11, INK); p.dot(236, 192, 10, INK);
};
/** a coat of arms of our own: kangaroo and emu holding a shield under a gold star, 1120 x 860 */
export const drawShield = (p: Pen) => {
  p.g.save(); p.g.translate(20, 230); p.g.scale(1.02, 1.02); roo(p); p.g.restore();
  p.g.save(); p.g.translate(1112, 170); p.g.scale(-0.76, 0.78); drawEmu(p, { mood: "smug" }); p.g.restore();
  const S: P2[] = [[290, 250], [610, 250], [610, 520], [570, 640], [450, 730], [330, 640], [290, 520]];
  p.g.save(); p.g.translate(74, 0);
  p.poly(S, "#f4f1ea", 18);
  p.clip(S, () => { p.poly([[290, 250], [450, 250], [450, 460], [290, 460]], "#3f78c0", 0); p.poly([[450, 460], [610, 460], [610, 740], [450, 740]], "#cf4038", 0); p.poly([[450, 250], [610, 250], [610, 460], [450, 460]], "#f3c53a", 0); p.poly([[290, 460], [450, 460], [450, 740], [290, 740]], "#5aa352", 0); p.stroke([[450, 250], [450, 740]], 9, INK); p.stroke([[290, 460], [610, 460]], 9, INK); });
  const st = (cx: number, cy: number, r: number, col: string, w: number) => { const P: P2[] = []; for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 7, q = i % 2 ? r * 0.5 : r; P.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); } p.poly(P, col, w); };
  st(450, 130, 96, "#f3c53a", 15); st(370, 355, 46, "#ffffff", 0); st(530, 600, 46, "#ffffff", 0); st(530, 355, 46, "#cf4038", 0); st(370, 580, 46, "#f3c53a", 0); p.g.restore();
  p.poly([[70, 800], [1050, 800], [1020, 850], [100, 850]], "#e8bd4e", 13);
};
/** a bullet kicking up red earth, 240 x 240, k 0..1 */
export const drawSplash = (p: Pen, k: number) => { const r = 1 - (1 - k) ** 2, a = k > 0.75 ? (1 - k) / 0.25 : 1; const P: P2[] = [[60, 232]]; for (let i = 0; i < 9; i++) { const q = -Math.PI * (0.96 - i * 0.115), l = (i % 2 ? 60 : 205 - 60 * Math.abs(i - 4) / 4) * r; P.push([120 + l * 0.62 * Math.cos(q), 232 + l * Math.sin(q)]); } P.push([180, 232]); p.g.globalAlpha = a; p.poly(P, "#c4703c", 8); for (let i = 0; i < 5; i++) p.ell(50 + i * 36, 222 - 190 * r * (0.5 + 0.12 * ((i * 3) % 5)), 8, 7, "#a85a30", 4); p.g.globalAlpha = 1; };
