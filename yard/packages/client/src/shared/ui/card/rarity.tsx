// A card's rarity on its face (the owner, 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual indication.
// Some sort of visual indication"). Chosen by looking at three treatments drawn as real cards (shots/rarity/,
// notes/tidy.notes.md): a mark by the cost, the name bar's trim, and a printed corner with the frame in the rarity's
// ink. The corner won: a common or a starter keeps the plain slate frame; an uncommon's frame is a middle blue with a
// small pale blue corner on its top right and a diamond in it (skin B; skin A's both a steel); a rare's frame is gold
// with a large gold corner and a star. So the
// three differ by shape as well as colour (no corner, a small corner and a diamond, a large corner and a star), the
// frame carries it where a hand's overlap hides the corner, and the marks sit clear of the type's bar and the cost.
// A Junk card and a card given (rarity special) are plain.

import type { ReactNode } from "react";
import { useId } from "react";
import type { CardId, Content, Rarity } from "@yard/core";
import { useTip } from "../Tip.tsx";
import { useTapPad } from "../TapPad.tsx";
import { useForm } from "../../layout/phone.ts";

/** The rarities a face marks. */
export type Marked = "uncommon" | "rare";

export function marked(r: Rarity): Marked | null {
  return r === "uncommon" || r === "rare" ? r : null;
}

/** A card's rarity, from content; a card content does not know (none in play) reads as special, unmarked. */
export function rarityOf(content: Content, card: CardId | string): Rarity {
  return content.cards[card as CardId]?.rarity ?? "special";
}

/** Each marked rarity's ink (the skin's `card.rarity`) and its glyph's. */
const INK: { readonly [M in Marked]: { readonly fill: string; readonly glyph: string; readonly frame: string } } = {
  uncommon: { fill: "var(--rarity-uncommon)", glyph: "var(--on-rarity-uncommon)", frame: "var(--rarity-uncommon-frame)" },
  rare: { fill: "var(--rarity-rare)", glyph: "var(--on-rarity-rare)", frame: "var(--rarity-rare-frame)" },
};

/** The frame's ink for a rarity, or null to keep the card's own frame. */
export function rarityFrame(r: Rarity): string | null {
  const m = marked(r);
  return m === null ? null : INK[m].frame;
}

/** A diamond and a five-pointed star, each in a 10 by 10 box. */
const GLYPH: { readonly [M in Marked]: string } = {
  uncommon: "M5 0.7L9.3 5L5 9.3L0.7 5Z",
  rare: "M5 0.2L6.08 3.52L9.57 3.52L6.74 5.57L7.82 8.88L5 6.83L2.18 8.88L3.26 5.57L0.43 3.52L3.92 3.52Z",
};

/** The corner's leg as a share of the card's width, and its least, in px: an uncommon's small, a rare's large. */
const LEG: { readonly [M in Marked]: { readonly share: number; readonly min: number } } = {
  uncommon: { share: 0.17, min: 16 },
  rare: { share: 0.23, min: 22 },
};

/** The corner's leg on a face `w` wide; `fit`, the largest a rare's may be, scales both down alike (a plaque a line high). */
function leg(m: Marked, w: number, fit?: number): number {
  const at = (x: Marked) => Math.max(LEG[x].min, w * LEG[x].share);
  return Math.round(at(m) * (fit === undefined ? 1 : Math.min(1, fit / at("rare"))));
}

/** How much of the name bar's right end the corner covers, so the name stops short of it. */
export function rarityCornerRoom(r: Rarity, w: number, fit?: number): number {
  const m = marked(r);
  return m === null ? 0 : Math.round(leg(m, w, fit) * 0.55);
}

/** What a mark's tooltip says: the legend, where a player points. */
export const RARITY_WORDS: { readonly [M in Marked]: { readonly title: string; readonly line: string; readonly page: string } } = {
  uncommon: { title: "Uncommon", line: "", page: "t:card-reward" },
  rare: { title: "Rare", line: "A boss offers only rares.", page: "t:rare-pity" },
};

/** A rarity in a sentence, for words that say it where its corner takes no tap (a phone's IN PLAY plaque). */
export function raritySaid(r: Rarity): string {
  const m = marked(r);
  if (m === null) return "";
  const w = RARITY_WORDS[m];
  return w.line === "" ? `${w.title}.` : `${w.title}. ${w.line}`;
}

/**
 * The printed corner on a face's top right: a right triangle in the rarity's ink, its long side ruled in the frame's
 * ink, its glyph knocked out in the card's ink, set in the face's box at its very corner so it runs into the frame (which
 * the face draws in the same ink, `rarityFrame`) and is cut by the frame's round corner (`radius`) or by skin A's
 * Attack cut (`cut`, px). Pointing at it says what it means: the legend, where a player looks.
 */
export function RarityCorner(props: { readonly rarity: Rarity; readonly w: number; readonly radius: number; readonly cut?: number | undefined; readonly fit?: number; readonly quiet?: boolean }) {
  const m = marked(props.rarity);
  const tip = useTip(m === null ? { title: "", line: "" } : RARITY_WORDS[m], { focusable: false });
  // On a phone the corner is pressed as a tap's size: its triangle is drawn inside a box that holds the pad, since the
  // triangle's own clip would cut the pad (DESIGN 1.1 sizes; unit hermark-phone, verify r1: a raised card's corner was
  // pressed in 16 by 16). `quiet`: drawn only, its holder's words say it (an IN PLAY plaque on a phone).
  const phone = useForm() === "phone";
  const pad = useTapPad(phone && props.quiet !== true);
  if (m === null) return null;
  const L = leg(m, props.w, props.fit);
  const g = L * 0.42;
  const c = Math.min(props.cut ?? 0, L - 1);
  const clip = { overflow: "hidden", borderTopRightRadius: props.radius, clipPath: c > 0 ? `polygon(0 0, ${L - c}px 0, 100% ${c}px, 100% 100%)` : "polygon(0 0, 100% 0, 100% 100%)" } as const;
  const svg = (
    <svg width={L} height={L} viewBox={`0 0 ${L} ${L}`} style={{ display: "block" }} aria-hidden="true">
      <path d={`M0 0H${L}V${L}Z`} style={{ fill: INK[m].fill }} />
      <path d={`M0 0L${L} ${L}`} style={{ stroke: "var(--card-frame)", strokeWidth: 1.5 }} />
      <path d={GLYPH[m]} transform={`translate(${L - g - L * 0.12 - (c > 0 ? c * 0.35 : 0)} ${L * 0.12 + (c > 0 ? c * 0.35 : 0)}) scale(${g / 10})`} style={{ fill: INK[m].glyph }} />
    </svg>
  );
  if (phone && props.quiet === true)
    return (
      <span data-rarity-mark={m} aria-hidden="true" style={{ position: "absolute", right: 0, top: 0, width: L, height: L, zIndex: 1, pointerEvents: "none", ...clip }}>
        {svg}
      </span>
    );
  if (phone)
    return (
      <span {...tip} data-rarity-mark={m} role="img" aria-label={RARITY_WORDS[m].title} style={{ ...pad.style, position: "absolute", right: 0, top: 0, width: L, height: L, zIndex: 1 }}>
        <span style={{ position: "absolute", inset: 0, ...clip }}>{svg}</span>
        {pad.node}
      </span>
    );
  return (
    <span {...tip} data-rarity-mark={m} role="img" aria-label={RARITY_WORDS[m].title} style={{ position: "absolute", right: 0, top: 0, width: L, height: L, overflow: "hidden", borderTopRightRadius: props.radius, zIndex: 1, clipPath: clip.clipPath }}>
      {svg}
    </span>
  );
}

/** The burst's rays: wedges round the middle of a 100 by 100 box, every other one inked. */
const RAYS = Array.from({ length: 18 }, (_, k) => {
  // Turned a quarter of a ray, so no ray's edge lies level with the card's edges.
  const a = ((k * 2 + 0.5) * 2 * Math.PI) / 36;
  const b = ((k * 2 + 1.5) * 2 * Math.PI) / 36;
  const p = (t: number) => `${(50 + 80 * Math.cos(t)).toFixed(1)} ${(50 + 80 * Math.sin(t)).toFixed(1)}`;
  return `M50 50L${p(a)}L${p(b)}Z`;
}).join("");

/**
 * A rare offered (a reward, the Fence) is a find: behind the card a printed burst of gold rays, as a pulp cover sets
 * its star, fading out from the card's edges; and once, as the screen opens, a glint across the card (run/style.ts
 * `.find-glint`, off under reduced motion and at Instant). Nothing counts down. Anything else is drawn as it is.
 */
export function Find(props: { readonly rarity: Rarity; readonly children: ReactNode }) {
  const id = useId();
  if (props.rarity !== "rare") return <>{props.children}</>;
  return (
    <span className="find" data-find="rare">
      <svg className="find-rays" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${id}f`}>
            <stop offset="0.45" stopColor="white" stopOpacity="1" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}m`}>
            <rect width="100" height="100" fill={`url(#${id}f)`} />
          </mask>
        </defs>
        <path d={RAYS} mask={`url(#${id}m)`} style={{ fill: INK.rare.fill, opacity: 0.42 }} />
      </svg>
      {props.children}
      <span className="find-glint" aria-hidden="true" />
    </span>
  );
}
