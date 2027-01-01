import { Box3, Group } from 'three';
import type { Cast, Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import { makeStage } from '../../../../packages/shell/src/cinema/stage.tsx';
import { DRAWN_SHARE, FEET_DROP, PLATE, heroGodsOf } from '../shape.tsx';
import { posed } from './burns.ts';
import { goldenHand } from './golden.ts';
import { marksOf } from './marks.ts';
import { ringOf, slopes } from './ring.ts';
import { FIVE_OVER, RIDES_ON, isRound, plays, trickFor, whichRound } from './plays.ts';
import { pushesOffAt, withStreet } from './street.ts';
import { mix } from './poses.ts';
import { smallAt } from '../life.ts';
import { HOME_HEARD, INTO, ROLL, TALL, betweenStances, comesIn, glad, isFive, jarred, knocked, lies, past, reels, ridesHome, stanceOf, under, worn, type Five, type Stance } from './tricks.ts';
import { heardNow } from '../touches.ts';
import { P, step, type Step } from './palette.ts';
import { cartIs, readies } from './crosses.ts';
import { makeShots } from './shots.ts';
import { LAMP } from './lamp.ts';
import { paintsHere } from './sets.ts';
import { paintsOf } from './cutouts/fight.ts';
import { spotOfPlate } from '../spots.ts';
import { DECK, type Paints } from './cutouts/paints.ts';
import { withChipper } from './cutouts/chipper.ts';
import { withDrivenOut } from './cutouts/driven-out.ts';
import { grain } from './cutouts/place.ts';
import type { PaintedScuff } from './cutouts/scuff.ts';

export { step, type Step };

/** The title, where she rides alone before a picture of the page's own. */
const NOWHERE = paintsOf(null), PARK = paintsOf('last-park');
/** Where her board is as she holds it up against a blow (tricks.ts `guards`), before her middle and up from it, in her heights. */
const HER_BOARD = [.3, -.02] as const;

function herCast(rig: PaintedScuff): Cast {
  const idle = rig.rest;
  const scale = 1 / (DRAWN_SHARE * (idle.max.y - idle.min.y));
  // Cinema centres the group .53 heights above feet and writes its bob to
  // the outer root each frame. Anchor the inner rig to the contact instead.
  const root = new Group();
  root.add(rig.root);
  rig.root.scale.setScalar(scale);
  rig.root.position.y = FEET_DROP - .53 / DRAWN_SHARE - idle.min.y * scale;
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
function skating(rig: PaintedScuff, scale: number, golden: (five: Five | null, at: number, time: number) => void): Pick<Cast, 'animate' | 'answers'> {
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
      const tilt = tap === null ? 0 : TAP.tilt*tapped(tap);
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
  let paints: Paints = NOWHERE;
  return {
    step: mode,
    // Cinema builds the place, then calls makeCast once for everybody who stands there, in the order of the board.
    makeCast(key) {
      if (heroGodsOf(key) !== null) return herCast(paints.her(key));
      if (paints.cart && key.split('/').pop()!.startsWith('lord')) readies('load');
      return paints.cast(key);
    },
    makeWorld(name, title) {
      const spot = title ? null : spotOfPlate(name);
      paints = title ? NOWHERE : (spot === null ? (name === PLATE['last-park'] ? PARK : null) : paintsHere(spot)) ?? NOWHERE;
      paints.begins(); cartIs(paints.cart ?? null);
      // Where a fight's pictures have not come it is dark: nothing else stands in for a place.
      const world = paints.world?.() ?? { root: new Group(), animate() {} };
      return title ? world : withStreet(withChipper(withDrivenOut(world)));
    },
    lit: () => LAMP,
    // In a painting nobody has a light of his own behind him.
    plain: true as const, shines: .32,
    rim: P.vigil, key: P.fill, accent: 0x261e21,
    // One grain lies over a painted fight, people and place alike.
    makeShots: () => { const shots = makeShots(); shots.root.add(grain()); return shots; }, clears: true, ground: DECK,
    float: 0, turn: -.23, titleX: .42, titleHeight: 2.59, titleY: -.21
  };
}
export const vigil = cinema(step);
export const Theatre = makeStage(vigil);
