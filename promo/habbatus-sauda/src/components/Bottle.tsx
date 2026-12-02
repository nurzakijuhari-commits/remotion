import React from 'react';
import {Img, staticFile} from 'remotion';

export const Bottle: React.FC<{
	width: number;
	src?: 'bottle-hero.png' | 'bottle-alt.png';
	style?: React.CSSProperties;
	glow?: number;
}> = ({width, src = 'bottle-hero.png', style, glow = 1}) => (
	<div style={{position: 'relative', width, ...style}}>
		<div
			style={{
				position: 'absolute',
				inset: '-25%',
				background: `radial-gradient(circle, rgba(255,212,0,${0.55 * glow}) 0%, rgba(63,169,255,${0.25 * glow}) 35%, transparent 65%)`,
			}}
		/>
		<Img
			src={staticFile(src)}
			style={{
				position: 'relative',
				width: '100%',
				filter: 'drop-shadow(0 40px 50px rgba(0,0,0,0.55))',
			}}
		/>
	</div>
);
