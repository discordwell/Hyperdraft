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
 * A metal's ink by its tier, from the skin's inks (skin.tsx `--game-ink-*`; packet section 6, the ladder reads by the
 * block): bluesilver azure, salt-iron madder rose, roots-metal the gem's light. A name the skin lacks inherits the text's.
 */
const METAL_INK: Readonly<Record<number, string>> = { 2: "var(--game-ink-azure)", 3: "var(--game-ink-rose-light)", 4: "var(--game-ink-gem-light)" };
export const metalInk = (metal: number): string | undefined => METAL_INK[metal];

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

/** One metal's ore on the bar. */
function Ore(props: { readonly metal: number; readonly n: number }) {
  const name = metalName(props.metal);
  const tip = useTip({ title: `${props.n} ${name} ore`, line: props.n === 0 ? "Dig the seam in a fight, and you keep what you dig when you win." : "The forge spends it to raise a card a tier." });
  return (
    <span {...tip} role="img" aria-label={`${props.n} ${name} ore`} data-ore={props.metal} style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <OreCount metal={props.metal} n={props.n} field={VALUE.ore(props.metal)} />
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
  return (
    <RunBar
      style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, boxSizing: "border-box" }}
      left={<BarItem glyph="health" n={`${hp}/${run.maxHp}`} valueOf={valueField.hp(HERO)} label={`Health ${hp} of ${run.maxHp}`} tip={{ title: `Health ${hp} of ${run.maxHp}`, line: "At 0 the run is over." }} />}
      right={
        <>
          {oreShown(o).map((x) => (
            <Ore key={x.metal} metal={x.metal} n={x.n} />
          ))}
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck, ${deck} cards`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own." }} />
        </>
      }
      variant={run.tuning?.name ?? null}
    />
  );
}
