// What her Shell makes in a moult, as the bar over the button shows it: her shell cut into pieces, each a step of Might
// long, so that whoever counts the fists on the bar has the number on the button. A piece is 5 Shell of what she put on
// this turn and half as much of what is still on from last turn, for that counts double (mechanics/moult.ts `mightOf`).

import type { MoultView } from "../../mechanics/moult.ts";
import { TUNING } from "../../mechanics/shells.ts";
import type { Model, Tried } from "../engine.tsx";

/** Of the view what the number is made of, with the Shell as it is on her now: while a blow is told the page knows it before the view does. */
export type Worn = Pick<MoultView, "shell" | "old" | "idle"> & { readonly moult: Pick<MoultView["moult"], "per" | "each" | "taken" | "lent" | "hurt" | "gets" | "hurls"> };
/** From where to where a piece lies, in Shell from the bar's left end; the Might in it that is hers, and what the foes would take of it. */
export type Piece = { readonly from: number; readonly to: number; readonly hers: number; readonly theirs: number };
export type Cut = {
  readonly pieces: readonly Piece[];
  /** The piece that is begun, and where it would be whole with Shell put on now. */
  readonly rest: { readonly from: number; readonly to: number; readonly full: number } | null;
  /** How far what gives nothing goes, what counts twice, what she wears (or is lent), and with that the health that counts as Shell. */
  readonly idle: number; readonly old: number; readonly worn: number; readonly end: number;
  /** Its pieces give an energy and a card each, and no Might (Get My Wind Back). */
  readonly gets?: true;
  /** It is thrown, and hits for so much: its pieces have no fists. */
  readonly hurls?: number;
};

export function cutOf(v: Worn): Cut {
  const { per, each, taken = 0, lent = 0, hurt = 0 } = v.moult, worn = v.shell > 0 ? v.shell : lent, end = worn + hurt;
  // Never both: what gives nothing is left by a moult, or is there on turn 1, and then nothing is old.
  const idle = Math.min(v.idle, worn), old = Math.max(idle, Math.min(v.old, worn)), twice = 2 * (old - idle);
  const at = (counts: number): number => (counts < twice ? idle + counts / 2 : old + counts - twice), all = twice + end - old;
  const { gets, hurls } = v.moult, thrown = hurls === undefined ? undefined : gets === undefined ? Math.floor((all * TUNING.per) / per) * hurls.rate : hurls.n;
  if (each === 0 && thrown === undefined) return { pieces: [], rest: null, idle: worn, old: worn, worn, end };
  const whole = Math.floor(all / per), shell = Math.floor((all - hurt) / per) * each, hers = Math.max(0, shell - taken);
  const pieces = Array.from({ length: whole }, (_, k): Piece => {
    const theirs = Array.from({ length: each }, (_, i) => k * each + i).filter((fist) => fist >= hers && fist < shell).length;
    return { from: at(k * per), to: at((k + 1) * per), hers: each - theirs, theirs };
  });
  return { pieces, rest: all > whole * per ? { from: at(whole * per), to: end, full: at((whole + 1) * per) } : null, idle, old, worn, end, ...(gets === undefined ? {} : { gets: true as const }), ...(thrown === undefined ? {} : { hurls: thrown }) };
}
/** The fists on the bar: the Might she gets for what is on it, or the energy and the cards; where it is thrown, what it hits for. */
export const fistsOn = (cut: Cut): number => (cut.gets === undefined ? cut.hurls : undefined) ?? cut.pieces.reduce((n, p) => n + p.hers, 0);
/** How long the bar is, in Shell: as long as the shell is large. One that has no end is so long that there is always more of it. */
export const spanOf = (v: Pick<MoultView, "holds" | "boundless">, end: number): number => Math.max(1, end, v.boundless ? Math.max(40, 10 * Math.ceil((end + 15) / 10)) : v.holds);

/** The Shell the card pointed at would leave her in; null where it puts none on, and while a step is told. The page has what it shows in `shown` when nothing is told too, and it is then the fight as it stands (2026-12-23: asked for null, no card ever showed what it adds). */
export function wouldWear(m: Pick<Model, "obs" | "shown" | "legal">, card: number | null): number | null {
  if (card === null || (m.shown !== null && m.shown !== m.obs)) return null;
  const play = m.legal.find((l) => l.action.t === "play" && (l.action.card as unknown as number) === card), wears = play === undefined ? undefined : (m.obs as Tried | null)?.wears?.[play.key as string];
  return wears === undefined || wears <= (m.obs?.screen.view === "encounter" ? m.obs.screen.block : 0) ? null : wears;
}
