// tune-summons (2026-12-06). The owner, BRIEF 5.10: "there are scenarios where you could absolutely get overwhelmed by
// a crowd of enemies ... this is fine as a design decision ... But enemies spawning their equal-power-level enemies
// feels a little bit broken." The maintainer's reading: crowds stay; a summoned person is lesser than whoever summons
// them, never their equal. This holds every summon in the content to it, by each enemy's stat line: its HP, its
// largest hit in one action, and the most stacks of a status one action puts on you.
//
// A person who summons: the summoned has at most half the summoner's HP, a smaller largest hit, no more stacks on you,
// and less HP than any ordinary person of the act who fights (an enemy an ordinary case of the act brings in its waves,
// that nothing summons and that attacks). The room (a Scene, a step, a rival's result) is no person: what it brings has
// less HP and a smaller largest hit than any ordinary person of the act who fights.

import { describe, expect, it } from "vitest";
import type { ActNo, Content, Effect, EnemyDef, EnemyId, Op } from "@yard/core";
import { caseEffects, caseSlots, enemyId, opsIn } from "@yard/core";
import { content } from "../src/index.ts";

type StatLine = { readonly hp: number; readonly peak: number; readonly onYou: number };

const num = (a: unknown): number => (typeof a === "number" ? a : typeof a === "object" && a !== null && "base" in a ? Number((a as { base: number }).base) : 0);

/** The largest hit an action of this enemy lands in one go before statuses (each hit's amount times its count; a count read from the board counts once). */
function statLine(e: EnemyDef): StatLine {
  const effects: Effect[] = [...e.pattern.actions.map((a) => a.effect), ...e.triggers.map((t) => t.effect)];
  const hit = (op: Op): number => (op.op === "attack" || (op.op === "damage" && op.target.sel === "player") ? Math.max(num(op.amount), 1) * (typeof op.times === "number" ? op.times : 1) : 0);
  const onYou = (op: Op): number => (op.op === "applyStatus" && op.target.sel === "player" ? num(op.stacks) : 0);
  const per = (f: (op: Op) => number) => Math.max(0, ...effects.map((x) => opsIn(x).reduce((n, op) => n + f(op), 0)));
  return { hp: e.hp, peak: per(hit), onYou: per(onYou) };
}

/** Every summon in the content: who or what summons, the enemy summoned, and the act it happens in. */
type Summon = { readonly by: EnemyId | "the room"; readonly where: string; readonly enemy: EnemyId; readonly act: ActNo };
function summons(c: Content): Summon[] {
  const out: Summon[] = [];
  const scan = (effects: readonly Effect[], by: Summon["by"], where: string, acts: readonly ActNo[]) => {
    for (const e of effects) for (const op of opsIn(e)) if (op.op === "summon") for (const act of acts) out.push({ by, where, enemy: op.enemy, act });
  };
  for (const e of Object.values(c.enemies)) scan([...e.pattern.actions.map((a) => a.effect), ...e.triggers.map((t) => t.effect)], e.id, e.id, e.acts);
  for (const k of Object.values(c.cases)) scan([...caseEffects(k), ...k.waves.flatMap((w) => (w.onIn === undefined ? [] : [w.onIn]))], "the room", k.id, [k.act]);
  return out;
}

/** The ordinary people of an act who fight: enemies an ordinary case of the act brings in its waves, that nothing summons and that attack. */
function ordinaryFighters(c: Content, act: ActNo): EnemyDef[] {
  const summoned = new Set(summons(c).map((s) => s.enemy));
  const ids = new Set(Object.values(c.cases).filter((k) => k.act === act && k.tier === "normal").flatMap((k) => caseSlots(k).map((s) => s.enemy)));
  return [...ids].filter((id) => !summoned.has(id)).map((id) => c.enemies[id]!).filter((e) => statLine(e).peak > 0);
}

/** Every summon that is not clearly lesser, as sentences. */
function notLesser(c: Content): string[] {
  const bad: string[] = [];
  for (const s of summons(c)) {
    const it = statLine(c.enemies[s.enemy]!);
    const line = (x: StatLine) => `${x.hp} HP, hits ${x.peak}, ${x.onYou} on you`;
    const fighters = ordinaryFighters(c, s.act);
    const floor = Math.min(...fighters.map((e) => e.hp));
    if (it.hp >= floor) bad.push(`${s.where}: ${s.enemy} (${line(it)}) is no less than the act's least ordinary fighter (${floor} HP)`);
    if (s.by === "the room") {
      const least = Math.min(...fighters.map((e) => statLine(e).peak));
      if (it.peak >= least) bad.push(`${s.where}: ${s.enemy} hits ${it.peak}, no less than the act's lightest ordinary hit (${least})`);
      continue;
    }
    const by = statLine(c.enemies[s.by]!);
    if (2 * it.hp > by.hp || it.peak >= by.peak || it.onYou > by.onYou) bad.push(`${s.where}: ${s.enemy} (${line(it)}) is not lesser than ${s.by} (${line(by)})`);
  }
  return [...new Set(bad)];
}

describe("a summoned person is lesser than whoever summons them (BRIEF 5.10, 2026-12-06)", () => {
  it("holds for every summon in the content", () => {
    expect(notLesser(content)).toEqual([]);
  });

  it("finds Act 1's summons: Big Sal's Bagman, the Professor's Greenhorns, the Ragman's Debtors and the rats three rooms bring", () => {
    const seen = summons(content).filter((s) => s.act === 1).map((s) => `${s.where} ${s.enemy}`);
    expect([...new Set(seen)].sort()).toEqual([
      "big_sal bagman",
      "professor greenhorn",
      "ragman debtor",
      "rats_in_the_coal_cellar_act1 sewer_rat",
      "the_gray_homburg sewer_rat",
      "wine_cellar sewer_rat",
    ]);
  });

  // The summons tune-summons replaced, each one caught: Big Sal's Goon and the Professor's Pickpocket were ordinary
  // people of the act, and the Nightbird's Mack outweighed her.
  it("catches an equal or a greater: a Goon for Big Sal, a Pickpocket for the Professor, a Mack for the Nightbird", () => {
    const summoning = (id: string, action: string, enemy: string, upTo: number): EnemyDef => {
      const e = content.enemies[enemyId(id)]!;
      const [first, ...rest] = e.pattern.actions.map((a) => (a.id === action ? { ...a, effect: [{ op: "summon", enemy: enemyId(enemy), count: 1, upTo }] as Effect } : a));
      return { ...e, pattern: { ...e.pattern, actions: [first!, ...rest] } };
    };
    const old: Content = {
      ...content,
      enemies: {
        ...content.enemies,
        [enemyId("big_sal")]: summoning("big_sal", "call_the_boys", "goon", 1),
        [enemyId("professor")]: summoning("professor", "class_is_in_session", "pickpocket", 2),
        [enemyId("nightbird")]: summoning("nightbird", "whistle", "mack", 1),
      },
    };
    expect(notLesser(old).sort()).toEqual([
      "big_sal: goon (18 HP, hits 7, 2 on you) is no less than the act's least ordinary fighter (18 HP)",
      "big_sal: goon (18 HP, hits 7, 2 on you) is not lesser than big_sal (36 HP, hits 8, 0 on you)",
      "nightbird: mack (18 HP, hits 6, 2 on you) is no less than the act's least ordinary fighter (18 HP)",
      "nightbird: mack (18 HP, hits 6, 2 on you) is not lesser than nightbird (8 HP, hits 0, 2 on you)",
      // The Pickpocket is lesser than the Professor by his line, but he is an ordinary person of the act: an equal.
      "professor: pickpocket (18 HP, hits 5, 0 on you) is no less than the act's least ordinary fighter (18 HP)",
    ]);
  });
});
