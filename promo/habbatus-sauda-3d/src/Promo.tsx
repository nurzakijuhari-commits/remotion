import {ThreeCanvas} from '@remotion/three';
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {colors, HEIGHT, LEAD, product, SceneTiming, timeline, WIDTH} from './config';
import {Captions, CtaCard, CutIn, Kicker, KKLIU, PriceCard, TrustChips, Vignette, wordFrame} from './Overlays';
import {Capsule3D} from './scenes/Capsule';
import {Hook3D} from './scenes/Hook';
import {Bottle3D, Cta3D, Price3D, Trust3D} from './scenes/Product';
import {Seeds3D} from './scenes/Seeds';

const Stage: React.FC<{children: React.ReactNode}> = ({children}) => (
	<ThreeCanvas width={WIDTH} height={HEIGHT} gl={{antialias: true, preserveDrawingBuffer: true}} camera={{fov: 40, near: 0.1, far: 100}}>
		{children}
	</ThreeCanvas>
);

const Scene: React.FC<{s: SceneTiming}> = ({s}) => {
	const d = s.durationInFrames;
	const {line} = s;
	switch (s.id) {
		case 'hook':
			return (
				<>
					<Stage><Hook3D /></Stage>
					<Vignette />
					<Kicker text="DARI BIJI KE KAPSUL" at={wordFrame(line, 0)} />
				</>
			);
		case 'seeds':
			return (
				<>
					<Stage><Seeds3D duration={d} /></Stage>
					<Vignette />
					<Kicker text="NIGELLA SATIVA" sub="jintan hitam" at={wordFrame(line, 4) - 4} />
				</>
			);
		case 'capsule':
			return (
				<>
					<Stage><Capsule3D duration={d} /></Stage>
					<Vignette />
					<Kicker text={product.dose} sub="setiap kapsul" at={wordFrame(line, 8) - 2} />
				</>
			);
		case 'bottle':
			return (
				<>
					<Stage><Bottle3D duration={d} /></Stage>
					<Vignette />
					<Kicker text={`${product.capsules} KAPSUL`} sub="satu botol" at={wordFrame(line, 0)} />
				</>
			);
		case 'trust':
			return (
				<>
					<Stage><Trust3D duration={d} /></Stage>
					<Vignette />
					<TrustChips line={line} />
				</>
			);
		case 'price':
			return (
				<>
					<Stage><Price3D duration={d} /></Stage>
					<Vignette />
					<PriceCard line={line} />
				</>
			);
		case 'cta':
			return (
				<>
					<Stage><Cta3D /></Stage>
					<Vignette />
					<CtaCard />
					<KKLIU />
				</>
			);
	}
};

export const Promo: React.FC = () => (
	<AbsoluteFill style={{background: colors.bg}}>
		<Audio src={staticFile('sfx/music.mp3')} volume={0.22} />
		{timeline.map((s) => (
			<Sequence key={s.id} from={s.from} durationInFrames={s.durationInFrames} name={s.id} premountFor={20}>
				<CutIn>
					<Scene s={s} />
				</CutIn>
				{s.id === 'cta' ? null : <Captions line={s.line} />}
				<Sequence from={LEAD} layout="none">
					<Audio src={staticFile(`voice/${s.id}.mp3`)} volume={1} />
				</Sequence>
				{s.from > 0 ? <Audio src={staticFile('sfx/whoosh.mp3')} volume={0.5} /> : null}
				{s.id === 'capsule' ? (
					<Sequence from={96} layout="none">
						<Audio src={staticFile('sfx/click.mp3')} volume={0.7} />
					</Sequence>
				) : null}
				{s.id === 'price' ? (
					<Sequence from={wordFrame(s.line, 3) - 2} layout="none">
						<Audio src={staticFile('sfx/impact.mp3')} volume={0.6} />
					</Sequence>
				) : null}
			</Sequence>
		))}
	</AbsoluteFill>
);
