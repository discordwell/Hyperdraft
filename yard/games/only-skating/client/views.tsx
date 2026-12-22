// Only Skating's pages (packages/shell/src/game.ts `Views`): the run between fights on the zine's page (grid.tsx), the
// fight (fight.tsx, over the stage table.tsx stands), the reward, a Rest's choice of rest or fix, Wheels's cart (the
// Shop) and the fix (the template's Study), the ending, the deck and map drawers, and a scene the run plays over any of
// them. Wherever the observation lists the dark gods' offer (shape.tsx `offerOf`: the reward after the first fight, the
// opening stash, the page after it, a Rest) it is drawn there with offer.tsx. Every page of a run carries the run bar
// (bar.tsx). Every legal action has one control on its page, and a page with one way on draws it as the way on.
//
// T7 r5 (unit pages, 2026-12-20): the pages wear the kept look, `vigil` (packet-vigil.md section 7): the home under the
// oldest rail with Velvet on it, her shadow bigger than she is, and Wheels with her cart; every card offered or chosen
// shows its upgrades when its explanation is held, by a right click or a finger (the shell's; LN528); the Shop lays out every card the pack puts
// there (LN538); a lost run says its act's line where the story keeps one (`loss/act-<n>`, LN555). On a phone box each
// view draws the phone's page where phone/pages.tsx gives one, and the fight phone/fight.tsx's (shape.tsx
// `PhonePages`; LN4011 to LN4014).

import type { ComponentType, CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import type { CardFaceView, FenceView, Observation } from "../../../packages/core/src/index.ts";
import { onMap } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, Route, View, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER, saysAttrs } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { BAR_H, RunBar } from "./bar.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { Fight, fightKeys } from "./fight.tsx";
import { PhoneFight } from "./phone/fight.tsx";
import { PHONE_PAGES } from "./phone/pages.tsx";
import { ZineMap, layerOf, mapGlyphs, stopsOpen } from "./grid.tsx";
import { CUT_WORDS, GodsAnswer, Offer, deckTricks, godsAnswer, godsLine } from "./offer.tsx";
import type { Answer, EndingKey, Model, PhonePages, Shape, SkateObs } from "./shape.tsx";
import { ART, FIG, PLATE, TERM, VALUE, ZONE, offerOf, pageObs, readHub } from "./shape.tsx";
import { bibleScene, pictureOf } from "./slice.tsx";
import { faceOf, sceneOf } from "./table.tsx";

type Props = ViewProps<Shape>;

/** The page's margin. */
const PAD = 16;
/** The band the offer stands in at a page's foot (the map, a Rest, a reward): the gods' line over a row of gifts and Walk on. */
const OFFER_BAND = 212;

const CARD = { w: 152, h: 212 } as const;
const SHOP_CARD = { w: 120, h: 168 } as const;
/**
 * A card drawn small (the deck to take one out of, a Fix of more than five), eight to a row. 108 wide: at 96 a name that
 * filled its face ("Brace+", "Boneless") stood a fraction of a pixel past it, which the grid's largest windows magnify
 * past the clipping check's pixel (the integrator, 2026-12-14; screen.clipping on the fix page at 2560 by 1440 and the
 * Shop at 1920 by 1080 and 2560 by 1440).
 */
const SMALL = { w: 108, h: 151 } as const;
/** A row of small cards: eight, inside the page's least width (1024 less its pads). */
const SMALL_ROW = (SMALL.w + 12) * 8;

/** Whether a legal action is one of the gods' offer's acts, which offer.tsx draws. */
const isOffer = (l: Legal<Shape>): boolean => readHub(l.key as string) !== null;

/** The bar at the top of a page of the run. */
function Bar(props: Props & { readonly map?: boolean }) {
  return <RunBar model={props.model} send={props.send} rect={{ x: 0, y: 0, w: props.box.size.w, h: BAR_H }} {...(props.map === undefined ? {} : { map: props.map })} />;
}

/** A page's body under the bar, a column centred in `rect`. */
function Body(props: { readonly region: string; readonly rect: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const r = props.rect;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, alignItems: "center", justifyContent: "center", gap: 18, ...props.style }}>
      {props.children}
    </div>
  );
}

/** The region under the bar, less a band of `bottom` px at its foot. */
const under = (props: Props, opts: { readonly bottom?: number } = {}): Rect => {
  const { w, h } = props.box.size;
  const top = BAR_H + PAD;
  return { x: PAD, y: top, w: w - 2 * PAD, h: h - top - PAD - (opts.bottom === undefined ? 0 : opts.bottom + PAD) };
};

/**
 * The band at the page's foot the gods' offer takes while it stands, or while the gods answer the step just taken on it
 * (T7 r2: a blessing taken or Walk on pressed closed the band, so the gods' answer was never drawn and the stash's parts
 * jumped down the page; looker-rules 13, first-timer 9).
 */
const bandOf = (o: SkateObs | null, answer: Answer | null = null): number | undefined => (offerOf(o).length > 0 || (o !== null && answer !== null && godsAnswer(o.run.act, answer) !== null) ? OFFER_BAND : undefined);

/** The gods' offer in its band at the page's foot, or their answer to it alone once it is closed; nothing with neither. */
function BandOffer(props: Props & { readonly o: SkateObs | null }) {
  const o = props.o;
  const answer = props.model.answer ?? null;
  if (o === null || bandOf(o, answer) === undefined) return null;
  const { w, h } = props.box.size;
  const rect = { x: 2 * PAD, y: h - PAD - OFFER_BAND, w: w - 4 * PAD, h: OFFER_BAND };
  // After a blessing is taken or the offer walked past, the gods answer it (the rules looker's found 9: their answers were
  // written and never shown); else they make the offer.
  const said = answer === null ? null : godsAnswer(o.run.act, answer);
  if (offerOf(o).length === 0) return said === null ? null : <GodsAnswer rect={rect} line={said} />;
  return <Offer offer={offerOf(o)} gods={o.gods} act={o.run.act} deck={deckTricks(o)} rect={rect} say={said ?? godsLine(o.run.act)} />;
}

/** Every legal action a page draws no other control for, each a button with its plain word. */
function Actions(props: { readonly legal: readonly Legal<Shape>[]; readonly except?: (l: Legal<Shape>) => boolean; readonly moveOn?: (l: Legal<Shape>) => string | undefined }) {
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10 }}>
      {props.legal
        .filter((l) => !isOffer(l) && props.except?.(l) !== true)
        .map((l) => (
          <ActionWay key={l.key} l={l} moveOn={props.moveOn?.(l)} offerOpen={props.legal.some(isOffer)} />
        ))}
    </div>
  );
}

/**
 * A way on, with what it does and what it leaves open (T7 r5 p1, first-timer 9: Leave, tipped "LEAVE THEM", and Walk on
 * stood on the stash's first page, and neither said whether the other choice stayed).
 */
function ActionWay(props: { readonly l: Legal<Shape>; readonly moveOn: string | undefined; readonly offerOpen: boolean }) {
  const name = useStore().nameOf(props.l.key);
  const said = WAY_LINE[props.l.action.t];
  const word = WORD[props.l.action.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  const tip = useTip({ title: word, line: said === undefined ? `${name.charAt(0).toUpperCase()}${name.slice(1)}.` : `${said}${props.offerOpen ? ` ${OFFER_STAYS}` : ""}` });
  return (
    <ActionButton actionKey={props.l.key} moveOn={props.moveOn} tip={tip} style={{ textTransform: "none" }}>
      <ActionName k={props.l.key} t={props.l.action.t} />
    </ActionButton>
  );
}

/** What each way on does, said on its tooltip. */
const WAY_LINE: Readonly<Record<string, string>> = { skipCard: "Take none of these cards.", leaveRelic: "Take none of these parts.", leaveFence: "Leave the shop and go on.", finishStudy: "You're done here." };
/** Said on a way on beside the gods' offer: it stays open (core: moving on turns it down). */
export const OFFER_STAYS = "The dark gods' offer stays open until you move on.";

/** A way on's plain word: Skip, Leave, Done; any other by the engine's name for it. */
function ActionName(props: { readonly k: ActionKey; readonly t: string }) {
  const name = useStore().nameOf(props.k);
  const word = WORD[props.t] ?? name.charAt(0).toUpperCase() + name.slice(1);
  return <span data-action-label={props.k}>{word}</span>;
}

const WORD: Readonly<Record<string, string>> = { skipCard: "Skip", leaveRelic: "Leave", leaveFence: "Leave", finishStudy: "Done" };

/**
 * Offered cards, each the button that takes it, drawn as the hand draws them, with what it costs where it costs; a right
 * click on one, or a finger's hold, holds its explanation with its upgrades (the shell's, index.tsx `upgradesOf`; LN528).
 */
function Offered(props: { readonly cards: readonly OfferedCard[]; readonly zone: string; readonly size?: { readonly w: number; readonly h: number } | undefined; readonly width?: number | undefined; readonly style?: CSSProperties | undefined }) {
  const size = props.size ?? CARD;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 12, flexWrap: "wrap", width: props.width, ...props.style }}>
      {props.cards.map((c) => (
        <OfferedOne key={c.uid} card={c} zone={props.zone} size={size} />
      ))}
    </div>
  );
}

type OfferedCard = { readonly face: CardFaceView; readonly key: ActionKey | null; readonly uid: number; readonly price?: number; readonly sold?: boolean; readonly tip?: { readonly title: string; readonly line: string } };

/** One card offered: the control that takes it, its price under it, its upgrades in its held explanation. */
function OfferedOne(props: { readonly card: OfferedCard; readonly zone: string; readonly size: { readonly w: number; readonly h: number } }) {
  const c = props.card;
  // A card bought is gone from the shelf, its place kept empty so the row does not move (T7 r5 p1, first-timer 5: it
  // stood in the row with its price greyed and an empty tooltip, and read as still for sale).
  if (c.sold === true) return <SoldPlace size={props.size} />;
  return c.tip === undefined ? <OfferedFace card={c} zone={props.zone} size={props.size} tip={null} /> : <TippedFace card={c} zone={props.zone} size={props.size} words={c.tip} />;
}

/** An offered card whose control says its own words (a fix: what the upgrade changes). */
function TippedFace(props: { readonly card: OfferedCard; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly words: { readonly title: string; readonly line: string } }) {
  const tip = useTip(props.words);
  return <OfferedFace card={props.card} zone={props.zone} size={props.size} tip={tip} />;
}

function OfferedFace(props: { readonly card: OfferedCard; readonly zone: string; readonly size: { readonly w: number; readonly h: number }; readonly tip: ReturnType<typeof useTip> | null }) {
  const c = props.card;
  return (
    <span className="col" style={{ alignItems: "center", gap: 4 }}>
      <ActionButton actionKey={c.key} {...(props.tip === null ? {} : { tip: props.tip })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
        {/* No kind word: a trick said ATTACK on the reward and nothing in the hand (the rules looker's found 2). */}
        <Card face={faceOf(c.face, c.uid)} w={props.size.w} h={props.size.h} zone={props.zone} tips kindWord={false} />
      </ActionButton>
      {c.price !== undefined && <Price n={c.price} on={c.key} />}
    </span>
  );
}

/** The empty place a card bought leaves on the shelf: a dashed outline the card's size, and its price's room under it. */
function SoldPlace(props: { readonly size: { readonly w: number; readonly h: number } }) {
  return (
    <span className="col" data-sold="" aria-hidden="true" style={{ alignItems: "center", gap: 4 }}>
      <span style={{ width: props.size.w, height: props.size.h, boxSizing: "border-box", border: "var(--stroke-base) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />
      <span style={{ height: 22 }} />
    </span>
  );
}

/** What a thing costs: the coin glyph and the number; where it can be bought now, the claim the engine's step holds it to. */
function Price(props: { readonly n: number; readonly on: ActionKey | null }) {
  const claim = props.on === null ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: [props.on] });
  // Its words and the coin's page (LN496; T7 r6, looker-rules 7: the Shop's prices anchored no words at all).
  const tip = useTip({ title: `${props.n} coin`, line: priceLine(props.on !== null) }, { focusable: false, page: `t:${TERM.coin}` });
  return (
    <span {...tip} {...claim} role="img" aria-label={`${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, opacity: props.on === null ? 0.5 : 1 }}>
      <Glyph name="gold" size={18} />
      <span>{props.n}</span>
    </span>
  );
}

/** What a price says when pointed at: what buying takes, or that her coin does not reach it. */
export const priceLine = (can: boolean): string => (can ? "Buying it takes this much of your coin." : "You don't have the coin for it yet, or it's gone.");

// ---- the run on the zine's page ---------------------------------------------------------------------------------------------

/** The run between fights: the act's page, its stops open now the ways on, the gods' offer beside it while it stands. */
function Run(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const map = layerOf(m).map;
  const band = bandOf(o, m.answer ?? null);
  const r = under(props, band === undefined ? {} : { bottom: band });
  return (
    <>
      <Bar {...props} map={false} />
      <div data-region="run" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h }}>
        {o !== null && map !== undefined && <ZineMap map={map} open={stopsOpen(m.legal)} w={r.w} h={r.h} act={o.run.act} />}
      </div>
      <BandOffer {...props} o={o} />
    </>
  );
}

/** The act's page, opened over any page (the map drawer): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  const o = pageObs(props.model);
  const map = layerOf(props.model).map;
  if (o === null || map === undefined) return null;
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the act runs down it.
  return <ZineMap map={map} open={{}} w={320} h={Math.max(480, props.box.size.h - 140)} act={o.run.act} />;
}

// ---- a Rest: rest, or fix a card --------------------------------------------------------------------------------------------

/** What the stop she stands on offers, in the map's words ("heal 21 at most, or make 1 card better"), the part a choice says. */
function stopSaysOf(o: Observation, starts: string): string | null {
  const map = o.run.map;
  const here = map?.stops.find((s) => s.id === map.at);
  const part = here?.says.split(", or ").find((x) => x.startsWith(starts));
  return part === undefined ? null : `${part.charAt(0).toUpperCase()}${part.slice(1)}.`;
}

/**
 * A Rest (map kind `rest`, core `choosingAt`): her sleeping bag, and the two things a Rest offers, one or the other:
 * rest, with the health it gives back, or fix a card. The gods' offer stands beside them, as it does at every Rest.
 */
function RestStop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  if (o === null) return null;
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  const rest = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest");
  const fix = m.legal.find((l) => l.action.t === "offDuty" && l.action.what === "study");
  const band = bandOf(o, m.answer ?? null);
  const names = game.words?.dayOffName;
  return (
    <>
      <PlaceBehind act={o.run.act} w={props.box.size.w} h={props.box.size.h} region="rest" />
      <Bar {...props} />
      <Body region="rest" rect={under(props, band === undefined ? {} : { bottom: band })} style={{ flexDirection: "row", gap: 28 }}>
        {rest !== undefined && (
          <Choice k={rest.key} glyph="rest" word={names?.rest ?? "Rest"} tip={{ title: heal > 0 ? `Rest: heal ${heal}` : "Rest", line: heal > 0 ? `Sleep here and get ${heal} health back.` : "You are at full health: a rest heals nothing." }} claim={heal > 0 ? saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [rest.key] }) : {}}>
            <span data-value-of={VALUE.restHeal}>+{heal}</span>
          </Choice>
        )}
        {fix !== undefined && <Choice k={fix.key} glyph="upgrade" word={names?.study ?? "Fix"} tip={{ title: names?.study ?? "Fix", line: stopSaysOf(o, "make") ?? "Make a card of your deck better." }} claim={{}} />}
      </Body>
      <BandOffer {...props} o={o} />
    </>
  );
}

/**
 * The act's own place behind a page between fights, darkened under its words as the ending's is: the Rest, a reward, the
 * Shop and the fix stood as pale tiles on a bare page while the fights and scenes were the look's (T7 r5 p1,
 * looker-screen 4, first-timer 11; LN518). Act 4's is the pump room: its one stop comes before the Last Park is seen. A
 * picture, never a control.
 */
export function PlaceBehind(props: { readonly act: number; readonly w: number; readonly h: number; readonly region: string }) {
  return (
    <div data-region={`${props.region}-picture`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: props.h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={props.act >= 4 ? PLATE["pump-room"] : ART.plate(props.act)} w={props.w} h={props.h} fit="cover" />
      <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: PLACE_DIM }} />
    </div>
  );
}
/** How much of the page's ground lies over the place behind it: the ending's. */
const PLACE_DIM = 0.72;

/** One of a Rest's two things: its glyph, its word and what it gives, the whole of it the control that takes it. */
function Choice(props: { readonly k: ActionKey; readonly glyph: string; readonly word: string; readonly tip: { readonly title: string; readonly line: string }; readonly claim: Readonly<Record<string, string>>; readonly children?: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.k} tip={tip} moveOn={props.glyph} control={`rest-${props.glyph}`} style={{ width: 196, height: 196, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, textTransform: "none", background: "var(--game-iron)", color: "var(--paper)", border: "var(--stroke) solid var(--game-iron-edge)" }}>
      <Glyph name={props.glyph} size={72} />
      <span className="display" style={{ fontSize: "var(--fs-xl)" }}>
        {props.word}
      </span>
      <span {...props.claim} className="display" style={{ fontSize: "var(--fs-lg)", minHeight: "1.2em" }}>
        {props.children}
      </span>
    </ActionButton>
  );
}

// ---- after a fight: the reward, and the offer beside it ----------------------------------------------------------------------

/**
 * The stash's two people (packet 7, the home under the oldest rail): Wheels with her cart left of the middle, Velvet
 * sitting on the iron rail right of it, each by the look's final in its pose, and who it is when pointed at (T7 r2,
 * first-timer 4: at the first offer nobody on the screen was named, and Velvet read as the one offering, with nothing to
 * say she sells the dark gods' gifts). Velvet's shadow lies on the flags bigger than she is (story 7.5; packet 5,
 * `velvet-shadow`). `at` is the share of the page's width the person stands at.
 */
const HOME_PEOPLE = [
  { id: "mentor", pose: "idle", at: 0.25, who: "She runs the cart.", shadow: false, shows: 0.66 },
  { id: "villain", pose: "sit", at: 0.75, who: "She sells the dark gods' gifts, to anybody.", shadow: true, shows: 0.8 },
] as const;

/**
 * A figure final's canvas, width for height (the look stands each figure at the foot of a canvas a little narrower than
 * tall, the room over its head left empty); each person's `shows` is the share of its canvas's height, from the foot,
 * that holds the figure, read off the look's finals (char.mentor.idle, char.villain.sit; 2026-12-20).
 */
const PERSON_CANVAS = { aspect: 0.85 } as const;

/** The parts offered at home: each a little narrower than the shell's three, so the people above them stand taller. */
const HOME_PART_W = 260;
/** What the parts and Leave take at the foot of the home's body: a part's picture, name and words, the gap, Leave. */
const HOME_PARTS_H = 340;
/** How far the people's feet stand behind the parts' top edge, so they stand behind the stash, not over it. */
const HOME_FEET_IN = 18;

/** A person of the stash, standing on its ground: named when pointed at, never a control. */
function HomePerson(props: { readonly id: string; readonly pose: string; readonly who: string; readonly shadow: boolean; readonly shows: number; readonly box: CSSProperties; readonly w: number; readonly h: number }) {
  const name = story.cast.find((c) => c.id === props.id)?.name ?? props.id;
  // Not focusable: a picture, never a control (dress is never drawn as one).
  const tip = useTip({ title: name, line: props.who }, { focusable: false });
  const key = `char/${props.id}/${props.pose}`;
  const canvasH = Math.round(props.h / props.shows);
  const figure = (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, bottom: 0, width: props.w, height: canvasH }}>
        <Art artKey={key} w={props.w} h={canvasH} fit="contain" style={{ objectPosition: "50% 100%" }} />
      </div>
    </div>
  );
  return (
    <div {...tip} data-person={props.id} style={{ position: "absolute", width: props.w, height: props.h, pointerEvents: "auto", ...props.box }}>
      {props.shadow && (
        // Her shadow, thrown up the wall behind her by the low light: her own figure, black, half again her size.
        <div aria-hidden="true" data-shadow-of={props.id} style={{ position: "absolute", inset: 0, transformOrigin: "50% 100%", transform: "translateX(-26%) scale(1.6) skewX(10deg)", filter: "brightness(0) blur(2px)", opacity: 0.75, pointerEvents: "none" }}>
          {figure}
        </div>
      )}
      {figure}
    </div>
  );
}

/**
 * The opening stash under the oldest rail, Act 1's home (`ART.home`; `compose:home`; packet 7): the look's plate under
 * the bar, Wheels with her cart and Velvet on her rail standing over the parts, their feet at `feet`; the parts, Leave
 * and the offer stand on it. A picture, never a control.
 */
export function Home(props: { readonly rect: Rect; readonly feet: number }) {
  const r = props.rect;
  const h = Math.round(Math.max(0, props.feet - PAD / 2));
  return (
    <div data-region="home" aria-hidden="true" style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, overflow: "hidden", pointerEvents: "none" }}>
      <Art artKey={ART.home} w={r.w} h={r.h} fit="cover" />
      {h >= 40 &&
        HOME_PEOPLE.map((p) => {
          const w = Math.round((h / p.shows) * PERSON_CANVAS.aspect);
          const left = Math.round(Math.min(Math.max(PAD, r.w * p.at - w / 2), r.w - PAD - w));
          return <HomePerson key={p.id} id={p.id} pose={p.pose} who={p.who} shadow={p.shadow} shows={p.shows} w={w} h={h} box={{ top: props.feet - h, left }} />;
        })}
    </div>
  );
}

function Reward(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const take = (card: string) => legal.find((l) => l.action.t === "takeCard" && l.action.card === card)?.key ?? null;
  const keep = (relic: string) => legal.find((l) => l.action.t === "takeRelic" && l.action.relic === relic)?.key ?? null;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const relics = choice !== null && choice.choice !== "card" ? choice.options : [];
  const band = bandOf(o, m.answer ?? null);
  const body = under(props, band === undefined ? {} : { bottom: band });
  // The run's opening stash is drawn at home: the stash under the rail with its two people (`Home`).
  const home = o?.screen.view === "reward" && o.screen.opening === true && relics.length > 0;
  const { w, h } = props.box.size;
  const partW = home ? Math.min(HOME_PART_W, offerWidth(relics.length)) : offerWidth(relics.length);
  return (
    <>
      {home ? <Home rect={{ x: 0, y: BAR_H, w, h: h - BAR_H }} feet={Math.max(0, body.y + body.h - HOME_PARTS_H + HOME_FEET_IN - BAR_H)} /> : <PlaceBehind act={o?.run.act ?? 1} w={w} h={h} region="reward" />}
      <Bar {...props} />
      {/* At home the body lets a pointer through to Wheels and Velvet behind it, and its own controls take theirs (T7 r6,
          looker-rules 4: a hover at their middles reached the reward's region, and "She runs the cart" never opened). */}
      <Body region="reward" rect={body} {...(home ? { style: { justifyContent: "flex-end", pointerEvents: "none" } } : {})}>
        <div style={{ display: "contents", pointerEvents: "auto" }}>
        {/* The fight just won, the coin it paid and the most health the gods took for a debt left unpaid, on each reward
            page it pays (T7 r2, first-timer 12; T7 r5 p1, first-timer 1 and 11, looker-screen 10: a hard fight's part page
            had no heading, and the cut was said only to a screen reader). */}
        {!home && m.won != null && <FightWon coin={m.won} cut={m.cut ?? null} />}
        {!home && m.won != null && m.told != null && <ToldLine text={m.told} />}
        {choice?.choice === "card" && <Offered zone={ZONE.reward} cards={choice.options.map((f, i) => ({ face: f, key: take(f.card), uid: 1000 + i }))} />}
        {/* A Stash met on the map is titled so: after a fight on a one-way road it read as the fight's reward (the first-timer's found 13). */}
        {choice?.choice === "prizeRelic" && !home && (
          // Its word alone: the map key's stash glyph is a cross, which at a page's head read as a close (T7 r2,
          // looker-rules 15, looker-screen 11, first-timer 12).
          <h2 data-region="stash-title" className="display" style={{ fontSize: "var(--fs-xl)" }}>
            {STASH_WORD}
          </h2>
        )}
        {/* A part offered (a hard fight's, a boss's, a Stash's two): its picture, name and what it does, the button that takes it. */}
        {relics.length > 0 && (
          <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
            {relics.map((r) => (
              <ThingOffer key={r.relic} thing={{ picture: ART.part(r.relic), name: r.name, text: r.text }} actionKey={keep(r.relic)} width={partW} take={{ title: `Take ${r.name}`, line: "It works for the rest of the run." }} moveOn="relic" />
            ))}
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "takeCard" || l.action.t === "takeRelic"} moveOn={(l) => (l.action.t === "skipCard" ? "skip" : l.action.t === "leaveRelic" ? "leave" : undefined)} />
        </div>
      </Body>
      <BandOffer {...props} o={o} />
    </>
  );
}

/** What she said as the fight closed (the case's `told`, slice.tsx `toldOf`), under "Fight won", as a line of hers. */
export function ToldLine(props: { readonly text: string }) {
  return (
    <div data-told style={{ position: "relative" }}>
      <Captions lines={[{ by: game.words?.hero ?? "Scuff", text: props.text }]} words="story" />
    </div>
  );
}

/** "Fight won", the coin it paid, and the most health the gods took for each debt it left unpaid, with what that is. */
export function FightWon(props: { readonly coin: number; readonly cut: number | null; readonly phone?: boolean }) {
  const cutTip = useTip({ title: `${props.cut ?? 0} most health`, line: `The gods took ${props.cut ?? 0} of your most health for the debt you left unpaid. ${CUT_WORDS}` }, { focusable: false, page: "t:most-health" });
  const glyph = props.phone === true ? 20 : 24;
  return (
    <h2 data-region="won" className="display" style={{ display: "inline-flex", alignItems: "center", gap: props.phone === true ? 8 : 10, fontSize: props.phone === true ? "var(--fs-lg)" : "var(--fs-xl)", ...(props.phone === true ? { margin: 0, flexShrink: 0 } : {}) }}>
      Fight won
      {props.coin > 0 && (
        <span role="img" aria-label={`${props.coin} coin`} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <Glyph name="gold" size={glyph} />+{props.coin}
        </span>
      )}
      {props.cut !== null && props.cut > 0 && (
        <span {...cutTip} data-won-cut={props.cut} role="img" aria-label={`${props.cut} most health lost`} style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--game-uv, var(--hot))" }}>
          <Glyph name="health" size={glyph} />-{props.cut}
        </span>
      )}
    </h2>
  );
}

// ---- Wheels's cart: the Shop ------------------------------------------------------------------------------------------------

/**
 * Whether taking a card out leaves nothing here the player can pay for, so the visit ends with it (core run/fence.ts
 * `leaveIfOneWay`: on a map, and on a lead board that goes straight on). The removal says so before it is pressed (ask
 * beast T5-shop-remove-ends: the visit ended with no word, the player meaning to buy after).
 */
export function removalEnds(f: FenceView, gold: number): boolean {
  if (f.removalUsed || !(onMap(game) || game.content.oneWay === "on")) return false;
  const left = gold - f.removalPrice;
  return !f.cards.some((c) => !c.sold && c.price <= left) && !f.relics.some((r) => !r.sold && r.price <= left);
}

/** The most cards for sale in a row of the page's width `w`, each `SHOP_CARD` wide with its gap. */
export const shopRow = (w: number): number => Math.max(1, Math.floor((w + 12) / (SHOP_CARD.w + 12)));

/**
 * The cards and parts the cart sells, each with its price, and a card of the deck taken out for coin; Leave goes on. The
 * cart sells more cards than a fight offers (LN538: seven), so they stand in a row of their own across the page, the
 * parts in a row under them, and the deck taken out from scrolls in the room left (the removal stays a row of the deck
 * until core makes it a step of its own, ask T7-removal-back; LN539).
 */
function Shop(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const buy = (card: string) => legal.find((l) => l.action.t === "buyCard" && l.action.card === card)?.key ?? null;
  const buyPart = (relic: string) => legal.find((l) => l.action.t === "buyRelic" && l.action.relic === relic)?.key ?? null;
  const removes = legal.filter((l) => l.action.t === "removeCard");
  const remove = (uid: number) => removes.find((l) => l.action.t === "removeCard" && l.action.card === uid)?.key ?? null;
  const f = o?.screen.view === "fence" ? o.screen : null;
  const r = under(props);
  // The deck taken out from scrolls in the room the cards for sale (one row or more), the parts, its price and Leave
  // leave it, and the line that says a removal ends the visit where it does.
  const ends = o !== null && f !== null && !f.removalUsed && removalEnds(f, o.run.gold);
  const rows = f === null ? 1 : Math.max(1, Math.ceil(f.cards.length / shopRow(r.w)));
  const parts = f !== null && f.relics.length > 0 ? PART_ROW_H + GAP : 0;
  const deckH = Math.max(SMALL.h + 16, r.h - 12 - rows * (SHOP_CARD.h + 30) - (rows - 1) * 12 - GAP - parts - 30 - 6 - GAP - 48 - (ends ? ENDS_H : 0));
  return (
    <>
      <PlaceBehind act={o?.run.act ?? 1} w={props.box.size.w} h={props.box.size.h} region="fence" />
      <Bar {...props} />
      <Body region="fence" rect={r} style={{ justifyContent: "flex-start", paddingTop: 12, gap: GAP }}>
        {o !== null && f !== null && <Offered zone={ZONE.shop} size={SHOP_CARD} width={shopRow(r.w) * (SHOP_CARD.w + 12) - 12} cards={f.cards.map((c, i) => ({ face: c.card, key: c.sold ? null : buy(c.card.card), uid: 2000 + i, price: c.price, sold: c.sold }))} />}
        {o !== null && f !== null && f.relics.length > 0 && (
          <div data-region="parts-for-sale" className="row" style={{ gap: 10, alignItems: "stretch", justifyContent: "center", flexWrap: "wrap" }}>
            {f.relics.map((p) => (
              <PartForSale key={p.relic} relic={p.relic} name={p.name} text={p.text} price={p.price} k={p.sold ? null : buyPart(p.relic)} sold={p.sold} />
            ))}
          </div>
        )}
        {/* A card of the deck taken out for coin: the deck drawn small, each card the button that removes it. */}
        {o !== null && f !== null && !f.removalUsed && (
          <div className="col" style={{ alignItems: "center", gap: 6 }}>
            <RemovalPrice n={f.removalPrice} ends={ends} on={removes.map((l) => l.key)} />
            <RemovalRow room={deckH} cards={o.run.deck.map((c) => ({ face: c, key: remove(c.uid), uid: c.uid }))} />
          </div>
        )}
        <Actions legal={legal} except={(l) => l.action.t === "buyCard" || l.action.t === "buyRelic" || l.action.t === "removeCard"} moveOn={(l) => (l.action.t === "leaveFence" ? "leave" : undefined)} />
      </Body>
    </>
  );
}

/**
 * The deck a card is taken out of, in `room` px: whole rows of it, never a row cut mid-card, and where it holds more rows
 * than show, the shell's strip under it says so and scrolls on (T7 r5 p1, looker-screen 1: at 1024 by 768 and 1280 by 720
 * the second row was cut mid-card by the row's box, Brace, Boneless and the rest losing their words, and nothing said the
 * row scrolls). The removal waits on ask T7-removal-back to show the deck only when it is asked for (LN539).
 */
function RemovalRow(props: { readonly room: number; readonly cards: readonly OfferedCard[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const h = removalRowH(props.room, props.cards.length, SMALL_ROW);
  return (
    <div className="col" style={{ alignItems: "center", gap: 0 }}>
      <div ref={ref} data-region="remove-row" style={{ maxHeight: h, overflowY: "auto", overflowX: "hidden" }}>
        <Offered zone={ZONE.remove} size={SMALL} width={SMALL_ROW} cards={props.cards} />
      </div>
      <ScrollMore list={ref} name="remove-row" />
    </div>
  );
}

/** A row of the removal's deck: a small card and the wrap's gap under it. */
const REMOVE_STEP = SMALL.h + 12;
/** The shell's scroll strip under a list that holds more (ScrollMore's STRIP). */
const STRIP_H = 44;

/**
 * The removal row's height in `room`: as many whole rows of `n` cards (`width` px a row) as the room holds, less the
 * scroll strip's room where the deck holds more rows than that.
 */
export function removalRowH(room: number, n: number, width: number): number {
  const perRow = Math.max(1, Math.floor((width + 12) / (SMALL.w + 12)));
  const rows = Math.max(1, Math.ceil(n / perRow));
  const fit = (r: number) => Math.max(1, Math.floor((r + 12) / REMOVE_STEP));
  const shown = fit(room) >= rows ? rows : fit(room - STRIP_H);
  return shown * REMOVE_STEP - 12;
}

/** The room between the Shop's rows, and a row of parts for sale. */
const GAP = 14;
const PART_ROW_H = 64;

/** The room "Ends your visit" takes under a removal's price. */
const ENDS_H = 24;

/** A part for sale's tile: its width, and the room its name has beside its picture (168 less padding, picture and gap). */
export const PART_TILE = { w: 168, text: 168 - 20 - 48 - 8 } as const;
/**
 * The widest a capital of the display face runs, in ems with its tracking: Arial Narrow's about 0.58 (the cut name's
 * eight letters filled 92 px at 20), the Arial it falls back to about 0.72.
 */
export const DISPLAY_EM = 0.74;
/** A part's name at its size in the tile, in px. */
const PART_NAME_PX = 16;

/**
 * A part's name size in its tile: its longest word whole on one line (T7 r1 p1 fixer, 2026-12-15; L140, the lookers'
 * found 3 and 1: PATCHWORK DECK read "PATCHWOR" at the cart, a word too long for the tile cut at its edge).
 */
export function partNamePx(name: string): number {
  const longest = Math.max(1, ...name.split(/\s+/).map((x) => x.length));
  return Math.min(PART_NAME_PX, Math.floor(PART_TILE.text / (longest * DISPLAY_EM)));
}

/** A part for sale: its picture, name and price, the button that buys it; what it does when pointed at. */
function PartForSale(props: { readonly relic: string; readonly name: string; readonly text: string; readonly price: number; readonly k: ActionKey | null; readonly sold?: boolean }) {
  const tip = useTip({ title: `${props.name}: ${props.price} coin`, line: props.text });
  // A part bought is gone from the cart, its place kept (T7 r5 p1, first-timer 5).
  if (props.sold === true) return <span data-sold="" aria-hidden="true" style={{ width: PART_TILE.w, minHeight: 60, boxSizing: "border-box", border: "var(--stroke-base) dashed var(--line)", borderRadius: 6, opacity: 0.5 }} />;
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={{ "data-part": props.relic }} style={{ width: PART_TILE.w, display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", textTransform: "none", textAlign: "left", whiteSpace: "normal" }}>
      <span aria-hidden="true" style={{ width: 48, height: 48, flex: "none" }}>
        <Art artKey={ART.part(props.relic)} w={48} h={48} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
        <span className="display" data-part-name="" style={{ fontSize: partNamePx(props.name), lineHeight: 1.1 }}>
          {props.name}
        </span>{" "}
        <Price n={props.price} on={props.k} />
      </span>
    </ActionButton>
  );
}

/** What a removal costs: the coin and the number, and, where it leaves nothing to pay for, that it ends the visit. */
function RemovalPrice(props: { readonly n: number; readonly ends: boolean; readonly on: readonly ActionKey[] }) {
  // With too little coin it says so, not to pick a card (T7 r2, first-timer 12: at 64 coin it said "Pick a card" and no card took it).
  const tip = useTip({ title: `Remove a card: ${props.n} coin`, line: props.on.length === 0 ? `You need ${props.n} coin to take a card out.` : props.ends ? "Pick a card of your deck to take it out. Then nothing here is left that you can pay for, so your visit ends." : "Pick a card of your deck to take it out." });
  const claim = props.on.length === 0 ? {} : saysAttrs({ what: "costs", of: VALUE.gold, n: props.n, on: props.on.map((k) => k as string) });
  return (
    <span className="col" style={{ alignItems: "center", gap: 2 }}>
      <span {...tip} {...claim} role="img" aria-label={`Remove a card for ${props.n} coin`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-lg)" }}>
        <Glyph name="junk" size={22} />
        <Glyph name="gold" size={22} />
        <span>{props.n}</span>
      </span>
      {props.ends && <span data-removal-ends="true">Ends your visit</span>}
    </span>
  );
}

// ---- the fix (the template's Study) -----------------------------------------------------------------------------------------

function Fix(props: Props) {
  const m = props.model;
  const o = pageObs(m);
  const legal = m.legal;
  const up = (uid: number) => legal.find((l) => l.action.t === "upgrade" && l.action.card === uid)?.key ?? null;
  const back = o?.screen.view === "study" && o.screen.back === true;
  const finish = legal.find((l) => l.action.t === "finishStudy");
  return (
    <>
      <PlaceBehind act={o?.run.act ?? 1} w={props.box.size.w} h={props.box.size.h} region="study" />
      <Bar {...props} />
      <Body region="study" rect={under(props)}>
        {o?.screen.view === "study" && <Offered zone={ZONE.fix} size={o.screen.upgrades.length > 5 ? SMALL : CARD} width={o.screen.upgrades.length > 5 ? SMALL_ROW : undefined} cards={o.screen.upgrades.map((c) => ({ face: c, key: up(c.uid), uid: c.uid, tip: fixWords(o.run.deck.find((d) => d.uid === c.uid) ?? null, c) }))} />}
        {/* While no card is fixed at a stop of one thing or another, finishing goes back to its choices (StudyView.back). */}
        <Actions legal={legal} except={(l) => l.action.t === "upgrade" || (back && l.action.t === "finishStudy")} moveOn={(l) => (l.action.t === "finishStudy" ? "done" : undefined)} />
        {back && finish !== undefined && (
          <ActionButton actionKey={finish.key} moveOn="back" style={{ textTransform: "none" }}>
            Back
          </ActionButton>
        )}
      </Body>
    </>
  );
}

/**
 * A fix's words: what the upgrade changes, its cost and its words as they are now and as they become. T7 r5 p1
 * (first-timer 12): the Fix page drew the upgraded faces alone, and its tip said only "UPGRADE KICK TURN", so Long Rail+
 * read as Long Rail but for its cost, with nothing to say what changed.
 */
export function fixWords(was: Pick<CardFaceView, "name" | "cost" | "text"> | null, now: Pick<CardFaceView, "name" | "cost" | "text">): { readonly title: string; readonly line: string } {
  const title = `Fix ${was?.name ?? now.name}`;
  if (was === null) return { title, line: `It becomes ${now.name}: ${now.text}` };
  const cost = was.cost !== now.cost && was.cost !== null && now.cost !== null ? `It costs ${now.cost} energy, not ${was.cost}.` : "";
  const words = was.text !== now.text ? `Now: ${now.text} Before: ${was.text}` : "";
  return { title, line: [cost, words].filter((x) => x !== "").join(" ") || `It becomes ${now.name}.` };
}

// ---- the end of the run -----------------------------------------------------------------------------------------------------

/** A Stash's word, the page key's (the bible's `page/key/stash`). */
const STASH_WORD = story.strings?.find((x) => x.path === "page/key/stash")?.text ?? "Stash";

/**
 * What is said over a run lost in an act (the bible's `loss/act-<n>`, story 8.6: one picture an act, Act 3's with an
 * Attendant's line and Act 4's with the gods', then Wheels picking up the zine with no words), with who says it; null
 * for an act whose loss the story tells with no words (LN555; ask T2-client-pins: the cut `loss/line` is no more).
 */
export function lossLine(act: number): { readonly by: string; readonly text: string } | null {
  const text = story.strings?.find((x) => x.path === `loss/act-${act}`)?.text;
  if (text === undefined) return null;
  return { by: LOSS_BY[act] ?? GODS_SAY, text };
}

/**
 * Where a lost run fell, in a line: the act by its number and name, and which of the act's fights she fell in, counted by
 * the fights she stood on there (the map's stops taken whose kind is a fight). Null with no map. T7 r6 (looker-screen 7,
 * first-timer 6): a run lost in Act 1 or 2 ended on "You lost" and TITLE alone, no word of how far she got.
 */
export function lossWhere(o: Pick<Observation, "run"> | null): string | null {
  const map = o?.run.map;
  if (o === null || map === undefined) return null;
  const glyphs = mapGlyphs(game);
  const fights = map.stops.filter((x) => x.been === "taken" && ["fight", "hard", "boss"].includes(glyphs[x.kind] ?? "")).length;
  const act = o.run.act;
  const name = game.content.acts.find((a) => a.act === act)?.name;
  const where = name === undefined ? `Act ${act}` : `Act ${act}, ${name}`;
  return fights > 0 ? `${where}. She fell in fight ${fights}.` : `${where}.`;
}

/** Who says each act's loss line, by the story's table (synthesis 8.6): an Attendant in Act 3, the dark gods in Act 4. */
const GODS_SAY = ((n: string) => `${n.charAt(0).toUpperCase()}${n.slice(1)}`)(story.cast.find((c) => c.id === "sellers")?.name ?? "the dark gods");
const LOSS_BY: Readonly<Record<number, string>> = { 3: (game.content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)["attendant"]?.name ?? "Attendant", 4: GODS_SAY };

/**
 * The end of the run: the act's own place behind it, darkened under the words, and on a loss the line the story keeps
 * for that act (T7 r1 p1 fixer, 2026-12-15; the lookers' found 8 and 16: a bare "You lost" on slate). A won run's
 * pictures, the ending its last act chose, play over it first (`overPictures`). The title and new-run pages are the
 * shell's (ask T7-front-pages).
 */
function Ending(props: Props) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const act = o?.run.act ?? 1;
  const said = won ? null : lossLine(act);
  // A Last Park win names the ending it played (the bible's title: "Free and Clear", "Down at Last").
  const ending = won ? (props.model.ending ?? null) : null;
  const named = ending === null ? null : (story.scenes.find((x) => x.key === ending)?.title ?? null);
  const { w, h } = props.box.size;
  // While the ending's pictures play over it, the page under the panel draws its place alone: its words are said once
  // the last picture is gone on from (T7 r5 p1: the secret ending's first picture counted "You won Free and Clear TITLE"
  // under the panel, 21 words over the ending's 20).
  const playing = props.model.scene < overPictures(props.model).length;
  return (
    <Body region="ending" rect={{ x: 0, y: 0, w, h }}>
      <div data-region="ending-picture" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
        <Art artKey={ART.plate(act)} w={w} h={h} fit="cover" />
        {/* The page's own ground laid over it, so its words read as they did on the bare page. */}
        <div style={{ position: "absolute", inset: 0, background: "var(--back)", opacity: 0.72 }} />
      </div>
      {!playing && <EndingWords {...props} won={won} named={named} ending={ending} said={said} act={act} />}
    </Body>
  );
}

/** The ending's one press to the next run, won or lost; ui/Again.tsx says the difficulty after it. */
export const AGAIN_WORDS = "Drop in again";

/** The ending page's own words: won or lost, the ending's name, the act's loss line, and the way to the title. */
function EndingWords(props: Props & { readonly won: boolean; readonly named: string | null; readonly ending: EndingKey | null; readonly said: { readonly by: string; readonly text: string } | null; readonly act: number }) {
  const { won, named, ending, said, act } = props;
  return (
    <>
      <h1 style={{ position: "relative", fontSize: "var(--fs-title)" }}>{won ? "You won" : "You lost"}</h1>
      {named !== null && (
        <p data-ending={ending} className="display" style={{ position: "relative", margin: 0, fontSize: "var(--fs-xl)", color: "var(--game-brass, var(--hot))" }}>
          {named}
        </p>
      )}
      {!won && <LossPicture act={act} w={Math.min(560, Math.round(props.box.size.w * 0.46))} where={lossWhere(pageObs(props.model))} />}
      {said !== null && (
        <div data-loss-act={act} style={{ position: "relative" }}>
          <Captions lines={[{ by: said.by, text: said.text }]} words="story" />
        </div>
      )}
      <div className="row" style={{ position: "relative", gap: props.box.form === "phone" ? 10 : 16, justifyContent: "center" }}>
        <AgainButton label={AGAIN_WORDS} difficulty={pageObs(props.model)?.run.difficulty ?? "hard"} send={props.send} />
        <ChooseButton send={props.send} />
        <TipButton words={{ title: "Title", line: "Back to the title." }} data-control="to-title" data-move-on="title" onClick={() => props.send({ kind: "title" })} style={QUIET}>
          TITLE
        </TipButton>
      </div>
    </>
  );
}

/**
 * A lost run's picture: the act's place where she fell, framed as a picture of the run's (story 8.6: one picture an act),
 * and under it where she fell (`lossWhere`).
 */
export function LossPicture(props: { readonly act: number; readonly w: number; readonly where: string | null }) {
  const h = Math.round((props.w * 9) / 16);
  return (
    <figure data-region="loss-picture" style={{ position: "relative", margin: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div aria-hidden="true" style={{ width: props.w, height: h, overflow: "hidden", border: "2px solid var(--line)", boxShadow: "0 10px 30px var(--shadow)" }}>
        <Art artKey={ART.plate(props.act)} w={props.w} h={h} fit="cover" />
      </div>
      {props.where !== null && (
        <figcaption data-loss-where style={{ fontSize: "var(--fs-md)", color: "var(--game-pearl)" }}>
          {props.where}
        </figcaption>
      )}
    </figure>
  );
}

/** The deck drawer: every card she owns, each showing its upgrades when its explanation is held (LN528). */
function Deck(props: Props) {
  const o = props.model.obs;
  return (
    <div className="row" data-zone={ZONE.deck} style={{ gap: 6, marginTop: 8, position: "relative" }}>
      {(o?.run.deck ?? []).map((c) => (
        <DeckCard key={c.uid} card={c} />
      ))}
    </div>
  );
}

/** A card of the deck drawer: its words on a hover, and held by a right click or a finger with its upgrades (the shell's). */
function DeckCard(props: { readonly card: CardFaceView & { readonly uid: number } }) {
  return (
    <span style={{ display: "inline-block" }}>
      <Card face={faceOf(props.card)} w={104} h={146} zone={ZONE.deck} kindWord={false} pick />
    </span>
  );
}

// ---- what stands over a page --------------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map(pictureOf));
}

/** The pictures of a run's ending (core's over view's `ending`: the last act's, on a run won), or none. */
export function endingPictures(o: Observation | null): readonly ScenePicture[] {
  const s = o?.screen;
  return s?.view === "over" ? (s.ending ?? []).map(pictureOf) : [];
}

/**
 * Every picture played over the page now, in order: a seam between acts the step just played (slice.tsx `seamOf`), the
 * scenes the map plays, and a won run's ending (T7 r2, looker-rules 1 and 12: the seams and the ending were placed or
 * placeable and none was drawn).
 */
export function overPictures(m: Pick<Model, "obs" | "shown" | "seam" | "ending">): readonly ScenePicture[] {
  const o = pageObs(m);
  // A Last Park win plays its own ending (slice.tsx `endingOf`); Act 4 names none in core.
  const told = storyEnding(o, m.ending ?? null);
  return [...(m.seam ?? []), ...scenePictures(o), ...(told.length > 0 ? told : endingPictures(o))];
}

/**
 * A run won in the Last Park: the story's ending its last step chose (slice.tsx `endingOf`: the secret one for Skate with
 * her, LN622; else Down at Last), then the zine's last page, over the ending page: core's over
 * view carries neither (T7 r5 p1, looker-rules 4, looker-screen 2: "YOU WON" alone).
 */
export function storyEnding(o: Observation | null, ending: EndingKey | null): readonly ScenePicture[] {
  if (ending === null || o?.screen.view !== "over" || o.screen.result !== "won") return [];
  return [...bibleScene(ending), ...bibleScene("a4-page")];
}

/** The room under the bar a panel over the page stands in. */
const overRect = (props: Props): Rect => ({ x: PAD, y: BAR_H + PAD, w: props.box.size.w - 2 * PAD, h: props.box.size.h - BAR_H - 2 * PAD });

/**
 * A scene the run plays as it comes to a row of its map, over the page the step left, one picture at a time; CONTINUE
 * goes on, and after the last the page is the player's. The core keeps the scene until the player's next action, so a
 * save taken on it opens on it again.
 */
function SceneOver(props: Props) {
  const m = props.model;
  const pictures = overPictures(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  return <ScenePanel at={{ rect: overRect(props), radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

/**
 * A rest the run went straight on from into a fight (slice.tsx `healedBefore`): over the fight it came to, what the rest
 * healed, until it is pressed, so the stop she chose is seen to happen before the fight (ask beast T7-rest-seen). A rest
 * taken on the map is seen in the run bar instead, and the map stays the page.
 */
function RestedOver(props: Props) {
  const heal = props.model.rest?.heal ?? 0;
  const rect = overRect(props);
  const tip = useTip({ title: "Go on", line: `You rested and healed ${heal}. Go on to what comes next.` });
  return (
    <UiButton control="go-on" attrs={{ "data-move-on": "rested" }} tip={tip} label={`You rest and heal ${heal}. Go on`} onClick={() => props.send({ kind: "local", msg: { t: "restSeen" } })} style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, background: "var(--back)", color: "var(--on-back)", border: "none", zIndex: "var(--z-dialog)" }}>
      <span data-region="rested" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 12, fontSize: "var(--fs-title)" }}>
        <Glyph name="rest" size={64} />
        <span>+{heal}</span>
      </span>
      <span style={{ fontSize: "var(--fs-lg)" }}>You rest. Go on.</span>
    </UiButton>
  );
}

/**
 * Where the model says the page is: the presented observation's screen. A page of the map where she must first rest or
 * fix (a Rest's choice: its legal acts are `offDuty`) is the Rest's own page.
 */
export function route(m: Model): Route {
  const v = pageObs(m)?.screen.view;
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      return m.legal.some((l) => l.action.t === "offDuty") ? { view: "rest" } : { view: "run" };
  }
}

/**
 * A view laid out by form (shape.tsx `PhonePages`; LN4011 to LN4014): on a phone box the phone's page where
 * phone/pages.tsx gives one, else the desk's, which must then fit the phone's box.
 */
export function byForm(name: keyof PhonePages, desk: View<Shape>, pages: PhonePages = PHONE_PAGES): View<Shape> {
  const Phone = pages[name] as ComponentType<Props> | undefined;
  if (Phone === undefined) return desk;
  const Desk = desk as ComponentType<Props>;
  return function Formed(props: Props) {
    return props.box.form === "phone" ? <Phone {...props} /> : <Desk {...props} />;
  };
}

/** The fight by form: phone/fight.tsx's on a phone box, the desk's elsewhere. */
function FormedFight(props: Props) {
  return props.box.form === "phone" ? <PhoneFight {...props} /> : <Fight {...props} />;
}

/** The pages. This game dresses none (dress.tsx `DRESS` null, decision 8): `dress` is the client's switch, read by none here. */
export function viewsOf(_dress: Dress | null, pages: PhonePages = PHONE_PAGES): Views<Shape> {
  return {
    run: byForm("run", Run, pages),
    layer: layerOf,
    fight: PhoneFight === Fight ? Fight : FormedFight,
    reward: byForm("reward", Reward, pages),
    rest: byForm("rest", RestStop, pages),
    services: { fence: byForm("fence", Shop, pages), study: byForm("study", Fix, pages) },
    ending: byForm("ending", Ending, pages),
    drawers: { deck: byForm("deck", Deck, pages), map: byForm("map", MapDrawer, pages) },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1);
    // a rest the run went straight on from, over the fight it came to.
    over: (m) => (m.scene < overPictures(m).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: SceneOver } : m.rest !== null && route(m).view === "fight" ? { name: "rested", view: RestedOver } : null),
    stage: (m, box) => sceneOf(m, box),
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}

export const views: Views<Shape> = viewsOf(DRESS);
