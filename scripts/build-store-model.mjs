/**
 * Generates public/models/craftora-store.glb — the hero's miniature store.
 *
 *   node scripts/build-store-model.mjs
 *
 * Static parts are merged per material (one draw call each). Parts the hero
 * animates keep their own named nodes: Door_L, Door_R, Sign_0..2, Product_0..7.
 * Material names (Body, Panel, Trim, Glass, Chrome) are matched in StoreModel.tsx,
 * so a replacement model only has to keep these names.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// GLTFExporter reads its Blob through FileReader, which Node does not have
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = b;
      this.onloadend?.();
    });
  }
};

const materials = {
  Body: new THREE.MeshStandardMaterial({ name: 'Body', color: '#0b0b0b', metalness: 0.55, roughness: 0.3 }),
  Panel: new THREE.MeshStandardMaterial({ name: 'Panel', color: '#24262a', metalness: 0.4, roughness: 0.45 }),
  Trim: new THREE.MeshStandardMaterial({ name: 'Trim', color: '#c6ff00', emissive: '#c6ff00', emissiveIntensity: 1 }),
  Chrome: new THREE.MeshStandardMaterial({ name: 'Chrome', color: '#d8dce0', metalness: 1, roughness: 0.2 }),
  Glass: new THREE.MeshStandardMaterial({ name: 'Glass', color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.12 }),
};

/** No textures are used, so UVs are dropped and duplicate vertices welded. */
function clean(geometry) {
  geometry.deleteAttribute('uv');
  return mergeVertices(geometry, 1e-4);
}
function place(geometry, [x, y, z], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz));
  return geometry.applyMatrix4(m.setPosition(x, y, z));
}
const box = (size, pos, rot) => place(clean(new THREE.BoxGeometry(...size)), pos, rot);
const rbox = (size, pos, rot, r = 0.05) => place(clean(new RoundedBoxGeometry(...size, 2, r)), pos, rot);
const cyl = (r1, r2, h, pos, rot, seg = 24) => place(clean(new THREE.CylinderGeometry(r1, r2, h, seg)), pos, rot);

const root = new THREE.Group();
root.name = 'CraftoraStore';
const statics = { Body: [], Panel: [], Trim: [], Chrome: [] };
const add = (mat, ...geometries) => statics[mat].push(...geometries);

// ---- platform -------------------------------------------------------------
add('Body', rbox([4.6, 0.28, 4.2], [0, -0.14, 0], undefined, 0.1), rbox([5, 0.14, 4.6], [0, -0.38, 0], undefined, 0.06));
add(
  'Trim',
  box([4.4, 0.03, 0.03], [0, -0.29, 2.12]),
  box([4.4, 0.03, 0.03], [0, -0.29, -2.12]),
  box([0.03, 0.03, 4], [2.32, -0.29, 0]),
  box([0.03, 0.03, 4], [-2.32, -0.29, 0])
);
// path of light strips leading to the door
for (let i = 0; i < 3; i++) add('Trim', box([1.1 - i * 0.18, 0.012, 0.045], [0, 0.006, 1.38 + i * 0.22]));

// ---- shell ----------------------------------------------------------------
add(
  'Body',
  rbox([3.3, 2.1, 0.12], [0, 1.05, -1.2]), // back wall
  rbox([0.12, 2.1, 2.2], [-1.6, 1.05, -0.12]), // left wall
  rbox([0.12, 2.1, 2.2], [1.6, 1.05, -0.12]), // right wall
  rbox([3.7, 0.16, 2.75], [0, 2.18, -0.1]), // roof slab
  rbox([3.32, 0.34, 0.14], [0, 1.92, 0.94]), // fascia
  rbox([0.42, 1.75, 0.14], [-1.4, 0.88, 0.94]), // front pillars
  rbox([0.42, 1.75, 0.14], [1.4, 0.88, 0.94])
);
add('Panel', rbox([3.1, 0.05, 2.1], [0, 0.025, -0.12], undefined, 0.02));
add('Panel', rbox([2.7, 0.14, 1.9], [0, 2.33, -0.15], undefined, 0.04)); // stepped roof
add(
  'Trim',
  box([3.6, 0.03, 0.025], [0, 2.18, 1.28]),
  box([3.6, 0.03, 0.025], [0, 2.18, -1.48]),
  box([0.025, 0.03, 2.6], [1.86, 2.18, -0.1]),
  box([0.025, 0.03, 2.6], [-1.86, 2.18, -0.1]),
  // glowing portal around the entrance
  box([0.035, 1.72, 0.04], [-1.17, 0.87, 1.02]),
  box([0.035, 1.72, 0.04], [1.17, 0.87, 1.02]),
  box([2.375, 0.035, 0.04], [0, 1.74, 1.02])
);

// ---- slatted awning ---------------------------------------------------------
for (let i = 0; i < 11; i++) {
  add(i % 2 ? 'Panel' : 'Chrome', rbox([0.24, 0.035, 0.72], [-1.45 + i * 0.29, 1.94, 1.36], [0.36, 0, 0], 0.012));
}

// ---- interior ---------------------------------------------------------------
for (const y of [0.62, 1.08, 1.54]) {
  add('Panel', rbox([2.7, 0.045, 0.42], [0, y, -0.92], undefined, 0.015));
  add('Trim', box([2.6, 0.014, 0.018], [0, y - 0.03, -0.71]));
}
add('Panel', rbox([1.25, 0.5, 0.42], [0, 0.3, -0.1], undefined, 0.05)); // counter
add('Trim', box([1.1, 0.02, 0.015], [0, 0.46, 0.115]));
// small stock on the shelves
const stock = [
  ['Chrome', -1.15, 0.62], ['Panel', -0.9, 0.62], ['Trim', 0.95, 0.62], ['Chrome', 1.18, 0.62],
  ['Panel', -1.15, 1.08], ['Trim', -0.92, 1.08], ['Chrome', 0.9, 1.08], ['Panel', 1.15, 1.08],
  ['Chrome', -1.1, 1.54], ['Panel', 0.98, 1.54], ['Chrome', 1.2, 1.54],
];
stock.forEach(([mat, x, y], i) => {
  if (i % 3 === 2) add(mat, cyl(0.075, 0.075, 0.22, [x, y + 0.133, -0.92], undefined, 16));
  else add(mat, rbox([0.17, 0.2 + (i % 2) * 0.06, 0.17], [x, y + 0.135 + (i % 2) * 0.03, -0.92], undefined, 0.025));
});

// ---- outside details ----------------------------------------------------------
for (const x of [-2, 2]) {
  add('Panel', cyl(0.05, 0.07, 0.5, [x, 0.25, 1.75], undefined, 16));
  add('Trim', cyl(0.055, 0.055, 0.05, [x, 0.52, 1.75], undefined, 16));
}
add('Panel', rbox([0.62, 0.24, 0.5], [0.95, 2.5, -0.55], undefined, 0.04)); // roof unit
add('Chrome', cyl(0.16, 0.16, 0.04, [0.95, 2.63, -0.55]));
add('Chrome', cyl(0.012, 0.012, 0.8, [-1.15, 2.78, -0.75], undefined, 8)); // antenna
// side display with data bars
add('Panel', rbox([0.05, 1, 1.2], [1.68, 1.1, -0.1], undefined, 0.02));
[0.9, 0.55, 0.75, 0.35].forEach((w, i) => add('Trim', box([0.012, 0.045, w], [1.71, 1.38 - i * 0.19, 0.35 - w / 2])));

for (const [name, geometries] of Object.entries(statics)) {
  const mesh = new THREE.Mesh(mergeGeometries(geometries), materials[name]);
  mesh.name = `Static_${name}`;
  root.add(mesh);
}

// ---- animated nodes -------------------------------------------------------------
function node(name, position, parts) {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(...position);
  parts.forEach(([mat, geometry], i) => {
    const mesh = new THREE.Mesh(geometry, materials[mat]);
    mesh.name = `${name}_${mat}_${i}`;
    group.add(mesh);
  });
  root.add(group);
}

for (const [name, side] of [['Door_L', -1], ['Door_R', 1]]) {
  node(name, [side * 0.575, 0.87, 0.93], [
    ['Glass', box([1.13, 1.66, 0.025], [0, 0, 0])],
    ['Chrome', box([0.022, 0.5, 0.05], [-side * 0.48, 0, 0.03])],
  ]);
}

// Craftora layers mark, floating above the roof
[0, 1, 2].forEach((i) => {
  const s = 0.92 - i * 0.12;
  const rot = [0, Math.PI / 4, 0];
  node(`Sign_${i}`, [0, 2.78 + i * 0.3, -0.1], [
    ['Body', rbox([s, 0.07, s], [0, 0, 0], rot, 0.03)],
    ['Trim', mergeGeometries([0, 1, 2, 3].map((k) => {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      const d = s / 2 + 0.004;
      return box([s * 0.94, 0.022, 0.014], [Math.sin(a) * d, 0, Math.cos(a) * d], [0, a, 0]);
    }))],
  ]);
});

// hero products: they sit in the store and float out while scrolling
const product = {
  box: () => [['Body', rbox([0.34, 0.42, 0.14], [0, 0, 0], undefined, 0.025)], ['Trim', box([0.2, 0.025, 0.006], [0, -0.1, 0.073])], ['Chrome', cyl(0.07, 0.07, 0.01, [0, 0.07, 0.073], [Math.PI / 2, 0, 0], 20)]],
  cube: () => [['Chrome', rbox([0.27, 0.27, 0.27], [0, 0, 0], undefined, 0.04)], ['Trim', rbox([0.29, 0.05, 0.29], [0, 0, 0], undefined, 0.02)]],
  disc: () => [['Panel', cyl(0.19, 0.19, 0.045, [0, 0, 0], [Math.PI / 2, 0, 0], 32)], ['Trim', cyl(0.065, 0.065, 0.055, [0, 0, 0], [Math.PI / 2, 0, 0], 24)]],
  gem: () => {
    const g = new THREE.OctahedronGeometry(0.2, 0);
    return [['Trim', clean(g)]];
  },
};
[
  ['box', [-0.5, 0.86, -0.88]], ['cube', [0, 0.79, -0.88]], ['disc', [0.5, 0.84, -0.88]],
  ['gem', [-0.45, 1.31, -0.88]], ['box', [0.05, 1.32, -0.88]], ['cube', [0.5, 1.25, -0.88]],
  ['disc', [-0.3, 0.76, -0.1]], ['gem', [0.3, 0.77, -0.1]],
].forEach(([kind, pos], i) => node(`Product_${i}`, pos, product[kind]()));

// ---- export ---------------------------------------------------------------------
let triangles = 0;
let meshes = 0;
root.traverse((o) => {
  if (o.isMesh) {
    meshes++;
    triangles += o.geometry.index.count / 3;
  }
});
const glb = await new GLTFExporter().parseAsync(root, { binary: true });
mkdirSync('public/models', { recursive: true });
writeFileSync('public/models/craftora-store.glb', Buffer.from(glb));
console.log(`craftora-store.glb: ${(glb.byteLength / 1024).toFixed(0)} KB, ${meshes} meshes, ${triangles} triangles`);
