// The cards of her hand, for the yard's one hand (packages/shell/src/ui/hand/Hand.tsx): where each may go (play.ts), where
// those places stand on the page, how they are lit, and what a phone shows of a card. What a held card would do is asked of
// the engine while it is held (`useCardHeld`), and the water is told it, so every number there is that play's.
// Not in the yard's hand: a button beside its question. BACK of the spend step is fight.tsx's own.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { ActionKey, CardFace, FigureId, Legal, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { HandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { handNow, useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard as OneCard, Place } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { CompiledTerms } from "../../../packages/wiki/src/registry.ts";
import { moreOf } from "../content/more.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import { NO_HUSH } from "../mechanics/fall/observe.ts";
import { numberWord } from "../mechanics/fall/words.ts";
import type { Colour } from "../mechanics/types.ts";
import { COLOURS, COLOUR_WORD } from "../mechanics/types.ts";
import type { Board, Fish } from "./board/board.ts";
import { playingOf } from "./board/board.ts";
import { Barred } from "./board/crossed.tsx";
import { live, sentence } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { lifeTop, measureOf } from "./board/measure.ts";
import { boxesOf } from "./board/pins.ts";
import { DOOM, LOSS, PLATE, TAKES } from "./board/skin-paint.ts";
import { berth, giveSeat, hollowOf, openPlaces, openSpot, placesOfSix, restOf, seatBack, seatOf as givenTo } from "./board/stand.ts";
import { faceInHand } from "./cards.tsx";
import { PHONE_LINE_W } from "./frame.ts";
import { packOf } from "./gestures.tsx";
import { jumps } from "./jumps.ts";
import { inkPlaces } from "./ink.tsx";
import { called, meant } from "./meant.ts";
import type { Plays } from "./play.ts";
import { lesson } from "./ends.ts";
import { armsOut, colourAt, eitherWay, giveInk, inkOf, inkSoFar, keyNow, namesOf, offers, playsOf, seatAt, strikeAt, takesPlace, withSeats, withStrikes } from "./play.ts";
import { laysLine } from "./pool.tsx";
import type { FightLayout, Model, Now, PgObs, Shape, StrikeRef, TurnView } from "./shape.tsx";
import { DROP, THING, mechOf } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { HAND_WORDS } from "./table.tsx";
import { ahead, doesAgain, guardsOf } from "./turn.tsx";
import { doneRect, wayRects, waysAt } from "./ways.tsx";

/**
 * The card picked up or dragged: what it can do with what it has named, and the play it makes where it is. `seat`: the empty
 * place of her floor, from 0, that it is over or was let go on, where its follower comes to stand; null for the first that
 * is free. `waits`: those it can be let go on before it has been told all (play.ts `withSeats`).
 */
export type CardHeld = { readonly now: HandNow; readonly view: HandView; readonly plays: Plays; readonly key: ActionKey | null; /** `key` is an ink that wants more than it has (play.ts `inkSoFar`). */ readonly soFar?: true; /** The strikes its follower may guard as it joins, and the one it is over. */ readonly strikes: readonly StrikeRef[]; readonly guards: StrikeRef | null; /** It is at Maren, or was a moment ago. */ readonly atHer?: boolean; readonly seat: number | null; readonly waits: readonly string[] };

/** The card the hand holds, with what it can do and would do where it is; null where it holds none, or she plans no turn. */
export function heldNow(m: Model, now: HandNow): CardHeld | null {
  const t = playingOf(m) ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const fall = mechOf(m.obs)?.fall;
  const view = fall?.hand.find((x) => x.card === now.uid);
  if (t === null || fall === undefined || view === undefined) return null;
  const all = playsOf(view, (key) => m.legal.some((l) => l.key === key) || ahead(t, { t: "key", key }) !== null, now.marked);
  // The first lesson has no use for them: its one follower stands where it always did.
  const { plays: seated, waits } = withSeats(all, view, lesson.on ? [] : openPlaces(live.spots).map((i) => DROP.hollow(i + 1)));
  const joins = seated.at.get(DROP.stage);
  const strikes = lesson.on || view.kind !== "follower" || joins === undefined || view.places.length > 0 || eitherWay(seated) ? [] : guardsOf(t, joins);
  const plays = withStrikes(seated, strikes), guards = strikeAt(now.over, strikes);
  const over = seatAt(now.over);
  const seat = over !== null && (plays.at.has(now.over!) || waits.length > 0 || (eitherWay(plays) && now.marked.length === 0)) ? over : eitherWay(plays) ? seatAt(now.marked[0]) : now.by === "up" && waits.length > 0 ? givenTo(live.spots, view.card) : null;
  const colour = colourAt(now.over);
  if (colour === undefined) return { now, view, plays, key: keyNow(plays, now), seat, waits, strikes, guards };
  const arms = armsOut(fall, m.local.arms.length) > 0 ? giveInk(fall, view, m.local.arms, colour) : null;
  const whole = arms === null ? null : inkOf(fall, arms);
  // Over one of the three colours it shows what that brings, also where the ink wants a card more, or a place for its ghost.
  const soFar = whole === null && arms !== null && colour !== null ? inkSoFar(fall, arms) : null;
  return { now, view, plays, key: whole ?? soFar, ...(soFar === null ? {} : { soFar: true }), seat, waits, strikes, guards };
}

/** ms that what a card may do as ink stays open once it has left Maren. */
const LEAVES_HER = 600;

export function useCardHeld(m: Model): CardHeld | null {
  const now = useHandNow((n) => (n?.by === "read" ? null : n));
  const fall = mechOf(m.obs)?.fall;
  const told = now === null ? null : heldNow(m, now);
  // At Maren, and for a moment after it has left her: the way from her to one of the three may cut a corner.
  const [left, setLeft] = useState<number | null>(null);
  const at = told !== null && colourAt(told.now.over) !== undefined ? told.view.card : null;
  useEffect(() => {
    if (at !== null) return setLeft(at);
    const soon = window.setTimeout(() => setLeft(null), LEAVES_HER);
    return () => window.clearTimeout(soon);
  }, [at]);
  const held = told === null ? null : { ...told, atHer: (at ?? left) === told.view.card };
  // Told while the page is drawn, since all that is drawn of it now stands by it; it stays told as the card is played.
  if (held !== null) giveSeat(live.spots, held.seat === null ? null : { card: held.view.card, place: held.seat });
  const key = held?.key ?? null;
  const soFar = held?.soFar === true;
  const guards = held?.guards ?? null;
  useLayoutEffect(() => live.hold(key === null ? null : { t: "key", key, ...(soFar ? { soFar } : {}), ...(guards === null ? {} : { guards }) }), [key, soFar, guards]);
  const strikes = held?.strikes.join(" ") ?? "";
  useLayoutEffect(() => live.guards(held === null || held.strikes.length === 0 ? null : { may: held.strikes, over: guards }), [strikes, guards]);
  const uid = held?.view.card ?? null;
  const latest = useRef(fall);
  latest.current = fall;
  // Put back, and played later with no hand (Enter), it takes the first place that is free as any other does.
  useLayoutEffect(() => (uid === null ? undefined : () => void (latest.current?.hand.some((x) => x.card === uid) === true && seatBack(live.spots))), [uid]);
  return held;
}

/** Whether the card held has to be told whose place it takes, and the open water takes it nowhere. */
export const wantsPlace = (card: CardHeld | null): boolean => card !== null && card.view.places.length > 0 && [...card.plays.at.keys(), ...(card.plays.any?.of ?? [])].length > 0;

/** Whether it wants something named that is not named yet, so that the open water does not take it. */
const wantsMore = (card: CardHeld | null, marked: CardHeld["now"]["marked"]): boolean => card !== null && !card.plays.at.has(DROP.stage) && (card.plays.any === undefined ? card.plays.at.size > 0 : card.plays.any.go(marked) == null);

/**
 * Whom the card held means by "your biggest follower", and after that one who it would be without it: of two the same nobody
 * could tell which. Nobody while it would be ink, or while she has still to say whom of hers it takes: a ring would say it was that one.
 */
export function meansBiggest(card: CardHeld | null): readonly number[] {
  if (card === null || (card.plays.at.size === 0 && card.plays.any === undefined)) return [];
  const { view, now, key } = card;
  const inks = now.over === DROP.maren || colourAt(now.over) !== undefined;
  return inks || (key === null && view.aims.followers.length + view.places.length > 0) ? [] : view.biggest;
}

/** Where a card is let go over the water: the fish it brings swims from there. Heard on the window before the hand hears it, and plays the card. */
export function useEnterFrom(stage: Rect | null, phone: boolean, waits: boolean, card: CardHeld | null, /** Whether anything on the page moves. */ moves: boolean): void {
  const latest = useRef({ stage, phone, waits, card, moves });
  latest.current = { stage, phone, waits, card, moves };
  useLayoutEffect(() => {
    const up = (e: PointerEvent): void => {
      const { stage: s, phone: small } = latest.current;
      // One that waits in the water till it is told whom it means joins from there (naming.tsx).
      if (s === null || live.scene === null || latest.current.waits || (handNow.get()?.by ?? "read") === "read") return;
      const [p, u] = [designPoint(e.clientX, e.clientY), measureOf(s, small)];
      const { k } = u;
      // Let go in the open water before what it wants is named: that answers, her six places where it wants one, and the card is up.
      const now = handNow.get()!;
      const open = (now.over === null || now.over === DROP.stage) && p.y > s.y && p.y < s.y + s.h && (now.by === "drag" || (e.target as Element).closest?.("button, [data-hand-card], [data-raised]") == null);
      if (open && wantsMore(latest.current.card, now.marked)) {
        if (wantsPlace(latest.current.card)) live.scene.refused = live.scene.clock;
        else if (latest.current.moves) jumps(document.querySelectorAll("[data-spot]:not([data-exact], [data-control=play-here])"), 10);
        sayTouch("refused", { kind: "card", id: `${now.uid}`, zone: "hand" });
        live.tried = now.uid;
      }
      live.letGo = p;
      // Let go on an empty place it is there already, where its pale picture stood.
      const seat = latest.current.card?.seat ?? null;
      const from = seat !== null ? berth(seat, u) : p.y < s.y || p.y > s.y + s.h ? null : { x: (p.x - s.x) / k, y: (p.y - s.y) / k };
      live.scene.enterFrom = from === null ? null : { ...from, uid: now.uid };
      const guards = latest.current.card?.guards ?? null;
      live.sent = guards === null ? null : { card: now.uid, guards };
    };
    window.addEventListener("pointerup", up, true);
    return () => window.removeEventListener("pointerup", up, true);
  }, []);
}

/** Every play of a card that the legal list holds. */
const playsIn = (legal: readonly Legal<Shape>[], uid: number): readonly ActionKey[] => legal.flatMap((l) => { const a = packOf(l); return a?.t === "play" && (a.card as number) === uid ? [l.key] : []; });

/** What a play or a pick of a hand card does that the facts can be held to (page.ts `Says`): the card leaves the hand. */
const leaves = (uid: number, on: readonly ActionKey[]): Says | null => (on.length === 0 ? null : { what: "leaves", of: `card:${uid}`, n: null, on });

/** What a card that takes several says once it is up: how many it has. Played, 2026-12-27: let go on one of two for One Body, it still said "Click where it goes.", and the click let that one go again. */
const picksMore = (asks: HandView["asks"], has: number): { readonly next?: string } => (asks === null || asks.least < 2 || has >= asks.least ? {} : { next: has === 0 ? `Pick ${numberWord(asks.least)}.` : `${has} of ${asks.least}. Pick ${numberWord(asks.least - has)} more.` });

/**
 * Whose doing it is that a card costs less. Regression (a player, 2026-12-28): Spawning Run and Krill both showed the price Lemon Lamp gives the
 * first Glow card of a turn; Krill went, and the Run cost what it had cost: "Lemon Lamp's saving had silently gone to the Krill".
 */
const cheaper = ({ by, n, first, of }: NonNullable<HandView["cost"]>["by"][number]): string =>
  `${by}: ${n} less for your first ${typeof first === "string" ? first : `${first.map((c) => COLOUR_WORD[c]).join(" and first ")} card`} ${of === "turn" ? "this turn" : "of the fight"}.`;

/** Of a source in a turn that King Tide has all of them skip. Regression (a player, 2026-12-28): she laid a Glow Source then, counted on its mana, and "the card in my hand did not warn me". */
const SLEEPS = "Your sources sleep this turn: laid now, it gives nothing yet.";

/** The hand's cards with their ways. `terms`: the game's words, compiled; `t`: her turn, or null while something plays; `answer`: what a card is to the question asked of the hand now. */
export function cardsOf(o: { readonly terms: CompiledTerms | null; readonly row: readonly HandCard[]; readonly viewOf: (uid: number) => HandView | null; readonly fall: FallView; readonly t: TurnView | null; /** Her new turn as it begins, while what it brings is told still. */ readonly dawns: FallView | null; readonly given: number; readonly held: CardHeld | null; /** What the play she holds comes to: the other cards show their price and their light as they will be then. */ readonly after: Now | null; readonly legal: readonly Legal<Shape>[]; readonly answer: ((uid: number) => ActionKey | null) | null }): readonly OneCard[] {
  const { fall, held, t } = o;
  const listed: ReadonlySet<string> = new Set(o.legal.map((l) => l.key as string));
  const inks = t !== null && armsOut(fall, o.given) > 0;
  return o.row.map((h, i): OneCard => {
    const view = o.viewOf(h.uid);
    // A stranger, 2026-12-23: two tricks both said 0, and only the first of them was free; a Moray took the Glow the next one needed.
    const then = held !== null && held.now.uid !== h.uid ? (o.after?.fall.hand.find((x) => x.card === h.uid) ?? null) : null;
    const shut = then === null ? !h.playable : !o.after!.plays.includes(h.uid);
    // How often it would happen if she played it next: as the card she holds leaves that, but for that card itself.
    const times = t === null || view?.kind !== "trick" || shut ? 1 : (held?.now.uid === h.uid ? fall : (o.after?.fall ?? fall)).tricks;
    const often = times < 2 ? null : <Often n={times} works={keysOf(view!, (key) => listed.has(key), held?.now.uid === h.uid ? held.key : null).some((key) => doesAgain(t!, key))} />;
    const face = faceInHand(h, h.uid, then ?? view);
    // One that finds nothing to cross out says so before it is played.
    const more = moreOf(THING.card(face.card));
    const rule = [`${meant(o.terms, face.text)}${more === "" ? "" : `${more}\n`}`, view === null || view.hushes === null || view.hushes === "stops" ? "" : NO_HUSH[view.hushes], ...((then ?? view)?.cost?.by ?? []).map(cheaper), view?.kind === "source" && fall.dry.now ? SLEEPS : ""].filter((x) => x !== "").join("\n");
    const card = { uid: h.uid, face, ways: [], picked: t?.spend?.marked.includes(h.uid) === true, ...(rule === "" ? {} : { rule }) };
    if (o.answer !== null) {
      const answer = o.answer(h.uid);
      // A card marked to be spent stands in the row until the turn ends.
      return { ...card, answer, says: leaves(h.uid, answer === null || t?.spend?.open === true ? [] : [answer]) };
    }
    // While END TURN plays she can play none of them; with her new turn they light up along the row, and what is drawn then comes as it will lie.
    if (t === null || view === null) return { ...card, over: () => <Shade on={o.dawns === null || !h.playable} ink={o.dawns !== null && armsOut(o.dawns, 0) > 0} nth={i} /> };
    const mine = held?.now.uid === h.uid ? held : null;
    // Ink, the pool for a source and the hunter's rule for what crosses it out are places of the card once it is held: at rest it has its plain play alone, which Enter makes.
    const ink = !inks || (mine === null && h.playable) ? [] : mine === null || view.clouds.length > 0 ? [DROP.maren] : [DROP.maren, ...COLOURS.map(DROP.pearl)];
    if (!h.playable) {
      // None on a Silt she can ink with, which is there for that alone, nor on one the card that is up can name.
      const plain = (ink.length > 0 && view.kind === null) || (held !== null && [...held.plays.at.keys(), ...(held.plays.any?.of ?? [])].includes(DROP.card(h.uid)));
      const why = view.kind === "source" && fall.lays === 0 ? laysLine(fall) : `${sentence(h.why ?? "It can't be played now")}.`;
      return { ...card, gives: ink, why, over: () => <Shade on={!plain && shut} ink={ink.length > 0} /> };
    }
    const { at, any } = mine?.plays ?? playsOf(view, (key) => listed.has(key));
    // Before it is ever picked up: two players in one evening let one go in one pull and waited for what it does as it joins (2026-12-27).
    const small = mine === null && view.young !== null && playsIn(o.legal, h.uid).every((key) => key.includes(YOUNG));
    return {
      ...card,
      // A trick that needs somebody is aimed from the hand (the owner, 2026-12-24, brief 5.137: "It could be like a targeting
      // arrow"). Whoever swims out, and what the open water takes, goes with the pointer.
      ...(view.kind !== "follower" && any === undefined && !at.has(DROP.stage) && namesOf(view).length > 0 ? { aims: true } : {}),
      says: leaves(h.uid, playsIn(o.legal, h.uid)),
      ...(view.places.length > 0 && view.aims.followers.length === 0 ? { next: "No room: pick who sinks." } : picksMore(view.asks, mine?.now.marked.length ?? 0)),
      ways: [...at].filter(([drop]) => mine !== null || (drop !== DROP.pool && drop !== DROP.rule)).map(([drop, key]) => ({ key, at: drop })),
      ...(any === undefined ? {} : { any }),
      // Let go on an empty place, one that has more to be told waits there.
      gives: mine?.now.by === "drag" ? [...ink, ...mine.waits] : ink,
      over: () => <><Shade on={shut} ink={inks} />{shut ? null : often}{small && <style>{notYet(h.uid)}</style>}</>,
      ...(any?.most === 1 && !eitherWay({ at, any }) ? { tip: { title: called(h), line: `${rule}${mine === null ? "Drag it onto what it is for; on the water, a second press plays it with nothing." : "Now press what it is for, or the water to play it with nothing."}` } } : {}),
    };
  });
}

export const joined = (rs: readonly Rect[]): Rect => {
  const [x, y] = [Math.min(...rs.map((r) => r.x)), Math.min(...rs.map((r) => r.y))];
  return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
};

/** A card or a token on the page that a card of the hand may name. */
export type Laid = { readonly uid: number; readonly name: string; readonly rect: Rect };

/** Where everybody in the water stands. `yields`: one whose place is given is let go on where it stands, not at the heap's edge, where it is seen to go. */
export function boxesAt(b: Board, u: Measure, yields: boolean): ReturnType<typeof boxesOf> {
  const stands: Board = yields ? { ...b, fish: b.fish.map((f) => (f.dies === "now" && f.room ? { ...f, dies: null, room: false } : f)) } : b;
  return boxesOf(stands, u, restOf(stands, u, live.spots, live.scene?.hand?.id ?? null));
}

/**
 * Whether what a card of no colour may do as ink opens out in the water, each of the three a place of its own: once it has come
 * to Maren, and not over anybody it may name, whose place is theirs; given to her, it is asked there. Seen, 2026-12-28: they
 * were places all along, unseen, and One Body let go on Bosun went into the ink.
 */
export function opensInk(held: CardHeld | null, b: Board, u: Measure, takes: number): boolean {
  if (held?.atHer !== true || held.view.clouds.length > 0) return false;
  const boxes = boxesAt(b, u, false);
  const three = inkPlaces(u, takes, true).slice(1).map((p) => ({ x: p.rect.x * u.k, y: p.rect.y * u.k, w: p.rect.w * u.k, h: p.rect.h * u.k }));
  const named = [...b.fish.flatMap((f) => [f, ...f.riders]).filter((f) => offers(held.plays, DROP.follower(f.id))), ...b.kin.filter((x) => offers(held.plays, DROP.foe(x.uid)))];
  return !named.some((x) => {
    const r = boxes.get(x.fig);
    return r !== undefined && three.some((q) => r.x < q.x + q.w && q.x < r.x + r.w && r.y < q.y + q.h && q.y < r.y + r.h);
  });
}

/** Whether one of hers is out of its place: at a strike, a guard, the food. */
export const isOut = (f: Fish): boolean => f.order.kind !== "w";
/** The place of one of hers on the floor, in px of the water. */
export function seatOf(b: Board, u: Measure, id: number): Rect | null {
  const i = placesOfSix(live.spots, b.fish).get(id);
  return i === undefined ? null : hollowRect(u, i);
}
/** One of her six places, from 0, in px of the water. */
export function hollowRect(u: Measure, i: number): Rect {
  const [p, r] = [berth(i, u), hollowOf(u)];
  return { x: (p.x - r) * u.k, y: (p.y + 6 - r * 0.72) * u.k, w: 2 * r * u.k, h: 1.44 * r * u.k };
}

/**
 * Whether the water shows that a card which takes several things is done with those it has: once it is up, and could go so.
 * Played, 2026-12-24: two places were marked for No Vacancy, and nothing said how to be done but a click on the water, found by trying.
 */
export const showsDone = (card: CardHeld | null): card is CardHeld => card !== null && card.plays.at.has(DROP.done) && (card.now.by === "up" || card.now.marked.length > 0) && card.view.young === null;

/**
 * The empty place that a card was let go on while its bubbles still ask, on the page; null before that, and for any other
 * card. One that may come there whole or young has marked it; one she can pay for young alone, which asks what it calls,
 * has it as its seat.
 */
export function wayPlace(card: CardHeld | null, u: Measure, stage: Rect): Rect | null {
  if (card === null) return null;
  const i = eitherWay(card.plays) ? (card.now.marked.length === 0 ? null : seatAt(card.now.marked[0])) : card.now.by === "up" && card.view.young !== null ? card.seat : null;
  if (i === null) return null;
  const r = hollowRect(u, i);
  return { ...r, x: r.x + stage.x, y: r.y + stage.y };
}

/**
 * The round button of a card that takes several (ways.tsx `doneRect`), to the right of those that eat where it would lie on one:
 * on a phone a Brittle Star at the food could be neither seen nor put back under Jet Away's (a stranger, 2026-12-28).
 */
export function doneAt(b: Board, u: Measure, stage: Rect): Rect {
  const boxes = boxesAt(b, u, false), at = doneRect(u, stage, b.food.pays.each > 0);
  const eat = b.fish.flatMap((f) => (f.order.kind === "e" ? (boxes.get(f.fig) ?? []) : [])).sort((p, q) => p.x - q.x);
  const x = eat.reduce((x, r) => (stage.x + r.x < x + at.w && x < stage.x + r.x + r.w && stage.y + r.y + r.h > at.y ? stage.x + r.x + r.w + 4 : x), at.x);
  return x + at.w <= stage.x + stage.w ? { ...at, x } : at;
}

/** Where the hunter's own rule is written now (board/sign.tsx, a boss's in board/water.tsx). */
const ruleRect = (): Rect => designRect(typeof document === "undefined" ? null : document.querySelector('[data-region="own-rule"]'));

/** Everything a card may be let go on but the water itself, the last over the first. `planning`: she plans her turn, so Maren may take ink. */
export function placesOf(o: { readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly fall: FallView; readonly held: CardHeld | null; readonly given: number; readonly planning: boolean; readonly pool: Rect; readonly sources: readonly Laid[]; readonly spent: readonly Laid[] }): readonly Place[] {
  const { board: b, u, stage, fall, held } = o;
  const view = held?.view ?? null;
  const yields = new Set(view === null ? [] : takesPlace(view));
  const boxes = boxesAt(b, u, yields.size > 0);
  /** One of hers whose place is given, with all of that place where it is at home. */
  const whole = (f: Fish, r: Rect): Rect => {
    const seat = yields.has(f.id) && !isOut(f) ? seatOf(b, u, f.id) : null;
    return seat === null ? r : joined([r, { ...seat, x: seat.x + stage.x, y: seat.y + stage.y }]);
  };
  /**
   * One that stands in the lanes, at a strike or a guard, gives its place where that is, in her floor: a card let go in the
   * open water over it named nobody. Regression (a player, 2026-12-28): six in the water, a Moray let go in the middle of
   * it, and the 47/49 shark that guarded there sank for it. A press on it, with the card up, still means it.
   */
  const passed = (f: Fish): boolean => held?.now.by === "drag" && yields.has(f.id) && !(view?.aims.followers.includes(f.id) ?? false) && (f.order.kind === "g" || f.order.kind === "s");
  const full = new Set(view?.full.map(DROP.follower));
  const swims = (name: string, says: string, figs: readonly FigureId[]): readonly Place[] => {
    const all = figs.flatMap((f) => boxes.get(f) ?? []);
    return all.length === 0 ? [] : [{ name, says, rect: { ...joined(all), x: joined(all).x + stage.x, y: joined(all).y + stage.y }, ...(full.has(name) ? { shut: "Full" } : {}) }];
  };
  const out = armsOut(fall, o.given);
  const does = (cs: readonly Colour[]): string => cs.map((c) => `${COLOUR_WORD[c]}: ${fall.ink.does[c]}.`).join(" ");
  const ink = !o.planning ? [] : inkPlaces(u, fall.ink.takes, out > 0 && opensInk(held, b, u, fall.ink.takes), out === 0).map(({ drop, rect }): Place => {
    const colour = colourAt(drop) ?? null;
    return {
      name: drop,
      says: colour === null ? "Maren" : `Maren, as ${COLOUR_WORD[colour]}`,
      rect: { x: stage.x + rect.x * u.k, y: stage.y + rect.y * u.k, w: rect.w * u.k, h: rect.h * u.k },
      line: `Give ${view?.name ?? "it"} to Maren as ink. ${colour === null && view?.clouds.length === 0 ? "Pick what it does." : does(colour === null ? (view?.clouds ?? []) : [colour])}`,
      exact: true,
      // Not from beside her: a follower she could not pay for was let go on an empty place of the floor and went into the ink.
      near: 0,
      ...(out > 0 ? {} : { shut: fall.ink.done ? "She has inked this turn" : `This ink takes ${fall.ink.takes} ${fall.ink.takes === 1 ? "card" : "cards"}` }),
    };
  });
  // The two ways in, or young alone beside those it would name whole.
  const ways = (["whole", "young"] as const).filter((w) => held !== null && offers(held.plays, DROP.way(w)));
  const spot = wayPlace(held, u, stage);
  const wayAt = spot === null ? wayRects(u, stage, ways, b.food.pays.each > 0) : waysAt(u, stage, spot, ways);
  const named = new Set(view?.aims.followers ?? []);
  // The empty places, for a card that closes them. The last of all takes no sign, and says so.
  const could = new Set(held?.plays.any?.of ?? []);
  const either = held !== null && eitherWay(held.plays);
  // Where a follower would stand: a little past its edge each still takes it, half way to the next.
  const gap = (berth(3, u).y - berth(0, u).y) * u.k - hollowRect(u, 0).h;
  const seats = held === null ? [] : [...held.plays.at.keys(), ...held.waits].filter((d) => seatAt(d) !== null).map((name): Place => {
    const r = hollowRect(u, seatAt(name)!);
    return { name, says: "an empty place", rect: { ...r, x: r.x + stage.x, y: r.y + stage.y }, exact: true, near: gap / 2, line: "It stands here." };
  });
  const hollows = view === null || (!either && view.aims.places.length === 0) ? [] : openPlaces(live.spots, b.fish).map((i): Place => {
    const [name, r] = [DROP.hollow(i + 1), hollowRect(u, i)];
    const marked = held!.now.marked.includes(name);
    if (either) return { name, says: "an empty place", rect: { ...r, x: r.x + stage.x, y: r.y + stage.y }, exact: true, line: "Here: whole, or young?" };
    return { name, says: "an empty place", rect: { ...r, x: r.x + stage.x, y: r.y + stage.y }, exact: true, line: marked ? "It stays open after all." : "Closed for this fight and the next.", ...(could.has(name) ? {} : { shut: "Your last place stays open" }) };
  });
  // The shield of each strike its follower may guard as it joins, where the water lights it (board/scene.ts `light`).
  const lanes = restOf(b, u, live.spots).ways;
  const strikes = (held?.strikes ?? []).flatMap((ref): readonly Place[] => {
    const way = lanes.get(ref);
    if (way === undefined) return [];
    const q = openSpot(b.fish, way, u);
    return [{ name: DROP.place({ kind: "g", guards: ref }), says: "this strike", rect: { x: stage.x + (q.x - 74) * u.k, y: stage.y + (q.y - 38) * u.k, w: 148 * u.k, h: 76 * u.k }, exact: true, near: u.phone ? 12 : 8, line: "It joins, and guards this strike." }];
  });
  // The three a card of no colour may do stand over all that swims there.
  const [hers, three] = [ink.slice(0, 1), ink.slice(1)];
  return [
    ...hers,
    ...seats,
    ...strikes,
    ...(b.hunter === null ? [] : swims(DROP.foe(b.hunter.uid), b.hunter.name, [b.hunter.fig]).map((p) => ({ ...p, rect: over(p.rect, stage.y + lifeTop(u, b.hunter!.boss)) }))),
    ...b.kin.flatMap((x) => swims(DROP.foe(x.uid), x.name, [x.fig])),
    // A guest's back is its host's too, but for a card that names the guest itself.
    ...b.fish.filter((f) => !passed(f)).flatMap((f) => swims(DROP.follower(f.id), f.name, [f.fig, ...f.riders.filter((g) => !g.pale && !named.has(g.id)).map((g) => g.fig)]).map((p) => (yields.has(f.id) ? { ...p, rect: whole(f, p.rect), exact: true, line: `It takes the place of ${f.name}, who sinks.` } : p))),
    // The place of one that is out is hers too.
    ...b.fish.filter((f) => yields.has(f.id) && isOut(f)).flatMap((f): readonly Place[] => {
      const r = seatOf(b, u, f.id);
      return r === null ? [] : [{ name: DROP.seat(f.id), says: `the place of ${f.name}`, rect: { ...r, x: r.x + stage.x, y: r.y + stage.y }, exact: true, line: `It takes the place of ${f.name}, who sinks.` }];
    }),
    ...b.fish.flatMap((f) => f.riders.filter((g) => named.has(g.id)).flatMap((g) => swims(DROP.follower(g.id), g.name, [g.fig]))),
    ...(either ? hollows : []),
    ...ways.map((w): Place => ({ name: DROP.way(w), says: w, rect: wayAt[w], line: w === "whole" ? "It comes whole." : `It comes as a 1/1 for ${view?.young?.cost ?? 0} mana, and has its full body and words once it has eaten ${view?.young?.food ?? 0} food.` })),
    ...(either ? [] : hollows),
    ...(showsDone(held) ? [{ name: DROP.done, says: "done", rect: doneAt(b, u, stage), line: `Play ${held.view.name} with ${held.now.marked.length === 0 ? "none" : `the ${held.now.marked.length} you marked`}.` }] : []),
    { name: DROP.pool, says: "your sources", rect: o.pool, exact: true },
    // Over the rule it crosses out a card is small and above it, as over all it may name: whole, it lay on the very words (played, 2026-12-24).
    ...(held?.plays.at.has(DROP.rule) === true ? [{ name: DROP.rule, says: "its own rule", rect: ruleRect(), exact: true, near: 14 }] : []),
    ...o.sources.map((s): Place => ({ name: DROP.source(s.uid), says: s.name, rect: s.rect })),
    ...o.spent.map((c): Place => ({ name: DROP.card(c.uid), says: c.name, rect: c.rect })),
    ...three,
  ];
}

/** The part of a box that ends over `foot`: the ring round the hunter lay on its health, on the very number the card would make. */
const over = (r: Rect, foot: number): Rect => (r.y + r.h <= foot || foot < r.y + r.h / 2 ? r : { ...r, h: foot - r.y });

/** How long a shade takes to come and to go, and how much later the next card's does as they change along the row, in ms at Normal. */
const SHADES = { ms: 150, apart: 16 } as const;
/**
 * A card that cannot be played now, under a shade (`on`): seen before it is tried. Lighter on one she can still ink with.
 * While END TURN plays that is every card, and those she can play light up as her turn starts, one after another (`nth`).
 */
function Shade(props: { readonly on: boolean; readonly ink?: boolean; readonly nth?: number }) {
  const { on, ink = false, nth = 0 } = props;
  return <span {...(on ? { "data-shade": ink ? "ink" : "" } : {})} style={{ position: "absolute", inset: 0, borderRadius: 9, background: "var(--ink)", opacity: !on ? 0 : ink ? 0.2 : 0.42, transition: `opacity calc(${SHADES.ms}ms * var(--pace, 1)) ease-out calc(${nth * SHADES.apart}ms * var(--pace, 1))` }} />;
}

/** The plays of a trick to ask whether it does anything twice: the one it is held at, or each it could make now. */
function keysOf(view: HandView, takes: (key: ActionKey) => boolean, key: ActionKey | null): readonly ActionKey[] {
  if (key?.startsWith("play:")) return [key];
  const { at, any } = playsOf(view, takes);
  return [...at.values(), ...(any?.of ?? []).flatMap((drop) => any!.go([drop]) ?? [])];
}

/**
 * On a trick that would happen more than once (Same Again): how often. A bar goes through it where only the first time does
 * anything, as through every sign here of what does not happen (board/crossed.tsx). Played, 2026-12-24: No Vacancy took a
 * mana for a second time that found the place shut, and nothing had said so.
 */
function Often(props: { readonly n: number; readonly works: boolean }) {
  const size = useForm() === "phone" ? 13 : 19;
  return (
    <span data-happens={props.n} data-idle={props.works ? undefined : ""} role="img" aria-label={props.works ? `Happens ${props.n} times` : "Happens again for nothing"} className="display" style={{ position: "absolute", right: "5%", top: "16%", padding: `${Math.round(size * 0.16)}px ${Math.round(size * 0.42)}px`, borderRadius: 99, background: "var(--ink)", color: "var(--game-glow)", border: "2px solid var(--line)", fontSize: size, fontWeight: 800, lineHeight: 1, pointerEvents: "none" }}>
      <Barred on={!props.works} tilt={42}><span style={{ display: "inline-flex", gap: 3, opacity: props.works ? 1 : 0.8 }}><span>×</span><span>{props.n}</span></span></Barred>
    </span>
  );
}

/** The glow inside the open water's edge, each 10 px further in, in hundredths. Four strips and no blurred shadow: painted by the graphics card, a blur as large as the water held the next frame for 0.1 to 0.4 s in some rounds, the strips in none (2026-12-23). */
const GLOW = [50, 39, 28, 20, 13, 8, 4, 2, 1, 0] as const;
const glowFrom = (to: string, where: string): string => `linear-gradient(to ${to}, ${GLOW.map((a, i) => `color-mix(in srgb, var(--game-lit) ${a}%, transparent) ${i * 10}px`).join(", ")}) ${where} no-repeat`;
const EDGE: CSSProperties = { boxShadow: "inset 0 0 0 4px var(--game-glow)", background: [glowFrom("bottom", "top / 100% 90px"), glowFrom("top", "bottom / 100% 90px"), glowFrom("right", "left / 90px 100%"), glowFrom("left", "right / 90px 100%")].join(", ") };

/** The rings come in under this name; without its keyframes (naming.tsx, none with motion off) they stand there at once. */
export const RING_COMES = "pg-ring";

/**
 * How the hand lights the places of the card held: a creature by a ring round it, a card by its own corners, in the green of
 * every place that takes what is held (board/skin-paint.ts `pool`), the one the card is over broad and full of light. The open water has an edge, but while Maren would take the card; she, her pearls, the two ways in, the place where it is done and the hunter's rule
 * are lit by what is drawn there.
 */
export const ringOf = (card: CardHeld | null) => (place: string, lit: boolean): CSSProperties => {
  if (place === DROP.stage) return { borderStyle: "none", borderRadius: 0, ...(colourAt(card?.now.over ?? null) === undefined && (card === null || card.plays.at.has(DROP.stage) || card.plays.any?.go(card.now.marked) != null) ? EDGE : { background: "none", boxShadow: "none" }) };
  if (colourAt(place) !== undefined || place.startsWith("way:") || place === DROP.done || place === DROP.rule) return { borderStyle: "none", background: "none", boxShadow: "none" };
  if (place.startsWith("place:")) return { borderStyle: "none", background: "none", boxShadow: "none" };
  if (place === DROP.pool) return { borderStyle: "dashed", borderColor: "var(--game-glow)", borderRadius: 14, background: "none" };
  // Whose place it may take: her six places are lit for that in the water (board/skin-places.ts).
  if (!lit && card !== null && takesPlace(card.view).some((id) => DROP.follower(id) === place) && !(card.now.marked.length === 0 && namesOf(card.view).includes(place))) return { borderStyle: "none", background: "none" };
  if (!lit && (place.startsWith("seat:") || /^p\d/.test(place))) return { borderStyle: "none", background: "none" };
  return { borderWidth: lit ? 5 : 3, borderStyle: "solid", borderColor: lit ? PLATE.marked : TAKES, boxShadow: (lit ? PLATE.landing : PLATE.aimed).boxShadow, borderRadius: place.startsWith("card:") ? 11 : "46%", background: "none", animation: `${RING_COMES} var(--pg-ring) ease-out` };
};

/** A held card over what it may name: small, and over the pointer, so that no number of its own lies on the numbers it would make (the player of 2026-12-22: "4/4" through "4/4"). Over a way in, clear of its cost too. */
const OVER_ONE = { desk: { w: 84, h: 112, above: 34, way: 84 }, phone: { w: 64, h: 84, above: 34, way: 46 } } as const;

/** Whether a card has places in the water besides the water: one of those that swim there, or its two ways in. An empty place that it joins at is the water. */
const hasPlaces = ({ at, any }: CardHeld["plays"]): boolean => [...[...at.keys()].filter((drop) => seatAt(drop) === null && !drop.startsWith("place:")), ...(any?.of ?? [])].some((drop) => drop !== DROP.stage && drop !== DROP.pool);

/** How large a card of the phone's hand is drawn while it is dragged. */
export const PHONE_GHOST = { w: 80, h: 104 } as const;

/**
 * The size of the held card over a place of its own: in Maren's arms as she would hold it (`arm`, how tall), and not drawn
 * over a guest's host or an empty place it would stand in, where the water shows it. Over the open water it is as it was lifted, but for a card that has places
 * there: that one is small on the way to them too (the lead, 2026-12-23: as large as it was lifted, a card held between the
 * resting followers of a full floor hid those it might take the place of).
 */
export const heldOver = (card: CardHeld | null, phone: boolean, arm: number) => (place: string): { readonly w: number; readonly h: number; readonly above?: number } | null => {
  if (place === DROP.stage && (card === null || !hasPlaces(card.plays))) return null;
  if (card?.view.aboard.some((id) => DROP.follower(id) === place) === true || (card !== null && seatAt(place) !== null && (card.plays.at.has(place) || card.waits.includes(place) || eitherWay(card.plays)))) return null;
  const { w, h, above, way } = OVER_ONE[phone ? "phone" : "desk"];
  if (colourAt(place) !== undefined) return { w: (arm * w) / h, h: arm };
  return { w, h, above: place.startsWith("way:") || place === DROP.done ? way : above };
};

/**
 * The layer the places lie on, under the creatures' numbers; over all of the table for a card that takes one of the spent
 * pile, which lies open there.
 */
export const layerOf = (card: CardHeld | null): { readonly layer?: number } => (card !== null && card.view.aims.cards.length > 0 ? {} : { layer: 2 });

/** What the key of a card cast young says. */
const YOUNG = ">young";
/**
 * Where a card comes young, what of it does not count yet is grey: its words, its grown numbers and their price
 * (the lead, 2026-12-23, of a stranger who played a young Wreckfish for the food its words give: "Let the card, as it is
 * dragged as a small one, show that").
 */
function notYet(uid: number): string {
  const of = `:is([data-drag-ghost="${uid}"], [data-hand-card="${uid}"])`;
  return `${of} .card-text, ${of} .card-text :not([data-term="young"]) { color: var(--not-yet) !important; border-color: transparent !important; } ${of} .card-text [data-term="young"] { color: var(--on-card) !important; } ${of} [data-body], ${of} [data-cost] > span:not([data-cost-young]) { opacity: 0.3; } ${of} { --not-yet: color-mix(in srgb, var(--on-card) 30%, transparent); } ${of} [data-cost-young] > span:first-child { visibility: hidden; }`;
}

/**
 * What holds while a card is held: what lies over its places in the water lets a press through to them, and the card at
 * the pointer has a layer of its own, so that it is moved and not painted anew with the water's words at every step (the
 * painting of one card carried across the water: 138 ms before, 20 after).
 */
export function WhileHeld(props: { readonly card: CardHeld }) {
  const { view, plays } = props.card;
  // Played on the water, or, where no play takes it, told why there: the press is the hand's, not what swims there's.
  const table = plays.at.has(DROP.stage) || plays.any !== undefined || plays.at.size === 0;
  // Of a card that goes on creatures alone, no press by the edge of a ring opens the words of the creature under it.
  const under = table ? ['[data-region="water"] *'] : namesOf(view).map((name) => `[data-figure-of="${name}"]`);
  const through = under.length === 0 ? "" : `${under.join(", ")} { pointer-events: none !important; }`;
  const small = props.card.key?.includes(YOUNG) === true ? notYet(view.card) : "";
  return <style>{`[data-drag-ghost] { will-change: transform; } ${through} ${small}`}</style>;
}

/** The narrow faces of a full hand have the two prices of a Young one one under the other, as on a phone: side by side they ran into its numbers (2026-12-23). */
export const NARROW_PRICES = ':is([data-hand-card], [data-drag-ghost]) [data-cost]:is([data-rows="2"], [data-rows="3"]) { flex-direction: column; align-items: center !important; gap: 1px !important; }';

/** The narrowest card of a phone's hand whose name stands on one line, the narrowest with room for a price of three rows, for a second price beside its numbers, and for two colours and their plus beside them (seven cards), the narrowest that has it with smaller marks (eight), and the narrowest whose longest names need no more than the shell's last step drawn closer (nine). */
const [ONE_LINE, THREE_ROWS, TWO_PRICES, TWO_COLOURS, TWO_SMALL, LONG_NAMES] = [100, 80, 70, 66, 58, 53];
/**
 * A phone's prices where more than five cards make each narrower: a name of two lines came up under them, and two colours'
 * marks ran into a follower's numbers (2026-12-23). The marks are smaller there, and a second
 * price is left to the card read whole: from seven cards on Giant Squid's, whose first has two rows, from eight on any.
 * A name too long for the shell's last two steps is drawn closer together there, as its narrow face of a desk does.
 * Regression (the lead's look at a hand of eight, 2026-12-23): the shell leaves out a name that fits at no step, and The
 * Shoal Turns lay there with its picture alone.
 * Regression (by finger, 2026-12-28): a shark grown to 35/37 had its price of 3 run into that, and its name was cut at both edges of the card.
 */
export function PhoneFaces(props: { readonly w: number }) {
  if (props.w >= ONE_LINE) return null;
  const [mark, body] = props.w >= TWO_COLOURS ? [14, ""] : props.w >= TWO_SMALL ? [12.5, "padding: 2px 2px 2px 3px !important;"] : [props.w < 47 ? 9 : 10.5, "padding: 2px 1px 2px 2px !important; font-size: 11px !important;"];
  const closer = (step: number, by: number): string => `[data-hand-card] [data-fit-name='${step}'] { align-self: flex-start; width: ${by * 100}%; transform: scaleX(${1 / by}); transform-origin: left; }`;
  return (
    <style>{`[data-hand-card] [data-cost], [data-hand-card] [data-cost] > span:first-child { gap: 0 !important; }
[data-hand-card] [data-cost] svg:not([data-glyph="generic"]) { width: ${mark}px; height: ${mark}px; }
[data-hand-card] [data-body] { ${body} }
${props.w < TWO_COLOURS ? `[data-hand-card] [data-body][data-long] { padding: 2px 2px 2px 3px !important; font-size: 10px !important; }
${closer(3, 1.14)}` : ""}
[data-hand-card] [data-cost-young] { gap: 2px !important; padding-right: 0 !important; }
${closer(4, 1.18)}
${closer(5, props.w < LONG_NAMES ? 1.7 : 1.4)}
${props.w < THREE_ROWS ? `[data-hand-card] ${props.w < TWO_PRICES ? "" : "[data-rows='3'] "}[data-cost-young] { display: none !important; }` : ""}`}</style>
  );
}

/**
 * Cards still to come, face down, one over another at the hand's end: nobody knows them. `x`: where the hand ends; `room`:
 * how wide they may lie; `going`: how many of them, the newest, are marked to go as the turn ends.
 */
export function Backs(props: { readonly n: number; readonly going?: number; readonly room?: number; readonly face: CardFace; readonly x: number; readonly hand: Rect; readonly card: { readonly w: number; readonly h: number } }) {
  const { card, hand, going = 0 } = props;
  const shown = Math.min(props.n, 5);
  const step = Math.min(card.w * 0.34, props.room === undefined || shown < 2 ? Number.POSITIVE_INFINITY : (props.room - card.w) / (shown - 1));
  const most = hand.w - card.w - (shown - 1) * step;
  // A full row leaves no room beside it: they look over its edge, and its last card stays in sight.
  const over = props.room === undefined && props.x > most + 12;
  return (
    <div role="img" aria-label={`${props.n} ${props.n === 1 ? "card" : "cards"} to draw or look at${going === 0 ? "" : `, ${going} to spend`}`} data-draws={props.n} data-going={going} style={{ position: "absolute", left: hand.x + Math.max(0, Math.min(props.x, most)), top: over ? hand.y - card.h * 0.8 : hand.y + hand.h - card.h, zIndex: 40, pointerEvents: "none" }}>
      {Array.from({ length: shown }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: i * step, top: 0, transform: `rotate(${(i - (shown - 1) / 2) * 4}deg)`, transformOrigin: "50% 120%", borderRadius: 7, ...(i >= shown - going ? { outline: "4px solid var(--game-glow)", outlineOffset: 1 } : { outline: "2px solid var(--line)", outlineOffset: -1 }) }}>
          <Card face={props.face} w={card.w} h={card.h} faceDown tips={false} />
        </div>
      ))}
    </div>
  );
}

/** A card's large face on a phone: a printed card's proportions, as tall as the water and the hand leave it. */
function phonePeek(l: Pick<FightLayout, "stage" | "hand">): { readonly w: number; readonly h: number } {
  const h = Math.min(232, l.stage.h - 12);
  return { w: Math.round(h * 0.71), h };
}

/** Where it stands, by whom its card may go to: they wait for the next tap. Over her fish at the left; for a follower, which stands in an empty place, and a card that names one of hers or such a place, over the hunt; for one that may do both, between the two. */
function phonePeekX(l: Pick<FightLayout, "stage">, w: number, view: Pick<HandView, "kind" | "aims" | "aboard" | "full" | "places"> | null): number {
  if (view === null || ((view.kind !== "follower" || lesson.on) && view.aims.followers.length + view.aims.places.length + view.aboard.length + view.full.length + view.places.length === 0)) return PHONE_LINE_W + 4;
  return Math.round(l.stage.x + (l.stage.w - w) * (view.aims.foes.length > 0 ? 0.4 : 1)) - 4;
}

/**
 * The card read on a phone, whose row is too low for its words. The one picked up is the card in the hand: a tap on it puts
 * it back. Regression (Pelagic's screen, 2026-12-22): it stood over its slot, hid the squid behind it, and a tap on its
 * picture struck that squid.
 */
export function PhoneLook(props: { readonly card: OneCard; readonly view: HandView | null; readonly l: FightLayout; readonly playable: boolean; readonly close: () => void }) {
  const { card, l, close } = props;
  const { w, h } = phonePeek(l);
  return (
    <div data-peek="" aria-hidden="true" onClick={close} style={{ position: "absolute", left: phonePeekX(l, w, props.view), top: l.bandTop - h - 4, width: w, height: h, zIndex: "calc(var(--z-live) + 2)", pointerEvents: "auto", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={{ ...card.face, uid: -1 }} w={w} h={h} zone="peek" playable={props.playable} kindWord={false} textLeast={HAND_WORDS} wordsFirst />
      {/* Over the card, not on it: there it lay on the card's own words. */}
      {card.why !== undefined && (
        <span data-words="why" className="display" style={{ position: "absolute", left: 0, right: 0, bottom: "calc(100% + 4px)", padding: "5px 4px", borderRadius: 7, background: DOOM, color: "var(--paper)", border: `1.5px solid ${LOSS}`, fontSize: 13, fontWeight: 750, lineHeight: 1.1, textAlign: "center", textTransform: "none", letterSpacing: 0 }}>
          {card.why}
        </span>
      )}
    </div>
  );
}
