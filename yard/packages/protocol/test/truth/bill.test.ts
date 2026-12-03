// The bill on the screen is the bill you pay (rules 165-172; the owner's
// "play now, pay later", 2026-12-03): the next turn's bill and the one after
// it are what the next turns read, a Blurred card is one you cannot play or
// spend, and an Attack card that says "Miss." deals no damage. Over random
// encounters with extra drinks, played by the random policy, plus hand-built
// states for the relics that change a rule.

import { describe, expect, it } from "vitest";
import type { CardId, EventBlock, Game, GameEvent, GameState, LogEntry } from "@yard/core";
import { billOf, cardUid, legalActions, observe, rngKeys, step } from "@yard/core";
import { narrate, renderObservation } from "../../src/index.ts";
import { POST, act, bigStep, caseOf, edit, enc, encounterOf, end, enemy, flat, gameWith, noir, play, rand, randomAction, randomSetup, screen, skill, start } from "./helpers.ts";

const ENCOUNTERS = Number(process.env["YARD_TRUTH_ENCOUNTERS"] ?? 150);
const TIMEOUT = Math.max(5_000, ENCOUNTERS * 40);
const DRINKS = Object.values(noir.content.cards).filter((c) => c.type !== "junk" && c.base.effect.some((op) => op.op === "drink")).map((c) => c.id);

/** Player-phase states with no choice pending, from random encounters with four extra drinks, played by the random policy. */
function* states(seedBase: number): Generator<{ state: GameState; seed: number }> {
  for (let i = 0; i < ENCOUNTERS; i++) {
    const r = rand(seedBase + i);
    const setup = randomSetup(noir, r);
    const extra = Array.from({ length: 4 }, () => ({ card: DRINKS[r.below(DRINKS.length)]! as CardId, upgraded: r.chance(0.3) }));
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

const tuning = noir.content.tuning;
const endNow = (s: GameState) => act(noir, s, { t: "endTurn", spend: [], optionalFirst: false });

describe("rule 172: the next bill on the screen is the bill the next turn reads", () => {
  it("over random encounters: the shown bill, and the bill after a dry turn when no enemy adds Drunk", () => {
    const bad: string[] = [];
    let billed = 0;
    let thens = 0;
    for (const { state, seed } of states(91_000_000)) {
      const v = screen(noir, state);
      const where = `seed ${seed} turn ${v.turn}`;
      const first = endNow(state);
      // A fall or a closed case ends the encounter before any next turn; the forecast cannot see a fall (it counts every hit).
      if (first.state.screen.screen !== "encounter") continue;
      const bill = billOf(drunkRead(first.events), tuning);
      const shown = v.bill.next?.bill ?? 0;
      if (shown !== bill) bad.push(`${where}: shown bill ${shown}, read ${bill}`);
      if (bill > 0 && v.bill.next === null) bad.push(`${where}: a bill of ${bill} came with none shown`);
      if (bill === 0) continue;
      billed++;
      const second = endNow(first.state);
      if (second.state.screen.screen !== "encounter") continue;
      const added = flat(second.events).some((e) => e.e === "drunk" && e.delta > 0);
      if (added) continue;
      thens++;
      const then = billOf(drunkRead(second.events), tuning);
      if (v.bill.next!.then !== then) bad.push(`${where}: shown then ${v.bill.next!.then}, read ${then}`);
    }
    expect(billed).toBeGreaterThan(100);
    expect(thens).toBeGreaterThan(40);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);

  it("the text screen says it plainly: bill, chances, and the bill after it", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"] }), (c) => void (enc(c).player.drunk = 4));
    expect(screen(noir, s).bill.next).toEqual({ bill: 2, blur: 4000, reel: 5000, then: 1, thenMayRise: false, mayRise: false, text: "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1" });
    expect(renderObservation(observe(noir, s))).toContain("Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1 (rules 165-172).");
  });

  it("Breath Mints' end-of-turn drop is in the shown bill, and in the one after it", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics: ["breath_mints"] }), (c) => void (enc(c).player.drunk = 4));
    expect(screen(noir, s).bill.next).toMatchObject({ bill: 1, then: 0 });
    expect(billOf(drunkRead(endNow(s).events), tuning)).toBe(1);
  });

  it("a case that will close at the end of the turn shows no bill (rule 172), and its Drunk is never paid (rule 83)", () => {
    // A Both card's two boots are spent at the end of the turn (rule 7) and fill the case's only step.
    const g = gameWith({ cards: [skill("truth_both", ["boot", "boot"], [], 0, ["both"]), skill("truth_blank", ["lens"], [])], cases: [caseOf("truth_close", { enemies: [], steps: [{ key: "s", goals: [{ goal: "symbols", accepts: ["boot"], count: 2 }] as never }] })] });
    const s = edit(play(g, start(g, { case: "truth_close", deck: ["truth_both", ...Array<string>(9).fill("truth_blank")] }), 1), (c) => void (enc(c).player.drunk = 4));
    expect(screen(g, s).bill.next).toBeNull();
    const closed = act(g, s, { t: "endTurn", spend: [], optionalFirst: false }).state;
    expect([closed.screen.screen, closed.run.lastEncounter?.result]).toEqual(["reward", "victory"]);
  });
});

describe("rules 166-168: Blurred on the screen is Blurred in play", () => {
  it("over random encounters: a Blurred card is marked, has no legal play or spend, and says why", () => {
    const bad: string[] = [];
    let blurred = 0;
    for (const { state, seed } of states(92_000_000)) {
      const v = screen(noir, state);
      const where = `seed ${seed} turn ${v.turn}`;
      const legal = legalActions(noir, state);
      const relics = state.run.relics.map(String);
      for (const [i, h] of enc(state).piles.hand.entries()) {
        const shown = v.hand[i]!;
        if (shown.blurred !== (h.blurred === true)) bad.push(`${where}: ${shown.name} shown blurred ${shown.blurred}`);
        if (h.blurred !== true) continue;
        blurred++;
        const played = legal.some((l) => l.action.t === "play" && l.action.card === h.uid);
        const spent = legal.some((l) => l.action.t === "endTurn" && l.action.spend.includes(h.uid));
        if (played && !relics.includes("iron_liver")) bad.push(`${where}: Blurred ${shown.name} can be played`);
        if (spent && !relics.includes("rosas_tab")) bad.push(`${where}: Blurred ${shown.name} can be spent`);
        if (!relics.includes("iron_liver") && shown.why !== "it is Blurred this turn (rule 167)") bad.push(`${where}: Blurred ${shown.name} says ${shown.why}`);
      }
    }
    expect(blurred).toBeGreaterThan(120);
    expect(bad.slice(0, 20)).toEqual([]);
  }, TIMEOUT);
});

describe("rules 169-171: Reeling on the screen is a miss in play", () => {
  const reeling = (s: GameState) => edit(s, (c) => void (enc(c).turnState.reeling = true));
  const begin = (deck: string[], relics: string[] = []) => start(noir, { case: "ninth_street_shakedown", deck, relics });
  const textOf = (s: GameState, uid: number) => screen(noir, s).hand.find((h) => h.uid === uid)!.text;

  it("every Attack card in hand says Miss., the screen says Reeling, and the first one played deals no damage", () => {
    const s = reeling(begin(["jab", "needle_beer", "duck", "snoop", "jab"]));
    expect([textOf(s, 1), textOf(s, 2), textOf(s, 3)]).toEqual(["Miss.", "Miss. Gain 1 energy. Drink.", "Gain 5 Block."]);
    expect(renderObservation(observe(noir, s))).toContain("Reeling: the first Attack card you play this turn misses: it deals no damage and does the rest of its text (rules 169, 170).");
    const r = act(noir, s, { t: "play", card: cardUid(2), target: enc(s).enemies[0]!.uid });
    expect(flat(r.events).filter((e) => e.e === "hit")).toEqual([]);
    expect([enc(r.state).player.energy, enc(r.state).player.drunk, screen(noir, r.state).bill.reeling]).toEqual([4, 1, false]);
    expect(textOf(r.state, 1)).toBe("Deal 6 damage.");
  });

  it("a Skill played while Reeling neither misses nor ends the Reeling", () => {
    const s = play(noir, reeling(begin(["duck", "jab", "duck", "snoop", "jab"])), 1);
    expect([screen(noir, s).bill.reeling, textOf(s, 2)]).toEqual([true, "Miss."]);
  });

  it("Hair of the Dog: after a drink the Attack cards read their damage again, and it lands", () => {
    const s = play(noir, reeling(begin(["shot_of_rye", "jab", "duck", "snoop", "jab"], ["hair_of_the_dog"])), 1);
    expect([screen(noir, s).bill.reeling, textOf(s, 2)]).toEqual([false, "Deal 6 damage."]);
  });

  it("Iron Liver: a Blurred card shows its cost with the extra energy, and costs it", () => {
    const s = edit(begin(["jab", "duck", "snoop", "duck", "jab"], ["iron_liver"]), (c) => void (enc(c).piles.hand[0]!.blurred = true));
    const jab = screen(noir, s).hand[0]!;
    expect([jab.blurred, jab.cost, jab.playable]).toEqual([true, 2, true]);
    expect(enc(play(noir, s, 1, enc(s).enemies[0]!.uid)).player.energy).toBe(3 - 2);
  });
});

describe("rules 143 and 172 under Smoked Glasses: hidden intents may add Drunk", () => {
  const BARKEEP = enemy("truth_barkeep", "Pour", 60, [{ op: "addDrunk", n: 1 }]);
  const g = gameWith({ enemies: [BARKEEP], cases: [caseOf("truth_bar", { enemies: [BARKEEP.id], steps: [bigStep()] })] });
  const at = (relics: string[], drunk: number) =>
    edit(start(g, { case: "truth_bar", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"], relics }), (c) => void (enc(c).player.drunk = drunk));

  it("a shown Pour counts in the next bill", () => {
    const s = at([], 2);
    expect(screen(g, s).bill.next).toMatchObject({ bill: 1, mayRise: false });
    expect(billOf(drunkRead(act(g, s, { t: "endTurn", spend: [], optionalFirst: false }).events), tuning)).toBe(1);
  });

  it("a hidden one does not, and the screen warns that it may", () => {
    const s = at(["smoked_glasses"], 2);
    expect(screen(g, s).bill.next).toMatchObject({ bill: 0, mayRise: true, text: "Next turn: no bill; hidden intents may add Drunk" });
    expect(end(g, s).screen.screen).toBe("encounter");
  });

  // Drunk verify finding 2: against an enemy that pours every turn the screen said "then no bill", and the turn
  // after read a bill of 1. Its next enemy turn is not rolled yet, so the "then" holds only if no enemy adds Drunk.
  it("an enemy that can pour again makes the bill after the next one conditional, and it is", () => {
    const s = at([], 2);
    const v = screen(g, s).bill.next!;
    expect(v).toMatchObject({ bill: 1, then: 0, thenMayRise: true });
    expect(v.text).toBe("Next turn: bill 1, each drawn card 20% Blurred, 25% Reeling; then no bill if no enemy adds Drunk");
    const first = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
    const second = act(g, first.state, { t: "endTurn", spend: [], optionalFirst: false });
    expect(billOf(drunkRead(second.events), tuning)).toBe(1);
  });

  it("no enemy that can pour: the bill after the next one is said plainly", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["jab", "duck", "snoop", "duck", "jab", "duck"] }), (c) => void (enc(c).player.drunk = 4));
    expect(screen(noir, s).bill.next).toMatchObject({ thenMayRise: false, text: "Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1" });
  });
});

describe("narration says the bill as it lands", () => {
  it("the turn start names the Blurred card and the Reeling, and the play names the miss", () => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["duck", "duck", "snoop", "duck", "duck", "jab", "snoop", "duck", "duck", "duck"] }), (c) => {
      enc(c).player.drunk = 4;
      const next = enc(c).turn + 1;
      // Stated rolls (as the bible's playtest states its shuffles): Reeling lands, Snoop (second drawn) blurs, Jab (first) does not.
      const roll = (index: number) => ({ forced: "index" as const, index });
      c.run = { ...c.run, forced: { ...c.run.forced, [rngKeys.reeling(enc(c).key, next)]: roll(0), [rngKeys.blur(enc(c).key, next, 0)]: roll(9999), [rngKeys.blur(enc(c).key, next, 1)]: roll(0) } };
    });
    const ended = endNow(s);
    const lines = narrate(ended.events, observe(noir, s), observe(noir, ended.state));
    expect(lines).toContain("Snoop comes up Blurred: no play or spend this turn.");
    expect(lines).toContain("You are Reeling: your first Attack card this turn misses.");
    const jab = enc(ended.state).piles.hand.find((h) => h.uid === cardUid(6))!;
    const played = act(noir, ended.state, { t: "play", card: jab.uid, target: enc(ended.state).enemies[0]!.uid });
    expect(narrate(played.events, observe(noir, ended.state), observe(noir, played.state))).toContain("Jab misses: you are Reeling.");
  });

  /** Drunk 4 into a turn whose second drawn card (Snoop) comes up Blurred and that is Reeling, holding `relics`. */
  const billedTurn = (relics: string[]) => {
    const s = edit(start(noir, { case: "ninth_street_shakedown", deck: ["duck", "duck", "duck", "duck", "duck", "bourbon", "snoop", "jab", "duck", "duck", "duck", "duck"], relics }), (c) => {
      enc(c).player.drunk = 4;
      const next = enc(c).turn + 1;
      const roll = (index: number) => ({ forced: "index" as const, index });
      c.run = { ...c.run, forced: { ...c.run.forced, [rngKeys.reeling(enc(c).key, next)]: roll(0), [rngKeys.blur(enc(c).key, next, 0)]: roll(9999), [rngKeys.blur(enc(c).key, next, 1)]: roll(0), [rngKeys.blur(enc(c).key, next, 2)]: roll(9999) } };
    });
    const ended = endNow(s);
    return { s, ended, lines: narrate(ended.events, observe(noir, s), observe(noir, ended.state)) };
  };

  // Drunk verify finding 1: "no play or spend this turn" was said under Iron Liver and Rosa's Tab, whose Blurred card
  // the legal actions play and spend. The line now says what the legal actions allow.
  it.each([
    [[], "Snoop comes up Blurred: no play or spend this turn.", false, false],
    [["iron_liver"], "Snoop comes up Blurred: it costs 1 more to play and cannot be spent this turn.", true, false],
    [["rosas_tab"], "Snoop comes up Blurred: no play this turn, and it spends as a wild.", false, true],
    [["iron_liver", "rosas_tab"], "Snoop comes up Blurred: it costs 1 more to play this turn, and it spends as a wild.", true, true],
  ])("holding %j, the Blurred line says what the legal actions allow", (relics, line, playable, spendable) => {
    const { ended, lines } = billedTurn(relics);
    const snoop = enc(ended.state).piles.hand.find((h) => h.uid === cardUid(7))!;
    expect(snoop.blurred).toBe(true);
    expect(lines).toContain(line);
    const legal = legalActions(noir, ended.state);
    expect(legal.some((l) => l.action.t === "play" && l.action.card === snoop.uid)).toBe(playable);
    expect(legal.some((l) => l.action.t === "endTurn" && l.action.spend.includes(snoop.uid))).toBe(spendable);
  });

  // Drunk verify finding 5: Hair of the Dog's cure printed only "Hair of the Dog triggers." and the draw.
  it("Hair of the Dog's cure is said after its trigger, and a drink with no cure says nothing of Reeling", () => {
    const { ended } = billedTurn(["hair_of_the_dog"]);
    const bourbon = enc(ended.state).piles.hand.find((h) => h.uid === cardUid(6))!;
    const drank = act(noir, ended.state, { t: "play", card: bourbon.uid, target: null });
    const lines = narrate(drank.events, observe(noir, ended.state), observe(noir, drank.state));
    const at = lines.indexOf("Hair of the Dog triggers.");
    expect(at).toBeGreaterThanOrEqual(0);
    expect(lines[at + 1]).toBe("You are no longer Reeling.");
    const dry = billedTurn([]).ended;
    const plain = act(noir, dry.state, { t: "play", card: cardUid(6), target: null });
    expect(narrate(plain.events, observe(noir, dry.state), observe(noir, plain.state)).join(" ")).not.toContain("Reeling");
  });
});

// Rule 170 read three ways (Tuning.reelMisses, 2026-12-03, Fork 3's knob for how heavy Reeling is): the first Attack
// card misses (the rule as written), the first N miss with N the bill the turn started with, or every one misses.
// Whatever the reading, what the screen says will miss is what misses: the count, each Attack card's "Miss.", the
// Reeling line, and the narration.
describe("rule 170 read three ways: the screen says what misses", () => {
  const base = gameWith({ cases: [caseOf("truth_reel", { enemies: [POST], steps: [bigStep()] })] });
  const under = (reading: "first" | "bill" | "all") => ({ ...base, content: { ...base.content, tuning: { ...base.content.tuning, reelMisses: reading } } });
  /** Turn 2 draws three Jabs (6, 7, 8) and two Ducks, starting at `drunk` with the Reeling roll stated to land. */
  const reelingTurn = (g: Game, drunk: number, deck = ["jab", "jab", "jab", "duck", "duck"], relics: string[] = []) => {
    const s = edit(start(g, { case: "truth_reel", deck: ["duck", "duck", "duck", "duck", "duck", ...deck, "duck", "duck"], relics }), (c) => {
      enc(c).player.drunk = drunk;
      c.run = { ...c.run, forced: { ...c.run.forced, [rngKeys.reeling(enc(c).key, enc(c).turn + 1)]: { forced: "index" as const, index: 0 } } };
    });
    const ended = act(g, s, { t: "endTurn", spend: [], optionalFirst: false });
    return { before: s, ended };
  };
  const reelLine = (g: Game, s: GameState) => renderObservation(observe(g, s)).split("\n").find((l) => l.startsWith("Reeling:")) ?? null;

  it.each([
    ["first", 4, [true, false, false], [1, 0, 0], "You are Reeling: your first Attack card this turn misses.", ["the first Attack card you play this turn misses", null, null]],
    ["bill", 4, [true, true, false], [2, 1, 0], "You are Reeling: your first 2 Attack cards this turn miss.", ["the next 2 Attack cards you play this turn miss", "the next Attack card you play this turn misses", null]],
    ["bill", 3, [true, false, false], [1, 0, 0], "You are Reeling: your first Attack card this turn misses.", ["the next Attack card you play this turn misses", null, null]],
    ["all", 4, [true, true, true], ["all", "all", "all"], "You are Reeling: every Attack card you play this turn misses.", ["every Attack card you play this turn misses", "every Attack card you play this turn misses", "every Attack card you play this turn misses"]],
  ] as const)("%s at Drunk %i: three Jabs miss as %j, and the screen said so before each", (reading, drunk, missed, shown, turnLine, lines) => {
    const g = under(reading);
    const { before, ended } = reelingTurn(g, drunk);
    expect(narrate(ended.events, observe(g, before), observe(g, ended.state))).toContain(turnLine);
    let s = ended.state;
    for (const [i, uid] of [6, 7, 8].entries()) {
      const v = screen(g, s);
      expect(v.bill.misses, `Jab ${i + 1}: the count`).toBe(shown[i]);
      const line = lines[i];
      expect(reelLine(g, s), `Jab ${i + 1}: the line`).toBe(line === null ? null : `Reeling: ${line}: it deals no damage and does the rest of its text (rules 169, 170).`);
      // Every Jab still in hand says the same, and says what this one does.
      for (const h of v.hand.filter((x) => x.type === "attack")) expect(h.text, `Jab ${i + 1}: card ${h.uid}`).toBe(missed[i] ? "Miss." : "Deal 6 damage.");
      const r = act(g, s, { t: "play", card: cardUid(uid), target: enc(s).enemies[0]!.uid });
      const hit = flat(r.events).some((e) => e.e === "hit");
      expect(!hit, `Jab ${i + 1} missed`).toBe(missed[i]);
      expect(narrate(r.events, observe(g, s), observe(g, r.state)).includes("Jab misses: you are Reeling."), `Jab ${i + 1}: the narration`).toBe(missed[i]);
      s = r.state;
    }
  });

  it.each(["bill", "all"] as const)("under %s a drink that Hair of the Dog answers still ends the Reeling, and the next Jab lands", (reading) => {
    const g = under(reading);
    const { ended } = reelingTurn(g, 4, ["shot_of_rye", "jab", "jab", "duck", "duck"], ["hair_of_the_dog"]);
    expect(screen(g, ended.state).bill.misses).toBe(reading === "all" ? "all" : 2);
    const drank = act(g, ended.state, { t: "play", card: cardUid(6), target: null });
    expect(narrate(drank.events, observe(g, ended.state), observe(g, drank.state))).toContain("You are no longer Reeling.");
    expect([screen(g, drank.state).bill.reeling, screen(g, drank.state).bill.misses]).toEqual([false, 0]);
    const r = act(g, drank.state, { t: "play", card: cardUid(7), target: enc(drank.state).enemies[0]!.uid });
    expect(flat(r.events).some((e) => e.e === "hit")).toBe(true);
  });

  it("noir states the rule as written, and leaving the knob out reads the same", () => {
    expect(noir.content.tuning.reelMisses).toBe("first");
    const { reelMisses: _, ...without } = base.content.tuning;
    const g = { ...base, content: { ...base.content, tuning: without } };
    const { ended } = reelingTurn(g, 4);
    expect(screen(g, ended.state).bill).toMatchObject({ reeling: true, misses: 1, reelMisses: "first" });
  });
});
