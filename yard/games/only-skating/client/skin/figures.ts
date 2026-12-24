/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The bodies that come out of files (skin/figures/<body>.glb; bodies.ts says who stands in which), each fetched ahead of
// the first fight that needs it (sets-ahead.ts) and kept once it is here. What reads such a file is a part of the script
// of its own, fetched with the first of them. Until whoever's body is here his outline stands there (outline.ts), and from
// then on, between two movements of his, he does (the shell's scene.tsx `Cast.stale`).

import { DRAWN_SHARE, FEET_DROP } from '../shape.tsx';
import { BODIES, STRIKES, aboardOf, standsIn, treadOf, whoseBody, type Body, type BodyId, type Wears } from '../bodies.ts';
import { heardNow } from '../touches.ts';
import { aboard } from './aboard.ts';
import { marksCloth } from './cloth-of.ts';
import { wearsPot } from './pot.ts';
import { GONG, LEAVES, STRIKES_AT } from './below/names.ts';
import { dustUnder } from './dust.ts';
import { HOME, LAST, PAID_GOES, wayOf } from './goes.ts';
import { POOL } from '../../mechanics/line/cards.ts';
import { TURNS_OVER, trickFor } from './plays.ts';
import type { Object3D } from 'three';
import type { Copy, Figure, Follows } from '../../../../packages/shell/src/cinema/figure/index.ts';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';

const FILES = import.meta.glob<string>('./figures/*.glb', { query: '?url', import: 'default', eager: true });
/** The same with pictures half as wide, for a hand's screen (the shell's node/figures.ts). */
const SMALL = import.meta.glob<string>('./figures/*.glb', { query: '?url&small', import: 'default', eager: true });
/** What a slow line brings of them before the first fight (the shell's node/first-copy.ts). */
const FIRST = import.meta.glob<string>('./figures/*.glb', { query: '?url&first', import: 'default', eager: true });
const small = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** Every file stands with its front to the one who looks; on the stage they stand turned this far to the left, degrees. */
const TURN = -33;

/** One who is paid (beats.tsx) walks off to the side he came in from on his own legs, his face still to the one who plays; once off he stays off. A move of his body's own is his (the Crawler's up out of the ground). */
function leaving(cast: Cast): Cast {
  const { root } = cast;
  let gone = false;
  return {
    ...cast,
    plays: name => name === LEAVES || (cast.plays?.(name) ?? false),
    animate(time, attack, hit, act, told) {
      gone ||= act?.name === LEAVES;
      if (!gone) return cast.animate(time, attack, hit, act, told);
      const { turn, steps, far } = PAID_GOES, at = act?.name === LEAVES ? Math.max(0, act.at-turn)/(1-turn)*steps : steps;
      const went = cast.animate(time, 0, 0, null, { struck: null, walked: null, ...told, steps: { at, of: steps, way: 1, off: true } });
      root.position.x += at/steps*far;
      return went;
    },
  };
}

/** From when to when what he did hangs over in him, and he is back out of it, as shares of all of it. */
const HANGS = [STRIKES_AT + .2, .9] as const;
/** A blow of his (bodies.ts `strikes`) that he makes from where he stands and strikes nobody with, as a move of his own. */
function calls(cast: Cast): Cast {
  return {
    ...cast,
    plays: name => name === GONG || (cast.plays?.(name) ?? false),
    animate(time, attack, hit, act, told) {
      if (act?.name !== GONG) return cast.animate(time, attack, hit, act, told);
      const { at } = act, left = 1 - Math.min(1, Math.max(0, (at-HANGS[0])/(HANGS[1]-HANGS[0])));
      return cast.animate(time, 0, hit, null, { struck: null, walked: null, ...told, swing: { by: 'blow', with: GONG, at: Math.min(1, at/STRIKES_AT), held: Math.min(1, Math.max(0, (at-STRIKES_AT)/(HANGS[0]-STRIKES_AT))), left, rises: 0 } });
    },
  };
}

/** `key`: whom it is; `drawn`: the figure drawn in code, for a body that is posed by it. */
type Made = (as: Wears, key: string, drawn: () => Cast) => Cast;
type Kit = typeof import('../../../../packages/shell/src/cinema/figure/index.ts');
type Filed = { readonly figure: Figure; readonly kit: Kit };
const here = new Map<BodyId, Filed>();
/** Those that are here in their first copy and no better. */
const rough = new Set<BodyId>();

/** What one who copies her makes of a trick of hers, by its name: a grab, a spin, or anything else that leaves the ground. What she does for a landing, or on the spot, he leaves be. */
function copyOf(name: string): Copy | null {
  const { act, grab, turns } = trickFor(name);
  if (!(name in POOL) || (act !== 'trick' && act !== 'plant')) return null;
  return grab !== null ? 'hem' : turns !== 0 ? 'turn' : 'hop';
}

/** How one that is posed by the drawn one stands in its file's place. */
const follows = (body: Body, as: Wears): Follows => ({ tall: as.tall, turn: TURN, tint: body.tint });
/** Where the soles of whoever stands on the stage are, as he is built. */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;
/** Stands one of a kind in the body of that file. */
const standing = (id: BodyId, { figure, kit }: Filed): Made => (as, key, drawn) => {
  const body = BODIES[id] as Body;
  if (body.posed) return kit.follow(drawn(), figure, follows(body, as));
  // On the same ground as a figure drawn in code (theatre.tsx `fightCast`).
  const at = { height: as.tall/DRAWN_SHARE, ground: GROUND, tint: body.tint };
  const way = wayOf(key), tread = treadOf(key);
  let fell = false;
  // The time of his way to her is what it is for the one drawn in code (goes.ts).
  const his = kit.stand(figure, { ...at, coat: as.coat, dust: as.dust, turn: TURN, falls: body.falls, goes: as.goes ?? body.goes, breaks: body.breaks, without: as.without, swells: as.swells, looks: body.looks, hurt: body.hurt, away: body.away, rim: body.rim, copies: body.copies && copyOf, idles: body.idles, strikes: { ...STRIKES, ...body.strikes, ...as.strikes }, paces: way ? way.reach*at.height : undefined, foot: tread === null ? undefined : (home, last) => { fell = true; heardNow([{ sound: tread.sound, gain: (home ? HOME : 0)+(last ? LAST : 0) }]); } });
  const heavy = his.gait !== undefined && his.gait.jolt > 0 ? onDust(his, () => fell && !(fell = false)) : his;
  return { ...leaving(body.strikes?.[GONG] === undefined ? heavy : calls(heavy)), trails: false };
};

/** Under each foot of a heavy one the dust comes up: `fell` says whether one has come down since it was last asked. */
function onDust(cast: Cast, fell: () => boolean): Cast {
  const dust = dustUnder(cast.root);
  let gone = 0;
  return {
    ...cast,
    animate(time, attack, hit, act, told) {
      const went = cast.animate(time, attack, hit, act, told), { steps } = told ?? {};
      if (steps) gone = steps.way*(steps.gone ?? 0);
      if (fell()) dust.comes(time, gone);
      dust.draw(time, gone);
      return went;
    },
  };
}

/** The body with what of it is dyed marked on it, and what it wears that its file has not. */
function clothed(id: BodyId, figure: Figure): Figure {
  const { cloth, pot } = BODIES[id] as Body;
  if (pot === true) wearsPot(figure.scene);
  if (cloth !== undefined) marksCloth(figure.scene, cloth.mesh, cloth.outline);
  return figure;
}
/** What is on its way now, by its address. */
const under = new Map<string, Promise<Filed>>();
/** Reads a body's file, once for whoever asks while it comes. */
function bring(id: BodyId, url: string): Promise<Filed> {
  const it = under.get(url) ?? import('../../../../packages/shell/src/cinema/figure/index.ts').then(async kit => ({ figure: clothed(id, await kit.readFigure(url)), kit })).finally(() => under.delete(url));
  under.set(url, it);
  return it;
}
const wholeOf = (id: BodyId): string => (small() ? SMALL : FILES)[`./figures/${id}.glb`]!;
/** Fetches a body's file and what reads it. Whoever stands in the first copy by then stays in it to the end of his fight. */
export async function fetchBody(id: BodyId): Promise<void> {
  if (here.has(id) && !rough.has(id)) return;
  here.set(id, await bring(id, wholeOf(id)));
  rough.delete(id);
}
/** The same with its first copy, where nothing of it is here. */
export async function fetchFirstCopy(id: BodyId): Promise<void> {
  if (here.has(id)) return;
  const filed = await bring(id, FIRST[`./figures/${id}.glb`]!);
  if (here.has(id)) return;
  here.set(id, filed);
  rough.add(id);
}

/** Done as a file of this body has come over the line, which is before it is unpacked, and at the latest once it is `read`. */
export const cameOver = (id: BodyId, read: Promise<unknown>): Promise<void> => new Promise(done => {
  const names = [FILES, SMALL, FIRST].map(all => all[`./figures/${id}.glb`]!.split('/').at(-1));
  const line = typeof PerformanceObserver === 'undefined' ? null : new PerformanceObserver(list => { if (list.getEntries().some(e => names.includes(e.name.split('/').at(-1)))) over(); });
  const over = (): void => { line?.disconnect(); done(); };
  line?.observe({ type: 'resource', buffered: true });
  void read.then(over, over);
});

const pause = (ms: number) => new Promise(done => setTimeout(done, ms));
/** How long a line that failed is left before it is asked again, longer every time, and at the most, ms. */
const AGAIN = { first: 1000, most: 15_000 } as const;
/** A body somebody stands on the stage without: asked for once the line is free of others, and again until it is here. Those of a fight, or their first copies, come one behind the other (site.tsx `wantBodiesSoon`), the next asked for as the last is here and before this one looks. */
async function fetchUntilHere(id: BodyId): Promise<void> {
  for (let again: number = AGAIN.first; !here.has(id);) {
    if (under.size > 0 && !under.has(wholeOf(id))) await Promise.race(under.values()).catch(() => {}).then(() => pause(0));
    else await fetchBody(id).catch(() => pause(again).then(() => { again = Math.min(AGAIN.most, again*2); }));
  }
}
/** How long whoever takes a picture of the stage waits for a body, ms: then it is taken with the outline. */
const PICTURE_WAITS = 20_000;
/** What whoever `key` is stands on the stage without while his body is on its way; null for one who has none, or whose is here. */
export function comes(key: string): Pick<Cast, 'stale' | 'comes'> | null {
  const row = whoseBody(key);
  return row === null ? null : waitsFor(row.body);
}
function waitsFor(id: BodyId): Pick<Cast, 'stale' | 'comes'> | null {
  return here.has(id) ? null : { stale: () => here.has(id), comes: Promise.race([fetchUntilHere(id), pause(PICTURE_WAITS)]) };
}

const standsAmong = (all: ReadonlyMap<BodyId, Filed>) => (key: string, drawn: () => Cast): Cast | null => {
  const row = whoseBody(key), filed = row === null ? undefined : all.get(row.body);
  return row === null || filed === undefined ? null : standing(row.body, filed)(row, key, drawn);
};
const embodies = standsAmong(here);
/** Stands somebody in his body: null for one who has none, or whose is not here (`comes`). */
export function bodied(key: string, drawn: () => Cast): Cast | null {
  standsIn(here.keys());
  return embodies(key, drawn);
}
/** Has whoever belongs on this one stand on it (bodies.ts `ABOARD`); it stands without him while his body is on its way. */
export function manned(key: string, under: Cast): Cast {
  const rider = aboardOf(key);
  if (rider === null) return under;
  const filed = here.get(rider.body), body = BODIES[rider.body] as Body;
  if (filed === undefined) return { ...under, ...waitsFor(rider.body) };
  if (body.posed) return under;
  return aboard(under, standing(rider.body, filed)(rider, key, () => under), { ground: GROUND, high: rider.tall/DRAWN_SHARE, falls: body.falls, goes: TURNS_OVER });
}
/** For the pictures, which are drawn with no stage (sitter.ts): every body there is, fetched. */
export const fetchEveryBody = (): Promise<unknown> => Promise.all((Object.keys(BODIES) as BodyId[]).map(fetchBody));
/** Has the body of whoever `key` is go where the joints of `drawn` are at each call, by a clock of its own, s; null for one whose body is not posed by the drawn one, or is not here. */
export function embodied(key: string, drawn: Object3D): ((time: number) => void) | null {
  const row = whoseBody(key), filed = row === null ? undefined : here.get(row.body), body: Body | null = row && BODIES[row.body];
  return row === null || filed === undefined || !body?.posed ? null : filed.kit.embody(drawn, filed.figure, follows(body, row));
}
/** One that moves by itself, on the stage's ground. He is the first of his kind each time, so that he stands the same in a picture however many were drawn before it. */
export const stoodAlone = (key: string): Cast | null =>
  standsAmong(new Map([...here].filter(([id]) => !(BODIES[id] as Body).posed).map(([id, { figure, kit }]) => [id, { figure: { ...figure }, kit }])))(key, () => { throw new Error(`${key} is posed by the figure drawn in code`); });
