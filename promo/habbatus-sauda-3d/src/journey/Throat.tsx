import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {colors} from '../config';
import {Camera, Dust, Lights, SceneBg, SeedField} from '../three/common';
import {easeInCubic, easeInOutCubic, lerp, rng} from '../three/lib';
import {makeTube, tissue} from './organic';

const PATH = new THREE.CatmullRomCurve3([
	new THREE.Vector3(0, 0, 0),
	new THREE.Vector3(0, -6, 0.6),
	new THREE.Vector3(0.9, -12, -0.4),
	new THREE.Vector3(-0.6, -18, 0.5),
	new THREE.Vector3(0.3, -24, -0.3),
	new THREE.Vector3(0, -32, 0),
]);

const Throat: React.FC = () => {
	const tube = useMemo(() => makeTube(PATH, {radius: 1.3, rings: 2.4, ringDepth: 0.16, folds: 7, foldDepth: 0.09}), []);
	const wall = useMemo(() => tissue('#b9475a'), []);
	// Soft tissue surface around the opening, like looking down a throat.
	const rim = useMemo(() => {
		const g = new THREE.RingGeometry(1.3, 14, 96, 24);
		const p = g.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i);
			const y = p.getY(i);
			const d = Math.hypot(x, y);
			const a = Math.atan2(y, x);
			const z = 0.9 * Math.exp(-((d - 2.2) ** 2) / 1.2) + 0.25 * Math.sin(a * 5 + d) * Math.min(1, (d - 1.3) / 2) + 0.4 * Math.sin(d * 1.3);
			p.setZ(i, z);
		}
		g.computeVertexNormals();
		return g;
	}, []);
	const rimMat = useMemo(() => tissue('#c95a66', THREE.FrontSide), []);
	return (
		<>
			<mesh geometry={tube} material={wall} />
			<mesh geometry={rim} material={rimMat} rotation={[-Math.PI / 2, 0, 0]} />
		</>
	);
};

const SEEDS = 18;

// Scene 1: seeds and a golden oil drop fall towards the opening, camera follows them in.
export const Mouth3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const seeds = useMemo(() => {
		const r = rng(61);
		return Array.from({length: SEEDS}, () => ({
			x: (r() - 0.5) * 1.6,
			z: (r() - 0.5) * 1.6,
			start: r() * 40,
			rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
			scale: 0.16 + r() * 0.05,
		}));
	}, []);
	const t = frame / duration;
	const dive = easeInCubic(Math.max(0, (t - 0.55) / 0.45));
	const camY = lerp(6.5, 3.2, easeInOutCubic(Math.min(1, t / 0.6))) - dive * 6;
	const u = Math.max(0, -camY / PATH.getLength());
	const tgt = PATH.getPointAt(Math.min(1, u + 0.08));
	return (
		<>
			<SceneBg color="#1a0610" fogNear={4} fogFar={16} />
			<Camera position={[Math.sin(frame * 0.02) * 0.4 * (1 - dive), camY, lerp(2.4, 0, Math.max(dive, easeInOutCubic(t)))]} target={[tgt.x, Math.min(tgt.y, camY - 3), tgt.z]} up={[0, 0, -1]} fov={50} />
			<Lights />
			<pointLight position={[0, camY - 1, 0.5]} intensity={18} distance={9} color="#ffd2b0" />
			<Throat />
			<SeedField
				count={SEEDS}
				place={(i, f) => {
					const s = seeds[i];
					const k = f - s.start;
					if (k < 0) return null;
					const y = 7 - k * 0.11 - k * k * 0.0016;
					if (y < -10) return null;
					return {pos: [s.x * Math.max(0.2, Math.min(1, (y + 1) / 5)), y, s.z * Math.max(0.2, Math.min(1, (y + 1) / 5))], rot: [s.rot[0] + k * 0.06, s.rot[1] + k * 0.04, s.rot[2]], scale: s.scale};
				}}
			/>
			<mesh position={[0.25, 7.4 - frame * 0.12, 0.2]} scale={[0.22, 0.3, 0.22]}>
				<sphereGeometry args={[1, 32, 24]} />
				<meshPhysicalMaterial color={colors.gold} transmission={0} roughness={0.05} clearcoat={1} emissive="#a86a00" emissiveIntensity={0.4} />
			</mesh>
			<Dust count={160} spread={[6, 10, 6]} center={[0, 3, 0]} size={0.06} drift={0.0012} />
		</>
	);
};

// Scene 2: fly down the esophagus behind a tumbling seed.
export const Esophagus3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const L = PATH.getLength();
	const t = frame / duration;
	const u = lerp(0.12, 0.82, easeInOutCubic(t) * 0.6 + t * 0.4);
	const cam = PATH.getPointAt(u);
	const look = PATH.getPointAt(Math.min(1, u + 0.06));
	const seedP = PATH.getPointAt(Math.min(1, u + 2.2 / L));
	const peristalsis = Math.sin(frame * 0.25) * 0.05;
	return (
		<>
			<SceneBg color="#14040b" fogNear={2} fogFar={11} />
			<Camera position={[cam.x, cam.y, cam.z]} target={[look.x, look.y, look.z]} up={[Math.sin(frame * 0.01), 0, -Math.cos(frame * 0.01)]} fov={62} />
			<Lights intensity={0.8} />
			<pointLight position={[cam.x, cam.y - 0.3, cam.z]} intensity={20} distance={10} color="#ffcfb0" />
			<group scale={[1 + peristalsis, 1, 1 + peristalsis]}>
				<Throat />
			</group>
			<SeedField count={1} place={(_, f) => ({pos: [seedP.x, seedP.y, seedP.z], rot: [f * 0.07, f * 0.05, 0.4], scale: 0.32})} />
			<Dust count={200} spread={[2, 30, 2]} center={[cam.x, cam.y - 8, cam.z]} size={0.05} drift={0.0004} />
		</>
	);
};
