import React from 'react';
import {colors} from '../config';
import {body, display} from '../fonts';

export const Split: React.FC<{text: string; className: string; style?: React.CSSProperties}> = ({
	text,
	className,
	style,
}) => (
	<>
		{text.split('').map((c, i) => (
			<span key={i} className={className} style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
				{c}
			</span>
		))}
	</>
);

export const Pill: React.FC<{
	children: React.ReactNode;
	className?: string;
	bg?: string;
	color?: string;
	size?: number;
	style?: React.CSSProperties;
}> = ({children, className, bg = colors.yellow, color = colors.navy, size = 44, style}) => (
	<div
		className={className}
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			gap: 14,
			padding: `${size * 0.32}px ${size * 0.7}px`,
			borderRadius: 999,
			background: bg,
			color,
			fontFamily: body,
			fontWeight: 800,
			fontSize: size,
			lineHeight: 1.1,
			boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
			...style,
		}}
	>
		{children}
	</div>
);

export const titleShadow = `0 6px 0 ${colors.navyDeep}, 0 12px 0 rgba(0,0,0,0.25), 0 20px 40px rgba(0,0,0,0.45)`;

export const displayStyle = (size: number, color: string = colors.white): React.CSSProperties => ({
	fontFamily: display,
	fontSize: size,
	lineHeight: 0.95,
	color,
	textTransform: 'uppercase',
	letterSpacing: 2,
	textShadow: titleShadow,
});

export const bodyStyle = (size: number, weight = 700, color: string = colors.white): React.CSSProperties => ({
	fontFamily: body,
	fontSize: size,
	fontWeight: weight,
	color,
	lineHeight: 1.2,
});
