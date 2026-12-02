import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bottle} from '../components/Bottle';
import {Pill, bodyStyle, displayStyle} from '../components/ui';
import {colors, product} from '../config';
import {motionSpring} from '../lib/springs';
import {useGsapTimeline} from '../lib/useGsapTimeline';

// 3.3 – 8.2s. Product hero: bottle springs up, spec chips pop around it.
export const Reveal: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = motionSpring(frame, fps, {delay: 4, stiffness: 120, damping: 11});
	const bottleY = interpolate(s, [0, 1], [1100, 0]);
	const tilt = interpolate(s, [0, 1], [-14, 0]);
	const float = Math.sin(frame / 14) * 10;

	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.brand', {opacity: 0, letterSpacing: '40px'}, {opacity: 1, letterSpacing: '16px', duration: 0.6, ease: 'power3.out'}, 0.1)
			.fromTo('.name', {y: -80, opacity: 0}, {y: 0, opacity: 1, duration: 0.5, ease: 'back.out(2)'}, 0.25)
			.fromTo('.chip-l', {x: -500, rotation: -20}, {x: 0, rotation: -6, duration: 0.55, ease: 'back.out(1.6)'}, 1.1)
			.fromTo('.chip-r', {x: 500, rotation: 20}, {x: 0, rotation: 5, duration: 0.55, ease: 'back.out(1.6)'}, 1.35)
			.fromTo('.recog', {y: 120, opacity: 0}, {y: 0, opacity: 1, duration: 0.45, ease: 'power3.out'}, 2.0)
			.to('.stage', {x: -1200, rotation: -6, duration: 0.4, ease: 'power3.in'}, 4.45);
	});

	return (
		<AbsoluteFill ref={scope}>
			<AbsoluteFill className="stage">
				<div style={{position: 'absolute', top: 190, width: '100%', textAlign: 'center'}}>
					<div className="brand" style={{...bodyStyle(46, 900, colors.sky), letterSpacing: 16}}>
						{product.brand}
					</div>
					<div className="name" style={{...displayStyle(150, colors.white), marginTop: 6}}>
						{product.name}
					</div>
				</div>
				<div
					style={{
						position: 'absolute',
						left: '50%',
						top: 560,
						transform: `translateX(-50%) translateY(${bottleY + float}px) rotate(${tilt}deg)`,
					}}
				>
					<Bottle width={500} />
				</div>
				<Pill className="chip-l" size={50} style={{position: 'absolute', left: 60, top: 720}}>
					{product.dose} / kapsul
				</Pill>
				<Pill className="chip-r" size={50} bg={colors.white} style={{position: 'absolute', right: 60, top: 1040}}>
					{product.capsules} kapsul
				</Pill>
				<div className="recog" style={{position: 'absolute', top: 1520, width: '100%', textAlign: 'center'}}>
					<span style={{...bodyStyle(52, 800)}}>
						Botol biru, penutup biru.{' '}
						<span style={{color: colors.yellow}}>Yang ni lah!</span>
					</span>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
