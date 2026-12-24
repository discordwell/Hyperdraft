// What a module's card says it grows with, read against the card. The scaling measure (`pnpm discover:routes`) reads a
// module's card only through the module's statement (`Mechanic.scales`), and a statement can be words and be wrong.
//
// This reads each statement against the card's own words: the module words its cards from their data
// (`Mechanic.cardText`), and the plan gives, for each count the statement names, the words a card's text says it with
// (`Plan.scalesSaid`). At every tier a card has, it fails:
//
// - a card whose words say it grows with a count, and whose statement does not name it (`mechanic.scales-missed`);
// - a card whose statement names a count its words say at no tier, or one the plan gives no words for
//   (`mechanic.scales-stray`); a card that states another count than its words say fails both;
// - cards that carry a module's data and a statement, with no words in the plan for what they state
//   (`mechanic.scales-unsaid`): nothing could be read. A plan whose `scalesSaid` is `{}` says that no card grows with a
//   count: then every statement must be empty.
//
// It reads what a card says, not whether the count grows.

import type { CardDef } from "../../../core/src/index.ts";
import type { Lint, Fault, Verdict } from "../types.ts";
import { moduleData, moduleScalesOf } from "../../../discover/src/scalers.ts";

const ROW = "B5.24-scales-said";

type Said = Readonly<Record<string, string | RegExp>>;

/** Whether `text` says the words `w`: a phrase in any case, or a pattern. */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/** A card's words at each of its tiers, as every screen reads them. */
async function wordsOf(game: Parameters<Lint["run"]>[0], card: CardDef): Promise<readonly string[]> {
  const core = await import("../../../core/src/index.ts");
  const tc = { game, combat: null };
  return Array.from({ length: core.topTier(game) + 1 }, (_, tier) => core.cardTextAt(tc, card, tier));
}

const check: Lint = {
  id: "mechanic.scales-said",
  async run(game, ctx): Promise<Verdict> {
    const base = { check: check.id };
    const { defining } = game.rules.mechanics;
    // A module's card as the measure reads it (a `mech` table or a `mech` operation on a face), by either module's statement.
    const carried = Object.values(game.content.cards).filter(moduleData);
    const scales = moduleScalesOf(game);
    if (carried.length === 0 || scales === null)
      return { ...base, state: "pass", examined: 0, evidence: carried.length === 0 ? "no card carries a module's data: core's operations are read as they are" : `${carried.length} cards carry a module's data and ${defining.id} states nothing for them to agree with (mechanic.scales fails that)` };
    const given = ctx.plan.scalesSaid;
    // Who states: the defining module, the risk module, or both (moduleScalesOf reads both).
    const stating = [defining, game.rules.mechanics.risk].flatMap((m) => (m?.scales === undefined ? [] : [m.id]));
    const who = stating.join(" and ");
    const states = stating.length === 1 ? "states" : "state";
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string): void => void faults.push({ code, path, message, row: ROW, fix });
    const statements = new Map<CardDef, readonly string[]>();
    for (const card of carried) {
      let got: unknown;
      try {
        got = scales(game, card);
      } catch {
        continue; // mechanic.scales fails a statement that throws
      }
      if (Array.isArray(got) && got.every((w) => typeof w === "string")) statements.set(card, got as readonly string[]);
    }
    const stated = [...new Set([...statements.values()].flat())].sort();
    if (given === undefined) {
      fault(
        "mechanic.scales-unsaid",
        `${ctx.plan.source}: scalesSaid`,
        `${carried.length} cards carry a module's data and the plan gives no words for what they grow with${stated.length === 0 ? "" : ` (${stated.join("; ")})`}: no statement can be read against a card's own words`,
        "in the plan, give `scalesSaid` (packages/lint/src/types.ts Plan): for each count `scales` names, the words a card's text says the card grows with it; `{}` where no card grows with one",
      );
      return { ...base, state: "fail", examined: carried.length, evidence: `${carried.length} cards carry a module's data; the plan gives no words for their counts`, faults };
    }
    const said: Said = given;
    const counted: string[] = [];
    for (const [card, statement] of statements) {
      const words = await wordsOf(game, card);
      const text = words.join(" / ");
      for (const [count, w] of Object.entries(said)) {
        const heard = words.some((t) => says(t, w));
        if (heard && !statement.includes(count))
          fault("mechanic.scales-missed", `cards.${card.id}`, `${card.name} says it grows with ${count} ("${text}") and ${who} ${states} ${statement.length === 0 ? "nothing for it" : statement.join(", ")}: the scaling measure does not read it as growing with that`, `name ${count} in the scales of ${who} for ${card.name}, or, if it does not grow with it, change its words or the plan's words for ${count}`);
      }
      for (const count of statement) {
        const w = said[count];
        if (w === undefined)
          fault("mechanic.scales-stray", `cards.${card.id}`, `${who} ${states} ${card.name} grows with ${count}, and the plan gives no words for ${count}: nothing says a card grows with it`, `give ${count} its words in the plan's scalesSaid, or state the count ${card.name} grows with as the plan words it`);
        else if (!words.some((t) => says(t, w)))
          fault("mechanic.scales-stray", `cards.${card.id}`, `${who} ${states} ${card.name} grows with ${count}, and its words never say so ("${text}")`, `state only what ${card.name} reads, or word it so its text says it grows with ${count}`);
      }
      if (statement.length > 0) counted.push(`${card.name}: ${statement.join(", ")}`);
    }
    const evidence = [
      `${carried.length} cards carry a module's data, read at every tier against the plan's words for ${Object.keys(said).length} counts`,
      counted.length === 0 ? "none states a count" : `${counted.length} state one (${counted.join("; ")})`,
      faults.length === 0 ? "every statement agrees with its card's words" : `${faults.length} faults`,
    ].join("; ");
    return faults.length === 0 ? { ...base, state: "pass", examined: carried.length, evidence } : { ...base, state: "fail", examined: carried.length, evidence, faults };
  },
};

export default check;
