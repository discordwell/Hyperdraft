// What a blow takes off one, as it is painted beside him in his struck drawing (art/loose.py cuts it out): he lies there
// without it (../scene.tsx), and it comes down after him (down.ts).

import LOOSE from "./loose.json" with { type: "json" };

/** Px of his struck drawing, `w` by `h`, as he faces left (`round`: it is painted the other way about): the thing's outline, and what that drawing leaves out for it; x and y in turn. */
export type Loose = { readonly w: number; readonly h: number; readonly round?: boolean; readonly of: readonly number[]; readonly out: readonly number[] };

/** The foes who lose something. */
export type Loses = keyof typeof LOOSE;

export const looseOf = (foe: string): Loose | undefined => (LOOSE as Readonly<Record<string, Loose>>)[foe];

/** What of `foe`'s drawing is left out where he lies (packages/shell/src/game.ts `Lies.cut`). */
export function cutOf(foe: string): readonly number[] | undefined {
  const at = looseOf(foe);
  return at?.out.map((n, i) => n / (i % 2 === 0 ? at.w : at.h));
}
