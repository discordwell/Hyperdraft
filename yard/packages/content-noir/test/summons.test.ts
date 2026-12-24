// tune-summons (2026-12-06). The owner, BRIEF 5.13: "Okay it doesn't have to be a test-enforced rule. The summons weaken
// their summoner. Honestly being able to call in one guy is fine. It's okay if you have somebody who's very easy to kill
// and he calls in a very hard person so then you want to kill him quickly. It's more like there was one guy who was
// calling two dudes and that's kind of crazy. It just feels like the numbers are getting out of hand." No rule says who
// may be called. This holds the count: one call brings one person, a person who calls keeps at most one of them in the
// room at a time (a boss two), and the rooms' own arrivals stop at a cap, so no room's head count runs away
// (notes/tune-summons.notes.md).

import { describe, expect, it } from "vitest";
import type { ActNo, CaseDef, Content, Effect, EnemyDef, EnemyId } from "@yard/core";
import { caseEffects, enemyId, opsIn } from "@yard/core";
import { content, noir } from "../src/index.ts";
import { caseVersions, largestRow } from "./incoming.ts";

/** One summon in the content: who or what calls, in which action or room, whom, how many at once, and up to how many. */
type Call = { readonly by: EnemyId | "the room"; readonly where: string; readonly enemy: EnemyId; readonly count: number; readonly upTo: number | null; readonly acts: readonly ActNo[] };

function calls(c: Content): Call[] {
  const out: Call[] = [];
  const scan = (effects: readonly Effect[], by: Call["by"], where: (i: number) => string, acts: readonly ActNo[]) =>
    effects.forEach((e, i) => {
      for (const op of opsIn(e)) if (op.op === "summon") out.push({ by, where: where(i), enemy: op.enemy, count: op.count, upTo: op.upTo, acts });
    });
  for (const e of Object.values(c.enemies)) {
    scan(e.pattern.actions.map((a) => a.effect), e.id, (i) => `${e.id} ${e.pattern.actions[i]!.id}`, e.acts);
    scan(e.triggers.map((t) => t.effect), e.id, (i) => `${e.id} trigger ${i}`, e.acts);
  }
  for (const k of Object.values(c.cases)) {
    const scene = k.scene.pattern?.actions ?? [];
    scan(scene.map((a) => a.effect), "the room", (i) => `${k.id} ${scene[i]!.id}`, [k.act]);
    scan(caseEffects(k).slice(scene.length), "the room", () => `${k.id} (a step, rival or close)`, [k.act]);
  }
  return out;
}

/**
 * The rooms that bring two at once, nobody calling them: the owner's own cellar, BRIEF 1.4 (2026-12-02): "Three hostile
 * rats at the start, and 1 to 2 more arrive every turn", its head count held below; and the light in the bank, which two
 * detectives come to see about.
 */
const ROOMS_TWO: ReadonlySet<string> = new Set(["wine_cellar two_rats", "the_old_mans_last_box a_light_in_the_bank"]);

/**
 * The most of one type a person may keep by calling: "up to N" counts that type on the board, the room's own included
 * (rule 55). One, so nobody calls two dudes. A boss keeps two: the Ragman's two Debtors are his first turns' band (lint 8:
 * their shoves and Foreclose counting them), a job that is not safety, and on the expert's Hard route he never has two he
 * called at once (notes/tune-summons.notes.md).
 */
const KEEPS: Readonly<Record<string, number>> = { boss: 2 };
/** And the Butler, who fights nobody himself: a key keeps his hand off the bell. */
const keeps = (e: EnemyDef): number => (e.id === "butler" ? 2 : (KEEPS[e.role] ?? 1));

/** Every call that breaks the count, as sentences. */
function countFaults(c: Content): string[] {
  const bad: string[] = [];
  for (const k of calls(c)) {
    if (k.count > 1 && !ROOMS_TWO.has(k.where)) bad.push(`${k.where}: one call brings ${k.count} ${k.enemy}`);
    if (k.upTo === null) bad.push(`${k.where}: brings ${k.enemy} with no cap`);
    else if (k.by !== "the room" && k.upTo > keeps(c.enemies[k.by]!)) bad.push(`${k.where}: keeps up to ${k.upTo} ${k.enemy}`);
  }
  return bad;
}

/**
 * The most people a room holds at once, killing nothing, over 8 turns of every version of the case (lint 20's reading,
 * incoming.ts), for Act 1: measured 2026-12-06 after this step (notes/tune-summons.notes.md). It is a ceiling no player
 * meets (the expert on Hard meets a fraction of it), held so a new arrival cannot raise it unseen.
 */
const ACT1_LARGEST_ROW = 9;

function largestRows(c: Content, act: ActNo, seeds = 4): Map<string, number> {
  const game = { ...noir, content: c };
  const rows = new Map<string, number>();
  for (const [k, flags] of caseVersions(c)) {
    if (k.act !== act) continue;
    for (let sd = 1; sd <= seeds; sd++) rows.set(k.id, Math.max(rows.get(k.id) ?? 0, largestRow(game, k, sd, flags)));
  }
  return rows;
}

describe("one call brings one person, and no room's head count runs away (BRIEF 5.13, 2026-12-06)", () => {
  it("holds for every summon in the content", () => {
    expect(countFaults(content)).toEqual([]);
  });

  it("finds Act 1's calls: Big Sal's Goon, the Professor's Pickpocket, the Nightbird's Mack, the Ragman's Debtors, the Butler's Goon and two rooms' rats", () => {
    const seen = calls(content).filter((k) => k.acts.includes(1)).map((k) => `${k.where} ${k.count}x${k.enemy} up to ${k.upTo}`);
    expect([...new Set(seen)].sort()).toEqual([
      "big_sal call_the_boys 1xgoon up to 1",
      "butler reaches_for_the_bell 1xgoon up to 2",
      "nightbird whistle 1xmack up to 1",
      "nightbird whistle_again 1xmack up to 1",
      "professor class_is_in_session 1xpickpocket up to 1",
      "ragman call_in_a_debt 1xdebtor up to 2",
      "ragman open_the_ledger 1xdebtor up to 2",
      "rats_in_the_coal_cellar_act1 rats 1xsewer_rat up to 4",
      "wine_cellar one_rat 1xsewer_rat up to 4",
      "wine_cellar two_rats 2xsewer_rat up to 4",
    ]);
  });

  // The owner's "one guy who was calling two dudes": two at once, or two kept, or no cap at all. The Professor at his old
  // "up to 2" and the Ragman at his old "up to 3" are caught too.
  it("catches a caller who brings two at once, one who keeps two, a boss who keeps three, and an arrival with no cap", () => {
    const calling = (id: string, action: string, count: number, upTo: number | null): EnemyDef => {
      const e = content.enemies[enemyId(id)]!;
      const actions = e.pattern.actions.map((a) => (a.id === action ? { ...a, effect: opsIn(a.effect).map((op) => (op.op === "summon" ? { ...op, count, upTo } : op)) as Effect } : a));
      return { ...e, pattern: { ...e.pattern, actions: actions as unknown as EnemyDef["pattern"]["actions"] } };
    };
    const changed: Content = {
      ...content,
      enemies: {
        ...content.enemies,
        [enemyId("big_sal")]: calling("big_sal", "call_the_boys", 2, 2),
        [enemyId("nightbird")]: calling("nightbird", "whistle", 1, null),
        [enemyId("professor")]: calling("professor", "class_is_in_session", 1, 2),
        [enemyId("ragman")]: calling("ragman", "open_the_ledger", 1, 3),
      },
    };
    expect(countFaults(changed).sort()).toEqual([
      "big_sal call_the_boys: keeps up to 2 goon",
      "big_sal call_the_boys: one call brings 2 goon",
      "nightbird whistle: brings mack with no cap",
      "professor class_is_in_session: keeps up to 2 pickpocket",
      "ragman open_the_ledger: keeps up to 3 debtor",
    ]);
  });

  it("holds every Act 1 room to its largest row, killing nothing", () => {
    const rows = largestRows(content, 1);
    expect(Math.max(...rows.values())).toBeLessThanOrEqual(ACT1_LARGEST_ROW);
  }, 60_000);

  it("catches a room whose arrivals run away: the cellar's drain with no cap", () => {
    const cellar = content.cases["wine_cellar" as CaseDef["id"]]!;
    const drain = cellar.scene.pattern!;
    const uncapped: CaseDef = {
      ...cellar,
      scene: { ...cellar.scene, pattern: { ...drain, actions: drain.actions.map((a) => ({ ...a, effect: opsIn(a.effect).map((op) => (op.op === "summon" ? { ...op, upTo: null } : op)) as Effect })) as unknown as typeof drain.actions } },
    };
    const changed: Content = { ...content, cases: { ...content.cases, [cellar.id]: uncapped } };
    expect(countFaults(changed)).toContain("wine_cellar one_rat: brings sewer_rat with no cap");
    expect(largestRows(changed, 1).get(cellar.id)!).toBeGreaterThan(largestRows(content, 1).get(cellar.id)!);
  }, 60_000);
});
