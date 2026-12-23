// What her belt says of what hangs on it (frame/frame.tsx draws it): the ore by its metal and what a fight has dug of it, what
// gold is for, what a keeper's thing does, and what a rest gave back. The belt stays glyphs, numbers and pictures: no word at rest.

import type { CSSProperties } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { KIT_DOES, pieceOf } from "../content/kit.ts";
import { oreWonOf } from "../mechanics/course/ops/dig.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import type { DelveObs, Model } from "./shape.tsx";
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

/**
 * Ore of one metal: the nugget filled with the metal's ink, its veins paper, and the count beside it,
 * with its words in a tooltip. A metal the skin has no ink for keeps the glyph's own slate.
 */
export function OreCount(props: { readonly metal: number; readonly n: number; readonly field?: string | undefined; readonly size?: number | undefined }) {
  return (
    <>
      <span style={{ display: "inline-flex", ...oreInks(props.metal) }}>
        <Glyph name="ore" size={props.size ?? 18} />
      </span>
      <span data-value-of={props.field}>{props.n}</span>
    </>
  );
}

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
  const seam = courseTuning(playedGame(o.inner)).seamMetal[o.inner.run.act - 1];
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

/** The words of one metal's ore on her belt, and of what this fight has won of it so far. */
export function oreWords(metal: number, n: number, dug: number): { readonly title: string; readonly line: string } {
  const name = metalName(metal);
  const held = n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : "The forge spends it to raise a card a level.";
  return { title: `${n} ${name} ore`, line: dug === 0 ? held : `${held} This fight has given ${dug} more so far, yours when you win.` };
}

/** Her belt's ore: each metal held, and the metal this fight digs while it has dug any, with what it has dug. */
export function oreItems(o: DelveObs, landed?: number): readonly { readonly metal: number; readonly n: number; readonly dug: number }[] {
  const dug = dugNow(o, landed);
  const shown = oreShown(o);
  const all = dug === null || shown.some((x) => x.metal === dug.metal) ? shown : [...shown, { metal: dug.metal, n: o.ore[String(dug.metal)] ?? 0 }].sort((a, b) => a.metal - b.metal);
  return all.map((x) => ({ ...x, dug: dug !== null && dug.metal === x.metal ? dug.n : 0 }));
}

/** The health a rest gave back, as it is said by her plate. */
export const restedWords = (n: number): string => `You rested and got back ${n} health.`;

/** What gold is for: the trader, where it is spent (LN28), and the events whose choices cost it. */
// A4 r4 fixer (2026-12-20; L102): a stall sells keepsakes beside its cards, and some events cost gold (content/events.ts).
export const GOLD_LINE = "Spend it at a stall on cards and keepsakes, or to take a card out of your deck. Some events cost gold too.";

/** The browser refuses to keep the run. */
export const UNKEPT = { title: "Not saving", line: "This browser blocked storage, so what you do from here on is gone when you close the page." } as const;

/** What a thing of the kit does in the King's fight (content/kit.ts `KIT_DOES`), by its flag. */
export const kitDoes = (flag: string): string => {
  const piece = pieceOf(flag);
  return piece === null ? "" : KIT_DOES[piece];
};

/**
 * Whether the page is the rest's own (views.tsx `route`: a night just slept, the run back on the map), which says what the
 * bunk gave back on its own mark. Regression (G2 r1 p1, looker-screen 7): the rest's page said "+21" twice, on the bar
 * beside the health and on the bunk's mark under it, each with the same sentence.
 */
export function onRestPage(model: Pick<Model, "rested" | "shown" | "obs">): boolean {
  const view = (model.shown ?? model.obs)?.inner.screen.view;
  return model.rested > 0 && view !== undefined && view !== "encounter" && view !== "reward" && view !== "fence" && view !== "over";
}
