// Boston, 1919: the harbour tank, a brick street, a courtroom, a quay, and the wreck yard; the wave is one moving mesh.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house, prop, vegLod } from "../engine/build";
import { ctex, planksHD, cobbleHD, beam } from "../engine/paint";
import { T4, floors, R4, SetBuild } from "../engine/world";
import { hh, TAU } from "../engine/acting";
import { clamp01, ease, lerp } from "../engine/core";
import { TK, chaseX } from "./story";

const steelTex = (key: string, base: string, dark: string, hi: string) => ctex(key, 1024, 1024, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 60; k++) { g.globalAlpha = 0.1; g.fillStyle = k % 2 ? hi : dark; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 40 + 90 * r(), 14 + 20 * r(), 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  g.lineWidth = 7; g.strokeStyle = dark;
  for (let y = 0; y <= 1024; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); const o = (y / 256) % 2 ? 128 : 0; for (let x = o; x < 1024; x += 256) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 256); g.stroke(); } }
  for (let y = 0; y < 1024; y += 256) for (let x = 16; x < 1024; x += 32) { g.fillStyle = dark; g.beginPath(); g.arc(x, y + 24, 8, 0, 7); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(x - 1.5, y + 22, 5, 0, 7); g.fill(); }
});
const molTex = () => ctex("molasses", 1024, 1024, (g, r) => {
  const L = g.createLinearGradient(0, 0, 0, 1024); L.addColorStop(0, "#c07434"); L.addColorStop(0.28, "#9a5524"); L.addColorStop(0.7, "#7c4019"); L.addColorStop(1, "#8e4a1e"); g.fillStyle = L; g.fillRect(0, 0, 1024, 1024); g.lineCap = "round";
  for (let k = 0; k < 90; k++) { const x = r() * 1024, y = r() * 1024, l = 60 + 150 * r(); g.strokeStyle = ["#e09a4e", "#5e2e12", "#b5692e"][k % 3]; g.globalAlpha = k % 3 === 0 ? 0.75 : 0.5; g.lineWidth = 5 + 9 * r(); for (const o of [-1024, 0, 1024]) { g.beginPath(); g.moveTo(x + o, y); g.quadraticCurveTo(x + o + l / 2, y - 26 + 52 * r(), x + o + l, y); g.stroke(); } } g.globalAlpha = 1;
});
const molMat = () => lam("mol", () => ({ map: molTex(), side: THREE.DoubleSide }));

/** the wave: a curling cross-section swept along x; local origin = foot of the front, moving toward +z, unit height */
class Wave {
  mesh: THREE.Mesh; private prof: [number, number][]; private nx = 72;
  constructor(root: THREE.Object3D, private W = 60) {
    const c = new THREE.CatmullRomCurve3([[-5, 0.05], [-3.2, 0.16], [-2, 0.42], [-1.05, 0.8], [-0.4, 0.98], [0.02, 1], [0.24, 0.9], [0.24, 0.77], [0.04, 0.64], [-0.08, 0.42], [0.0, 0.2], [0.22, 0.05], [0.5, -0.03]].map(([z, y]) => new THREE.Vector3(0, y, z)));
    this.prof = c.getPoints(44).map((p) => [p.z, p.y]);
    const g = new THREE.BufferGeometry(), n = (this.nx + 1) * this.prof.length, I: number[] = [], U: number[] = [], m = this.prof.length;
    for (let i = 0; i <= this.nx; i++) for (let j = 0; j < m; j++) { U.push((i / this.nx) * W / 9, 1 - j / (m - 1)); if (i < this.nx && j < m - 1) { const a = i * m + j; I.push(a, a + m, a + 1, a + 1, a + m, a + m + 1); } }
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    this.mesh = new THREE.Mesh(g, molMat()); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; root.add(this.mesh); this.mesh.visible = false;
  }
  pose(x: number, z: number, h: number, t: number, yaw = 0) {
    const P = this.mesh.geometry.attributes.position as THREE.BufferAttribute; let k = 0;
    for (let i = 0; i <= this.nx; i++) { const X = (i / this.nx - 0.5) * this.W, a = 1 + 0.11 * Math.sin(X * 0.55 + t * 2.6) + 0.07 * Math.sin(X * 1.37 - t * 4.1), q = 0.13 * Math.sin(X * 0.8 + t * 2.1) + 0.07 * Math.sin(X * 1.9 - t * 3);
      for (const [pz, py] of this.prof) { P.setXYZ(k++, X, Math.max(-0.05, py * h * (1 + (a - 1) * clamp01(py * 2))), (pz + q * clamp01(py + 0.25)) * h * (pz < -0.3 ? Math.max(1, 6 / h) : 1)); } }
    P.needsUpdate = true; this.mesh.geometry.computeVertexNormals(); this.mesh.position.set(x, 0, z); this.mesh.rotation.y = yaw; this.mesh.visible = h > 0.05;
  }
}
const live = (g: THREE.Object3D) => { g.traverse((o) => { o.matrixAutoUpdate = true; }); return g; };
export const railSag = (x: number, k: number) => k * 2.6 * Math.exp(-((x / 3.2) ** 2));

export const set: SetBuild = (R, kit) => {
  vegLod.at = (x, z) => ([100, 200, 300].some((a) => Math.abs(x - a) < 12) && z > -14 ? 0 : 1);
  const b = new Batch(), cob = lam("cobbleHD", () => ({ map: cobbleHD() })), wood = lam("wood", () => ({ map: beam() })), pl = lam("planksHD", () => ({ map: planksHD() }));
  const sea = lam("sea", () => ({ color: "#4f9fc4" })), stone = lam("curb", () => ({ color: "#b8b2a6" })), iron = lam("iron", () => ({ color: "#5f6b78" })), brass = lam("carBrass", () => ({ color: "#e8bd4e" })), white = lam("polew", () => ({ color: "#f3eee2" }));
  const QUAY: R4 = [262, 338, -120, -5];
  floors(b, [{ r: [-300, 700, -300, 200], mat: cob, m: [7, 7], holes: [QUAY] }]);
  // ---- tank yard: houses around, sheds
  const row = (x0: number, z: number, n: number, yaw: number, dx: number, dz: number, s: number, h0 = 6.5) => { for (let i = 0; i < n; i++) { const w = 7 + 2 * Math.floor(2 * hh(i, s)); house(b, x0 + i * dx, z + i * dz, yaw, w, 8, h0 + 2.2 * hh(i, s + 1), [2, 7, 5, 2, 7, 0][(i + s) % 6]); } };
  row(-32, -42, 9, 0, 8.2, 0, 1, 7); row(-13.5, -30, 5, Math.PI / 2, 0, 9, 2); row(13.5, -30, 5, -Math.PI / 2, 0, 9, 3);
  // ---- street
  row(91.5, -38, 6, Math.PI / 2, 0, 8.6, 4, 7); row(108.5, -38, 6, -Math.PI / 2, 0, 8.6, 6, 7); row(84, -52, 5, 0, 8.6, 0, 5, 8);
  for (const sx of [-1, 1]) for (let z = -30; z < 6; z += 9) { b.add(boxGeo(V(100 + sx * 3.9 - 0.06, 0, z - 0.06), V(100 + sx * 3.9 + 0.06, 3.1, z + 0.06)), iron); b.add(boxGeo(V(100 + sx * 3.9 - 0.2, 3.1, z - 0.2), V(100 + sx * 3.9 + 0.2, 3.6, z + 0.2)), brass); }
  // ---- court room: panelled wall, flag-less, the bench
  { const pan = lam("panel", () => ({ color: "#9a6238" })), pan2 = lam("panel2", () => ({ color: "#7e4c2a" })), cream = lam("crm", () => ({ color: "#ead9b4" }));
    b.add(boxGeo(V(186, 0, -7), V(214, 12, -6.2), 0, true), cream); b.add(boxGeo(V(186, 0, -6.2), V(214, 3.4, -6.0), 0, true), pan);
    for (let x = 187; x < 214; x += 2) { b.add(boxGeo(V(x, 0.5, -6), V(x + 1.4, 3.0, -5.92), 0, true), pan2); b.add(boxGeo(V(x + 1.6, 3.4, -6.2), V(x + 1.84, 12, -6.05), 0, true), white); }
    b.add(boxGeo(V(198.4, 0, -4.2), V(201.6, 1.25, -3.2), 0, true), pan2); b.add(boxGeo(V(198.2, 1.25, -4.3), V(201.8, 1.38, -3.0), 0, true), pan); b.add(boxGeo(V(198, 0, -6), V(202, 0.55, -4.3), 0, true), pan);
    b.add(boxGeo(V(190, 0, -2.6), V(198, 0.95, -2.4), 0, true), pan); b.add(boxGeo(V(202, 0, -2.6), V(210, 0.95, -2.4), 0, true), pan); }
  // ---- quay
  b.add(boxGeo(V(262, -0.3, -5.3), V(338, 0.24, -4.8), 0, true), stone); for (let x = 292; x < 312; x += 3.4) { const g = new THREE.CylinderGeometry(0.16, 0.2, 0.75, 14); b.add(g, iron, T4(x, 0.38, -4.2)); const h = new THREE.CylinderGeometry(0.26, 0.26, 0.14, 14); b.add(h, iron, T4(x, 0.78, -4.2)); }
  for (let i = 0; i < 12; i++) house(b, 262 + i * 7.4, -128, 0, 7, 8, 6 + 4 * hh(i, 3), i % 3 ? 2 : 7);
  { const hull = lam("hull", () => ({ color: "#8c3b34" })), up = lam("shipUp", () => ({ color: "#e8dfc8" })); // a steamer at anchor
    b.add(boxGeo(V(286, 0.1, -46), V(304, 3.4, -40), 0, true), hull); b.add(boxGeo(V(285.6, 3.4, -46.4), V(305, 3.8, -39.6), 0, true), up); b.add(boxGeo(V(291, 3.8, -45), V(300, 6.6, -41), 0, true), up); const f = new THREE.CylinderGeometry(0.9, 1, 4.6, 18); b.add(f, hull, T4(295.5, 8.8, -43)); }
  // ---- wreck yard: houses at the back
  for (let i = 0; i < 16; i++) { const x = 386 + i * 8.2; if (Math.abs(x - 400) > 3) house(b, x, -27, 0, 7, 8, 7 + 2 * hh(i, 7), [2, 7, 5, 2, 7, 0][i % 6]); }
  for (let i = 0; i < 24; i++) house(b, 486 + i * 8.2, 18, 0, 7, 8, 7 + 2 * hh(i, 8), [2, 7, 5, 0, 7, 2][i % 6]);
  void prop; void kit; b.build(R);
  // ---- moving pieces
  const seaM = new THREE.Mesh(new THREE.PlaneGeometry(76, 115), sea); seaM.rotation.x = -Math.PI / 2; seaM.position.set(300, -0.25, -62.5); R.add(seaM);
  const seaCol = [new THREE.Color("#4f9fc4"), new THREE.Color("#8a5228")];
  const rip: THREE.Mesh[] = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6 + 2.4 * hh(i, 1), 0.12), lam("ripple", () => ({ color: "#bfe4f2" }))); m.rotation.x = -Math.PI / 2; m.position.set(290 + 20 * hh(i, 2), -0.2, -6.5 - 24 * hh(i, 3) ** 1.5); R.add(m); rip.push(m); }
  const grey = lam("tankG", () => ({ map: steelTex("steelG", "#9fb0c0", "#54606e", "#cfdbe6"), side: THREE.DoubleSide })), brown = lam("tankB", () => ({ map: steelTex("steelB", "#96552a", "#5a2f16", "#bd7a44"), side: THREE.DoubleSide }));
  const cyl = (m: THREE.Material, r: number, h = TK.H, a0 = 0, da = TAU) => { const g = new THREE.CylinderGeometry(r, r, h, 72, 1, true, a0, da), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * da * r) / 6, (uv.getY(i) * h) / 6.5); const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
  const tank = new THREE.Group(), tg = cyl(grey, TK.R), tb = cyl(brown, TK.R + 0.02), roof = new THREE.Mesh(new THREE.ConeGeometry(TK.R + 0.35, 1.5, 72), lam("tankRoof", () => ({ color: "#6d7a88" }))), base = new THREE.Mesh(new THREE.CylinderGeometry(TK.R + 0.4, TK.R + 0.5, 0.5, 72), lam("curb", () => ({ color: "#b8b2a6" })));
  roof.castShadow = true; base.position.y = 0.2; tank.add(tg, tb, roof, base); tank.position.set(TK.x, 0, TK.z); R.add(live(tank));
  const shards: THREE.Group[] = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(), m = cyl(brown, TK.R, TK.H * 0.92, (i / 9) * TAU + 0.02, TAU / 9 - 0.05), a = ((i + 0.5) / 9) * TAU; m.position.set(-TK.R * Math.sin(a), 0, -TK.R * Math.cos(a)); g.add(m); g.userData.a = a; R.add(live(g)); shards.push(g); }
  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 28), molMat()); blob.matrixAutoUpdate = true; R.add(blob);
  const wave = new Wave(R), pool = new THREE.Mesh(new THREE.PlaneGeometry(70, 60, 1, 1), lam("molPool", () => { const t = molTex().clone(); t.repeat.set(9, 8); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return { map: t }; })); pool.rotation.x = -Math.PI / 2; pool.receiveShadow = true; R.add(pool);
  // the house, the goods wagon, the elevated line
  const hs = new THREE.Group(), hb = new Batch(); house(hb, 0, 0, 0, 7, 6, 6.4, 3); hb.build(hs); R.add(live(hs));
  const wag = new THREE.Group(), wb = new Batch(); wb.add(boxGeo(V(-2.6, 0.7, -1.1), V(2.6, 0.95, 1.1), 0, true), iron); wb.add(boxGeo(V(-2.5, 0.95, -1.05), V(2.5, 3.0, 1.05), 2, true), pl); wb.add(boxGeo(V(-2.7, 3.0, -1.2), V(2.7, 3.2, 1.2), 0, true), lam("wagRoof", () => ({ color: "#8c3b34" }))); wb.add(boxGeo(V(-0.7, 1.05, 1.05), V(0.7, 2.8, 1.12), 0, true), lam("wagDoor", () => ({ color: "#8c3b34" })));
  for (const x of [-1.7, 1.7]) for (const z of [-0.95, 0.95]) { const g = new THREE.CylinderGeometry(0.42, 0.42, 0.14, 22); g.rotateX(Math.PI / 2); wb.add(g, iron, T4(x, 0.44, z)); } wb.build(wag); R.add(live(wag));
  const seg: THREE.Group[] = []; for (let i = 0; i < 22; i++) { const g = new THREE.Group(), q = new Batch(); q.add(boxGeo(V(-0.62, -0.5, -0.9), V(0.62, -0.05, -0.7), 0, true), iron); q.add(boxGeo(V(-0.62, -0.5, 0.7), V(0.62, -0.05, 0.9), 0, true), iron); q.add(boxGeo(V(-0.5, -0.05, -1.2), V(-0.12, 0.08, 1.2), 0, true), wood); q.add(boxGeo(V(0.14, -0.05, -1.2), V(0.5, 0.08, 1.2), 0, true), wood); for (const z of [-0.7, 0.6]) q.add(boxGeo(V(-0.62, 0.08, z), V(0.62, 0.2, z + 0.1), 0, true), lam("rail2", () => ({ color: "#c3cbd4" }))); q.build(g); R.add(live(g)); seg.push(g); }
  const post: THREE.Group[] = []; for (const x of [-10, -5, 0, 5, 10]) { const g = new THREE.Group(), q = new Batch(); for (const z of [-0.8, 0.8]) q.add(boxGeo(V(-0.16, 0, z - 0.16), V(0.16, 5, z + 0.16), 0, true), iron); q.add(boxGeo(V(-0.12, 3.9, -0.8), V(0.12, 4.2, 0.8), 0, true), iron); q.build(g); g.userData.x = x; R.add(live(g)); post.push(g); }
  const tram = new THREE.Group(), tb2 = new Batch(), red = lam("tramR", () => ({ color: "#c0523f" })), gl = lam("offGlass", () => ({ color: "#8fb6cf" })); tb2.add(boxGeo(V(-3, 0.5, -1), V(3, 1.5, 1), 0, true), red); tb2.add(boxGeo(V(-3, 1.5, -1), V(3, 2.6, 1), 0, true), lam("crm", () => ({ color: "#ead9b4" }))); tb2.add(boxGeo(V(-3.2, 2.6, -1.1), V(3.2, 2.85, 1.1), 0, true), red); for (let x = -2.6; x < 2.6; x += 1.05) tb2.add(boxGeo(V(x, 1.62, 1), V(x + 0.8, 2.4, 1.04), 0, true), gl); tb2.add(boxGeo(V(3, 1.6, -0.8), V(3.04, 2.4, 0.8), 0, true), gl); for (const x of [-2, 2]) { const g = new THREE.CylinderGeometry(0.36, 0.36, 2, 20); g.rotateX(Math.PI / 2); tb2.add(g, iron, T4(x, 0.36, 0)); } tb2.build(tram); R.add(live(tram));

  return (_id, f, t, name) => {
    const s = Math.sin, zone0 = ["goteando", "levanta", "prueba", "listo", "gime", "gotea", "vecinos", "solucion", "pintarlo", "marron", "mediodia", "lleno", "revienta"].includes(name);
    // tank
    tank.visible = zone0 && !(name === "revienta" && f >= 997);
    if (tank.visible) {
      const up = name === "levanta" ? lerp(0.04, 1, Math.floor(7.99 * clamp01((f - 277) / 52)) / 7 * 0.98 + 0.02 * clamp01((f - 277) / 52)) : 1, bk = f < 806 && name !== "goteando" ? 0 : name === "marron" ? ease((f - 810) / 26) : name === "goteando" ? 0 : 1;
      const groan = name === "gime" ? 0.028 * Math.abs(s(f * 0.42)) * (f < 520 ? clamp01((f - 508) / 8) : 1) : name === "lleno" ? 0.012 + 0.04 * clamp01((f - 950) / 40) * Math.abs(s(f * 0.9)) : name === "revienta" ? 0.07 : 0;
      tank.scale.set(1 + groan, 1 - groan * 0.35, 1 + groan); tank.rotation.z = groan * 0.35 * s(f * 0.7);
      tg.scale.y = up; tg.position.y = (TK.H * up) / 2 + 0.3; tb.visible = bk > 0.001; tb.scale.y = Math.max(0.001, bk); tb.position.y = TK.H * (1 - bk / 2) + 0.3;
      roof.visible = up > 0.99; roof.position.y = TK.H + 1.0;
    }
    // burst
    const n = f - 997, bu = name === "revienta" && n >= 0; blob.visible = bu;
    for (const g of shards) { g.visible = bu; if (!bu) continue; const a = g.userData.a as number, d = 0.75 * n * (1 - 0.006 * n), up = 0.5 * n - 0.02 * n * n; g.position.set(TK.x + (TK.R + d) * s(a), Math.max(1.5, TK.H / 2 + up * (0.7 + 0.5 * hh(a, 2))), TK.z + (TK.R + d) * Math.cos(a) * 0.8); g.rotation.set(0.07 * n * Math.cos(a), 0.03 * n, -0.07 * n * s(a)); }
    if (bu) { const r = TK.R + 0.42 * n; blob.position.set(TK.x, 0, TK.z); blob.scale.set(r * 1.15, TK.H * (1.02 - 0.012 * n) + 0.5 * s(n * 0.5), r); blob.rotation.y = n * 0.03; }
    // wave
    if (name === "gancho") wave.pose(100, lerp(-46, -4.5, ease((f - 34) / 96) * 0.35 + 0.65 * clamp01((f - 34) / 98)), 8 * ease((f - 36) / 30), t);
    else if (name === "ola") wave.pose(100, lerp(-24, -3, (f - 1033) / 88), 8.2, t);
    else if (name === "avanza") wave.pose(chaseX(f) + 440 - 3.0 - 1.1 * clamp01((f - 1121) / 86) * -1, 30, 5.2, t, Math.PI / 2);
    else if (name === "casas") wave.pose(400, lerp(-19, 4.5, (f - 1207) / 31), 6.4, t);
    else if (name === "vagones") wave.pose(430, lerp(-9, 4.0, (f - 1238) / 34), 3.6, t);
    else if (name === "vias") wave.pose(460, lerp(-18, -5.4, clamp01((f - 1272) / 30)), 5.2, t);
    else wave.mesh.visible = false;
    // pool after the flood
    pool.visible = ["limpiar"].includes(name); if (pool.visible) pool.position.set(100, 0.16 + 0.012 * s(t * 2), -18);
    // wrecks
    hs.visible = name === "casas"; if (hs.visible) { const u = clamp01((f - 1217) / 21); hs.position.set(400 + 0.6 * u, 1.6 * s(u * 2.4), -5 + 7.5 * u); hs.rotation.set(0.16 * s(u * 3), 0.25 * u, -0.34 * u); }
    wag.visible = name === "vagones"; if (wag.visible) { const u = clamp01((f - 1246) / 26); wag.position.set(430 - 0.6 + 1.3 * u, 1.5 * s(u * 2.2), 0.2 + 2.6 * u); wag.rotation.set(0.2 * s(u * 4), 0.7 * u, 0.42 * s(u * 3.4)); }
    const el = name === "vias", k = el ? ease((f - 1282) / 14) * (1 + 0.12 * Math.exp(-Math.max(0, f - 1294) / 6) * s((f - 1294) * 0.8)) : 0;
    seg.forEach((g, i) => { g.visible = el; const x = (i - 10.5) * 1.24, y = 5 - railSag(x, k), dy = (railSag(x + 0.1, k) - railSag(x - 0.1, k)) / 0.2; g.position.set(460 + x, y, -5 + 0.6 * railSag(x, k)); g.rotation.set(0.12 * railSag(x, k), 0, -Math.atan(dy) + 0.05 * k * hh(i, 4)); });
    post.forEach((g) => { g.visible = el; const x = g.userData.x as number, q = railSag(x, k); g.position.set(460 + x, 0, -5); g.scale.y = Math.max(0.3, 1 - q / 5); g.rotation.set(0.25 * q * 0.5, 0, 0.16 * q * (x || 0.6)); });
    tram.visible = el; if (el) { const x = -9.5 + 4.6 * ease((f - 1266) / 32); tram.position.set(460 + x, 5.1 - railSag(x, k) * 0.6, -5); tram.rotation.z = -0.13 * k; }
    // harbour colour
    const br = name === "puerto" ? ease((f - 1716) / 22) : 0; (seaM.material as THREE.MeshLambertMaterial).color.copy(seaCol[0]).lerp(seaCol[1], br); (rip[0].material as THREE.MeshLambertMaterial).color.set(br > 0.5 ? "#d09050" : "#bfe4f2");
    rip.forEach((m, i) => { m.position.x = 290 + ((20 * hh(i, 2) + t * 0.5) % 20); m.scale.x = 0.6 + 0.4 * s(t * 1.6 + i); });
    void _id;
  };
};
