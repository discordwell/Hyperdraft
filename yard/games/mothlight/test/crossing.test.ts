import { expect, it } from "vitest";
import type { ActNo, GameState } from "../../../packages/core/src/index.ts";
import {
  cardText, cardUid, caseId, createLog, encounterKey, legalAction, loopsIn, needsTarget, newRun,
  observe, relicId, rewardCards, rngKeys, seed, startEncounter, step, triggerFeedsItself,
} from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { game } from "../content/index.ts";

function fight(keys: string[], room = "1_beacon", lantern = "jar", upgraded = false) {
  const id = caseId("moth_" + room);
  const shuffle = rngKeys.shuffle(encounterKey(id, null), 1);
  const state = newRun(game, {
    seed: seed(1), difficulty: "hard", relics: [relicId("moth_" + lantern)],
    deck: keys.map(k => ({ card: cardKey(k), upgraded })),
    forced: { [shuffle]: { forced: "order", uids: keys.map((_, i) => cardUid(i + 1)) } },
  });
  state.run.act = Number(room[0]) as ActNo;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: null });
  return state;
}

function play(state: GameState, ...keys: string[]) {
  for (const key of keys) {
    const entry = legalAction(game, state, key);
    if (!entry) throw new Error(`No ${key} among ${observe(game, state).legal.map(l => l.key).join(", ")}`);
    const result = step(game, state, entry.action);
    if (!result.ok) throw new Error(result.rejected.reason);
    state = result.state;
  }
  return state;
}

function screen(state: GameState) {
  const view = observe(game, state).screen;
  if (view.view !== "encounter") throw new Error(view.view);
  return view;
}

it("plays each reward and its distinct upgrade through legal actions, including paused choices", () => {
  const pool = rewardCards(game);
  expect(new Set(pool.map(c => c.name)).size).toBe(pool.length);
  for (const def of pool) {
    const text = (up: boolean) => cardText({ game, combat: null }, def, up);
    expect(text(true), def.name).not.toBe(text(false));
    for (const up of [false, true]) {
      const face = up ? def.upgraded : def.base;
      const hand = [def.id.slice("moth_".length), "soot", "fold", "beam", "wake", "dust", "wisp", "spark"];
      const before = fight(hand, "1_beacon", "jar", up);
      const key = needsTarget(face) ? "play:1:e1" : "play:1";
      let state = play(before, key);
      if (screen(state).pending) {
        const saved = JSON.parse(JSON.stringify(state)) as GameState;
        state = play(state, "chooseCard:2");
        expect(play(saved, "chooseCard:2")).toEqual(state);
        if (screen(state).pending) state = play(state, "doneChoosing");
      }
      const side = screen(state);
      const pile = def.type === "habit" ? side.habits : face.keywords.includes("exhaust") ? side.exhausted : side.discard;
      expect(pile.some(c => c.uid === 1), def.name).toBe(true);
      expect(side.pending).toBeNull();
    }
    if (def.type === "habit") {
      for (const face of [def.base, def.upgraded]) expect(face.passives.triggers.some(t => triggerFeedsItself(t)), def.name).toBe(false);
    }
  }
  expect(loopsIn(game.content)).toEqual([]);
});

it("reads energy after payment and applies the wick's Flame through Anchor Light before the enemy strikes", () => {
  const open = fight(["anchor", "pilot", "fold"]);
  const early = play(open, "play:2:e1");
  expect(screen(early).statuses.grit).toBe(0);
  const lit = play(open, "play:1", "play:2:e1");
  expect(screen(lit)).toMatchObject({ energy: 1, block: 11, statuses: { grit: 2 } });
  const banked = play(open, "play:1", "play:3", "endTurn:");
  expect(screen(banked)).toMatchObject({ energy: 4, statuses: { grit: 2 } });
  expect(banked.run.hp).toBe(open.run.hp);
  // Anchor Light alone grants four. Its Wick trigger covers the rest of the ten damage.
  const alone = play(fight(["anchor", "skim", "beam"]), "play:1", "play:2:e1", "endTurn:");
  expect(alone.run.hp).toBe(open.run.hp);
});

it("a lit Night Watch pays on the following turn only, in addition to Oil Jar", () => {
  const open = fight(["vigil", "fold", "wake", "beam", "beam", "fold", "beam", "fold", "wake", "fold"]);
  for (const [plays, energy, cards] of [[0, 5, 5], [1, 5, 7], [2, 3, 5]] as const) {
    const next = screen(play(open, "play:1", ...["play:2", "play:3:e1"].slice(0, plays), "endTurn:"));
    expect([next.energy, next.hand.length]).toEqual([energy, cards]);
    expect(next.nextTurn).toEqual([]);
  }
});

it("uses Block already built and the Block on Breakwater itself, without consuming either", () => {
  const open = fight(["fold", "jetty"]);
  const defended = play(open, "play:1");
  expect(screen(defended).hand[0]?.text).toContain("17 damage");
  const hit = screen(play(defended, "play:2:e1"));
  expect(hit.block).toBe(17);
  expect(hit.enemies[0]!.hp).toBe(screen(open).enemies[0]!.hp - 17);
});

it("Sea Wall reads the Block a Wick trigger just granted, then lets it absorb the hit", () => {
  const open = fight(["anchor", "wall"], "1_beacon", "flint");
  const next = play(open, "play:1", "play:2", "endTurn:");
  expect(screen(next).enemies[0]!.hp).toBe(screen(open).enemies[0]!.hp - 19);
  expect(next.run.hp).toBe(open.run.hp);
  expect(screen(next).block).toBe(0);
});

it("counts the cards chosen for Moult before resolving, including Soot, and allows stopping early", () => {
  const pending = play(fight(["moult", "soot", "beam", "fold", "ember"], "1_beacon", "coal"), "play:1");
  expect(screen(play(pending, "doneChoosing")).block).toBe(5);
  const one = play(pending, "chooseCard:2", "doneChoosing");
  expect(screen(one).block).toBe(8);
  expect(screen(play(one, "endTurn:")).energy).toBe(3);
  const two = play(pending, "chooseCard:2", "chooseCard:3");
  expect(screen(two)).toMatchObject({ block: 11, exhausted: [{ name: "Soot" }, { name: "First Light" }] });
  expect(screen(two).hand.find(h => h.name === "Live Ember")?.text).toContain("16 damage");
  expect(screen(play(two, "endTurn:")).energy).toBe(4);
});

it("distinguishes stacks from different marks and only fires Feeding Frenzy on the affected enemy", () => {
  const open = fight(["shoal", "squid", "spines", "beam", "fold"], "1_pier");
  const marked = screen(play(open, "play:1", "play:2:e1"));
  expect(marked.enemies.map(e => e.hp)).toEqual(screen(open).enemies.map((e, i) => e.hp - (i === 0 ? 12 : 0)));
  expect(marked.enemies[0]!.statuses).toMatchObject({ shaken: 1, bleeding: 5 });
  const boss = fight(["squid", "spines", "shark"]);
  const cut = screen(play(boss, "play:1:e1", "play:2:e1", "play:3:e1"));
  expect(cut.enemies[0]!.hp).toBe(screen(boss).enemies[0]!.hp - 4 * 5);
  expect(cut.enemies[0]!.statuses.bleeding).toBe(16);
});

it("refunds a killing hit on the first enemy and withholds the refund on a nonlethal hit", () => {
  const start = fight(["diver", "flash", "beam", "fold", "fold", "fold", "beam"], "1_pier");
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  start.screen.enc.enemies[1]!.hp = 14;
  expect(screen(play(start, "play:1:e2")).energy).toBe(2);
  const won = screen(play(start, "play:2:e2", "play:1:e2"));
  expect(won.enemies).toHaveLength(1);
  expect(won.energy).toBe(3);
  expect(won.hand).toHaveLength(5);
});

it("keeps Pocket through a redraw, and the topdecked card is actually drawn first", () => {
  const start = fight(["soundings", "locket", "beam", "fold", "beam", "wake", "fold", "jetty", "fog", "foam"]);
  const picked = play(start, "play:1", "chooseCard:8");
  expect(screen(picked).window[0]?.name).toBe("Breakwater");
  expect(screen(play(picked, "endTurn:")).hand.slice(0, 2).map(c => c.name)).toEqual(["Match Safe", "Breakwater"]);
});

it("Hush stops one attack while Dusk Oil comes due, then both are spent", () => {
  const open = fight(["dusk", "hush"], "1_beacon", "coal");
  const before = play(open, "play:1", "play:2:e1");
  expect(screen(before).enemies[0]!.intent?.hesitate).toBe(true);
  expect(screen(before).nextTurn).toHaveLength(1);
  const next = play(before, "endTurn:");
  expect(next.run.hp).toBe(open.run.hp);
  expect(screen(next)).toMatchObject({ energy: 6, nextTurn: [], enemies: [{ intent: { hesitate: false } }] });
  expect(screen(play(next, "endTurn:")).energy).toBe(4);
});

it("makes Act 2's Chime protect the foe on its left and caps the summon", () => {
  const open = fight(["fold", "fold", "fold", "fold", "fold"], "2_beacon");
  const refrain = play(open, "endTurn:");
  expect(screen(refrain).enemies).toHaveLength(1);
  const summoned = play(refrain, "endTurn:");
  expect(screen(summoned).enemies.map(e => e.name)).toEqual(["Mother of Bells", "Blue Chime"]);
  const capped = play(summoned, "endTurn:");
  expect(screen(capped).enemies[0]!.block).toBeGreaterThan(0);
  expect(screen(capped).enemies.filter(e => e.name === "Blue Chime")).toHaveLength(1);
});

it("puts Act 3's Shadow at the front of the next draw", () => {
  const open = fight(["beam", "fold", "wake", "beam", "fold"], "3_mast");
  const next = play(open, "play:2", "endTurn:");
  expect(screen(next).hand[0]!.name).toBe("Shadow");
  expect(screen(next).hand[0]!.text).toContain("Leaves your deck");
});
