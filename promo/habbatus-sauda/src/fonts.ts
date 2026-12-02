import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Fonts are bundled in public/fonts (Anton + Poppins, SIL Open Font License)
// so renders work offline and are fully deterministic.
export const display = 'Anton';
export const body = 'Poppins';

loadFont({family: display, url: staticFile('fonts/Anton-Regular.woff2')});
for (const weight of ['500', '600', '700', '800', '900']) {
	loadFont({family: body, url: staticFile(`fonts/Poppins-${weight}.woff2`), weight});
}
