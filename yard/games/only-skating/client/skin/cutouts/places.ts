// The places as paintings. Whatever has its three pictures (art/painted/lay.py: what is far, the ground, and what moves in it
// where something does) is one of these with no line here: the ground is cut where she stops riding and where the floor
// begins, goes on to both sides as far as the stage does, and a block of it stands under whoever stands higher. A line
// here says what burns in a picture, where hers ends, and what moves and how.

import * as T from 'three';
import { chalkOn } from '../chalk.ts';
import { SET } from '../../shape.tsx';
import { SPOTS, spotOf, type SpotId } from '../../spots.ts';
import { TIPPED, TIPS, tipsFor } from '../../tips.ts';
import { file, fileOf } from './files.ts';
import { house, housePictures } from './house.ts';
import { pane } from './pane.ts';
import { paintedPlace, stone, type Layer } from './place.ts';
import { GROUNDS } from './sheets.ts';
import { SPECIMENS, shards, specimenPictures } from './specimens.ts';
import { sheetOf } from './who.ts';

/**
 * Something that moves, out of the place's sheet of things (`moves-<sheet>`). `at`: where on the stage its foot is, in shares;
 * `size`: how high one px of it is, in heights of the stage. `part`: in which part of the move it is its turn. `does`:
 * `drops` it tips, falls and is gone; `grows` it was not there and is; `goes` it is carried over `to`; `passes` the same, and is
 * there only on its way; `falls` it comes down where the trick names somebody, else on the floor under it, and stays; `topples` it
 * goes over to the left (`flip`: to the right) and lies; `shows` it is there from then on, and `hides` until then; `stays` it only
 * moves as `rings` says; `visits` it comes down hard on whom the trick names, else on `to`, stands there and goes back where it was.
 */
type Thing = {
  readonly cut: string; readonly at: readonly [across: number, down: number]; readonly size: number;
  readonly does: 'drops' | 'grows' | 'goes' | 'passes' | 'falls' | 'topples' | 'shows' | 'hides' | 'stays' | 'visits'; readonly to?: readonly [across: number, down: number, larger?: number];
  /** It isn't there before its move begins. */
  readonly late?: true;
  /** How often it turns over on its way; and the move at which it swings from where it hangs. */
  readonly rolls?: number; readonly rings?: string;
  /** It lies behind whoever stands there: in the shade, a little out of focus, all the time. */
  readonly far?: true;
  readonly part?: readonly [from: number, to: number]; readonly z?: number; readonly flip?: true;
  /** One of several alike, of which only the one goes that stands nearest to whom the trick names, and stays gone; where it names nobody, they go one after another. */
  readonly each?: true;
  /** Its place is its own, whomever the trick names. */
  readonly own?: true;
  /** It is out of the picture while one of these is under way, and there again after it. */
  readonly out?: readonly string[];
  /** It hangs behind the lane she rides: in the shade and out of focus, until it moves. */
  readonly back?: true;
};
type Row = {
  readonly fires?: Layer['fires'];
  /** What moves, turns, comes on or goes out where it is painted (place.ts). */
  readonly stirs?: Layer['stirs'];
  /** Only what lies under this line of the far picture is near: it moves before the rest as she rides. */
  readonly near?: NonNullable<Layer['under']>;
  /** Where the chalk is on the thing the place's trick is done to, on the stage, and how large; a place with none of its own there is not chalked. */
  readonly sign?: readonly [across: number, down: number, size?: number];
  /** Water before the floor, as high as `level` says, and `floods` of it over whoever stands there. */
  readonly water?: { readonly level: string; readonly floods: string };
  /** How far across the stage what she rides ends. */
  readonly ends?: number;
  /** The sheet of what moves, and what it does by the names the spot gives (../../spots.ts `moves`). */
  readonly sheet?: string; readonly moves?: Readonly<Record<string, readonly Thing[]>>;
};

/** The larder's shelves over and under hers, from the top one down: each comes down on its own turn. */
const SHELVES: readonly Thing[] = ([['jars', .115], ['boots', .245], ['cash', .355], ['hams', .455]] as const).map(([cut, down], i) => ({ cut, at: [.13, down], size: .00052, does: 'drops', part: [i/4, (i+1)/4], z: 1.8, back: true }));
const ROWS: Readonly<Partial<Record<SpotId, Row>>> = {
  // ---- the city: act 1's things lie on two sheets ----
  stair: { sign: [.47, .66, .5], sheet: 'act1-a', moves: {
    // Two hats go on down the steps without the men under them.
    helmets: [{ cut: 'helmet', at: [.52, .42], to: [.46, .735], size: .00034, does: 'goes', rolls: -2, late: true, z: 2.4 }, { cut: 'helmet', at: [.55, .38], to: [.6, .74], size: .00034, does: 'goes', rolls: 1.6, late: true, part: [.12, 1], z: 2.5 }],
    pram: [{ cut: 'barrow', at: [.5, .66], to: [.43, .735, 1.25], size: .00052, does: 'goes', z: 2 }] } },
  // Bells stand down the middle of it, and all of them swing.
  'stair-dawn': { sign: [.68, .62, .36], stirs: [.09, .2, .31, .42].map((v, i) => ({ move: 'bell', at: [.672, v] as const, r: [.022, .05] as const, about: [.672, v-.04] as const, sways: .3+.03*i })) },
  // It comes all the way down on its own.
  'stair-dusk': { sign: [.52, .34, .4], sheet: 'act1-a', moves: { pram: [{ cut: 'barrow', at: [.52, .36], to: [.47, .735, 3.4], size: .00018, does: 'goes', z: 2.2 }] } },
  foot: { sign: [.475, .72, .6], stirs: ([.42, .62, .82] as const).map((u, i) => ({ move: 'steps', at: [u, .42], r: [.16, .13], light: 1.75, part: [i/3, (i+1)/3] })) },
  'foot-night': { sign: [.475, .72, .6], stirs: ([.42, .62, .82] as const).map((u, i) => ({ move: 'flight', at: [u, .42], r: [.16, .13], light: 2, part: [i/3, (i+1)/3] })) },
  shrine: { sign: [.655, .3, .7], stirs: [{ move: 'wheels', at: [.658, .19], r: [.16, .24], turns: Math.PI }] },
  'shrine-late': { sign: [.655, .3, .7], stirs: [{ move: 'wheel', at: [.66, .3], r: [.2, .2], light: 1.7 }] },
  wanted: { sign: [.68, .34, .8], sheet: 'act1-a', moves: { poster: [{ cut: 'poster', at: [.69, .43], size: .00085, does: 'drops', late: true, z: 1.5 }] } },
  // Each of the three hangs over a man of its own, the smallest first.
  bells: { sign: [.475, .4, .7], sheet: 'act1-a', stirs: [{ move: 'great-bell', at: [.503, .235], r: [.1, .14], about: [.503, .1], sways: .2 }],
    moves: Object.fromEntries(([[.555, .8], [.743, 1], [.912, 1.2]] as const).map(([u, k], i) => [`fall-${i+1}`, [{ cut: 'bell', at: [u, -.02], size: .00062*k, does: 'falls', rings: `bell-${i+1}`, z: 2.3 }]])) },
  // The cloth is torn off and there is a light in every window.
  'square-asleep': { stirs: [[.768, .188], [.85, .182], [.94, .176]].map(([u, v]) => ({ move: 'windows', at: [u!, v!] as const, r: [.02, .046] as const, lit: .62 })) },
  scales: { sign: [.47, .42, .6], stirs: ([.477, .885] as const).map((u) => ({ move: 'scales', at: [u, .22], r: [.12, .24], about: [.683, .02], sways: .13 })) },
  tram: { stirs: [{ move: 'doors', at: [.7, .3], r: [.05, .035], box: true, lit: .6 }] },
  // Out of the dark, past the stop and through whoever stands on the line.
  'tram-night': { sheet: 'act1-b', moves: { tram: [{ cut: 'tram', at: [1.6, .74], to: [-.7, .74], size: .00078, does: 'passes', z: 3 }] } },
  nave: { sign: [.66, .3, .8], stirs: [{ move: 'reflection', at: [.7, .19], r: [.18, .2], about: [.7, -.15], sways: .09 }] },
  'nave-labelled': { sign: [.66, .3, .8], sheet: 'act1-a', moves: { stopper: [{ cut: 'stopper', at: [.3, .6], size: .00016, does: 'falls', late: true, z: 3 }] } },
  statue: { sign: [.725, .5, .45], sheet: 'act1-a', moves: { statue: [{ cut: 'statue', at: [.74, .735], size: .00095, does: 'topples', z: 1.9 }] } },
  bridge: { sheet: 'act1-b', moves: { parapet: [{ cut: 'stones', at: [.36, .66], size: .00042, does: 'drops', late: true, z: 3.1 }] } },
  // ---- under it ----
  drain: { sign: [.55, .5, .7], sheet: 'under', stirs: [{ move: 'bones', at: [.6, .25], r: [.2, .28], light: 1.6 }], moves: { bones: [{ cut: 'plug', at: [.56, .72], size: .0008, does: 'drops', z: 1.6 }] } },
  safety: { sign: [.5, .56, .5], sheet: 'under', moves: { rules: [{ cut: 'guests', at: [.5, .735], size: .0007, does: 'hides', z: 1.6 }, { cut: 'dust', at: [.5, .735], size: .0007, does: 'shows', part: [.96, 1], z: 1.6 }] } },
  reading: { sign: [.47, .4, .6], sheet: 'under', moves: { lamp: [{ cut: 'pillar', at: [.47, .735], size: .0011, does: 'hides', part: [0, .3], z: 1.6 }, { cut: 'cloud', at: [.47, .735], size: .0011, does: 'passes', part: [.05, 1], z: 1.7 }] } },
  no: { ends: .36, fires: [[.066, .345, .022]] },
  // ---- the front ----
  // A trick whose thing is not painted yet has nothing under its name: the chalk is struck through all the same.
  trench: { sign: [.56, .5, .5], stirs: [{ move: 'daylight', at: [.56, .46], r: [.09, .17], light: 2.4 }] },
  'trench-tolls': { sheet: 'act2-a', moves: { poles: [.44, .7].flatMap((u) => [{ cut: 'weight', at: [u, .735] as const, size: .0011, does: 'stays' as const, z: 1.5 }, { cut: 'bar', at: [u, .575] as const, size: .0011, does: 'goes' as const, rolls: -.22, z: 1.6 }]) } },
  // He is dragged along behind her by his hold.
  lander: { sheet: 'act2-c', moves: { furrow: [{ cut: 'furrow', at: [.5, .76], size: .00075, does: 'grows', z: 2.9 }] } },
  // Three holes and three men; the one she stops in caves in.
  bitten: { sign: [.52, .6, .6], sheet: 'act2-a', moves: { holes: [.5, .68, .86].flatMap((u) => [{ cut: 'hole', at: [u, .75] as const, size: .0011, does: 'hides' as const, each: true as const, z: 1.5 }, { cut: 'fallen', at: [u, .75] as const, size: .0011, does: 'grows' as const, each: true as const, z: 1.5 }]) } },
  // What is left of the stair is eaten a step at a time, from the top.
'bitten-more': { sheet: 'act2-a', moves: { steps: Array.from({ length: 6 }, (_, i) => ({ cut: 'step', at: [.74-.05*i, .36+.065*i] as const, size: .0009, does: 'hides' as const, part: [i/6, (i+1)/6] as const, z: 1.4+i*.01 })) } },
  // It comes down on whoever has given her his licence, and goes up again.
  toll: { sheet: 'act2-a', moves: { stamp: [{ cut: 'stamp', at: [.47, .3], to: [.52, .735], size: .0011, does: 'visits', z: 2.6 }] } },
  'toll-more': { sheet: 'act2-a', moves: { forms: [[.47, .735, .5, 1], [.465, .535, 0, .5]].map(([u, v, from, to]) => ({ cut: 'bundle', at: [u!, v!] as const, size: .00085, does: 'drops' as const, part: [from!, to!] as const, z: 1.5 })) } },
  crater: { stirs: [{ move: 'chains', at: [.71, .22], r: [.3, .3], about: [.71, -.2], sways: .07 }] },
  // The harder he is going to hit, the brighter the lamp over the ring.
  'crater-ring': { stirs: [{ move: 'fists', at: [.72, .13], r: [.05, .05], light: 1.6 }, { move: 'fists', at: [.55, .42], r: [.3, .12], light: 1.35 }, { move: 'chains', at: [.54, .3], r: [.16, .1], about: [.54, .1], sways: .05 }] },
  gun: { stirs: [{ move: 'floater', at: [.8, .1], r: [.05, .16], about: [.785, -.04], sways: .25 }] },
  // Each match of his fans the embers it stands in.
  'gun-embers': { stirs: [{ move: 'letters', at: [.78, .4], r: [.2, .11], light: 2.1 }] },
  // They stand in front of him, and go over on the others.
  pots: { sheet: 'act2-b', moves: { pots: [{ cut: 'pots', at: [.44, .745], size: .00115, does: 'topples', flip: true, z: 2.2 }] } },
  // It has hung over the edge for years.
  flyover: { sheet: 'act2-b', moves: { gap: [], lorry: [{ cut: 'lorry', at: [.875, .468], size: .0005, does: 'drops', z: 1.2 }] } },
  // At the eighth card the fire under it roars, and it boils over.
  engine: { sign: [.87, .38, .6], stirs: [{ move: 'lid', at: [.823, .3], r: [.07, .09], light: 1.9 }], fires: [[.823, .3, .03]], sheet: 'act2-b',
    moves: { lid: [[.78, .5], [.83, .58], [.74, .66]].map(([u, from]) => ({ cut: 'steam', at: [u!, .42] as const, to: [u!+.05, .2, 1.8] as const, size: .0007, does: 'passes' as const, part: [from!, 1] as const, z: 1.4 })) } },
  // The pot goes over to the right and rolls out over them, as many as there is heat for, one after another; or he brings it to her.
  camp: { sheet: 'act2-c', fires: [[.55, .36, .05], [.75, .4, .05], [.4, .33, .03], [.92, .33, .03]], stirs: [{ move: 'heat', at: [.7, .42], r: [.32, .1], light: 1.6 }], moves: {
    ...Object.fromEntries(Object.entries(TIPPED).map(([name, pots]) => [name, Array.from({ length: pots }, (_, i) => ({ cut: 'tipped', at: [.44, .735] as const, to: [1.35, .735] as const, size: .0011, does: 'passes' as const, flip: true as const, z: 2.6+i*.1, part: [(TIPS.apart*i+90)/tipsFor(pots), (TIPS.apart*i+TIPS.down+TIPS.out)/tipsFor(pots)] as const }))])),
    dips: [{ cut: 'pot', at: [.42, .735], to: [.22, .36], size: .0011, does: 'visits', out: Object.keys(TIPPED), z: 1.6 }, { cut: 'gush', at: [.165, .61], size: .0011, does: 'passes', part: [.26, .62], z: 3.6 }] } },
  // What moves there is in the Brothers' own hands (pair.ts).
  'camp-plank': { moves: { plank: [], plank2: [] } },
  larder: { sign: [.336, .525, .9], ends: .33, fires: [[.85, .275, .03]], sheet: 'larder', moves: { shelves: SHELVES } },
  // ---- the museum ----
// What she keeps in her hand lies under glass from the end of her turn to the start of her next, one board on the other.
  plinths: { sheet: 'act3-a', moves: { case: [{ cut: 'case', at: [.44, -.08], size: .00118, does: 'falls', own: true, z: 2.3 }], kept: Array.from({ length: 6 }, (_, i) => ({ cut: 'board', at: [.44, .7-.066*i] as const, size: .00055, does: 'shows' as const, part: [i/10, (i+1)/10] as const, z: 2.34 })) } },
  // Each lock turns as she has another kind of trick on her bar, and with three turned there is light in the gap of the door.
  cart: { stirs: [...([[.583, .277], [.647, .062], [.767, .247]] as const).map(([u, v], i) => ({ move: `sun-${i+1}`, at: [u, v] as const, r: [.056, .085] as const, turns: 2.1 })), { move: 'sea', at: [.672, .25], r: [.013, .3], box: true, light: 3.4 }] },
  // The two step back into the wall, and it is dark in the new niche.
  'cart-again': { stirs: [{ move: 'curtain', at: [.24, .3], r: [.05, .16], light: .35 }, { move: 'curtain', at: [.67, .22], r: [.2, .3], light: .55 }] },
  // A hole through a plate for each it goes through, at the least; the last says so of all that come after it.
  stalls: { sheet: 'act3-a', moves: { stars: ([[.352, .46], [.398, .585], [.365, .6], [.402, .465], [.376, .53]] as const).map(([u, v], i) => ({ cut: 'hole', at: [u, v+.03] as const, size: .0003, does: 'shows' as const, part: [i/5, (i+1)/5] as const, z: -1.2 })) } },
  // One ledge after another is lit, a trick each.
  plaza: { stirs: [.44, .53, .62, .71, .8, .9].map((u, i) => ({ move: 'ledges', at: [u, .445] as const, r: [.04, .05] as const, box: true as const, light: 1.28, part: [i/6, (i+1)/6] as const })) },
  // A rope for each who is about to take one of her tricks.
  'plaza-roped': { sheet: 'act3-a', moves: { rope: [{ cut: 'rope', at: [.5, .765], size: .00095, does: 'shows', z: 3.3 }], rope2: [{ cut: 'rope', at: [.76, .765], size: .00095, does: 'shows', z: 3.3 }] } },
  // The third trick of a turn stands in his shadow.
  dial: { stirs: [{ move: 'shadow', at: [.31, .446], r: [.24, .055], about: [.56, .42], turns: .05, light: .62 }] },
  // Everything steel on the wall shakes as it lets go of her trick.
  frame: { stirs: [{ move: 'frame', at: [.762, .313], r: [.06, .13], about: [.762, .19], sways: .3 }, { move: 'frame', at: [.905, .255], r: [.07, .14], about: [.905, .13], sways: .34 }, { move: 'frame', at: [.63, .19], r: [.05, .09], about: [.63, .11], sways: .26 }] },
  // The one she has not landed on goes, and what he carried is flung on the heap.
  'frame-sold': { stirs: [{ move: 'paddle', at: [.88, .33], r: [.16, .12], about: [.88, .5], sways: .09 }, { move: 'paddle', at: [.1, .31], r: [.14, .12], about: [.1, .5], sways: .07 }] },
  // While the line she has would clear the room the ceiling sags, and what holds it together runs out of its cracks.
  buffet: { sheet: 'act3-a', moves: { cloth: [{ cut: 'slab', at: [.62, -.03], to: [.62, .26], size: .0019, does: 'goes', z: 1.2 }, { cut: 'dust', at: [.5, .745], size: .0009, does: 'grows', z: 1.5 }, { cut: 'dust', at: [.7, .745], size: .0011, does: 'grows', part: [.3, 1], z: 1.4 }] } },
  // A finger is in the dark for each trick on her bar; the fist comes down on her.
  sword: { sheet: 'act3-a', stirs: [[.685, .175], [.752, .07], [.806, .045], [.845, .075], [.877, .125]].map(([u, v], i) => ({ move: 'hand', at: [u!, v!] as const, r: [.03, .08] as const, light: .5, part: [i/5, (i+1)/5] as const })),
    moves: { fist: [{ cut: 'fist', at: [.17, -.05], to: [.17, .6], size: .0012, does: 'visits', own: true, z: 3.7 }] } },
  // The ditch he was taken with fills with what runs off into it.
  ditch: { water: { level: 'level', floods: 'water' } },
  // One bundle comes out of the wall and down to him.
  post: { sheet: 'act2-a', moves: { letter: [{ cut: 'bundle', at: [.52, .36], size: .00034, does: 'falls', late: true, z: 2.6 }] } },
  // Where things hung the wall is a shade lighter as soon as he has nothing to do.
  empty: { stirs: ([[.567, .174, .075, .11], [.449, .125, .03, .045], [.449, .235, .035, .05], [.674, .1, .03, .045], [.674, .21, .03, .045]] as const).map(([u, v, a, b]) => ({ move: 'shapes', at: [u, v] as const, r: [a, b] as const, box: true as const, light: 1.45 })) },
  // The lamps in the case go up for a new number.
  'old-stairs': { stirs: [{ move: 'wall', at: [.673, .2], r: [.155, .22], box: true, light: 1.35 }] },
  // The door at the end stands open a little further for each who has gone.
  queue: { stirs: [[.5125, .007], [.505, .015], [.497, .023]].map(([u, r], i) => ({ move: 'number', at: [u!, .256] as const, r: [r!, .135] as const, box: true as const, lit: .75, part: [i/3, (i+1)/3] as const })) },
};

/** Brown water in front of everybody's feet, painted as such things are: flat, a pale line along its edge and strokes of the brush in it. */
function pond() {
  const u = { time: { value: 0 }, wide: { value: 2.56 }, full: { value: 0 } };
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float time, wide, full; varying vec2 st;
      float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y); }
      void main(){
        vec2 p=vec2(st.x*wide,st.y*full); float deep=full-p.y, wave=.006*sin(p.x*21.+time*1.7)+.004*sin(p.x*47.-time*2.3), top=deep-.012-wave;
        if(top<0.) discard;
        float strokes=n(vec2(p.x*7.-time*.12,deep*70.))*.6+n(vec2(p.x*22.+time*.2,deep*150.))*.4;
        vec3 c=mix(vec3(.2,.17,.12),vec3(.07,.065,.055),smoothstep(0.,.2,deep)); c+=vec3(.2,.18,.13)*smoothstep(.62,.8,strokes)*(1.-smoothstep(.0,.16,deep));
        c=mix(c,vec3(.72,.68,.56),(1.-smoothstep(.0,.009,top))*(.5+.5*n(vec2(p.x*40.,1.))));
        gl_FragColor=vec4(c,mix(.86,.97,smoothstep(0.,.1,deep)));
      }` }));
  mesh.frustumCulled = false; mesh.renderOrder = 60;
  return { mesh, stands(time: number, aspect: number, floor: number, level: number, flood: number): void {
    // As it fills it comes up over everybody's boots; the flood goes on up over whoever stands there, and falls again.
    const up = flood > 0 && flood < 1 ? Math.sin(Math.PI*flood)**.7 : 0, top = floor+.03-.1*Math.min(1, level)-.34*up, z = 3.6, near = 5-z, high = Math.max(.002, 1.02-top);
    mesh.visible = level > .02 || (flood > 0 && flood < 1); u.time.value = time; u.wide.value = aspect; u.full.value = high;
    mesh.scale.set(aspect*1.1*near, high*near, 1); mesh.position.set(0, (.5-(top+high/2))*near, z);
  } };
}

/** How large a far picture stands: its middle line, where the ledge in it was, lies on the floor's own. */
const FAR = { wide: 1536, high: 1024, size: 2.5, covers: 1.1, fills: 1.02 } as const;
const ENDS = .3;
/** How wide the block under somebody who stands higher is, in heights of the stage. */
const BLOCK = .36;

const soft = (n: number): number => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
/** The Last Park is no spot of the map's, has no trick of its own and nobody stands on anything in it: they are in the air there, or bring what they sit on. */
export type PlaceId = SpotId | 'last-park';
const levelsOf = (id: PlaceId) => (id === 'last-park' ? { ...SET[id], perches: [], sign: null, moves: [] as readonly string[], set: undefined } : { ...spotOf(id), sign: SPOTS[id].sign, moves: SPOTS[id].moves as readonly string[] });
const rowOf = (id: PlaceId): Row => (id === 'last-park' ? {} : ROWS[id] ?? {});
const setOf = (id: PlaceId): string => (GROUNDS[id] === undefined ? levelsOf(id).set ?? id : id);

/** What of a place's pictures there have to be; null where one is missing, so that it stands as it always did. */
export function picturesOf(id: PlaceId): readonly string[] | null {
  const key = setOf(id), row = rowOf(id), far = fileOf(`place.${key}-far`), ground = fileOf(`place.${key}-ground`);
  if (far === null || ground === null || GROUNDS[key] === undefined) return null;
  // What moves there is the place's own trick: without it nobody sees that he has done it.
  const told = (m: string): boolean => row.moves?.[m] !== undefined || row.stirs?.some((s) => s.move === m) === true || row.water?.level === m || row.water?.floods === m || Object.values(row.moves ?? {}).some((all) => all.some((x) => x.rings === m));
  if (!levelsOf(id).moves.every(told) || (row.sheet !== undefined && sheetOf(`moves-${row.sheet}`) === null)) return null;
  return [far, ground, ...(row.sheet === undefined ? [] : [file(`moves-${row.sheet}`)]), ...(id === 'last-park' ? housePictures() : id === SPECIMENS ? specimenPictures() : [])];
}

export function placeOf(id: PlaceId): ReturnType<typeof paintedPlace> {
  const key = setOf(id), row = rowOf(id), { hero, floor, perches, sign } = levelsOf(id), g = GROUNDS[key]!, url = file(`place.${key}-ground`), far = file(`place.${key}-far`);
  const layer: Layer = { url: far, ...FAR, z: -2.4, on: [.5, .5], at: [.5, floor+.004], ...(row.fires ? { fires: row.fires } : {}), ...(row.stirs ? { stirs: row.stirs } : {}) };
  let place: ReturnType<typeof paintedPlace> | null = null;
  place = paintedPlace(row.near === undefined ? [layer] : [{ ...layer, z: -9 }, { ...layer, z: -1.4, under: row.near }], (root) => {
    // The chalk needs something to lie on: the wall that is painted there.
    const wall = new T.Mesh(new T.PlaneGeometry(40, 20), new T.MeshBasicMaterial({ colorWrite: false })), chalk = new T.Group();
    // Behind the painting, which is drawn over it and hides nothing of the chalk.
    wall.position.z = (row.near === undefined ? -2.4 : -1.4)-.02; chalk.add(wall); root.add(chalk);
    const mark = sign === null || row.sign === undefined ? null : chalkOn(chalk, () => ({ x: row.sign![0], y: row.sign![1], size: row.sign![2] ?? .8 }));
    // Hers and the floor in one piece, and on to both sides from it.
    const whole = 1/g.wide, own = stone(url, 20), left = stone(url, 19, [0, g.ends*.9*whole]), right = stone(url, 19, [Math.min(.9, (g.toe+30)*whole), .985]);
    const blocks = perches.map(() => { const b = stone(url, 18, [Math.min(.9, (g.toe+30)*whole), .985]); b.block(); return b; });
    for (const { m } of [own, left, right, ...blocks]) { m.position.z = 3.2; root.add(m); }
    const things = Object.entries(row.moves ?? {}).flatMap(([move, all]) => all.map((thing, i) => {
      const p = pane(file(`moves-${row.sheet}`), sheetOf(`moves-${row.sheet}`)!), at = new T.Group();
      p.uniforms.grounded.value = 0; p.mesh.renderOrder = 9+i; at.position.z = thing.z ?? 2; at.add(p.mesh); root.add(at);
      const alike = all.filter((x) => x.each && x.cut === thing.cut);
      return { move, thing, p, at, near: 5-(thing.z ?? 2), nth: alike.indexOf(thing), alike };
    }));
    /** Which of those alike have gone, by their move. */
    const gone = new Map<string, Set<number>>();
    /** How far along one of several alike is. */
    const ofEach = (move: string, nth: number, alike: readonly Thing[]): number => {
      const far = place!.done(move), whom = place!.where(move), went = gone.get(move) ?? gone.set(move, new Set()).get(move)!;
      if (whom === null) {
        if (went.size !== Math.round(far*alike.length)) { went.clear(); alike.forEach((_, i) => { if (far*alike.length >= i+1) went.add(i); }); }
        return went.has(nth) ? 1 : Math.min(1, Math.max(0, far*alike.length-went.size-alike.slice(0, nth).filter((_, i) => !went.has(i)).length));
      }
      const off = (i: number): number => Math.abs(alike[i]!.at[0]-whom[0]), his = alike.reduce((best, _, i) => (off(i) < off(best) ? i : best), 0);
      if (far >= 1) went.add(his);
      return went.has(nth) ? 1 : nth === his ? far : 0;
    };
    const water = row.water === undefined ? null : pond(); if (water !== null) root.add(water.mesh);
    const all = id === 'last-park' && housePictures().length > 0 ? house({ z: layer.z, middle: layer.at[1], size: (a) => Math.max(FAR.size, FAR.fills*a), floor }) : null; if (all !== null) root.add(all.root);
    const glass = id === SPECIMENS ? shards(floor) : null; if (glass !== null) root.add(glass.root);
    let wide = 2.56;
    return {
      fit(a) {
        wide = a; mark?.fit(a); all?.fit(a); glass?.fit(a);
        const px = (floor-hero.y)/(g.floor-g.ledge), x = (row.ends ?? ENDS)*a-g.ends*px, top = hero.y-g.ledge*px, w = g.wide*px*.985, h = g.high*px;
        own.lay(a, x, top, w, h, 0, .985);
        const more = Math.max(0, x+.12); left.lay(a, x-more, top, more, h, -more/px*whole, 0);
        const over = Math.max(.02, 1.32*a-(x+w)); right.lay(a, x+w-.001, top, over, h, .985, .985+over/px*whole);
        blocks.forEach((b, i) => { const p = perches[i]!, high = floor-p.y+.01, from = (g.toe+40+i*60)*whole; // One at the end of the stage goes on out of it.
          const w = p.x > .7 ? 1.32*a-p.x*a+BLOCK/2 : BLOCK;
          b.lay(a, p.x*a-BLOCK/2, p.y, w, high, from, from+w/px*whole, g.floor/g.high, (g.floor+high/px)/g.high); });
      },
      animate(time) {
        mark?.animate(time); all?.animate(time);
        if (water !== null) water.stands(time, wide, floor, place!.done(row.water!.level), place!.done(row.water!.floods));
        for (const { move, thing: { cut, at: [u, v], to, size, does, part = [0, 1], flip, back, far, rolls, rings, late, each, own: his, out }, p, at, near, nth, alike } of things) {
          const t = Math.min(1, Math.max(0, ((each ? ofEach(move, nth, alike) : place!.done(move))-part[0])/(part[1]-part[0]))), on = t > 0 && t < 1;
          const k = does === 'goes' || does === 'passes' ? soft(t) : 0, fall = does === 'drops' ? Math.max(0, (t-.24)/.76) : 0;
          // Down in the first half, faster as it comes; one hop, and it lies.
          const down = does === 'falls' ? Math.min(1, t/.5)**2 : 0, hop = does === 'falls' && t > .5 ? .026*Math.abs(Math.sin((t-.5)*4*Math.PI))*Math.max(0, 1-(t-.5)*2.4) : 0;
          const press = does === 'visits' ? (t < .28 ? (t/.28)**2 : t < .5 ? 1 : 1-soft((t-.5)/.5)) : 0;
          const whom = his ? null : place!.where(move), end = does === 'falls' ? whom ?? [u, floor] as const : does === 'visits' ? whom ?? to ?? [u, floor] as const : to ?? [u, v], way = k+down+press;
          const over = does === 'topples' ? Math.min(1, Math.max(0, (t-.25)/.55))**2 : 0, knock = does === 'topples' && t > .8 ? .05*Math.sin((t-.8)*31)*(1-t)*5 : 0;
          const swing = rings === undefined ? 0 : ((q) => q <= 0 || q >= 1 ? 0 : .3*Math.sin(q*19)*(1-q)*(1-q))(place!.done(rings));
          const jolt = rolls !== undefined && on ? .006*Math.abs(Math.sin(t*23))*(1-t) : 0;
          at.position.x = (u+(end[0]-u)*way-.5)*wide*near; at.position.y = (.5-(v+(end[1]-v)*way-hop-jolt))*near-1.5*fall*fall*near; at.scale.setScalar(size*(1+((to?.[2] ?? 1)-1)*way)*near);
          at.rotation.z = (does === 'drops' ? -.34*Math.min(1, t*3)**2-.5*fall : 0)+(flip ? -1 : 1)*(1.5*over-knock)+swing+(rolls ?? 0)*Math.PI*2*k+(time > 0 && rings !== undefined && t <= 0 ? .014*Math.sin(time*.9+u*9) : 0);
          at.visible = late && t <= 0 ? false : does === 'drops' ? t < 1 : does === 'passes' ? on : does === 'grows' || does === 'shows' ? t > .02 : does === 'hides' ? t < .98 : true;
          if (out?.some((name) => ((q) => q > .1 && q < 1)(place!.done(name)))) at.visible = false;
          if (far) { p.uniforms.soft.value = 1.6; p.uniforms.tone.value.setScalar(.62); }
          if (back) { const clear = soft(t*6); p.uniforms.soft.value = 3.2*(1-clear); p.uniforms.tone.value.setScalar(.3+.7*clear); }
          p.show(cut, { ...(does === 'grows' ? { high: Math.max(.02, t), wide: Math.max(.3, t) } : {}), ...(flip ? { flip: true } : {}) });
        }
      },
    };
  });
  return place;
}
