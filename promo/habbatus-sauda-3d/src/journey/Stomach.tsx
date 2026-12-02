import React, {useLayoutEffect, useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {Camera, Dust, Lights, SceneBg, SeedField} from '../three/common';
import {clamp01, easeInOutCubic, easeOutCubic, getSeedGeometry, lerp, rng, seedMaterial} from '../three/lib';
import {tissue} from './organic';

const LIQUID_Y = -1.2;

const Chamber: React.FC = () => {
	const geo = useMemo(() => {
		const g = new THREE.SphereGeometry(9, 128, 96);
		const p = g.attributes.position as THREE.BufferAttribute;
		const v = new THREE.Vector3();
		for (let i = 0; i < p.count; i++) {
			v.fromBufferAttribute(p, i);
			const n = v.clone().normalize();
			// Rugae: long folds running around the chamber
			const fold = 0.06 * Math.sin(n.y * 22 + Math.sin(n.x * 4) * 2) + 0.03 * Math.sin(Math.atan2(n.z, n.x) * 9 + n.y * 6);
			v.multiplyScalar(1 - fold);
			p.setXYZ(i, v.x, v.y * 0.75, v.z);
		}
		g.computeVertexNormals();
		return g;
	}, []);
	const mat = useMemo(() => tissue('#b04656'), []);
	return <mesh geometry={geo} material={mat} />;
};

const Liquid: React.FC<{splashAt: number[]}> = ({splashAt}) => {
	const frame = useCurrentFrame();
	const geo = useMemo(() => new THREE.PlaneGeometry(22, 22, 140, 140).rotateX(-Math.PI / 2), []);
	const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
	useLayoutEffect(() => {
		const p = geo.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const x = base[i * 3];
			const z = base[i * 3 + 2];
			let y = 0.06 * Math.sin(x * 1.3 + frame * 0.08) + 0.05 * Math.sin(z * 1.7 - frame * 0.06);
			for (const s of splashAt) {
				const k = frame - s;
				if (k > 0 && k < 60) {
					const d = Math.hypot(x, z);
					y += 0.18 * Math.sin(d * 5 - k * 0.45) * Math.exp(-d * 0.6) * (1 - k / 60);
				}
			}
			p.setY(i, y);
		}
		p.needsUpdate = true;
		geo.computeVertexNormals();
	});
	return (
		<mesh geometry={geo} position={[0, LIQUID_Y, 0]}>
			<meshPhysicalMaterial color="#e0a62a" roughness={0.08} metalness={0.15} clearcoat={1} transparent opacity={0.9} emissive="#5a3000" emissiveIntensity={0.35} />
		</mesh>
	);
};

const SPLIT_AT = 0.55;

// Scene 3: seeds drop into golden digestive liquid; one seed splits open.
export const Stomach3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const seeds = useMemo(() => {
		const r = rng(71);
		return Array.from({length: 14}, (_, i) => ({x: (r() - 0.5) * 1.5, z: (r() - 0.5) * 1.5, start: i * 2.5, rot: [r() * 6, r() * 6, r() * 6] as [number, number, number]}));
	}, []);
	const splitStart = Math.round(duration * SPLIT_AT);
	const split = easeOutCubic(clamp01((frame - splitStart) / 25));
	const push = easeInOutCubic(clamp01((t - 0.3) / 0.35));
	// Two halves: vertices past the cut are flattened onto it, giving a flat inner face.
	const halves = useMemo(
		() =>
			[1, -1].map((sign) => {
				const g = getSeedGeometry().clone();
				const p = g.attributes.position as THREE.BufferAttribute;
				for (let i = 0; i < p.count; i++) if (p.getX(i) * sign < 0) p.setX(i, 0);
				g.computeVertexNormals();
				return g;
			}),
		[],
	);
	const mat = useMemo(seedMaterial, []);
	const inner = useMemo(() => new THREE.MeshStandardMaterial({color: '#e8c070', emissive: '#a06010', emissiveIntensity: 0.6, roughness: 0.5}), []);
	const hero = new THREE.Vector3(0.3, LIQUID_Y + 0.15 + Math.sin(frame * 0.08) * 0.03, 0.4);
	const camPos: [number, number, number] = [lerp(3.5, hero.x + 1.4, push), lerp(3.2, hero.y + 0.5, push), lerp(6, hero.z + 1.6, push)];
	return (
		<>
			<SceneBg color="#1a0610" fogNear={4} fogFar={20} />
			<Camera position={camPos} target={[lerp(0, hero.x, push), lerp(-0.6, hero.y, push), lerp(0, hero.z, push)]} fov={45} />
			<Lights />
			<pointLight position={[0, 2, 2]} intensity={20} distance={14} color="#ffd8a0" />
			<Chamber />
			<Liquid splashAt={seeds.map((s) => s.start + 30)} />
			<SeedField
				count={seeds.length}
				place={(i, f) => {
					const s = seeds[i];
					const k = f - s.start;
					if (k < 0) return null;
					const y = Math.max(LIQUID_Y - 0.1 - Math.max(0, k - 30) * 0.01, 5 - k * k * 0.0068);
					return {pos: [s.x, y, s.z], rot: [s.rot[0] + k * 0.05, s.rot[1], s.rot[2] + k * 0.03], scale: 0.2};
				}}
			/>
			{/* Hero seed, split into two halves along its length */}
			<group position={hero} rotation={[0.2, frame * 0.01, 0.3]} scale={0.38}>
				<group position={[split * 0.45, split * 0.15, 0]} rotation={[0, 0, -split * 0.5]}>
					<mesh geometry={halves[0]} material={mat} />
					<mesh position={[0.005, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.85, 0.4, 1]} material={inner} visible={split > 0}>
						<circleGeometry args={[1, 32]} />
					</mesh>
				</group>
				<group position={[-split * 0.45, split * 0.15, 0]} rotation={[0, 0, split * 0.5]}>
					<mesh geometry={halves[1]} material={mat} />
					<mesh position={[-0.005, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.85, 0.4, 1]} material={inner} visible={split > 0}>
						<circleGeometry args={[1, 32]} />
					</mesh>
				</group>
			</group>
			{split > 0 ? (
				<group position={[hero.x, hero.y + 0.05, hero.z]}>
					<Dust count={160} spread={[0.1 + split * 1.6, 0.1 + split * 1.2, 0.1 + split * 1.6]} center={[0, split * 0.4, 0]} size={0.06} seed={9} drift={0.002} opacity={1} />
				</group>
			) : null}
			<Dust count={200} spread={[12, 8, 12]} center={[0, 1.5, 0]} size={0.06} drift={0.001} opacity={0.6} />
		</>
	);
};
