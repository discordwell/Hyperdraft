// Rule 29 against held symbols placed mid-turn (game2-check, 2026-12-04). A deliberate break that made placing held
// symbols count for the Floor passed every test, and the rule's words then said the opposite of the engine: the held
// symbols went onto the case on the turn they were held (rule 28), so placing them as a kill opens the next beat is not
// this turn's progress, and a spend that puts nothing on the case that turn still earns the Floor's wild.

import { describe, expect, it } from "vitest";
import { cardUid, spendAction } from "@yard/core";
import { wayOut } from "../../../content-noir/test/verify/way-out.ts";
import { act, edit, enc, flat, start } from "./helpers.ts";

describe("rule 29: held symbols placed as a kill opens a beat are not this turn's progress", () => {
  it("The Ragman's Vault: the Ragman falls, the held boot goes onto the loft stairs, and a spend that places nothing still gets the Floor", () => {
    // Every step done but the Ragman and the loft stairs; one boot held for the stairs; the Ragman at 1 HP.
    const s = edit(start(wayOut, { case: "sorkins_vault", deck: ["jab", "snoop", "duck", ...Array<string>(7).fill("duck")] }), (c) => {
      const e = enc(c);
      for (const b of e.progress.beats.slice(0, 2)) for (const st of b.steps) Object.assign(st, { filled: true, placed: st.def.goals.some((g) => g.goal === "symbols") ? 4 : 0 });
      const read = e.progress.beats[2]!.steps.find((st) => st.key === "read_the_debts")!;
      Object.assign(read, { filled: true, placed: 3 });
      e.progress.held = { symbols: ["boot"], wilds: 0 };
      e.waves[0]!.came = 1;
      const ragman = { ...e.enemies[0]!, enemy: "ragman" as never, hp: 1, block: 0, intent: null };
      e.enemies = [ragman];
    });
    const ragman = enc(s).enemies[0]!.uid;
    const killed = act(wayOut, s, { t: "play", card: cardUid(1), target: ragman });
    const stairs = () => enc(killed.state).progress.beats[3]!.steps[0]!;
    expect(stairs().placed).toBe(1);
    // Snoop (lens) and a Duck (key): the stairs take boot or lips, so nothing goes on and nothing is held.
    const ended = act(wayOut, killed.state, spendAction([cardUid(2), cardUid(3)]));
    expect(flat(ended.events).filter((e) => e.e === "floor")).toEqual([{ e: "floor", wilds: 1 }]);
  });
});
