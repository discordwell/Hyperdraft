// What the trading boat's page tells the sea's stage, for the scene that draws her (skin/scenes/shop.ts): where she lies,
// what hangs and lies on her, what is pointed at, and what is on its way. Her cards and words are the page's own and the
// browser moves them: the scene reads how far each of those moves is, so that a card and the cloth it hangs on go as one.

/** A thing for sale: its lamp burns, or is out because it is too dear, or it is sold. */
export type Ware = "lit" | "out" | "gone";
/** Where the upper left corner of her picture lies (road/lighter.ts) on a stage `w` by `h`, and how large one px of hers is there, all in the stage's px. */
export type Lies = { readonly x: number; readonly y: number; readonly k: number; readonly w: number; readonly h: number };
export type Pointed = { readonly at: "card" | "find" | "fire" | "sale" | "away"; readonly i: number };
export type Stall = {
  readonly lies: Lies;
  /** Where she lay till what is seen of her became another part: the eye goes along her from there (`pans`). */
  readonly lay: Lies;
  readonly cards: readonly Ware[]; readonly finds: readonly Ware[];
  /** Lights she has bought, and whether the hook for the next one waits. */
  readonly lights: number; readonly hook: boolean;
  /** A phone's cloths are a little larger (road/lighter.ts). */
  readonly form: "desk" | "phone";
  /** How long all that moves takes, of its plain time (pace.ts); 0: nothing moves. */
  readonly pace: number;
  /** Only her stern is seen, under the cards one is chosen from: her line is bare. */
  readonly stern: boolean;
};
/**
 * What the page moves: she `comes` alongside, her `lamps` are lit one after another, she `rides` the swell and falls `astern`; card `i` `sways`, `sinks` as it is asked
 * for in vain, and leaves its cloth to be `blown` off and its `pegs` swinging; a find `begs`; something was `bought`; a light is `hung` on her rail; the fire `flares`.
 */
export type Moves = "comes" | "lamps" | "rides" | "astern" | `sways ${number}` | `sinks ${number}` | `blown ${number}` | `pegs ${number}` | `begs ${number}` | "bought" | "hung" | "flares" | "pans";

const DESK: Lies = { x: 0, y: 0, k: 1, w: 1728, h: 898 };
let now: Stall = { lies: DESK, lay: DESK, cards: [], finds: [], lights: 0, hook: false, form: "desk", pace: 1, stern: false };
let pointed: Pointed | null = null;
const moves = new Map<Moves, Animation>();
/** Whoever draws her: a still page draws nothing by itself. */
const hears = new Set<() => void>();
const tells = (): void => { for (const hear of hears) hear(); };

export const stallNow = (): Stall => now;
export const pointedNow = (): Pointed | null => pointed;
export function onStall(hear: () => void): () => void { hears.add(hear); return () => hears.delete(hear); }
export function tellStall(of: Partial<Stall>): void { now = { ...now, ...of }; tells(); }
export function pointAt(at: Pointed | null): void {
  if (at?.at === pointed?.at && at?.i === pointed?.i) return;
  pointed = at;
  tells();
}
/** The page has begun to move something. */
export function moved(what: Moves, by: Animation | null | undefined): void {
  if (by == null) moves.delete(what);
  else moves.set(what, by);
  tells();
}
/** How far a move is, 0 to 1 and as it is eased; null where none is under way. One that goes on for ever is always under way. */
export function moving(what: Moves): number | null {
  const by = moves.get(what);
  if (by === undefined) return null;
  if (by.playState === "idle") { moves.delete(what); return null; }
  const at = by.effect?.getComputedTiming().progress;
  return at == null || (by.playState === "finished" && what !== "astern") ? null : at;
}
/** For how long it has been under way, in ms at the plain speed; null where it is not. */
export function since(what: Moves): number | null {
  const by = moving(what) === null ? undefined : moves.get(what);
  return by?.currentTime == null || now.pace === 0 ? null : (Number(by.currentTime) - (by.effect?.getTiming().delay ?? 0)) / now.pace;
}
/** Whether something goes that has an end. */
export const stallMoves = (): boolean => [...moves.values()].some((a) => a.playState !== "finished" && a.playState !== "idle" && a.effect?.getTiming().iterations !== Infinity);
/** Another page has her now, or another of her kind has come: nothing of the last one's is under way. */
export function newStall(): void { moves.clear(); pointed = null; }

/** How far in vain a lamp catches at `u` of that: twice, and is out again. */
export const CATCHES = [[0, 0], [0.8, 0.1], [0.3, 0.24], [0.62, 0.34], [0.12, 0.5], [0.3, 0.6], [0, 1]] as const;
export function catchesAt(u: number): number {
  const i = Math.max(1, CATCHES.findIndex(([, at]) => at >= u)), [a, t0] = CATCHES[i - 1]!, [b, t1] = CATCHES[i]!;
  return a + ((b - a) * (u - t0)) / (t1 - t0);
}
/** How far a thing sinks into the dark meanwhile, of all the way: quickly down, and slowly back. */
export const sinksAt = (u: number): number => { const v = u < 0.45 ? u / 0.45 : (1 - u) / 0.55; return v * v * (3 - 2 * v); };
/** How far a card swings to each side on its pegs, in degrees, and how far she rides up and down, in her px, and over. */
export const SWAY = 0.42, RIDE = { up: 3, over: 0.1 } as const;
