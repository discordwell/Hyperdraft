// The cards and relics that people met a fault with, that the owner spoke of, or that ask a question of their own, each by
// name (docs/yard/four-dollars/tests.md, B13, B24, R5, R15). Whether a card does what it says at all is every-card.test.ts's.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyDef, GameState } from "@yard/core";
import { actionId, cardUid, enemyId, observe, spendAction, stepKey, takesBack } from "@yard/core";
import { noir as shipped } from "../src/index.ts";
import type { DeckEntry } from "./verify/helpers.ts";
import { act, BITER, caseOf, DUMMY, edit, enc, end, flatEvents, gameWith, noir, play, POST, scryKeepAll, setHand, start, sym, symbolsGoal } from "./verify/helpers.ts";

const ALL = ["boot", "lens", "lips", "key", "book"] as const;
const big = { key: "big", goals: [symbolsGoal(40, ...ALL)] as never };
const four = (key: string) => ({ key, goals: [symbolsGoal(4, ...ALL)] as never });
const swing = { id: actionId("swing"), name: "Swing", effect: [{ op: "attack", amount: 10, times: 1 }] };
const frail: EnemyDef = { id: enemyId("frail"), name: "Frail", acts: [1], role: "test", hp: 4, pattern: { actions: [swing], opener: [], then: { kind: "cycle", order: [swing.id] }, swaps: [] }, triggers: [] } as never;
const G = gameWith({
  cards: ALL.map((s) => sym(`t_${s}`, s)).concat(sym("t_none")),
  enemies: [frail],
  cases: [
    caseOf("post", { enemies: [POST, POST], steps: [big] }),
    caseOf("dummies", { enemies: [DUMMY, DUMMY, DUMMY, POST], steps: [big] }),
    caseOf("biter", { enemies: [BITER], steps: [big] }),
    caseOf("frail", { enemies: [frail.id], steps: [big] }),
    caseOf("him", { enemies: [DUMMY], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }] }),
    caseOf("two_steps", { enemies: [DUMMY, POST], steps: [four("left"), four("right"), four("later")], beats: [[0, 1], [2]] }),
  ],
});
const at = (kase: string, first: DeckEntry[], relics: string[] = []): GameState => start(G, { case: kase, deck: [...first, ...Array<string>(11).fill("t_none")], relics });
const real = (kase: string, first: DeckEntry[], relics: string[] = [], pad = "duck"): GameState => edit(start(noir, { case: kase, deck: [...first, ...Array<string>(14).fill(pad)], relics }), (x) => void (enc(x).player.energy = 9));
const up = (card: string): DeckEntry => ({ card, upgraded: true });
const me = (s: GameState) => enc(s).player;
const hp = (s: GameState, uid: number): number => enc(s).enemies.find((e) => e.uid === uid)?.hp ?? 0;
const screen = (g: typeof G, s: GameState) => { const v = observe(g, s).screen; if (v.view !== "encounter") throw new Error("the fight is over"); return v; };

describe("cards", () => {
  // Regression (played on Hard, 2026-12-24): it did nothing to the men whose blow stands written beside them, whom it suits best.
  it.each([["box_forty_one", "earth_on_the_lid"], ["both_sides_of_the_street", "axe_handle_"], ["everybody_sit_down", "sits"]])("Crack Wise in %s: whoever shows what he does if you hit him does that", (kase, about) => {
    const s = end(noir, start(noir, { case: kase, deck: Array<string>(20).fill("crack_wise") }), []);
    const turned = enc(s).enemies.filter((e) => !e.justIn && e.intent!.action.startsWith(about)).map((e) => e.uid);
    expect(turned.length).toBeGreaterThan(1);
    const after = screen(noir, play(noir, s, Number(enc(s).piles.hand[0]!.uid)));
    expect(after.enemies.filter((e) => turned.includes(e.uid) && !e.intent!.parts.some((x) => x.part === "hit"))).toEqual([]);
  });

  // Regression (played on Hard, 2026-12-24): UNDO refused it as something new, though the held card had shown the blow.
  it("Crack Wise can be taken back on Hard with whoever it turned, unless their moves are hidden", () => {
    const back = (relics: string[]) => {
      const s = end(noir, start(noir, { case: "box_forty_one", deck: Array<string>(20).fill("crack_wise"), difficulty: "hard", relics }), []);
      const action = { t: "play", card: enc(s).piles.hand[0]!.uid, target: null } as const;
      return takesBack(noir, s, action, act(noir, s, action).events);
    };
    expect([back([]), back(["smoked_glasses"])]).toEqual([true, false]);
  });

  // Regression (a player, 2026-12-24): the choice was still open while the card was spent, so nothing that a spend sets off happened.
  it("The Old One-Two does the Spent: text of the card beside it at once", () => {
    const s = act(G, play(G, at("post", ["the_old_one_two", "haymaker"]), 1, 1), { t: "chooseCard", card: cardUid(2) }).state;
    expect([me(s).statuses.grit > 0, enc(s).pending]).toEqual([true, null]);
  });

  // The owner (BRIEF 5.10, 2026-12-06): "Why not just let Mean Drunk scale indefinitely?" No cap that is there only for safety.
  it("Mean Drunk and Lead Pipe have no top", () => {
    const gains = (s: GameState, does: (x: GameState) => GameState) => [0, 4, 30].map((grit) => me(does(edit(s, (x) => void (me(x).statuses.grit = grit)))).statuses.grit - grit);
    for (const got of [gains(play(G, at("post", ["mean_drunk", "shot_of_rye"]), 1), (x) => play(G, x, 2)), gains(at("dummies", ["bar_brawl"], ["lead_pipe"]), (x) => play(G, x, 1))]) {
      expect(got[0]).toBeGreaterThan(0);
      expect(got).toEqual([got[0], got[0], got[0]]);
    }
  });

  describe("The Murder Weapon", () => {
    const built = (upgraded: boolean) => edit(at("two_steps", [{ card: "the_murder_weapon", upgraded }]), (s) => {
      const [left, right] = enc(s).progress.beats[0]!.steps;
      [left!.placed, right!.placed] = [2, 1];
    });
    const tear = (s: GameState, step: string) => act(G, s, { t: "chooseStep", step: stepKey(step) }).state;
    const done = (s: GameState) => act(G, s, { t: "doneChoosing" }).state;
    const placed = (s: GameState) => enc(s).progress.beats[0]!.steps.map((x) => x.placed);
    const lost = (s: GameState) => 200 - hp(s, 2);

    it("takes symbols off the open steps one at a time, and hits harder for each", () => {
      const asked = play(G, built(false), 1, 2), one = tear(asked, "left"), two = tear(one, "right");
      expect(observe(G, two).legal.map((l) => l.key)).toEqual(["chooseStep:left", "doneChoosing"]);
      expect(placed(done(two))).toEqual([1, 0]);
      const [bare, first, second] = [asked, one, two].map((s) => lost(done(s)));
      expect(first! - bare!).toBeGreaterThan(0);
      expect(second! - first!).toBe(first! - bare!);
    });

    // Regression (a player, 2026-12-24): Double Shift's second blow counted the first one's symbols too, and with nobody left to hit put them back a second time.
    it("done twice, each blow counts and gives back its own symbols alone, and with nobody left to hit takes none", () => {
      const twice = (upgraded: boolean) => edit(built(upgraded), (c) => void (enc(c).turnState.nextPlayTwice = true));
      const first = done(tear(play(G, twice(false), 1, 2), "left"));
      expect(lost(done(tear(first, "left")))).toBe(2 * lost(first));
      const gone = done(tear(play(G, twice(true), 1, 1), "left"));
      expect([enc(gone).pending, placed(gone)]).toEqual([null, [2, 1]]);
    });
  });

  // Regression: a card played with Both was taken off what carries over, though it takes no spend.
  it("The Fix Is In: a card played with Both leaves the whole limit", () => {
    const begun = at("post", ["the_fix_is_in", "smoking_gun", "t_boot", "t_boot"]);
    const all = screen(G, begun).spendLimit, gun = play(G, play(G, begun, 1), 2, 1);
    expect([screen(G, end(G, gun)).spendLimit, screen(G, end(G, gun, [3])).spendLimit]).toEqual([2 * all, 2 * all - 1]);
  });

  // Regression: a Fill the same turn stopped them, and nothing on the card or the relic says so.
  it("an upgraded Working Stiff and a Desk Job pay for a card in which nothing fits, a Fill the same turn or not", () => {
    const pays = (spent: string, fills: boolean) => {
      const set = play(noir, play(noir, real("ninth_street_shakedown", [up("working_stiff"), "desk_job", "deduce", spent]), 1), 2);
      const s = fills ? play(noir, set, 3) : set, next = act(noir, s, spendAction([cardUid(4)])).state;
      return [me(next).statuses.grit > me(s).statuses.grit, enc(next).piles.hand.length > 5];
    };
    expect([pays("duck", false), pays("duck", true), pays("case_file", false)]).toEqual([[true, true], [true, true], [false, false]]);
  });

  // Regression: one Paired mark stood for both plays, so what a Paired spend pays came twice.
  it("a card played twice with Both is spent once Paired and once not, as it was played", () => {
    const s = real("ninth_street_shakedown", ["cut_me_in", up("inside_job"), up("jab"), "jab"]);
    const once = play(noir, play(noir, play(noir, setHand(s, [1, 2, 3, 4], [3, 4]), 1), 2), 3, 1);
    // It came back beside the other jab; with that one gone it is Paired with nothing.
    const lost = (x: GameState): number => hp(x, 2) - hp(end(noir, x), 2);
    expect(lost(once)).toBeGreaterThan(0);
    expect(lost(play(noir, setHand(once, [3]), 3, 1))).toBe(lost(once));
  });

  // Regression: it stayed in the discard pile when its own hit filled the step.
  it("Closing In comes back for nothing when its own hit fills the step, and is thrown away when it fills none", () => {
    const hit = (left: number) => play(noir, edit(real("closing_time_at_the_anchor", ["closing_in"]), (x) => void (enc(x).enemies[0]!.hp = left)), 1, 1);
    expect(enc(hit(1)).piles.hand.find((h) => h.uid === 1)).toMatchObject({ free: true });
    expect(enc(hit(99)).piles.discard).toEqual([1]);
  });

  // The stick leaves with the fight in the middle of its own play, and the close read it as a card of yours.
  it("a Lit Stick closes the case when the last man falls to it", () => {
    const s = edit(start(noir, { case: "the_powder_shed", deck: Array<string>(12).fill("jab") }), (x) => {
      enc(x).enemies = enc(x).enemies.slice(0, 1).map((e) => ({ ...e, hp: 1 }));
      for (const w of enc(x).waves) w.came = 1;
    });
    const stick = screen(noir, s).hand.find((h) => h.card === "lit_stick")!;
    expect(play(noir, s, Number(stick.uid), 1).run.lastEncounter?.result).toBe("victory");
  });
});

describe("what waits for something", () => {
  // Regression: only the case's own steps set these off, though their words say a step.
  it("a step that fills is the optional step too: for Closing Argument, Case Board, Closing In, the Telephone Slug and the Getaway Car", () => {
    const tower = real("chalk_on_the_water_tower", ["closing_argument", "case_board", "closing_in", "off_the_books"], ["telephone_slug", "getaway_car"]);
    const s = play(noir, play(noir, play(noir, tower, 1), 2), 3, 1), done = play(noir, s, 4);
    for (const [i, e] of enc(done).enemies.entries()) expect([e.hp < enc(s).enemies[i]!.hp, e.statuses.shaken > 0]).toEqual([true, true]);
    expect(enc(done).piles.hand.find((h) => h.uid === 3)).toMatchObject({ free: true });
    const [next, quiet] = [done, s].map((x) => end(noir, x));
    expect([me(next!).energy > me(quiet!).energy, enc(next!).piles.hand.length > enc(quiet!).piles.hand.length]).toEqual([true, true]);
  });

  // Regression: the three said "a card you draw", and paid as well for cards made Paired in the hand and for cards taken back.
  it.each([
    ["matchbook", null, (a: GameState, b: GameState) => (me(b).block - me(a).block) / 2],
    ["two_headed_coin", null, (a: GameState, b: GameState) => enc(b).enemies[0]!.statuses.bleeding - enc(a).enemies[0]!.statuses.bleeding],
    [null, "connections", (a: GameState, b: GameState) => (hp(a, 1) - hp(b, 1)) / 3],
  ] as const)("%s %s pays once for a pair drawn, for each card made Paired, and for each that comes back Paired", (relic, habit, paid) => {
    const begun = real("ninth_street_shakedown", [habit ?? "jab", "three_card_monte", "jimmy", "jab", "jab", "case_file", "duck", "sweet_talk", "snoop"], relic === null ? [] : [relic]);
    const s = habit === null ? begun : play(noir, begun, 1);
    const files = edit(setHand(s, [6]), (x) => { const p = enc(x).piles; p.unseen = [4, 5, ...p.unseen.filter((u) => u !== 4 && u !== 5)] as CardUid[]; });
    expect(paid(files, play(noir, files, 6))).toBe(1);
    const monte = setHand(s, [2, 6, 7, 8, 9]), made = play(noir, monte, 2);
    expect(paid(monte, made)).toBe(enc(made).piles.hand.length);
    const jimmy = setHand(end(noir, setHand(s, [4, 6]), [4, 6]), [3]);
    expect(paid(jimmy, play(noir, jimmy, 3))).toBe(2);
  });

  // Regression: nobody swings on turn 1, and Block or a Shaken given as you walk in was gone before anybody did.
  it("what a relic gives for the start of a case is there when they first swing", () => {
    const left = (relics: string[]): number => {
      let s = start(shipped, { case: "ninth_street_shakedown", deck: Array<string>(15).fill("snoop"), relics });
      for (let i = 0; i < 4; i++) s = end(shipped, s);
      return s.run.hp;
    };
    const bare = left([]);
    expect(["umbrella", "ward_bosss_card", "dossier", "forged_warrant"].filter((id) => left([id]) <= bare)).toEqual([]);
    // And the page counts it.
    const lost = (relics: string[]) => screen(G, at("biter", [], relics)).incoming.lost;
    expect(lost(["umbrella"])).toBeLessThan(lost([]));
  });

  // The owner (BRIEF 5.57, 2026-12-19): "an artifact that makes it so that every time you drink you scry 2".
  it("Corner Booth: every drink scries 2, and then the drink is done", () => {
    const s = play(G, at("post", ["shot_of_rye"], ["corner_booth"]), 1), asks = enc(s).pending?.choice;
    expect(asks?.choice === "scryPlace" && asks.revealed.length).toBe(2);
    expect(enc(scryKeepAll(G, s)).piles).toMatchObject({ resolving: null, window: [6, 7] });
  });

  // Defect D1 (the reading of the order of play, 7 December 2026): a trigger read the hand before the one ahead of it had drawn.
  it("two relics that wait for the turn go off in the order you got them, each seeing what the first did", () => {
    // Union Card draws one more with three men about; Index Box asks for all five symbols in the hand.
    const sees = (relics: string[]) => enc(at("dummies", ["t_boot", "t_lens", "t_lips", "t_key", "t_none", "t_book"], relics)).turnState.nextPlayHasBoth;
    expect([sees(["union_card", "index_box"]), sees(["index_box", "union_card"])]).toEqual([true, false]);
  });
});

describe("the order of things in a turn", () => {
  it("Grit is added before Exposed makes it half as much again", () => {
    const s = edit(at("post", ["jab"]), (x) => { me(x).statuses.grit = 3; enc(x).enemies[0]!.statuses.exposed = 1; });
    const bare = 200 - hp(play(G, at("post", ["jab"]), 1, 1), 1);
    expect(200 - hp(play(G, s, 1, 1), 1)).toBe(Math.floor((bare + 3) * 1.5));
  });

  it("whoever bleeds to death does not swing", () => {
    const left = (bleeding: number) => end(G, edit(at("frail", []), (x) => void (enc(x).enemies[0]!.statuses.bleeding = bleeding))).run.hp;
    expect([left(4), left(0)]).toEqual([70, 60]);
  });

  it("the first hit that closes the case is the last one, and at 0 health it is lost all the same", () => {
    const flurry = (health: number) => act(G, edit(at("him", ["flurry"]), (x) => { x.run.hp = health; enc(x).enemies[0]!.hp = 1; }), { t: "play", card: cardUid(1), target: enc(at("him", [])).enemies[0]!.uid });
    expect(flatEvents(flurry(70).events).filter((e) => e.e === "hit").length).toBe(1);
    expect([flurry(70), flurry(0)].map((r) => r.state.run.lastEncounter?.result)).toEqual(["victory", "loss"]);
  });
});
