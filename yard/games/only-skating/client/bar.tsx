// What the kerb says of her run (kerb-bar.tsx, kerb-fight.tsx): the act and its place, what she owes the gods as her board
// with one crack a debt, each cut in its god's sign, with the count, and her blessings as one mark a god with how many of
// that god's she holds (four marks carry the eight a run can take, LN612). Each is a glyph or a picture and a number with
// its words a tooltip (L74), and a thing the game's wiki explains opens its page on a click (LN496: a debt, a blessing, a
// god, a kind).

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useLayoutEffect } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { TipProps, TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { termPage, useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { BlessingId } from "../mechanics/types.ts";
import { usePaceVars } from "./pace.ts";
import { debtBoard } from "./skin/flat.ts";
import { GODS_SAY_INK, DEBT_MEANS, godName, owedWords } from "./offer.tsx";
import type { Gods as GodsView, Kind } from "./shape.tsx";
import { KINDS, TERM, VALUE, godGlyph, isUnder } from "./shape.tsx";

// ---- a thing that anchors its term ----------------------------------------------------------------------------------------

/**
 * A thing on the page with a meaning and no sentence of its own (a debt, a blessing, a god's mark, a kind), anchored to
 * its term (shape.tsx `TERM`; LN496): its tooltip says what it is now, a finger's popout carries the term's page as its
 * way on, and a mouse's click opens that page. Where the game gives no such term, its tooltip alone.
 */
export function useTermTip(term: string, words: TipWords): TipProps & { readonly "data-term"?: string; readonly onClick?: (e: MouseEvent<HTMLElement>) => void } {
  const terms = useTerms();
  const known = terms !== null && terms.byId.has(term);
  const page = termPage(term);
  const tip = useTip(known ? { ...words, more: { label: "More", go: () => openWiki(page) } } : words, { focusable: false, acts: false });
  if (!known) return tip;
  return {
    ...tip,
    "data-term": term,
    onClick: (e) => {
      e.stopPropagation();
      openWiki(page);
    },
  };
}

// ---- the act and its place ------------------------------------------------------------------------------------

/** An act's place, by name: the pack's act (content `ActDef.name`: Holy Ground, No Man's Land, The Deep End, Private Collection). */
export const actPlace = (act: number): string | null => game.content.acts.find((a) => a.act === act)?.name ?? null;

/** Where she is, by name: the act's place, or the undercity while she is on its road. */
export const placeNow = (o: Pick<Observation, "run">): string | null =>
  isUnder(o) ? "The Undercity" : actPlace(o.run.act);

/** The act and its place: one over the other on the kerb. */
export function ActPlace(props: { readonly act: number; readonly place: string | null; /** What stands beside its name. */ readonly beside?: ReactNode; readonly style?: CSSProperties }) {
  const place = props.place;
  // The act's term, its page on a click (LN496; looker-rules 1: the act on the bar opened nothing).
  const tip = useTermTip(TERM.act, { title: `Act ${props.act}${place === null ? "" : `: ${place}`}`, line: "Each act ends on its boss." });
  return (
    <span {...tip} data-region="act" role="img" aria-label={`Act ${props.act}${place === null ? "" : `, ${place}`}`} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", flex: "none", whiteSpace: "nowrap", fontSize: 18, lineHeight: 1.16, letterSpacing: "0.04em", textShadow: "0 1px 2px var(--game-night)", ...props.style }}>
      <span className="display" style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--game-brass, var(--hot))" }}>
        ACT {props.act}
        {props.beside}
      </span>
      {place !== null && <span className="display">{place}</span>}
    </span>
  );
}

/** How much of the window's foot the kerb takes, and what is under it, for the page that turns over it while it stands still (turns.ts); and the times at the player's speed. */
export function useBarStands(): void {
  usePaceVars();
  useLayoutEffect(() => {
    const kerb = document.querySelector('[data-region="kerb"]')?.getBoundingClientRect();
    if (kerb !== undefined) document.documentElement.style.setProperty("--kerb-h", `${innerHeight - kerb.top}px`);
  });
}

/** What a blessing does, in its words (debt/blessings.ts), and how its debt stands. */
export function blessingState(g: Pick<GodsView, "owed">, id: BlessingId): string {
  return `${blessingDef(id, debtTuning(game)).says} ${g.owed.some((d) => d.blessing === id) ? "You owe a debt for it, and his Bailiff is after you." : "Its debt is paid."}`;
}

// ---- her board, cracked by what she owes ------------------------------------------------------------------------------------

/**
 * Her board with one crack for each debt, cut in the shape of its god's sign (packet sections 1 and 6; the look's own
 * drawing, client/skin/ui.ts `debtBoard`, so the bar, the offer's price and the composed screens draw one board). `w`
 * is its width in design px; it stands half as tall.
 */
export function DebtBoard(props: { readonly gods: readonly Kind[]; readonly w: number; readonly style?: CSSProperties }) {
  return <svg aria-hidden="true" data-board={props.gods.join(" ")} width={props.w} height={Math.round(props.w / 2)} viewBox="-28 -14 56 28" style={{ flex: "none", overflow: "visible", ...props.style }} dangerouslySetInnerHTML={{ __html: debtBoard(props.gods, false) }} />;
}

// ---- the gods on the bar ------------------------------------------------------------------------------------------------------

/** A blessing she holds, as the gods' places hold it. */
type Held = NonNullable<GodsView["places"][number]["blessing"]>;

/** How many blessings of each god she holds, in `KINDS` order, those she holds none of left out. */
export function blessingsByGod(g: GodsView): readonly { readonly god: Kind; readonly held: readonly Held[] }[] {
  return KINDS.flatMap((god) => {
    const held = g.places.flatMap((p) => (p.blessing !== null && p.blessing.god === god ? [p.blessing] : []));
    return held.length === 0 ? [] : [{ god, held }];
  });
}

/** How many debts she owes, beside the board they have cracked (kerb-bar.tsx); nothing with none. */
export function DebtCount(props: { readonly gods: GodsView; readonly px: number }) {
  const n = props.gods.owed.length;
  const tip = useTermTip(TERM.debt, { title: `You owe ${n} ${n === 1 ? "debt" : "debts"}`, line: `${owedWords(props.gods)} ${DEBT_MEANS}` });
  if (n === 0) return null;
  return (
    <span {...tip} data-region="debts" role="img" aria-label={`Debts ${n}`} style={{ display: "inline-flex", alignItems: "center", gap: 3, flex: "none", cursor: "help", color: GODS_SAY_INK, fontSize: props.px }}>
      <Glyph name="debt" size={Math.round(props.px)} />
      <span data-value-of={VALUE.debts}>{n}</span>
    </span>
  );
}

/** Her blessings, one mark a god; nothing with none. */
export function Blessings(props: { readonly gods: GodsView; readonly size: number }) {
  const g = props.gods, by = blessingsByGod(g);
  const room = g.places.filter((p) => p.blessing === null && !p.dark).length;
  if (by.length === 0) return null;
  return (
    <span data-region="blessings" data-n={by.reduce((n, x) => n + x.held.length, 0)} data-room={room} className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap", flex: "none" }}>
      {by.map((x) => (
        <GodMark key={x.god} god={x.god} held={x.held} gods={g} room={room} size={props.size} />
      ))}
    </span>
  );
}

/** One god's mark on the bar, with how many of its blessings she holds when more than one; each named in its tooltip. */
function GodMark(props: { readonly god: Kind; readonly held: readonly Held[]; readonly gods: GodsView; readonly room: number; readonly size?: number }) {
  const held = props.held;
  const each = held.map((b) => `${b.name}: ${blessingState(props.gods, b.id)}`);
  const tip = useTermTip(TERM.god[props.god], { title: `${held.length === 1 ? "A blessing" : `${held.length} blessings`} of ${godName(props.god)}`, line: `${each.join(" ")}${props.room === 0 ? "" : ` You can take ${props.room} more.`}` });
  return (
    <span {...tip} role="img" aria-label={`${godName(props.god)}: ${held.length}`} data-god={props.god} data-held={held.length} style={{ display: "inline-flex", alignItems: "center", gap: 1, cursor: "help" }}>
      <Glyph name={godGlyph(props.god)} size={props.size ?? 20} />
      {held.length > 1 && (
        <span data-value-of={VALUE.blessingsOf(props.god)} style={{ color: GODS_SAY_INK, fontSize: "var(--fs-sm)" }}>
          {held.length}
        </span>
      )}
      {held.map((b) => (
        <span key={b.id} hidden data-blessing={b.id} />
      ))}
    </span>
  );
}
