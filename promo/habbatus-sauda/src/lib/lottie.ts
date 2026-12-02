// Hand-built Lottie (Bodymovin) animations, played with @remotion/lottie
// (which drives lottie-web frame by frame). Kept as code so colours and
// timing can be tweaked without After Effects.
import type {LottieAnimationData} from '@remotion/lottie';

type RGB = [number, number, number];
const hex = (h: string): RGB => {
	const n = parseInt(h.slice(1), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const still = (k: unknown) => ({a: 0, k});
const tr = () => ({
	ty: 'tr',
	p: still([0, 0]),
	a: still([0, 0]),
	s: still([100, 100]),
	r: still(0),
	o: still(100),
	sk: still(0),
	sa: still(0),
});
const easeOut = {i: {x: [0.2], y: [1]}, o: {x: [0.6], y: [0]}};
const popOut = {i: {x: [0.3, 0.3, 0.3], y: [1.5, 1.5, 1]}, o: {x: [0.5, 0.5, 0.5], y: [0, 0, 0]}};

const layer = (ind: number, nm: string, shapes: unknown[], ks: Record<string, unknown>, op: number) => ({
	ddd: 0,
	ind,
	ty: 4,
	nm,
	sr: 1,
	ks: {
		o: still(100),
		r: still(0),
		p: still([100, 100, 0]),
		a: still([0, 0, 0]),
		s: still([100, 100, 100]),
		...ks,
	},
	ao: 0,
	shapes,
	ip: 0,
	op,
	st: 0,
	bm: 0,
});

/** Yellow disc pops in, then a navy tick draws itself. 200×200, 24 frames. */
export const checkBadge = (disc = '#ffd400', tick = '#071a4d'): LottieAnimationData => {
	const op = 24;
	return {
		v: '5.7.4',
		fr: 30,
		ip: 0,
		op,
		w: 200,
		h: 200,
		nm: 'check-badge',
		ddd: 0,
		assets: [],
		layers: [
			layer(
				1,
				'tick',
				[
					{
						ty: 'gr',
						it: [
							{
								ty: 'sh',
								ks: still({
									i: [[0, 0], [0, 0], [0, 0]],
									o: [[0, 0], [0, 0], [0, 0]],
									v: [[-38, 2], [-12, 28], [40, -30]],
									c: false,
								}),
							},
							{ty: 'st', c: still([...hex(tick), 1]), o: still(100), w: still(18), lc: 2, lj: 2},
							{
								ty: 'tm',
								s: still(0),
								e: {a: 1, k: [{t: 7, s: [0], ...easeOut}, {t: 17, s: [100]}]},
								o: still(0),
								m: 1,
							},
							tr(),
						],
					},
				],
				{},
				op,
			),
			layer(
				2,
				'disc',
				[
					{
						ty: 'gr',
						it: [
							{ty: 'el', p: still([0, 0]), s: still([170, 170]), d: 1},
							{ty: 'fl', c: still([...hex(disc), 1]), o: still(100), r: 1},
							tr(),
						],
					},
				],
				{s: {a: 1, k: [{t: 0, s: [0, 0, 100], ...popOut}, {t: 10, s: [100, 100, 100]}]}},
				op,
			),
		],
	} as unknown as LottieAnimationData;
};

/** Radial burst of 12 rays + ring, for the "2 juta" moment. 400×400, 30 frames. */
export const burst = (color = '#ffd400'): LottieAnimationData => {
	const op = 30;
	const rays = Array.from({length: 12}, (_, i) => {
		const a = (i / 12) * Math.PI * 2;
		const p = (r: number) => [Math.cos(a) * r, Math.sin(a) * r];
		return {
			ty: 'gr',
			it: [
				{ty: 'sh', ks: still({i: [[0, 0], [0, 0]], o: [[0, 0], [0, 0]], v: [p(60), p(185)], c: false})},
				{ty: 'st', c: still([...hex(color), 1]), o: still(100), w: still(i % 2 ? 10 : 16), lc: 2, lj: 2},
				{
					ty: 'tm',
					s: {a: 1, k: [{t: 6, s: [0], ...easeOut}, {t: 22, s: [100]}]},
					e: {a: 1, k: [{t: 0, s: [0], ...easeOut}, {t: 14, s: [100]}]},
					o: still(0),
					m: 1,
				},
				tr(),
			],
		};
	});
	return {
		v: '5.7.4',
		fr: 30,
		ip: 0,
		op,
		w: 400,
		h: 400,
		nm: 'burst',
		ddd: 0,
		assets: [],
		layers: [
			layer(1, 'rays', rays, {p: still([200, 200, 0])}, op),
			layer(
				2,
				'ring',
				[
					{
						ty: 'gr',
						it: [
							{ty: 'el', p: still([0, 0]), s: {a: 1, k: [{t: 0, s: [40, 40], ...easeOut}, {t: 20, s: [360, 360]}]}, d: 1},
							{ty: 'st', c: still([...hex(color), 1]), o: {a: 1, k: [{t: 0, s: [100], ...easeOut}, {t: 20, s: [0]}]}, w: still(8), lc: 2, lj: 2},
							tr(),
						],
					},
				],
				{p: still([200, 200, 0])},
				op,
			),
		],
	} as unknown as LottieAnimationData;
};
