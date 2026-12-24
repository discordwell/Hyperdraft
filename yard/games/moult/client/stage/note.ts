// Where the words of the moult stand while its control is pointed at, and how they are written. The page behind them shows
// the fight as it would then be, and they lay over the words of the first two cards, the very numbers a moult changes (a
// stranger, 2026-12-23): beside the control they stand on the pictures of the hand, where those are high enough for them,
// and else in the picture over her head. Nothing here reads a page.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import type { EntrySpot, Measure } from "../hand/lay.ts";
import { HEAD, LINE, linesOf } from "../hand/lay.ts";
import { GAP } from "../plates.ts";
import type { Layout, Placed } from "../table.tsx";

/** Its letters and lines, px, and what of its width and of its height is no sentence. Over her head there is no room for the name of the control, which is under the pointer. */
const AS = { desk: { px: 17, line: 24, beside: 24, over: 17 }, phone: { px: 14, line: 16.1, beside: 23, over: 11 } } as const, TITLE = 25;
/** Over her head it hangs so far down into the picture, where there is room, with so much left over her; and so much of her is no more than the ends of her hair. */
const DOWN = 30, CLEAR = 6, HAIR = 10;
const WIDE = Array.from({ length: 90 }, (_, i) => 188 + 4 * i);

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The pictures of a hand that stands with its words under them, all as high; null where they are at its foot, or it has none. */
function picturesOf(hand: Rect, at: readonly EntrySpot[]): Rect | null {
  const as = at[0]?.as;
  return as?.form === "long" ? { x: hand.x - GAP, y: hand.y + HEAD * LINE, w: hand.w, h: as.mini * LINE } : null;
}

/** All that a figure takes of the page. */
export const bodyRect = (f: Placed): Rect => ({ x: f.feet.x - f.before, y: f.feet.y - f.height, w: f.before + f.behind, h: f.height });
/** The shell of hers whose number stands at `at`: that, and all of it under it, down to where she stands. */
const castRect = (at: Rect, her: Placed): Rect => ({ x: at.x + at.w / 2 - 0.3 * her.height, y: at.y, w: 0.6 * her.height, h: her.feet.y - at.y });
/** The strip of the picture over her head, on a desk: from inside its border on. */
export const skyIn = (l: Layout, top: number): Rect => ({ x: l.stage.x + 36, y: top, w: l.stage.w - 72, h: l.floor - top });

/** What the note is laid clear of beside the figures: the signs over the foes, the tags of her cards in play, what hangs from the border. */
export type Hung = readonly Rect[];
/** Where the note stands, and whether the control's name stands over its words. */
export type Note = Rect & { readonly titled: boolean };
/** Beside the control, on the pictures of the hand, if it fits there; else over her head. `over`: the picture from its top on. */
export function noteAt(says: string, l: Layout, hand: readonly EntrySpot[], over: Rect, shells: Pick<MoultView, "cast" | "stand">, hung: Hung, measure: Measure, phone: boolean): Note {
  const as = AS[phone ? "phone" : "desk"], her = l.figures[0]!, pictures = phone ? null : picturesOf(l.hand, hand);
  // On two lines, if there is a choice; and never wider than the room there is.
  const fit = WIDE.filter((w) => w <= over.w), sizes = (fit.length > 0 ? fit : [Math.floor(over.w)]).map((w) => ({ w, lines: linesOf(says, as.px, w - as.beside, "book", measure) })).sort((a, b) => Math.abs(a.lines - 2) - Math.abs(b.lines - 2)).map(({ w, lines }) => ({ w, h: Math.ceil(as.over + lines * as.line) }));
  const near = pictures === null ? undefined : sizes.find((s) => s.w <= pictures.w && s.h + TITLE <= pictures.h);
  if (near !== undefined) return { x: pictures!.x, y: pictures!.y, w: near.w, h: near.h + TITLE, titled: true };
  const clear = [{ ...bodyRect(her), y: her.feet.y - her.height + HAIR }, ...l.figures.filter((f) => f !== her && f.face === undefined).map(bodyRect), ...(shells.cast > 0 ? [castRect(l.cast.lies, her)] : []), ...(shells.stand !== null ? [castRect(l.cast.stands, her)] : []), ...hung];
  const from = [over.x, ...clear.map((c) => c.x + c.w + GAP).filter((x) => x > over.x)].sort((a, b) => a - b);
  const spots = from.flatMap((x) => sizes.filter((s) => x + s.w <= over.x + over.w).map((s): Note => ({ x, y: Math.max(over.y, Math.min(over.y + DOWN, her.feet.y - her.height - CLEAR - s.h)), ...s, titled: false })));
  // Where nothing is free it hides the least.
  const hides = (r: Rect): number => clear.filter((c) => meets(r, c)).reduce((n, c) => n + (Math.min(r.x + r.w, c.x + c.w) - Math.max(r.x, c.x)) * (Math.min(r.y + r.h, c.y + c.h) - Math.max(r.y, c.y)), 0);
  return spots.reduce((best, r) => (hides(r) < hides(best) ? r : best));
}

/** Held by a finger it is as short, and the next tap anywhere closes it. Held on a desk it has the shell's own place: it is longer then, and the page behind it is as it was. */
export const noteCss = (r: Note, phone: boolean): string => {
  const note = '#yard-tip[data-tip-open="Moult"]';
  return `${note}${phone ? "" : ":not([data-pinned])"} { left: ${Math.round(r.x)}px !important; top: ${Math.round(r.y)}px !important; width: ${r.w}px; max-width: none !important; box-sizing: border-box; }
${note} :is([data-tip-hold-mouse], [data-tip-hold-key]) { display: none; }${r.titled ? "" : `
${note}:not([data-pinned]) > .display { display: none; }`}${phone ? `
${note} { --fs-sm: ${AS.phone.px}px; --lh-body: ${AS.phone.line / AS.phone.px}; }
${note} { padding: 3px 10px 5px !important; }
${note} :is([data-tip-head], [data-tip-terms], [data-tip-fades]) { display: none !important; }` : ""}`;
};
