// Beast's pages (packages/shell/src/game.ts `Views`), each standing in his video's window (dress.tsx): the run on the
// Site's plan between fights (grid.tsx: what each stop is, and the plan of the floor it is drawn on, LN21 to LN23,
// B5.27), with a Rest just slept shown on it; the fight (fight.tsx, over the stage table.tsx stands); the reward (cards,
// and a trophy offered with its leave); Nan's hatch (the shop); Ruth's page (a card made better); the ending; the deck
// and plan drawers; and a scene the run plays as it comes to a row of the plan (LN40: kept from the template).
//
// Every legal action has one control on its page: each page's parts (`rewardParts`, `shopParts`, `studyParts`) give each
// action its own control, and the actions left over a plain button with its name. The words are the game's own and plain
// (docs/yard/harness/WORDS.md): prize money, not gold; a trophy, not a relic (asks T4-money-words, T4-relic-words).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, DesignBox, Legal, Rect, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, TipButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel, SceneWindow } from "../../../packages/shell/src/ui/Frame.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld, ThingOffer, offerWidth } from "../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { art, pictureReady, warmPictures } from "./art.tsx";
import { Cover } from "./cover.tsx";
import type { Dress } from "./dress.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { moreAhead } from "./behind.ts";
import { closing, speakerName } from "./dress.tsx";
import { CHALK } from "./pen.tsx";
import { DECK_LINE, Fight, LoudOver, MAP_LINE, PRIZE_LINE, RESTED_CHIP, RestedNote, fightKeys } from "./fight.tsx";
import { BehindItem, SitePlan, layerOf } from "./grid.tsx";
import type { BeastObs, GlyphName, Model, Shape } from "./shape.tsx";
import { ART, CONTROL, DROP, HERO, HERO_ART, VALUE, ZONE } from "./shape.tsx";
import { faceOf, sceneOf } from "./table.tsx";

type Props = ViewProps<Shape>;
/** A page's props with its game's dress (null: plain), as `viewsOf` hands them. */
type Dressed = Props & { readonly dress: Dress | null };

/** The run bar's own height, as the shell draws it, and the inset of a page's body in its window. */
const BAR_H = 36;
const PAD = 16;
const GAP = 12;
const CARD = { w: 152, h: 212 } as const;
/** A card's height over its width, as the shell's frame draws a hand card (120 by 170). */
const ASPECT = 170 / 120;

/** The page's observation: the one presented (a step's first, until a cut). */
const pageObs = (m: Model): Observation | null => m.shown ?? m.obs;

/** The bar's height on a page: its own, and the Route line under it when the dress draws one. */
function barHeight(dress: Dress | null, o: Observation): number {
  return BAR_H + (dress === null || dress.bar(o).progress === undefined ? 0 : PROGRESS_H);
}

/** The window a page of the run stands in: the dress's, or with no dress the page under the bar. */
function windowOf(dress: Dress | null, box: DesignBox, o: Observation | null): Rect {
  if (dress !== null) return dress.frame.window(box);
  const top = o === null ? BAR_H : barHeight(null, o);
  return { x: 0, y: top, w: box.size.w, h: box.size.h - top };
}

/** The room inside a page's window, its body's padding taken off. */
const inner = (r: Rect): { readonly w: number; readonly h: number } => ({ w: Math.max(0, r.w - 2 * PAD), h: Math.max(0, r.h - 2 * PAD) });

// ---- the bar ------------------------------------------------------------------------------------------------------------

/** The trophies he holds, in the run bar: each a small picture that says its name and what it does when pointed at. */
export function Trophies(props: { readonly o: Observation }) {
  if (props.o.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
      {props.o.run.relics.map((r) => (
        <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} />
      ))}
    </span>
  );
}

/** Opens the plan over the page (the map drawer), from any page of the run. */
export function MapButton(props: { readonly send: Props["send"] }) {
  // `valueOf` stated: left out, the prop reads as Object's own method and fails the type.
  return <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => props.send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: MAP_LINE }} />;
}

/** The run bar on a page between fights, under the video's dress: health, prize money, trophies, the deck, the hard rooms walked past, the plan. */
function Bar(props: Dressed) {
  const o = pageObs(props.model);
  if (o === null) return null;
  const hp = props.model.view?.hp ?? o.run.hp;
  const dress = props.dress;
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: barHeight(dress, o) }}
      {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
      left={<BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "At 0 the run is over." }} />}
      right={
        <>
          <BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />
          <Trophies o={o} />
          <BarItem glyph="deck" n={o.run.deck.length} valueOf={VALUE.deck} label={`Deck: ${o.run.deck.length} cards`} control={CONTROL.deck} onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: DECK_LINE }} />
          <BehindItem o={o} />
          <OwedItem o={o as BeastObs} />
          {o.run.map !== undefined && <MapButton send={props.send} />}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/**
 * A forfeit owed (a dare lost as a room cleared): its health in the bar between fights, with when it lands behind a hover.
 * Regression (the looker-screen, T7 r1 p1, 2026-12-11): a forfeit of 7 was owed across the reward, a scene and the Stores
 * with nothing on any page, and landed at the next fight's start unannounced.
 */
export function OwedItem(props: { readonly o: BeastObs }) {
  const owed = owedNow(props.o);
  // Nothing to pay (the Stunt Mat takes the one owed) is no count to stand in the bar. Regression (the looker-screen, T7
  // r6, 2026-12-12): "Forfeit owed: 0 health".
  if (owed === null || owed.n === 0) return null;
  return <BarItem glyph="forfeit" n={owed.n} valueOf={undefined} label={`Forfeit owed: ${owed.n} health`} tip={{ title: `Forfeit owed: ${owed.n} health`, line: owed.line }} />;
}

/**
 * The forfeits owed, as the dare's rules will land them at the next fight's first turn: the Stunt Mat takes the first,
 * and with no fight to come nothing is owed. Regression (the looker-rules and the first-timer, T7 r5, 2026-12-12): with
 * the Stunt Mat held the bar said "You take 7", and the won ending's bar still showed 7 owed.
 */
export function owedNow(o: BeastObs): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (owed.length === 0 || !moreAhead(game, o)) return null;
  const all = owed.reduce((a, b) => a + b, 0);
  const mat = o.run.relics.some((r) => r.relic === trophyId("stunt_mat"));
  const n = mat ? all - owed[0]! : all;
  const lost = owed.length === 1 ? "A dare was lost as the room cleared." : "Dares were lost as the room cleared.";
  if (!mat) return { n, line: `${lost} You take ${n} at the start of your next fight's first turn.` };
  return { n, line: n === 0 ? `${lost} The Stunt Mat takes it at the start of your next fight.` : `${lost} At the start of your next fight, the Stunt Mat takes the first, and you take ${n}.` };
}

/** A page's body: in its window, its parts in a column. */
function Body(props: { readonly region: string; readonly window: Rect; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const w = props.window;
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: w.x, top: w.y, width: w.w, height: w.h, padding: PAD, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: GAP, ...props.style }}>
      {props.children}
    </div>
  );
}

/** A page of the run: the bar, and its body in the window. */
function Page(props: Dressed & { readonly region: string; readonly children: (room: { readonly w: number; readonly h: number }, o: Observation) => ReactNode; readonly style?: CSSProperties }) {
  const o = pageObs(props.model);
  const win = windowOf(props.dress, props.box, o);
  return (
    <>
      <Bar {...props} />
      <Body region={props.region} window={win} {...(props.style === undefined ? {} : { style: props.style })}>
        {o !== null && props.children(inner(win), o)}
      </Body>
    </>
  );
}

// ---- the plain controls -------------------------------------------------------------------------------------------------

/** What a control that moves on says: a word or two, plain (WORDS.md rule 9). */
function nameOf(k: string): string {
  const [t] = k.split(":");
  switch (t) {
    case "skipCard":
      return "SKIP";
    case "leaveRelic":
      return "LEAVE IT";
    case "leaveFence":
      return "LEAVE";
    case "finishStudy":
      // Ruth's page makes a card better and goes on; leaving it unused is a skip (the first-timer, T7 r2: DONE read as
      // finishing).
      return "SKIP";
    default:
      return (t ?? k).toUpperCase();
  }
}

const MOVE_ON: Readonly<Record<string, string>> = { skipCard: "skip", leaveRelic: "leave", leaveFence: "leave", finishStudy: "done" };

/** The actions a page draws no part of its own for, each a button with its name. */
function Plain(props: { readonly legal: readonly Legal<Shape>[] }) {
  if (props.legal.length === 0) return null;
  return (
    <div className="row" style={{ justifyContent: "center", gap: 10, flex: "none" }}>
      {props.legal.map((l) => (
        <ActionButton key={l.key} actionKey={l.key} moveOn={MOVE_ON[l.action.t]}>
          <span data-action-label={l.key}>{nameOf(l.key)}</span>
        </ActionButton>
      ))}
    </div>
  );
}

/** The legal actions not among `drawn`, in their order. */
const leftOver = (legal: readonly Legal<Shape>[], drawn: readonly (ActionKey | null)[]): Legal<Shape>[] => legal.filter((l) => !drawn.includes(l.key));

/** The key of the legal action `is` picks, or null when none is legal now. */
function keyOf(legal: readonly Legal<Shape>[], is: (a: Legal<Shape>["action"]) => boolean): ActionKey | null {
  return legal.find((l) => is(l.action))?.key ?? null;
}

/**
 * A card's face drawn small, off the hand: a face the shell draws narrow (under 136 px) leaves its Loud number to its text
 * ("Loud 1."), so its name has the width (the speaker's chip broke "Surprise!" across two lines at 96 wide, and in Nan's
 * hatch at 128 wide "EVERYBOD / Y BACK IN" and "MEGAPHO / NE": the first-timer, T7 r1 p1, 2026-12-11). The hand keeps
 * the chip: there its Loud number is read at a glance.
 */
export const small = (f: CardFace, w: number): CardFace => (w < NARROW_FACE ? { ...f, cost: null } : f);
/** The shell's narrow face (Card.tsx `narrow`): its name steps are smaller and its chip takes a third of its title's room. */
export const NARROW_FACE = 136;
const HAND_W = 120;
/** A small face's height over its width: taller than a hand card's, so a long text keeps its room ("I Bet I Can" at 96). */
const TALL = 1.56;

/**
 * A card offered, the button that takes it. One that cannot be taken now (sold, or more than the prize money he has) is
 * drawn faded, with why behind a hover on it: a disabled button takes no hover in some browsers. Regression (the
 * first-timer, T7 r1 p1, 2026-12-11): with 22 prize money a 30 card looked like the 10 one, and a click on it did nothing
 * and said nothing.
 */
function CardButton(props: { readonly face: CardFace; readonly k: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly reason?: string; readonly under?: ReactNode }) {
  // A card won names itself once: the engine's name for the take said "Take Take Cover" (the looker-rules, T7 r5,
  // 2026-12-12). A card for sale keeps the engine's "Buy ..., for ...".
  const tip = useTip(TAKE_TIP(props.face));
  // One that cannot be taken says why and what it does on the button itself: the shell opens the innermost tooltip under
  // the pointer, and a disabled button's own is its reason alone. Regression (the looker-rules and the first-timer, T7 r6,
  // 2026-12-12): a thing he could not afford said only "Not enough prize money." and never what it does.
  const notNowTip = useTip({ title: props.face.title, line: `${props.reason ?? ""} ${props.face.text}`.trim() });
  const button = (
    <ActionButton actionKey={props.k} reason={props.reason} {...(props.zone === ZONE.reward ? { tip } : props.k === null && props.reason !== undefined ? { tip: notNowTip } : {})} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, ...(props.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      <LoudOver face={small(props.face, props.w)} w={props.w} h={props.h}>
        <Card face={small(props.face, props.w)} w={props.w} h={props.h} zone={props.zone} tips={props.w >= HAND_W} />
      </LoudOver>
      {props.under}
    </ActionButton>
  );
  return props.k === null && props.reason !== undefined ? <NotNow title={props.face.title} why={props.reason}>{button}</NotNow> : button;
}

/** A card won's tooltip: its name, what it does, and that a click takes it into the deck. */
export const TAKE_TIP = (f: Pick<CardFace, "title" | "text">): { readonly title: string; readonly line: string } => ({ title: f.title, line: `${f.text} Click to add it to your deck.` });

/**
 * A card drawn narrower than a hand card off the hand (the deck drawer, the deck in Nan's hatch): its name, picture,
 * glyph and kind, with its rules behind its hover. The rules of a card like I Bet I Can do not stand in such a face at
 * any size the shell draws (11 px, the picture cut to a quarter), so they were cut at its foot. Regression (the lookers,
 * T7 r1 p1, 2026-12-11): "...shut the door on" at 1024, and "Loud 4." lost in Nan's take-out row at 1440.
 */
function SmallFace(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly zone: string; readonly selected?: boolean; readonly onPointerDown?: (e: PointerEvent<HTMLDivElement>) => void }) {
  const tip = useTip({ title: props.face.title, line: props.face.text }, { focusable: false });
  return (
    <span {...tip} data-rules-hover="" style={{ display: "inline-block", lineHeight: 0 }}>
      <LoudOver face={small(props.face, props.w)} w={props.w} h={props.h} under>
        <Card face={{ ...small(props.face, props.w), text: "" }} w={props.w} h={props.h} zone={props.zone} kindWord={false} selected={props.selected === true} onPointerDown={props.onPointerDown} />
      </LoudOver>
    </span>
  );
}

/** Why a thing on offer cannot be taken now, behind a hover on it. */
function NotNow(props: { readonly title: string; readonly why: string; readonly children: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.why });
  return (
    <span {...tip} data-not-now="" style={{ display: "inline-flex" }}>
      {props.children}
    </span>
  );
}

/** A price in prize money: the glyph and the number. */
function Price(props: { readonly n: number }) {
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-md)" }}>
      <Glyph name="prize" size={16} />
      <span>{props.n}</span>
    </span>
  );
}

/**
 * The largest card that lays `n` cards in rows inside `w` by `h`, no wider than `most`: the width, and how many stand in a
 * row, so a deck of any size stays whole on the page and a new window size never pushes a control off it.
 */
export function fitCards(n: number, w: number, h: number, most: number, gap = 8, aspect = ASPECT): { readonly w: number; readonly h: number; readonly perRow: number } {
  for (let cw = most; cw > 40; cw -= 4) {
    const ch = Math.round(cw * (cw < HAND_W ? TALL : aspect));
    const perRow = Math.max(1, Math.floor((w + gap) / (cw + gap)));
    const rows = Math.ceil(n / perRow);
    if (rows * ch + (rows - 1) * gap <= h) return { w: cw, h: ch, perRow };
  }
  const perRow = Math.max(1, Math.floor((w + gap) / (40 + gap)));
  return { w: 40, h: Math.round(40 * TALL), perRow };
}

/** Cards laid in rows of a fixed count, each the control `k` gives it. */
function CardRows(props: { readonly cards: readonly Offered[]; readonly o: Observation | null; readonly zone: string; readonly size: { readonly w: number; readonly h: number; readonly perRow: number } }) {
  const { w, h, perRow } = props.size;
  return (
    <div className="row" data-zone={props.zone} data-glide="" style={{ justifyContent: "center", gap: 8, width: Math.min(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
      {props.cards.map((c) => (
        <CardButton key={c.uid} face={faceOf(c.card, c.uid, props.o)} k={c.k} zone={props.zone} w={w} h={h} />
      ))}
    </div>
  );
}

// ---- the run on the plan ------------------------------------------------------------------------------------------------

/** The plan of the floor (grid.tsx `SitePlan`) at the size it is given; `open`, its rooms open now are the page's controls. */
function Plan(props: { readonly model: Model; readonly w: number; readonly h: number; readonly open: boolean; readonly legend?: boolean }) {
  const layer = layerOf(props.model);
  if (layer.map === undefined) return null;
  const act = pageObs(props.model)?.run.act ?? 1;
  const open = props.open ? Object.fromEntries(layer.open.map((x) => [x.place.id, x.key] as const)) : {};
  return <SitePlan map={layer.map} open={open} w={props.w} h={props.h} act={act} fighting={pageObs(props.model)?.screen.view === "encounter"} {...(props.legend === undefined ? {} : { legend: props.legend })} />;
}

/**
 * The wall the plan is pinned to (packet section 4, the kept run screen `4-the-run`): the Deep Cells' hall, and him at
 * its foot, behind the sheet where the sheet leaves no room. A picture only: it takes no pointer and says nothing. The
 * plan on bare ground read 3% strong colour against the kept style's run screen's 28% (art.screens, the integrator,
 * 2026-12-11).
 */
function Wall(props: { readonly w: number; readonly h: number; readonly radius: number }) {
  const him = Math.round(props.h * 0.46);
  return (
    <div aria-hidden="true" data-region="wall" style={{ position: "absolute", inset: 0, zIndex: -1, overflow: "hidden", borderRadius: props.radius, pointerEvents: "none" }}>
      <Art artKey={ART.hall} w={props.w} h={props.h} fit="cover" />
      <div style={{ position: "absolute", right: PAD, bottom: 0, width: Math.round(him * 0.7), height: him }}>
        <Art artKey={`char/${HERO_ART}/idle`} w={Math.round(him * 0.7)} h={him} fit="contain" style={{ objectPosition: "bottom" }} />
      </div>
    </div>
  );
}

/**
 * The run between fights: the plan pinned on the Site's wall, each room he can go to next its control; after a Rest,
 * what it healed over it. A Rest is the run page and not a page of its own: the shell declares the plan's map on the run
 * page alone (hooks.ts `facts`), and a page that draws the plan's rooms without it fails `screen.map-undeclared`.
 */
function Run(props: Dressed) {
  const heal = props.model.rest?.heal ?? null;
  const line = 48;
  return (
    <Page {...props} region={heal === null ? "run" : "rest"} style={{ isolation: "isolate" }}>
      {(room) => (
        <>
          <Wall w={room.w + 2 * PAD} h={room.h + 2 * PAD} radius={props.dress?.frame.radius ?? 0} />
          {heal !== null && (
            <span role="img" aria-label={`Slept, and healed ${heal}`} className="display" style={{ ...RESTED_CHIP, gap: 12, height: line, padding: "0 18px", fontSize: "var(--fs-title)" }}>
              <Glyph name="rest" size={44} />
              <span>+{heal}</span>
            </span>
          )}
          {/* While a scene plays over the page the plan's key goes: the scene's lines are what is read then. */}
          <Plan model={props.model} w={room.w} h={heal === null ? room.h : room.h - line - GAP} open legend={props.model.scene >= scenesNow(props.model).length} />
        </>
      )}
    </Page>
  );
}

// ---- the reward ---------------------------------------------------------------------------------------------------------

/** A card a page offers: its face as the pack shows it, the uid its drawing goes by, and the action that takes it. */
type Offered = { readonly card: CardFaceView; readonly uid: number; readonly k: ActionKey | null };
type TrophyOffered = { readonly relic: string; readonly name: string; readonly text: string; readonly k: ActionKey | null };

/** The reward's controls: each card offered, each trophy offered, and the rest (skip, leave) as plain buttons. */
export function rewardParts(m: Model): { readonly cards: readonly Offered[]; readonly trophies: readonly TrophyOffered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const choice = o?.screen.view === "reward" ? o.screen.choice : null;
  const cards = choice?.choice === "card" ? choice.options.map((f, i) => ({ card: f, uid: 1000 + i, k: keyOf(legal, (a) => a.t === "takeCard" && a.card === f.card) })) : [];
  const trophies = choice !== null && choice.choice !== "card" ? choice.options.map((r) => ({ relic: r.relic, name: r.name, text: r.text, k: keyOf(legal, (a) => a.t === "takeRelic" && a.relic === r.relic) })) : [];
  return { cards, trophies, plain: leftOver(legal, [...cards.map((c) => c.k), ...trophies.map((t) => t.k)]) };
}

/** A trophy offered, drawn as what it is: its picture, its name and what it does, the whole the button that keeps it. */
function TrophyOffer(props: { readonly t: TrophyOffered; readonly n: number }) {
  return <ThingOffer thing={{ picture: `relic/${props.t.relic}`, name: props.t.name, text: props.t.text }} actionKey={props.t.k} width={offerWidth(props.n)} take={{ title: `Keep ${props.t.name}`, line: "It works for the rest of the run." }} moveOn="relic" />;
}

/**
 * A line of the story said over a page between fights, whole and in its speaker's name, in the caption's inks: not a
 * caption said over the stage, so it is not cut to a caption's twelve words. Regression (the cold read, T7 r1 p1,
 * 2026-12-11): the way out cut in two captions read "Every moth's in a cage," as a line of its own.
 */
function StoryLine(props: { readonly line: { readonly by: string; readonly text: string } }) {
  return (
    <p data-story-line="" style={{ margin: 0, flex: "none", display: "flex", alignItems: "baseline", gap: 8, maxWidth: "100%", padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--caption, var(--ink))", color: "var(--on-caption, var(--paper))", fontSize: "var(--fs-lg)", lineHeight: 1.3, textAlign: "center" }}>
      <span data-words="story" className="display" style={{ flex: "none", fontSize: "var(--fs-sm)", opacity: 0.85 }}>
        {props.line.by}
      </span>
      <span data-words="story">{props.line.text}</span>
    </p>
  );
}

/**
 * A page between fights' heading: what the page is, in a few plain words, by its kind's mark. Regression (the
 * first-timer, T7 r2, 2026-12-11): the reward pages had no heading, and the Stores' trophy, with no name, read as a
 * bonus for the fight before it.
 */
export function Heading(props: { readonly glyph: GlyphName; readonly words: string }) {
  return (
    <h2 data-heading="" className="display" style={{ margin: 0, flex: "none", display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-xl)", fontWeight: "normal" }}>
      <Glyph name={props.glyph} size={30} />
      <span>{props.words}</span>
    </h2>
  );
}

/** A reward page's heading by what it offers: a card, a fight's trophy, or the Stores' trophy (no fight's). */
export function rewardHeading(o: Observation | null): { readonly glyph: GlyphName; readonly words: string } | null {
  if (o === null || o.screen.view !== "reward") return null;
  const c = o.screen.choice.choice;
  if (c === "card") return { glyph: "deck", words: "Pick a card" };
  // One trophy offered is taken or left, not picked (the looker-rules, T7 r4, 2026-12-12: "pick a trophy" over one).
  const one = o.screen.choice.options.length === 1;
  if (c === "prizeRelic") return { glyph: "stores", words: one ? "The Stores: a trophy" : "The Stores: pick a trophy" };
  return { glyph: "trophy", words: one ? "A trophy" : "Pick a trophy" };
}

function Reward(props: Dressed) {
  const parts = rewardParts(props.model);
  // The room's way out, said over the reward page as the video's captions (the looker-rules, T7 r1 p1, 2026-12-11: no
  // fight's close reached the screen).
  const close = closing(pageObs(props.model) as BeastObs | null);
  const head = rewardHeading(pageObs(props.model));
  return (
    <Page {...props} region="reward">
      {() => (
        <>
          {close !== null && <StoryLine line={close} />}
          {head !== null && <Heading glyph={head.glyph} words={head.words} />}
          <RestedNote heal={props.model.rest?.heal ?? null} />
          {parts.cards.length > 0 && <CardRows zone={ZONE.reward} o={pageObs(props.model)} cards={parts.cards} size={{ ...CARD, perRow: parts.cards.length }} />}
          {parts.trophies.length > 0 && (
            <div data-region="options" className="row" style={{ width: "100%", gap: 18, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap" }}>
              {parts.trophies.map((t) => (
                <TrophyOffer key={t.relic} t={t} n={parts.trophies.length} />
              ))}
            </div>
          )}
          <Plain legal={parts.plain} />
        </>
      )}
    </Page>
  );
}

// ---- Nan's hatch (the shop) ---------------------------------------------------------------------------------------------

type ForSale = Offered & { readonly price: number; readonly sold: boolean };
type TrophyForSale = TrophyOffered & { readonly price: number; readonly sold: boolean };

/** The shop's controls: each card and trophy for sale, each card of the deck she would take out, and leaving. */
export function shopParts(m: Model): { readonly cards: readonly ForSale[]; readonly trophies: readonly TrophyForSale[]; readonly removal: number | null; readonly remove: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  if (o === null || o.screen.view !== "fence") return { cards: [], trophies: [], removal: null, remove: [], plain: [...legal] };
  const s = o.screen;
  const cards = s.cards.map((c, i) => ({ card: c.card, uid: 2000 + i, price: c.price, sold: c.sold, k: c.sold ? null : keyOf(legal, (a) => a.t === "buyCard" && a.card === c.card.card) }));
  const trophies = s.relics.map((r) => ({ relic: r.relic, name: r.name, text: r.text, price: r.price, sold: r.sold, k: r.sold ? null : keyOf(legal, (a) => a.t === "buyRelic" && a.relic === r.relic) }));
  const remove = s.removalUsed ? [] : o.run.deck.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => a.t === "removeCard" && a.card === c.uid) }));
  return { cards, trophies, removal: s.removalUsed ? null : s.removalPrice, remove, plain: leftOver(legal, [...cards.map((c) => c.k), ...trophies.map((t) => t.k), ...remove.map((r) => r.k)]) };
}

/** Why a thing for sale cannot be bought now. */
const notNow = (sold: boolean): string => (sold ? "Sold." : "Not enough prize money.");

/** A trophy for sale: its picture, name and price, what it does when pointed at; the button that buys it. */
function TrophySale(props: { readonly t: TrophyForSale }) {
  const t = props.t;
  const tip = useTip({ title: `${t.name}: ${t.price} prize money`, line: t.text });
  const why = useTip({ title: `${t.name}: ${t.price} prize money`, line: `${notNow(t.sold)} ${t.text}` });
  // One that cannot be bought says why behind a hover on it, as a card for sale does: a disabled button takes no hover in
  // some browsers. Regression (the first-timer, T7 r2, 2026-12-11): a trophy he could not afford was dashed, and its
  // hover said nothing of why. The button inside says the same, since the shell opens the innermost tooltip under the
  // pointer: the looker-rules and the first-timer (T7 r6, 2026-12-12) read only "Not enough prize money." there.
  if (t.k === null)
    return (
      <NotNow title={`${t.name}: ${t.price} prize money`} why={`${notNow(t.sold)} ${t.text}`}>
        <TrophySaleButton t={t} tip={why} />
      </NotNow>
    );
  return <TrophySaleButton t={t} tip={tip} />;
}

function TrophySaleButton(props: { readonly t: TrophyForSale; readonly tip: ReturnType<typeof useTip> | undefined }) {
  const t = props.t;
  const tip = props.tip;
  return (
    <ActionButton actionKey={t.k} reason={notNow(t.sold)} tip={tip} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 12px 6px 6px", minHeight: 0, width: 220, textTransform: "none", whiteSpace: "normal", textAlign: "left", ...(t.k === null ? { opacity: 0.5, filter: "grayscale(0.5)" } : {}) }}>
      <span aria-hidden="true" style={{ width: 52, height: 52, flex: "none", borderRadius: "var(--radius)", overflow: "hidden" }}>
        <Art artKey={`relic/${t.relic}`} w={52} h={52} fit="contain" />
      </span>
      <span className="col" style={{ gap: 2, minWidth: 0 }}>
        <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1.15 }}>
          {t.name}
        </span>
        <Price n={t.price} />
      </span>
    </ActionButton>
  );
}

/** The goods' cards at most this wide, and the room under each for its price. */
const GOODS_W = 128;
const PRICE_H = 24;

/**
 * A card or a trophy sold: its place on the shelf left empty, with SOLD chalked in it, so it never looks like one he only
 * cannot afford. Regression (the looker-screen, T7 r3, 2026-12-12): a card bought faded exactly as one he could not afford,
 * and only its hover said "Sold."
 */
function SoldSpace(props: { readonly w: number; readonly h: number; readonly what: string }) {
  const tip = useTip({ title: `${props.what}: sold`, line: "You bought it. It's in your deck now." });
  return (
    <span {...tip} data-sold="" role="img" aria-label={`${props.what}: sold`} className="display" style={{ width: props.w, height: props.h, flex: "none", display: "grid", placeItems: "center", boxSizing: "border-box", border: `var(--stroke) dashed var(--line)`, borderRadius: "var(--radius-card)", color: CHALK, fontSize: "var(--fs-lg)" }}>
      Sold
    </span>
  );
}

/** The shop's heading, as every page between fights has one (the looker-screen and the first-timer, T7 r3). */
export const SHOP_HEADING = "The Shop";
const HEADING_H = 34;

/**
 * The shop's deck row, sized for the deck as the visit can leave it (every card on the shelf bought), so a buy never
 * wraps the row. Regression (the first-timer, T7 r4, 2026-12-12): a card bought wrapped the deck row to a second line and
 * the page moved up by 84 px.
 */
export function shopDeckSize(parts: Pick<ReturnType<typeof shopParts>, "remove" | "cards">, w: number, h: number, takenFrom = 0): { readonly w: number; readonly h: number; readonly perRow: number } {
  return fitCards(Math.max(parts.remove.length, takenFrom) + parts.cards.filter((c) => !c.sold).length, w, h, 96);
}

/**
 * The shop's page stands from its top, so a part that goes below (the take-out row once a card is out) moves nothing
 * above it. Regression (the looker-screen, T7 r4, 2026-12-12): with the take-out row gone, the shelf was centred again
 * and dropped about 180 px at 1024, away from where the player was buying.
 */
export const SHOP_BODY: CSSProperties = { justifyContent: "flex-start" };

function Shop(props: Dressed) {
  const parts = shopParts(props.model);
  // The card taken out, by name, for the take-out's place once it is done (the page keeps no word of which: the engine's
  // shop says only that its removal is used).
  const [gone, setGone] = useState<string | null>(null);
  return (
    <Page {...props} region="fence" style={SHOP_BODY}>
      {(room) => {
        const goods = { w: GOODS_W, h: Math.round(GOODS_W * ASPECT) };
        const head = 28;
        const leave = parts.plain.length > 0 ? 44 : 0;
        const rested = props.model.rest === null ? 0 : 30 + GAP;
        const left = room.h - (goods.h + PRICE_H) - leave - head - HEADING_H - 4 * GAP - rested;
        const o = pageObs(props.model);
        // A take-out done keeps its place: the deck row stands as it did, the card it took counted (`TakenOut`).
        const taken = o?.screen.view === "fence" && o.screen.removalUsed;
        const deck = shopDeckSize(parts, room.w, left - DECK_LABEL_H - GAP, taken ? (o?.run.deck.length ?? 0) + 1 : 0);
        return (
          <>
            <RestedNote heal={props.model.rest?.heal ?? null} />
            <Heading glyph="shop" words={SHOP_HEADING} />
            <div className="row" style={{ gap: 18, alignItems: "flex-start", justifyContent: "center", flexWrap: "nowrap", flex: "none" }}>
              <div className="row" data-zone="shop" data-glide="" style={{ gap: 10, flexWrap: "nowrap" }}>
                {parts.cards.map((c) =>
                  c.sold ? (
                    <SoldSpace key={c.uid} w={goods.w} h={goods.h + PRICE_H + 4} what={c.card.name} />
                  ) : (
                    <CardButton key={c.uid} face={faceOf(c.card, c.uid, pageObs(props.model))} k={c.k} zone="shop" w={goods.w} h={goods.h} reason={notNow(c.sold)} under={<Price n={c.price} />} />
                  ),
                )}
              </div>
              {parts.trophies.length > 0 && (
                <div data-region="options" className="col" style={{ gap: 10 }}>
                  {parts.trophies.map((t) => (t.sold ? <SoldSpace key={t.relic} w={220} h={64} what={t.name} /> : <TrophySale key={t.relic} t={t} />))}
                </div>
              )}
            </div>
            {parts.removal !== null && <TakeOut n={parts.removal} cards={parts.remove} o={o} size={deck} send={props.send} onTaken={setGone} />}
            {taken && o !== null && <TakenOut o={o} size={deck} gone={gone} />}
            <Plain legal={parts.plain} />
          </>
        );
      }}
    </Page>
  );
}

/** The height of the word over the shop's deck row. */
const DECK_LABEL_H = 18;

/** The drop target a card of the deck is dragged onto to go (page.ts `data-drop`): the take-out control. */
const BIN = DROP.takeOut;

/**
 * The key the take-out control sends: the removal of the card picked, or null while none is (a card of the deck is
 * picked first, then taken out).
 */
export function takeOutKey(cards: readonly Offered[], picked: number | null): ActionKey | null {
  return cards.find((c) => c.uid === picked)?.k ?? null;
}

/**
 * A take-out done, in the take-out's place: that it is done, and the deck as it now stands, to look at. Regression (the
 * looker-screen, T7 r5, 2026-12-12): after TAKE A CARD OUT the deck row and the take-out went, LEAVE jumped 370 px up at
 * 1024 by 768, and nothing said a card had gone.
 */
function TakenOut(props: { readonly o: Observation; readonly size: { readonly w: number; readonly h: number; readonly perRow: number }; readonly gone?: string | null }) {
  const { w, h, perRow } = props.size;
  const cards = props.o.run.deck;
  return (
    <>
      <span data-taken-out="" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 36, padding: "2px 14px", flex: "none", fontSize: "var(--fs-md)", opacity: 0.8 }}>
        <Glyph name="discard" size={22} />
        {/* Which one, where the page saw it go (the looker-screen, T7 r6, 2026-12-12: "A card is taken out" said not which). */}
        {takenOutWords(props.gone ?? null)}
      </span>
      <span className="small" data-deck-row="" style={{ height: DECK_LABEL_H, lineHeight: `${DECK_LABEL_H}px`, flex: "none" }}>
        Your deck
      </span>
      <div className="row" data-zone="remove" style={{ justifyContent: "center", gap: 8, width: Math.min(cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
        {cards.map((c) => (
          <SmallFace key={c.uid} face={faceOf(c, c.uid, props.o)} w={w} h={h} zone="remove" />
        ))}
      </div>
    </>
  );
}

/**
 * Taking a card of the deck out: the deck drawn small, each card picked by a click, and the take-out control, which
 * takes the card picked out for its price; or a card dragged onto that control. Regression (the first-timer, T7 r1 p1,
 * 2026-12-11): each card of the deck was the button that took it out, so one click to look at a card deleted it, with
 * no word at rest and no undo.
 */
/** What the take-out's place says once it is done: the card by name where the page saw it go. */
export const takenOutWords = (gone: string | null): string => (gone === null ? "A card is taken out" : `${gone} is taken out`);

/**
 * The take-out's tooltip: before a pick, how to use it; once a card is picked, what a click does with it. Regression (the
 * looker-screen, T7 r7, 2026-12-12): with Surprise! picked the button said "Take out Surprise!" and its tip still said
 * "Pick a card of your deck, then take it out here."
 */
export function takeOutTip(picked: string | null, n: number): { readonly title: string; readonly line: string } {
  if (picked === null) return { title: `Take a card out: ${n} prize money`, line: "Pick a card of your deck, then take it out here. It goes for good." };
  return { title: `Take out ${picked} for ${n} prize money`, line: `Click to take ${picked} out of your deck for good, or pick another card first.` };
}

function TakeOut(props: { readonly n: number; readonly cards: readonly Offered[]; readonly o: Observation | null; readonly size: { readonly w: number; readonly h: number; readonly perRow: number }; readonly send: Props["send"]; readonly onTaken?: (name: string) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const { w, h, perRow } = props.size;
  const key = takeOutKey(props.cards, picked);
  const name = props.cards.find((c) => c.uid === picked);
  const title = name === undefined ? null : faceOf(name.card, name.uid, props.o).title;
  const tip = useTip(takeOutTip(title, props.n));
  return (
    <>
      <ActionButton actionKey={key} reason="Pick a card of your deck first." tip={tip} attrs={{ "data-drop": BIN }} control="take-out" onPressed={() => title !== null && props.onTaken?.(title)} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 36, padding: "2px 14px", flex: "none", textTransform: "none", fontSize: "var(--fs-md)" }}>
        <Glyph name="discard" size={22} />
        <span className="display">{title === null ? "Take a card out" : `Take out ${title}`}</span>
        <Price n={props.n} />
      </ActionButton>
      {/* The row is his own deck, not more for sale (the first-timer, T7 r4, 2026-12-12: it had no word). */}
      <span className="small" data-deck-row="" style={{ height: DECK_LABEL_H, lineHeight: `${DECK_LABEL_H}px`, flex: "none" }}>
        Your deck
      </span>
      <div className="row" data-zone="remove" data-glide="" style={{ justifyContent: "center", gap: 8, width: Math.min(props.cards.length, perRow) * (w + 8) - 8, flex: "none" }}>
        {props.cards.map((c) => {
          const face = faceOf(c.card, c.uid, props.o);
          return (
            // Each its own name (`pick-out:<uid>`): the resize sweep tells controls of one name apart by their order,
            // which shifts while a neighbour glides, and read the row as jumping (gfx:input, T7 r1 p1).
            <UiButton key={c.uid} control={`pick-out:${c.uid}`} label={`Pick ${face.title}`} selected={picked === c.uid} disabled={c.k === null} onClick={() => setPicked((p) => (p === c.uid ? null : c.uid))} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
              <SmallFace
                face={face}
                w={w}
                h={h}
                zone="remove"
                selected={picked === c.uid}
                onPointerDown={(e) => {
                  const k = c.k;
                  if (k === null) return;
                  startDrag({ uid: c.uid, from: "remove", event: e.nativeEvent, card: designRect(e.currentTarget), blocked: () => false, onDrop: (_card, target) => (target === BIN ? (props.onTaken?.(face.title), props.send({ kind: "act", key: k }), "taken") : "none") });
                }}
              />
            </UiButton>
          );
        })}
      </div>
      <DragLayer faceOf={(uid) => { const c = props.cards.find((x) => x.uid === uid); return c === undefined ? null : small(faceOf(c.card, c.uid, props.o), w); }} />
    </>
  );
}

// ---- Ruth's page (a card made better) -----------------------------------------------------------------------------------

/** Ruth's page: each card of the deck she can make better, drawn as it will be, and done. */
export function studyParts(m: Model): { readonly cards: readonly Offered[]; readonly plain: readonly Legal<Shape>[] } {
  const o = pageObs(m);
  const legal = m.legal;
  const cards = o?.screen.view === "study" ? o.screen.upgrades.map((c) => ({ card: c, uid: c.uid, k: keyOf(legal, (a) => a.t === "upgrade" && a.card === c.uid) })) : [];
  return { cards, plain: leftOver(legal, cards.map((c) => c.k)) };
}

/**
 * What a card on Ruth's page is now, for its hover beside what it will be: its face in the deck. Regression (the lookers,
 * T7 r2, 2026-12-11): the page drew each card only as it would become ("Surprise!+ ... Frighten it 7"), with nothing
 * saying it was 5.
 */
export function wasOf(o: Observation | null, uid: number): { readonly title: string; readonly line: string } | null {
  const now = o?.run.deck.find((c) => c.uid === uid);
  if (now === undefined) return null;
  const face = faceOf(now, uid, o);
  return { title: `Now: ${face.title}`, line: face.text };
}

function Study(props: Dressed) {
  const parts = studyParts(props.model);
  const o = pageObs(props.model);
  return (
    <Page {...props} region="study">
      {(room) => (
        <>
          <Heading glyph="page" words="Make one card better" />
          <div className="row" data-zone="study" data-glide="" style={{ justifyContent: "center", gap: 8, flex: "none", flexWrap: "wrap", maxWidth: room.w }}>
            {(() => {
              const size = fitCards(parts.cards.length, room.w, room.h - 44 - 40 - 3 * GAP, CARD.w);
              return parts.cards.map((c) => {
                const was = wasOf(o, c.uid);
                return <StudyCard key={c.uid} face={faceOf(c.card, c.uid, o)} k={c.k} w={size.w} h={size.h} was={was} />;
              });
            })()}
          </div>
          <Plain legal={parts.plain} />
        </>
      )}
    </Page>
  );
}

/** A card on Ruth's page as it will be, the button that makes it so, with what it is now behind its hover. */
function StudyCard(props: { readonly face: CardFace; readonly k: ActionKey | null; readonly w: number; readonly h: number; readonly was: { readonly title: string; readonly line: string } | null }) {
  const tip = useTip(props.was === null ? { title: props.face.title, line: props.face.text } : { title: props.was.title, line: `${props.was.line} Made better: ${props.face.text}` });
  return (
    <ActionButton actionKey={props.k} tip={tip} attrs={props.was === null ? {} : { "data-was": props.was.title }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <LoudOver face={small(props.face, props.w)} w={props.w} h={props.h}>
        <Card face={small(props.face, props.w)} w={props.w} h={props.h} zone="study" tips={false} />
      </LoudOver>
    </ActionButton>
  );
}

// ---- the ending ---------------------------------------------------------------------------------------------------------

/** The act whose close the won ending plays: the slice's run is won at Act 1's stair. */
const CLOSE_SCENE = "a1-close";

/**
 * The ending's words: the story's own (bible/story.ts). Lost, the Site's report and his one line (`loss/report`,
 * `loss/line`); won, the act's close (`a1-close`) as the bible writes it, each line by its speaker: his day done, Ruth on
 * what Keter means, the Thing from the Bottom afraid of him in the stair (LN19), and his prize. The report is said a
 * sentence a line, its second sentence as two: a line over the picture holds at most twelve words (screen.dress), and
 * the story's second sentence holds fourteen (the integrator, 2026-12-11; ask T7-loss-report to the story's lane). His
 * own lines carry his name, as a scene's do (the lookers, T7 r1 p1); the Site's report is the telling's own.
 * Regression (the looker-rules, T7 r2, 2026-12-11): the won ending said his first line alone over his empty block, and
 * dropped the close's exchange and its painting.
 */
export function endingLines(won: boolean): readonly { readonly by: string | null; readonly text: string }[] {
  const him = speakerName("player");
  if (won) return (story.scenes.find((x) => x.key === CLOSE_SCENE)?.lines ?? []).map((l) => ({ by: speakerName(l.by), text: l.text }));
  return [...["Incident closed.", "The Beast is back in his cell.", "This time it has a lock."].map((text) => ({ by: null, text })), { by: him, text: "Hey! Who locked this?" }];
}

/** What the won ending says it is, plainly, beside what he locked up: the run is over, and won. */
export const WON_WORDS = "You won the run!";

/**
 * The ending's controls' tooltips (B5.4-tip-every-control, LN160). Regression (screen.tip-every-control, T7 r5,
 * 2026-12-12): its CONTINUE and TITLE SCREEN anchored none.
 */
export const ENDING_TIPS = {
  next: { title: "Continue", line: "See the next part of the ending." },
  title: { title: "Title screen", line: "Back to the cover, to start a new run." },
} as const;

/**
 * The ending's pages, each the lines said over its picture: won, the act's close two lines a page as a scene says them
 * (content/map.ts `panelsOf`), then a page with no line for what the run did and the way to the title; lost, its report
 * and his line on one page. Said on one page, the close and the run's end held 53 words against the ending's 30.
 */
export function endingPages(won: boolean): readonly (readonly { readonly by: string | null; readonly text: string }[])[] {
  const lines = endingLines(won);
  if (!won) return [lines];
  const pages: { readonly by: string | null; readonly text: string }[][] = [];
  for (let i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2));
  return [...pages, []];
}

/** The ending's count of what the run caged, as its tooltip names it: never "block", the keyword's word. */
export const CAGED_TIP = "What you locked up";

/**
 * His block at the end: what this run caged, as the pen's own words carry it ("9 cells, one at a hundred days";
 * mechanics/pen/index.ts `run.carried`), and not a dare's forfeit still owed, which the run's end makes moot.
 */
function Caged(props: { readonly o: BeastObs }) {
  const lines = (props.o.run.carried ?? []).filter((l) => /\bcells?\b/.test(l));
  // "Your block" read as the Block keyword (the first-timer, T7 r3, 2026-12-12): the tooltip says what the line is.
  const tip = useTip({ title: CAGED_TIP, line: "What this run shut in: how many, and in how many cells." });
  if (lines.length === 0) return null;
  // Said by the count the bell keeps (the subscribed, `inCells`), then its cells, so the two numbers on the page are one
  // count. Regression (the lookers, T7 r1 p1, 2026-12-11): "13 subscribed" stood beside "Locked up: 9 cells".
  const said = `Locked up: ${props.o.inCells}, in ${lines.join(", ")}`;
  return (
    <span {...tip} role="img" aria-label={said} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--fs-lg)" }}>
      <Glyph name="cage" size={24} />
      <span>{said}</span>
    </span>
  );
}

function Ending(props: Dressed) {
  const o = pageObs(props.model);
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const rect = windowOf(props.dress, props.box, o);
  // The pages are gone through as a scene's are (the slice's `scene`, from 0 at the step that ends the run).
  const pages = endingPages(won);
  const n = Math.min(props.model.scene, pages.length - 1);
  const last = n === pages.length - 1;
  const picture = won ? ART.close(1) : ART.lost;
  // The window stands whole once its picture is decoded (the fights decode the story's pictures ahead).
  const ready = usePictureReady(art.picture(picture));
  return (
    <div data-region="ending" style={{ position: "absolute", inset: 0 }}>
      <Bar {...props} />
      <SceneWindow at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} lines={pages[n]!} words="story" style={ready ? undefined : { visibility: "hidden" }}>
        <div className="row" style={{ alignSelf: "stretch", justifyContent: "space-between", alignItems: "center", flexWrap: "nowrap", gap: 12 }}>
          {last ? (
            <>
              {/* Said plainly, so the won ending does not read as a break between acts (the first-timer, T7 r2,
                  2026-12-11). The left of the row always holds something, so TITLE SCREEN stands at the right on every
                  ending (the looker-screen). */}
              <span className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap" }}>
                {won && (
                  <span data-ending="won" className="display" style={{ fontSize: "var(--fs-lg)" }}>
                    {WON_WORDS}
                  </span>
                )}
                {o !== null && <Caged o={o as BeastObs} />}
              </span>
              <TipButton words={ENDING_TIPS.title} data-control={CONTROL.toTitle} data-move-on="title" onClick={() => props.send({ kind: "title" })}>
                TITLE SCREEN
              </TipButton>
            </>
          ) : (
            <>
              <span aria-hidden="true" className="row" style={{ gap: 8, flexWrap: "nowrap" }}>
                {pages.map((_, i) => (
                  <span key={i} style={{ width: 10, height: 10, borderRadius: 5, background: i === n ? "var(--paper)" : "transparent", border: "var(--stroke-hair) solid var(--paper)" }} />
                ))}
              </span>
              <TipButton words={ENDING_TIPS.next} data-control="ending-continue" data-move-on="scene" onClick={() => props.send({ kind: "local", msg: { t: "scene" } })}>
                CONTINUE
              </TipButton>
            </>
          )}
        </div>
      </SceneWindow>
    </div>
  );
}

// ---- the drawers --------------------------------------------------------------------------------------------------------

/**
 * The deck, opened over any page: every card, sized so the whole deck stands in the drawer's column (the shell's Drawer,
 * at most 384 wide, under its title) at every size of the window, as a small face. At 104 wide the fifth row of the
 * starter ran past the window's foot at 1024 by 768 and its words were cut (screen.clipping, the integrator 2026-12-11).
 */
export const deckFit = (n: number, boxH: number) => fitCards(n, DECK_W, Math.max(240, boxH - DECK_HEAD), 104, 6);
/** The deck drawer's column, and what its title and margins take of the window's height, in design px. */
const DECK_W = 320;
const DECK_HEAD = 150;

/**
 * The deck as the drawer shows it: each card once, with how many copies he holds, in the deck's order. Regression (the
 * looker-screen, T7 r2, 2026-12-11): the starter's twenty faces stood at 72 px at 1024 by 768, where "EVERYBODY" broke
 * mid-word ("EVERYB / ODY"); one face a card stands at 96 px.
 */
export function deckGroups<C extends { readonly card: string; readonly tier: number; readonly uid: number }>(deck: readonly C[]): readonly { readonly card: C; readonly n: number }[] {
  const out: { card: C; n: number }[] = [];
  for (const c of deck) {
    const same = out.find((g) => g.card.card === c.card && g.card.tier === c.tier);
    if (same === undefined) out.push({ card: c, n: 1 });
    else same.n++;
  }
  return out;
}

function Deck(props: Props) {
  const o = props.model.obs;
  const groups = deckGroups(o?.run.deck ?? []);
  const size = deckFit(groups.length, props.box.size.h);
  return (
    <div className="row" data-zone={ZONE.deck} style={{ gap: 6, marginTop: 8, width: Math.min(groups.length, size.perRow) * (size.w + 6) - 6 }}>
      {groups.map(({ card: c, n }) => (
        <span key={c.uid} data-copies={n} style={{ position: "relative", display: "inline-block", lineHeight: 0 }}>
          {size.w < HAND_W ? <SmallFace face={faceOf(c, c.uid, o)} w={size.w} h={size.h} zone={ZONE.deck} /> : <LoudOver face={small(faceOf(c, c.uid, o), size.w)} w={size.w} h={size.h}><Card face={small(faceOf(c, c.uid, o), size.w)} w={size.w} h={size.h} zone={ZONE.deck} kindWord={false} /></LoudOver>}
          {n > 1 && (
            <span className="display" aria-label={`${n} copies`} style={{ position: "absolute", right: -4, bottom: -4, minWidth: 26, height: 26, padding: "0 6px", boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: 13, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)", fontSize: "var(--fs-md)", lineHeight: 1 }}>
              ×{n}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/** The plan, opened over any page (the deck's drawer's kin): looked at, nothing taken from it. */
function MapDrawer(props: Props) {
  // The drawer is a column at the page's side (the shell's Drawer, at most 384 wide): the plan is drawn to its width.
  return <Plan model={props.model} w={320} h={Math.max(480, props.box.size.h - 140)} open={false} legend={false} />;
}

// ---- a scene over the page ----------------------------------------------------------------------------------------------

/** Each picture of the scenes the run plays now (core `MapView.scenes`), in order: its art key, and its lines by who says them. */
export function scenePictures(o: Observation | null): readonly ScenePicture[] {
  // His own lines are named as every other speaker's are, as the intro and the fight's captions name him. Regression (the
  // lookers, T7 r1 p1, 2026-12-11): a scene dropped his name, so in Cell One "I told him to go first." read as nobody's,
  // or as Nan's, and VOICE.md has no narrator.
  return (o?.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => ({ picture: p.panel, lines: p.lines.map((l) => ({ by: l.narrated === true ? speakerName("player") : l.name, text: l.says })) })));
}

/**
 * The pictures of the scenes playing on the page now: the presented observation's, while they are the newest
 * observation's too. A step that leaves a scene behind replays from the observation before it, which still holds the
 * scene the player went on from, and a step that comes to a scene shows it once the page has reached it. Regression (the
 * looker-screen, T7 r2, 2026-12-11): the first step after every row scene drew that scene's picture over the fight again
 * for about a second, since each step counted its scenes from 0 while the page still showed the observation before it.
 */
export function scenesNow(m: Model): readonly ScenePicture[] {
  const shown = pageObs(m);
  const ids = (o: Observation | null): string => (o?.run.map?.scenes ?? []).map((x) => x.id).join("+");
  return ids(shown) === ids(m.obs) ? scenePictures(shown) : [];
}

/**
 * Whether a picture is decoded, drawing again once it is (art.tsx `warmPictures`): a story's panel is drawn with its
 * picture whole, or not yet. Regression (the looker-screen, T7 r7, 2026-12-12): at the boss's shut the act's close drew
 * its lines and CONTINUE over an empty panel, and its picture came about 125 ms later.
 */
function usePictureReady(url: string | null): boolean {
  const ready = pictureReady(url);
  const [, decodedNow] = useState(0);
  useEffect(() => {
    if (ready || url === null) return;
    let live = true;
    void warmPictures([url]).then(() => live && decodedNow((k) => k + 1));
    return () => {
      live = false;
    };
  }, [url, ready]);
  return ready;
}

/**
 * A scene the run plays as it comes to a row of the plan, over the page the step left, one picture at a time, in the
 * window; CONTINUE goes on, and after the last the page is the player's. The core keeps the scene until the player's
 * next action, so a save taken on it opens on it again (LN40: the template's, kept). The story's painted pictures are
 * decoded as soon as the page is up, and a panel waits for its own.
 */
function SceneOver(props: Dressed) {
  const m = props.model;
  const pictures = scenesNow(m);
  const n = Math.min(m.scene, pictures.length - 1);
  const picture = pictures[n];
  const ready = usePictureReady(picture?.picture === null || picture === undefined ? null : art.picture(picture.picture));
  if (picture === undefined || !ready) return null;
  const rect = windowOf(props.dress, props.box, pageObs(m));
  return <ScenePanel at={{ rect, radius: props.dress?.frame.radius ?? 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={() => props.send({ kind: "local", msg: { t: "scene" } })} />;
}

// ---- the pages ----------------------------------------------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen (a Rest just slept is the run page, `Run`). */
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
      return { view: "run" };
  }
}

/** The pages, dressed as `dress` says (dress.tsx), or plain with none. */
export function viewsOf(dress: Dress | null): Views<Shape> {
  const at = (V: (p: Dressed) => ReactNode) => (p: Props) => <V {...p} dress={dress} />;
  // One component for the scene's panel, made once, so a picture is not drawn again at every change of the page.
  const sceneView = at(SceneOver);
  return {
    // The title as his video's cover (cover.tsx).
    title: Cover,
    run: at(Run),
    layer: layerOf,
    fight: at(Fight),
    reward: at(Reward),
    rest: null,
    services: { fence: at(Shop), study: at(Study) },
    ending: at(Ending),
    drawers: { deck: Deck, map: MapDrawer },
    route,
    // A scene the run plays now, until the player has gone on from its last picture (page.ts SCENE_OVER, `:<n>` from 1).
    over: (m) => (m.scene < scenesNow(m).length ? { name: `${SCENE_OVER}:${m.scene + 1}`, view: sceneView } : null),
    stage: sceneOf,
    // The fight's keys (E presses), on the fight alone.
    keys: (e, m, send) => route(m).view === "fight" && fightKeys(e, m, send),
  };
}
