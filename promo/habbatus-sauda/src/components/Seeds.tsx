import {mix, wrap} from 'motion';
import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

interface SeedProps {
	count?: number;
	speed?: number;
	seed?: string;
	minSize?: number;
	maxSize?: number;
	opacity?: number;
	blur?: number;
}

/**
 * Field of black seeds (Nigella sativa) drifting down and tumbling.
 * Positions are looped with `wrap` and sized with `mix` from the motion library.
 */
export const Seeds: React.FC<SeedProps> = ({
	count = 40,
	speed = 1,
	seed = 'seeds',
	minSize = 14,
	maxSize = 34,
	opacity = 1,
	blur = 0,
}) => {
	const frame = useCurrentFrame();
	const items = useMemo(
		() =>
			Array.from({length: count}, (_, i) => ({
				x: random(`${seed}-x-${i}`) * 1080,
				y: random(`${seed}-y-${i}`) * 2200,
				size: mix(minSize, maxSize, random(`${seed}-s-${i}`)),
				v: mix(4, 11, random(`${seed}-v-${i}`)),
				spin: mix(-4, 4, random(`${seed}-r-${i}`)),
				sway: random(`${seed}-w-${i}`) * Math.PI * 2,
			})),
		[count, seed, minSize, maxSize],
	);

	return (
		<AbsoluteFill style={{opacity, filter: blur ? `blur(${blur}px)` : undefined}}>
			{items.map((s, i) => {
				const y = wrap(-120, 2040, s.y + frame * s.v * speed);
				const x = s.x + Math.sin(frame / 22 + s.sway) * 18;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x,
							top: y,
							width: s.size * 0.72,
							height: s.size,
							borderRadius: '50% 50% 46% 54% / 62% 62% 38% 38%',
							transform: `rotate(${s.spin * frame + s.sway * 57}deg)`,
							background:
								'radial-gradient(circle at 35% 30%, #5b5b5b 0%, #1c1c1c 35%, #050505 100%)',
							boxShadow: '0 4px 10px rgba(0,0,0,0.45)',
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};
