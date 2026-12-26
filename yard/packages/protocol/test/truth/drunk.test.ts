// Drinking on the screen is drinking in play (rules 165-172; the owner's third
// design, BRIEF 5.3, 2026-12-04): the next turn's Drunk and the one after it
// are what the next turns read, a card marked to miss deals no damage and says
// "Miss.", a card with dead symbols cannot be spent and can be played, and the
// narration says each as it lands. Over random encounters with extra drinks,
// played by the random policy, plus hand-built states for the relics that
// change a rule.

import { describe, expect, it } from "vitest";
import type { CardId, EventBlock, GameEvent, GameState, LogEntry } from "@yard/core";
import { cardUid, legalActions, observe, parseSpendPayload, rngKeys, spendAction, step } from "@yard/core";
import { narrate, renderObservation } from "../../src/index.ts";
import { act, bigStep, caseOf, edit, enc, encounterOf, end, enemy, flat, gameWith, noir, play, rand, randomAction, randomSetup, screen, skill, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
/**
 * The project's own limit (vitest.config.ts, `game`: 60 seconds) at the least, and more for a raised count, as the trunk
 * mended properties.test.ts (7ce111dd8). It was 6 seconds, which rule 172's 150 encounters take alone (5.4 to 6.1
 * seconds, pelagic's T4 fixer, 2026-12-20), so the test failed under a full parallel run with nothing wrong.
 */
const TIMEOUT = Math.max(600_000, ENCOUNTERS * 400);
const DRINKS = Object.values(noir.content.cards).filter((c) => c.type !== "junk" && c.base.effect.some((op) => op.op === "drink")).map((c) => c.id);

/** Player-phase states with no choice pending, from random encounters with six extra drinks, played by the random policy. */
function* states(seedBase: number): Generator<{ state: GameState; seed: number }> {
  for (let i = 0; i < ENCOUNTERS; i++) {
    const r = rand(seedBase + i);
    const setup = randomSetup(noir, r);
    const extra = Array.from({ length: 6 }, () => ({ card: DRINKS[r.below(DRINKS.length)]! as CardId, upgraded: r.chance(0.3) }));
    let s = encounterOf(noir, { ...setup, deck: [...setup.deck, ...extra], hp: 999 }, seedBase + i);
    for (let n = 0; n < 160 && s.screen.screen === "encounter"; n++) {
      if (enc(s).turn > 14) break;
      if (enc(s).pending === null) yield { state: s, seed: seedBase + i };
      const res = step(noir, s, randomAction(r, legalActions(noir, s)).action, { events: false });
      if (!res.ok) throw new Error("rejected");
      s = res.state;
    }
  }
}

/** The events of the last `turnStart` block of a step. */
function lastTurnStart(blocks: readonly EventBlock[]): GameEvent[] {
  let found: EventBlock | null = null;
  const walk = (entries: readonly LogEntry[]) => {
    for (const x of entries) {
      if (!("block" in x)) continue;
      if (x.block === "turnStart") found = x;
      walk(x.children);
    }
  };
  walk(blocks);
  return found === null ? [] : flat([found]);
}

/** Rules 13 and 165: the Drunk a turn start read, from its drop (a start at Drunk 0 drops nothing). */
function drunkRead(blocks: readonly EventBlock[]): number {
  const drop = lastTurnStart(blocks).find((e) => e.e === "drunk" && e.delta === -1);
  return drop?.e === "drunk" ? drop.after + 1 : 0;
}

const endNow = (s: GameState) => act(noir, s, spendAction([]));

describe("rule 172: the next turn's Drunk on the screen is the Drunk the next turn reads", () => {
  it("over random encounters: the shown Drunk, and the Drunk after a dry turn when no enemy adds Drunk", () => {
    const bad: string[] = [];
    let shownN = 0;
    let thens = 0;
    for (const { state, seed } of states(91_000_000)) {
      const v = screen(noir, state);
      const where = `seed ${seed} turn ${v.turn}`;
      const first = endNow(state);
      // A fall or a closed case ends the encounter before any next turn; the forecast cannot see a fall (it counts every hit).
      if (first.state.screen.screen !== "encounter") continue;
      const read = drunkRead(first.events);
      if (read > 2 && v.drinking.next === null) bad.push(`${where}: Drunk ${read} was read with nothing shown`);
      if (v.drinking.next === null) continue;
      shownN++;
      // V34f: under hidden intents (Smoked Glasses) a pourer may raise it, and the screen says so: what is shown is a floor.
      // Act 2's Bootlegger is the first enemy in the content that pours (rule 143), so random encounters now meet it.
      if (v.drinking.next.mayRise) {
        if (read < v.drinking.next.drunk) bad.push(`${where}: shown at least ${v.drinking.next.drunk}, read ${read}`);
        continue;
      }
      if (v.drinking.next.drunk !== read) bad.push(`${where}: shown ${v.drinking.next.drunk}, read ${read}`);
      if (enc(first.state).turnState.drunkRead !== read) bad.push(`${where}: the state says it read ${enc(first.state).turnState.drunkRead}, the drop ${read}`);
      const second = endNow(first.state);
      if (second.state.screen.screen !== "encounter") continue;
      const added = flat(second.events).some((e) => e.e === "drunk" && e.delta > 0);
      if (added) continue;
      thens++;
      const then = drunkRead(second.events);
      if (v.drinking.next.then.drunk !== then) bad.push(`${where}: shown then ${v.drinking.next.then.drunk}, read ${then}`);
    }
    expect(shownN).toBeGreaterThan(100);
    expect(thens).toBeGreaterThan(40);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  it("the text screen says it plainly: the debuff, the chances, and the turn after", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"] }), (c) => void (enc(c).player.drunk = 5));
    const v = screen(noir, s);
    expect(v.drinking.debuff).toBe("Drunk 5: 40% miss, 20% dead symbols");
    expect(v.drinking.chances).toEqual({ miss: 4000, dead: 2000 });
    expect(v.drinking.next).toEqual({
      drunk: 5, miss: 4000, dead: 2000, then: { drunk: 4, miss: 2000, dead: 2000 }, thenMayRise: false, mayRise: false,
      text: "Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols",
    });
    const text = renderObservation(observe(noir, s));
    expect(text).toContain("You: Energy 3/3, Block 0, Drunk 5, Spend limit 2");
    expect(text).toContain("Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols (rule 172).");
  });

  // The maintainer's ruling 26 (2026-12-04): "Only the start-of-turn draw is marked by drink (rule 169), so a drinking
  // deck that digs for cards dodges part of the cost. Kept as a thing a deck can be built on, said in the drinking
  // tooltip and the manual."
  it("the debuff's tooltip and the text game say that only the hand drawn as the turn starts is marked (rule 169)", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"] }), (c) => {
      enc(c).player.drunk = 5;
      enc(c).turnState.drunkRead = 5;
      enc(c).piles.hand[0]!.miss = true;
    });
    expect(screen(noir, s).drinking.tip).toBe("Each Attack card you draw as your turn starts has a 40% chance to miss, and each card a 20% chance that its symbols are dead. Cards you draw later in the turn come clean.");
    expect(screen(noir, edit(s, (c) => void (enc(c).player.drunk = 2))).drinking.tip).toBeNull();
    expect(renderObservation(observe(noir, s))).toContain("This turn's draw was read at Drunk 5: 40% miss, 20% dead symbols (rules 165-168); cards drawn later this turn come clean (rule 169).");
  });

  it("Breath Mints' end-of-turn drop is in the shown Drunk, and in the one after it", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics: ["breath_mints"] }), (c) => void (enc(c).player.drunk = 4));
    expect(screen(noir, s).drinking.next).toMatchObject({ drunk: 3, then: { drunk: 1 } });
    expect(drunkRead(endNow(s).events)).toBe(3);
  });

  it("Smelling Salts' clear head on turn 3 is in what turn 2 says of turn 4", () => {
    const s = edit(endNow(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics: ["smelling_salts"] })).state, (c) => void (enc(c).player.drunk = 5));
    expect(screen(noir, s).drinking.next).toMatchObject({ drunk: 5, then: { drunk: 0 } });
    expect(drunkRead(endNow(endNow(s).state).events)).toBe(0);
  });

  it("a case that will close at the end of the turn shows nothing of the next turn (rule 172), and its Drunk is never read (rule 83)", () => {
    const g = gameWith({ cards: [skill("truth_both", ["boot", "boot"], [], 0, ["both"]), skill("truth_blank", ["lens"], [])], cases: [caseOf("truth_close", { enemies: [], steps: [{ key: "s", goals: [{ goal: "symbols", accepts: ["boot"], count: 2 }] as never }] })] });
    const s = edit(play(g, start(g, { case: "truth_close", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")] }), 1), (c) => void (enc(c).player.drunk = 6));
    expect(screen(g, s).drinking.next).toBeNull();
    expect(screen(g, s).drinking.debuff).toBe("Drunk 6: 40% miss, 40% dead symbols");
    const closed = act(g, s, spendAction([])).state;
    expect([closed.screen.screen, closed.run.lastEncounter?.result]).toEqual(["reward", "victory"]);
  });
});

describe("rules 166-168: a card's marks on the screen are its marks in play", () => {
  it("over random encounters: a marked card is shown so, a dead one has no legal spend, and one marked to miss says Miss. and lands nothing", () => {
    const bad: string[] = [];
    let misses = 0;
    let deads = 0;
    for (const { state, seed } of states(92_000_000)) {
      const v = screen(noir, state);
      const where = `seed ${seed} turn ${v.turn}`;
      const legal = legalActions(noir, state);
      const relics = state.run.relics.map(String);
      for (const [i, h] of enc(state).piles.hand.entries()) {
        const shown = v.hand[i]!;
        const loud = enc(state).piles.habits.some((u) => state.run.deck[u]!.card === "drunk_and_disorderly");
        const wantMiss = h.miss !== true ? null : relics.includes("iron_liver") ? "paid" : loud ? "sweeps" : "misses";
        if (shown.miss !== wantMiss) bad.push(`${where}: ${shown.name} shown miss ${shown.miss}, marked ${h.miss === true}`);
        // A card with no symbols of its own (Loaf of Bread) has none to show dead.
        const def = noir.content.cards[shown.card]!;
        if ((shown.deadSymbols.length > 0) !== (h.dead === true && !(def.type !== "junk" && def.symbols.length === 0))) bad.push(`${where}: ${shown.name} shown dead ${shown.deadSymbols.join(",")}`);
        if (h.dead === true) {
          deads++;
          if (shown.symbols.length > 0) bad.push(`${where}: dead ${shown.name} shows symbols ${shown.symbols.join(",")}`);
          const spent = legal.some((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.includes(h.uid));
          if (spent && !relics.includes("rosas_tab")) bad.push(`${where}: dead ${shown.name} can be spent`);
        }
        if (shown.miss !== "misses") continue;
        misses++;
        if (!shown.text.includes("Miss.")) bad.push(`${where}: ${shown.name} marked to miss says ${shown.text}`);
        const play = legal.find((l) => l.action.t === "play" && l.action.card === h.uid);
        if (play === undefined) continue;
        const r = act(noir, state, play.action);
        const hits = flat(r.events).filter((e) => e.e === "hit" && e.attack);
        if (hits.length > 0) bad.push(`${where}: ${shown.name} marked to miss landed ${hits.length} hits`);
      }
    }
    // Which cards the fights hold goes by the whole pool, so how many are marked does too.
    expect(misses).toBeGreaterThan(15);
    expect(deads).toBeGreaterThan(15);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  const begin = (deck: string[], relics: string[] = []) => start(noir, { case: "ninth_street_shakedown", deck, relics });
  const textOf = (s: GameState, uid: number) => screen(noir, s).hand.find((h) => h.uid === uid)!.text;
  const missAt = (s: GameState, ...at: number[]) => edit(s, (c) => void at.forEach((i) => (enc(c).piles.hand[i]!.miss = true)));

  it("only the cards marked to miss say Miss.; the first played deals no damage and the rest of its text happens; the next unmarked one lands", () => {
    const s = missAt(begin(["jab", "needle_beer", "duck", "snoop", "jab"]), 1);
    expect([textOf(s, 1), textOf(s, 2), textOf(s, 3)]).toEqual(["Deal 6 damage.", "Miss. Drink.", "Gain 5 Block."]);
    expect(renderObservation(observe(noir, s)).split("\n").find((l) => l.includes("Needle Beer #2 (0)"))).toMatch(/: Miss\. Drink\..* \[misses this turn\]$/);
    const r = act(noir, s, { t: "play", card: cardUid(2), target: enc(s).enemies[0]!.uid });
    expect(flat(r.events).filter((e) => e.e === "hit")).toEqual([]);
    expect([enc(r.state).player.energy, enc(r.state).player.drunk]).toEqual([3, 1]);
    const jab = act(noir, r.state, { t: "play", card: cardUid(1), target: enc(r.state).enemies[0]!.uid });
    expect(flat(jab.events).filter((e) => e.e === "hit").length).toBe(1);
  });

  it("Iron Liver: an Attack card marked to miss shows its cost with the extra energy, says its damage, and costs it", () => {
    const s = missAt(begin(["jab", "duck", "snoop", "duck", "jab"], ["iron_liver"]), 0);
    const jab = screen(noir, s).hand[0]!;
    expect([jab.miss, jab.cost, jab.playable, jab.text]).toEqual(["paid", 2, true, "Deal 6 damage."]);
    expect(enc(play(noir, s, 1, enc(s).enemies[0]!.uid)).player.energy).toBe(3 - 2);
  });
});

describe("rules 143 and 172 under Smoked Glasses: hidden intents may add Drunk", () => {
  const BARKEEP = enemy("truth_barkeep", "Pour", 60, [{ op: "addDrunk", n: 1 }]);
  const g = gameWith({ enemies: [BARKEEP], cases: [caseOf("truth_bar", { enemies: [BARKEEP.id], steps: [bigStep()] })] });
  const at = (relics: string[], drunk: number) =>
    edit(start(g, { case: "truth_bar", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics }), (c) => void (enc(c).player.drunk = drunk));

  it("a shown Pour counts in the next turn's Drunk", () => {
    const s = at([], 2);
    expect(screen(g, s).drinking.next).toMatchObject({ drunk: 3, miss: 2000, mayRise: false });
    expect(drunkRead(act(g, s, spendAction([])).events)).toBe(3);
  });

  it("a hidden one does not, and the screen warns that it may", () => {
    const s = at(["smoked_glasses"], 2);
    expect(screen(g, s).drinking.next).toMatchObject({ drunk: 2, mayRise: true, text: "Next turn reads Drunk 2: nothing; hidden intents may add Drunk" });
    expect(end(g, s).screen.screen).toBe("encounter");
  });

  it("an enemy that can pour again makes the turn after the next conditional, and it is", () => {
    const s = at([], 2);
    const v = screen(g, s).drinking.next!;
    expect(v).toMatchObject({ drunk: 3, then: { drunk: 2 }, thenMayRise: true });
    expect(v.text).toBe("Next turn reads Drunk 3: 20% miss, 0% dead symbols; then Drunk 2: nothing if no enemy adds Drunk");
    const first = act(g, s, spendAction([]));
    const second = act(g, first.state, spendAction([]));
    expect(drunkRead(second.events)).toBe(3);
  });
});

describe("narration says each mark as it lands", () => {
  /** Drunk 4 into a turn whose first drawn card (Jab) is marked to miss and whose second (Snoop) has dead symbols, holding `relics`. */
  const markedTurn = (relics: string[]) => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["duck", "duck", "duck", "duck", "duck", "jab", "snoop", "bourbon", "duck", "duck", "duck", "duck"], relics }), (c) => {
      enc(c).player.drunk = 4;
      const next = enc(c).turn + 1;
      const roll = (index: number) => ({ forced: "index" as const, index });
      const forced = { ...c.run.forced };
      for (let place = 0; place < 5; place++) {
        forced[rngKeys.miss(enc(c).key, next, place)] = roll(place === 0 ? 0 : 9999);
        forced[rngKeys.dead(enc(c).key, next, place)] = roll(place === 1 ? 0 : 9999);
      }
      c.run = { ...c.run, forced };
    });
    const ended = endNow(s);
    return { s, ended, lines: narrate(ended.events, observe(noir, s), observe(noir, ended.state)) };
  };

  it("the turn start names the cards that will miss and the cards with dead symbols, and the play names the miss", () => {
    const { ended, lines } = markedTurn([]);
    expect(lines).toContain("Jab misses this turn: no damage, the rest of the text happens.");
    expect(lines).toContain("Snoop has dead symbols this turn: it cannot be spent.");
    const played = act(noir, ended.state, { t: "play", card: cardUid(6), target: enc(ended.state).enemies[0]!.uid });
    expect(narrate(played.events, observe(noir, ended.state), observe(noir, played.state))).toContain("Jab misses.");
  });

  it.each([
    [["iron_liver"], "Jab is marked to miss: 1 more energy to play, and it hits.", "Snoop has dead symbols this turn: it cannot be spent."],
    [["rosas_tab"], "Jab misses this turn: no damage, the rest of the text happens.", "Snoop has dead symbols this turn: it spends as 1 wild."],
  ])("holding %j, the lines say what the relics leave a marked card", (relics, missLine, deadLine) => {
    const { lines } = markedTurn(relics);
    expect(lines).toContain(missLine);
    expect(lines).toContain(deadLine);
  });

  it("Hair of the Dog's drink gives Snoop its symbols back, and says so", () => {
    const { ended } = markedTurn(["hair_of_the_dog"]);
    const drank = act(noir, ended.state, { t: "play", card: cardUid(8), target: null });
    const lines = narrate(drank.events, observe(noir, ended.state), observe(noir, drank.state));
    expect(lines).toContain("Hair of the Dog triggers.");
    expect(lines).toContain("Snoop gets its symbols back.");
  });
});
