// A card large enough to read on a phone, and one press over all of it that says what its words mean: its kind, and each
// word of the game's own on it. On a desk each of them is pointed at; under a thumb they are too small to find.

import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { RARITY_WORDS, marked } from "../../../../packages/shell/src/ui/card/rarity.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { termsUsed } from "../../../../packages/wiki/src/registry.ts";
import { becomesAs, upgradeShown } from "../table.tsx";
import type { Over, Row } from "./words.tsx";
import { listed } from "./words.tsx";

/** 12 px of the glass on the narrowest phone, whose box is drawn a little smaller than it is laid out. */
export const PHONE_LEAST = 13;

/** The face with a kind that is only a word: the shell's own kinds each take a press. `alone`: nothing beside it says what it becomes, so a finger held on it does. */
export function plainFace(face: CardFace, alone = false): CardFace {
  const plain = { ...face, kind: face.kind.charAt(0).toUpperCase() + face.kind.slice(1) };
  if (alone) becomesAs(plain, face);
  else upgradeShown.add(plain);
  return plain;
}

export function ReadCard({ face, w, h, zone, playable, over }: { readonly face: CardFace; readonly w: number; readonly h: number; readonly zone: string; readonly playable?: boolean; readonly over?: Over }) {
  const { kinds } = useStore().game.words, terms = useTerms();
  const plain = plainFace(face), rare = marked(face.rarity);
  const rows: Row[] = [
    ...(kinds?.[face.kind] === undefined ? [] : [{ name: `${plain.kind}.`, line: kinds[face.kind]! }]),
    ...(terms === null ? [] : termsUsed(terms, face.text).map((t) => ({ name: `${t.name.charAt(0).toUpperCase()}${t.name.slice(1)}.`, line: t.short }))),
    ...(rare === null ? [] : [{ name: `${RARITY_WORDS[rare].title}.`, line: RARITY_WORDS[rare].line }]),
  ];
  const tip = useTip(listed(`${face.title}${face.upgraded ? "+" : ""}`, "", rows, over, true), { acts: false, focusable: false });
  return (
    <div {...tip} className="ph-read" style={{ width: w, height: h }}>
      <Card face={plain} w={w} h={h} zone={zone} textLeast={14} kindWord={h > 150} {...(playable === undefined ? {} : { playable })} />
    </div>
  );
}
