import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera, Dust, Lights, SceneBg, SeedField} from '../three/common';
import {Bottle, Capsule} from '../three/objects';
import {easeInCubic, easeInOutCubic, easeOutBack, easeOutCubic, lerp, rng} from '../three/lib';

const BOTTLE_Y = 0.55;

// Capsules rain past the camera and the bottle springs in.
export const Bottle3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const rain = useMemo(() => {
		const r = rng(41);
		return Array.from({length: 26}, () => ({
			x: (r() - 0.5) * 6,
			z: -3 + r() * 6.5,
			start: r() * 70 - 10,
			speed: 0.12 + r() * 0.08,
			rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
			spin: (r() - 0.5) * 0.12,
		}));
	}, []);
	const pop = easeOutBack(frame / 22);
	const t = frame / duration;
	return (
		<>
			<SceneBg fogNear={7} fogFar={20} />
			<Camera position={[lerp(-1.2, 0.8, easeInOutCubic(t)), lerp(1.2, 0.7, t), lerp(9, 7.6, easeOutCubic(t))]} target={[0, BOTTLE_Y - 0.75, 0]} />
			<Lights />
			<Bottle position={[0, BOTTLE_Y, 0]} scale={0.4 + 0.6 * pop} rotationY={lerp(-0.9, 0.18, easeOutCubic(frame / 30))} />
			{rain.map((c, i) => {
				const f = frame - c.start;
				if (f < 0) return null;
				const y = 5 - f * c.speed - easeInCubic(Math.min(f / 40, 1)) * 0.5;
				if (y < -5) return null;
				return (
					<Capsule
						key={i}
						position={[c.x, y, c.z]}
						rotation={[c.rot[0] + f * c.spin, c.rot[1], c.rot[2] + f * c.spin * 0.6]}
						scale={0.32}
					/>
				);
			})}
			<Dust count={300} spread={[10, 12, 10]} center={[0, 0.5, -3]} size={0.07} drift={0.0015} />
		</>
	);
};

// Hero bottle on a slow orbit with a ring of capsules around it.
export const Trust3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const orbit = lerp(-0.45, 0.45, easeInOutCubic(t));
	const d = 9;
	return (
		<>
			<SceneBg fogNear={7} fogFar={20} />
			<Camera position={[Math.sin(orbit) * d, lerp(0.2, 1.1, t), Math.cos(orbit) * d]} target={[0, BOTTLE_Y - 0.75, 0]} />
			<Lights />
			<directionalLight position={[0, 3, -4]} intensity={3} color="#ffffff" />
			<Bottle position={[0, BOTTLE_Y, 0]} rotationY={orbit * 0.9} />
			<CapsuleRing frame={frame} y={BOTTLE_Y - 0.4} radius={2.1} count={10} />
			<Dust count={300} spread={[10, 12, 10]} center={[0, 0.5, -3]} size={0.07} drift={0.0015} />
		</>
	);
};

export const CapsuleRing: React.FC<{frame: number; y: number; radius: number; count: number; tilt?: number}> = ({frame, y, radius, count, tilt = 0.25}) => (
	<group position={[0, y, 0]} rotation={[tilt, 0, 0.08]}>
		{Array.from({length: count}, (_, i) => {
			const a = (i / count) * Math.PI * 2 + frame * 0.018;
			return (
				<Capsule
					key={i}
					position={[Math.cos(a) * radius, Math.sin(a * 2 + frame * 0.03) * 0.12, Math.sin(a) * radius]}
					rotation={[Math.PI / 2, 0, -a + i]}
					scale={0.26}
				/>
			);
		})}
	</group>
);

// Bottle lifts to the top half to make room for the price card.
export const Price3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const t = frame / duration;
	const rise = easeOutCubic(frame / 20);
	return (
		<>
			<SceneBg fogNear={7} fogFar={20} />
			<Camera position={[0, lerp(0.8, 1.1, t), lerp(8.6, 8.0, t)]} target={[0, 0.2, 0]} />
			<Lights />
			<Bottle position={[0, lerp(0.6, 1.55, rise), 0]} scale={lerp(1, 0.78, rise)} rotationY={Math.sin(frame * 0.04) * 0.2} />
			<CapsuleRing frame={frame + 400} y={1.0} radius={1.8} count={10} tilt={0.35} />
			<Dust count={400} spread={[10, 12, 10]} center={[0, 0.5, -3]} size={0.08} drift={0.002} />
		</>
	);
};

// End card background: slow seed vortex.
export const Cta3D: React.FC = () => {
	const frame = useCurrentFrame();
	const seeds = useMemo(() => {
		const r = rng(51);
		return Array.from({length: 400}, () => ({
			a: r() * Math.PI * 2,
			rad: 1.6 + r() * 4,
			y: (r() - 0.5) * 9,
			z: -2 - r() * 6,
			rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
			scale: 0.14 + r() * 0.12,
		}));
	}, []);
	return (
		<>
			<SceneBg fogNear={6} fogFar={16} />
			<Camera position={[0, 0, 8]} target={[0, 0, 0]} />
			<Lights />
			<Bottle position={[0, 1.0, 0]} scale={0.72} rotationY={Math.sin(frame * 0.05) * 0.22} />
			<SeedField
				count={seeds.length}
				place={(i, f) => {
					const s = seeds[i];
					const a = s.a + f * 0.01;
					return {pos: [Math.cos(a) * s.rad, s.y, s.z + Math.sin(a) * 1.5], rot: [s.rot[0] + f * 0.03, s.rot[1], s.rot[2]], scale: s.scale};
				}}
			/>
			<Dust count={300} spread={[10, 12, 8]} center={[0, 0, -2]} size={0.08} drift={0.002} />
		</>
	);
};
