// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; T4 r4 unit client,
// 2026-12-20; made more sinister by T7 r5's unit pages, 2026-12-20, LN577 and packet-vigil.md section 7): wherever the
// observation lists it (shape.tsx `offerOf`: Act 1's stash beside the first three parts, each Rest, the pump room),
// each blessing shown is held out of the dark (its own picture, `relic/gift_<blessing>`, long hands round it, DON'T scrawled
// on it), under its own god's mark and name, with its name, what it gives and its price written on it: the feat its god
// asks in the kinds' symbols, the Bailiff who comes until she lands it, and the same Bailiff on her side from then on.
// Only what is asked now and what he does now: a later act's price is that act's to say (the lead, 2026-12-23: whoever has
// never seen the page reads all of it in fifteen seconds). A blessing is a temptation, and its price is on it (LN577). The whole of it is the control that brings it up
// large (closer.tsx), its price in words; the button there takes it, for a debt is not taken back. Walk on stands apart from them, plainly
// a way past (LN597); the gods' line for the act is said over them in their violet and their lower case, and is never a control. She may take either blessing, both or neither
// (LN317), two an act and eight a run (LN612).
//
// The blessings stand in their own order (types.ts `BLESSINGS`), never the menu's: the menu lists first
// what the module's own weighing would take, so a person is shown the offer, not its answer.

import type { CSSProperties, ReactNode } from "react";
import type { HubView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { gods, story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { DebtPrice } from "../mechanics/debt/price.ts";
import { debtPrice, hisWords, priceWords } from "../mechanics/debt/price.ts";
import { outWords } from "../mechanics/debt/observe.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Way } from "../mechanics/feats.ts";
import { featsOf } from "../mechanics/feats.ts";
import type { BlessingId } from "../mechanics/types.ts";
import { BLESSINGS, KINDS, emptyBar } from "../mechanics/types.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CloseUp } from "./closer.tsx";
import { BARE, LookAt } from "./closer.tsx";
import { cellStyle, picStyle, useLit } from "./cell.tsx";
import type { Gods, Kind, OfferProps } from "./shape.tsx";
import { ART, TERM, VALUE, godGlyph, kindGlyph, readHub } from "./shape.tsx";
import { dont } from "./standins.tsx";

/** The gods' own ink (packet 1: ultraviolet is theirs alone), from the look's skin where it gives one: marks and edges. */
export const GODS_INK = "var(--game-gods, var(--focus))";
/** Their words' ink: the look's violet for words, where it gives one that reads on the page; else the page's own. */
export const GODS_SAY_INK = "var(--game-gods-say, currentColor)";

/** Each god's name as the story gives it (story 3.2; LN624). */
export const godName = (k: Kind): string => gods[k].name;

/** What a debt means while she owes it: when its Bailiff comes, what lets it go, and what he does then. */
export const DEBT_MEANS = "Its god's Bailiff walks into every fight until it is paid. Pay it while he stands and he fights for you from then on. Knock him out and he's gone till the next fight.";

/** The deal in two lines, beside the gods' words until she has taken her first. */
export const DEAL_RULE = ["What you take works at once, for good.", "Its god's Bailiff comes to every fight until you land what he wants. Then he fights for you."] as const;

/** In the deal's place once she holds a gift: why the next one's Bailiff hits harder than the first one's did. */
export const HELD_RULE = "The next Bailiff hits harder for each blessing you hold.";
/** With it while she owes one and would owe two, and three kinds in one line still pays (Act 1): that it pays one debt and no second (price.ts `EACH_ONCE`). */
export const ONCE_RULE = "Three kinds in one line pays one debt, not both.";

/** The same from Act 2 on, where one feat pays every debt: that each debt wants its own (price.ts `ONE_EACH`). */
export const TWICE_RULE = "With two debts you have to land it twice.";

/** The lines said beside the offer: the deal until she has taken her first gift, then what the ones she holds and owes for change. */
export function dealLines(g: Pick<Gods, "places" | "seen" | "owed">, act: number): readonly string[] {
  const once = g.owed.length === 0 ? [] : !featsOf(act).includes("hatTrick") ? [TWICE_RULE] : g.seen.includes("hatTrick") ? [] : [ONCE_RULE];
  return [...(g.places.every((x) => x.blessing === null) ? DEAL_RULE : [HELD_RULE]), ...once];
}

/** Said beside the gods' words while more blessings are shown than she has places for: the one she leaves goes as she takes the other. */
export const ONE_OF_THEM = "Take one. That's all for this act.";

/** Each debt she owes with what pays it now, by its god: "The Kick: land 4 flips in one line, or a flip and two other kinds."; or that it can't be paid while his Bailiff is out. */
export const owedWords = (g: Pick<Gods, "owed">): string => g.owed.map((d) => (d.bailiff === "out" ? outWords(d.god) : `${capital(godName(d.god))}: ${lower(d.asks)}`)).join(" ");

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** The tricks of each kind her deck holds, as its cards print them. */
export function deckTricks(o: Observation): Readonly<Record<Kind, number>> {
  const out = emptyBar();
  for (const c of o.run.deck) {
    const def = game.content.cards[c.card];
    const line = def === undefined || def.type === "junk" ? null : cardLineOf(game, def);
    if (line === null) continue;
    const prints = symbolsAt(line, c.tier);
    for (const k of KINDS) out[k] += prints[k];
  }
  return out;
}

/** The offer's blessings, each by its take key, in their own order; and Walk on's key where it is listed. */
export function offerParts(offer: readonly HubView[]): { readonly blessings: readonly { readonly id: BlessingId; readonly view: HubView }[]; readonly walk: ActionKey | null } {
  const blessings = offer.flatMap((h) => {
    const r = readHub(h.key as string);
    return r?.t === "take" ? [{ id: r.id, view: h }] : [];
  });
  const walk = offer.find((h) => readHub(h.key as string)?.t === "walk")?.key ?? null;
  return { blessings: [...blessings].sort((a, b) => BLESSINGS.indexOf(a.id) - BLESSINGS.indexOf(b.id)), walk: walk as ActionKey | null };
}

/** The offer laid in a row when its place is at least this wide (a band under a reward), else in a column (a page's side). */
const ROW_FROM = 600;
const WALK_W = 132;
/** The room between the gifts of a row. */
const GAP = 12;
/** A gift's tile has its price as a road beside its words, this wide, when it is at least so wide itself. */
const DRAWN_FROM = 600;
const ROAD_W = 330;

/**
 * The gods' offer in its place on a page: who offers and the deal over the blessings, each its own control, Walk on
 * apart. Nothing is drawn for an offer with no act legal in it.
 */
export function Offer(props: OfferProps & { readonly walkApart?: boolean; readonly onLook: (key: string) => void }) {
  const parts = offerParts(props.offer);
  const { blessings } = parts;
  // A phone's column draws Walk on apart, at its foot, where it is always in sight (`walkApart`; phone/pages.tsx).
  const walk = props.walkApart === true ? null : parts.walk;
  if (blessings.length === 0 && walk === null) return null;
  const r = props.rect;
  const row = r.w >= ROW_FROM;
  const drawn = row && (r.w - (walk === null ? 0 : WALK_W + 2 * GAP)) / Math.max(1, blessings.length) - GAP >= DRAWN_FROM;
  const own = dealLines(props.gods, props.act).filter((x) => !DEAL_RULE.some((y) => y === x));
  const box: CSSProperties = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", gap: 10, justifyContent: row ? "flex-end" : "flex-start" };
  return (
    <div data-region="offer" style={box}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: row ? 28 : 4 }}>
        <span className="display" style={{ display: "flex", flexWrap: "wrap", columnGap: row ? 16 : 8, padding: "4px 10px", borderLeft: `var(--stroke) solid ${GODS_INK}`, fontSize: row ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.3, textTransform: "none" }}>
          <GodsSay gods={props.gods} act={props.act} gifts={blessings.length} />
        </span>
        {/* What the gifts she holds, and the debts she owes, change; the deal itself is on the gods' name. */}
        {own.length > 0 && (
          <span data-deal-rule="" style={{ fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)", fontSize: "var(--fs-sm)", lineHeight: 1.35 }}>
            {own.join(" ")}
          </span>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap: GAP, alignItems: "stretch", minHeight: 0 }}>
        {blessings.map((g) => (
          <BlessingTile key={g.id} id={g.id} view={g.view} gods={props.gods} act={props.act} deck={props.deck} row={row} drawn={drawn} onLook={props.onLook} />
        ))}
        {walk !== null && <WalkOn k={walk} row={row} />}
      </div>
    </div>
  );
}

/** On a tray's head, what is asked of her for what is in it: the gods' gifts, any of them, each a debt (one alone, that it is one). */
const EACH_A_DEBT = "Take any. Each is a debt.";
const A_DEBT = "It's a debt.";

/** Who gives, with the deal on its explanation, and how many she may take and what they cost. */
function GodsSay(props: { readonly gods: Gods; readonly act: number; readonly gifts: number }) {
  const tip = useTip({ title: GODS_NAME, line: dealLines(props.gods, props.act).join(" ") });
  const oneOf = props.gifts > 1 && props.gods.places.filter((x) => x.act === props.act && x.blessing === null).length === 1;
  return (
    <>
      <span {...tip} data-gods="" style={{ color: GODS_SAY_INK, textTransform: "uppercase" }}>
        {GODS_NAME}
      </span>
      {props.gifts > 0 && <span {...(oneOf ? { "data-one-of": "" } : {})}>{oneOf ? ONE_OF_THEM : props.gifts === 1 ? A_DEBT : EACH_A_DEBT}</span>}
    </>
  );
}

/** The head of the gods' tray (sellers.tsx). */
export function GodsHead(props: { readonly gods: Gods; readonly act: number; readonly gifts: number; readonly phone: boolean }) {
  return (
    <TrayHead phone={props.phone} ink={GODS_INK}>
      <GodsSay {...props} />
    </TrayHead>
  );
}

/** The strip along a tray's top edge: how many of its things she may take, and what for. Its words stand in the tray, never over whoever is behind it. */
export function TrayHead(props: { readonly phone: boolean; readonly ink: string; readonly children: ReactNode }) {
  const { phone } = props;
  return (
    <div data-region="tray-head" className="display" style={{ flex: "none", boxSizing: "border-box", height: phone ? TRAY_HEAD.phone : TRAY_HEAD.desk, display: "flex", alignItems: "center", justifyContent: "center", gap: phone ? 8 : 16, whiteSpace: "nowrap", textTransform: "none", color: "var(--game-bone)", fontSize: phone ? "var(--fs-sm)" : "var(--fs-lg)", lineHeight: 1, background: `color-mix(in srgb, ${props.ink} 16%, transparent)`, borderBottom: `var(--stroke-hair) solid color-mix(in srgb, ${props.ink} 40%, transparent)` }}>
      {props.children}
    </div>
  );
}
export const TRAY_HEAD = { desk: 40, phone: 22 } as const;

/**
 * A gift in the gods' tray (sellers.tsx): its picture beside its name, its god and what it gives, and under them its price
 * as what comes of it, left to right: the Bailiff who is in every fight, what she has to land, with how many her deck
 * holds, and the same Bailiff on her side. The whole in words is on its explanation.
 */
export function GiftCell(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly deck: OfferProps["deck"]; readonly wide: number; readonly phone: boolean; readonly first: boolean; readonly onLook: (key: string) => void }) {
  const { view: h, phone } = props;
  const { def, gives, price, words, asWords } = readBlessing(h, props.id, props);
  const [on, lit] = useLit();
  const drawn = !phone && props.wide >= 320;
  const px = phone ? 54 : drawn ? 128 : 76;
  return (
    <div {...lit} style={cellStyle(on, props.first, phone)}>
      <LookAt
        at={h.key as string}
        label={`${h.name}. ${gives}`}
        tip={{ title: h.name, line: words }}
        page={`t:${TERM.god[def.god]}`}
        onLook={props.onLook}
        attrs={{ "data-blessing": props.id, "data-god": def.god }}
        style={{ ...BARE, flex: 1, minWidth: 0, color: "var(--game-bone, var(--paper))", display: "flex", flexDirection: "column", justifyContent: phone ? "center" : "space-between", gap: phone ? 3 : 8, padding: phone ? "2px 8px" : "14px 14px 12px", whiteSpace: "normal", textAlign: "left" }}
      >
        <span style={{ display: "flex", alignItems: phone ? "center" : "flex-start", gap: phone ? 8 : 14, minWidth: 0, width: "100%" }}>
          <span style={{ ...picStyle(on, px) }}>
            <Held id={props.id} px={px} />
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: phone ? 1 : 6, minWidth: 0, alignItems: "flex-start" }}>
            <span className="row" style={{ columnGap: 8, rowGap: phone ? 0 : 6, alignItems: "baseline" }}>
              <span className="display" style={{ flex: phone ? "none" : "1 0 100%", fontSize: phone || !drawn ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.1, color: on ? "var(--hot)" : "inherit" }}>
                {h.name}
              </span>{" "}
              <ByGod god={def.god} size={phone ? 14 : 18} />
            </span>{" "}
            <span data-words="rules" style={{ fontSize: drawn ? "var(--fs-md)" : "var(--fs-sm)", lineHeight: phone ? 1.2 : 1.3 }}>
              <RulesText text={gives} size={drawn ? 16 : 13} tips />
            </span>
          </span>
        </span>
        <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={asWords} data-price="" style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          {phone ? <PriceLines price={price} deck={props.deck} /> : drawn ? <PriceRoad price={price} deck={props.deck} as="wide" /> : <PriceStacked price={price} deck={props.deck} />}
        </span>
      </LookAt>
    </div>
  );
}

/** Where a price is laid as a road: in a cell with room for it, and up close, on a desk and on a phone. */
type RoadAs = "wide" | "close" | "hand";
/** How tall he stands on the road, and the room he and his words have. */
const ROAD: Readonly<Record<RoadAs, { readonly col: number; readonly h: number }>> = { wide: { col: 104, h: 100 }, close: { col: 124, h: 124 }, hand: { col: 104, h: 62 } };

/** A price as a road: him after her in every fight, what she lands, him on her side; what he hits for then is said up close. */
function PriceRoad(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"]; readonly as: RoadAs }) {
  const { price: p, as } = props;
  const { col, h } = ROAD[as], close = as !== "wide";
  return (
    <span data-price-act={p.act} style={{ display: "grid", gridTemplateColumns: `${col}px minmax(0, 1fr) ${col}px`, gridTemplateRows: "1fr auto", columnGap: 6, rowGap: 5, alignItems: "end", whiteSpace: "nowrap", fontSize: close ? "var(--fs-md)" : "var(--fs-sm)", lineHeight: 1.1 }}>
      <Him says={IN_EVERY} hers={false} h={h} />
      <span style={{ gridColumn: 2, gridRow: "1 / 3", alignSelf: "end", marginBottom: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: close ? 8 : 6 }}>
        <LandLabel />
        <Ways ways={p.ways} god={p.god} deck={props.deck} px={as === "close" ? 22 : 16} lines="under" />
        <RoadOn />
      </span>
      <Him says={THEN_HERS} hers h={h} />
      <span style={{ gridColumn: 1 }}>
        <Plate bailiff={p.bailiff} />
      </span>
      <span style={{ gridColumn: 3, minHeight: "1.2em" }}>{close && <Hers yours={p.yours} god={p.god} />}</span>
    </span>
  );
}
/** Under him, when he comes; and under him on her side. */
const IN_EVERY = "every fight";
const THEN_HERS = "then he's yours";

/** From him to him: an arrow the length of its room. */
function RoadOn() {
  return (
    <svg aria-hidden="true" width="100%" height="12" viewBox="0 0 100 12" preserveAspectRatio="xMaxYMid slice" style={{ display: "block", color: GODS_INK }}>
      <path d="M0 6h96m-7-5 7 5-7 5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** What pays a price, on the lines under one another that a narrow place has for it. */
function LandHere(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"]; readonly stacked?: boolean }) {
  const { price: p, stacked = false } = props;
  return (
    <span className="row" style={{ gap: 6, alignItems: stacked ? "flex-start" : "center", flexWrap: "nowrap" }}>
      <LandLabel />
      <Ways ways={p.ways} god={p.god} deck={props.deck} px={15} lines={stacked ? "inline" : "one"} />
    </span>
  );
}

/** A price in a cell too narrow for the road: what she lands, then him after her and him hers, each over his own words. */
function PriceStacked(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"] }) {
  const { price: p } = props, h = 62;
  return (
    <span data-price-act={p.act} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, fontSize: "var(--fs-sm)", lineHeight: 1.1, whiteSpace: "nowrap" }}>
      <LandHere {...props} stacked />
      <span style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 24px minmax(0, 1fr)", columnGap: 4, width: "100%" }}>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <Him says={IN_EVERY} hers={false} h={h} />
          <Plate bailiff={p.bailiff} />
        </span>
        <span style={{ alignSelf: "start", height: h, display: "flex", alignItems: "center" }}>
          <RoadOn />
        </span>
        <span style={{ whiteSpace: "normal" }}>
          <Him says={THEN_HERS} hers h={h} />
        </span>
      </span>
    </span>
  );
}

/** A price in two lines, on a phone and in a narrow band: what she lands, and him with his numbers after her, then hers. */
function PriceLines(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"] }) {
  const { price: p } = props, h = 27;
  return (
    <span data-price-act={p.act} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1.1 }}>
      <LandHere {...props} />
      <span className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", color: GODS_SAY_INK }}>
        <Him hers={false} h={h} />
        {IN_EVERY}
        <Plate bailiff={p.bailiff} />
        <span aria-hidden="true" style={{ flex: "none", width: 26, display: "flex" }}>
          <RoadOn />
        </span>
        <Him hers h={h} />
      </span>
    </span>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/** A gift's own picture, held out in long hands from the dark (skin/giftshots.ts). */
export const giftArt = (id: BlessingId): string => ART.part(`gift_${id}`);

/** The side of a blessing's picture in a row with its price drawn beside it, in a narrower row, and in a column (a phone's page). */
const GIFT_PX = { drawn: 104, row: 84, col: 46 } as const;

/** What a blessing of the offer is and costs: its words, its god, and its debt's price. */
function readBlessing(view: HubView, id: BlessingId, p: Pick<OfferProps, "gods" | "act">) {
  const def = blessingDef(id, debtTuning(game));
  const held = p.gods.places.filter((x) => x.blessing !== null).length;
  const price = debtPrice(game, def.god, p.act, held, p.gods.seen);
  const already = p.gods.owed.length;
  const asWords = priceWords(price, already);
  const more = held === 0 ? "" : ` ${HELD_RULE}`;
  return { def, gives: view.gives ?? def.says, price, asWords, words: `${asWords}${more}`, close: `${hisWords(def.god)}${more}${already === 0 ? "" : ` ${featsOf(p.act).includes("hatTrick") ? ONCE_RULE : TWICE_RULE}`}` };
}

/** A god's mark and name, in the gods' ink. */
function ByGod(props: { readonly god: Kind; readonly size?: number }) {
  return (
    <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", color: GODS_SAY_INK }}>
      <Glyph name={godGlyph(props.god)} size={props.size ?? 18} />
      <span className="display" data-god-name="" style={{ fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
        {godName(props.god)}
      </span>
    </span>
  );
}

/** The gods' things stand on their own ground, in their ink. */
const GODS_LOOK: CSSProperties = { background: "var(--game-gods-ground, var(--ink))", color: "var(--game-bone, var(--paper))", border: `var(--stroke) solid ${GODS_INK}` };

/** A blessing of the offer looked at closer, by its take key: what it gives, its price with what he does once he is hers, and in words what of him no number shows. */
export function blessingCloser(p: OfferProps, key: string): CloseUp | null {
  const at = offerParts(p.offer).blessings.find((b) => b.view.key === key);
  if (at === undefined) return null;
  const { def, gives, price, close } = readBlessing(at.view, at.id, p);
  return {
    key: at.view.key as string,
    show: {
      picture: <HeldClose id={at.id} />,
      name: at.view.name,
      by: <ByGod god={def.god} size={22} />,
      text: gives,
      under: (
        <>
          <PriceClose price={price} deck={p.deck} />
          <p data-words="rules" style={{ margin: 0, fontSize: "var(--fs-sm)", lineHeight: 1.4 }}>
            <RulesText text={close} size={14} tips />
          </p>
        </>
      ),
    },
    take: "Take it",
    look: GODS_LOOK,
  };
}

/**
 * One blessing shown: the control that brings it up. At rest it is the gift held out of the dark, its god's mark and
 * name, its name, what it gives as the pack words it, and its price (`Price`): the feat her god asks for it, in the
 * kinds' own symbols, and the Bailiff who comes until she lands it.
 */
function BlessingTile(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly deck: OfferProps["deck"]; readonly row: boolean; readonly drawn: boolean; readonly onLook: (key: string) => void }) {
  const h = props.view;
  const { def, gives, price, words, asWords } = readBlessing(h, props.id, props);
  const px = props.drawn ? GIFT_PX.drawn : props.row ? GIFT_PX.row : GIFT_PX.col;
  const attrs = { "data-blessing": props.id, "data-god": def.god };
  return (
    <LookAt
      at={h.key as string}
      label={`${h.name}. ${gives}`}
      // Its god's page on a held explanation's way to the wiki (LN496; T7 r5 p1, looker-screen 6: a held gift had none).
      tip={{ title: h.name, line: words }}
      page={`t:${TERM.god[def.god]}`}
      onLook={props.onLook}
      attrs={attrs}
      style={{ ...GODS_LOOK, flex: props.row ? "1 1 0" : "0 0 auto", display: "grid", gridTemplateColumns: props.drawn ? `auto minmax(0, 1fr) ${ROAD_W}px` : "auto minmax(0, 1fr)", alignItems: "center", alignContent: "center", columnGap: props.row ? 12 : 8, rowGap: 3, padding: props.row ? "8px 12px 8px 8px" : 6, whiteSpace: "normal", textAlign: "left" }}
    >
      <span style={{ display: "inline-flex", ...(props.row && !props.drawn ? { gridRow: "1 / 3" } : {}) }}>
        <Held id={props.id} px={px} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: props.row ? 3 : 1, minWidth: 0, alignItems: "flex-start", ...(props.row && !props.drawn ? { alignSelf: "end" } : {}) }}>
        <span className="row" style={{ gap: 8, alignItems: "baseline", rowGap: 0 }}>
          <span className="display" style={{ fontSize: props.row ? "var(--fs-lg)" : "var(--fs-md)", lineHeight: 1.1 }}>
            {h.name}
          </span>{" "}
          <ByGod god={def.god} size={props.row ? 18 : 15} />
        </span>{" "}
        <span data-words="rules" style={{ fontSize: "var(--fs-sm)", lineHeight: props.row ? 1.3 : 1.2 }}>
          <RulesText text={gives} size={14} tips={true} />
        </span>
      </span>
      {/* The engine's step holds the page to the debt it opens (B5.29-page-says). */}
      <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={asWords} data-price="" style={{ display: "flex", flexDirection: "column", ...(props.drawn ? {} : props.row ? { alignSelf: "start" } : { gridColumn: "1 / 3" }) }}>
        {props.drawn ? <PriceRoad price={price} deck={props.deck} as="wide" /> : <PriceLines price={price} deck={props.deck} />}
      </span>
    </LookAt>
  );
}

/** The price as a closer look holds it. */
function PriceClose(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"] }) {
  return (
    <span aria-hidden="true">
      <PriceRoad {...props} as={useForm() === "phone" ? "hand" : "close"} />
    </span>
  );
}

/** His still (the look's `char.bailiff.idle`): its size, and the box in it he fills. */
const HIS = { w: 1208, h: 815, at: { x: 175, y: 72, w: 598, h: 700 } } as const;

/** The Bailiff as the price draws him, `h` tall over what is said of him: after her, lit cold with the gods' violet behind him, or on her side, turned the way she faces, with her own mint behind him. */
function Him(props: { readonly says?: string; readonly hers: boolean; readonly h: number }) {
  const { h } = props, k = h / HIS.at.h, edge = props.hers ? "var(--game-hero)" : GODS_INK;
  return (
    <span data-him={props.hers ? "hers" : "after"} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 0, textAlign: "center", color: props.hers ? "inherit" : GODS_SAY_INK }}>
      <span aria-hidden="true" style={{ position: "relative", flex: "none", width: HIS.at.w * k, height: h, ...(props.hers ? { transform: "scaleX(-1)" } : {}), filter: `brightness(2.1) drop-shadow(0 0 1px ${edge}) drop-shadow(0 0 3px ${edge})` }}>
        <span style={{ position: "absolute", left: -HIS.at.x * k, top: -HIS.at.y * k, width: HIS.w * k, height: HIS.h * k }}>
          <Art artKey="char/bailiff/idle" w={HIS.w * k} h={HIS.h * k} fit="contain" />
        </span>
      </span>
      {props.says}
    </span>
  );
}

/** The most symbols a feat is drawn with one by one; a longer one is drawn as each kind's symbol and its count. */
const DRAWN_MOST = 8;

function LandLabel() {
  return (
    <span className="display" style={{ color: GODS_SAY_INK }}>
      Land
    </span>
  );
}

/** The feats that pay it, each in its symbols. */
function Ways(props: { readonly ways: readonly Way[]; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly px: number; /** All in one line; one under another; or that with how many she has under each. */ readonly lines: "one" | "inline" | "under" }) {
  return (
    <span className="row" style={{ ...(props.lines === "one" ? {} : { flexDirection: "column" }), columnGap: 6, rowGap: 4, alignItems: "center", flexWrap: "nowrap", flexShrink: 0, whiteSpace: "nowrap" }}>
      {props.ways.map((w, i) => (
        <span key={w.feat} className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", minWidth: 0 }}>
          {i > 0 && <span>or</span>}
          <WayDrawn way={w} god={props.god} deck={props.deck} px={props.px} under={props.lines === "under"} />
        </span>
      ))}
    </span>
  );
}

/** The Bailiff who comes until it is paid, as a foe's plate has it: his health and his first hit. */
function Plate(props: { readonly bailiff: DebtPrice["bailiff"] }) {
  return (
    <span className="row" data-price-bailiff="" style={{ gap: 3, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", whiteSpace: "nowrap", color: GODS_SAY_INK }}>
      <Glyph name="health" size={13} />
      <span>{props.bailiff.hp}</span>
      <Glyph name="hit" size={13} style={{ marginLeft: 3 }} />
      <span>{props.bailiff.hit}</span>
    </span>
  );
}

/** The same Bailiff once he is hers: what he hits for, for each trick of his god's kind she lands. */
function Hers(props: { readonly yours: number; readonly god: Kind }) {
  return (
    <span className="row" data-price-yours="" style={{ gap: 3, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
      <Glyph name="hit" size={13} />
      <span>{props.yours} ×</span>
      <Glyph name={kindGlyph(props.god)} size={16} />
    </span>
  );
}

/**
 * A feat in the kinds' own symbols, every one of them drawn whole, with how many of the kind her deck holds where it asks
 * for one kind alone (`under` the symbols where the feats stand one under another); struck through once the gods have seen
 * it. A feat of several kinds is long enough by itself.
 * Regression (2026-12-23, a fresh player's first offer): the tricks her deck lacked were drawn faint, and four grinds of
 * which she held two read as "land 2 grinds"; and at the last offer "3/4" read as three wanted of the four she had.
 */
function WayDrawn(props: { readonly way: Way; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly px: number; readonly under: boolean }) {
  const { way, god, deck, px } = props;
  const order = [god, ...KINDS.filter((k) => k !== god)].filter((k) => way.needs[k] > 0);
  const counted = order.reduce((n, k) => n + way.needs[k], way.others) > DRAWN_MOST;
  const have = !way.seen && way.others === 0 && order.length === 1 ? deck[order[0]!] : null;
  return (
    <span data-way={way.feat} {...(way.seen ? { "data-seen": "true" } : {})} style={{ position: "relative", display: "inline-flex", flexWrap: "wrap", minWidth: 0, alignItems: "center", justifyContent: "center", columnGap: counted ? 7 : 2, rowGap: 2, ...(way.seen ? { opacity: 0.45 } : {}) }}>
      {counted
        ? order.map((k) => (
            <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              <span>{way.needs[k]}</span>
              <Glyph name={kindGlyph(k)} size={px} />
            </span>
          ))
        : order.flatMap((k) => Array.from({ length: way.needs[k] }, (_, i) => <Glyph key={`${k}${i}`} name={kindGlyph(k)} size={px} />))}
      {Array.from({ length: way.others }, (_, i) => (
        <Glyph key={`other${i}`} name="otherkind" size={px} />
      ))}
      {have !== null && (
        <span data-have="" style={props.under ? { flex: "1 0 100%", textAlign: "center" } : { marginLeft: 4 }}>
          (have {have})
        </span>
      )}
      {way.seen && <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "2px solid currentColor" }} />}
    </span>
  );
}

/** The gift held out in long hands from the dark: its own picture, DON'T written over their fingers. A picture, never a control. */
function Held(props: { readonly id: BlessingId; readonly px: number }) {
  return (
    <span aria-hidden="true" data-gift="" style={{ position: "relative", flex: "none", width: props.px, height: props.px, borderRadius: 6, overflow: "hidden" }}>
      <Art artKey={giftArt(props.id)} w={props.px} h={props.px} fit="cover" />
      <img alt="" draggable={false} src={svgUrl(dont(props.px))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
    </span>
  );
}

/** The gift as a closer look holds it. */
function HeldClose(props: { readonly id: BlessingId }) {
  return <Held id={props.id} px={useForm() === "phone" ? 100 : 170} />;
}

/** Walk on: the way past the offer, apart from the gifts, plainly a way on and no gift. */
export function WalkOn(props: { readonly k: ActionKey; readonly row: boolean }) {
  // T7 r5 p1 (first-timer 9): it said nothing of what else stood on the page, and the stash's Leave stood beside it.
  const tip = useTip({ title: "Walk on", line: "Turn their blessings down. You owe nothing for it, and the rest of this page stays." });
  return (
    <ActionButton actionKey={props.k} tip={tip} control="walk-on" moveOn="walk" style={{ flex: "none", alignSelf: props.row ? "center" : "stretch", marginLeft: props.row ? 12 : 0, marginTop: props.row ? 0 : 6, minWidth: props.row ? WALK_W : 0, textTransform: "none" }}>
      Walk on
    </ActionButton>
  );
}
