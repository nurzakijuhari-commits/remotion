import {Lottie} from '@remotion/lottie';
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {Seeds} from '../components/Seeds';
import {bodyStyle, displayStyle} from '../components/ui';
import {colors, product} from '../config';
import {burst} from '../lib/lottie';
import {ease, useGsapTimeline} from '../lib/useGsapTimeline';

const COUNT_FROM = 8;
const COUNT_FRAMES = 42;
const expoOut = ease('expo.out');

const Star: React.FC<{className: string}> = ({className}) => (
	<svg className={className} width={86} height={86} viewBox="0 0 24 24" style={{filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.4))'}}>
		<path fill={colors.yellow} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
	</svg>
);

// 13.5 – 17.7s. Social proof: units-sold counter with a Lottie burst.
export const Proof: React.FC = () => {
	const frame = useCurrentFrame();
	const fx = useMemo(() => burst(colors.yellow), []);
	const p = expoOut(interpolate(frame, [COUNT_FROM, COUNT_FROM + COUNT_FRAMES], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
	const value = Math.round(p * product.unitsSold).toLocaleString('en-US');

	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.lebih', {y: -60, opacity: 0}, {y: 0, opacity: 1, duration: 0.35, ease: 'power3.out'}, 0.1)
			.fromTo('.num', {scale: 0.4, opacity: 0}, {scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)'}, 0.2)
			.to('.num', {scale: 1.12, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1}, (COUNT_FROM + COUNT_FRAMES - 6) / 30)
			.fromTo('.unit', {y: 60, opacity: 0}, {y: 0, opacity: 1, duration: 0.4, ease: 'power3.out'}, 0.7)
			.fromTo('.star', {scale: 0, rotation: -90}, {scale: 1, rotation: 0, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.08}, 1.75)
			.fromTo('.rating', {opacity: 0, y: 30}, {opacity: 1, y: 0, duration: 0.4, ease: 'power3.out'}, 2.2)
			.to('.stage', {scale: 0.6, opacity: 0, duration: 0.3, ease: 'power3.in'}, 3.85);
	});

	return (
		<AbsoluteFill ref={scope}>
			<Seeds count={18} speed={0.6} seed="proof" minSize={14} maxSize={26} opacity={0.45} />
			<AbsoluteFill className="stage" style={{alignItems: 'center', justifyContent: 'center'}}>
				<Sequence from={COUNT_FROM + COUNT_FRAMES - 8} layout="none">
					<div style={{position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%, -50%)'}}>
						<Lottie animationData={fx} loop={false} style={{width: 1100, height: 1100}} />
					</div>
				</Sequence>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -160}}>
					<div className="lebih" style={{...displayStyle(110, colors.white)}}>
						Lebih
					</div>
					<div
						className="num"
						style={{...displayStyle(190, colors.yellow), fontVariantNumeric: 'tabular-nums', letterSpacing: 0}}
					>
						{value}
					</div>
					<div className="unit" style={{...displayStyle(104, colors.white), marginTop: 8}}>
						unit terjual
					</div>
					<div style={{display: 'flex', gap: 10, marginTop: 70}}>
						{[0, 1, 2, 3, 4].map((i) => (
							<Star key={i} className="star" />
						))}
					</div>
					<div className="rating" style={{...bodyStyle(46, 700), marginTop: 18}}>
						<span style={{color: colors.yellow, fontWeight: 900}}>{product.shopRating}</span> ulasan positif kedai
					</div>
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
