// Dev helper: render several stills with one bundle.  node scripts/stills.mjs 10 90 200
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = process.env.REMOTION_CHROME ?? null;
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({serveUrl, id: process.env.COMP ?? 'HabbatusSauda3D', browserExecutable, chromiumOptions});
for (const frame of frames) {
	await renderStill({serveUrl, composition, frame, output: `out/still-${frame}.jpg`, imageFormat: 'jpeg', jpegQuality: 80, scale: 0.5, browserExecutable, chromiumOptions});
	console.log('frame', frame);
}
