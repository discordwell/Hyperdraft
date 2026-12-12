// The run bar on every page and on the fight (shape.tsx `TopBarProps`): Wren's health, the ore in the pack by its metal,
// and the deck, each a glyph and its number with its words in a tooltip, on the shell's bar frame (ui/RunBar.tsx). A
// page places it at `rect`. Gold is left off while the game has nothing to spend it on (LN28: A1 gives it a use or
// removes it); its field stays in the contract (VALUE.gold) for the page that first gives it one.

import type { CSSProperties, ReactNode } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import type { DelveObs, TopBarProps } from "./shape.tsx";
import { CONTROL, HERO, VALUE } from "./shape.tsx";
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

/**
 * Ore of one metal: the nugget filled with the metal's ink, its veins paper, and the count beside it in the bar's ink,
 * with its words in a tooltip. A metal the skin has no ink for keeps the glyph's own slate.
 */
export function OreCount(props: { readonly metal: number; readonly n: number; readonly field?: string | undefined; readonly size?: number | undefined }) {
  const ink = metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <>
      <span style={{ display: "inline-flex", ...fill }}>
        <Glyph name="ore" size={props.size ?? 18} />
      </span>
      <span data-value-of={props.field}>{props.n}</span>
    </>
  );
}

/**
 * The ore the bar shows, lowest metal first: every metal the pack holds; with none, the metal this act's seam gives, at 0,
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
 * The ore dug in the fight on now, by the seam's metal (the seam's and any shaken loose), or null outside a fight and
 * before a dig: it is paid when the fight is won (T7 r7 fixer, 2026-12-10, looker-first-timer F3: the seam's chip counted
 * only the ore left, and the bar stayed at 0 until the reward, so nothing showed what a dig had earned).
 */
export function dugNow(o: DelveObs): { readonly metal: number; readonly n: number } | null {
  const c = o.turn?.course ?? (o.inner.screen.view === "encounter" ? ((o.inner.screen.mech?.["course"] ?? null) as { readonly seam: { readonly metal: number }; readonly dug: number; readonly loose: number } | null) : null);
  if (c === null || c === undefined) return null;
  const n = c.dug + c.loose;
  return n > 0 ? { metal: c.seam.metal, n } : null;
}

/** The words of one metal's ore on the bar, and of what this fight has dug of it so far. */
export function oreWords(metal: number, n: number, dug: number): { readonly title: string; readonly line: string } {
  const name = metalName(metal);
  const held = n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : "The forge spends it to raise a card a tier.";
  return { title: `${n} ${name} ore`, line: dug === 0 ? held : `${held} You have dug ${dug} more in this fight, and it's yours when you win.` };
}

/** One metal's ore on the bar, and the ore of it dug in this fight, dashed until the fight is won. */
function Ore(props: { readonly metal: number; readonly n: number; readonly dug: number }) {
  const name = metalName(props.metal);
  const tip = useTip(oreWords(props.metal, props.n, props.dug));
  return (
    <span {...tip} role="img" aria-label={`${props.n} ${name} ore${props.dug === 0 ? "" : `, and ${props.dug} dug in this fight`}`} data-ore={props.metal} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <OreCount metal={props.metal} n={props.n} field={VALUE.ore(props.metal)} />
      {props.dug > 0 && (
        <span data-dug="" style={{ padding: "0 4px", border: "var(--stroke-hair) dashed var(--line)", borderRadius: 4, lineHeight: 1.1 }}>
          +<span data-value-of={VALUE.dug}>{props.dug}</span>
        </span>
      )}
    </span>
  );
}

/** The bar's ore: each metal held, and the metal this fight digs while it has dug any, with what it has dug. */
export function oreItems(o: DelveObs): readonly { readonly metal: number; readonly n: number; readonly dug: number }[] {
  const dug = dugNow(o);
  const shown = oreShown(o);
  const all = dug === null || shown.some((x) => x.metal === dug.metal) ? shown : [...shown, { metal: dug.metal, n: o.ore[String(dug.metal)] ?? 0 }].sort((a, b) => a.metal - b.metal);
  return all.map((x) => ({ ...x, dug: dug !== null && dug.metal === x.metal ? dug.n : 0 }));
}

/**
 * The bar's own ink: the hand band's muted night, not the keyline's strong blue. A strip of the keyline across every
 * screen was the largest share of its blue, and the Noon Hall's boss screen held fewer hues than the screens the owner
 * accepted (T7 r7 fixer, 2026-12-10, looker-screen 1: hall-8 at 3.56 to 3.79 hues against the least of 3.83).
 */
export const BAR_INK = "var(--game-band)";

/** The health a rest gave back, as the bar says it beside the health. */
export const restedWords = (n: number): string => `You rested and got back ${n} health.`;

/**
 * A rest just taken: "+N" by the health glyph beside the bar's health, its sentence a tooltip, on whatever page the rest
 * went on to, until the next step. A1 r2 (2026-12-12, verifier finding 5): every rest the sim took went straight on into
 * a fight, and its heal was said only on the run page, which that step never shows.
 */
function Rested(props: { readonly n: number }) {
  const tip = useTip({ title: "Rest", line: restedWords(props.n) });
  return (
    <span {...tip} data-rested={String(props.n)} role="img" aria-label={restedWords(props.n)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      <Glyph name="health" size={18} />
      <span>{`+${props.n}`}</span>
    </span>
  );
}

export function TopBar(props: TopBarProps): ReactNode {
  const { model, send, rect } = props;
  const o = model.shown ?? model.obs;
  if (o === null) return null;
  const run = o.inner.run;
  const hp = model.view?.inner.hp ?? run.hp;
  const deck = run.deck.length;
  const health = <BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: "At 0 the run is over." }} />;
  return (
    <RunBar
      style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, boxSizing: "border-box", background: BAR_INK }}
      left={
        model.rested > 0 ? (
          <>
            {health}
            <Rested n={model.rested} />
          </>
        ) : (
          health
        )
      }
      right={
        <>
          {oreItems(o).map((x) => (
            <Ore key={x.metal} metal={x.metal} n={x.n} dug={x.dug} />
          ))}
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck, ${deck} cards`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
        </>
      }
      variant={run.tuning?.name ?? null}
    />
  );
}
