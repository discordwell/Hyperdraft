// The numbers of the page that say what an end of the turn costs her add up by eye (bill.ts): the blows over the foes and the
// other parts, less her Block, are the number on the button, and that is what the engine then takes; and the words of the
// splash add up to it too, while the button's own are two sentences (bill-words.ts). Every fight of the game is
// played by turns nobody chose, with parts and cards nobody chose, and every end open at every moment is counted.
import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { gameForRun, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { CARD_KEYS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import type { Bill, PartWhy } from "../bill.ts";
import { comesTo, heldByBlock, metByBlock } from "../bill.ts";
import { landLine, rideLine, sumLine, sumTitle } from "../bill-words.ts";
import type { Costs, Over, Seen } from "../costs.ts";
import { costsOf } from "../costs.ts";
import { engine } from "../engine.tsx";
import { outOf } from "../line.tsx";
import type { N } from "../num.tsx";
import { UNSURE } from "../num.tsx";
import type { End, LineTurn, Took } from "../shape.tsx";
import { END } from "../shape.tsx";
import { turnIn } from "../turn.tsx";
import { numbersOf, played, sureOf } from "../would.ts";

const PARTS = Object.keys(game.content.relics), HP = 60;
/** What a play may do here: any card, any end, any answer; a turn has three or four cards in it. */
const PLAYS_ON = 0.72;
/** A card is looked at in so many of its moments, one of each. */
const LOOKS_AT = 3;

/** What a part takes of her, as it is read: a blow told beside RIDE ON's price is the one that stands over him; health back is hers, a Grip and her next turn's energy are no health, a shield is Block, and her line's points stand in for the health they spare. */
const SIGN: { readonly [K in PartWhy]?: number } = { blow: 0, mends: -1, grip: 0, block: 0, bares: 0, energy: 0, line: 0 };
/** What stands over a foe of what an end takes: beside a landing's number stands what riding makes of it. */
const its = (b: Over, e: Pick<End, "kind">): Seen => (e.kind === "ride" ? (b.ride ?? b) : b);
/** What the page's own numbers come to for one end, read as anybody reads them: all that shines is hers to lose, less her Block; what her Block holds whole lies pale, and then, as where nothing comes that Block stops, what shines is all of it. */
function byEye(c: Costs, e: Pick<End, "kind" | "bill" | "key">, block: number): number {
  const n = (x: number | string | null): number => Number(x ?? 0), lit = <T extends { readonly pale: boolean }>(xs: Iterable<T>): T[] => [...xs].filter((x) => !x.pale);
  const own = e.kind === "ride" ? c.tail : (c.strips.get(e.key) ?? []);
  const shines = lit([...c.blows.values()].map((b) => its(b, e))).reduce((a, b) => a + n(b.n as number | null), 0) + lit(own).reduce((a, p) => a + (SIGN[p.part.why] ?? 1) * n(p.n as number), 0) + (e.kind === "ride" || c.place === null || c.place.pale ? 0 : n(c.place.n as number));
  const shield = lit(own).reduce((a, p) => a + (p.part.why === "block" ? 1 : p.part.why === "bares" ? -1 : 0) * n(p.n as number), block);
  const spares = own.reduce((a, p) => a + (p.part.spares ?? 0), 0);
  return heldByBlock(e.bill, block) || metByBlock(e.bill) === 0 ? shines : shines - spares - Math.max(0, shield);
}
/**
 * What is wrong at rest with a landing's sum: the blows of those it leaves standing, the place's price and its strip's,
 * less her Block. Where they strike one way or another by whom she lands on, one number can't say it: it does while that one is pointed at.
 * A number over a head that is the ride's own (`ifRides`) is no part of it: that landing's blow is on its strip.
 */
function misreadLands(turn: LineTurn, hp: number, block: number): readonly string[] {
  const c = costsOf(turn, null, null, { hp, block }, null), lands = turn.ends.filter((e) => (e.kind === "land" || e.kind === "thing") && !e.wins && e.goesOn !== true);
  const out = (e: End, uid: number): boolean => !e.bill.blows.some((b) => b.uid === uid) && e.took.some((t) => t.uid === uid && outOf(t)), hits = (e: End, uid: number): number | null => e.bill.blows.find((b) => b.uid === uid)?.n ?? 0;
  return lands.flatMap((e) => {
    const there = [...c.blows].filter(([uid, b]) => b.ifRides !== true && !out(e, uid));
    if (e.after === null || e.after.bail !== undefined || e.after.takes >= hp || there.some(([uid]) => lands.some((x) => !out(x, uid) && hits(x, uid) !== hits(e, uid)))) return [];
    const parts = [...(c.strips.get(e.key) ?? []).map((p) => p.part), ...(c.place === null ? [] : [{ why: "place" as const, n: Number(c.place.n), through: true as const }])];
    const page: Bill = { blows: there.map(([uid, b]) => ({ uid, n: b.n as number | null })), parts }, sum = comesTo(page, block), is = e.after.takes - (e.gains ?? 0);
    return sum === is ? [] : [`at rest: ${e.key} takes ${is}, and the page adds up to ${sum}: ${JSON.stringify(page)}`];
  });
}
/** The longest an end's own words may be, in sentences and in letters. */
const LONGEST = { sentences: 2, letters: 200 } as const;
const sentences = (said: string): number => said.match(/[.?!](?= |$)/g)?.length ?? 0;
/**
 * What is wrong with the words of the ends: a splash whose words do not come to the number on it, and an end that says more
 * than what it does to them and what it costs her. Regression (2026-12-24, the lead at the page): LAND's were eight lines, with one number three times.
 */
function missaid(turn: LineTurn, hp: number, block: number, his: (uid: number) => number): readonly string[] {
  return turn.ends.filter((e) => e.kind !== "skate").flatMap((e) => {
    const name = (uid: number): string => `Licensed Privateer ${uid}`, line = e.kind === "ride" ? rideLine(e, name, hp) : landLine(e, name, e.foe === null ? null : his(e.foe), hp), sum = sumLine(e, block);
    const long = sentences(line) > LONGEST.sentences || line.length > LONGEST.letters ? [`${e.key} is told in ${sentences(line)} sentences and ${line.length} letters: ${line}`] : [];
    if (sum === null || e.after === null || e.after.takes >= hp) return long;
    const come = (said: string | undefined): number => (said?.match(/\d+/g) ?? []).reduce((n, x) => n + Number(x), 0), [takes, less] = sum.startsWith("You get") ? ["", sum] : sum.split(", less "), is = e.after.takes - (e.gains ?? 0);
    if (sum.startsWith("All of it ")) return [...long, ...(sumTitle(e, block).endsWith(` ${is}`) && e.bill.parts.length + e.bill.blows.length > 0 ? [] : [`${e.key}: ${sumTitle(e, block)}. ${sum}`])];
    return [...long, ...(come(takes) - come(less) === is ? [] : [`${e.key} takes ${is}, and its splash says ${sum}`])];
  });
}
/** What is wrong on the page while each end is pointed at, and with RIDE ON's sum at rest. */
function misread(turn: LineTurn, hp: number, block: number): readonly string[] {
  return [null, ...turn.ends.map((e) => e.key)].flatMap((asked) => {
    const e = asked === null ? turn.ends.find((x) => x.kind === "ride") : turn.ends.find((x) => x.key === asked);
    if (e === undefined || e.after === null || e.after.bail !== undefined || e.after.takes >= hp) return [];
    const c = costsOf(turn, null, asked, { hp, block }, null), sum = byEye(c, e, block), is = e.after.takes - (e.gains ?? 0), price = c.prices.get(e.key)!.comes;
    if (e.kind !== "ride" && c.tail.some((p) => !p.pale || (p.part.why !== "blow" && !turn.ends.some((x) => x.kind === "ride" && x.bill.parts.some((q) => q.why === p.part.why))))) return [`${asked}: RIDE ON has a part of the landing's, or one that shines`];
    const written = price === "hidden" || "stands" in price ? null : "gains" in price ? -price.gains : (price.n as number);
    return sum === is && written === is ? [] : [`${asked ?? "at rest"}: the page adds up to ${sum}, ${e.key} says ${written} and takes ${is}`];
  });
}

/**
 * What is wrong on the page while a card is looked at: its numbers are those of the turn with it played, so the way on adds
 * up, and everybody whose blow a landing counts has one over him. Regression (2026-12-24, seen on the page): with her first
 * card looked at LAND said 14 and one 9 stood over the foes.
 */
function misreadWith(state: GameState, turn: LineTurn, key: string): readonly string[] {
  const o = engine.observe(state), now = numbersOf(o), then = played(state, key);
  if (now === null || then === null) return [];
  const c = costsOf(turn, { now, then }, null, { hp: state.run.hp, block: Number(now.block) }, null), out: string[] = [];
  for (const [end, is] of Object.entries(then.ends)) {
    const bill = is === UNSURE ? null : sureOf(is.bill);
    if (is === UNSURE || bill === null || is.after === null || is.after === UNSURE || is.after.bail !== undefined || typeof then.block !== "number" || typeof then.hp !== "number") continue;
    const takes = is.after.takes as N, price = c.prices.get(end)?.comes;
    if (typeof takes !== "number") continue;
    for (const b of bill.blows) if (b.n !== null && b.n > 0 && !c.blows.has(b.uid)) out.push(`${key}, ${end}: no blow over ${b.uid}, who strikes for ${b.n}`);
    // All she will have is written as the whole of what comes, and who goes down.
    if (takes >= then.hp && (price === undefined || price === "hidden" || !("fatal" in price) || !price.fatal)) out.push(`${key}, ${end}: takes all of the ${then.hp} she has then, and doesn't say so`);
    if (end !== END.ride || takes >= then.hp) continue;
    const sum = byEye(c, { kind: "ride", key: END.ride, bill }, then.block), lost = takes - Number(is.gains);
    const written = price === undefined || price === "hidden" || "stands" in price ? null : "gains" in price ? -price.gains : price.n;
    if (sum !== lost || written !== lost) out.push(`${key}: the page adds up to ${sum}, the way on says ${written} and takes ${lost}`);
  }
  return out;
}

function counted(f: (typeof FIGHT_KEYS)[number], seed: number): { readonly ends: number; readonly looked: number; readonly wrong: readonly string[] } {
  const r = rand(seed * 7919 + FIGHT_KEYS.indexOf(f)), pick = <T,>(xs: readonly T[]): T => xs[r.below(xs.length)]!;
  const some = <T,>(n: number, xs: readonly T[]): T[] => Array.from({ length: n }, () => pick(xs));
  let s: GameState = fightOf(game, fight(f), [...STARTER, ...some(10, CARD_KEYS)], { seed, hp: HP, act: Number(f[1]) as 1 | 2 | 3 | 4, parts: some(1 + r.below(4), PARTS), difficulty: r.chance(0.5) ? "hard" : "regular" });
  const g = gameForRun(game, s.run), wrong: string[] = [];
  let ends = 0, looked = 0;
  for (let i = 0; i < 60 && s.screen.screen === "encounter"; i++) {
    const enc = s.screen.enc, turn = turnIn(g, s, observe(g, s));
    for (const e of turn?.ends ?? []) {
      ends++;
      if (e.after === null || e.after.bail !== undefined || e.after.takes >= s.run.hp) continue;
      const net = comesTo(e.bill, enc.player.block), lost = e.after.takes - (e.gains ?? 0);
      if (net !== lost) wrong.push(`${f} turn ${enc.turn} ${e.key}: ${JSON.stringify(e.bill)} less ${enc.player.block} is ${net}, and it takes ${lost}`);
    }
    if (turn !== null) wrong.push(...[...misread(turn, s.run.hp, enc.player.block), ...misreadLands(turn, s.run.hp, enc.player.block), ...missaid(turn, s.run.hp, enc.player.block, (uid) => enc.enemies.find((e) => (e.uid as number) === uid)!.hp)].map((x) => `${f} turn ${enc.turn} ${x}: ${JSON.stringify(turn.ends.map((e) => [e.key, e.bill]))}`));
    const legal = legalActions(g, s), stop = legal.filter((l) => l.action.t === "endTurn"), go = legal.filter((l) => l.action.t !== "endTurn");
    const x = step(g, s, (go.length > 0 && (stop.length === 0 || r.chance(PLAYS_ON)) ? pick(go) : pick(stop)).action, { events: false });
    if (!x.ok) throw new Error("a legal action was refused");
    if (turn !== null && i % LOOKS_AT === 0) for (const l of go.filter((y) => y.action.t === "play").slice(0, 1)) (looked++, wrong.push(...misreadWith(s, turn, l.key as string).map((w) => `${f} turn ${enc.turn} ${w}`)));
    s = x.state;
    // She is kept on her feet, so that the late turns are counted too.
    if (s.run.hp < HP / 2) (s = structuredClone(s)).run.hp = HP;
  }
  return { ends, looked, wrong };
}

it("an end is told in two sentences however much it does", () => {
  const took = Array.from({ length: 9 }, (_, i): Took => ({ uid: i, hp: 1289 - i, falls: i < 5, ...(i === 8 ? { goes: true } : {}) }));
  const end: End = {
    key: "endTurn:land:0" as End["key"], kind: "land", foe: 0, name: "Land", words: "", deals: 1289, ultimates: ["spin", "grind"], letsGo: 2, longest: 12, brings: false, wins: false, took,
    trick: { name: "", says: "", thing: "", mark: { does: "short", n: "2" } },
    after: { takes: 47, blocked: 12, coin: 35, grip: 3, wipeOut: true, held: 0 },
    bill: { blows: [{ uid: 5, n: 40 }], parts: [{ why: "closes", n: 8 }, { why: "falls", n: 4 }, { why: "place", n: 3, through: true }, { why: "asks", n: 4, name: "Sleep When You're Dead" }, { why: "energy", n: 1, usual: 3 }] },
  };
  const line = landLine(end, (uid) => `Licensed Privateer ${uid + 1}`, 1289, 60);
  expect(line).toBe("Licensed Privateer 1 falls, 4 more fall, Licensed Privateer 9 is gone and 3 more take 3849 in all. You end your turn, take 47, 3 of it to this place, lose 3 Grip, wipe out, lose 35 coin, draw 2 fewer next turn and have 1 energy next turn.");
  expect(sentences(line)).toBe(LONGEST.sentences);
  // Two of one name: neither is called by it twice.
  const two = { ...end, took: took.slice(0, 2) };
  expect(landLine(two, () => "Trooper", 1289, 60)).toMatch(/^Trooper falls and another takes 1288 and falls\. /);
  expect(landLine({ ...end, took: took.slice(0, 3) }, () => "Trooper", 1289, 60)).toMatch(/^Trooper falls and 2 more fall\. /);
  // The most that any end has, and more than one ever has at once.
  expect(line.length).toBeLessThanOrEqual(LONGEST.letters + 40);
  // A turn that goes on, or a fight that is won, does not end one.
  expect(landLine({ ...end, goesOn: true }, () => "Trooper", 1289, 60)).not.toContain("end your turn");
  expect(landLine({ ...end, wins: true }, () => "Trooper", 1289, 60)).not.toContain("end your turn");
});

it("the blows and the parts, less her Block, are what every end of every fight takes", () => {
  const all = FIGHT_KEYS.map((f, i) => counted(f, 1 + i));
  expect(all.flatMap((x) => x.wrong)).toEqual([]);
  expect(all.reduce((n, x) => n + x.ends, 0)).toBeGreaterThan(1000);
  expect(all.reduce((n, x) => n + x.looked, 0)).toBeGreaterThan(300);
}, 300_000);
