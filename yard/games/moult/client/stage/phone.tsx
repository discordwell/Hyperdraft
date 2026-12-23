// The fight on a phone: where everything stands, how large, and the two things drawn otherwise than on a desk, a card in
// the hand and the card picked up. The page itself is fight.tsx, which asks here when `box.form` is "phone".
//
// Held sideways, from the left: all that is hers in one column under the left thumb (health, Shell, Moult, energy and the
// piles), herself, the foes; the hand along the foot, UNDO and END TURN under the right thumb. A card picked up stands
// whole over her own figure, so no foe is ever under it. A press on a card spends nothing: the next one, on the card, the
// table or a foe, plays it. What a pointer learns by pointing, a finger learns by holding.

import type { CSSProperties, ReactNode } from "react";
import type { EnemyView } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import type { CardState } from "../../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { NarrowFace } from "../../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import type { MarkRule } from "../../../../packages/shell/src/ui/hand/marks.ts";
import { marksOf } from "../../../../packages/shell/src/ui/hand/marks.ts";
import type { HandCard } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { Layout, Placed } from "../table.tsx";
import { INK } from "../skin.tsx";
import { beastOf } from "./beasts.ts";
import { reachOf, tallOf } from "./outline.ts";
import { AGAIN, AT_A_FOE } from "./Rack.tsx";

type Foe = { readonly uid: number; readonly enemy: string };

/** What is left at the page's edge, and between two things a thumb presses. */
const EDGE = 6;
const TAP = PHONE.tap;
/** A foe's plate, one row of health and one of marks, and the room its intent takes over its head. */
const PLATE_H = 50;
const INTENT_H = 30;

/** UNDO over END TURN, each a thumb high. */
const END_H = 2 * TAP + 6;

/** The page's parts for a box: those of the fight's `Layout`, and where the card picked up stands. */
function partsOf({ w: W, h: H }: DesignBox["size"]) {
  const top = PHONE.bar + 4, handH = Math.round(Math.max(82, Math.min(104, H * 0.26)));
  const her = 146, end = 108, hero = Math.round(Math.max(142, W * 0.205));
  const hand: Rect = { x: EDGE + her + 8, y: H - handH - EDGE, w: W - her - end - 4 * 8 - EDGE, h: handH };
  const plates = Math.min(hand.y, H - EDGE - END_H) - 5 - PLATE_H, feet = plates - 3;
  const field: Rect = { x: hand.x, y: PHONE.bar, w: W - hand.x, h: plates + PLATE_H + 3 - PHONE.bar };
  return {
    top, hand, plates, feet, field,
    her: { x: EDGE, y: top, w: her, h: H - top - EDGE },
    hero: { x: hand.x, y: top, w: hero, h: plates + PLATE_H - top },
    foes: { x: hand.x + hero + 4, y: top, w: W - EDGE - hand.x - hero - 4, h: feet - top },
    end: { x: W - EDGE - end, y: H - EDGE - Math.max(END_H, handH), w: end, h: Math.max(END_H, handH) },
  };
}

/** Her energy and her piles at the column's foot, and over them her Shell, her limbs and the moult's control. */
const COUNTERS_H = 50;
const SHELL_H = 158;

const shellH = (H: number): number => Math.min(SHELL_H, H - PHONE.bar - 4 - EDGE - COUNTERS_H - 8 - PLATE_H);

/** The fight's layout on a phone. `began`: the foes the fight began with, each of whom keeps its place. */
export function phoneLayout(box: DesignBox, foes: readonly EnemyView[], began: readonly Foe[]): Layout {
  const { w: W, h: H } = box.size, p = partsOf(box.size);
  const alive = foes.map((e): Foe => ({ uid: e.uid as unknown as number, enemy: e.enemy as string }));
  const start = began.map((x) => alive.find((e) => e.uid === x.uid) ?? x);
  const all = [...start, ...alive.filter((e) => !start.some((x) => x.uid === e.uid))];
  const row = all.length <= 5 ? all : alive;
  const most = p.feet - PHONE.bar - INTENT_H - 4, she = Math.round(most * 0.88);
  const sized = row.map((e) => {
    const hangs = beastOf(e.enemy).hangs;
    const height = Math.min(hangs === undefined ? most : most / (1.03 + hangs), she * tallOf(e.enemy)), [before, behind] = reachOf(e.enemy).map((n) => n * height) as [number, number];
    return { ...e, height, before, wide: before + behind };
  });
  // Each has its slot, no narrower than its plate reads at; what it reaches past that is behind its neighbour, never pressed as it.
  const gap = 4, room = p.foes.w - gap * (row.length - 1), least = Math.min(104, room / Math.max(1, row.length));
  const want = sized.map((e) => Math.max(least, e.wide)), over = want.reduce((n, w) => n + w, 0) - room, spare = want.reduce((n, w) => n + w - least, 0);
  const slots = want.map((w) => (over <= 0 ? w : w - (over * (w - least)) / Math.max(1, spare)));
  let x = p.foes.x + Math.max(0, -over) * (row.length === 1 ? 0.5 : 0.6);
  const placed = new Map<number, Placed>();
  sized.forEach((e, i) => {
    const slot = slots[i]!, k = Math.min(1, slot / e.wide), before = e.before * k, behind = (e.wide - e.before) * k;
    const feet = x + (slot - e.wide * k) / 2 + before, height = e.height * k, plate = Math.min(190, slot);
    const left = Math.max(x, Math.min(x + slot - plate, feet - plate / 2));
    placed.set(e.uid, {
      id: `e${e.uid}`, feet: { x: Math.round(feet), y: p.feet }, height: Math.round(height), before, behind,
      plate: { x: Math.round(left), y: p.plates, w: Math.round(plate), h: PLATE_H },
      intent: { x: Math.round(left + plate / 2), y: Math.round(Math.max(PHONE.bar + INTENT_H + 2, p.feet - height - 6)) },
    });
    x += slot + gap;
  });
  const heroX = Math.round(p.hero.x + p.hero.w * 0.54), jars = p.hero;
  const cast = (from: number): Rect => ({ x: Math.round(from), y: p.feet - 26, w: 56, h: 26 });
  return {
    bar: { x: 0, y: 0, w: W, h: PHONE.bar },
    window: { x: 0, y: PHONE.bar, w: W, h: H - PHONE.bar },
    stage: { x: 0, y: PHONE.bar, w: W, h: H - PHONE.bar },
    bandTop: p.plates + PLATE_H + 2,
    hand: p.hand,
    ground: p.field,
    figures: [
      { id: "player", feet: { x: heroX, y: p.feet }, height: she, before: she * 0.4, behind: she * 0.4, plate: { x: p.her.x, y: p.her.y, w: p.her.w, h: PLATE_H }, intent: { x: heroX, y: p.feet - she } },
      ...foes.map((e) => placed.get(e.uid as unknown as number)!),
    ],
    shell: { x: p.her.x, y: H - EDGE - COUNTERS_H - 4 - shellH(H), w: p.her.w, h: shellH(H) },
    counters: { x: p.her.x, y: H - EDGE - COUNTERS_H, w: p.her.w, h: COUNTERS_H },
    rack: { x: jars.x, y: p.plates - 1, w: Math.min(jars.w, 3 * TAP + 8), h: PLATE_H },
    cast: { lies: cast(p.hero.x), stands: cast(p.hero.x + p.hero.w - 56) },
  };
}

/** The three places for jars, side by side. */
export const phoneJars = (rack: Rect): readonly Rect[] => [0, 1, 2].map((i) => ({ x: Math.round(rack.x + 1 + (i * (rack.w - 2)) / 3), y: rack.y + 1, w: Math.floor((rack.w - 6) / 3), h: rack.h - 2 }));

/** The hand's places: side by side always, and never narrower than a thumb. */
export function phoneSpots(n: number, { w: room, h }: Rect): readonly HandSpot[] {
  const gap = n <= 6 ? 6 : 3, w = Math.min(84, Math.floor((room - gap * (n - 1)) / Math.max(1, n))), x0 = (room - (w + gap) * n + gap) / 2;
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + i * (w + gap)), y: 0, w, h, narrow: true, inSight: w }));
}

/** Under this width the shell's narrow face leaves a card's name out (NarrowFace.tsx), and ours writes it small. */
const NAMED = 56;
/** What a card gives, for a face too small for its words: its blow, its Shell, its Might, its cards. */
const MARKS: readonly MarkRule[] = [
  { find: /deal (\d+)(?: damage)?(?:[^.]*?(\d+) times| twice)?/i, glyph: "hit", text: (m) => (m[2] !== undefined ? `${m[2]}×${m[1]}` : / twice/i.test(m[0]) ? `2×${m[1]}` : m[1]!) },
  { find: /(?:gain|get) (\d+) Shell/i, glyph: "guard" },
  { find: /(?:gain|get) (\d+) Might/i, glyph: "grit" },
  { find: /draw (\d+)/i, glyph: "draw" },
];

/** A card of the hand: its cost, its name, its mark and its numbers. Picked up, or marked to be given, it stands out of the row; glued into her hand, it has the glue along its foot. */
export function PhoneCard(props: { readonly card: HandCard; readonly spot: HandSpot; readonly state: CardState; readonly peek: "more" | "less" | null; readonly goes?: string | null; readonly glued?: boolean }): ReactNode {
  const { card, spot, state } = props, out = state.up || props.goes != null;
  const cant = card.answer === undefined && !state.playable && card.face.cost !== null, slim = spot.w < NAMED;
  return (
    <span data-phone-card="" data-then={props.peek ?? undefined} data-goes={props.goes ?? undefined} data-cant={cant ? "" : undefined} style={{ position: "absolute", inset: 0, display: "block", transform: out ? "translateY(-8px)" : "none", transition: "transform .12s ease-out" }}>
      <NarrowFace face={{ ...card.face, art: null, marks: marksOf(card.face.text, MARKS, spot.w < 64 ? 1 : 2) }} w={spot.w} h={spot.h} inSight={spot.w} zone="hand" playable={state.playable} selected={out} says={card.says} />
      {slim && <span className="display" style={{ position: "absolute", left: 2, right: 2, top: 27, fontSize: 12.5, lineHeight: 1.02, textAlign: "center", overflowWrap: "anywhere", hyphens: "auto", color: "var(--on-card)" }}>{card.face.title}{card.face.upgraded ? "+" : ""}</span>}
      {(props.goes != null || props.glued === true) && <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "1px 2px 3px", background: props.goes != null ? "var(--focus)" : "#5f4a1c", color: props.goes != null ? "var(--ink)" : "#fff8df", fontSize: 14, lineHeight: 1.05, textAlign: "center" }}>{props.goes ?? "Glued"}</span>}
    </span>
  );
}

/** The width a card's face is drawn for (table.tsx `HAND_LAY`): the look is that face, a little smaller. */
const LOOK_W = 190;

/** The card picked up, whole, over her, where no foe is, with what it waits for at its foot; one that can't be played says why. A jar's words stand there, over its place. */
export function PhoneLook(props: { readonly box: DesignBox; readonly card: HandCard; readonly state: CardState; readonly jar: boolean }): ReactNode {
  const { card, state } = props, p = partsOf(props.box.size), r = p.hero;
  const foot = state.up ? (card.answer === undefined ? AT_A_FOE : AGAIN) : (card.why ?? null);
  const own: CSSProperties = { pointerEvents: "none", zIndex: "calc(var(--z-live) + 2)" };
  if (props.jar && card.tip !== undefined)
    return (
      <span className="tip" data-peek="" aria-hidden="true" style={{ ...own, position: "absolute", left: r.x, width: r.w, bottom: props.box.size.h - p.plates + 12, boxSizing: "border-box", padding: "7px 10px 9px", background: "var(--ink)", color: "var(--paper)", border: "var(--stroke-hair) solid var(--line)", fontSize: 14, lineHeight: 1.25 }}>
        <b className="display" style={{ display: "block", fontSize: 17 }}>{card.tip.title}</b>
        {card.tip.line}
        {state.up && <b style={{ display: "block", marginTop: 4, color: "var(--focus)" }}>{foot}</b>}
      </span>
    );
  return (
    <span data-peek="" data-tip-clear="" aria-hidden="true" style={{ ...own, ...at(r), filter: "drop-shadow(0 3px 6px var(--ink))" }}>
      <span style={{ position: "absolute", left: 0, top: 0, transform: `scale(${r.w / LOOK_W})`, transformOrigin: "0 0" }}>
        <Card face={{ ...card.face, uid: -1 }} w={LOOK_W} h={Math.round((r.h * LOOK_W) / r.w)} zone="peek" playable={state.playable} selected={false} kindWord={false} textLeast={15} />
      </span>
      {foot !== null && <span data-region="waits" className="display" style={{ position: "absolute", left: 0, right: 0, bottom: -2, padding: "3px 6px 4px", background: state.up ? "var(--focus)" : "var(--paper)", color: "var(--ink)", fontSize: 15, lineHeight: 1.1, textAlign: "center" }}>{foot}</span>}
    </span>
  );
}

/** The sizes of what fight.tsx draws for a desk. */
export function PhoneSheet(props: { readonly box: DesignBox; readonly foes: number }): ReactNode {
  const p = partsOf(props.box.size), slot = Math.floor(p.foes.w / Math.max(1, props.foes)) - 4;
  const F = '[data-form="phone"] [data-region="fight"]';
  return (
    <style>{`
${F} [data-status], ${F} [data-chip-glyph] { min-width: 0 !important; min-height: 0 !important; margin: 0 !important; }
${F} [data-status] > .display { min-height: 21px !important; padding: 0 3px !important; font-size: 15px !important; gap: 1px !important; }
${F} [data-status] > .display > :is(svg, [data-glyph]), ${F} [data-status] > .display > :is(svg, [data-glyph]) svg { width: 17px !important; height: 17px !important; }
${F} [data-status-row] { gap: 3px !important; min-height: 0 !important; flex: 1 0 100%; }
${F} [data-plate-of] [role="img"]:has(> [data-value-of$=".block"]) { width: 24px !important; height: 25px !important; min-width: 0 !important; padding: 0 !important; margin: -3px 0 !important; }
${F} [data-plate-of] [role="img"]:has(> [data-value-of$=".block"]) > svg { width: 24px; height: 26px; }
${F} [data-plate-of] { padding: 2px 4px !important; }
${F} [data-plate-of] > span { gap: 2px 4px !important; }
${F} [data-plate-of] > span > .display { font-size: 18px !important; padding: 0 1px !important; }
${F} [data-hp-bar] { min-width: 20px; height: 10px !important; }
${F} [data-intent-of] { flex-wrap: wrap; justify-content: center; gap: 2px !important; width: max-content; max-width: ${slot}px; scale: none !important; }
${F} [data-intent-of][style*="outline"] { outline-width: 2px !important; outline-offset: 2px !important; box-shadow: 0 0 0 5px var(--paper) !important; }
${F} span:has(> [data-region="other-blow"]) { left: 50% !important; bottom: auto !important; top: calc(100% + 3px) !important; translate: -50% 0 !important; }
${F} [data-region="other-blow"] { padding: 1px 5px !important; font-size: 15px !important; }
${F} [data-region="moult"] { gap: 5px !important; padding: 5px 7px 7px !important; height: ${shellH(props.box.size.h)}px !important; box-sizing: border-box; justify-content: space-between; }
${F} [data-region="shell"] .display { font-size: 34px !important; }
${F} [data-region="shell"] .display > span[style*="fs-lg"] { font-size: 16px !important; }
${F} [data-region="shell"] > span:first-child > span:first-child { font-size: 15px !important; }
${F} [data-region="shell"] > span > span:has(+ .display > :nth-child(3)) { display: none; }
${F} [data-control="moult"] { min-height: 48px !important; padding: 2px 8px !important; }
${F} [data-control="moult"] .display { font-size: 21px !important; }
${F} [data-region="band"] > .col { flex-direction: row; align-items: center; padding: 0 !important; }
${F} [data-region="band"] > .col > span { min-height: 46px; min-width: 44px; gap: 3px !important; justify-content: center; }
${F} [data-region="band"] > .col > span:first-child { font-size: 28px !important; }
${F} [data-region="band"] > .col > span:first-child > span:last-child { align-self: center !important; padding: 4px 0 0 !important; font-size: 16px !important; }
${F} [data-region="band"] > .col > span:not(:first-child) { font-size: 18px !important; }
${F} [data-region="band"] > .col [data-glyph], ${F} [data-region="band"] > .col svg { width: 18px !important; height: 18px !important; }
${F} [data-region="band"] > .row { right: ${EDGE}px !important; bottom: ${EDGE}px !important; width: ${p.end.w}px; height: ${p.end.h}px; flex-direction: column; align-items: stretch !important; gap: 6px !important; }
${F} [data-region="band"] > .row > button { min-width: 0 !important; min-height: ${TAP}px !important; flex: 1; font-size: 18px !important; padding: 2px 4px !important; }
${F} [data-region="band"] > .row > [data-control="undo"] { flex-direction: row !important; gap: 6px !important; font-size: 15px !important; }
${F} [data-region="band"] > .row > [data-control="give"] { width: auto !important; }
${F} [data-region="choice"] { right: auto !important; bottom: auto !important; left: ${p.hero.x}px; top: ${p.top}px; width: ${p.hero.w}px !important; padding: 7px 9px 9px !important; font-size: 16px !important; }
${F} [data-region="did"] { font-size: 15px !important; padding: 2px 9px 4px !important; }
${F} [data-region="cast"] { gap: 3px !important; }
${F} [data-region="cast"] .display { font-size: 18px !important; }
${F} [data-region="in-play"] { left: ${p.hero.x}px !important; top: ${p.top}px !important; max-width: ${p.hero.w}px !important; }
${F} [data-region="orders"] { left: ${p.foes.x}px !important; translate: none !important; top: ${p.top}px !important; padding: 3px 10px 5px !important; max-width: ${Math.min(190, Math.round(p.foes.w * 0.34))}px; box-sizing: border-box; }
${F} [data-region="orders"] > span:first-child { font-size: 19px !important; }
${F} [data-region="orders"] > span:not(:first-child) { font-size: 13px !important; margin: 0 !important; }
${F} [data-region="says"] { font-size: 16px !important; max-width: 210px !important; padding: 5px 11px 7px !important; }
${F} [data-phone-card] .card-window { position: absolute !important; right: -2px; top: -28px; width: 22px !important; height: 22px; min-height: 0 !important; overflow: visible !important; color: inherit; }
${F} [data-phone-card] .card-window > :is(svg, [data-glyph]) { position: static !important; translate: none !important; width: 20px !important; height: 20px !important; filter: none !important; }
${F} [data-phone-card] .card:not([data-card-kind="attack"]) .card-window { color: ${INK.flake} !important; }
${F} [data-phone-card] .card-cost { font-size: 20px !important; margin: -12px 0 0 -4px; }
${F} [data-phone-card] .card > div { top: 26px !important; justify-content: space-evenly; gap: 0 !important; }
${F} [data-phone-card]:has(> span) .card > div { justify-content: flex-end; }
${F} [data-phone-card] [data-card-name] { line-height: 1.03 !important; }
${F} [data-phone-card][data-cant] .card-cost { text-decoration: line-through; text-decoration-color: var(--hot); text-decoration-thickness: 3px; }
[data-form="phone"]:has([data-region="fight"]) #yard-tip[data-tip-open="Moult"] { left: ${p.hero.x}px !important; top: ${p.top}px !important; width: ${p.hero.w}px; box-sizing: border-box; max-height: ${p.her.h}px !important; --fs-sm: 14px; --lh-body: 1.22; }
[data-form="phone"]:has([data-region="fight"]) #yard-tip[data-tip-open="Moult"] :is([data-tip-wiki], [data-tip-terms]) { display: none; }
`}</style>
  );
}
