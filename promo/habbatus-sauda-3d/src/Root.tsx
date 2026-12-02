import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './config';
import './fonts';
import {Promo} from './Promo';

export const RemotionRoot: React.FC = () => (
	<Composition id="HabbatusSauda3D" component={Promo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
