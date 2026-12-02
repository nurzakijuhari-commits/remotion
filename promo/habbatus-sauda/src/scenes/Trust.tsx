import {Lottie} from '@remotion/lottie';
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {bodyStyle, displayStyle} from '../components/ui';
import {colors, product} from '../config';
import {checkBadge} from '../lib/lottie';
import {useGsapTimeline} from '../lib/useGsapTimeline';

const rows = [
	{title: 'Berdaftar KKM', sub: product.mal},
	{title: 'Logo Halal JAKIM', sub: 'tertera pada botol'},
	{title: `${product.dose} Nigella sativa`, sub: `setiap kapsul, ${product.capsules} kapsul sebotol`},
	{title: 'Mengandungi Thymoquinone', sub: 'sebatian utama dalam habbatus sauda'},
];

const ROW_START = 0.75; // seconds
const ROW_GAP = 0.45;

// 8 – 13.7s. Trust checklist: facts only, each ticked with a Lottie check.
export const Trust: React.FC = () => {
	const check = useMemo(() => checkBadge(colors.yellow, colors.navy), []);
	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.head', {y: -80, opacity: 0}, {y: 0, opacity: 1, duration: 0.45, ease: 'back.out(2)'}, 0.05)
			.fromTo('.underline', {scaleX: 0}, {scaleX: 1, duration: 0.5, ease: 'power3.inOut'}, 0.35)
			.fromTo(
				'.row',
				{x: 1100, skewX: -12},
				{x: 0, skewX: 0, duration: 0.5, ease: 'power4.out', stagger: ROW_GAP},
				ROW_START,
			)
			.to('.row', {x: -1200, duration: 0.35, ease: 'power3.in', stagger: 0.05}, 5.15)
			.to('.head-wrap', {y: -400, opacity: 0, duration: 0.35, ease: 'power3.in'}, 5.2);
	});

	return (
		<AbsoluteFill ref={scope}>
			<div className="head-wrap" style={{position: 'absolute', top: 210, width: '100%', textAlign: 'center'}}>
				<div className="head" style={displayStyle(118, colors.white)}>
					Kenapa ramai
					<br />
					<span style={{color: colors.yellow}}>pilih yang ni?</span>
				</div>
				<div
					className="underline"
					style={{margin: '26px auto 0', width: 420, height: 12, borderRadius: 6, background: colors.yellow}}
				/>
			</div>
			<div style={{position: 'absolute', top: 640, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 34}}>
				{rows.map((r, i) => (
					<div
						key={r.title}
						className="row"
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 26,
							padding: '26px 34px',
							borderRadius: 34,
							background: colors.white,
							boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
						}}
					>
						<div style={{width: 120, height: 120, flexShrink: 0, borderRadius: '50%', background: '#eef2ff'}}>
							<Sequence from={Math.round((ROW_START + i * ROW_GAP + 0.25) * 30)} layout="none">
								<Lottie animationData={check} loop={false} style={{width: 120, height: 120}} />
							</Sequence>
						</div>
						<div>
							<div style={bodyStyle(52, 900, colors.navy)}>{r.title}</div>
							<div style={bodyStyle(34, 600, '#4a5aa8')}>{r.sub}</div>
						</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};
