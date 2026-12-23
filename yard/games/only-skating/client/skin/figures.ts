/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
// The bodies that come out of files (skin/figures/<body>.glb; bodies.ts says who stands in which), each fetched ahead of
// the first fight that needs it (sets-ahead.ts) and kept once it is here. What reads such a file is a part of the script
// of its own, fetched with the first of them. A fight stands its foes in the bodies that were here as it began, to its end:
// one that comes later waits for the next, and its foe stands as he is drawn in code.

import { DRAWN_SHARE, FEET_DROP } from '../shape.tsx';
import { BODIES, STRIKES, standsIn, whoseBody, type Body, type BodyId, type Wears } from '../bodies.ts';
import { heardNow } from '../touches.ts';
import { LEAVES } from './below/names.ts';
import { PAID_GOES, wayOf } from './goes.ts';
import type { Cast } from '../../../../packages/shell/src/cinema/scene.tsx';

const FILES = import.meta.glob<string>('./figures/*.glb', { query: '?url', import: 'default', eager: true });
/** The same with pictures half as wide, for a hand's screen (the shell's node/figures.ts). */
const SMALL = import.meta.glob<string>('./figures/*.glb', { query: '?url&small', import: 'default', eager: true });
const small = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** Every file stands with its front to the one who looks; on the stage they stand turned this far to the left, degrees. */
const TURN = -33;

/** His steps on the way home are quieter than on his way to her, dB. */
const HOME = -5;

/** One who is paid (beats.tsx) walks off to the side he came in from on his own legs, his face still to the one who plays; once off he stays off. */
function leaving(cast: Cast): Cast {
  const { root } = cast;
  let gone = false;
  return {
    ...cast,
    plays: name => name === LEAVES,
    animate(time, attack, hit, act, told) {
      gone ||= act?.name === LEAVES;
      if (!gone) return cast.animate(time, attack, hit, null, told);
      const { turn, steps, far } = PAID_GOES, at = act?.name === LEAVES ? Math.max(0, act.at-turn)/(1-turn)*steps : steps;
      const went = cast.animate(time, 0, 0, null, { struck: null, walked: null, ...told, steps: { at, of: steps, way: 1, off: true } });
      root.position.x += at/steps*far;
      return went;
    },
  };
}

/** `key`: whom it is; `drawn`: the figure drawn in code, for a body that is posed by it. */
type Made = (as: Wears, key: string, drawn: () => Cast) => Cast;
const here = new Map<BodyId, Made>();

/** Fetches a body's file and what reads it. */
export async function fetchBody(id: BodyId): Promise<Made> {
  const known = here.get(id);
  if (known) return known;
  const url = (small() ? SMALL : FILES)[`./figures/${id}.glb`]!;
  const { follow, readFigure, stand } = await import('../../../../packages/shell/src/cinema/figure/index.ts');
  const figure = await readFigure(url), body = BODIES[id] as Body;
  const made: Made = (as, key, drawn) => {
    if (body.posed) return follow(drawn(), figure, { tall: as.tall, turn: TURN, tint: body.tint, keeps: body.keeps });
    // On the same ground as a figure drawn in code (theatre.tsx `fightCast`).
    const at = { height: as.tall/DRAWN_SHARE, ground: FEET_DROP-.53/DRAWN_SHARE, tint: body.tint };
    const way = wayOf(key);
    // The time of his way to her is what it is for the one drawn in code (goes.ts).
    return { ...leaving(stand(figure, { ...at, coat: as.coat, dust: as.dust, turn: TURN, falls: body.falls, goes: body.goes, breaks: body.breaks, without: as.without, looks: body.looks, away: body.away, strikes: { ...STRIKES, ...body.strikes, ...as.strikes }, paces: way ? way.reach*at.height : undefined, foot: home => heardNow([{ sound: body.foot, gain: home ? HOME : 0 }]) })), trails: false };
  };
  here.set(id, made);
  return made;
}

/** The bodies that are here now, as a way to stand somebody in his: null for one who has none, or whose is not here. */
export function bodiesHere(): (key: string, drawn: () => Cast) => Cast | null {
  const now = new Map(here);
  standsIn(now.keys());
  return (key, drawn) => {
    const row = whoseBody(key);
    return row === null ? null : now.get(row.body)?.(row, key, drawn) ?? null;
  };
}
