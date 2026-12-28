/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The square before the only gate (gate.ts), in the runs in which the Gatehouse Clock stands in the way out, and in those in which
// the Giant sits in the gate itself: nobody pays, and nobody waits. It is painted, and all of the stage is the painting. She
// rides the beam that barred the gate, laid over two blocks since the iron came.

import { fetchClock } from '../clock.ts';
import { halo, push, type Clock } from '../front-parts.ts';
import { fetchPainted, pane } from '../painted.ts';
import { DECK, type SpotSet } from '../spot.ts';

/** Its size in px; where her wheels are on the beam, further along it where the gate has to be nearer to her, and where the torch's flame is, from its top left corner; and how much of its width the stage shows, whatever the stage's shape. */
const SQUARE = { url: Object.values(import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/bg.square.webp', { query: '?url', import: 'default', eager: true }))[0]!, wide: 1536, high: 1024, wheels: [300, 673], along: [490, 691], flame: [962, 296], shown: 1480 } as const;
/** From where to where the pane goes in shares of the stage, across and down: the picture travels on to the right as a fight ends (table.tsx `TRAVELS`), and there the painting is turned over at its edge. */
const PANE = { left: -.1, right: 1.35, over: .06 } as const;
/** How far behind her feet it hangs, in the deck's units. */
const BACK = 40;

const set: SpotSet = {
  ground: 'none',
  skyline: { far: () => undefined },
  async fetch(id) { await Promise.all([fetchPainted(SQUARE.url), ...(id === 'gate-clock' ? [fetchClock()] : [])]); },
  build(k) {
    const { hero, x, deck } = k, { flame, shown } = SQUARE, wheels = k.id === 'gate-giant' ? SQUARE.along : SQUARE.wheels, clock: Clock = { value: 0 };
    // It fills the stage from where it hangs as it would from the deck.
    const nearer = 1+BACK*DECK.unit/(5-DECK.z), w = (x(PANE.right)-x(PANE.left))*nearer, h = 1000*(1+2*PANE.over)*nearer;
    const square = pane(deck, SQUARE.url, w, h, [(x(PANE.left)+x(PANE.right))/2*nearer, 0, -BACK], clock, `
      vec2 s=vec2(mix(${PANE.left.toFixed(3)},${PANE.right.toFixed(3)},st.x),mix(${(1+PANE.over).toFixed(3)},${(-PANE.over).toFixed(3)},st.y));
      vec2 q2=(vec2(${wheels.join('.,')}.)+(s-vec2(${hero.x.toFixed(4)},${hero.y.toFixed(4)}))*${shown}.*vec2(1.,1./wide))/vec2(${SQUARE.wide}.,${SQUARE.high}.);
      p=vec2(1.-abs(1.-abs(q2.x)),1.-q2.y);`).material;
    const wide = { value: 2 };
    square.fragmentShader = `uniform float wide; ${square.fragmentShader}`; square.uniforms['wide'] = wide;
    // Nothing is seen through it.
    square.transparent = false; square.depthWrite = true;
    const torch = k.pin(.5, .1, DECK.z-.02), light = halo(torch, 230, [0, 0, 0], '1.,.56,.2', clock, .5);
    return {
      fit(a) { wide.value = a; k.move(torch, { x: hero.x+(flame[0]-wheels[0])/shown, y: hero.y+(flame[1]-wheels[1])*a/shown }); },
      idle(time) { clock.value = time; push(light, time === 0 ? .8 : .8+.14*Math.sin(time*11)+.1*Math.sin(time*7.3)); },
    };
  },
};
export default set;
