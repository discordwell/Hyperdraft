// Which of a thing's signs its plate shows beside the nerve bar, on the desk (cage.tsx `ThingLine`) and on a phone
// (phone/play.tsx `PhoneLine`): four at most, and the rest behind one quiet "+3". Regression (two first-time players at the
// front gate, 2026-12-22): by the tenth turn the Doorman's plate held eight small signs, told apart only by pointing at
// each. The coordinator, for the owner's "Too many words. I want the combat to be visual." (2026-12-22): "at most four
// signs beside the nerve bar"; "The first place is for what he must act on THIS turn, whatever its class"; "The order must
// not jump while he plays: a sign that is up stays up for the turn, and only the held card's own effect may bring one out
// of the fold."

import { BAG, COUNTED, CORNERED, STARSTRUCK } from "../content/keys.ts";

/** The most signs a plate shows before the rest fold. */
export const PLATE_MOST = 4;

/**
 * A plate's own signs by their keys, in the order they are given room after what he must act on this turn (`PlateSign.now`):
 * its push on the bars and where it stands; what hides, stops or halves its move; what makes its hits harder or softer;
 * what the next card aimed at it does more of; and what comes of it later.
 */
export const SIGN_ORDER: readonly string[] = [
  "push",
  "in-cage",
  "mark-leftOver",
  "mark-paired",
  "mark-hiding",
  "mark-prize",
  "mark-stopped",
  "mark-turn",
  "mark-halved",
  "mark-keys",
  `status-${BAG}`,
  `status-${CORNERED}`,
  `status-${COUNTED}`,
  `status-${STARSTRUCK}`,
  "mark-creeped",
  "mark-jittery",
  "mark-spooked",
  "mark-onCamera",
  "mark-guest",
  "mark-net",
  "mark-doors",
];

/** Whether a chip is one of the thing's own signs, by its key: not its Block, nor what the card held makes of it (its forecast, its pick). */
export const ownSign = (key: string): boolean => /^(push|in-cage|mark-.+|status-.+|sign-.+)$/.test(key);

/**
 * The marks a thing's figure wears as it is drawn, which its plate needs no second sign for: the Doorman's keys on his belt
 * and round his head where the stage is 3D (skin/doorman.ts `ringOfKeys`), and on a desk the net at a loose guard's side
 * with the cards in it (signs.tsx `Net`). The cards SCP-106 has are in his chest on both (behind.tsx `Sunk`).
 */
export const wornBy = (x: { readonly inCage: boolean; readonly foe?: { readonly ask: string } }, drawn: { readonly in3D: boolean; readonly phone?: boolean }): readonly ("keys" | "net")[] => [...(drawn.in3D ? (["keys"] as const) : []), ...((drawn.phone === true && x.foe?.ask !== "scp_106") || x.inCage ? [] : (["net"] as const))];

/** A sign as the fold reads it. `now`: he must act on it this turn, so it is always up. `changed`: the card held changes it, so it is up while that card is. */
export type PlateSign = { readonly key: string; readonly now?: boolean; readonly changed?: boolean };

/** Which of its signs a plate has up, in their places, and which it folds, through one turn (`turn`: the turn of whom it is the plate). */
export type PlateUp = { readonly turn: string; readonly up: readonly string[]; readonly folded: readonly string[] };

const place = (s: PlateSign): number => {
  const i = SIGN_ORDER.indexOf(s.key);
  return s.now === true ? -1 : i < 0 ? SIGN_ORDER.length : i;
};

/**
 * What is up and what is folded, from what was (`was`). A turn begins by the order. In it each sign keeps its place: one
 * that comes takes the next free place, or folds, but for one he must act on now or its place in the cage, which stand
 * beside the four until the turn ends. Nothing changes while a card is held (`held`).
 */
export function plateUp(was: PlateUp | null, turn: string, signs: readonly PlateSign[], held: boolean): PlateUp {
  if (was === null || was.turn !== turn) {
    const all = [...signs].sort((a, b) => place(a) - place(b)).map((s) => s.key);
    const most = Math.max(PLATE_MOST, signs.filter((s) => s.now === true).length);
    return { turn, up: all.slice(0, most), folded: all.slice(most) };
  }
  const known = new Set([...was.up, ...was.folded]);
  const come = held ? [] : signs.filter((s) => !known.has(s.key));
  if (come.length === 0) return was;
  const here = new Set(signs.map((s) => s.key));
  let free = PLATE_MOST - was.up.filter((key) => here.has(key)).length;
  const up: string[] = [];
  const folded: string[] = [];
  for (const s of come) (free-- > 0 || s.now === true || s.key === "in-cage" ? up : folded).push(s.key);
  return { turn, up: [...was.up, ...up], folded: [...was.folded, ...folded] };
}

/** A plate's signs as it draws them: the ones up in their places, then what the held card brings out or puts on, and the folded. */
export function foldSigns<T extends PlateSign>(plate: PlateUp, signs: readonly T[]): { readonly shown: readonly T[]; readonly folded: readonly T[] } {
  const drawn = (keys: readonly string[]): readonly T[] => keys.flatMap((key) => signs.find((s) => s.key === key) ?? []);
  const under = drawn(plate.folded);
  const come = signs.filter((s) => !plate.up.includes(s.key) && !plate.folded.includes(s.key));
  return { shown: [...drawn(plate.up), ...under.filter((s) => s.changed === true), ...come], folded: under.filter((s) => s.changed !== true) };
}

/** Between two chips of a plate that folds some, in px. */
export const FOLDED_GAP = 2;

/**
 * The signs a plate has the room for: what stands in `rows` rows of a plate `w` wide beside its `others` (their widths; the
 * mark that says how many it folds is `more` wide), the rest folded from the last. What he must act on now, what the
 * card held changes and its push never fold so. As asked, 2026-12-23: the bodies come first, so a plate of larger letters
 * folds its signs and never rises over the feet it stands under.
 */
export function signsInRoom<T extends PlateSign>(signs: { readonly shown: readonly T[]; readonly folded: readonly T[] }, room: { readonly w: number; readonly rows: number; readonly gap: number; readonly others: readonly number[]; readonly more: number }, wide: (s: T) => number): { readonly shown: readonly T[]; readonly folded: readonly T[] } {
  let { shown, folded } = signs;
  const holds = (): boolean => {
    let [rows, at] = [1, 0];
    const gap = folded.length > 0 ? FOLDED_GAP : room.gap;
    for (const w of [...room.others, ...shown.map(wide), ...(folded.length > 0 ? [room.more] : [])]) {
      if (at > 0 && at + gap + w > room.w) [rows, at] = [rows + 1, w];
      else at += (at > 0 ? gap : 0) + w;
    }
    return rows <= room.rows;
  };
  while (!holds()) {
    const i = shown.findLastIndex((s) => s.now !== true && s.changed !== true && s.key !== "push");
    if (i < 0) break;
    folded = [shown[i]!, ...folded];
    shown = shown.filter((_, k) => k !== i);
  }
  return { shown, folded };
}

/** A rule's first sentence, its closing quote with it. */
export const firstSentence = (says: string): string => /^.*?[.!?]["”]?(?=\s|$)/.exec(says)?.[0] ?? says;
