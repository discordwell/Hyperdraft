// The leaf's blind spots (bots-leaf, 2026-12-03; act1-diagnosis-sim.md sections 4 and 6). T2 valued a turn by
// where it leaves the fight one enemy turn later, so it never played most Habits (nothing a Habit does after
// this turn was in the value), it left a step whose fill brings enemies unfilled until Stalling killed it (the
// arrivals read as a loss the moment they came), and it kept a near-dead Ragman alive for ten turns for the
// statuses stacked on him; and it valued a draw on 3 samples, so it took draws for more than they delivered. Each
// test shows T2 one position and checks what it does there, through observe and step as a run plays it; its draws
// over 100 random turns are read in leaf.soak.test.ts (the slow tier: 24-sample searches of 100 turns).

import { describe, expect, it } from "vitest";
import type { Action, CardUid, Game, GameState } from "@yard/core";
import { actionId, endTurnThroughEnemyTurn, legalAction, observe, parseSpendPayload, progressSteps, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { edit, enc, end, play, start } from "../../content-noir/test/verify/helpers.ts";
import { wayOut } from "../../content-noir/test/verify/way-out.ts";
import {
  EVAL_WEIGHTS, SearchBot, T2_DEFAULTS, applyOverrides, caseTurnsLeft, determinize, evaluate, paceOf, parseOverride, playerBleed, publicModel, rootContext, simIn, simOf, wavesToCome,
} from "../src/index.ts";

/** T2's whole turn from `s`, played for real: the actions in order (a play names its card) and the state after. */
function t2Turn(game: Game, s: GameState): { readonly actions: string[]; readonly after: GameState } {
  const bot = new SearchBot(game);
  const actions: string[] = [];
  let state = s;
  const turn = enc(s).turn;
  for (let guard = 0; guard < 60 && state.screen.screen === "encounter" && enc(state).turn === turn; guard++) {
    const obs = observe(game, state);
    const key = bot.decide(obs, publicModel(game, state)).key;
    const action: Action = legalAction(game, state, key)!.action;
    actions.push(action.t === "play" ? `play ${state.run.deck[action.card]!.card}` : action.t === "endTurn" ? `end ${parseSpendPayload(action.payload)!.spend.map((u) => state.run.deck[u]!.card).join("+")}` : action.t);
    const r = step(game, state, action);
    if (!r.ok) throw new Error(`rejected ${key}`);
    state = r.state;
  }
  return { actions, after: state };
}

/** The starter deck past the first hand, so later draws are plain. */
const STARTER = ["jab", "duck", "rough_up", "snoop", "sweet_talk", "shot_of_rye", "case_file", "gumshoe", "jab", "duck"];

describe("a Habit in play is worth what it does over the turns the case has left", () => {
  // Big Sal's back office as it was staged before tune-fights (2026-12-06), two Goons and Sal behind his desk until the
  // talk, then Sal (36 HP) beside a 4-symbol ledger: a long fight at a starter deck's pace, which is what these read.
  // Since rule 54's just in (2026-12-06, BRIEF 5.8) Sal, called by the talk, sits his first enemy turn out, so T2 talks
  // on turn 1 with any lips or key; the talk asks 4 here, so the fight stays long.
  const longOffice = applyOverrides(noir, { tuning: [], content: [parseOverride('cases.big_sals_back_office.enemies=[{"enemy":"goon","cast":null,"ownStep":null},{"enemy":"goon","cast":null,"ownStep":null}]'), parseOverride("cases.big_sals_back_office.waves.0.turn=null"), parseOverride("cases.big_sals_back_office.beats.0.steps.0.goals.1.count=4")] });
  const bigSal = (habit: string) => start(longOffice, { case: "big_sals_back_office", deck: [habit, "jab", "duck", "snoop", "gumshoe", ...STARTER] });

  it("early in a long fight T2 plays Filing System, 2 Block for every card it spends from then on", () => {
    expect(t2Turn(longOffice, bigSal("filing_system")).actions).toContain("play filing_system");
  });

  it("early in a long fight T2 plays Con Artist, 3 damage for every status its Rough Ups and Sweet Talks apply", () => {
    expect(t2Turn(longOffice, bigSal("con_artist")).actions).toContain("play con_artist");
  });

  // 2026-12-20 (g1's fire check): Hard-Boiled's Fill waits on 5 Grit as the turn starts. Read on the next turn alone, a
  // gate shut there was worth nothing, so T2 spent the card for its wild in every fight, Bad Temper in play or not.
  describe("a Habit gated as the turn starts is worth the turns from the one its gate opens in", () => {
    // Uid 1 is Hard-Boiled in the opening hand; uid 6, Bad Temper (3 Grit as each turn starts), is put in play at 0 Grit
    // or left out of the deck.
    const [hardBoiled, badTemper] = [1 as CardUid, 6 as CardUid];
    const office = (temper: boolean) => edit(start(longOffice, { case: "big_sals_back_office", deck: ["hard_boiled", "jab", "duck", "snoop", "gumshoe", "bad_temper", ...STARTER] }), (c) => {
      const p = enc(c).piles;
      p.unseen = p.unseen.filter((u) => u !== badTemper);
      if (temper) p.habits.push(badTemper);
      else p.exhausted.push(badTemper);
    });
    const worth = (s: GameState) => rootContext(longOffice, s, T2_DEFAULTS, { steps: 0 }).habits.get(hardBoiled);

    it("beside Bad Temper in play at 0 Grit, Hard-Boiled is worth more than nothing, its gate open from the second turn", () => {
      const s = office(true);
      expect(enc(s).player.statuses.grit ?? 0).toBe(0);
      expect(worth(s)).toBeGreaterThan(0);
    });

    it("with nothing that gains Grit, its gate never opens and it is worth nothing", () => {
      expect(worth(office(false))).toBe(0);
    });

    it("early in a long fight beside Bad Temper in play, T2 plays it", () => {
      expect(t2Turn(longOffice, office(true)).actions).toContain("play hard_boiled");
    });
  });

  it("on the turn the case closes T2 spends the Habit that closes it rather than play it", () => {
    // The talk is done, Big Sal is down and the ledger needs 1 more lens or book; in a hand of Jabs and Ducks only Filing
    // System [key, book] carries one.
    const s = edit(start(noir, { case: "big_sals_back_office", deck: ["filing_system", "jab", "duck", "jab", "duck", ...STARTER] }), (c) => {
      const e = enc(c);
      progressSteps(e.progress)[0]!.filled = true;
      progressSteps(e.progress)[1]!.placed = 3;
      progressSteps(e.progress)[2]!.filled = true;
      e.enemies = [];
      for (const w of e.waves) w.came = 1;
    });
    const { actions, after } = t2Turn(noir, s);
    expect(actions).not.toContain("play filing_system");
    expect(after.screen.screen).not.toBe("encounter");
  });
});

/** The Jungle as these arms were written on: one Buzzard opening, and the two yard bulls as one last wave on turn 4 or 5. */
const BUZZARD_ALONE = '[{"enemy":"jungle_buzzard","cast":null,"ownStep":null}]';
const TWO_BULLS_LAST = '[{"enemies":[{"enemy":"yard_bull","cast":null,"ownStep":null},{"enemy":"yard_bull","cast":null,"ownStep":null}],"turn":[4,5]}]';

describe("filling a step is progress even when its fill brings enemies", () => {
  // The refuter's "ja" arm (act1-diagnosis.notes.md Batch 2): Dot's bedroll brings a Yard Bull and a Goon, and the
  // Scene's turn-3 bulls are gone. Under it T2 died in the Jungle in 30 of 100 runs, at full HP, to Stalling.
  // Encounter v2's A2 (2026-12-04): an empty board cannot stay empty in a case with enemies (rule 180), so the bulls
  // are the last wave and come in the moment the Buzzards are gone; the fill still brings two more. The optional step
  // goes too, or T2 spends the book on Tuesday's marks first (rule 42) and leaves the fill for a later turn.
  // Encounter v2's A3 (2026-12-04): the bedroll and "Out before dark" are open together now (rule 183), and with both
  // open T2 spreads a lens and a key across them rather than fill the bedroll, so the arm keeps the three steps in
  // order, one to a beat, to hold the bedroll as the only step that can take progress.
  // Encounter v2 batch B2 (2026-12-04) staged the Jungle with a road kid beside the Buzzard and its bulls one at a time;
  // the arm keeps the Jungle it was written on: one Buzzard, no Scene, and the two bulls as one last wave.
  const ja = applyOverrides(noir, {
    tuning: [],
    content: [
      parseOverride(
        `cases.the_jungle_under_the_viaduct.beats=[{"steps":[{"key":"not_a_bull","name":"Not a bull","goals":[{"goal":"symbols","accepts":["lips"],"count":2}],"onFill":[{"op":"flee","target":{"sel":"named","enemy":"jungle_buzzard"}}],"startProgress":[]}]},{"steps":[{"key":"dots_bedroll","name":"Dot's bedroll","goals":[{"goal":"symbols","accepts":["lens","book"],"count":2}],"onFill":[{"op":"summon","enemy":"yard_bull","count":1,"upTo":null},{"op":"summon","enemy":"goon","count":1,"upTo":null}],"startProgress":[]}]},{"steps":[{"key":"out_before_dark","name":"Out before dark","goals":[{"goal":"symbols","accepts":["lips","key"],"count":3}],"onFill":[],"startProgress":[]}]}]`,
      ),
      parseOverride(`cases.the_jungle_under_the_viaduct.enemies=${BUZZARD_ALONE}`),
      parseOverride(`cases.the_jungle_under_the_viaduct.waves=${TWO_BULLS_LAST}`),
      parseOverride("cases.the_jungle_under_the_viaduct.scene.pattern=null"),
      parseOverride("cases.the_jungle_under_the_viaduct.optional=null"),
      // The bull and the Goon at the numbers this test was written on (before tune-attrition, 2026-12-05), so it reads
      // the leaf's progress and not how much a fill's arrivals now hurt.
      parseOverride("enemies.yard_bull.hp=16"),
      parseOverride("enemies.yard_bull.pattern.actions.1.effect.0.amount=8"),
      parseOverride("enemies.goon.hp=14"),
      parseOverride("enemies.goon.pattern.actions.0.effect.0.amount=5"),
    ],
  });

  it("T2 fills Dot's bedroll with the lens and book in hand once the Buzzards are gone", () => {
    // Turn 1: two Jabs kill the Buzzard and two lips fill "Not a bull"; turn 2's hand holds Snoop [lens] and Case File [lens, book].
    let s = start(ja, { case: "the_jungle_under_the_viaduct", deck: ["jab", "jab", "sweet_talk", "shot_of_rye", "duck", "snoop", "case_file", "duck", "jab", "gumshoe", "rough_up", "jab", "duck", "sweet_talk", "jab"] });
    s = play(ja, s, 1, 1);
    s = play(ja, s, 2, 1);
    s = end(ja, s, [3, 4]);
    // Encounter v2's A2 (2026-12-04): the Buzzards gone, the room is cleared and the yard bulls, the last wave, come in at once (rule 180).
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["yard_bull", "yard_bull"]);
    expect(progressSteps(enc(s).progress)[0]!.filled).toBe(true);
    const { after } = t2Turn(ja, s);
    expect(after.screen.screen === "encounter" ? progressSteps(enc(after).progress)[1]!.filled : true).toBe(true);
  });
});

describe("filling a step is progress even when the fill sets a Scene calling enemies", () => {
  // The refuter's "jb" arm: Dot's bedroll brings a Yard Bull and turns the Scene's Quiet into "another bull, up to 2".
  // Pricing only the fill's own summons, T2 still waited past Heat on 40 of 100 seeds and paid Stalling.
  const jb = applyOverrides(noir, {
    tuning: [],
    content: [
      parseOverride('cases.the_jungle_under_the_viaduct.beats.1.steps.0.onFill=[{"op":"summon","enemy":"yard_bull","count":1,"upTo":null},{"op":"swapAction","actor":{"actor":"scene"},"from":"quiet","to":"bull_late"}]'),
      parseOverride(`cases.the_jungle_under_the_viaduct.enemies=${BUZZARD_ALONE}`),
      parseOverride(`cases.the_jungle_under_the_viaduct.waves=${TWO_BULLS_LAST}`),
      parseOverride(
        'cases.the_jungle_under_the_viaduct.scene.pattern={"actions":[{"id":"quiet","name":"Quiet","effect":[]},{"id":"bull_late","name":"Another_bull","effect":[{"op":"summon","enemy":"yard_bull","count":1,"upTo":2}]}],"opener":[],"then":{"kind":"cycle","order":["quiet"]},"swaps":[]}',
      ),
    ],
  });

  it("T2 fills Dot's bedroll once the Buzzards are gone, though the fill sets the Scene calling bulls", () => {
    let s = start(jb, { case: "the_jungle_under_the_viaduct", deck: ["jab", "jab", "sweet_talk", "shot_of_rye", "duck", "snoop", "case_file", "duck", "jab", "gumshoe", "rough_up", "jab", "duck", "sweet_talk", "jab"] });
    s = play(jb, s, 1, 1);
    s = play(jb, s, 2, 1);
    s = end(jb, s, [3, 4]);
    const { after } = t2Turn(jb, s);
    expect(after.screen.screen === "encounter" ? progressSteps(enc(after).progress)[1]!.filled : true).toBe(true);
  });
});

// Ruling 10 (game2-rules, 2026-12-04): "symbols that no open step takes are held and placed when the next beat opens".
// With the leaf blind to held symbols, a spend that is only held read as nothing, so T2 had no reason to spend on a
// turn whose open beat holds only a Defeat.
describe("symbols held for a later step are progress", () => {
  it("with Defeat the Ragman alone open and the rag chute to come, T2 spends the keys the chute takes", () => {
    // Turn 1's hand: a Jab and four Ducks [key]; energy for three plays.
    let s = start(wayOut, { case: "the_ledger_cage", deck: ["jab", "duck", "duck", "duck", "duck", "jab", "duck", "duck", "duck", "duck"], hp: 999 });
    s = edit(s, (c) => {
      for (const st of progressSteps(enc(c).progress).filter((x) => x.key !== "defeat_the_ragman" && x.key !== "out_the_rag_chute")) {
        st.placed = 3;
        st.filled = true;
      }
    });
    const { actions, after } = t2Turn(wayOut, s);
    const spent = actions.find((a) => a.startsWith("end "))!.slice(4).split("+").filter((x) => x !== "");
    expect(spent.length).toBeGreaterThan(0);
    expect(enc(after).progress.held.symbols.filter((x) => x === "key").length).toBe(spent.filter((x) => x === "duck").length);
  });
});

// Encounter v2 section 8 item 4 ("A step that brings an enemy is still progress"). The leaf priced a summon on a
// step's fill as on the track but not a call (rules 138, 176), so filling a step that calls the next wave read as that
// wave's whole HP lost. In Sorkin's Vault (batch B3, 2026-12-04) the expert killed three Debtors, left one shaken rat
// biting for 1, and never read the last ticket that brings the Ragman down: a hundred turns, then the step cap.
describe("a step whose fill calls the next wave is still progress", () => {
  it("in Sorkin's Vault, the tickets a lens short and nothing to play, T2 spends the lens and the Ragman comes down", () => {
    let s = start(noir, { case: "sorkins_vault", deck: ["snoop", "duck", "duck", "duck", "duck", ...STARTER] });
    s = edit(s, (c) => {
      const e = enc(c);
      const [door, tickets] = progressSteps(e.progress);
      door!.placed = 2;
      door!.filled = true;
      tickets!.placed = 3;
      // Nothing to play: the turn's one choice is what to spend. His three Debtors stand, so he brings none (rule 55).
      e.player.energy = 0;
    });
    const { actions, after } = t2Turn(noir, s);
    expect(actions.find((a) => a.startsWith("end "))).toContain("snoop");
    expect(progressSteps(enc(after).progress)[1]!.filled).toBe(true);
    expect(enc(after).enemies.some((e) => e.enemy === "ragman")).toBe(true);
  });
});

describe("an enemy's statuses count only for the turns it has left", () => {
  // Sorkin's Vault on turn 12 (dev seed index 14 under T2, before this fix): the debts read, the Ragman at 6 HP with
  // Shaken 27, Exposed 7 and Grit 5, and "Defeat the Ragman" current. T2 never killed him and died on turn 21. Played
  // in the Ledger Cage since batch B3 (2026-12-04) brought him into the vault as a later wave; its first three steps
  // fill and its Defeat step is the fourth, as the vault's were.
  // The cage without his pickers' wave: since tune-attrition (2026-12-05) made them 18 HP with Hook 6, the one-turn leaf
  // prices the kill's cleared room at the two pickers it brings, which is not what this test reads (statuses by turns left).
  // The rag chute at 3 (it is 2 since tune-fights, 2026-12-06), so the turn's spends after the kill do not close the case.
  const cage = applyOverrides(wayOut, { tuning: [], content: [parseOverride("cases.the_ledger_cage.waves=[]"), parseOverride("cases.the_ledger_cage.beats.3.steps.0.goals.0.count=3")] });
  const vault = (): GameState =>
    edit(start(cage, { case: "the_ledger_cage", deck: ["jab", "case_file", "shot_of_rye", "snoop", "shoe_leather", ...STARTER] }), (c) => {
      const e = enc(c);
      for (const i of [0, 1, 2]) progressSteps(e.progress)[i]!.filled = true;
      e.enemies = e.enemies.filter((x) => x.enemy === "ragman");
      const ragman = e.enemies[0]!;
      ragman.hp = 6;
      ragman.statuses = { grit: 5, exposed: 7, shaken: 27, bleeding: 0 };
      ragman.intent = { action: actionId("foreclose"), hesitate: false };
      e.turn = 12;
    });

  it("T2 kills the Ragman at 6 HP this turn, with a Jab and Shoe Leather in hand", () => {
    const { after } = t2Turn(cage, vault());
    expect(progressSteps(enc(after).progress)[3]!.filled).toBe(true);
  });
});

// tune-midcheck (2026-12-06): T2's beam keeps each depth's best leaves, so a kill that closes the case but needs a
// set-up play with a poor leaf of its own fell out of it. On the risky route (confirm seed 2007822, Big Sal's office on
// day 3, turn 9) the expert held Shot of Rye, Rough Up and Jab with 2 energy and Big Sal at 18 HP with no Block: Rye,
// then Rough Up (9 and Exposed) and Jab (6, 9 on Exposed) put him down and close the case; it put the Rough Up on a
// Goon and died four turns later. A competent player never misses a kill that wins the encounter.
describe("a kill that wins the encounter is never pruned", () => {
  const office = applyOverrides(noir, { tuning: [], content: [parseOverride('cases.big_sals_back_office.enemies=[{"enemy":"goon","cast":null,"ownStep":null},{"enemy":"big_sal","cast":null,"ownStep":null},{"enemy":"mugger","cast":null,"ownStep":null}]')] });
  const turnNine = (): GameState =>
    edit(start(office, { case: "big_sals_back_office", deck: ["sweet_talk", "jab", "shot_of_rye", "rough_up", "duck", ...STARTER] }), (c) => {
      const e = enc(c);
      for (const i of [0, 1]) progressSteps(e.progress)[i]!.filled = true;
      for (const w of e.waves) w.came = 1;
      const [goon, sal] = e.enemies;
      goon!.hp = 8;
      sal!.hp = 18;
      e.player.energy = 2;
      e.turn = 9;
    });

  it("T2 plays Shot of Rye, then Rough Up and Jab on Big Sal, and closes the case", () => {
    const { actions, after } = t2Turn(office, turnNine());
    expect(after.screen.screen).not.toBe("encounter");
    expect(actions).toEqual(expect.arrayContaining(["play shot_of_rye", "play rough_up", "play jab"]));
  });
});

// Encounter v2 section 8 items 1 to 3 (game2-players, 2026-12-04): the waves still to come are part of the board. A wave
// that comes on its turn is priced as the same enemies on the board, times the chance the case is still open when it
// comes; a coin not yet tossed when the turn's search starts is read at even odds on its two turns (rule 178), never at
// the toss a leaf's enemy turn makes on the sample, which is a roll the player cannot see.
describe("the waves still to come are part of the board", () => {
  const DECK = ["duck", "duck", "duck", "duck", "duck", ...STARTER];
  /** Her Room on turn 2 (the second picker in, the last wave's coin for turns 4 or 5 not yet tossed), and the state after its enemy turn. */
  function turnTwo(): { root: GameState; leaf: GameState } {
    const root = end(noir, start(noir, { case: "somebodys_been_in_her_room", deck: DECK }), []);
    const leaf = simOf(noir, determinize(noir, root, 3));
    endTurnThroughEnemyTurn(leaf, "");
    return { root, leaf: leaf.state };
  }

  it("reads a coin the leaf's enemy turn tosses at its public odds: the leaf is worth the same whichever way the sample's coin fell", () => {
    const { root, leaf } = turnTwo();
    const last = enc(root).waves.length - 1;
    expect(enc(root).waves[last]!.due).toEqual([4, 5]);
    expect(typeof enc(leaf).waves[last]!.due).toBe("number");
    const ctx = rootContext(noir, root, T2_DEFAULTS, { steps: 0 });
    const fell = (due: number) => edit(leaf, (c) => void (enc(c).waves[last]!.due = due));
    expect(evaluate(simIn(noir, fell(4)), EVAL_WEIGHTS, ctx)).toBe(evaluate(simIn(noir, fell(5)), EVAL_WEIGHTS, ctx));
    // Read off the sample instead, the earlier turn would cost more.
    expect(evaluate(simIn(noir, fell(4)), EVAL_WEIGHTS)).toBeLessThan(evaluate(simIn(noir, fell(5)), EVAL_WEIGHTS));
  });

  it("prices a wave to come by the chance it comes before the case closes: little a symbol from the close, most of its liability far from it", () => {
    const { root, leaf } = turnTwo();
    const ctx = rootContext(noir, root, T2_DEFAULTS, { steps: 0 });
    const placed = (n: number) => edit(leaf, (c) => {
      // Who sent you and the floorboard filled; n of the stairs' 3 placed.
      const [who, board, stairs] = progressSteps(enc(c).progress);
      who!.filled = board!.filled = true;
      stairs!.placed = n;
      enc(c).progress.beats[0]!.steps.forEach((s) => (s.filled = true));
    });
    const w = { ...EVAL_WEIGHTS, waves: 1 };
    const pace = (s: GameState) => paceOf(simIn(noir, s), w);
    const near = placed(2);
    const far = edit(leaf, () => {});
    // The last wave, a Ragpicker (14) and a Mugger (26), on the board: 0.6 an HP and 4 a body.
    const liability = 0.6 * (14 + 26) + 2 * 4;
    const nearV = wavesToCome(simIn(noir, near), w, ctx, pace(near), []);
    const farV = wavesToCome(simIn(noir, far), w, ctx, pace(far), []);
    expect(farV).toBeGreaterThan(liability / 2);
    expect(nearV).toBeLessThan(farV / 4);
  });

  // Ask delve T3-wave-leaf: a wave a cleared room brings has no turn, so the leaf left it out, and felling the last foe
  // read as a loss when the wave's fresh foes cost more (9 of 100 of delve's Hard runs stalled behind a wall).
  it("prices a wave a cleared room brings as foes in the room, where the game says so, and leaves it out where it does not", () => {
    const { root, leaf } = turnTwo();
    const last = enc(leaf).waves.length - 1;
    // The wave has no turn at the root as at the leaf: the leaf reads a wave's turn as the root saw it.
    const ctx = rootContext(noir, edit(root, (c) => void (enc(c).waves[last]!.due = null)), T2_DEFAULTS, { steps: 0 });
    const byRoom = edit(leaf, (c) => void (enc(c).waves[last]!.due = null));
    const said = { ...noir, content: { ...noir.content, tuning: { ...noir.content.tuning, roomWaves: true as const } } };
    const w = EVAL_WEIGHTS;
    // The last wave's foes priced as on the board: each its health and a body.
    const slots = noir.content.cases[enc(byRoom).caseId]!.waves[last]!.enemies.filter((x) => x.ifFlag === undefined || byRoom.run.flags.includes(x.ifFlag));
    const liability = slots.reduce((v, x) => v + w.enemyHp * noir.content.enemies[x.enemy]!.hp + w.enemyAlive, 0);
    expect(slots.length).toBeGreaterThan(0);
    const plain = wavesToCome(simIn(noir, byRoom), w, ctx, paceOf(simIn(noir, byRoom), w), []);
    const priced = wavesToCome(simIn(said, byRoom), w, ctx, paceOf(simIn(said, byRoom), w), []);
    expect(priced - plain).toBeCloseTo(liability, 9);
  });
});

describe("an optional step is worth what its reward does", () => {
  // Coffee in the Jungle: Share the coffee (1 of lips) heals 4. At full HP a heal does nothing, so the lips goes to the
  // case; the expert shared the coffee at full HP while its flat value was 6 (game2-b3).
  const at = (hp: number) => start(noir, { case: "coffee_in_the_jungle_act1", deck: ["sweet_talk", "duck", "jab", "duck", "jab", ...STARTER], hp });

  it("at full HP T2 does not fill the optional step first", () => {
    const { actions } = t2Turn(noir, at(70));
    expect(actions.find((a) => a.startsWith("end "))).toBeDefined();
    expect(enc(t2Turn(noir, at(70)).after).progress.optional!.filled).toBe(false);
  });
});

// Her Mark 5, Act 3 (f08bf2990): at a flat 1.5 a stack the expert held the Ashworth House's last rite step for four
// turns with the lens in hand while the glass's cuts stacked to 9 Bleeding (45 HP to come, read as 13.5), and bled out
// at full health. Bleeding takes n HP as a turn starts and then a stack less (rules 76, 77), so the leaf prices it by
// what it will still take over the turns the case has left. The independent check (2026-12-12, plant P37) found no test
// that held this: the soak test the fix named passes with the flat rate put back.
describe("the player's Bleeding costs the leaf what it will still take", () => {
  const bleeding = (n: number) =>
    simIn(
      noir,
      edit(start(noir, { case: "the_ledger_cage", deck: ["jab", "case_file", "shot_of_rye", "snoop", "shoe_leather", ...STARTER] }), (c) => {
        enc(c).player.statuses = { ...enc(c).player.statuses, bleeding: n };
      }),
    );

  it("7 Bleeding in a case with four or more turns to go costs 7 + 6 + 5 + 4 HP or more, not a flat rate a stack", () => {
    const left = caseTurnsLeft(bleeding(7)).turns;
    expect(left).toBeGreaterThanOrEqual(4);
    const cost = evaluate(bleeding(0)) - evaluate(bleeding(7));
    expect(cost).toBeCloseTo(playerBleed(7, left), 6);
    expect(cost).toBeGreaterThanOrEqual(7 + 6 + 5 + 4);
  });

  it("the same Bleeding costs less as the case nears its close, and 2 Bleeding costs what it did (3)", () => {
    expect(playerBleed(7, 1)).toBe(7);
    expect(playerBleed(7, 2)).toBe(13);
    expect(playerBleed(2, 5)).toBe(3);
  });
});
