// Any symbol goes on the man himself once every other step of his case is full, each worth 6 health, and 12 in Act 3 (dsl.ts
// `defeatOrLay`, mechanics case/lays.ts; docs/yard/four-dollars/fights.md, rule 4): Captain Royce, the Ragman in his three
// cases, the Professor, Victor, Soldier Dace, the County Recorder and Matron Pruce. Each test plays the real game through
// the real `step`.

import { describe, expect, it } from "vitest";
import type { EnemyView, GameState, StepView } from "@yard/core";
import { cardUid, observe, onHimself, progressSteps, spendAction, stepKey } from "@yard/core";
import { A_SYMBOL, A_SYMBOL_IN_ACT_3, asksMore } from "../src/dsl.ts";
import { act, edit, enc, end, gameWith, noir, play, skill, start } from "./verify/helpers.ts";

/** The nine cases: the man, his step, and the last of the others, with a card whose symbol fills it. */
const CASES: Readonly<Record<string, { readonly man: string; readonly step: string; readonly other: string; readonly fills: string }>> = {
  captain_royce: { man: "captain_royce", step: "defeat_captain_royce", other: "read_him_his_testimony", fills: "sweet_talk" },
  the_ledger_cage: { man: "ragman", step: "defeat_the_ragman", other: "dots_page", fills: "snoop" },
  sorkins_vault: { man: "ragman", step: "defeat_the_ragman", other: "read_the_debts", fills: "sweet_talk" },
  the_roofs: { man: "ragman", step: "defeat_the_ragman", other: "read_the_debts", fills: "sweet_talk" },
  the_school_on_cable_street: { man: "professor", step: "defeat_the_professor", other: "talk_stanley_out", fills: "sweet_talk" },
  three_minutes_with_victor: { man: "victor", step: "beat_victor", other: "under_his_straw", fills: "snoop" },
  soldier_dace: { man: "soldier_dace", step: "beat_soldier_dace", other: "tell_him_so", fills: "sweet_talk" },
  every_death_in_harrow: { man: "penhallow", step: "defeat_the_recorder", other: "the_signature", fills: "snoop" },
  the_quiet_house: { man: "matron_pruce", step: "defeat_pruce", other: "the_charts", fills: "snoop" },
};
/** What a symbol on him is worth, as his step says it. */
const worthOf = (id: string): number => noir.content.cases[id as never]!.beats.flatMap((b) => b.steps).find((x) => x.key === CASES[id]!.step)!.goals.flatMap((g) => (g.goal === "defeat" ? [g.symbolWorth!] : []))[0]!;

const countOf = (st: { readonly def: { readonly goals: readonly { readonly goal: string }[] } }): number | null => st.def.goals.flatMap((g) => (g.goal === "symbols" ? [(g as unknown as { count: number }).count] : []))[0] ?? null;
const stepOf = (s: GameState, key: string) => progressSteps(enc(s).progress).find((x) => x.key === key)!;
/** What his step holds, and what it asks while it takes symbols. */
const on = (s: GameState, key: string): readonly [number, number | null] => { const st = stepOf(s, key); return [st.placed, onHimself(st.def)?.count ?? null]; };
const screen = (s: GameState) => { const o = observe(noir, s).screen; if (o.view !== "encounter") throw new Error("not in the fight"); return o; };
const seen = (s: GameState, man: string): EnemyView => screen(s).enemies.find((e) => e.enemy === man)!;
const tile = (s: GameState, key: string): StepView => screen(s).beats.flatMap((b) => b.steps).find((x) => x.key === key)!;
const him = (s: GameState, man: string) => enc(s).enemies.find((e) => e.enemy === man);
const closed = (s: GameState): boolean => s.screen.screen !== "encounter";

type More = { readonly hp?: number; readonly difficulty?: "regular" | "hard"; readonly relics?: readonly string[] };

/** These cards in hand, and nothing else; energy to play them. */
const holding = (s: GameState, ...ids: readonly string[]): GameState =>
  edit(s, (c) => {
    const { piles, player } = enc(c);
    const all = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen, ...piles.discard];
    const mine = all.slice(0, ids.length);
    ids.forEach((id, i) => { c.run.deck[mine[i]!] = { ...c.run.deck[mine[i]!]!, card: id as never }; });
    for (const z of ["window", "unseen", "discard"] as const) piles[z] = piles[z].filter((u) => !mine.includes(u));
    piles.discard.push(...piles.hand.map((h) => h.uid).filter((u) => !mine.includes(u)));
    piles.hand = mine.map((uid) => ({ uid, paired: false }));
    player.energy = 9;
  });
/** His health, nothing in its way and nothing on him; his step asks what it would. */
const at = (s: GameState, man: string, hp: number): GameState => edit(s, (c) => {
  const he = enc(c).enemies.find((x) => x.enemy === man)!;
  he.hp = hp; he.block = 0; he.statuses = { grit: 0, exposed: 0, shaken: 0, bleeding: 0 };
  for (const x of progressSteps(enc(c).progress)) for (const g of x.def.goals) if (g.goal === "symbols" && g.worth !== undefined) (g as { count: number }).count = Math.ceil(hp / g.worth);
});
const lies = (s: GameState, key: string, n: number): GameState => edit(s, (c) => { progressSteps(enc(c).progress).find((x) => x.key === key)!.placed = n; });
const inHand = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid);
/** The first card in hand, at him. */
const throws = (s: GameState, man: string): GameState => play(noir, s, inHand(s)[0]!, him(s, man)!.uid);

/** The case with nothing left but himself and one symbol on `other`, and he stands there. */
function oneShort(id: string, more: More = {}): GameState {
  const { man, other } = CASES[id]!;
  let s = start(noir, { case: id, deck: Array<string>(20).fill("duck"), hp: 400, ...(more.difficulty === undefined ? {} : { difficulty: more.difficulty }), ...(more.relics === undefined ? {} : { relics: [...more.relics] }) });
  // Where he comes later he is let in first.
  for (let i = 0; i < 9 && him(s, man) === undefined; i++) s = end(noir, edit(s, (c) => { const first = progressSteps(enc(c).progress)[0]!; if (countOf(first) !== null && enc(c).progress.beats.length > 1) first.placed = 0; }), []);
  s = edit(s, (c) => {
    for (const x of progressSteps(enc(c).progress)) if (countOf(x) !== null) { x.placed = countOf(x)! - (x.key === other ? 1 : 0); x.filled = x.key !== other; }
  });
  return more.hp === undefined ? s : at(s, man, more.hp);
}
/** The same with that one spent too: any symbol goes on him. */
const open = (id: string, more: More = {}): GameState => { const s = holding(oneShort(id, more), CASES[id]!.fills); return end(noir, s, inHand(s)); };

describe.each(Object.entries(CASES))("%s", (id, { man, step, fills }) => {
  it("his step takes nothing while another step wants symbols, and opens as the last one fills, with the rest of that spend on him", () => {
    const s = holding(oneShort(id), fills, "case_file");
    expect([on(s, step), seen(s, man).lays]).toEqual([[0, null], undefined]);
    // Two symbols that no open step wants are not lost: they wait in the same spend for him.
    const after = end(noir, s, inHand(s));
    const worth = worthOf(id), asks = Math.ceil(him(after, man)!.hp / worth);
    expect(on(after, step)).toEqual([2, asks]);
    expect(seen(after, man).lays).toEqual({ step, worth, placed: 2, toGo: asks - 2 });
  });

  it("what is laid and what is hit add up, and either closes the case, everybody else gone", () => {
    // One more than four of them are worth is five: with 4 there one more closes it, and with 3 it does not.
    const with_ = (laid: number, card: string): GameState => holding(lies(at(open(id), man, 4 * worthOf(id) + 1), step, laid), card);
    const spent = (laid: number): boolean => { const s = with_(laid, "duck"); return closed(end(noir, s, inHand(s))); };
    expect([spent(3), spent(4)]).toEqual([false, true]);
    // A blow that leaves him no more than what lies on him does it in mid turn, and one that leaves him more does not.
    expect([closed(throws(with_(3, "jab"), man)), closed(throws(with_(4, "jab"), man))]).toEqual([false, true]);
  });
});

describe("any symbol on the man himself", () => {
  it("is worth 6 health in Acts 1 and 2, and 12 in Act 3", () => {
    for (const id of Object.keys(CASES)) expect(worthOf(id), id).toBe(noir.content.cases[id as never]!.act === 3 ? A_SYMBOL_IN_ACT_3 : A_SYMBOL);
    expect(Object.values(noir.content.cases).filter((c) => c.beats.some((b) => b.steps.some((x) => x.goals.some((g) => g.goal === "defeat" && g.symbolWorth !== undefined)))).map((c) => c.id).sort()).toEqual(Object.keys(CASES).sort());
  });

  it("twelve on Matron Pruce are 144 off her, and she is down for good, though beaten with a step still open she gets up", () => {
    const { man, step } = CASES["the_quiet_house"]!;
    const s = holding(lies(open("the_quiet_house"), step, 9), "case_file", "duck");
    expect([him(s, man)!.hp, seen(s, man).lays]).toEqual([130, { step, worth: 12, placed: 9, toGo: 2 }]);
    expect(closed(end(noir, holding(lies(open("the_quiet_house"), step, 9), "duck"), [inHand(s)[0]!]))).toBe(false);
    expect(closed(end(noir, s, inHand(s)))).toBe(true);
    let down = throws(holding(at(oneShort("the_quiet_house"), man, 5), "jab"), man);
    expect([closed(down), him(down, man)]).toEqual([false, undefined]);
    for (let i = 0; i < 4 && him(down, man) === undefined; i++) down = end(noir, down, []);
    expect(him(down, man)!.hp).toBe(65);
  });

  // Regression (2026-12-24): the card said "Fill 1", for the last box of the testimony, and its second lay on him.
  it("a card that fills says all it lays, what is left for him once the last step is full among it", () => {
    const s = holding(oneShort("captain_royce"), "stool_pigeon");
    expect(screen(s).hand[0]!.text).toMatch(/^Fill 2\./);
    expect(on(play(noir, s, inHand(s)[0]!), CASES["captain_royce"]!.step)[0]).toBe(1);
  });

  // Regression (2026-12-24): the linen room, filled, sends the sleepers home, Gold Tooth fills 1 for each, and what those
  // lost was taken off the card's own: "Fill -2". Its two are the linen room's last and one on Matron Pruce.
  it("and only what it lays itself, whatever its filling sets off", () => {
    const s = holding(edit(start(noir, { case: "the_quiet_house", deck: Array<string>(20).fill("duck"), relics: ["gold_tooth"] }), (c) => {
      for (const x of progressSteps(enc(c).progress)) if (countOf(x) !== null) { x.placed = countOf(x)! - (x.key === "the_linen_room" ? 1 : 0); x.filled = x.key !== "the_linen_room"; }
    }), "stool_pigeon");
    expect(screen(s).hand[0]!.text).toMatch(/^Fill 2\b/);
  });

  const { man, step } = CASES["captain_royce"]!;
  /** Royce with this health and this much on him, these cards in hand. */
  const royce = (hp: number, laid: number, ...cards: readonly string[]): GameState => holding(lies(at(open("captain_royce"), man, hp), step, laid), ...cards);

  it("says so: his tile, and the line of the text", () => {
    expect(tile(oneShort("captain_royce"), step).text).toBe("Defeat Captain Royce");
    expect(tile(lies(open("captain_royce"), step, 3), step).text).toBe("Defeat Captain Royce, or any symbol, each worth 6 health: 3 here, 26 to go");
  });

  it("a card that puts symbols on the case closes it in mid turn, and so do Bleeding and a card beside the blow, past the spend limit", () => {
    expect([3, 2].map((laid) => closed(play(noir, royce(24, laid, "deduce"), inHand(royce(24, laid, "deduce"))[0]!)))).toEqual([true, false]);
    const bleeds = (n: number): boolean => closed(end(noir, edit(royce(24, 3), (c) => { him(c, man)!.statuses.bleeding = n; }), []));
    expect([bleeds(6), bleeds(5)]).toEqual([true, false]);
    // The Old One-Two: 8 off him, then the card beside it on him, which is a spend more than the turn has.
    const hit = throws(royce(24, 2, "the_old_one_two", "duck"), man);
    expect([on(hit, step), closed(act(noir, hit, { t: "chooseCard", card: cardUid(inHand(hit)[0]!) }).state)]).toEqual([[2, 3], true]);
  });

  it("asks what his health is: less as he is hit, more as he mends, whatever stands between him and a blow", () => {
    const { man, step } = CASES["soldier_dace"]!;
    const dace = lies(at(open("soldier_dace"), man, 60), step, 4);
    expect(seen(dace, man).lays?.toGo).toBe(6);
    expect(seen(throws(holding(dace, "jab"), man), man).lays?.toGo).toBe(5);
    // His manager's sponge.
    const mended = end(noir, dace, []);
    expect([him(mended, man)!.hp, seen(mended, man).lays?.toGo]).toEqual([68, 8]);
    // Block of his, a wound of his and a shaking hand of yours change what a blow does, and not what lies on him.
    const covered = edit(royce(24, 3, "duck"), (c) => { const he = him(c, "captain_royce")!; he.block = 40; he.statuses.exposed = 3; enc(c).player.statuses.shaken = 3; });
    expect([seen(covered, "captain_royce").lays?.toGo, closed(end(noir, covered, inHand(covered)))]).toEqual([1, true]);
  });

  it("where the beaten get up, one laid low by what lies on him stays down, the others run and he counts as beaten", () => {
    for (const id of ["captain_royce", "soldier_dace"]) {
      const { man, step } = CASES[id]!;
      const s = holding(lies(at(open(id, { difficulty: "hard" }), man, 24), step, 3), "duck");
      const r = act(noir, s, spendAction(inHand(s).map((u) => cardUid(u))));
      expect(closed(r.state)).toBe(true);
      expect(JSON.stringify(r.events)).toContain(`"e":"defeated","enemy":${String(him(s, man)!.uid)},"how":"killed"`);
    }
  });

  it("takes nothing while he lies beaten and keeps what is there, and asks what he stood up with", () => {
    const { man, step } = CASES["three_minutes_with_victor"]!;
    const down = throws(holding(lies(at(oneShort("three_minutes_with_victor"), man, 5), step, 3), "jab", "sweet_talk"), man);
    expect([him(down, man), on(down, step)]).toEqual([undefined, [3, null]]);
    // Nothing else would take a lips.
    let up = end(noir, down, inHand(down));
    expect(on(up, step)).toEqual([3, null]);
    for (let i = 0; i < 4 && him(up, man) === undefined; i++) up = end(noir, up, []);
    const s = holding(up, "snoop");
    const opened = end(noir, s, inHand(s));
    expect(on(opened, step)).toEqual([3, Math.ceil(him(opened, man)!.hp / A_SYMBOL)]);
  });

  it("leaves the honey cake to the hand: a card put on it goes there, any other on him", () => {
    const { step } = CASES["three_minutes_with_victor"]!;
    const s = holding(open("three_minutes_with_victor"), "sweet_talk");
    const cake = (x: GameState): number => enc(x).progress.optional!.placed;
    const [plain, put] = [end(noir, s, inHand(s)), end(noir, s, inHand(s), true)];
    expect([on(plain, step)[0] > 0, cake(plain), on(put, step)[0], cake(put) > 0]).toEqual([true, 0, 0, true]);
  });

  it("The Murder Weapon takes nothing off him, or off a step that is full, and he falls to it as to any blow", () => {
    // His step open, every other is full: there is nothing to take, and the blow is a plain one.
    const plain = throws(royce(80, 3, "the_murder_weapon"), man);
    expect([enc(plain).pending, on(plain, step), stepOf(plain, "read_him_his_testimony").placed]).toEqual([null, [3, 12], 3]);
    // One short of it his own is shut and what lies on him cannot be asked for either.
    const asked = throws(holding(lies(at(oneShort("captain_royce"), man, 80), step, 3), "the_murder_weapon"), man);
    expect(observe(noir, asked).legal.map((l) => l.key)).toEqual(["chooseStep:read_him_his_testimony", "doneChoosing"]);
    const torn = act(noir, asked, { t: "chooseStep", step: stepKey("read_him_his_testimony") }).state;
    expect(on(torn, step)).toEqual([3, null]);
    const thrown = act(noir, torn, { t: "doneChoosing" }).state;
    expect([him(thrown, man)!.hp, stepOf(thrown, "read_him_his_testimony").placed]).toEqual([80 - 18, 1]);
    // He falls to it with his testimony torn: his fall is the end of it all the same.
    const low = act(noir, throws(holding(lies(at(oneShort("captain_royce"), man, 15), step, 3), "the_murder_weapon"), man), { t: "chooseStep", step: stepKey("read_him_his_testimony") }).state;
    for (const tier of [0, 1]) expect(closed(act(noir, edit(low, (c) => { for (const x of Object.values(c.run.deck)) if (x.card === "the_murder_weapon") (x as { tier: number }).tier = tier; }), { t: "doneChoosing" }).state)).toBe(true);
  });

  it("a Rewrite of the open step passes his by", () => {
    const more = gameWith({ cards: [skill("asks_more", [], [asksMore(2)])] });
    const s = royce(90, 3, "asks_more");
    expect(on(play(more, s, inHand(s)[0]!), step)).toEqual([3, 15]);
  });

  it("a save from before the rule plays on with it", () => {
    const old = edit(royce(24, 0, "duck", "jab"), (c) => {
      const his = stepOf(c, step) as unknown as { def: { goals: unknown } };
      his.def.goals = [{ goal: "defeat", enemy: man }];
    });
    expect(on(end(noir, old, [inHand(old)[0]!]), step)).toEqual([1, 4]);
    expect(on(throws(edit(old, (c) => void enc(c).piles.hand.reverse()), man), step)[1]).toBe(3);
  });
});
