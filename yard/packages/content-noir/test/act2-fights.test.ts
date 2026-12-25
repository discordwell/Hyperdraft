// Act 2's fights (fights.md, section 4; mechanics case/rooms/act2/): each room that once did something else than it said, or
// could not be got out of, played by the real rules. `noir/opens` plays every case, `noir/strikes` reads every sign's blow.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, endTurnPlan, spendPayload } from "@yard/core";
import type { CaseView } from "@yard/mechanics";
import { noir as shipped } from "../src/index.ts";
import { act, edit, enc, end, noir, play, see, start } from "./verify/helpers.ts";

const of = (card: string, n = 14): string[] => Array<string>(n).fill(card);
const at = (id: string, deck: string[], more: { relics?: string[]; difficulty?: "hard" | "regular"; hp?: number } = {}): GameState =>
  edit(start(noir, { case: id, deck, ...more }), (x) => { if (more.hp !== undefined) x.run.maxHp = more.hp; });
const caseSays = (s: GameState) => (see(s).mech!["case"] as unknown as CaseView).says!;
const man = (s: GameState, enemy: string) => enc(s).enemies.find((e) => e.enemy === enemy)!;
const weak = (s: GameState, enemy: string): GameState => edit(s, (x) => void (man(x, enemy).hp = 1));
/** The first cards of your hand with these names. */
const uids = (s: GameState, ...cards: string[]): number[] => {
  const hand = see(s).hand.map((h) => ({ card: h.card as string, uid: h.uid as number }));
  return cards.map((c) => hand.splice(hand.findIndex((h) => h.card === c), 1)[0]!.uid);
};
const pitch = (s: GameState, ...cards: string[]): GameState => end(noir, s, uids(s, ...cards));
const filled = (s: GameState): number => enc(s).progress.beats.flatMap((b) => b.steps).filter((x) => x.filled).length;

describe("what a room of Act 2 showed and did not do", () => {
  // Regression (2026-12-24): Sucker Punch+ said 3 damage 3 times over him, and landed 4, 1 and 1.
  it("Soldier Dace: a card that hits him again and again says each hit as he feels it, and as it lands on anybody else", () => {
    const s = edit(at("soldier_dace", ["sucker_punch", ...of("jab")]), (x) => { (x.run.deck[cardUid(1)] as { tier: number }).tier = 1; });
    /** What the card says it deals to this one, all its hits together, and what it takes off him. */
    const both = (x: GameState, foe: number): number[] => {
      const c = see(x).hand.find((h) => h.uid === cardUid(1))!, says = c.against?.find((a) => a.target === foe)?.text ?? c.text;
      const listed = /: ([\d, and]+)\.$/.exec(says)?.[1]!.match(/\d+/g)!.map(Number), each = /deal (\d+) damage, (\d+) times/.exec(says);
      const at = (y: GameState) => enc(y).enemies.find((e) => e.uid === foe)!.hp;
      return [listed?.reduce((a, b) => a + b, 0) ?? Number(each![1]) * Number(each![2]), at(x) - at(play(noir, x, 1, foe))];
    };
    const [him, other, again] = [both(s, 1), both(s, 2), both(play(noir, s, 2, 1), 1)];
    for (const [says, takes] of [him, other, again]) expect(says).toBe(takes);
    expect(him[1]).toBeLessThan(other[1]!);
    expect(again[1]).toBeLessThan(him[1]!);
  });

  // Regression (2026-12-24): the next man, on whom the light then comes to rest, still showed his swing, and made none.
  it("The Breakwater Light: shows the man it will be on stopped, where a Habit of yours fells the one it is on as the turn ends", () => {
    const first = at("the_breakwater_light", ["last_man_standing", ...of("jab")]);
    const three = end(noir, end(noir, play(noir, first, uids(first, "last_man_standing")[0]!)));
    const s = edit(weak(three, "breakwater_torpedo"), (x) => { x.run.hp = x.run.maxHp; enc(x).player.block = 5; });
    expect(see(s).enemies.map((e) => e.intent?.hesitate)).toEqual([false, true, true, false]);
    expect(s.run.hp - end(noir, s).run.hp).toBe(see(s).incoming.lost);
  });

  // Regression (a player, 2026-12-24): what The Old One-Two spends in the middle of a turn went unheard.
  it("The Wire Chief: hears a card spent in the middle of the turn too", () => {
    const s = at("the_wire_chief", of("the_old_one_two"), { hp: 999 });
    const [card, beside] = see(s).hand;
    const said = act(noir, play(noir, s, card!.uid, enc(s).enemies[0]!.uid), { t: "chooseCard", card: beside!.uid }).state;
    expect(see(end(noir, said)).hand.every((h) => h.struck?.length === 1)).toBe(true);
  });

  describe("Crates Off the Molly B.", () => {
    // Regression (a player, 2026-12-24): the sign over an Exposed man said 12, and he lost 18.
    it.each([["Exposed", 2, 0], ["behind Block", 0, 5], ["Exposed behind Block", 1, 7]] as const)("says over a man what he will lose: %s", (_, exposed, block) => {
      const s = edit(at("crates_off_the_molly_b", of("jab")), (x) => { const he = enc(x).enemies[0]!; (he.statuses as { exposed: number }).exposed = exposed; he.block = block; });
      const he = see(s).enemies[0]!, lost = he.hp - see(end(noir, s)).enemies[0]!.hp;
      expect([he.traits!.find((t) => t.id === "under_the_hook")!.n, caseSays(s).sign.n]).toEqual([lost, lost]);
    });

    // Regression (a player, 2026-12-23): "The hook is over you" stood by a pitch that closed the case, and the crate fell on a Torpedo.
    it("says in the plan whom this pitch's crate comes down on, a step it fills counted", () => {
      const s = edit(at("crates_off_the_molly_b", of("jab")), (x) => { const st = enc(x).progress.beats[0]!.steps[0]!; st.placed = st.def.goals.find((g) => g.goal === "symbols")!.count - 1; });
      const over = (cards: number[]) => endTurnPlan(noir, s, spendPayload(cards as never, false))!.mech!.find((e) => e.ev === "crate")!.about;
      const [first, second] = see(s).enemies;
      expect(over([])).toMatchObject({ foe: first!.uid });
      expect(over(uids(s, "jab"))).toMatchObject({ foe: second!.uid, own: { now: { sign: { who: second!.uid } } } });
    });
  });

  // Regression (a player, 2026-12-23): what a room's rule does stood by END TURN on turns it did nothing.
  it("The Mayor's Special: the sign is struck out with nobody left to clap", () => {
    const s = at("the_mayors_special", of("jab"));
    const alone = edit(s, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => !["bandsman", "committee_lady", "well_wisher"].includes(e.enemy)); });
    expect([caseSays(s).sign.off, caseSays(alone).sign.off]).toEqual([undefined, true]);
  });

  // A Stool Pigeon filled 6 and had the door open on turn 1 (played 2026-12-23). Regression (2026-12-24): the card said 6 all
  // the same, and 6 again with the knock made.
  it("Knock Three Times: a card that fills is the turn's one knock, however much it fills, and says so", () => {
    const s = at("knock_three_times", of("stool_pigeon"));
    const knock = (x: GameState): GameState => play(noir, x, uids(x, "stool_pigeon")[0]!);
    const says = (x: GameState): string => see(x).hand[0]!.text;
    const one = knock(s), next = end(noir, one);
    expect([filled(one), filled(knock(one)), filled(pitch(one, "stool_pigeon")), filled(knock(next))]).toEqual([1, 1, 1, 2]);
    expect([says(s), says(one)]).toEqual([expect.stringContaining("Fill 1."), expect.stringContaining("Fill 0.")]);
  });

  // Regression (2026-12-25): on Hard the lines of the last turn rang for nothing.
  it.each(["regular", "hard"] as const)("The Night Exchange: a line left ringing hits you by the number its rule says, those of the last turn too (%s)", (difficulty) => {
    let s = end(noir, at("the_night_exchange", of("snoop", 20), { difficulty, hp: 900 }));
    const each = Number(/hits you for (\d+)/.exec(caseSays(s).line!)![1]);
    const rings = (x: GameState): number => see(x).incoming.total / each;
    expect(rings(s)).toBeGreaterThan(0);
    for (let turn = 2; turn < 6 && s.screen.screen === "encounter"; turn++) {
      const s0 = edit(s, (x) => { x.run.hp = 500; }), n = rings(s0);
      s = end(noir, s0);
      const heals = s.screen.screen === "encounter" ? 0 : noir.content.economy.healAfterCase[difficulty];
      expect(500 + heals - s.run.hp).toBe(n * each);
    }
    expect(s.run.lastEncounter).not.toBeNull();
  });

  describe("Dutch Albrecht's Funeral", () => {
    const s = at("dutch_albrechts_funeral", of("jab"));
    const cut = (x: GameState, hp: number): GameState => edit(x, (y) => void (enc(y).enemies[0]!.hp = hp));

    // Regression (played on Hard, 2026-12-24): with him dead the sign still said that he has to say it twice more.
    it("nobody minds a hit on Cousin Otto, and nobody says anything once he is down", () => {
      const otto = man(s, "cousin_otto").uid as number;
      let t = play(noir, weak(s, "cousin_otto"), uids(s, "jab")[0]!, otto);
      for (let i = 0; i < 4; i++) t = end(noir, edit(t, (x) => { x.run.hp = x.run.maxHp; }));
      expect(enc(t).enemies.slice(0, 4).map((e) => e.intent!.action)).toEqual(Array(4).fill("mourns"));
      expect(caseSays(t).sign).toMatchObject({ off: true });
    });

    // Regression (played on Hard, 2026-12-24): one card dropped a man who was bleeding, as his sign asked, and they all came.
    it("tells a man's own sign what one card does only while he is unhurt", () => {
      const says = (x: GameState): string => see(x).enemies[0]!.traits!.find((t) => t.id === "wont_go_first")!.says;
      expect([says(s).includes("one card"), says(cut(s, 5)).includes("one card")]).toEqual([true, false]);
    });
  });

  // Regression (2026-12-23): on Hard the Torpedo of turn 2 swung at once, before anybody had an answer in hand; and with the last
  // men in on turn 3 a hall with nobody down yet swung for 90 that turn, and ended a run.
  it("The Last Rally: the squad comes one at a time, and the Torpedo loads before he shoots", () => {
    const next = (s: GameState): GameState => end(shipped, edit(s, (x) => { x.run.hp = x.run.maxHp = 500; }));
    const shown = (s: GameState): string[] => enc(s).enemies.slice(3).map((e) => `${e.enemy} ${e.intent!.action}`);
    const two = next(start(shipped, { case: "union_hall_the_last_rally", deck: of("jab", 20), difficulty: "hard", flags: ["strike_broken", "special_police"] })), three = next(two);
    expect(shown(two)[0]).toBe("torpedo reload");
    expect(shown(three).filter((x) => x.startsWith("torpedo"))).toHaveLength(1);
    expect(shown(next(three)).some((x) => x.startsWith("goon"))).toBe(true);
    // A second one comes only once the first is down.
    expect(shown(next(edit(two, (x) => { enc(x).enemies = enc(x).enemies.filter((e) => e.enemy !== "torpedo"); })))).toContain("torpedo spray");
  });
});

describe("a way out of every room of Act 2", () => {
  // The test players stood here for 750 turns with a deck that could never pitch enough at once (2026-12-22).
  it("The Old Man's Last Box: opens for any deck in the end", () => {
    let s = at("the_old_mans_last_box", of("snoop"), { hp: 999 });
    for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) s = pitch(edit(s, (y) => void (y.run.hp = 70)), "snoop");
    expect(s.screen.screen).not.toBe("encounter");
  });

  it.each(["air", "air_to_the_strongroom"])("Air (%s): runs out for whoever stays down with nobody left there, and pays only for what he saw", (dive) => {
    const wait = (done: boolean): GameState => {
      // Dark glasses give 1 energy a turn, and he comes up all the same.
      let s = edit(at(dive, of("duck", 20), { relics: ["smoked_glasses"] }), (x) => { enc(x).enemies = []; enc(x).waves = []; (enc(x).progress.beats[0]!.steps[0] as { filled: boolean }).filled = done; });
      while (s.screen.screen === "encounter" && enc(s).turn < 40) s = end(noir, s);
      return s;
    };
    const [saw, not] = [wait(true), wait(false)];
    expect([saw.run.lastEncounter?.result, saw.run.gold > 99, not.run.lastEncounter?.way]).toEqual(["victory", true, "unpaid"]);
  });

  // 2026-12-22: it was won and paid before its first turn, with nobody here and nobody to come.
  it("The Long Drift: is still to be done where something you carry keeps everybody away", () => {
    let s = at("the_long_drift", of("cross_reference", 20), { relics: ["a_quiet_week"] });
    expect(enc(s).turn).toBe(1);
    for (let i = 0; i < 12 && s.screen.screen === "encounter"; i++) s = pitch(s, "cross_reference", "cross_reference");
    expect(s.run.lastEncounter?.way).toBe("cracked");
  });

  it("Coyle's Furnace: brings Coyle where something you carry keeps new men away, for he is a step of it", () => {
    let s = at("the_deacons_furnace", of("jab"), { relics: ["a_quiet_week"], hp: 999 });
    const here = () => enc(s).enemies.some((e) => e.enemy.includes("coyle"));
    for (let i = 0; i < 6 && !here(); i++) s = end(noir, edit(s, (x) => { x.run.hp = 999; }));
    expect(here()).toBe(true);
  });
});
