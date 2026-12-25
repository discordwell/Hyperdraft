// What holds for every fight, that nobody swings on turn 1, and what the odd rule of each Act 1 fight that has one does
// (fights.md). Each test plays the real game through the real `step`.

import { describe, expect, it } from "vitest";
import type { CardUid, EncounterView, GameState } from "@yard/core";
import { SCHEMA, cardUid, caseDef, caseId, coming, contentHash, createLog, effectiveCase, endTurnPlan, enemyDef, enemyId, enemyMaxHp, foldEvents, initialRun, leadId, legalActions, observe, progressSteps, projectView, publicSample, seed, spendPayload, startEncounter, spendAction, statusTableOf, withNamedTuning } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir } from "../src/index.ts";
import { noirStory, tell } from "../src/story/index.ts";
import { flat } from "./verify-4a/enemy-sim.ts";
import { JOE_NAMED } from "../src/act1/flags.ts";
import { act, edit, enc, end, play, setHand, start } from "./verify/helpers.ts";

const DUCKS = Array<string>(12).fill("duck");
const see = (s: GameState): EncounterView => {
  const o = observe(noir, s);
  if (o.screen.view !== "encounter") throw new Error("not in the fight");
  return o.screen;
};
const at = (id: string, deck: string[], hp = 70) => start(noir, { case: id, deck, hp });
/** Every step that takes symbols one short of full. */
const nearlyDone = (s: GameState): GameState =>
  edit(s, (c) => {
    for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  });

describe("nobody swings on turn 1", () => {
  it.each(Object.values(noir.content.cases).map((c) => [c.name, c.id] as const))("%s", (_name, id) => {
    const s = at(id, DUCKS);
    // A card that hurts whoever holds it is no swing: it is in your hand to be played first (The Powder Shed's Lit Stick).
    const { total, fromHand = [] } = see(s).incoming;
    const held = fromHand.reduce((n, x) => n + x.total, 0);
    expect(total - held).toBe(0);
    expect(end(noir, s, []).run.hp).toBe(70 - held);
  });

  it("shows what they will do on turn 2, and they do it then", () => {
    const s = at("three_minutes_with_victor", DUCKS);
    expect(see(s).enemies.map((e) => [e.intent?.text, e.justIn])).toEqual([["The Paw 14", true]]);
    const two = end(noir, s, []);
    expect([see(two).enemies[0]!.intent?.text, see(two).incoming.total]).toEqual(["The Paw 14", 14]);
    expect(end(noir, two, []).run.hp).toBe(56);
  });
});

describe("Two Undertakers", () => {
  const CASE = "two_undertakers";
  // Snoop shows a lens and Sweet Talk lips: the two together close the case from one short.
  const deck = ["snoop", "sweet_talk", ...DUCKS];
  /** The case closed by its steps with only `standing` left in the room: the pay it said, and what it paid. */
  const closedWith = (standing: readonly string[]) => {
    const s = edit(nearlyDone(at(CASE, deck)), (c) => {
      const e = enc(c) as { enemies: { enemy: string }[] };
      e.enemies = e.enemies.filter((x) => standing.includes(x.enemy));
    });
    const said = see(s).paying!.now;
    const after = end(noir, s, [1, 2]);
    expect(after.run.lastEncounter?.way).toBe("cracked");
    // The card is taken or left first; who owes you one is told after it.
    const card = after.screen.screen === "reward" && after.screen.queue[0]?.choice === "card";
    const left = card ? act(noir, after, { t: "skipCard" }).state : after;
    return { says: said.says, gold: after.run.gold - s.run.gold, card, owed: (left.run.favors ?? []).map(String) };
  };

  it("each turn one swings at the other and the other at you, and the last one standing has only you", () => {
    const two = end(noir, at(CASE, DUCKS), []);
    expect(see(two).incoming.total).toBe(10);
    const three = end(noir, two, []);
    expect([three.run.hp, enc(three).enemies.map((e) => e.hp)]).toEqual([60, [28, 28]]);
    const four = end(noir, three, []);
    expect([four.run.hp, enc(four).enemies.map((e) => e.hp)]).toEqual([50, [20, 28]]);
    const alone = edit(four, (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); });
    expect(see(alone).incoming.total).toBe(10);
    expect(end(noir, end(noir, alone, []), []).run.hp).toBe(50 - 20);
  });

  it("whoever is standing as it closes pays: Plumb a card and a favor, Osgood 30 to 40 gold, both the gold alone", () => {
    const plumb = closedWith(["mr_plumb"]);
    expect(plumb).toEqual({ says: "Only Plumb standing", gold: 0, card: true, owed: ["mr_plumb"] });
    const osgood = closedWith(["mr_osgood"]);
    expect([osgood.says, osgood.card]).toEqual(["Only Osgood standing", false]);
    expect(osgood.gold).toBeGreaterThanOrEqual(30);
    expect(osgood.gold).toBeLessThanOrEqual(40);
    const both = closedWith(["mr_plumb", "mr_osgood"]);
    expect([both.says, both.card]).toEqual(["Both", false]);
    expect(both.gold).toBeGreaterThanOrEqual(12);
    expect(both.gold).toBeLessThanOrEqual(20);
  });

  it("they are a quarter bigger from day 7", () => {
    const hp = (day: number) => {
      const s = at(CASE, DUCKS);
      return enemyMaxHp(noir, { ...s.run, day }, enemyDef(noir.content, enemyId("mr_plumb")), caseDef(noir.content, caseId(CASE)));
    };
    expect([hp(6), hp(7)]).toEqual([28, 35]);
  });
});

describe("Three Minutes with Victor", () => {
  const CASE = "three_minutes_with_victor";
  const toTheHug = () => end(noir, end(noir, at(CASE, DUCKS), []), []);

  it("the hug is 6 and twice your Block, and shows the sum as you Block", () => {
    const s = toTheHug();
    expect(see(s).incoming.total).toBe(6);
    // One Duck is 5 Block: 6 + 10 = 16, less the 5.
    const ducked = play(noir, s, enc(s).piles.hand[0]!.uid);
    expect([see(ducked).incoming.total, see(ducked).incoming.afterBlock]).toEqual([16, 11]);
    expect(s.run.hp - end(noir, ducked, []).run.hp).toBe(11);
    expect(s.run.hp - end(noir, s, []).run.hp).toBe(6);
  });

  it("the honey cake keeps him still for the turn", () => {
    const s = edit(at(CASE, ["sweet_talk", ...DUCKS]), (c) => { enc(c).progress.optional!.placed = 2; });
    const two = end(noir, s, []);
    const fed = end(noir, two, [enc(two).piles.hand.find((h) => two.run.deck[h.uid]!.card === "duck")!.uid], true);
    expect(fed.run.hp).toBe(70);
  });
});

describe("a hard case gets ready while it is left", () => {
  /** Big Sal's lead on day `day`'s board, as the board shows it. */
  const sal = (day: number, flags: string[] = []) => {
    const run = initialRun(noir, { seed: seed(4), difficulty: "hard", forced: {}, flags: flags as never });
    run.day = day;
    run.leads = [{ lead: leadId("a1_9_big_sal"), lastDay: 10, soured: false }];
    const o = observe(noir, { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } });
    if (o.screen.view !== "board") throw new Error("not the board");
    return o.screen.leads[0]!.ready!;
  };

  it("the board says how many are in there, how hard they start and what he has, today and tomorrow", () => {
    expect(sal(2).who).toEqual({ name: "Big Sal", health: 24, tomorrow: 24 });
    expect(sal(5).who).toEqual({ name: "Big Sal", health: 43, tomorrow: 52 });
    expect(sal(9).who).toEqual({ name: "Big Sal", health: 80, tomorrow: 80 });
    expect(sal(2).people).toBe(2);
  });

  it("and the fight is what the board said", () => {
    for (const day of [3, 6, 10]) {
      const run = initialRun(noir, { seed: seed(4), difficulty: "hard", forced: {}, flags: [] });
      run.day = day;
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
      startEncounter({ game: noir, state, log: createLog(false) }, { caseId: caseId("big_sals_back_office"), soured: false, street: null });
      const two = end(noir, state, []);
      expect(see(two).incoming.total).toBe(sal(day).blow);
      expect(see(two).enemies.map((e) => [e.enemy, e.hp]).find(([e]) => e === "big_sal")).toEqual(["big_sal", sal(day).who.health]);
      expect(see(two).enemies).toHaveLength(sal(day).people);
    }
  });
});

describe("The Packard on Pier Nine", () => {
  // Regression (2026-12-23, found by the test players' census): the tide took 1 off the crates and no event said so, so a
  // page that plays a turn's events stood 1 too high until the state put it right.
  it("the tide takes 1 off the crates on a turn you spend nothing on them, and the turn's events add up to it", () => {
    const open = edit(at("the_gray_homburg", DUCKS), (c) => {
      const { beats } = enc(c).progress;
      beats[0]!.steps[0]!.filled = true;
      beats[1]!.steps[0]!.placed = 2;
    });
    const crates = (x: GameState) => enc(x).progress.beats[1]!.steps[0]!.placed;
    const two = end(noir, open, []);
    const r = act(noir, two, spendAction([], false));
    expect([crates(two), crates(r.state)]).toEqual([2, 1]);
    expect(foldEvents(projectView(two), r.events, statusTableOf(noir))).toEqual(projectView(r.state));
  });
});

describe("The Ice House", () => {
  it("Block stays from turn to turn, yours and theirs", () => {
    const s = at("the_ice_house", DUCKS);
    const ducked = play(noir, s, enc(s).piles.hand[0]!.uid);
    const two = end(noir, ducked, []);
    expect(enc(two).player.block).toBe(5);
    // Skog's first ice goes on as turn 2 ends, after the Goon's blow has met the 5.
    const three = end(noir, two, []);
    expect(enc(three).enemies.slice(0, 2).map((e) => e.block)).toEqual([5, 5]);
    expect(enc(three).player.block).toBe(0);
    const four = end(noir, three, []);
    expect(enc(four).enemies.slice(0, 2).map((e) => e.block)).toEqual([5, 5]);
  });
});

describe("Cuffed to the Witness", () => {
  const CASE = "cuffed_to_the_witness";
  const steps = (s: GameState) => progressSteps(enc(s).progress).map((x) => x.placed);

  it("a card you play pitches the one on its right, and nothing is pitched at the end of the turn", () => {
    const s = at(CASE, ["duck", "jab", "duck", "snoop", "duck"]);
    const hand = enc(s).piles.hand.map((h) => h.uid);
    expect(legalActions(noir, s).filter((l) => l.action.t === "endTurn")).toHaveLength(1);
    const played = play(noir, s, hand[0]!);
    expect(enc(played).piles.hand.map((h) => h.uid)).toEqual(hand.slice(2));
    expect(enc(played).piles.discard).toEqual([hand[1], hand[0]]);
    expect(steps(played)).toEqual([1, 0]);
    // The last card has nobody after it.
    const alone = play(noir, played, hand[4]!);
    expect(steps(alone)).toEqual([1, 0]);
  });

  it("hold the spend limit where it is against a Switcheroo, which only loses you your energy, and keep nothing back for when they are off", () => {
    const s = edit(at(CASE, ["switcheroo", "duck", "duck", "snoop", "duck"]), (c) => { progressSteps(enc(c).progress)[1]!.placed = 2; });
    const hand = enc(s).piles.hand.map((h) => h.uid);
    // Regression (2026-12-24): the card in his hand said the two change places here too.
    expect(see(s).hand[0]!.text).toBe("This turn, your energy (3) becomes 0 and your spend limit (0) stays 0. Once a turn.");
    const lost = play(noir, s, hand[0]!);
    expect([see(lost).energy, see(lost).spendLimit]).toEqual([0, 0]);
    // The key's step filled, the cuffs come off: two spends, as ever.
    const free = play(noir, edit(lost, (c) => { enc(c).player.energy = 3; }), hand[2]!);
    expect(see(free).spendLimit).toBe(2);
  });

  it("the cuffs come off with the key, and you pitch as you always do", () => {
    const s = edit(at(CASE, ["duck", "snoop", "duck", "duck", "duck"]), (c) => { progressSteps(enc(c).progress)[1]!.placed = 2; });
    const [duck, , next] = enc(s).piles.hand.map((h) => h.uid);
    const free = play(noir, s, duck!);
    expect(see(free).spendLimit).toBe(2);
    // The lead's player, 2026-12-22, on Hard: "the caption at the spend slots goes on saying 'Each card you play spends the
    // next'", and it cost 31 health.
    const short = (x: GameState) => (see(x).mech as unknown as { case: { says: { short: string } } }).case.says.short;
    expect([short(s), short(free)]).toEqual(["", "The cuffs are off"]);
    expect(steps(end(noir, free, [next!]))).toEqual([1, 2 + 1]);
  });
});

describe("Captain Royce", () => {
  const inHand = (s: GameState) => enc(s).piles.hand.filter((h) => s.run.deck[h.uid]!.card === "sign_it").map((h) => h.uid);
  const papers = (s: GameState) => Object.values(s.run.deck).filter((c) => c.card === "signed_statement");
  const three = () => { const s = at("captain_royce", DUCKS); return end(noir, end(noir, s, []), []); };

  const says = (s: GameState) => (see(s).mech as unknown as { case: Required<Pick<CaseView, "says">> }).case.says;
  const penWords = (s: GameState) => see(s).hand.find((c) => c.card === "sign_it")!.text;

  it("puts the pen in your hand on turn 1 and on the turns he shows the stick, and it is gone when the turn ends", () => {
    const s = at("captain_royce", DUCKS);
    const two = end(noir, s, []), four = end(noir, three(), []);
    expect([s, two, three(), four].map((x) => inHand(x).length)).toEqual([1, 0, 1, 0]);
    expect(papers(four).length).toBe(0);
    // Nobody is told to sign what he has not been handed.
    expect([s, two, three(), four].map((x) => says(x).short.startsWith("Sign It"))).toEqual([true, false, true, false]);
  });

  it("signed on turn 1, the relic that lies on his drawer is yours for one paper, and his blackjack still comes", () => {
    const s = at("captain_royce", DUCKS);
    const top = says(s).sign.relic!;
    const { name, rarity } = noir.content.relics[top as never]!;
    expect(["uncommon", "rare"]).toContain(rarity);
    // Named, read and shown before anybody signs, and the card says what it buys now.
    expect([says(s).line.includes(name), says(s).more!.startsWith(`${name}: `), penWords(s).startsWith(`The ${name} `)]).toEqual([true, true, true]);
    expect(says(at("captain_royce", DUCKS)).sign.relic).toBe(top);
    const signed = play(noir, s, inHand(s)[0]!);
    expect([signed.run.relics.filter((r) => !s.run.relics.includes(r)), papers(signed).length]).toEqual([[top], 1]);
    expect([says(signed).sign.relic, see(signed).enemies[0]!.intent?.text]).toEqual([undefined, see(s).enemies[0]!.intent?.text]);
    expect(end(noir, end(noir, signed, []), []).run.hp).toBeLessThan(s.run.hp);
  });

  it("not signed for, it goes back into the drawer: none on turn 3, when the paper holds back a blow", () => {
    const s = three();
    expect([says(s).sign.relic, penWords(s).startsWith("Captain Royce holds back one blow this turn.")]).toEqual([undefined, true]);
    expect(play(noir, s, inHand(s)[0]!).run.relics).toEqual(at("captain_royce", DUCKS).run.relics);
  });

  it("with no relics in the run nothing lies there, and he has no pen for you on turn 1", () => {
    const game = withNamedTuning(noir, "deal-judge-birdsall");
    const s = start(game, { case: "captain_royce", deck: DUCKS, hp: 70 });
    expect(inHand(s)).toEqual([]);
    expect(inHand(end(game, end(game, s, []), [])).length).toBe(1);
  });

  it("signed, he does not swing, and the paper asks one more at the last boss for as long as it is in the deck", () => {
    const s = three();
    const alone = edit(s, (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); });
    const signed = play(noir, alone, inHand(alone)[0]!);
    expect(end(noir, signed, []).run.hp).toBe(alone.run.hp);
    expect(papers(signed).map((c) => c.lifetime)).toEqual(["run"]);
    const last = noir.content.acts[2]!.boss.fallback;
    const asks = (deck: GameState["run"]["deck"]) => {
      const run = { ...signed.run, act: 3 as const, deck };
      return effectiveCase(noir, run, last, false).beats.flatMap((b) => b.steps).flatMap((x) => x.goals).reduce((n, g) => n + (g.goal === "symbols" ? g.count : 0), 0);
    };
    expect(asks(signed.run.deck) - asks(alone.run.deck)).toBe(1);
  });
});

describe("The Eleventh Day of the Dance", () => {
  const tune = (s: GameState) => (see(s).mech as unknown as { case: { now: { tune: string; next: [string, string] } } }).case.now;
  const danced = (deck: string[]) => at("the_eleventh_day_of_the_dance", deck);

  it("calls the two it showed, and all five symbols before one comes again", () => {
    let s = danced(DUCKS);
    const heard = [tune(s).tune];
    for (let t = 2; t <= 5; t++) {
      const { next } = tune(s);
      s = end(noir, { ...s, run: { ...s.run, hp: 70 } }, enc(s).piles.hand.slice(0, 2).map((h) => h.uid));
      expect(tune(s).tune).toBe(next[0]);
      expect(tune(s).next[0]).toBe(next[1]);
      heard.push(tune(s).tune);
    }
    expect(new Set(heard).size).toBe(5);
  });

  it("shows the called symbol twice on a card that has it", () => {
    for (const card of ["duck", "jab", "snoop", "case_file", "sweet_talk"]) {
      const s = danced(Array<string>(12).fill(card));
      const shown = (x: GameState) => see(x).hand[0]!.symbols.length;
      const own = noir.content.cards[card as never] as { symbols?: readonly string[] };
      const n = own.symbols!.length;
      expect(shown(s)).toBe(own.symbols!.includes(tune(s).tune) ? n + 1 : n);
    }
  });

  it("keeps the cards you do not use, all but Junk, and the ruler falls with each one you play or pitch", () => {
    const s = danced([...Array<string>(4).fill("duck"), "hangover"]);
    const two = end(noir, s, []);
    const ruler = (x: GameState) => Number(/^The Ruler (\d+)$/.exec(see(x).enemies[0]!.intent!.text)![1]);
    const good = (x: GameState) => enc(x).piles.hand.filter((h) => x.run.deck[h.uid]!.card === "duck").length;
    expect(good(two)).toBe(4);
    const less = play(noir, two, enc(two).piles.hand.find((h) => two.run.deck[h.uid]!.card === "duck")!.uid);
    expect(ruler(two) - ruler(less)).toBe(3);
  });
});

describe("Nobody Touches Him", () => {
  const CASE = "nobody_touches_him";
  // Duck shows a key, which both steps take; Sweet Talk shows lips, which only talking to her takes.
  const two = (deck = DUCKS) => end(noir, at(CASE, deck), []);
  const dog = (s: GameState) => see(s).enemies.find((e) => e.name === "Duchess")!;
  const hand = (s: GameState, card: string) => enc(s).piles.hand.filter((h) => s.run.deck[h.uid]!.card === card).map((h) => h.uid);

  it("shows what she does instead, and bites you only on a turn you pitch at him", () => {
    const s = two();
    expect(dog(s).intent!.second).toMatchObject({ name: "Bites You", when: "reach" });
    expect(end(noir, s, []).run.hp).toBe(70);
    const bitten = end(noir, s, hand(s, "duck").slice(0, 1));
    expect(bitten.run.hp).toBe(70 - 9);
    // She only guards him again until you next reach.
    expect([dog(bitten).intent!.name, dog(bitten).intent!.second?.name]).toEqual(["Guards Him", "Bites You"]);
  });

  it("lets you near once you have talked to her, and still bites a railroad man who reaches", () => {
    const talking = edit(two(["sweet_talk", ...DUCKS.slice(0, 4)]), (c) => { enc(c).progress.optional!.placed = 2; });
    const s = end(noir, talking, [hand(talking, "sweet_talk")[0]!], true);
    expect(dog(s).intent).toBeNull();
    const bull = (x: GameState) => enc(x).enemies.find((e) => e.enemy === "gate_bull")!.hp;
    const later = end(noir, end(noir, { ...s, run: { ...s.run, hp: 70 } }, hand(s, "duck").slice(0, 1)), []);
    expect(later.run.hp).toBe(70 - 12);
    expect(bull(later)).toBe(bull(s) - 9);
  });
});

describe("Box Forty-One", () => {
  const digging = (x: GameState) => see(x).enemies.map((e) => e.intent!.name);

  it("a digger you hit puts the shovel to you that turn, and nobody else does", () => {
    const two = end(noir, at("box_forty_one", Array<string>(12).fill("jab")), []);
    const hit = play(noir, two, enc(two).piles.hand[0]!.uid, enc(two).enemies[0]!.uid);
    expect(digging(two).slice(0, 2)).toEqual(["Earth on the Lid", "Earth on the Lid"]);
    expect(digging(hit).slice(0, 2)).toEqual(["The Shovel", "Earth on the Lid"]);
    expect(see(hit).incoming.total - see(two).incoming.total).toBe(9);
    // He goes back to his work the turn after.
    expect(digging(end(noir, hit, [])).slice(0, 2)).toEqual(["Earth on the Lid", "Earth on the Lid"]);
  });

  it("six shovelfuls, and the lid asks 2 more", () => {
    const asks = (x: GameState) => progressSteps(enc(x).progress).find((st) => st.key === "get_the_lid_up")!.def.goals.map((g) => (g.goal === "symbols" ? g.count : 0));
    let s = at("box_forty_one", DUCKS);
    const before = asks(s);
    for (let t = 1; t <= 4; t++) s = end(noir, { ...s, run: { ...s.run, hp: 70 } }, []);
    expect([before, asks(s)]).toEqual([[4], [6]]);
  });
});

describe("Ma Mulcahy's Table", () => {
  const supper = () => {
    const s = end(noir, end(noir, at("ma_mulcahys_table", Array<string>(12).fill("jab")), []), []);
    return edit(s, (c) => { for (const e of enc(c).enemies) { e.maxHp = 30; e.hp = 10; } });
  };
  const boys = (s: GameState) => enc(s).enemies.map((e) => [e.hp, e.statuses.grit ?? 0]);

  it("at supper nobody swings, and they mend 8 each", () => {
    const s = supper();
    expect(see(s).incoming.total).toBe(0);
    expect(boys(end(noir, s, []))).toEqual([[18, 0], [18, 0], [18, 0]]);
  });

  it("hit one at supper, and all three get up with 2 Grit and mend nothing", () => {
    const s = supper();
    const spoiled = play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[0]!.uid);
    expect(boys(end(noir, spoiled, []))).toEqual([[4, 2], [10, 2], [10, 2]]);
  });

  describe("on Hard they are at supper as you walk in, and hungry", () => {
    const walkIn = (difficulty: "regular" | "hard") => start(noir, { case: "ma_mulcahys_table", deck: Array<string>(12).fill("jab"), hp: 70, difficulty });
    const short = (s: GameState) => enc(s).enemies.map((e) => e.maxHp - e.hp);

    it("each 8 short of his health, and whole on Regular, where nobody has sat down yet", () => {
      const s = walkIn("hard");
      expect(short(s)).toEqual([8, 8, 8]);
      expect(see(s).enemies.map((e) => [e.intent?.name, e.justIn])).toEqual([["Supper", false], ["Supper", false], ["Supper", false]]);
      expect(short(walkIn("regular"))).toEqual([0, 0, 0]);
      expect(see(walkIn("regular")).enemies.every((e) => e.justIn)).toBe(true);
    });

    it("left alone on turn 1 they are whole on turn 2, and swing", () => {
      const s = end(noir, walkIn("hard"), []);
      expect([short(s), s.run.hp]).toEqual([[0, 0, 0], 70]);
      expect(see(s).incoming.total).toBeGreaterThan(0);
      expect(see(end(noir, s, [])).enemies.map((e) => e.intent?.name)).toEqual(["Supper", "Supper", "Supper"]);
    });

    it("hit one, and all three get up with 2 Grit, as short as they came", () => {
      const s = walkIn("hard");
      const spoiled = end(noir, play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[2]!.uid), []);
      expect([short(spoiled), enc(spoiled).enemies.map((e) => e.statuses.grit ?? 0), spoiled.run.hp]).toEqual([[8, 8, 14], [2, 2, 2], 70]);
    });
  });
});

describe("The Dolan Brothers", () => {
  const CASE = "the_dolan_brothers";
  const two = () => edit(end(noir, at(CASE, Array<string>(12).fill("jab")), []), (c) => { for (const e of enc(c).enemies) e.maxHp = e.hp = 40; });
  const hit = (s: GameState, who: number) => play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[who]!.uid);
  const grit = (s: GameState) => enc(s).enemies.map((e) => e.statuses.grit ?? 0);

  it("hit one and the other has 3 Grit there and then, once a turn; hit him too and he calms down", () => {
    const one = hit(two(), 0);
    expect(grit(one)).toEqual([0, 3]);
    expect(grit(hit(one, 0))).toEqual([0, 3]);
    expect(grit(hit(one, 1))).toEqual([0, 0]);
    // What he had by the end of a turn he keeps, and the next turn is its own.
    expect(grit(hit(end(noir, one, []), 0))).toEqual([0, 6]);
  });

  it("told what his brother said, he swings at his brother, Grit and all; the last one standing swings at you twice", () => {
    const told = edit(hit(two(), 0), (c) => { progressSteps(enc(c).progress).find((s) => s.key === "tell_roy")!.placed = 5; });
    const before = enc(told).enemies[0]!.hp;
    const s = edit(told, (c) => { const uid = enc(c).piles.hand[0]!.uid; c.run.deck[uid] = { ...c.run.deck[uid]!, card: "sweet_talk" as never }; });
    const after = end(noir, s, [enc(s).piles.hand[0]!.uid]);
    expect(enc(after).enemies[0]!.hp).toBe(before - 12);
    const alone = edit(after, (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); });
    expect(see(alone).incoming.total).toBe(18);
  });
});

describe("Fingers Farrow Wants Your Best", () => {
  const CASE = "fingers_farrow";
  // Haymaker costs 2; the rest cost 1.
  const deck = ["haymaker", ...Array<string>(11).fill("jab")];
  /** The fight with his handshake undone: what he had of yours is back in the deck. */
  const met = () => edit(at(CASE, deck), (c) => { const e = enc(c); e.piles.unseen.push(...(e.taken ?? []).map((t) => t.card)); delete e.taken; });
  /** The 2-cost card among five in the hand. */
  const holding = (s = met()) => setHand(s, [2, 1, 3, 4, 5]);
  const him = (s: GameState) => see(s).enemies.find((e) => e.name === "Fingers")!;
  const held = (s: GameState) => (him(s).holds ?? []).map((c) => c.name);
  const wants = (s: GameState) => (see(s).mech!["case"] as { now: { wants: { cards: number[] } } }).now.wants.cards[0];

  it("his handshake takes the dearest card of your first hand, before you play one", () => {
    const s = at(CASE, Array<string>(12).fill("haymaker"));
    // He sits the first turn out: what he shows is the next turn's, by when he has two more of them.
    expect([held(s), enc(s).piles.hand.length, him(s).justIn, him(s).intent?.text]).toEqual([["Haymaker"], 4, true, "Both Hands 11x2"]);
    expect(end(noir, end(noir, s, []), []).run.hp).toBe(70 - 22);
  });

  it("as your turn ends he takes the dearest card you did not use, says which, and hits 2 harder for it", () => {
    const s = holding();
    expect(wants(s)).toBe(1);
    const two = end(noir, s, []);
    expect(held(two)).toEqual(["Haymaker"]);
    // The one he has, and the one he takes if she stops here.
    expect(him(two).intent?.text).toBe("Both Hands 9x2");
    expect(end(noir, two, []).run.hp).toBe(70 - 18);
    // Pitched, it is out of his reach, and he takes the next.
    expect(held(end(noir, s, [1]))).toEqual(["Jab"]);
  });

  it("his pockets turned out, every card he holds comes to your hand, free, and stays there until it is used", () => {
    const s = edit(end(noir, end(noir, holding(), []), []), (c) => {
      for (const st of progressSteps(enc(c).progress)) { if (st.key === "which_car") st.filled = true; if (st.key === "his_pockets") st.placed = 3; }
      const uid = enc(c).piles.hand[0]!.uid;
      c.run.deck[uid] = { ...c.run.deck[uid]!, card: "snoop" as never };
    });
    expect(held(s)).toEqual(["Haymaker", "Jab"]);
    // The pitch goes in as the turn ends: he takes nothing that has just come back, and it is still there next turn.
    const after = end(noir, s, [enc(s).piles.hand[0]!.uid]);
    expect(see(after).hand.filter((h) => h.cost === 0).map((h) => h.name)).toEqual(["Haymaker", "Jab"]);
  });

  it("beaten, he drops them all; one card of the offer comes upgraded, if you had turned out his pockets", () => {
   const upgraded = (turnedOut: boolean): number => {
    let s = edit(holding(end(noir, holding(), [])), (c) => {
      for (const e of enc(c).enemies) e.hp = 1;
      if (turnedOut) for (const st of progressSteps(enc(c).progress)) { if (st.key === "which_car") st.filled = true; if (st.key === "his_pockets") st.placed = 4; }
    });
    if (turnedOut) s = edit(end(noir, s, []), (c) => { for (const e of enc(c).enemies) e.hp = 1; });
    const jab = enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === "jab")!.uid;
    const won = play(noir, s, jab, enc(s).enemies[0]!.uid);
    expect(won.run.lastEncounter?.way).toBe("cracked");
    const offers = (g: GameState) => (g.screen.screen === "reward" && g.screen.queue[0]?.choice === "card" ? g.screen.queue[0].options : []);
    let g = won;
    while (g.screen.screen === "reward" && offers(g).length === 0) g = act(noir, g, legalActions(noir, g)[0]!.action).state;
    return offers(g).filter((o) => o.tier > 0).length;
   };
   expect(upgraded(true)).toBeGreaterThan(upgraded(false));
  });
});

// Nobody comes in late at either, so a room with everybody down in it had nothing left but a hand of symbols.
describe("a hard case nobody comes in late to is over with its last man down", () => {
  it.each(["ma_mulcahys_table", "the_dolan_brothers"])("%s", (id) => {
    let s = edit(end(noir, at(id, Array<string>(12).fill("jab")), []), (c) => { enc(c).player.energy = 9; for (const e of enc(c).enemies) e.hp = 1; });
    while (s.screen.screen === "encounter" && enc(s).outcome === null && enc(s).enemies.length > 0) s = play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[0]!.uid);
    expect(s.run.lastEncounter?.way).toBe("cracked");
  });
});

/** One hand card's uid by the card's id. */
const uidOf = (s: GameState, card: string): number => enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
/** What the closed case put in his pocket, and whether a card is offered. */
const paid = (before: GameState, after: GameState) => ({
  way: after.run.lastEncounter?.way,
  gold: after.run.gold - before.run.gold,
  card: after.screen.screen === "reward" && after.screen.queue.some((q) => q.choice === "card"),
});
const within = (n: number, min: number, max: number) => {
  expect(n).toBeGreaterThanOrEqual(min);
  expect(n).toBeLessThanOrEqual(max);
};
/** Everybody called `enemy` with so much health. */
const at_ = (s: GameState, enemy: string, hp: number): GameState => edit(s, (c) => { for (const e of enc(c).enemies) if (e.enemy === enemy) e.hp = hp; });

describe("Down in the Third", () => {
  const deck = ["sweet_talk", ...Array<string>(11).fill("jab")];
  const three = () => end(noir, end(noir, at("down_in_the_third", deck), []), []);
  const hitHim = (s: GameState) => play(noir, s, uidOf(s, "jab"), enc(s).enemies.find((e) => e.enemy === "kid_donnelly")!.uid);

  it("he falls in round 3, open for it, and pays", () => {
    const s = three();
    expect(see(s).enemies[0]!.statuses).toMatchObject({ exposed: 1 });
    const down = hitHim(at_(s, "kid_donnelly", 9));
    const p = paid(s, down);
    expect([p.way, p.card]).toEqual(["cracked", false]);
    within(p.gold, 32, 42);
  });

  it("too early, or not at all, and two men come for you, the way out is through the lockers, and it pays little", () => {
    const early = hitHim(at_(at("down_in_the_third", deck), "kid_donnelly", 5));
    const late = end(noir, three(), []);
    for (const s of [early, late]) {
      expect(see(s).enemies.map((e) => e.name)).toEqual(["Mugger", "Goon"]);
      expect(see(s).beats[0]!.steps.map((x) => x.name)).toEqual(["Put him down in the third", "Out through the lockers"]);
      const closed = end(noir, edit(nearlyDone(s), (c) => { enc(c).player.energy = 3; }), [uidOf(s, "jab")]);
      within(paid(s, closed).gold, 10, 14);
      expect(closed.run.favors ?? []).toEqual([]);
    }
  });

  it("told to win it, he owes you one", () => {
    const s = setHand(nearlyDone(at("down_in_the_third", deck)), [1]);
    const won = end(noir, s, [1]);
    expect([paid(s, won), (won.run.favors ?? []).length > 0 || won.screen.screen === "reward"]).toEqual([{ way: "cracked", gold: 0, card: false }, true]);
  });
});

describe("Ring the Bell", () => {
  const CASE = "ring_the_bell";
  /** One Haymaker (15) with so much Grit. */
  const swing = (grit: number) => {
    const s = setHand(edit(at(CASE, ["haymaker", ...Array<string>(11).fill("jab")]), (c) => { (enc(c).player.statuses as Record<string, number>)["grit"] = grit; }), [1, 2]);
    return { s, after: play(noir, s, 1, enc(s).enemies[0]!.uid) };
  };

  it("a hit under 18 rings nothing, and 18 does", () => {
    expect(swing(0).after.screen.screen).toBe("encounter");
    const rung = swing(1);
    expect(paid(rung.s, rung.after)).toMatchObject({ way: "cracked", card: true });
    within(paid(rung.s, rung.after).gold, 12, 20);
  });

  it("a better blow, a better prize", () => {
    const twice = swing(4), top = swing(7);
    within(paid(twice.s, twice.after).gold, 32, 40);
    within(paid(top.s, top.after).gold, 32, 40);
    expect([twice.after.run.relics.length - twice.s.run.relics.length, top.after.run.relics.length - top.s.run.relics.length]).toEqual([0, 1]);
  });
});

describe("He Can't Talk With His Jaw Broke", () => {
  const start_ = () => at("he_cant_talk", Array<string>(12).fill("jab"));

  it("left on 8 health or less as your turn ends, he talks; on 1, for more", () => {
    const s = start_();
    expect(end(noir, at_(s, "skeets_marsh", 9), []).screen.screen).toBe("encounter");
    const talks = paid(s, end(noir, at_(s, "skeets_marsh", 8), []));
    expect([talks.way, talks.card]).toEqual(["cracked", true]);
    within(talks.gold, 12, 20);
    within(paid(s, end(noir, at_(s, "skeets_marsh", 1), [])).gold, 32, 40);
  });

  it("with a pal of his standing there he says nothing, however low he is", () => {
    const two = end(noir, start_(), []);
    expect(see(two).enemies.map((e) => e.name)).toEqual(["Skeets Marsh", "Goon"]);
    const heard = end(noir, at_(two, "skeets_marsh", 5), []);
    expect(heard.screen.screen).toBe("encounter");
    const alone = edit(at_(two, "skeets_marsh", 5), (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); });
    expect(end(noir, alone, []).run.lastEncounter?.way).toBe("cracked");
  });

  it("dropped, he says nothing: the step is to carry him out, and there is no card", () => {
    const s = at_(start_(), "skeets_marsh", 3);
    const cold = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    expect(see(cold).beats[0]!.steps.map((x) => x.name)).toEqual(["Carry him out of there"]);
    expect(see(cold).enemies.map((e) => e.name)).toEqual(["Goon"]);
    const out = paid(cold, end(noir, nearlyDone(cold), [uidOf(cold, "jab")]));
    expect([out.way, out.card]).toEqual(["cracked", false]);
  });

  // The line after the case gave his words however it had closed (2026-12-23).
  it("is told as he left it: his words when he talked, and none when he was carried out cold", () => {
    const told = (s: GameState) => tell(noirStory, { kind: "case", case: caseId("he_cant_talk"), way: "cracked" }, [], s.run.flags, 1, 3).scene?.lines.join(" ") ?? "";
    expect(told(end(noir, at_(start_(), "skeets_marsh", 8), []))).toContain("he says");
    const s = at_(start_(), "skeets_marsh", 3);
    const cold = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    expect(told(end(noir, nearlyDone(cold), [uidOf(cold, "jab")]))).toBe("");
  });
});

describe("Visiting Hours", () => {
  const ward = (s: GameState) => progressSteps(enc(s).progress).find((x) => x.key === "wake_the_ward")!.placed;
  /** `n` cards played, whatever they are, and the energy for them. */
  const loud = (s0: GameState, n: number): GameState => {
    let s = edit(s0, (c) => { enc(c).player.energy = 9; });
    for (let k = 0; k < n; k++) s = play(noir, s, enc(s).piles.hand[0]!.uid);
    return s;
  };
  const opens = () => at("visiting_hours", Array<string>(12).fill("case_file"));

  it("more cards in a turn than there are of them and they stand still", () => {
    let s = end(noir, opens(), []);
    const quiet = s;
    expect(see(s).incoming.total).toBe(14);
    // Two of them, then the third: three cards, and four.
    for (const need of [3, 4]) {
      const almost = loud(s, need - 1);
      expect(see(almost).incoming.total).toBeGreaterThan(0);
      const still = loud(almost, 1);
      expect(see(still).incoming.total).toBe(0);
      s = end(noir, still, []);
    }
    expect(s.run.hp).toBe(quiet.run.hp);
  });

  it("each card played is 1 on the ward, whatever it is, and a turn without one is none", () => {
    const s = opens();
    expect([ward(s), ward(loud(s, 1)), ward(loud(s, 3)), ward(end(noir, loud(s, 3), []))]).toEqual([0, 1, 3, 3]);
    expect(ward(end(noir, s, []))).toBe(0);
  });

  it("the fourteenth closes it in the middle of the turn", () => {
    const s = edit(opens(), (c) => { progressSteps(enc(c).progress).find((x) => x.key === "wake_the_ward")!.placed = 12; });
    const almost = loud(s, 1);
    expect(enc(almost).outcome).toBeNull();
    expect(loud(almost, 1).run.lastEncounter?.way).toBe("cracked");
  });

  it("the noise wakes the ward where he marked What Frankie saw to go first, too", () => {
    const s = act(noir, opens(), { t: "mech", id: "case", payload: "first:what_frankie_saw" }).state;
    const three = loud(s, 3);
    expect([ward(three), enc(three).progress.optional?.placed]).toEqual([3, 0]);
  });
});

describe("The Tin Derby", () => {
  const symbolsNow = (s: GameState) => see(s).beats[0]!.steps.map((x) => x.goals.map((g) => (g.goal === "symbols" ? `${g.accepts.join("")} ${g.count}` : g.goal))[0]!);

  it("deals the five symbols among the horses, one each, and not the same way every time", () => {
    const s = at("the_tin_derby", DUCKS);
    expect(symbolsNow(s).map((x) => x.split(" ")[1])).toEqual(["6", "7", "8", "9", "10"]);
    expect(symbolsNow(s).map((x) => x.split(" ")[0]).sort()).toEqual(["book", "boot", "key", "lens", "lips"]);
    const dealt = (n: number) => {
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run: initialRun(noir, { seed: seed(n), difficulty: "hard", forced: {}, flags: [] }), screen: { screen: "board" } };
      startEncounter({ game: noir, state, log: createLog(false) }, { caseId: caseId("the_tin_derby"), soured: false, street: null });
      return symbolsNow(state).join();
    };
    const deals = new Set([1, 2, 3, 4, 5].map(dealt));
    expect(deals.size).toBeGreaterThan(1);
  });

  it("the first one home pays its odds; cranked home, the favorite pays 8", () => {
    let s = at("the_tin_derby", DUCKS, 200);
    const start_ = s;
    while (s.screen.screen === "encounter") s = end(noir, s, []);
    expect(paid(start_, s)).toEqual({ way: "cracked", gold: 8, card: true });
    // Ducks show a key: that horse one length from home.
    const near = nearlyDone(at("the_tin_derby", DUCKS));
    const i = symbolsNow(near).findIndex((x) => x.startsWith("key"));
    expect(paid(near, end(noir, near, [enc(near).piles.hand[0]!.uid])).gold).toBe([8, 20, 30, 42, 60][i]);
  });
});

describe("The Back Room at Dunphy's", () => {
  it("the cards you keep are your hand: reach his number and win 8, miss it and pay 4", () => {
    const s = at("the_back_room_at_dunphys", DUCKS);
    // Five Ducks at 1 each against his 3, 4 and 5.
    const won = end(noir, s, []);
    expect(won.run.gold - s.run.gold).toBe(8);
    const lost = end(noir, setHand(s, [1]), []);
    expect(lost.run.gold - s.run.gold).toBe(-4);
    let g = won;
    for (let i = 0; i < 2; i++) g = end(noir, g, []);
    expect(paid(s, g)).toEqual({ way: "cracked", gold: 24, card: true });
  });

  it("with Silk down the table is over, and what is left is the drawer", () => {
    const s = edit(at("the_back_room_at_dunphys", Array<string>(12).fill("jab")), (c) => { enc(c).enemies[0]!.hp = 1; });
    const down = play(noir, s, enc(s).piles.hand[0]!.uid, enc(s).enemies[0]!.uid);
    expect(see(down).beats[0]!.steps.map((x) => x.name)).toEqual(["Open his cash drawer"]);
    expect(end(noir, down, []).run.gold).toBe(s.run.gold);
  });
});

describe("The Pot", () => {
  const JABS = Array<string>(12).fill("jab");
  const pot = (s: GameState) => see(s).paying!.now.gold;

  it("grows while they both roll, they hit harder for it, and the number over one just in is what he hits for", () => {
    const one = at("the_pot", JABS);
    expect([pot(one), see(one).enemies.map((e) => /\d+$/.exec(e.intent!.text)![0])]).toEqual([10, ["6", "6"]]);
    const two = end(noir, one, []);
    expect([pot(two), see(two).incoming.total]).toEqual([20, 12]);
    const three = end(noir, two, []);
    expect([three.run.hp, pot(three), see(three).incoming.total]).toEqual([58, 30, 14]);
  });

  it("pays what is in it, and with one of them down it stays as it is", () => {
    const s = end(noir, at_(at("the_pot", JABS), "nickels", 1), []);
    const down = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    const later = end(noir, end(noir, down, []), []);
    expect(pot(later)).toBe(20);
    const near = nearlyDone(later);
    expect(paid(near, end(noir, near, [uidOf(near, "jab")]))).toEqual({ way: "cracked", gold: 20, card: false });
  });

  it("his dice put 20 more in it at once", () => {
    const s = edit(end(noir, at("the_pot", ["snoop", ...DUCKS]), []), (c) => { enc(c).progress.optional!.placed = 2; });
    const drawn = setHand(s, [1]);
    const more = end(noir, drawn, [1], true);
    // 20 and his 20, and what they put in as the turn starts.
    expect(pot(more)).toBe(50);
  });
});

describe("The Man on the Flagpole", () => {
  const JABS = Array<string>(12).fill("jab");
  const swayed = (s: GameState) => (see(s).mech as unknown as { case: { now: { sway: number } } }).case.now.sway;

  it("every Attack is a Sway and so is each man on the saw, and each takes 4 off the bet", () => {
    const s = at("day_twenty", JABS);
    const hit = play(noir, s, uidOf(s, "jab"), enc(s).enemies[2]!.uid);
    expect([swayed(hit), see(hit).paying!.now.gold]).toEqual([1, 36]);
    const two = end(noir, end(noir, hit, []), []);
    expect([swayed(two), see(two).paying!.now.gold]).toEqual([3, 28]);
  });

  it("with 3 or less he owes you one, and with more it is what is left of the bet", () => {
    const close = (sway: number) => {
      const s = nearlyDone(edit(at("day_twenty", ["shot_of_rye", ...JABS]), (c) => { enc(c).mech = { case: { sway } }; for (const st of progressSteps(enc(c).progress)) if (st.key === "take_the_saw") st.filled = true; }));
      const done = end(noir, s, [uidOf(s, "shot_of_rye")]);
      return { ...paid(s, done), owes: done.run.favors?.length ?? 0 };
    };
    expect(close(3)).toEqual({ way: "cracked", gold: 28, card: false, owes: 1 });
    expect(close(7)).toEqual({ way: "cracked", gold: 12, card: false, owes: 0 });
  });

  it("at 10 he comes down and nobody pays", () => {
    const s = edit(at("day_twenty", JABS), (c) => { enc(c).mech = { case: { sway: 9 } }; });
    const down = play(noir, s, uidOf(s, "jab"), enc(s).enemies[2]!.uid);
    expect(paid(s, down)).toMatchObject({ gold: 0, card: false });
    expect(down.screen.screen).not.toBe("encounter");
  });
});

describe("Taken for a Ride", () => {
  const ready = (s: GameState) => edit(s, (c) => { enc(c).progress.optional!.placed = enc(c).progress.optional!.def.goal.count - 1; });
  const health = (s: GameState) => enc(s).enemies.map((e) => e.hp);

  it("the wheel is 18 to everyone, you too, less your Block, and asks 1 more the next time", () => {
    const s = ready(at("taken_for_a_ride", DUCKS));
    const behind = play(noir, s, uidOf(s, "duck"));
    const hit = end(noir, behind, [uidOf(behind, "duck")], true);
    expect([hit.run.hp, health(hit)]).toEqual([70 - 13, health(s).map((h) => h - 18)]);
    expect(see(hit).optional).toMatchObject({ filled: false });
    expect(enc(hit).progress.optional!.def.goal.count).toBe(enc(s).progress.optional!.def.goal.count + 1);
  });

  it("with the driver down the car hits something every turn, and the way out is the brake", () => {
    const s = at_(at("taken_for_a_ride", Array<string>(12).fill("jab")), "lester", 1);
    const down = play(noir, s, uidOf(s, "jab"), enc(s).enemies.find((e) => e.enemy === "lester")!.uid);
    expect(see(down).beats[0]!.steps.map((x) => x.name)).toEqual(["Get to the brake"]);
    expect(see(down).optional).toBeNull();
    const next = end(noir, down, []);
    expect([next.run.hp, health(next)]).toEqual([70 - 18, health(down).map((h) => h - 18)]);
  });

  it("grabbed with the symbol before the last word to the driver, it puts nothing on what he has left", () => {
    const s = edit(ready(at("taken_for_a_ride", Array<string>(12).fill("mark"))), (x) => {
      const p = enc(x).progress;
      p.beats[0]!.steps[0]!.placed = 4;
      p.optional!.placed = p.optional!.def.goal.count - 1;
      for (const e of enc(x).enemies) e.hp = 5;
    });
    const r = act(noir, s, { t: "endTurn", payload: spendPayload([cardUid(uidOf(s, "mark"))], false) });
    const talk = flat(r.events).flatMap((e) => ((e.e === "placed" || e.e === "stepFilled") && e.step === "talk_the_driver_round" ? [e.e] : []));
    expect([r.state.run.lastEncounter?.result, talk]).toEqual(["victory", ["stepFilled"]]);
  });

  it("and what the car does to you is in what the page says you lose", () => {
    const s = ready(at("taken_for_a_ride", DUCKS));
    const behind = play(noir, s, uidOf(s, "duck"));
    const grab = spendPayload([cardUid(uidOf(behind, "duck"))], true);
    expect(coming(endTurnPlan(noir, behind, grab)!)).toMatchObject({ total: 18, afterBlock: behind.run.hp - end(noir, behind, [uidOf(behind, "duck")], true).run.hp });
    const t = at_(at("taken_for_a_ride", Array<string>(12).fill("jab")), "lester", 1);
    const down = play(noir, t, uidOf(t, "jab"), enc(t).enemies.find((e) => e.enemy === "lester")!.uid);
    expect(coming(endTurnPlan(noir, down, spendPayload([], false))!).afterBlock).toBe(18);
  });

  // Regression (a first half hour, 2026-12-24): the wheel was believed to do 27 to an Exposed man, and nothing said before the press that he keeps 1.
  it("says before the press what it leaves each of them, Exposed or not", () => {
    const s = edit(ready(at("taken_for_a_ride", DUCKS)), (x) => { enc(x).enemies[0]!.statuses.exposed = 2; enc(x).enemies[0]!.hp = 19; });
    const plan = (cards: readonly CardUid[]) => endTurnPlan(noir, s, spendPayload(cards, true))!;
    const grab = cardUid(uidOf(s, "duck"));
    const after = enc(end(noir, s, [grab], true)).enemies;
    expect(plan([grab]).struck).toEqual(Object.fromEntries(after.map((e) => [e.uid, e.hp])));
    expect(plan([grab]).struck![enc(s).enemies[0]!.uid]).toBe(1);
    expect(plan([]).struck).toBeUndefined();
  });
});

describe("Mrs. Abernathy Goes In", () => {
  const JABS = Array<string>(12).fill("jab");
  const SWING = 8;
  const one = (s: GameState, id: string) => enc(s).enemies.find((e) => e.enemy === id);
  /** The second turn, when they have all taken their places. */
  const second = (deck = DUCKS) => end(noir, at("mrs_abernathy_goes_in", deck), []);
  const give = (s: GameState, id: string) => act(noir, s, { t: "answer", enemy: one(s, id)!.uid, card: enc(s).piles.hand[0]!.uid }).state;

  it("the hatchet is for you while you hold the glass, and for whoever you give it to", () => {
    const s = second();
    // Hers and Regan's, who swings at you with the glass in his hand too.
    expect(see(s).incoming.total).toBe(14 + SWING);
    const given = give(s, "stumpy_regan");
    expect(see(given).incoming.total).toBe(SWING);
    const after = end(noir, given, []);
    expect([after.run.hp, one(after, "stumpy_regan")!.hp]).toEqual([s.run.hp - SWING, one(s, "stumpy_regan")!.hp - 14]);
  });

  it("the doorman hands it back to you every turn, and with him gone it stays where you put it", () => {
    const back = end(noir, give(second(), "stumpy_regan"), []);
    expect(see(back).incoming.total).toBe(14 + SWING);
    const alone = edit(second(), (c) => { const e = enc(c) as { enemies: { enemy: string }[] }; e.enemies = e.enemies.filter((x) => x.enemy !== "the_doorman"); });
    const stays = end(noir, give(alone, "stumpy_regan"), []);
    // Regan's own swing is all that comes at you.
    expect(see(stays).incoming.total).toBe(SWING);
  });

  it("once you have hit her she comes at you, and she owes you nothing", () => {
    const s = second(JABS);
    expect(see(s).paying!.now.owes).toBe("Mrs. Abernathy");
    const hit = play(noir, s, uidOf(s, "jab"), one(s, "mrs_abernathy")!.uid);
    expect(see(hit).paying!.now.owes).toBeUndefined();
    expect(see(give(hit, "stumpy_regan")).incoming.total).toBe(14 + SWING);
  });

  it("a move the room gave a man, with nothing in it, is still his when the player's copy of the fight is dealt again", () => {
    const given = give(second(), "the_doorman");
    const keys = (x: GameState) => legalActions(noir, x).map((l) => l.key);
    for (let k = 1; k <= 5; k++) expect(keys(publicSample(noir, given, seed(k)))).toEqual(keys(given));
  });

  it("with both men down she goes home", () => {
    const s = edit(second(JABS), (c) => { const e = enc(c) as { enemies: { enemy: string; hp: number }[] }; e.enemies = e.enemies.filter((x) => x.enemy !== "the_doorman"); e.enemies.find((x) => x.enemy === "stumpy_regan")!.hp = 1; });
    const done = play(noir, s, uidOf(s, "jab"), one(s, "stumpy_regan")!.uid);
    expect(done.run.lastEncounter?.way).toBe("passed");
  });
});

describe("Five on the Stairs", () => {
  const JABS = Array<string>(12).fill("jab");
  const s = end(noir, at("five_on_the_stairs", JABS), []);
  const foes = (x: GameState) => enc(x).enemies.map((e) => e.hp);

  it("only the front man hits, 4 and 2 more for each man behind him, and only he can be hit", () => {
    expect(see(s).incoming.total).toBe(12);
    const reach = legalActions(noir, s).flatMap(({ action: a }) => (a.t === "play" && a.target !== null ? [a.target] : []));
    expect([...new Set(reach)]).toEqual([enc(s).enemies[0]!.uid]);
  });

  it("what is left of the hit that drops him lands on the next man, who steps up", () => {
    const near = edit(s, (c) => { enc(c).enemies[0]!.hp = 2; });
    const jab = uidOf(near, "jab");
    const down = play(noir, near, jab, enc(near).enemies[0]!.uid);
    const full = foes(near)[1]!;
    const landed = foes(play(noir, s, jab, enc(s).enemies[0]!.uid))[0]!;
    expect(foes(down)[0]).toBe(full - (foes(s)[0]! - landed - 2));
    expect(see(down).incoming.total).toBe(10);
  });
});

describe("Four Pieces of a Letter", () => {
  const s = end(noir, at("four_pieces_of_a_letter", DUCKS), []);

  it("has four Torn Pages in the deck for the fight alone, two books each", () => {
    const pages = (x: GameState) => Object.values(x.run.deck).filter((c) => c.card === "torn_page").length;
    expect(pages(s)).toBe(4);
    const closed = nearlyDone(edit(s, (c) => { const e = enc(c); const p = Object.entries(c.run.deck).find(([, x]) => x.card === "torn_page")!; for (const z of ["window", "unseen", "discard"] as const) e.piles[z] = e.piles[z].filter((u) => u !== Number(p[0])); if (!e.piles.hand.some((h) => h.uid === Number(p[0]))) e.piles.hand.push({ uid: Number(p[0]) as never, paired: false }); }));
    const page = enc(closed).piles.hand.find((h) => closed.run.deck[h.uid]!.card === "torn_page")!.uid;
    const done = end(noir, closed, [page]);
    expect(done.run.lastEncounter?.way).toBe("cracked");
    expect(pages(done)).toBe(0);
  });

  it("the janitor burns the card you can see on top of the draw pile", () => {
    const top = enc(s).piles.window;
    expect(top).toHaveLength(1);
    expect(enc(end(noir, s, [])).piles.exhausted).toContain(top[0]);
  });
});

describe("Mrs. Toth's Furniture", () => {
  const JABS = Array<string>(12).fill("jab");
  const second = (deck = DUCKS) => end(noir, at("mrs_toths_furniture", deck), []);
  const inside = (s: GameState) => (see(s).mech as unknown as { case: { now: { things: { name: string; inside: boolean }[] } } }).case.now.things.filter((t) => t.inside).map((t) => t.name);

  it("each cousin carries a thing out a turn, and what is left inside is the pay", () => {
    const s = second();
    expect([inside(s).length, see(s).paying!.now.says]).toEqual([6, "6 things inside"]);
    const out = end(noir, s, []);
    expect(inside(out)).toEqual(["Trunk", "Mattress", "His overcoat", "Sewing machine"]);
    expect(see(out).paying!.now).toMatchObject({ says: "4 things inside", card: true });
  });

  it("one you hit puts it down and swings instead", () => {
    const s = second(JABS);
    const hit = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    expect(see(hit).incoming.total - see(s).incoming.total).toBe(10);
    expect(inside(end(noir, hit, []))).toHaveLength(5);
  });

  it("the optional step carries the last one back in, and asks 1 more the next time", () => {
    const out = end(noir, second(), []);
    const back = end(noir, edit(out, (c) => { enc(c).progress.optional!.placed = 1; }), [enc(out).piles.hand[0]!.uid], true);
    // One back in, and then two more carried out.
    expect(inside(back)).toHaveLength(3);
    expect(see(back).optional).toMatchObject({ filled: false, size: 3 });
  });

  it("with the flat empty the movers go home", () => {
    let s = second();
    for (let i = 0; i < 3; i++) s = end(noir, s, []);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["marshal_odom"]);
    expect(see(s).paying!.now.says).toBe("An empty flat");
  });

  it("and with the marshal down there is nobody left to mind you: the case is over", () => {
    let s = edit(second(), (c) => { enc(c).enemies = enc(c).enemies.filter((e) => e.enemy !== "marshal_odom"); });
    for (let i = 0; i < 2; i++) s = end(noir, s, []);
    expect(inside(s)).toHaveLength(2);
    expect(end(noir, s, []).run.lastEncounter).toMatchObject({ result: "victory", way: "passed" });
  });
});

describe("the old cases, each with a line of its own (fights.md 6)", () => {
  const LONG = Array<string>(24).fill("duck");
  /** A lens and a key each. */
  const GUMSHOES = Array<string>(24).fill("gumshoe");
  const foes = (s: GameState) => enc(s).enemies.map((e) => e.cast ?? e.enemy);
  /** The step `key` filled, by one of the cards in hand that shows what it asks for. */
  const fill = (s: GameState, key: string): GameState =>
    end(noir, edit(s, (c) => { for (const st of progressSteps(enc(c).progress)) if (st.key === key) st.placed = st.def.goals.flatMap((g) => (g.goal === "symbols" ? [g.count - 1] : []))[0]!; }), [enc(s).piles.hand[0]!.uid]);

  it("Down in the Wine Cellar: each rat standing as the turn ends eats 1 of the candle, and once it is gone every rat bites twice", () => {
    const left = (s: GameState) => (see(s).mech as unknown as { case: { now: { left: { n: number } } } }).case.now.left.n;
    const s = at("wine_cellar", LONG, 200);
    expect(foes(s)).toEqual(["sewer_rat", "sewer_rat", "sewer_rat", "Haller's friend"]);
    const two = end(noir, s, []);
    expect([left(s), left(two)]).toEqual([6, 3]);
    const bites = (x: GameState) => see(x).enemies.filter((e) => e.enemy === "sewer_rat").map((e) => e.intent?.text);
    expect(bites(two).every((t) => !/x2/.test(t ?? ""))).toBe(true);
    const dark = end(noir, two, []);
    expect(left(dark)).toBe(0);
    expect(bites(dark).filter((t) => /Bite/.test(t ?? "")).every((t) => /x2/.test(t!))).toBe(true);
  });

  it("The Ashworth Study: the butler never swings, and a key keeps his hand off the bell; what Augie finds brings the driver", () => {
    const two = end(noir, at("ashworth_study", GUMSHOES), []);
    expect(foes(end(noir, two, []))).toEqual(["butler", "the gardener", "goon"]);
    expect(foes(fill(two, "search_the_study"))).toContain("the Ashworths' driver");
  });

  it("The Packard on Pier Nine: a turn that puts nothing on the crates takes 1 off them", () => {
    const inside = fill(at("the_gray_homburg", GUMSHOES, 200), "the_new_padlock");
    const some = edit(inside, (c) => { progressSteps(enc(c).progress).find((x) => x.key === "the_crates")!.placed = 2; });
    const on = (x: GameState) => progressSteps(enc(x).progress).find((y) => y.key === "the_crates")!.placed;
    // Put on it this turn it stays; left alone the next, it is 1 less.
    const kept = end(noir, some, []);
    expect([on(kept), on(end(noir, kept, []))]).toEqual([2, 1]);
  });

  it("No Name on the Tag: each Ragpicker put down fills 1 on the open step", () => {
    const s = edit(at("a_clean_pair_of_hands", ["jab", ...GUMSHOES]), (c) => { enc(c).enemies[0]!.hp = 1; });
    const down = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    expect(progressSteps(enc(down).progress).find((x) => x.key === "the_coat_lining")!.placed).toBe(1);
    // The screen says so of the last of them too: his sack closes the case by its steps.
    const last = edit(fill(at("a_clean_pair_of_hands", GUMSHOES), "the_coat_lining"), (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.slice(0, 1); progressSteps(enc(c).progress).find((x) => x.key === "who_he_was")!.placed = 4; });
    expect(see(last).ifCleared?.then).toBe("cracked");
  });

  it("No Name on the Tag: with every picker down and no name to him, it pays a little gold and no card, and nobody knows him", () => {
    const pays = (x: GameState) => { const { gold, card } = see(x).paying!.now; return { gold, card }; };
    const s = edit(at("a_clean_pair_of_hands", ["jab", ...GUMSHOES]), (c) => { const e = enc(c) as { enemies: { hp: number }[] }; e.enemies = e.enemies.slice(0, 1); e.enemies[0]!.hp = 1; for (const w of enc(c).waves) w.came = 1; });
    expect(see(s).ifCleared?.then).toBe("passed");
    expect(pays(s).card).toBe(false);
    const over = play(noir, s, uidOf(s, "jab"), enc(s).enemies[0]!.uid);
    expect(over.run.lastEncounter).toMatchObject({ way: "passed" });
    expect(over.run.flags).not.toContain(JOE_NAMED);
  });

  it("Night Court: nobody lays a hand on the Nightbird until June has told her story", () => {
    const s = at("night_court", ["jab", "jab", "jab", ...GUMSHOES]);
    const up = (x: GameState) => legalActions(noir, x).some(({ action: a }) => a.t === "play" && a.target === enc(x).enemies[0]!.uid);
    expect(up(s)).toBe(false);
    expect(see(s).enemies[0]!.traits?.map((t) => [t.name, t.says])).toEqual([["The sergeant is watching", "You can't hit her until you have filled “June's story”."]]);
    const told = edit(s, (c) => { for (const st of progressSteps(enc(c).progress)) if (st.key === "junes_story") { st.placed = 9; st.filled = true; } });
    expect([up(told), see(told).enemies[0]!.traits ?? []]).toEqual([true, []]);
  });

  it("The Shell Game: his take is the pay, 6 less every turn", () => {
    const s = at("shell_game_act1", LONG);
    expect(foes(s)).toEqual(["the shell man", "the muscle", "the beat cop"]);
    expect([see(s).paying?.now.gold, see(end(noir, s, [])).paying?.now.gold]).toEqual([36, 30]);
  });

  it("A Truck Off Pier Nine: the water costs 4 more every turn, and a symbol no step takes is a bottle, until there are no more", () => {
    const CASE = "a_truck_off_pier_nine_act1";
    const two = end(noir, at(CASE, LONG), []);
    const three = end(noir, two, []);
    expect([see(two).incoming.total, see(three).incoming.total, see(end(noir, three, [])).incoming.total]).toEqual([8, 12, 16]);
    // Lips: the cab door asks for a boot or a key.
    const s = at(CASE, Array<string>(40).fill("sweet_talk"));
    const fished = (from: GameState) => end(noir, from, enc(from).piles.hand.slice(0, 2).map((x) => x.uid)).run.gold - from.run.gold;
    expect(fished(s)).toBe(6);
    expect(fished(edit(s, (c) => { enc(c).mech = { ...enc(c).mech, case: { out: 7 } }; }))).toBe(3);
  });

  it("Rats in the Coal Cellar: each bites for as many rats as there are, so one put down takes a bite off all of them", () => {
    const two = hold(end(noir, at("rats_in_the_coal_cellar_act1", ["jab", ...LONG]), []), ["jab"]);
    const bites = (s: GameState) => see(s).enemies.filter((e) => e.name.startsWith("Sewer Rat")).map((e) => e.intent?.text);
    expect(bites(two)).toEqual(["Bite 4", "Bite 4", "Bite 4", "Bite 4"]);
    expect(bites(play(noir, two, uidOf(two, "jab"), enc(two).enemies[0]!.uid))).toEqual(["Bite 3", "Bite 3", "Bite 3"]);
  });

  it("The Paddy Wagon: 8 gold stops a bull's swing", () => {
    const three = end(noir, end(noir, at("the_paddy_wagon_act1", LONG), []), []);
    const bull = see(three).enemies.find((e) => e.enemy === "bull_on_the_take")!;
    expect(bull.answer).toMatchObject({ gold: 8 });
  });

  it("Dips on the Trolley: what you don't block costs 2 gold a point, and health when that is gone", () => {
    const two = end(noir, at("dips_on_the_trolley_act1", LONG), []);
    const due = see(two).incoming.total;
    expect(due).toBeGreaterThan(0);
    const purse = (gold: number) => { const s = edit(two, (c) => { c.run.gold = gold; }); const after = end(noir, s, []); return [s.run.hp - after.run.hp, s.run.gold - after.run.gold]; };
    expect(purse(100)).toEqual([0, 2 * due]);
    expect(purse(5)).toEqual([due - 3, 5]);
    // And END TURN says both before it is pressed. Regression (2026-12-24): the page's coin said the points, half of what went.
    const said = (gold: number) => { const { incoming } = see(edit(two, (c) => { c.run.gold = gold; })); return [incoming.afterBlock, incoming.gold]; };
    expect([said(100), said(5)]).toEqual([[0, 2 * due], [due - 3, 5]]);
  });

  it("Twelve Dollars and a Watch: each hit of the Peacoat's that draws blood gives him 1 Grit", () => {
    let s = at("twelve_dollars_and_a_watch", LONG, 300);
    const he = () => enc(s).enemies.find((e) => e.enemy === "peacoat");
    for (let t = 0; t < 6 && (he()?.statuses.grit ?? 0) === 0; t++) s = end(noir, s, []);
    expect(he()!.statuses.grit).toBe(2);
  });

  it("The School on Cable Street: the Professor takes half while one of his boys is standing", () => {
    let s = at("the_school_on_cable_street", Array<string>(24).fill("jab"), 300);
    for (let t = 0; t < 4 && !foes(s).includes("professor"); t++) s = end(noir, s, []);
    const he = (x: GameState) => enc(x).enemies.find((e) => e.enemy === "professor")!;
    const hit = (x: GameState) => { const bare = edit(x, (c) => { he(c).block = 0; }); return he(bare).hp - he(play(noir, bare, enc(bare).piles.hand[0]!.uid, he(bare).uid)).hp; };
    const alone = edit(s, (c) => { const e = enc(c) as { enemies: { enemy: string }[] }; e.enemies = e.enemies.filter((x) => x.enemy === "professor"); });
    expect(hit(s)).toBe(Math.ceil(hit(alone) / 2));
  });

  it("Big Sal: he counts his money only on a turn he is not hit", () => {
    let s = at("big_sals_back_office", Array<string>(24).fill("jab"), 300);
    const he = (x: GameState) => see(x).enemies.find((e) => e.enemy === "big_sal");
    for (let t = 0; t < 8 && !/Count the Money/.test(he(s)?.intent?.text ?? ""); t++) s = end(noir, s, []);
    expect(he(s)!.intent!.text).toMatch(/10 Block and 4 Grit/);
    expect(he(play(noir, s, enc(s).piles.hand[0]!.uid, he(s)!.uid))!.intent!.text).toMatch(/Shakedown/);
  });
});

/** The hand made these cards, each a different one of the deck's. */
const hold = (s: GameState, cards: string[]): GameState => {
  const left = Object.values(s.run.deck).map((c) => [c.uid, c.card] as const);
  return setHand(s, cards.map((card) => left.splice(left.findIndex((x) => x[1] === card), 1)[0]![0]));
};

describe("Coffee in the Jungle", () => {
  const CASE = "coffee_in_the_jungle_act1";
  const [NEW_MAN, KID, PARTNER, STIFF] = [0, 1, 2, 3];
  /** Turn 2, the first the men can be spoken to, with this in hand. */
  const second = (hand: string[]) => hold(end(noir, at(CASE, ["sweet_talk", "sweet_talk", "jab", "case_file", ...DUCKS]), []), hand);
  const foe = (s: GameState, name: string) => see(s).enemies.find((e) => e.name === name);
  const pour = (s: GameState, name: string) => act(noir, s, { t: "answer", enemy: foe(s, name)!.uid, card: enc(s).piles.hand[0]!.uid }).state;
  const gritOf = (s: GameState) => enc(s).enemies[NEW_MAN]!.statuses["grit" as never] ?? 0;

  it("the new man passes you his bottle before your second turn, and nobody has hurt you", () => {
    const s = end(noir, at(CASE, DUCKS), []);
    expect(s.run.hp).toBe(70);
    expect(enc(s).piles.hand.map((h) => s.run.deck[h.uid]?.card)).toContain("sneaky_pete");
  });

  it("a lips sits a man down for good, and gives the new man Grit", () => {
    const s = second(["sweet_talk", "sweet_talk"]);
    const was = gritOf(s);
    const one = pour(s, "The Bindle Stiff");
    expect(foe(one, "The Bindle Stiff")).toBeUndefined();
    expect(gritOf(one) - was).toBe(3);
    expect(one.run.hp).toBe(s.run.hp);
  });

  it("one you have hit wants none of it, that turn or later", () => {
    let s = second(["jab", "sweet_talk"]);
    s = play(noir, s, uidOf(s, "jab"), enc(s).enemies[KID]!.uid);
    expect(foe(s, "The Road Kid")!.intent).toMatchObject({ text: "Jostle 12" });
    expect(foe(s, "The Road Kid")!.answer ?? null).toBeNull();
    const next = end(noir, edit(s, (c) => { c.run.hp = 60; }), []);
    expect(foe(next, "The Road Kid")!.answer ?? null).toBeNull();
    expect(foe(next, "The Partner")!.answer).toMatchObject({ symbol: "lips" });
  });

  it("with all three sitting the new man comes clean, and what he says fills the step", () => {
    const s = edit(second(["sweet_talk"]), (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.filter((_, i) => i !== KID && i !== PARTNER); });
    const alone = pour(s, "The Bindle Stiff");
    expect(STIFF).toBe(3);
    expect(foe(alone, "The New Man")!.intent!.text).toContain("Comes Clean");
    expect(see(alone).incoming.total).toBe(0);
    const told = end(noir, alone, []);
    expect(progressSteps(enc(told).progress).map((x) => x.filled)).toEqual([true, false]);
    expect(end(noir, told, []).run.lastEncounter?.way).toBe("cracked");
  });

  // Regression (a player, 2026-12-23): the receipt said "Closed with your fists: 1".
  it("a cup for the last man there closes the case, and not with your fists", () => {
    const s = edit(second(["sweet_talk"]), (c) => { const e = enc(c) as { enemies: unknown[] }; e.enemies = e.enemies.filter((_, i) => i === STIFF); });
    const { lastEncounter, byFists } = pour(s, "The Bindle Stiff").run;
    expect([lastEncounter?.result, lastEncounter?.way, byFists]).toEqual(["victory", "passed", undefined]);
  });

  it("the new man put down, his bindle is yours", () => {
    const s = edit(second(["jab", "case_file", "sweet_talk"]), (c) => { enc(c).enemies[NEW_MAN]!.hp = 1; progressSteps(enc(c).progress)[0]!.placed = 3; });
    const down = play(noir, s, uidOf(s, "jab"), enc(s).enemies[NEW_MAN]!.uid);
    const after = end(noir, down, [uidOf(down, "case_file"), uidOf(down, "sweet_talk")]);
    expect(after.run.lastEncounter?.way).toBe("cracked");
  });
});

describe("Chalk on the Water Tower", () => {
  const drink = (s: GameState) => act(noir, s, { t: "mech", id: "case", payload: "buy:the_mark_by_matchlight" } as never).state;
  const tower = () => edit(at("chalk_on_the_water_tower", ["case_file", ...DUCKS]), (c) => { c.run.gold = 60; });
  const goons = (s: GameState) => see(s).enemies.filter((e) => e.name === "Goon").length;

  it("a drink a turn buys the brakeman's memory, and his song brings one more man", () => {
    const s = drink(tower());
    expect([s.run.gold, see(s).beats[0]!.steps[0]!.placed]).toEqual([54, 1]);
    expect(goons(s)).toBe(2);
    expect(legalActions(noir, s).some((a) => a.action.t === "mech")).toBe(false);
    const two = drink(end(noir, s, []));
    expect(see(two).beats[0]!.steps[0]!.placed).toBe(2);
    expect(goons(two)).toBe(3);
    // The yard has no more than three to send.
    expect(goons(drink(end(noir, two, [])))).toBe(3);
  });
});

describe("Smoke Over Tar Street", () => {
  // Regression (2026-12-24, a first player: "Each turn you draw 1 card fewer", and 4 cards were followed by 3): the sign
  // says how many it took of this turn's draw, and the sentence that it takes one more each turn.
  it("the smoke's sign says how many cards it took this turn, whatever else is drawn, and nothing once it is out", () => {
    let s = at("smoke_over_tar_street", Array<string>(30).fill("peephole"));
    const sign = () => { const says = (see(s).mech!["case"] as unknown as CaseView).says!; return [says.sign.off === true ? "off" : says.sign.n, says.short]; };
    const drawn = [sign()];
    for (let i = 0; i < 3; i++) { s = end(noir, edit(s, (c) => { c.run.hp = 70; }), []); drawn.push([...sign(), enc(s).piles.hand.length]); }
    expect(drawn).toEqual([
      ["\u22121", "1 card fewer this turn"],
      ["\u22122", "2 cards fewer this turn", 3],
      ["\u22123", "3 cards fewer this turn", 2],
      ["\u22123", "3 cards fewer this turn", 2],
    ]);
    s = end(noir, nearlyDone(s), enc(s).piles.hand.slice(0, 2).map((x) => x.uid));
    expect(sign()).toEqual(["off", "The smoke is out"]);
  });

  // Regression (2026-12-24, the same): Gumshoe could not be played for its Block with nobody in the room.
  it("a card that gives you Block is played for it with nobody to hit, and one that only hits is not", () => {
    const s = setHand(at("smoke_over_tar_street", ["gumshoe", "jab", "bad_alibi", ...Array<string>(9).fill("duck")]), [1, 2, 3, 4]);
    const plays = legalActions(noir, s).flatMap((l) => (l.action.t === "play" ? [[l.action.card, l.action.target]] : []));
    expect(plays).toEqual([[1, null], [3, null], [4, null]]);
    expect(see(s).hand.map((h) => h.why === null)).toEqual([true, false, true, true]);
    const t = play(noir, s, 1);
    expect([enc(t).player.block, enc(t).player.energy, enc(t).piles.discard]).toEqual([4, enc(s).player.energy - 1, [1]]);
    // What it does to somebody it does to nobody: Bad Alibi draws its card, and that is all.
    expect(enc(play(noir, s, 3)).piles.hand).toHaveLength(4);
  });

  it("each turn the smoke takes one more card off your draw, and leaves you two, until her door is open", () => {
    let s = at("smoke_over_tar_street", Array<string>(30).fill("peephole"));
    const hands = [enc(s).piles.hand.length];
    const on = () => { s = end(noir, edit(s, (c) => { c.run.hp = 70; }), []); hands.push(enc(s).piles.hand.length); };
    for (let i = 0; i < 3; i++) on();
    expect(hands).toEqual([4, 3, 2, 2]);
    // The door let go: the smoke is out of it, and you draw all you ever did. The fire comes at you instead.
    s = end(noir, nearlyDone(s), enc(s).piles.hand.slice(0, 2).map((x) => x.uid));
    expect(see(s).beats.map((b) => b.steps[0]!.filled)).toEqual([true, true, false]);
    expect([enc(s).piles.hand.length, see(s).incoming.total]).toEqual([5, 8]);
  });
});
