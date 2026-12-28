// A card title's box (Card.tsx): its sizes in the order tried, the box its words stand in at each, and where a word too
// wide for the title's line may break.

import type { CSSProperties } from "react";
import type { CardFace } from "../../game.ts";

/**
 * A size the title is tried at, whether it may wrap onto a second line, or a third (`three`), and whether a word wider
 * than the line is broken at a syllable with a hyphen (`syllables`, the last steps, on three lines too).
 */
export type NameStep = { readonly px: number; readonly wrap: boolean; readonly three?: true; readonly syllables?: true; readonly track?: string; readonly own?: true };

/**
 * The title's line box, in ems, and the room inside its box above its first line and below its last, in ems: room for
 * its letters' ink. The title's box clips it; at a line box of 1 and no room, a slab face's capitals stood above it and
 * lost their tops, and no overflow showed it (ask T7-card-name-ink, on the second game's 96 px hand cards at 1024 by
 * 768). Measured in the browser (yard/notes/harness-HG-b.notes.md): Rockwell's capitals rise 0.75 em over an ascent the
 * browser rounds down to as little as 0.64 em, and it floors the half-leading, so a line box of 1.15 alone still cut
 * them by up to 0.11 em at 11 px. The room is what holds them; the line box spaces two lines.
 */
export const NAME_LINE = 1.15;
export const NAME_INK = 0.15;

/**
 * The title's sizes in the order tried: on one line down to 14 px (13 narrow), then a title of two words or more on two
 * lines, then smaller on one line and on two (the tidy look, 2026-12-06: a title stepped down on one line to 11 px where
 * two lines at 14 read better); then up to three lines at 11 px and under, where a word too wide for the line still stands
 * whole, its letters closer and then smaller down to 9 (2026-12-22, a game's lead of "Hurri-cane" in a full hand, and
 * again of "Cannon-ball"); last, from 11 px again, a word wider than the line broken at a syllable with a hyphen. Regression (ask T7-name-break, the third game's slice, 2026-12-11): the
 * last step broke a word anywhere, "EVERYB / ODY / BACK IN" and "CROWD / BARRIE+ / R" on 72 px faces in the deck drawer,
 * and "HELLO, EVERYBOD / Y!". 9 px stays over every size's text floor (targets.ts `screen.text-floor`, 8 px at 1024 by
 * 768, where the design box is drawn at its own size, and 7.5 at 1280 by 720, where it is drawn at 0.94).
 */
export function nameSteps(narrow: boolean, words: boolean): readonly NameStep[] {
  const one = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: false }));
  const two = (px: readonly number[]) => px.map((n) => ({ px: n, wrap: true }));
  const three = (px: number, track?: string): NameStep => ({ px, wrap: true, three: true, ...(track === undefined ? {} : { track }) });
  const whole = [three(11), three(11, "0em"), three(10), three(10, "0em"), three(10, "-0.05em"), three(9, "0em"), three(9, "-0.05em")];
  const last = [...whole, ...[11, 10, 9].map((n) => ({ ...three(n), syllables: true as const }))];
  if (narrow) return [...one([16, 15, 14, 13]), ...(words ? two([14, 13]) : []), ...one([12, 11]), ...two([12, 11]), ...last];
  return [...one([18, 16, 15, 14]), ...(words ? two([15, 14]) : []), ...one([13, 12, 11]), ...two([13, 12, 11]), ...last];
}

/**
 * The title's sizes on a phone, where no title is under 11 px (`PHONE.text`): the steps at 11 or more, its words whole;
 * then those words with the display face's tracking taken out, then tightened, so one too wide for its line at 11 px
 * still stands whole; then the same three on a row of the title's own under the cost (`own`), the whole width of the
 * face, where a word is still too wide beside what shares its row; last, that row's with a word broken at a syllable.
 * Regression (shell-mend, 2026-12-20; the bench's `screen.phone-fits`, beast-phone's second player): with the steps under
 * 11 px taken off, an upgraded "Scaffold Brace" on a 96 px face printed "BRACI" on the study page at every phone size
 * (its last word 40 px in a 36 px line), and shop faces' names were cut at 11 px. Regression (shell-mend verify, round
 * 1): beside a game's cost badge as wide as half a narrow shop face, "Final Round" stood 38 px in a 27 px line,
 * tightened, and lost its last letter. Regression (2026-12-22): "Headbutt+" on a 92 px face broke beside its cost, on
 * three lines, before its tracking or the row under the cost was tried. Regression (2026-12-23): a `least` of 16 on a
 * card under 136 px wide left one step, and the card took the whole page down with it. Regression (a game's phone, 2026-12-25):
 * 16 on a card over 136 left only steps of one line, and "Drink the Lamp Dry" in a hand of eight lost its last two letters:
 * after those come two lines beside the cost, and last a word broken.
 */
export function phoneNameSteps(narrow: boolean, words: boolean, least: number): readonly NameStep[] {
  const over = nameSteps(narrow, words).filter((n) => n.px >= least && n.track === undefined);
  // Fewer than two: this card has no size as large (16 px on a narrow one), and the size asked for wraps all the same.
  const steps: readonly NameStep[] = over.length >= 2 ? over : [...over, { px: least, wrap: true }, { px: least, wrap: true, three: true, syllables: true }];
  const tighter = (s: NameStep): readonly NameStep[] => [s, { ...s, track: "0em" }, { ...s, track: "-0.05em" }];
  const own = (s: readonly NameStep[]): readonly NameStep[] => s.map((n) => ({ ...n, own: true as const }));
  const [whole, broken] = [tighter(steps.at(-2)!), tighter(steps.at(-1)!)];
  const two = steps.some((s) => s.wrap) ? [] : tighter({ px: least, wrap: true });
  const last = steps.at(-1)!.syllables === true ? [] : own(tighter({ px: least, wrap: true, three: true, syllables: true }));
  return [...steps.slice(0, -2), ...whole, ...own(whole), ...own(broken), ...two, ...last];
}

/**
 * The steps with a row of the title's own on one line at every size too, which only a face whose picture stands beside its cost
 * goes on to (Card.tsx `nameForPicture`). They stand before the last step, that a title is drawn at whatever comes.
 */
export const withOwnLines = (steps: readonly NameStep[], least: number): readonly NameStep[] => [...steps.slice(0, -1), ...[14, 13, 12, 11].filter((px) => px >= least).map((px) => ({ px, wrap: false, own: true as const })), steps.at(-1)!];

/**
 * The title's sizes where a game keeps them at `least` or over on a desk's face too (skin `CardSlots.reads`): on one line,
 * on two, then its letters closer, then on three lines, then a word broken at a syllable; and last, for a title that
 * stands at none of those, the shell's own sizes under it, so no name is ever cut. `whole`: a game whose names break
 * between words alone has the smaller sizes before any word is broken (as asked for one game, 2026-12-23).
 */
export function keptNameSteps(narrow: boolean, words: boolean, least: number, whole = false): readonly NameStep[] {
  const at = (px: number, how: Omit<NameStep, "px" | "wrap"> & { readonly wrap?: true } = {}): NameStep => ({ px, wrap: false, ...how });
  const tracks = [{}, { track: "0em" }, { track: "-0.05em" }];
  return [
    ...(narrow ? [16] : [18, 16]).filter((px) => px > least).map((px) => at(px)),
    at(least),
    ...tracks.flatMap((t) => (words ? [at(least, { ...t, wrap: true })] : t.track === undefined ? [] : [at(least, t)])),
    ...tracks.map((t) => at(least, { ...t, wrap: true, three: true })),
    ...(whole ? [] : [at(least, { wrap: true, three: true, syllables: true })]),
    ...(whole ? [14, 13, 12, 11, 10, 9] : [14, 13, 12]).filter((px) => px < least).map((px) => at(px, { wrap: true, three: true, track: "-0.05em" })),
    ...nameSteps(narrow, words).slice(-3),
  ];
}

/** The least a title goes down to on one line, where its game gives no other. */
export const LINE_NAME_LEAST = 11;

/**
 * The title's sizes where a game has every name on one line (skin `FaceReads.one`): at `size`, then its letters a little
 * closer, then half a px smaller at a time, so far that none is ever cut.
 */
export function lineNameSteps(size: number): readonly NameStep[] {
  const closer: NameStep[] = [];
  for (let px = size; px >= 6; px -= 0.5) closer.push({ px, wrap: false, track: "-0.02em" });
  return [{ px: size, wrap: false }, ...closer];
}

/** The step of those a title `wide` px wide at `steps[at]` is tried at next, with `room` for it: the first that may hold it, so that a long one is not drawn at each. */
export function nextNameStep(steps: readonly NameStep[], at: number, wide: number, room: number): number {
  const px = (steps[at]!.px * room) / wide, next = steps.findIndex((s, i) => i > at && s.px <= px + 0.5);
  return next === -1 ? steps.length - 1 : next;
}

/**
 * The title's own box at a step: room for its letters' ink, at most two lines of it, three at the last steps.
 * No step breaks a word anywhere: a word breaks only at a syllable `syllables` marks.
 */
export function nameBox(step: NameStep): CSSProperties {
  const room = NAME_INK * step.px;
  const lines = step.three === true ? 3 : 2;
  return {
    minWidth: 0,
    whiteSpace: step.wrap ? "normal" : "nowrap",
    overflow: "hidden",
    lineHeight: NAME_LINE,
    paddingTop: room,
    paddingBottom: room,
    // The box is border-box (theme/css.ts): the lines and the room.
    maxHeight: lines * NAME_LINE * step.px + 2 * room,
    overflowWrap: "normal",
    hyphens: "manual",
    // One alignment whatever its line count: a title of two lines was centred by a button round the card and one of one
    // line was not, so a hand mixed the two (ask T7-title-align).
    textAlign: "left",
    // A broken word's lines are as even as they can be: LIGHT-KEEPER, and not LIGHTKEE-PER.
    ...(step.syllables === true ? { textWrap: "balance" as const } : {}),
    ...(step.track === undefined ? {} : { letterSpacing: step.track }),
  };
}

/** A card's pluses, one for each time it was raised (`CardFace.plus`), and its name with them, as every sentence says it. */
export const plusesOf = (f: Pick<CardFace, "upgraded" | "plus">): string => "+".repeat(f.plus ?? (f.upgraded ? 1 : 0));
export const titleOf = (f: Pick<CardFace, "title" | "upgraded" | "plus">): string => `${f.title}${plusesOf(f)}`;

/** The soft hyphen: a break a line may take inside a word, drawn as a hyphen when it does. */
export const SOFT_HYPHEN = "­";

const VOWEL = /[aeiouy]/i;
const LETTER = /\p{L}/u;
/** Two consonants a syllable opens with. */
const ONSET = /^(s[cklmnptw]|[bcdfgkpt][lr]|[cstw]h)$/i;

/**
 * A word with a soft hyphen at each syllable break a line may take: before a consonant that opens a syllable (a vowel,
 * then one consonant and a vowel: EVE-RY, BO-DY), between two consonants between vowels (BAR-RIER), and after the first
 * of three where the other two open a word (MOON-STONE), and of a longer row before the last, or the last two where they open
 * a word (LIGHT-KEEPER, GROUND-SWELL), never leaving fewer than three letters on either side. A word of six letters or fewer is left whole.
 */
export function syllables(word: string): string {
  const letters = [...word];
  if (letters.filter((c) => LETTER.test(c)).length < 7) return word;
  const isV = (i: number) => i >= 0 && i < letters.length && VOWEL.test(letters[i]!);
  const isC = (i: number) => i >= 0 && i < letters.length && LETTER.test(letters[i]!) && !VOWEL.test(letters[i]!);
  const before = (i: number) => letters.slice(0, i).filter((c) => LETTER.test(c)).length;
  const total = before(letters.length);
  const breaks = new Set<number>();
  for (let i = 1; i < letters.length; i++) {
    // Regression (a game's phone, 2026-12-25): no break stood in a row of four consonants, and "Groundswell" lost its last letters in a full hand.
    const closed = isC(i - 1) && letters.slice(0, i).some((c) => VOWEL.test(c)), two = (n: number) => ONSET.test(letters.slice(n, n + 2).join(""));
    const opens = isC(i) && isV(i + 1) && (isV(i - 1) || (closed && (isV(i - 2) || !two(i - 1))));
    const opensTwo = isC(i) && isV(i + 2) && closed && two(i);
    if ((opens || opensTwo) && before(i) >= 3 && total - before(i) >= 3) breaks.add(i);
  }
  return letters.map((c, i) => (breaks.has(i) ? SOFT_HYPHEN + c : c)).join("");
}
