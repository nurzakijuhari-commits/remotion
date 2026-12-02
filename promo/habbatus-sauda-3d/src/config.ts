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

export type SceneId =
	| 'hook' | 'seeds' | 'capsule' | 'bottle' | 'trust' | 'price' | 'cta'
	| 'mouth' | 'esophagus' | 'stomach' | 'villi' | 'blood' | 'research' | 'lifestyle' | 'product';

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

export interface SceneTiming {
	id: SceneId;
	from: number;
	durationInFrames: number;
	line: VoiceLine;
}

// `spoken` sizes scenes to the last spoken word instead of the clip length
// (edge-tts clips end with ~0.85s of silence), for tighter pacing.
export const makeTimeline = (ls: VoiceLine[], {gap, tail, spoken}: {gap: number; tail: number; spoken: boolean}) => {
	let from = 0;
	return ls.map((line, i) => {
		const isLast = i === ls.length - 1;
		const len = spoken ? line.words[line.words.length - 1].end + 0.15 : line.duration;
		const durationInFrames = Math.ceil(len * FPS) + LEAD + gap + (isLast ? tail : 0);
		const t: SceneTiming = {id: line.id, from, durationInFrames, line};
		from += durationInFrames;
		return t;
	});
};

export const timeline = makeTimeline(lines, {gap: 8, tail: 30, spoken: false});
export const TOTAL_FRAMES = timeline.reduce((a, s) => a + s.durationInFrames, 0);

// Caption overrides: spoken numbers shown as digits.
// [scene, first word index, last word index, text]
export const captionMerges: [SceneId, number, number, string][] = [
	['capsule', 8, 10, '400MG'],
	['bottle', 0, 1, '60'],
	['trust', 8, 9, '2 JUTA'],
	['price', 3, 8, product.priceNow],
	['product', 1, 3, '400MG'],
];
