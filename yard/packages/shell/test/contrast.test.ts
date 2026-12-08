// A skin's text reads on its fills (SPEC §9; WCAG: 4.5 to 1 for body text, 3 to 1 for display letters and marks):
// every text-on-fill pair the shell's tokens allow (game.ts `ShellTokens`), on the client template's skin and the
// fixture's. A game's skin is held to the same pairs by its own test, which a T7 copies from here.

import { describe, expect, it } from "vitest";
import type { Skin } from "../src/game.ts";
import { plain } from "../../../harness/scaffold/client/skin.tsx";
import { tinySkin } from "./fixture/game.tsx";

type RGB = readonly [number, number, number];

function parse(hex: string): RGB {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (m === null) throw new Error(`not a colour: ${hex}`);
  const n = m[1]!;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c: RGB) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const ratio = (a: string, b: string): number => {
  const [x, y] = [lum(parse(a)), lum(parse(b))].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};

/** Every pair that falls short, as "what: ratio < least". */
export function contrastFaults(skin: Skin): string[] {
  const t = skin.tokens;
  const pairs: readonly [string, string, string, number][] = [
    ["paper on ink", t.paper, t.ink, 4.5],
    ["paper on the ground", t.paper, t.ground, 4.5],
    ["text on paper", t.onPaper, t.paper, 4.5],
    ["hot", t.hot.text, t.hot.fill, 3],
    ["button", t.button.text, t.button.fill, 4.5],
    ["tooltip", t.tip.text, t.tip.fill, 4.5],
    ["chip", t.chip.text, t.chip.fill, 4.5],
    ["plate", t.plate.text, t.plate.fill, 4.5],
    ["health numbers", t.plate.text, t.plate.back, 4.5],
    ["card text", t.card.text, t.card.fill, 4.5],
    ["card back's mark", t.card.back.text, t.card.back.fill, 3],
    ["focus ring on the ground", t.focus, t.ground, 3],
    ...Object.entries(t.plate.health).map(([k, v]) => [`${k}'s health on its trough`, v, t.plate.trough, 1.5] as [string, string, string, number]),
  ];
  return pairs.flatMap(([what, a, b, least]) => (ratio(a, b) < least ? [`${skin.id} ${what}: ${ratio(a, b).toFixed(2)} < ${least}`] : []));
}

describe("a skin's contrast", () => {
  for (const s of [plain, tinySkin]) it(`meets every pair the tokens allow (${s.id})`, () => expect(contrastFaults(s)).toEqual([]));

  it("finds a pair planted below its least", () => {
    const grey = "#777777";
    expect(contrastFaults({ ...plain, tokens: { ...plain.tokens, tip: { fill: grey, text: grey } } })).toEqual(["plain tooltip: 1.00 < 4.5"]);
  });
});
