import voice from './voice.json';

// Every fact shown on screen lives here, so it can be updated when the
// listing changes without touching the animation code.
// Compliance: only factual claims (contents, MAL/Halal, units sold, price).
// No disease, immunity or "what it does in the body" claims, no testimonials
// (Medicines (Advertisement and Sale) Act 1956, TikTok health-claims policy).
export const product = {
	brand: 'MEXBLU',
	name: 'Habbatus Sauda',
	dose: '400MG',
	capsules: 60,
	mal: 'MAL22026133TC',
	// Fill in if the seller gives you a Medicine Advertisements Board approval number.
	kkliu: '',
	unitsSold: '2 JUTA+',
	priceNow: 'RM30.50',
	priceWas: 'RM39.00',
	discount: '-22%',
};

export const colors = {
	bg: '#0a1740',
	navy: '#071a4d',
	royal: '#1f3fe0',
	sky: '#3fa9ff',
	gold: '#ffc94a',
	yellow: '#ffd400',
	red: '#ff2d55',
	white: '#ffffff',
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export type SceneId = 'hook' | 'seeds' | 'capsule' | 'bottle' | 'trust' | 'price' | 'cta';

export interface VoiceLine {
	id: SceneId;
	text: string;
	duration: number;
	words: {text: string; start: number; end: number}[];
}

export const lines = voice as VoiceLine[];

// Each scene lasts as long as its voice line plus a short breath.
// The voice starts LEAD frames into the scene so the cut lands first.
export const LEAD = 4;
const GAP = 8;
const TAIL = 30;

export interface SceneTiming {
	id: SceneId;
	from: number;
	durationInFrames: number;
	line: VoiceLine;
}

export const timeline: SceneTiming[] = (() => {
	let from = 0;
	return lines.map((line, i) => {
		const isLast = i === lines.length - 1;
		const durationInFrames = Math.ceil(line.duration * FPS) + LEAD + GAP + (isLast ? TAIL : 0);
		const t = {id: line.id, from, durationInFrames, line};
		from += durationInFrames;
		return t;
	});
})();

export const TOTAL_FRAMES = timeline.reduce((a, s) => a + s.durationInFrames, 0);

// Caption overrides: spoken numbers shown as digits.
// [scene, first word index, last word index, text]
export const captionMerges: [SceneId, number, number, string][] = [
	['capsule', 8, 10, '400MG'],
	['bottle', 0, 1, '60'],
	['trust', 8, 9, '2 JUTA'],
	['price', 3, 8, product.priceNow],
];
