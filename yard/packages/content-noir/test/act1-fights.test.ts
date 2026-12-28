// Act 1's fights (fights.md, src/act1/): what a room's rule once did that nobody had been told, and the rooms that take or pay
// something of their own. Each is played by the real rules; `noir/opens` plays every case, `noir/strikes` reads every sign's blow.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { SCHEMA, cardUid, caseId, contentHash, createLog, effectiveCase, endTurnPlan, foldEvents, initialRun, leadId, legalActions, observe, progressSteps, projectView, seed, spendAction, spendPayload, startEncounter, statusTableOf } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir as shipped } from "../src/index.ts";
import { act, caseOf, edit, enc, end as endOf, gameWith, noir as fromTurnOne, play as playOf, see, setHand, start, sym, symbolsGoal } from "./verify/helpers.ts";

const DUCKS = Array<string>(12).fill("duck");
const JABS = Array<string>(12).fill("jab");
const at = (id: string, deck: string[] = DUCKS, hp = 70): GameState => start(shipped, { case: id, deck, hp });
const end = (s: GameState, spend: number[] = [], optionalFirst = false): GameState => endOf(shipped, s, spend, optionalFirst);
const play = (s: GameState, card: number, target: number | null = null): GameState => playOf(shipped, s, card, target);
const inHand = (s: GameState, card: string): number[] => enc(s).piles.hand.filter((h) => s.run.deck[h.uid]!.card === card).map((h) => h.uid);
const foe = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;
/** Only the enemies this keeps. */
const only = (s: GameState, keep: (enemy: string, i: number) => boolean): GameState =>
  edit(s, (c) => { const e = enc(c) as { enemies: { enemy: string }[] }; e.enemies = e.enemies.filter((x, i) => keep(x.enemy, i)); });
/** Every step that takes symbols one short of full. */
const nearlyDone = (s: GameState): GameState =>
  edit(s, (c) => { for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1; });
const caseSays = (s: GameState) => (see(s, shipped).mech!["case"] as unknown as CaseView).says!;

describe("what was seen in a fight of Act 1 and not told before", () => {
  // P1: the board tells what waiting has made of a hard case.
  it("a hard case left alone is as strong as the board says it has got", () => {
    for (const day of [3, 10]) {
      const run = initialRun(shipped, { seed: seed(4), difficulty: "hard", forced: {}, flags: [] });
      run.day = day;
      run.leads = [{ lead: leadId("a1_9_big_sal"), lastDay: 10, soured: false }];
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(shipped.content), run, screen: { screen: "board" } };
      const board = observe(shipped, state).screen;
      const told = board.view === "board" ? board.leads[0]!.ready! : null;
      startEncounter({ game: shipped, state, log: createLog(false) }, { caseId: caseId("big_sals_back_office"), soured: false, street: null });
      const two = see(end(state), shipped);
      expect([two.incoming.total, two.enemies.find((e) => e.enemy === "big_sal")!.hp, two.enemies.length]).toEqual([told!.blow, told!.who.health, told!.people]);
    }
  });

  // Regression (2026-12-23, found by the test players' census): the tide took 1 off the crates and no event said so, so a page
  // that plays a turn's events stood 1 too high until the state put it right.
  it("The Packard on Pier Nine: the turn's events add up to what the tide took", () => {
    const two = end(edit(at("the_gray_homburg"), (c) => { const { beats } = enc(c).progress; beats[0]!.steps[0]!.filled = true; beats[1]!.steps[0]!.placed = 2; }));
    const r = act(shipped, two, spendAction([], false));
    const crates = (x: GameState) => enc(x).progress.beats[1]!.steps[0]!.placed;
    expect(crates(r.state)).toBeLessThan(crates(two));
    expect(foldEvents(projectView(two), r.events, statusTableOf(shipped))).toEqual(projectView(r.state));
  });

  // Regression (the lead's player, 2026-12-22, on Hard): "the caption at the spend slots goes on saying 'Each card you play
  // spends the next'", and it cost 31 health.
  it("Cuffed to the Witness: a card played pitches the one on its right, until the cuffs are off, and the caption says so", () => {
    const s = at("cuffed_to_the_witness", ["duck", "snoop", "duck", "duck", "duck"]);
    const hand = enc(s).piles.hand.map((h) => h.uid);
    expect(legalActions(shipped, s).filter((l) => l.action.t === "endTurn")).toHaveLength(1);
    expect(enc(play(s, hand[0]!)).piles.hand.map((h) => h.uid)).toEqual(hand.slice(2));
    const free = play(edit(s, (c) => { progressSteps(enc(c).progress)[1]!.placed = 2; }), hand[0]!);
    expect([see(free, shipped).spendLimit, caseSays(s).short, caseSays(free).short]).toEqual([2, "", "The cuffs are off"]);
  });

  const wheel = (s: GameState) => edit(s, (c) => { const o = enc(c).progress.optional!; o.placed = o.def.goal.count - 1; });

  // Regression (a first half hour, 2026-12-24): the wheel was believed to do 27 to an Exposed man, and nothing said before the
  // press that he keeps 1.
  it("Taken for a Ride: says before the press what the wheel leaves each of them, Exposed or not", () => {
    const s = edit(wheel(at("taken_for_a_ride")), (x) => { enc(x).enemies[0]!.statuses.exposed = 2; enc(x).enemies[0]!.hp = 19; });
    const plan = (cards: readonly CardUid[]) => endTurnPlan(shipped, s, spendPayload(cards, true))!;
    const [grab] = inHand(s, "duck");
    expect(plan([cardUid(grab!)]).struck).toEqual(Object.fromEntries(enc(end(s, [grab!], true)).enemies.map((e) => [e.uid, e.hp])));
    expect(plan([]).struck).toBeUndefined();
  });

  // Regression (a first player's second case, 2026-12-25): the man who held the glass fell to Mrs. Abernathy's hatchet and
  // filled a step with it, and neither his bar nor END TURN had said a word.
  it("Two Undertakers: says before the press what one of them does to another, and what he bleeds", () => {
    const s = edit(end(at("two_undertakers")), (x) => { enc(x).enemies[0]!.statuses.bleeding = 2; });
    const hurt = enc(end(s)).enemies.filter((e) => e.hp < enc(s).enemies.find((x) => x.uid === e.uid)!.hp);
    expect(hurt).toHaveLength(2);
    expect(endTurnPlan(shipped, s, spendPayload([], false))!.struck).toEqual(Object.fromEntries(hurt.map((e) => [e.uid, e.hp])));
  });

  // Regression (2026-12-24): the page's coin said the points, half of what went.
  it("Dips on the Trolley: END TURN says the gold and the health that what you don't block costs", () => {
    const two = end(at("dips_on_the_trolley_act1"));
    for (const gold of [100, 5]) {
      const s = edit(two, (c) => { c.run.gold = gold; }), after = end(s), { incoming } = see(s, shipped);
      expect([incoming.afterBlock, incoming.gold]).toEqual([s.run.hp - after.run.hp, gold - after.run.gold]);
      expect(incoming.gold).toBeGreaterThan(0);
    }
  });

  // Regression (a newcomer on Hard, 2026-12-25): the same men still to come had two signs, one for their turn and one for the
  // moment nobody is left, and were counted twice.
  it("The Jungle Under the Viaduct: who comes in on his turn is who comes in when the room is cleared", () => {
    const s = start(fromTurnOne, { case: "the_jungle_under_the_viaduct", deck: ["sweet_talk", "shot_of_rye", ...DUCKS, ...DUCKS], coins: [{ wave: 3, later: false }] });
    const { scene, ifCleared } = see(endOf(fromTurnOne, endOf(fromTurnOne, s, [1, 2])));
    expect([ifCleared?.text, ifCleared?.wave?.i]).toEqual([scene.tell!.text, scene.tell!.wave]);
  });

  // Regression: read out within the first two turns, the debts sent the Debtors home and he called one more.
  it.each([1, 2])("the Ragman: the debts read out on turn %i, he calls nobody any more, and shows no call", (turn) => {
    const kase = caseOf("t_debts", {
      enemies: ["debtor", "ragman"] as never,
      steps: [{ key: "read_the_debts", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "flee", target: { sel: "named", enemy: "debtor" as never } }] }, { key: "big", goals: [symbolsGoal(40, "boot")] as never }],
    });
    const g = gameWith({ cases: [kase], cards: [sym("t_lips", "lips")] });
    let s = start(g, { case: "t_debts", deck: [...Array<string>(5 * (turn - 1)).fill("duck"), "t_lips", ...DUCKS, ...DUCKS], hp: 200 });
    for (let t = 1; t < turn; t++) s = endOf(g, s);
    s = endOf(g, s, inHand(s, "t_lips"));
    expect(foe(s, "ragman").intent!.action).not.toBe("open_the_ledger");
    for (let t = 0; t < 6; t++) {
      expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["ragman"]);
      s = endOf(g, s);
    }
  });

  describe("Smoke Over Tar Street", () => {
    // Regression (2026-12-24, a first player: "Each turn you draw 1 card fewer", and 4 cards were followed by 3).
    it("the sign says how many cards the smoke took of this turn's draw, and nothing once it is out", () => {
      let s = at("smoke_over_tar_street", Array<string>(30).fill("peephole"));
      const sees = () => [caseSays(s).sign.n, enc(s).piles.hand.length];
      const drawn = [sees()];
      for (let i = 0; i < 3; i++) { s = end(edit(s, (c) => { c.run.hp = 70; })); drawn.push(sees()); }
      expect(drawn).toEqual([["\u22121", 4], ["\u22122", 3], ["\u22123", 2], ["\u22123", 2]]);
      s = end(nearlyDone(s), enc(s).piles.hand.slice(0, 2).map((x) => x.uid));
      expect([caseSays(s).sign.off, enc(s).piles.hand.length]).toEqual([true, 5]);
    });

    // Regression (2026-12-24, the same): Gumshoe could not be played for its Block with nobody in the room.
    it("a card that gives you Block is played for it with nobody to hit, and one that only hits is not", () => {
      const s = setHand(at("smoke_over_tar_street", ["gumshoe", "jab", ...DUCKS]), [1, 2, 3]);
      expect(legalActions(shipped, s).flatMap((l) => (l.action.t === "play" ? [[l.action.card, l.action.target]] : []))).toEqual([[1, null], [3, null]]);
      expect(see(s, shipped).hand.map((h) => h.why === null)).toEqual([true, false, true]);
      expect(enc(play(s, 1)).player.block).toBeGreaterThan(0);
    });
  });
});

describe("how a case of Act 1 can end, and what it leaves you", () => {
  it("Coffee in the Jungle: a cup sits a man down for good, and the cup for the last of them closes the case, not with your fists", () => {
    const open = edit(end(at("coffee_in_the_jungle_act1", ["sweet_talk", ...DUCKS])), (c) => { const p = enc(c).piles; for (const z of ["window", "unseen", "discard"] as const) p[z] = p[z].filter((u) => u !== 1); p.hand = [{ uid: cardUid(1), paired: false }]; });
    const stiff = (s: GameState) => see(s, shipped).enemies.find((e) => e.name === "The Bindle Stiff");
    const pour = (s: GameState) => act(shipped, s, { t: "answer", enemy: stiff(s)!.uid, card: cardUid(1) }).state;
    expect([stiff(pour(open)), pour(open).run.hp]).toEqual([undefined, open.run.hp]);
    // Regression (a player, 2026-12-23): the receipt said "Closed with your fists: 1".
    const i = see(open, shipped).enemies.findIndex((e) => e.name === "The Bindle Stiff");
    const { lastEncounter, byFists } = pour(only(open, (_, k) => k === i)).run;
    expect([lastEncounter?.result, lastEncounter?.way, byFists]).toEqual(["victory", "passed", undefined]);
  });

  // The maintainer's ruling 18 (2026-12-04, his choice, flagged for the owner): "The Ragman is also warned when Sorkin's case is
  // passed by fighting: a brawl in the policy bank is heard uptown."
  it("Sorkin: beating everyone passes the case, which still gives you his tickets, and the brawl warns the Ragman", () => {
    let s = at("sorkin_writes_everything_down", [...JABS, ...JABS], 900);
    for (let i = 0; i < 30 && s.screen.screen === "encounter"; i++) {
      const jab = inHand(s, "jab")[0];
      s = jab === undefined || enc(s).player.energy === 0 || enc(s).enemies.length === 0 ? end(s) : play(edit(s, (c) => { for (const e of enc(c).enemies) { e.hp = 1; e.block = 0; } }), jab, enc(s).enemies[0]!.uid);
    }
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
    expect(s.run.flags).toEqual(expect.arrayContaining(["sorkin_tickets", "ragman_warned"]));
  });

  it("Captain Royce: signed, he does not swing, and the paper asks one more at the last boss for as long as it is in the deck", () => {
    const s = only(end(end(at("captain_royce"))), (_, i) => i === 0);
    const signed = play(s, inHand(s, "sign_it")[0]!);
    expect(end(signed).run.hp).toBe(s.run.hp);
    const asks = ({ deck }: GameState["run"]) =>
      effectiveCase(shipped, { ...signed.run, act: 3, deck }, shipped.content.acts[2]!.boss.fallback, false).beats.flatMap((b) => b.steps).flatMap((x) => x.goals).reduce((n, g) => n + (g.goal === "symbols" ? g.count : 0), 0);
    expect(asks(signed.run) - asks(s.run)).toBe(1);
  });

  // Regression (a player at a desk, 2026-12-28): the step said 2 Exposed on him, and in the next turn he had 1. The first was
  // gone as the enemy turn ended, before anybody could use it.
  it("what a step puts on somebody as your turn ends is there in your next one, whole", () => {
    const s = edit(at("fingers_farrow", Array<string>(12).fill("snoop")), (c) => {
      const { beats } = enc(c).progress;
      beats[0]!.steps[0]!.filled = true;
      for (const st of beats[1]!.steps) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
    });
    const promised = progressSteps(enc(s).progress).flatMap((x) => x.def.onFill).flatMap((o) => (o.op === "applyStatus" && o.status === "exposed" ? [o.stacks] : []));
    expect([foe(end(s, inHand(s, "snoop").slice(0, 1)), "fingers_farrow").statuses.exposed]).toEqual(promised);
  });

  it("Fingers Farrow: as your turn ends he takes the dearest card you did not use, the one he said, and not one you pitched", () => {
    const met = edit(at("fingers_farrow", ["haymaker", ...JABS]), (c) => { const e = enc(c); e.piles.unseen.push(...(e.taken ?? []).map((t) => t.card)); delete e.taken; });
    const s = setHand(met, [2, 1, 3, 4, 5]);
    const has = (x: GameState) => see(x, shipped).enemies.find((e) => e.name === "Fingers")!.holds?.map((c) => c.name);
    expect((see(s, shipped).mech!["case"] as unknown as { now: { wants: { cards: number[] } } }).now.wants.cards[0]).toBe(1);
    expect([has(end(s)), has(end(s, [1]))]).toEqual([["Haymaker"], ["Jab"]]);
  });
});
