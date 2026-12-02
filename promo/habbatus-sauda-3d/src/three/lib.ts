import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Deterministic random (renders must be identical on every frame/worker).
export const rng = (seed: number) => () => {
	seed |= 0;
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;
export const easeInOutCubic = (t: number) => {
	const x = clamp01(t);
	return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
};
export const easeInCubic = (t: number) => clamp01(t) ** 3;
export const easeOutBack = (t: number) => {
	const x = clamp01(t);
	const c1 = 1.70158;
	const c3 = c1 + 1;
	return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
};

// A Nigella sativa seed: small, angular, tapered teardrop with a wrinkled skin.
let seedGeo: THREE.BufferGeometry | null = null;
export const getSeedGeometry = () => {
	if (seedGeo) return seedGeo;
	const ico = new THREE.IcosahedronGeometry(1, 5);
	ico.deleteAttribute('normal');
	ico.deleteAttribute('uv');
	const g = mergeVertices(ico);
	const p = g.attributes.position as THREE.BufferAttribute;
	const v = new THREE.Vector3();
	for (let i = 0; i < p.count; i++) {
		v.fromBufferAttribute(p, i).normalize();
		const wrinkle =
			0.06 * Math.sin(9 * v.x + 1.3) * Math.sin(11 * v.y + 0.7) * Math.sin(8 * v.z + 2.1) +
			0.03 * Math.sin(23 * v.x + 17 * v.z) +
			0.025 * Math.sin(29 * v.y - 13 * v.x);
		// Three blunt ridges make the angular, triangular cross-section.
		const ang = Math.atan2(v.y, v.x);
		const ridge = 0.12 * Math.cos(3 * ang) * (1 - Math.abs(v.z));
		const r = 1 + wrinkle + ridge;
		v.multiplyScalar(r);
		const taper = 1 - 0.55 * Math.max(0, v.z);
		v.x *= 0.55 * taper;
		v.y *= 0.45 * taper;
		v.z *= 1.0;
		p.setXYZ(i, v.x, v.y, v.z);
	}
	g.computeVertexNormals();
	seedGeo = g;
	return g;
};

export const seedMaterial = () =>
	new THREE.MeshStandardMaterial({color: '#0d0d0f', roughness: 0.38, metalness: 0.15});

// One half of a two-piece capsule, open at y=0, rounded end at +y.
export const capsuleHalfGeometry = (radius: number, length: number, segments = 48) => {
	const pts: THREE.Vector2[] = [];
	const arc = 16;
	pts.push(new THREE.Vector2(radius, 0));
	pts.push(new THREE.Vector2(radius, length));
	for (let i = 1; i <= arc; i++) {
		const a = (i / arc) * (Math.PI / 2);
		pts.push(new THREE.Vector2(Math.cos(a) * radius, length + Math.sin(a) * radius));
	}
	return new THREE.LatheGeometry(pts, segments);
};

// Soft round sprite for glowing particles.
let sprite: THREE.Texture | null = null;
export const getSprite = () => {
	if (sprite) return sprite;
	const c = document.createElement('canvas');
	c.width = c.height = 64;
	const ctx = c.getContext('2d')!;
	const grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
	grd.addColorStop(0, 'rgba(255,255,255,1)');
	grd.addColorStop(0.25, 'rgba(255,240,200,0.8)');
	grd.addColorStop(1, 'rgba(255,200,80,0)');
	ctx.fillStyle = grd;
	ctx.fillRect(0, 0, 64, 64);
	sprite = new THREE.CanvasTexture(c);
	return sprite;
};
