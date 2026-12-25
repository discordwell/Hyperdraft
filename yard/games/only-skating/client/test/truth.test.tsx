// The preview is the fight (the owner's word of every game here): in fights of every kind, played by somebody who plays
// anything, whatever the page says before a thing is done is what then comes of it (truth/says.ts), at every step. The fights
// are truth/boards.ts's, the same again from the same number. Those that stand here found something as this was made; a new
// card or place deals every fight anew, so what they found is planted in the tests of the rule it was about besides
// (../../test/said.test.ts most of all). More of them, run from yard/ (YARD_TRUTH_DEAL=deal-encore: all on that board;
// YARD_TRUTH_AT="a2-hunt a3": at those places alone; YARD_TRUTH_REAL=1: with decks as a run has them; YARD_TRUTH_HOLDS="twin_tail": with that part):
//   YARD_TRUTH_FROM=1000 YARD_TRUTH_FIGHTS=500 node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/truth.test.tsx

import { describe, expect, it } from "vitest";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHTS as PLACES, STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { plantHand } from "../../test/helpers/fixture.ts";
import type { Asked } from "./truth/boards.ts";
import { boardOf, goesOn, isAt, moveOf, randOf, worn } from "./truth/boards.ts";
import type { Told } from "./truth/says.ts";
import { cardHolds, cardSays, endsHold, forms, lookAt, stepTold } from "./truth/says.ts";

/** Fights that found something the page said and that did not come, as many as run in a few seconds. */
const FOUND = [6, 93, 346, 3067];
/** And on the board where whoever falls gets up once more. */
const FOUND_ENCORE = [43035], ENCORE = "deal-encore";
const FROM = Number(process.env["YARD_TRUTH_FROM"] ?? 0), FIGHTS = Number(process.env["YARD_TRUTH_FIGHTS"] ?? 0), DEAL = process.env["YARD_TRUTH_DEAL"] ?? null, TELL = process.env["YARD_TRUTH_TELL"] !== undefined;
const words = (x: string | undefined): readonly string[] => (x ?? "").split(" ").filter((k) => k !== "");
const AT = words(process.env["YARD_TRUTH_AT"]), ASKED: Asked = { board: DEAL, real: process.env["YARD_TRUTH_REAL"] !== undefined, holds: words(process.env["YARD_TRUTH_HOLDS"]) };
/** Fights with a space between: each step in them where something is not so is printed as it went, or with `<fight>:<step>:<key>` that one (the start of a key: every one that begins so). */
const SHOW = (process.env["YARD_TRUTH_SHOW"] ?? "").split(" ").filter((x) => x !== "").map((x) => /^(\d+)(?::(\d+)(?::(.+))?)?$/.exec(x)!);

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
