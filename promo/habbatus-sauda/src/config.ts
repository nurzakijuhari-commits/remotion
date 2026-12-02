// Every fact shown on screen lives here, so it can be updated when the
// listing changes (price, flash sale) without touching the animation code.
// Only put compliance-safe facts here: no disease, immunity or stress claims,
// no testimonials (Medicines (Advertisement and Sale) Act 1956).
export const product = {
	brand: 'MEXBLU',
	name: 'Habbatus Sauda',
	dose: '400mg',
	capsules: 60,
	mal: 'MAL22026133TC',
	// Fill in if the seller gives you a Medicine Advertisements Board approval number.
	kkliu: '',
	unitsSold: 2_000_000,
	shopRating: '96.4%',
	priceNow: 30.5,
	priceWas: 39,
	discount: '-22%',
};

export const perCapsule = (product.priceNow / product.capsules).toFixed(2);

export const colors = {
	navy: '#071a4d',
	navyDeep: '#040f30',
	royal: '#1f3fe0',
	sky: '#3fa9ff',
	yellow: '#ffd400',
	orange: '#ff5a1f',
	red: '#ff2d55',
	white: '#ffffff',
	seed: '#141414',
};

export const FPS = 30;

// Scene boundaries in frames (30fps). Total 26s.
export const scenes = {
	hook: {from: 0, durationInFrames: 105},
	reveal: {from: 100, durationInFrames: 145},
	trust: {from: 240, durationInFrames: 170},
	proof: {from: 405, durationInFrames: 125},
	price: {from: 525, durationInFrames: 155},
	cta: {from: 675, durationInFrames: 105},
};

export const TOTAL_FRAMES = 780;
