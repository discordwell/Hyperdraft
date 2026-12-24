// "Why did I lose?" on this game's own fights (packages/lookback; the owner, 2026-12-24: "a fight with one planted blunder;
// the button has to name that turn and that blunder"). The blunder is planted here as the test runs, on the cards and foes
// as they are: the strong player's line through a small fight, with one card of one turn left out, taken where that alone
// turns a fight won from every shuffle into one lost from every shuffle. So a change of the game's numbers moves the
// plant, and the test holds. Every fight is made here; none is a person's.

import { describe, expect, it } from "vitest";
import { cardLabel, observe } from "../../../../packages/core/src/index.ts";
import type { Rules, Turn } from "../../../../packages/lookback/src/fight.ts";
import { keysOf, markOf, packOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import type { Job } from "../../../../packages/lookback/src/look.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import { ownTurn, playFrom } from "../../../../packages/lookback/src/play.ts";
import { cardOf, everyChange } from "../../../../packages/lookback/src/changes.ts";
import { lines } from "../../../../packages/lookback/src/words.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { memoryStore, readSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { FIGHT_KEYS, STARTER, card, fight } from "../../content/keys.ts";
import { client } from "../index.tsx";
import { words } from "../lookback.worker.ts";
import type { LtState, Shape } from "../shape.tsx";

const { engine } = client;
const r: Rules<Shape> = { engine, game };

/** The whole answer in Node, one play after another; a clock that counts plays holds the trying to what a slow device gets. */
async function told(kept: FightKept<Shape>): Promise<Told> {
  const turns = turnsOf(r, kept) ?? [], all: Told[] = [];
  let ms = 0;
  await lookBack(r, kept, words, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(r, turns, job))) });
  expect(all.slice(0, -1).every((t) => t.end === null)).toBe(true);
  expect(all.at(-1)!.end).not.toBeNull();
  expect(all.at(-1)!.lines.length).toBeLessThanOrEqual(5);
  return all.at(-1)!;
}

const made = (f: FightKey, hp: number, deck: readonly CardKey[] = STARTER): LtState =>
  engine.pack!.enter!(encounterState(game, { caseId: fight(f), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 })), relics: [], flags: [], hp }, 77));
const step = (s: LtState, key: ActionKey): LtState => {
  const x = engine.step(s, key);
  if (!x.ok) throw new Error(`${key}: ${x.reason}`);
  return x.state;
};
const isLost = (s: LtState): boolean => s.inner.screen.screen === "over" && s.inner.screen.result === "lost";

/** The strong player's line from a state to the fight's end, on the cards as they lie. */
function line(from: LtState): { readonly keys: readonly ActionKey[]; readonly end: LtState } {
  const keys: ActionKey[] = [];
  let s = from;
  for (let n = 0; markOf(r, s).turn !== null; n++) {
    if (n > 60) throw new Error("the fight did not end");
    for (const key of engine.pack!.route(s, ownTurn(r, s))) [s] = [step(s, key), keys.push(key)];
  }
  return { keys, end: s };
}

const wins = (from: LtState, keys: readonly ActionKey[], n: number): number => Array.from({ length: n }, (_, k) => playFrom(r, from, keys, k).won).filter(Boolean).length;
const kept = (base: LtState, keys: readonly ActionKey[], before: FightKept<Shape>["before"] = []): FightKept<Shape> => ({ id: "x", name: "x", hp: base.inner.run.hp, whole: true, base, keys, before, lost: true });

type Planted = { readonly fight: FightKept<Shape>; readonly turn: Turn<Shape>; readonly card: string };

/**
 * A lost fight with one card of one turn left in the hand, which lost it; not its last turn. No other aim or end of that
 * turn saves it as well: of two changes that win as much the smaller is told, and those are smaller than a card more.
 */
function planted(): Planted {
  for (const f of FIGHT_KEYS.filter((k) => k.startsWith("a1_")))
    for (let hp = 14; hp <= 44; hp += 6) {
      const base = made(f, hp), good = line(base);
      const turns = isLost(good.end) ? null : turnsOf(r, { base, keys: good.keys });
      for (const [i, turn] of (turns ?? []).entries()) {
        const did = keysOf(turn), on = startOf(turn);
        if (i === 0 || i > 3 || turn.parts.length > 1) continue;
        for (const [j, x] of turn.parts[0]!.taken.slice(0, -1).entries()) {
          const uid = cardOf(engine.legal(engine.observe(x.on)).find((l) => l.key === x.key)!.action);
          const without = did.filter((_, k) => k !== j);
          const after = uid === null ? null : engine.pack!.state(without.reduce(step, on));
          if (after === null || isLost({ ...on, inner: after as LtState["inner"] })) continue;
          const rest = line(without.reduce(step, on));
          if (!isLost(rest.end) || wins(on, without, 6) > 0 || wins(on, [], 4) < 4) continue;
          const name = cardLabel(observe(game, packOf(r, on)).run.deck.find((c) => (c.uid as number) === uid)!);
          const lost = kept(base, [...turns!.slice(0, i).flatMap(keysOf), ...without, ...rest.keys]);
          const smaller = everyChange(r, turnsOf(r, lost)![i]!.parts[0]!, 0).filter((c) => c.kind === "other" || c.kind === "end");
          if (smaller.some((c) => wins(on, c.keys, 4) > 2)) continue;
          return { fight: lost, turn, card: name };
        }
      }
    }
  throw new Error("no fight here is lost by one card left out: the plant needs other fights");
}

/**
 * A lost fight with two such blunders in it: the strong player's line with a card of a turn left in the hand, on to a later
 * turn with another, and from there on every turn ended at once.
 */
function plantedTwice(): { readonly fight: FightKept<Shape>; readonly turns: readonly { readonly at: number; readonly n: number; readonly uid: number; readonly card: string }[] } {
  for (const f of FIGHT_KEYS.filter((k) => k.startsWith("a1_"))) {
    const base = made(f, 60), keys: ActionKey[] = [], turns: { at: number; n: number; uid: number; card: string }[] = [];
    let s = base;
    const does = (all: readonly ActionKey[]) => all.forEach((key) => ([s] = [step(s, key), keys.push(key)]));
    for (let at = 0; markOf(r, s).turn !== null && at < 40; at++) {
      const { turn: n } = markOf(r, s), from = s;
      if (turns.length === 2) {
        does(["endTurn:" as ActionKey]);
        continue;
      }
      const own: ActionKey[] = [], held = observe(game, packOf(r, from)).run.deck;
      for (let on = from; markOf(r, on).turn === n; ) for (const key of engine.pack!.route(on, ownTurn(r, on))) if (markOf(r, on).turn === n) [on] = [step(on, key), own.push(key)];
      const first = own[0]!, uid = Number(first.split(":")[1]), blunder = /^(play|lay):/.test(first) && own.length > 1 && (turns.length === 0 ? at > 0 : at > turns[0]!.at + 1);
      if (!blunder) {
        does(own);
        continue;
      }
      turns.push({ at, n: n!, uid, card: cardLabel(held.find((c) => (c.uid as number) === uid)!) });
      does(["endTurn:" as ActionKey]);
    }
    if (turns.length === 2 && isLost(s)) return { fight: kept(base, keys), turns };
  }
  throw new Error("no fight here goes on past two turns with a card in them");
}

type Play = Extract<Job, { t: "play" }>;
/** The order in which ten shuffles are won, the easiest first: a play that is won `n` in ten is won on those whose number here is under n. */
const LUCK = [0, 6, 3, 9, 1, 7, 4, 8, 2, 5];
/** The answer, with how the plays come out given: won this often in ten. For what is asked of the thinking and its words alone. */
async function toldBy(fight: FightKept<Shape>, tenths: (job: Play) => number): Promise<readonly Told[]> {
  const turns = turnsOf(r, fight)!, all: Told[] = [];
  let ms = 0;
  const came = (job: Play) => ((ms += 100), LUCK[job.shuffle % 10]! < tenths(job) ? { won: true, hp: 10, turns: 3 } : { won: false, hp: 0, turns: 3 });
  await lookBack(r, fight, words, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => (job.t === "look" ? answer(r, turns, job) : came(job))) });
  return all;
}

describe("a lost fight looked back at", () => {
  it("names the turn and the card of a planted blunder, counts both ways and shows them", async () => {
    const p = planted(), t = await told(p.fight);
    expect(t.end).toBe("found");
    expect(t.lines[0]).toBe(`Turn ${p.turn.n}. You kept ${p.card} in your hand.`);
    expect(t.lines[1]).toMatch(/^(Had you|It would have been better to) (played?|coupled?) it\b/);
    const [, was, other] = /Your way it won (none|\d+), the other way (\d+)\.$/.exec(t.lines[2]!)!;
    expect(Number(other) - (was === "none" ? 0 : Number(was))).toBeGreaterThanOrEqual(4);
    // "Show me": his own turn, and the other, each to the turn's end from the state it began in.
    const { state, ways } = t.show!;
    expect(state).toEqual(startOf(turnsOf(r, p.fight)!.find((x) => x.n === p.turn.n)!));
    for (const w of ways) expect(markOf(r, w.keys.reduce((s, key) => step(s, key as ActionKey), state as LtState)).turn).not.toBe(p.turn.n);
    expect(ways[1]!.keys.length).toBe(ways[0]!.keys.length + 1);
  });

  // How the plays come out is given here, for what is asked is which turns are named: from the start all are won, after the
  // first blunder `mid` in ten, after the second none, and a turn with its card played as if it had never been one.
  it.each([
    [6, "the second, which gains more, then the first", [1, 0]],
    [4, "the first, then the second", [0, 1]],
    [1, "the first alone, for the second gains little", [0]],
  ])("names both turns of two blunders, the one whose better play gains more first: %i in ten between them, %s", async (mid, _, named) => {
    const p = plantedTwice(), [one, two] = p.turns, turns = turnsOf(r, p.fight)!;
    const stands = (turn: number): number => (turn <= one!.at ? 10 : turn <= two!.at ? mid : 0);
    const all = await toldBy(p.fight, (job) => {
      const uid = p.turns.find((t) => t.at === job.turn)?.uid ?? null;
      return stands(job.keys.length === 0 || job.keys.some((k) => Number(k.split(":")[1]) === uid) ? job.turn : job.turn + 1);
    });
    const t = all.at(-1)!, says = named.map((i) => p.turns[i]!), at = `Turn ${says.map((x) => x.n).join(" or turn ")}.`;
    expect(t.end).toBe("found");
    expect(t.lines[0]).toBe(says.length === 1 ? `${at} You kept ${says[0]!.card} in your hand.` : `${at} In turn ${says[0]!.n} you kept ${says[0]!.card} in your hand.`);
    expect(t.lines.length).toBeLessThanOrEqual(4);
    expect(t.show!.state).toEqual(startOf(turns[says[0]!.at]!));
    // Meanwhile both are named, before either has been gone into.
    if (says.length === 2) expect(all.map((x) => x.lines[0]!)).toContainEqual(expect.stringContaining(`Turn ${one!.n} or turn ${two!.n} decided this fight.`));
  });

  // Regressions (a game's lead, 2026-12-24): "the game still wins 1 of 4" was said after "it was not what you did in it", and
  // "This fight was lost when it began" of one that was still won 2 times in 8.
  it("says that it was not the turn only as far as the plays show it, on more of them where few were won", async () => {
    const { fight, turns } = plantedTwice(), at = turns[1]!.at;
    const said = async (own: number, later: number = own) => (await toldBy(fight, (job) => (job.turn > at ? 0 : job.keys.length === 0 ? 5 : job.shuffle < 8 ? own : later))).at(-1)!;
    const well = await said(5);
    expect([well.end, well.lines[1]]).toEqual(["nothing", "It was not what you did in it, but what came after: done your way, with other cards to come, the game still wins 4 of 8."]);
    const few = await said(4);
    expect(few.lines[1]).toMatch(/^What you did in it cost you little: played on from its start with other cards to come, your way wins (\d+) of 18, the game's own way (\d+) of 14\.$/);
    // The more plays show that it was the turn after all: nothing is said of what came after it.
    const turn = await said(4, 0);
    expect(turn.lines.join(" ")).not.toMatch(/not what you did|cost you little/);
    expect(turn.lines[1]).toBe("Nothing you did in it stands out: no one thing done otherwise wins much more often.");
  });

  it("calls a fight lost when it began only where none was won", async () => {
    const { fight } = plantedTwice(), said = async (tenths: number) => (await toldBy(fight, () => tenths)).at(-1)!.lines[0];
    expect(await said(3)).toMatch(/^This fight was as good as lost when it began\. .* and won 2\.$/);
    expect(await said(0)).toMatch(/^This fight was lost when it began\. .* and won none\.$/);
  });

  // Regression (a game's lead, 2026-12-24): "You kept two of X and Y in your hand. Had you played X twice and played Y on Z".
  it("counts cards of one name as cards, and says a verb that goes on once", () => {
    const on = made("a1_drive" as FightKey, 40, ["headbutt", "headbutt", "coal_shovel", "coal_shovel", "brace"]), say = lines(r, words);
    const legal = engine.legal(engine.observe(on)), deck = observe(game, packOf(r, on)).run.deck;
    const keysOfCard = (name: string, how: RegExp) => deck.filter((c) => cardLabel(c) === name).map((c) => ({ on, key: legal.find((l) => how.test(l.key) && cardOf(l.action) === (c.uid as number))!.key }));
    const [hits, shovels, brace] = [keysOfCard("Headbutt", /^play:/), keysOfCard("Coal Shovel", /^play:/), keysOfCard("Brace", /^lay:/)];
    const uids = (xs: typeof hits) => xs.map((x) => cardOf(legal.find((l) => l.key === x.key)!.action)!);
    const none = { won: 0, of: 10 }, all = { won: 10, of: 10 };
    const said = (now: typeof hits, was: typeof hits = []) => say.found([3], { kind: "turn", part: 0, keys: [], was, now, about: was.length > 0 ? [] : uids(now) }, "you would have won the fight that turn", none, all).slice(0, 2);
    const foe = engine.name(engine.observe(on), hits[0]!.key).replace(/^Play Headbutt/, "");
    const place = engine.name(engine.observe(on), brace[0]!.key).replace(/^Couple Brace/, "");
    expect(said([...hits, ...brace])).toEqual(["Turn 3. You kept two Headbutts and Brace in your hand.", `Had you played both Headbutts${foe} and coupled Brace${place}, you would have won the fight that turn.`]);
    expect(said([...hits, shovels[0]!])[1]).toMatch(foe === "" ? /^Had you played both Headbutts and Coal Shovel/ : /^Had you played both Headbutts.*, and Coal Shovel/);
    // A name that takes no plain s.
    expect(said(shovels)[0]).toBe("Turn 3. You kept two copies of Coal Shovel in your hand.");
    expect(said(shovels)[1]).toMatch(/^Had you played both copies of Coal Shovel/);
    // Not named before, they are two.
    expect(said(brace, hits)[0]).toBe(`Turn 3. You played two Headbutts${foe}.`);
  });

  it("says so where the fight was lost when it began, and names the one that cost the most on the way", async () => {
    // One health left, before the first of them that is lost from every shuffle.
    const f = FIGHT_KEYS.find((k) => wins(made(k, 1), [], 4) === 0)!, base = made(f, 1);
    const t = await told(kept(base, line(base).keys, [{ name: "The Water Stop", cost: 9 }, { name: "The Long Grade", cost: 31 }, { name: "The Yard", cost: 0 }]));
    expect(t).toMatchObject({ end: "nothing" });
    expect(t.lines[0]).toMatch(/^This fight was lost when it began\. The game played on from there 8 times, .* and won none\.$/);
    expect(t.lines[1]).toBe("On the way here The Long Grade cost you the most: 31 health.");
    expect(t.show).toBeUndefined();
  });

  it("says in one line that a fight this build cannot go through again is not to be asked about", async () => {
    const base = made(FIGHT_KEYS[0]!, 20);
    const t = await told(kept(base, ["play:999" as ActionKey]));
    expect(t.end).toBe("cannot");
    expect(t.lines).toHaveLength(1);
  });
});

/** A run of this game on its session, lost in its first fight by ending every turn at once, with a card laid or played and taken back each turn where that can be done. Its run log is none: RECORD RUNS is off. */
function lostRun(store = memoryStore(), reload = false): Session<Shape> {
  const init = { store, runlog: null, client: null, kept: () => null, at: () => null, by: "this-build" };
  let s = Session.newRun(client, { seed: 5, difficulty: "hard", variant: null }, { ...init, mode: "run", profile: engine.profiles.fresh });
  for (let n = 0; !s.over(); n++) {
    if (n > 400) throw new Error("the run did not end");
    const keys = s.legal().map((l) => l.key as string), inFight = s.obs().inner.screen.view === "encounter";
    if (!inFight) {
      s.act(keys[0]!);
      continue;
    }
    const first = keys.find((k) => /^(lay|play):/.test(k));
    if (first !== undefined && s.undoDepth() === 0) {
      s.act(first);
      if (s.undoDepth() > 0) s.undo();
    }
    if (reload) {
      const o = readSlot<Shape>(store, expectOf(client, "this-build"));
      if (o.kind !== "ok") throw new Error(o.kind);
      s = Session.resume(client, o.envelope, init);
    }
    s.act("endTurn:");
  }
  return s;
}

describe("the fight a run of this game was lost in", () => {
  it.each([["with steps taken back", false], ["and gone on with after a reload every turn", true]])("is there to be asked about with RECORD RUNS off, %s", async (_, reload) => {
    const s = lostRun(memoryStore(), reload), lost = s.lostFight()!;
    expect(lost.whole).toBe(true);
    expect(isLost(statesOf(engine, lost)!.at(-1)!)).toBe(true);
    // What was taken back is not in it: he only ever ended his turns.
    expect(new Set(lost.keys)).toEqual(new Set(["endTurn:"]));
    if (reload) return;
    const t = await told(lost);
    expect(t.end).not.toBe("cannot");
  });
});
