import * as T from 'three';
import { FORMS, TALL, type Stance } from '../tricks.ts';
import { rides, type Move, type Ride } from '../poses.ts';
import { pane, type Held } from './pane.ts';
import type { Sheet } from './sheets.ts';

/**
 * Scuff as a painted miniature. Her tricks are the ones she has always done (../tricks.ts): a stance says every moment where
 * her hips, her hands and her board are, and here the painted pose that is nearest to it stands in its place, is moved
 * where the stance has her, and leans, gives and turns by what is left between the two. While the board goes round under
 * her it is a painting of its own.
 */
const full = Math.PI*2;
/** The poses that are a form of hers (../tricks.ts `FORMS`). */
const NAMED = {
  rides: 'roll', crouches: 'crouch', pops: 'pop', tucks: 'tuck', lands: 'land', pushes: 'drive', coasts: 'coast', brakes: 'brake', stomps: 'stomp', flies: 'fly',
  struck: 'struck', met: 'met', held: 'held', sore: 'sore', tipped: 'tipped', beaten: 'beaten', down: 'down', cheers: 'cheer', reaches: 'reach', punches: 'punch',
} as const satisfies Readonly<Record<string, keyof typeof FORMS>>;
/** Every pose with the form it is painted for; on her hands and knees and with a hand over her eyes she is in no form that has a name there. */
const FORM_OF = {
  ...(Object.fromEntries(Object.entries(NAMED).map(([pose, form]) => [pose, FORMS[form]])) as Record<keyof typeof NAMED, Ride>),
  rises: rides.defeat,
  looks: [[-3, 54, 0], .02, .5, [0, 8.05, 0], 0, 0, [-20, 48, 10], [18, 101, 13]] as Ride,
};
type Formed = keyof typeof FORM_OF;
const FORMED = Object.keys(FORM_OF) as Formed[];
/** Those with no board in the picture: hers is drawn beside them. */
const BARE: ReadonlySet<string> = new Set(['over', 'tipped', 'beaten', 'down', 'rises', 'looks']);
/** How high she stands on her board where that is drawn beside her, in her heights. */
const ON_BOARD = .135;
/** Turned in the air, from the one who looks to the right round by the front, an eighth of a turn at a time; at half a turn she is herself the other way round. */
const TURNED = [null, 'turns1', 'turns2', 'turns3', 'flip', 'turns5', 'turns6', 'turns7'] as const;

/** Her board by itself, an eighth of a turn at a time: over about its own length, and flat under her; some of it is another picture of it the other way round. */
const OVER = [['over0', false], ['over1', false], ['over2', false], ['over3', false], ['over3', true], ['over5', false], ['over6', false], ['over7', false]] as const;
const ROUND = [['over0', false], ['round1', false], ['round2', false], ['round1', true], ['over0', true], ['round7', true], ['round2', false], ['round7', false]] as const;

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const wrap = (a: number) => a-full*Math.round(a/full);
/** How far two forms of hers are apart: her hips, her back and her hands, the board's slant. */
function apart(a: Ride, b: Ride): number {
  const d = (p: readonly number[], q: readonly number[], w: number) => w*Math.hypot(p[0]!-q[0]!, p[1]!-q[1]!);
  return d(a[0], b[0], 1.4)+34*Math.abs(a[1]-b[1])+d(a[6], b[6], .32)+d(a[7], b[7], .32)+26*Math.abs(a[4]-b[4]);
}

/** Which hand holds the board where: the painted grab that shows it. */
function grabbed({ left, right }: Stance): string | null {
  const l = left && left.w > .45 ? left.on : null, r = right && right.w > .45 ? right.on : null;
  if (l && r) return 'both';
  if (r) return r[0] > 25 ? 'nose' : 'heel';
  if (l) return l[0] < -25 ? (l[2] > 3 ? 'foot' : 'tail') : l[2] < 0 ? 'back' : 'toe';
  return null;
}
/** How her board lies on the rail. */
function ground({ ride, shove }: Stance): string {
  const pitch = ride[4], roll = wrap(ride[5]);
  if (Math.abs(roll) > 2) return 'dark';
  if (Math.abs(wrap(shove)) > .8) return 'board';
  if (pitch > .3) return 'five';
  if (pitch < -.38) return 'nosed';
  return pitch < -.15 ? 'smith' : 'fifty';
}

type Look = { readonly pose: string; readonly held: Held; readonly board: { readonly at: readonly [number, number]; readonly pose: string; readonly flip: boolean; readonly turn: number } | null };

/** What is painted of her for a stance. `last`: the form shown before, which stays where another is hardly nearer. */
export function lookOf(s: Stance, last: string, has: (pose: string) => boolean): Look {
  const { ride, at } = s, x = at[0]/TALL, y = at[1]/TALL, wheels = (ride[3][1]-8.05)/TALL;
  const roll = wrap(ride[5]), whirls = Math.abs(roll) > .75, thud = s.thud;
  const lands: Held = { wide: 1+.05*thud, high: 1-.09*thud };
  const boardAt = (): NonNullable<Look['board']> => {
    const flat = wrap(s.shove), rolls = Math.abs(roll) > .2, of = rolls ? roll : flat, n = Math.round((of < 0 ? of+full : of)/full*8) % 8, [pose, flip] = (rolls ? OVER : ROUND)[n]!;
    return { at: [x+ride[3][0]/TALL, y+ride[3][1]/TALL], pose, flip, turn: ride[4] };
  };
  // On one hand, her board over her.
  const tip = ((s.tip % full)+full) % full;
  if (Math.abs(tip-Math.PI) < 1.15) return { pose: 'plants', held: { ...lands, at: [x, y], turn: -(tip-Math.PI), about: [0, .12], flip: Math.cos(s.turn) < 0 }, board: null };
  const spins = -(tip < Math.PI ? tip : tip-full);
  // Her board in both hands.
  if (s.loose > .5 && ride[3][1] > 70) return { pose: 'raises', held: { at: [x, y], high: 1+.02*(ride[3][1]-112)/8 }, board: null };
  if (s.loose > .5 && ride[4] > .9) return { pose: 'guards', held: { at: [x, y], over: -.3*(ride[1]+.3) }, board: null };
  if (s.rail > .4 && s.sparks > .15) {
    const pose = ground(s);
    return { pose, held: { at: [x, y+(ride[3][1]-8.05)/TALL*.4], over: .012*Math.sin(at[0]*1.7) }, board: null };
  }
  const about = (((-s.turn) % full)+full) % full, eighth = TURNED[Math.round(about/full*8) % 8]!, grab = grabbed(s);
  if (s.loose > .5 && !BARE.has(nearest(ride, last, null)) && (whirls || Math.abs(wrap(s.shove)) > .5 || s.flick > .3)) {
    return { pose: 'over', held: { at: [x, y+(s.feet-4.5)/TALL], turn: spins, over: .1*Math.sin(-s.turn), flip: Math.cos(s.turn) < -.4 }, board: boardAt() };
  }
  if (grab && has(grab)) {
    const flip = eighth === 'flip' || eighth === 'turns3' || eighth === 'turns5';
    return { pose: grab, held: { at: [x, y+wheels*.5], turn: spins, flip }, board: null };
  }
  if (eighth && eighth !== 'flip') return { pose: eighth, held: { ...lands, at: [x, y+wheels*.5], turn: spins }, board: null };
  const pose = nearest(ride, last, s.loose > .5), own = FORM_OF[pose], bare = BARE.has(pose), flip = eighth === 'flip', way = flip ? -1 : 1;
  return {
    pose,
    held: {
      ...lands, flip, at: [x, y+(pose === 'looks' ? ON_BOARD : bare ? 0 : wheels)],
      over: way*clamp((own[1]-ride[1])*.34, -.16, .16), gives: clamp((own[0][1]-ride[0][1])/TALL*.7, -.07, .1),
      turn: spins+(bare ? 0 : way*clamp((ride[4]-own[4])*.7, -.5, .5)), about: [0, .08],
    },
    board: bare ? boardAt() : null,
  };
}

/** The painted form nearest to hers; `loose`: whether her board is off her feet, and null asks among all of them. */
function nearest(ride: Ride, last: string, loose: boolean | null): Formed {
  let best: Formed = 'rides', least = Infinity;
  for (const pose of FORMED) {
    // Off her board there is none in her picture, on it there is; to look out she stands up on it.
    if (loose !== null && (pose === 'looks' ? loose : BARE.has(pose) !== loose)) continue;
    const far = apart(FORM_OF[pose], ride)*(pose === last ? .8 : 1);
    if (far < least) [best, least] = [pose, far];
  }
  return best;
}

/** She is painted lighter than they are: taken down a little, so that one light falls on all of them. */
const HERS = [.93, .91, .89] as const;
/** Forms that are shown by the picture of another. */
const SHOWN_BY: Readonly<Record<string, string>> = { flies: 'tucks', stomps: 'lands', coasts: 'pushes', punches: 'reaches', held: 'met', foot: 'tail' };

/** What a god leaves on her: a picture of that alone, in every pose it is seen in, which lies over hers. */
export type Mark = { readonly god: string; readonly url: string; readonly sheet: Sheet };

export function paintedScuff(key: string, url: string, sheet: Sheet, deck: { readonly url: string; readonly sheet: Sheet }, marks: readonly Mark[] = [], golden: { readonly url: string; readonly sheet: Sheet } | null = null) {
  const root = new T.Group(), base = new T.Group();
  root.name = key; base.name = 'stance'; base.position.y = -.5; base.scale.setScalar(1/TALL); root.add(base);
  const her = pane(url, sheet, HERS), board = pane(deck.url, deck.sheet, HERS), own = new T.Group(), left = marks.map((m) => pane(m.url, m.sheet, HERS));
  // In heights of hers, as she is painted; the marks of a trick are in the rig's own units beside her (marks.ts).
  own.scale.setScalar(TALL); own.position.y = -1.4; base.add(own); own.add(board.mesh, her.mesh, ...left.map((m) => m.mesh));
  left.forEach((m, i) => { m.mesh.name = `change:${marks[i]!.god}`; });
  board.uniforms.grounded.value = 0; board.mesh.position.z = -.002;
  // Where a fire that stays on her burns (burns.ts).
  const hips = [-1, 1].map((s) => { const g = new T.Object3D(); g.name = `leg${s}`; own.add(g); return g; });
  // The golden one she holds up with its eagle and what is stuck on it to us, large enough to be read, on a picture of its own; what is on her is where it is with the other.
  const shown = (pose: string): string => (her.has(pose) ? pose : (SHOWN_BY[pose] ?? 'rides')), high = golden === null ? null : pane(golden.url, golden.sheet, HERS), up = (pose: string): string => (high !== null && pose === 'raises' ? 'golden' : pose);
  if (high !== null) { high.mesh.visible = false; own.add(high.mesh); }
  let last = 'rides';
  function pose(_move: Move, time: number, _attack: number, _hit: number, stance: Stance | null): void {
    const s = stance ?? { ...REST, ride: FORMS.roll }, { pose: p, held, board: b } = lookOf(s, last, her.has);
    last = p; her.uniforms.time.value = board.uniforms.time.value = time;
    // Between two tricks she breathes, and the board runs on under her.
    const breath = stance === null && time > 0 ? Math.sin(time*2.6) : 0;
    const now = shown(p), so = breath === 0 ? held : { ...held, gives: (held.gives ?? 0)+.008*breath, over: (held.over ?? 0)+.006*Math.sin(time*1.7) };
    her.show(now, so); her.mesh.visible = up(now) === now;
    if (high !== null) { high.mesh.visible = up(now) !== now; if (high.mesh.visible) { high.show('golden', so); high.uniforms.time.value = time; high.uniforms.grounded.value = her.uniforms.grounded.value; high.mesh.position.z = her.mesh.position.z; } }
    const off = Math.min(1, Math.max(0, (held.at?.[1] ?? 0)*4));
    her.uniforms.grounded.value = p === 'plants' || BARE.has(p) && p !== 'over' ? .6 : 1-off;
    her.mesh.position.z = (s.near ?? 0)/TALL;
    // Seen from behind she has no eyes: a pose where a mark is not seen has none of it.
    left.forEach((m, i) => {
      const of = m.has(up(now)) ? up(now) : now;
      m.mesh.visible = m.has(of);
      // Her long fingers go behind the golden board: what is stuck on it is to be read.
      m.mesh.renderOrder = of === 'golden' ? -1 : 0;
      if (m.mesh.visible) { m.show(of, so); m.uniforms.time.value = time; m.uniforms.grounded.value = her.uniforms.grounded.value; m.mesh.position.z = her.mesh.position.z+.0005*(i+1); }
    });
    board.mesh.visible = b !== null && her.has('over');
    if (b && board.mesh.visible) { board.show(b.pose, { at: b.at, turn: b.turn, flip: b.flip }); board.mesh.position.z = her.mesh.position.z-.002; }
    for (const h of hips) h.position.set(held.at?.[0] ?? 0, (held.at?.[1] ?? 0)+.42*(p === 'down' ? .3 : 1), her.mesh.position.z);
  }
  const animate = (time: number, attack: number, hit: number): void => pose('roll', time, attack, hit, null);
  animate(0, 0, 0);
  return { root, pose, animate, rest: new T.Box3(new T.Vector3(-.5, -.5, -.01), new T.Vector3(.5, .5, .01)) };
}
const REST: Omit<Stance, 'ride'> = { at: [0, 0], turn: 0, tip: 0, shove: 0, loose: 0, feet: 0, left: null, right: null, kicks: null, swoosh: 0, flick: 0, sparks: 0, rail: 0, thud: 0, look: 0, clench: 0 };
export type PaintedScuff = ReturnType<typeof paintedScuff>;
