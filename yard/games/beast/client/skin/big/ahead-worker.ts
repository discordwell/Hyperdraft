// Shapes the creatures out of clay beside the page (ahead.ts), those one meets first before the others.

import { type Numbers, numbersOf, pictureOf } from './hide.ts';
import { SHAPES as HUNTER } from './scp_939.ts';
import { SHAPES as LAYER } from './scp_3199.ts';
import { SHAPES as REPTILE } from './scp_682.ts';

const tell = (it: Numbers): void => { postMessage(it, { transfer: 'hide' in it ? [it.points.buffer] : [it.index.buffer, ...it.all.map(([, numbers]) => numbers.buffer)] }); };
for (const hide of ['bare', 'shell', 'scaled'] as const) tell(pictureOf(hide));
for (const shape of [...HUNTER, ...LAYER, ...REPTILE]) tell(numbersOf(shape));
postMessage('done');
