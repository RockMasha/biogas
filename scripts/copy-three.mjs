// BioGrid UA: копіює Three.js у public/scene/vendor, щоб 3D-сцена працювала офлайн (без CDN).
// Запускається перед dev і build (npm run copy:three).
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vendor = resolve(root, 'public/scene/vendor');
const files = [
  ['node_modules/three/build/three.module.js', 'three.module.js'],
  ['node_modules/three/examples/jsm/controls/OrbitControls.js', 'OrbitControls.js'],
];

mkdirSync(vendor, { recursive: true });
for (const [from, to] of files) {
  copyFileSync(resolve(root, from), resolve(vendor, to));
}
console.log(`three: ${files.length} файли скопійовано в public/scene/vendor`);
