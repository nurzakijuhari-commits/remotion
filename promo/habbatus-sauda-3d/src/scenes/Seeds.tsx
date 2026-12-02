import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera, Dust, Lights, SceneBg, SeedField} from '../three/common';
import {easeInOutCubic, lerp, rng} from '../three/lib';

const N = 900;

// Fly-through: the camera travels down a tunnel of slowly tumbling seeds.
export const Seeds3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const seeds = useMemo(() => {
		const r = rng(21);
		return Array.from({length: N}, () => {
			const a = r() * Math.PI * 2;
			const rad = 0.9 + r() * 3.2;
			return {
				a,
				rad,
				z: 12 - r() * 60,
				rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
				spin: (r() - 0.5) * 0.08,
				scale: 0.16 + r() * 0.16,
			};
		});
	}, []);
	const t = frame / duration;
	const camZ = lerp(10, -34, easeInOutCubic(t) * 0.7 + t * 0.3);
	const roll = frame * 0.006;
	return (
		<>
			<SceneBg fogNear={3} fogFar={18} />
			<Camera position={[Math.sin(frame * 0.02) * 0.3, Math.cos(frame * 0.017) * 0.25, camZ]} target={[0, 0, camZ - 10]} roll={roll} fov={55} />
			<Lights />
			<pointLight position={[0, 0, camZ - 2]} intensity={8} distance={10} color="#ffd38a" />
			<SeedField
				count={N}
				place={(i, f) => {
					const s = seeds[i];
					const a = s.a + f * 0.004;
					return {
						pos: [Math.cos(a) * s.rad, Math.sin(a) * s.rad, s.z],
						rot: [s.rot[0] + f * s.spin, s.rot[1] + f * s.spin * 0.7, s.rot[2]],
						scale: s.scale,
					};
				}}
			/>
			<Dust count={600} spread={[9, 9, 60]} center={[0, 0, -18]} size={0.09} drift={0.0008} />
		</>
	);
};
