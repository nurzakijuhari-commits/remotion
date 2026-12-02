import {spring} from 'motion';

/**
 * Physical spring from the `motion` library, sampled at a frame.
 * Returns 0 → 1 (with overshoot) starting at `delay` frames.
 */
export const motionSpring = (
	frame: number,
	fps: number,
	{delay = 0, stiffness = 170, damping = 12, mass = 1} = {},
) => {
	const t = ((frame - delay) / fps) * 1000;
	if (t <= 0) return 0;
	const gen = spring({keyframes: [0, 1], stiffness, damping, mass});
	return gen.next(t).value as number;
};
