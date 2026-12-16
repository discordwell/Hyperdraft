// What a module's cards grow with (BRIEF 5.24; docs/yard/harness/X4-contract.md, `scales`). The scaling measure
// (`pnpm discover:routes`) reads core's operations as data, but a card whose effect is a module's data (`mech`) is a
// module's to read: the defining module states, for each such card, the counts its effect grows with (`scales`), or
// none. With no statement the measure cannot say whether those cards scale, and the pool stage's bold checks fail them
// by `bold.unread`; this gate asks for the statement at T4, where the modules are written. It fails:
//
// - cards that carry a module's data (a `mech` table, or a `mech` operation on a face) while neither module states
//   `scales` (`mechanic.scales-unstated`), read as the measure reads them (discover scalers.ts);
// - a statement that throws, or gives a card anything but a list of words (`mechanic.scales-words`).
//
// It reads the statement's shape, not its truth: whether a stated count grows is the measure's (A3).
//
// Read on the games as they stand (2026-12-10, harness unit HJ's check): the first game, 0 of its 112 cards carry a
// module's data (a pass: core's operations are read); the contract's fixture, 0 of 6 (a pass); the second game, 22 of
// its 23 cards carry its course's data and the course states nothing (a fail, 22 cards named). Its plant gives a card
// the defining module's data and takes the statement away, on any game.

import type { Check, Fault, Verdict } from "../types.ts";
import { moduleData, moduleScalesOf } from "../../../packages/discover/src/scalers.ts";

const ROW = "B5.24-routes";

const check: Check = {
  id: "mechanic.scales",
  rows: [ROW],
  level: "engine",
  cls: "gate",
  holds: { stage: false, why: "what the measures read of a card" },
  stages: ["T4"],
  plants: ["mechanic.scales-unstated"],
  async run(game, ctx): Promise<Verdict> {
    const base = { check: check.id, stamp: ctx.stamp };
    const { defining } = game.rules.mechanics;
    const carried = Object.values(game.content.cards).filter(moduleData);
    const scales = moduleScalesOf(game);
    const faults: Fault[] = [];
    const fault = (code: string, path: string, message: string, fix: string): void => void faults.push({ code, path, message, row: ROW, fix });
    const stated: string[] = [];
    if (carried.length > 0 && scales === null)
      fault(
        "mechanic.scales-unstated",
        "rules.mechanics.defining.scales",
        `${carried.length} cards carry a module's data and the defining module ${defining.id} states nothing of what they grow with (${carried.map((c) => c.name).join(", ")}): the scaling measure cannot read them`,
        "write the defining module's `scales` (X4-contract.md): for each card, the counts its effect grows with in the module's words, \"turns\" for one that grows each turn by itself, or none",
      );
    else if (scales !== null)
      for (const card of carried) {
        let got: unknown;
        try {
          got = scales(game, card);
        } catch (e) {
          fault("mechanic.scales-words", `cards.${card.id}`, `the module ${defining.id}'s scales throws on ${card.name}: ${e instanceof Error ? e.message : String(e)}`, "make `scales` read every card that carries the module's data");
          continue;
        }
        if (!Array.isArray(got) || !got.every((w) => typeof w === "string" && w.trim() !== "")) {
          fault("mechanic.scales-words", `cards.${card.id}`, `the module ${defining.id} states ${JSON.stringify(got)} for ${card.name}: a list of counts in words, or an empty list for a card that grows with nothing`, "return a list of words from `scales`");
          continue;
        }
        if (got.length > 0) stated.push(`${card.name}: ${(got as string[]).join(", ")}`);
      }
    const stating = [defining, game.rules.mechanics.risk].flatMap((m) => (m?.scales === undefined ? [] : [m.id]));
    const evidence = [
      `${carried.length} of ${Object.keys(game.content.cards).length} cards carry a module's data`,
      scales === null ? `${defining.id} states no scales` : `${stating.join(" and ")} ${stating.length === 1 ? "states" : "state"} scales; ${stated.length} cards grow with a count${stated.length === 0 ? "" : ` (${stated.join("; ")})`}`,
      faults.length === 0 ? "no fault" : `${faults.length} faults`,
    ].join("; ");
    return faults.length === 0 ? { ...base, state: "pass", examined: carried.length, evidence } : { ...base, state: "fail", examined: carried.length, evidence, faults };
  },
};

export default check;
