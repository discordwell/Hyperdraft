// The cards of her hand, for the yard's one hand (packages/shell/src/ui/hand/Hand.tsx): where each may go (play.ts), where
// those places stand on the page, how they are lit, and what a phone shows of a card. What a held card would do is asked of
// the engine while it is held (`useCardHeld`), and the water is told it, so every number there is that play's.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { ActionKey, CardFace, FigureId, Legal, Rect } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, drags } from "../../../packages/shell/src/ui/drag.ts";
import type { HandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import { handNow, useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard as OneCard, Place } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { FallView, HandView } from "../mechanics/fall/observe.ts";
import type { Colour } from "../mechanics/types.ts";
import { COLOURS, COLOUR_WORD } from "../mechanics/types.ts";
import type { Board } from "./board/board.ts";
import { playingOf } from "./board/board.ts";
import { live } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { measureOf } from "./board/measure.ts";
import { boxesOf } from "./board/pins.ts";
import { DOOM, LOSS, PLATE } from "./board/skin-paint.ts";
import { restOf } from "./board/stand.ts";
import { faceInHand } from "./cards.tsx";
import { packOf } from "./gestures.tsx";
import { inkPlaces } from "./ink.tsx";
import type { Plays } from "./play.ts";
import { armsOut, colourAt, giveInk, inkKey, keyNow, playsOf } from "./play.ts";
import type { FightLayout, Model, PgObs, Shape, TurnView } from "./shape.tsx";
import { DROP, mechOf } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { ahead } from "./turn.tsx";
import { wayRects } from "./ways.tsx";

/** The card picked up or dragged: what it can do with what it has named, and the play it makes where it is. */
export type CardHeld = { readonly now: HandNow; readonly view: HandView; readonly plays: Plays; readonly key: ActionKey | null };

export function useCardHeld(m: Model): CardHeld | null {
  const now = useHandNow((n) => (n?.by === "read" ? null : n));
  const t = playingOf(m) ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const fall = mechOf(m.obs)?.fall;
  const view = now === null ? undefined : fall?.hand.find((x) => x.card === now.uid);
  const held = ((): CardHeld | null => {
    if (now === null || t === null || fall === undefined || view === undefined) return null;
    const plays = playsOf(view, (key) => m.legal.some((l) => l.key === key) || ahead(t, { t: "key", key }) !== null, now.marked);
    const colour = colourAt(now.over);
    const key = colour === undefined ? keyNow(plays, now) : armsOut(fall, m.local.arms.length) === 1 ? inkKey(giveInk(view, m.local.arms, colour)) : null;
    return { now, view, plays, key };
  })();
  const key = held?.key ?? null;
  useLayoutEffect(() => live.hold(key === null ? null : { t: "key", key }), [key]);
  return held;
}

/** Where a card is let go over the water: the fish it brings swims from there. Heard on the window before the hand hears it, and plays the card. */
export function useEnterFrom(stage: Rect | null, phone: boolean): void {
  const latest = useRef({ stage, phone });
  latest.current = { stage, phone };
  useLayoutEffect(() => {
    const up = (e: PointerEvent): void => {
      const { stage: s, phone: small } = latest.current;
      if (s === null || live.scene === null || (handNow.get()?.by ?? "read") === "read") return;
      const [p, { k }] = [designPoint(e.clientX, e.clientY), measureOf(s, small)];
      live.scene.enterFrom = p.y < s.y || p.y > s.y + s.h ? null : { x: (p.x - s.x) / k, y: (p.y - s.y) / k };
    };
    window.addEventListener("pointerup", up, true);
    return () => window.removeEventListener("pointerup", up, true);
  }, []);
}

/** Why a card can't be played, as a sentence starts: the module's own words. */
export const sentence = (why: string | null): string => (why === null || why === "" ? "It can't be played now" : `${why[0]!.toUpperCase()}${why.slice(1)}`);

/** Every play of a card that the legal list holds. */
export const playsIn = (legal: readonly Legal<Shape>[], uid: number): readonly ActionKey[] => legal.flatMap((l) => { const a = packOf(l); return a?.t === "play" && (a.card as number) === uid ? [l.key] : []; });

/** What a play or a pick of a hand card does that the facts can be held to (page.ts `Says`): the card leaves the hand. */
const leaves = (uid: number, on: readonly ActionKey[]): Says | null => (on.length === 0 ? null : { what: "leaves", of: `card:${uid}`, n: null, on });

/** The hand's cards with their ways. `t`: her turn, or null while something plays; `answer`: what a card is to the question asked of the hand now. */
export function cardsOf(o: { readonly row: readonly HandCard[]; readonly viewOf: (uid: number) => HandView | null; readonly fall: FallView; readonly t: TurnView | null; readonly given: number; readonly held: CardHeld | null; readonly legal: readonly Legal<Shape>[]; readonly answer: ((uid: number) => ActionKey | null) | null }): readonly OneCard[] {
  const { fall, held, t } = o;
  const listed: ReadonlySet<string> = new Set(o.legal.map((l) => l.key as string));
  const inks = t !== null && armsOut(fall, o.given) > 0;
  return o.row.map((h): OneCard => {
    const view = o.viewOf(h.uid);
    const card = { uid: h.uid, face: faceInHand(h, h.uid, view), ways: [] };
    if (o.answer !== null) {
      const answer = o.answer(h.uid);
      // A card marked to be spent stands in the row until the turn ends.
      return { ...card, answer, says: leaves(h.uid, answer === null || t?.spend?.open === true ? [] : [answer]) };
    }
    if (t === null || view === null) return card;
    const mine = held?.now.uid === h.uid ? held : null;
    // Ink, and the pool for a source, are places of the card once it is held: at rest it has its plain play alone, which Enter makes.
    const ink = inks && (mine !== null || !h.playable) ? (view.clouds.length > 0 ? [DROP.maren] : COLOURS.map(DROP.pearl)) : [];
    if (!h.playable) {
      const why = `${sentence(h.why).replace(/\.$/, "")}.`;
      return { ...card, gives: ink, why, ...(ink.length === 0 ? {} : { tip: { title: h.name, line: `${why} Maren can take it as ink.` } }) };
    }
    const { at, any } = mine?.plays ?? playsOf(view, (key) => listed.has(key));
    const ways = [...at].filter(([drop]) => mine !== null || drop !== DROP.pool);
    // A place whose key the legal list leaves out (a set of things) is dead to the hand's press: the page sends it (fight.tsx `give`).
    const go = mine?.now.by === "up" ? (any?.go(mine.now.marked) ?? null) : null;
    const sent = [...ways.filter(([, key]) => !listed.has(key)).map(([drop]) => drop), ...(go !== null && !listed.has(go) ? [DROP.stage] : [])];
    // A place that takes no card is no place to a press, which would go through it and play the card on the water under it: the page says why (`shutBy`).
    const shut = mine?.now.by === "up" ? [...view.full.map(DROP.follower), ...(inks ? [] : [DROP.maren])] : [];
    return {
      ...card,
      says: leaves(h.uid, playsIn(o.legal, h.uid)),
      ways: ways.filter(([, key]) => listed.has(key)).map(([drop, key]) => ({ key, at: drop })),
      ...(any === undefined ? {} : { any }),
      gives: [...sent, ...ink, ...shut],
      ...(any?.most === 1 ? { tip: { title: h.name, line: mine === null ? "Drag it onto what it is for; on the water, a second press plays it with nothing." : "Now press what it is for, or the water to play it with nothing." } } : {}),
    };
  });
}

/** Why a place takes no card now, or null for one that may. */
export const shutBy = (view: HandView, fall: Pick<FallView, "ink" | "hand">, given: number, drop: string): string | null =>
  view.full.some((id) => DROP.follower(id) === drop) ? "Full" : colourAt(drop) === undefined || armsOut(fall, given) > 0 ? null : fall.ink.done ? "She has inked this turn" : `This ink takes ${fall.ink.takes} cards`;

const joined = (rs: readonly Rect[]): Rect => {
  const [x, y] = [Math.min(...rs.map((r) => r.x)), Math.min(...rs.map((r) => r.y))];
  return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
};

/** A card or a token on the page that a card of the hand may name. */
export type Laid = { readonly uid: number; readonly name: string; readonly rect: Rect };

/** Everything a card may be let go on but the water itself, the last over the first. `planning`: she plans her turn, so Maren may take ink. */
export function placesOf(o: { readonly board: Board; readonly u: Measure; readonly stage: Rect; readonly fall: FallView; readonly held: CardHeld | null; readonly given: number; readonly planning: boolean; readonly pool: Rect; readonly sources: readonly Laid[]; readonly spent: readonly Laid[] }): readonly Place[] {
  const { board: b, u, stage, fall, held } = o;
  const boxes = boxesOf(b, u, restOf(b, u, live.spots, live.scene?.hand?.id ?? null));
  const view = held?.view ?? null;
  const shut = (name: string): Pick<Place, "shut" | "line"> => {
    const why = view === null ? null : shutBy(view, fall, o.given, name);
    return why === null ? {} : { shut: why, line: `${why}.` };
  };
  const swims = (name: string, says: string, figs: readonly FigureId[]): readonly Place[] => {
    const all = figs.flatMap((f) => boxes.get(f) ?? []);
    return all.length === 0 ? [] : [{ name, says, rect: { ...joined(all), x: joined(all).x + stage.x, y: joined(all).y + stage.y }, ...shut(name) }];
  };
  const out = armsOut(fall, o.given);
  const does = (cs: readonly Colour[]): string => cs.map((c) => `${COLOUR_WORD[c]}: ${fall.ink.does[c]}.`).join(" ");
  const ink = !o.planning ? [] : inkPlaces(u, fall.ink.takes, view?.clouds.length === 0 && out > 0, out === 0).map(({ drop, rect }): Place => {
    const colour = colourAt(drop) ?? null;
    return {
      name: drop,
      says: colour === null ? "Maren" : `Maren, as ${COLOUR_WORD[colour]}`,
      rect: { x: stage.x + rect.x * u.k, y: stage.y + rect.y * u.k, w: rect.w * u.k, h: rect.h * u.k },
      line: `Give ${view?.name ?? "it"} to Maren as ink. ${does(colour === null ? (view?.clouds ?? []) : [colour])}`,
      exact: true,
      ...shut(drop),
    };
  });
  const both = held?.plays.at.has(DROP.way("whole")) === true ? wayRects(stage, u.phone, ["whole", "young"]) : null;
  const named = new Set(view?.aims.followers ?? []);
  return [
    ...ink,
    ...(b.hunter === null ? [] : swims(DROP.foe(b.hunter.uid), b.hunter.name, [b.hunter.fig])),
    ...b.kin.flatMap((x) => swims(DROP.foe(x.uid), x.name, [x.fig])),
    // A guest's back is its host's too, but for a card that names the guest itself.
    ...b.fish.flatMap((f) => swims(DROP.follower(f.id), f.name, [f.fig, ...f.riders.filter((g) => !g.pale && !named.has(g.id)).map((g) => g.fig)])),
    ...b.fish.flatMap((f) => f.riders.filter((g) => named.has(g.id)).flatMap((g) => swims(DROP.follower(g.id), g.name, [g.fig]))),
    ...(both === null ? [] : [
      { name: DROP.way("whole"), says: "whole", rect: both.whole, line: "It comes whole." },
      { name: DROP.way("young"), says: "young", rect: both.young, line: `It comes as a 1/1 for ${view?.young?.cost ?? 0} mana, and is whole once it has eaten ${view?.young?.food ?? 0} food.` },
    ]),
    { name: DROP.pool, says: "your sources", rect: o.pool, exact: true },
    ...o.sources.map((s): Place => ({ name: DROP.source(s.uid), says: s.name, rect: s.rect })),
    ...o.spent.map((c): Place => ({ name: DROP.card(c.uid), says: c.name, rect: c.rect })),
  ];
}

/** How the hand lights a place: a creature, by a ring round it. */
export const RING: CSSProperties = { borderWidth: 3, borderStyle: "solid", borderColor: "#fcfff5", boxShadow: PLATE.aimed.boxShadow, borderRadius: "46%" };

/** A held card over what it may name: small, and over the pointer, so that no number of its own lies on the numbers it would make (the player of 2026-12-22: "4/4" through "4/4"). Over a way in, clear of its cost too. */
const OVER_ONE = { desk: { h: 112, above: 34, way: 84 }, phone: { h: 78, above: 34, way: 46 } } as const;

/** The size and place of the card under the pointer over a place of its own: `arm`, how tall a card is in Maren's arms. A guest over its host is not drawn: the water shows it there. */
function heldCss(card: CardHeld, phone: boolean, arm: number): string {
  const [d, { over }] = [drags.get(), card.now];
  if (d === null || over === null || over === DROP.stage) return "";
  if (over.startsWith("f") && card.view.aboard.some((id) => DROP.follower(id) === over)) return "[data-drag-ghost] { opacity: 0 !important; }";
  const one = OVER_ONE[phone ? "phone" : "desk"];
  const ink = colourAt(over) !== undefined;
  const k = (ink ? arm : one.h) / d.h;
  const above = over.startsWith("way:") ? one.way : one.above;
  const by = ink ? "0px, 0px" : `${(d.grab.x - d.w / 2) * k}px, ${(d.grab.y - d.h) * k - above}px`;
  return `[data-drag-ghost] { transform-origin: ${d.grab.x}px ${d.grab.y}px; transform: translate(${by}) scale(${k}) rotate(-3deg) !important; }`;
}

/**
 * What the shared hand has no word for yet, said in its own marks on the page. The place the card is over is lit lime; the
 * water by its edge, but while Maren would take the card; a card has a card's corners; Maren, the sources and the two ways
 * in are lit by what is drawn there. The rings lie under the creatures' numbers, and the held card off them. Her fish have
 * the number keys, so the cards show none.
 */
export function HandLook(props: { readonly card: CardHeld | null; readonly phone: boolean; readonly arm: number; readonly room: number | null }) {
  const { card, room } = props;
  const over = card?.now.over ?? null;
  const of = (name: string, how = "="): string => `[data-hand] :is([data-spot${how}"${name}"], [data-play-ring${how}"${name}"])`;
  const lit = over === null ? "" : `${of(over)} { border: ${PLATE.landing.border} !important; box-shadow: ${PLATE.landing.boxShadow} !important; background: none !important; }`;
  const shut = card === null ? "" : card.view.full.map((id) => `${of(DROP.follower(id))} { border-color: transparent !important; box-shadow: none !important; background: none !important; }`).join("\n");
  const edge = colourAt(over) === undefined ? "inset 0 0 0 4px var(--game-glow), inset 0 0 70px var(--game-lit)" : "none";
  const table = card !== null && (card.plays.at.has(DROP.stage) || card.plays.any !== undefined);
  return (
    <style>{`${lit}
${shut}
${card === null ? "" : heldCss(card, props.phone, props.arm)}
${card === null || card.view.aims.cards.length > 0 ? "" : "[data-hand] > [data-at-once] { z-index: 2 !important; }"}
${table ? '[data-region="water"] * { pointer-events: none !important; }' : ""}
${of("card:", "^=")} { border-radius: 11px !important; }
${of(DROP.stage)} { border: none !important; border-radius: 0 !important; box-shadow: ${edge} !important; background: none !important; }
${[of(DROP.maren), of("pearl:", "^="), of("way:", "^=")].join(", ")} { border-color: transparent !important; box-shadow: none !important; background: none !important; }
${of(DROP.pool)} { border: 2px dashed var(--game-glow) !important; border-radius: 14px !important; box-shadow: none !important; }
${room === null ? "" : `[data-hand] > [data-zone="hand"] { overflow-x: auto !important; } [data-hand] > [data-zone="hand"]::after { content: ""; position: absolute; left: ${room - 1}px; top: 0; width: 1px; height: 1px; }`}
[data-hand-key] { display: none !important; }
[data-hand-card] { transition: left .16s ease-out; }
[data-hand-card][data-cant]::after { content: ""; position: absolute; inset: 0; z-index: 2; border-radius: 9px; background: var(--ink); opacity: .2; pointer-events: none; }
[data-hand-card][data-cant]:has([aria-disabled])::after { opacity: .42; }
[data-hand-card][data-cant]:has([data-card-kind="junk"]):not(:has([aria-disabled]))::after { content: none; }`}</style>
  );
}

/** Cards still to come, face down, one over another at the hand's end: nobody knows them. `x`: where the hand ends. */
export function Backs(props: { readonly n: number; readonly face: CardFace; readonly x: number; readonly hand: Rect; readonly card: { readonly w: number; readonly h: number } }) {
  const { card, hand } = props;
  const shown = Math.min(props.n, 5);
  const step = card.w * 0.34;
  return (
    <div role="img" aria-label={`${props.n} ${props.n === 1 ? "card" : "cards"} to draw or look at`} data-draws={props.n} style={{ position: "absolute", left: hand.x + Math.max(0, Math.min(props.x, hand.w - card.w - (shown - 1) * step)), top: hand.y + hand.h - card.h, zIndex: 40, pointerEvents: "none" }}>
      {Array.from({ length: shown }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: i * step, top: 0, transform: `rotate(${(i - (shown - 1) / 2) * 4}deg)`, transformOrigin: "50% 120%", borderRadius: 7, outline: "2px solid var(--line)", outlineOffset: -1 }}>
          <Card face={props.face} w={card.w} h={card.h} faceDown tips={false} />
        </div>
      ))}
    </div>
  );
}

/** A card's large face on a phone: a printed card's proportions, as tall as the water and the hand leave it. */
export function phonePeek(l: Pick<FightLayout, "stage" | "hand">): { readonly w: number; readonly h: number } {
  const h = Math.min(232, l.stage.h - 12);
  return { w: Math.round(h * 0.71), h };
}

/** Where it stands, by whom its card may go to: they wait for the next tap. Over her fish at the left; for a card that names one of hers, or rides one, over the hunt; for one that may do both, between the two. */
export function phonePeekX(l: Pick<FightLayout, "stage">, w: number, view: Pick<HandView, "aims" | "aboard" | "full"> | null): number {
  if (view === null || view.aims.followers.length + view.aboard.length + view.full.length === 0) return 4;
  return Math.round(l.stage.x + (l.stage.w - w) * (view.aims.foes.length > 0 ? 0.4 : 1)) - 4;
}

/**
 * The card read on a phone, whose row is too low for its words. The one picked up is the card in the hand: a tap on it puts
 * it back. Regression (Pelagic's screen, 2026-12-22): it stood over its slot, hid the squid behind it, and a tap on its
 * picture struck that squid. One that can go nowhere is only read (`up` is false) until the next press, which the shared hand
 * leaves to a look of the game's own.
 */
export function PhoneLook(props: { readonly card: OneCard; readonly view: HandView | null; readonly l: FightLayout; readonly playable: boolean; readonly up: boolean; readonly close: () => void }) {
  const { card, l, up, close } = props;
  const { w, h } = phonePeek(l);
  useEffect(() => {
    if (up) return;
    const away = (e: PointerEvent) => {
      if (!(e.target instanceof Element) || e.target.closest("[data-hand-card], [data-peek]") === null) close();
    };
    window.addEventListener("pointerdown", away, { capture: true });
    return () => window.removeEventListener("pointerdown", away, { capture: true });
  });
  return (
    <div data-peek="" aria-hidden="true" onClick={close} style={{ position: "absolute", left: phonePeekX(l, w, props.view), top: l.bandTop - h - 4, width: w, height: h, zIndex: 100, pointerEvents: "auto", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={{ ...card.face, uid: -1 }} w={w} h={h} zone="peek" playable={props.playable} kindWord={false} />
      {card.why !== undefined && (
        <span data-words="why" className="display" style={{ position: "absolute", left: 6, right: 6, bottom: 34, padding: "5px 4px", borderRadius: 7, background: DOOM, color: "var(--paper)", border: `1.5px solid ${LOSS}`, fontSize: 13, fontWeight: 750, lineHeight: 1.1, textAlign: "center", textTransform: "none", letterSpacing: 0 }}>
          {card.why}
        </span>
      )}
    </div>
  );
}
