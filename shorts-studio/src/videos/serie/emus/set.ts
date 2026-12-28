// The Western Australian wheat belt: red earth, wheat, gum trees, a farm with its wind pump, camp, dam, office front.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, prop, house, vegLod } from "../engine/build";
import { ctex, planksHD, beam } from "../engine/paint";
import { T4, floors, R4, SetBuild } from "../engine/world";
import { dirtHD, fieldTex } from "../engine/props";
import { NOINK } from "../engine/ink";
import { hh, TAU } from "../engine/acting";
import { truckX } from "./story";

export const wheatTex = () => ctex("wheatRow", 1024, 256, (g, r) => {
  g.clearRect(0, 0, 1024, 256); g.lineCap = "round";
  for (let i = 0; i < 190; i++) {
    const x = r() * 1024, h = 150 + r() * 90, dx = (r() - 0.5) * 34, c = ["#e8bd52", "#d8a63e", "#f3d27a"][i % 3];
    for (const ox of [-1024, 0, 1024]) {
      g.strokeStyle = "#8f6a2a"; g.lineWidth = 9; g.beginPath(); g.moveTo(x + ox, 258); g.quadraticCurveTo(x + ox, 256 - h * 0.6, x + ox + dx, 256 - h); g.stroke();
      g.strokeStyle = c; g.lineWidth = 5; g.stroke();
      g.fillStyle = c; g.strokeStyle = "#8f6a2a"; g.lineWidth = 3; g.beginPath(); g.ellipse(x + ox + dx, 256 - h + 14, 9, 24, dx * 0.014, 0, 7); g.fill(); g.stroke();
    }
  }
  g.fillStyle = "#c9962f"; g.fillRect(0, 226, 1024, 30);
});
/** lorry, front toward +x, ground at y 0 */
const buildTruck = () => {
  const car = new THREE.Group(), b = new Batch(), grn = lam("trkGreen", () => ({ color: "#7d8f52" })), blk = lam("trkBlk", () => ({ color: "#4a4a58" })), brass = lam("carBrass", () => ({ color: "#e8bd4e" })), pl = lam("planksHD", () => ({ map: planksHD() }));
  b.add(boxGeo(V(-2.0, 0.5, -0.5), V(1.75, 0.66, 0.5), 0, true), blk);
  b.add(boxGeo(V(-2.1, 0.7, -0.8), V(0.1, 0.84, 0.8), 2, true), pl);
  for (const z of [-0.8, 0.74]) b.add(boxGeo(V(-2.1, 0.84, z), V(0.1, 1.12, z + 0.06), 2, true), pl);
  b.add(boxGeo(V(-2.1, 0.84, -0.74), V(-2.04, 1.12, 0.74), 2, true), pl);
  b.add(boxGeo(V(0.2, 0.66, -0.72), V(0.95, 1.16, 0.72), 0, true), grn);
  b.add(boxGeo(V(0.16, 2.12, -0.76), V(1.08, 2.2, 0.76), 0, true), grn);
  for (const x of [0.2, 0.96]) for (const z of [-0.7, 0.64]) b.add(boxGeo(V(x, 1.1, z), V(x + 0.06, 2.14, z + 0.06), 0, true), blk);
  b.add(boxGeo(V(0.95, 0.66, -0.46), V(1.75, 1.2, 0.46), 0, true), grn);
  b.add(boxGeo(V(1.75, 0.62, -0.42), V(1.82, 1.24, 0.42), 0, true), brass);
  for (const s of [-1, 1]) { const l = new THREE.CylinderGeometry(0.14, 0.11, 0.16, 16); l.rotateZ(-Math.PI / 2); b.add(l, brass, T4(1.8, 1.0, s * 0.6)); }
  b.build(car);
  const wheels: THREE.Group[] = [];
  for (const x of [-1.35, 1.35]) for (const z of [-0.78, 0.78]) {
    const w = new THREE.Group(), wb = new Batch(); wb.add(new THREE.TorusGeometry(0.4, 0.09, 8, 28), lam("tyreD", () => ({ color: "#5a5560" }))); wb.add(new THREE.TorusGeometry(0.31, 0.03, 6, 24), brass);
    const hub = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 10); hub.rotateX(Math.PI / 2); wb.add(hub, brass);
    for (let k = 0; k < 5; k++) { const sp = new THREE.CylinderGeometry(0.03, 0.03, 0.66, 5); sp.rotateZ((k * Math.PI) / 5); wb.add(sp, brass); }
    wb.build(w); w.position.set(x, 0.48, z); car.add(w); wheels.push(w);
  }
  car.traverse((o) => { o.matrixAutoUpdate = true; });
  return { car, wheels };
};
export const bounce = (f: number) => (f < 1257 ? 0 : 0.13 * Math.abs(Math.sin(f * 0.55)) + 0.05 * Math.sin(f * 1.7));

export const set: SetBuild = (R, kit) => {
  vegLod.at = (x, z) => { const zone = [0, 100, 200, 300].some((a) => Math.abs(x - a) < 12 && z > -16); return zone || (z > 60 && z < 80) ? 0 : Math.abs(z) > 60 && z < 60 ? 2 : 1; };
  const b = new Batch(), wood = lam("wood", () => ({ map: beam() })), pl = lam("planksHD", () => ({ map: planksHD() }));
  const earth = lam("earth", () => ({ map: dirtHD("earth", "#d8935c", false) })), wf = lam("wheatF", () => ({ map: fieldTex("wheatF", "#dcae4a", "#c99a3a") })), water = lam("damWater", () => ({ color: "#6fb4d8" }));
  const WHEAT: R4[] = [[-46, 46, -60, -4.4]], DAM: R4 = [190, 212, -13, -5];
  floors(b, [{ r: [-500, 700, -500, 400], mat: earth, m: [6, 6], holes: [...WHEAT, DAM] }, ...WHEAT.map((r) => ({ r, mat: wf, m: [9, 9] as [number, number] })), { r: DAM, mat: water, m: [9, 9] }]);
  // low hills on the horizon
  const h1 = lam("ozHillA", () => ({ color: "#c98a5c" })), h2 = lam("ozHillB", () => ({ color: "#a8a05a" }));
  for (let i = 0; i < 34; i++) { const g = new THREE.SphereGeometry(1, 26, 8, 0, TAU, 0, Math.PI / 2); g.scale(50 + 50 * hh(i, 2), 7 + 9 * hh(i, 3), 30); b.add(g, i % 2 ? h1 : h2, T4(-330 + i * 28, -1, -190 - 40 * hh(i, 1))); }
  // gum trees and scrub
  const TR = ["tree_oak", "tree_default", "tree-high-round", "tree_detailed"];
  for (let i = 0; i < 90; i++) { const x = -110 + i * 5.4 + 3 * hh(i, 1), farm = Math.abs(x) < 48; prop(b, kit, TR[i % 4], x, 0, farm ? -66 - 14 * hh(i, 2) : -22 - 26 * hh(i, 2), 5 + 3 * hh(i, 3), i); }
  for (let i = 0; i < 44; i++) { const x = -30 + i * 2.6 + hh(i, 1); prop(b, kit, i % 3 ? "plant_bushDetailed" : "plant_bushLarge", x, 0, 72 + 3 * hh(i, 4), 0.7 + 0.6 * hh(i, 5), i); if (i % 2) prop(b, kit, TR[i % 4], x, 0, 58 - 8 * hh(i, 6), 5 + 2 * hh(i, 7), i); }
  for (const ox of [100, 200, 300]) for (let i = 0; i < 12; i++) { const x = ox - 14 + i * 2.6; if (ox === 300 && Math.abs(x - 300) < 7) continue; prop(b, kit, "plant_bushDetailed", x, 0, -14.5 - 3 * hh(i, 4 + ox), 0.8 + 0.5 * hh(i, 5), i); }
  // farm: house, wind pump, fence
  house(b, -11, -34, 0.25, 9, 8, 4, 4); house(b, 13, -40, -0.2, 8, 8, 4.4, 0);
  { const st = lam("pump", () => ({ color: "#b8c2cc" })); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]]) { const g = new THREE.CylinderGeometry(0.06, 0.06, 8.6, 6); g.rotateZ(x * 0.08); g.rotateX(-z * 0.08); b.add(g, st, T4(4.5 + x * 0.55, 4.2, -26 + z * 0.55)); } for (const y of [2, 4, 6]) b.add(boxGeo(V(3.9 + y * 0.04, y, -26.6), V(5.1 - y * 0.04, y + 0.08, -25.4)), st); }
  for (let x = -20; x < 20; x += 2.4) { b.add(boxGeo(V(x - 0.05, 0, -4.05), V(x + 0.05, 1.0, -3.95)), wood); if (Math.abs(x) > 5) for (const y of [0.45, 0.82]) b.add(boxGeo(V(x, y - 0.04, -4.03), V(x + 2.4, y + 0.04, -3.97)), wood); }
  // camp: tents, flagpole, crates
  { const cv = lam("tent", () => ({ color: "#d8cba0", side: THREE.DoubleSide })), cv2 = lam("tentIn", () => ({ color: "#6a5c44" }));
    for (let i = 0; i < 5; i++) { const x = 91 + i * 4.6, z = -6.5 - (i % 2) * 2.4, w = 1.7, h = 2.3, d = 3.2, g = new THREE.BufferGeometry();
      const A = [x - w, 0, z], B = [x + w, 0, z], T = [x, h, z], A2 = [x - w, 0, z - d], B2 = [x + w, 0, z - d], T2 = [x, h, z - d];
      g.setAttribute("position", new THREE.Float32BufferAttribute([...A, ...T, ...T2, ...A, ...T2, ...A2, ...B, ...T2, ...T, ...B, ...B2, ...T2, ...A, ...B, ...T].flat(), 3)); g.computeVertexNormals(); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(30).fill(0), 2)); b.add(g, cv);
      const dr = new THREE.BufferGeometry(); dr.setAttribute("position", new THREE.Float32BufferAttribute([x - 0.6, 0, z + 0.02, x + 0.6, 0, z + 0.02, x, h * 0.72, z + 0.02], 3)); dr.computeVertexNormals(); dr.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(6).fill(0), 2)); b.add(dr, cv2); }
    b.add(boxGeo(V(102.6, 0, -4.1), V(102.7, 6.2, -4.0)), lam("polew", () => ({ color: "#f3eee2" }))); }
  // ambush bushes at the dam
  for (const [x, z, h] of [[199.0, 0.95, 0.72], [200.05, 0.8, 0.6], [201.1, 0.98, 0.66], [197.7, 0.8, 0.95], [202.3, 0.85, 0.95]]) prop(b, kit, "plant_bushLarge", x, 0, z, h, x);
  // office front with a porch
  { const wall = lam("offWall", () => ({ color: "#e6cfa4" })), trim = lam("offTrim", () => ({ color: "#b8644f" })), dk = lam("offDoor", () => ({ color: "#5a4a58" })), gl = lam("offGlass", () => ({ color: "#8fb6cf" }));
    b.add(boxGeo(V(293, 0, -14), V(307, 6.6, -6), 0, true), wall); b.add(boxGeo(V(292.6, 6.4, -14.2), V(307.4, 7.0, -5.7), 0, true), trim); b.add(boxGeo(V(292.8, 0, -6.1), V(307.2, 0.5, -5.8), 0, true), trim);
    b.add(boxGeo(V(299.1, 0, -6.05), V(300.9, 2.7, -5.9), 0, true), dk); for (const x of [294.4, 296.8, 303.2, 305.6]) { b.add(boxGeo(V(x - 0.7, 1.2, -6.05), V(x + 0.7, 3.0, -5.92), 0, true), gl); b.add(boxGeo(V(x - 0.8, 1.0, -6.05), V(x + 0.8, 1.2, -5.8), 0, true), trim); b.add(boxGeo(V(x - 0.04, 1.2, -5.95), V(x + 0.04, 3.0, -5.88), 0, true), trim); b.add(boxGeo(V(x - 0.7, 4.2, -6.05), V(x + 0.7, 5.6, -5.92), 0, true), gl); }
    for (const x of [298.2, 301.8]) b.add(boxGeo(V(x - 0.16, 0, -5.4), V(x + 0.16, 3.3, -5.1), 0, true), lam("polew", () => ({ color: "#f3eee2" }))); b.add(boxGeo(V(297.7, 3.3, -6), V(302.3, 3.7, -4.9), 0, true), trim); }
  b.build(R);
  void pl;
  // standing wheat: rows of cut-out ears
  const wm = lam("wheatRow", () => ({ map: wheatTex(), alphaTest: 0.5, side: THREE.DoubleSide }));
  for (let i = 0; i < 44; i++) { const g = new THREE.PlaneGeometry(92, 0.85); const uv = g.attributes.uv as THREE.BufferAttribute; for (let k = 0; k < uv.count; k++) uv.setX(k, uv.getX(k) * 27 + hh(i, 3)); const m = new THREE.Mesh(g, wm); m.position.set(0, 0.42, -4.9 - i * (0.5 + i * 0.02)); m.layers.set(NOINK); m.receiveShadow = true; R.add(m); }
  // wind pump rotor
  const rot = new THREE.Group(), rb = new Batch(); for (let k = 0; k < 12; k++) { const g = boxGeo(V(-0.18, 0.35, -0.02), V(0.18, 1.5, 0.02)); g.rotateZ((k * TAU) / 12); rb.add(g, lam("pump2", () => ({ color: k % 2 ? "#dfe6ea" : "#c9d3da" }))); } rb.build(rot); rot.traverse((o) => { o.matrixAutoUpdate = true; }); rot.position.set(4.5, 8.7, -25.2); R.add(rot);
  const { car, wheels } = buildTruck(); R.add(car);
  return (_id, f, t, name) => {
    rot.rotation.z = -t * 1.6;
    car.visible = name === "camion" || name === "persecucion";
    if (car.visible) { const x = truckX(f), y = bounce(f); car.position.set(x, y, 80); car.rotation.z = name === "persecucion" ? 0.07 * Math.sin(f * 0.55) : 0; for (const w of wheels) w.rotation.z = -x / 0.48; }
  };
};
