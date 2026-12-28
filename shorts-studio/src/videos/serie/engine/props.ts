// Painted textures and set pieces shared by the films.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex } from "./paint";
import { T4 } from "./world";

export const dirtHD = (key = "dirtRoad", base = "#dcb27c", ruts = true) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(196,146,92,.28)", "rgba(240,206,154,.35)", "rgba(180,130,84,.2)"][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 70, 12 + r() * 34, r() * 3, 0, 7); g.fill(); }
  if (ruts) for (const x of [330, 690]) for (let k = 0; k < 7; k++) { g.strokeStyle = "rgba(166,118,74,.13)"; g.lineWidth = 88 - k * 11; g.beginPath(); for (let y = -20; y <= 1044; y += 16) { const u = x + 12 * Math.sin((y / 1024) * 6.2832) + 5 * Math.sin((y / 1024) * 18.85 + k); if (y < 0) g.moveTo(u, y); else g.lineTo(u, y); } g.stroke(); }
  for (let i = 0; i < 150; i++) { const s = 4 + r() * 9; g.fillStyle = ["#b98f5f", "#f0d3a2", "#a27a50"][i % 3]; g.strokeStyle = "rgba(80,54,34,.55)"; g.lineWidth = 2; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.stroke(); }
});
export const hayTex = () => ctex("hayT", 512, 512, (g, r) => {
  g.fillStyle = "#e3b94f"; g.fillRect(0, 0, 512, 512); g.lineCap = "round";
  for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, a = r() * 3.2, l = 14 + r() * 26; g.strokeStyle = ["#f6d97c", "#c9962f", "#a87722", "#efc75f"][i % 4]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
});
export const fieldTex = (key: string, a: string, b: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = b; g.fillRect(i * 32, 0, 13, 256); for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(i * 32 + 7, r() * 256, 11, 6, 0, 0, 7); g.fill(); } }
});
/** open motor car of about 1904, front toward +z, ground at y 0; returns the group and its wheels */
export const buildCar = () => {
  const car = new THREE.Group(), b = new Batch(), red = lam("carRed", () => ({ color: "#c63a35" })), blk = lam("carBlk", () => ({ color: "#4a4a58" })), brass = lam("carBrass", () => ({ color: "#e8bd4e" })), seat = lam("carSeat", () => ({ color: "#8a4f34" }));
  b.add(boxGeo(V(-0.62, 0.42, -1.45), V(0.62, 0.56, 1.45), 0, true), blk);
  b.add(boxGeo(V(-0.66, 0.56, -1.4), V(0.66, 0.92, 0.55), 0, true), red);
  b.add(boxGeo(V(-0.46, 0.56, 0.62), V(0.46, 1.0, 1.42), 0, true), red);
  b.add(boxGeo(V(-0.4, 0.5, 1.42), V(0.4, 1.04, 1.52), 0, true), brass);
  b.add(boxGeo(V(-0.66, 0.56, 0.5), V(0.66, 1.12, 0.6), 0, true), red);
  for (const [z, y, h] of [[-0.02, 0.92, 0.42], [-1.02, 1.12, 0.5]] as const) { b.add(boxGeo(V(-0.62, y - 0.2, z - 0.2), V(0.62, y, z + 0.34), 0, true), seat); b.add(boxGeo(V(-0.66, y - 0.2, z - 0.36), V(0.66, y + h, z - 0.2), 0, true), seat); }
  for (const s of [-1, 1]) { const l = new THREE.CylinderGeometry(0.13, 0.1, 0.16, 16); l.rotateX(Math.PI / 2); b.add(l, brass, T4(s * 0.55, 1.05, 1.36)); }
  const col = new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6); col.rotateX(-0.6); b.add(col, blk, T4(-0.34, 1.12, 0.42));
  const sw = new THREE.TorusGeometry(0.19, 0.022, 6, 20); sw.rotateX(-1.0); b.add(sw, blk, T4(-0.34, 1.26, 0.3));
  const hb = new THREE.CylinderGeometry(0.1, 0.03, 0.26, 12); hb.rotateX(Math.PI / 2); b.add(hb, brass, T4(-0.74, 1.02, 0.6));
  b.build(car);
  const wheels: THREE.Group[] = [];
  for (const x of [-0.78, 0.78]) for (const z of [-0.98, 1.02]) {
    const w = new THREE.Group(), wb = new Batch(), ty = new THREE.TorusGeometry(0.4, 0.055, 8, 28), rim = new THREE.TorusGeometry(0.34, 0.03, 6, 24), hub = new THREE.CylinderGeometry(0.08, 0.08, 0.14, 10); hub.rotateX(Math.PI / 2);
    wb.add(ty, lam("tyre", () => ({ color: "#e9e2d2" }))); wb.add(rim, brass); wb.add(hub, brass);
    for (let k = 0; k < 6; k++) { const sp = new THREE.CylinderGeometry(0.018, 0.018, 0.68, 5); sp.rotateZ((k * Math.PI) / 6); wb.add(sp, brass); }
    wb.build(w); w.rotation.y = Math.PI / 2; w.position.set(x, 0.45, z); car.add(w); wheels.push(w);
  }
  car.traverse((o) => { o.matrixAutoUpdate = true; });
  return { car, wheels };
};
