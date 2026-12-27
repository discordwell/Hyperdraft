// The people who are painted for this look. Each painting is large, and it says how it is shown: the place gives way to it, never the other way round.
// It is what is seen as they come aboard and, smaller, at a dock. Whoever has none yet keeps the picture they have (asked for so, 2026-12-23).
import { EVENTS, EVENT_SHOTS } from './event-shots.ts';
import { WAIT } from '../story/signals-3.ts';
import { SCENES } from './scenes.ts';
import { SHOTS } from './shots.ts';

/** A round window over the painting: its middle from the left and from the top, and how wide it is; all in widths of the painting. Mostly a face, but any detail that says who it is. */
export type Round = readonly [x: number, y: number, wide: number];
/** A piece of the painting, from its upper left corner; all in widths of the painting. */
export type Piece = readonly [x: number, y: number, wide: number, high: number];
type With<Edge extends string, More extends string> = More | (More extends '' ? Edge : `${Edge} ${More}`);
/** The edges of the painting that the figure goes over: there it stands at that edge of the page, or on the ground. Whoever goes over both sides has the page to themselves, or goes out into the dark there. */
export type Over = 'none' | Exclude<With<'above', With<'below', With<'left', With<'right', ''>>>>, ''>;
/** Somebody in a picture painted to all four edges, each in a manner of its own. It is shown as it is and ends where it ends: no page lays a tint, a ground, a frame or a soft edge on it (asked for so, 2026-12-23). */
export type Shot = {
  /** Its name in `art/`, and how many dots it has. */ readonly file: string; readonly size: readonly [w: number, h: number];
  readonly over: Over; readonly round: Round;
  /** What no word and no container may lie over. */ readonly clear: Piece;
  /** All that has to be seen of it, so that no cut goes through it. */ readonly body?: Piece;
  /** Nothing is ever cut off it. It is the picture of an `object`, and has a little black round it; or a `scene` to its very edges, and has none. */ readonly whole?: 'object' | 'scene';
};

const alone: Readonly<Record<string, Shot>> = { ...SHOTS, ...EVENT_SHOTS };
/** At work, or as they are painted until that picture is there. */
export const shotOf = (id: string): Shot | null => SCENES[id]?.work ?? alone[id] ?? atHome(id)[0] ?? null;
/** Every picture of somebody at home. */
export const atHome = (id: string): readonly Shot[] => { const { home = [] } = SCENES[id] ?? {}; return 'file' in home ? [home] : home; };
/** Whoever comes back because of a choice and is nobody who can be aboard: what is seen of them then, a round window over a picture. */
export const COME_BACK = {
  /* the arm you paid for: she herself is pale (chosen by the lead, 2026-12-24) */ maudBack: { file: 'who-maud', round: [0.29, 0.61, 0.46] },
  armBack: { file: 'whole-dock-master', round: [0.415, 0.2, 0.44] },
  supperPaid: { file: 'box-supper', round: [0.86, 0.163, 0.32] },
  blanketBack: { file: 'who-sentry', round: [0.417, 0.145, 0.31] },
  register: { file: 'who-teacher', round: [0.452, 0.178, 0.27] },
  ...EVENTS,
} as const satisfies Readonly<Record<string, Pick<Shot, 'file' | 'round'>>>;
/** Everybody small and round: the window over their painting is a file of its own, `face-*.webp`, which `faces.mjs` cuts out. A face in the bar had the whole painting sent for, and that of one passenger was half as heavy as all else a fight is made of (asked for so, 2026-12-24). */
export const FACES: Readonly<Record<string, Pick<Shot, 'file' | 'round'>>> = { ...Object.fromEntries(Object.keys({ ...SHOTS, ...SCENES }).map((id) => [id, shotOf(id)!])), ...Object.fromEntries(Object.entries(COME_BACK).filter(([id]) => !WAIT.includes(id))) };
