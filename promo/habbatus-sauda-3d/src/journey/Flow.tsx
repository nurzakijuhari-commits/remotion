import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Camera, Dust, Lights, SceneBg} from '../three/common';
import {easeInOutCubic, getSprite, lerp, rng} from '../three/lib';
import {FlowParticles, getRbcGeometry, Instances, makeTube, tissue} from './organic';

const VILLI = 900;

// Scene 4: glide low over a field of swaying villi while golden particles settle into them.
export const Villi3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const geo = useMemo(() => new THREE.CapsuleGeometry(0.13, 1.1, 8, 16), []);
	const mat = useMemo(() => tissue('#df7f86', THREE.FrontSide), []);
	const floorMat = useMemo(() => tissue('#b8505e', THREE.FrontSide), []);
	const villi = useMemo(() => {
		const r = rng(81);
		const out: {x: number; z: number; h: number; ph: number}[] = [];
		const side = 30;
		for (let i = 0; i < VILLI; i++) {
			const gx = i % side;
			const gz = Math.floor(i / side);
			out.push({x: (gx - side / 2) * 0.45 + (r() - 0.5) * 0.25, z: 4 - gz * 0.45 + (r() - 0.5) * 0.25, h: 0.8 + r() * 0.6, ph: r() * 6.3});
		}
		return out;
	}, []);
	const t = frame / duration;
	const camZ = lerp(6, -3, easeInOutCubic(t) * 0.5 + t * 0.5);
	return (
		<>
			<SceneBg color="#1c0812" fogNear={3} fogFar={13} />
			<Camera position={[Math.sin(frame * 0.015) * 0.6, 3.1, camZ]} target={[0, 0.2, camZ - 4.5]} fov={50} />
			<Lights />
			<pointLight position={[0, 3, camZ - 2]} intensity={16} distance={10} color="#ffd8b0" />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -2]} material={floorMat}>
				<planeGeometry args={[30, 30]} />
			</mesh>
			<Instances
				count={VILLI}
				geometry={geo}
				material={mat}
				place={(i, f) => {
					const v = villi[i];
					const sway = Math.sin(f * 0.05 + v.ph + v.x * 0.3) * 0.12;
					return {pos: [v.x, v.h * 0.6, v.z], rot: [sway, 0, Math.cos(f * 0.04 + v.ph) * 0.08], scale: [1, v.h, 1]};
				}}
			/>
			<Dust count={500} spread={[12, 3, 14]} center={[0, 2.2, -1]} size={0.07} drift={-0.0025} seed={13} />
		</>
	);
};

const VESSEL = new THREE.CatmullRomCurve3([
	new THREE.Vector3(0, 0, 10),
	new THREE.Vector3(0.6, 0.3, 0),
	new THREE.Vector3(-0.5, -0.2, -10),
	new THREE.Vector3(0.4, 0.4, -20),
	new THREE.Vector3(0, 0, -32),
]);

const RBC = 260;

// Scene 5: inside a blood vessel, red cells and glowing particles stream past.
export const Blood3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const tube = useMemo(() => makeTube(VESSEL, {radius: 2.4, rings: 0.6, ringDepth: 0.05, folds: 5, foldDepth: 0.04}), []);
	const wall = useMemo(() => tissue('#8e1f2c'), []);
	const rbcMat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#c4142a', roughness: 0.35, clearcoat: 0.6, sheen: 0.5, sheenColor: new THREE.Color('#ff6070')}), []);
	const cells = useMemo(() => {
		const r = rng(91);
		return Array.from({length: RBC}, () => ({u: r(), a: r() * 6.3, rr: 0.8 + r() * 1.2, rot: [r() * 6, r() * 6, r() * 6] as [number, number, number], sp: 0.8 + r() * 0.4}));
	}, []);
	const t = frame / duration;
	const u = lerp(0.05, 0.5, t);
	const cam = VESSEL.getPointAt(u);
	const look = VESSEL.getPointAt(u + 0.05);
	const c = new THREE.Vector3();
	return (
		<>
			<SceneBg color="#1a0308" fogNear={2} fogFar={14} />
			<Camera position={[cam.x + 0.4, cam.y + 0.2, cam.z]} target={[look.x, look.y, look.z]} roll={frame * 0.004} fov={60} />
			<Lights intensity={0.8} />
			<pointLight position={[cam.x, cam.y + 1, cam.z - 2]} intensity={22} distance={12} color="#ffb0a0" />
			<mesh geometry={tube} material={wall} />
			<Instances
				count={RBC}
				geometry={getRbcGeometry()}
				material={rbcMat}
				place={(i, f) => {
					const s = cells[i];
					const uu = (((s.u + (f * 0.0016 * s.sp)) % 1) + 1) % 1;
					VESSEL.getPointAt(uu, c);
					const a = s.a + f * 0.01;
					return {pos: [c.x + Math.cos(a) * s.rr, c.y + Math.sin(a) * s.rr, c.z], rot: [s.rot[0] + f * 0.02, s.rot[1] + f * 0.015, s.rot[2]], scale: 0.3};
				}}
			/>
			<FlowParticles curve={VESSEL} count={500} from={0} to={1} speed={0.0022} spread={1.9} color="#5ff2ff" size={0.13} map={getSprite()} seed={7} />
			<Dust count={150} spread={[4, 4, 30]} center={[cam.x, cam.y, cam.z - 12]} size={0.05} drift={0} opacity={0.4} />
		</>
	);
};
