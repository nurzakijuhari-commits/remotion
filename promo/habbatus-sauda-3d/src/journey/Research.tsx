import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Camera, Dust, Lights, SceneBg} from '../three/common';
import {easeInOutCubic, easeOutBack, lerp, rng} from '../three/lib';

type V = [number, number, number];
interface Atom {
	p: V;
	el: 'C' | 'O' | 'H';
}

// Thymoquinone (2-isopropyl-5-methyl-1,4-benzoquinone), approximate 3D layout.
const buildThymoquinone = () => {
	const atoms: Atom[] = [];
	const bonds: [number, number, number][] = []; // a, b, order
	const add = (p: V, el: Atom['el']) => atoms.push({p, el}) - 1;
	const ring: number[] = [];
	for (let k = 0; k < 6; k++) {
		const a = (k * Math.PI) / 3 + Math.PI / 2;
		ring.push(add([Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0], 'C'));
	}
	// ring bonds: C2=C3 and C5=C6 double (quinone)
	const order = [1, 2, 1, 1, 2, 1];
	for (let k = 0; k < 6; k++) bonds.push([ring[k], ring[(k + 1) % 6], order[k]]);
	const out = (k: number, d: number): V => {
		const a = (k * Math.PI) / 3 + Math.PI / 2;
		return [Math.cos(a) * (1.4 + d), Math.sin(a) * (1.4 + d), 0];
	};
	const methyl = (parent: number, at: V, dir: V) => {
		const c = add(at, 'C');
		bonds.push([parent, c, 1]);
		const d = new THREE.Vector3(...dir).normalize();
		const perp = new THREE.Vector3(0, 0, 1).cross(d).normalize();
		for (let h = 0; h < 3; h++) {
			const q = new THREE.Quaternion().setFromAxisAngle(d, (h * 2 * Math.PI) / 3);
			const off = perp.clone().applyQuaternion(q).multiplyScalar(0.95).add(d.clone().multiplyScalar(0.35));
			const hi = add([at[0] + off.x, at[1] + off.y, at[2] + off.z], 'H');
			bonds.push([c, hi, 1]);
		}
		return c;
	};
	// C1 and C4 carbonyl oxygens
	bonds.push([ring[0], add(out(0, 1.22), 'O'), 2]);
	bonds.push([ring[3], add(out(3, 1.22), 'O'), 2]);
	// C3, C6 hydrogens
	bonds.push([ring[2], add(out(2, 1.0), 'H'), 1]);
	bonds.push([ring[5], add(out(5, 1.0), 'H'), 1]);
	// C5 methyl
	const m5 = out(4, 1.5);
	methyl(ring[4], m5, out(4, 1));
	// C2 isopropyl: CH with two methyls
	const chp = out(1, 1.5);
	const ch = add(chp, 'C');
	bonds.push([ring[1], ch, 1]);
	const dir = new THREE.Vector3(...out(1, 1)).normalize();
	bonds.push([ch, add([chp[0] - dir.y * 0.2, chp[1] + dir.x * 0.2, chp[2] - 1.0], 'H'), 1]);
	for (const s of [1, -1]) {
		const side = new THREE.Vector3(-dir.y, dir.x, 0).multiplyScalar(s * 1.2).add(dir.clone().multiplyScalar(0.8)).add(new THREE.Vector3(0, 0, 0.5));
		methyl(ch, [chp[0] + side.x, chp[1] + side.y, chp[2] + side.z], [side.x, side.y, side.z]);
	}
	return {atoms, bonds};
};

const COLORS = {C: '#3b4150', O: '#ff3b4a', H: '#eef2f8'};
const RADIUS = {C: 0.42, O: 0.42, H: 0.26};

export const Molecule: React.FC<{position?: V; rotation?: V; scale?: number; reveal?: number}> = ({position, rotation, scale = 1, reveal = 1}) => {
	const {atoms, bonds} = useMemo(buildThymoquinone, []);
	const mats = useMemo(
		() => Object.fromEntries((['C', 'O', 'H'] as const).map((e) => [e, new THREE.MeshPhysicalMaterial({color: COLORS[e], roughness: 0.18, clearcoat: 1, emissive: e === 'O' ? '#400008' : '#000000'})])),
		[],
	);
	const bondMat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#b8c4d8', roughness: 0.3, clearcoat: 0.6}), []);
	const sphere = useMemo(() => new THREE.SphereGeometry(1, 32, 24), []);
	const cyl = useMemo(() => new THREE.CylinderGeometry(0.08, 0.08, 1, 12), []);
	const up = new THREE.Vector3(0, 1, 0);
	return (
		<group position={position} rotation={rotation} scale={scale}>
			{atoms.map((a, i) => {
				const s = easeOutBack(Math.min(1, Math.max(0, reveal * atoms.length * 1.3 - i) / 2));
				return <mesh key={i} geometry={sphere} material={mats[a.el]} position={a.p} scale={RADIUS[a.el] * s} />;
			})}
			{bonds.map(([ia, ib, ord], i) => {
				const A = new THREE.Vector3(...atoms[ia].p);
				const B = new THREE.Vector3(...atoms[ib].p);
				const mid = A.clone().add(B).multiplyScalar(0.5);
				const d = B.clone().sub(A);
				const q = new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize());
				const vis = reveal * atoms.length * 1.3 > Math.max(ia, ib) + 1;
				const side = new THREE.Vector3(0, 0, 1).cross(d).normalize().multiplyScalar(0.12);
				const offs = ord === 2 ? [side, side.clone().negate()] : [new THREE.Vector3()];
				return offs.map((o, k) => <mesh key={`${i}-${k}`} geometry={cyl} material={bondMat} position={mid.clone().add(o)} quaternion={q} scale={[1, d.length(), 1]} visible={vis} />);
			})}
		</group>
	);
};

// Journal pages: grey text bars drawn on a canvas.
const pageTexture = (seed: number) => {
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 340;
	const ctx = c.getContext('2d')!;
	ctx.fillStyle = '#f4f6fb';
	ctx.fillRect(0, 0, 256, 340);
	const r = rng(seed);
	ctx.fillStyle = '#1f3fe0';
	ctx.fillRect(20, 22, 150, 12);
	ctx.fillStyle = '#9aa3b5';
	for (let y = 50; y < 320; y += 14) {
		if (r() < 0.12) {
			y += 10;
			continue;
		}
		ctx.fillRect(20, y, 216 * (0.55 + r() * 0.45), 6);
	}
	return new THREE.CanvasTexture(c);
};

// Scene 6: thymoquinone molecule assembles above a petri dish, research pages float behind.
export const Research3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const pages = useMemo(() => {
		const r = rng(101);
		return Array.from({length: 7}, (_, i) => ({tex: pageTexture(i + 3), x: (r() - 0.5) * 9, y: (r() - 0.2) * 6, z: -4 - r() * 4, rot: (r() - 0.5) * 0.6, ph: r() * 6}));
	}, []);
	const orbit = lerp(-0.5, 0.5, easeInOutCubic(t));
	return (
		<>
			<SceneBg color="#071433" fogNear={8} fogFar={22} />
			<Camera position={[Math.sin(orbit) * 10, lerp(2.2, 1.2, t), Math.cos(orbit) * 10]} target={[0, 0.6, 0]} fov={42} />
			<Lights />
			<directionalLight position={[0, 5, 3]} intensity={2} />
			<Molecule position={[0, 1.4, 0]} rotation={[0.4 + frame * 0.004, frame * 0.012, 0.2]} scale={0.62} reveal={Math.min(1, frame / 40)} />
			{/* Petri dish */}
			<group position={[0, -1.6, 0]}>
				<mesh>
					<cylinderGeometry args={[2.6, 2.6, 0.35, 64, 1, true]} />
					<meshPhysicalMaterial color="#cfe8ff" transparent opacity={0.28} roughness={0.05} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
				</mesh>
				<mesh position={[0, -0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
					<circleGeometry args={[2.6, 64]} />
					<meshPhysicalMaterial color="#9fd0ff" transparent opacity={0.35} roughness={0.1} clearcoat={1} />
				</mesh>
				<Dust count={120} spread={[3.6, 0.2, 3.6]} center={[0, -0.05, 0]} size={0.06} drift={0} color="#6ff0ff" seed={17} />
			</group>
			{pages.map((p, i) => (
				<mesh key={i} position={[p.x, p.y + Math.sin(frame * 0.03 + p.ph) * 0.2, p.z]} rotation={[0, p.rot, p.rot * 0.3]}>
					<planeGeometry args={[1.9, 2.5]} />
					<meshStandardMaterial map={p.tex} transparent opacity={0.55} />
				</mesh>
			))}
			<Dust count={300} spread={[10, 10, 8]} center={[0, 1, -2]} size={0.07} drift={0.001} color="#7fe8ff" seed={19} />
		</>
	);
};
