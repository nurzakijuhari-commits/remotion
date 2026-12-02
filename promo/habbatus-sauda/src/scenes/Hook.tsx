import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Seeds} from '../components/Seeds';
import {Pill, Split, bodyStyle, displayStyle} from '../components/ui';
import {colors} from '../config';
import {useGsapTimeline} from '../lib/useGsapTimeline';

// 0 – 3.5s. Hook: big kinetic title while black seeds rain down.
export const Hook: React.FC = () => {
	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.kicker', {y: -60, opacity: 0}, {y: 0, opacity: 1, duration: 0.35, ease: 'back.out(2)'}, 0.1)
			.fromTo(
				'.ch',
				{y: 160, rotationX: -90, opacity: 0},
				{y: 0, rotationX: 0, opacity: 1, duration: 0.45, ease: 'back.out(1.8)', stagger: 0.035},
				0.25,
			)
			.fromTo('.sub', {y: 50, opacity: 0}, {y: 0, opacity: 1, duration: 0.4, ease: 'power3.out'}, 1.0)
			.fromTo('.hookline', {scale: 0, rotation: -8}, {scale: 1, rotation: -3, duration: 0.45, ease: 'back.out(2.2)'}, 1.45)
			// zoom-through exit into the product reveal
			.to('.stage', {scale: 1.35, opacity: 0, filter: 'blur(14px)', duration: 0.35, ease: 'power2.in'}, 3.15);
	});

	return (
		<AbsoluteFill ref={scope}>
			<Seeds count={26} speed={2.2} seed="hook-back" minSize={10} maxSize={20} opacity={0.5} />
			<AbsoluteFill className="stage" style={{alignItems: 'center', justifyContent: 'center', perspective: 900}}>
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, marginTop: -120}}>
					<div className="kicker" style={{...bodyStyle(40, 700, colors.sky), letterSpacing: 4, textTransform: 'uppercase'}}>
						Amalan harian ramai orang Malaysia
					</div>
					<div style={{...displayStyle(230, colors.yellow), textAlign: 'center'}}>
						<div>
							<Split text="HABBATUS" className="ch" />
						</div>
						<div>
							<Split text="SAUDA" className="ch" />
						</div>
					</div>
					<div className="sub" style={{...bodyStyle(60, 800), textAlign: 'center'}}>
						kini dalam bentuk kapsul
					</div>
					<Pill className="hookline" size={46} bg={colors.white} style={{marginTop: 20}}>
						Senang telan. Tak payah kunyah biji.
					</Pill>
				</div>
			</AbsoluteFill>
			<Seeds count={10} speed={3.2} seed="hook-front" minSize={44} maxSize={70} blur={3} />
		</AbsoluteFill>
	);
};
