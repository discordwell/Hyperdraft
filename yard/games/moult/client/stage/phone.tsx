// The fight on a phone: where everything stands, how large, and the two things drawn otherwise than on a desk, a card in
// the hand and the card picked up. The page itself is fight.tsx, which asks here when `box.form` is "phone".
//
// Held sideways, from the left: all that is hers in one column under the left thumb (health, Shell, Moult, energy and the
// piles), herself, the foes; the hand along the foot, UNDO and END TURN under the right thumb. A card picked up stands
// whole over her own figure, so no foe is ever under it. A press on a card spends nothing: the next one, on the card, the
// table or a foe, plays it. What a pointer learns by pointing, a finger learns by holding.
//
// Held upright, from the top: the foes, her Shell and Moult beside herself, the hand in two rows, and energy, UNDO and
// END TURN along the foot. Ready and switched off: it waits for the shell to give an upright window a page (its
// layout/screens.ts `boxOf` says "Turn the phone."), and for the map, the shop, the event and the reward to have one.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { CardState } from "../../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { NarrowFace } from "../../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import type { MarkRule } from "../../../../packages/shell/src/ui/hand/marks.ts";
import { marksOf } from "../../../../packages/shell/src/ui/hand/marks.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { Layout, Placed } from "../table.tsx";
import { PHONE_EDGE, roomFrom } from "../pages/frame.ts";
import { INK } from "../skin.tsx";
import { BLOW, blowSaid } from "../../mechanics/words.ts";
import { reachOf, tallOf } from "./outline.ts";
import { backBy, fromAbove, risesOf } from "./reach.ts";
import { SUIT, inSuit, lordAt, onKnees } from "./suit.ts";
import { AGAIN, AT_A_FOE } from "./Rack.tsx";
import { CAST_AT, inPit, pitOf } from "./told.ts";

type Foe = { readonly uid: number; readonly enemy: string };
type Size = DesignBox["size"];

/** What is left at the page's edge, and between two things a thumb presses. */
const EDGE = 6;
/** What of the leaf is left beside the picture's frame. */
const RIM = 8;
const TAP = PHONE.tap;
/** What the edge of the book and its tabs take at the right. */
const EDGE_W = PHONE_EDGE;
/** A foe's plate, one row of health and one of marks, and the room its intent takes over its head. */
const PLATE_H = 50;
/** Her heart, before her health. */
const HEART = 26;
/** The same where the page is narrow and the health's bar goes under its number. */
const PLATE_TALL = 60;
const INTENT_H = 33;

/** UNDO over END TURN, each a thumb high; and the row her energy and her piles stand in. */
const END_H = 2 * TAP + 6;
const COUNTERS_H = 50;
/** Her Shell, her limbs and the moult's control: as tall as they need, and the least they can do with. */
const SHELL_H = 158, SHELL_LEAST = 136;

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
  const top = from + 4, L = W - EDGE_W, her = 146, end = 108, hero = clamp(W * 0.205, 142, 200), x = EDGE + her + 8;
  const handH = clamp(H * 0.26, 82, 104), hand: Rect = { x, y: H - handH - EDGE, w: W - her - end - 4 * 8 - EDGE, h: handH };
  const foot = Math.min(hand.y, H - EDGE - END_H) - 5, feet = foot - PLATE_H - 3, counters = H - EDGE - COUNTERS_H;
  const shell = Math.min(SHELL_H, counters - 4 - top - PLATE_H - TAP - 4);
  return {
    upright: false, hand, feet, stands: feet,
    health: { x: EDGE, y: top, w: her, h: PLATE_H },
    shell: { x: EDGE, y: counters - 4 - shell, w: her, h: shell },
    counters: { x: EDGE, y: counters, w: her, h: COUNTERS_H },
    end: { x: W - EDGE - end, y: H - EDGE - Math.max(END_H, handH), w: end, h: Math.max(END_H, handH) },
    hero: { x, y: top, w: hero, h: foot - top },
    jars: { x, y: foot - PLATE_H - 1, w: Math.min(hero, 3 * TAP + 8), h: PLATE_H },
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
      plate: { x: Math.round(left), y: p.feet + 3, w: Math.round(plate), h: PLATE_H },
      intent: { x: Math.round(left + plate / 2), y: Math.round(Math.max(from + INTENT_H + 2, p.feet - height * risesOf(e.enemy) - 6)) },
    });
    x += slot + gap;
  });
  // Nothing of them goes past the frame's outer edge.
  const back = p.upright ? 0 : backBy(sized.map((e) => ({ enemy: e.enemy, x: placed.get(e.uid)!.feet.x, height: placed.get(e.uid)!.height })), W - RIM);
  if (back > 0) for (const [uid, q] of placed) placed.set(uid, { ...q, feet: { ...q.feet, x: q.feet.x - back }, plate: { ...q.plate, x: q.plate.x - back }, intent: { ...q.intent, x: q.intent.x - back } });
  const suit = row.find((e) => e.enemy === SUIT);
  if (suit !== undefined) for (const e of alive) if (!outside(e)) placed.set(e.uid, lordAt(`e${e.uid}`, e.enemy, placed.get(suit.uid)!, onKnees(foes), true));
  // The shell she sheds stands whole behind her, in the picture; its number is over its collar.
  const steps = pitOf(foes), slope = steps === null ? { up: 0, on: 0 } : inPit(steps, true);
  const heroX = Math.round(Math.max(p.hero.x + p.hero.w * (p.upright ? 0.46 : 0.54), p.hero.x + she * 0.98) + slope.on * she), heroY = Math.round(p.stands - slope.up * she);
  const cast = (from: number): Rect => ({ x: Math.round(heroX + from * she - 40), y: Math.round(Math.max(p.hero.y + 2, heroY - she * 0.921 * 1.14 - 28)), w: 80, h: 24 });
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
    cast: { lies: cast(CAST_AT.lies), stands: cast(CAST_AT.stands) },
  };
}

/** Where the tags of her cards in play stand (`PhoneSheet`), from the top. */
export const tagsAt = (size: DesignBox["size"]): number => partsOf(size).hero.y;
/** The three places for jars, side by side. */
export const phoneJars = (rack: Rect): readonly Rect[] => [0, 1, 2].map((i) => ({ x: Math.round(rack.x + 1 + (i * (rack.w - 2)) / 3), y: rack.y + 1, w: Math.floor((rack.w - 6) / 3), h: rack.h - 2 }));

/** The hand's places: side by side always, and never narrower than a thumb; in a hand of two rows, five to a row, and few cards in the lower one. */
export function phoneSpots(n: number, { w: room, h }: Rect): readonly HandSpot[] {
  const two = h > 2 * 80, high = two ? (h - 6) / 2 : h, above = two && n > 5 ? Math.ceil(n / 2) : 0;
  const line = (of: number, y: number): readonly HandSpot[] => {
    const gap = of <= 6 ? 6 : 3, w = Math.min(84, Math.floor((room - gap * (of - 1)) / Math.max(1, of))), x0 = (room - (w + gap) * of + gap) / 2;
    return Array.from({ length: of }, (_, i) => ({ x: Math.round(x0 + i * (w + gap)), y, w, h: high, narrow: true, inSight: w }));
  };
  return [...line(above, 0), ...line(n - above, two ? high + 6 : 0)];
}

/** Under this width the shell's narrow face leaves a card's name out (NarrowFace.tsx), and ours writes it small. */
const NAMED = 56;
/** Whether a name takes more than three lines at the shell's smallest size (NarrowFace.tsx), and so pushes the card's numbers out at its foot. */
const long = (title: string, w: number): boolean => {
  const most = (w - 10) / (14 * 0.58);
  return title.split(" ").reduce((l, word) => (l.on > 0 && l.on + 1 + word.length <= most ? { n: l.n, on: l.on + 1 + word.length } : { n: l.n + 1, on: word.length }), { n: 0, on: 0 }).n > 3;
};
/** What a card gives, for a face too small for its words: its blow, its Shell, its Might, its cards. */
const MARKS: readonly MarkRule[] = [
  { find: BLOW, glyph: "hit", text: (m) => { const { n, times } = blowSaid(m.input!)!; return times > 1 ? `${times}×${n}` : String(n); } },
  { find: /(?:gain|get) (\d+) Shell/i, glyph: "guard" },
  { find: /(?:gain|get) (\d+) Might/i, glyph: "grit" },
  { find: /draw (\d+)/i, glyph: "draw" },
];

/** A card of the hand: its cost, its name, its mark and its numbers. Picked up, or marked to be given, it stands out of the row; glued into her hand, it has the glue along its foot. */
export function PhoneCard(props: { readonly card: HandCard; readonly spot: HandSpot; readonly state: CardState; readonly peek: "more" | "less" | null; readonly goes?: string | null; readonly glued?: boolean }): ReactNode {
  const { card, spot, state } = props, out = state.up || props.goes != null;
  const cant = card.answer === undefined && !state.playable && card.face.cost !== null, slim = spot.w < NAMED;
  const strip = props.goes ?? (props.glued === true ? "Glued" : null);
  return (
    <span data-phone-card="" data-then={props.peek ?? undefined} data-goes={props.goes ?? undefined} data-cant={cant ? "" : undefined} data-slim={slim ? "" : undefined} data-long={!slim && long(card.face.title, spot.w) ? "" : undefined} data-strip={strip === null ? undefined : ""} style={{ position: "absolute", inset: 0, display: "block", transform: out ? "translateY(-8px)" : "none", transition: "transform .12s ease-out" }}>
      <NarrowFace face={{ ...card.face, art: null, marks: marksOf(card.face.text, MARKS, spot.w < 64 ? 1 : 2) }} w={spot.w} h={spot.h} inSight={spot.w} zone="hand" playable={state.playable} selected={out} says={card.says} />
      {slim && <span className="display" style={{ position: "absolute", left: 2, right: 2, top: 27, fontSize: 12.5, lineHeight: 1.02, textAlign: "center", overflowWrap: "anywhere", hyphens: "auto", color: "var(--on-card)" }}>{card.face.title}{card.face.upgraded ? "+" : ""}</span>}
      {strip !== null && <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "1px 2px 3px", background: props.goes != null ? "var(--focus)" : "#5f4a1c", color: props.goes != null ? "var(--ink)" : "#fff8df", fontSize: 14, lineHeight: 1.05, textAlign: "center" }}>{strip}</span>}
    </span>
  );
}

/** The width a card's face is drawn for (table.tsx `HAND_LAY`): the look is that face, a little smaller. */
const LOOK_W = 190;

/** An explanation held open is one of the hand's. */
const toldInHand = (): boolean => ((o) => o?.pinned === true && (o.from ?? o.el).closest("[data-hand-card]") !== null)(tips.get());

/** The card picked up, whole, over her, where no foe is, with what it waits for at its foot; one that can't be played says why. A jar's words stand there, over its place. A hold opens the card's explanation, which has its face too: then that is what is read, and the card is put down. */
export function PhoneLook(props: { readonly box: DesignBox; readonly card: HandCard; readonly state: CardState; readonly jar: boolean; readonly onDrop: () => void }): ReactNode {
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
      </span>
    );
  return (
    <span data-peek="" data-peek-of={card.uid} data-tip-clear="" aria-hidden="true" style={{ ...own, ...at(r), filter: "drop-shadow(0 3px 6px var(--ink))" }}>
      <span style={{ position: "absolute", left: 0, top: 0, transform: `scale(${r.w / LOOK_W})`, transformOrigin: "0 0" }}>
        <Card face={{ ...card.face, uid: -1 }} w={LOOK_W} h={Math.round((r.h * LOOK_W) / r.w)} zone="peek" playable={state.playable} selected={false} kindWord={false} textLeast={15} />
      </span>
      {foot !== null && <span data-region="waits" className="display" style={{ position: "absolute", left: 0, right: 0, bottom: -2, padding: "3px 6px 4px", background: state.up ? "var(--focus)" : "var(--paper)", color: "var(--ink)", fontSize: 15, lineHeight: 1.1, textAlign: "center" }}>{foot}</span>}
      {/* It says to press again, so a press on it is one. */}
      {state.up && card.answer != null && <ActionButton actionKey={card.answer} tip={null} control="again" style={{ position: "absolute", inset: 0, minHeight: 0, background: "transparent", border: "none", boxShadow: "none", pointerEvents: "auto" }}>{null}</ActionButton>}
    </span>
  );
}

/** The sizes of what fight.tsx draws for a desk. */
export function PhoneSheet(props: { readonly box: DesignBox; readonly foes: number }): ReactNode {
  const p = partsOf(props.box.size), slot = Math.floor(p.foes.w / Math.max(1, props.foes)) - 4;
  const F = '[data-form="phone"] [data-region="fight"]', tight = slot < 128;
  return (
    <style>{`
${F} [data-status], ${F} [data-chip-glyph] { min-width: 0 !important; min-height: 0 !important; margin: 0 !important; }
${F} [data-status] > .display { min-height: 21px !important; padding: 0 3px !important; font-size: 15px !important; gap: 1px !important; }
${F} [data-status] > .display > :is(svg, [data-glyph]), ${F} [data-status] > .display > :is(svg, [data-glyph]) svg { width: 17px !important; height: 17px !important; }
${F} [data-status] { position: relative; } ${F} [data-status]::after { content: ""; position: absolute; inset: -9px -1px -6px; }
${F} [data-status-row] { gap: 3px !important; min-height: 0 !important; flex: 1 0 100%; }
${F} [data-plate-of] [role="img"]:has(> [data-value-of$=".block"]) { width: 24px !important; height: 25px !important; min-width: 0 !important; padding: 0 !important; margin: -3px 0 !important; }
${F} [data-plate-of] [role="img"]:has(> [data-value-of$=".block"]) > svg { width: 24px; height: 26px; }
${F} [data-plate-of] { padding: 2px 4px !important; }
${F} [data-plate-of] > span { gap: 2px 4px !important; }
${F} [data-plate-of] > span > .display { font-size: 18px !important; padding: 0 1px !important; }
${tight ? `${F} [data-plate-owner="enemy"] { padding: 0 4px 2px !important; }
${F} [data-plate-owner="enemy"] > span { gap: 1px 3px !important; }
${F} [data-plate-owner="enemy"] > span > .display { font-size: 16px !important; line-height: 1.1 !important; }
${F} [data-plate-owner="enemy"] [data-hp-bar] { height: 6px !important; }` : ""}
${F} [data-hp-bar] { flex: 1 1 24px !important; min-width: 20px !important; height: 10px !important; }
${F} [data-intent-of] { flex-wrap: wrap; justify-content: center; gap: 2px !important; width: max-content; max-width: ${slot}px; scale: none !important; }
${F} [data-intent-of][style*="outline"] { outline-width: 2px !important; outline-offset: 2px !important; box-shadow: 0 0 0 5px var(--paper) !important; }
${F} span:has(> [data-region="other-blow"]) { left: 0 !important; bottom: auto !important; top: calc(100% + 3px) !important; }
${F} [data-region="other-blow"] { padding: 1px 5px !important; font-size: 15px !important; }
${F} [data-region="moult"] { gap: 5px !important; padding: 5px 7px 7px !important; height: ${p.shell.h}px !important; box-sizing: border-box; justify-content: space-between; }
${F} [data-region="shell"] .display { font-size: 34px !important; }
${F} [data-region="shell"] .display > span[style*="fs-lg"] { font-size: 16px !important; }
${F} [data-region="shell"] > span:first-child > span:first-child { font-size: 15px !important; }
${F} [data-region="shell"] > span > span:has(+ .display > :nth-child(3)) { display: none; }
${F} [data-control="moult"] { padding: 2px 8px !important; }
${F} [data-control="moult"] .display { font-size: 21px !important; }
${F} [data-control="moult"] .display[class] + [aria-label] .display { font-size: 26px !important; }
${F} [data-control="moult"]:disabled .display { font-size: 17px !important; }
${F} [data-region="band"] > .col { flex-direction: row; align-items: center; padding: 0 3px !important; }
${F} [data-region="band"] > .col > span { min-height: 46px; min-width: 44px; gap: 3px !important; justify-content: center; }
${F} [data-region="band"] > .col > span:first-child { font-size: 26px !important; }
${F} [data-region="band"] > .col > span:first-child > span:last-child { align-self: center !important; padding: 4px 0 0 !important; font-size: 16px !important; }
${F} [data-region="band"] > .col > span:not(:first-child) { font-size: 18px !important; }
${F} [data-region="band"] > .col [data-glyph], ${F} [data-region="band"] > .col svg { width: 18px !important; height: 18px !important; }
${F} [data-region="band"] > .row { right: ${EDGE}px !important; bottom: ${EDGE}px !important; width: ${p.end.w}px; height: ${p.end.h}px; flex-direction: ${p.upright ? "row" : "column"}; align-items: stretch !important; gap: 6px !important; }
${F} [data-region="band"] > .row > button { min-width: 0 !important; min-height: ${TAP}px !important; flex: 1; font-size: 18px !important; padding: 2px 4px !important; }
${F} [data-region="band"] > .row > [data-control="undo"] { ${p.upright ? "flex: 0 0 78px !important; " : ""}flex-direction: row !important; gap: 6px !important; font-size: 15px !important; }
${F} [data-region="band"] > .row > [data-control="give"] { width: auto !important; font-size: 15px !important; padding: 0 2px !important; }
${F} [data-control="give"] > span { gap: 0 !important; }
${F} [data-control="give"] :is(svg, [data-glyph]) { width: 17px !important; height: 17px !important; }
${F} [data-region="choice"] { right: auto !important; bottom: auto !important; left: ${p.hero.x}px; top: ${p.hero.y}px; width: ${p.hero.w}px !important; padding: 7px 9px 9px !important; font-size: 16px !important; }
${tight ? `${F} [data-region="play-says"] { padding: 1px 4px !important; font-size: ${slot < 90 ? 13 : 18}px !important; }
` : ""}${F} [data-region="did"] { font-size: 15px !important; padding: 2px 9px 4px !important; }
${F} [data-region="cast"] { gap: 3px !important; }
${F} [data-region="cast"] .display { font-size: 18px !important; }
${F} [data-region="in-play"] { left: ${p.hero.x}px !important; top: ${p.hero.y}px !important; max-width: ${p.hero.w}px !important; }
${F} [data-region="orders"] { left: ${p.foes.x - (p.upright ? 0 : 16)}px !important; top: ${p.foes.y + 4}px !important; width: ${p.upright ? 190 : 130}px !important; padding: 3px 5px 5px !important; }
${F} [data-region="orders"] > span:first-child { font-size: 17px !important; }
${F} [data-region="orders"] > span:not(:first-child) { font-size: 13px !important; margin: 0 !important; }
${F} [data-region="says"] { font-size: 16px !important; max-width: 210px !important; padding: 5px 11px 7px !important; }
${F} [data-phone-card] .card-window { position: absolute !important; right: -2px; top: -28px; width: 22px !important; height: 22px; min-height: 0 !important; overflow: visible !important; color: inherit; }
${F} [data-phone-card] .card-window > :is(svg, [data-glyph]) { position: static !important; translate: none !important; width: 20px !important; height: 20px !important; filter: none !important; }
${F} [data-phone-card] .card:not([data-card-kind="attack"]) .card-window { color: ${INK.flake} !important; }
${F} [data-phone-card] .card > span:has(> .card-cost) { left: 0 !important; top: -3px !important; line-height: 0; }
${F} [data-phone-card] .card-cost { font-size: 20px !important; line-height: 1 !important; margin: 0; }
${F} [data-phone-card] .card > div { top: 26px !important; justify-content: space-evenly; gap: 0 !important; }
${F} [data-phone-card][data-slim] .card > div { justify-content: flex-end; }
${F} [data-phone-card][data-strip] .card > div { bottom: 21px !important; }
${F} [data-phone-card][data-strip]:not([data-slim]) .card [data-card-name] { font-size: 14px !important; }
${F} [data-phone-card] [data-card-name] { line-height: 1.03 !important; }
${F} [data-phone-card][data-long] [data-card-name] { font-size: 12.5px !important; width: calc(100% + 8px) !important; margin: 0 -4px; }
${F} [data-phone-card][data-cant] .card-cost { text-decoration: line-through; text-decoration-color: var(--hot); text-decoration-thickness: 3px; }
[data-form="phone"]:has([data-region="fight"]) #yard-tip[data-tip-open="Moult"] { left: ${p.hero.x}px !important; top: ${p.hero.y}px !important; width: ${p.hero.w}px; box-sizing: border-box; max-height: ${props.box.size.h - p.hero.y - EDGE}px !important; --fs-sm: 14px; --lh-body: 1.22; }
[data-form="phone"]:has([data-region="fight"]) #yard-tip[data-tip-open="Moult"] :is([data-tip-wiki], [data-tip-terms]) { display: none !important; }
`}</style>
  );
}
