// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; T4 r4 unit client,
// 2026-12-20; made more sinister by T7 r5's unit pages, 2026-12-20, LN577 and packet-vigil.md section 7): wherever the
// observation lists it (shape.tsx `offerOf`: Act 1's stash beside the first three parts, each Rest, the pump room),
// each blessing shown is held out of the dark (its own picture, `relic/gift_<blessing>`, long hands round it, DON'T scrawled
// on it), under its own god's mark and name, with its name, what it gives and its price written on it: the feat its god
// asks in the kinds' symbols, the Bailiff who comes until she lands it, now and in the next act, and what he does for her then. A blessing is
// usually a trap (LN577), and a trap is fair when its price is on it. The whole of it is the control that brings it up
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
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Way } from "../mechanics/feats.ts";
import type { BlessingId } from "../mechanics/types.ts";
import { BLESSINGS, KINDS, emptyBar } from "../mechanics/types.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CloseUp } from "./closer.tsx";
import { LookAt } from "./closer.tsx";
import type { Answer, Gods, Kind, OfferProps } from "./shape.tsx";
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

/** Each debt she owes with what pays it now, by its god: "The Kick: land 4 flips in one line, or a flip and two other kinds." */
export const owedWords = (g: Pick<Gods, "owed">): string => g.owed.map((d) => `${capital(godName(d.god))}: ${lower(d.asks)}`).join(" ");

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

/** What the gods say as they offer, in an act (the bible's `gods/offer/act-<n>`), or null where the bible has no line. */
export function godsLine(act: number): string | null {
  return story.strings?.find((x) => x.path === `gods/offer/act-${act}`)?.text ?? null;
}

/**
 * What the gods say to the step just taken on their offer: a blessing taken is answered by its own god (the bible's
 * `gods/taken/<kind>`, since T2 r4; ask T2-gods-answer), the offer walked past by the act's (`gods/refused/act-<n>`);
 * null where the bible has no line.
 */
export function godsAnswer(act: number, answer: Answer): string | null {
  const path = answer.t === "taken" ? `gods/taken/${answer.god}` : `gods/refused/act-${act}`;
  return story.strings?.find((x) => x.path === path)?.text ?? null;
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

/**
 * The gods' offer in its place on a page: the gods' line (`say`, from `godsLine`) over the blessings, each its own
 * control, Walk on apart. Nothing is drawn for an offer with no act legal in it.
 */
export function Offer(props: OfferProps & { readonly say?: string | null; readonly walkApart?: boolean; readonly onLook: (key: string) => void }) {
  const parts = offerParts(props.offer);
  const { blessings } = parts;
  // A phone's column draws Walk on apart, at its foot, where it is always in sight (`walkApart`; phone/pages.tsx).
  const walk = props.walkApart === true ? null : parts.walk;
  if (blessings.length === 0 && walk === null) return null;
  const r = props.rect;
  const row = r.w >= ROW_FROM;
  const box: CSSProperties = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", gap: 10, justifyContent: row ? "flex-end" : "flex-start" };
  return (
    <div data-region="offer" style={box}>
      {props.say !== undefined && props.say !== null && <GodsSay line={props.say} />}
      <div style={{ display: "flex", flexDirection: row ? "row" : "column", gap: 12, alignItems: "stretch", minHeight: 0 }}>
        {blessings.map((g) => (
          <BlessingTile key={g.id} id={g.id} view={g.view} gods={props.gods} act={props.act} deck={props.deck} row={row} onLook={props.onLook} />
        ))}
        {walk !== null && <WalkOn k={walk} row={row} />}
      </div>
    </div>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/**
 * The gods' line, said from the dark: story words in their violet under who says them, in their lower case (the bible's
 * `gods/` strings), never a control. T7 r2 (first-timer 4): the line had no speaker, so the first offer came from no one
 * on the screen.
 */
function GodsSay(props: { readonly line: string }) {
  return (
    <p data-words="story" data-gods-say="" style={{ margin: 0, padding: "4px 10px", borderLeft: `var(--stroke) solid ${GODS_INK}`, fontSize: "var(--fs-md)", lineHeight: 1.35 }}>
      <span className="display" style={{ marginRight: 8 }}>
        {GODS_NAME}
      </span>
      {/* In the gods' violet where the look gives an ink for their words that reads on the page (packet 7), else the page's. */}
      <span style={{ fontStyle: "italic", color: GODS_SAY_INK }}>{props.line}</span>
    </p>
  );
}

/** The gods' answer alone in the middle of the offer's band, clear of the picture over it, once it is closed: a gift taken, or the offer walked past. */
export function GodsAnswer(props: { readonly rect: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly line: string }) {
  const r = props.rect;
  return (
    <div data-region="offer" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <GodsSay line={props.line} />
    </div>
  );
}

/** A gift's own picture, held out in long hands from the dark (skin/giftshots.ts). */
export const giftArt = (id: BlessingId): string => ART.part(`gift_${id}`);

/** The side of a blessing's picture in a row, and in a column (a narrow place: a phone's page). */
const GIFT_PX = { row: 104, col: 46 } as const;

/** What a blessing of the offer is and costs: its words, its god, and its debt's price. */
function readBlessing(view: HubView, id: BlessingId, p: Pick<OfferProps, "gods" | "act">) {
  const def = blessingDef(id, debtTuning(game));
  const price = debtPrice(game, def.god, p.act, p.gods.places.filter((x) => x.blessing !== null).length, p.gods.seen);
  const already = p.gods.owed.length;
  return { def, gives: view.gives ?? def.says, price, words: `${priceWords(price)}${already === 0 ? "" : ` You owe ${already} already.`}` };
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
          <span aria-hidden="true" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Price price={price} deck={p.deck} wide />
          </span>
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
function BlessingTile(props: { readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly deck: OfferProps["deck"]; readonly row: boolean; readonly onLook: (key: string) => void }) {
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
      <span style={{ display: "flex", flexDirection: "column", gap: props.row ? 3 : 1, minWidth: 0, alignItems: "flex-start", ...(props.row ? { alignSelf: "end" } : {}) }}>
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
        <Price price={props.row ? price : { ...price, next: null }} deck={props.deck} wide={props.row} />
      </span>
    </LookAt>
  );
}

/** What the debt asks and who collects it, a line for this act and one for the next. */
function Price(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"]; readonly wide: boolean }) {
  const p = props.price;
  return (
    <>
      <PriceLine label="Land" at={p.now} god={p.god} deck={props.deck} until={props.wide} wide={props.wide} />
      {p.next !== null && <PriceLine label={`Act ${p.next.act}`} at={p.next} god={p.god} deck={props.deck} until={false} wide={props.wide} />}
    </>
  );
}

/** A price's symbols, and the least room the feats take: beside a tile's picture, so that the Bailiffs of its two lines
 * stand one under the other; a narrow place has one line, and the feats take what they need. Where a line is too long for
 * its offer the Bailiff goes under it, whole: how hard he hits is never cut off. */
const PRICE = { wide: { px: 17, ways: 158, gap: 8 }, narrow: { px: 16, ways: 0, gap: 5 } } as const;
/** The most symbols a feat is drawn with one by one; a longer one is drawn as each kind's symbol and its count. */
const DRAWN_MOST = 8;

function PriceLine(props: { readonly label: string; readonly at: PriceIn; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly until: boolean; readonly wide: boolean }) {
  const { ways, bailiff, yours } = props.at;
  const at = props.wide ? PRICE.wide : PRICE.narrow;
  return (
    <span data-price-act={props.at.act} className="row" style={{ gap: at.gap, alignItems: "center", flexWrap: "wrap", rowGap: 2, minWidth: 0, whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1 }}>
      <span className="display" style={{ minWidth: 42, color: GODS_SAY_INK }}>
        {props.label}
      </span>
      <span className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", flexShrink: 0, minWidth: at.ways }}>
        {ways.map((w, i) => (
          <span key={w.feat} className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap" }}>
            {i > 0 && <span>or</span>}
            <WayDrawn way={w} god={props.god} deck={props.deck} px={at.px} wide={props.wide} />
          </span>
        ))}
      </span>
      <span className="row" data-price-bailiff="" style={{ gap: 3, alignItems: "center", flex: "none", flexWrap: "nowrap", marginLeft: 4, color: GODS_SAY_INK }}>
        {props.until && <span style={{ marginRight: 4 }}>until then</span>}
        <Glyph name="dues" size={at.px} />
        <Glyph name="health" size={13} style={{ marginLeft: 2 }} />
        <span>{bailiff.hp}</span>
        <Glyph name="hit" size={13} style={{ marginLeft: 3 }} />
        <span>{bailiff.hit}</span>
      </span>
      {/* Paid, he is hers: what he hits for, for each trick of his god's kind she lands. */}
      <span className="row" data-price-yours="" style={{ gap: 3, alignItems: "center", flex: "none", flexWrap: "nowrap", marginLeft: 4 }}>
        {props.wide && <span style={{ marginRight: 2 }}>then he's yours</span>}
        <Glyph name="hit" size={13} />
        <span>{yours}</span>
        <Glyph name={kindGlyph(props.god)} size={at.px} />
      </span>
    </span>
  );
}

/**
 * A feat in the kinds' own symbols: bright where her deck holds that many tricks of the kind, an outline's shade where
 * it does not, and struck through once the gods have seen it. In a narrow place a kind she has enough of is its number
 * alone, so four kinds and the Bailiff stand in one line.
 */
function WayDrawn(props: { readonly way: Way; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly px: number; readonly wide: boolean }) {
  const { way, god, deck, px } = props;
  const order = [god, ...KINDS.filter((k) => k !== god)].filter((k) => way.needs[k] > 0);
  const others = KINDS.filter((k) => k !== god && deck[k] > 0).length;
  const counted = order.reduce((n, k) => n + way.needs[k], way.others) > DRAWN_MOST;
  const dim = (have: boolean): CSSProperties => (have ? {} : { opacity: 0.38 });
  return (
    <span data-way={way.feat} {...(way.seen ? { "data-seen": "true" } : {})} style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: counted ? 7 : 2, ...(way.seen ? { opacity: 0.45 } : {}) }}>
      {counted
        ? order.map((k) => (
            <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              <Glyph name={kindGlyph(k)} size={px} />
              <span>
                {props.wide || deck[k] < way.needs[k] ? `${Math.min(deck[k], way.needs[k])}/${way.needs[k]}` : way.needs[k]}
              </span>
            </span>
          ))
        : order.flatMap((k) => Array.from({ length: way.needs[k] }, (_, i) => <Glyph key={`${k}${i}`} name={kindGlyph(k)} size={px} style={dim(deck[k] > i)} />))}
      {Array.from({ length: way.others }, (_, i) => (
        <Glyph key={`other${i}`} name="otherkind" size={px} style={dim(others > i)} />
      ))}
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
