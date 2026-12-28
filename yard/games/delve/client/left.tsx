// What the row as laid does with the cards left in the hand and the blocks left empty (the cards round, 2026-12-22: "the
// hand shows it"): which cards stay for next turn, which fire from the hand and in what order, and which empty blocks a laid
// Leave a Gap counts. Each is a chip in glyphs the page has, on the card or the block it is
// about; the numbers are the forecast's own Work's (turn.tsx `leftOf`, `gapsOf`).

import type { ReactNode } from "react";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { ChipFace } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { levelName, levels } from "../mechanics/course/words.ts";
import { hitsSay } from "./face-words.ts";
import type { CourseTurn, GlyphName, LeftInHand } from "./shape.tsx";
import { INK } from "./skin.tsx";
import type { Names, Sign } from "./signs.tsx";
import { SignTag, signsListed } from "./signs.tsx";



/** A chip of this file: its glyph, what stands beside it, and its words. */
/** `sign`: a foe does it (signs.tsx), and it wears the foes' mark. */
export type LeftChip = { readonly glyph: GlyphName; readonly mark: string; readonly words: TipWords; readonly sign?: Sign };

/** First, second and on, as a chip says it. */
export const nth = (k: number): string => {
  const teen = k % 100 >= 11 && k % 100 <= 13;
  return `${k}${teen ? "th" : (["th", "st", "nd", "rd"][k % 10] ?? "th")}`;
};

/** What the Work does with one card left in the hand: it fires from it, it stays there, both, it leaves the fight, or none of these. `pocketed`: it lies in the pocket (pocket.tsx), which says that it stays, so its chip tells of a level it gains and nothing else (BRIEF 5.130, 5.182). */
export function handChips(left: LeftInHand, uid: number, pocketed = false): readonly LeftChip[] {
  const k = left.fires.findIndex((f) => f.uid === uid);
  const fire = left.fires[k];
  const stay = left.stay.find((s) => s.uid === uid);
  const out: LeftChip[] = [];
  if (fire !== undefined) {
    const times = fire.times === 1 ? "" : fire.times === 2 ? " twice" : ` ${fire.times} times`;
    out.push({ glyph: "fires", mark: nth(k + 1), words: { title: "Activates from your hand", line: `After this Work it activates${times} from your hand, ${nth(k + 1)}, at ${levelName(fire.tier)}.` } });
  }
  if (stay !== undefined && !(pocketed && stay.up === 0)) out.push({ glyph: pocketed ? "tier" : "kept", mark: stay.up === 0 ? "" : `+${stay.up}`, words: { title: "Stays in your hand", line: `After this Work it stays in your hand for next turn${stay.up === 0 ? "" : `, ${levels(stay.up)} higher for the rest of the fight`}.` } });
  // It lies in the hand and has what is laid do more (Elbow Grease, 2026-12-24).
  for (const w of left.works) if (w.uid === uid) out.push({ glyph: "hit", mark: hitsSay(w.hits), words: { title: "Works from your hand", line: `${w.name} digs, and still hits for ${hitsSay(w.hits)}.` } });
  if (left.gone.includes(uid)) out.push({ glyph: "exhausted", mark: "", words: { title: "Leaves the fight", line: "This Work takes it out of the fight." } });
  return out;
}

/** A card's place among those the row fires from the hand, from 0, those that work from it as a laid card digs behind them; null for one that does neither. */
export function orderIn(left: LeftInHand | null, uid: number): number | null {
  const k = left === null ? -1 : [...left.fires, ...left.works].findIndex((f) => f.uid === uid);
  return k < 0 ? null : k;
}

// 2026-12-22, as it was asked for: "the edges in the hand that will fire lift a little and light up as soon as the row is
// laid that way, in the order they will fire", and "whatever breaks the row puts their light out at once".
/** How far a card that will fire from the hand is lifted. */
export const LIT_RISE = 8;
/** How long after the first the one at `order` lights up: the eye runs along them as they will fire. */
export const litDelay = (order: number): string => `calc(var(--t-fast) * ${order})`;
/** The light round a card that will fire from the hand; `inside` for a tab, whose row cuts what is past its edge. */
export function LitRing(props: { readonly order: number; readonly radius: number; readonly inside?: true }): ReactNode {
  const glow = props.inside === true ? `inset 0 0 0 2px ${INK.gold}, inset 0 0 8px 2px ${INK.hit}` : `0 0 0 3px ${INK.gold}, 0 0 16px 6px ${INK.hit}`;
  return (
    <>
      <style>{"@keyframes delve-lit{from{opacity:0}}"}</style>
      <span aria-hidden="true" data-will-fire={props.order + 1} style={{ position: "absolute", inset: 0, borderRadius: props.radius, boxShadow: glow, pointerEvents: "none", zIndex: props.inside === true ? 1 : 0, animation: `delve-lit var(--t-fast) ease-out ${litDelay(props.order)} both` }} />
    </>
  );
}

/** What the foes will do to a card left in the hand (2026-12-22: the Toll-taker takes the best of them). */
export const signChips = (signs: readonly Sign[] = [], names: Names): readonly LeftChip[] => signsListed(signs, names).map((x, i) => ({ glyph: x.glyph as GlyphName, mark: "", words: { title: x.title, line: x.line }, sign: signs[i]! }));

/** What shows on the hand now: with `held`, a card that acts on the hand and is not laid yet, what laying it would do. */
export const leftShown = (turn: CourseTurn | null, held: number | null): LeftInHand | null => (turn === null ? null : ((held === null ? undefined : turn.leftIf[held]) ?? turn.left));

/** The chips over a card of the hand; they take no press, since the card's own words say them. */
export function LeftChips(props: { readonly chips: readonly LeftChip[]; readonly u: number }): ReactNode {
  return props.chips.map((c) => c.sign !== undefined ? <SignTag key={c.glyph} sign={c.sign} phone={props.u < 0.7} k={props.u < 0.7 ? 0.9 : props.u} /> : (
    <ChipFace key={c.glyph} glyph={c.glyph} u={props.u} dashed label={`${c.words.title}. ${c.words.line}`} attrs={{ "data-left": c.glyph }}>
      {c.mark !== "" && <span>{c.mark}</span>}
    </ChipFace>
  ));
}

/** An empty block a laid card counts. */
export const gapWords = (name: string): TipWords => ({ title: "An empty block that counts", line: `${name} counts it: the first card past the gap activates once more for it.` });

/**
 * Regression (a player by hand, 2026-12-27): "+1" stood over each of four empty blocks and the card past them said ×4, not ×5:
 * the fight was over at the fourth. The block whose activation never comes has the flag of all that comes after the end.
 */
export const lateGapWords = (name: string): TipWords => ({ title: "Too late", line: `${name} counts this empty block, but the fight is over before the activation it gives.` });

/** An empty block whose card would go more often (2026-12-24, Counting Stones). */
export const namedWords = (at: number, times: number, up: number, names: readonly string[]): TipWords => ({ title: `Block ${at + 1}`, line: `The card you lay here activates ${times === 2 ? "twice" : `${times} times`} this turn${up === 0 ? "" : `, ${levels(up)} higher`}, by your ${[...new Set(names)].join(" and ")}.` });

/** The marks over an empty block of the row as laid: counted by Leave a Gap, and one whose card would go more often. */
export function emptyChips(turn: CourseTurn | null, at: number, nameOf: (uid: number) => string): readonly LeftChip[] {
  const gap = turn?.gaps[at];
  const named = turn?.named[at];
  return [
    ...(named === undefined ? [] : [{ glyph: "twice" as const, mark: `×${named.times}${named.up === 0 ? "" : ` +${named.up}`}`, words: namedWords(at, named.times, named.up, named.by.map(nameOf)) }]),
    ...(gap === undefined ? [] : [gap.late ? { glyph: "late" as const, mark: "", words: lateGapWords(nameOf(gap.by)) } : { glyph: "twice" as const, mark: "+1", words: gapWords(nameOf(gap.by)) }]),
  ];
}
