import {gsap} from 'gsap';
import {useLayoutEffect, useRef} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Builds a paused GSAP timeline once, then seeks it to the current Remotion
 * frame on every render. GSAP never runs on its own clock, so every frame is
 * deterministic and renders identically across parallel browser tabs.
 *
 * Selectors passed to the timeline are scoped to the returned ref.
 */
export const useGsapTimeline = (
	build: (tl: gsap.core.Timeline) => void,
) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const scope = useRef<HTMLDivElement>(null);
	const tl = useRef<gsap.core.Timeline | null>(null);

	useLayoutEffect(() => {
		const ctx = gsap.context(() => {
			const timeline = gsap.timeline({paused: true});
			build(timeline);
			tl.current = timeline;
		}, scope);
		return () => ctx.revert();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useLayoutEffect(() => {
		tl.current?.seek(frame / fps, false);
	}, [frame, fps]);

	return scope;
};

/** A GSAP ease as a plain function, for values computed in React. */
export const ease = (name: string) => gsap.parseEase(name) as (p: number) => number;
