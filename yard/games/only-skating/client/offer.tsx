// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.5): wherever the observation
// lists it (shape.tsx `offerOf`: the reward after the first fight, Act 1's stash, the page after it, a Rest), each gift
// shown stands in its own place, its glyph in the gods' violet, its name, what it gives and its price, a debt, the whole
// of it the control that takes it; Walk on stands apart from them, plainly a way past; the gods' line for the act is
// said over them, and is never a control. She may take either gift, both or neither (LN317).
//
// The gifts stand in the game's own order (`GIFTS`), never the menu's: the menu lists first what the module's own
// weighing would take (2.5, "A person's screen does not show the order"), so a person is shown the offer, not its answer.

import type { CSSProperties } from "react";
import type { HubView } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import type { Gift, OfferProps, Owed } from "./shape.tsx";
import { GIFTS, VALUE, giftGlyph, readHub } from "./shape.tsx";

/** The gods' own ink (packet 1: ultraviolet is theirs alone), from the look's skin where it gives one. */
export const GODS_INK = "var(--game-gods, var(--focus))";

/** What the gods say as they offer, in an act (the bible's `gods/offer/act-<n>`), or null where the bible has no line. */
export function godsLine(act: number): string | null {
  return story.strings?.find((x) => x.path === `gods/offer/act-${act}`)?.text ?? null;
}

/** What the gods say to a gift taken or the offer walked past, in an act (the bible's `gods/taken/act-<n>`, `gods/refused/act-<n>`), or null. */
export function godsAnswer(act: number, answer: "taken" | "refused"): string | null {
  return story.strings?.find((x) => x.path === `gods/${answer}/act-${act}`)?.text ?? null;
}

/** The offer's gifts, each by its take key, in the game's order of the gifts; and Walk on's key where it is listed. */
export function offerParts(offer: readonly HubView[]): { readonly gifts: readonly { readonly gift: Gift; readonly view: HubView }[]; readonly walk: ActionKey | null } {
  const gifts = offer.flatMap((h) => {
    const r = readHub(h.key as string);
    return r?.t === "take" ? [{ gift: r.gift, view: h }] : [];
  });
  const walk = offer.find((h) => readHub(h.key as string)?.t === "walk")?.key ?? null;
  return { gifts: [...gifts].sort((a, b) => GIFTS.indexOf(a.gift) - GIFTS.indexOf(b.gift)), walk: walk as ActionKey | null };
}

/** The offer laid in a row when its place is at least this wide (a band under a reward), else in a column (a page's side). */
const ROW_FROM = 600;
const WALK_W = 132;

/**
 * The gods' offer in its place on a page: the gods' line (`say`, from `godsLine`) over the gifts, each gift its own
 * control, Walk on apart. Nothing is drawn for an offer with no act legal in it.
 */
export function Offer(props: OfferProps & { readonly say?: string | null }) {
  const { gifts, walk } = offerParts(props.offer);
  if (gifts.length === 0 && walk === null) return null;
  const r = props.rect;
  const row = r.w >= ROW_FROM;
  const box: CSSProperties = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", gap: 10, justifyContent: row ? "flex-end" : "flex-start" };
  return (
    <div data-region="offer" style={box}>
      {props.say !== undefined && props.say !== null && <GodsSay line={props.say} />}
      <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap: 12, alignItems: "stretch", minHeight: 0 }}>
        {gifts.map((g) => (
          <GiftTile key={g.gift} gift={g.gift} view={g.view} owed={props.owed} row={row} />
        ))}
        {walk !== null && <WalkOn k={walk} row={row} />}
      </div>
    </div>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/**
 * The gods' line, said from the dark: story words in their violet's edge under who says them, never a control. T7 r2
 * (first-timer 4): the line had no speaker, so the first offer came from no one on the screen.
 */
function GodsSay(props: { readonly line: string }) {
  return (
    <p data-words="story" data-gods-say="" style={{ margin: 0, padding: "4px 10px", borderLeft: `var(--stroke) solid ${GODS_INK}`, fontSize: "var(--fs-md)", lineHeight: 1.35 }}>
      <span className="display" style={{ marginRight: 8 }}>
        {GODS_NAME}
      </span>
      <span style={{ fontStyle: "italic" }}>{props.line}</span>
    </p>
  );
}

/** The gods' answer alone in the offer's band once it is closed: a gift taken, or the offer walked past. */
export function GodsAnswer(props: { readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly line: string }) {
  const r = props.rect;
  return (
    <div data-region="offer" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
      <GodsSay line={props.line} />
    </div>
  );
}

/** Where the pack's words of a gift turn from what it gives to what its debt costs (mechanics/debt/hub.ts `debtCost`). */
const DEBT_FROM = " The debt: ";

/**
 * A gift's words split: what it gives, and what its debt costs, as the pack says them in one (T5 r2 put the debt's price
 * on every gift's words). Null for the debt where the pack's words say none.
 */
export function giftWords(gives: string): { readonly gift: string; readonly debt: string | null } {
  const at = gives.indexOf(DEBT_FROM);
  return at < 0 ? { gift: gives, debt: null } : { gift: gives.slice(0, at), debt: gives.slice(at + 1) };
}

/**
 * One gift shown: the control that takes it. At rest it says what the gift gives and its price, a crack of the debt, one
 * more owed; what the debt costs is said once, in its tooltip, as the pack words it (T7 r2: since T5 r2 the pack's words
 * carry the debt's whole price, so each tile drew the same 40 words at rest and its tooltip said it twice, the second
 * time in the client's own words, which named the debt this gift's where the engine takes the oldest; looker-rules 4
 * and 14, looker-screen 1, first-timer 3).
 */
function GiftTile(props: { readonly gift: Gift; readonly view: HubView; readonly owed: Owed; readonly row: boolean }) {
  const h = props.view;
  const { gift, debt } = giftWords(h.gives ?? "");
  const already = props.owed.owed.length;
  const owing = already === 0 ? "You owe a debt for it." : `You owe a debt for it, and ${already} already.`;
  const tip = useTip({ title: `Take ${h.name}`, line: [gift, owing, debt].filter((x) => x !== null && x !== "").join(" ") });
  return (
    <ActionButton
      actionKey={h.key as string}
      tip={tip}
      control={`gift-${props.gift}`}
      attrs={{ "data-gift": props.gift }}
      style={{ flex: props.row ? "1 1 0" : "0 0 auto", minWidth: 0, minHeight: 0, display: "flex", flexDirection: "row", alignItems: "center", gap: 12, padding: "10px 14px", textTransform: "none", whiteSpace: "normal", textAlign: "left", background: "var(--paper)", color: "var(--on-paper)", border: `var(--stroke) solid ${GODS_INK}` }}
    >
      <span aria-hidden="true" style={{ flex: "none", width: 48, height: 48, borderRadius: "50%", display: "grid", placeItems: "center", border: `var(--stroke) solid ${GODS_INK}` }}>
        <Glyph name={giftGlyph(props.gift)} size={30} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, alignItems: "flex-start" }}>
        <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
          {h.name}
        </span>{" "}
        <span data-words="rules" style={{ fontSize: "var(--fs-sm)", lineHeight: 1.3 }}>
          <RulesText text={gift} size={14} tips={true} />
        </span>{" "}
        {/* Its price: one debt more, which the engine's step holds the page to (B5.29-page-says); "+1" alone did not read cold. */}
        <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={h.price} style={{ display: "inline-flex", alignItems: "center", gap: 3, color: GODS_INK }}>
          <Glyph name="debt" size={18} />
          <span className="display">+1 debt</span>
        </span>
      </span>
    </ActionButton>
  );
}

/** Walk on: the way past the offer, apart from the gifts, plainly a way on and no gift. */
function WalkOn(props: { readonly k: ActionKey; readonly row: boolean }) {
  const tip = useTip({ title: "Walk on", line: "Leave their gifts. You owe nothing for it." });
  return (
    <ActionButton actionKey={props.k} tip={tip} control="walk-on" moveOn="walk" style={{ flex: "none", alignSelf: props.row ? "center" : "stretch", marginLeft: props.row ? 12 : 0, marginTop: props.row ? 0 : 6, minWidth: props.row ? WALK_W : 0, textTransform: "none" }}>
      Walk on
    </ActionButton>
  );
}
