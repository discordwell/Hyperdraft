// What a card says is what happens, for the words only this game's cards have (content/deeds.ts). A promise of the game, 25 December 2026.

import { describe, expect, it } from "vitest";
import type { Action, GameState, IntentView } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { DEVELOPERS } from "../content/developers.ts";
import { EVENTS } from "../content/events.ts";
import { ahead, away, fightOf, nightOf } from "../content/limit.ts";
import { RELICS } from "../content/relics.ts";
import { END, OPEN, after, enc, game, hand, held, into, left, play } from "./fight.ts";

const fill = (n: number, ...cards: readonly string[]): readonly string[] => [...cards, ...Array.from({ length: n - cards.length }, () => "fix")];
/** On to the first turn that has these cards in the hand. */
const until = (s: GameState, ...cards: readonly string[]): GameState => (cards.every((c) => held(s, c) !== undefined) ? s : until(after(s, END), ...cards));
const health = (s: GameState): number => enc(s).enemies.reduce((n, e) => n + e.hp, 0);
const DONE = { t: "doneChoosing" } as Action;
/** Marks these for the card that asks, the same name twice for two of them. */
const mark = (s: GameState, ...cards: readonly string[]): GameState => cards.reduce((x, card, i) => after(x, { t: "chooseCard", card: hand(x).filter((u) => x.run.deck[u as never]!.card === card)[cards.slice(0, i).filter((c) => c === card).length] } as Action), s);
const choose = (s: GameState, ...cards: readonly string[]): GameState => after(mark(s, ...cards), DONE);

describe("whoever is sent", () => {
  it.each(["1", "2"])("is home on the turn that was told, and only then: %s", (how) => {
    let s = play(into("legacy", fill(5, "delegate")), "delegate", how);
    const [told] = away(game, s), was = health(s);
    for (let turn = 1; turn < told!.turns; turn++) s = after(s, END);
    expect(health(s)).toBe(was);
    expect(health(after(s, END))).toBeLessThan(was);
    expect(away(game, after(s, END))).toEqual([]);
  });

  // With what the others brought home to learn from (Onboarding), and for a foe who is gone: beside what all of them say with Scale Up and the Duck, below.
  const words = (s: GameState, card: string): string => (observe(game, s).screen as unknown as { hand: readonly { uid: number; text: string }[] }).hand.find((c) => c.uid === held(s, card))!.text;
  it.each([["delegate", "1", /(\d+) damage/, 1, 1], ["delegate", "2", /(\d+) damage/, 1, 2], ["night", undefined, /(\d+) damage/, 2, 2], ["allhands", undefined, /(\d+) damage/, 3, 1]] as const)("says what it lands for with what it learned: %s %s", (card, how, number, hits, turns) => {
    const s = into("clock", fill(5, card)), was = health(s);
    (fightOf(s)!.deeds as { taught: number }).taught = 2;
    (enc(s).player as { energy: number }).energy = 3;
    const says = Number(words(s, card).match(number)![1]);
    expect(was - health(after(play(s, card, how), ...Array.from({ length: turns }, () => END)))).toBe(hits * says);
  });
  it("says what was built for a foe who is gone, with Scale Up in play", () => {
    const s = play(into("clock", fill(5, "build", "scale")), "scale");
    (enc(s).player as { energy: number }).energy = 5;
    (fightOf(s)!.deeds as unknown as { fixed: Record<string, number> }).fixed = { [held(s, "build")!]: 30 };
    expect(words(s, "build")).toContain(`Deal ${health(s) - health(play(s, "build"))} damage. The foe`);
  });

  it("is home at once at a stand-up, and not once more", () => {
    let s = play(into("legacy", fill(5, "delegate", "standup")), "delegate", "2");
    const was = health(s);
    s = play(s, "standup");
    expect(health(s)).toBeLessThan(was);
    expect(health(after(s, END, END))).toBe(health(s));
  });

  // The owner, 2026-12-26: "the first one scales you once, then after two more you scale again, then after 3 more you scale again".
  // And: "Subagent bonus absolutely should go past the 10th; if you've made that kind of degenerate build you should get to enjoy it!"
  it.each([[8, 1 + 1 + 2 + 2 + 2 + 3 + 3 + 3, 3], [15, 1 + 1 + 2 * 3 + 3 * 4 + 4 * 5 + 5, 5], [30, 2 + 2 * 3 + 3 * 4 + 4 * 5 + 5 * 6 + 6 * 7 + 7 * 3, 7]])("%i subagents that come back in one turn climb at the 1st, the 3rd, the 6th, the 10th and so on without an end: what Sync Up deals, and what Onboarding teaches", (sent, deals, steps) => {
    let s = into("clock", ["sync", "allhands", "standup", "onboard", "fix"]);
    enc(s).enemies[0]!.hp = enc(s).enemies[0]!.maxHp = 900;
    s = play(play(s, "sync"), "onboard"); enc(s).player.energy = sent;
    s = play(s, "allhands"); enc(s).player.energy = 1;
    const was = health(s), none = structuredClone(s);
    enc(none).piles.habits.splice(0);
    const alone = was - health(play(none, "standup")), all = was - health(play(s, "standup"));
    expect(all - alone).toBe(3 * deals);
    expect(fightOf(play(s, "standup"))!.deeds.taught).toBe(2 * steps);
  });

  // Regression (the owner, 2026-12-25: "Fan Out really should be treated as subagents"): what Fan Out sent learned nothing from Onboarding.
  it.each([
    ["delegate", (s: GameState) => play(s, "delegate", "1"), 1],
    ["night", (s: GameState) => play(s, "night"), 2],
    ["allhands", (s: GameState) => { enc(s).player.energy = 3; return play(s, "allhands"); }, 3],
    ["fan", (s: GameState) => choose(play(s, "fan"), "fix", "fix"), 2],
    ["review", (s: GameState) => play(s, "review"), 0],
    ["walkie", (s: GameState) => after(s, OPEN), 1],
  ] as const)("whoever is sent is a subagent for all that speaks of them: %s", (card, sends, hits) => {
    const alone = (learned: number): GameState => { const s = structuredClone(into("clock", [card === "walkie" ? "fix" : card, "standup", "fix", "fix", "fix"], card === "walkie" ? [card] : [])); enc(s).enemies[0]!.hp = enc(s).enemies[0]!.maxHp = 900; enc(s).player.energy = 10; (fightOf(s)!.deeds as { taught: number }).taught = learned; return sends(s); };
    const deals = (s: GameState): number => { (enc(s).player as { energy: number }).energy = 5; return health(s) - health(play(s, "standup")); };
    expect(deals(alone(2)) - deals(alone(0))).toBe(2 * hits);
    const told = (s: GameState): string => away(game, s).map((a) => a.says).join(" ");
    if (hits > 0) expect(told(alone(2))).not.toBe(told(alone(0)));
  });

  it("brings the card back played, for nothing", () => {
    const s = choose(play(into("clock", fill(5, "fan", "think")), "fan"), "think"), home = after(s, END);
    expect(health(home)).toBeLessThan(health(s));
    expect(left(home)).toBe(left(s));
  });

  // Regression (an agent's random fights, 25 December 2026): with the first card chosen the page could not be drawn.
  it("can be chosen one after the other, with the next turn told in between", () => {
    const s = mark(play(into("clock", fill(5, "fan", "think", "check")), "fan"), "think");
    expect(observe(game, s).legal.some((l) => l.action.t === "chooseCard" && l.action.card === held(s, "check"))).toBe(true);
    expect(ahead(game, s)).toHaveLength(3);
  });

  // Regression (an agent's random fights, 25 December 2026): with a card that has no face sent away the page could not be drawn.
  it("is never a card that cannot be played", () => {
    const s = play(into("clock", fill(5, "fan", "warning", "check")), "fan"), may = observe(game, s).legal.flatMap((l) => (l.action.t === "chooseCard" ? [l.action.card as number] : []));
    expect(may).toContain(held(s, "check"));
    expect(may).not.toContain(held(s, "warning"));
  });
});

// Regression (a player by hand, 27 December 2026): asked for up to 3 to discard they pressed three places in one go. Each press threw its card away at once and the
// hand closed up, so the third met another card than they meant, and new ones had come before DONE.
it("a card that asks for cards of the hand takes none before he is done, and gives back what is pressed again", () => {
  const all = into("clock", fill(10, "triage", "crunch", "check", "friday")), { piles } = enc(all), of = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen].sort((a, b) => a - b);
  Object.assign(piles, { hand: of.slice(0, 5).map((uid) => ({ uid, paired: false })), window: [], unseen: of.slice(5) });
  const s = play(all, "triage"), asks = (x: GameState) => (observe(game, x).screen as unknown as { pending: { marked?: readonly number[]; remaining: number } | null }).pending;
  const three = mark(s, "check", "friday", "crunch"), kept = mark(three, "crunch");
  expect([hand(three), asks(three)!.marked!.length]).toEqual([hand(s), 3]);
  expect(observe(game, three).legal.some((l) => l.action.t === "chooseCard" && l.action.card === held(three, "fix"))).toBe(false);
  expect(asks(kept)!.marked!.map((u) => s.run.deck[u as never]!.card)).toEqual(["check", "friday"]);
  const then = after(kept, DONE);
  expect([enc(then).pending, enc(then).piles.discard.filter((u) => ["check", "friday"].includes(s.run.deck[u]!.card)).length, held(then, "crunch")]).toEqual([null, 2, held(s, "crunch")]);
  // One that has to be chosen is chosen before he is done, and another press chooses another.
  const one = play(into("clock", fill(5, "stash", "crunch", "check")), "stash"), done = (x: GameState): boolean => observe(game, x).legal.some((l) => l.action.t === "doneChoosing"), other = mark(mark(one, "crunch"), "check");
  expect([done(one), done(other), asks(other)!.marked]).toEqual([false, true, [held(one, "check")]]);
});

describe("a card at cost 0 until the reset", () => {
  it("costs nothing with every copy of it, comes round again, and costs something after any reset", () => {
    const cost = (s: GameState): number => { const was = left(s); return was - left(play(s, "seen")); };
    let s = play(into("legacy", ["seen", "seen", "seen", "fix"]), "seen");
    expect(cost(s)).toBe(0);
    s = after(play(s, "seen"), END);
    expect(cost(s)).toBe(0);
    expect(cost(after(s, OPEN))).toBeGreaterThan(0);
    expect(cost(after(s, END, END))).toBeGreaterThan(0);
  });
});

describe("what waits for the reset", () => {
  const waits = play(into("legacy", fill(5, "build")), "build");
  it("comes down at a present as it does by the clock", () => {
    expect(health(after(waits, OPEN))).toBeLessThan(health(waits));
    expect(health(after(waits, END, END))).toBe(health(waits));
    expect(health(after(waits, END, END, END))).toBeLessThan(health(waits));
  });

  it("is on top of the five, and cheaper", () => {
    const s = choose(play(until(into("clock", fill(12, "stash", "think")), "stash", "think"), "stash"), "think");
    expect(held(s, "think")).toBeUndefined();
    const back = after(s, OPEN);
    expect(hand(back).length).toBe(6);
    expect(left(back) - left(play(back, "think"))).toBeLessThan((game.content.cards["think" as never] as { base: { cost: number } }).base.cost);
  });
});

describe("a card that stays on top of the five", () => {
  it.each(["refund", "byhand"])("takes the place of none, by the clock and at a present: %s", (card) => {
    const s = until(into("clock", fill(12, card)), card);
    for (const next of [END, OPEN]) {
      expect(held(after(s, next), card)).toBeDefined();
      expect(hand(after(s, next)).length).toBe(6);
    }
  });
});

describe("the limit", () => {
  // A card used to stop at a whole limit and did not say so (a reader, 25 December 2026).
  it("is above a whole one by a card that gives more of it, and nothing is borrowed that is not there", () => {
    const s = play(into("legacy", fill(5, "borrow", "borrow", "borrow")), "borrow");
    expect(left(s)).toBeGreaterThan(left(into("legacy")));
    expect(() => play(play(s, "borrow"), "borrow")).toThrow("no borrow to play");
  });
});

// A door went by what is printed on a card, and says what goes through it by what a card uses (found in reading, 25 December 2026).
it("a card that uses nothing now goes through the small door, whatever it uses otherwise", () => {
  let s = into("fireplace", fill(5, "friday", "refactor"));
  while (fightOf(s)!.doors![0] !== "small") s = after(s, END);
  const free = play(s, "friday");
  const deals = health(free) - health(play(free, "refactor"));
  expect(deals).toBeGreaterThan(0);
  expect(JSON.stringify(observe(game, free).screen)).toContain(`"text":"Deal ${deals} damage`);
  expect(health(play(s, "refactor"))).toBe(health(s));
});

describe("a hand", () => {
  it("holds a card that stays on top of its five", () => {
    const s = until(into("legacy", fill(15, "workaround")), "workaround"), next = after(s, END);
    expect(held(next, "workaround")).toBe(held(s, "workaround"));
    const stays = hand(s).filter((c) => s.run.deck[c as never]!.card === ("workaround" as never)).length;
    expect(hand(next).length).toBe(5 + stays);
    expect(hand(after(s, OPEN)).length).toBe(5 + stays);
  });
});

describe("a foe", () => {
  it("that is put off does nothing, then both, and is put off once until the reset", () => {
    // The other of the two cannot be put off by this one: it does what it does on both turns.
    const s = play(into("cellar", fill(5, "reschedule", "reschedule")), "reschedule"), plain = into("cellar", fill(5, "reschedule"));
    const lost = (a: GameState, ...b: readonly Action[]): number => a.run.hp - after(a, ...b).run.hp;
    expect(lost(s, END)).toBeLessThan(lost(plain, END));
    expect(lost(s, END, END)).toBe(lost(plain, END, END));
    expect(() => play(after(s, END), "reschedule")).toThrow("no reschedule");
  });

  // Two readers, 25 December 2026: a boss that was put off showed its next move alone, and then did both.
  it("that is put off shows both, before and in the turn it does them", () => {
    const s = play(into("puddle", fill(5, "reschedule")), "reschedule"), next = after(s, END);
    const blows = (i: IntentView | null | undefined): number => (i?.parts ?? []).reduce((n, p) => n + (p.part === "hit" ? p.perHit * p.hits : 0), 0);
    const shown = (a: GameState, turn: number): number => { const t = ahead(game, a)[turn]!; return [...t.foes.values(), ...t.also.values()].reduce((n, i) => n + blows(i), 0); };
    const lost = next.run.hp - after(next, END).run.hp;
    expect([shown(s, 0), shown(s, 1), shown(next, 0)]).toEqual([0, lost, lost]);
  });

  // A reader, 25 December 2026: the second shoot of a Scope Creep paid nothing for a closed ticket, and nothing said so.
  it("pays for a closed ticket each time one is finished, the ones that come in later too", () => {
    let s = into("cellar", fill(5, "ticket", "ticket", "refactor", "refactor"));
    for (let n = 0; n < 14 && s.screen.screen === "encounter"; n++) {
      s = held(s, "ticket") === undefined ? after(s, END) : s;
      const was = left(s), stood = enc(s).enemies.map((e) => e.uid), next = was < 2 ? after(s, OPEN) : play(s, "ticket");
      if (was >= 2 && next.screen.screen === "encounter" && stood.some((uid) => !enc(next).enemies.some((e) => e.uid === uid))) expect(left(next)).toBe(was - 2 + 3);
      s = next;
    }
  });

  it("that a Force Quit finishes leaves nothing behind", () => {
    const lies = (by: string): boolean => enc(play(play(into("cellar", fill(5, "refactor", "refactor", "quit")), "refactor"), by)).enemies.some((e) => e.enemy === "body");
    expect(lies("refactor")).toBe(true);
    expect(lies("quit")).toBe(false);
  });
});

describe("an artifact", () => {
  // Regression (a reader of the text, 25 December 2026): the Packed Suitcase kept its first words for good.
  it("says for how many fights it is still good", () => {
    for (const r of RELICS.filter((x) => (x.fights ?? 1) > 1)) {
      const s = into("cellar", undefined, [r.id]), said = Array.from({ length: r.fights! }, (_, worn) => observe(game, { ...s, run: { ...s.run, worn: { [r.id]: worn } } } as GameState).run.relics.find((x) => x.relic === r.id)!.text);
      expect(new Set(said).size, r.name).toBe(r.fights);
    }
  });

  const cost = (s: GameState, card: string): number => left(s) - left(play(s, card));
  const lost = (s: GameState): number => s.run.hp - after(s, END).run.hp;

  it("sends somebody at each reset, by the clock and out of a present", () => {
    const s = into("clock", undefined, ["walkie"]), was = health(s);
    expect(away(game, s)).toMatchObject([{ card: null, turns: 1 }]);
    expect(health(after(s, END))).toBeLessThan(was);
    expect(away(game, after(s, OPEN)).length).toBe(2);
  });

  it("gives more at every reset", () => {
    const whole = left(into("clock")), s = into("legacy", fill(5), ["battery"]);
    expect(left(s)).toBeGreaterThan(whole);
    expect(left(after(play(s, "fix"), OPEN))).toBe(left(s));
  });

  it("brings the first reset a turn early, and the foes that go by the clock with it", () => {
    const s = into("clock", undefined, ["timer"]), plain = into("clock");
    expect([s, after(s, END), after(s, END, END)].map((x) => ahead(game, x)[0]!.turn)).toEqual(["full", "dry", "full"]);
    expect(lost(after(s, END))).toBe(lost(after(plain, END, END)));
    expect(after(s, END, END, END, END).screen).toMatchObject({ enc: { mech: { limit: { left: 1 } } } });
  });

  it("makes the first card of a dry turn cost nothing, and no other", () => {
    const dry = after(into("clock", fill(5, "refactor", "refactor"), ["candle"]), END, END);
    expect(cost(dry, "refactor")).toBe(0);
    expect(cost(play(dry, "refactor"), "refactor")).toBeGreaterThan(0);
    expect(cost(after(into("clock", fill(5, "refactor"), ["candle"]), END), "refactor")).toBeGreaterThan(0);
  });

  it("makes the second card of a name cheaper, not the third", () => {
    const s = into("clock", fill(5), ["carbon"]), second = play(s, "fix"), third = play(second, "fix");
    expect(cost(second, "fix")).toBeLessThan(cost(s, "fix"));
    expect(cost(third, "fix")).toBe(cost(s, "fix"));
  });

  it("takes the first blow after a reset that gets through, and the next one not", () => {
    const s = into("cellar", undefined, ["pads"]), plain = into("cellar");
    expect(lost(s)).toBeLessThan(lost(plain));
    expect(lost(after(s, END))).toBe(lost(after(plain, END)));
    expect(lost(after(s, END, OPEN))).toBeLessThan(lost(after(plain, END, OPEN)));
  });

  it("deals more cards at a reset alone", () => {
    const plain = into("clock"), s = into("clock", undefined, ["cardindex"]), more = (...a: readonly Action[]): number => hand(after(s, ...a)).length - hand(after(plain, ...a)).length;
    expect(more()).toBe(more(OPEN));
    expect(more()).toBeGreaterThan(0);
    expect(more(END)).toBe(0);
  });

  it("lets a little of the Block stay", () => {
    const kept = (s: GameState): number => enc(after(s, END)).player.block, deck = fill(5, "freeze");
    expect(kept(play(into("clock", deck, ["wedge"]), "freeze"))).toBeGreaterThan(0);
    expect(kept(play(into("clock", deck), "freeze"))).toBe(0);
  });
});

describe("a card of the second half", () => {
  const lost = (s: GameState, ...a: readonly Action[]): number => s.run.hp - after(s, ...a).run.hp;
  const mech = (s: GameState) => fightOf(s)!;
  const said = (s: GameState): readonly string[] => enc(s).enemies.map((e) => (e.intent!.hesitate ? "" : e.intent!.action));

  it("lets a turn go by for him and the foes, and the clock goes on", () => {
    for (const room of ["cellar", "clock", "landing"]) {
      const s = into(room, fill(5, "meeting")), sat = play(s, "meeting"), next = after(sat, END);
      expect(lost(sat, END)).toBe(0);
      expect(observe(game, sat).legal.map((l) => l.action.t)).toEqual(["endTurn"]);
      expect(said(next)).toEqual(said(s));
      expect(mech(next).left).toBe(mech(s).left - 1);
    }
    expect(() => play(play(into("clock", fill(5, "meeting")), "fix"), "meeting")).toThrow("no meeting");
  });

  // Regression (a reader of the text, 25 December 2026): the blows of the turn after it were told as those that come as this one ends.
  it("lets him take two turns before the foes act once, with his Block", () => {
    const s = play(play(into("cellar", fill(5, "shift", "freeze")), "freeze"), "shift"), extra = after(s, END);
    const comes = (a: GameState): number => { const { screen } = observe(game, a); return screen.view === "encounter" ? screen.incoming.total : 0; };
    expect([comes(s), comes(extra) > 0]).toEqual([0, true]);
    expect([lost(s, END), mech(extra).left, enc(extra).player.block]).toEqual([0, 2, enc(s).player.block]);
    expect(said(extra)).toEqual(said(s));
    expect(enc(after(extra, END)).turn).toBe(3);
    expect(enc(after(extra, END)).player.block).toBe(0);
  });

  it("comes down as one blow when the turn ends, with every later attack in it", () => {
    const s = play(into("cellar", fill(5, "squash", "commit")), "squash"), was = health(s), more = play(s, "commit");
    expect(health(more)).toBe(was);
    expect(mech(more).kept).toEqual({});
    // Eight, and three times three.
    expect(was - health(after(more, END))).toBe(8 + 9);
  });

  it("is half a present: some of the limit, no new hand, and all that waits for a reset", () => {
    const s = play(play(until(into("legacy", fill(9, "split", "build")), "split", "build"), "build"), "split"), cards = hand(s).length, open = play(s, "half");
    expect([left(open) - left(s), hand(open).length - cards, mech(open).sack - mech(s).sack]).toEqual([5, 1, 0]);
    expect(health(open)).toBeLessThan(health(s));
    expect(held(after(s, END), "half")).toBeDefined();
    expect(held(after(s, OPEN), "half")).toBeDefined();
  });

  it("puts two halves together again after the fight, and one is lost", () => {
    const sack = (open: boolean): number => {
      const split = play(into("clock", fill(5, "split", "scratch", "friday")), "split"), one = open ? play(split, "half") : split;
      enc(one).enemies[0]!.hp = 1;
      return nightOf(play(one, "fix").run)!.sack;
    };
    expect(sack(false)).toBe(nightOf(into("clock").run)!.sack);
    expect(sack(true)).toBe(sack(false) - 1);
  });

  it("costs a present with the next health he loses, unless a reset comes first", () => {
    const s = play(into("cellar", fill(5, "trial")), "trial"), sack = mech(s).sack;
    expect(mech(after(s, END)).sack).toBe(sack - 1);
    expect(mech(after(s, END, END)).sack).toBe(sack - 1);
    expect(mech(after(s, OPEN, END)).sack).toBe(sack - 1);
  });

  it("does again what the last one did, with the numbers it had, and nothing that is used up", () => {
    const s = play(into("clock", fill(5, "ship", "paste", "paste", "plug")), "ship"), by = health(into("clock")) - health(s), twice = play(s, "paste");
    expect(health(s) - health(twice)).toBe(health(into("clock", fill(5))) - health(s));
    expect(by).toBeGreaterThan(0);
    expect(health(twice) - health(play(twice, "paste"))).toBe(health(s) - health(twice));
    expect(() => play(play(into("clock", fill(5, "trial", "paste")), "trial"), "paste")).toThrow("no paste");
  });

  it("takes limit a part at a time and strikes with the last of it", () => {
    let s = play(into("legacy", fill(5, "scratch")), "scratch", "10");
    expect([left(s), held(s, "scratch") === undefined]).toEqual([0, false]);
    s = after(s, END, END, END);
    const was = health(s), done = play(s, "scratch", "2");
    expect(health(done)).toBeLessThan(was);
    expect(held(done, "scratch")).toBeUndefined();
  });

  it("starts a foe from the beginning", () => {
    const s = after(into("puddle", fill(5, "reboot")), END, END), on = play(s, "reboot");
    expect((enc(s).enemies[0]!.statuses as Record<string, number>)["grit"]).toBeGreaterThan(0);
    expect((enc(on).enemies[0]!.statuses as Record<string, number>)["grit"] ?? 0).toBe(0);
    const late = after(into("clock", fill(5, "reboot")), END, END);
    expect(said(play(late, "reboot"))).toEqual(said(into("clock")));
  });

  // Regression (an agent playing it as a stranger, 25 December 2026): the bank said 50% more, and no blow ever was.
  it("deals half as much again on the dry turn of a crunch, and says so", () => {
    const dry = after(play(into("boathouse", ["crunch", "fix", "launch"]), "crunch"), END, END);
    for (const [card, deals] of [["fix", 9], ["launch", 39]] as const) {
      expect(health(dry) - health(play(dry, card))).toBe(deals);
      expect(JSON.stringify(observe(game, dry))).toContain(`Deal ${deals} damage`);
    }
  });

  // Regression (an agent playing it as a stranger, 25 December 2026): at a door that was shut, those with words of their own still promised 7.
  it("says what it lands for, door by door", () => {
    const deck = ["again", "samefix", "useit", "refactor", "fix"], foe = (s: GameState): number => enc(s).enemies[0]!.hp + enc(s).enemies[0]!.block;
    for (let turn = 0, s = into("fireplace", deck); turn < 3; turn++, s = after(s, END)) {
      const seen = JSON.stringify(observe(game, s).screen);
      for (const card of deck) {
        const deals = foe(s) - foe(play(s, card));
        expect(`${card} ${seen.includes(`"text":"${card === "useit" ? `Spend all your tokens. Deal ${deals} damage.` : `Deal ${deals} damage`}`)}`).toBe(`${card} true`);
      }
    }
  });

  // Regression (two newcomers, 27 December 2026): with two foes there Force Quit said 8 and dealt 12, and Follow Up said 5 and dealt 28 to the one hit before.
  const HITS = Object.values(game.content.cards).filter((c) => c.type === "attack" && JSON.stringify(c.base.effect).includes('"op":"damage"') && !JSON.stringify(c.base.effect).includes('"op":"delay')).map((c) => c.id as string);
  describe.each([["nothing else", []], ["the Duck", ["duck"]]] as const)("with two foes there, and %s, says what it deals to the one and to the other", (_, relics) => {
    it.each(HITS)("%s", (card) => {
      for (const tier of [0, 1]) for (const was of ["as they come", "one hit twice", "one with Faults", "one opened up"]) {
        const s = into("boiler", fill(5, card), relics);
        Object.assign(s.run.deck[held(s, card) as never]!, { tier });
        for (const e of enc(s).enemies) { e.hp = e.maxHp = 9000; e.block = 0; }
        const [, second] = enc(s).enemies as unknown as { statuses: Record<string, number>; uid: number }[];
        if (was === "one with Faults") second!.statuses["bleeding"] = 4;
        if (was === "one opened up") second!.statuses["exposed"] = 2;
        const from = was !== "one hit twice" ? s : [0, 1].reduce((x) => after(x, observe(game, x).legal.find((l) => l.action.t === "play" && l.action.card === held(x, "fix") && l.action.target === second!.uid)!.action), s);
        enc(from).player.energy = card === "byhand" ? 0 : 12;
        const text = (observe(game, from).screen as unknown as { hand: readonly { uid: number; text: string }[] }).hand.find((h) => h.uid === held(from, card))!.text;
        const deals = enc(from).enemies.flatMap((e) => { const way = observe(game, from).legal.find((l) => l.action.t === "play" && l.action.card === held(from, card) && (l.action.target === null || l.action.target === e.uid)); if (way === undefined) return []; const then = enc(after(from, way.action)).enemies.find((x) => x.uid === e.uid)!; return [e.hp - then.hp]; });
        // One that would do nothing to either says its rule.
        if (deals.every((n) => n === 0)) continue;
        const said = /[Dd]eals? (\d+)(?: to (\d+))? damage(?: (\d+) times)?/.exec(text), times = Number(said?.[3] ?? 1);
        expect([text, was, tier, said === null ? null : [Number(said[1]) * times, Number(said[2] ?? said[1]) * times]]).toEqual([text, was, tier, [Math.min(...deals), Math.max(...deals)]]);
      }
    });
  });

  // Regression (a player by hand, 27 December 2026): Quick Fix said 12 to the one foe there, which takes nothing from the card that won the first fight.
  it.each([["cuckoo", []], ["cuckoo", ["duck"]], ["cuckoo", ["duck", "oksana"]], ["reception", []], ["reception", ["duck"]]] as const)("says that a card deals nothing to a foe that remembers it: %s %j", (room, relics) => {
    for (const card of ["fix", "refactor", "followup", "commit", "quit", "again"]) {
      const s = into(room, fill(5, card, card), relics), uid = held(s, card)!;
      Object.assign(nightOf(s.run)!, { bested: uid });
      const { text } = (observe(game, s).screen as unknown as { hand: readonly { uid: number; text: string }[] }).hand.find((h) => h.uid === uid)!, foes = enc(s).enemies;
      const deals = foes.map((e) => { const way = observe(game, s).legal.find((l) => l.action.t === "play" && l.action.card === uid && (l.action.target === null || l.action.target === e.uid))!; return e.hp - (enc(after(s, way.action)).enemies.find((x) => x.uid === e.uid)?.hp ?? 0); });
      const said = /[Dd]eals? (\d+)(?: to (\d+))? damage(?: (\d+) times)?/.exec(text)!, times = Number(said[3] ?? 1);
      expect([card, text, Number(said[1]) * times, Number(said[2] ?? said[1]) * times]).toEqual([card, text, Math.min(...deals), Math.max(...deals)]);
    }
  });

  // Regression (a check of what trying an act says, 26 December 2026): it said 4 for as it is thrown away, however hard his attacks hit.
  it.each([[[]], [["duck"]]])("says what it lands for if it goes with the hand, with Scale Up in play as well: %j", (relics) => {
    const plain = into("clock", ["running", "scale", "fix", "fix", "fix"], relics);
    for (const s of [plain, play(plain, "scale")]) expect(JSON.stringify(observe(game, s).screen)).toContain(`it deals ${health(s) - health(after(s, END))} to every foe`);
  });
  // Regression (the same check): with Scale Up in play, or the Duck, whatever hits later told its plain number, on the card and in the line of what comes back, and landed for half as much again.
  describe.each([[[], []], [["scale"], []], [[], ["duck"]], [["scale"], ["duck"]], [["crunch"], []], [["learn"], []]] as const)("says of a later hit what lands: %j in play, %j", (powers, relics) => {
    const text = (s: GameState, card: string): string => (observe(game, s).screen as { readonly hand: readonly { readonly uid: number; readonly text: string }[] }).hand.find((h) => h.uid === held(s, card))!.text;
    const pays = (s: GameState): GameState => { enc(s).player.energy = 12; return s; };
    it.each([
      ["delegate", "1", /: (\d+) damage/, 1], ["delegate", "2", /(\d+) (?:damage )?to every foe|: (\d+)/, 1], ["night", undefined, /deals (\d+)/, 2], ["allhands", undefined, /deals (\d+)/, 12], ["until", undefined, /deals (\d+)/, 1],
      ["build", undefined, /takes (\d+)/, 1], ["squash", undefined, /with (\d+) more/, 1], ["scratch", "12", /deals (\d+)/, 1],
    ] as const)("%s %s", (card, how, number, times) => {
      for (const tier of [0, 1]) for (const waits of [0, 1, 2]) {
        let s = into("legacy", fill(5, card, ...powers), relics);
        Object.assign(s.run.deck[held(s, card) as never]!, { tier });
        enc(s).enemies.splice(1);
        enc(s).enemies[0]!.hp = enc(s).enemies[0]!.maxHp = 9000;
        for (const p of powers) s = play(pays(s), p);
        for (let n = 0; n < waits; n++) s = after(s, END);
        while (held(s, card) === undefined) s = after(s, END);
        const said = [...text(pays(s), card).matchAll(new RegExp(number, "g"))].map((m) => Number(m[1] ?? m[2])).at(card === "delegate" && how === "2" ? -1 : 0)!, was = health(s);
        s = play(s, card, how);
        const line = away(game, s)[0]?.says, at = `${card} ${tier} on turn ${enc(s).turn}`;
        for (let n = 0; n < 3 && health(s) === was; n++) s = after(s, END);
        expect(was - health(s), at).toBe(said * times);
        if (line !== undefined) expect(line, at).toContain(`${said} damage`);
      }
    });
  });

  // Regression (the owner, 25 December 2026): a refunded present had given a whole limit and a new hand, and was there again.
  it("a refund takes the next refill away and none of the tokens, once however many there are, and is refused where that is not a whole one", () => {
    const at = (...cards: string[]): GameState => after(into("clock", fill(5, ...cards)), OPEN), sack = (x: GameState): number => fightOf(x)!.sack, over = (s: GameState): number => left(after(s, END, END, END));
    const one = play(at("refund", "refund"), "refund"), two = play(after(one, OPEN), "refund");
    expect(sack(one)).toBe(sack(at("refund")) + 1);
    expect(over(one)).toBe(left(one));
    expect(over(two)).toBe(left(two));
    expect(left(after(two, END, END, END, END, END, END))).toBe(10);
    const both = at("refund", "friday");
    for (const [a, b] of [["refund", "friday"], ["friday", "refund"]] as const) expect(over(play(play(both, a), b))).toBe(0);
    expect(() => play(after(into("krampus_list", ["refund", "fix", "fix", "fix", "fix"]), OPEN), "refund")).toThrow();
  });

  it("Opus is ready again by the clock and not with a present, and what can happen only once does not use it up", () => {
    const deals = (s: GameState): number => health(s) - health(play(s, "refactor")), s = into("krampus_chain", ["refactor", "refactor", "shift", "fix", "fix"], ["opus"]), twice = deals(s);
    expect(deals(after(play(s, "refactor"), OPEN))).toBe(twice / 2);
    expect(deals(after(play(s, "refactor"), END, END, END))).toBe(twice);
    expect(deals(play(s, "shift"))).toBe(twice);
  });

  // A ruling, 25 December 2026: the card in Fable's place is not thrown away with the hand.
  it("Fable keeps the card in his place through a present, Inbox Zero, the turn's end and a reset, for 1 less each time, until it is played", () => {
    const lays = (s: GameState, card: string): GameState => after(s, { t: "mech", id: "limit", payload: `hold:${held(s, card)}` } as never);
    const s = into("legacy", ["refactor", "inbox", "check", "check", "check"], ["fable"]), kept = lays(s, "refactor"), lies = (at: GameState): boolean => held(at, "refactor") !== undefined && fightOf(at)!.holds === held(at, "refactor");
    expect([after(kept, OPEN), play(kept, "inbox"), after(kept, END), after(kept, END, END, END)].map(lies)).toEqual([true, true, true, true]);
    // It is not counted among what goes: one of the three others is.
    expect(enc(play(s, "inbox")).player.block / enc(play(kept, "inbox")).player.block).toBe(4 / 3);
    const later = after(kept, END, END), paid = left(s) - left(play(s, "refactor"));
    expect(left(later) - left(play(later, "refactor"))).toBe(paid - 1);
    expect(fightOf(play(later, "refactor"))!.holds).toBeNull();
    expect(lies(after(lays(kept, "refactor"), END))).toBe(false);
  });

  it("Haiku is not used up by a card that something else has paid for", () => {
    const s = into("krampus_list", ["fix", "fix", "check", "check", "check"], ["haiku", "fable"]), card = held(s, "fix")!, kept = after(s, { t: "mech", id: "limit", payload: `hold:${card}` } as never, END), had = left(kept);
    expect(left(play(play(play(kept, "fix"), "check"), "check"))).toBe(had);
  });

  // Regression (players, 25 December 2026): paid down to 0 by a card, the limit called nobody, so Do Not Disturb never gave its Block.
  it("Do Not Disturb gives its Block as a card takes the limit to 0", () => {
    const s = play(play(into("krampus_list", ["dnd", "refactor", "fix", "fix", "fix"]), "dnd"), "refactor");
    expect([left(s), enc(s).player.block]).toEqual([0, 12]);
  });

  it("works a second time where 3 or more were paid for it, together or in parts, and not where it had become free", () => {
    const deals = (s: GameState, card: string, how?: string): number => health(s) - health(play(s, card, how)), deck = ["memoize", "refactor", "scratch", "fix", "fix"];
    const s = into("krampus_list", deck, ["opus"]), once = deals(into("krampus_list", deck), "refactor");
    expect(deals(s, "refactor")).toBe(2 * once);
    expect(deals(choose(play(s, "memoize"), "refactor"), "refactor")).toBe(once);
    expect(deals(after(play(s, "scratch", "10"), END, END, END), "scratch", "2")).toBe(200);
  });


  // The owner, 2026-12-26: "the upgrade should be "adds cached. used up" … this makes a great combo with the caching forever card".
  it("Memoize+ makes a card Cached for the fight, and Warm Cache keeps it at 0, whichever of the two is played first", () => {
    const start = (): GameState => { const s = into("krampus_list", ["memoize", "warm", "refactor", "fix", "fix"]), dear = s.run.deck as Record<number, { card: string; tier: number }>; for (const c of Object.values(dear)) if (c.card === "memoize") c.tier = 1; return s; };
    const cost = (s: GameState): number => left(s) - left(play(s, "refactor")), full = cost(start());
    const pile = (s: GameState, zone: "unseen" | "exhausted", card: string): boolean => enc(s).piles[zone].some((u) => s.run.deck[u]!.card === card);
    const alone = choose(play(start(), "memoize"), "refactor"), used = play(alone, "refactor");
    expect([full > 0, cost(alone), pile(alone, "exhausted", "memoize"), pile(used, "unseen", "refactor")]).toEqual([true, 0, true, true]);
    expect(cost(after(alone, END, END, END))).toBe(full);
    for (const both of [play(alone, "warm"), choose(play(play(start(), "warm"), "memoize"), "refactor")]) expect(cost(after(both, END, END, END, END))).toBe(0);
  });

  // Regression (an agent at the last house, 25 December 2026): worked twice, it put a present into the sack that nobody had opened.
  it("puts back what was opened, and nothing more", () => {
    const s = after(into("legacy", fill(5, "refund"), ["opus"]), OPEN), sack = (x: GameState): number => fightOf(x)!.sack;
    expect(sack(play(s, "refund"))).toBe(sack(s) + 1);
  });

  it("is taken out of the discard pile once a turn", () => {
    const s = play(into("clock", fill(5, "cherry", "cherry", "check")), "check"), first = play(s, "cherry"), took = after(first, { t: "chooseCard", card: enc(first).piles.discard[0]! } as Action);
    const again = play(took, "check");
    expect(enc(again).piles.discard.map((c) => again.run.deck[c]!.card)).toEqual(["check"]);
    expect(observe(game, again).legal.some((l) => l.action.t === "play" && l.action.card === held(again, "cherry"))).toBe(false);
  });
});

// Regression (an agent's walk through whole nights, 25 December 2026): the whiteboard gave a card that had another name by then.
it("what lies on the road names cards that there are", () => {
  const named = EVENTS.flatMap((e) => e.choices.flatMap((c) => [...c.pays, ...c.gets])).flatMap((x) => ("card" in x ? [x.card] : "curse" in x ? [x.curse] : []));
  expect(named.filter((id) => game.content.cards[id as never] === undefined)).toEqual([]);
});

// Regression (the harness, 25 December 2026): an artifact called "index" had the page of the wiki's list, and the site could not be built.
it("no thing has the name of the wiki's own list of them", () => {
  const { cards, relics, enemies } = game.content;
  expect([cards, relics, enemies].flatMap((things) => Object.keys(things)).filter((id) => id === "index")).toEqual([]);
});

// Regression (the harness, 25 December 2026): a note on a desk read "After each of {next}".
it("a note on a desk has every blank filled in", () => expect(DEVELOPERS.map((d) => d.gets).filter((t) => /[{}|]/.test(t))).toEqual([]));

describe("what the later ten give for a present", () => {
  /** At their desk, with this deck, health and cookies: what it is like once the present is there. */
  const given = (desk: string, run: object): GameState => {
    const s = newRun(game, { seed: seed(7), difficulty: "regular" });
    Object.assign(s.run, { ...run, mech: { ...s.run.mech, limit: { ...nightOf(s.run)!, desk, sack: 2 } } });
    s.screen = { screen: "board" };
    return after(s, { t: "mech", id: "limit", payload: "desk:leave" } as Action);
  };
  it("Darnell improves every Quick Fix, and nothing else", () => {
    const deck = Object.values(given("darnell", {}).run.deck);
    expect(deck.filter((c) => (c.tier > 0) !== (c.card === "fix"))).toEqual([]);
    expect(deck.some((c) => c.card === "fix")).toBe(true);
  });
  it("Dolores gives as many cookies as there are, up to 120", () => {
    expect([50, 300].map((gold) => given("dolores", { gold }).run.gold)).toEqual([100, 420]);
  });
  it("Hank gives all the health back, and the maximum goes down", () => {
    const { hp, maxHp } = given("hank", { hp: 9, maxHp: 70 }).run;
    expect([hp, maxHp]).toEqual([62, 62]);
  });
  it("Madison's plaster has 2 tokens after a hit, on top of what the clock gives", () => {
    const more = (relics: readonly string[]): readonly number[] => { let s = into("legacy", fill(5), relics); const seen = []; for (let turn = 0; turn < 7; turn++) { const was = s.run.hp; s = after(s, END); seen.push([left(s), was - s.run.hp] as const); } return seen.map(([n, lost]) => (lost > 0 ? n : -n)); };
    const none = more([]), with2 = more(["madison"]);
    expect(none.some((n) => n > 0)).toBe(true);
    // By the clock on turns 4 and 7: until then what was left stays, and grows by 2 with each turn that hurt.
    let on = 0;
    none.forEach((n, i) => { on = (i + 2) % 3 === 1 ? 0 : on; if (n > 0) on += 2; expect(Math.abs(with2[i]!)).toBe(Math.abs(n) + on); });
  });
  it("Klaus' planner doubles one hit after a turn without an attack, and none after one with it", () => {
    const deals = (first: boolean, relics: readonly string[]): number => { let s = into("clock", fill(5), relics); if (first) s = play(s, "fix"); s = after(s, END); enc(s).enemies[0]!.block = 0; const was = health(s); return was - health(play(s, "fix")); };
    expect(deals(false, ["klaus"])).toBe(2 * deals(false, []));
    expect(deals(true, ["klaus"])).toBe(deals(true, []));
  });
  it("Priya's badges bring 1 token with the first subagent of a turn", () => {
    const has = (relics: readonly string[]): number => { const s = into("clock", ["allhands", "fix", "fix", "fix", "fix"], relics); enc(s).enemies[0]!.hp = enc(s).enemies[0]!.maxHp = 900; return left(after(play(s, "allhands"), END)); };
    expect(has(["priya"])).toBe(has([]) + 1);
  });
  it("Wei's counter pays for every 5th card, and says how many more", () => {
    let s = into("clock", fill(5), ["wei"]);
    const cost = left(s) - left(play(s, "fix")), was = left(s);
    for (let n = 0; n < 4; n++) s = play(s, "fix");
    expect([left(s), fightOf(s)!.deeds.clicks]).toEqual([was - 4 * cost, 1]);
    expect(left(play(s, "fix"))).toBe(was - 5 * cost + 1);
  });
  it("Yuki's tablet puts 1 more Fault wherever Faults come", () => {
    const faults = (relics: readonly string[], ...cards: readonly string[]): number => { let s = into("clock", fill(5, ...cards), relics); enc(s).player.energy = 9; enc(s).enemies[0]!.hp = enc(s).enemies[0]!.maxHp = 900; for (const c of cards) s = play(s, c); return (enc(s).enemies[0]!.statuses as Record<string, number>)["bleeding"] ?? 0; };
    expect(faults(["yuki"], "repro")).toBe(faults([], "repro") + 1);
    expect(faults(["yuki"], "fuzz")).toBe(faults([], "fuzz") + 1);
    expect(faults(["yuki"], "logging", "fix")).toBe(faults([], "logging", "fix") + 1);
  });
  it("Luca's shelf is a choice of rare artifacts with the third fight won, and is gone then", () => {
    let s = into("clock", fill(5), ["luca", "candle"]);
    s.run.worn = { luca: 2 } as never;
    enc(s).enemies.forEach((e) => { e.hp = 1; });
    while (s.screen.screen === "encounter") s = play(s, "fix");
    // The cards of the fight first, then the shelf.
    while (!JSON.stringify(observe(game, s).legal).includes("bell")) s = after(s, observe(game, s).legal[0]!.action);
    const asked = JSON.stringify(observe(game, s).legal);
    for (const id of ["bell", "timer", "plant"]) expect(asked).toContain(id);
    expect(asked).not.toContain("candle");
    expect(s.run.relics).not.toContain("luca");
  });
});
