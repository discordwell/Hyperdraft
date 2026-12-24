import { Box3, Group, type Object3D } from 'three';
import { makeTitle, type Cast, type Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import { makeStage } from '../../../../packages/shell/src/cinema/stage.tsx';
import { DRAWN_SHARE, FEET_DROP, heroGodsOf } from '../shape.tsx';
import { isParty } from './parties.ts';
import { makeCast } from './cast.ts';
import { LEAVES } from './below/names.ts';
import { PAID_GOES, byItself, goes, onLegs, wayOf } from './goes.ts';
import { goldenHand } from './golden.ts';
import { withMachine } from './machine.ts';
import { marksOf } from './marks.ts';
import { BOSS_GOES, FIVE_OVER, RIDES_ON, plays, trickFor } from './plays.ts';
import { pushesOffAt, withStreet } from './street.ts';
import { mix } from './poses.ts';
import { smallAt } from '../life.ts';
import { ROLL, TALL, betweenStances, comesIn, isFive, jarred, past, reels, stanceOf, under, worn, type Five, type Stance } from './tricks.ts';
import { makeWorld } from './world.ts';
import { P, step, type Step } from './palette.ts';
import { DECK } from './spot.ts';
import { makeShots } from './shots.ts';
import { given } from './given.ts';
import { buildAt, paintedFor } from './materials.ts';
import { lampAt } from './lamp.ts';
import { bodiesHere } from './figures.ts';

export { step, type Step };

/** Where her board is as she holds it up against a blow (tricks.ts `guards`), before her middle and up from it, in her heights. */
const HER_BOARD = [.3, -.02] as const;

function fightCast(key: string, mode: Step, rank: number) {
  const rig = makeCast(key, rank, mode);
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
    const whole = 'plays' in rig ? { ...rig, animate: way ? byItself(rig.animate) : rig.animate } : { ...rig, ...sinking(rig, way ? onLegs(way, rig.pose) : rig.animate) };
    const body: Omit<Cast, 'root'> = key.includes('bailiff') ? { ...whole, ...leaving(whole, root) } : whole;
    return { ...body, root, trails: false as const, ...(muzzle ? { muzzle } : {}), ...(way ? goes(way, root, body.animate) : {}) };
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

/** How a Bailiff who is paid goes, and how he rocks over each foot. */
const GOES = { ...PAID_GOES, up: .022, rock: .035 };

/** He turns his back and walks off to the side he came in from, as he walked in, a step at a time; once off he stays off. */
function leaving(rig: Pick<Cast, 'animate' | 'plays'>, root: Group): Pick<Cast, 'animate' | 'plays'> {
  let gone = false;
  return {
    plays: (name) => name === LEAVES || (rig.plays?.(name) ?? false),
    animate(time, attack, hit, act, told) {
      gone ||= act?.name === LEAVES;
      if (!gone) return rig.animate(time, attack, hit, act, told);
      rig.animate(time, 0, 0, null);
      const at = act?.name === LEAVES ? act.at : 1, round = Math.min(1, at/GOES.turn), foot = Math.max(0, at-GOES.turn)/(1-GOES.turn)*GOES.steps;
      const part = foot-Math.floor(foot), swing = foot > 0 && foot < GOES.steps ? Math.sin(part*Math.PI) : 0;
      root.rotation.set(0, Math.PI*round*round*(3-2*round), swing*GOES.rock*(Math.floor(foot)%2 ? 1 : -1));
      root.position.x += (Math.floor(foot)+part*part*(3-2*part))/GOES.steps*GOES.far;
      root.position.y += swing*GOES.up;
    },
  };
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

/** One of theirs, who has a wreck of his own drawn (`defeat`) and goes down into it where he stands. */
function sinking(rig: ReturnType<typeof makeCast>, stands: Cast['animate']): Pick<Cast, 'animate' | 'plays'> {
  const parts: Object3D[] = [];
  rig.root.traverse(part => parts.push(part));
  const stand = () => parts.map(part => ({ at: part.position.clone(), turn: part.quaternion.clone(), size: part.scale.clone() }));
  let goes: { readonly from: ReturnType<typeof stand>; readonly to: ReturnType<typeof stand> } | null = null;
  return {
    plays: name => name === 'defeat',
    animate(time, attack, hit, act, told) {
      if (act?.name !== 'defeat' && !goes) { stands(time, attack, hit, null, told); return; }
      if (!goes) {
        rig.animate(time, 0, 1);
        const from = stand();
        rig.pose('defeat', time, 0, 0);
        goes = { from, to: stand() };
      }
      // Down for good: what is done to one that lies there does not stand him up.
      const k = act?.name === 'defeat' ? sunkAt(act.at*BOSS_GOES.ms) : 1, { from, to } = goes;
      parts.forEach((part, i) => {
        part.position.lerpVectors(from[i]!.at, to[i]!.at, k);
        part.quaternion.slerpQuaternions(from[i]!.turn, to[i]!.turn, k);
        part.scale.lerpVectors(from[i]!.size, to[i]!.size, k);
      });
    },
  };
}

/** She waits, and taps her tail down: how far the board and she lean back, and how far behind her middle its back truck is, in her units. */
const TAP = { tilt: .13, back: 30 };
/** The lean of it over its time: slowly back, a moment there, and down on all four at once. */
const tapped = (at: number) => at < .45 ? Math.sin(at/.45*Math.PI/2) : at < .62 ? 1 : Math.max(0, 1-((at-.62)/.2)**2);

/** How much of a trick goes by, and how long she takes after one cut short, before nothing is left of the pose she was in. */
const INTO = .11, INTO_NEXT = .3, CUT_SHORT = .22;
/** How long she takes to go down into how she rides with hardly anything left, and up out of it, s. */
const SINKS = .5;

/**
 * Scuff on the stage: rolling, or in the middle of the trick a beat named. A trick begins from however she was drawn
 * last, so one played on top of another goes on from it, and one cut short comes down.
 */
function skating(rig: ReturnType<typeof makeCast>, scale: number, golden: (five: Five | null, at: number, time: number) => void): Pick<Cast, 'animate' | 'answers'> {
  const marks = marksOf(rig.root), size = scale/TALL;
  let hurt: { readonly from: Stance; readonly ms: number } | null = null;
  let sunk = 0, then = 0;
  let last: { stance: Stance; time: number } | null = null, from: Stance = ROLL, began = Number.NaN, met: { readonly five: Five; at: number; readonly left?: number } | null = null;
  return {
    answers: true,
    animate(time, attack, hit, act, told) {
      let stance: Stance | null = null;
      // How she rides between all of it: ever lower as little is left of her, at once where the picture stands still.
      const low = told?.mood?.['low'] ?? 0, sinks = time > then ? (time-then)/SINKS : 1;
      then = time; sunk += Math.max(-sinks, Math.min(sinks, low-sunk));
      const rides = sunk > 0 ? worn(time, sunk) : ROLL;
      const struck = told?.struck ?? null, down = struck && !struck.held && !act ? reels(struck.ms, struck.hard, struck.on, struck.pulled) : null;
      if (struck) hit = 0;
      if (!down || !struck) hurt = null;
      // A blow finds her however she was drawn last, and a second one before she is up finds her still down.
      if (down && struck) {
        hurt = { from: hurt && struck.ms >= hurt.ms ? hurt.from : last?.stance ?? rides, ms: struck.ms };
        stance = betweenStances(hurt.from, sunk > 0 ? betweenStances(down, rides, sunk*past(struck.ms, 180, 380)) : down, clamp((struck.on === undefined ? .7 : .5)+struck.ms/80));
        last = { stance, time };
      } else if (act) {
        if (act.began !== began) { began = act.began; from = last?.stance ?? rides; if (act.name === RIDES_ON) pushesOffAt(began); }
        const trick = under(trickFor(act.name), told?.mood?.['room'] ?? Infinity), rest = act.name === FIVE_OVER ? met : null;
        // The golden hand's moment run off: from where it stood to its end, however soon it was cut.
        if (rest) met = { five: rest.five, left: rest.left ?? rest.at, at: mix(rest.left ?? rest.at, 1, act.at) };
        else met = isFive(act.name) ? { five: act.name, at: act.at } : null;
        const own = met ? stanceOf(trickFor(met.five), met.at) : stanceOf(trick, act.at), into = trick.inLine ? INTO_NEXT : INTO;
        stance = act.at < into && !rest ? betweenStances(from, own, act.at/into) : sunk > 0 && !rest && trick.act !== 'falls' ? betweenStances(own, rides, sunk*past(act.at, .82, 1)) : own;
        last = { stance, time };
      } else if (told?.walked && (stance = comesIn(told.walked.ms, told.walked.of))) {
        if (sunk > 0) stance = betweenStances(stance, rides, sunk*.7);
        last = { stance, time };
      } else if (last) {
        const since = (time-last.time)/CUT_SHORT;
        if (hit === 0 && since >= 0 && since < 1 && time > 0) stance = betweenStances(last.stance, rides, since*since*(3-2*since));
        else last = null;
      }
      if (struck?.held) stance = jarred(stance ?? rides, struck.ms, struck.hard);
      if (!act) met = null;
      golden(met?.five ?? null, met?.at ?? 0, time);
      rig.pose('roll', time, attack, hit, stance ?? (sunk > 0 ? rides : null));
      const tap = !stance && sunk === 0 && !act && attack === 0 && hit === 0 && time > 0 ? smallAt() : null;
      const tilt = tap?.what === 'tail' ? TAP.tilt*tapped(tap.at) : 0;
      // Over her back truck: the nose comes up as far as the tail goes down.
      rig.root.rotation.z = tilt;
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
  let bodied = bodiesHere();
  return {
    step: mode,
    makeCast(key) {
      const drawn = () => paintedFor(light, () => {
        const rank = ranks.get(key) ?? 0;
        if (isParty(key.split('/').pop()!)) ranks.set(key, rank + 1);
        return fightCast(key, mode, rank);
      });
      const stands = bodied(key, drawn);
      if (stands === null) return drawn();
      buildAt('stage', () => paintedFor(light, () => given(stands.root, heroGodsOf(key) ?? [])));
      return stands;
    },
    makeWorld(name, title) {
      ranks.clear();
      light = title ? 'picture' : 'lamp';
      bodied = bodiesHere();
      return paintedFor(light, () => {
        const world = makeWorld(name, title, mode);
        return title ? world : withStreet(withMachine(world, name, mode));
      });
    },
    lit: lampAt,
    // The shell also adds the lamp colour to every mote. Keep that rose
    // down in the ash, leaving the brighter edge to the rim alone.
    rim: P.vigil, key: P.fill, accent: 0x261e21,
    makeShots, clears: true, ground: DECK.z,
    float: 0, turn: -.23, titleX: .42, titleHeight: 2.59, titleY: -.21
  };
}
export const vigil = cinema(step);
export const vigilBeyond = cinema('beyond');
export const Theatre = makeStage(vigil);
export const Broadcast = makeTitle({ ...vigil, makeCast: key => makeCast(key, 0, step) });
