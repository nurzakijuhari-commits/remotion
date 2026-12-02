import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {captionMerges, colors, FPS, LEAD, product, SceneId, VoiceLine} from './config';
import {body, display} from './fonts';

const shadow = '0 6px 0 rgba(0,0,0,0.35), 0 0 30px rgba(0,0,0,0.6)';

// Darkened edges + warm glow so the 3D reads like a macro lens.
export const Vignette: React.FC = () => (
	<AbsoluteFill
		style={{
			background:
				'radial-gradient(ellipse 75% 55% at 50% 42%, rgba(0,0,0,0) 55%, rgba(2,5,15,0.85) 100%), linear-gradient(180deg, rgba(2,5,15,0.55) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(2,5,15,0.75) 100%)',
			pointerEvents: 'none',
		}}
	/>
);

// Each cut lands with a short punch-in and a warm flash.
export const CutIn: React.FC<{children: React.ReactNode}> = ({children}) => {
	const frame = useCurrentFrame();
	const scale = interpolate(frame, [0, 12], [1.12, 1], {extrapolateRight: 'clamp', easing: (t) => 1 - (1 - t) ** 3});
	const blur = interpolate(frame, [0, 8], [14, 0], {extrapolateRight: 'clamp'});
	const flash = interpolate(frame, [0, 7], [0.55, 0], {extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{transform: `scale(${scale})`, filter: blur > 0.1 ? `blur(${blur}px)` : undefined}}>{children}</AbsoluteFill>
			<AbsoluteFill style={{background: '#fff4d8', opacity: flash, pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// Small headline at the top of a scene.
export const Kicker: React.FC<{text: string; sub?: string; at?: number}> = ({text, sub, at = 6}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - at, fps, config: {damping: 14, mass: 0.6}});
	return (
		<AbsoluteFill style={{alignItems: 'center', top: 170}}>
			<div
				style={{
					fontFamily: display,
					fontSize: 112,
					letterSpacing: 2,
					color: colors.white,
					textShadow: shadow,
					transform: `translateY(${(1 - s) * -60}px) scale(${0.8 + 0.2 * s})`,
					opacity: s,
					textAlign: 'center',
					lineHeight: 1,
				}}
			>
				{text}
			</div>
			{sub ? (
				<div
					style={{
						marginTop: 18,
						fontFamily: body,
						fontWeight: 800,
						fontSize: 40,
						color: colors.gold,
						letterSpacing: 6,
						textTransform: 'uppercase',
						opacity: interpolate(frame, [at + 8, at + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						textShadow: shadow,
					}}
				>
					{sub}
				</div>
			) : null}
		</AbsoluteFill>
	);
};

interface Token {
	text: string;
	start: number;
	end: number;
}

const tokensFor = (line: VoiceLine): Token[] => {
	const merges = captionMerges.filter(([id]) => id === line.id);
	const out: Token[] = [];
	for (let i = 0; i < line.words.length; i++) {
		const m = merges.find(([, from]) => from === i);
		if (m) {
			out.push({text: m[3], start: line.words[i].start, end: line.words[m[2]].end});
			i = m[2];
		} else out.push({...line.words[i], text: line.words[i].text.toUpperCase()});
	}
	return out;
};

// Groups of up to 3 words; a new group starts after a pause.
const groupsFor = (tokens: Token[]) => {
	const groups: Token[][] = [];
	for (const t of tokens) {
		const g = groups[groups.length - 1];
		const prev = g?.[g.length - 1];
		const chars = g ? g.reduce((a, x) => a + x.text.length + 1, 0) + t.text.length : 0;
		if (!g || g.length >= 3 || chars > 17 || t.start - prev!.end > 0.3) groups.push([t]);
		else g.push(t);
	}
	return groups;
};

// TikTok-style captions synced to the edge-tts word timings; the word being
// spoken turns yellow.
export const Captions: React.FC<{line: VoiceLine}> = ({line}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = (frame - LEAD) / FPS;
	const groups = groupsFor(tokensFor(line));
	const gi = groups.findIndex((g, i) => t >= g[0].start - 0.05 && (i === groups.length - 1 || t < groups[i + 1][0].start - 0.05));
	if (gi < 0) return null;
	const g = groups[gi];
	if (gi === groups.length - 1 && t > g[g.length - 1].end + 0.6) return null;
	const enterF = Math.round((g[0].start - 0.05) * FPS) + LEAD;
	const s = spring({frame: frame - enterF, fps, config: {damping: 12, mass: 0.5, stiffness: 180}});
	return (
		<AbsoluteFill style={{top: 1390, height: 220, alignItems: 'center', justifyContent: 'center', padding: '0 70px'}}>
			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					gap: '0 22px',
					transform: `scale(${0.7 + 0.3 * s})`,
					opacity: Math.min(1, s * 2),
				}}
			>
				{g.map((w, i) => {
					const next = g[i + 1];
					const active = t >= w.start - 0.03 && t < (next ? next.start - 0.03 : w.end + 0.15);
					return (
						<span
							key={i}
							style={{
								fontFamily: body,
								fontWeight: 900,
								fontSize: 86,
								lineHeight: 1.1,
								color: active ? colors.yellow : colors.white,
								WebkitTextStroke: '3px rgba(0,0,0,0.85)',
								paintOrder: 'stroke fill',
								textShadow: '0 8px 0 rgba(0,0,0,0.5)',
								transform: active ? 'scale(1.08) rotate(-2deg)' : undefined,
								display: 'inline-block',
							}}
						>
							{w.text}
						</span>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// Word time (seconds into the line) -> frame inside the scene.
export const wordFrame = (line: VoiceLine, index: number) => Math.round(line.words[index].start * FPS) + LEAD;

export const Chip: React.FC<{at: number; top: number; label: string; value: string; accent: string; from: 'left' | 'right'}> = ({at, top, label, value, accent, from}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - at, fps, config: {damping: 13, mass: 0.7}});
	const x = (1 - s) * (from === 'left' ? -700 : 700);
	return (
		<div
			style={{
				position: 'absolute',
				top,
				[from]: 60,
				transform: `translateX(${x}px) rotate(${from === 'left' ? -3 : 3}deg)`,
				background: 'rgba(7,26,77,0.88)',
				border: `4px solid ${accent}`,
				borderRadius: 28,
				padding: '18px 34px',
				boxShadow: `0 0 40px ${accent}66, 0 14px 30px rgba(0,0,0,0.5)`,
				minWidth: 330,
			}}
		>
			<div style={{fontFamily: body, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: accent}}>{label}</div>
			<div style={{fontFamily: display, fontSize: 64, color: colors.white, lineHeight: 1.05}}>{value}</div>
		</div>
	);
};

export const TrustChips: React.FC<{line: VoiceLine}> = ({line}) => (
	<AbsoluteFill>
		<Chip at={wordFrame(line, 2)} top={300} label="KKM · NPRA" value={product.mal} accent={colors.sky} from="left" />
		<Chip at={wordFrame(line, 6)} top={560} label="DISAHKAN" value="HALAL" accent="#3ddc84" from="right" />
		<Chip at={wordFrame(line, 7)} top={1150} label="UNIT TERJUAL" value={product.unitsSold} accent={colors.gold} from="left" />
	</AbsoluteFill>
);

export const PriceCard: React.FC<{line: VoiceLine}> = ({line}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const at = wordFrame(line, 3) - 2;
	const s = spring({frame: frame - at, fps, config: {damping: 9, mass: 0.6, stiffness: 160}});
	const was = spring({frame: frame - 4, fps, config: {damping: 14}});
	const strike = interpolate(frame, [at - 10, at - 2], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const badge = spring({frame: frame - at - 8, fps, config: {damping: 8, mass: 0.5}});
	return (
		<AbsoluteFill style={{alignItems: 'center', top: 960}}>
			<div style={{position: 'relative', fontFamily: body, fontWeight: 800, fontSize: 58, color: 'rgba(255,255,255,0.75)', opacity: was}}>
				{product.priceWas}
				<div style={{position: 'absolute', left: 0, top: '52%', height: 7, width: `${strike}%`, background: colors.red, borderRadius: 4}} />
			</div>
			<div
				style={{
					fontFamily: display,
					fontSize: 230,
					lineHeight: 1,
					color: colors.yellow,
					textShadow: '0 12px 0 rgba(0,0,0,0.45), 0 0 60px rgba(255,212,0,0.45)',
					transform: `scale(${s * 1})`,
					marginTop: 4,
				}}
			>
				{product.priceNow}
			</div>
			<div
				style={{
					position: 'absolute',
					top: -70,
					right: 110,
					background: colors.red,
					color: colors.white,
					fontFamily: display,
					fontSize: 70,
					padding: '8px 26px',
					borderRadius: 20,
					transform: `rotate(12deg) scale(${badge})`,
					boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
				}}
			>
				{product.discount}
			</div>
		</AbsoluteFill>
	);
};

export const Bag: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<path d="M30 34 C30 14 70 14 70 34" stroke="#111" strokeWidth="8" fill="none" strokeLinecap="round" />
		<rect x="14" y="32" width="72" height="58" rx="12" fill={colors.yellow} stroke="#111" strokeWidth="6" />
		<path d="M36 52 C36 66 64 66 64 52" stroke="#111" strokeWidth="7" fill="none" strokeLinecap="round" />
	</svg>
);

export const CtaCard: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - 2, fps, config: {damping: 8, mass: 0.6}});
	const bob = Math.sin(frame * 0.35) * 14;
	const arrow = Math.sin(frame * 0.4) * 18;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{alignItems: 'center', top: 1010}}>
				<div style={{transform: `scale(${s}) translateY(${bob}px) rotate(${Math.sin(frame * 0.2) * 6}deg)`}}>
					<Bag size={230} />
				</div>
				<div style={{fontFamily: display, fontSize: 120, color: colors.white, textShadow: shadow, marginTop: 6, transform: `scale(${s})`, lineHeight: 1}}>
					TEKAN <span style={{color: colors.yellow}}>BEG KUNING</span>
				</div>
			</AbsoluteFill>
			<svg width={130} height={150} viewBox="0 0 100 120" style={{position: 'absolute', left: 110, top: 1580 + arrow, opacity: s, filter: 'drop-shadow(0 6px 0 rgba(0,0,0,0.4))'}}>
				<path d="M50 6 V86 M18 60 L50 100 L82 60" stroke={colors.yellow} strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" />
			</svg>
		</AbsoluteFill>
	);
};

export const KKLIU: React.FC = () =>
	product.kkliu ? (
		<div style={{position: 'absolute', left: 40, bottom: 40, fontFamily: body, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.6)'}}>{product.kkliu}</div>
	) : null;

export type {SceneId};
