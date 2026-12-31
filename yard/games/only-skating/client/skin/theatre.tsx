import { Box3, Group, type Object3D } from 'three';
import type { Cast, Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import { makeStage } from '../../../../packages/shell/src/cinema/stage.tsx';
import { DRAWN_SHARE, FEET_DROP, PLATE, heroGodsOf } from '../shape.tsx';
import { isParty } from './parties.ts';
import { posed } from './burns.ts';
import { makeCast } from './cast.ts';
import { byItself, goes, onLegs, wayOf } from './goes.ts';
import { goldenHand } from './golden.ts';
import { withMachine } from './machine.ts';
import { marksOf } from './marks.ts';
import { ringOf, slopes } from './ring.ts';
import { BOSS_GOES, FIVE_OVER, RIDES_ON, WRECKED, isRound, plays, trickFor, whichRound } from './plays.ts';
import { pushesOffAt, withStreet } from './street.ts';
import { mix } from './poses.ts';
import { smallAt } from '../life.ts';
import { HOME_HEARD, INTO, ROLL, TALL, betweenStances, comesIn, glad, isFive, jarred, knocked, lies, past, reels, ridesHome, stanceOf, under, worn, type Five, type Stance } from './tricks.ts';
import { heardNow } from '../touches.ts';
import { makeWorld } from './world.ts';
import { P, step, type Step } from './palette.ts';
import { DECK } from './spot.ts';
import { cartIs, readies } from './crosses.ts';
import { makeShots } from './shots.ts';
import { given } from './given.ts';
import { buildAt, paintedFor } from './materials.ts';
import { lampAt } from './lamp.ts';
import { bodied, comes, manned } from './figures.ts';
import { outlineOf } from './outline.ts';
import { DARK } from '../boss-comes.ts';
import { dustUnder, type Shaken } from './dust.ts';
import { paintsHere } from './sets.ts';
import { paintsOf } from './cutouts/fight.ts';
import { spotOfPlate } from '../spots.ts';
import type { Paints } from './spot.ts';
import { grain } from './cutouts/place.ts';
import type { PaintedScuff } from './cutouts/scuff.ts';

export { step, type Step };

/** A fight in no spot of its own: its people alone are painted. */
const NOWHERE = paintsOf(null), PARK = paintsOf('last-park');
/** Where her board is as she holds it up against a blow (tricks.ts `guards`), before her middle and up from it, in her heights. */
const HER_BOARD = [.3, -.02] as const;

function fightCast(key: string, mode: Step, rank: number, painted?: PaintedScuff) {
  const rig = painted === undefined ? makeCast(key, rank, mode) : (painted as unknown as ReturnType<typeof makeCast>);
  // The rig starts in its resting pose. Measure the actual vertices once,
  // including the weapon, so a trick or a recoil keeps its full travel.
  const idle = 'rest' in rig ? rig.rest : new Box3().setFromObject(rig.root, true);
  const scale = 1 / (DRAWN_SHARE * (idle.max.y - idle.min.y));
  // Cinema centres the group .53 heights above feet and writes its bob to
  // the outer root each frame. Anchor the inner rig to the contact instead.
  const root = new Group();
  root.add(rig.root);
  rig.root.scale.setScalar(scale);
  rig.root.position.y = FEET_DROP - .53 / DRAWN_SHARE - idle.min.y * scale;
  if (!heroGodsOf(key)) {
    const muzzle = rig.root.getObjectByName('muzzle'), way = wayOf(key);
    const whole = 'plays' in rig ? { ...rig, animate: way ? byItself(rig.animate) : 'shakes' in rig ? shaken(rig.animate, rig.shakes, root) : rig.animate } : { ...rig, ...sinking(rig, way ? onLegs(way, rig.pose) : rig.animate) };
    return { ...whole, root, trails: false as const, ...(muzzle ? { muzzle } : {}), ...(way ? goes(way, key, root, whole.animate) : {}) };
  }
  // The golden hand stands in her units on her own ground, and comes and goes with her.
  const golden = goldenHand(), ground = new Group();
  ground.scale.setScalar(scale/TALL);
  ground.position.y = rig.root.position.y - .5*scale;
  ground.add(golden.root);
  root.add(ground);
  const front = (five: Five | null, at: number, time: number) => {
    rig.root.position.z = ground.position.z = five ? 2.2 : 0;
    golden.show(five, at, time);
  };
  return { ...rig, root, plays, ...skating(rig, scale, front), ward: HER_BOARD };
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * How far down one is `ms` into his own going: he creaks in the angle of the blow, gives way, stops dead, and gives way
 * again to the ground. The blow bent him back and he goes down forward, so he is well past upright where he stops first.
 */
export function sunkAt(ms: number): number {
  const [first, last] = BOSS_GOES.knocks, falls = 150;
  const to = (knock: number) => clamp((ms-(knock-falls))/falls)**2;
  return .04*clamp((ms-300)/(first-falls-300))+.74*to(first)+.22*to(last);
}

/** The same for one who is no boss, `ms` after the blow has let go of him: his knees are down, and then all of him. */
export function gaveWay(ms: number): number {
  const [knees, hands] = WRECKED.knocks;
  return .48*clamp(ms/knees)**2+.52*clamp((ms-knees)/(hands-knees))**2;
}

/** One of theirs, who has a wreck of his own drawn (`defeat`) and goes down into it: a boss where he stands, by the move of that name; anybody else as the stage tells him that he falls, and up out of it again. */
function sinking(rig: ReturnType<typeof makeCast>, stands: Cast['animate']): Pick<Cast, 'animate' | 'plays' | 'falls'> {
  const parts: Object3D[] = [];
  rig.root.traverse(part => parts.push(part));
  const stand = () => parts.map(part => ({ at: part.position.clone(), turn: part.quaternion.clone(), size: part.scale.clone() }));
  let goes: { readonly from: ReturnType<typeof stand>; readonly to: ReturnType<typeof stand> } | null = null, over = false;
  return {
    plays: name => name === 'defeat',
    falls: { knocks: [{ at: WRECKED.knocks[0], hard: .6 }, { at: WRECKED.knocks[1], hard: 1 }] },
    animate(time, attack, hit, act, told) {
      const own = act?.name === 'defeat' ? act : null, felled = told?.felled ?? null;
      if (!own && !felled && !over) { stands(time, attack, hit, null, told); return; }
      if (!goes) {
        rig.animate(time, 0, 1);
        const from = stand();
        rig.pose('defeat', time, 0, 0);
        goes = { from, to: stand() };
      }
      // Down for good: what is done to a boss that lies there does not stand him up.
      if (own) over = true;
      const k = own ? sunkAt(own.at*BOSS_GOES.ms) : felled ? gaveWay(felled.ms)*felled.left : 1, { from, to } = goes;
      parts.forEach((part, i) => {
        part.position.lerpVectors(from[i]!.at, to[i]!.at, k);
        part.quaternion.slerpQuaternions(from[i]!.turn, to[i]!.turn, k);
        part.scale.lerpVectors(from[i]!.size, to[i]!.size, k);
      });
    },
  };
}

/** One who waits in the dark (boss-comes.ts) shakes dust loose as the blow falls that lights him. */
function shaken(animate: Cast['animate'], from: readonly Shaken[], root: Object3D): Cast['animate'] {
  const dust = dustUnder(root, true);
  let dark = false;
  return (time, attack, hit, act, told) => {
    const was = dark;
    dark = told?.mood?.[DARK] === 1;
    if (was && !dark && time > 0) for (const { at, up, size } of from) dust.comes(time, at, size, up);
    dust.draw(time, 0);
    return animate(time, attack, hit, act, told);
  };
}

/** She waits, and taps her tail down: how far the board and she lean back, and how far behind her middle its back truck is, in her units. */
const TAP = { tilt: .13, back: 30 };
/** The lean of it over its time: slowly back, a moment there, and down on all four at once. */
const tapped = (at: number) => at < .45 ? Math.sin(at/.45*Math.PI/2) : at < .62 ? 1 : Math.max(0, 1-((at-.62)/.2)**2);

/** How much of a trick done in a landing's line goes by, and how long she takes after one cut short, before nothing is left of the pose she was in. */
const INTO_NEXT = .3, CUT_SHORT = .22;
/** And how soon nothing is left of how she stood as she sets out for home, ms. */
const INTO_HOME = 60;
/** How long she takes to go down into how she rides with hardly anything left, and up out of it, s. */
const SINKS = .5;
/** And to have her board up over her once she has come to a stop where a run was won, s. */
const RAISES = .5;

/**
 * Scuff on the stage: rolling, or in the middle of the trick a beat named. A trick begins from however she was drawn
 * last, so one played on top of another goes on from it, and one cut short comes down.
 */
function skating(rig: ReturnType<typeof makeCast>, scale: number, golden: (five: Five | null, at: number, time: number) => void): Pick<Cast, 'animate' | 'answers'> {
  const marks = marksOf(rig.root), ring = ringOf(rig.root), size = scale/TALL;
  let hurt: { readonly from: Stance; readonly ms: number } | null = null;
  let sunk = 0, then = 0, raised = 0;
  // Her way home from a landing: from how she stood as it began, which way round she turns on it, and how much of it has been heard.
  let homes: { readonly began: number; readonly from: Stance; readonly way: 1 | -1; readonly spun: boolean; heard: number } | null = null;
  let last: { stance: Stance; time: number } | null = null, from: Stance = ROLL, began = Number.NaN, met: { readonly five: Five; at: number; readonly left?: number } | null = null;
  return {
    answers: true,
    animate(time, attack, hit, act, told) {
      let stance: Stance | null = null;
      const round = { far: told?.mood?.['ringFar'] ?? 3.9, down: told?.mood?.['ringDown'] ?? 0, bold: told?.mood?.['ringBold'] ?? 1, stands: told?.mood?.['ringStands'] ?? 0 };
      ring.draw(told?.mood?.['rounds'] ?? 0, round, act && isRound(act.name) ? { n: whichRound(act.name), at: act.at } : null, time);
      // How she rides between all of it: ever lower as little is left of her, at once where the picture stands still.
      const low = told?.mood?.['low'] ?? 0, sinks = time > then ? (time-then)/SINKS : 1;
      const raises = time > then ? (time-then)/RAISES : 1;
      then = time; sunk += Math.max(-sinks, Math.min(sinks, low-sunk));
      // On a run's last page (stood.ts) she lies where she fell, or holds her board up over her once she has rolled in and stopped.
      const comes = told?.walked ? comesIn(told.walked.ms, told.walked.of) : null;
      raised = told?.mood?.['glad'] !== 1 || comes ? 0 : Math.min(1, raised+raises);
      const rides = told?.mood?.['down'] === 1 ? lies(time) : raised > 0 ? betweenStances(ROLL, glad(time), past(raised, 0, 1)) : sunk > 0 ? worn(time, sunk) : ROLL;
      // On from one way home to the next she turns the other way round.
      const home = told?.home && !(act && act.began > told.home.began) ? told.home : null;
      if (home && homes?.began !== home.began) homes = { began: home.began, from: last?.stance ?? rides, way: homes?.way === 1 ? -1 : 1, spun: !!act && Math.abs(trickFor(act.name).turns) >= 1, heard: 0 };
      const struck = told?.struck ?? null, down = struck && !struck.held && !act ? reels(struck.ms, struck.hard, struck.on, struck.shaken ? 'shaken' : struck.pulled ? 'pulled' : undefined) : null;
      if (struck) hit = 0;
      if (!down || !struck) hurt = null;
      // A blow finds her however she was drawn last, and a second one before she is up finds her still down.
      if (down && struck) {
        hurt = { from: hurt && struck.ms >= hurt.ms ? hurt.from : last?.stance ?? rides, ms: struck.ms };
        stance = betweenStances(hurt.from, sunk > 0 ? betweenStances(down, rides, sunk*past(struck.ms, 180, 380)) : down, clamp((struck.on === undefined ? .7 : .5)+struck.ms/80));
        // With her back to it, it spins her round to it.
        stance = { ...stance, turn: betweenStances(hurt.from, down, clamp(.2+struck.ms/80)).turn };
        last = { stance, time };
      } else if (home && homes) {
        const at = home.ms/home.of, own = ridesHome(home.ms, home.of, homes.way, homes.spun);
        for (const [when, sound, gain] of HOME_HEARD) if (when > homes.heard && when <= at) heardNow([{ sound, gain }]);
        homes.heard = Math.max(homes.heard, at);
        stance = home.ms < INTO_HOME ? betweenStances(homes.from, own, home.ms/INTO_HOME) : sunk > 0 ? betweenStances(own, rides, sunk*past(at, .9, 1.1)) : own;
        last = { stance, time };
      } else if (act) {
        if (act.began !== began) { began = act.began; from = last?.stance ?? rides; if (act.name === RIDES_ON) pushesOffAt(began); }
        const trick = under(trickFor(act.name), told?.mood?.['room'] ?? Infinity), rest = act.name === FIVE_OVER ? met : null;
        // The golden hand's moment run off: from where it stood to its end, however soon it was cut.
        if (rest) met = { five: rest.five, left: rest.left ?? rest.at, at: mix(rest.left ?? rest.at, 1, act.at) };
        else met = isFive(act.name) ? { five: act.name, at: act.at } : null;
        const done = met ? stanceOf(trickFor(met.five), met.at) : stanceOf(trick, act.at), into = trick.inLine ? INTO_NEXT : INTO;
        // A round takes her down to where they stand, where that is under her.
        const own = isRound(act.name) && round.down !== 0 ? { ...done, at: [done.at[0], done.at[1]-slopes(done.at[0]/TALL, round.far)*round.down*TALL] as const } : done;
        stance = trick.downs ? knocked(from, trick.downs, act.at) : act.at < into && !rest ? betweenStances(from, own, act.at/into) : sunk > 0 && !rest ? betweenStances(own, rides, sunk*past(act.at, .82, 1)) : own;
        last = { stance, time };
      } else if (comes) {
        stance = sunk > 0 ? betweenStances(comes, rides, sunk*.7) : comes;
        last = { stance, time };
      } else if (last) {
        const since = (time-last.time)/CUT_SHORT;
        if (hit === 0 && since >= 0 && since < 1 && time > 0) stance = betweenStances(last.stance, rides, since*since*(3-2*since));
        else last = null;
      }
      if (struck?.held) stance = jarred(stance ?? rides, struck.ms, struck.hard);
      if (!act) met = null;
      golden(met?.five ?? null, met?.at ?? 0, time);
      rig.pose('roll', time, attack, hit, stance ?? (rides === ROLL ? null : rides));
      posed(rig.root);
      const tap = !stance && rides === ROLL && !act && attack === 0 && hit === 0 && time > 0 ? smallAt() : null;
      const tilt = tap?.what === 'tail' ? TAP.tilt*tapped(tap.at) : 0;
      // Over her back truck: the nose comes up as far as the tail goes down.
      rig.root.rotation.z = tilt;
      if (!stance && rides.at[0] !== 0) { marks.clear(); return [rides.at[0]*size, rides.at[1]*size]; }
      if (!stance) { marks.clear(); return tilt === 0 ? undefined : [-TAP.back*size*(1-Math.cos(tilt)), TAP.back*size*Math.sin(tilt)]; }
      // Sparks fly by the trick's own clock where the page's stands still.
      marks.draw(stance, time || (act?.at ?? 0));
      return [stance.at[0]*size, stance.at[1]*size];
    },
  };
}

function cinema(mode: Step): Cinema & { step: Step } {
  // Cinema builds the set, then calls makeCast once per actor in board
  // order, with only the art key. Count repeats within this setting's set.
  const ranks = new Map<string, number>();
  // The title keeps the light of the still that stands before it.
  let light: 'picture' | 'lamp' = 'lamp';
  // Whoever fights is painted, and so is the place, where it has its pictures.
  let paints: Paints = NOWHERE;
  return {
    step: mode,
    makeCast(key) {
      const drawn = () => paintedFor(light, () => {
        const rank = ranks.get(key) ?? 0;
        if (isParty(key.split('/').pop()!)) ranks.set(key, rank + 1);
        return fightCast(key, mode, rank);
      });
      const painting = paints.cast(key);
      if (painting !== null) { if (paints.cart && key.split('/').pop()!.startsWith('lord')) readies('load'); return painting; }
      if (heroGodsOf(key) !== null) return fightCast(key, mode, 0, paints.her(key));
      if (key.split('/').pop()!.startsWith('lord')) readies(key.endsWith('deep') ? 'spill' : 'load');
      const waits = comes(key);
      if (waits !== null) return outlineOf(key, waits, heroGodsOf(key) ? drawn() : null);
      const stands = bodied(key, drawn);
      if (stands === null) return manned(key, drawn());
      buildAt('stage', () => paintedFor(light, () => given(stands.root, heroGodsOf(key) ?? [])));
      return stands;
    },
    makeWorld(name, title) {
      ranks.clear();
      light = title ? 'picture' : 'lamp';
      const spot = title ? null : spotOfPlate(name);
      paints = (spot === null ? (!title && name === PLATE['last-park'] ? PARK : null) : paintsHere(spot)) ?? NOWHERE;
      paints.begins(); cartIs(paints.cart ?? null);
      return paintedFor(light, () => {
        const world = paints.world?.() ?? makeWorld(name, title, mode);
        return title ? world : withStreet(withMachine(world, name, mode));
      });
    },
    lit: lampAt,
    // In a painting nobody has a light of his own behind him.
    plain: true as const, shines: .32,
    // The shell also adds the lamp colour to every mote. Keep that rose
    // down in the ash, leaving the brighter edge to the rim alone.
    rim: P.vigil, key: P.fill, accent: 0x261e21,
    // One grain lies over a painted fight, people and place alike.
    makeShots: () => { const shots = makeShots(); shots.root.add(grain()); return shots; }, clears: true, ground: DECK.z,
    float: 0, turn: -.23, titleX: .42, titleHeight: 2.59, titleY: -.21
  };
}
export const vigil = cinema(step);
export const Theatre = makeStage(vigil);
