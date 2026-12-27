// The paintings of the events that are told by one (`calls/painted.ts`), by the event, as `shots.ts` has them of people. `round`: what is seen of it in the small round window on the chart, where somebody comes back.
import type { Shot } from './people.ts';

type EventShot = Pick<Shot, 'file' | 'size' | 'round'>;
export const EVENTS = {
  nadiaWrites: { file: 'event-nadia-writes', size: [1024, 1536], round: [0.5, 0.2, 0.4] },
  nadiaBack: { file: 'event-nadia-back', size: [1672, 941], round: [0.5, 0.3, 0.3] },
  ferdieOwes: { file: 'event-ferdie-owes', size: [1536, 1024], round: [0.4, 0.3, 0.2] },
  ferdieSold: { file: 'event-ferdie-sold', size: [1254, 1254], round: [0.5, 0.5, 0.3] },
  inesWeds: { file: 'event-ines-weds', size: [1536, 1024], round: [0.45, 0.35, 0.2] },
  inesKin: { file: 'event-ines-kin', size: [1672, 941], round: [0.5, 0.3, 0.25] },
  casperStuck: { file: 'event-casper-stuck', size: [1536, 1024], round: [0.5, 0.2, 0.2] },
  casperHelps: { file: 'event-casper-helps', size: [1024, 1536], round: [0.5, 0.3, 0.3] },
  mirelaHeld: { file: 'event-mirela-held', size: [887, 1774], round: [0.5, 0.2, 0.3] },
  mirelaOut: { file: 'event-mirela-out', size: [1536, 1024], round: [0.4, 0.4, 0.3] },
} as const satisfies Readonly<Record<string, EventShot>>;
export type EventId = keyof typeof EVENTS;
/** Each is whole to its very edges, and nothing is laid on it. */
export const EVENT_SHOTS: Readonly<Record<string, Shot>> = Object.fromEntries(Object.entries(EVENTS as Readonly<Record<string, EventShot>>).map(([id, { size, ...one }]) => [id, { ...one, size, over: 'none', clear: [0, 0, 1, size[1] / size[0]], whole: 'scene' }]));
