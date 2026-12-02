import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {colors} from '../config';
import {Camera, Dust, Lights, SceneBg} from '../three/common';
import {Bottle} from '../three/objects';
import {easeInOutCubic, easeOutBack, easeOutCubic, lerp} from '../three/lib';

type V = [number, number, number];
// [kind, position, rotation, scale]
const PARTS: ['s' | 'c', V, V, V][] = [
	['s', [0, 3.15, 0], [0, 0, 0], [0.42, 0.5, 0.45]], // head
	['c', [0, 2.55, 0], [0, 0, 0], [0.16, 0.25, 0.16]], // neck
	['c', [0, 1.65, 0], [0, 0, 0], [0.78, 0.75, 0.42]], // chest
	['c', [0, 0.65, 0], [0, 0, 0], [0.62, 0.45, 0.36]], // hips
	['c', [-0.98, 1.75, 0], [0, 0, -0.18], [0.2, 0.62, 0.2]], // upper arms
	['c', [0.98, 1.75, 0], [0, 0, 0.18], [0.2, 0.62, 0.2]],
	['c', [-1.2, 0.6, 0.05], [0, 0, -0.08], [0.17, 0.6, 0.17]], // forearms
	['c', [1.2, 0.6, 0.05], [0, 0, 0.08], [0.17, 0.6, 0.17]],
	['c', [-0.35, -0.75, 0], [0, 0, -0.03], [0.26, 0.85, 0.26]], // thighs
	['c', [0.35, -0.75, 0], [0, 0, 0.03], [0.26, 0.85, 0.26]],
	['c', [-0.38, -2.4, 0], [0, 0, 0], [0.2, 0.8, 0.2]], // shins
	['c', [0.38, -2.4, 0], [0, 0, 0], [0.2, 0.8, 0.2]],
];

// A calm, translucent hologram figure. No organs light up: the glow is
// even across the body so it implies wellbeing, not an effect on an organ.
const Hologram: React.FC<{glow: number}> = ({glow}) => {
	const sphere = useMemo(() => new THREE.SphereGeometry(1, 40, 28), []);
	const capsule = useMemo(() => new THREE.CapsuleGeometry(1, 1, 12, 24), []);
	const fill = useMemo(
		() => new THREE.MeshPhysicalMaterial({color: '#5ac8ff', transparent: true, opacity: 0.14, emissive: '#2a7cff', emissiveIntensity: 0.9, blending: THREE.AdditiveBlending, roughness: 0.2, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide}),
		[],
	);
	const wire = useMemo(() => new THREE.MeshBasicMaterial({color: '#8fe0ff', wireframe: true, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false}), []);
	fill.emissiveIntensity = 0.7 + glow * 0.5;
	return (
		<group>
			{PARTS.map(([k, p, r, s], i) => (
				<group key={i} position={p} rotation={r}>
					<mesh geometry={k === 's' ? sphere : capsule} material={fill} scale={k === 's' ? s : [s[0], s[1] / 1.5, s[2]]} />
					<mesh geometry={k === 's' ? sphere : capsule} material={wire} scale={k === 's' ? s : [s[0], s[1] / 1.5, s[2]]} />
				</group>
			))}
		</group>
	);
};

// Scene 7: hologram figure on a slow orbit with golden motes rising around it.
export const Lifestyle3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const orbit = lerp(-0.6, 0.6, easeInOutCubic(t));
	const ringY = lerp(-3.2, 3.6, (frame % 60) / 60);
	return (
		<>
			<SceneBg color="#06122e" fogNear={9} fogFar={24} />
			<Camera position={[Math.sin(orbit) * 9.5, lerp(1.5, 0.6, t), Math.cos(orbit) * 9.5]} target={[0, 0.5, 0]} fov={42} />
			<Lights />
			<group scale={0.92} position={[0, 0.3, 0]}>
				<Hologram glow={easeOutCubic(t)} />
				<mesh position={[0, ringY, 0]} rotation={[Math.PI / 2, 0, 0]}>
					<torusGeometry args={[1.5, 0.015, 8, 96]} />
					<meshBasicMaterial color={colors.gold} transparent opacity={0.55} />
				</mesh>
			</group>
			<mesh position={[0, -3.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
				<ringGeometry args={[1.6, 1.7, 96]} />
				<meshBasicMaterial color="#5ac8ff" transparent opacity={0.5} />
			</mesh>
			<Dust count={380} spread={[5, 8, 5]} center={[0, 0.5, 0]} size={0.07} drift={0.004} seed={23} />
			<Dust count={200} spread={[14, 12, 8]} center={[0, 0, -5]} size={0.06} drift={0.001} color="#7fe8ff" seed={29} opacity={0.5} />
		</>
	);
};

// Scene 8: the bottle, soft product mention.
export const Product3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const pop = easeOutBack(frame / 20);
	return (
		<>
			<SceneBg fogNear={7} fogFar={20} />
			<Camera position={[lerp(-0.8, 0.8, t), 0.9, 8.8]} target={[0, 0.2, 0]} />
			<Lights />
			<Bottle position={[0, 1.35, 0]} scale={0.85 * (0.5 + 0.5 * pop)} rotationY={lerp(-0.5, 0.25, easeOutCubic(frame / 40))} />
			<Dust count={300} spread={[10, 12, 10]} center={[0, 0.5, -3]} size={0.07} drift={0.0015} />
		</>
	);
};
