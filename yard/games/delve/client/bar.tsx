// What her belt says of what hangs on it (frame/frame.tsx draws it): the ore by its metal and what a fight has dug of it, what
// gold is for, and what a keeper's thing does. The belt stays glyphs, numbers and pictures: no word at rest.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { KINGS_DRAWN } from "../content/act3/ways.ts";
import { KIT_DOES, pieceOf } from "../content/kit.ts";
import { oreWonOf } from "../mechanics/course/ops/dig.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import type { DelveObs } from "./shape.tsx";
import { INK, METAL } from "./skin.tsx";
import { playedGame } from "./table.tsx";

/** A metal's name by its tier ("2" bluesilver). */
export const metalName = (metal: number): string => TIER_NAMES[metal] ?? "ore";

/**
 * A metal's ink by its tier, the skin's own for the metal by its name (skin.tsx `METAL`, `--game-metal-<name>`: the
 * voxel packet's ladder, bluesilver pale periwinkle, lake-iron jade, roots-metal rose), the ink its card's frame and a
 * seam's vein take too, so each nugget is its own and two metals never read alike. Round 9 (2026-12-11): the print's
 * azure, madder rose and gem light before, which named no tier.
 */
export const metalInk = (metal: number): string | undefined => {
  const name = TIER_NAMES[metal];
  return name === undefined ? undefined : `var(--game-metal-${name})`;
};

/** The same ink itself, for what is drawn in blocks. */
export const metalHex = (metal: number): string => (METAL as Readonly<Record<string, string>>)[TIER_NAMES[metal] ?? ""] ?? INK.stone;

/** The inks of a nugget of this metal, for the `ore` glyph. */
export const oreInks = (metal: number): CSSProperties => {
  const ink = metalInk(metal);
  return ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
};

/** A gem in its metal's inks: the one sign of ore on every page, her belt, the map and the seam's block (as asked, 2026-12-24). */
export const Nugget = (props: { readonly metal: number; readonly size: number; readonly style?: CSSProperties }) => (
  <span style={{ display: "inline-flex", ...oreInks(props.metal), ...props.style }}>
    <Glyph name="ore" size={props.size} />
  </span>
);

/**
 * Ore of one metal: the nugget filled with the metal's ink, its veins paper, and the count beside it,
 * with its words in a tooltip. A metal the skin has no ink for keeps the glyph's own slate.
 */
export function OreCount(props: { readonly metal: number; readonly n: number; readonly field?: string | undefined; readonly size?: number | undefined }) {
  return (
    <>
      <Nugget metal={props.metal} size={props.size ?? 18} />
      <span data-value-of={props.field}>{props.n}</span>
    </>
  );
}

/** The metal this act's seams give. */
export const seamMetal = (o: DelveObs): number | undefined => courseTuning(playedGame(o.inner)).seamMetal[o.inner.run.act - 1];

/**
 * The ore on her belt, lowest metal first: every metal the pack holds; with none, the metal this act's seam gives, at 0,
 * so the first fight already shows what a seam pays in.
 */
export function oreShown(o: DelveObs): readonly { readonly metal: number; readonly n: number }[] {
  const held = Object.entries(o.ore)
    .map(([m, n]) => ({ metal: Number(m), n }))
    .filter((x) => x.n > 0)
    .sort((a, b) => a.metal - b.metal);
  if (held.length > 0) return held;
  const seam = seamMetal(o);
  return seam === undefined ? [] : [{ metal: seam, n: 0 }];
}

/**
 * The ore won in the fight on now (ops/dig.ts `oreWonOf`), by the seam's metal, or null outside a fight and before any:
 * it is paid when the fight is won (T7 r7 fixer, 2026-12-10, looker-first-timer F3: the seam's chip counted only the ore
 * left, and the bar stayed at 0 until the reward, so nothing showed what a dig had earned). `landed`: that ore as the Work
 * being replayed has it (shape.tsx `DelveView.ore`). 2026-12-22, played: what Lucky Find found showed only on the win page.
 */
export function dugNow(o: DelveObs, landed?: number): { readonly metal: number; readonly n: number } | null {
  const c = o.turn?.course ?? (o.inner.screen.view === "encounter" ? ((o.inner.screen.mech?.["course"] ?? null) as { readonly seam: { readonly metal: number }; readonly dug: number; readonly loose: number; readonly extra?: number } | null) : null);
  if (c === null || c === undefined) return null;
  const n = landed ?? oreWonOf(c);
  return n > 0 ? { metal: c.seam.metal, n } : null;
}

/** What ore is for, and what this fight has won of it so far. */
export const ORE_LINE = "The forge spends it to raise a card a level.";
export const dugWords = (dug: number): string => `This fight has given ${dug} more so far, yours when you win.`;

/** The words of one metal's ore on her belt, and of what this fight has won of it so far. */
export function oreWords(metal: number, n: number, dug: number): { readonly title: string; readonly line: string } {
  const name = metalName(metal);
  const held = n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : ORE_LINE;
  return { title: `${n} ${name} ore`, line: dug === 0 ? held : `${held} ${dugWords(dug)}` };
}

/** Her belt's ore: each metal held, and the metal this fight digs while it has dug any, with what it has dug. */
export function oreItems(o: DelveObs, landed?: number): readonly { readonly metal: number; readonly n: number; readonly dug: number }[] {
  const dug = dugNow(o, landed);
  const shown = oreShown(o);
  const all = dug === null || shown.some((x) => x.metal === dug.metal) ? shown : [...shown, { metal: dug.metal, n: o.ore[String(dug.metal)] ?? 0 }].sort((a, b) => a.metal - b.metal);
  return all.map((x) => ({ ...x, dug: dug !== null && dug.metal === x.metal ? dug.n : 0 }));
}

/** What gold is for: the trader, where it is spent (LN28), and the events whose choices cost it. */
// A4 r4 fixer (2026-12-20; L102): a stall sells keepsakes beside its cards, and some events cost gold (content/events.ts).
export const GOLD_LINE = "Spend it at a stall on cards and keepsakes, or to take a card out of your deck. Some events cost gold too.";

/** The browser refuses to keep the run: it blocks storage, or has no room left. */
export const UNKEPT = { title: "Not saving", line: "This browser keeps nothing more of your run. Close the page, and what you do from here on is gone." } as const;

/** What a thing of the kit does in the King's fight as he comes at the end of this run (content/kit.ts `KIT_DOES`), by its flag. */
export const kitDoes = (flag: string, o: Pick<DelveObs, "king">): string => {
  const piece = pieceOf(flag);
  return piece === null ? "" : KIT_DOES[piece][o.king?.way ?? KINGS_DRAWN[0]];
};
