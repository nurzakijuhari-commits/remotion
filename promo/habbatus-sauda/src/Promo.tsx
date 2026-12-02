import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {Background} from './components/Background';
import {scenes} from './config';
import {Cta} from './scenes/Cta';
import {Hook} from './scenes/Hook';
import {Price} from './scenes/Price';
import {Proof} from './scenes/Proof';
import {Reveal} from './scenes/Reveal';
import {Trust} from './scenes/Trust';

export const Promo: React.FC = () => (
	<AbsoluteFill>
		<Background />
		<Sequence name="Hook" {...scenes.hook}>
			<Hook />
		</Sequence>
		<Sequence name="Reveal" {...scenes.reveal}>
			<Reveal />
		</Sequence>
		<Sequence name="Trust" {...scenes.trust}>
			<Trust />
		</Sequence>
		<Sequence name="Proof" {...scenes.proof}>
			<Proof />
		</Sequence>
		<Sequence name="Price" {...scenes.price}>
			<Price />
		</Sequence>
		<Sequence name="CTA" {...scenes.cta}>
			<Cta />
		</Sequence>
	</AbsoluteFill>
);
