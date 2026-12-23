// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; T4 r4 unit client,
// 2026-12-20; made more sinister by T7 r5's unit pages, 2026-12-20, LN577 and packet-vigil.md section 7): wherever the
// observation lists it (shape.tsx `offerOf`: Act 1's stash beside the first three parts, each Rest, the pump room),
// each blessing shown is held out of the dark (its own picture, `relic/gift_<blessing>`, long hands round it, DON'T scrawled
// on it), under its own god's mark and name, with its name, what it gives and its price written on it: the feat its god
// asks in the kinds' symbols, the Bailiff who comes until she lands it, and the same Bailiff on her side from then on, now and in the next
// act: he is drawn both ways where there is room. A blessing is a temptation, and its price is on it (LN577). The whole of it is the control that brings it up
// large (closer.tsx), its price in words; the button there takes it, for a debt is not taken back. Walk on stands apart from them, plainly
// a way past (LN597); the gods' line for the act is said over them in their violet and their lower case, and is never a control. She may take either blessing, both or neither
// (LN317), two an act and eight a run (LN612).
//
// The blessings stand in their own order (types.ts `BLESSINGS`), never the menu's: the menu lists first
// what the module's own weighing would take, so a person is shown the offer, not its answer.

import type { CSSProperties } from "react";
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
import type { DebtPrice, PriceIn } from "../mechanics/debt/price.ts";
import { debtPrice, priceWords } from "../mechanics/debt/price.ts";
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
import { scrawl } from "./standins.tsx";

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
/** A gift's tile draws the Bailiff himself, after her and then hers, when it is at least this wide. */
const DRAWN_FROM = 600;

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
  const oneOf = blessings.length > 1 && props.gods.places.filter((x) => x.act === props.act && x.blessing === null).length === 1;
  const box: CSSProperties = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", gap: 10, justifyContent: row ? "flex-end" : "flex-start" };
  return (
    <div data-region="offer" style={box}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: row ? 28 : 4 }}>
        <span data-gods="" className="display" style={{ padding: "4px 10px", borderLeft: `var(--stroke) solid ${GODS_INK}`, fontSize: "var(--fs-md)", lineHeight: 1.35 }}>
          {GODS_NAME}
        </span>
        {oneOf && (
          <span data-one-of="" style={{ fontSize: row ? "var(--fs-md)" : "var(--fs-sm)" }}>
            {ONE_OF_THEM}
          </span>
        )}
        {drawn && (
          <div data-deal-rule="" style={{ fontFamily: "var(--font-display)", letterSpacing: "var(--track-display)", fontSize: "var(--fs-sm)", lineHeight: 1.35 }}>
            {dealLines(props.gods, props.act).map((x) => (
              <div key={x}>{x}</div>
            ))}
          </div>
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

/** Who says it, on a tab of the gods' tray (sellers.tsx; on a phone beside it, over Velvet), with the deal on its explanation; and that only one is to be had, where that is so. */
export function GodsName(props: { readonly gods: Gods; readonly act: number; readonly gifts: number; readonly phone: boolean }) {
  const tip = useTip({ title: GODS_NAME, line: dealLines(props.gods, props.act).join(" ") });
  const oneOf = props.gifts > 1 && props.gods.places.filter((x) => x.act === props.act && x.blessing === null).length === 1;
  return (
    <span {...tip} data-gods="" className="display" style={{ position: "absolute", zIndex: 1, background: "var(--game-gods-ground)", color: GODS_SAY_INK, lineHeight: 1.3, ...(props.phone ? { left: "100%", top: 0, width: 72, marginLeft: 6, padding: "3px 6px", borderRadius: "var(--radius)", fontSize: "var(--fs-sm)" } : { left: 14, bottom: "100%", marginBottom: 4, padding: "4px 12px", borderRadius: "var(--radius) var(--radius) 0 0", fontSize: "var(--fs-md)", whiteSpace: "nowrap" }) }}>
      {GODS_NAME}
      {oneOf && <span data-one-of="" style={{ marginLeft: 12, color: "var(--game-bone)", textTransform: "none" }}>{ONE_OF_THEM}</span>}
    </span>
  );
}

/**
 * A gift in the gods' tray (sellers.tsx): its picture beside its name, its god and what it gives, and under them its price
 * as what comes of it, left to right: the Bailiff who is after her, what she has to land, and the same Bailiff on her side.
 * This act's alone; the next act's, and how many of a trick her deck holds, are up close, where a press brings it, and
 * the whole in words is on its explanation.
 */
export function GiftCell(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly deck: OfferProps["deck"]; readonly wide: number; readonly phone: boolean; readonly first: boolean; readonly onLook: (key: string) => void }) {
  const { view: h, phone } = props;
  const { def, gives, price, words } = readBlessing(h, props.id, props);
  const [on, lit] = useLit();
  const drawn = !phone && props.wide >= 320;
  const px = phone ? 60 : drawn ? 128 : 76;
  return (
    <div {...lit} style={cellStyle(on, props.first, phone)}>
      <LookAt
        at={h.key as string}
        label={`${h.name}. ${gives}`}
        tip={{ title: h.name, line: words }}
        page={`t:${TERM.god[def.god]}`}
        onLook={props.onLook}
        attrs={{ "data-blessing": props.id, "data-god": def.god }}
        style={{ ...BARE, flex: 1, minWidth: 0, color: "var(--game-bone, var(--paper))", display: "flex", flexDirection: "column", justifyContent: phone ? "center" : "space-between", gap: phone ? 3 : 10, padding: phone ? "2px 8px" : "16px 14px 14px", whiteSpace: "normal", textAlign: "left" }}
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
        <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={priceWords(price)} data-price="" style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          {drawn ? <PriceRoad at={price.now} god={price.god} deck={props.deck} /> : <Price price={{ ...price, next: null }} deck={props.deck} as="narrow" until />}
        </span>
      </LookAt>
    </div>
  );
}

/** A price as a road: him after her, what she lands, him on her side. */
function PriceRoad(props: { readonly at: PriceIn; readonly god: Kind; readonly deck: OfferProps["deck"] }) {
  const { ways, bailiff, yours, act } = props.at;
  return (
    <span data-price-act={act} style={{ display: "grid", gridTemplateColumns: `${HIM.col}px minmax(0, 1fr) ${HIM.col}px`, gridTemplateRows: "1fr auto", columnGap: 6, rowGap: 5, alignItems: "end", paddingTop: HIM.h, whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1.1 }}>
      <Him says="until then" hers={false} />
      <span style={{ gridColumn: 2, gridRow: "1 / 3", alignSelf: "end", marginBottom: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <PriceLabel>Land</PriceLabel>
        <Ways ways={ways} god={props.god} deck={props.deck} wide={false} stacked />
        <svg aria-hidden="true" width="100%" height="12" viewBox="0 0 100 12" preserveAspectRatio="xMaxYMid slice" style={{ display: "block", color: GODS_INK }}>
          <path d="M0 6h96m-7-5 7 5-7 5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <Him says="then he's yours" hers />
      <span style={{ gridColumn: 1 }}>
        <After bailiff={bailiff} wide centred />
      </span>
      <span style={{ gridColumn: 3 }}>
        <Hers yours={yours} god={props.god} wide centred />
      </span>
    </span>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/** A gift's own picture, held out in long hands from the dark (skin/giftshots.ts). */
export const giftArt = (id: BlessingId): string => ART.part(`gift_${id}`);

/** The side of a blessing's picture in a row, and in a column (a narrow place: a phone's page). */
const GIFT_PX = { row: 104, col: 46 } as const;

/** What a blessing of the offer is and costs: its words, its god, and its debt's price. */
function readBlessing(view: HubView, id: BlessingId, p: Pick<OfferProps, "gods" | "act">) {
  const def = blessingDef(id, debtTuning(game));
  const held = p.gods.places.filter((x) => x.blessing !== null).length;
  const price = debtPrice(game, def.god, p.act, held, p.gods.seen);
  const already = p.gods.owed.length;
  return { def, gives: view.gives ?? def.says, price, words: `${priceWords(price)}${held === 0 ? "" : ` ${HELD_RULE}`}${already === 0 ? "" : ` You owe ${already} already.`}` };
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

/** A blessing of the offer looked at closer, by its take key: what it gives, and the whole of its price in words. */
export function blessingCloser(p: OfferProps, key: string): CloseUp | null {
  const at = offerParts(p.offer).blessings.find((b) => b.view.key === key);
  if (at === undefined) return null;
  const { def, gives, price, words } = readBlessing(at.view, at.id, p);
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
            <RulesText text={words} size={14} tips />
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
 * kinds' own symbols, and the Bailiff who comes until she lands it, in this act and in the next. In a phone's column,
 * where two gifts and Walk on share the page's height, the next act's price waits for the closer look.
 */
function BlessingTile(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly deck: OfferProps["deck"]; readonly row: boolean; readonly drawn: boolean; readonly onLook: (key: string) => void }) {
  const h = props.view;
  const { def, gives, price, words } = readBlessing(h, props.id, props);
  const px = props.row ? GIFT_PX.row : GIFT_PX.col;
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
      style={{ ...GODS_LOOK, flex: props.row ? "1 1 0" : "0 0 auto", display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", alignItems: "center", alignContent: "center", columnGap: props.row ? 12 : 8, rowGap: 3, padding: props.row ? "8px 12px 8px 8px" : 6, whiteSpace: "normal", textAlign: "left" }}
    >
      <span style={{ display: "inline-flex", ...(props.row ? { gridRow: "1 / 3" } : {}) }}>
        <Held id={props.id} px={px} />
      </span>
      <span style={{ display: "flex", flexDirection: "column", gap: props.row ? 3 : 1, minWidth: 0, alignItems: "flex-start", ...(props.row ? { alignSelf: "end" } : {}), ...(props.drawn ? { minHeight: HIM.h, justifyContent: "flex-end", paddingRight: 2 * (HIM.col + 8) } : {}) }}>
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
      <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={priceWords(price)} data-price="" style={{ display: "flex", flexDirection: "column", gap: 2, ...(props.row ? { alignSelf: "start" } : { gridColumn: "1 / 3" }) }}>
        <Price price={props.row ? price : { ...price, next: null }} deck={props.deck} as={props.drawn ? "drawn" : props.row ? "wide" : "narrow"} />
      </span>
    </LookAt>
  );
}

/** The price as a closer look holds it. */
function PriceClose(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"] }) {
  const phone = useForm() === "phone";
  return (
    <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: 6, ...(phone ? {} : { paddingTop: HIM.h }) }}>
      <Price {...props} as={phone ? "wide" : "drawn"} />
    </span>
  );
}

/** How a price is laid: `drawn` with the Bailiff himself over his numbers, `wide` in words alone, `narrow` on a phone. */
type PriceAs = "drawn" | "wide" | "narrow";

/** What the debt asks, who collects it and what he does once it is paid: a line for this act and one for the next. */
function Price(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"]; readonly as: PriceAs; /** In a narrow place with a line to spare, "until then" is said as well. */ readonly until?: boolean }) {
  const { price: p, deck, as } = props;
  const rows = [{ label: "Land", at: p.now }, ...(p.next === null ? [] : [{ label: `Act ${p.next.act}`, at: p.next }])];
  if (as !== "drawn") return rows.map((r, i) => <PriceLine key={r.label} label={r.label} at={r.at} god={p.god} deck={deck} until={i === 0 && (as === "wide" || props.until === true)} wide={as === "wide"} />);
  return (
    <span style={{ display: "grid", gridTemplateColumns: `auto minmax(0, 1fr) repeat(2, ${HIM.col}px)`, columnGap: 8, rowGap: 3, alignItems: "center", whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1 }}>
      <span style={{ gridColumn: "1 / 3" }} />
      <Him says="until then" hers={false} />
      <Him says="then he's yours" hers />
      {rows.map((r) => (
        <span key={r.label} data-price-act={r.at.act} style={{ display: "contents" }}>
          <PriceLabel>{r.label}</PriceLabel>
          <Ways ways={r.at.ways} god={p.god} deck={deck} wide />
          <After bailiff={r.at.bailiff} wide centred />
          <Hers yours={r.at.yours} god={p.god} wide centred />
        </span>
      ))}
    </span>
  );
}

/** The Bailiff over his numbers: the room each of the two takes, and how tall he stands over his words. */
const HIM = { col: 112, h: 78 } as const;
/** His still (the look's `char.bailiff.idle`): its size, and the box in it he fills. */
const HIS = { w: 1208, h: 815, at: { x: 175, y: 72, w: 598, h: 700 } } as const;

/** The Bailiff as the price draws him, over the numbers under him: after her in the dark, or on her side, turned the way she faces. */
function Him(props: { readonly says: string; readonly hers: boolean }) {
  const k = HIM.h / HIS.at.h;
  return (
    <span data-him={props.hers ? "hers" : "after"} style={{ position: "relative", textAlign: "center", color: props.hers ? "inherit" : GODS_SAY_INK }}>
      <span aria-hidden="true" style={{ position: "absolute", bottom: "100%", left: "50%", width: HIS.at.w * k, height: HIM.h, marginBottom: 2, marginLeft: (-HIS.at.w * k) / 2, ...(props.hers ? { transform: "scaleX(-1)", filter: `brightness(1.9) drop-shadow(0 0 1px ${GODS_INK})` } : { filter: "drop-shadow(0 0 1px var(--ink))" }) }}>
        <span style={{ position: "absolute", left: -HIS.at.x * k, top: -HIS.at.y * k, width: HIS.w * k, height: HIS.h * k }}>
          <Art artKey="char/bailiff/idle" w={HIS.w * k} h={HIS.h * k} fit="contain" />
        </span>
      </span>
      {props.says}
    </span>
  );
}

/** A price's symbols, and the least room the feats take in words alone, so that the Bailiffs of its two lines stand one
 * under the other; a narrow place has one line, and the feats take what they need. Where a line is too long for its offer
 * the Bailiff goes under it, whole: how hard he hits is never cut off. */
const PRICE = { wide: { px: 17, ways: 158, gap: 8 }, narrow: { px: 16, ways: 0, gap: 5 } } as const;
const priceAt = (wide: boolean) => (wide ? PRICE.wide : PRICE.narrow);
/** The most symbols a feat is drawn with one by one; a longer one is drawn as each kind's symbol and its count. */
const DRAWN_MOST = 8;

function PriceLine(props: { readonly label: string; readonly at: PriceIn; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly until: boolean; readonly wide: boolean }) {
  const { ways, bailiff, yours } = props.at;
  const at = priceAt(props.wide);
  return (
    <span data-price-act={props.at.act} className="row" style={{ gap: at.gap, alignItems: "center", flexWrap: "wrap", rowGap: 2, minWidth: 0, whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1 }}>
      <PriceLabel>{props.label}</PriceLabel>
      <Ways ways={ways} god={props.god} deck={props.deck} wide={props.wide} least={at.ways} />
      <After bailiff={bailiff} wide={props.wide} {...(props.until ? { says: "until then" } : {})} />
      <Hers yours={yours} god={props.god} wide={props.wide} says="then he's yours" />
    </span>
  );
}

function PriceLabel(props: { readonly children: string }) {
  return (
    <span className="display" style={{ minWidth: 42, color: GODS_SAY_INK }}>
      {props.children}
    </span>
  );
}

/** The feats that pay it, each in its symbols. */
function Ways(props: { readonly ways: readonly Way[]; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly wide: boolean; readonly least?: number; /** One under another, in the middle. */ readonly stacked?: boolean }) {
  return (
    <span className="row" style={{ ...(props.stacked === true ? { flexDirection: "column" } : {}), columnGap: 6, rowGap: 2, alignItems: "center", flexWrap: props.least === undefined ? "wrap" : "nowrap", flexShrink: 0, minWidth: props.least ?? 0 }}>
      {props.ways.map((w, i) => (
        <span key={w.feat} className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", minWidth: 0 }}>
          {i > 0 && <span>or</span>}
          <WayDrawn way={w} god={props.god} deck={props.deck} px={priceAt(props.wide).px} wide={props.wide} />
        </span>
      ))}
    </span>
  );
}

const CELL: CSSProperties = { gap: 3, alignItems: "center", flex: "none", flexWrap: "nowrap" };
/** Under his picture a cell stands in the middle of its column; in a line, a little off what is before it. */
const cell = (centred: boolean): CSSProperties => ({ ...CELL, ...(centred ? { justifyContent: "center" } : { marginLeft: 4 }) });

/** The Bailiff who comes until it is paid: his health and his first hit. */
function After(props: { readonly bailiff: PriceIn["bailiff"]; readonly wide: boolean; readonly says?: string; readonly centred?: boolean }) {
  return (
    <span className="row" data-price-bailiff="" style={{ ...cell(props.centred === true), ...(props.says !== undefined && !props.wide ? { marginLeft: 0 } : {}), color: GODS_SAY_INK }}>
      {props.says !== undefined && <span style={{ marginRight: 4 }}>{props.says}</span>}
      {props.centred !== true && <Glyph name="dues" size={priceAt(props.wide).px} />}
      <Glyph name="health" size={13} style={{ marginLeft: 2 }} />
      <span>{props.bailiff.hp}</span>
      <Glyph name="hit" size={13} style={{ marginLeft: 3 }} />
      <span>{props.bailiff.hit}</span>
    </span>
  );
}

/** The same Bailiff once he is hers: what he hits for, for each trick of his god's kind she lands. */
function Hers(props: { readonly yours: number; readonly god: Kind; readonly wide: boolean; readonly says?: string; readonly centred?: boolean }) {
  return (
    <span className="row" data-price-yours="" style={{ ...cell(props.centred === true), ...(props.says !== undefined && !props.wide ? { marginLeft: 0 } : {}) }}>
      {props.says !== undefined && <span style={{ marginRight: 2 }}>{props.says}</span>}
      <Glyph name="hit" size={13} />
      <span>{props.yours} ×</span>
      <Glyph name={kindGlyph(props.god)} size={priceAt(props.wide).px} />
    </span>
  );
}

/**
 * A feat in the kinds' own symbols, every one of them drawn whole, with how many of the kind her deck holds where that is
 * too few; struck through once the gods have seen it. In a narrow place a kind she has enough of is its number alone, so
 * four kinds and the Bailiff stand in one line.
 * Regression (2026-12-23, a fresh player's first offer): the tricks her deck lacked were drawn faint, and four grinds of
 * which she held two read as "land 2 grinds"; and at the last offer "3/4" read as three wanted of the four she had.
 */
function WayDrawn(props: { readonly way: Way; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly px: number; readonly wide: boolean }) {
  const { way, god, deck, px } = props;
  const order = [god, ...KINDS.filter((k) => k !== god)].filter((k) => way.needs[k] > 0);
  const counted = order.reduce((n, k) => n + way.needs[k], way.others) > DRAWN_MOST;
  const few = props.wide && !way.seen ? order.filter((k) => deck[k] < way.needs[k]) : [];
  return (
    <span data-way={way.feat} {...(way.seen ? { "data-seen": "true" } : {})} style={{ position: "relative", display: "inline-flex", flexWrap: "wrap", minWidth: 0, alignItems: "center", columnGap: counted ? 7 : 2, rowGap: 2, ...(way.seen ? { opacity: 0.45 } : {}) }}>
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
      {few.length > 0 && (
        <span data-have="" style={{ marginLeft: 4, display: "inline-flex", alignItems: "center", columnGap: 5 }}>
          <span>(have</span>
          {few.map((k, i) => (
            <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              {deck[k]}
              {order.length > 1 && <Glyph name={kindGlyph(k)} size={px - 4} />}
              {i === few.length - 1 && ")"}
            </span>
          ))}
        </span>
      )}
      {way.seen && <span aria-hidden="true" style={{ position: "absolute", left: -2, right: -2, top: "50%", borderTop: "2px solid currentColor" }} />}
    </span>
  );
}

/** The gift held out in long hands from the dark: its own picture, DON'T scrawled across it. A picture, never a control. */
function Held(props: { readonly id: BlessingId; readonly px: number }) {
  return (
    <span aria-hidden="true" data-gift="" style={{ position: "relative", flex: "none", width: props.px, height: props.px, borderRadius: 6, overflow: "hidden" }}>
      <Art artKey={giftArt(props.id)} w={props.px} h={props.px} fit="cover" />
      <img alt="" draggable={false} src={svgUrl(scrawl("DON'T", props.px, props.px))} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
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
