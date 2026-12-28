// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage the shell draws from `stage`
// (views.tsx): the run bar, a plate under each figure with its statuses, each enemy's intent over its head, the energy,
// the piles, END TURN, and the hand along the bottom. The hand is the shell's (ui/hand/Hand.tsx): this page says which
// cards it holds and where each can go (`waysOf`, the table's `places`), and the shell does the rest, the look at a card,
// the drag, the press, the keys and a pick from the hand. Words at rest are few (the owner, BRIEF 5.4): numbers and
// glyphs, their words in tooltips. A game with dress (dress.tsx) stands the fight in its window, dresses the bar, says
// its line over the stage and draws END TURN beside its own drawing.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { EncounterView, EnemyView, Observation } from "../../../packages/core/src/index.ts";
import type { Intent, ActionKey, Legal, PlateModel, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TurnEnds } from "../../../packages/shell/src/ui/hand/TurnEnds.tsx";
import { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { StatusRow } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Shape, Told, Tried } from "./engine.tsx";
import { AwayBeside, wideOnPhone } from "./away.tsx";
import { keptIn, rowBeside, sideOf } from "./keeps.tsx";
import { CordOn, cordOf, DoorsOn, FloorOn, LampsOn, SquaresOn } from "./carried.tsx";
import { askOf, doneSays, platesOf, Plates, ringOf, TakeOne, waysOf } from "./choose.tsx";
import { Forecast, type Later, rowWide } from "./forecast.tsx";
import { deedChips, Marked, OnTheSack, PartsIn } from "./kept.tsx";
import type { PaidFace } from "./light.tsx";
import { WHOLE } from "../content/deeds.ts";
import { game } from "../content/index.ts";
import { LIMIT } from "../content/limit.ts";
import { isDeer } from "../content/things.ts";
import { inParts } from "../content/words.ts";
import { tokens } from "../content/deeds.ts";
import { ASLEEP, PIN, laterOf, wholeIn, wholeThen, whySays } from "../content/signs.ts";
import { setNight, setTall } from "./told.ts";
import { LimitRow } from "./limit.tsx";
import { Hint } from "./hints.tsx";
import { DROPPED, DROPS, barOf } from "../content/last.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { moves } from "./ink.tsx";
import { lastIn } from "./last.ts";
import { LastClock, LastParts, Tokens, useComing } from "./last.tsx";
import { Sack, TakenUp, useTaken } from "./presents.tsx";
import { outside } from "./rooms.ts";
import { NIGHT } from "./skin.tsx";
import { type Placed, sleeperAt } from "./stand.ts";
import type { Layout } from "./table.tsx";
import { BehindItem } from "./grid.tsx";
import { BAR_H, HERO, encounterOf, enemyId, enemyPlate, faceOf, heroPlate, intentOf, outOfReach, layoutOf, presentedHand, standsNow } from "./table.tsx";

type Props = ViewProps<Shape>;

/** A card held up on a phone: as large as one of a desk's hand, so it stands over the row and hides none of the others, and what one can choose for it stands beside it (a newcomer, 2026-12-27: it lay on its own answers). */
export const LOOK = { w: 172, h: 192 } as const;
/** Where the answers of a card stand (choose.tsx `platesOf`): on a phone right of the card held up. */
export const answersAt = (l: Layout, phone: boolean): Parameters<typeof platesOf>[2] => { const from = phone ? l.hand.x + LOOK.w + 10 : l.window.x + 40, to = l.window.x + l.window.w - (phone ? 8 : 40); return { x: (from + to) / 2, y: l.figures[0]!.feet.y - (phone ? 72 : 160), w: to - from, phone }; };
/** A card one pays a part at a time: what is still missing stands on it, and no 0 (a newcomer, 2026-12-27: "like a card that costs nothing"). */
const paidInParts = (card: string): boolean => { const def = game.content.cards[card as never]; return def !== undefined && def.type !== "junk" && inParts(def.base); };
/** Where the button of a foe that takes cards is: on a phone at the right of its plate, on a desk over what it stands on, and over none of its signs and none of what is asked (`askAt`). A newcomer, 2026-12-27: it lay on the Faults he had just put there. */
const besidePlate = (f: Placed, phone: boolean): CSSProperties => ({ position: "absolute", ...(phone ? { left: f.plate.x + f.plate.w + 8, top: f.plate.y + f.plate.h / 2, transform: "translateY(-50%)" } : { left: f.feet.x, top: f.feet.y - 72, transform: "translate(-50%, -50%)" }), zIndex: "var(--z-live)" });
/** Where a card played at a foe goes: its figure down to its plate. */
export const foeRect = (f: Placed): Rect => {
  if (f.place !== undefined) return f.place;
  const x = Math.min(f.plate.x, f.from ?? f.left), y = Math.min(f.intent.y, f.plate.y);
  return { x, y, w: Math.max(f.plate.x + f.plate.w, f.left + f.width) - x, h: Math.max(f.plate.y + f.plate.h, f.feet.y) - y };
};

/** Why a card does not go: it uses more than is left, and more comes only with a reset. */
const tooDear = (cost: number | null, left: number): string | undefined => (cost !== null && left < cost ? `It costs ${tokens(cost)}, and you have ${left}.` : undefined);

/** Core's or the rule's reason as a sentence. */
const sentence = (why: string | null | undefined): string | undefined => (why == null ? undefined : `${why[0]!.toUpperCase()}${why.slice(1).replace(/\.$/, "")}.`);

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the energy the page counts, on each of
 * its plays. The mark shows the engine's cost for the card as it stands; the generated sweep holds it to what a play
 * takes. None for a card with no play now, no cost, or a game with no energy pool.
 */
export function costSays(cost: number | null, ways: readonly Way[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (cost === null || ways.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: cost, on: ways.map((w) => w.key) };
}

/**
 * What a hand card says while the engine waits on a choice from the hand (a card to put on top, to exhaust): the card
 * picked leaves the hand, on the action that picks it, which the generated sweep holds to the step (ask
 * A1-says-unclaimed: a control whose action moves a card said nothing the page could be held to). None when it is no
 * answer to the choice.
 */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/** A number of the game's own rule (content/limit.ts `counts`). */
const countOf = (o: Observation, id: string): number | null => { const n = (o as Tried).counts?.find((c) => c.id === id)?.n; return typeof n === "number" ? n : null; };

/** END TURN with nothing spent. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.key ?? null;
}

/** A pile as a card lying face down, with how many are in it; a number not known yet (null: the fight's first turn has not begun) is left blank, never 0. */
function Pile(props: { readonly n: number | null; readonly spent?: boolean; readonly onOpen: () => void; readonly title: string; readonly line: string; readonly zone: string; readonly h: number }) {
  const tip = useTip({ title: props.title, line: props.line }), { h } = props;
  return (
    <button {...tip} type="button" data-control={`open-${props.zone}`} data-zone={props.zone} aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} onClick={props.onOpen} style={{ display: "flex", alignItems: "center", gap: h * 0.14, padding: `0 ${h * 0.16}px 0 ${h * 0.12}px`, height: h, minHeight: 0, minWidth: h * 1.55, background: "var(--night-2)", color: "var(--snow)" }}>
      <svg width={h * 0.6} height={h * 0.76} viewBox="0 0 30 38" aria-hidden="true" stroke="var(--night)" strokeWidth="2.600" strokeLinejoin="round"><path d="M8 3H28V31H8Z" fill="var(--shade)" /><path d="M3 7H23V35H3Z" fill={props.spent === true ? "var(--shade)" : "var(--snow)"} />{props.spent === true ? <path d="M7 12L19 30M19 12L7 30" /> : <path d="M8 13H18V29H8Z" fill="var(--fir)" />}</svg>
      <span className="display" style={{ fontSize: h * 0.56, lineHeight: 1 }}>{props.n === null ? "" : <span data-value-of={props.zone}>{props.n}</span>}</span>
    </button>
  );
}

/** A foe where its figure stands: pointing at it says what its plate says. */
function FigureTip(props: { readonly name: string; readonly line: string; readonly rect: Rect; readonly page: string }) {
  const tip = useTip({ title: props.name, line: props.line }, { page: props.page });
  return <span {...tip} aria-hidden="true" style={at(props.rect)} />;
}

/** What the held card would do to a foe: its health after, that it falls, or that it does not get through. */
function PlaySays(props: { readonly says: ReactNode; readonly x: number; readonly y: number }) {
  return <span data-region="play-says" className="display" style={{ position: "absolute", left: props.x, top: props.y, transform: "translate(-50%, 0)", padding: "2px 10px", fontSize: "var(--fs-lg)", background: "var(--focus)", color: "var(--ink)", borderRadius: 6, zIndex: "calc(var(--z-flight) + 1)", whiteSpace: "nowrap" }}>{props.says}</span>;
}

/** How wide the tokens and the clock are over the stage of a desk: what is in play stands left of them, in two rows where one has no room. */
const LIGHTS_W = 616;
/** Where whoever is away stands on a desk, between the piles and the hand, from the page's edge. */
const BESIDE = { from: 100, w: 142 } as const;

/** A press on a foe that is no card: the shutter pushed up, the money out of the flap. */
const FLAPS: readonly { readonly foe: string; readonly does: "push" | "loan"; readonly says: (n: number, phone: boolean) => string }[] = [
  { foe: "update", does: "push", says: (n, phone) => (phone ? `PUSH: ${n} TOKENS` : `PUSH IT UP: ${n} TOKENS`) },
  { foe: "debt", does: "loan", says: (n) => `BORROW ${n} ${n === 1 ? "TOKEN" : "TOKENS"}` },
];

/** How much smaller a name would have to be set for the row over its plate, with so much standing at the right of it: 1 as it is, and under 0.64 it cannot be read. 0.44 of its size is the middle width of a capital in this face. */
const nameFits = (name: string, wide: number, h: number, beside: number): number => (wide - beside - (beside > 0 ? 10 : 14)) / (name.length * 0.44 * h * 0.86);
/** How wide what lies on a foe is on a phone, where it stands in the row of the name: beside another each takes what a finger needs. */
const chipsWide = (on: PlateModel["statuses"]): number => on.reduce((n, s) => n + Math.max(on.length > 1 ? 44 : 0, s.shown === "none" ? 26 : 30 + 9 * `${s.n}`.length), 0);

/** Who it is, over its plate: half the joke is in the name, and it stands where one looks for the health. A long one is set smaller. */
function NameTag(props: { readonly name: string; readonly of: Placed; readonly h: number; /** What else stands in its row, at the right. */ readonly beside: number }) {
  const room = props.of.plate.w - props.beside, pad = props.beside > 0 ? 5 : 7;
  const fits = nameFits(props.name, props.of.plate.w, props.h, props.beside), size = props.h * 0.86 * Math.max(0.64, Math.min(1, fits));
  // Only one of several of the same has so little room, and another of them has the name.
  if (fits < 0.6) return null;
  return <span data-words="name" aria-hidden="true" className="display" style={{ position: "absolute", left: props.of.plate.x, top: props.of.plate.y - props.h + 1, maxWidth: room, padding: `0 ${pad}px`, height: props.h, lineHeight: `${props.h}px`, fontSize: size, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: "var(--ink)", color: "var(--paper)", pointerEvents: "none" }}>{props.name}</span>;
}

/** So far behind and above the one in front a bar stands. */
const STEP = 9;
/** The full bars that come after the one he stands in, each a step further back, above the plate and to its right. */
function BarsBehind(props: { readonly n: number; readonly of: Rect }) {
  const { x, y, w } = props.of;
  return <>{Array.from({ length: props.n }, (_, i) => props.n - i).map((k) => <span key={k} data-bar-behind={k} aria-hidden="true" style={{ position: "absolute", left: x + STEP * k, top: y - STEP * k, width: w, height: 26, boxSizing: "border-box", background: "var(--hp-enemy)", border: "3px solid var(--ink)", pointerEvents: "none" }} />)}</>;
}

/** A plate under its figure; on a phone, where it is one row high over the hand, what lies on it stands in the row of the name, or `up` over it where the name needs all of that. */
function PlateAt(props: { readonly plate: PlateModel; readonly name: string; readonly rect: Rect; readonly phone: boolean; readonly up?: number }) {
  const { plate, rect } = props;
  if (!props.phone) return <Plate plate={plate} name={props.name} rect={rect} />;
  return (
    <>
      <Plate plate={{ ...plate, statuses: [] }} name={props.name} rect={rect} u={0.8} />
      {plate.statuses.length > 0 && <div style={{ position: "absolute", right: `calc(100% - ${rect.x + rect.w}px)`, top: rect.y - 21 - (props.up ?? 0), zIndex: "var(--z-live)" }}><StatusRow figure={plate.figure} statuses={plate.statuses} u={0.72} /></div>}
    </>
  );
}

/** The layout a page of the run stands in: its window and the dressed bar's height over it, or none. */
export function framedOf(dress: Dress | null, box: Props["box"], o: Parameters<Dress["bar"]>[0]): { readonly window: Layout["window"]; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

/** So many things stand in a phone's bar, each with a finger's room. Regression (a player on a phone, 2026-12-27): sixteen stood edge over edge, and no finger could tell which it pressed. */
const ON_PHONE = 4;
/** With more of them the last ones stand there, and a button opens all of them under the bar, by picture and name. */
function HeldOnPhone({ relics }: { readonly relics: Observation["run"]["relics"] }) {
  const [open, setOpen] = useState(false), here = useRef<HTMLSpanElement>(null), last = relics.slice(1 - ON_PHONE);
  useEscape(() => setOpen(false), open);
  useEffect(() => {
    if (!open) return;
    const shut = (e: PointerEvent): void => { if (!(e.target instanceof Element) || (here.current?.contains(e.target) !== true && e.target.closest("[data-tip], .tip") === null)) setOpen(false); };
    document.addEventListener("pointerdown", shut, true);
    return () => document.removeEventListener("pointerdown", shut, true);
  }, [open]);
  return (
    <span ref={here} data-region="relics" className="row" style={{ position: "relative", alignItems: "center", flexWrap: "nowrap", flex: "none", gap: 14, paddingRight: 8 }}>
      {last.map((r) => <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} />)}
      <button type="button" data-control="all-relics" aria-expanded={open} aria-label={`All ${relics.length} artifacts`} onClick={() => setOpen(!open)} style={{ minWidth: 44, height: 44, padding: "0 6px", border: "none", background: "var(--game-room)", color: "var(--paper)", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 17 }}>+{relics.length - last.length}</button>
      {open && (
        <span data-region="all-relics" style={{ position: "absolute", top: 46, right: 0, width: 470, maxHeight: 300, overflowY: "auto", boxSizing: "border-box", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "4px 10px", padding: "8px 10px", background: "var(--paper)", color: "var(--ink)", border: "3px solid var(--ink)", boxShadow: "4px 5px 0 var(--ink)", zIndex: 200 }}>
          {relics.map((r) => <HeldNamed key={r.relic} relic={r} />)}
        </span>
      )}
    </span>
  );
}
function HeldNamed({ relic: r }: { readonly relic: Observation["run"]["relics"][number] }) {
  const thing = { picture: `relic/${r.relic}`, name: r.name, text: r.text }, tip = useTip({ title: r.name, line: r.text }, { page: `r:${r.relic}` });
  return <span {...tip} role="img" aria-label={r.name} style={{ display: "flex", alignItems: "center", gap: 7, minHeight: 40, fontSize: 13, fontWeight: 700, lineHeight: 1.1 }}><span style={{ position: "relative", width: 32, height: 32, flex: "none", overflow: "hidden" }}><Art artKey={thing.picture} w={32} h={32} fit="cover" /></span>{r.name}</span>;
}

/** The relics the run holds, in the run bar: each a small picture that says its name and what it does when pointed at. */
export function Held(props: { readonly o: Observation }) {
  const { relics } = props.o.run, phone = useForm() === "phone";
  if (relics.length === 0) return null;
  if (phone && relics.length > ON_PHONE) return <HeldOnPhone relics={relics} />;
  return (
    // Where there are more than there is room for they move together, each over the one before it, and none goes under the buttons.
    <span data-region="relics" className="row" style={{ alignItems: "center", flexWrap: "nowrap", flex: "0 1 auto", minWidth: 0, paddingRight: 24 }}>
      {relics.map((r) => (
        <span key={r.relic} style={{ flex: "0 1 28px", minWidth: 0, display: "flex" }}><ThingHeld thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} /></span>
      ))}
    </span>
  );
}

/** Where a phone's bar has room for the tokens: right of the cookies, which take a finger's width, up to the signs at the right. */
const COOKIES = 66, TO_SIGNS = 4;
/** On the card that goes into the bin with this turn, a small bin (a player on a phone, 2026-12-27: he had to find that rule behind a "0", and his best card was gone). */
const binnedOn = (cards: readonly number[], phone: boolean): string => `${cards.map((uid) => `[data-zone="hand"] [data-card-uid="${uid}"]::after`).join(", ")} { content: ""; position: absolute; right: -4px; top: ${phone ? 34 : 38}px; width: ${phone ? 24 : 30}px; height: ${phone ? 24 : 30}px; background: var(--paper) url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28" fill="none" stroke="#d3262e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>')}") center / 100% no-repeat; border: 2px solid var(--ink); pointer-events: none; }`;
/** Three lines of a hint on a phone: with less than that over the sack it lies wider and right under the bar, or it would lie on the tokens it speaks of. */
const HINT_H = 58;
/**
 * The tokens' row. On a phone it is in the bar, its middle where the page wants it (`middle`) or from the cookies on, and it never lies on them or on
 * the signs at the right: where it would, it moves, and then its tokens are smaller. Regression (a player's look at a small phone, 2026-12-26):
 * the number of tokens lay on the cookies, and the clock's words went under the deck.
 */
function LimitAt({ phone, at, from, middle, children }: { readonly phone: boolean; readonly at: Layout["limit"]; readonly from: number; readonly middle: boolean; readonly children: ReactNode }) {
  if (!phone) return <div style={{ position: "absolute", left: at.x, transform: "translateX(-50%)", top: at.y, zIndex: "var(--z-live)", ...NIGHT } as CSSProperties}>{children}</div>;
  return (
    <div style={{ position: "absolute", left: from, right: `calc(var(--corner-w, 0px) + ${TO_SIGNS}px)`, top: at.y, zIndex: "var(--z-live)", display: "flex", pointerEvents: "none", ...NIGHT } as CSSProperties}>
      {/* The room right of what lies evenly round the middle goes first, then the tokens' own. */}
      {middle && <i style={{ flex: "1 1 0" }} />}
      <div style={{ flex: "0 1 auto", minWidth: 0, display: "flex", pointerEvents: "auto" }}>{children}</div>
      {middle && <><i style={{ flex: "1 1 0" }} /><i style={{ flex: `0 9999 calc(100% - ${2 * (at.x - from)}px)` }} /></>}
    </div>
  );
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const o = props.model.shown ?? props.model.obs, enc = encounterOf(o);
  return o === null || enc === null ? null : <Table {...props} o={o} enc={enc} />;
}

function Table(props: Props & { readonly dress?: Dress | null; readonly o: Observation; readonly enc: EncounterView }) {
  const { model: m, send, box, o, enc } = props, phone = box.form === "phone";
  // The card held now, by a drag or picked up: what it would do is said over each foe while it is.
  const inHand = useHandNow((n) => (n === null ? undefined : n.by === "read" ? null : n.uid));
  // The card read or held: which lights it would put out.
  const pointed = useHandNow((n) => n?.uid ?? null) ?? m.aim;
  const dress = props.dress ?? null;
  const v = m.view?.encounter ?? null;
  // Until the replay has folded the fight's start in (a step that cuts to the fight through another cut: a day ends,
  // then its first fight), nothing of it is dealt: no enemy stands, the hand is empty and the numbers are blank.
  const enemies = standsNow(enc, v);
  // They come in before the first turn begins, and their signs and names with it.
  const dealt = v !== null && v.turn > 0;
  const l = layoutOf(box, enemies, framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  // Eight forks in a row have no room for the turns after this one: the sign of the next would lie over them, but at the end of the row there is some. A fork does the same every turn, and what it does is long enough. One with nothing over it takes no room. The parts of one thing are at different heights, but two crabs are not. `idle`: it does nothing now, and its row is short.
  const speaks = (e: { readonly uid: number }): boolean => ((o as Tried).ahead ?? []).some((t) => (intentOf(t.foes[e.uid] ?? null, false)?.chips.length ?? 0) > 0);
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  // The hand and its piles as the replay folds them: the turn's discards leave and its draws come in on their cues.
  const held = presentedHand(m)!;
  const hero = placed(HERO);
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const asked0 = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null, list = asked0?.list, choice = list === undefined ? asked0 : null;
  // The dog takes a card out of the hand: asked for by its button, the hand answers it as it answers any pick.
  const mech = (payload: string): ActionKey | null => m.legal.find((x) => x.action.t === "mech" && x.action.payload === payload)?.key ?? null;
  const gives = { feed: held.hand.some((h) => mech(`feed:${h.uid}`) !== null), up: held.hand.some((h) => mech(`up:${h.uid}`) !== null) };
  const [asked, setAsked] = useState<"feed" | "up" | null>(null), asks = asked !== null && choice === null && gives[asked] ? asked : null, rule = (o as Tried).rule;
  useEscape(() => setAsked(null), asks !== null);
  // The card for the foe is picked first and given by the button beside him: no press on a card gives it away.
  const [gift, setGift] = useState<number | null>(null), given = asks === null || gift === null ? null : mech(`${asks}:${gift}`);
  useEffect(() => setGift(null), [asks, held.hand.length]);
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const partsIn = (uid: number): number => rule?.deeds.parts[uid] ?? 0;
  // A card shows what it costs by itself, and what would pay for it now hangs from that as a mark: a hand of five 0s that all jumped to 1 after two
  // plays read as five free cards (12-25). The newest page's while it stands in the turn that is presented.
  const told: Told | undefined = ((n) => (n !== null && n.turn === (v?.turn ?? enc.turn) ? (m.obs as Tried).told : undefined))(encounterOf(m.obs)) ?? (o as Tried).told;
  const inHandFace = (h: (typeof held.hand)[number]) => { const t = told?.costs[h.uid], face = faceOf(h), why = h.uid !== pointed ? [] : [...(t?.why.map(whySays) ?? []), ...(face.pin === true ? [PIN] : []), ...(told?.binned.includes(h.uid) === true ? ["The Garbage Collector takes it when your turn ends."] : [])]; return { ...face, ...(partsIn(h.uid) > 0 ? { marks: [] } : {}), ...(t === undefined ? {} : { cost: paidInParts(h.card) ? WHOLE - partsIn(h.uid) : t.own, ...(t.by === null ? {} : { paid: t.by }) }), ...(why.length > 0 ? { why } : {}) } satisfies ReturnType<typeof faceOf> & PaidFace; };
  // A card paid in parts asks how much where it is taken up, and the numbers stand there. One that is pulled takes all there is, or, where that is enough, goes at a foe.
  // Regression (three players, 2026-12-27): it was pulled at the foe with 5 tokens, let go over the 4 that stood before him, and 4 went in; they took the numbers for nothing they had chosen.
  const pulled = useHandNow((n) => n !== null && n.by === "drag" && n.carried !== true), stood = platesOf(choice === null ? m.legal : [], o.playNames ?? {}, answersAt(l, phone)), plates = pulled ? stood.filter((p) => p.is !== "put") : stood;
  const pullsAll = (uid: number, ways: readonly Way[]): readonly Way[] => { const most = pulled ? stood.findLast((p) => p.is === "put" && p.uid === uid) : undefined, hits = ways.filter((w) => !w.at.startsWith("way:")); return most === undefined ? ways : hits.length > 0 ? hits : [TABLE, ...enemies.map((e) => enemyId(e.uid))].map((at) => ({ key: most.key, at })); };
  const cards = held.hand.map((h): HandCard => {
    if (asks !== null) { const give = mech(`${asks}:${h.uid}`); return { uid: h.uid, face: inHandFace(h), ways: [], answer: give, picked: gift === h.uid, ...(gift === h.uid ? { over: (w: number) => <Marked w={w} /> } : {}), picks: () => setGift(gift === h.uid ? null : h.uid), says: null }; }
    const ways = choice === null ? pullsAll(h.uid, waysOf(m.legal, h.uid)) : [];
    if (choice === null) return { uid: h.uid, face: inHandFace(h), ways, why: ways.length > 0 || enc.unused?.includes("energy") === true ? undefined : (tooDear(h.cost, v?.energy ?? enc.energy) ?? sentence(h.why)), says: costSays(h.cost, ways, enc), ...(partsIn(h.uid) > 0 ? { over: (w: number) => <PartsIn n={partsIn(h.uid)} of={WHOLE} w={w} /> } : {}) };
    const answer = m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null;
    return { uid: h.uid, face: inHandFace(h), ways, answer, ...(choice.marked === undefined ? {} : { picked: choice.marked.includes(h.uid as never), ...(choice.marked.includes(h.uid as never) ? { over: (w: number) => <Marked w={w} /> } : {}) }), says: choice.marked === undefined ? choiceSays(h.uid, answer) : null, ...(answer === null && choice.own?.pick === "Send cards" ? { why: "A card that asks for something itself cannot be sent." } : {}) };
  });
  const heldUid = inHand === undefined ? m.aim : inHand;
  const heldWays = heldUid === null ? [] : pullsAll(heldUid, waysOf(m.legal, heldUid));
  const tries = (o as Tried).tries, deeds = rule?.deeds, lit = useHandNow((n) => n?.key ?? null);
  const onNow = lit !== null && heldWays.some((w) => w.key === lit);
  // A press on a foe the card cannot get at is refused with the reason. It went to the one foe left.
  const aims = heldWays.some((w) => enemies.some((e) => enemyId(e.uid) === w.at));
  const shutOf = (e: EnemyView): string | undefined => (!aims || heldWays.some((w) => w.at === enemyId(e.uid)) ? undefined : outOfReach(e, enemies, rule?.hidden ?? []));
  /** What becomes of one that is beaten: an icicle comes down on somebody. */
  const falls = (e: EnemyView, then: Readonly<Record<number, number>> | undefined): string => { const under = then === undefined || !e.enemy.startsWith("timeout") ? undefined : enemies.find((x) => !x.enemy.startsWith("timeout") && (then[x.uid] ?? x.hp) < x.hp); return under === undefined ? "Falls" : `Falls${phone ? "" : ` on ${under.name}`}: ${under.hp - then![under.uid]!}`; };
  const barsOf = (e: EnemyView): number => (e.enemy.startsWith("krampus_") ? (last?.bars?.of ?? 1) : 1);
  const waysUp = plates.filter((p) => p.uid === heldUid), goesIn = !pulled || heldWays.some((w) => w.at !== TABLE && w.key !== heldWays[0]!.key) ? undefined : stood.findLast((p) => p.is === "put" && p.key === heldWays[0]?.key);
  // The presented turn runs on before the page's own observation does (a turn's end is played while the page still stands in it).
  const turn = v?.turn ?? enc.turn, counted = countOf(o, "resets") ?? 3, resetsIn = turn <= enc.turn ? counted : ((((counted - 1 - (turn - enc.turn)) % 3) + 3) % 3) + 1;
  const all = v === null || v.turn === 0 ? null : v.energy, read = held.hand.find((h) => h.uid === pointed);
  // (the owner, 2026-12-25) As the last fight opens everybody who got a present sends a token: they come in one after another, and the number runs up.
  const last = lastIn(o), sack = countOf(o, "sack") ?? 0, sent = last?.gave.length ?? 0;
  const coming = useComing(sent, last !== null && enc.turn === 1 && enc.energy >= ((o as Tried).told?.full ?? LIMIT) + sent && moves(levelOf(m.shell.settings.motion)), dealt), left = all === null ? null : Math.max(0, all - (sent - coming));
  const open = choice === null ? mech("open") : null, marks = dealt ? (told?.marks ?? []) : [];
  const [up, setUp] = useTaken(open);
  const dry = end !== null && open !== null && !up && (left === 0 || (cards.length > 0 && cards.every((c) => c.ways.length === 0)));
  // One that is pressed open is out of the sack at once: the page's own count goes on only as the step is over.
  const [had, setHad] = useState<number | null>(null), inSack = had === sack ? sack - 1 : sack;
  useEffect(() => setHad(null), [sack]);
  useEffect(() => setAsked(null), [enc.turn]);
  // One press sends one card up; the dog is fed until it has enough.
  useEffect(() => setAsked((a) => (a === "up" ? null : a)), [held.hand.length]);
  const sleeper = outside(`${enc.case.id}`) ? null : ((o as Tried).lives?.[o.run.map?.at ?? ""] ?? null);
  useLayoutEffect(() => setNight({ night: hp / o.run.maxHp, sleeper, held: l.held }));
  useLayoutEffect(() => setTall(new Map(l.figures.map((f) => [f.id, f.height]))));
  const thenOf = (uid: number): readonly Later[] => ((o as Tried).ahead ?? []).slice(1).map((t, i) => { const does = t.foes[uid], also = t.also[uid], is = laterOf(i + 1, does, also); return { when: is.title, intent: intentOf(does ?? null, false, also), says: is.line }; });
  // Of those too near each other whoever hits hardest until the reset has the room: a newcomer killed an icicle to see that the clock beside it was going to strike for 20 (2026-12-27).
  const nowOf = (e: EnemyView): Intent | null => enemyPlate(e, v, enc.intentsHidden).intent, hardest = (e: EnemyView): number => Math.max(0, ...((o as Tried).ahead ?? []).slice(1).map((t) => (t.foes[e.uid]?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0)));
  const near = (e: EnemyView, x: EnemyView, has: ReadonlySet<number>): boolean => { const [f, g] = [placed(enemyId(e.uid)), placed(enemyId(x.uid))], wide = rowWide(nowOf(x), has.has(x.uid) ? thenOf(x.uid) : [], l.signs); return wide > 0 && Math.abs(g.intent.x - f.intent.x) < (rowWide(nowOf(e), thenOf(e.uid), l.signs) + wide) / 2 + 4 && Math.abs(g.intent.y - f.intent.y) < (f.whole === undefined ? 26 : 12) * l.signs; };
  const roomy = [...enemies].sort((a, b) => hardest(b) - hardest(a)).reduce<ReadonlySet<number>>((has, e) => (speaks(e) && !enemies.some((x) => x !== e && near(e, x, has)) ? new Set([...has, e.uid]) : has), new Set());
  // Whoever is away stands beside the hand: it gives up that much of its row where its cards would lie there. Seven or more need all of it to show their text, and then they stand over the piles.
  // With Fable the row gives up its right end for the card that stays, beside END TURN.
  const fable = dealt && o.run.relics.some((r) => isDeer(r.relic, "fable")), inRow = cards.length + (fable && keptIn(m) === null ? 1 : 0);
  const away = (o as Tried).away ?? [], over = !phone && inRow > 6, gives0 = !phone && !over && away.length > 0 && inRow > 5 ? BESIDE.from + BESIDE.w + 10 - (l.hand.x - l.window.x) : 0, whole = { ...l.hand, x: l.hand.x + gives0, w: l.hand.w - gives0 };
  const keeps = fable ? rowBeside(whole, phone) : null, row = keeps?.row ?? whole;
  const side = keeps === null ? undefined : sideOf(m, send, { place: keeps.place, lay: (n) => layHand(n, row.w, l.cards), phone });
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar) }}
        {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
        // On a phone the clock of the last fight needs the room, and nothing there takes cookies.
        left={phone && last !== null ? null : <BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Cookies ${o.run.gold}`} tip={{ title: `${o.run.gold} cookies`, line: "The machines on the way take nothing else." }} />}
        right={
          <>
            <Held o={o} />
            <BehindItem o={o} />
          </>
        }
        variant={null}
        {...(phone ? { level: false } : {})}
      />
      <InPlay faces={enc.habits.map((h) => faceOf(h))} fired={m.fired} phone={phone} zone="inPlay" style={{ position: "absolute", left: l.stage.x + 16 + (phone ? wideOnPhone(away) : 0), top: l.stage.y + (phone && away.length > 0 ? 4 : last !== null && !phone ? 68 : 16), maxWidth: phone ? l.stage.w / 2 : l.limit.x - LIGHTS_W / 2 - l.stage.x - 24 }} />
      {last !== null && <LastParts o={o} l={l} enemies={enemies} phone={phone} />}
      <PlateAt plate={((p) => ({ ...p, statuses: [...p.statuses, ...deedChips(deeds)] }))(heroPlate(o, enc, v, hp, choice === null && end !== null))} name="Santa Claude" rect={hero.plate} phone={phone} />
      {sleeper !== null && <FigureTip name={(o as Tried).called?.[o.run.map?.at ?? ""] ?? ""} line={ASLEEP} page={`u:${sleeper}`} rect={((r) => ({ ...r, x: r.x + l.stage.x, y: r.y + l.stage.y }))(sleeperAt(l.stage.w, hero.feet.y - l.stage.y, hero.height / 340))} />}
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const plate = enemyPlate(e, v, enc.intentsHidden, (o as Tried).counts, (o as Tried).ahead?.[0]?.also[e.uid], barsOf(e)), bar = barOf(v?.enemies.find((x) => x.uid === e.uid)?.hp ?? e.hp, e.maxHp, barsOf(e)), only = enc.intentsHidden || e.enemy === "fork"  || !roomy.has(e.uid);
        const name = (phone ? cordOf(e, true) ?? (f.whole === undefined ? null : /, (.*)/.exec(e.name)?.[1]) : null) ?? e.name, chips = phone ? chipsWide(plate.statuses) : 0, up = chips > 0 && nameFits(name, f.plate.w, l.name, chips) < 0.64, rise = STEP * bar.behind;
        return (
          <div key={e.uid}>
            <FigureTip name={e.name} line={plate.tip ?? ""} page={`e:${e.enemy}`} rect={foeRect(f)} />
            {dealt && <Forecast figure={plate.figure} now={plate.intent} then={only ? [] : thenOf(e.uid)} whole={only || last !== null ? null : wholeThen(wholeIn(resetsIn), told?.back ?? LIMIT, told?.full ?? LIMIT, told?.over ?? "lost")} u={e.enemy === "fork" ? l.signs * 0.8 : l.signs} style={{ left: f.intent.x, top: f.intent.y }} />}
            {dealt && (phone || e.enemy !== "legacy") && <NameTag name={name} of={rise === 0 ? f : { ...f, plate: { ...f.plate, y: f.plate.y - rise } }} h={l.name} beside={up ? 0 : chips} />}
            {bar.behind > 0 && <BarsBehind n={bar.behind} of={f.plate} />}
            <PlateAt plate={plate} name={e.name} rect={f.plate} phone={phone} up={rise + (up ? l.name + 1 : 0)} />
            {e.enemy === "legacy" && !phone && <CordOn e={e} f={f} />}
            {e.enemy === "firewall" && rule?.doors !== undefined && <DoorsOn doors={rule.doors} f={f} />}
            {e.enemy === "captcha" && rule?.squares !== undefined && <SquaresOn {...rule.squares} f={f} />}
            {e.enemy === "lights" && rule?.lamps !== undefined && <LampsOn strings={enemies} lamps={rule.lamps} f={f} />}
            {e.enemy === "deadline" && <FloorOn floor={e.traits?.find((t) => t.id === "floor")?.n ?? 0} f={f} />}
            {rule?.hidden.includes(e.uid) === true && <span className="tip" style={{ position: "absolute", left: f.left + f.width * 0.76, top: f.feet.y - f.height * 0.5, transform: "translate(-50%, -50%)", padding: "2px 8px", fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none" }}>You can hit it again next turn</span>}
            {last?.bars?.put?.turn === enc.turn && e.enemy.startsWith("krampus_") && e.intent?.hesitate === true && <span className="tip" data-region="dropped" style={{ position: "absolute", left: f.whole ?? f.feet.x, top: f.feet.y - f.height * 0.3, transform: "translate(-50%, -50%)", padding: "2px 8px", fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none", zIndex: "var(--z-live)" }}>{DROPPED[last.bars.put.way]}</span>}
            {e.enemy === "basket" && last !== null && last.out >= 3 && <span className="tip" style={{ position: "absolute", left: f.plate.x, top: f.plate.y, minWidth: f.plate.w, height: 32, boxSizing: "border-box", display: "grid", placeItems: "center", padding: phone ? 0 : "0 8px", fontWeight: 700, whiteSpace: "nowrap", zIndex: "var(--z-live)", pointerEvents: "none" }}>{phone ? "Shut" : "You can hit it again next turn"}</span>}
            {e.enemy === "cookie" && <span style={{ position: "absolute", left: f.feet.x, top: f.feet.y - f.height * 0.34, transform: "translate(-50%, -50%)", zIndex: "var(--z-live)" }}><ActionButton actionKey={mech(`accept:${e.uid}`)} control="accept" reason="Not enough cookies" style={phone ? { width: f.width * 0.8, minHeight: 44, lineHeight: 1.05 } : { whiteSpace: "nowrap", minHeight: 48 }}>ACCEPT: 12 COOKIES</ActionButton></span>}
            {FLAPS.map(({ foe, does, says }) => e.enemy === foe && rule !== undefined && mech(does) !== null && <span key={does} style={{ position: "absolute", left: phone ? Math.min(f.left + f.width + 66, l.window.w - 72) : f.feet.x, top: f.feet.y - (phone ? 24 : 30), transform: "translate(-50%, -50%)", zIndex: "var(--z-live)" }}><ActionButton actionKey={mech(does)} control={does} style={{ whiteSpace: "nowrap", minHeight: phone ? 44 : 48 }}>{says(rule.presses[does], phone)}</ActionButton></span>)}
            {e.enemy === "watchdog" && gives.feed && <span style={besidePlate(f, phone)}>{given !== null && asks === "feed" ? <ActionButton actionKey={given} control="give-it" style={{ whiteSpace: "nowrap" }}>GIVE IT THIS</ActionButton> : <UiButton control="feed" selected={asks === "feed"} onClick={() => setAsked(asks === "feed" ? null : "feed")} style={{ whiteSpace: "nowrap" }}>{asks === "feed" ? "KEEP THEM" : ((n) => (n === 1 ? "GIVE IT 1 CARD" : `GIVE IT ${n} CARDS`))(e.traits?.find((t) => t.id === "wants")?.n ?? 1)}</UiButton>}</span>}
            {e.enemy === "cloud" && gives.up && <span style={besidePlate(f, phone)}>{given !== null && asks === "up" ? <ActionButton actionKey={given} control="give-it" style={{ whiteSpace: "nowrap" }}>SEND THIS UP</ActionButton> : <UiButton control="up" selected={asks === "up"} onClick={() => setAsked(asks === "up" ? null : "up")} style={{ whiteSpace: "nowrap" }}>{asks === "up" ? "KEEP THEM" : "SEND A CARD UP"}</UiButton>}</span>}
            {heldWays.map((w) => {
              // Over the foe the card is on, what it does to everybody; else what it would do to each it can be put on.
              if (onNow && w.key !== lit) return null;
              const after = tries?.[w.key as string]?.[e.uid], shut = e.enemy === "firewall" && after === e.hp && held.hand.find((h) => h.uid === heldUid)?.type === "attack";
              if (shut) return <PlaySays key={w.key as string} says="Its door is shut" x={f.plate.x + f.plate.w / 2} y={f.plate.y - l.name - 34} />;
              const falls1 = e.enemy !== "basket" || (!onNow && w.at !== TABLE && w.at !== enemyId(e.uid)) ? 0 : ((o as Tried).knocks?.[w.key as string] ?? 0);
              if (falls1 > 0) { return <PlaySays key={w.key as string} says={`${falls1} ${falls1 === 1 ? "falls" : "fall"} out`} x={f.plate.x + f.plate.w / 2} y={f.plate.y - l.name - 34} />; }
              return after === undefined || after === e.hp || (!onNow && w.at !== TABLE && w.at !== enemyId(e.uid)) ? null : <PlaySays key={w.key as string} says={after <= 0 ? falls(e, tries?.[w.key as string]) : after <= bar.floor ? DROPS[last!.has[0]!] : <>{plate.hp} &rarr; {after - bar.floor}</>} x={f.plate.x + f.plate.w / 2} y={f.plate.y - rise - l.name - 34} />;
            })}
          </div>
        );
      })}
      {dealt && !phone && enemies[0]?.enemy === "legacy" && <span data-words="name" aria-hidden="true" className="display" style={{ position: "absolute", left: placed(enemyId(enemies[0].uid)).whole ?? 0, top: hero.feet.y + 14, transform: "translateX(-50%)", padding: "0 9px", height: 26, lineHeight: "26px", fontSize: 22, whiteSpace: "nowrap", background: "var(--ink)", color: "var(--paper)", pointerEvents: "none" }}>{enemies[0].name}</span>}
      <div style={{ position: "absolute", left: l.sack.x, top: l.sack.foot - l.sack.w * 0.88, ...NIGHT } as CSSProperties}><Sack n={inSack} opened={told?.sack} open={open} up={up} dry={dry} w={l.sack.w} onTake={() => setUp(true)} /><OnTheSack stake={deeds?.stake ?? 0} halves={deeds?.halves ?? 0} w={l.sack.w} phone={phone} /></div>
      {coming < sent && dealt && <Tokens n={sent} from={{ x: l.window.x, y: hero.feet.y - (phone ? 96 : 300), w: enemies[0] === undefined ? l.window.w / 2 : placed(enemyId(enemies[0].uid)).left - l.window.x, h: phone ? 50 : 130 }} to={{ x: l.limit.x, y: l.limit.y + l.limit.h / 2 }} size={phone ? 13 : 22} />}
      <Plates of={waysUp} lit={lit} phone={phone} sack={inSack} title={waysUp[0]?.is === "put" ? `Put in how much? ${deeds?.parts[waysUp[0].uid] ?? 0} of ${WHOLE} are in${heldWays.some((w) => !w.at.startsWith("way:")) ? ". For all of it, choose a foe" : ""}` : null} />
      {goesIn !== undefined && <PlaySays says={`${/\d+/.exec(goesIn.says as string)?.[0]} ${/\b1\b/.test(goesIn.says as string) ? "token goes" : "tokens go"} in`} x={l.window.x + l.window.w / 2} y={hero.feet.y - (phone ? 130 : 230)} />}
      {up && open !== null && <TakenUp last={last !== null} open={open} gives={(o as Tried).told?.present ?? null} n={sack} at={l.held} phone={phone} onOpen={() => { setHad(sack); setUp(false); }} onBack={() => setUp(false)} />}
      {told !== undefined && told.binned.length > 0 && <style>{binnedOn(told.binned, phone)}</style>}
      <LimitAt phone={phone} at={l.limit} from={last !== null && marks.length === 0 ? 8 : COOKIES} middle={marks.length === 0}>
        <LimitRow left={left} sent={turn <= 3 ? sent : 0} full={told?.full ?? LIMIT} back={(o as Tried).told?.back ?? LIMIT} fills={told?.sack.fills ?? LIMIT} over={(o as Tried).told?.over ?? "lost"} marks={marks} by={read === undefined ? null : (told?.costs[read.uid]?.by ?? null)} cost={read !== undefined && read.playable && typeof read.cost === "number" ? read.cost : null} turn={turn} resetsIn={resetsIn} phone={phone} h={l.limit.h} clock={last === null ? undefined : <LastClock over={(o as Tried).told?.over ?? "lost"} last={last} turn={turn} resetsIn={resetsIn} h={l.limit.h} phone={phone} />} />
      </LimitAt>
      {/* Told once, and only while he can act (hints.tsx). */}
      <Hint id="out" full={told?.back} now={end !== null && choice === null && enc.turn > 1 && resetsIn < 3 && left !== null && left > 0 && left < (told?.full ?? LIMIT)} whole={wholeIn(resetsIn)} phone={phone} style={{ ...(phone ? { left: 4 } : { left: l.limit.x, transform: "translateX(-50%)" }), top: l.limit.y + l.limit.h + (phone ? 6 : 2), whiteSpace: "nowrap" }} />
      <Hint id="words" now={dealt && choice === null && !up && read !== undefined && /token|reset|dry turn|cached|fault|used up|subagent|present/i.test(read.text)} phone={phone} style={{ ...(phone ? { left: 4 } : { left: l.limit.x, transform: "translateX(-50%)" }), top: l.limit.y + l.limit.h + (phone ? 6 : 2), whiteSpace: "nowrap" }} />
      <Hint id="dry" full={told?.sack.gives} cards={told?.sack.cards} now={dry} phone={phone} style={{ left: l.sack.x, ...(phone && l.sack.foot - l.sack.w * 0.9 < l.bar.h + HINT_H ? { top: l.bar.h + 2, width: 252 } : { bottom: `calc(100% - ${l.sack.foot - l.sack.w * 0.9}px)`, width: l.sack.w * (phone ? 1.7 : 1.25) }) }} />
      <AwayBeside away={away} phone={phone} style={phone ? { left: l.window.x + 8, top: l.window.y + 4, height: 58 } : over ? { left: l.window.x + 16, top: l.hand.y, width: BESIDE.from - 6, height: l.hand.h - 2 * l.pile - 30 } : { left: l.window.x + BESIDE.from, top: l.hand.y, width: BESIDE.w, height: l.hand.h - 6 }} />
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      <div data-region="band" style={{ position: "absolute", left: l.window.x, width: l.window.w, top: l.hand.y, height: l.hand.h, ...NIGHT } as CSSProperties}>
        <div className="col" style={{ position: "absolute", left: phone ? 8 : 16, bottom: phone ? 0 : 6, gap: phone ? 8 : 12 }}>
          <Pile n={held.draw} title="Draw pile" line="Cards still to draw." zone="draw" h={l.pile} onOpen={() => send({ kind: "drawer", open: "draw" })} />
          <Pile n={held.discard} spent title="Discard pile" line="Played and spent cards." zone="discard" h={l.pile} onOpen={() => send({ kind: "drawer", open: "discard" })} />
        </div>
        <div className="col" style={{ position: "absolute", right: phone ? 8 : 18, bottom: phone ? 0 : 6, alignItems: "stretch", gap: phone ? 8 : 12, width: l.end }}>
          <UndoButton />
          {done !== null || choice?.marked !== undefined ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" reason="Choose a card first." style={{ minHeight: phone ? 58 : 68, fontSize: phone ? 22 : 30, lineHeight: 1.05 }}>
              {(choice?.marked === undefined ? (choice?.own?.done ?? "Done") : doneSays(choice.own?.ev ?? "", choice.marked.length)).toUpperCase()}
            </ActionButton>
          ) : (
            // Words of your own on it that count the card held (what the turn would leave) go in here, by `counts`; `held`: whether they do now.
            <TurnEnds held={false}>
              {() => (
                <ActionButton actionKey={end} moveOn="end-turn" control="end-turn" style={{ minHeight: phone ? 58 : 68, fontSize: phone ? 22 : 30 }}>
                  {dress?.endTurn === undefined ? (
                    deeds?.skip != null || deeds?.shift === "next" ? <span style={{ display: "block", lineHeight: 1.05 }}>END TURN<span style={{ display: "block", fontSize: phone ? 13 : 16, whiteSpace: "nowrap" }}>{deeds.skip === null ? "THEN ONE MORE TURN" : "YOU SIT IT OUT"}</span></span> : "END TURN"
                  ) : (
                    // The drawing over the words, so the control keeps the column's width (table.tsx END_COLUMN).
                    <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, lineHeight: 1.1 }}>
                      {dress.endTurn}
                      <span>END TURN</span>
                    </span>
                  )}
                </ActionButton>
              )}
            </TurnEnds>
          )}
        </div>
      </div>
      <Hand
        cards={cards}
        up={m.aim}
        onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
        row={row}
        spots={layHand(cards.length, row.w, l.cards)}
        side={side}
        table={{ rect: l.ground, says: "the table" }}
        ask={asks === "feed" ? "Give it a card. When it has enough, it does nothing this turn." : asks === "up" ? "Give it a card. You get it back after the dry turn, and then it costs 0." : choice === null ? undefined : askOf(choice, cards.filter((c) => c.answer != null).length)}
        {...(phone ? { look: LOOK } : {})}
        askAt={{ x: row.x, w: row.w, y: hero.feet.y - (phone ? 48 : 36) }}
        which="Which one?"
        heldOver={(place) => (place.startsWith("way:") ? null : undefined)}
        ring={ringOf}
        places={[...enemies.map((e) => { const shut = shutOf(e); return { name: enemyId(e.uid), says: e.name, rect: foeRect(placed(enemyId(e.uid))), ...(shut === undefined ? {} : { shut }) }; }), ...plates]}
      />
      {list !== undefined && <TakeOne list={list} words={asked0?.own ?? { pick: "Take", done: "Done" }} legal={m.legal} size={box.size} phone={phone} act={o.run.act} left={left} />}
    </div>
  );
}
