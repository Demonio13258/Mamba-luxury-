// Strasbourg, 1518: a lane of timber houses under the cathedral spire, the council door, the horse market with its
// stage, a guild hall, the country road, and the shrine on its hill.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, prop, vegLod } from "../engine/build";
import { planksHD, cobbleHD, beam, stoneHD, grassHD } from "../engine/paint";
import { T4, floors, R4, SetBuild } from "../engine/world";
import { dirtHD } from "../engine/props";
import { NOINK } from "../engine/ink";
import { hh, TAU } from "../engine/acting";
import { clamp01, ease } from "../engine/core";
import { cartX } from "./story";

const live = (g: THREE.Object3D) => { g.traverse((o) => { o.matrixAutoUpdate = true; }); return g; };
export const STAGE_Y = 1.0;
export const set: SetBuild = (R, kit) => {
  vegLod.at = (x, z) => ((Math.abs(x - 400) < 14 && z > -16) || (z > 68 && z < 80) ? 0 : 1);
  const b = new Batch(), cob = lam("cobbleHD", () => ({ map: cobbleHD() })), wood = lam("wood", () => ({ map: beam() })), pl = lam("planksHD", () => ({ map: planksHD() })), stone = lam("stoneHD", () => ({ map: stoneHD() })), grass = lam("grassHD", () => ({ map: grassHD() })), dirt = lam("dirtRoad", () => ({ map: dirtHD() }));
  const slate = lam("slate", () => ({ color: "#7d86a6" })), sand = lam("sandst", () => ({ color: "#dba58a" })), sand2 = lam("sandst2", () => ({ color: "#c98a72" })), dark = lam("darkOp", () => ({ color: "#4a3a52" })), gold = lam("carBrass", () => ({ color: "#e8bd4e" })), glass = lam("offGlass", () => ({ color: "#8fb6cf" }));
  const LAWN: R4 = [-600, 380, 40, 200], ROAD: R4 = [-600, 380, 76.5, 83.5], HILL: R4 = [380, 700, -300, 200], PATH: R4 = [396.6, 403.4, -300, 200];
  floors(b, [{ r: [-600, 380, -300, 40], mat: cob, m: [7, 7] }, { r: LAWN, mat: grass, m: [9, 9], holes: [ROAD] }, { r: ROAD, mat: dirt, m: [7, 7] }, { r: HILL, mat: grass, m: [9, 9], holes: [PATH] }, { r: PATH, mat: dirt, m: [6.8, 6.8] }]);
  const TIM = [3, 3, 0, 3, 4, 3, 1, 3];
  const row = (x0: number, z: number, n: number, yaw: number, dx: number, dz: number, s: number, h0 = 6) => { for (let i = 0; i < n; i++) house(b, x0 + i * dx, z + i * dz, yaw, 6 + 2 * Math.floor(2 * hh(i, s)), 7, h0 + 2.4 * hh(i, s + 1), TIM[(i + s) % 8]); };
  // lane, with the cathedral at its end
  row(-8.6, -30, 5, Math.PI / 2, 0, 7.8, 1); row(8.6, -30, 5, -Math.PI / 2, 0, 7.8, 2); row(-40, -46, 11, 0, 8, 0, 3, 5);
  { const cx = 1.5, cz = -58, win = (x: number, y: number, w: number, h: number, z: number) => { b.add(boxGeo(V(x - w / 2, y, z), V(x + w / 2, y + h, z + 0.12), 0, true), dark); const g = new THREE.CylinderGeometry(w / 2, w / 2, 0.12, 20); g.rotateX(Math.PI / 2); b.add(g, dark, T4(x, y + h, z + 0.06)); };
    b.add(boxGeo(V(cx - 7, 0, cz - 20), V(cx + 7, 13.5, cz), 0, true), sand); const ro = new THREE.CylinderGeometry(1.7, 1.7, 0.3, 28); ro.rotateX(Math.PI / 2); b.add(ro, glass, T4(cx, 11.3, cz + 0.2));
    for (const [s, h] of [[-1, 19], [1, 15.5]]) { const x = cx + s * 4.8; b.add(boxGeo(V(x - 2.4, 0, cz - 4), V(x + 2.4, h, cz + 1.6), 0, true), s < 0 ? sand2 : sand); b.add(boxGeo(V(x - 2.7, h - 0.2, cz - 4.3), V(x + 2.7, h + 0.4, cz + 1.9), 0, true), sand); win(x - 0.85, 11.4, 0.9, 2.2, cz + 1.6); win(x + 0.85, 11.4, 0.9, 2.2, cz + 1.6); if (s < 0) { win(x, 15.2, 1.6, 2.2, cz + 1.6); b.add(new THREE.ConeGeometry(2.5, 9.5, 8), slate, T4(x, h + 5.1, cz - 1.2)); b.add(boxGeo(V(x - 0.07, h + 9.6, cz - 1.27), V(x + 0.07, h + 11.4, cz - 1.13), 0, true), gold); b.add(boxGeo(V(x - 0.5, h + 10.6, cz - 1.27), V(x + 0.5, h + 10.75, cz - 1.13), 0, true), gold); }
      for (const q of [-1, 1]) for (const zz of [cz - 4, cz + 1.6]) b.add(new THREE.ConeGeometry(0.45, 2.4, 6), slate, T4(x + q * 2.3, h + 1.5, zz)); } }
  // council: stone front, big door
  b.add(boxGeo(V(90, 0, -13), V(110, 8.2, -5), 4, true), stone); b.add(boxGeo(V(89.6, 8.2, -13.4), V(110.4, 8.8, -4.6), 0, true), sand2); b.add(boxGeo(V(98.5, 0, -5.02), V(101.5, 3.2, -4.86), 0, true), lam("offDoor", () => ({ color: "#7a4a2c" }))); b.add(boxGeo(V(98.2, 0, -5.0), V(98.5, 3.5, -4.8), 0, true), sand2); b.add(boxGeo(V(101.5, 0, -5.0), V(101.8, 3.5, -4.8), 0, true), sand2); b.add(boxGeo(V(98.2, 3.2, -5.0), V(101.8, 3.6, -4.8), 0, true), sand2); b.add(boxGeo(V(99.96, 0, -4.86), V(100.04, 3.2, -4.83), 0, true), dark);
  for (const x of [93, 96, 104, 107]) for (const y of [1.6, 5]) { b.add(boxGeo(V(x - 0.7, y, -5.02), V(x + 0.7, y + 2, -4.92), 0, true), glass); b.add(boxGeo(V(x - 0.85, y - 0.2, -5), V(x + 0.85, y, -4.75), 0, true), sand2); b.add(boxGeo(V(x - 0.04, y, -4.95), V(x + 0.04, y + 2, -4.88), 0, true), dark); }
  // market: houses round it, the stage
  row(176, -26, 7, 0, 8, 0, 4, 7); row(186.5, -18, 4, Math.PI / 2, 0, 7.8, 5); row(213.5, -18, 4, -Math.PI / 2, 0, 7.8, 6);
  // guild hall: open arcade
  b.add(boxGeo(V(290, 0, -16), V(310, 9, -14.6), 0, true), lam("hallBack", () => ({ color: "#e8cf9c" }))); b.add(boxGeo(V(289, 5.2, -7.6), V(311, 9.4, -6.4), 0, true), lam("hallWall", () => ({ color: "#efdcb8" }))); b.add(boxGeo(V(288.6, 9.4, -16), V(311.4, 10, -6), 0, true), sand2); b.add(boxGeo(V(289, 5.0, -7.7), V(311, 5.4, -6.2), 0, true), wood);
  for (let x = 290; x <= 310; x += 4) { b.add(boxGeo(V(x - 0.3, 0, -7.4), V(x + 0.3, 5.2, -6.6), 0, true), wood); b.add(boxGeo(V(x - 0.12, 5.4, -6.38), V(x + 0.12, 9.4, -6.3), 0, true), wood); if (x < 310) { b.add(boxGeo(V(x + 1.2, 6.2, -6.4), V(x + 2.8, 8.4, -6.3), 0, true), glass); b.add(boxGeo(V(x + 1.95, 6.2, -6.32), V(x + 2.05, 8.4, -6.25), 0, true), wood); } }
  row(262, -13, 3, 0, 8.6, 0, 7, 7); row(322, -13, 3, 0, 8.6, 0, 8, 7);
  // country
  const TR = ["tree_oak", "tree_default", "tree-high-round", "tree_detailed"];
  for (let i = 0; i < 60; i++) { prop(b, kit, TR[i % 4], -80 + i * 3.4, 0, 66 - 9 * hh(i, 2), 4.5 + 3 * hh(i, 3), i); if (i % 2) prop(b, kit, "plant_bushDetailed", -80 + i * 3.4 + 1, 0, 74 - hh(i, 4), 0.7 + 0.5 * hh(i, 5), i); }
  // the shrine on the green, trees left and right
  { const x = 400, z = -14; b.add(boxGeo(V(x - 3.4, 0, z - 8), V(x + 3.4, 5.4, z), 4, true), stone); for (const s of [-1, 1]) { const g = new THREE.BufferGeometry(); const a = [x + s * 3.9, 5.2, z + 0.4], c = [x, 9, z + 0.4], d = [x, 9, z - 8.4], e = [x + s * 3.9, 5.2, z - 8.4], o = s > 0 ? [...a, ...e, ...d, ...a, ...d, ...c] : [...a, ...c, ...d, ...a, ...d, ...e]; g.setAttribute("position", new THREE.Float32BufferAttribute(o, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); b.add(g, lam("shrRoof", () => ({ color: "#c9775a", side: THREE.DoubleSide }))); }
    { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x - 3.4, 5.4, z, x + 3.4, 5.4, z, x, 8.7, z], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); b.add(g, sand); }
    b.add(boxGeo(V(x - 0.7, 8.2, z - 2.2), V(x + 0.7, 11, z - 0.8), 0, true), sand); b.add(new THREE.ConeGeometry(1.25, 3.4, 4), slate, T4(x, 12.6, z - 1.5)); const bl = new THREE.CylinderGeometry(0.12, 0.4, 0.6, 14); b.add(bl, gold, T4(x, 9.8, z - 0.75));
    b.add(boxGeo(V(x - 0.9, 0, z), V(x + 0.9, 2.7, z + 0.08), 0, true), dark); b.add(boxGeo(V(x - 1.15, 0, z), V(x - 0.9, 3, z + 0.2), 0, true), sand2); b.add(boxGeo(V(x + 0.9, 0, z), V(x + 1.15, 3, z + 0.2), 0, true), sand2); b.add(boxGeo(V(x - 1.15, 2.7, z), V(x + 1.15, 3, z + 0.2), 0, true), sand2); const ro = new THREE.CylinderGeometry(0.75, 0.75, 0.1, 24); ro.rotateX(Math.PI / 2); b.add(ro, glass, T4(x, 4.4, z + 0.05)); b.add(boxGeo(V(x - 0.06, 14.2, z - 1.56), V(x + 0.06, 15.4, z - 1.44), 0, true), gold); b.add(boxGeo(V(x - 0.36, 14.8, z - 1.56), V(x + 0.36, 14.92, z - 1.44), 0, true), gold); }
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, z = -46 + i * 0.95; prop(b, kit, TR[i % 4], 400 + s * (7.2 + 9 * hh(i, 1)), 0, z, 4.5 + 3.5 * hh(i, 3), i); if (i % 3 === 0) prop(b, kit, "plant_bushDetailed", 400 + s * (4.4 + hh(i, 5)), 0, z, 0.7 + 0.4 * hh(i, 6), i); }
  void NOINK; void TAU; b.build(R);
  // moving: the stage (built plank by plank), bunting, the cart
  const st = new THREE.Group(), sb = new Batch(); sb.add(boxGeo(V(-3.6, STAGE_Y - 0.12, -2.4), V(3.6, STAGE_Y, 2.4), 2, true), pl); sb.add(boxGeo(V(-3.6, STAGE_Y - 0.4, 2.3), V(3.6, STAGE_Y - 0.1, 2.44), 0, true), wood); for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) sb.add(boxGeo(V(x - 0.1, 0, 2.2), V(x + 0.1, STAGE_Y - 0.1, 2.4), 0, true), wood); sb.build(st); st.position.set(200, 0, -6); R.add(live(st));
  const tp = new THREE.Group(), tb = new Batch(); for (const x of [-3.4, 3.4]) tb.add(boxGeo(V(x - 0.08, STAGE_Y, -2.2), V(x + 0.08, 4.9, -2.04), 0, true), wood); const cols = ["#e8433f", "#f3c53a", "#3f8fd9", "#4fae5a"]; for (let i = 0; i < 17; i++) { const u = i / 16, x = -3.4 + 6.8 * u, y = 4.8 - 0.9 * Math.sin(Math.PI * u), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x - 0.19, y, -2.1, x + 0.19, y, -2.1, x, y - 0.5, -2.1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.computeVertexNormals(); tb.add(g, lam("flag" + (i % 4), () => ({ color: cols[i % 4], side: THREE.DoubleSide }))); } tb.build(tp); tp.position.copy(st.position); R.add(live(tp));
  const cart = new THREE.Group(), cb = new Batch(); cb.add(boxGeo(V(-2.3, 0.78, -0.95), V(1.4, 0.9, 0.95), 2, true), pl); for (const z of [-0.95, 0.89]) cb.add(boxGeo(V(-2.3, 0.9, z), V(1.4, 1.28, z + 0.06), 2, true), pl); cb.add(boxGeo(V(1.4, 0.74, -0.34), V(3.9, 0.84, -0.26), 0, true), wood); cb.add(boxGeo(V(1.4, 0.74, 0.26), V(3.9, 0.84, 0.34), 0, true), wood); cb.build(cart);
  const wheels: THREE.Group[] = []; for (const x of [-1.6, 0.8]) for (const z of [-1.1, 1.1]) { const w = new THREE.Group(), wb = new Batch(), wd = lam("whl", () => ({ color: "#a8703c" })); wb.add(new THREE.TorusGeometry(0.58, 0.075, 8, 28), wd); for (let k = 0; k < 4; k++) { const g = new THREE.CylinderGeometry(0.04, 0.04, 1.12, 6); g.rotateZ((k * Math.PI) / 4); wb.add(g, wd); } const h = new THREE.CylinderGeometry(0.12, 0.12, 0.2, 12); h.rotateX(Math.PI / 2); wb.add(h, wd); wb.build(w); w.position.set(x, 0.64, z); cart.add(w); wheels.push(w); } R.add(live(cart));
  return (_i, f, _t, name) => {
    st.visible = ["escenario", "fatal", "agotados"].includes(name); const k = name === "escenario" ? ease((f - 1031) / 9) : 1; st.position.y = 3.4 * (1 - k); tp.visible = st.visible && (name !== "escenario" || f > 1042); tp.scale.y = name === "escenario" ? Math.max(0.02, clamp01((f - 1042) / 8)) : 1;
    cart.visible = name === "carros"; if (cart.visible) { const x = cartX(f); cart.position.set(x, 0.05 * Math.abs(Math.sin(f * 0.4)), 80); cart.rotation.z = 0.02 * Math.sin(f * 0.4); for (const w of wheels) w.rotation.z = -x / 0.62; }
  };
};
