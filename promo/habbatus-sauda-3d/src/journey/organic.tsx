import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';

// Wet, glossy tissue (stylised, not photoreal).
export const tissue = (color = '#c4505c', side: THREE.Side = THREE.BackSide) =>
	new THREE.MeshPhysicalMaterial({
		color,
		roughness: 0.32,
		clearcoat: 1,
		clearcoatRoughness: 0.08,
		sheen: 0.6,
		sheenColor: new THREE.Color('#ffb0b8'),
		side,
	});

// A tube along `curve` whose inner wall has rings (esophagus/vessel) and soft folds.
export const makeTube = (
	curve: THREE.Curve<THREE.Vector3>,
	{radius, segments = 500, radial = 64, rings = 2.2, ringDepth = 0.12, folds = 6, foldDepth = 0.1}: {
		radius: number;
		segments?: number;
		radial?: number;
		rings?: number;
		ringDepth?: number;
		folds?: number;
		foldDepth?: number;
	},
) => {
	const g = new THREE.TubeGeometry(curve, segments, radius, radial, false);
	const pos = g.attributes.position as THREE.BufferAttribute;
	const len = curve.getLength();
	const c = new THREE.Vector3();
	const v = new THREE.Vector3();
	for (let i = 0; i <= segments; i++) {
		const u = i / segments;
		curve.getPointAt(u, c);
		for (let j = 0; j <= radial; j++) {
			const k = i * (radial + 1) + j;
			v.fromBufferAttribute(pos, k).sub(c);
			const a = (j / radial) * Math.PI * 2;
			const inward =
				ringDepth * Math.max(0, Math.sin(u * len * rings)) ** 2 +
				foldDepth * Math.sin(a * folds + u * 40) * Math.sin(u * len * 0.7 + a * 2) +
				0.03 * Math.sin(a * 23 + u * 300);
			v.multiplyScalar(1 - inward);
			pos.setXYZ(k, c.x + v.x, c.y + v.y, c.z + v.z);
		}
	}
	g.computeVertexNormals();
	return g;
};

export const EnableClipping: React.FC = () => {
	const {gl} = useThree();
	gl.localClippingEnabled = true;
	return null;
};

// Biconcave red blood cell.
let rbc: THREE.BufferGeometry | null = null;
export const getRbcGeometry = () => {
	if (rbc) return rbc;
	const pts: THREE.Vector2[] = [];
	const n = 24;
	for (let i = 0; i <= n; i++) {
		const t = i / n;
		const r = Math.sin((t * Math.PI) / 2);
		const th = 0.12 + 0.28 * r * r * (1 - r * r) * 4;
		pts.push(new THREE.Vector2(r, th * 0.5 * (1 - (i === n ? 1 : 0))));
	}
	for (let i = n; i >= 0; i--) {
		const t = i / n;
		const r = Math.sin((t * Math.PI) / 2);
		const th = 0.12 + 0.28 * r * r * (1 - r * r) * 4;
		pts.push(new THREE.Vector2(r, -th * 0.5 * (1 - (i === n ? 1 : 0))));
	}
	rbc = new THREE.LatheGeometry(pts, 32);
	rbc.computeVertexNormals();
	return rbc;
};

export interface InstState {
	pos: [number, number, number];
	rot: [number, number, number];
	scale: number | [number, number, number];
}

// Generic instanced mesh, placed per frame.
export const Instances: React.FC<{
	count: number;
	geometry: THREE.BufferGeometry;
	material: THREE.Material;
	place: (i: number, frame: number) => InstState | null;
}> = ({count, geometry, material, place}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const frame = useCurrentFrame();
	const tmp = useMemo(() => ({m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), s: new THREE.Vector3(), p: new THREE.Vector3()}), []);
	useLayoutEffect(() => {
		const mesh = ref.current;
		if (!mesh) return;
		const {m, q, e, s, p} = tmp;
		for (let i = 0; i < count; i++) {
			const st = place(i, frame);
			if (!st) m.makeScale(0, 0, 0);
			else {
				e.set(...st.rot);
				q.setFromEuler(e);
				if (typeof st.scale === 'number') s.setScalar(st.scale);
				else s.set(...st.scale);
				p.set(...st.pos);
				m.compose(p, q, s);
			}
			mesh.setMatrixAt(i, m);
		}
		mesh.instanceMatrix.needsUpdate = true;
	});
	return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
};

// Glowing particles flowing along a curve.
export const FlowParticles: React.FC<{
	curve: THREE.Curve<THREE.Vector3>;
	count: number;
	from: number;
	to: number;
	speed: number;
	spread: number;
	color: string;
	size: number;
	seed?: number;
	map: THREE.Texture;
}> = ({curve, count, from, to, speed, spread, color, size, seed = 1, map}) => {
	const frame = useCurrentFrame();
	const base = useMemo(() => {
		let s = seed;
		const r = () => {
			s = (s * 16807) % 2147483647;
			return s / 2147483647;
		};
		return Array.from({length: count}, () => [r(), r() * Math.PI * 2, Math.sqrt(r())]);
	}, [count, seed]);
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
		return g;
	}, [count]);
	const tmp = useMemo(() => ({c: new THREE.Vector3(), tan: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3(), ref: new THREE.Vector3(0, 1, 0)}), []);
	useLayoutEffect(() => {
		const a = geo.attributes.position as THREE.BufferAttribute;
		const {c, tan, n, b, ref} = tmp;
		base.forEach(([u0, ang, rr], i) => {
			const u = Math.min(1, Math.max(0, from + ((((u0 + frame * speed) % 1) + 1) % 1) * (to - from)));
			curve.getPointAt(u, c);
			curve.getTangentAt(u, tan);
			ref.set(0, 1, 0);
			if (Math.abs(tan.y) > 0.9) ref.set(1, 0, 0);
			n.crossVectors(tan, ref).normalize();
			b.crossVectors(tan, n).normalize();
			const ang2 = ang + frame * 0.02;
			const k1 = Math.cos(ang2) * rr * spread;
			const k2 = Math.sin(ang2) * rr * spread;
			a.setXYZ(i, c.x + n.x * k1 + b.x * k2, c.y + n.y * k1 + b.y * k2, c.z + n.z * k1 + b.z * k2);
		});
		a.needsUpdate = true;
	});
	return (
		<points geometry={geo} frustumCulled={false}>
			<pointsMaterial size={size} map={map} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
		</points>
	);
};
