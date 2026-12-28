// The number on a card, and on Moult, is what then happens: with every relic, every jar and every card that stays in play, through the
// real `step`. Below the two class tests stand the faults that need a set-up of their own, each with the day of December 2026 it was met.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { struckIn } from "../mechanics/tally.ts";
import { blowSaid, perCrack, wordsOver } from "../mechanics/words.ts";
import { N, blowOf, hitOf } from "../wiki/reads.ts";
import { FLICK, Play, able, can, cardOf, costs, enc, end, fight, foe, game, go, hand, her, holding, inHand, might, moult, opens, page, seen, shell, shows, told, until, view, wears } from "./helpers/fight.ts";

const CARDS = Object.values(game.content.cards), of = (...types: readonly string[]): string[] => CARDS.filter((c) => types.includes(c.type) && !c.id.startsWith("jar_")).flatMap((c) => [c.id, `${c.id}+`]);
const ATTACKS = of("attack"), JARS = Object.keys(game.content.favors ?? {});
type With = { readonly relics?: readonly string[]; readonly lasting?: readonly string[]; readonly jar?: string };
/** Every relic, card that stays in play and jar, each by itself, and pairs of those that meet in one blow or one moult. */
const THINGS: readonly With[] = [
  {}, ...Object.keys(game.content.relics).map((r) => ({ relics: [r] })), ...of("habit").map((c) => ({ lasting: [c] })), ...JARS.map((jar) => ({ jar })),
  { relics: ["sledge", "trap"] }, { relics: ["sledge"], lasting: ["rope"] }, { relics: ["trap", "steel"], lasting: ["milk"] }, { relics: ["rasp"], jar: "pepper" }, { relics: ["apron"], lasting: ["tight+"] },
];
const named = ({ relics = [], lasting = [], jar }: With): string => [...relics, ...lasting, jar ?? ""].filter(Boolean).join(", ") || "nothing";
/** A fight against one that stands still, with all of this at work; null where one of them has nothing to do there. */
function having({ relics = [], lasting = [], jar }: With, room = "t_still"): GameState | null {
  const words = [...lasting, ...(jar === undefined ? [] : [`jar:${jar}`])];
  let s = fight(room, lasting.join(" "), { hard: true, relics, jars: jar === undefined ? [] : [jar], might: 4, draws: ATTACKS.map(() => "cut").join(" ") });
  for (const word of words) { if (!able(s, word)) return null; s = go(s, word); }
  return s;
}

/** The ways she can stand there: what attacks count, and what makes one land more than once. */
const STANDS: readonly ((s: GameState) => void)[] = [
  (s) => Object.assign(her(s), { cast: 31 }),
  (s) => { enc(s).player.block = 0; Object.assign(her(s), { stand: { hp: 22, of: 22 }, roped: 1, lost: 1, lostFight: 1, moultsNow: 1, moults: 1, shedNow: 20, shedLast: 20, shedFight: 34, knocked: 9 }); },
  (s) => Object.assign(her(s), { again: 1, twice: 1, cast: 14 }),
];
// 23: two players trusted only the sign over the foe: with the Sledgehammer a card read 11 and took 21. 24: Cut said 14 to a Cracked foe and did 21.
it("an attack says what a foe loses to it, and what it takes of her", () => {
  const wrong: string[] = [];
  let played = 0;
  for (const [k, w] of THINGS.entries()) for (const [n, stand] of STANDS.entries()) {
    const met = having(w);
    if (met === null || (n !== k % STANDS.length && k > 0)) continue;
    // Of each attack the plain side or the better one, in turn.
    const some = ATTACKS.filter((_, i) => i % 2 === (k + (i >> 1)) % 2), s = holding(wears(met, 12, Math.max(4, might(met))), some.join(" ")), [e] = enc(s).enemies, cracked = k % 4 === 3 ? 2 : 0;
    stand(s);
    Object.assign(e!, { hp: 9999, maxHp: 9999, block: 0 });
    e!.statuses.exposed = cracked;
    Object.assign(her(s), { met: {}, metEver: {} });
    const { hand: read } = page(s), ways = legalActions(game, s);
    for (const [i, { uid }] of enc(s).piles.hand.entries()) {
      const act = ways.find(({ action: a }) => a.t === "play" && a.card === uid), went = act === undefined ? null : step(game, s, act.action), { text, cost } = read[i]!, said = blowSaid(text);
      if (went?.ok !== true || went.state.screen.screen !== "encounter" || (cracked > 0 && (said === null || perCrack(text)))) continue;
      played++;
      const now = went.state.screen.enc, lost = 9999 - now.enemies[0]!.hp, paid = 9 - now.player.energy;
      if ((said === null ? null : said.n * said.times) !== lost && !(said === null && lost === 0)) wrong.push(`${some[i]} with ${named(w)}, way ${n}: lost ${lost}: ${text}`);
      if (paid !== cost && !/energy/i.test(text)) wrong.push(`${some[i]} with ${named(w)}, way ${n}: said ${cost} energy, took ${paid}`);
    }
  }
  expect(wrong).toEqual([]);
  expect(played).toBeGreaterThan(0.4 * THINGS.length * ATTACKS.length);
});

/** What a card's words say it gives of Shell, and what it gives. */
const gain = /[Gg]ain (\d+) Shell/, gives = (s: GameState, id: string): number => { const out = go(s, id), on = (x: GameState): number => shell(x) + (her(x).stand?.hp ?? 0); return on(out) - on(s); };
const SHELL = of("skill").filter((id) => { const s = fight("t_still", id), says = gain.exec(inHand(s, id.replace("+", "")).text); return says !== null && able(s, id) && gives(s, id) === Number(says[1]); });
// 23, 24: with the Pot of Axle Grease or the Wallfish's Tongue a card promised Shell, took its energy and gave none; with Keep the Scraps a
// Plate said "Gain 0 Shell" on a full shell, and put 7 in front of her.
it("a card that says how much Shell it gives gives that much, and one that would give none is refused", () => {
  const wrong: string[] = [];
  for (const [k, w] of THINGS.entries()) for (const worn of w.relics === undefined ? [k % 2 === 0 ? 0 : N.holds] : [0, N.holds]) {
    const met = having(w);
    if (met === null) continue;
    const s = holding(wears(met, worn), SHELL.join(" ")), { hand: read } = page(s);
    for (const [i, id] of SHELL.entries()) {
      const { text, playable, why } = read[i]!, says = Number(gain.exec(text)?.[1] ?? 0) * (text.includes("Happens twice.") ? 2 : 1);
      if (!playable) { if (says > 0 && worn === 0 && (why ?? "") === "") wrong.push(`${id} with ${named(w)} is refused: ${text}`); continue; }
      const out = go(s, id);
      // One that sets off a moult or a blow does something else as well, and so does one that asks for a card first.
      if (enc(out).pending !== null || her(out).moults > her(s).moults || foe(out, "still").hp < foe(s, "still").hp) continue;
      if (gives(s, id) !== says || (says === 0 && /^Gain \d+ Shell\.$/.test(text))) wrong.push(`${id} with ${named(w)} in ${worn} Shell gave ${gives(s, id)}: ${text}`);
    }
  }
  expect(SHELL.length).toBeGreaterThan(9);
  expect(wrong).toEqual([]);
});

// 23: the button said 2 and the moult gave 4 (the Shoehorn), said 7 and gave 6 (A Size Too Small+ and the Bloody Apron).
it("Moult gives the Might and takes the energy and the health that the button says, the first of a turn and the next", () => {
  const wrong: string[] = [];
  for (const w of THINGS) {
    const met = having(w);
    if (met === null) continue;
    const old = wears(end(wears(met, 20)), 20);
    (her(old) as unknown as { things: { lost: number } }).things.lost = 23;
    const again = able(old, "moult") ? wears(moult(old), 0) : old;
    for (const [what, s] of [["in new Shell", wears(met, 20)], ["in old Shell", old], ["with none of it left", wears(old, 0)], ["once more", again], ["once more, dressed", wears(again, 20)]] as const) {
      const { why, might: gives, cost, health } = view(s).moult;
      if ((why === null) !== able(s, "moult")) wrong.push(`${named(w)}, ${what}: ${why}`);
      if (!able(s, "moult")) continue;
      const out = moult(s), got = [might(out) - might(s), 9 - enc(out).player.energy, s.run.hp - out.run.hp];
      if (JSON.stringify(got) !== JSON.stringify([gives, cost, health])) wrong.push(`${named(w)}, ${what}: said ${[gives, cost, health]}, came ${got}`);
    }
  }
  expect(wrong).toEqual([]);
});

/** Every way a card comes to cost nothing, with a Crusher+ in the hand at the end of it. */
const FREE: Readonly<Record<string, readonly [hand: string, script: string, setup?: { readonly relics?: readonly string[]; readonly jars?: readonly string[]; readonly draws?: string }]>> = {
  "Oil for New Joints": ["pay crusher+", "pay moult", { relics: ["oil"] }], "Nothing in the Way+": ["pay crusher+ teneral+", "pay teneral moult"],
  "Ammonia Rag": ["pay", "pay jar:ammonia", { jars: ["ammonia"], draws: "crusher+ crusher+ crusher+ crusher+ crusher+ crusher+" }], "The Robber's Thumb": ["pay crusher+", "pay crusher end", { relics: ["thumb"], draws: "plate plate plate plate plate plate" }],
  "Everything Must Go": ["pay cut crusher+", "pay cut", { relics: ["fare"] }],
};
// 23: a Crusher+ after a moult with Oil for New Joints cost 1 with the Sledgehammer, and with Everything Must Go: "costs nothing" wins. 24: one
// that showed 0 took 8 Shell with Pay in Shell out.
it("a card takes the energy and the Shell it says, and one that costs nothing takes none, whatever makes it dearer", () => {
  const wrong: string[] = [];
  const ways: typeof FREE = { ...FREE, nothing: ["pay crusher+", "pay"], "the Nippers": ["pay crusher+", "pay", { relics: ["nippers"] }], "Quick Hook": ["pay crusher+", "pay", { relics: ["gaff"] }] };
  for (const [way, [cards, script, setup = {}]] of Object.entries(ways)) for (const dear of [[], ["sledge"]]) {
    const s = go(fight("t_hits", cards, { shell: 20, ...setup, relics: [...(setup.relics ?? []), ...dear] }), script);
    for (const energy of [0, 1, 9]) for (const worn of [0, 20]) {
      const now = wears(s, worn);
      enc(now).player.energy = energy;
      const { cost, text } = inHand(now, "crusher"), takes = [cost, Number(/Costs (\d+) Shell/.exec(text)?.[1] ?? 0)];
      // Nothing in the Way+ is for one who is Soft.
      if (way in FREE && cost !== 0 && !(way.startsWith("Nothing") && worn > 0)) wrong.push(`${way} ${dear}: costs ${cost}`);
      if (!able(now, "crusher")) { if (cost === 0) wrong.push(`${way} ${dear}: refused at 0`); continue; }
      const out = go(now, "crusher"), took = [energy - enc(out).player.energy, worn - shell(out)];
      if (`${took}` !== `${takes}`) wrong.push(`${way} ${dear}, ${energy} energy, ${worn} Shell: said ${takes}, took ${took}`);
    }
  }
  expect(wrong).toEqual([]);
});

// 23: Hold of a Leg read 12 and took 24, and the sign on the foe left her Might out: 6 where 14 came.
it("a blow that comes later is the number on the card, and on the foe she holds", () => {
  for (const relic of [undefined, ...Object.keys(game.content.relics)]) for (const card of ["grip", "grip+"]) {
    const s = fight("t_still", card, { hard: true, relics: relic === undefined ? [] : [relic], might: 4 }), [, takes, more] = /takes (\d+)(?:.*?(\d+) more each time)?/.exec(inHand(s, "grip").text)!, held = new Play(go(s, card));
    // What else is on the foe is the sign's to say.
    held.foe().statuses.exposed = 0;
    const sign = held.view.held.reduce((n, h) => n + h.n, 0), first = held.took("end");
    expect([first, sign, (held.foe().statuses.exposed = 0, new Play(wears(held.state, 0)).took("end"))], `${card} with ${relic}`).toEqual([Number(takes), Number(takes), Number(takes) + Number(more ?? 0)]);
  }
  for (const [card, then, room] of [["busy", "plate", "t_still"], ["rivets", "plate", "t_still"], ["holding", "arm end", "t_still"], ["isthat", "end", "t_hits"]] as const) for (const up of ["", "+"]) {
    const s = fight(room, `${card}${up} plate arm`, { shell: 20, might: 4 }), [, twice, n] = /(twice )?(?:for |takes |foe: )(\d+)/.exec(inHand(s, card).text)!, p = new Play(go(s, card));
    if (card === "holding") p.go("arm");
    expect(p.took(then === "arm end" ? "end" : then), `${card}${up}`).toBe(Number(n) * (twice === undefined ? 1 : 2));
  }
});

it("held over one of two foes a card says what that one loses", () => {
  for (const card of ["cut", "crusher", "room"]) {
    const s = fight("t_still_still", card, { shell: 10 });
    enc(s).enemies[1]!.statuses.exposed = 2;
    const loses = enc(s).enemies.map((e, i) => {
      const said = blowSaid(wordsOver(encSim({ game, state: s, log: createLog(false) }), enc(s).piles.hand[0]!.uid, e.uid)!)!, took = new Play(s).took(`${card}@${i + 1}`, i + 1);
      expect(said.n * said.times, `${card} at ${i + 1}`).toBe(took);
      return took;
    });
    expect(loses[1]!, card).toBeGreaterThan(loses[0]!);
    // Beside two who would both lose more it says that before it is held over either.
    enc(s).enemies[0]!.statuses.exposed = 2;
    const both = blowSaid(inHand(s, card).text)!;
    expect(both.n * both.times, card).toBe(loses[1]);
  }
});

// 23: Cut read 10 against one foe and 6 against two, and "Deal 0 damage" beside a Corpse-carrier; "(NaN hits)" across from the Taster. 28: with Gin Trap on, "twice" was gone beside the Taster. 23: Brace
// read 29 where the blow was halved to 14, and with the next hits sure to miss.
it("a hand reads the same whoever stands there; what counts the blow that is coming reads that", () => {
  const all = of("attack", "skill", "habit").filter((c) => !["brace", "chin+", "comeon+"].includes(c));
  const reads = (room: string, exposed = 0): readonly string[] => {
    const s = fight(room, all.join(" "), { hard: true, relics: ["sinkers", "trap"], shell: 24, might: 3 });
    enc(s).player.statuses.shaken = 1;
    for (const e of enc(s).enemies) e.statuses.exposed = exposed;
    return page(s).hand.map((c) => c.text);
  };
  const one = reads("a1_stag");
  for (const beside of [reads("a1_sextons"), reads("a1_heap"), reads("a3_table")]) expect(beside).toEqual(one);
  // All of them Cracked, it is what any of them would lose.
  expect(reads("a1_sextons", 2)).toEqual(reads("a1_stag", 2));
  expect(one.filter((text) => text.includes("NaN"))).toEqual([]);
  for (const room of ["a1_trapjaw", "a1_keds", "a1_sextons"]) for (const on of [{}, { wedge: 1 }, { slip: 1 }]) {
    const s = fight(room, "brace", { hard: true });
    Object.assign(her(s), on);
    expect(Number(/\((\d+)\)/.exec(inHand(s, "brace").text)?.[1] ?? 0), room).toBe(page(s).incoming!.total);
  }
});

describe("words that said more or less than they did", () => {
  const paid = (hand: string, script: string, relics: readonly string[] = [], room = "a1_stag"): number => might(go(fight(room, hand, { hard: true, shell: 30, relics }), script));
  it("23: the Camp Bed makes more of a moult, and not of Let Them Do It; two copies of that each pay", () => {
    const ways = [["cut", "moult"], ["letthem", "letthem end"], ["half", "half"]] as const, [plain, abed] = [[], ["bed"]].map((relics) => ways.map(([hand, script]) => paid(hand, script, relics)));
    expect([plain![1]! > 0, abed]).toEqual([true, [2 * plain![0]!, plain![1], plain![2]]]);
    expect(paid("letthem letthem+", "letthem letthem+ end")).toBe(paid("letthem", "letthem end") + paid("letthem+", "letthem+ end"));
  });
  it("23: Can't Keep a Thing On sees the Shell of the cards that give it in a way of their own", () => {
    for (const card of ["buckram", "buckram+", "takedoor", "takedoor+", "climb", "climb+"]) {
      const s = go(fight("t_still", `cant ${card}`), "cant");
      her(s).cast = 12;
      expect(her(go(s, card)).moults, card).toBe(1);
    }
  });
  it("23: with Milk Claws a moult with no attack after it adds no hit", () => {
    const p = new Play(fight("t_still", "milk cut", { shell: 15 })).go("milk"), cut = hitOf("cut").n;
    for (let k = 0; k < 3; k++) p.state = end(moult(wears(p.state, 15)));
    expect([0, 1].map(() => { p.state = holding(wears(p.state, 0, 0), "cut"); return p.took("cut"); })).toEqual([2 * cut, cut]);
  });
  it("23: what comes as her turn ends comes once: Rivet It Shut, the Thickness Gauge", () => {
    expect(paid("rivet", "rivet end", [], "a1_watchman")).toBe(30 / N.per);
    const [bare, gauge] = [[], ["gauge"]].map((relics) => enc(end(fight("a1_watchman", "", { relics, shell: 30 }))).player.energy);
    expect(gauge! - bare!).toBe(1);
  });
  it("23: Skin and All keeps her Shell on, and a moult after it in the same turn pays for none of it again", () => {
    const s = go(wears(end(fight("a1_watchman", "skin plate", { shell: 20, draws: "" })), 20), "skin");
    expect([shell(s), view(s).moult.might, might(moult(s)) - might(s)]).toEqual([20, 0, 0]);
  });
  it("23: with the Gin Trap only the blow of an attack comes twice, and once after a moult that turn", () => {
    const p = (first: string) => { const x = new Play(go(fight("t_still", "nut", { relics: ["trap"], shell: 15 }), first)), on = x.might; return [x.took("nut") - 0, x.foe().statuses.exposed, on]; }, { n } = hitOf("nut");
    const [twice, cracked] = p(""), [once, same, on] = p("moult");
    expect([twice, cracked, once]).toEqual([2 * n, same, n + on!]);
  });
  it("23: hits left when a card's foe has fallen are lost, but for the Chained Collars; none kills a Blackbeetle as it gets up", () => {
    const left = (room: string, relics: readonly string[]) => enc(go(fight(room, "four", { hard: true, relics, foes: [1, 50] }), "four")).enemies.map((e) => e.hp);
    expect([left("a3_coursers", []), left("a3_coursers", ["couple"])[0]! < 50, left("a2_beetles", [])]).toEqual([[50], true, [1, 50]]);
  });
  it("25: with the Tin Funnel, Twice-Ground Pepper works twice as every jar does: the next card happens three times", () => {
    const took = (relics: readonly string[]) => new Play(fight("t_still", "cut", { relics, jars: ["pepper"] })).go("jar:pepper").took("cut"), { n } = hitOf("cut");
    expect([took([]), took(["funnel"])]).toEqual([2 * n, 3 * n]);
  });
  it("25: with the Chained Collars nothing goes on to another foe from hits that came to nothing on one that still stands", () => {
    // The Lord at the Claw goes no lower than a quarter till the claw has come down, and all four hits are more than that.
    const s = wears(fight("a3_nineteen", "four", { hard: true, relics: ["couple"] }), 0, 500);
    enc(s).enemies[0]!.block = 0;
    // The three who stand before it have to be out of the way, or the hits would go on to itself.
    s.screen = { ...s.screen, enc: { ...enc(s), enemies: [...enc(s).enemies].sort((x, y) => Number((x.enemy as string) === "lord_claw") - Number((y.enemy as string) === "lord_claw")) } } as never;
    const others = (at: GameState): number[] => enc(at).enemies.filter((e) => (e.enemy as string) !== "lord_claw").map((e) => e.hp);
    expect(others(go(s, "four@lord_claw"))).toEqual(others(s));
  });
  it("23: Feel It Tomorrow has every blow of every foe wait, whatever it goes past", () => {
    const took: string[] = [], late = new Set<string>();
    for (const room of Object.keys(game.content.cases).filter((c) => c.startsWith("a"))) for (let s = fight(room, "", { hard: true, hp: 9000 }), turn = 1; turn <= 4; turn++, s = end(wears(s, 400))) {
      // Two of them: the Taster has the first card of any turn.
      const two = holding(wears(s, 12), "tomorrow tomorrow"), one = able(two, "tomorrow") ? go(two, "tomorrow") : null, put = one !== null && able(one, "tomorrow") ? go(one, "tomorrow") : null;
      if (put === null) continue;
      if (put.run.hp < s.run.hp || /hits for [^.]* you take \d/.test(told(put, "end"))) took.push(`${room}, turn ${turn}`);
      if (her(end(put)).due > 0) late.add(room);
    }
    expect([took, late.has("a1_stag"), late.has("a1_bitten")]).toEqual([[], true, true]);
  });
  it("23: \"You lose 3 to Leaking\", with nothing Leaking: what took it is named", () => {
    const once = (card: string) => wears(moult(go(fight("a1_watchman", card, { shell: 20 }), card === "already" ? "" : card)), 20);
    expect(told(once("already"), "moult")).toMatch(/You lose \d+ health to Already Split\./);
    expect(told(once("paper"), "moult")).toMatch(/You lose \d+ health to One After Another\./);
    const later = go(fight("a1_watchman", "tomorrow"), "tomorrow");
    her(later).due = 5;
    expect(told(later, "end")).toContain("You lose 5 health to Feel It Tomorrow.");
  });
  it("24: with her Shell on the nail she ends her turn Soft for Oiled Silk too", () => {
    const nailed = (relics: readonly string[]) => shell(go(fight("t_hits", "nail", { shell: 15, relics }), "nail end"));
    expect([nailed([]) < 15, nailed(["silk"])]).toEqual([true, 15]);
  });
  it("24: only over a foe that eats stands that a moult makes it stop eating", () => {
    const over = (card: string) => seen(go(end(fight("a1_watchman", card, { shell: 30, draws: `${card} ${card} ${card} ${card} ${card}` })), card), "watchman")!.traits!.map((t) => t.says).join(" ");
    expect([over("chew").includes("stops eating"), over("wait").includes("eating")]).toEqual([true, false]);
  });
  it("24: Not Yet beside Long Belt keeps the energy once", () => {
    const next = (relics: readonly string[], script: string) => enc(go(opens("a1_watchman", "notyet plate cut cut crusher", { relics }), script)).player.energy;
    expect([next(["belt"], "end"), next(["belt"], "notyet")]).toEqual([next([], "notyet"), next([], "notyet")]);
  });
  it("25: Drop Your Guard does not say that nobody is about to hit her while those in the suit are, whom she cannot reach", () => {
    const s = fight("a3_nineteen", "drop", { shell: 20 }), pull = moult(s);
    expect([page(s).incoming!.lost > 0 || page(pull).incoming!.lost > 0, able(pull, "drop"), inHand(pull, "drop").why]).toEqual([true, false, "You cannot reach whoever is about to hit you."]);
  });
  it("24: a foe shut in is hit by nothing that hits back or holds on", () => {
    expect(new Play(go(fight("a1_watchman", "isthat shutin holding arm", { shell: 15 }), "isthat holding arm moult shutin")).took("end")).toBe(0);
  });
  it("24: \"Gain 0 Shell\" says which relic keeps it off her", () => {
    const why = (relic: string, first = "") => inHand(go(fight("a1_watchman", "plate", { relics: [relic], shell: 5 }), first), "plate").why ?? "";
    expect([why("rasp"), why("bed", "moult")].map((x) => x.replace(/^The /, "").split(":")[0])).toEqual(["Wallfish's Tongue", "Camp Bed"]);
  });
  it("28: a card that moults her with nothing on tells the Might the Shoehorn lends it, and the health it takes", () => {
    for (const relics of [["shoehorn"], ["shoehorn", "bed"]]) {
      const s = go(fight("a1_watchman", "split+", { relics, shell: 5 }), "moult"), after = go(s, "split"), says = inHand(s, "split").text.replaceAll("\u00a0", " ");
      expect([/\((\d+)\)/.exec(says)?.[1], /Costs (\d+) health\./.exec(says)?.[1]].map(Number)).toEqual([might(after) - might(s), s.run.hp - after.run.hp]);
      expect(might(after)).toBeGreaterThan(might(s));
    }
  });
  it("28: a card that gives Shell after the next moult says none beside Don't Let It Set, as the moult gives none", () => {
    for (const id of ["eyes", "eyes+"]) {
      const s = go(fight("a1_watchman", `set ${id}`, { shell: 20 }), "set"), says = inHand(s, "eyes").text.replaceAll("\u00a0", " ");
      expect([says.includes("gain 0 Shell"), shell(moult(go(s, "eyes")))]).toEqual([true, 0]);
    }
  });
  it("28: a card that would only give Shell can be fed to the Taster by whoever gains none, or has no room for any", () => {
    const fed = (relics: string[], shell: number, first = "") => { const s = go(fight("a3_table", "plate plate", { relics, shell }), first), after = go(s, "plate"); return [able(s, "plate"), able(after, "plate")]; };
    expect([fed(["rasp"], 5), fed(["bed"], 5, "moult"), fed([], 30)]).toEqual([[true, false], [true, false], [true, false]]);
  });
});

describe("relics and jars", () => {
  it("24: the Shoehorn lets her press Moult again in the same turn, for 2 health, and without it she cannot", () => {
    const again = (relics: readonly string[]) => { const s = wears(moult(fight("a1_watchman", "", { shell: 20, relics })), 20); return able(s, "moult") ? s.run.hp - moult(s).run.hp : null; };
    expect([again([]), again(["shoehorn"])! > 0]).toEqual([null, true]);
  });
  it("25: with the Shoehorn the first moult she makes by herself asks no health, though a card has moulted before it, Soft or not", () => {
    for (const on of [0, 20]) {
      const s = wears(go(fight("a1_watchman", "split", { shell: 20, relics: ["shoehorn"] }), "split"), on), first = moult(s), again = wears(first, on);
      expect([view(s).moult.health, s.run.hp - first.run.hp, again.run.hp - moult(again).run.hp], `${on} Shell`).toEqual([0, 0, 2]);
    }
  });
  it("23: the Belt Hook keeps the card that costs the most, and none that cannot be played", () => {
    expect(hand(end(fight("a1_watchman", "grit_in cut crusher plate", { relics: ["hook"], shell: 15, draws: "cut cut cut cut cut cut" })))).toEqual(expect.not.arrayContaining(["grit_in"]));
    expect(hand(end(fight("a1_watchman", "grit_in cut crusher plate", { relics: ["hook"], shell: 15, draws: "cut cut cut cut cut cut" })))[0]).toBe("crusher");
  });
  it("23: the view says that the Bit of Fence halves a blow while she is Soft, and no longer once she is not", () => {
    const s = fight("a1_trapjaw", "plate", { relics: ["wedge"] });
    expect([view(s).halved, view(go(s, "plate")).halved]).toEqual([true, false]);
  });
  // The page said "Foes do half damage this turn, as long as you stay Soft", and the Thumb-splitter's arm, brought down by a card, did 44 to her for 22.
  it("27: the Bit of Fence halves a blow she brings down in her own turn while she is Soft, and in Shell it does not", () => {
    const sum = (all: Readonly<Record<number, number>>): number => Object.values(all).reduce((n, x) => n + x, 0), struck: number[] = [], lost = (relics: readonly string[], shell: number, script: string): number => {
      const s = holding(wears(until(fight("a2_thumb", "", { relics }), "thumb_splitter", "blow", 25), shell), "cut"), then = go(s, script);
      struck.push(sum(struckIn(enc(then))) - sum(struckIn(enc(s))));
      return s.run.hp - then.run.hp;
    };
    const whole = lost([], 0, "cut");
    expect([whole, lost(["wedge"], 0, "end"), lost(["wedge"], 0, "cut")]).toEqual([whole, whole / 2, whole / 2]);
    // The page says it beforehand, by what the blow then comes to.
    expect(struck).toEqual([whole, whole / 2, whole / 2]);
    expect(lost(["wedge"], 5, "cut")).toBe(lost([], 5, "cut"));
  });
  // The Dowager struck for up to 396 and hit nothing for 90 turns: a miss kept over a foe's quiet turn, and the Lid held in every turn that called for it.
  it("23: the Dowager lands a hit on her who has Oiled Silk, the Pot of Axle Grease or Number Nine's Lid", () => {
    for (const [relic, card] of [["silk", "cut"], ["grease", "plate"], ["hinge", ""]] as const) {
      let s = fight("a3_dowager", "", { hard: true, relics: [relic], draws: "cut cut cut cut cut cut cut cut cut cut" }), landed = false;
      for (let turn = 0; turn < 20 && !landed; turn++) { const now = go(holding(wears(s, 0), card), card); for (const e of enc(now).enemies) e.hp = 300; landed = costs(now) > 0; s = end(now); }
      expect(landed, relic).toBe(true);
    }
  });
  it("23: Number Nine's Lid keeps off the first blow and no other, only with 2 energy left, and a turn without a blow does not use it up", () => {
    const lands = (energy: number): boolean[] => {
      let s = fight("a3_dowager", "", { hard: true, relics: ["hinge"] });
      return Array.from({ length: 8 }, () => {
        const now = wears(s, 0), bare = structuredClone(now);
        enc(now).player.energy = energy;
        bare.run.relics = [];
        for (const e of [...enc(now).enemies, ...enc(bare).enemies]) e.hp = 300;
        s = end(now);
        return costs(bare) === 0 ? [] : [s.run.hp < now.run.hp];
      }).flat();
    };
    expect(lands(2)).toEqual(lands(2).map((_, k) => k > 0));
    expect([lands(2).length > 2, lands(1).every(Boolean)]).toEqual([true, true]);
  });
  // Quicklime that ended the fight was still on the belt after it.
  it("23: a jar is gone once it is used, also where it ends the fight", () => {
    for (const jar of JARS) {
      const s = go(fight("t_still", "spall", { jars: [jar], shell: 15, foes: [1] }), "spall");
      if (able(s, `jar:${jar}`)) expect(go(s, `jar:${jar}`).run.favors ?? [], jar).toEqual([]);
    }
    expect(go(fight("t_still", "", { jars: ["lime"], foes: [1] }), "jar:lime").screen.screen).toBe("reward");
  });
  it("23: a jar that is a moult is refused where she cannot moult, and says why", () => {
    const s = fight("a1_watchman", "", { jars: ["guts", "chalk"], shell: 15 }), why = (x: GameState) => [able(x, "jar:guts"), page(x).rack!.find((r) => r.card.uid === enc(s).rack![0]!.card)!.card.why ?? ""];
    expect([why(s), why(moult(s))[0], why(go(s, "jar:chalk"))[0], [moult(s), go(s, "jar:chalk")].every((x) => why(x)[1] !== "")]).toEqual([[true, ""], false, false, true]);
  });
});
