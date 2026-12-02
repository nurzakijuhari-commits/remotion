import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './config';
import './fonts';
import {Journey, JOURNEY_FRAMES} from './Journey';
import {Promo} from './Promo';

export const RemotionRoot: React.FC = () => (
	<>
		<Composition id="HabbatusSauda3D" component={Promo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
		<Composition id="HabbatusSaudaJourney" component={Journey} durationInFrames={JOURNEY_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
	</>
);
