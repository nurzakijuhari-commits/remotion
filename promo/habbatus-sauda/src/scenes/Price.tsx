import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pill, bodyStyle, displayStyle} from '../components/ui';
import {colors, perCapsule, product} from '../config';
import {body} from '../fonts';
import {useGsapTimeline} from '../lib/useGsapTimeline';

const rm = (n: number) => `RM${n.toFixed(2)}`;

const Bolt: React.FC = () => (
	<svg width={48} height={48} viewBox="0 0 24 24">
		<path fill={colors.navy} d="M13 2L4 14h7l-1 8 9-12h-7z" />
	</svg>
);

// 17.5 – 22.6s. The deal: old price struck, new price slams in.
export const Price: React.FC = () => {
	const scope = useGsapTimeline((tl) => {
		tl.fromTo('.flash', {y: -200, rotation: -10}, {y: 0, rotation: -3, duration: 0.45, ease: 'back.out(2)'}, 0.05)
			.to('.flash', {rotation: 3, duration: 0.08, ease: 'none', yoyo: true, repeat: 5}, 0.55)
			.fromTo('.was', {opacity: 0, y: 40}, {opacity: 1, y: 0, duration: 0.35, ease: 'power3.out'}, 0.5)
			.fromTo('.strike', {scaleX: 0}, {scaleX: 1, duration: 0.3, ease: 'power2.inOut'}, 0.95)
			.fromTo(
				'.now',
				{scale: 2.8, opacity: 0, filter: 'blur(20px)'},
				{scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.38, ease: 'power4.in'},
				1.3,
			)
			// impact shake
			.fromTo('.shake', {x: 0, y: 0}, {x: 18, y: -10, duration: 0.05, ease: 'none', yoyo: true, repeat: 5}, 1.68)
			.fromTo('.sticker', {scale: 0, rotation: -200}, {scale: 1, rotation: -12, duration: 0.5, ease: 'back.out(2)'}, 1.85)
			.fromTo('.perks > *', {x: 700, opacity: 0}, {x: 0, opacity: 1, duration: 0.45, ease: 'power4.out', stagger: 0.18}, 2.35)
			.fromTo('.note', {opacity: 0}, {opacity: 0.8, duration: 0.4}, 3.0)
			.to('.shake', {y: 2000, rotation: 8, duration: 0.4, ease: 'power3.in'}, 4.75);
	});

	return (
		<AbsoluteFill ref={scope}>
			<AbsoluteFill className="shake" style={{alignItems: 'center'}}>
				<Pill className="flash" size={58} style={{position: 'absolute', top: 230}}>
					<Bolt /> FLASH SALE
				</Pill>
				<div className="was" style={{position: 'absolute', top: 470, textAlign: 'center'}}>
					<div style={bodyStyle(40, 600, 'rgba(255,255,255,0.8)')}>Harga asal</div>
					<div style={{position: 'relative', display: 'inline-block'}}>
						<span style={{...bodyStyle(96, 800, 'rgba(255,255,255,0.75)')}}>{rm(product.priceWas)}</span>
						<div
							className="strike"
							style={{
								position: 'absolute',
								left: -10,
								right: -10,
								top: '52%',
								height: 12,
								borderRadius: 6,
								background: colors.red,
								transform: 'rotate(-8deg)',
								transformOrigin: 'left center',
							}}
						/>
					</div>
				</div>
				<div className="now" style={{position: 'absolute', top: 690, textAlign: 'center'}}>
					<div style={bodyStyle(46, 800, colors.yellow)}>Sekarang hanya</div>
					<div style={{...displayStyle(230, colors.white), letterSpacing: 0}}>{rm(product.priceNow)}</div>
				</div>
				<div
					className="sticker"
					style={{
						position: 'absolute',
						top: 560,
						right: 40,
						width: 190,
						height: 190,
						borderRadius: '50%',
						background: colors.red,
						border: `8px solid ${colors.white}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontFamily: body,
						fontWeight: 900,
						fontSize: 62,
						color: colors.white,
						boxShadow: '0 16px 36px rgba(0,0,0,0.4)',
					}}
				>
					{product.discount}
				</div>
				<div
					className="perks"
					style={{position: 'absolute', top: 1110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}
				>
					<Pill size={50} bg={colors.white}>
						Penghantaran PERCUMA
					</Pill>
					<Pill size={50}>Kira-kira RM{perCapsule} sekapsul</Pill>
				</div>
				<div className="note" style={{position: 'absolute', top: 1450, ...bodyStyle(30, 500), textAlign: 'center'}}>
					Harga semasa video dibuat. Semak harga terkini di beg kuning.
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
