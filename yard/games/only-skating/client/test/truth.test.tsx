// The preview is the fight (the owner's word of every game here): in fights of every kind, played by somebody who plays
// anything, whatever the page says before a thing is done is what then comes of it (truth/says.ts), at every step. The fights
// are truth/boards.ts's, the same again from the same number. Those that stand here found something as this was made; a new
// card or place deals every fight anew, so what they found is planted in the tests of the rule it was about besides
// (../../test/said.test.ts most of all). More of them, run from yard/ (YARD_TRUTH_DEAL=deal-encore: all on that board;
// YARD_TRUTH_AT="a2-hunt a3": at those places alone; YARD_TRUTH_REAL=1: with decks as a run has them; YARD_TRUTH_HOLDS="twin_tail": with that part):
//   YARD_TRUTH_FROM=1000 YARD_TRUTH_FIGHTS=500 node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/truth.test.tsx

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHTS as PLACES, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import type { Kind } from "../../mechanics/types.ts";
import { KINDS } from "../../mechanics/types.ts";
import type { FightOpts } from "../../test/helpers/fight.ts";
import { edit, endTurn, fightOf, hisFight, holding, lineIn, plantHand, play, read } from "../../test/helpers/fight.ts";
import { lineFor, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import type { Asked } from "./truth/boards.ts";
import { boardOf, goesOn, isAt, moveOf, randOf, worn } from "./truth/boards.ts";
import type { Look, Told } from "./truth/says.ts";
import { cardHolds, cardSays, endsHold, forms, lookAt, stepTold } from "./truth/says.ts";

/** Fights that found something the page said and that did not come, as many as run in a few seconds. */
const FOUND = [6, 93, 346, 3067, 9116, 9589, 12317];
/** And on the board where whoever falls gets up once more. */
const FOUND_ENCORE = [43035], ENCORE = "deal-encore";
const FROM = Number(process.env["YARD_TRUTH_FROM"] ?? 0), FIGHTS = Number(process.env["YARD_TRUTH_FIGHTS"] ?? 0), DEAL = process.env["YARD_TRUTH_DEAL"] ?? null, TELL = process.env["YARD_TRUTH_TELL"] !== undefined;
const words = (x: string | undefined): readonly string[] => (x ?? "").split(" ").filter((k) => k !== "");
const AT = words(process.env["YARD_TRUTH_AT"]), ASKED: Asked = { board: DEAL, real: process.env["YARD_TRUTH_REAL"] !== undefined, holds: words(process.env["YARD_TRUTH_HOLDS"]) };
/** Fights with a space between: each step in them where something is not so is printed as it went, or with `<fight>:<step>:<key>` that one (the start of a key: every one that begins so). */
const SHOW = (process.env["YARD_TRUTH_SHOW"] ?? "").split(" ").filter((x) => x !== "").map((x) => /^(\d+)(?::(\d+)(?::(.+))?)?$/.exec(x)!);

/** An Ultimate of one kind that fells whoever stands there. */
const FOUR = Array.from({ length: 4 }, () => [9000, "spin"] as const);
/** The fight as its last room stands, everybody before it felled, and she with 60 health. */
function lastRoom(g: Game, s: GameState): GameState | null {
  for (let i = 0; i < 12 && s.screen.screen === "encounter"; i++) {
    if (read(g, s).enc.waves.every((w) => w.came > 0)) return edit(g, s, (es) => void (es.run.hp = 60));
    const lands = lineFor(unhurt(s), 900_000), key = legalActions(g, lands).find((l) => l.key.startsWith("endTurn:land"))?.key;
    if (key === undefined) return null;
    s = endTurn(g, lands, key.replace("endTurn:", "")).state;
  }
  return null;
}

type Found = Told & { readonly n: number; readonly at: string };

function fightHolds(n: number, asked: Asked): readonly Found[] {
  const r = randOf(n + 1), found: Found[] = [], b = boardOf(n, r, asked), { g } = b;
  let s = r.odds(0.4) ? worn(g, b.state, 0.15 + r.n() * 0.85) : b.state, turns = 0, plays = 0, fights = 1;
  const long = r.odds(0.12) ? 30 : 12;
  for (let i = 0; i < 400; i++) {
    if (s.screen.screen !== "encounter") {
      if (fights >= 2 || s.run.hp <= 0 || !r.odds(0.5)) break;
      s = goesOn(g, s, n);
      fights++;
      turns = 0;
      continue;
    }
    const at = `${b.name}, fight ${fights}, turn ${s.screen.enc.turn}, step ${i}`;
    const out = (of: string, says: string): void => void found.push({ of, says, n, at });
    const look = lookAt(g, s, out);
    const before = found.length;
    if (look !== null) endsHold(look);
    if (look !== null) for (const m of SHOW) if (Number(m[1]) === n) {
      const keys = m[2] === undefined ? found.slice(before).map((f) => /^endTurn:(?:ride|land:\d+|thing)/.exec(f.says)?.[0]) : Number(m[2]) === i ? legalActions(g, s).map((l) => l.key).filter((k) => k.startsWith(m[3] ?? "")) : [];
      for (const key of new Set(keys)) if (key !== undefined) console.log(`#${n} ${at}, ${key}\n${found.slice(before).map((f) => `  ${f.of}: ${f.says}\n`).join("")}${stepTold(look, key)}`);
    }
    const l = moveOf(g, s, r, plays);
    if (l === null) break;
    if (look !== null && l.action.t === "play") cardHolds(look, l.key, r.upTo);
    if (l.action.t === "play") plays++;
    if (l.action.t === "endTurn") {
      plays = 0;
      if (++turns >= long) break;
    }
    const done = step(g, s, l.action);
    if (!done.ok) throw new Error(`fight ${n}, ${at}: ${l.key} was refused`);
    s = done.state;
  }
  return found;
}

describe("what the page says before", () => {
  // Regression (played through and dealt, 2026-12-24): with the Twin Tail an Overrotate said that it takes 3 health and took 6; where grinds give
  // Block a Handrail said 4 and gave 7, and a Five-O that went twice said 4 and gave 20.
  it("is all that comes of a card, for each of them, every other one fixed, where it goes off twice and what it puts on the bar gives more", () => {
    const out: string[] = [], cards = CARD_KEYS.filter((k) => game.content.cards[k as keyof typeof game.content.cards]?.type !== "habit"), at = "a3-collection";
    for (let i = 0; i < cards.length; i += 9) {
      const hand = cards.slice(i, i + 9), dealt = fightOf(game, fight(at), [...hand, ...hand, ...STARTER], { hp: 300, act: PLACES[at]!.act, parts: ["twin_tail", "organ_trucks"], fixed: hand.flatMap((_, k) => (k % 2 === 0 ? [] : [k])) });
      // Nothing costs her anything, so all of them go off twice.
      const s = edit(game, plantHand(game, dealt, hand, 30), (es) => {
        const line = lineIn(game, es.state);
        line.company = { ...line.company, stamped: es.enc.piles.hand.map((h) => h.uid as number) };
      });
      const look = lookAt(game, s, (of, says) => out.push(`${of}: ${says}`));
      for (const l of legalActions(game, s)) if (l.action.t === "play") cardSays(look!, l.action.card as number);
    }
    expect(out).toEqual([]);
  });
  // Regression (played, 2026-12-25): with the Twin Tail a card said "Snap up to three cards from your hand" and asked for three twice.
  it("is all the cards one asks her for, where it goes off twice", () => {
    const COUNT = ["a card", "two cards", "three cards", "four cards", "five cards", "six cards"];
    for (const fixed of [[], [0]]) {
      const hand = ["sweep_the_spot", ...Array.from({ length: 8 }, () => "brace")];
      let s = plantHand(game, fightOf(game, fight("a3-collection"), [...hand, ...STARTER], { hp: 300, act: PLACES["a3-collection"]!.act, parts: ["twin_tail"], fixed }), hand, 30), asked = 0;
      s = edit(game, s, (es) => {
        const line = lineIn(game, es.state);
        line.company = { ...line.company, stamped: es.enc.piles.hand.map((h) => h.uid as number) };
      });
      const o = lookAt(game, s, () => {})!.o, sweep = o.screen.view === "encounter" ? o.screen.hand[0]! : null;
      for (let l = legalActions(game, s).find((x) => x.action.t === "play" && x.action.card === sweep!.uid); l !== undefined; l = legalActions(game, s).find((x) => x.action.t === "chooseCard")) {
        if (l.action.t === "chooseCard") asked++;
        const r = step(game, s, l.action);
        if (!r.ok) throw new Error(`${l.key} was refused`);
        s = r.state;
      }
      expect(asked).toBeGreaterThan(1);
      expect(sweep!.text).toContain(`Snap up to ${COUNT[asked - 1]} from your hand.`);
    }
  });
  // What 1,600 dealt fights found that the page had wrong or left out (2026-12-28): that a landing fells all three and keeps the next one out, where it hit
  // nobody (Same as his, On the Nose); that the line goes back on her draw pile, by a card that counts for nothing any more (From the Top); who steps in where a card of hers fells the last of them after the
  // landing (Dominoes: he hit her for 4, and LAND said nothing of him); the coin Bail Money pays where a card takes all her health (Walk It Off said 0,
  // and 337 went); what boils over on a Style (Wax was the eighth card, and 12 hit her); and what a trick adds that happens twice, the first time for
  // nothing ("+4.5 for each", and 9 came).
  it("is also what comes of a landing, or a card, that sets off something else", () => {
    const out: string[] = [], told = (what: string, s: GameState): Look => lookAt(game, s, (of, says) => out.push(`${what}: ${of}: ${says}`))!;
    const held = (at: string, hand: readonly string[], opts: FightOpts = {}): GameState => plantHand(game, fightOf(game, fight(at), [...hand, ...STARTER], { hp: 60, act: PLACES[at]!.act, ...opts }), hand, 9);
    const laid = (s: GameState, k = 0): GameState => play(game, s, read(game, s).enc.piles.hand[k]!.uid as number).state;
    const falls = laid(edit(game, held("a2-seal", ["dominoes"]), (es) => es.enc.enemies.forEach((e, i) => void (e.hp = i === 0 ? 1 : 40)))), { enemies, waves } = read(game, endTurn(game, falls, `land:${read(game, falls).enc.enemies[0]!.uid as number}`).state).enc;
    expect([waves[0]!.came, enemies.length]).toEqual([1, 1]);
    endsHold(told("the others fall after it", falls));
    const nose = laid(edit(game, held("a2-debt", ["on_the_nose"]), (es) => es.enc.enemies.forEach((e) => void (e.hp = 1)))), his = KINDS.findIndex((k) => lineIn(game, nose).bar[k] === 0);
    endsHold(told("keeps the next one out", edit(game, nose, (es) => void (lineIn(game, es.state).spot.trick!.on = [his]))));
    endsHold(told("counts for nothing by now", edit(game, laid(laid(held("a1-pilgrims", ["from_the_top", "ollie_180"]))), (es) => void Object.assign(lineIn(game, es.state).cards[0]!, { share: 0 }))));
    const cards: readonly (readonly [string, GameState])[] = [
      ["pays with all her coin", held("a3-rewrite", ["break_a_leg"], { hp: 3, gold: 337, parts: ["bail_money"] })],
      ["is the eighth", edit(game, held("a2-gravy", ["wax"]), (es) => void (lineIn(game, es.state).spot.trick!.n = 7))],
      ["scores the second time only", laid(held("a3-masks", ["deja_vu", "tough_crowd"], { fixed: [1] }))],
      ["has spent all her energy the first time", held("a3-masks", ["full_send"], { parts: ["twin_tail"] })],
    ];
    for (const [what, s] of cards) cardSays(told(what, s), read(game, s).enc.piles.hand[0]!.uid as number);
    expect(out).toEqual([]);
  });
  // Regressions (dealt, 2027-01-02). Double Take after Full Send said that it costs 0, and all 5 of her energy went. With the Stencil LAND said "Five-O is
  // Fixed for good", and both of them were. The Great No had "Next: No Hand Tricks" over his head, Ghost Ride did a spin again as she rode, and up went No Spins.
  // And where everybody gets up once more, LAND said that the god lets a debt go for the two it sends home: the third of his got back up, and it was owed yet.
  it("is all that a trick done again brings on, every copy a Fix takes along, and no debt gone while one who came for it gets back up", () => {
    const out: string[] = [], told = (g: Game, s: GameState): Look => lookAt(g, s, (of, says) => out.push(`${of}: ${says}`))!;
    const held = (at: string, hand: readonly string[], opts: FightOpts = {}): GameState => plantHand(game, fightOf(game, fight(at), [...hand, ...STARTER], { hp: 60, act: PLACES[at]!.act, ...opts }), hand, 9);
    const laid = (s: GameState, n: number): GameState => (n === 0 ? s : laid(play(game, s, read(game, s).enc.piles.hand[0]!.uid as number).state, n - 1));
    const sent = edit(game, laid(held("a3-collection", ["full_send", "double_take"]), 1), (es) => void (es.enc.player.energy = 5));
    cardSays(told(game, sent), read(game, sent).enc.piles.hand[0]!.uid as number);
    endsHold(told(game, laid(held("a3-collection", ["five_o", "high_five"], { parts: ["stencil"] }), 2)));
    endsHold(told(game, laid(held("a1-under-last", ["nose_grab", "nose_grab", "ollie_180", "ghost_ride"]), 4)));
    const g = gameForRun(game, { tuning: ENCORE }), his = hisFight(g, "flip", 2, STARTER);
    // Two turns, and all three of them stand there.
    const all = [1, 2].reduce<GameState>((s) => endTurn(g, unhurt(s), "ride").state, { ...his, run: { ...his.run, tuning: ENCORE } });
    endsHold(told(g, tricksFor(all, ["flip", "flip", "flip", "flip", "flip", "spin", "grind"].map((k) => [900, k as Kind] as const))));
    expect(out).toEqual([]);
  });
  // Regressions (dealt, 2027-01-02). Blood In takes 1 health as she lands, Knee Pads give Block for that and Gravel Rash hits for the Block, all before her own
  // hits: LAND left somebody standing whom the landing felled; and where the first of them fell to it, LAND had her fell the second too, and she hit nobody.
  // A trick that the board refuses was the eighth card, the pot boiled over, and its stamp said only that it scores nothing. And Long Game looked at all
  // she had left to draw: with Hand-Me-Downs the page was sure of no flip more, and she drew one.
  it("is what her price for a landing sets off, what a card brings down that scores nothing, and no surer than a draw after a look at the pile", () => {
    const out: string[] = [], told = (g: Game, s: GameState): Look => lookAt(g, s, (of, says) => out.push(`${of}: ${says}`))!;
    const held = (g: Game, at: string, hand: readonly string[], opts: FightOpts = {}): GameState => plantHand(g, fightOf(g, fight(at), [...hand, ...STARTER], { hp: 60, act: PLACES[at]!.act, ...opts }), hand, 9);
    const first = (g: Game, s: GameState): number => read(g, s).enc.piles.hand[0]!.uid as number;
    const rash = held(game, "a1-pilgrims", ["gravel_rash", "ollie"], { parts: ["knee_pads"], debt: holding(["bloodIn"], 0) }), up = play(game, rash, first(game, rash)).state;
    endsHold(told(game, lineFor(edit(game, up, (es) => es.enc.enemies.forEach((e, i) => void (e.hp = [1, 9][i]!))), 8)));
    const no = gameForRun(game, { tuning: "deal-no" }), eighth = held(no, "a2-gravy", ["five_o"]), s = edit(no, { ...eighth, run: { ...eighth.run, tuning: "deal-no" } }, (es) => { const line = lineIn(no, es.state); line.spot.trick!.n = 7; line.refused = "grind"; });
    cardSays(told(no, s), first(no, s));
    const looks = edit(game, held(game, "a3-collection", ["long_game"], { parts: ["hand_me_downs"] }), (es) => void (lineIn(game, es.state).grip = 30));
    const card = legalActions(game, looks).find((l) => l.action.t === "play")!.key;
    for (const n of [0, 1, 2, 3, 4, 5]) cardHolds(told(game, looks), card, (of) => Math.min(n, of - 1));
    expect(out).toEqual([]);
  });
  // The everyday round. Regressions its places found (2026-12-23 to 25): ALL DOWN with nothing under it took 7, or 6, or the flood's 24 where the
  // last to go was a Bailiff paid by it; three Pressed Men marked as fallen, and one fell.
  it("is what then comes, on every place with every card, part and gift of the pack somewhere, and at the landing that ends its last room", () => {
    const out: string[] = [];
    FIGHT_KEYS.forEach((key, n) => {
      const r = randOf(n + 1), b = boardOf(n, r, { inTurn: true }), { g } = b;
      const looks = (s: GameState, at: string): Look | null => {
        const l = lookAt(g, s, (of, says) => out.push(`${b.name}, ${at}, ${of}: ${says}`));
        if (l !== null) endsHold(l);
        return l;
      };
      let s = b.state;
      const dealt = looks(s, "as it opens");
      if (dealt !== null) for (const l of legalActions(g, s)) if (l.action.t === "play") cardSays(dealt, l.action.card as number);
      for (let i = 0, plays = 0, turns = 0; i < 40 && turns < 2; i++) {
        const l = moveOf(g, s, r, plays);
        if (l === null || s.screen.screen !== "encounter") break;
        if (l.action.t === "endTurn") looks(s, `the end of turn ${++turns}`);
        else if (l.action.t === "play" && plays++ < 2) {
          const look = lookAt(g, s, (of, says) => out.push(`${b.name}, turn ${turns + 1}, ${of}: ${says}`));
          if (look !== null) cardHolds(look, l.key, r.upTo);
        }
        const done = step(g, s, l.action);
        if (!done.ok) throw new Error(`${key}: ${l.key} was refused`);
        s = done.state;
      }
      const last = lastRoom(g, b.state);
      if (last !== null) for (const [at, line] of [["a line of 5", lineFor(last, 5)], ["a line that fells all", lineFor(last, 900_000)], ["four spins that do", tricksFor(last, FOUR)]] as const) looks(line, `the last room, ${at}`);
    });
    expect(out.slice(0, 12)).toEqual([]);
  }, 300_000);
  it("is what then comes, in every fight", () => {
    const all: Found[] = [], bad = new Set<number>(), took: string[] = [];
    const t = Date.now();
    const some = SHOW.length > 0 ? [...new Set(SHOW.map((m) => Number(m[1])))] : Array.from({ length: FIGHTS }, (_, i) => FROM + i).filter((n) => isAt(n, AT));
    const fights = some.length > 0 ? some.map((n) => [n, ASKED] as const) : [...FOUND.map((n) => [n, {}] as const), ...FOUND_ENCORE.map((n) => [n, { board: ENCORE }] as const)];
    for (const [n, asked] of fights) {
      const from = Date.now(), f = fightHolds(n, asked);
      took.push(`${n} ${((Date.now() - from) / 1000).toFixed(1)}`);
      if (f.length > 0) bad.add(n);
      all.push(...f);
    }
    if (TELL) {
      const by = new Map<string, Found[]>();
      for (const f of all) (by.get(f.of) ?? by.set(f.of, []).get(f.of)!).push(f);
      console.log([
        `${fights.length} fights from ${FROM}, ${((Date.now() - t) / 1000).toFixed(1)} s, ${bad.size} with something untrue`,
        ...[...by].sort((a, b) => b[1].length - a[1].length).flatMap(([of, fs]) => [`## ${of}: ${fs.length} in ${new Set(fs.map((f) => f.n)).size} fights`, ...[...new Map(fs.map((f) => [f.n, f])).values()].slice(0, 4).map((f) => `   #${f.n} ${f.at}\n      ${f.says.slice(0, 420)}`)]),
        "", `## seconds: ${took.join(", ")}`, "", "## sentences nobody checks",
        ...[...forms].filter(([, f]) => !f.read).sort((a, b) => b[1].n - a[1].n).map(([k, f]) => `${f.n} ${k} | ${f.eg}`),
      ].join("\n"));
    }
    expect(all.slice(0, 12).map((f) => `#${f.n} ${f.at}, ${f.of}: ${f.says}`)).toEqual([]);
  }, 3_600_000);
});
