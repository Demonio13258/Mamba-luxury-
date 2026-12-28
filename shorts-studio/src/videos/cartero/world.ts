// The place: grass plain, a dusty road along z, picket fences, fields, farms, the start / finish arch with bleachers, the
// fair's big wheel behind it, an apple orchard, the hay heap where Felix naps, and an early motor car. Everything static
// is built once; update(id, f, cam) poses camera, light, car, wheel and cards for the frame (pure function of id + f).
import * as THREE from "three";
import { Batch, boxGeo, V, lam, prop, house, Kit } from "./build";
import { beam, ctex, planksHD, stoneHD, grassHD, cloudHD } from "./paint";
import { LIGHTS, LOOK, LightPreset } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx } from "./cards";
import { stage, hh } from "./cast";
import { FPS, D0, SHOTS, camAt, ShotDef, NAP, TREE, carZ, carFin } from "./story";

/** sun disc (solid, soft rim) and the flat golden halo (lighting.md 6 / depth.md 6.4: r50 13-26 % of the frame width) */
const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});

const dirtHD = () => ctex("dirtRoad", 1024, 1024, (g, r) => {
  g.fillStyle = "#dcb27c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = ["rgba(196,146,92,.28)", "rgba(240,206,154,.35)", "rgba(180,130,84,.2)"][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 20 + r() * 70, 12 + r() * 34, r() * 3, 0, 7); g.fill(); }
  for (const x of [330, 690]) for (let k = 0; k < 7; k++) { g.strokeStyle = "rgba(166,118,74,.13)"; g.lineWidth = 88 - k * 11; g.beginPath(); for (let y = -20; y <= 1044; y += 16) { const u = x + 12 * Math.sin((y / 1024) * 6.2832) + 5 * Math.sin((y / 1024) * 18.85 + k); if (y < 0) g.moveTo(u, y); else g.lineTo(u, y); } g.stroke(); }
  for (let i = 0; i < 150; i++) { const s = 4 + r() * 9; g.fillStyle = ["#b98f5f", "#f0d3a2", "#a27a50"][i % 3]; g.strokeStyle = "rgba(80,54,34,.55)"; g.lineWidth = 2; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, s, s * 0.7, r() * 3, 0, 7); g.fill(); g.stroke(); }
});
const hayTex = () => ctex("hayT", 512, 512, (g, r) => {
  g.fillStyle = "#e3b94f"; g.fillRect(0, 0, 512, 512); g.lineCap = "round";
  for (let i = 0; i < 1500; i++) { const x = r() * 512, y = r() * 512, a = r() * 3.2, l = 14 + r() * 26; g.strokeStyle = ["#f6d97c", "#c9962f", "#a87722", "#efc75f"][i % 4]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
});
const fieldTex = (key: string, a: string, b: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { g.fillStyle = b; g.fillRect(i * 32, 0, 13, 256); for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(i * 32 + 7, r() * 256, 11, 6, 0, 0, 7); g.fill(); } }
});
type Mats = Record<string, THREE.Material>;
const T4 = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s));

/** open motor car of about 1904, front toward +z, ground at y 0; returns the group and its wheels */
const buildCar = () => {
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
/** the fair's observation wheel */
const buildWheel = () => {
  const g = new THREE.Group(), b = new Batch(), st = lam("fwSteel", () => ({ color: "#c9d3e2" })), cab = lam("fwCab", () => ({ color: "#d8564a" })), R = 15;
  for (const z of [-1, 1]) { b.add(new THREE.TorusGeometry(R, 0.24, 6, 56), st, T4(0, 0, z)); b.add(new THREE.TorusGeometry(R * 0.8, 0.14, 6, 48), st, T4(0, 0, z)); }
  for (let k = 0; k < 9; k++) { const sp = new THREE.CylinderGeometry(0.11, 0.11, 2 * R, 5); sp.rotateZ((k * Math.PI) / 9); b.add(sp, st); }
  for (let k = 0; k < 18; k++) { const a = (k * TAU) / 18; b.add(boxGeo(V(-0.9, -0.8, -1.1), V(0.9, 0.8, 1.1), 0, true), k % 2 ? cab : lam("fwCab2", () => ({ color: "#f0c04a" })), T4(Math.cos(a) * (R + 0.9), Math.sin(a) * (R + 0.9), 0)); }
  b.build(g); g.traverse((o) => { o.matrixAutoUpdate = true; });
  return g;
};
const TAU = Math.PI * 2;

export class World {
  root = new THREE.Group();
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight; private fill: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private car: THREE.Group; private wheels: THREE.Group[]; private big: THREE.Group; private flags: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor(kit: Kit) {
    const R = this.root, M: Mats = {};
    // ---- sky + light ----
    // sky: 5 colour stops by elevation (textures.md 5.2 #5 + depth.md 2/6.5), written as tone-map-inverted linear values
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    this.fill = new THREE.DirectionalLight("#9fb8ff", 0.35);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }

    // ---- ground, road, fields ----
    const b = new Batch();
    M.grass = lam("grassHD", () => ({ map: grassHD() })); M.road = lam("dirtRoad", () => ({ map: dirtHD() })); M.wood = lam("wood", () => ({ map: beam() }));
    M.white = lam("fenceWhite", () => ({ color: "#f3eee2" })); M.planks = lam("planksHD", () => ({ map: planksHD() })); M.stone = lam("kerb", () => ({ map: stoneHD("kerb", ["#e6dccd", "#ddd3c3", "#ece4d6", "#d6cbba"], "#aea293") }));
    M.hay = lam("hayT", () => ({ map: hayTex() })); M.red = lam("archRed", () => ({ color: "#cf4038" })); M.cream = lam("archCream", () => ({ color: "#f6ecd2" })); M.blue = lam("archBlue", () => ({ color: "#3f78c0" }));
    M.hill = lam("hillA", () => ({ color: "#7fbb58" })); M.hill2 = lam("hillB", () => ({ color: "#9cc665" })); M.bark = lam("appleBark", () => ({ color: "#8a5a3c" })); M.apple = lam("appleRed", () => ({ color: "#e23a30" }));
    // no surface lies on another one: stacked giant planes lost the depth test in single frames (the road vanished at f1038)
    const FIELDS = [[14, 60, 36, 90], [-70, -22, 90, 150], [16, 70, 110, 170], [12, 60, 186, 250], [-90, -40, 180, 260]] as R4[], PLAZA: R4 = [-3.9, 3.9, -14, 17];
    b.add(tiles([-700, 700, -500, 800], 350, 325, 0, [[-2.7, 2.7, -60, 700], PLAZA, ...FIELDS]), M.grass);
    b.add(tiles([-2.7, 2.7, -60, 700], 1, 140.7, 0, [PLAZA]), M.road);
    b.add(tiles(PLAZA, 1.44, 5.7, 0, []), M.road);
    for (const [x0, x1, z0, z1, k, a, c] of [[14, 60, 36, 90, "fA", "#d9b55a", "#c69a3e"], [-70, -22, 90, 150, "fB", "#8fbf55", "#6fa040"], [16, 70, 110, 170, "fC", "#8fbf55", "#6fa040"], [12, 60, 186, 250, "fD", "#d9b55a", "#c69a3e"], [-90, -40, 180, 260, "fE", "#d9b55a", "#c69a3e"]] as const)
      b.add(tiles([x0, x1, z0, z1], (x1 - x0) / 9, (z1 - z0) / 9, 0, []), lam(k, () => ({ map: fieldTex(k, a, c) })));
    // rolling hills on the horizon
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, d = 250 + 60 * hh(i, 1), g = new THREE.SphereGeometry(1, 28, 10, 0, TAU, 0, Math.PI / 2); g.scale(60 + 46 * hh(i, 2), 13 + 17 * hh(i, 3), 50 + 30 * hh(i, 4)); b.add(g, i % 2 ? M.hill : M.hill2, T4(Math.cos(a) * d * 0.72, -1, 120 + Math.sin(a) * d * 1.35)); }
    // ---- fences along the road (a gap where the dogs come through, one at the orchard and one at the nap) ----
    const post = (x: number, z: number) => { b.add(boxGeo(V(x - 0.05, 0, z - 0.05), V(x + 0.05, 1.05, z + 0.05)), M.wood); };
    for (const s of [-1, 1]) for (let z = 24; z < 330; z += 2.4) {
      if (s < 0 && ((z > 60 && z < 80) || (z > 183 && z < 201) || (z > 205 && z < 229))) continue;
      if (s > 0 && z > 58 && z < 80) continue;
      post(s * 3.9, z); for (const y of [0.45, 0.85]) b.add(boxGeo(V(s * 3.9 - 0.025, y - 0.05, z), V(s * 3.9 + 0.025, y + 0.05, z + 2.4)), M.wood);
    }
    // ---- trees, bushes, farms ----
    const TREES = ["tree_oak", "tree_fat", "tree_default", "tree-high-round", "tree_detailed"];
    for (let i = 0; i < 74; i++) { const s = i % 2 ? 1 : -1, z = 30 + i * 4.3 + 2 * hh(i, 1); if ((z > 56 && z < 84) || (s < 0 && z > 180 && z < 236)) continue; prop(b, kit, TREES[i % 5], s * (7.2 + 9 * hh(i, 2)), 0, z, 4.4 + 2.4 * hh(i, 3), i); }
    for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1, z = 22 + i * 5.1; if ((z > 60 && z < 80) || (s < 0 && z > 184 && z < 228)) continue; prop(b, kit, i % 3 ? "plant_bushDetailed" : "plant_bushLarge", s * (4.7 + 1.4 * hh(i, 5)), 0, z, 0.7 + 0.5 * hh(i, 6), i); }
    for (let i = 0; i < 16; i++) prop(b, kit, TREES[i % 5], -24 + i * 3.3, 0, 98 + 6 * hh(i, 9), 5 + 2 * hh(i, 8), i); // behind the dog chase: a far row
    for (let i = 0; i < 9; i++) prop(b, kit, "plant_bushLarge", -16 + i * 3.6, 0, 76 + 3 * hh(i, 4), 0.8, i);
    for (let i = 0; i < 16; i++) { const z = 183 + (i % 8) * 6.2; prop(b, kit, "tree_fat", 9.5 + 5 * Math.floor(i / 8) + hh(i, 1), 0, z, 3.6 + hh(i, 2), i); }
    for (const [x, z, yaw, w, d, h, si] of [[20, 60, -1.57, 9, 8, 4, 0], [-24, 118, 1.57, 9, 8, 4, 4], [26, 150, -1.57, 10, 8, 4.5, 1], [24, 206, -1.57, 9, 8, 4, 6], [27, 236, -1.57, 10, 9, 4.5, 2], [-30, 262, 1.57, 9, 8, 4, 0], [-9, 330, 3.14, 10, 8, 4.5, 5]] as const) house(b, x, z, yaw, w, d, h, si);
    // the town and the fair behind the arch
    for (let i = 0; i < 9; i++) house(b, -36 + i * 9, -34 - 5 * hh(i, 2), 0, 7.5, 8, 6 + 3 * hh(i, 1), i, 0);
    for (let i = 0; i < 14; i++) { const x = -36 + i * 5.6; if (Math.abs(x) > 5) prop(b, kit, TREES[i % 5], x, 0, -22 - 3 * hh(i, 3), 5 + 1.6 * hh(i, 2), i); }
    // ---- orchard: Felix's tree with its apples, more behind ----
    const appleTree = (x: number, z: number, h: number, seed: number) => {
      prop(b, kit, "tree_fat", x, 0, z, h, seed);
    };
    appleTree(TREE[0], TREE[2], 4.3, 3); for (let i = 0; i < 7; i++) appleTree(-10 - 4.4 * (i % 3), 183 + i * 3.3, 3.8 + hh(i, 2), i);
    { const lg = new THREE.CylinderGeometry(0.07, 0.11, 2.3, 8); lg.rotateZ(1.42); b.add(lg, M.bark, T4(-5.35, 2.42, 190.15, 0.35)); { const e = new THREE.SphereGeometry(0.5, 12, 9); b.add(e, M.hill, T4(-4.1, 2.62, 190.1)); }
      for (let i = 0; i < 13; i++) { const g = new THREE.SphereGeometry(0.42 + 0.22 * hh(i, 1), 12, 9); b.add(g, i % 2 ? M.hill : lam("leafB", () => ({ color: "#5fa548" })), T4(-5.9 + 2.3 * (i / 12), 2.75 + 0.3 * hh(i, 2), 190.2 + 0.5 * (hh(i, 3) - 0.5))); }
      for (let i = 0; i < 15; i++) { const a = new THREE.SphereGeometry(0.085, 12, 9); b.add(a, M.apple, T4(-5.8 + 2.35 * hh(i, 5), 2.1 + 0.55 * hh(i, 6), 190.62 + 0.2 * hh(i, 7))); }
      for (let i = 0; i < 9; i++) { const a = new THREE.SphereGeometry(0.08, 10, 8); b.add(a, i % 3 ? M.apple : lam("appleOld", () => ({ color: "#9a6b34" })), T4(((q) => (Math.abs(q + 4.55) < 0.34 ? q - 0.75 : q))(-6 + 2.8 * hh(i, 8)), 0.07, 190.2 + 1.3 * hh(i, 9))); } }
    // ---- the hay heap he sleeps against, a hay rick further back ----
    { const g = new THREE.SphereGeometry(1, 26, 14, 0, TAU, 0, Math.PI / 2); g.scale(0.62, 0.72, 0.8); b.add(g, M.hay, T4(NAP[0] + 0.68, 0, 214.1)); const g2 = new THREE.SphereGeometry(1, 26, 14, 0, TAU, 0, Math.PI / 2); g2.scale(1.1, 1.5, 1.2); b.add(g2, M.hay, T4(-5.6, 0, 208.6)); }
    // ---- start / finish: arch, bleachers, bunting ----
    for (const s of [-1, 1]) {
      b.add(boxGeo(V(s * 3.25 - 0.17, 0, -0.17), V(s * 3.25 + 0.17, 4.0, 0.17)), M.cream); for (let k = 0; k < 5; k++) b.add(boxGeo(V(s * 3.25 - 0.18, 0.3 + k * 0.8, -0.18), V(s * 3.25 + 0.18, 0.66 + k * 0.8, 0.18)), M.red);
      b.add(new THREE.SphereGeometry(0.26, 14, 10), lam("carBrass", () => ({ color: "#e8bd4e" })), T4(s * 3.25, 4.55, 0));
      for (let r = 0; r < 3; r++) b.add(boxGeo(V(s < 0 ? -(3.8 + r * 0.72 + 0.72) : 3.8 + r * 0.72, 0, -14), V(s < 0 ? -(3.8 + r * 0.72) : 3.8 + r * 0.72 + 0.72, Math.max(0.02, r * 0.34), 16.5), 2), M.planks);
      for (let z = -14; z <= 16; z += 1.5) b.add(boxGeo(V(s * 3.55 - 0.045, 0, z - 0.045), V(s * 3.55 + 0.045, 0.92, z + 0.045)), M.white);
      b.add(boxGeo(V(s * 3.55 - 0.04, 0.8, -14), V(s * 3.55 + 0.04, 0.9, 16)), M.white); b.add(boxGeo(V(s * 3.55 - 0.03, 0.4, -14), V(s * 3.55 + 0.03, 0.48, 16)), M.white);
      for (let z = -12; z <= 16; z += 7) b.add(boxGeo(V(s * 6.3 - 0.06, 0, z - 0.06), V(s * 6.3 + 0.06, 4.4, z + 0.06)), M.white);
    }
    b.add(boxGeo(V(-3.45, 3.62, -0.14), V(3.45, 4.32, 0.14), 0, true), M.cream);
    for (let k = 0; k < 12; k++) if (k % 2) b.add(boxGeo(V(-3.3 + k * 0.55, 3.7, -0.16), V(-3.3 + (k + 1) * 0.55, 4.24, 0.16), 0, true), M.red);
    const pen = [M.red, M.cream, M.blue, lam("archYel", () => ({ color: "#f0c23c" }))];
    const bunt = (a: THREE.Vector3, e: THREE.Vector3, n: number, sag: number) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = a.clone().lerp(e, u); p.y -= sag * 4 * u * (1 - u); const g = new THREE.BufferGeometry(), dx = (e.x - a.x) / n * 0.42, dz = (e.z - a.z) / n * 0.42;
      const v = [p.x - dx, p.y, p.z - dz, p.x + dx, p.y, p.z + dz, p.x, p.y - 0.34, p.z]; g.setAttribute("position", new THREE.Float32BufferAttribute([...v, v[3], v[4], v[5], v[0], v[1], v[2], v[6], v[7], v[8]], 3)); g.computeVertexNormals(); b.add(g, pen[i % 4]); } };
    for (const s of [-1, 1]) for (let z = -12; z < 16; z += 7) bunt(V(s * 6.3, 4.3, z), V(s * 6.3, 4.3, z + 7), 12, 0.6);
    for (const s of [-1, 1]) { bunt(V(s * 3.25, 4.2, 0), V(s * 6.3, 4.3, 2), 7, 0.4); bunt(V(s * 3.25, 4.2, 0), V(s * 6.3, 4.3, -5), 9, 0.5); }
    b.build(R);
    for (const s of [-1, 1]) for (const z of [-5, 9]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.8, 10, 1).translate(0.65, 0, 0), lam(`fl${s}${z}`, () => ({ color: s * z > 0 ? "#cf4038" : "#3f78c0", side: THREE.DoubleSide }))); m.position.set(s * 6.3, 4.9, z); m.castShadow = true; this.flags.push(m); R.add(m); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), M.white); p.position.set(s * 6.3, 4.8, z); R.add(p); }
    const c = buildCar(); this.car = c.car; this.wheels = c.wheels; R.add(this.car);
    this.big = buildWheel(); this.big.position.set(10, 19, -66); R.add(this.big);
    const lb = new Batch(); for (const s of [-1, 1]) for (const z of [-68, -64]) { const g = new THREE.CylinderGeometry(0.3, 0.3, 21, 6); g.rotateZ(s * 0.32); lb.add(g, lam("fwSteel", () => ({ color: "#c9d3e2" })), T4(10 + s * 3.3, 9.6, z)); } lb.build(R);
  }

  /** camera-relative sun, frozen per shot: the shot's mean view direction turned by az toward screen right, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const ss = s as ShotDef & { sunAz?: number; sunEl?: number };
    const az = THREE.MathUtils.degToRad(ss.sunAz ?? L.az), el = THREE.MathUtils.degToRad(ss.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az); // screen right = (-fz, fx)
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light];
    // ---- camera ----
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK); // sky, clouds, smoke and sun sprites live on the no-ink layer but are still rendered
    // ---- light rig (lighting.md 9.4): camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const K = LOOK[s.light], sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 12, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30); // el 7: 2 m cards throw ~16 m shadows, houses much longer
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.fill.intensity = 0; // not used by the two-tone shading
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...LOOK[s.light].bounce); TONE.uSat.value = LOOK[s.light].sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog (colour = horizon colour, linear fogNear -> fogFar), sun disc + halo, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light === "golden";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(1.7)));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
    }
    // ---- moving set pieces ----
    const zc = id === 9 || id === 10 ? carZ(f) : id === 17 ? carFin(f) : null;
    this.car.visible = zc !== null;
    if (zc !== null) { this.car.position.set(0, 0.02 * Math.abs(Math.sin(f * 0.9)), zc); this.car.rotation.y = id === 17 ? Math.PI : 0; this.car.rotation.z = 0.008 * Math.sin(f * 0.7); for (const w of this.wheels) w.rotation.z = ((id === 17 ? 1 : -1) * zc) / 0.45; }
    this.big.rotation.z = t * 0.09;
    for (const fl of this.flags) { const p = fl.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.3; p.setZ(i, 0.16 * u * Math.sin(t * 6 - u * 5 + fl.position.z)); } p.needsUpdate = true; }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(id, f, { pos: cam.position, right, sun: sunDir, golden: s.light === "golden" });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const tint = s.light === "golden" ? "#ffcf9e" : "#ffffff";
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2 * (p.sy ?? 1), sc2);
      if (a.mat.emissiveMap) a.mat.emissive.set(tint); // legacy emissive card until the CHAR agent's cardShade lands
      a.mesh.castShadow = L.actorShadow; // day: soft contact blobs instead (CHAR agent)
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e = this.fx(fi++);
      e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e.use(!!p.soft);
      e.mesh.visible = true;
      e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1);
      fused.push(e);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return focus;
  }
}

/** horizontal quad facing up at height D0 + dy covering x0..x1, z0..z1 (z0 < z1) */
type R4 = [number, number, number, number];
/** Cut lines shared by EVERY floor surface: neighbours then have the same vertices along a seam. A T-junction opens
 *  pinholes and the ink pass draws them as a dotted line. */
const CUT_X = [-2.7, 2.7, -3.9, 3.9, 14, 60, -70, -22, 16, 70, 12, -90, -40], CUT_Z = [-60, -14, 17, 36, 90, 150, 110, 170, 186, 250, 180, 260];
/** A floor of tiles (<= 40 m) with rectangular holes, UVs as in quadUp. */
function tiles([x0, x1, z0, z1]: R4, u: number, v: number, dy: number, holes: R4[]) {
  const cuts = (a: number, b: number, hs: number[]) => { const c = new Set([a, b, ...hs.filter((h) => h > a && h < b)]); for (let t = Math.ceil(a / 40) * 40; t < b; t += 40) if (t > a) c.add(t); return [...c].sort((p, q) => p - q); };
  const xs = cuts(x0, x1, CUT_X), zs = cuts(z0, z1, CUT_Z), P: number[] = [], U: number[] = [], N: number[] = [], I: number[] = [];
  for (const x of xs) for (const z of zs) { P.push(x, dy, z); N.push(0, 1, 0); U.push(((x - x0) / (x1 - x0)) * u, ((z1 - z) / (z1 - z0)) * v); }
  const n = zs.length;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2; if (holes.some((h) => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3])) continue;
    const a = i * n + j, b = a + 1, c = a + n, d = c + 1; I.push(a, b, c, c, b, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
function quadUp(x0: number, x1: number, z0: number, z1: number, u: number, v: number, dy = 0) {
  const y = D0 + dy, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
/** embankment wall from the river bed to the bank top at z, facing +z (dir 1) or -z (dir -1) */
function wallQuad(x0: number, x1: number, z: number, dir: number) {
  const g = new THREE.BufferGeometry(), y0 = -0.6, y1 = D0;
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 0, dir]).flat(), 3));
  const u = Math.abs(x1 - x0) / 4, v = (y1 - y0) / 4;
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
}
