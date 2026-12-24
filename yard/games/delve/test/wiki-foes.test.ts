// What the wiki tells a player of the foes and of a fight's page of cards before he plans a run (wiki/foes.ts,
// wiki/plan.ts), held against the pack and against the pages core deals.

import { describe, expect, it } from "vitest";
import type { RngKey } from "../../../packages/core/src/index.ts";
import { enemyMaxHp, newRun, rewardCards, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { corePlan } from "../../../packages/wiki/src/plan/core.ts";
import { foesSaid } from "../../../packages/wiki/src/plan/words.ts";
import { HOUSE, KINGS, act3FoeId } from "../content/act3/foes.ts";
import { game } from "../content/index.ts";
import { KIT, KIT_DOES, KIT_FLAGS, pieceOf } from "../content/kit.ts";
import { caseData } from "../mechanics/course/data.ts";
import { ruleOf } from "../mechanics/course/foes/index.ts";
import { KEEPERS } from "../wiki/foes.ts";
import { wikiData } from "../wiki/index.ts";
import { turnsOf } from "../wiki/king.ts";
import { NAMES, names, own, pageNames } from "../wiki/plan.ts";
import { terms } from "../wiki/terms.ts";

const LAST = game.content.acts.at(-1)!.act;
const CASES = Object.values(game.content.cases);
const ENEMIES = Object.values(game.content.enemies);
/** The foes a player first meets in the last act, by name. */
const LATE = [...new Set(ENEMIES.filter((e) => Math.min(...e.acts) === LAST).map((e) => e.name))].filter((n) => !ENEMIES.some((e) => e.name === n && Math.min(...e.acts) < LAST));

describe("what the plan says of an act", () => {
  const plan = corePlan({ game, wiki: { title: "Delve!" }, art: { card: (id) => id, relic: (id) => id } }, own);
  it.each(game.content.acts.map((a) => a.act))("Act %i: every fight a run may meet with each of its foes and its health on Regular and on Hard", (act) => {
    const { who = {}, hidden = [] } = plan.acts[act - 1]!;
    const told = [...Object.values(who).flat(), ...hidden.flatMap((h) => h.who ?? [])];
    const cases = CASES.filter((c) => c.act === act && told.some((w) => w.name === c.name));
    expect(cases.length).toBeGreaterThan(8);
    for (const c of cases) {
      const text = foesSaid("", told.find((w) => w.name === c.name)!.foes!, { health: "health", named: (f) => f.name });
      const both = ["regular", "hard"] as const;
      const slots = [{ on: both, enemies: c.enemies }, ...c.waves.map((w) => ({ on: both, enemies: w.enemies })), ...(c.hardWaves ?? []).map((w) => ({ on: ["hard"] as const, enemies: w.enemies }))];
      for (const { on, enemy } of slots.flatMap((s) => s.enemies.map(({ enemy }) => ({ on: s.on, enemy })))) {
        const foe = game.content.enemies[enemy]!;
        expect(text).toContain(foe.name);
        for (const difficulty of on) expect(text).toMatch(new RegExp(`\\b${enemyMaxHp(game, { difficulty, day: 1 }, foe, c)}\\b`));
      }
    }
  });

  it("says what each keeper's fight gives after its foes, and what that does to the last boss in his own act alone", () => {
    const keepers = CASES.filter((c) => c.onClose.some((op) => op.op === "setFlag" && pieceOf(op.flag) !== null));
    expect(keepers.length).toBeGreaterThan(1);
    expect(Object.keys(KEEPERS).sort()).toEqual(keepers.map((c) => c.id as string).sort());
    for (const c of keepers) {
      const lines = [plan.acts[c.act - 1]!].flatMap((a) => [...Object.values(a.who ?? {}).flat(), ...(a.hidden ?? []).flatMap((h) => h.who ?? [])]).find((w) => w.name === c.name)!.says!;
      expect(lines).toEqual(KEEPERS[c.id]);
      expect(lines.join(" ")).toMatch(/^Won, it gives the /);
      // He comes one of three ways, and the thing does something in each (2026-12-24).
      const piece = c.onClose.flatMap((op) => (op.op === "setFlag" ? (pieceOf(op.flag) ?? []) : []))[0]!;
      for (const does of Object.values(KIT_DOES[piece])) expect(lines.filter((line) => line.endsWith(`: ${does}`))).toHaveLength(c.act === LAST ? 1 : 0);
      expect(lines).toHaveLength(1 + (c.act === LAST ? new Set(Object.values(KIT_DOES[piece])).size : 0));
    }
  });

  it("names nothing of the last act on the press itself, nor in an earlier act", () => {
    const early = Object.entries(own.hidden!).filter(([act]) => Number(act) !== LAST);
    const open = JSON.stringify([Object.values(own.hidden!).flatMap((hs) => hs!.map((h) => h.title)), early]);
    expect(LATE.length).toBeGreaterThan(5);
    for (const name of LATE) expect(open).not.toContain(name);
  });

  it("names no foe of the last act in the glossary's lists of foes", () => {
    const lists = JSON.stringify(terms).match(/Foes whose own rule names [^"]*/g)!;
    expect(lists.length).toBeGreaterThanOrEqual(4);
    for (const name of LATE) expect(lists.join(" ")).not.toContain(name);
  });
});

describe("what a fight's page of cards names", () => {
  const naming = NAMES.map((n) => [n, new Set(rewardCards(game).filter((c) => names(c.id, n)).map((c) => c.id))] as const);
  it.each(["normal", "elite"] as const)("%s: as often as in 10,000 pages core deals", (tier) => {
    // In Act 1 the four cards that wait for a Cairn or for Cracks (course/offers.ts) make those two a little rarer.
    const RUNS = 10_000, fresh = { ...newRun(game, { seed: seed(1222), difficulty: "regular" }).run, act: 2 as const };
    const met = new Map(NAMES.map((n) => [n, 0]));
    for (let i = 0; i < RUNS; i++) {
      const page = rollCardOffer(game, { ...fresh, rarePity: game.content.economy.rarePity.start }, `offer/named-${tier}-${i}` as RngKey, tier);
      for (const [n, cards] of naming) if (page.some((o) => cards.has(o.card))) met.set(n, met.get(n)! + 1);
    }
    for (const n of NAMES) expect(Math.abs(met.get(n)! / RUNS - pageNames(tier, n, game.content.economy.offerSize!)), n).toBeLessThan(0.02);
  });
});

describe("the page of a foe that asks something of its own in one room", () => {
  it("says it under the room's name, after what it asks in every other", () => {
    const rooms = CASES.flatMap((c) => Object.entries(caseData(game, c.id)?.asks ?? {}).map(([key, as]) => ({ c, id: `delve_${key}`, as })));
    expect(rooms.length).toBeGreaterThan(0);
    for (const { c, id, as } of rooms) {
      const parts = wikiData.own!.enemyParts!(id);
      expect(parts.find((p) => p.title === `In ${c.name}`)?.lines).toEqual(ruleOf(as));
      expect(parts.find((p) => p.title === "On the blocks")?.lines).toEqual(expect.arrayContaining([...ruleOf(id)]));
    }
  });
});

describe("The King's page", () => {
  const [turns] = turnsOf(act3FoeId("stowe"));
  it("says what the bucket does once, and nothing of the move only an old save has", () => {
    const text = turns!.lines.join("\n"), { pattern } = game.content.enemies[act3FoeId("stowe")]!;
    if (pattern.then.kind !== "cycle") throw new Error("The King's moves go round in order");
    const met = [...pattern.opener, ...pattern.then.order];
    expect(text.split(KIT_FLAGS.find((f) => f.id === KIT.dew)!.meaning.replace(/^You/, "you"))).toHaveLength(2);
    expect(turns!.lines).toHaveLength(met.length + 4);
    expect(turns!.lines[1]).toContain("block his staff has broken open");
    expect(pattern.actions.some((a) => !met.includes(a.id))).toBe(true);
    for (const id of met) expect(text).toContain(`${pattern.actions.find((a) => a.id === id)!.name}: `);
    // His rule says it in the fight, so the page would have it a second time.
    expect(wikiData.own!.enemyParts!(act3FoeId("stowe")).flatMap((p) => p.lines).filter((line) => /bucket/.test(line))).toHaveLength(1);
  });
  it("says of him in gold that each blow is as hard as the number he wears, and has each move with the number he comes in with", () => {
    const [gold] = turnsOf(act3FoeId("kinggold"));
    expect(gold!.lines).toEqual([
      "Each blow is as hard as the number he wears. Below it is the number he comes in with, 6, or 8 on Hard.",
      "Turn 1, Put On the Gold: does nothing.",
      "Turn 2, First Blow: 6 damage, unless you have the shield that takes the King's first blow.",
      "From turn 3 on, these 2 in order, round and round:",
      "The Great Blow: 6 damage (reaches past your walls).",
      "Two Blows: 6 damage twice.",
    ]);
  });

  it("says of his house what its steps strike for the first time, how they grow, and when it kicks", () => {
    const [house] = turnsOf(act3FoeId("kinghouse")), [regular, hard] = HOUSE.step;
    expect(house!.lines).toEqual([
      "Turn 1, Come Nearer: it comes up to your blocks and strikes nobody. On Hard its left foot comes down on your first block then, for 30.",
      `From turn 2 on, Step: ${regular} damage twice, once with each foot, or ${hard} on Hard. From then on its steps get twice as hard every turn, also while it lies.`,
      `Kick: ${regular} damage and heals ${HOUSE.patch[0]}, or ${hard} and ${HOUSE.patch[1]} on Hard. Its damage grows with the steps, so a kick is as hard as a step of that turn. It kicks only in the turn after a wall has held its foot, once and with one foot, and then gets up.`,
    ]);
  });
  it("is told so of nobody else", () => {
    for (const e of ENEMIES) if (!KINGS.includes(e.id)) expect(turnsOf(e.id)).toEqual([]);
  });
});
