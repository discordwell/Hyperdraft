// What the map says a stop gives is what it gives, whatever relics she wears. Under the Dealer's Contract the map went on
// promising "and a card" for every fight, and no fight left one (2026-12-23).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardId, createLog, favorId, gainFavor, legalActions, modulesOf, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { viewOf } from "../mechanics/moult.ts";
import { gives, promised } from "../mechanics/things.ts";

const press = (state: GameState, is: (key: string) => boolean): GameState => {
  const found = legalActions(game, state).find((l) => is(l.key));
  if (found === undefined) throw new Error(`none of ${legalActions(game, state).map((l) => l.key).join(" ")}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${found.key}`);
  return done.state;
};
/** A run in Act 2 with these relics, a step before the first stop of this kind, and the map's words for it there. */
function before(kind: string, relics: readonly string[]): { readonly state: GameState; readonly stop: string; readonly says: string } {
  for (let over = 1; over < 20; over++) {
    let state = newRun(game, { seed: seed(over), difficulty: "hard" });
    state.run.relics.push(...relics.map((r) => relicId(r)));
    const map = state.run.map!, stop = map.stops.find((s) => s.kind === kind && s.row > 0 && map.stops.filter((x) => x.to.includes(s.id)).length > 0);
    if (stop === undefined) continue;
    map.at = map.stops.find((x) => x.to.includes(stop.id))!.id;
    if (!legalActions(game, state).some((l) => l.key === `travel:${stop.id}`)) continue;
    state.run.hp = 40;
    state.run.day = stop.row + 1;
    const view = observe(game, state).run.map!.stops.find((s) => s.id === stop.id)!;
    return { state, stop: stop.id, says: promised(game, state.run, kind, view.says) ?? view.says };
  }
  throw new Error(`no ${kind} on these maps`);
}
/** Wins the fight she is sent into and takes what it leaves until no choice is open: whether a card was among it, its gold and its relics. */
function paid({ state: from, stop }: ReturnType<typeof before>): { readonly gold: number; readonly card: boolean; readonly relics: number } {
  let state = press(from, (k) => k === `travel:${stop}`);
  if (state.screen.screen !== "encounter") throw new Error("no fight there");
  for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
  const had = { gold: from.run.gold, relics: from.run.relics.length };
  for (let guard = 0; state.screen.screen === "encounter" && guard < 200; guard++) {
    state.run.hp = 40;
    for (const e of state.screen.enc.enemies) if (e.hp > 1) Object.assign(e, { hp: 1, block: 0 });
    const hits = legalActions(game, state).find((l) => l.action.t === "play" && ["cut", "crusher"].includes(state.run.deck[l.action.card]!.card));
    state = press(state, (k) => (hits === undefined ? k.startsWith("endTurn") || k.startsWith("choose") : k === hits.key));
  }
  let card = false;
  while (state.screen.screen === "reward") {
    card ||= state.screen.queue[0]?.choice === "card";
    state = press(state, (k) => k.startsWith("takeRelic") || k === "skipCard");
  }
  return { gold: state.run.gold - had.gold, card, relics: state.run.relics.length - had.relics };
}

/** Every relic whose words are about what a fight pays, and none; and the two that meet in Act 3. */
const SETS = [[], ["contract"], ["thumb"], ["creel"], ["cuirass"], ["contract", "thumb"]];
const NUMBER: Readonly<Record<string, number>> = { a: 1, two: 2 };

describe("what the map promises", () => {
  for (const relics of SETS) {
    for (const kind of ["fight", "hard"]) {
      it(`a ${kind} with ${relics.join(" and ") || "nothing"} on her pays what the map says`, () => {
        const at = before(kind, relics), got = paid(at), says = at.says.toLowerCase();
        expect(got.card, says).toBe(/a card/.test(says));
        const some = /(a|two) relics?\b/.exec(says);
        expect(got.relics, says).toBe(some === null ? 0 : NUMBER[some[1]!]);
        // The list beside the map says it in two words.
        const few = gives(game, at.state.run, kind);
        expect(few, says).toBe(kind === "hard" ? ["", "a relic", "two relics"][got.relics] : got.card ? "a card" : "a jar");
        const range = /(\d+) to (\d+) pearls/.exec(says);
        if (range !== null) expect(got.gold >= Number(range[1]) && got.gold <= Number(range[2]), `${got.gold}: ${says}`).toBe(true);
        else expect(got.gold > 0, `${got.gold}: ${says}`).toBe(false);
      });
    }
  }

  for (const relics of [[], ["bolt"], ["grindstone"]]) {
    it(`a rest with ${relics.join() || "nothing"} on her gives what the map says`, () => {
      const at = before("rest", relics), says = at.says.toLowerCase();
      // The Bolt upgrades what she has as the next day begins.
      if (relics.includes("bolt")) for (const c of Object.values(at.state.run.deck)) if (game.content.cards[c.card]!.type !== "junk") Object.assign(c, { tier: 1 });
      const state = press(at.state, (k) => k === `travel:${at.stop}`);
      const keys = legalActions(game, state).map((l) => l.key);
      expect(keys.some((k) => k === "offDuty:rest"), `${says}: ${keys.join(" ")}`).toBe(/heal/.test(says));
      const { screen } = press(state, (k) => k === "offDuty:study");
      const works = screen.screen === "study" && legalActions(game, { ...state, screen }).some((l) => l.key.startsWith("upgrade")) ? screen.left : 0;
      expect(works, says).toBe(Number(/make (\d+) card/.exec(says)?.[1] ?? 0));
    });
  }
});

// Under the Pot of Axle Grease a Brace still promised Shell, and It'll Scab Over read "and you the next hit on you misses" (2026-12-23).
it("no card promises Shell to one who greased hers", () => {
  const says = modulesOf(game).find((m) => m.cardText !== undefined)!.cardText!;
  const wrong = Object.values(game.content.cards).flatMap((c) => ([0, 1] as const).map((tier) => says(game, c, tier, [relicId("grease")]) ?? ""))
    .filter((w) => /[Gg]ain (?:\d+|that much) Shell|Gain Shell|\d+ more Shell (?:for|and)|you the next/.test(w));
  expect(wrong).toEqual([]);
});

// With the Wallfish's Tongue a Plate read "Gain 7 Shell.", took its energy and gave nothing (2026-12-23).
it("with the Rasp a card says it gives no Shell, and one that gives nothing else is refused", () => {
  const says = modulesOf(game).find((m) => m.cardText !== undefined)!.cardText!;
  expect(says(game, game.content.cards[cardId("show")]!, 0, [relicId("rasp")])).toBe("A foe is Numb 1. Gain 0 Shell.");
  let state = newRun(game, { seed: seed(1), difficulty: "hard" });
  state.run.relics.push(relicId("rasp"));
  state = press(state, (k) => k.startsWith("travel:"));
  if (state.screen.screen !== "encounter") throw new Error("no fight there");
  const hand = state.screen.enc.piles.hand.map((h) => ({ card: state.run.deck[h.uid]!.card as string, can: legalActions(game, state).some((l) => l.key.startsWith(`play:${h.uid}`)) }));
  expect(hand.some((h) => h.card === "plate")).toBe(true);
  expect(hand.filter((h) => h.card === "plate" || h.card === "cut").every((h) => h.can === (h.card === "cut"))).toBe(true);
});

/** The first fight, with these relics on and these cards in her hand, `shell` on her. */
function fighting(relics: readonly string[], hand: readonly string[], shell: number): GameState {
  let state = newRun(game, { seed: seed(1), difficulty: "hard", deck: [...hand, "cut", "cut", "cut", "cut", "cut"].map((c) => ({ card: cardId(c), upgraded: false })) });
  state.run.relics.push(...relics.map((r) => relicId(r)));
  state = press(state, (k) => k.startsWith("travel:"));
  if (state.screen.screen !== "encounter") throw new Error("no fight there");
  const { piles, player } = state.screen.enc, uids = Object.values(state.run.deck).filter((c) => !("favor" in game.content.cards[c.card]!)).map((c) => c.uid).sort((a, b) => a - b);
  piles.hand = uids.slice(0, hand.length).map((uid) => ({ uid, paired: false }));
  piles.unseen = uids.slice(hand.length);
  player.block = shell;
  return state;
}
const handOf = (state: GameState): string[] => (state.screen.screen === "encounter" ? state.screen.enc.piles.hand.map((h) => state.run.deck[h.uid]!.card as string) : []);

// The Belt Hook said "the leftmost card", Grit in the Joint lay leftmost, and the Crusher stayed (a player, 2026-12-23).
it("the Belt Hook keeps the card that costs the most, wherever it lies", () => {
  const after = press(fighting(["hook"], ["grit_in", "cut", "crusher", "plate"], 15), (k) => k.startsWith("endTurn"));
  expect(handOf(after)[0]).toBe("crusher");
  expect(handOf(after)).not.toContain("grit_in");
});

// One Plate made a blow of 5 a blow of 10, and nothing had said that the hurdle halved it (a player, 2026-12-23).
it("the view says that a blow is halved while she is Soft, and no longer once she is not", () => {
  const bare = fighting([], ["plate"], 0);
  const halved = (state: GameState): boolean => viewOf(observe(game, state).screen as never)!.halved;
  expect(halved(bare)).toBe(true);
  expect(halved(press(bare, (k) => k.startsWith("play:")))).toBe(false);
});

// The Dealer's Contract read as a choice, and two of its three relics were drawn and forced on her (a player, 2026-12-23).
it("a hard fight under the Contract lays out three relics, twice", () => {
  const at = before("hard", ["contract"]);
  let state = press(at.state, (k) => k === `travel:${at.stop}`), laid: string[][] = [];
  for (let guard = 0; state.screen.screen === "encounter" && guard < 200; guard++) {
    state.run.hp = 40;
    for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, block: 0 });
    const hits = legalActions(game, state).find((l) => l.action.t === "play" && ["cut", "crusher"].includes(state.run.deck[l.action.card]!.card));
    state = press(state, (k) => (hits === undefined ? k.startsWith("endTurn") || k.startsWith("choose") : k === hits.key));
  }
  while (state.screen.screen === "reward") {
    laid = [...laid, legalActions(game, state).map((l) => l.key).filter((k) => k.startsWith("takeRelic"))];
    state = press(state, (k) => k.startsWith("takeRelic"));
  }
  expect(laid.map((three) => three.length)).toEqual([3, 3]);
  expect(new Set(laid.flat()).size).toBe(6);
});

// "Your cards cost nothing", and with the Sledgehammer a Crusher asked 1, and Hold of a Leg 3 after an attack (two players, 2026-12-23).
it("with Everything Must Go no card costs anything, whatever else makes it dearer, and only those gone anyway say so", () => {
  const free = (relics: readonly string[]): readonly (number | null)[] => {
    let state = fighting(relics, ["cut", "rap", "crusher", "grip", "plate"], 0);
    state = press(state, (k) => k.startsWith("play:"));
    if (state.screen.screen !== "encounter") throw new Error("the fight is over");
    const { enc } = state.screen;
    enc.player.energy = 0;
    (enc.mech as unknown as { moult: { raps: Record<number, number> } }).moult.raps = Object.fromEntries(enc.piles.hand.map((h) => [h.uid, 1]));
    const seen = observe(game, state).screen;
    return seen.view === "encounter" ? seen.hand.map((c) => c.cost) : [];
  };
  expect(free(["fare", "sledge"])).toEqual([0, 0, 0, 0]);
  expect(free(["fare", "nippers"])).toEqual([0, 0, 0, 0]);
  expect(free(["sledge"]).every((c) => (c ?? 0) > 0)).toBe(true);
  const says = modulesOf(game).find((m) => m.cardText !== undefined)!.cardText!, gone = (relics: readonly string[]): number => Object.values(game.content.cards).filter((c) => says(game, c, 0, relics.map((r) => relicId(r)))?.includes("Gone once played.")).length;
  expect(gone(["fare"])).toBe(gone([]));
  expect(Object.values(game.content.cards).filter((c) => [0, 1].some((tier) => says(game, c, tier, [relicId("fare")])?.includes("comes back")))).toEqual([]);
});

// With any of these three on her the Dowager struck for up to 396 and hit nothing for as many as 90 turns: a miss kept
// over a foe's quiet turn, and the Hinge held in every turn that called for it (whole runs, 2026-12-23).
describe("the Dowager lands a hit within 20 turns on her who", () => {
  /** What she does each turn: the cards she plays of six she always holds, and whether it is a turn for the Hinge. */
  const WAYS: Readonly<Record<string, { readonly hand: string; readonly play: number }>> = { silk: { hand: "cut", play: 1 }, grease: { hand: "plate", play: 1 }, hinge: { hand: "cut", play: 0 } };
  for (const [relic, { hand, play }] of Object.entries(WAYS)) {
    it(`has ${game.content.relics[relicId(relic)]!.name}`, () => {
      let state = newRun(game, { seed: seed(3), difficulty: "hard", relics: [relic], deck: Array.from({ length: 12 }, () => ({ card: hand, upgraded: false })) } as never);
      state.run.act = 3;
      startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_dowager" as never, soured: false, street: null });
      let hits = 0;
      for (let turn = 0; turn < 20 && hits === 0; turn++) {
        if (state.screen.screen !== "encounter") throw new Error("the fight is over");
        // She wears nothing: what stops a blow is the relic.
        state.screen.enc.player.block = 0;
        for (let k = 0; k < play; k++) state = press(state, (key) => key.startsWith("play:"));
        for (const e of state.screen.screen === "encounter" ? state.screen.enc.enemies : []) e.hp = 300;
        const { hp } = state.run;
        state = press(state, (key) => key.startsWith("endTurn"));
        if (state.run.hp < hp || state.screen.screen !== "encounter") hits += 1;
      }
      expect(hits).toBe(1);
    });
  }
});

// The Hinge paid for turns in which she did nothing, and against the King a player stood still on 3 of 8 (2026-12-23).
describe("Number Nine's Lid, which holds once a fight on her who ends a turn with 2 energy left,", () => {
  /** Ten turns against the Dowager, `cuts` played in each: of the turns in which she strikes, which of the blows reach her; what the sign says as each turn ends. */
  function tenTurns(cuts: number): { readonly lands: readonly boolean[]; readonly signs: readonly unknown[] } {
    let state = newRun(game, { seed: seed(3), difficulty: "hard", relics: [relicId("hinge")], deck: Array.from({ length: 12 }, () => ({ card: cardId("cut"), upgraded: false })) });
    state.run.act = 3;
    startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_dowager" as never, soured: false, street: null });
    const lands: boolean[] = [], signs: unknown[] = [];
    for (let turn = 0; turn < 10; turn++) {
      for (let k = 0; k < cuts; k++) state = press(state, (key) => key.startsWith("play:"));
      if (state.screen.screen !== "encounter") throw new Error("the fight is over");
      state.screen.enc.player.block = 0;
      for (const e of state.screen.enc.enemies) e.hp = 300;
      state.run.hp = state.run.maxHp = 900;
      const seen = observe(game, state).screen;
      if (seen.view !== "encounter") throw new Error("the fight is over");
      signs.push((viewOf(seen) as unknown as { door: unknown }).door);
      const end = (from: GameState): GameState => press(from, (key) => key.startsWith("endTurn"));
      const bare = structuredClone(state);
      bare.run.relics = [];
      const strikes = end(bare).run.hp < 900;
      state = end(state);
      if (!strikes) continue;
      lands.push(state.run.hp < 900);
      // The blow she decides on keeps its number while the door would stop it: it stood there as 0.
      expect(seen.enemies.flatMap((e) => e.intent?.parts ?? []).some((p) => p.part === "hit" && p.perHit > 0)).toBe(true);
    }
    return { lands, signs };
  }
  it("keeps off the first blow and no other, and a turn without a blow does not use it up", () => {
    const { lands, signs } = tenTurns(1);
    expect(lands.length).toBeGreaterThan(2);
    expect(lands).toEqual(lands.map((_, k) => k > 0));
    expect(new Set(signs)).toEqual(new Set(["shuts", "used"]));
  });
  it("does not hold with 1 energy left", () => {
    const { lands, signs } = tenTurns(2);
    expect(lands.every((x) => x)).toBe(true);
    expect(new Set(signs)).toEqual(new Set(["ready"]));
  });
});

// Quicklime that ended the fight was still on the belt after it, twice (two hand runs, 2026-12-23).
describe("a jar is gone once it is used", () => {
  const JARS = Object.values(game.content.cards).filter((c) => "favor" in c && c.favor === true).map((c) => (c.id as string).replace("jar_", ""));
  /** The first fight, nobody on the way to it, its foes at 1 health, with this jar on the belt; Burst Out of It is down, so a jar that is a moult kills too. */
  function drunk(jar: string): GameState {
    let state = newRun(game, { seed: seed(1), difficulty: "regular", deck: ["spall", "cut", "cut", "cut", "cut"].map((c) => ({ card: cardId(c), upgraded: false })) });
    gainFavor({ game, state, log: createLog(false) } as never, favorId(jar));
    state = press(state, (k) => k.startsWith("travel:"));
    if (state.screen.screen !== "encounter") throw new Error("no fight there");
    const spall = Object.values(state.run.deck).find((c) => c.card === "spall")!.uid, bottle = state.screen.enc.rack![0]!.card;
    state = press(state, (k) => k === `play:${spall}`);
    if (state.screen.screen !== "encounter") throw new Error("the fight is over");
    for (const e of state.screen.enc.enemies) e.hp = 1;
    return press(state, (k) => k.startsWith(`play:${bottle}`));
  }
  it.each(JARS)("%s", (jar) => expect(drunk(jar).run.favors ?? []).toEqual([]));
  // Squid Ink was offered after the moult, when half of it does nothing, and with the chalk still wet (a hand run, 2026-12-23).
  it("and one that is a moult is not used where she cannot moult, and says why", () => {
    const at = (state: GameState): Extract<GameState["screen"], { screen: "encounter" }>["enc"] => { if (state.screen.screen !== "encounter") throw new Error("no fight there"); return state.screen.enc; };
    const start = newRun(game, { seed: seed(1), difficulty: "hard", deck: Array.from({ length: 5 }, () => ({ card: cardId("cut"), upgraded: false })) });
    for (const jar of ["guts", "chalk"]) gainFavor({ game, state: start, log: createLog(false) } as never, favorId(jar));
    const fight = press(start, (k) => k.startsWith("travel:")), [guts, chalk] = at(fight).rack!.map((r) => r.card);
    const why = (state: GameState): string | null | undefined => { const { screen } = observe(game, state); return screen.view === "encounter" ? screen.rack!.find((r) => r.card.uid === guts)!.card.why : "no fight"; };
    const offered = (state: GameState): boolean => legalActions(game, state).some(({ key }) => (key as string).startsWith(`play:${guts}`));
    const seen = [fight, press(fight, (k) => k.startsWith("mech:")), press(fight, (k) => k.startsWith(`play:${chalk}`))].map((state) => [offered(state), why(state) ?? null]);
    expect(seen).toEqual([[true, null], [false, "No Shell on."], [false, "The plaster is still wet."]]);
  });
  it("and two of them end the fight", () => expect(JARS.filter((jar) => drunk(jar).screen.screen !== "encounter").sort()).toEqual(["guts", "lime"]));
});

// With every attack doubled, and all it did beside the blow, four hand players of four ended the fight on turn 1 (2026-12-23).
it("with the Gin Trap only the blow of an attack comes twice, and once after a moult that turn", () => {
  const foe = (state: GameState) => { if (state.screen.screen !== "encounter") throw new Error("the fight is over"); return state.screen.enc.enemies[0]!; };
  const said = (state: GameState): string[] => { const { screen } = observe(game, state); return screen.view === "encounter" ? screen.hand.map((c) => c.text) : []; };
  const plays = (state: GameState, card: string): GameState => press(state, (k) => Object.values(state.run.deck).some((c) => c.card === card && k.startsWith(`play:${c.uid}`)));
  const start = fighting(["trap"], ["nut", "cut"], 15);
  foe(start).hp = 60;
  const once = plays(start, "nut"), moulted = press(start, (k) => k.startsWith("mech:")), after = plays(moulted, "nut");
  expect(said(start)[0]).toContain("Deal 7 damage twice.");
  expect([foe(once).hp, foe(once).statuses.exposed]).toEqual([60 - 14, 2]);
  expect(said(moulted)[0]).not.toContain("twice");
  expect([foe(after).hp, foe(after).statuses.exposed]).toEqual([60 - 7 - 3, 2]);
});

/** Two foes with this much health, no Shell, and a hand of one card played at the first of them: what each has left; one that fell for good is not there. */
function against(caseId: string, relics: readonly string[], card: string, hp: readonly number[], upgraded = false): Record<number, number> {
  let state = newRun(game, { seed: seed(3), difficulty: "hard", relics: relics.map((r) => relicId(r)), deck: Array.from({ length: 10 }, () => ({ card: cardId(card), upgraded })) });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight there");
  state.screen.enc.enemies.forEach((e, k) => Object.assign(e, { hp: hp[k], block: 0 }));
  const first = state.screen.enc.enemies[0]!.uid;
  state = press(state, (k) => k.startsWith("play:") && k.endsWith(`:e${first}`));
  return Object.fromEntries((state.screen.screen === "encounter" ? state.screen.enc.enemies : []).map((e) => [e.uid, e.hp]));
}
// The hits of All Four at Once went on through a whole row, and that was the work of two other things (hand runs, 2026-12-23).
describe("a card's hits left when its foe has fallen", () => {
  it("are lost", () => {
    expect(against("a3_coursers", [], "four", [1, 50])).toEqual({ 2: 50 });
    expect(against("a3_coursers", ["trap"], "joint", [5, 50])).toEqual({ 2: 50 });
  });
  it("go on with the Chained Collars, and of And the One Behind Him, with what the killing hit had over", () => {
    expect(against("a3_coursers", ["couple"], "four", [1, 50])).toEqual({ 2: 47 });
    expect(against("a3_coursers", ["couple", "trap"], "joint", [5, 50])).toEqual({ 2: 50 - 2 - 7 });
    expect(against("a3_coursers", ["trap"], "behind", [5, 90])).toEqual({ 2: 90 - 11 - 16 });
  });
  // "Nothing hurts it", and a left-over hit of All Four at Once+ killed it as it got up (a hand run, 2026-12-23).
  it("do nothing to a Blackbeetle that gets up without its head", () => {
    expect(against("a2_beetles", [], "four", [1, 50], true)).toEqual({ 1: 1, 2: 50 });
    expect(against("a2_beetles", ["couple"], "four", [1, 50], true)).toEqual({ 1: 1, 2: 47 });
  });
});
