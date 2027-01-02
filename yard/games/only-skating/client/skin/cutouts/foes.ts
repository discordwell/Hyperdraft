import * as T from 'three';
import type { Cast } from '../../../../../packages/shell/src/cinema/scene.tsx';
import type { Told } from '../../../../../packages/shell/src/stage/director.ts';
import { GOES_DOWN } from '../../../../../packages/shell/src/stage/timing.ts';
import { DRAWN_SHARE, FEET_DROP } from '../../shape.tsx';
import { blowAt, goes, turnedBy, wayOf } from '../goes.ts';
import { OVER_HIM, cracks } from './cracks.ts';
import { BOSS_GOES } from '../plays.ts';
import { SIDE_BY_SIDE } from '../../side-by-side.ts';
import { inPrint } from '../painted.ts';
import { BOOT, DIE, GULPS, LEAVES, RISE, STRIKES, STRIKES_AT, isBelow } from '../below/names.ts';
import { treadOf } from '../../people.ts';
import { heardNow } from '../../touches.ts';
import { moveMood } from '../../blows.ts';
import { pane, type Held, type Pane } from './pane.ts';
import type { Cut, Sheet } from './sheets.ts';

/**
 * A foe as a painted miniature: a pose for whatever he does, and between two poses what a hand does that moves such a
 * figure for a film, picture by picture: he leans into the next, gives, and stops. He goes and strikes when the stage has
 * him (../goes.ts): his steps, his weapon's end and his weight are told from here.
 */
type Blow = { readonly drawn: string; readonly lands: string; /** What it runs out into. */ readonly after?: string; /** Where in the picture of it the end of what he strikes with is, in shares of its cut from the upper left: where nothing is said, whatever of him is furthest to the left. */ readonly tip?: readonly [number, number] };
export type Acts = {
  readonly stands: string;
  /** What he does once in a while as he stands there, for how long and how often, s. */
  readonly idles?: { readonly pose: string; readonly every: number; readonly for: number };
  /** How he stands while he shows a blow, by what it is done with (../../blows.ts `withOf`): one that is told by nothing is not here. */
  readonly shows: Readonly<Record<string, string>>;
  /** The same, and how it lands, by the name of the move (docs/yard/only-skating/cast.md says how each looks): it goes before the word it is done with, which two moves of one man may share. */
  readonly moves: Readonly<Record<string, Blow>>;
  readonly walks: readonly [string, string];
  readonly blows: Readonly<Record<string, Blow>> & { readonly any: Blow };
  readonly hit: string; readonly kneels: string; readonly lies: string;
  /** As he leaves for good, painted from behind or looking back: turned to the right, the way he goes. */
  readonly goes?: string;
  /** Half of what he stands on, in his heights: as it is painted, where nothing is said. */
  readonly wide?: number;
  /** He never leaves his place. */
  readonly rooted?: true;
  /** How he looks as he strikes with nobody before him: a sign that whips down, a hammer on his own floor. */
  readonly strikes?: string;
  readonly tone?: readonly [number, number, number];
  /** What is done to his floor is done to him: how many cracks he has just now, and how far off his slabs are from where they are as he stands, by the pose. */
  readonly cracks?: { readonly count: () => number; readonly off: Readonly<Record<string, readonly [number, number]>> };
  /** How he stands by something the page says of him (`Told.mood`): the last of these he has come to. */
  /** In the turns in which the page says so (`Told.mood`), so high in the air in a pose of its own, in heights: a landing goes under. */
  readonly leaps?: { readonly by: string; readonly pose: string; readonly up: number };
  /** So high over the ground, all the while, in heights, and never quite still: until he lies. */
  readonly floats?: number;
  /** He stands so much further back for each that the page says (`Told.mood`), in heights, and comes from there. */
  readonly backs?: { readonly by: string; readonly each: number };
  readonly fills?: { readonly by: string; readonly poses: readonly (readonly [from: number, pose: string])[] };
  /** He never comes in person: a surrogate that is beaten stays lying there, and he comes back in the next. How many of them lie there by now. */
  readonly spare?: () => number;
  /** One whose shadow is on the wall behind: how far beside and over her it is, and how much larger, in her heights. */
  readonly shadow?: readonly [across: number, up: number, larger: number];
  /** One who is a boss goes down by a move of his own. */
  readonly boss?: true;
  /** The last enemy of the game: from the blow until he lies the whole picture is a skateboard's graphic (../painted.ts `inPrint`). The owner's words, 31 December 2026: "when you beat the last enemy, if the whole style transitioned briefly to the skate graphic colorful version!" */
  readonly last?: true;
};

const soft = (n: number) => { const u = Math.min(1, Math.max(0, n)); return u*u*(3-2*u); };
/** Where his soles are, up from the middle the stage has him by (theatre.tsx `fightCast`). */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
/** One who sends surrogates: how long the next takes to come in, ms, from how far off, and where the ones he has left are pushed to, in his heights. */
const NEXT = { ms: 1250, from: 1.5, aside: [.42, -.5] } as const;
/** How long the last blow stays a graphic, ms from the hit: he is on his knees at 700 and lies at 1100 (../plays.ts `BOSS_GOES`). */
const GRAPHIC = 1300, STILL = 600;
/** How long one of several who are one foe takes to walk off who is sent home, s. */
const GOES_HOME = 1;
/** One who is let go or sent home: he turns on his heel in so much of it, and is so far off to the right by its end, in his heights, by so many steps. */
const HOMEWARD = { turns: .14, far: 4.4, steps: 7 } as const;
/** How long a crack shakes him, s. */
const JOLT = .42;
/** How long he settles in a pose he has just been put into, s, and how far he goes over it. */
const SETTLES = { in: .16, over: .05 } as const;
/** When of his fall he is on his knees and when he lies, ms from the end of the blow. */
const FALLS = { knees: 110, lies: GOES_DOWN.fall } as const;
/** The same of one of the undercity, who has an end of his own (../below/names.ts `DIE`), in thousandths of it. */
/** One who gets up again from there: until when he lies, and when he is all the way up, in shares of it. */
const RISES = { lies: .4, up: .62 } as const;
const ENDS = { of: 1000, knees: 200, lies: 500 } as const;

/** `rank`: how many like him stand there already. Each has his own time, and is not quite as high as the one before him. */
export function paintedFoe(key: string, url: string, sheet: Sheet, acts: Acts, rank = 0): Cast {
  const cuts = sheet.cuts as Readonly<Record<string, Cut>>, wide = acts.wide ?? cuts[acts.stands]![7]/sheet.unit, below = isBelow(key.slice(key.lastIndexOf('/')+1).split('~')[0]!);
  const tipOf = ({ lands, tip }: Blow): readonly [number, number] => tip ?? [.02, cuts[lands]?.[6] ?? .3];
  const root = new T.Group(), base = new T.Group(), him = pane(url, sheet, acts.tone), own = rank*2.3, tall = 1-.035*(rank%3);
  // Several who are one foe and hold each other up (`~3` at the end of the key): he, and the others beside him, who do as he does.
  const many = Number(/~(\d)$/.exec(key)?.[1] ?? 1), mates = Array.from({ length: many-1 }, (_, i) => { const one = pane(url, sheet, acts.tone); one.mesh.renderOrder = -1-i; base.add(one.mesh); return { one, at: (i+1-(many-1)/2)*SIDE_BY_SIDE, left: -1 }; });
  root.name = key; base.scale.setScalar(1/DRAWN_SHARE); base.position.y = GROUND; root.add(base); base.add(him.mesh);
  // The end of what he strikes with, for the stage's light and for how far he goes (goes.ts reads it by this name).
  const weapon = new T.Group(), end = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, .001, 0)]));
  weapon.name = 'weapon'; weapon.visible = false; weapon.add(end); base.add(weapon);

  // One who comes up out of what lies there, and not in from the street.
  const climbs = /\/two_for_one_half\b/.test(key);
  const boss = acts.boss === true, blowOf = (using: string | undefined): Blow => (using === undefined ? undefined : acts.blows[using]) ?? acts.blows.any;
  const left = acts.spare === undefined ? [] : NEXT.aside.map((_, i) => { const old = pane(url, sheet, acts.tone); old.mesh.visible = false; old.mesh.renderOrder = -1-i; old.uniforms.tone.value.multiplyScalar(.5); base.add(old.mesh); return old; });
  const split = acts.cracks === undefined ? null : cracks();
  if (split !== null) { him.uniforms.cracks.value = split.texture; him.uniforms.cracked.value = 1; }
  const moves = Object.entries(acts.moves).map(([name, blow]) => [moveMood(name), blow] as const);
  let move: Blow | undefined;
  let fell = { with: 0, at: -1, up: 0 };
  let put = '', since = -9, over = false, had = 0, jolted = -9, rose = { at: Number.NaN, lay: false };
  /** Each new one goes through him with a jolt. */
  function feels(time: number): number {
    if (split === null) return 0;
    const n = Math.round(acts.cracks!.count());
    if (n > had) jolted = time;
    had = n; split.draw(n);
    const [x, y] = acts.cracks!.off[him.pose] ?? [0, 0], { left, wide, high } = OVER_HIM;
    him.uniforms.over.value.set(left+x, y, wide, high);
    const t = time-jolted;
    return t < 0 || t > JOLT ? 0 : (1-t/JOLT)**2*Math.sin(t*46);
  }
  function show(wants: string, time: number, held: Held = {}): void {
    // A pose nobody has painted yet is the one nearest to it: his second blow his first, and as he is hit, on his knees and down he is the one who stands, pushed about.
    const pose = him.has(wants) ? wants : wants === acts.kneels && him.has(acts.hit) ? acts.hit : wants === acts.hit || wants === acts.lies || wants === acts.kneels ? acts.stands : [acts.blows.any.lands, acts.blows.any.drawn].find((p) => him.has(p)) ?? acts.stands;
    if (pose !== put) { put = pose; since = time; }
    // A figure that has just been set down rocks once.
    const t = time > 0 ? Math.min(1, Math.max(0, (time-since)/SETTLES.in)) : 1, rocks = SETTLES.over*(1-t)*Math.sin(t*Math.PI*1.5);
    him.uniforms.time.value = time;
    const how = { ...held, over: (held.over ?? 0)+rocks+.028*feels(time), high: tall*(held.high ?? 1)*(1-.03*(1-t)), wide: tall*(held.wide ?? 1)*(1+.02*(1-t)) };
    if (acts.floats !== undefined && pose !== acts.lies) { const [x, y] = how.at ?? [0, 0]; him.show(pose, { ...how, at: [x, y+acts.floats+(time > 0 ? .012*Math.sin(time*1.4+own) : 0)] }); him.uniforms.grounded.value = 0; return; }
    him.show(pose, how);
    if (many > 1) beside(pose, how, time);
  }
  /** Those beside him, each a little smaller and a breath behind; whoever has been sent home walks off to the right as the others stay. */
  let bodies = many, away = false;
  function beside(pose: string, how: Held, time: number): void {
    him.mesh.position.x += -(many-1)/2*SIDE_BY_SIDE;
    mates.forEach((m, i) => {
      if (i+1 >= bodies && m.left < 0) m.left = time > 0 ? time : 0; else if (i+1 < bodies) m.left = -1;
      const gone = m.left < 0 ? 0 : time > 0 ? (time-m.left)/GOES_HOME : 1, off = gone > 0 && acts.goes !== undefined && m.one.has(acts.goes);
      // The others set out for her meanwhile, and he is none of them: what they carry along of him by then is out of the picture.
      m.one.mesh.visible = gone < 1 && !(gone > .55 && away); m.one.uniforms.time.value = time; m.one.uniforms.dark.value = him.uniforms.dark.value; m.one.uniforms.grounded.value = him.uniforms.grounded.value;
      if (!m.one.mesh.visible) return;
      m.one.show(off ? acts.goes! : pose, off ? { over: .03*Math.abs(Math.sin(gone*18)) } : { ...how, over: (how.over ?? 0)+(time > 0 ? .012*Math.sin(time*1.3+i*2) : 0), high: (how.high ?? 1)*(1-.035*(i+1)), wide: (how.wide ?? 1)*(1-.035*(i+1)) });
      m.one.mesh.position.x += m.at+3.4*gone**1.4;
    });
  }
  function down(ms: number, knees: number, lies: number, time: number): void {
    him.uniforms.grounded.value = 1;
    if (!him.has(acts.lies)) {
      // He goes over backwards where he stands, all of a piece, and lies there half in the dark.
      const over = soft(Math.min(1, ms/lies))**2, knock = ms < lies ? 0 : Math.max(0, 1-(ms-lies)/160);
      him.uniforms.dark.value = .38*over; show(acts.stands, time, { turn: -(Math.PI/2-.13)*over+.07*knock*Math.sin(knock*9), about: [wide*.7, .04], gives: .05*over });
      return;
    }
    if (ms < knees) show(acts.hit, time, { over: .1*soft(ms/knees), turn: -.09*soft(ms/knees), about: [wide*.8, 0] });
    // Who has no knees to go down on leans on, further and faster.
    else if (ms < lies && !him.has(acts.kneels)) show(acts.hit, time, { over: .1, turn: -.09-.2*((ms-knees)/(lies-knees))**2, about: [wide*.8, 0] });
    else if (ms < lies) show(acts.kneels, time, { gives: .1*soft((ms-knees)/(lies-knees)), over: -.05*soft((ms-knees)/(lies-knees)) });
    else { const knock = Math.max(0, 1-(ms-lies)/140); show(acts.lies, time, { high: 1+.1*knock*Math.sin(knock*9), wide: 1+.03*knock }); }
  }
  /** Off the way he came, for good: as he is painted going, or in his walk turned over. His steps are heard as they come down, fainter and fainter. */
  let trod = 0;
  function homeward(at: number, time: number): void {
    const u = Math.max(0, (at-HOMEWARD.turns)/(1-HOMEWARD.turns)), step = u*HOMEWARD.steps, n = Math.floor(step), up = Math.abs(Math.sin(step*Math.PI));
    if (at < HOMEWARD.turns/2) show(acts.stands, time, { over: .06*(at/HOMEWARD.turns) });
    else if (acts.goes !== undefined && him.has(acts.goes)) show(acts.goes, time, { over: .04*up });
    else show(acts.walks[n%2]!, time, { flip: true, over: -.04*up });
    him.mesh.position.x += HOMEWARD.far*u*(.55+.45*u); him.mesh.position.y += .02*up;
    const tread = treadOf(key);
    if (n > trod && tread !== null && time > 0) heardNow([{ sound: tread.sound, rate: tread.rate ?? 1, gain: (tread.gain ?? 0)-3-1.6*n }]);
    trod = n;
  }
  let wall: T.Mesh | null = null, lay: number | null = null;
  /** Her own outline as she is just now, black and out of focus. It is hung up as she first moves: the stage has measured her by then. */
  function shades([across, up, larger]: readonly [number, number, number]): T.Mesh {
    const own = him.mesh.material as T.ShaderMaterial, m = own.clone(), seen = { value: 0 };
    Object.assign(m.uniforms, him.uniforms, { tone: { value: new T.Vector3(0, 0, 0) }, px: { value: new T.Vector2(0, 0) }, soft: { value: 2.1 }, grounded: { value: 0 }, seen });
    const mesh = new T.Mesh(him.mesh.geometry, m); mesh.frustumCulled = false; mesh.renderOrder = -2; mesh.position.set(across, up, -.02); mesh.scale.set(larger, larger*1.05, 1);
    mesh.onBeforeRender = () => { seen.value = .56*own.opacity; };
    him.mesh.add(mesh);
    return mesh;
  }
  const inner: Cast['animate'] = (time, attack, hit, act, told) => {
    if (acts.shadow !== undefined && time > 0) wall ??= shades(acts.shadow);
    if (many > 1) { bodies = Math.round(told?.mood?.['bodies'] ?? bodies); away = told?.swing != null || told?.steps != null; }
    const swing = told?.swing, steps = told?.steps, felled = told?.felled ?? null;
    if (acts.last) {
      // On a stage that stands still he lies as soon as he is hit: one cut to the graphic, and one back as the next picture is drawn after `STILL`.
      if (felled === null) lay = null; else if (time === 0) lay ??= performance.now();
      inPrint(act?.name === 'defeat' ? act.at*BOSS_GOES.ms < GRAPHIC : time === 0 && lay !== null && performance.now()-lay < STILL);
    }
    // The move he showed last is the one he makes: as he sets out for it nothing is shown any more.
    move = moves.find(([key]) => told?.mood?.[key] === 1)?.[1] ?? move;
    if (act?.name === DIE) { over = true; down(act.at*ENDS.of, ENDS.knees, ENDS.lies, time); return; }
    if (act?.name === GULPS) { const u = act.at; show(u < .62 ? 'second' : acts.stands, time, u < .62 ? { over: -.05*Math.sin(Math.min(1, u/.2)*Math.PI/2) } : { high: 1-.08*Math.sin(Math.min(1, (u-.62)/.3)*Math.PI), wide: 1+.1*Math.sin(Math.min(1, (u-.62)/.3)*Math.PI) }); return; }
    if (act?.name === LEAVES) { homeward(act.at, time); return; }
    if (act?.name === RISE) {
      // Up out of what lies there; or, where nothing did, out of the ground, and a little over.
      if (act.began !== rose.at) rose = { at: act.began, lay: over };
      over = false; const u = act.at;
      if (rose.lay && u < RISES.lies) show(acts.lies, time, { over: .03*Math.sin(u*60) });
      else if (rose.lay) show(u < RISES.up ? acts.hit : acts.stands, time);
      else show(acts.stands, time, { high: Math.max(.04, soft(u*1.7)*(1+.12*Math.sin(Math.min(1, Math.max(0, (u-.5)*2))*Math.PI))), over: .08*Math.sin(u*14)*(1-u) });
      return;
    }
    if (act?.name === STRIKES && !over) {
      const u = act.at, drawn = u < STRIKES_AT-.1, k = Math.min(1, u/(STRIKES_AT-.1));
      if (drawn) show(acts.stands, time, { over: .1*soft(k), gives: .03*soft(k) }); else show(u < .8 ? acts.strikes ?? acts.blows.any.lands : acts.stands, time, { over: -.05*Math.max(0, 1-(u-STRIKES_AT)/.2) });
      return;
    }
    const coming = felled?.up, count = acts.spare?.() ?? 0;
    // The place counts him as lying there only once the next has come: until then it is known from his fall.
    if (felled && fell.at < 0) fell = { with: count, at: time, up: 0 }; else if (!felled && fell.at >= 0 && (count > fell.with || time-fell.up > 3)) fell = { with: 0, at: -1, up: 0 };
    if (coming !== undefined) fell.up = time;
    const lain = fell.at >= 0 && fell.up > 0 ? Math.max(count, fell.with+1) : count;
    left.forEach((old, i) => {
      // The last one lies where he fell until the next comes in, and is pushed out of its way.
      const last = i === lain-1, away = last && felled && coming === undefined ? 0 : last && coming !== undefined ? soft(coming*2.2) : 1;
      old.mesh.visible = i < lain;
      if (old.mesh.visible) { old.uniforms.grounded.value = 1; old.uniforms.time.value = time; old.show(acts.lies, { flip: NEXT.aside[i]! < 0 && away >= 1 }); old.mesh.position.x += NEXT.aside[i]!*away; }
    });
    if (acts.spare !== undefined && coming !== undefined) {
      // He himself walks in, whole.
      over = false; const u = soft(coming), step = Math.abs(Math.sin(coming*Math.PI*3));
      show(u < 1 ? acts.walks[Math.floor(coming*3)%2]! : acts.stands, time, { over: -.03*step }); him.mesh.position.x += NEXT.from*(1-u);
      return;
    }
    if (act?.name === 'defeat') { over = true; down(act.at*BOSS_GOES.ms, BOSS_GOES.knocks[0], BOSS_GOES.knocks[1], time); return; }
    if (over) { down(9999, 1, 2, time); return; }
    if (felled) { const up = felled.up ?? 0; down(up > 0 ? FALLS.lies*(1-up) : felled.ms, FALLS.knees, FALLS.lies, time); return; }
    him.uniforms.grounded.value = 1; him.uniforms.dark.value = 0;
    if (swing) {
      const blow = swing.with === BOOT ? acts.blows.any : move ?? blowOf(swing.with), { drawn, lands, after } = blow, a = blowAt(swing), far = swing.at >= .8 || (swing.at > .5 && swing.held !== undefined);
      if (swing.at <= .5) show(-a > .12 ? drawn : resting(told), time, { over: .05*soft(swing.at*2), gives: .02*soft(swing.at*2) });
      else if (!far) show(drawn, time, { over: -.16*((swing.at-.5)/.3) });
      else {
        // The blow itself: all of him goes a little further than he is painted, and comes back into it.
        const on = Math.min(1, (swing.at-.8)/.2), k = swing.left < .35 ? 0 : 1;
        show(k ? (after !== undefined && swing.left < .8 ? after : lands) : resting(told), time, k ? { over: -.05*Math.sin(on*Math.PI), wide: 1+.04*Math.sin(on*Math.PI) } : {});
        if (him.pose === lands) {
          const [x, y] = him.point(tipOf(blow));
          weapon.position.set(x, y, 0);
        }
      }
      return;
    }
    if (hit > .12 && !steps) { show(acts.hit, time, { over: .1*hit, turn: -.05*hit, about: [wide*.8, 0] }); return; }
    if (steps) { const n = Math.floor(steps.at), up = Math.sin(Math.PI*(steps.at%1));
      // The stage has turned him round by then, and his picture with him: turned over it looks as it is painted.
      if (acts.goes !== undefined && him.has(acts.goes) && turnedBy(steps) > .5) { show(acts.goes, time, { flip: true, over: .03*up }); return; }
      show(acts.walks[n%2]!, time, { over: -.03*steps.way*up*-1 }); return; }
    const does = acts.idles, idle = does && time > 0 && (time+own)%does.every > does.every-does.for ? does.pose : null;
    // Up in the air as long as the page says so: up in one leap, and then hardly at all.
    const leap = acts.leaps, high = leap === undefined ? 0 : lifted(told?.mood?.[leap.by] === 1, time);
    if (leap !== undefined && high > 0) { show(him.has(leap.pose) ? leap.pose : acts.stands, time, { turn: time > 0 ? .03*Math.sin(time*1.1+own) : 0, at: [0, leap.up*high+(time > 0 ? .018*Math.sin(time*1.7+own) : 0)] }); him.uniforms.grounded.value = 0; return; }
    // He is of iron and does not breathe: what moves in him is that he is old, and gives a little.
    const creaks = time > 0 ? Math.sin(time*.9+own) : 0;
    show(idle ?? resting(told), time, { over: .008*creaks, gives: .004*creaks });
    if (acts.backs !== undefined) him.mesh.position.x += backed((told?.mood?.[acts.backs.by] ?? 0)*acts.backs.each, time);
  };
  let back = { from: 0, to: 0, since: -9 };
  /** How far back he stands: he rolls there slowly, as one who takes a run up. */
  const backed = (to: number, time: number): number => {
    const t = time > 0 ? Math.min(1, (time-back.since)/.9) : 1, now = back.from+(back.to-back.from)*soft(t);
    if (to !== back.to) back = { from: time > 0 ? now : to, to, since: time > 0 ? time : -9 };
    return time > 0 ? now : to;
  };
  let air = { is: false, since: -9 };
  /** How far up he is, 0 to 1: he goes up as the page first says so, and is down again at once as he strikes (`swing`). */
  const lifted = (up: boolean, time: number): number => {
    if (up !== air.is) air = { is: up, since: time > 0 ? time : -9 };
    const t = time > 0 ? Math.min(1, (time-air.since)/.34) : 1;
    return air.is ? 1-(1-t)**3 : t < 1 ? (1-t)**2 : 0;
  };
  const filled = (told: Told | null | undefined): string => { const f = acts.fills; return f === undefined ? acts.stands : f.poses.findLast(([from]) => (told?.mood?.[f.by] ?? 0) >= from)?.[1] ?? acts.stands; };
  const resting = (told: Told | null | undefined): string => {
    if (acts.fills !== undefined) return filled(told);
    const shown = moves.find(([key]) => told?.mood?.[key] === 1)?.[1].drawn;
    const pose = shown ?? (told?.ready === undefined ? undefined : acts.shows[told.ready]) ?? acts.stands;
    // What he shows is not painted yet: he draws back for it as for his first.
    return him.has(pose) || !him.has(acts.blows.any.drawn) ? pose : acts.blows.any.drawn;
  };
  const way = acts.rooted ? null : wayOf(key);
  inner(0, 0, 0, null, null);
  const walking = way ? goes(way, key, root, inner) : { animate: inner };
  const half = wide/DRAWN_SHARE;
  /** How far before his middle a blow of his ends, as it is painted, and a little into whom it strikes. */
  const reaches = new Map<string, number>();
  const reach = (using: string | null): number => {
    const blow = using === BOOT ? acts.blows.any : move ?? blowOf(using ?? undefined), { lands } = blow, known = reaches.get(lands), [, , w, , fx] = cuts[him.has(lands) ? lands : acts.stands]!;
    const far = known ?? Math.max(.4, (fx-tipOf(blow)[0]*w)/sheet.unit*tall/DRAWN_SHARE-.05);
    reaches.set(lands, far);
    return far;
  };
  return {
    root, ...walking, reach, trails: false, planted: true,
    // Struck with his own body: the stage bends nobody who is of one piece.
    strikes: true, answers: true,
    // One who goes nowhere has no steps to be told of, and is told of his blow all the same.
    ...(acts.rooted ? { manned: true as const } : {}),
    footing: { low: GROUND, feet: [[-half, half]] },
    plays: (name: string) => name === LEAVES ? 'goes' as const : name === GULPS ? true : boss ? name === 'defeat' : below ? name === DIE || name === RISE || name === STRIKES : name === RISE && climbs,
    falls: { knocks: [{ at: FALLS.knees, hard: .4 }, { at: FALLS.lies-20, hard: 1 }] },
    lies: () => 0,
    ...(acts.spare === undefined ? {} : { rises: NEXT.ms }),
  };
}
export type { Pane };
