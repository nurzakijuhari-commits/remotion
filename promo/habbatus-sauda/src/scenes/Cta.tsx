import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Bottle} from '../components/Bottle';
import {bodyStyle, displayStyle} from '../components/ui';
import {colors, product} from '../config';
import {motionSpring} from '../lib/springs';
import {useGsapTimeline} from '../lib/useGsapTimeline';

const Bag: React.FC = () => (
	<svg width={150} height={150} viewBox="0 0 64 64">
		<path d="M14 22h36l-3 34H17z" fill={colors.yellow} stroke={colors.navyDeep} strokeWidth={3} strokeLinejoin="round" />
		<path d="M24 26v-8a8 8 0 0116 0v8" fill="none" stroke={colors.navyDeep} strokeWidth={4} strokeLinecap="round" />
	</svg>
);

// 22.5 – 26s. Call to action: tap the yellow basket.
export const Cta: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = motionSpring(frame, fps, {delay: 2, stiffness: 160, damping: 13});
	const scale = interpolate(s, [0, 1], [0.4, 1]);

	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.l1', {y: -120, opacity: 0}, {y: 0, opacity: 1, duration: 0.4, ease: 'back.out(2)'}, 0.15)
			.fromTo('.l2', {scale: 0, rotation: -6}, {scale: 1, rotation: -2, duration: 0.45, ease: 'back.out(2.4)'}, 0.4)
			.fromTo('.bag', {scale: 0}, {scale: 1, duration: 0.4, ease: 'back.out(2.5)'}, 0.9)
			.to('.bag', {scale: 1.15, duration: 0.25, ease: 'sine.inOut', yoyo: true, repeat: 7}, 1.3)
			.fromTo('.arrow', {x: 0, y: 0}, {x: -24, y: 24, duration: 0.25, ease: 'sine.inOut', yoyo: true, repeat: 7}, 1.3)
			.fromTo('.footer', {opacity: 0}, {opacity: 1, duration: 0.4}, 1.0);
	});

	return (
		<AbsoluteFill ref={scope} style={{alignItems: 'center'}}>
			<div style={{position: 'absolute', top: 200, textAlign: 'center'}}>
				<div className="l1" style={displayStyle(130, colors.white)}>
					Tekan
				</div>
				<div className="l2" style={{...displayStyle(160, colors.yellow), marginTop: 4}}>
					Beg Kuning
				</div>
				<div className="l1" style={{...bodyStyle(54, 800), marginTop: 14}}>
					sekarang, sebelum flash sale tamat
				</div>
			</div>
			<div style={{position: 'absolute', top: 760, transform: `scale(${scale})`}}>
				<Bottle width={400} glow={1.2} />
			</div>
			<div style={{position: 'absolute', top: 1080, left: 90, display: 'flex', alignItems: 'center', gap: 10}}>
				<div className="bag">
					<Bag />
				</div>
			</div>
			<div className="arrow" style={{position: 'absolute', top: 1290, left: 230}}>
				<svg width={130} height={130} viewBox="0 0 24 24">
					<path
						d="M20 4L6 18M6 18h9M6 18V9"
						fill="none"
						stroke={colors.white}
						strokeWidth={2.6}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
			</div>
			<div className="footer" style={{position: 'absolute', top: 1500, textAlign: 'center', ...bodyStyle(30, 600, 'rgba(255,255,255,0.85)')}}>
				{product.brand} {product.name} {product.dose} · KKM {product.mal}
				{product.kkliu ? ` · KKLIU ${product.kkliu}` : ''}
			</div>
		</AbsoluteFill>
	);
};
