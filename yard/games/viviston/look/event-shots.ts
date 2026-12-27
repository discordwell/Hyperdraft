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
  brunoMoves: { file: 'event-bruno-moves', size: [1024, 1536], round: [0.555, 0.35, 0.24] },
  mirelaHeld: { file: 'event-mirela-held', size: [887, 1774], round: [0.55, 0.15, 0.36] },
  mirelaOut: { file: 'event-mirela-out', size: [1536, 1024], round: [0.385, 0.15, 0.24] },
  // Whoever an event is about is seen large: as small as they stood over her nobody saw a person (the lead, 2026-12-27).
  dinner: { file: 'event-dinner', size: [1536, 1024], round: [0.755, 0.125, 0.2] },
  bet: { file: 'event-bet', size: [1536, 1024], round: [0.435, 0.105, 0.15] },
  directions: { file: 'event-directions', size: [1536, 1024], round: [0.475, 0.44, 0.27] },
  pilot: { file: 'event-pilot', size: [1536, 1024], round: [0.17, 0.27, 0.26] },
  trial: { file: 'event-trial', size: [1536, 1024], round: [0.35, 0.09, 0.14] },
  knocking: { file: 'event-knocking', size: [1024, 1536], round: [0.555, 0.62, 0.24] },
  wilfBack: { file: 'event-wilf-back', size: [1254, 1254], round: [0.46, 0.31, 0.36] },
  wages: { file: 'event-wages', size: [1024, 1536], round: [0.285, 0.23, 0.26] },
  school: { file: 'event-school', size: [1672, 941], round: [0.63, 0.31, 0.1] },
  asleep: { file: 'event-asleep', size: [1536, 1024], round: [0.33, 0.09, 0.2] },
} as const satisfies Readonly<Record<string, EventShot>>;
export type EventId = keyof typeof EVENTS;
/** Each is whole to its very edges, and nothing is laid on it. */
export const EVENT_SHOTS: Readonly<Record<string, Shot>> = Object.fromEntries(Object.entries(EVENTS as Readonly<Record<string, EventShot>>).map(([id, { size, ...one }]) => [id, { ...one, size, over: 'none', clear: [0, 0, 1, size[1] / size[0]], whole: 'scene' }]));
