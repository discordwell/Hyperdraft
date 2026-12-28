// The fight on a phone: where everything stands, how large, and the two things drawn otherwise than on a desk, a card in
// the hand and the card picked up. The page itself is fight.tsx, which asks here when `box.form` is "phone".
//
// Held sideways, from the left: all that is hers in one column under the left thumb (health, Shell, Moult, energy and the
// piles), herself, the foes; the hand along the foot, UNDO and END TURN under the right thumb. A card picked up stands
// whole over her own figure, so no foe is ever under it. A press on a card spends nothing: the next one, on the card or a
// foe, plays it, and one beside them puts it away. What a pointer learns by pointing, a finger learns by holding.
//
// Held upright, from the top: the foes, her Shell and Moult beside herself, the hand in two rows, and energy, UNDO and
// END TURN along the foot. Ready and switched off: it waits for the shell to give an upright window a page (its
// layout/screens.ts `boxOf` says "Turn the phone."), and for the map, the shop, the event and the reward to have one.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import type { CardState } from "../../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { Layout, Placed } from "../table.tsx";
import { sidesOf } from "../book/on.ts";
import { PHONE_EDGE, roomFrom } from "../pages/frame.ts";
import { INK } from "../skin.tsx";
import { Entry, EntrySlip, wordedOf } from "../hand/Entry.tsx";
import type { EntrySpot, Measure } from "../hand/lay.ts";
import { AGAIN, AT_A_FOE, shareOut, slipOf } from "../hand/lay.ts";
import { useMeanings } from "../pages/meaning.tsx";
import { Lacks } from "../pages/said.tsx";
import type { Without } from "../without.ts";
import { reachOf, tallOf } from "./outline.ts";
import type { Hers } from "./reach.ts";
import { backBy, castsAt, fromAbove, risesOf } from "./reach.ts";
import { SUIT, inSuit, lordAt, onKnees } from "./suit.ts";
import { inPit, pitOf } from "./told.ts";

type Foe = { readonly uid: number; readonly enemy: string };
type Size = DesignBox["size"];

/** What is left at the page's edge, and between two things a thumb presses. */
const EDGE = 6;
/** What of the leaf is left beside the picture's frame. */
const RIM = 8;
/** How far one that stands at the frame's edge moves toward it as it stirs. */
const STIRS = 5;
const TAP = PHONE.tap;
/** What the edge of the book and its tabs take at the right. */
const EDGE_W = PHONE_EDGE;
/** Her own health and what is on her, in her margin; and the room a foe's intent takes over its head. */
const PLATE_H = 50;
/** The ground at the picture's foot, a line of health and one of signs (book/on.ts); under it is the frame. */
const FEET_H = 47;
/** Her heart, before her health. */
const HEART = 26;
/** The same where the page is narrow and the health's bar goes under its number. */
const PLATE_TALL = 60;
const INTENT_H = 36;
/** Half of the least sign over a foe. */
const SIGN_HALF = 34;

/** UNDO over END TURN, each a thumb high; and the row her energy and her piles stand in. */
const END_H = 2 * TAP + 6;
const COUNTERS_H = 50;
/** Her Shell, her limbs and the moult's control: as tall as they need, and the least they can do with. */
const SHELL_H = 158, SHELL_LEAST = 136;
/** With less than that they stand closer and a little smaller: at 712 by 300 her energy lay under the control, and her relics over her Shell (yardkit, 2026-12-24). */
export const lowOn = (shell: Rect): boolean => shell.h < SHELL_H;

/** Where the page's parts stand: those of the fight's `Layout`, and where the card picked up is read (`hero`, over herself). */
type Parts = {
  readonly upright: boolean;
  readonly health: Rect; readonly shell: Rect; readonly counters: Rect; readonly end: Rect; readonly jars: Rect; readonly hand: Rect;
  readonly hero: Rect; /** The line under her feet. */ readonly stands: number;
  /** All the foes' ground, from under the bar to their plates' feet, and the line under theirs. */ readonly foes: Rect; readonly feet: number;
  /** Where a card for the table is let go: over no jar and nothing of hers, or a press on one of those would play the card. */ readonly field: Rect;
};

const clamp = (n: number, lo: number, hi: number): number => Math.round(Math.max(lo, Math.min(hi, n)));

function partsOf(size: Size): Parts {
  const { w: W, h: H } = size, from = roomFrom(size);
  return H > W ? upright(W, H, from) : sideways(W, H, from);
}

/** `from`: the page's own room begins here from the top. The foes stand on the leaf, and the corner of End turn goes over its edge, to the thumb. */
function sideways(W: number, H: number, from: number): Parts {
  const top = from + 4, L = W - EDGE_W, her = 146, end = 108, hero = clamp(W * 0.25, 142, 236), x = EDGE + her + 8;
  const handH = clamp(H * 0.26, 82, 104), hand: Rect = { x, y: H - handH - EDGE, w: W - her - end - 4 * 8 - EDGE, h: handH };
  const foot = Math.min(hand.y, H - EDGE - END_H) - 5, feet = foot - FEET_H - 11, counters = H - EDGE - COUNTERS_H;
  const shell = Math.min(SHELL_H, counters - 4 - top - PLATE_H - TAP - 4);
  return {
    upright: false, hand, feet, stands: feet,
    health: { x: EDGE, y: top, w: her - 6, h: PLATE_H },
    shell: { x: EDGE, y: counters - 4 - shell, w: her, h: shell },
    counters: { x: EDGE, y: counters, w: her, h: COUNTERS_H },
    end: { x: W - EDGE - end, y: H - EDGE - Math.max(END_H, handH), w: end, h: Math.max(END_H, handH) },
    hero: { x, y: top, w: hero, h: foot - top },
    jars: { x: x + 5, y: feet + FEET_H + 1 - TAP - 4, w: Math.min(hero, 3 * TAP + 8), h: TAP + 4 },
    foes: { x: x + hero + 4, y: top, w: L - EDGE - x - hero - 4, h: foot - top },
    field: { x, y: from, w: L - x, h: feet - from },
  };
}

/** Held upright, from the top: the foes across the page, what is hers beside herself, the hand in two rows, and at the foot her energy, UNDO and END TURN. */
function upright(W: number, H: number, from: number): Parts {
  const top = from + 4, w = W - 2 * EDGE, her = 160, card = clamp(H * 0.123, 82, 104);
  const strip = H - EDGE - COUNTERS_H, hand: Rect = { x: EDGE, y: strip - 8 - 2 * card - 6, w, h: 2 * card + 6 };
  const block = clamp(H * 0.245, PLATE_H + 4 + SHELL_LEAST, PLATE_H + 4 + SHELL_H), y = hand.y - 8 - block, x = EDGE + her + 6;
  const hero: Rect = { x, y, w: W - EDGE - x, h: block }, feet = y - 6 - PLATE_TALL - 3;
  return {
    upright: true, hand, feet, hero, stands: y + block - PLATE_H - 4,
    health: { x: EDGE, y, w: her, h: PLATE_H },
    shell: { x: EDGE, y: y + PLATE_H + 4, w: her, h: block - PLATE_H - 4 },
    counters: { x: EDGE, y: strip, w: 146, h: COUNTERS_H },
    end: { x: EDGE + 146 + 6, y: strip, w: w - 152, h: COUNTERS_H },
    jars: { x: x + hero.w - 3 * TAP - 8, y: y + block - PLATE_H, w: 3 * TAP + 8, h: PLATE_H },
    foes: { x: EDGE, y: top, w, h: y - 6 - top },
    field: { x: 0, y: from, w: W, h: y - 4 - from },
  };
}

/** Those the fight began with, each in its place, alive or not; and who has come since at the end, or before the one he was put before: the shell the Dowager left bars the way to her. */
export function rowOf(began: readonly Foe[], alive: readonly Foe[]): readonly Foe[] {
  const row = began.map((x) => alive.find((e) => e.uid === x.uid) ?? x);
  for (const [i, e] of alive.entries()) {
    if (row.some((x) => x.uid === e.uid)) continue;
    const next = alive.slice(i + 1).map((x) => row.findIndex((y) => y.uid === x.uid)).find((k) => k >= 0);
    row.splice(next ?? row.length, 0, e);
  }
  return row;
}

/** The fight's layout on a phone. `began`: the foes the fight began with, each of whom keeps its place. */
export function phoneLayout(box: DesignBox, foes: readonly EnemyView[], began: readonly Foe[]): Layout {
  const { w, h: H } = box.size, from = roomFrom(box.size), W = H > w ? w : w - EDGE_W;
  const alive = foes.map((e): Foe => ({ uid: e.uid as unknown as number, enemy: e.enemy as string }));
  const all = rowOf(began, alive);
  const outside = (e: Foe): boolean => !inSuit(e.enemy, all), row = (all.filter(outside).length <= 5 ? all : alive).filter(outside);
  // Five on a narrow page: their marks take a row more.
  const parts = partsOf(box.size), p = parts.upright && row.length > 4 ? { ...parts, feet: parts.feet - 20 } : parts;
  // Upright the page is narrow, and what is as wide as it is high is small there anyway: no foe stands higher than on its side.
  const most = Math.min(210, p.feet - from - INTENT_H - 4), she = Math.round(p.upright ? p.stands - p.hero.y - 8 : most * 0.88);
  const sized = row.map((e) => {
    const height = fromAbove(e.enemy) ? p.feet - from + 6 : Math.min(most / risesOf(e.enemy), she * tallOf(e.enemy)), [before, behind] = reachOf(e.enemy).map((n) => n * height) as [number, number];
    return { ...e, height, before, wide: before + behind };
  });
  // Each has its slot, no narrower than its plate reads at; what it reaches past that is behind its neighbour, never pressed as it.
  const gap = 4, room = p.foes.w - gap * (row.length - 1), least = Math.min(136, room / Math.max(1, row.length));
  const want = sized.map((e) => Math.max(least, e.wide)), over = want.reduce((n, w) => n + w, 0) - room, spare = want.reduce((n, w) => n + w - least, 0);
  const slots = want.map((w) => (over <= 0 ? w : w - (over * (w - least)) / Math.max(1, spare)));
  let x = p.foes.x + Math.max(0, -over) * (row.length === 1 ? 0.5 : 0.6);
  const placed = new Map<number, Placed>();
  sized.forEach((e, i) => {
    const slot = slots[i]!, k = fromAbove(e.enemy) ? 1 : Math.min(1, slot / e.wide), before = e.before * k, behind = (e.wide - e.before) * k;
    const feet = x + (slot - e.wide * k) / 2 + before, height = e.height * k, plate = Math.min(190, slot);
    const left = Math.max(x, Math.min(x + slot - plate, feet - plate / 2));
    placed.set(e.uid, {
      id: `e${e.uid}`, feet: { x: Math.round(feet), y: p.feet }, height: Math.round(height), before, behind,
      plate: { x: Math.round(left), y: p.feet + 1, w: Math.round(plate), h: FEET_H },
      intent: { x: Math.round(left + plate / 2), y: Math.round(Math.max(from + INTENT_H + 2, p.feet - height * risesOf(e.enemy) - 6)) },
    });
    x += slot + gap;
  });
  // Nothing of them goes past the frame's outer edge; and whoever stands at it has room there to stir: its tail was cut off (a player, 2026-12-27).
  const standing = sized.map((e) => ({ enemy: e.enemy, x: placed.get(e.uid)!.feet.x, height: placed.get(e.uid)!.height })), back = backBy(standing, W - RIM);
  if (!p.upright) for (const [i, e] of sized.entries()) {
    const q = placed.get(e.uid)!, at = standing[i]!, by = back + backBy([{ ...at, x: at.x - back }], W - RIM - STIRS);
    if (by > 0) placed.set(e.uid, { ...q, feet: { ...q.feet, x: q.feet.x - by }, plate: { ...q.plate, x: q.plate.x - by }, intent: { ...q.intent, x: q.intent.x - by } });
  }
  const suit = row.find((e) => e.enemy === SUIT);
  if (suit !== undefined) for (const e of alive) if (!outside(e)) placed.set(e.uid, lordAt(`e${e.uid}`, e.enemy, placed.get(suit.uid)!, onKnees(foes), true));
  // The shell she sheds stands whole behind her, in the picture; its number is over its collar.
  const steps = pitOf(foes), slope = steps === null ? { up: 0, on: 0 } : inPit(steps, true);
  // Her ground ends where the first of them begins, or its sign. Held upright they are not on it.
  const hers: Hers = { from: p.upright ? p.hero.x : sidesOf(W)[0], to: p.upright ? W - EDGE : Math.max(p.foes.x - 0.15 * she, Math.min(p.foes.x + p.foes.w, ...sized.map((e) => ((q) => Math.min(q.feet.x - q.before, q.intent.x - SIGN_HALF))(placed.get(e.uid)!)))) };
  const heroX = Math.round((p.upright ? Math.max(p.hero.x + p.hero.w * 0.46, p.hero.x + she * 0.98) : p.hero.x + she * 0.56) + slope.on * she), heroY = Math.round(p.stands - slope.up * she);
  const casts = castsAt({ x: heroX, tall: she }, hers), cast = (x: number): Rect => ({ x: Math.round(x - 40), y: Math.round(Math.max(p.hero.y + 2, heroY - she * 0.921 * 1.14 - 28)), w: 80, h: 24 });
  return {
    bar: { x: 0, y: 0, w: W, h: from },
    window: { x: 0, y: from, w: W, h: H - from },
    stage: { x: 0, y: from, w: W, h: H - from },
    bandTop: p.hand.y - 3,
    hand: p.hand,
    ground: p.field,
    floor: p.stands,
    figures: [
      { id: "player", feet: { x: heroX, y: heroY }, height: she, before: she * 0.4, behind: she * 0.4, plate: { ...p.health, x: p.health.x + HEART, w: p.health.w - HEART }, intent: { x: heroX, y: heroY - she } },
      ...foes.map((e) => placed.get(e.uid as unknown as number)!),
    ],
    shell: p.shell,
    counters: p.counters,
    rack: p.jars,
    // What is hers stands in her margin, and at her feet her jars.
    feet: { from: p.upright ? p.foes.x : p.jars.x + p.jars.w + 4, to: W - RIM - 14, y: p.feet + 1 },
    hers,
    cast: { lies: cast(casts.lies), stands: cast(casts.stands) },
  };
}

/** How many of her relics there is room for beside her purse and under it, two by two, before her Shell begins (pages/edges.ts). */
export const relicsIn = (size: DesignBox["size"]): number => (({ health, shell }) => 2 * Math.max(1, Math.floor((shell.y - health.y - health.h) / (TAP + 1))))(partsOf(size));
/** Where the tags of her cards in play stand (`PhoneSheet`), from the top. */
export const tagsAt = (size: DesignBox["size"]): number => partsOf(size).hero.y;
/** Under this width a phone held sideways has the orders that hang (`PhoneSheet`) nearer to her, off the sign over the one that gives them; and a note over her head, held by a finger, may lie on them. */
const SMALL = 800;
/** The top of the picture from her side on; as far as an order that hangs there, if one does and there is room beside it. */
export const skyOf = (size: DesignBox["size"], order: boolean): Rect => (({ hero, foes }) => ({ x: hero.x - 4, y: hero.y - 2, w: (order && size.w >= SMALL ? foes.x - 20 : foes.x + foes.w) - hero.x + 4, h: hero.h }))(partsOf(size));
/** The three places for jars, side by side. */
export const phoneJars = (rack: Rect): readonly Rect[] => [0, 1, 2].map((i) => ({ x: Math.round(rack.x + 1 + (i * (rack.w - 2)) / 3), y: rack.y + 1, w: Math.floor((rack.w - 6) / 3), h: rack.h - 2 }));

/** The most entries in one row, and the room each has to have there: with less a name has none. Two rows reach a little into the margins over and under the hand's own height, so that each holds an initial and a name of two lines. */
const ONE_ROW = 6, ONE_W = 80, REACH = { up: 5, down: 2, between: 4 } as const;
/** How wide each of the hand's places has to be, in a row so high: with its sum's sign, or without. */
export type Needs = (h: number) => readonly number[];
/**
 * The hand's places: side by side, and never smaller than a thumb; with more than one row holds, in two, few cards in the lower one. Alike, but for a card whose name or sum needs more: it takes that from those that have it to spare.
 * How many rows they stand in goes by their number alone: "2×6" became "20" as she moulted, two rows became one, and her finger came down on another card (a player, 2026-12-27).
 */
export function phoneSpots(n: number, { w: room, h }: Rect, needs: Needs = () => []): readonly HandSpot[] {
  const tall = h > 2 * 80, high = tall ? (h - 6) / 2 : (h + REACH.up + REACH.down - REACH.between) / 2;
  /** The hand with so many in its upper row, each column as wide as the cards in it need. */
  const inRows = (above: number, high: number, gap: number, most: number) => {
    const free = room - gap * (above - 1), of = needs(high), wide = Array.from({ length: above }, (_, i) => Math.max(TAP, of[i] ?? 0, of[i + above] ?? 0));
    return { above, high, gap, free, w: shareOut(free, wide, TAP).map((x, i) => Math.floor(Math.max(Math.min(x, wide[i]!), Math.min(most, x)))) };
  };
  const two = n > 3 && (n > ONE_ROW || n * (ONE_W + 10) - 10 > room), { above, w, gap, free, high: deep } = two ? inRows(Math.ceil(n / 2), high, 7, 150) : inRows(n, tall ? high : h, 10, 110);
  const x0 = two ? 0 : (free - w.reduce((x, y) => x + y, 0)) / 2, at = w.map((_, i) => Math.round(x0 + w.slice(0, i).reduce((x, y) => x + y + gap, 0))), from = tall ? (two ? 0 : deep + 6) : two ? -REACH.up : 0;
  return Array.from({ length: n }, (_, i): HandSpot => ({ x: at[i % above]!, y: i < above ? from : tall ? deep + 6 : from + deep + REACH.between, w: w[i % above]!, h: deep, narrow: true, inSight: w[i % above]! }));
}

/** A card of the hand: its initial, its sum, its name, and what of its miniature there is room for. Marked to be given, it is cut out of the page; glued into her hand, it has the glue along its foot. */
export function PhoneCard(props: { readonly card: HandCard; readonly spot: EntrySpot; readonly state: CardState; readonly peek: "more" | "less" | null; readonly goes?: string | null; readonly glued?: boolean; /** Its place is bare: it is under the finger. */ readonly bare?: boolean; readonly measure: Measure }): ReactNode {
  const { card, spot, state } = props, goes = props.goes ?? null, out = state.up || goes !== null;
  const strip = goes ?? (props.glued === true ? "Glued" : null);
  return (
    <span data-phone-card="" data-then={props.peek ?? undefined} data-goes={goes ?? undefined} style={{ position: "absolute", inset: 0, display: "block", visibility: props.bare === true ? "hidden" : undefined, transform: out ? `translateY(${spot.h < 70 ? -1 : -8}px)` : "none", transition: "transform .12s ease-out" }}>
      <Entry face={card.face} w={spot.w} h={spot.h} written={spot.as} paint={state.playable} says={card.says} cut={out} measure={props.measure} />
      {strip !== null && <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "1px 2px 3px", background: goes !== null ? "var(--focus)" : "#5f4a1c", color: goes !== null ? "var(--ink)" : "#fff8df", fontSize: 14, lineHeight: 1.05, textAlign: "center" }}>{strip}</span>}
    </span>
  );
}

/** An explanation held open is one of the hand's. */
const toldInHand = (): boolean => ((o) => o?.pinned === true && (o.from ?? o.el).closest("[data-hand-card]") !== null)(tips.get());

/** The card picked up, whole, over her, where no foe is, with what it waits for at its foot; one that can't be played says why. A jar's words stand there, over its place. A hold opens the card's explanation, which has its face too: then that is what is read, and the card is put down. */
export function PhoneLook(props: { readonly box: DesignBox; readonly card: HandCard; readonly state: CardState; readonly measure: Measure; readonly jar: boolean; readonly without: Without | null; readonly onDrop: () => void }): ReactNode {
  const means = useMeanings(props.card.face.text);
  const told = useSyncExternalStore(tips.subscribe, toldInHand, toldInHand);
  useEffect(() => { if (told && props.state.up) props.onDrop(); }, [told]);
  if (told) return null;
  const { card, state } = props, p = partsOf(props.box.size), r = p.hero;
  const foot = state.up ? (card.answer === undefined ? AT_A_FOE : AGAIN) : (card.why ?? null);
  const own: CSSProperties = { pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" };
  if (props.jar && card.tip !== undefined)
    return (
      <span className="tip" data-peek="" aria-hidden="true" style={{ ...own, position: "absolute", left: r.x, width: r.w, bottom: props.box.size.h - p.jars.y + 12, boxSizing: "border-box", padding: "7px 10px 9px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", fontSize: 14, lineHeight: 1.25 }}>
        <b className="display" style={{ display: "block", fontSize: 17 }}>{card.tip.title}</b>
        {card.tip.line}
        {state.up && <b style={{ display: "block", marginTop: 4, color: "var(--focus)" }}>{foot}</b>}
        {state.up && card.answer != null && <Again at={card.answer} />}
      </span>
    );
  const face = wordedOf(card.face), laid = LOOK_PX.map((px) => slipOf(face, r.w + 8, px, r.h + 6, foot ?? undefined, props.measure)).find((x) => x.h <= r.h + 6) ?? slipOf(face, r.w + 8, 14, r.h + 6, foot ?? undefined, props.measure);
  // A finger held on a card reads it, and the shell opens no words then: they stand beside it for as long as the finger does, under what the foes mean to do.
  const beside = r.x - 4 + laid.w + 6, says = !state.up && (props.without !== null || means !== undefined);
  return (<>
    {says && (
      <span className="tip" data-region="means" aria-hidden="true" style={{ ...own, position: "absolute", left: beside, top: r.y + INTENT_H + 22, width: Math.min(MEANS_W, p.foes.x + p.foes.w - beside), boxSizing: "border-box", padding: "5px 10px 8px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", lineHeight: 1.2, ["--fs-sm" as string]: "15px" }}>
        {props.without !== null && <Lacks {...props.without} />}
        {means?.node}
      </span>
    )}
    <span data-peek="" data-peek-of={card.uid} data-tip-clear="" aria-hidden="true" style={{ ...own, ...at({ x: r.x - 4, y: r.y, w: laid.w, h: laid.h }) }}>
      <EntrySlip face={{ ...card.face, uid: -1 }} laid={laid} paint={state.playable} foot={foot ?? undefined} press={state.up && card.answer != null} />
      {/* It says to press again, so a press on it is one. */}
      {state.up && card.answer != null && <Again at={card.answer} />}
    </span>
  </>);
}
const Again = (props: { readonly at: ActionKey }): ReactNode => <ActionButton actionKey={props.at} tip={null} control="again" style={{ position: "absolute", inset: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none", pointerEvents: "auto" }}>{null}</ActionButton>;
/** How wide what a card's words mean stands beside it. */
const MEANS_W = 300;
/** The sizes of a slip's words, the largest first. */
const LOOK_PX = [17, 16, 15, 14] as const;

/** The sizes of what fight.tsx draws for a desk. */
export function PhoneSheet(props: { readonly box: DesignBox; readonly foes: number }): ReactNode {
  const p = partsOf(props.box.size), slot = Math.floor(p.foes.w / Math.max(1, props.foes)) - 4;
  const F = '[data-form="phone"] [data-region="fight"]', tight = slot < 128;
  return (
    <style>{`
${F} [data-chip-glyph] { min-width: 0 !important; min-height: 0 !important; margin: 0 !important; }
${F} [data-intent-of] { justify-content: center; gap: 3px !important; width: max-content; scale: none !important; }
${F} :not([data-over]) > [data-intent-of] { flex-wrap: wrap; max-width: ${slot}px; }
${F} [data-intent-of][style*="outline"] { outline-width: 2px !important; outline-offset: 2px !important; box-shadow: 0 0 0 5px var(--paper) !important; }
${F} [data-region="other-blow"] { padding: 1px 5px !important; font-size: 16px !important; }
${F} [data-region="moult"] { gap: ${lowOn(p.shell) ? 1 : 5}px !important; padding: ${lowOn(p.shell) ? "1px 7px 0" : "5px 7px 7px"} !important; height: ${p.shell.h}px !important; box-sizing: border-box; justify-content: space-between; }
${F} [data-region="shell"] .display { font-size: 34px !important; }
${F} [data-region="shell"] .display > span[style*="fs-lg"] { font-size: 16px !important; }
${F} [data-region="shell"] > span:first-child > span:first-child { font-size: 15px !important; }
${F} [data-region="shell"] > span > span:has(+ .display > :nth-child(3)), ${F} [data-region="shell"] > span > span:has(+ .display > [data-range]), ${F} [data-region="shell"] [data-range] ~ [data-most] { display: none !important; }
${F} [data-control="moult"] { padding: ${lowOn(p.shell) ? "0 8px" : "2px 8px"} !important; }
${F} [data-control="moult"] .display { font-size: ${lowOn(p.shell) ? 18 : 21}px !important; }
${F} [data-control="moult"] .display[class] + [aria-label] .display { font-size: ${lowOn(p.shell) ? 22 : 26}px !important; }
${F} [data-control="moult"] .display[class] + [data-full][aria-label] .display { font-size: 18px !important; }
${F} [data-region="band"] > .col { flex-direction: row; align-items: center; padding: 0 3px !important; }
${F} [data-region="band"] > .col > span { min-height: 46px; min-width: 44px; gap: 3px !important; justify-content: center; }
${F} [data-region="band"] > .col > span:first-child { font-size: 26px !important; }
${F} [data-region="band"] > .col > span:first-child > span:last-child { align-self: center !important; padding: 4px 0 0 !important; font-size: 16px !important; }
${F} [data-region="band"] > .col > span:not(:first-child) { font-size: 18px !important; }
${F} [data-region="band"] > .col [data-glyph], ${F} [data-region="band"] > .col svg { width: 18px !important; height: 18px !important; }
${F} [data-region="band"] > .row { right: ${EDGE}px !important; bottom: ${EDGE}px !important; width: ${p.end.w}px; height: ${p.end.h}px; flex-direction: ${p.upright ? "row" : "column"}; align-items: stretch !important; gap: 6px !important; }
${F} [data-region="band"] > .row button { min-width: 0 !important; min-height: ${TAP}px !important; flex: 1; font-size: 18px !important; padding: 2px 4px !important; }
${F} [data-region="band"] > .row > [data-control="undo"] { flex: 0 0 ${p.upright ? 78 : TAP}px !important; flex-direction: row !important; gap: 6px !important; font-size: 15px !important; }
/* What it costs her and its name, two lines clear of the button's own frame. */
${F} [data-control="end-turn"] > span { gap: 0 !important; } ${F} [data-control="end-turn"] :is(svg, [data-glyph]) { width: 17px !important; height: 17px !important; }
${F} [data-region="band"] > .row > [data-control="give"] { width: auto !important; font-size: 15px !important; padding: 0 2px !important; }
${F} [data-control="give"] > span { gap: 0 !important; }
${F} [data-control="give"] :is(svg, [data-glyph]) { width: 17px !important; height: 17px !important; }
${F} [data-region="choice"] { right: auto !important; bottom: auto !important; left: ${p.hero.x}px; top: ${p.hero.y}px; width: ${p.hero.w}px !important; padding: 7px 9px 9px !important; font-size: 16px !important; z-index: calc(var(--z-live) + 2); }
${tight ? `${F} [data-region="play-says"] { padding: 1px 4px !important; font-size: ${slot < 90 ? 13 : 18}px !important; }
` : ""}${F} [data-region="did"] { font-size: 15px !important; padding: 2px 9px 4px !important; }
${F} [data-region="cast"] { gap: 3px !important; }
${F} [data-region="cast"] .display { font-size: 18px !important; }
${F} [data-region="in-play"] { left: ${p.hero.x}px !important; top: ${p.hero.y}px !important; max-width: ${p.hero.w}px !important; }
${F} [data-region="orders"] { left: ${Math.round(p.foes.x - (p.upright ? 0 : 16 + Math.max(0, SMALL - props.box.size.w) * 0.34))}px !important; top: ${p.foes.y + 4}px !important; width: ${p.upright ? 190 : 130}px !important; padding: 3px 5px 5px !important; }
${F} [data-region="orders"] > span { font-size: 16px !important; margin-bottom: 0 !important; }
${F} [data-region="says"] { font-size: 16px !important; max-width: 210px !important; padding: 5px 11px 7px !important; }
`}</style>
  );
}
