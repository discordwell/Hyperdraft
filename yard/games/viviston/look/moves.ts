// How each ship moves as it strikes: whole and heavy, from its place to her and home again. Seconds are from the moment it touches her; the sound counts by the same ones: it touches at 0, is at work until 0.55, and goes home.
import type { Pose, Way } from '../client/fight/blows.ts';
import { clamp } from './art.ts';

export const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Slowly first, then all its weight. */
export const fall = (a: number, b: number, t: number, weight = 2.2): number => clamp((t - a) / (b - a)) ** weight;
const SETS = 0.75, WORKS = 0.55, HOME = 0.65;
/** Seconds for which a weight of the Court stands in its hollow, and in which it is up again. */
export const SEALED = 0.5;
const RISEN = 1.1;
/** How far down a weight of theirs is, `t` seconds after it lands: lifted a little first, slow as it begins to fall; then it is there, stops dead, and rises slowly (asked for so, 2026-12-24). */
export const sealed = (t: number): number => (t < 0 ? -LIFTS * up(-0.8, -0.34, t) * (1 - fall(-0.34, 0, t, 2.6)) + fall(-0.34, 0, t, 2.6) : 1 - up(SEALED, SEALED + RISEN, t));
const LIFTS = 0.16;
/** It draws back, hangs a moment, comes with everything, and shakes as it hits. `far`: which part of the way it comes. */
const comes = (t: number, far = 1): number => (t < 0 ? -0.15 * up(-SETS, -0.5, t) + (far + 0.15) * fall(-0.5, 0, t) : far * (1 - up(WORKS, WORKS + HOME, t)) + 0.02 * Math.sin(t * 46) * Math.exp(-t * 7));
/** Whoever strikes from afar stays over her arms and their names: only what it sends out goes down between them. So much of its own way down it goes (asked for so, 2026-12-23). */
const AFAR = 0.16;
const way = (turns: number, pose: (t: number) => Pose, more: Partial<Way> = {}): Way => ({ sets: SETS, stays: WORKS, home: HOME, stand: [0, 0], by: 'ship', turns, pose, ...more });

/** It bites: its bow is wide open as it comes, shuts on the rib, presses, and lets go. */
export const BITES = way(0.3, (t) => ({ near: comes(t), open: t < 0 ? up(-0.6, -0.2, t) * (1 - fall(-0.09, 0, t, 1)) : 0.45 * up(WORKS, WORKS + 0.12, t) * (1 - up(0.8, 1.2, t)) }));
/** Blunt, it comes with its bow shut and knocks: along several bays it is dragged over her bow first, and shakes as it goes (asked for so, 2026-12-23). */
export const RAMS = way(0.3, (t) => ({ near: comes(t), open: 0, bite: 0.5 * up(-0.01, 0.02, t) * (1 - up(0.12, 0.24, t)) }), { blunt: true });
/** The same with a tool that runs out before it as it comes, and is drawn in again as it leaves (asked for so, 2026-12-24). */
export const RUNS_OUT = way(0.3, (t) => ({ ...RAMS.pose(t), open: up(-0.3, -0.04, t) * (1 - up(WORKS, WORKS + 0.3, t)) }), { blunt: true });
/** And with one that is driven in as it hits (asked for so, 2026-12-24). */
export const DRIVEN_IN = way(0.3, (t) => ({ ...RAMS.pose(t), open: up(-0.01, 0.05, t) * (1 - up(WORKS, WORKS + HOME, t)) }), { blunt: true });
/** It runs along her: bow first and level, and the row of teeth under it goes over the rib from the bow to past its middle. */
export const SLIDES = way(0.1, (t) => ({ near: t < 0 ? up(-SETS, -0.02, t) : 1 - up(WORKS, WORKS + HOME, t), aside: t < 0 ? 78 + 150 * (1 - up(-0.6, 0, t)) : 78 - 236 * clamp(t / WORKS), bite: up(-0.03, 0.03, t) * (1 - up(0.5, 0.6, t)) }), { lies: 0.21 });
/** The Flayer runs along her as well: all its spines lie back until it is on her, then turn over at once and go through her against the grain, and lie down again as it leaves. */
export const FLAYS: Way = { ...SLIDES, pose: (t) => ({ ...SLIDES.pose(t), open: up(-0.22, -0.02, t) * (1 - up(WORKS + 0.05, WORKS + 0.3, t)) }) };
/** It comes a part of the way and throws its hook the rest: chain taut at 0.15, it hauls until the hook tears free, and winds it in. */
export const HOOKS = way(0.25, (t) => ({ near: t < 0 ? -0.10 * up(-SETS, -0.5, t) + 0.50 * up(-0.52, -0.06, t) : (0.40 - 0.14 * up(0.02, 0.15, t) - 0.05 * up(0.15, WORKS, t) + 0.012 * Math.sin(t * 70) * up(0.12, 0.18, t)) * (1 - up(WORKS, WORKS + HOME, t)), out: t < 0 ? fall(-0.34, 0, t, 1.7) : 1 - up(WORKS, WORKS + 0.5, t), turn: t < 0 ? 0.5 * Math.sin((t + 0.34) * 16) * up(-0.34, -0.2, t) * (1 - up(-0.14, 0, t)) : 0.05 * Math.sin(t * 60) * up(0.12, 0.2, t) * (1 - up(0.5, 0.6, t)), bite: up(0, 0.05, t) * (1 - up(0.5, 0.6, t)) }), { dips: AFAR });
/** It comes down with its cutters open, they touch, and it presses them in. */
export const CUTS = way(0.35, (t) => ({ near: comes(t) + 0.012 * up(0, 0.1, t) * (1 - up(0.5, 0.6, t)) * Math.sin(t * 60), open: up(-0.5, -0.3, t) * (1 - up(0.7, 0.95, t)), bite: up(0, 0.05, t) * (1 - up(0.5, 0.6, t)) }));
/** It creeps in a third of the way and lets its missile go: that hits with its nose, leans into her, and slides off by 0.6; when the ship is on its way home the next one comes up under the clamps. */
export const LETS_GO = way(0.22, (t) => ({ near: t < 0 ? 0.36 * up(-SETS, -0.3, t) - 0.05 * up(-0.32, -0.2, t) : 0.31 * (1 - up(0.45, WORKS + HOME, t)), out: t < 0 ? fall(-0.36, 0, t, 1.6) : t < 0.62 ? 1 : 0, turn: 0.30 * up(0.02, 0.5, t), gone: up(0.4, 0.6, t), late: t < 0.62 ? 0 : 1 - up(0.72, 1.12, t), bite: up(0, 0.04, t) * (1 - up(0.2, 0.32, t)) }), { dips: AFAR });
/** It throws its lump round on its chains: it hits with all of its weight, the chains go slack and settle from 0.3 to 0.6, and it is hauled back to the plate. */
export const SWINGS = way(0.3, (t) => ({ near: t < 0 ? -0.10 * up(-SETS, -0.5, t) + 0.66 * up(-0.55, -0.08, t) : (0.56 + 0.03 * up(0, 0.12, t)) * (1 - up(WORKS, WORKS + HOME, t)), out: t < 0 ? fall(-0.42, 0, t, 1.5) : 1 - 0.07 * up(0.02, 0.3, t) - 0.93 * up(WORKS, 1.1, t), turn: t < 0 ? 0.7 * Math.sin(Math.PI * clamp((t + 0.42) / 0.42)) : 0.10 * Math.sin((t - 0.02) * 17) * Math.exp(-t * 5), bite: up(-0.02, 0.02, t) * (1 - up(0.18, 0.3, t)) }), { dips: AFAR });
/** Its doors fly open on the way, and what stands behind the middle one knocks. */
export const KNOCKS = way(0.25, (t) => ({ near: comes(t), large: 1 + 0.18 * (t < 0 ? up(-0.55, -0.05, t) : 1 - up(WORKS, WORKS + HOME, t)), open: up(-0.36, -0.14, t) * (1 - up(0.75, 1, t)), bite: up(-0.02, 0.02, t) * (1 - up(0.2, 0.32, t)) }));
/** It is the missile itself: it creeps, then comes, and is there until it goes. */
export const GOES_OFF = way(0.25, (t) => ({ near: t < 0 ? fall(-0.95, 0, t, 1.7) : 1, open: 0.4 + 0.6 * up(-0.95, -0.1, t) }), { sets: 0.95, stays: 0.6, home: 0.05 });
/** How large the Ambush is as it strikes, against what it is in its place. */
const GREAT = 1.42;
/** Its blades: all at once out of their slots as it touches, and back in by 0.7. */
const blades = (t: number): number => up(-0.03, 0.05, t) * (1 - up(WORKS, 0.7, t));
/** It is off her before the dark has it again: as a black shape it lay hard over her hands. */
const leaves = (t: number): number => (1 - up(WORKS, 0.92, t)) + 0.02 * Math.sin(t * 46) * Math.exp(-t * 7), gone = (t: number): number => 0.9 * up(0.74, 0.96, t) * (1 - up(1, WORKS + HOME, t));
/** The Ambush goes back into the dark until nothing is seen of it, and comes out of there: first only its edge, its shape fills on the way, and it is larger than any other ship ever is; without a sound until it touches (asked for so, 2026-12-23). */
export const LOOMS = way(0.3, (t) => ({
  near: t < 0 ? -0.42 * up(-1.25, -0.9, t) + 1.42 * fall(-0.9, 0, t, /* it stays high over her hands until it strikes (asked for so, 2026-12-23) */ 2.9) : leaves(t), large: t < 0 ? 1 + (GREAT - 1) * up(-0.8, -0.05, t) : 1 + (GREAT - 1) * (1 - up(WORKS, 0.9, t)),
  dark: t < 0 ? up(-1.25, -0.95, t) * (1 - up(-0.72, -0.1, t)) : gone(t), open: blades(t),
}), {
  sets: 1.25, longer: 0.5,
  again: way(0.3, (t) => ({ near: t < 0 ? comes(t) : leaves(t), large: 1 + (GREAT - 1) * (t < 0 ? 1 : 1 - up(WORKS, 0.9, t)), dark: t < 0 ? 0 : gone(t), open: blades(t) })),
});
/** The Harrow opens its rake along its whole length on the way, comes down with it on all the ribs it reaches, and it shuts there as far as they let it; then it tears free, wide open once more. A second blow of the same turn goes on from the first. */
const rakes = (from: number) => (t: number): Pose => ({
  near: t < 0 ? -0.10 * from * up(-SETS, -0.5, t) + (1 + 0.10 * from) * fall(-0.5, 0, t, 2.4) : 1 - up(WORKS, WORKS + HOME, t) + 0.016 * Math.sin(t * 40) * Math.exp(-t * 6), large: 1 + 0.16 * (t < 0 ? up(-0.6, -0.05, t) : 1 - up(WORKS, WORKS + HOME, t)),
  open: t < 0 ? (1 - from + from * up(-0.72, -0.24, t)) * (1 - 0.62 * fall(-0.08, 0, t, 1)) : 0.38 - 0.08 * up(0.05, 0.5, t) + 0.6 * up(WORKS, 0.68, t) * (1 - up(0.8, 1.15, t)) - 0.28 * up(0.8, 1.15, t), dark: 0, bite: up(-0.02, 0.03, t) * (1 - up(0.42, WORKS, t)),
});
/** Torn loose it has one great blow (asked for so, 2026-12-23): it goes back up into the dark, open as wide as it can, hangs there, comes down with all of itself, larger and larger, and shuts as it hits; it grinds on her, tears free, and goes back up slowly. */
const PRESSES = 0.8, RISES = 1.05, rams = (t: number): Pose => ({
  near: t < 0 ? -0.62 * up(-1.5, -0.72, t) + 1.62 * fall(-0.5, 0, t, 2.6) : 1 + 0.05 * up(0, 0.1, t) * (1 - up(PRESSES, PRESSES + 0.2, t)) - up(PRESSES, PRESSES + RISES, t) + 0.022 * Math.sin(t * 38) * Math.exp(-t * 4),
  large: t < 0 ? 1.1 - 0.24 * up(-1.5, -0.72, t) + 0.66 * fall(-0.5, 0, t, 2) : 1.52 - 0.52 * up(PRESSES, PRESSES + RISES, t),
  open: t < 0 ? 0.8 + 0.2 * up(-1.4, -0.8, t) - 0.72 * fall(-0.07, 0, t, 1) : 0.28 - 0.1 * up(0.05, 0.6, t) + 0.7 * up(PRESSES, PRESSES + 0.16, t) * (1 - up(PRESSES + 0.3, PRESSES + RISES, t)) - 0.18 * up(PRESSES + 0.3, PRESSES + RISES, t),
  dark: 0.55 * up(-1.45, -0.8, t) * (1 - up(-0.5, -0.25, t)), bite: up(-0.02, 0.02, t) * (1 - up(PRESSES - 0.12, PRESSES, t)),
});
export const RAKES = way(0.3, rakes(1), { slant: 2.6, again: way(0.3, rakes(0.35)), tears: 1.35, ends: 2.6, rams: way(0.3, rams, { slant: 2.6, sets: 1.5, longer: 0.95, stays: PRESSES, home: RISES }) });
/** A Bitaxi hangs high and still, turns its bow to where it goes, is there in one line, and is gone again before one has looked (asked for so, 2026-12-23). `deep`: how far beyond the touch it goes. */
const stoops = (t: number, deep: number): Pick<Pose, 'near' | 'leans'> => ({ near: t < 0 ? -0.04 * up(-0.7, -0.35, t) + 1.04 * fall(-0.26, 0, t, 1.7) : 1 + deep * up(0, 0.05, t) - (1 + deep) * up(QUICK, QUICK + AWAY, t), leans: t < 0 ? up(-0.7, -0.3, t) : 1 - up(QUICK + 0.2, QUICK + 0.6, t) });
const QUICK = 0.12, AWAY = 0.34, SWIFT = { sets: SETS, stays: QUICK, home: 0.62, still: true } as const;
/** The Peregrine is one lance, and as long as all the rest of it: it rises until there is room under it to turn its point down, comes straight down out of there as deep into her as its steel is long, and is drawn straight out again. `late`: how far its ribs are laid on. */
export const STOOPS = way(1.5, (t) => ({
  near: t < 0 ? 0.8 * up(-0.7, -0.3, t) + 0.2 * fall(-0.26, 0, t, 1.7) : 1 - up(0.4, 0.74, t), up: t < 0 ? 190 * up(-0.75, -0.42, t) * (1 - fall(-0.26, 0, t, 1.9)) : -10 * up(0, 0.05, t) * (1 - up(QUICK, 0.2, t)) + 190 * up(QUICK, 0.38, t) * (1 - up(0.46, 0.74, t)), leans: t < 0 ? up(-0.7, -0.34, t) : 1 - up(0.36, 0.74, t),
  late: t < 0 ? up(-0.42, -0.2, t) : 1 - up(QUICK + 0.2, QUICK + 0.5, t), bite: up(-0.02, 0.02, t) * (1 - up(0.1, 0.2, t)),
}), SWIFT);
/** The Shrike opens its two blades a little wider on the way, has the wrist between them, and shuts. */
const SNIPS = way(1.5, (t) => ({ ...stoops(t, 0), open: t < 0 ? -0.4 * up(-0.5, -0.2, t) * (1 - fall(-0.06, 0, t, 1)) + fall(-0.06, 0, t, 1) : 1 - up(0.3, 0.6, t), bite: up(-0.02, 0.02, t) * (1 - up(0.1, 0.2, t)) }), SWIFT);
/** Where it goes for no hand it shuts them first, and goes in with both as one point (`late`). That is so far before the place where they cut, in points. */
export const STABS = way(1.5, (t) => ({ ...stoops(t, 0.05), open: t < 0 ? up(-0.52, -0.3, t) : 1 - up(0.36, 0.7, t), late: 1, bite: up(-0.02, 0.02, t) * (1 - up(0.1, 0.2, t)) }), { ...SWIFT, along: 138, cuts: SNIPS });
/** What is blunt comes with its side or with its weight, never with its point (asked for so, 2026-12-23). `rises`: it lifts first, falls with all of itself, and is thrown back a little by what it hit. */
const drops = (t: number, rises: number, stays: number): Pick<Pose, 'near' | 'leans' | 'up'> => ({ near: t < 0 ? 0.55 * up(-0.7, -0.26, t) + 0.45 * fall(-0.24, 0, t, 1.8) : 1 - up(stays, stays + 0.42, t), leans: t < 0 ? up(-0.7, -0.3, t) : 1 - up(stays + 0.1, stays + 0.5, t), up: t < 0 ? rises * up(-0.72, -0.34, t) * (1 - fall(-0.24, 0, t, 2)) : 13 * Math.sin(Math.PI * clamp(t / 0.16)) * (1 - clamp(t / 0.3)) + 0.7 * rises * up(stays, stays + 0.2, t) * (1 - up(stays + 0.22, stays + 0.5, t)) });
/** The Lyrebird lays its blades side by side to one flat comb, lifts it, and slaps it down along her: the root of it lands on the first bay, and the rest unrolls over the next ones until all of it lies flat (asked for so, 2026-12-23).
 * `open`: how far they are laid together, `late`: how far the comb is bent up, or down as it lifts off, `out`: how much of it lies on her. */
export const SLAPS = way(0, (t, on = 1) => ({
  ...drops(t, 70, 0.2), up: t < 0 ? drops(t, 70, 0.2).up! : 0.7 * 70 * up(0.2, 0.4, t) * (1 - up(0.42, 0.7, t)), tilt: 0.2 * up(-0.62, -0.32, t) * (1 - fall(-0.16, 0, t, 1)) + 0.12 * up(0.2, 0.34, t) * (1 - up(0.4, 0.7, t)),
  open: t < 0 ? up(-0.68, -0.36, t) : 1 - up(0.46, 0.8, t), out: t <= 0 ? on : 1, late: t < 0 ? 0.3 * up(-0.36, -0.22, t) + 0.7 * fall(-0.2, 0, t, 1) : t < 0.14 ? 1 : -0.4 * up(0.16, 0.28, t) * (1 - up(0.3, 0.46, t)),
}), { ...SWIFT, stays: 0.2, home: 0.62, lies: 0.15, stand: [-190, -30], wide: 'first' });
/** The Magpie drops on her with its belly, where it is heavy, its long spar and its loop far beyond that. */
export const DROPS = way(0, (t) => drops(t, 90, 0.18), { ...SWIFT, stays: 0.18, home: 0.55, lies: 0.15, stand: [-338, -20] });
/** The two Albatrosses stay up where they are: the line between them is drawn down over a rib, tight, and saws there (asked for so, 2026-12-23). `out`: how far down it is, `open`: how hot. */
export const SAWS = way(0, (t) => ({ near: 0, out: t < 0 ? fall(-0.34, 0, t, 1.7) : 1 - up(0.5, 0.85, t), open: 0.3 * up(-0.3, 0, t) + 0.7 * up(0, 0.32, t) - up(0.55, 1.15, t), bite: up(-0.02, 0.03, t) * (1 - up(0.42, 0.52, t)) }), { stays: 0.5, home: 0.65, still: true });
/** The Rook flies low along her in a bend, hits her flat with its underside as a stone hits water, and is thrown off again on the other side before a hand could shut. */
export const SKIPS = way(0, (t) => ({ near: t < 0 ? 1.02 * fall(-0.42, 0, t, 1.5) - 0.02 * up(-0.7, -0.45, t) : 1 - 0.3 * up(0, 0.14, t) - 0.7 * up(0.16, 0.66, t), aside: t < 0 ? 170 * Math.sin(Math.PI * clamp((t + 0.42) / 0.42)) : -190 * Math.sin(Math.PI * clamp(t / 0.62)), leans: t < 0 ? up(-0.66, -0.2, t) : 1 - up(0.3, 0.66, t), tilt: t < 0 ? 0.16 * up(-0.4, -0.12, t) * (1 - fall(-0.1, 0, t, 1)) : 0.34 * up(0, 0.1, t) * (1 - up(0.14, 0.6, t)) }), { ...SWIFT, stays: 0.06, home: 0.6, lies: 0.15, stand: [-146, -2] });
/** The Lapwing falls flat on, its whole edge at once, and is thrown back by it. */
export const CHOPS = way(0, (t) => drops(t, 60, 0.12), { ...SWIFT, stays: 0.12, lies: -1.42 });
/** The Oxpecker is there as quickly as the others, but stays: it leans on its drill and drinks. */
export const DRILLS = way(1.5, (t) => ({ ...stoops(t, 0.05), near: t < 0 ? stoops(t, 0.05).near : (1 + 0.05 * up(0, 0.3, t) + 0.006 * Math.sin(t * 70) * (1 - up(0.45, 0.5, t))) * (1 - up(0.5, 0.5 + AWAY, t)), leans: t < 0 ? up(-0.7, -0.3, t) : 1 - up(0.7, 1.1, t), bite: up(-0.02, 0.03, t) * (1 - up(0.4, 0.5, t)) }), { ...SWIFT, stays: 0.5 });
/** The Eider lies along all the bays it strikes and slides on, softly, with all its edges: they stand up over one bay after the other, and lie down again. */
export const RUBS: Way = { ...SLIDES, still: true, wide: 'middle', pose: (t, on = 1) => ({ ...SLIDES.pose(t), aside: t < 0 ? 60 + 150 * (1 - up(-0.6, 0, t)) : 60 - 50 * on - 110 * clamp(t / WORKS), open: t < 0 ? up(-0.3, -0.04, t) : 1 - up(WORKS, WORKS + 0.4, t), bite: 0.4 * (SLIDES.pose(t).bite ?? 0) }) };
/** The Winter Garden keeps its distance: for every bay it strikes one spar of its bow swings down until it points there, and shoots out until its steel is in her; all of them are drawn in and laid back together (asked for so, 2026-12-23). `late`: how far they point there, `out`: how far they are not drawn in again. */
export const SPEARS = way(0, (t) => ({ near: 0, out: t < 0 ? 1 : 1 - up(0.2, 0.44, t), late: t < 0 ? up(-0.66, -0.28, t) : 1 - up(0.4, 0.8, t), open: t < 0 ? up(-0.74, -0.66, t) : 1 - up(0.8, 0.9, t), bite: up(-0.02, 0.02, t) * (1 - up(0.16, 0.28, t)) }), { stays: 0.2, home: 0.7, still: true });
/** The Glasshouse keeps its distance too: for every bay it strikes a knife swings out of its keel, a pane on a rail; it draws back, slides out as far as she is, and goes home the same way (asked for so, 2026-12-24). `late`: how far it has swung out, `open`: whether it is seen at all, `out`: how far it is not drawn in again. */
export const SLICES = way(0, (t) => ({ near: 0, out: t < 0 ? 1 : 1 - up(0.26, 0.56, t), late: t < 0 ? up(-0.74, -0.34, t) : 1 - up(0.5, 0.86, t), open: t > -0.75 && t < 0.88 ? 1 : 0, bite: up(-0.02, 0.02, t) * (1 - up(0.16, 0.28, t)) }), { stays: 0.26, home: 0.62, still: true });
/** Absolute and its shutters: a post of its own stone comes out between the slabs, draws back a little first, and is on her for as long as any ram (asked for so, 2026-12-24). The board draws it (client/fight/gates.ts). */
export const POSTS = way(0, (t) => ({ near: comes(t) }), { blunt: true });
/** The Court does not hurry: it comes a little nearer, level, while its slabs are lifted, and stays there; they fall into their hollows as the blow lands, and stand; then they rise slowly, and it goes back (asked for so, 2026-12-24). `open`: how far down they are, less than 0 lifted. */
const presses = (t: number): Pose => ({ near: t < 0 ? 0.16 * up(-SETS, -0.2, t) : 0.16 * (1 - up(SEALED, SEALED + RISEN, t)), open: sealed(t) }), LEVEL = { stays: SEALED, home: RISEN, lies: 0, still: true } as const;
export const SEALS = way(0, presses, { ...LEVEL, heavy: true });
/** The same for one whose pieces are many and small, or stand where the board says: nothing beside it is moved by that. */
export const STAMPS = way(0, presses, LEVEL);
/** It stays where it is: what it does is done by others, or at its own place. */
export const STAYS = way(0.05, () => ({ near: 0 }));
/** Talok's ship waits with its blade folded, comes half of the way, and is open at once: the blade goes round and through her, stands, and folds itself back (ink dress; asked for so, 2026-12-26). */
export const UNFOLDS = way(0, (t) => ({ near: t < 0 ? -0.1 * up(-SETS, -0.5, t) + 0.55 * fall(-0.5, -0.1, t, 1.6) : 0.45 * (1 - up(WORKS, WORKS + HOME, t)), open: t < 0 ? fall(-0.3, 0, t, 1.7) : 1 - up(WORKS - 0.05, WORKS + 0.4, t), bite: up(-0.02, 0.03, t) * (1 - up(0.36, 0.5, t)) }), { dips: 0.7 });
/** The Looter opens its mouth wider on the way, has what it wants between its jaws, and shuts. */
export const SWALLOWS = way(0.25, (t) => ({ near: comes(t), open: t < 0 ? -0.4 * up(-0.55, -0.2, t) * (1 - fall(-0.09, 0, t, 1)) + fall(-0.09, 0, t, 1) : 1 - up(0.6, 1, t), bite: up(-0.01, 0.03, t) * (1 - up(0.3, 0.42, t)) }));
/** The Maul lifts its head, hangs a moment, and comes down with all of it; and is slow to get up again. */
export const HAMMERS = way(0, (t) => ({ near: t < 0 ? 0.5 * up(-0.8, -0.35, t) + 0.5 * fall(-0.24, 0, t, 2.4) : 1 - up(0.7, 1.35, t) + 0.016 * Math.sin(t * 40) * Math.exp(-t * 6), tilt: t < 0 ? 0.62 * up(-0.8, -0.34, t) * (1 - fall(-0.24, 0, t, 2.2)) - 0.06 * fall(-0.1, 0, t) : -0.06 * (1 - up(0.1, 0.4, t)), bite: up(-0.01, 0.02, t) * (1 - up(0.25, 0.4, t)) }), { sets: 0.85, home: 0.8, blunt: true });
