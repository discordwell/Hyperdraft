// The dark gods' offer between fights (LN262, LN317, LN321, LN324; mechanic synthesis 2.7; made more sinister by T7 r5's
// unit pages, 2026-12-20, after the owner's "It needs to be a bit more sinister", 2026-12-19, LN577 and packet-vigil.md section 7): wherever the observation lists it (shape.tsx `offerOf`: an
// act's stash on the map, each Rest, the pump room). Each blessing shown is a slip of ink with a rim in the gods' violet
// (the owner's sheet, 2026-12-24, section 10), read from left to right as a bargain: what she gets, held in long hands out
// of the dark, with its god's name; and what it costs, the road that is left to the act's boss with one sign for every stop: nobody's,
// one under his god's mark, his own, and the boss with him beside (his-road.tsx). Who he is and how he is sent home is on the large page
// (closer.tsx), and while a gift is pointed at he stands beside the slips and his stops show on the map (views.tsx). In the pump room it
// is the Block Her Highness wears for it. A blessing is a temptation, and its price is on it (LN577). The slip brings it up large; the
// button there takes it. Walk on is the page's tail, apart from them, plainly
// a way past (LN597). She may take either blessing, both or neither (LN317), two an act and eight a run (LN612).
//
// The blessings stand in their own order (types.ts `BLESSINGS`), never the menu's: the menu lists first
// what the module's own weighing would take, so a person is shown the offer, not its answer.

import type { CSSProperties, ReactNode } from "react";
import type { HubView, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { looksLike } from "../content/keys.ts";
import { blessingDef } from "../mechanics/debt/blessings.ts";
import type { Comer, GiftPrice } from "../mechanics/debt/price.ts";
import { PUMP_ACT, giftWords, heldSaid } from "../mechanics/debt/price.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import type { Way } from "../mechanics/feats.ts";
import { nearestTo, wayWords } from "../mechanics/feats.ts";
import { KIND_WORD } from "../mechanics/line/say.ts";
import type { BarRead, BlessingId } from "../mechanics/types.ts";
import { BLESSINGS, KINDS, emptyBar } from "../mechanics/types.ts";
import { cardLineOf, symbolsAt } from "../mechanics/line/data.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { DRAWN_MOST } from "./asks.tsx";
import type { CloseUp } from "./closer.tsx";
import { LookAt } from "./closer.tsx";
import { GiftFit } from "./fit.tsx";
import { useTermTip } from "./line.tsx";
import { cutOut } from "./art.tsx";
import { RoadStrip, WarnStrip, BlockStrip } from "./his-road.tsx";
import { slipWords } from "./his-words.ts";
import { ROUND } from "./slip.tsx";
import { COSTS } from "./skin/palette.ts";
import { shade } from "./cost.tsx";
import { letters, u, unit } from "./unit.ts";
import { OnPaper, OnTail } from "./way-on.tsx";
import { GODS_SAY_INK, godName } from "./gods.ts";
import type { Gods, Kind, OfferProps, SkateObs } from "./shape.tsx";
import { TERM, VALUE, giftArt, godGlyph, kindGlyph, offerOf, readHub } from "./shape.tsx";
import { bossFoe } from "./stop-figure.tsx";
import { foePage } from "./table.tsx";

/** The deal, on the gods' name: what a gift is, and when somebody comes for it; in the last act who collects there. */
const DEAL_RULE = "What you take works at once, for good. For three stops nobody comes for it. Then his daemon is on the road, and beside the act's boss if you go round him. Beat him, and you're quits.";
const PUMP_RULE = "What you take works at once, for good. Somebody collects in the last fight.";
const dealRule = (act: number): string => (act >= PUMP_ACT ? PUMP_RULE : DEAL_RULE);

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

/** All a page's offer is drawn with. */
export function offerProps(o: SkateObs): OfferProps {
  const last = o.run.map?.stops.find((s) => s.kind === LAST_STOP), boss = last?.case === undefined ? null : bossFoe(String(last.case));
  return { offer: offerOf(o), gods: o.gods, act: o.run.act, deck: deckTricks(o), held: o.held, gifts: o.gifts ?? {}, boss };
}
/** What a gift held out would cost her here. */
export const giftAt = (o: SkateObs, id: BlessingId): GiftPrice | undefined => o.gifts?.[id];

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
 * A slip in px of the page as drawn (unit.ts): its size and the room between two, the gift's picture, and how much of it is the road; its
 * name, its god's and what it gives; an empty ring of the road, what hangs over one, his head and the one at the end. `tab`: who offers, over the first of them.
 */
export const GODS_SLIP = {
  desk: { w: 860, h: 110, apart: 8, tab: 30, pic: 92, wants: 372, name: 35, god: 20, says: 18, ring: 26, mark: 34, head: 50, end: 62, warn: 31 },
  phone: { w: 322, h: 0, apart: 5, tab: 20, pic: 42, wants: 0, name: 20, god: 13, says: 12.5, ring: 9, mark: 14, head: 20, end: 24, warn: 14 },
} as const;
/** How high two of them stand on a desk with who offers them, in the same px, with TEXT at so many times the normal: what a page keeps free for them. */
export const offerHigh = (text: number): number => GODS_SLIP.desk.tab + 2 * (slipHigh(text) + GODS_SLIP.desk.apart);
const slipHigh = (text: number): number => Math.round(GODS_SLIP.desk.h * text);
/** How wide a letter of what a gift gives is on a desk, of its size; its lines' height, and its name's. */
const SAYS = { letter: 0.45, line: 1.2, name: 1.05 } as const;
/** How large that stands on a desk's slip `w` wide, so that all its lines are on it. Regression (a stranger's run, 2027-01-01): Afterglow's name was cut off above and its last line below. */
function saysPx(says: string, w: number, text: number): number {
  const z = GODS_SLIP.desk, room = w - z.wants - z.pic - 30;
  for (let px: number = z.says; px > 12; px -= 0.5) if (Math.ceil((says.length * SAYS.letter * px * text) / room) * px * SAYS.line * text + z.name * SAYS.name * text <= slipHigh(text) - 8) return px;
  return 12;
}

/** The gods' offer on its page, `k` design px to one of its own: who offers, and each blessing its own control under them, over one another. Nothing with none. */
export function Offer(props: OfferProps & { readonly k: number; /** How wide a slip is, where that is not as drawn. */ readonly w?: number; readonly onLook: (key: string) => void; /** Which gift she points at, for what shows of it beside the offer. */ readonly onPoint?: (id: BlessingId | null) => void; readonly style?: CSSProperties }) {
  const { blessings } = offerParts(props.offer), z = GODS_SLIP[useForm()], w = props.w ?? z.w;
  if (blessings.length === 0) return null;
  return (
    <div data-region="offer" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: u(z.apart), width: u(w), ...unit(props.k), ...props.style }}>
      <GodsSay gods={props.gods} act={props.act} gifts={blessings.length} />
      {blessings.map((g) => (
        <BlessingTile key={g.id} gifts={props.gifts} boss={props.boss} onPoint={props.onPoint} held={props.held} id={g.id} view={g.view} gods={props.gods} act={props.act} w={w} k={props.k} onLook={props.onLook} />
      ))}
    </div>
  );
}

/** Who gives, with the deal on its explanation, and where one is all she may take of them, that number by a debt's sign. */
function GodsSay(props: { readonly gods: Gods; readonly act: number; readonly gifts: number }) {
  const z = GODS_SLIP[useForm()], oneOf = props.gifts > 1 && props.gods.places.filter((x) => x.act === props.act && x.blessing === null).length === 1;
  const tip = useTip({ title: GODS_NAME, line: [dealRule(props.act), ...(oneOf ? [ONE_OF_THEM] : [])].join(" ") });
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

/** Something of an offer brought up close that is named under the pointer. A press on it is one on the button that takes the gift, as everywhere there. */
function Named(props: { readonly title: string; readonly line: string; readonly page?: string; readonly style?: CSSProperties; readonly attrs?: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line }, { focusable: false, ...(props.page === undefined ? {} : { page: props.page }) });
  return <span {...tip} {...props.attrs} style={{ display: "inline-flex", alignItems: "center", ...props.style }}>{props.children}</span>;
}

/** Who says the offer: the story's name for the dark gods, with its capital. */
const GODS_NAME = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");

/** What a blessing of the offer is and costs: its words, its god, and its price, with that in words. */
function readBlessing(view: HubView, id: BlessingId, p: Pick<OfferProps, "gifts">) {
  const def = blessingDef(id, debtTuning(game)), price = p.gifts[id];
  if (price === undefined) throw new Error(`the offer holds out ${id}, and nobody has priced it (engine.tsx \`gifts\`)`);
  return { def, gives: view.gives ?? def.says, price, asWords: giftWords(price) };
}

/** A gift's god: a debt's sign, his mark and his name, in the gods' ink. */
function ByGod(props: { readonly god: Kind; readonly size?: number }) {
  return (
    <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", color: GODS_SAY_INK }}>
      <Glyph name="debt" size={props.size ?? 18} />
      <Glyph name={godGlyph(props.god)} size={props.size ?? 18} />
      <span className="display" data-god-name="" style={{ fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
        {godName(props.god)}
      </span>
    </span>
  );
}

/** The same where a gift is up close: who that god is, under the pointer. */
function ByGodNamed(props: { readonly god: Kind }) {
  const { tip, attrs } = useTermTip(TERM.god[props.god], (t) => ({ title: t?.name ?? godName(props.god), line: t?.short ?? "" }));
  return <span {...tip} {...attrs}><ByGod god={props.god} size={22} /></span>;
}

/** The gods' things stand on their own ground, in their ink. */
const GODS_LOOK: CSSProperties = { background: COSTS.ink, color: COSTS.bone, border: `2px solid ${COSTS.gods}` };

/** A blessing of the offer looked at closer, by its take key: what it gives, the road of its debt, and who comes on it and at the gate. Right before the boss the button says so (the owner, 31 December 2026: "it'll warn you if you're goign to take the boon right before!"). */
export function blessingCloser(p: OfferProps, key: string): CloseUp | null {
  const at = offerParts(p.offer).blessings.find((b) => b.view.key === key);
  if (at === undefined) return null;
  const { def, gives, price } = readBlessing(at.view, at.id, p);
  return {
    key: at.view.key as string,
    show: {
      picture: <Named title={GODS_NAME} line={dealRule(p.act)}><HeldClose id={at.id} /></Named>,
      name: at.view.name,
      by: <ByGodNamed god={def.god} />,
      text: gives,
      under: (
        <>
          <GiftFit id={at.id} held={p.held} close />
          <PriceClose price={price} deck={p.deck} near={p.gods.near} />
        </>
      ),
    },
    // The owner, 31 December 2026: "it'll warn you if you're goign to take the boon right before!" One press all the same.
    take: { word: price.bossNext && price.gate !== null ? "Take it anyway" : "Take it" },
    look: GODS_LOOK,
  };
}

/** Its edge, cut by hand. */
const CUT = "polygon(0 3%,.7% 0,99.6% 1.5%,99.4% 27%,100% 58%,99.5% 82%,99.7% 98%,.4% 100%)";

/**
 * One blessing shown: the control that brings it up. What she gets and what is wanted for it stand beside one another on a
 * desk; on a phone the second is the line under the first.
 */
function BlessingTile(props: { readonly gifts: OfferProps["gifts"]; readonly boss: string | null; /** She points at it, or no more. */ readonly onPoint?: ((id: BlessingId | null) => void) | undefined; readonly held: OfferProps["held"]; readonly id: BlessingId; readonly view: HubView; readonly gods: Gods; readonly act: number; readonly w: number; readonly k: number; readonly onLook: (key: string) => void }) {
  const h = props.view, form = useForm(), text = useTextFactor(), z = GODS_SLIP[form], phone = form === "phone";
  const { def, gives, price, asWords } = readBlessing(h, props.id, props);
  const attrs = { "data-blessing": props.id, "data-god": def.god, "data-ink-slip": "" };
  const row: CSSProperties = { display: "flex", alignItems: "center", minWidth: 0 };
  const { onPoint } = props, says = phone ? z.says : saysPx(gives, props.w, text);
  return (
    <span {...(onPoint === undefined ? {} : { onPointerEnter: () => onPoint(props.id), onPointerLeave: () => onPoint(null), onFocus: () => onPoint(props.id), onBlur: () => onPoint(null) })} style={{ display: "block" }}>
    <LookAt
      at={h.key as string}
      label={`${h.name}. ${gives}`}
      // Its god's page on a held explanation's way to the wiki (LN496; T7 r5 p1, looker-screen 6: a held gift had none).
      tip={{ title: h.name, line: slipWords(price) }}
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
                <ByGod god={def.god} size={z.god} />
                {!phone && <span style={{ fontSize: letters(z.says), fontFamily: "var(--font-body)", lineHeight: 1 }}><GiftFit id={props.id} held={props.held} phone={false} /></span>}
              </span>{" "}
              <span data-words="rules" data-tip-clear="" style={{ display: "block", fontSize: letters(says), lineHeight: SAYS.line, textWrap: "pretty" }}>
                <RulesText text={gives} size={says * props.k} tips />
                {phone && <GiftFit id={props.id} held={props.held} phone />}
              </span>
            </span>
          </span>
          {/* The engine's step holds the page to the debt it opens (B5.29-page-says). */}
          <span {...saysAttrs({ what: "gains", of: VALUE.debts, n: 1, on: [h.key as string] })} role="img" aria-label={asWords} data-price="" data-price-act={props.act} style={{ ...row, flex: "none", ...(phone ? { paddingLeft: u(4) } : { width: u(z.wants) }), alignSelf: "stretch", fontFamily: "var(--font-display)", lineHeight: 1 }}>
            {price.gate === null ? <BlockStrip block={price.block} z={z} /> : price.bossNext ? <WarnStrip price={price} boss={props.boss} z={z} /> : <RoadStrip price={price} boss={props.boss} z={z} />}
          </span>
        </span>
      </span>
    </LookAt>
    </span>
  );
}

/** How a comer stands on the large page: how tall his picture is, and how wide his half of it: so wide that on a desk the trick that sends him home, the last line of it, is in sight (2027-01-01: at 1280 by 720 one had to scroll for it). */
const CLOSE = { desk: { h: 124, w: 340, px: 22 }, phone: { h: 52, w: 325, px: 14 } } as const;
/** What the line over them takes of a desk's height (`heldSaid`), with the room under it. */
const WHY = 26;
/** The same under the one sentence that says why they are stronger than the last one's, where she holds a blessing already. */
function PriceClose(props: Parameters<typeof Comers>[0]) {
  const held = heldSaid(props.price.held);
  return held === null || props.price.gate === null ? <Comers {...props} /> : (
    <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span data-words="rules" data-why="" style={{ lineHeight: 1.2, textAlign: "center", textWrap: "pretty" }}>{held}</span>
      <Comers {...props} />
    </span>
  );
}
/** The price as a closer look holds it: who stands on the road and who at the act's end if she goes round him, side by side. */
function Comers(props: { readonly price: GiftPrice; readonly deck: OfferProps["deck"]; readonly near: Gods["near"] }) {
  const phone = useForm() === "phone", { price } = props;
  const held = heldSaid(price.held);
  if (price.gate === null) return <p data-words="rules" style={{ margin: 0, fontSize: "var(--fs-md)", lineHeight: 1.35 }}>In the last fight somebody collects for it, and has {price.block} more Block.{held === null ? "" : ` ${held}`}</p>;
  // In the last act the same one comes on the road and at its end: he is told once, with both his healths.
  if (price.him !== null && price.him.key === price.gate.key && !price.bossNext) return <span data-price-close="" style={{ display: "flex", justifyContent: "center" }}><ComerClose at="On the road" who={price.him} later={price.gate} god={price.god} deck={props.deck} near={props.near} phone={phone} tight={price.held > 0} /></span>;
  const two = price.him === null ? [{ at: price.bossNext ? "He is next, beside the boss" : "Beside the act's boss", who: price.gate }] : [{ at: "On the road", who: price.him }, { at: `If you go round ${price.him.n > 1 ? "them" : "him"}`, who: price.gate }];
  return (
    <span data-price-close="" style={{ display: "flex", justifyContent: "center", alignItems: "stretch", gap: phone ? 10 : 18 }}>
      {two.map((x) => <ComerClose key={x.at} at={x.at} who={x.who} god={price.god} deck={props.deck} near={props.near} phone={phone} tight={price.held > 0} />)}
    </span>
  );
}
/** One of them: himself over his name, his health and his blow, what he does, and the trick that sends him home. */
function ComerClose(props: { readonly at: string; readonly who: Comer; /** The same one at the act's end, if she goes round him here. */ readonly later?: Comer; readonly god: Kind; readonly deck: OfferProps["deck"]; readonly near: Gods["near"]; readonly phone: boolean; /** The line that says why stands over them, and his picture makes room for it. */ readonly tight?: boolean }) {
  const { who, god, phone } = props, z = { ...CLOSE[phone ? "phone" : "desk"], ...(props.tight === true && !phone ? { h: CLOSE.desk.h - WHY } : {}) }, best = nearestTo(props.near, god, who.size);
  const wide = phone ? z.h * 1.3 : Math.min(z.w, 250) * 0.8, picture = <span aria-hidden="true" style={{ display: "block", width: wide, height: z.h }}><Art artKey={cutOut(who.key)} w={wide} h={z.h} fit="contain" /></span>;
  return (
    <span data-comer={who.key} style={{ display: "flex", flexDirection: phone ? "row" : "column", alignItems: phone ? "flex-start" : "center", gap: phone ? 8 : 6, width: props.later === undefined ? z.w : z.w * 1.45, textAlign: phone ? "left" : "center", fontSize: phone ? 13 : "var(--fs-sm)", lineHeight: phone ? 1.22 : 1.3 }}>
      <Named title={who.name} line={who.says} page={foePage(who.key)} style={{ flex: "none" }}>{picture}</Named>
      <span style={{ display: "flex", flexDirection: "column", alignItems: phone ? "flex-start" : "center", gap: 3, minWidth: 0 }}>
        {/* Who comes before him stands with it. Regression (the same stranger's second debt): two Skinners were there first, and the page had said nothing of them but under the pointer. */}
        <span style={{ color: GODS_SAY_INK }}>{props.at}{who.people === null ? "" : `, after ${who.people}`}</span>
        <span className="row" style={{ gap: 7, alignItems: "center", flexWrap: "nowrap" }}>
          <span className="display" style={{ fontSize: phone ? "var(--fs-lg)" : "var(--fs-xl)", lineHeight: 1 }}>{who.n > 1 ? `${who.n} ` : ""}{who.name}</span>
          <Named title={`${who.hp} health`} line={who.n > 1 ? "Each of them." : who.people === null ? "All of it." : `After ${who.people}.`} style={{ background: COSTS.theirs, color: COSTS.bone, border: `2px solid ${COSTS.theirsDeep}`, padding: "1px 6px 0", fontFamily: "var(--font-display)", fontSize: z.px, lineHeight: 1 }}>{who.hp}</Named>
          {props.later !== undefined && <span style={{ color: GODS_SAY_INK }}>If you go round him</span>}
          {props.later !== undefined && <Named title={`${props.later.hp} health`} line={props.later.people === null ? "All of it." : `After ${props.later.people}.`} style={{ background: COSTS.theirs, color: COSTS.bone, border: `2px solid ${COSTS.theirsDeep}`, padding: "1px 6px 0", fontFamily: "var(--font-display)", fontSize: z.px, lineHeight: 1 }}>{props.later.hp}</Named>}
        </span>
        <span data-words="rules">{who.says} {who.blow}</span>
        {/* What it does stands with it. Regression (a stranger's first offer, 2027-01-01): "what happens when I land it is not said: do they let me off, do they die?" */}
        <span style={{ display: "flex", flexDirection: "column", alignItems: phone ? "flex-start" : "center", gap: 3, marginTop: 2 }}>
          <span style={{ color: GODS_SAY_INK }}>{who.n > 1 ? "They get one turn. Then land this, and one of them goes home:" : "He gets one turn. Then land this, and he goes home:"}</span>
          <Ways ways={who.ways} god={god} deck={props.deck} px={z.px} says />
        </span>
        {best !== null && <Named title="Your closest so far" line={BEST_SAYS}><BestSoFar way={who.ways[0]!} god={god} bar={best} px={z.px * 0.8} /></Named>}
      </span>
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
          {props.says === true ? <Named title="Land" line={`Land ${wayWords(w, props.god)} in one line, right in front of him.`}><WayDrawn way={w} god={props.god} deck={props.deck} px={props.px} /></Named> : <WayDrawn way={w} god={props.god} deck={props.deck} px={props.px} strip={props.slip === true && !line} />}
        </span>
      ))}
    </span>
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
function WayDrawn(props: { readonly way: Way; readonly god: Kind; readonly deck: OfferProps["deck"] | undefined; readonly px: number; /** On a desk's strip, beside him. */ readonly strip?: boolean }) {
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
const BEST_SAYS = "The landing of this run that came closest to it, and how many of each it had.";
/** Under a feat too long for most landings, the one of this run that came nearest to it, in the same signs: whatever it was short of is in the colour of a loss. */
function BestSoFar(props: { readonly way: Way; readonly god: Kind; readonly bar: BarRead; readonly px: number }) {
  const { way, god, bar } = props, order = [god, ...KINDS.filter((k) => k !== god)];
  // It has the room of four figures; each more takes a little off all of them.
  const px = props.px * Math.min(1, 1.12 - 0.03 * order.reduce((n, k) => n + String(bar[k]).length, 0));
  return (
    <span data-best={order.map((k) => bar[k]).join(" ")} style={{ display: "inline-flex", alignItems: "center", gap: "0.36em", whiteSpace: "nowrap", fontSize: px * 0.92, lineHeight: 1.1 }}>
      <span style={{ opacity: 0.85 }}>Your closest:</span>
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
  return <Held id={props.id} px={useForm() === "phone" ? 60 : 128} />;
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
