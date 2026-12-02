import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, HEIGHT, LEAD, makeTimeline, product, SceneTiming, VoiceLine, WIDTH} from './config';
import {body} from './fonts';
import {Lifestyle3D, Product3D} from './journey/Body';
import {Blood3D, Villi3D} from './journey/Flow';
import {Research3D} from './journey/Research';
import {Stomach3D} from './journey/Stomach';
import {Esophagus3D, Mouth3D} from './journey/Throat';
import {Bag, Captions, Chip, CutIn, Kicker, Vignette, wordFrame} from './Overlays';
import voice from './voice-journey.json';

export const journeyTimeline = makeTimeline(voice as VoiceLine[], {gap: 6, tail: 45, spoken: true});
export const JOURNEY_FRAMES = journeyTimeline.reduce((a, s) => a + s.durationInFrames, 0);

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
	<ThreeCanvas width={WIDTH} height={HEIGHT} gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 40, near: 0.05, far: 100}}>
		{children}
	</ThreeCanvas>
);

const Note: React.FC<{text: string; top: number; at?: number; size?: number}> = ({text, top, at = 0, size = 26}) => {
	const frame = useCurrentFrame();
	return (
		<div
			style={{
				position: 'absolute',
				top,
				left: 80,
				right: 80,
				textAlign: 'center',
				fontFamily: body,
				fontWeight: 600,
				fontSize: size,
				lineHeight: 1.35,
				color: 'rgba(255,255,255,0.72)',
				opacity: interpolate(frame, [at, at + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
				textShadow: '0 2px 8px rgba(0,0,0,0.8)',
			}}
		>
			{text}
		</div>
	);
};

const LinkHint: React.FC<{at: number}> = ({at}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const s = spring({frame: frame - at, fps, config: {damping: 10, mass: 0.6}});
	return (
		<div style={{position: 'absolute', top: 1180, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, transform: `scale(${s})`}}>
			<Bag size={86} />
			<div style={{fontFamily: body, fontWeight: 800, fontSize: 44, color: colors.white, textShadow: '0 4px 0 rgba(0,0,0,0.4)'}}>
				Link di <span style={{color: colors.yellow}}>beg kuning</span>
			</div>
		</div>
	);
};

const Scene: React.FC<{s: SceneTiming}> = ({s}) => {
	const d = s.durationInFrames;
	const {line} = s;
	switch (s.id) {
		case 'mouth':
			return (
				<>
					<Stage><Mouth3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="SELEPAS DITELAN..." at={2} />
				</>
			);
		case 'esophagus':
			return (
				<>
					<Stage><Esophagus3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="ESOFAGUS" at={wordFrame(line, 4) - 6} />
				</>
			);
		case 'stomach':
			return (
				<>
					<Stage><Stomach3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="PERUT" at={wordFrame(line, 2) - 6} />
				</>
			);
		case 'villi':
			return (
				<>
					<Stage><Villi3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="USUS KECIL" sub="vili menyerap nutrien" at={wordFrame(line, 1) - 4} />
				</>
			);
		case 'blood':
			return (
				<>
					<Stage><Blood3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="ALIRAN DARAH" at={wordFrame(line, 4) - 4} />
				</>
			);
		case 'research':
			return (
				<>
					<Stage><Research3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="THYMOQUINONE" sub="sebatian aktif utama" at={wordFrame(line, 2) - 4} />
					<Chip at={wordFrame(line, 3)} top={880} label="APA KATA KAJIAN" value="MAKMAL & HAIWAN" accent="#6ff0ff" from="left" />
					<Chip at={wordFrame(line, 14)} top={1090} label="KAJIAN MANUSIA" value="MASIH DITERUSKAN" accent={colors.gold} from="right" />
					<Note text="Sumber: ulasan saintifik di PubMed (2015, 2021)" top={1640} at={wordFrame(line, 3)} size={24} />
				</>
			);
		case 'lifestyle':
			return (
				<>
					<Stage><Lifestyle3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="AMALAN HARIAN" sub="+ gaya hidup sihat" at={wordFrame(line, 3) - 4} />
				</>
			);
		case 'product':
			return (
				<>
					<Stage><Product3D duration={d} /></Stage>
					<Vignette />
					<Kicker text={`${product.dose} / KAPSUL`} at={wordFrame(line, 1) - 4} />
					<Chip at={wordFrame(line, 5)} top={330} label="KKM · NPRA" value={product.mal} accent={colors.sky} from="left" />
					<Chip at={wordFrame(line, 7)} top={600} label="DISAHKAN" value="HALAL" accent="#3ddc84" from="right" />
					<LinkHint at={wordFrame(line, 8)} />
					<Note
						text="Produk ini tidak bertujuan untuk mendiagnosis, merawat, menyembuhkan atau mencegah sebarang penyakit. Dapatkan nasihat doktor jika anda mempunyai masalah kesihatan."
						top={1282}
						at={0}
						size={21}
					/>
				</>
			);
		default:
			return null;
	}
};

export const Journey: React.FC = () => (
	<AbsoluteFill style={{background: colors.bg}}>
		<Audio src={staticFile('sfx/music.mp3')} volume={0.18} />
		{journeyTimeline.map((s) => (
			<Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id} premountFor={20}>
				<CutIn>
					<Scene s={s} />
				</CutIn>
				<Captions line={s.line} />
				<Sequence from={LEAD} layout="none">
					<Audio src={staticFile(`voice-journey/${s.id}.mp3`)} />
				</Sequence>
				{s.from > 0 ? <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.45} /> : null}
			</Sequence>
		))}
	</AbsoluteFill>
);
