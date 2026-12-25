// How the content is laid out: which file holds which card and relic, that the five decks are alike in size, where a
// spend that lasts may come from, and Act 1's cases and leads. What a card or a relic says is its own file's and its wiki
// page's; the tables of the bible's part 4 are the plan it began as, and hold nothing here.

import { describe, expect, it } from "vitest";
import type { Content, Effect, Op, Passives, Trigger } from "@yard/core";
import { opsIn } from "@yard/core";
import { noir } from "../src/index.ts";

const content = noir.content;

// A "special" card that is not Junk is one an enemy gives (rule 144: Sneaky Pete), never a reward.

describe("T3 (the doubled pool): a spend that lasts past the turn comes only from the items pinned here", () => {
  // The owner's Act 1 break was the fourth spend. A spend lasts past the turn where a spend limit is raised for the
  // encounter or always, or a raise or a Both comes every turn. Each source is rare or a boss relic, but
  // Index Box, an uncommon relic whose Both waits on all 5 symbols in hand. No source: a limit lowered always (Night
  // Shift, Lamp Pin), a spend from the window (V34a), which raises no limit, and a raise for the turn that a kill or a
  // play sets off (Prize Belt's, as a card's own). `built: false` marks an item the plan adds that its file does not
  // hold yet: the change that adds it drops that mark.
  const LASTING_SPENDS: Readonly<Record<string, { readonly rarity: string; readonly built?: false }>> = {
    typewriter: { rarity: "rare" },
    index_box: { rarity: "uncommon" },
    desk_sergeants_ledger: { rarity: "boss" },
    blank_check: { rarity: "boss" },
    two_timer: { rarity: "rare" },
    big_score: { rarity: "rare" },
  };
  const raises = (op: Op) => (op.op === "spendLimit" && op.delta > 0) || op.op === "giveBoth";
  const forTheEncounter = (op: Op) => op.op === "spendLimit" && op.delta > 0 && op.lasts === "encounter";
  /** The operations a trigger at the start or end of every turn does every turn: not those inside an `if` on one turn. */
  const everyTurnOps = (e: Effect): Op[] =>
    e.flatMap((op) => (op.op === "if" ? [op, ...(op.cond.cond === "turnIs" ? [] : everyTurnOps(op.then)), ...everyTurnOps(op.else)] : op.op === "delay" ? [op, ...everyTurnOps(op.effect)] : [op]));
  const everyTurn = (t: Trigger) => (t.on === "turnStart" || t.on === "turnEnd") && t.when?.cond !== "turnIs";
  const lasts = (p: Passives) =>
    p.statics.some((s) => s.mod === "spendLimitAlways" && s.delta > 0) || p.triggers.some((t) => opsIn(t.effect).some(forTheEncounter) || (everyTurn(t) && everyTurnOps(t.effect).some(raises)));
  /** Every card and relic that gives a spend lasting past the turn, by id, with its rarity. */
  const sources = (c: Content): Record<string, string> =>
    Object.fromEntries([
      ...Object.values(c.cards).flatMap((d) => {
        if (d.type === "junk") return [];
        const played = [d.base, d.upgraded].some((f) => [f.effect, f.spent ?? []].some((e) => opsIn(e).some(forTheEncounter)));
        return played || (d.type === "habit" && [d.base, d.upgraded].some((f) => lasts(f.passives))) ? [[d.id, d.rarity]] : [];
      }),
      ...Object.values(c.relics).flatMap((r) => (lasts(r.passives) ? [[r.id, r.rarity]] : [])),
    ]);
  const built = Object.fromEntries(Object.entries(LASTING_SPENDS).flatMap(([id, x]) => (x.built === false ? [] : [[id, x.rarity]])));

  it("the game holds the pinned items it has built, each at its rarity, and no other", () => {
    expect(sources(content)).toEqual(built);
  });
});

// ---------------------------------------------------------------------------
// Act 1 (part 1 section 5's tables, story part 2 sections 5, 8 and 10)

