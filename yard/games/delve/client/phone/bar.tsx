// The run bar on a phone (the YARD kit, delve stage 2, 2026-12-19): the shell's bar stands 48 tall with each of its
// items a finger's size; the game's own items here are too (the depth, the ore, the rest's health). The keepsakes fold
// to one chip (the first one's picture and "+N"), whose tap lists every one with its words; so do the King's keepers'
// things (delve-merge, 2026-12-20: the lane draws each one taken as its own 24 px picture, under a finger's size); the
// ore folds to one chip where the bar has no room for a chip a metal (phone/pages.tsx `phoneBar`).

import type { Observation } from "../../../../packages/core/src/index.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Named } from "../named.tsx";
import { keepsakePage } from "../things.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { keepsakeArt } from "../shape.tsx";
import { KIT_RING } from "../skin.tsx";
import { ListedRows } from "./hand.tsx";
import { BAR_GAP } from "./pages.tsx";
import { SIDE, TAP } from "./rect.tsx";

/**
 * A marked word on a page is a finger high to a finger, as one in an explanation is (the shell's ui/Words.tsx `.kw-in`):
 * its line is 16 px, so a tap a little off it said nothing (the first act by finger, 2026-12-23). Opening
 * lines that scroll keep a word's reach inside its line's foot, which would be room to scroll into; the first morning's
 * three lines are cut at a finger's height, and a word there reaches to their foot. A choice of two lines (views.tsx
 * `PhoneChoice`) keeps its name and its middle for the choice: a word there reaches from under the middle to the foot.
 */
const WORD_CSS = `[data-form="phone"] .kw:not(.kw-in, .kw-link) { position: relative; } [data-form="phone"] .kw:not(.kw-in, .kw-link)::after { content: ""; position: absolute; inset: -14px -6px; } [data-form="phone"] [data-opening-lines=""] .kw::after { bottom: 0; } [data-form="phone"] [data-opening-lines="morning"] .kw::after { bottom: -28px; } [data-form="phone"] [data-under-name] .kw { pointer-events: none; } [data-form="phone"] [data-under-name] .kw::after { inset: 4px -2px -12px; pointer-events: auto; } [data-pair-says="finger"] .kw { pointer-events: auto; }`;

/**
 * The phone's own rules for the game's parts, drawn with the run bar on every page: the game's own bar items, and every
 * other thing whose tap says what it is (the forge's head, a gain's mark, the ending's counts, a run's line), a finger's
 * size, as the shell's own are (ui/RunBar.tsx `BarItem`); the stage's line at 13 px, over the stage's top, so the
 * figures under it stay in sight on a phone's short stage.
 */
export const PHONE_BAR_CSS = [
  `[data-form="phone"] [data-region="run-bar"] { gap: ${BAR_GAP}px !important; padding: 0 ${SIDE}px !important; }`,
  `[data-form="phone"] :is([data-depth], [data-ore], [data-rested], [data-ore-folded], [data-keepsakes], [data-kit-folded], [data-kit-taken], [data-slept], [data-healed], [data-won-gold], [data-dug], [data-won-ore], [data-gave-much], [data-count], [data-stat]) { min-height: ${TAP}px; min-width: ${TAP}px; justify-content: center; box-sizing: border-box; }`,
  // The forge's head never shrinks under its words: its least height stood in for its words' own in a short panel, and
  // its line lay over the first raise (verify-r1).
  `[data-form="phone"] [data-region="forge"] > [role="img"] { min-height: ${TAP}px; flex: none; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] { max-width: 146px; flex-wrap: nowrap; }`,
  `[data-form="phone"] [data-phone-forge] [data-region="forge"] > [role="img"] > span { white-space: normal; font-size: 12px; line-height: 1.25; }`,
  // The next fight's line, whose tap says what waits there.
  `[data-form="phone"] [data-next-fight] { min-height: ${TAP}px; }`,
  `[data-form="phone"] [data-stage-line] { justify-content: flex-start !important; }`,
  `[data-form="phone"] [data-region="ending"] { gap: 8px !important; padding: 8px 12px !important; }`,
  `[data-form="phone"] [data-region="ending"] > div { padding: 10px 16px !important; gap: 8px !important; }`,
  // A won run's wagers on a phone 300 px high (views.tsx `Ending`, its `low`): the slab is all the room under the bar.
  `[data-form="phone"] [data-region="ending"]:has(> [data-low]) { padding: 2px 4px !important; }`,
  `[data-form="phone"] [data-region="ending"] > [data-low] { padding: 6px 10px !important; gap: 6px !important; }`,
  `[data-form="phone"] [data-ending]:not(:has([data-region="deals"])) button { font-size: 14px !important; padding: 0 14px !important; }`,
  `[data-form="phone"] [data-region="ending"] p { font-size: 15px !important; }`,
  `[data-form="phone"] [data-stage-line] * { font-size: 13px !important; line-height: 1.3 !important; }`,
  WORD_CSS,
].join("\n");

/** The keepsakes as one chip: the first one's picture and how many there are; a tap lists each with its words. */
export function PhoneKeepsakes(props: { readonly relics: Observation["run"]["relics"] }) {
  const first = props.relics[0];
  const n = props.relics.length;
  const words: TipWords = {
    title: n === 1 ? "Your keepsake" : `Your ${n} keepsakes`,
    line: "",
    extra: { key: props.relics.map((r) => r.relic).join(","), node: <KeepsakeRows relics={props.relics} /> },
  };
  // One keepsake's chip opens its page in the wiki; several, the term's.
  const tip = useTip(words, { acts: false, page: n === 1 && first !== undefined ? keepsakePage(first.relic) : "t:keepsake" });
  if (first === undefined) return null;
  return (
    <span {...tip} role="img" aria-label={words.title} data-keepsakes={String(n)} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <span style={{ display: "inline-flex", width: 24, height: 24, borderRadius: 4, overflow: "hidden" }}>
        <Art artKey={keepsakeArt(first.relic)} w={24} h={24} fit="contain" />
      </span>
      {n > 1 && <span>{`+${n - 1}`}</span>}
    </span>
  );
}

/** One of the King's keepers' things Wren carries, as the desk's bar names it (bar.tsx `KitThing`). */
export type KitHeld = { readonly flag: string; readonly name: string; readonly does: string };

/**
 * The keepers' things as one chip, in the gold ring the desk gives each: the first one's picture and how many more; a
 * tap lists each with what it does in the King's fight. None taken, nothing.
 */
export function PhoneKit(props: { readonly kit: readonly KitHeld[] }) {
  const first = props.kit[0];
  const n = props.kit.length;
  const words: TipWords = {
    title: n === 1 ? (first?.name ?? "") : `The keepers' ${n} things`,
    line: "",
    extra: { key: props.kit.map((k) => k.flag).join(","), node: <KitRows kit={props.kit} /> },
  };
  const tip = useTip(words, { acts: false });
  if (first === undefined) return null;
  return (
    <span {...tip} role="img" aria-label={words.title} data-kit-folded={String(n)} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <span style={{ display: "inline-flex", width: 24, height: 24, borderRadius: 4, overflow: "hidden", ...KIT_RING }}>
        <Art artKey={keepsakeArt(first.flag)} w={24} h={24} fit="contain" />
      </span>
      {n > 1 && <span>{`+${n - 1}`}</span>}
    </span>
  );
}

function KitRows(props: { readonly kit: readonly KitHeld[] }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.kit.map((k) => (
        <li key={k.flag} data-kit={k.flag} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 6, alignItems: "start", fontSize: 13, lineHeight: 1.3 }}>
          <span style={{ display: "inline-flex", width: 28, height: 28, borderRadius: 4, overflow: "hidden", ...KIT_RING }}>
            <Art artKey={keepsakeArt(k.flag)} w={28} h={28} fit="contain" />
          </span>
          <span>
            <b>{k.name}</b> {k.does}
          </span>
        </li>
      ))}
    </ul>
  );
}

function KeepsakeRows(props: { readonly relics: Observation["run"]["relics"] }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 6 }}>
      {props.relics.map((r) => (
        <li key={r.relic} data-relic={r.relic} style={{ display: "grid", gridTemplateColumns: "28px 1fr", gap: 6, alignItems: "start", fontSize: 13, lineHeight: 1.3 }}>
          <span style={{ display: "inline-flex", width: 28, height: 28, borderRadius: 4, overflow: "hidden" }}>
            <Art artKey={keepsakeArt(r.relic)} w={28} h={28} fit="contain" />
          </span>
          <span>
            <b>{r.name}</b> <Named text={r.text} />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The ore as one chip where the bar has no room for a chip a metal: the seam's glyph and the ore held; a tap lists each. */
export function PhoneOre(props: { readonly items: readonly { readonly metal: number; readonly n: number; readonly dug: number }[]; readonly words: (metal: number, n: number, dug: number) => { readonly title: string; readonly line: string } }) {
  const total = props.items.reduce((a, x) => a + x.n, 0);
  const dug = props.items.reduce((a, x) => a + x.dug, 0);
  const words: TipWords = {
    title: "Your ore",
    line: "",
    extra: { key: props.items.map((x) => `${x.metal}:${x.n}:${x.dug}`).join(","), node: <ListedRows rows={props.items.map((x) => ({ glyph: "seam", ...props.words(x.metal, x.n, x.dug) }))} /> },
  };
  const tip = useTip(words, { acts: false, page: "t:ore" });
  return (
    <span {...tip} role="img" aria-label={`${total} ore${dug === 0 ? "" : `, and ${dug} more from this fight`}`} data-ore-folded={String(props.items.length)} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <Glyph name="seam" size={18} />
      <span>{total}</span>
      {dug > 0 && <span style={{ padding: "0 3px", border: "var(--stroke-hair) dashed var(--line)", borderRadius: 4 }}>{`+${dug}`}</span>}
    </span>
  );
}
