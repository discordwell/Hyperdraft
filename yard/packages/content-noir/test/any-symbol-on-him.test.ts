// Any symbol goes on the man himself once every other step of his case is full, each worth some of his health (dsl.ts
// `defeatOrLay`, mechanics case/lays.ts; docs/yard/four-dollars/fights.md, rule 4). Played through the real `step`, on
// Captain Royce, on Soldier Dace and on Act 3's Recorder, whose symbols are worth more.

import { describe, expect, it } from "vitest";
import type { GameState, StepState } from "@yard/core";
import { onHimself, progressSteps } from "@yard/core";
import { edit, enc, end, noir, play, see, start } from "./verify/helpers.ts";

const CASES = {
  captain_royce: { man: "captain_royce", step: "defeat_captain_royce", other: "read_him_his_testimony", fills: "sweet_talk" },
  soldier_dace: { man: "soldier_dace", step: "beat_soldier_dace", other: "tell_him_so", fills: "sweet_talk" },
  every_death_in_harrow: { man: "penhallow", step: "defeat_the_recorder", other: "the_signature", fills: "snoop" },
} as const;
type Id = keyof typeof CASES;

const countOf = (x: StepState): number | null => x.def.goals.reduce<number | null>((n, g) => (g.goal === "symbols" && g.worth === undefined ? g.count : n), null);
const stepOf = (s: GameState, key: string): StepState => progressSteps(enc(s).progress).find((x) => x.key === key)!;
const him = (s: GameState, id: Id) => enc(s).enemies.find((e) => e.enemy === CASES[id].man)!;
const inHand = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid);
/** Every step but his full, and this one a symbol short; these cards in hand. */
function short(s: GameState, other: string, ...cards: string[]): GameState {
  return holding(edit(s, (c) => { for (const x of progressSteps(enc(c).progress)) if (countOf(x) !== null) { x.placed = countOf(x)! - (x.key === other ? 1 : 0); x.filled = x.key !== other; } }), ...cards);
}
const holding = (s: GameState, ...cards: string[]): GameState =>
  edit(s, (c) => {
    const { piles, player } = enc(c), mine = [...piles.hand.map((h) => h.uid), ...piles.unseen].slice(0, cards.length);
    cards.forEach((card, i) => { c.run.deck[mine[i]!] = { ...c.run.deck[mine[i]!]!, card: card as never }; });
    piles.unseen = piles.unseen.filter((u) => !mine.includes(u));
    piles.discard.push(...piles.hand.map((h) => h.uid).filter((u) => !mine.includes(u)));
    piles.hand = mine.map((uid) => ({ uid, paired: false }));
    player.energy = 9;
  });
const oneShort = (id: Id, ...cards: string[]): GameState => short(start(noir, { case: id, deck: Array<string>(20).fill("duck"), hp: 400 }), CASES[id].other, ...cards);
/** With that one spent too: any symbol goes on him. He has this health and so many symbols on him, and these cards are in hand. */
function open(id: Id, health: (worth: number) => number, laid: number, ...cards: string[]): GameState {
  const s = end(noir, oneShort(id, CASES[id].fills), [inHand(oneShort(id, CASES[id].fills))[0]!]);
  const goal = stepOf(s, CASES[id].step).def.goals.find((g) => g.goal === "symbols" && g.worth !== undefined) as { worth: number };
  return holding(edit(s, (c) => {
    const hp = health(goal.worth), st = stepOf(c, CASES[id].step);
    Object.assign(him(c, id), { hp, block: 0, statuses: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 } });
    for (const g of st.def.goals) if (g.goal === "symbols") (g as { count: number }).count = Math.ceil(hp / goal.worth);
    st.placed = laid;
  }), ...cards);
}
const closed = (s: GameState): boolean => s.screen.screen !== "encounter";

describe.each(Object.keys(CASES) as Id[])("%s", (id) => {
  it("his step takes nothing while another wants symbols, and the rest of the spend that fills the last one is on him", () => {
    const s = oneShort(id, CASES[id].fills, "case_file"), after = end(noir, s, inHand(s));
    expect([onHimself(stepOf(s, CASES[id].step).def), stepOf(s, CASES[id].step).placed]).toEqual([null, 0]);
    expect([onHimself(stepOf(after, CASES[id].step).def) === null, stepOf(after, CASES[id].step).placed]).toEqual([false, 2]);
  });

  it("what lies on him and what is hit off him add up, and either closes the case", () => {
    const four = (worth: number) => 4 * worth + 1;
    const spent = (laid: number) => { const s = open(id, four, laid, "duck"); return closed(end(noir, s, inHand(s))); };
    const hit = (laid: number) => { const s = open(id, four, laid, "jab"); return closed(play(noir, s, inHand(s)[0]!, him(s, id).uid)); };
    expect([spent(3), spent(4), hit(3), hit(4)]).toEqual([false, true, false, true]);
  });
});

it("the man says how many are to go: fewer as he is hit, whatever stands between him and a blow", () => {
  const toGo = (s: GameState) => see(s).enemies.find((e) => e.enemy === "captain_royce")!.lays!.toGo;
  const s = open("captain_royce", (worth) => 6 * worth, 2, "jab");
  expect([toGo(s), toGo(play(noir, s, inHand(s)[0]!, him(s, "captain_royce").uid)), toGo(edit(s, (c) => { him(c, "captain_royce").block = 40; }))]).toEqual([4, 3, 4]);
});

// Regression (2026-12-24): the card said "Fill 1", for the last box of the testimony, and its second lay on him.
it("a card that fills says all it lays, what is left for him once the last step is full among it", () => {
  const s = oneShort("captain_royce", "stool_pigeon");
  expect(see(s).hand[0]!.text).toMatch(/^Fill 2\./);
  expect(stepOf(play(noir, s, inHand(s)[0]!), CASES.captain_royce.step).placed).toBe(1);
});

// Regression (2026-12-24): the linen room, filled, sends the sleepers home, Gold Tooth fills 1 for each, and what those lost was
// taken off the card's own: "Fill -2".
it("and only what it lays itself, whatever its filling sets off", () => {
  const s = short(start(noir, { case: "the_quiet_house", deck: Array<string>(20).fill("duck"), relics: ["gold_tooth"] }), "the_linen_room", "stool_pigeon");
  expect(see(s).hand[0]!.text).toMatch(/^Fill 2\b/);
});

// A promise of the game: a saved run opens.
it("a fight saved before the rule plays on with it", () => {
  const old = edit(open("captain_royce", (worth) => 4 * worth, 0, "duck"), (c) => { (stepOf(c, CASES.captain_royce.step) as unknown as { def: { goals: unknown } }).def.goals = [{ goal: "defeat", enemy: "captain_royce" }]; });
  expect(stepOf(end(noir, old, inHand(old)), CASES.captain_royce.step).placed).toBe(1);
});
