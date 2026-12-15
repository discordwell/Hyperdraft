// A boss offers only rares, and the chance of a rare rises until one is seen (the owner, BRIEF 5.14: "a boss offers only
// rare cards, and the chance of a rare rises until one is seen, or something like it"; a guideline, so a census). From
// the game's content:
//
// - **The pity**: the economy's `rarePity` raises the rare chance by `perCommon` for each common offered and sets it back
//   to `start` when a rare is (packages/core/src/run/rewards.ts). Listed: a game whose `perCommon` is 0 or less, so the
//   chance never rises.
// - **The boss's offer**: the core draws a boss's card reward from rares alone. Listed: a boss encounter whose own steps
//   grant a card reward drawn as a plain or an elite fight's.
//
// "Or something like it": a game whose run layer is its own may hold the rule its own way; the list says what the
// content shows, and the reader decides.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Check, Verdict } from "../types.ts";

export function rarePityCensus(game: Game): { readonly entries: string[]; readonly said: string[] } {
  const entries: string[] = [];
  const p = game.content.economy.rarePity;
  if (p.perCommon <= 0) entries.push(`economy.rarePity: the chance of a rare never rises (perCommon ${p.perCommon}, start ${p.start})`);
  const grants: string[] = [];
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === "object" && v !== null) {
      const o = v as { readonly grant?: string; readonly tier?: string };
      if (o.grant === "card" && (o.tier === "normal" || o.tier === "elite")) grants.push(o.tier);
      Object.values(v).forEach(walk);
    }
  };
  let bosses = 0;
  for (const c of Object.values(game.content.cases)) {
    if (c.tier !== "boss") continue;
    bosses++;
    grants.length = 0;
    walk(c);
    if (grants.length > 0) entries.push(`${c.name} (${c.id}): a boss whose steps grant a card drawn as ${[...new Set(grants)].map((t) => (t === "normal" ? "a plain fight's" : "an elite's")).join(" and ")}`);
  }
  return { entries, said: [`rare pity: start ${p.start}, ${p.perCommon > 0 ? "+" : ""}${p.perCommon} a common offered`, `${bosses} boss encounters; the core draws a boss's card reward from rares alone`] };
}

const check: Check = {
  id: "content.rare-pity",
  rows: ["B5.14-rarity-boss"],
  level: "data",
  cls: "advisory",
  holds: { stage: false, why: "a census" },
  stages: ["A3", "A4", "F3"],
  plants: ["content.pity-off"],
  async run(game, ctx): Promise<Verdict> {
    const r = rarePityCensus(game);
    return { check: check.id, state: r.entries.length === 0 ? "pass" : "fail", examined: 1 + Object.values(game.content.cases).filter((c) => c.tier === "boss").length, stamp: ctx.stamp, entries: r.entries.map((path) => ({ path })), evidence: r.said.join("; ") };
  },
};

export default check;
