import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {Camera, Dust, Lights, SceneBg, SeedField} from '../three/common';
import {Capsule} from '../three/objects';
import {clamp01, easeInOutCubic, easeOutBack, easeOutCubic, lerp, rng} from '../three/lib';

const STREAM = 140;
const FLIGHT = 26;
export const CLOSE_AT = 96;

// Seeds pour into the open capsule, the cap snaps shut, then a hero turn.
export const Capsule3D: React.FC<{duration: number}> = ({duration}) => {
	const frame = useCurrentFrame();
	const seeds = useMemo(() => {
		const r = rng(31);
		return Array.from({length: STREAM}, (_, i) => ({
			start: i * 0.48,
			a: r() * Math.PI * 2,
			rad: 1.2 + r() * 1.6,
			h: 2.2 + r() * 1.5,
			rot: [r() * 6.3, r() * 6.3, r() * 6.3] as [number, number, number],
			scale: 0.14 + r() * 0.06,
		}));
	}, []);

	const fill = clamp01(frame / (STREAM * 0.48 + FLIGHT));
	const closeT = clamp01((frame - (CLOSE_AT - 14)) / 14);
	const open = 1 - easeInOutCubic(closeT);
	const after = Math.max(0, frame - CLOSE_AT);
	const glow = after > 0 ? Math.max(0, 1 - after / 18) : 0;
	const bump = after > 0 && after < 12 ? 1 + 0.06 * Math.sin((after / 12) * Math.PI) : 1;
	const heroSpin = after > 0 ? easeOutCubic(after / 60) * Math.PI * 2 + after * 0.004 : 0;
	const tilt = lerp(0.18, -0.35, easeInOutCubic(after / 70));
	const pull = easeInOutCubic((frame - CLOSE_AT) / (duration - CLOSE_AT));

	// Opening of the body, in world space (capsule sits at origin, tilted on z).
	const tiltNow = 0.18;
	const openY = 0.6 * Math.cos(tiltNow);
	const openX = -0.6 * Math.sin(tiltNow);

	const orbit = frame * 0.006;
	const camDist = lerp(6.2, 8.4, pull);
	return (
		<>
			<SceneBg fogNear={6} fogFar={20} />
			<Camera position={[Math.sin(orbit) * camDist, lerp(1.4, 0.4, pull), Math.cos(orbit) * camDist]} target={[0, frame < CLOSE_AT ? 0.5 : 0.15, 0]} fov={40} />
			<Lights intensity={1 + glow * 0.6} />
			<pointLight position={[0, 0.4, 1.6]} intensity={glow * 30} distance={6} color="#ffc060" />
			<group scale={bump} rotation={[0, heroSpin, 0]}>
				<Capsule open={open} fill={fill} rotation={[0, 0, frame < CLOSE_AT ? tiltNow : tilt]} glow={glow} />
			</group>
			<SeedField
				count={STREAM}
				place={(i, f) => {
					const s = seeds[i];
					const t = (f - s.start) / FLIGHT;
					if (t < 0 || t > 1 || f > CLOSE_AT - 6) return null;
					const e = easeInOutCubic(t);
					const a = s.a + e * 2.4;
					const rad = s.rad * (1 - e);
					return {
						pos: [openX + Math.cos(a) * rad, openY + lerp(s.h, -0.2, e), Math.sin(a) * rad],
						rot: [s.rot[0] + t * 4, s.rot[1] + t * 3, s.rot[2]],
						scale: s.scale * (t > 0.85 ? (1 - t) / 0.15 : easeOutBack(Math.min(1, t * 4))),
					};
				}}
			/>
			<Dust count={300} spread={[10, 12, 10]} center={[0, 0.5, -2]} size={0.07} drift={0.0012} />
			{after > 0 && after < 36 ? (
				<Dust count={120} spread={[0.4 + easeOutCubic(after / 36) * 5, 0.4 + easeOutCubic(after / 36) * 5, 0.4 + easeOutCubic(after / 36) * 5]} center={[0, 0.2, 0]} size={0.1} seed={5} drift={0} opacity={1 - after / 36} />
			) : null}
		</>
	);
};
