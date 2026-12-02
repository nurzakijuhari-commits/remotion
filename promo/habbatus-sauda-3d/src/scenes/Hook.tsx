import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera, Dust, Lights, SceneBg, SeedField, SeedState} from '../three/common';
import {easeInCubic, easeInOutCubic, easeOutCubic, lerp, rng} from '../three/lib';

const PILE = 700;
const LAND = 78;

// Macro hook: one seed tumbles in slow motion onto a mound of black seeds.
export const Hook3D: React.FC = () => {
	const frame = useCurrentFrame();
	const pile = useMemo(() => {
		const r = rng(11);
		return Array.from({length: PILE}, () => {
			const a = r() * Math.PI * 2;
			const d = Math.sqrt(r()) * 3.0;
			const h = 1.05 * Math.max(0, 1 - (d / 3.2) ** 2) * (0.75 + 0.25 * r());
			return {
				pos: [Math.cos(a) * d, -1.65 + h, Math.sin(a) * d - 0.4] as [number, number, number],
				rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
				scale: 0.13 + r() * 0.04,
			};
		});
	}, []);

	// Hero seed fall + small bounce
	const fallT = frame / LAND;
	let heroY: number;
	if (frame < LAND) heroY = lerp(3.6, -0.42, easeInCubic(fallT) * 0.65 + fallT * 0.35);
	else {
		const b = (frame - LAND) / 16;
		heroY = -0.42 + (b < 1 ? Math.sin(b * Math.PI) * 0.22 : 0);
	}
	const spin = frame < LAND ? frame * 0.045 : LAND * 0.045 + Math.min(frame - LAND, 16) * 0.01;
	const heroRot: [number, number, number] = [0.5 + spin, 0.8 + spin * 0.6, 0.3];

	// Neighbours knocked by the impact
	const kick = Math.max(0, frame - LAND);
	const place = (i: number): SeedState | null => {
		const s = pile[i];
		if (i < 24 && kick > 0) {
			const a = (i / 24) * Math.PI * 2;
			const t = Math.min(kick, 22) / 22;
			const up = Math.sin(t * Math.PI) * 0.5 * (0.6 + (i % 5) * 0.12);
			return {
				pos: [Math.cos(a) * (0.55 + t * 0.6), -0.62 + up, Math.sin(a) * (0.55 + t * 0.6) - 0.1],
				rot: [s.rot[0] + t * 3, s.rot[1], s.rot[2] + t * 2],
				scale: s.scale,
			};
		}
		if (i < 24) {
			const a = (i / 24) * Math.PI * 2;
			return {pos: [Math.cos(a) * 0.55, -0.62, Math.sin(a) * 0.55 - 0.1], rot: s.rot, scale: s.scale};
		}
		return s;
	};

	const push = easeInOutCubic(frame / 130);
	const shake = kick > 0 && kick < 10 ? Math.sin(kick * 3.1) * 0.04 * (1 - kick / 10) : 0;
	const camY = lerp(1.4, -0.05, push) + shake;
	const targetY = lerp(Math.max(heroY, -0.4), -0.45, easeOutCubic((frame - LAND) / 30));

	return (
		<>
			<SceneBg fogNear={5} fogFar={16} />
			<Camera position={[lerp(0.9, 0.25, push), camY, lerp(6.8, 3.6, push)]} target={[0, frame < LAND ? lerp(1.2, -0.42, fallT) : targetY, -0.2]} fov={38} />
			<Lights />
			<SeedField count={PILE} place={place} />
			<SeedField count={1} place={() => ({pos: [0, heroY, -0.1], rot: heroRot, scale: 0.42})} />
			<Dust count={260} spread={[9, 10, 8]} center={[0, 1, -3]} size={0.07} drift={0.0015} />
			{kick > 0 && kick < 40 ? <Burst t={kick / 40} /> : null}
		</>
	);
};

const Burst: React.FC<{t: number}> = ({t}) => {
	const r = easeOutCubic(t);
	return (
		<group position={[0, -0.45, -0.1]}>
			<Dust count={90} spread={[0.2 + r * 3, 0.1 + r * 1.6, 0.2 + r * 3]} center={[0, r * 0.4, 0]} size={0.09} seed={3} drift={0} opacity={1 - t} />
		</group>
	);
};
