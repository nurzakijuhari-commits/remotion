import {useLoader} from '@react-three/fiber';
import React, {useMemo} from 'react';
import {staticFile} from 'remotion';
import * as THREE from 'three';
import {capsuleHalfGeometry} from './lib';

const R = 0.55;
const BODY_LEN = 1.3;
const CAP_LEN = 1.1;
const BODY_OPEN_Y = 0.6;
const CAP_CLOSED_Y = -0.2;

// Two-piece capsule. open = 0 closed, 1 = cap lifted off. fill = 0..1 contents level.
export const Capsule: React.FC<{
	open?: number;
	fill?: number;
	position?: [number, number, number];
	rotation?: [number, number, number];
	scale?: number;
	glow?: number;
}> = ({open = 0, fill = 1, position, rotation, scale = 1, glow = 0}) => {
	const bodyGeo = useMemo(() => capsuleHalfGeometry(R, BODY_LEN), []);
	const capGeo = useMemo(() => capsuleHalfGeometry(R * 1.06, CAP_LEN), []);
	const contentH = (BODY_LEN + R * 0.6) * Math.max(0.001, fill);
	const bottom = BODY_OPEN_Y - BODY_LEN - R * 0.6;
	return (
		<group position={position} rotation={rotation} scale={scale}>
			<mesh geometry={bodyGeo} position={[0, BODY_OPEN_Y, 0]} rotation={[Math.PI, 0, 0]} renderOrder={2}>
				<meshPhysicalMaterial
					color="#f0b050"
					transparent
					opacity={0.42}
					roughness={0.12}
					clearcoat={1}
					clearcoatRoughness={0.05}
					side={THREE.DoubleSide}
					depthWrite={false}
					emissive="#ffb040"
					emissiveIntensity={glow * 0.8}
				/>
			</mesh>
			{/* Ground black-seed contents seen through the translucent body */}
			<mesh position={[0, bottom + contentH / 2, 0]} renderOrder={1}>
				<cylinderGeometry args={[R * 0.9, R * 0.9, contentH, 32]} />
				<meshStandardMaterial color="#1c120c" roughness={0.9} />
			</mesh>
			<mesh position={[0, bottom, 0]} scale={[0.9, 0.55, 0.9]} renderOrder={1} visible={fill > 0.02}>
				<sphereGeometry args={[R, 24, 16]} />
				<meshStandardMaterial color="#1c120c" roughness={0.9} />
			</mesh>
			<mesh geometry={capGeo} position={[0, CAP_CLOSED_Y + open * 2.4, 0]} renderOrder={3}>
				<meshPhysicalMaterial
					color="#8a4a14"
					transparent
					opacity={0.88}
					roughness={0.15}
					clearcoat={1}
					clearcoatRoughness={0.05}
					side={THREE.DoubleSide}
					emissive="#ff9a2a"
					emissiveIntensity={glow * 0.6}
				/>
			</mesh>
		</group>
	);
};

// The real bottle photo wrapped on the front half of a cylinder, so it catches
// light and parallax like an object rather than a flat card.
export const Bottle: React.FC<{
	position?: [number, number, number];
	rotationY?: number;
	scale?: number;
	src?: string;
}> = ({position, rotationY = 0, scale = 1, src = 'bottle-hero.png'}) => {
	const tex = useLoader(THREE.TextureLoader, staticFile(src));
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	const H = 3;
	const W = (H * 389) / 715;
	const geo = useMemo(() => {
		const r = W / 2;
		const g = new THREE.CylinderGeometry(r, r, H, 96, 1, true, -Math.PI / 2, Math.PI);
		const pos = g.attributes.position as THREE.BufferAttribute;
		const uv = g.attributes.uv as THREE.BufferAttribute;
		for (let i = 0; i < pos.count; i++) {
			// Orthographic front projection of the photo onto the curved surface.
			uv.setX(i, 0.5 + pos.getX(i) / (2 * r));
		}
		uv.needsUpdate = true;
		return g;
	}, [W]);
	return (
		<group position={position} rotation={[0, rotationY, 0]} scale={scale}>
			<mesh geometry={geo}>
				<meshStandardMaterial map={tex} transparent alphaTest={0.4} roughness={0.32} metalness={0.05} side={THREE.FrontSide} />
			</mesh>
		</group>
	);
};
