import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {colors, scenes} from '../config';

// Scene-by-scene tint of the backdrop: navy → royal → navy → deep → orange-ish → royal.
const stops = [
	scenes.hook.from,
	scenes.reveal.from + 20,
	scenes.trust.from + 10,
	scenes.proof.from + 10,
	scenes.price.from + 10,
	scenes.cta.from + 10,
];
const centers = ['#16308f', '#1f47e6', '#12297a', '#0c1f63', '#c2370f', '#1f47e6'];

export const Background: React.FC = () => {
	const frame = useCurrentFrame();
	const center = interpolateColors(frame, stops, centers);
	const rot = frame * 0.25;
	return (
		<AbsoluteFill style={{backgroundColor: colors.navyDeep}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(120% 75% at 50% 42%, ${center} 0%, ${colors.navy} 55%, ${colors.navyDeep} 100%)`,
				}}
			/>
			{/* slow rotating light rays */}
			<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: 0.18}}>
				<div
					style={{
						width: 2600,
						height: 2600,
						borderRadius: '50%',
						transform: `rotate(${rot}deg)`,
						background:
							'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.55) 0deg 6deg, rgba(255,255,255,0) 6deg 22.5deg)',
						maskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
						WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 60%)',
					}}
				/>
			</AbsoluteFill>
			{/* film grain-ish vignette */}
			<AbsoluteFill
				style={{background: 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)'}}
			/>
		</AbsoluteFill>
	);
};
