import React from 'react';
import {Composition} from 'remotion';
import {FPS, TOTAL_FRAMES} from './config';
import './fonts';
import {Promo} from './Promo';

export const RemotionRoot: React.FC = () => (
	<Composition
		id="HabbatusSaudaPromo"
		component={Promo}
		durationInFrames={TOTAL_FRAMES}
		fps={FPS}
		width={1080}
		height={1920}
	/>
);
