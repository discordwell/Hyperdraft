// A card written on a broad flat stone of the yard: its animal lies on one end of it, and beside that stand what it costs,
// its name, how many of it she has and its numbers, and under them all its words. So every card of a list is read at once
// with nobody pointing (the owner, 2026-12-23: "seeing the list of cards (e.g. when to upgrade) just doesn't work very
// well"): its words whole and at 16 px, one of each kind. A list of them may slide; no stone gets smaller than its words.

import { useMemo } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DRAWINGS } from "./later.tsx";
import type { PgFace } from "./shape.tsx";
import { THING } from "./shape.tsx";
import { bodyTag, costMarks } from "./skin.tsx";
import { Figure } from "./stays.tsx";

/** The narrowest a stone is laid: beside the animal its longest word still stands whole. */
export const SLAB_LEAST = 286;
/** How large its words are, and what the animal has of it; and on a phone. */
const WORDS = 16;
const BEAST = { w: 92, h: 66 } as const;
const SMALL = { words: 15, w: 60, h: 44 } as const;

export const SLAB_CSS = `
[data-slab] { position: relative; display: grid; grid-template-columns: ${BEAST.w}px minmax(0, 1fr); column-gap: 10px; align-items: center; box-sizing: border-box; width: 100%; height: 100%; min-height: 92px; padding: calc(11px + 20px * var(--text-more, 0)) 20px calc(17px + 26px * var(--text-more, 0)) 14px; color: var(--ink); text-align: left; }
[data-slab] > img { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
[data-slab] > :not(img) { position: relative; }
[data-slab] h4 { margin: 0; display: flex; align-items: center; gap: 7px; font-family: var(--font-display); font-size: ${asText(18)}; line-height: 1.05; font-weight: 700; letter-spacing: 0; }
[data-slab] [data-slab-name] { margin-right: auto; }
[data-slab] [data-slab-note] { display: block; margin-top: 1px; font-family: var(--font-display); font-size: ${asText(WORDS)}; line-height: 1; text-align: center; }
[data-slab][data-small] [data-slab-note] { font-size: ${asText(13)}; }
[data-slab] [data-cost], [data-slab] [data-cost] > span:first-child { flex-direction: row !important; align-items: center !important; }
[data-slab] p { margin: 3px 0 0; font-size: ${asText(WORDS)}; line-height: 1.17; text-wrap: pretty; }
[data-slab][data-small] { grid-template-columns: ${SMALL.w}px minmax(0, 1fr); column-gap: 8px; min-height: 60px; padding: calc(8px + 14px * var(--text-more, 0)) 14px calc(16px + 18px * var(--text-more, 0)) 9px; }
[data-slab][data-small] h4 { font-size: ${asText(15)}; }
[data-slab][data-small] p { margin-top: 1px; font-size: ${asText(SMALL.words)}; }
`;

/** `seed`: which of the stones; `n`: how many of the card she has. */
export function Slab(props: { readonly face: PgFace; readonly name: string; readonly act: number; readonly w: number; readonly seed: number; /** A phone's. */ readonly small?: boolean; /** What is said under its animal: that it stays home. */ readonly note?: string }) {
  const { face, name, act, w, seed, small = false } = props;
  const beast = small ? SMALL : BEAST, body = face.head?.body ?? null;
  const { it } = useLater(DRAWINGS);
  const stone = useMemo(() => it?.slabArt(act, w, small ? 78 : 116, seed + 3) ?? null, [it, act, w, seed, small]);
  return (
    <span data-slab={face.card} data-thing={THING.card(face.card)} {...(small ? { "data-small": "" } : {})}>
      {stone !== null && <img aria-hidden="true" alt="" draggable={false} src={stone} />}
      <span data-lifts="" style={{ display: "block", width: beast.w, minHeight: beast.h }}>
        <Figure card={face.card} w={beast.w} h={beast.h} />
        {props.note !== undefined && <span data-slab-note="">{props.note}</span>}
      </span>
      <span style={{ display: "block", minWidth: 0 }}>
        <h4>
          {costMarks(face, { form: "desk", w })}
          <span data-slab-name="">{name}</span>
          {body !== null && bodyTag(body, { borderRadius: 5, padding: "3px 5px", fontSize: 16 })}
        </h4>
        <p data-words="rules">
          <RulesText text={face.text} size={small ? SMALL.words : WORDS} tips={false} was={face.was?.text} />
        </p>
      </span>
    </span>
  );
}
