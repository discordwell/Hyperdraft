// What a module's card says it grows with, read against the card (harness unit HR-C, 2026-12-10). The scaling measure
// (`pnpm discover:routes`) reads a module's card only through the module's statement (`Mechanic.scales`), and
// `mechanic.scales` reads that the statement exists and is words. The second game's T4 verifier broke the statement
// five ways (its course's Topple missed, a spike's own number read as ore dug, the spikes' turns dropped, the word
// changed, none stated) and that gate caught one: a statement could be wrong for every card and pass.
//
// This gate reads each statement against the card's own words, the only reading of a module's data that is not the
// statement: the module words its cards from their data (`Mechanic.cardText`, held to the data by
// `engine.text-from-data`), and the plan gives, for each count the statement names, the words a card's text says it
// with (`Plan.scalesSaid`). At every tier a card has, it fails:
//
// - a card whose words say it grows with a count, and whose statement does not name it (`mechanic.scales-missed`);
// - a card whose statement names a count its words say at no tier, or one the plan gives no words for
//   (`mechanic.scales-stray`); a card that states another count than its words say fails both;
// - cards that carry a module's data and a statement, with no words in the plan for what they state
//   (`mechanic.scales-unsaid`): nothing could be read. A plan whose `scalesSaid` is `{}` says that no card grows with a
//   count: then every statement must be empty.
//
// It reads what a card says, not whether the count grows: a card that grows and whose words never say so is a fault of
// its words, which no check here reads, and how much it grows is the measure's (A3). A word changed in the statement and
// in the plan alike agrees; what then differs is the last routes result, read at A3.
//
// Set aside: reading the statement against the module's own parsed operations, through a table of what each operation
// reads (a second statement by the same hand, which a module would derive from the first, so agreement would hold by
// construction), and reading it from play (which needs each module to attribute its hits to a card and to read its
// counts, at the cost of the measure itself). `mechanic.scales` itself stays as it was: a game's own tests pin its pass.
//
// Read on the games as they stood on 2026-12-10: the first game, the stub and the contract's fixture carried no module data
// (a pass, 0 examined; since 2026-12-22 a card of the first game does); the second game's 22 course cards with no words in its plan fail by `mechanic.scales-unsaid`
// until its T4 gives them, and with the words read off its cards (yard/notes/harness-HR-c.md) they pass, and each of its
// verifier's breaks S01, S03, S04 and S05 fails.

import type { CardDef } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { moduleData, moduleScalesOf } from "../../../packages/discover/src/scalers.ts";

const ROW = "B5.24-scales-said";

type Said = Readonly<Record<string, string | RegExp>>;

/** Whether `text` says the words `w`: a phrase in any case, or a pattern. */
function says(text: string, w: string | RegExp): boolean {
  return typeof w === "string" ? text.toLowerCase().includes(w.toLowerCase()) : new RegExp(w.source, w.flags.replace(/g|y/g, "")).test(text);
}

/** A card's words at each of its tiers, as every screen reads them. */
async function wordsOf(game: Parameters<Check["run"]>[0], card: CardDef): Promise<readonly string[]> {
  const core = await import("../../../packages/core/src/index.ts");
  const tc = { game, combat: null };
  return Array.from({ length: core.topTier(game) + 1 }, (_, tier) => core.cardTextAt(tc, card, tier));
}

const check: Check = {
  id: "mechanic.scales-said",
  rows: [ROW],
  level: "engine",
  cls: "gate",
  side: { is: "advice", why: "what the measures read of a card" },
  stages: ["T4"],
  plants: ["mechanic.scales-missed", "mechanic.scales-other-count", "mechanic.scales-stray"],
  needs: "the plan's `scalesSaid` in `yard/games/<game>/bible/plan.ts`: for each count a module's `scales` names (the defining or the risk one), the words a card's text says the card grows with it, a phrase or a pattern; `{}` where no card grows with one",
  async run(game, ctx): Promise<Verdict> {
    const base = { check: check.id, stamp: ctx.stamp };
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
        "in the plan, give `scalesSaid` (harness/checks/types.ts Plan): for each count `scales` names, the words a card's text says the card grows with it; `{}` where no card grows with one",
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
