// The lantern a run carries from fight to fight (mechanics/wick.ts): on the run bar, by the end of the turn, and over
// the reward, where the fight just won says what became of it.

import { carryRule, flameOf } from "../mechanics/wick.ts";
import type { Lantern } from "../mechanics/wick.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";

const fights = (n: number): string => (n === 1 ? "1 fight" : `${n} fights in a row`);

/** On the run bar: the Flame the next fight starts with. */
export function LanternItem({ lantern }: { readonly lantern: Lantern }) {
  const flame = flameOf(lantern.lit);
  const title = flame === 0 ? "Your lantern is out" : `Lantern lit for ${fights(lantern.lit)}`;
  return <BarItem glyph={flame === 0 ? "lantern-out" : "lantern"} n={flame} valueOf="lantern" label={`${title}. ${flame} Flame carried`} tip={{ title, line: carryRule }} />;
}

/** By the end of the turn: what winning now would do to the lantern. */
export function LanternStake({ lantern, energy }: { readonly lantern: Lantern; readonly energy: number }) {
  const kept = energy === 1;
  const next = flameOf(lantern.lit + 1);
  const tip = useTip({ title: kept ? "Win now and the lantern stays lit" : "Win with exactly 1 energy left", line: carryRule });
  return (
    <span {...tip} data-region="lantern" data-lit={kept ? "" : undefined} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 15, lineHeight: 1.2, whiteSpace: "nowrap", color: kept ? "var(--focus)" : "var(--line)" }}>
      <Glyph name={kept ? "lantern" : "lantern-out"} size={30} />
      <span>Win on 1<br />+{next} next fight</span>
    </span>
  );
}

/** Over the reward: what the fight just won did to the lantern. */
export function LanternAfter({ lantern }: { readonly lantern: Lantern }) {
  if (lantern.last === null) return null;
  const lit = lantern.last === "lit";
  return (
    <span role="status" data-region="lantern-after" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-lg)", color: lit ? "var(--focus)" : "var(--line)" }}>
      <Glyph name={lit ? "lantern" : "lantern-out"} size={34} />
      <span>{lit ? `Your lantern is still lit. Next fight starts with ${flameOf(lantern.lit)} Flame.` : lantern.last === "out" ? "Your lantern went out." : "Your lantern is dark. Win with exactly 1 energy left to light it."}</span>
    </span>
  );
}
