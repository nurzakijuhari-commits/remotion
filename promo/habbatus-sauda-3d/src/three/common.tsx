import {useThree} from '@react-three/fiber';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {colors} from '../config';
import {getSeedGeometry, getSprite, rng, seedMaterial} from './lib';

// Studio reflections so glossy seeds, capsules and the bottle catch highlights.
const Environment: React.FC<{intensity: number}> = ({intensity}) => {
	const {gl, scene} = useThree();
	useLayoutEffect(() => {
		const pm = new THREE.PMREMGenerator(gl);
		const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environment = env;
		return () => {
			env.dispose();
			pm.dispose();
		};
	}, [gl, scene]);
	scene.environmentIntensity = intensity;
	return null;
};

export const Lights: React.FC<{intensity?: number}> = ({intensity = 1}) => (
	<>
		<Environment intensity={0.55 * intensity} />
		<ambientLight intensity={0.25 * intensity} color="#9fb4ff" />
		<directionalLight position={[4, 6, 5]} intensity={2.6 * intensity} color="#ffe2b0" />
		<directionalLight position={[-5, 2, -4]} intensity={2.2 * intensity} color={colors.sky} />
		<pointLight position={[0, -3, 3]} intensity={6 * intensity} distance={12} color={colors.gold} />
	</>
);

export const Camera: React.FC<{
	position: [number, number, number];
	target?: [number, number, number];
	fov?: number;
	roll?: number;
	up?: [number, number, number];
}> = ({position, target = [0, 0, 0], fov = 40, roll = 0, up}) => {
	const {camera} = useThree();
	useLayoutEffect(() => {
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.set(...position);
		if (up) cam.up.set(...up);
		else cam.up.set(Math.sin(roll), Math.cos(roll), 0);
		cam.lookAt(...target);
		if (cam.fov !== fov) {
			cam.fov = fov;
			cam.updateProjectionMatrix();
		}
	});
	return null;
};

export const SceneBg: React.FC<{color?: string; fogNear?: number; fogFar?: number}> = ({
	color = colors.bg,
	fogNear = 6,
	fogFar = 22,
}) => (
	<>
		<color attach="background" args={[color]} />
		<fog attach="fog" args={[color, fogNear, fogFar]} />
	</>
);

export interface SeedState {
	pos: [number, number, number];
	rot: [number, number, number];
	scale: number;
}

// Many seeds, positions computed per frame by `place(i, frame)`.
export const SeedField: React.FC<{count: number; place: (i: number, frame: number) => SeedState | null}> = ({count, place}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const frame = useCurrentFrame();
	const geo = useMemo(getSeedGeometry, []);
	const mat = useMemo(seedMaterial, []);
	const m = useMemo(() => new THREE.Matrix4(), []);
	const q = useMemo(() => new THREE.Quaternion(), []);
	const e = useMemo(() => new THREE.Euler(), []);
	const s = useMemo(() => new THREE.Vector3(), []);
	const p = useMemo(() => new THREE.Vector3(), []);
	useLayoutEffect(() => {
		const mesh = ref.current;
		if (!mesh) return;
		for (let i = 0; i < count; i++) {
			const st = place(i, frame);
			if (!st) {
				m.makeScale(0, 0, 0);
			} else {
				e.set(...st.rot);
				q.setFromEuler(e);
				s.setScalar(st.scale);
				p.set(...st.pos);
				m.compose(p, q, s);
			}
			mesh.setMatrixAt(i, m);
		}
		mesh.instanceMatrix.needsUpdate = true;
	});
	return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
};

// Drifting golden dust / bokeh.
export const Dust: React.FC<{count?: number; spread?: [number, number, number]; center?: [number, number, number]; size?: number; seed?: number; drift?: number; color?: string; opacity?: number}> = ({
	count = 400,
	spread = [8, 14, 10],
	center = [0, 0, 0],
	size = 0.08,
	seed = 7,
	drift = 0.01,
	color = colors.gold,
	opacity = 0.9,
}) => {
	const frame = useCurrentFrame();
	const base = useMemo(() => {
		const r = rng(seed);
		return Array.from({length: count}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r() * Math.PI * 2, 0.5 + r()]);
	}, [count, seed]);
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
		return g;
	}, [count]);
	useLayoutEffect(() => {
		const a = geo.attributes.position as THREE.BufferAttribute;
		base.forEach(([x, y, z, ph, sp], i) => {
			const yy = ((((y + frame * drift * sp) % 1) + 1.5) % 1) - 0.5;
			a.setXYZ(
				i,
				center[0] + x * spread[0] + 0.15 * Math.sin(frame * 0.03 * sp + ph),
				center[1] + yy * spread[1],
				center[2] + z * spread[2],
			);
		});
		a.needsUpdate = true;
	});
	return (
		<points geometry={geo} frustumCulled={false}>
			<pointsMaterial
				size={size}
				map={getSprite()}
				color={color}
				transparent
				opacity={opacity}
				depthWrite={false}
				blending={THREE.AdditiveBlending}
				sizeAttenuation
			/>
		</points>
	);
};
