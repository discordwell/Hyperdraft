// No turn goes on for ever at no price: none comes back to where it was, or better, with nothing spent on the way, for from there it could
// be done again and again. What it does to foes is not asked: that is what such a turn would be for. Six were found in December 2026, by
// players and by search (23, 24), and stand below by name; and each piece that moults her past the once a turn is walked beside every
// relic, jar and card there is, by chance and for a dozen plays. That it finds nothing does not say there is no such turn. A new piece
// beside every other, longer:
//   ENDLESS=loaded,plenty node_modules/.bin/vitest run games/moult/test/endless.test.ts
// And so in the Hornet's shell, where every card has another price; and with IN=dor, or IN=all, in that shell or in each (deals/). What a
// shell leaves out of its offers is not walked in it.

import { expect, it } from "vitest";
import type { EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../packages/core/src/index.ts";
import { SHELLS } from "../deals/index.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { Play, able, cardOf, costs, enc, end, fight, game, go, hand, her, inFight, might, on, page, shell, view, wears } from "./helpers/fight.ts";

const { cards, relics, favors = {} } = game.content;
/** A card's better side can do what the plain one can, but for two. A jar goes as "jar:id". */
const PIECES: readonly string[] = [...Object.values(cards).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_")).flatMap((c) => (["pick", "drag"].includes(c.id) ? [c.id, `${c.id}+`] : [`${c.id}+`])), ...Object.keys(relics), ...Object.keys(favors).map((j) => `jar:${j}`)];
/** What moults her more than once in a turn. */
const AGAIN = ["already+", "paper+", "cant+", "split+", "skin+", "key", "shoehorn"];
/** The most moults a turn gives her (the Key to Your Room). A page that says she has more left says there is no end to them. */
const MOST_OWN = 3;
const kind = (piece: string): string => (piece in relics ? "relic" : piece.startsWith("jar:") ? "jar" : cards[piece.replace("+", "") as never]!.type);

/** A fight with these in it: what lasts is in play, the rest in her hand with a Plate and a Cut, and `more` Plates and Cuts to draw. */
function begin(pieces: readonly string[], more: number, worn: ShellId | undefined): GameState | null {
  const of = (...kinds: readonly string[]) => pieces.filter((p) => kinds.includes(kind(p))), lasts = of("habit");
  let s = fight("t_still_hits", [...lasts, ...of("attack", "skill"), "plate", "cut"].join(" "), { in: worn, hard: true, shell: 15, relics: of("relic"), jars: of("jar").map((j) => j.slice(4)), draws: Array.from({ length: more }, (_, k) => (k % 2 === 0 ? "plate" : "cut")).join(" "), foes: [99_999, 99_999] });
  for (const card of lasts) { if (!able(s, card)) return null; s = go(s, card); }
  enc(s).player.energy = 3;
  return s;
}

/** All a turn can spend, each the more the better: what the state itself has, and what is asked of the page only where that has come back. */
type Stand = { readonly s: GameState; readonly has: readonly number[]; readonly hand: ReadonlyMap<number, number>; readonly can: ReadonlySet<string>; full?: readonly number[] };
function standOf(s: GameState): Stand | null {
  const { player: p, piles, pending } = enc(s), m = her(s) as unknown as { raps: Record<number, number>; again: number; twice: number; milk: readonly unknown[]; dropped: number; moultsNow: number }, { statuses: on } = p;
  if (pending !== null) return null;
  return { s, has: [s.run.hp, s.run.favors?.length ?? 0, p.energy, p.block, on.grit, m.again, m.twice, m.milk.length, m.dropped, -on.exposed!, -on.shaken!, -on.bleeding!, -piles.exhausted.length, -Math.min(1, m.moultsNow)], hand: new Map(piles.hand.map((h) => [h.uid, m.raps[h.uid] ?? 0])), can: new Set(legalActions(game, s).map((l) => l.key)) };
}
const full = (x: Stand): readonly number[] => (x.full ??= ((v) => [v.holds, v.limbs, v.cast, v.stand?.hp ?? 0, v.eyes, v.slip, Math.min(MOST_OWN, v.moult.left), -v.owed, -v.due, -page(x.s).incoming!.total])(view(x.s)));
const over = (now: readonly number[], was: readonly number[]): boolean => now.every((n, k) => n >= was[k]!);
const asGood = (now: Stand, was: Stand): boolean => over(now.has, was.has) && [...was.hand].every(([uid, dearer]) => (now.hand.get(uid) ?? Infinity) <= dearer) && [...was.can].every((k) => now.can.has(k)) && over(full(now), full(was));

/** What she does over and over in a turn with these, or null where every turn tried has an end or a price. The first turn moults whenever it can, the others do what comes. */
function endless(pieces: readonly string[], turns: number, most: number, more: number, worn?: ShellId): string | null {
  const start = begin(pieces, more, worn);
  if (start === null) return null;
  const game = on(start);
  for (let k = 0; k < turns; k++) {
    let x = k * 7919 + 13, s = start;
    const roll = (n: number): number => { x = (Math.imul(x, 1_103_515_245) + 12_345) >>> 0; return (x >>> 8) % n; }, did: string[] = [], stood: (Stand | null)[] = [standOf(start)];
    while (did.length < most) {
      const all = legalActions(game, s).filter(({ action: a }) => a.t !== "endTurn"), moult = all.find(({ action: a }) => a.t === "mech"), next = moult !== undefined && (k === 0 || roll(3) === 0) ? moult : all[roll(all.length)];
      if (next === undefined) break;
      const done = step(game, s, next.action);
      if (!done.ok) throw new Error(`refused: ${next.key}`);
      did.push(next.action.t === "play" ? cardOf(s, next.action.card) : next.action.t);
      s = done.state;
      if (!inFight(s) || enc(s).turn !== enc(start).turn) break;
      const now = standOf(s), at = now === null ? -1 : stood.findIndex((was) => was !== null && asGood(now, was));
      if (at >= 0) return `${pieces.join(" and ")}: ${did.slice(at).join(", ")}`;
      stood.push(now);
    }
  }
  return null;
}

const ASKED = process.env["ENDLESS"]?.split(","), named = (p: string): string => p.replace(/^jar:|\+$/g, "");
const IN = process.env["IN"] ?? "hornet", WORN = (Object.keys(SHELLS) as ShellId[]).filter((id) => IN === "all" || IN === id);
it.each([undefined, ...WORN])("no piece that moults her once more has a turn without end beside any other (in the shell: %s)", (worn) => {
  const met = PIECES.filter((p) => worn === undefined || !SHELLS[worn].leaves?.includes(named(p))), walked = met.filter((p) => (ASKED === undefined ? AGAIN.includes(p) : ASKED.includes(named(p))));
  expect(walked.flatMap((p) => met.flatMap((q) => endless(p === q ? [p] : [p, q], ASKED === undefined ? 1 : 4, ASKED === undefined ? 14 : 24, ASKED === undefined ? 8 : 30, worn) ?? []))).toEqual([]);
});

// With the whole deck in her hand each card that draws for nothing draws the last one played: two Lead With the Left went round while she was
// Soft, and Split the Back with Shan't Miss It (23). Of three: every moult of a turn grew back the limb that the next lap spent, and every
// one through the Shoehorn was for nothing (24).
it("nor two or three that draw, in a deck so thin that all of it is in her hand", () => {
  const draws = [...AGAIN, "miss+", ...PIECES.filter((p) => ["attack", "skill"].includes(kind(p)) && ((c) => c.cost === 0 && JSON.stringify(c.effect).includes('"op":"draw"'))((cards[p.replace("+", "") as never] as unknown as { readonly upgraded: { readonly cost: number; readonly effect: unknown } }).upgraded))];
  expect(draws.flatMap((p, k) => draws.slice(k).flatMap((q) => endless([p, q], 3, 16, 0) ?? []))).toEqual([]);
  for (const three of ["split eatone+ miss", "split eatone miss+", "split eatone+ miss windback", "split miss shoehorn", "split miss+ shoehorn trap"]) for (const more of [0, 2, 4]) expect(endless(three.split(" "), 12, 40, more), `${more} more to draw`).toBeNull();
});

const flat = (b: EventBlock): readonly GameEvent[] => b.children.flatMap((e) => ("block" in e ? flat(e) : [e]));
// 23: of two in a thin deck each brought the other back into her hand, by what it played, and played it: thirty cards for one press.
it("Clear the Slab plays another, and that one does not play the first again", () => {
  const s = fight("t_still", "slab+ better+ better+ better+ slab", { draws: "" }), slab = legalActions(game, s).find(({ action: a }) => a.t === "play" && cardOf(s, a.card) === "slab")!, done = step(game, s, slab.action);
  expect(done.ok && done.events.flatMap(flat).filter((e) => e.e === "cardMoved" && e.to === "resolving" && cardOf(done.state, e.card) === "slab").length).toBe(2);
});

// 23: each hit gave Shell, each Shell hit everybody, and nothing held the Shell down: one Cut did 367 to Number Nine.
it("Shell for a hit, and a hit for Shell, go round once", () => {
  const p = new Play(fight("t_still", "rivets bigger cut", { relics: ["rasp"] })).go("rivets bigger"), lap = (x: Play) => x.took("cut"), once = lap(p);
  expect([once < 20, shell(p.state) < 9]).toEqual([true, true]);
});

// 23: Might went into Shell with Cover Up, and with the moult the Shell into Might, each turn two fifths more than the last, while the one foe
// left broke the cast it was shut in: 138 Might and 198 Shell in eight turns.
it("a moult, the last foe shut in and Cover Up make no more Might each turn than the turn before", () => {
  // On Regular, where nobody comes in to help the one that is left.
  for (const room of ["a2_men", "a2_beetles", "a2_chinches"]) {
    let s = fight(room, "cover+ shutin plate cut cut", { hp: 9000, shell: 15, relics: ["thumb"], draws: "cut cut plate plate cut cut plate plate" }), lost = 0;
    enc(s).enemies.splice(1);
    enc(s).enemies[0]!.hp = 99_999;
    const had = [0];
    for (let turn = 1; turn <= 10; turn++) {
      enc(s).player.energy = 3;
      for (const what of ["moult", "shutin", "cover"]) if (able(s, what)) s = go(s, what);
      lost += costs(s);
      s = end(s);
      had.push(might(s));
    }
    expect(lost, room).toBeGreaterThan(0);
    expect(had[10]! - had[5]!, `${room}: ${had.join(" ")}`).toBeLessThanOrEqual(had[5]! + 2);
  }
});
