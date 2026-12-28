// What foes said and did not do, or did and did not say: each was met by somebody who played, on the day of December 2026 that stands above it.
// Where the fault could be any foe's, every foe is asked, as it stands in the rooms of the game.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import { nameActions } from "../../../packages/protocol/src/index.ts";
import { DRAGS, beastsIn } from "../mechanics/beasts.ts";
import { able, cardOf, costs, does, enc, end, fight, foe, foes, game, go, her, holding, inFight, inHand, loyIn, mark, moult, page, play, says, seen, shell, shows, sum, until, wears } from "./helpers/fight.ts";

const ROOMS = Object.keys(game.content.cases).filter((id) => /^a[123]_/.test(id)), LOYS_NINE = "loy_number_nine";
const foeAt = (s: GameState, uid: number) => page(s).enemies.find((e) => e.uid === uid);
type Shown = NonNullable<ReturnType<typeof foeAt>>;
/** What its hits come to, as they stand over it. */
const hits = (e: Shown | undefined): number => sum((e?.intent?.parts ?? []).map((p) => (p.part === "hit" ? p.perHit * p.hits : 0)));
/** The blow it says it makes next turn. */
const next = (e: Shown | undefined): number => e?.traits?.find((t) => t.id === "next")?.n ?? 0;
/** It draws a blow back now. (A Blackbeetle as it cleans its feelers does not: it comes at a moult whatever it is at.) */
const draws = (e: Shown): boolean => e.enemy !== "blackbeetle" && (e.intent?.parts ?? []).some((p) => p.part === "mech" && /^\d+ next turn$/.test(p.text ?? ""));

/** Every foe the first time it shows each of its moves to somebody who only ends her turns, in 20 Shell. */
function met(): readonly { readonly s: GameState; readonly room: string; readonly at: number; readonly e: Shown }[] {
  const had = new Set<string>(), out: ReturnType<typeof met>[number][] = [];
  for (const room of ROOMS) for (let s = fight(room, "", { hp: 9000, shell: 20 }), turn = 1; turn <= 6 && inFight(s); turn++, s = wears(end(s), 20)) {
    const fresh = enc(s).enemies.flatMap((e, at) => (e.intent === null || had.has(`${e.enemy} ${e.intent.action}`) ? [] : [{ at, is: `${e.enemy} ${e.intent.action}` }]));
    for (const { at, is } of fresh) if (!had.has(is)) { had.add(is); out.push({ s, room, at, e: page(s).enemies[at]! }); }
  }
  return out;
}
const MET = met();

// 23: a moult as the foe wound up drew its lunge and put the blow off, so that a good player never saw the Stag throw. 23: "54 next turn" was
// said to one who was Cracked for one turn more, and 36 landed.
it("a blow drawn back comes the turn after, for what it said, whether she moults or not", () => {
  const wrong: string[] = [], drew = new Set<string>();
  for (const { s: was, room, e } of MET.filter((x) => draws(x.e))) {
    const s = wears(was, 20), after = (x: GameState) => foeAt(wears(end(x), shell(x)), e.uid);
    enc(s).turn = DRAGS.from - 1;
    enc(s).player.statuses.exposed = 2;
    const blow = after(s)!.intent!.action;
    for (const now of able(s, "moult") ? [s, moult(s)] : [s]) {
      const told = next(foeAt(now, e.uid)), then = after(now);
      if (then?.intent?.action !== blow || hits(then) !== told) wrong.push(`${room}, ${e.enemy}, ${now === s ? "she waits" : "she moults"}: told ${told}, came ${then?.intent?.text}`);
    }
    drew.add(e.enemy);
  }
  expect([wrong, drew.size > 12]).toEqual([[], true]);
});

// 23: she gave the Watchman a limb to chew as it opened its wing-cases, and it charged with wings it had never opened.
it("one kept from drawing a blow back draws it back again; one made to do it at once has done it", () => {
  const wrong: string[] = [], asked = new Set<string>();
  for (const { s, room, e } of MET.filter((x) => draws(x.e))) {
    const alone = holding(s, "chew over"), now = (x: GameState) => foeAt(x, e.uid)?.intent?.action, winds = now(s), blow = now(end(s));
    enc(alone).enemies = enc(alone).enemies.filter((x) => x.uid === e.uid);
    // With limbs to spare: short of them she is carried off, whatever was drawn back.
    Object.assign(her(alone), { grown: 5 });
    for (const [card, ...then] of [["chew", winds, blow], ["over", blow]] as const) if (able(alone, card)) {
      let x = play(alone, card);
      const came = then.map(() => now((x = end(x))));
      if (`${came}` !== `${then}`) wrong.push(`${room}, ${e.enemy}, ${card}: ${came} where ${then} was to come`);
      asked.add(e.enemy);
    }
  }
  expect([wrong, asked.size > 12]).toEqual([[], true]);
});

// 23: one hand fed a whole room every turn, and He Can Have That took every move from the Dowager, the Robber and Loy.
it("what ate this turn makes its move the next, and eats nothing before that is over", () => {
  const wrong: string[] = [], ate = new Set<string>();
  for (const room of ROOMS) {
    const first = fight(room, "chew", { hp: 9000, shell: 20 }), { uid, enemy } = enc(first).enemies[0]!, moves = (s: GameState) => enc(s).enemies.find((e) => e.uid === uid)?.intent?.hesitate === false;
    const feeds = (s: GameState) => { const at = enc(s).enemies.findIndex((e) => e.uid === uid), given = holding(wears(s, 20), "chew"); Object.assign(her(given), { grown: 9 }); return at >= 0 && able(given, `chew@${at + 1}`) ? play(given, "chew", `${at + 1}`) : null; };
    if (ate.has(enemy)) continue;
    const fed = feeds(first);
    // A Taster beside it had the card instead.
    if (fed === null || moves(fed)) continue;
    ate.add(enemy);
    const then = end(fed), signs = foeAt(then, uid)?.traits?.some((t) => t.id === "sated");
    if (feeds(then) !== null || !moves(then) || signs !== true || (moves(end(then)) && feeds(end(then)) === null)) wrong.push(`${room}, ${enemy}`);
  }
  expect([wrong, ate.size > 25]).toEqual([[], true]);
});

// 23: the Wallfish was fed behind its door, and at her moult it came out for a scent that its page said it cannot smell in there.
it("a Wallfish that ate behind its door does not come out at a moult", () => {
  const s = fight("a1_wallfish", "cut chew", { shell: 20, might: 900 }), shut = go(s, "cut"), out = go(shut, "chew moult");
  expect([shut, out].map((x) => foe(x, "wallfish").intent!.action)).toEqual(["shut", "shut"]);
  expect(foe(out, "wallfish").intent!.hesitate).toBe(true);
});

// 23: one Blackbeetle dead and the other up without its head, and Plate, Milk Claws and Stand It Up were refused: "It ate last turn."
it("a card that is aimed at nobody can be played with nobody there to touch", () => {
  const s = go(fight("a2_beetles", "cut cut plate milk stand", { foes: [1, 1] }), "cut@1 cut@2");
  her(s).cast = 9;
  expect([enc(s).enemies.length > 0, ...["plate", "milk", "stand"].map((card) => able(s, card))]).toEqual([true, true, true, true]);
});

// 23: the Tongue's guards came with the third card, for a card had been counted by the time it was asked; and a jar was taken for one.
it("the King's Tongue lets her play three cards, and a jar is no card to it, nor to anybody", () => {
  const signs = (s: GameState) => JSON.stringify(page(s).enemies.map((e) => [e.intent?.action, e.traits])), broken = (s: GameState): boolean => signs(s).includes("Broken");
  const orders = Array.from({ length: 40 }, (_, k) => fight("a3_tongue", "cut cut cut cut", { jars: ["spirit"], seed: k + 1 })).find((s) => signs(s).includes("Three things each"))!;
  expect(["cut cut cut", "cut cut cut jar:spirit", "cut cut cut cut"].map((script) => broken(go(orders, script)))).toEqual([false, false, true]);
  const counted = ROOMS.filter((room) => [fight(room, "cut", { jars: ["spirit"] }), go(fight(room, "cut cut", { jars: ["spirit"] }), "cut")].some((s) => inFight(s) && signs(go(s, "jar:spirit")) !== signs(s)));
  expect(counted).toEqual([]);
});

// 23: each card was said to make "the next one 2 harder", and each of its hits was.
it("behind its door Number Nine says how much more each hit is for the cards she plays, in Loy's shell too", () => {
  for (const [s, id] of [[until(fight("a2_nine"), "number_nine", "shut"), "number_nine"], [loyIn(LOYS_NINE), LOYS_NINE]] as const) {
    const each = (now: GameState): number => { const [hit] = foeAt(end(now), foe(now, id).uid)!.intent!.parts; return hit?.part === "hit" ? hit.perHit : 0; }, three = go(holding(s, "plate plate plate"), "plate plate plate");
    expect([foe(s, id).intent!.action, each(three) > each(s), says(three, id, "counted")]).toEqual(["shut", true, `Each hit: ${each(three) - each(s)} more.`]);
  }
});

// 23: the 39 of the one and the 60 of the other came on turn 2, and turn 1 told of neither.
it("the Doorhead and the Master Gunner say a turn before what they strike for", () => {
  let s = fight("a3_embrasure", "", { shell: 60 }), struck = 0;
  for (let turn = 1; turn <= 6; turn++) {
    const told = page(s).enemies.map(next);
    s = wears(end(s), 60);
    expect(page(s).enemies.map(hits), `turn ${turn}`).toEqual(told);
    struck += sum(told);
  }
  expect(struck).toBeGreaterThan(0);
});

// 25: "Kill it now and it fires 28 as it falls", and it fired 41: so late on Hard its blow is three hits, and the shot as it falls is one.
it("a Master Gunner fires as it falls what its sign says, and shows its blow as it comes, on every stop", () => {
  // 28: with the Bit of Fence up the sign over its head said 40, and killed it fired 80.
  for (const stop of [1, 12]) for (const cast of [0, 17]) for (const relics of [[], ["wedge"]]) {
    const s = structuredClone(holding(until(fight("a3_battery", "", { hard: true, stop, relics }), "master_gunner", "fires", relics.length === 0 ? 0 : 5), "cut")), gunner = foe(s, "master_gunner");
    her(s).cast = cast;
    enc(s).player.block = 0;
    Object.assign(gunner, { hp: 1, block: 0 });
    const lands = (n: number): number => (relics.length === 0 ? n : Math.floor(n / 2)), [hit] = seen(s, "master_gunner")!.intent!.parts, blow = hit?.part === "hit" ? `It fires ${lands(hit.perHit)} now${hit.hits > 2 ? `, ${hit.hits} times` : hit.hits === 2 ? ", twice" : ""}.` : "";
    expect([mark(s, "master_gunner", "primed"), says(s, "master_gunner", "loaded")], `stop ${stop}, ${cast} in her old shell, ${relics.join()}`).toEqual([s.run.hp - go(s, "cut@master_gunner").run.hp, blow]);
  }
});

// 23: both looked at once, the bite of the first took her under the Shell it takes, and the second then said 54 for a run of 27.
it("two Coursers that look at once both say what they then run for", () => {
  const s = fight("a3_coursers", "", { shell: 15, shows: "looks looks" }), told = page(s).enemies.map((e) => sum(e.intent!.parts.map((p) => (p.part === "mech" ? p.n! : 0))));
  expect([told[0]! > 0, page(end(s)).enemies.map(hits)]).toEqual([true, told]);
});

// 25: "On its knees: It makes no move this turn" stood at the Lord at the Claw, and the claw it had lifted the turn before took 18 health.
it("a lord on its knees that is marked to make no move makes none", () => {
  const s = moult(wears(fight("a3_nineteen", "", { hard: true, shell: 15 }), 15)), down = wears(end(s), 0);
  const lords = ["lord_claw", "lord_legs", "lord_head"].filter((id) => foes(down, id).length > 0);
  expect(lords.map((id) => [id, says(down, id, "knees")!.includes("no move")])).toEqual(lords.map((id) => [id, shows(down, id) === "kneels"]));
  expect(lords.map((id) => shows(down, id))).toContain("falls");
});

// 23: Loy in the Victualler said "it eats you for 50" and took 63.
it("what cooks her says for how much it eats her", () => {
  for (const [start, id] of [[fight("a2_victualler", "", { hp: 9000 }), "victualler"], [loyIn("loy_victualler"), "loy_victualler"]] as const) {
    let s = start;
    for (let k = 0; k < 12 && foe(s, id).intent!.action !== "eats"; k++) s = end(wears(s, 60));
    enc(s).player.block = 0;
    expect(says(s, id, "cooks"), id).toContain(` eats you for ${costs(s) - foe(s, id).statuses.grit},`);
  }
});

// 23: the Slater lay there Cracked each time it cast its back half, as a beast on its back does.
it("the Slater is not Cracked for casting its back half", () => {
  expect(foe(until(fight("a1_slater"), "slater", "back"), "slater").statuses.exposed).toBe(0);
});

// 24: at the third moult of a fight the third man went up, and the one behind him, last now, went up as well.
it("a moult moves one man of the Queue up one suit", () => {
  let s = fight("a2_queue");
  const suits = (): number[] => enc(s).enemies.map((e) => Number(e.enemy.slice(-1)));
  for (let k = 1; k <= 4; k++) {
    const was = suits();
    s = moult(wears(s, 10));
    expect(suits().map((n, i) => was[i]! - n).filter((n) => n !== 0), `moult ${k}`).toEqual([1]);
    s = end(s);
  }
});

// 24: fed, it was given two more cards and then a moult, and its arm came down at once, where the page had said that its other fist would come.
it("a moult that calls the Thumb-splitter off its food brings nothing down", () => {
  const s = holding(until(fight("a2_thumb"), "thumb_splitter", "blow", 25), "chew cut plate"), out = go(s, "chew cut plate moult");
  expect([out.run.hp, foe(out, "thumb_splitter").intent]).toEqual([s.run.hp, { action: "blow", hesitate: false }]);
});

// The owner, 24: the best play has to be fun. Nothing that is kept past a fight is worth more to whoever stays in one that is won.
it("staying in a fight that is won heals nothing and earns nothing", () => {
  const hurt = (room: string, hand = "", setup = {}): GameState => { const s = fight(room, hand, setup); s.run.hp = 100; return s; };
  // Eat the Old Shell heals what the last blows took, and no more of a great old shell.
  const eats = (bites: number): number => { const s = hurt("a2_men", "eat"); Object.assign(her(s), { cast: 60, dusk: 100 + bites }); return play(s, "eat").run.hp - 100; };
  expect([eats(0), eats(14)]).toEqual([0, 14]);
  // The Barber-Surgeon heals nothing for the limbs it takes.
  expect([1, 2, 3].reduce((s) => wears(end(s), 200), hurt("a3_stall", "", { shell: 200 })).run.hp).toBeLessThanOrEqual(100);
  // The Shell Buyer's Token pays for the first moult.
  const paid = (after: number): number => { const s = moult(fight("a1_watchman", "cut", { shell: 20, relics: ["token"], foes: [1] })); if (after > 0) Object.assign(her(s), { shedMost: after }); return play(s, "cut").run.gold - s.run.gold; };
  expect(paid(60)).toBe(paid(0));
});

const { enemies, cards, favors = {} } = game.content;
/** What makes a foe move now, takes its move away, or sends it another way. */
const MOVERS = [...Object.values(cards).map((c) => [`${c.id}+`, c] as const).filter(([id, c]) => c.type !== "junk" && !id.startsWith("jar_")), ...Object.keys(favors).map((j) => [`jar:${j}`, cards[`jar_${j}` as never] ?? favors[j as never]] as const)]
  .filter(([, c]) => /"op":"(changeIntent|turnAround)"|"ev":"(over|slab|feed|feedAll|bait|baitHurt|turned|turnedMight|smell|inFront|inFrontBoth|decoy)"/.test(JSON.stringify(c))).map(([id]) => id);
// 23: Get It Over With put Loy into the next shell still showing the move of a man in the open, and the page died at the next look. Every foe,
// at each of its moves, meets one card or jar that makes a foe move, all of them in turn.
it("a foe shows a move it has, whatever makes it move, before and after it is broken", () => {
  const wrong = new Set<string>();
  const own = (s: GameState, did: string): GameState => { if (inFight(s)) for (const { enemy, intent } of enc(s).enemies) if (intent !== null && !enemies[enemy]!.pattern.actions.some((a) => a.id === intent.action)) wrong.add(`${did}: ${enemy} shows ${intent.action}`); return s; };
  let k = 0;
  for (const { id, pattern: { actions } } of Object.values(enemies)) for (const { id: move } of actions) {
    const mover = MOVERS[k++ % MOVERS.length]!, start = fight("a3_loy", `${mover.startsWith("jar:") ? "" : mover} over cut cut`, { hp: 9000, shell: 12, jars: mover.startsWith("jar:") ? [mover.slice(4)] : [] }), { loy } = her(start).beasts;
    // Loy is in that shell of the four, or out of the last one she broke.
    if (id.startsWith("loy_") && !["loy_king", "loy_her", "loy_open", "loy_cast"].includes(id)) Object.assign(loy!, { shells: loy!.shells.map((x, at) => (at === 1 ? id : x)), at: 1 }); else if (id === "loy_her") loy!.at = 3;
    Object.assign(enc(start).enemies[0]!, { enemy: id, intent: { action: move, hesitate: false } });
    for (const order of [["mover", "end", "end"], ["mover", "break", "end"], ["break", "mover", "end", "end"], ["moult", "mover", "end"]]) {
      let s = start;
      for (const what of order) {
        if (!inFight(s)) break;
        if (what === "break") { s = structuredClone(s); Object.assign(enc(s).enemies[0] ?? {}, { hp: 1, block: 0 }); }
        const word = what === "break" ? "cut" : what === "mover" ? mover : what;
        try { if (able(s, word)) s = own(go(s, word), `${id} at ${move}, ${order.join(", ")} (${mover})`); } catch (e) { wrong.add(`${id} at ${move}, ${order.join(", ")} (${mover}): ${(e as Error).message}`); break; }
        while (inFight(s) && enc(s).pending !== null) s = own(go(s, able(s, "done") ? "done" : `choose:${cardOf(s, enc(s).piles.hand[0]!.uid)}`), "a choice");
      }
      if (inFight(s)) page(s);
    }
  }
  expect([...wrong].slice(0, 20)).toEqual([]);
});

// 26: each of six relics The Porter owed her was called "moult: 0 Shell for 0 Might", since the moult's name was given to every act of its rule.
it("a relic The Porter owes her is offered by its name, and that is the one she has back", () => {
  const relics = ["wedge", "stone", "steel", "bud"], s = play(fight("a2_porter", "cut", { relics, might: 60 }), "cut");
  const has = (x: GameState): readonly string[] => beastsIn(page(x))!.carried!.relics;
  const offered = nameActions(game, s, legalActions(game, s)).filter(({ name }) => !/^(play|end turn|moult)/.test(name));
  const back = offered.map(({ name, legal }) => ({ name, gave: has(s).filter((r) => !has(does(s, (l) => l.key === legal.key)).includes(r)) }));
  expect(back.map(({ gave }) => gave)).toEqual(relics.map((r) => [r]));
  for (const { name, gave } of back) expect(name).toContain(game.content.relics[gave[0] as never]!.name);
});

// 28: Soft and with the Shoehorn on again, she took the Chained Collars back, and 10 Shell came onto her: what stands round the moult stood round that too.
it("a relic taken back from The Porter is no moult: neither Shell, energy, Might nor health changes by it, whichever she has on by then", () => {
  const relics = ["shoehorn", "jack", "stone", "steel"], count = (x: GameState): readonly number[] => [enc(x).player.block, enc(x).player.energy, enc(x).player.statuses.grit, x.run.hp];
  const backs = (x: GameState): readonly string[] => legalActions(game, x).map((l) => l.key as string).filter((k) => k.startsWith("mech:moult:back:"));
  let s = play(fight("a2_porter", "cut", { relics, might: 60, shell: 0 }), "cut");
  for (const relic of ["shoehorn", "jack"]) {
    const key = `mech:moult:back:${relic}`;
    expect(backs(s)).toContain(key);
    const then = does(s, (l) => l.key === key);
    expect(count(then), relic).toEqual(count(s));
    s = then;
  }
  const collars = play(fight("a2_porter", "cut", { relics: ["couple", "jack", "stone", "steel"], might: 60, shell: 0 }), "cut"), key = "mech:moult:back:couple";
  expect(backs(collars)).toContain(key);
  const cracked = (x: GameState): number => enc(x).enemies[0]!.statuses.exposed ?? 0;
  expect(cracked(does(collars, (l) => l.key === key)) - cracked(collars), "the Chained Collars crack a foe who stands alone as soon as she has them again").toBe(2);
});

// 28: the first of the three lords fell with 31 to spare, the Chained Collars gave that to the suit they stand in, and it was gone while two of them were in it.
it("what is left of a kill goes on to a foe within reach, and not into the suit round the lords", () => {
  const s = fight("a3_nineteen", "crusher", { relics: ["couple"], might: 60 }), [suit, claw, , head] = enc(s).enemies;
  suit!.block = 0;
  head!.hp = 5;
  const then = play(s, "crusher", "4"), left = (uid: number) => enc(then).enemies.find((e) => e.uid === uid)?.hp;
  expect([left(suit!.uid), left(head!.uid)]).toEqual([suit!.hp, undefined]);
  expect(left(claw!.uid)).toBeLessThan(claw!.hp);
});
