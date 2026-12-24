// What a game's module may add of its own (mechanic.ts ownOp, counter, playing, hitBonus, lines, and the hooks for
// energy, burned cards, statuses and a foe's turn), and what core learned beside it: an effect repeated, a line that
// waits several turns, a choice that must be made, a card that lives only in the hand. The contract's fixture, with
// cards of its own.

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, CardUid, Effect, EnemyUid, EncSim, Game, GameState, Mechanic, Op, RelicDef } from "../src/index.ts";
import { addEnemy, answersToTry, arrivalOrigin, beginModuleChoice, beginPick, cardId, caseId, changeEnergy, cloneState, continueRetired, createCard, createLog, doneChoosing, drive, emitMech, encSim, endTurn, fireHook, handChoiceOptions, legalActions, listOpen, observe, playCard, relicId, runEffect, seed, newRun, startEncounter, applyStatus, chooseCard, step, takesBack, toHandOrDiscard, addBlock, faceOf, partsInHand } from "../src/index.ts";
import { DUMMY, cairn, fixture } from "../../sim/test/contract/fixture.ts";

const face = (cost: number, effect: Effect, ...keywords: CardFace["keywords"][number][]): CardFace => ({ cost, effect, keywords });
const card = (key: string, f: CardFace): CardDef => ({ id: cardId(key), name: key, type: "attack", rarity: "common", archetype: "neutral", symbols: [], base: f, upgraded: f });
const chosen = { sel: "chosen" } as const;
const hit = (amount: Extract<Op, { op: "damage" }>["amount"]): Op => ({ op: "damage", amount, times: 1, target: chosen });
const own = (ev: string, n = 1): Op => ({ op: "mech", id: "own", ev, n });
const count = (of: string) => ({ base: 0, per: 1, of: { count: "mech", id: "own", of } }) as const;

const relic = (key: string, passives: Partial<RelicDef["passives"]>): RelicDef => ({ id: relicId(key), name: key, rarity: "common", passives: { statics: [], triggers: [], ...passives } });
const RELICS = [
  relic("stay", { statics: [{ mod: "statusesStay" }] }),
  relic("theirs", { statics: [{ mod: "statusesStay", side: "enemies" }] }),
  relic("bell", { triggers: [{ on: "mech", id: "own", ev: "rang", when: null, effect: [{ op: "block", amount: 3 }] }] }),
  relic("more", { statics: [{ mod: "energyPerTurn", delta: 2, when: { cond: "compare", of: { count: "mech", id: "own", of: "turn" }, atLeast: 2 } }] }),
];

function open(cards: readonly CardDef[], module: Partial<Mechanic>, relics: readonly string[] = []): { es: EncSim; play: (key: string, foe?: EnemyUid) => void; foe: EnemyUid; game: Game } {
  const { canPlay: _never, cardText: _stacked, ...defining } = cairn;
  const risk: Mechanic = { id: "own", role: "risk", secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: {}, ...module };
  const game: Game = {
    ...fixture,
    content: {
      ...fixture.content, economy: { ...fixture.content.economy, energy: 9 },
      cards: { ...fixture.content.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) },
      relics: { ...fixture.content.relics, ...Object.fromEntries(RELICS.map((r) => [r.id, r])) },
    },
    rules: { ...fixture.rules, mechanics: { defining: { ...defining, intentHidden: () => false }, risk } },
  };
  const state: GameState = { ...cloneState(newRun(game, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  state.run.relics = relics.map(relicId);
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId("scaffold_flags"), soured: false, street: null });
  const es = encSim({ game, state, log: createLog(false) });
  es.enc.enemies.splice(1);
  const foe = es.enc.enemies[0]!;
  foe.hp = foe.maxHp = 100;
  es.enc.piles.hand = [];
  for (const c of cards) es.enc.piles.hand.push({ uid: createCard(state.run, c.id, 0, "encounter", "start"), paired: false });
  const uid = (key: string): CardUid => es.enc.piles.hand.find((h) => state.run.deck[h.uid]!.card === cardId(key))!.uid;
  return { es, foe: foe.uid, game, play: (key, at = foe.uid) => playCard(es, uid(key), at) };
}

const lost = (es: EncSim): number => 100 - es.enc.enemies[0]!.hp;

describe("a module's own operations and counts", () => {
  it("answers an operation and a count from a card, a relic and a line alike, and fires its own triggers", () => {
    const seen: string[] = [];
    const { es, play } = open(
      [card("ring", face(1, [own("ring"), hit(count("rung"))]))],
      {
        ownOp: { text: () => "ring", apply: (at, _s, ev, n, ctx) => (seen.push(`${ev}${n} by ${ctx.source.src}`), fireHook(at, { on: "mech", id: "own", ev: "rang" }), true) },
        counter: (_es, _s, of) => (of === "rung" ? 7 : 0),
      },
      ["bell"],
    );
    play("ring");
    expect(seen).toEqual(["ring1 by card"]);
    expect([es.enc.player.block, lost(es)]).toEqual([3, 7]);
  });

  it("is told what a card cost, and may add to what its play does", () => {
    const costs: number[] = [];
    const { es, play } = open([card("two", face(2, [hit(4)])), card("free", face(0, [hit(1)]))], { playing: (_es, _s, _card, cost, effect) => (costs.push(cost), cost === 0 ? [...effect, ...effect] : effect) });
    play("two");
    play("free");
    expect(costs).toEqual([2, 0]);
    expect(lost(es)).toBe(6);
  });

  it("is told of energy that a cost or an effect changes, and not of the turn's own", () => {
    const seen: string[] = [];
    const { es, play } = open([card("give", face(2, [{ op: "gainEnergy", n: 1 }]))], { hooks: { energyChanged: (_es, _s, a, b) => void seen.push(`${a}>${b}`) } });
    seen.length = 0;
    play("give");
    endTurn(es, "");
    expect(seen).toEqual(["9>7", "7>8"]);
  });

  it("is told of a card burned, a status put on, and Block and its giver", () => {
    const seen: string[] = [];
    const { es, play } = open([card("all", face(1, [{ op: "applyStatus", status: "exposed", stacks: 2, target: chosen }, { op: "block", amount: 4 }], "exhaust"))], {
      hooks: {
        cardExhausted: () => void seen.push("burned"), statusApplied: (_es, _s, put) => void seen.push(`${put.status}${put.n} ${put.by.src}`),
        blockGained: (_es, _s, n, by) => void seen.push(`block${n} ${by?.src}`),
      },
    });
    play("all");
    endTurn(es, "");
    expect(seen.filter((x) => !x.startsWith("grit"))).toEqual(["exposed2 card", "block4 card", "burned"]);
  });

  it("adds to a hit before Exposed raises it", () => {
    const { es, play, foe } = open([card("hit", face(1, [hit(4)]))], { hitBonus: () => 6 });
    applyStatus(es, { unit: "enemy", uid: foe }, "exposed", 1, { source: { src: "case" }, target: null, subject: null, paired: false });
    play("hit");
    expect(lost(es)).toBe(15);
  });
});

describe("a card the run changes", () => {
  it("is played, costed and worded by the face its module gives it", () => {
    const { es, play, foe, game } = open([card("near", face(2, [hit(4)]))], {});
    const wide: Effect = [{ op: "damage", amount: 6, times: 1, target: { sel: "allEnemies" } }];
    const { mechanics } = game.rules;
    Object.assign(mechanics.defining, { face: (_run: unknown, _card: unknown, f: CardFace) => ({ ...f, cost: 1, effect: wide }) });
    const uid = es.enc.piles.hand[0]!.uid;
    expect(faceOf(game, es.run, uid)).toMatchObject({ cost: 1, effect: wide });
    // No foe is chosen for it any more, so a module that words it is given none.
    expect(partsInHand(es, uid)(0).combat!.ctx.target).toBeNull();
    play("near");
    expect([es.enc.player.energy, 100 - es.enc.enemies.find((e) => e.uid === foe)!.hp]).toEqual([8, 6]);
  });

  it("is worded for the only foe there is", () => {
    const { es, foe } = open([card("near", face(1, [hit(4)]))], {});
    expect(partsInHand(es, es.enc.piles.hand[0]!.uid)(0).combat!.ctx.target).toBe(foe);
  });
});

describe("an effect repeated", () => {
  it("happens once for each of the count, read once", () => {
    const { es, play } = open([card("each", face(1, [{ op: "repeat", times: { base: 0, per: 1, of: { count: "energy" } }, effect: [hit(1), { op: "gainEnergy", n: 1 }] }]))], {});
    play("each");
    expect(lost(es)).toBe(8);
    expect(es.enc.player.energy).toBe(16);
  });
});

describe("what is set for next turn", () => {
  const byEnergy = { base: 0, per: 1, of: { count: "energy" } } as const;
  const set = (op: Partial<Extract<Op, { op: "delay" }>>, ...effect: Op[]): CardDef => card("set", face(1, [{ op: "delay", effect, ...op }]));

  it("reads its numbers as it happens, unless it says when", () => {
    for (const [fixed, dealt] of [[undefined, 9], ["now", 8], ["turnEnd", 5]] as const) {
      const { es, play } = open([set(fixed === undefined ? {} : { fixed }, hit(byEnergy)), card("spend", face(3, []))], {});
      play("set");
      play("spend");
      endTurn(es, "");
      expect(lost(es), String(fixed)).toBe(dealt);
    }
  });

  it("comes back for each turn it was set for, on one line", () => {
    const { es, play } = open([set({ turns: 2, fixed: "now" }, { op: "damage", amount: 5, times: 1, target: { sel: "allEnemies" } })], {});
    play("set");
    const lines: number[] = [];
    for (let k = 0; k < 3; k++) {
      lines.push(es.enc.delayed.length);
      endTurn(es, "");
    }
    expect([lines, lost(es)]).toEqual([[1, 1, 0], 10]);
  });

  it("goes to the enemy with the most health when its own has fallen", () => {
    const { es, play, foe } = open([set({ fixed: "now" }, hit(5))], {});
    const add = (hp: number) => addEnemy(es, DUMMY, { origin: arrivalOrigin(es, DUMMY), cast: null, ownStep: null, from: null, hp });
    const [low, high] = [add(20), add(40)];
    play("set", foe);
    es.enc.enemies.splice(0, 1);
    endTurn(es, "");
    expect(es.enc.enemies.map((e) => [e.uid, e.hp])).toEqual([[low, 20], [high, 35]]);
  });

  it("happens as often as a module says, and is worded by it", () => {
    const { es, play, game } = open([set({ fixed: "now" }, hit(5))], { lines: { times: () => 3, text: (_es, line) => `in ${line.turn - 1} turn: ${line.effect.length}` } });
    play("set");
    const o = observe(game, es.state);
    expect(o.screen.view === "encounter" && o.screen.nextTurn).toEqual(["in 1 turn: 1"]);
    endTurn(es, "");
    expect(lost(es)).toBe(15);
  });
});

describe("cards of the hand", () => {
  it("asks for a card and takes no refusal where the choice must be made", () => {
    const took: CardUid[] = [];
    const { es, game } = open([card("a", face(1, [])), card("b", face(1, []))], { handChoice: { take: (_es, _s, _ev, uid) => void took.push(uid), words: () => ({ pick: "", done: "" }), pick: () => null } });
    beginModuleChoice(es, { id: "own", ev: "burn" }, 1, true);
    expect(handChoiceOptions(es).map((x) => x.t)).toEqual(["chooseCard", "chooseCard"]);
    // Regression (ask mothlight, 2026-12-22): the text page said "up to 1", and three people looked for a way to take none.
    const o = observe(game, es.state);
    expect(o.screen.view === "encounter" && o.screen.pending).toMatchObject({ must: true });
    chooseCard(es, es.enc.piles.hand[0]!.uid);
    expect([took.length, es.enc.pending]).toEqual([1, null]);
  });

  it("drops a fleeting card as the turn ends, to no pile, and burns one that is played", () => {
    const { es, play } = open([card("spark", face(0, [hit(1)], "fleeting", "exhaust")), card("ember", face(0, [], "fleeting", "exhaust"))], {});
    play("spark");
    const [burned] = es.enc.piles.exhausted;
    expect(es.run.deck[burned!]!.card).toBe("spark");
    const kept = es.enc.piles.hand.map((h) => h.uid);
    endTurn(es, "");
    expect(kept.map((uid) => es.run.deck[uid])).toEqual([undefined]);
    expect(es.enc.piles.discard).toEqual([]);
  });

  it("will not play an unplayable card, which shows no cost", () => {
    const { es, game } = open([card("letter", face(0, [], "unplayable", "pocket"))], {});
    const o = observe(game, es.state);
    if (o.screen.view !== "encounter") throw new Error("no fight");
    const seen = o.screen.hand.find((c) => c.card === "letter")!;
    expect([seen.cost, o.legal.some((l) => l.action.t === "play" && l.action.card === seen.uid)]).toEqual([null, false]);
  });
});

describe("a game that asks for no list", () => {
  it("asks for cards of the hand as it always did: the same answers, the same observation, and no page before a play", () => {
    const { es, game, play } = open([card("a", face(1, [{ op: "exhaustFromHand", n: 2 }])), card("b", face(1, [])), card("c", face(1, []))], {});
    play("a");
    const [b, c] = es.enc.piles.hand.map((h) => h.uid);
    const answers = [{ t: "chooseCard", card: b }, { t: "chooseCard", card: c }, { t: "doneChoosing" }];
    expect([handChoiceOptions(es), answersToTry(es)]).toEqual([answers, answers]);
    const o = observe(game, es.state);
    expect(o.screen.view === "encounter" && o.screen.pending).toEqual({ choice: "exhaustFromHand", remaining: 2 });
    expect([es.enc.player.energy, es.enc.piles.resolving === null]).toEqual([8, false]);
    chooseCard(es, b!);
    doneChoosing(es);
    expect([es.enc.pending, es.enc.piles.exhausted]).toEqual([null, [b]]);
  });
});

describe("cards of a list", () => {
  /** A card that sells the draw pile for 2 energy a card, and one that lays out two cards of its own. */
  const shop = (more: Partial<NonNullable<Mechanic["picks"]>> = {}): Partial<Mechanic> => ({
    ownOp: { text: () => "pick", apply: (at, _s, ev, n) => (beginPick(at, { id: "own", ev }, n), true) },
    picks: {
      first: (es, _s, uid) => (es.run.deck[uid]!.card === cardId("sell") ? { ev: "sell", n: 2 } : es.run.deck[uid]!.card === cardId("lay") ? { ev: "lay", n: 1 } : null),
      lays: (es, _s, ev) => (ev === "lay" ? ["sell", "coin"].map((k) => createCard(es.run, cardId(k), 0, "encounter", "start")) : []),
      list: (es, _s, { ev, n, taken, laid }) =>
        ev === "lay" ? laid.map((uid) => ({ card: uid, why: taken < n ? null : "one is all" })) : [...es.enc.piles.unseen].sort((a, b) => a - b).map((uid) => ({ card: uid, why: es.enc.player.energy < n ? "too dear" : null })),
      take: (es, _s, { ev, n }, uid) => {
        if (ev === "sell") changeEnergy(es, -n);
        toHandOrDiscard(es, uid);
      },
      words: ({ n }) => ({ title: "Pick a card", cost: `${n} each`, pick: "take", back: "go back", done: "done" }),
      pick: () => null,
      ...more,
    },
  });
  const CARDS = [card("sell", face(1, [own("sell", 2)])), card("lay", face(1, [own("lay")])), card("coin", face(0, []))];
  const pendingOf = (game: Game, es: EncSim) => {
    const { screen } = observe(game, es.state);
    const open = screen.view === "encounter" && screen.pending?.choice === "exhaustFromHand" ? screen.pending : undefined;
    if (open?.list === undefined) throw new Error("no list is open");
    return { ...open.list, own: open.own, remaining: open.remaining };
  };
  const inHand = (es: EncSim): readonly string[] => es.enc.piles.hand.map((h) => es.run.deck[h.uid]!.card);

  it("opens before anything of the play is paid, and leaves the fight as it was where nothing is taken", () => {
    const { es, play, game } = open(CARDS, shop());
    const before = JSON.stringify(es.state);
    play("sell");
    expect([es.enc.player.energy, inHand(es), es.enc.piles.resolving]).toEqual([9, ["sell", "lay", "coin"], null]);
    expect(pendingOf(game, es)).toMatchObject({ unplayed: true, taken: 0, n: 2, title: "Pick a card", cost: "2 each", own: { ev: "sell", pick: "take", done: "go back" }, by: { card: "sell" } });
    expect([handChoiceOptions(es).at(-1), answersToTry(es).some((a) => a.t === "doneChoosing")]).toEqual([{ t: "doneChoosing" }, false]);
    doneChoosing(es);
    expect(JSON.stringify(es.state)).toBe(before);
  });

  it("plays the card with the first one taken, and stays open while another can be", () => {
    const { es, play, game } = open(CARDS, shop());
    const pile = [...es.enc.piles.unseen].sort((a, b) => a - b);
    play("sell");
    chooseCard(es, pile[1]!);
    // 1 for the card, 2 for what it took.
    expect([es.enc.player.energy, es.enc.piles.hand.at(-1)!.uid, es.enc.piles.unseen.includes(pile[1]!)]).toEqual([6, pile[1], false]);
    const open_ = pendingOf(game, es);
    expect([open_.unplayed, open_.own!.done, open_.taken, open_.cards.map((x) => x.card.uid)]).toEqual([undefined, "done", 1, pile.filter((uid) => uid !== pile[1])]);
    doneChoosing(es);
    expect([es.enc.pending, es.enc.piles.resolving, es.enc.piles.discard.map((uid) => es.run.deck[uid]!.card)]).toEqual([null, null, ["sell"]]);
  });

  it("lets an effect that played the card go on after it, whether he takes or leaves", () => {
    for (const takes of [true, false]) {
      const { picks, ownOp } = shop();
      const { es } = open(CARDS, { picks: picks!, ownOp: { ...ownOp!, apply: (at, s, ev, n, ctx) => (ev === "plays" ? (playCard(at, at.enc.piles.hand[0]!.uid, null), true) : ownOp!.apply(at, s, ev, n, ctx)) } });
      runEffect(es, [own("plays"), { op: "block", amount: 4 }], { source: { src: "case" }, target: null, subject: null, paired: false }, null);
      expect([listOpen(es.enc) !== null, es.enc.player.block]).toEqual([true, 0]);
      if (takes) chooseCard(es, es.enc.piles.unseen[0]!);
      doneChoosing(es);
      expect([es.enc.pending, es.stack.length, es.enc.player.block, inHand(es).includes("sell")]).toEqual([null, 0, 4, !takes]);
    }
  });

  it("closes by itself once nothing more can be paid for", () => {
    const { es, play } = open(CARDS, shop());
    es.enc.player.energy = 4;
    play("sell");
    chooseCard(es, es.enc.piles.unseen[0]!);
    expect([es.enc.player.energy, es.enc.pending, es.enc.piles.resolving]).toEqual([1, null, null]);
  });

  it("opens no page where nothing on it could be taken: the card is played, and its word does nothing", () => {
    const { es, play } = open(CARDS, shop());
    es.enc.player.energy = 1;
    play("sell");
    expect([es.enc.pending, es.enc.player.energy, inHand(es), es.enc.piles.discard.map((uid) => es.run.deck[uid]!.card)]).toEqual([null, 0, ["lay", "coin"], ["sell"]]);
  });

  it("shows cards laid out for it as nobody's, and keeps only the one taken", () => {
    const { es, play, game } = open(CARDS, shop());
    const owned = Object.keys(es.run.deck).length;
    play("lay");
    const laid = pendingOf(game, es).cards.map((x) => x.card.uid as CardUid);
    expect([laid.length, observe(game, es.state).run.deck.length]).toEqual([2, owned]);
    doneChoosing(es);
    expect(Object.keys(es.run.deck).length).toBe(owned);
    play("lay");
    const [, coin] = pendingOf(game, es).cards.map((x) => x.card.uid as CardUid);
    chooseCard(es, coin!);
    expect([es.enc.pending, inHand(es).at(-1), Object.keys(es.run.deck).length]).toEqual([null, "coin", owned + 1]);
  });

  it("lets undo take back a card he named himself, and not a list that told him something new", () => {
    for (const news of [false, true]) {
      const lays = shop().picks!.lays!;
      const { es, game } = open(CARDS, shop(news ? { lays: (at, s, ev, n) => (emitMech(at, "own", "laid", 1, undefined, { news: true }), lays(at, s, ev, n)) } : {}));
      const uid = es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === cardId("sell"))!.uid;
      const opens = legalActions(game, es.state).find((l) => l.action.t === "play" && l.action.card === uid)!;
      const first = step(game, es.state, opens.action);
      if (!first.ok) throw new Error("the card cannot be played");
      expect(takesBack(game, es.state, opens.action, first.events)).toBe(!news);
      const take = legalActions(game, first.state).find((l) => l.action.t === "chooseCard")!;
      const then = step(game, first.state, take.action);
      if (!then.ok) throw new Error("the card cannot be taken");
      expect(takesBack(game, first.state, take.action, then.events)).toBe(true);
    }
  });
});

describe("statics", () => {
  it("keeps every status, on both sides or on enemies alone, where nothing falls", () => {
    for (const [relics, left] of [[[], [2, 1]], [["stay"], [3, 2]], [["theirs"], [3, 1]]] as const) {
      const { es, foe } = open([], {}, relics);
      const ctx = { source: { src: "case" }, target: null, subject: null, paired: false } as const;
      applyStatus(es, { unit: "enemy", uid: foe }, "bleeding", 3, ctx);
      applyStatus(es, { unit: "player" }, "shaken", 2, ctx);
      drive(es);
      endTurn(es, "");
      expect([es.enc.enemies[0]!.statuses.bleeding, es.enc.player.statuses.shaken]).toEqual(left);
    }
  });

  it("gives a turn's energy only while its condition holds", () => {
    const { es } = open([], { counter: (at) => at.enc.turn }, ["more"]);
    expect(es.enc.player.energy).toBe(9);
    addBlock(es, { unit: "player" }, 999);
    endTurn(es, "");
    expect(es.enc.player.energy).toBe(11);
  });
});

describe("a save from before a module kept all it keeps now", () => {
  // Regression (2026-12-23, found by Moult's lead): a missing number throws nothing, so the save went on as it was and a foe dealt "NaN damage".
  it.each([["with a card to play", false], ["with nothing left to play this turn", true]])("is given the number its fight lacks, and keeps the one it had, %s", (_, spent) => {
    const { es, game } = open([card("hit", face(1, [hit(4)]))], { init: () => ({ heat: 2, soot: 0 }), hitBonus: (_es, s) => (s as { heat: number }).heat });
    drive(es);
    const old = { ...cloneState(es.state), contentHash: "an-earlier-build" };
    if (old.screen.screen !== "encounter") throw new Error("no fight");
    old.screen.enc.mech!["own"] = { soot: 5 };
    if (spent) old.screen.enc.piles.hand = [];
    const on = continueRetired({ ...game, anyBuild: true }, old);
    expect(on?.screen.screen === "encounter" && on.screen.enc.mech!["own"]).toEqual({ heat: 2, soot: 5 });
  });
});
