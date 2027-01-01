// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; made more sinister by T7 r5's
// unit pages, 2026-12-20, after the owner's "It needs to be a bit more sinister", 2026-12-19, LN577 and packet-vigil.md section 7): wherever the observation lists it (shape.tsx `offerOf`: an
// act's stash on the map, each Rest, the pump room). Each blessing shown is a slip of ink with a rim in the gods' violet
// (the owner's sheet, 2026-12-24, section 10), read from left to right as a bargain: what she gets, held in long hands out
// of the dark, with its god's name; and what he wants for it, his Bailiff, the word "land" and the kinds' symbols. How hard
// the Bailiff is and how many of those tricks her deck holds are on the large page (closer.tsx): a stranger (2026-12-24)
// read the slip as a price, "20, 3, four signs, a small box and 3".
// At the pump room it is the health he wants there and then (price.ts `healthFor`), drawn as health is on the page.
// The slip shows only what is asked now and what he does now (the lead, 2026-12-23: whoever has never seen the page reads
// all of it in fifteen seconds); up close it says too what the debt comes to if she still owes it in the next act (the lead, 2026-12-25). A blessing is a temptation, and its price is on it (LN577). The whole of it is the control that brings it up
// large (closer.tsx), its price in words; the button there takes it. Walk on is the page's tail, apart from them, plainly
// a way past (LN597). She may take either blessing, both or neither (LN317), two an act and eight a run (LN612).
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
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { DebtPrice, GiftPrice } from "../mechanics/debt/price.ts";
import { PAID_NOW, giftPrice, giftWords, healthFor, hisWords, laterWords } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Way } from "../mechanics/feats.ts";
import { nearestTo, paysOnce, wayWords } from "../mechanics/feats.ts";
import { KIND_WORD } from "../mechanics/line/say.ts";
import { BAILIFF_OF } from "../content/gods.ts";
import { looksLike } from "../content/keys.ts";
import { DAEMON } from "../mechanics/debt/manner.ts";
import type { BarRead, BlessingId } from "../mechanics/types.ts";
import { BLESSINGS, KINDS, emptyBar } from "../mechanics/types.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { DRAWN_MOST } from "./asks.tsx";
import type { CloseUp } from "./closer.tsx";
import { LookAt } from "./closer.tsx";
import { GiftFit } from "./fit.tsx";
import { useTermTip } from "./line.tsx";
import { PAINTED } from "./painted-spans.ts";
import { ROUND } from "./slip.tsx";
import { COSTS } from "./skin/palette.ts";
import { Price, Splash, shade } from "./cost.tsx";
import { letters, u, unit } from "./unit.ts";
import { OnPaper, OnTail } from "./way-on.tsx";
import { GODS_INK, GODS_SAY_INK, capital, godName } from "./gods.ts";
import type { Gods, Kind, OfferProps } from "./shape.tsx";
import { FIG, TERM, VALUE, giftArt, godGlyph, kindGlyph, readHub } from "./shape.tsx";
import { foePage } from "./table.tsx";

/** The deal in two lines, beside the gods' words until she has taken her first. */
const DEAL_RULE = ["What you take works at once, for good.", "One of its god's daemons comes to every fight until you land what the god wants. Then it's gone, and you keep the gift."] as const;

/** In the deal's place once she holds a gift: why the next one's daemon hits harder than the first one's did. */
const HELD_RULE = "The next daemon hits harder for each blessing you hold.";
/** The deal where they want health there and then. */
const HEALTH_RULE = [DEAL_RULE[0], "Its god takes your health for it, now, and no daemon comes."] as const;
/** The blessings she holds, by the act each was taken in. */
const heldOf = (g: Pick<Gods, "places">) => g.places.filter((x) => x.blessing !== null);
/** The lines on the gods' name in `act`: the deal until she has taken her first gift, then what the ones she holds change; or the deal in health. */
const dealLines = (g: Pick<Gods, "places">, act: number): readonly string[] => (healthFor(debtTuning(game), act, heldOf(g)) !== null ? HEALTH_RULE : heldOf(g).length === 0 ? DEAL_RULE : [HELD_RULE]);

/** Said on the gods' name while more blessings are shown than she has places for: the one she leaves goes as she takes the other. */
export const ONE_OF_THEM = "Take one. That's all for this act.";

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

/** The offer's blessings, each by its take key, in their own order; Walk on's key where it is listed, and whether she has taken one of them already (`took`; mechanics/debt/hub.ts). */
export function offerParts(offer: readonly HubView[]): { readonly blessings: readonly { readonly id: BlessingId; readonly view: HubView }[]; readonly walk: ActionKey | null; readonly took: boolean } {
  const blessings = offer.flatMap((h) => {
    const r = readHub(h.key as string);
    return r?.t === "take" ? [{ id: r.id, view: h }] : [];
  });
  const way = offer.find((h) => readHub(h.key as string)?.t === "walk"), walk = way?.key ?? null;
  return { blessings: [...blessings].sort((a, b) => BLESSINGS.indexOf(a.id) - BLESSINGS.indexOf(b.id)), walk: walk as ActionKey | null, took: way?.price === "take no more" };
}

/**
 * A slip in px of the page as drawn (unit.ts): its size and the room between two, the gift's picture, how much of it is
 * what is wanted for it and how much of that the Bailiff has, and how tall he is; its name, its god's and what it gives; a
 * symbol of what is wanted, one of her nearest landing under it, the word before them and the one between two ways, and the health wanted in place of them. `tab`: who offers, over the first of them.
 */
export const GODS_SLIP = {
  desk: { w: 860, h: 98, apart: 8, tab: 30, pic: 92, wants: 372, him: 122, tall: 146, name: 35, god: 20, says: 18, px: 27, best: 16, land: 30, or: 20, hp: 62 },
  phone: { w: 322, h: 0, apart: 5, tab: 20, pic: 42, wants: 0, him: 46, tall: 52, name: 20, god: 13, says: 12.5, px: 17, best: 12, land: 15, or: 13, hp: 28 },
} as const;
/** How high two of them stand on a desk with who offers them, in the same px, with TEXT at so many times the normal: what a page keeps free for them. */
export const offerHigh = (text: number): number => GODS_SLIP.desk.tab + 2 * (slipHigh(text) + GODS_SLIP.desk.apart);
const slipHigh = (text: number): number => Math.round(GODS_SLIP.desk.h * text);

/** The gods' offer on its page, `k` design px to one of its own: who offers, and each blessing its own control under them, over one another. Nothing with none. */
export function Offer(props: OfferProps & { readonly k: number; /** How wide a slip is, where that is not as drawn. */ readonly w?: number; readonly onLook: (key: string) => void; readonly style?: CSSProperties }) {
  const { blessings } = offerParts(props.offer), z = GODS_SLIP[useForm()], w = props.w ?? z.w;
  if (blessings.length === 0) return null;
  return (
    <div data-region="offer" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: u(z.apart), width: u(w), ...unit(props.k), ...props.style }}>
      <GodsSay gods={props.gods} act={props.act} gifts={blessings.length} />
      {blessings.map((g) => (
        <BlessingTile key={g.id} held={props.held} id={g.id} view={g.view} gods={props.gods} act={props.act} w={w} k={props.k} onLook={props.onLook} />
      ))}
    </div>
  );
}

/** Who gives, with the deal on its explanation, and where one is all she may take of them, that number by a debt's sign. */
function GodsSay(props: { readonly gods: Gods; readonly act: number; readonly gifts: number }) {
  const z = GODS_SLIP[useForm()], oneOf = props.gifts > 1 && props.gods.places.filter((x) => x.act === props.act && x.blessing === null).length === 1;
  const tip = useTip({ title: GODS_NAME, line: [...dealLines(props.gods, props.act), ...(oneOf ? [ONE_OF_THEM] : [])].join(" ") });
  return (
    <span className="display" style={{ display: "flex", alignItems: "center", gap: u(z.tab * 0.4), height: u(z.tab - z.apart), padding: `0 ${u(z.tab * 0.3)}`, marginBottom: u(-z.apart / 2), background: COSTS.ink, color: COSTS.gods, clipPath: "polygon(0 6%,98.6% 0,100% 94%,1% 100%)", fontSize: letters(z.tab * 0.6), lineHeight: 1, letterSpacing: "0.03em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
      <span {...tip} data-gods="">
        {GODS_NAME}
      </span>
      {oneOf && (
        <span data-one-of="" style={{ display: "inline-flex", alignItems: "center", gap: u(2), color: COSTS.bone }}>
          <Glyph name="debt" style={{ width: "1em", height: "1em" }} />×1
        </span>
      )}
    </span>
  );
}

/** Where a price is laid as a road: up close, on a desk and on a phone. */
type RoadAs = "close" | "hand";
/** Something of an offer brought up close that is named under the pointer. A press on it is one on the button that takes the gift, as everywhere there. */
function Named(props: { readonly title: string; readonly line: string; readonly page?: string; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line }, { focusable: false, ...(props.page === undefined ? {} : { page: props.page }) });
  return <span {...tip} {...props.attrs} style={{ display: "inline-flex", alignItems: "center", ...props.style }}>{props.children}</span>;
}

/** How tall he stands on the road, the room he and his words have, and how large the signs of it are. */
const ROAD: Readonly<Record<RoadAs, { readonly col: number; readonly h: number; readonly px: number }>> = { close: { col: 124, h: 124, px: 22 }, hand: { col: 104, h: 50, px: 16 } };

/** A price as a road: him after her in every fight, what she lands, and him gone. */
function PriceRoad(props: { readonly price: DebtPrice; readonly deck: OfferProps["deck"]; readonly best: BarRead | null; readonly as: RoadAs }) {
  const { price: p, as } = props;
  const { col, h, px } = ROAD[as];
  return (
    <span data-price-act={p.act} style={{ display: "grid", gridTemplateColumns: `${col}px minmax(0, 1fr) ${col}px`, gridTemplateRows: "1fr auto", columnGap: 6, rowGap: 5, alignItems: "end", whiteSpace: "nowrap", fontSize: "var(--fs-md)", lineHeight: 1.1 }}>
      <Named title={DAEMON[p.god].one} line={`${capital(godName(p.god))} sends one to every fight until you pay.`} page={foePage(BAILIFF_OF[p.god])} style={{ justifyContent: "center" }}><Him god={p.god} says={IN_EVERY} gone={false} h={h} /></Named>
      <span style={{ gridColumn: 2, gridRow: "1 / 3", alignSelf: "end", marginBottom: 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <LandLabel />
          {paysOnce(p.god, p.act) && p.ways.length > 1 && <Named title="Each pays one debt" line={ONCE_SAYS}>{EACH_ONCE}</Named>}
        </span>
        <Ways ways={p.ways} god={p.god} deck={props.deck} px={px} says />
        {props.best !== null && <Named title="Nearest landing" line={BEST_SAYS}><BestSoFar way={p.ways[0]!} god={p.god} bar={props.best} px={px * 0.8} /></Named>}
        <RoadOn />
      </span>
      <Him god={p.god} says={THEN_GONE} gone h={h} />
      <span style={{ gridColumn: 1 }}>
        <span className="row" data-price-bailiff="" style={{ gap: 6, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
          <HisNumbers bailiff={p.bailiff} god={p.god} hp={px} blow={{ w: px * 1.7, h: px * 1.5, f: px * 1.05 }} />
        </span>
      </span>
    </span>
  );
}
/** Under him, when he comes; and under him, paid. */
const IN_EVERY = "every fight";
const THEN_GONE = "gone for good";
/** Beside LAND, where each of the ways pays one debt of the act and no other: a row of its own pushes his words off a phone's page. */
const EACH_ONCE = "each pays one debt";
const ONCE_SAYS = "What has paid one debt in this act pays no other.";

/** From him to him: an arrow the length of its room. */
function RoadOn() {
  return (
    <svg aria-hidden="true" width="100%" height="12" viewBox="0 0 100 12" preserveAspectRatio="xMaxYMid slice" style={{ display: "block", color: GODS_INK }}>
      <path d="M0 6h96m-7-5 7 5-7 5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/** What a blessing of the offer is and costs: its words, its god, and its price in words; `close`, what of that no number up close shows. */
function readBlessing(view: HubView, id: BlessingId, p: Pick<OfferProps, "gods" | "act">) {
  const def = blessingDef(id, debtTuning(game));
  const held = heldOf(p.gods);
  const price = giftPrice(game, def.god, p.act, held, p.gods.seen);
  const asWords = giftWords(price), gives = view.gives ?? def.says;
  if ("hp" in price) return { def, gives, price, asWords, close: PAID_NOW, best: null };
  return { def, gives, price, asWords, close: `${hisWords(price)} ${laterWords(price)}`.trim(), best: nearestTo(p.gods.near, def.god, p.act) };
}

/** A gift's god: a debt's sign where to take it is to owe him (`owes`), his mark and his name, in the gods' ink. */
function ByGod(props: { readonly god: Kind; readonly owes: boolean; readonly size?: number }) {
  return (
    <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", color: GODS_SAY_INK }}>
      {props.owes && <Glyph name="debt" size={props.size ?? 18} />}
      <Glyph name={godGlyph(props.god)} size={props.size ?? 18} />
      <span className="display" data-god-name="" style={{ fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
        {godName(props.god)}
      </span>
    </span>
  );
}

/** The same where a gift is up close: who that god is, under the pointer. */
function ByGodNamed(props: { readonly god: Kind; readonly owes: boolean }) {
  const { tip, attrs } = useTermTip(TERM.god[props.god], (t) => ({ title: t?.name ?? godName(props.god), line: t?.short ?? "" }));
  return <span {...tip} {...attrs}><ByGod god={props.god} owes={props.owes} size={22} /></span>;
}

/** The gods' things stand on their own ground, in their ink. */
const GODS_LOOK: CSSProperties = { background: COSTS.ink, color: COSTS.bone, border: `2px solid ${COSTS.gods}` };

/** A blessing of the offer looked at closer, by its take key: what it gives, its price, and in words what of him no number shows. */
export function blessingCloser(p: OfferProps, key: string): CloseUp | null {
  const at = offerParts(p.offer).blessings.find((b) => b.view.key === key);
  if (at === undefined) return null;
  const { def, gives, price, close, best } = readBlessing(at.view, at.id, p);
  return {
    key: at.view.key as string,
    show: {
      picture: <Named title={GODS_NAME} line={dealLines(p.gods, p.act).join(" ")}><HeldClose id={at.id} /></Named>,
      name: at.view.name,
      by: <ByGodNamed god={def.god} owes={!("hp" in price)} />,
      text: gives,
      under: (
        <>
          <GiftFit id={at.id} held={p.held} close />
          <PriceClose price={price} deck={p.deck} best={best} />
          <p data-words="rules" style={{ margin: 0, fontSize: "var(--fs-sm)", lineHeight: 1.35 }}>
            <RulesText text={close} size={14} tips />
          </p>
        </>
      ),
    },
    take: { word: "Take it" },
    look: GODS_LOOK,
  };
}

/** Its edge, cut by hand. */
const CUT = "polygon(0 3%,.7% 0,99.6% 1.5%,99.4% 27%,100% 58%,99.5% 82%,99.7% 98%,.4% 100%)";

/**
 * One blessing shown: the control that brings it up. What she gets and what is wanted for it stand beside one another on a
 * desk; on a phone the second is the line under the first.
 */
function BlessingTile(props: { readonly held: OfferProps["held"]; readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly w: number; readonly k: number; readonly onLook: (key: string) => void }) {
  const h = props.view, form = useForm(), text = useTextFactor(), z = GODS_SLIP[form], phone = form === "phone";
  const { def, gives, price, asWords, best } = readBlessing(h, props.id, props);
  const attrs = { "data-blessing": props.id, "data-god": def.god, "data-ink-slip": "" };
  const row: CSSProperties = { display: "flex", alignItems: "center", minWidth: 0 };
  return (
    <LookAt
      at={h.key as string}
      label={`${h.name}. ${gives}`}
      // Its god's page on a held explanation's way to the wiki (LN496; T7 r5 p1, looker-screen 6: a held gift had none).
      tip={{ title: h.name, line: asWords }}
      page={`t:${TERM.god[def.god]}`}
      onLook={props.onLook}
      attrs={attrs}
      style={{ position: "relative", display: "block", flex: "none", width: u(props.w), padding: 0, border: "none", background: "none", color: COSTS.bone, whiteSpace: "normal", textAlign: "left" }}
    >
      <span aria-hidden="true" style={{ position: "absolute", inset: `${u(4)} 0 ${u(-1)}`, boxShadow: `0 ${u(5)} ${u(9)} ${shade(0.55)}` }} />
      <span style={{ position: "relative", display: "block", boxSizing: "border-box", padding: u(phone ? 1.5 : 2), background: COSTS.gods, clipPath: CUT }}>
        <span data-ink="" style={{ ...row, alignItems: phone ? "stretch" : "center", ...(phone ? { flexDirection: "column", gap: u(2), padding: `${u(3)} ${u(6)} ${u(4)} ${u(4)}` } : { boxSizing: "border-box", height: u(slipHigh(text) - 4), paddingLeft: u(6) }), background: COSTS.ink, clipPath: CUT }}>
          <span style={{ ...row, flex: phone ? "none" : 1, gap: u(phone ? 5 : 10) }}>
            <Held id={props.id} px={z.pic * props.k} bare />
            <span style={{ display: "block", flex: 1, minWidth: 0 }}>
              <span className="display" style={{ display: "flex", alignItems: "baseline", gap: "0.28em", fontSize: letters(z.name), lineHeight: 1.05, whiteSpace: "nowrap" }}>
                {h.name}{" "}
                <ByGod god={def.god} owes={!("hp" in price)} size={z.god} />
              </span>{" "}
              <span data-words="rules" data-tip-clear="" style={{ display: "block", fontSize: letters(z.says), lineHeight: 1.2, textWrap: "pretty" }}>
                <RulesText text={gives} size={z.says * props.k} tips />
                <GiftFit id={props.id} held={props.held} phone={phone} />
              </span>
            </span>
          </span>
          {/* The engine's step holds the page to the debt it opens (B5.29-page-says), or to the health it takes. */}
          <span {...saysAttrs({ ...("hp" in price ? { what: "costs", of: valueField.hp(FIG.hero), n: price.hp } : { what: "gains", of: VALUE.debts, n: 1 }), on: [h.key as string] })} role="img" aria-label={asWords} data-price="" data-price-act={props.act} style={{ ...row, flex: "none", ...(phone ? {} : { width: u(z.wants) }), alignSelf: "stretch", fontFamily: "var(--font-display)", lineHeight: 1 }}>
            {"hp" in price ? (
              <span style={{ ...row, flex: 1, justifyContent: phone ? "flex-start" : "center", ...(phone ? { paddingLeft: u(z.pic) } : {}) }}>
                <HealthWanted hp={price.hp} h={z.hp} />
              </span>
            ) : (
              <>
                <span style={{ position: "relative", flex: "none", alignSelf: "stretch", width: u(z.him), overflow: "hidden", ...(phone ? { height: u(26) } : {}) }}>
                  <span style={{ position: "absolute", left: 0, top: u(phone ? 0 : 2) }}><Him god={def.god} gone={false} h={z.tall * props.k} /></span>
                </span>
                <span style={{ ...row, alignSelf: "stretch", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: u(phone ? 2 : 6) }}>
                  <span style={{ ...row, flex: best === null ? 1 : "none" }}>
                    <span style={{ flex: "none", padding: `0 ${u(phone ? 7 : 14)}`, fontSize: letters(z.land), textTransform: "uppercase" }}><LandLabel /></span>
                    <span style={{ ...row, alignSelf: "stretch", minWidth: 0, fontSize: letters(z.or) }}>
                      <Ways ways={price.ways} god={price.god} px={z.px * props.k} slip />
                    </span>
                  </span>
                  {best !== null && <span style={{ paddingLeft: u(phone ? 7 : 14) }}><BestSoFar way={price.ways[0]!} god={price.god} bar={best} px={z.best * props.k} /></span>}
                </span>
              </>
            )}
          </span>
        </span>
      </span>
    </LookAt>
  );
}

/** The price as a closer look holds it. */
function PriceClose(props: { readonly price: GiftPrice; readonly deck: OfferProps["deck"]; readonly best: BarRead | null }) {
  const phone = useForm() === "phone", { price, deck } = props;
  return "hp" in price ? (
    <span aria-hidden="true" style={{ display: "flex", justifyContent: "center" }}>
      <Named title={`${price.hp} health`} line="Its god takes it now."><HealthWanted hp={price.hp} h={phone ? 44 : 72} /></Named>
    </span>
  ) : (
    <span aria-hidden="true">
      <PriceRoad price={price} deck={deck} best={props.best} as={phone ? "hand" : "close"} />
    </span>
  );
}

/** The health a god takes there and then, in the sign of what LAND and RIDE ON take. */
const HealthWanted = (props: { readonly hp: number; readonly h: number }) => <Price comes={{ n: props.hp, fatal: false }} h={props.h} star={0} attrs={{ "data-price-health": props.hp }} />;

/** How wide his picture is where he is one high (painted-spans.ts), and no wider than the room he has on a slip. */
const wideOf = (who: string): number => Math.min(0.84, ((at) => (at === undefined ? 2 / 3 : (at.left + at.right) / at.top))(PAINTED[who]));

/** The god's daemon as the price draws him, `h` tall over what is said of him: after her, lit cold with the gods' violet behind him, or paid, a shadow with his back to her. */
function Him(props: { readonly god: Kind; readonly says?: string; readonly gone: boolean; readonly h: number }) {
  const { h, gone } = props, who = looksLike(BAILIFF_OF[props.god]), w = h * wideOf(who);
  return (
    <span data-him={gone ? "gone" : "after"} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 0, textAlign: "center", color: gone ? "inherit" : GODS_SAY_INK }}>
      <span aria-hidden="true" style={{ flex: "none", width: w, height: h, ...(gone ? { transform: "scaleX(-1)", opacity: 0.3 } : { filter: `brightness(1.25) drop-shadow(0 0 1px ${GODS_INK}) drop-shadow(0 0 3px ${GODS_INK})` }) }}>
        <Art artKey={`foe/${who}`} w={w} h={h} fit="contain" />
      </span>
      {props.says}
    </span>
  );
}


function LandLabel() {
  return (
    <span className="display" style={{ color: GODS_SAY_INK }}>
      Land
    </span>
  );
}

/** The feats that pay it, each in its symbols, under one another. `deck`: how many of them she has stands under each. `slip`: on a slip, a phone's in one line. */
function Ways(props: { readonly ways: readonly Way[]; readonly god: Kind; readonly deck?: OfferProps["deck"]; readonly px: number; readonly slip?: boolean; /** Each says under the pointer what is to be landed, and how many of it her deck has. */ readonly says?: boolean }) {
  const form = useForm(), line = props.slip === true && form === "phone";
  return (
    <span className="row" style={{ flexDirection: line ? "row" : "column", columnGap: 6, rowGap: props.slip === true ? u(6) : 4, alignItems: line || props.slip !== true ? "center" : "flex-start", flexWrap: "nowrap", ...(props.slip === true && !line ? { minWidth: 0 } : { flexShrink: 0 }), whiteSpace: "nowrap" }}>
      {props.ways.map((w, i) => (
        <span key={w.feat} className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", minWidth: 0 }}>
          {i > 0 && <span style={props.slip === true ? { opacity: 0.7, textTransform: "uppercase" } : {}}>or</span>}
          {props.says === true ? <Named title="Land" line={`Land ${wayWords(w, props.god)} in one line, and ${DAEMON[props.god].he} is gone for good.`}><WayDrawn way={w} god={props.god} deck={props.deck} px={props.px} /></Named> : <WayDrawn way={w} god={props.god} deck={props.deck} px={props.px} strip={props.slip === true && !line} />}
        </span>
      ))}
    </span>
  );
}

/** The Bailiff's health and his first blow, as a foe's stand under him and over him in a fight. */
function HisNumbers(props: { readonly bailiff: DebtPrice["bailiff"]; readonly god: Kind; readonly hp: number; readonly blow: { readonly w: number; readonly h: number; readonly f: number } }) {
  const { hp } = props;
  return (
    <>
      <Named title={`${props.bailiff.hp} health`} line={`What a ${DAEMON[props.god].one} has each time.`} style={{ position: "relative", background: COSTS.theirs, color: COSTS.bone, border: `${u(hp < 20 ? 1.5 : 2)} solid ${COSTS.theirsDeep}`, padding: `${u(1)} ${u(hp * 0.36)} 0`, fontFamily: "var(--font-display)", fontSize: u(hp), lineHeight: 1 }}>{props.bailiff.hp}</Named>{" "}
      <Named title={`Hits you for ${props.bailiff.hit}`} line={`${DAEMON[props.god].his === "her" ? "Her" : "His"} first hit. It doubles every turn, up to ${props.bailiff.most}.`}><Splash {...props.blow} star={KINDS.indexOf(props.god)}>{props.bailiff.hit}</Splash></Named>
    </>
  );
}

/** So many signs stand in one row on a desk's strip. */
const STRIP_MOST = 5;

/**
 * A feat in the kinds' own symbols, every one of them drawn whole; and under them, with `deck`, how many of the kind that
 * holds, where it asks for one kind alone. A feat of several kinds is long enough by itself.
 * Regression (2026-12-23, a fresh player's first offer): the tricks her deck lacked were drawn faint, and four grinds of
 * which she held two read as "land 2 grinds"; and at the last offer "3/4" read as three wanted of the four she had.
 */
function WayDrawn(props: { readonly way: Way; readonly god: Kind; readonly deck: OfferProps["deck"] | undefined; readonly px: number; /** On a desk's strip, beside the Bailiff. */ readonly strip?: boolean }) {
  const { way, god, deck, px } = props;
  const order = [god, ...KINDS.filter((k) => k !== god)].filter((k) => way.needs[k] > 0);
  const asked = order.reduce((n, k) => n + way.needs[k], way.others), counted = asked > DRAWN_MOST;
  const have = deck !== undefined && way.others === 0 && order.length === 1 ? deck[order[0]!] : null;
  // All four kinds counted are the longest a feat gets: a little closer, so that its last sign stands on the slip too.
  const long = counted && order.length === KINDS.length, size = long ? Math.round(px * 0.8) : px;
  // More than a desk's strip has room for in a row stand in two, the god's own over the others. Regression (looked at 1728 by
  // 934, 2026-12-24): every offer of Act 2 asked for four of one kind and one of each other, and the strip's edge cut the
  // third kind in two and left the last off. The rows stand close: her nearest landing has to find room under them.
  const folds = props.strip === true && !counted && asked > STRIP_MOST;
  return (
    <span data-way={way.feat} style={{ position: "relative", display: "inline-flex", flexWrap: "wrap", minWidth: 0, alignItems: "center", justifyContent: folds ? "flex-start" : "center", columnGap: long ? 4 : counted ? 7 : 2, rowGap: 2 }}>
      {counted
        ? order.map((k) => (
            <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>
              <span>{way.needs[k]}</span>
              <Glyph name={kindGlyph(k)} size={size} />
            </span>
          ))
        : order.flatMap((k, at) => [...(folds && at === 1 ? [<span key="row" data-row="" style={{ flex: "1 0 100%" }} />] : []), ...Array.from({ length: way.needs[k] }, (_, i) => <Glyph key={`${k}${i}`} name={kindGlyph(k)} size={px} />)])}
      {Array.from({ length: way.others }, (_, i) => (
        <Glyph key={`other${i}`} name="otherkind" size={px} />
      ))}
      {have !== null && (
        <Named title="Your deck" line={`It has ${have === 0 ? "no" : have} ${KIND_WORD[order[0]!][have === 1 ? "one" : "many"]}.`} attrs={{ "data-have": "" }} style={{ gap: 3, marginLeft: 8, opacity: 0.8, fontSize: "0.85em" }}>
          <Glyph name="deck" size={Math.round(px * 0.8)} />
          {have} in your deck
        </Named>
      )}
    </span>
  );
}

/** What the line under a feat is, for whoever points at it. */
const BEST_SAYS = "The landing of this run that came nearest to it.";
/** Under a feat too long for most landings, the one of this run that came nearest to it, in the same signs: whatever it was short of is in the colour of a loss. */
function BestSoFar(props: { readonly way: Way; readonly god: Kind; readonly bar: BarRead; readonly px: number }) {
  const { way, god, bar } = props, order = [god, ...KINDS.filter((k) => k !== god)];
  // It has the room of four figures; each more takes a little off all of them.
  const px = props.px * Math.min(1, 1.12 - 0.03 * order.reduce((n, k) => n + String(bar[k]).length, 0));
  return (
    <span data-best={order.map((k) => bar[k]).join(" ")} style={{ display: "inline-flex", alignItems: "center", gap: "0.36em", whiteSpace: "nowrap", fontSize: px * 0.92, lineHeight: 1.1 }}>
      <span style={{ opacity: 0.85 }}>Nearest landing:</span>
      {order.map((k) => {
        const short = bar[k] < way.needs[k];
        return (
          <span key={k} {...(short ? { "data-short": k } : {})} style={{ display: "inline-flex", alignItems: "center", gap: 1, ...(short ? { color: COSTS.rim } : {}) }}>
            <span>{bar[k]}</span>
            <Glyph name={kindGlyph(k)} size={px} />
          </span>
        );
      })}
    </span>
  );
}

/** The gift held out in long hands from the dark: its own picture and nothing written on it (the owner, 31 December 2026: "I don't think that saying 'don't' on the gifts of the dark gods is necessary. Just when you hover over them having the little spikes pop up is a fair warning"). A picture, never a control. */
function Held(props: { readonly id: BlessingId; readonly px: number; /** Round, on a slip's ink. */ readonly bare?: boolean }) {
  return (
    <span aria-hidden="true" data-gift="" style={{ position: "relative", display: "block", flex: "none", width: props.px, height: props.px, ...(props.bare === true ? ROUND : { borderRadius: 6, overflow: "hidden" }) }}>
      <Art artKey={giftArt(props.id)} w={props.px} h={props.px} fit="cover" />
    </span>
  );
}

/** The gift as a closer look holds it. */
function HeldClose(props: { readonly id: BlessingId }) {
  return <Held id={props.id} px={useForm() === "phone" ? 88 : 170} />;
}

/**
 * Walk on: the way past the offer, on the page's tail, apart from the gifts, or on a strip over it (`strip`), with what it
 * does under it. Regression (somebody new to it, 2026-12-24): at the last Rest it stood beside DROP IN, and which of the two
 * went on was told by neither. Where the page stays when she has pressed it (`stays`, a Rest; beside DROP IN) it is no way
 * on, and says what it does alone. Regression (somebody new to it, 2026-12-25): at the Rest after the Collector it said WALK ON, she feared to lose the
 * Rest by it, and it went nowhere; and with one gift taken it still said to take none.
 */
export function WalkOn(props: { readonly k: ActionKey; readonly strip?: true; readonly took?: boolean; readonly stays?: boolean }) {
  const phone = useForm() === "phone", does = props.took === true ? "Take no more" : "Take none", stays = props.stays === true || props.strip === true;
  // T7 r5 p1 (first-timer 9): it said nothing of what else stood on the page, and the stash's Leave stood beside it.
  const tip = useTip({ title: stays ? does : "Walk on", line: `Turn ${props.took === true ? "the rest of their blessings" : "their blessings"} down. You owe nothing for it, and the rest of this page stays.` });
  return (
    <ActionButton actionKey={props.k} tip={tip} control="walk-on" moveOn="walk">
      {props.strip === true ? (
        <OnPaper><span style={{ fontSize: "0.66em" }}>{does}</span></OnPaper>
      ) : (
        <OnTail word={stays ? does : "Walk on"} under={stays ? undefined : <span data-does="" className="display" style={{ fontSize: u(phone ? 16 : 30), textTransform: "uppercase" }}>{does}</span>} />
      )}
    </ActionButton>
  );
}
