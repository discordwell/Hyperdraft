// The paintings of the events that are told by one (`calls/painted.ts`), by the event, as `shots.ts` has them of people. `round`: what is seen of it in the small round window on the chart, where somebody comes back.
import type { Shot } from './people.ts';

type EventShot = Pick<Shot, 'file' | 'size' | 'round'>;
export const EVENTS = {
  nadiaWrites: { file: 'event-nadia-writes', size: [1024, 1536], round: [0.855, 0.08, 0.2] },
  nadiaBack: { file: 'event-nadia-back', size: [1672, 941], round: [0.885, 0.125, 0.13] },
  ferdieOwes: { file: 'event-ferdie-owes', size: [1536, 1024], round: [0.375, 0.27, 0.24] },
  ferdieSold: { file: 'event-ferdie-sold', size: [1254, 1254], round: [0.418, 0.55, 0.14] },
  inesWeds: { file: 'event-ines-weds', size: [1536, 1024], round: [0.45, 0.3, 0.2] },
  inesKin: { file: 'event-ines-kin', size: [1672, 941], round: [0.33, 0.165, 0.13] },
  brunoCooks: { file: 'event-bruno-cooks', size: [1536, 1024], round: [0.517, 0.2, 0.15] },
  brunoMoves: { file: 'event-bruno-moves', size: [1024, 1536], round: [0.555, 0.235, 0.24] },
  mirelaHeld: { file: 'event-mirela-held', size: [887, 1774], round: [0.55, 0.15, 0.36] },
  mirelaOut: { file: 'event-mirela-out', size: [1536, 1024], round: [0.385, 0.15, 0.24] },
} as const satisfies Readonly<Record<string, EventShot>>;
export type EventId = keyof typeof EVENTS;
/** Each is whole to its very edges, and nothing is laid on it. */
export const EVENT_SHOTS: Readonly<Record<string, Shot>> = Object.fromEntries(Object.entries(EVENTS as Readonly<Record<string, EventShot>>).map(([id, { size, ...one }]) => [id, { ...one, size, over: 'none', clear: [0, 0, 1, size[1] / size[0]], whole: 'scene' }]));
