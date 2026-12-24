// "Why did I lose?" on our own fights (packages/lookback; client/lookback/). A blunder is planted here as the test runs, on
// the cards and hunters as they are: in the strong player's own line through a small fight one follower is left waiting
// that had something to do, which kills her that turn, where nothing small but another order to that same follower would
// have saved her. So a change of the game's numbers moves the plant, and the test holds.

import { describe, expect, it } from "vitest";
import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import { keysOf, markOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { everyChange, lookAt, sizeOf } from "../../../../packages/lookback/src/changes.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import { lines } from "../../../../packages/lookback/src/words.ts";
import { ownTurn } from "../../../../packages/lookback/src/play.ts";
import type { ActionKey } from "../../../../packages/shell/src/engine.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { STARTER } from "../../content/keys.ts";
import { followerName } from "../../mechanics/fall/payload.ts";
import { fallOf } from "../../mechanics/state.ts";
import type { Deck } from "../../players/decks.ts";
import { fightStart } from "../../players/record.ts";
import client from "../index.tsx";
import { rules } from "../lookback/rules.ts";
import { END } from "../lookback/turns.ts";
import type { PgState, Shape } from "../shape.tsx";
import { readKey } from "../shape.tsx";
import { quiet } from "../turn.tsx";

const { engine } = client;
/** The page's own keys: what a run of ours is kept in. */
const page: Rules<Shape> = { engine, game };

/** The whole answer in Node, by the way the worker takes: the page's fight in, the page's turn to show out. */
async function told(kept: FightKept<Shape>): Promise<Told> {
  const fight = rules.page!.from(kept), turns = turnsOf(rules, fight) ?? [], all: Told[] = [];
  let ms = 0;
  await lookBack(rules, fight, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(rules, turns, job))) });
  const { show, ...last } = all.at(-1)!;
  expect(last.end).not.toBeNull();
  return { ...last, ...(show === undefined ? {} : { show: rules.page!.to(kept, show) }) };
}

const DECK = { cards: STARTER.filter((k) => !k.startsWith("source-")), keepsakes: [], act: 1 } as const;
const made = (fight: string, hp: number, deck: Deck = DECK): PgState => engine.pack!.enter!(fightStart(game, { fight, deck, seed: 1, hp, difficulty: "regular" }));
const step = (s: PgState, key: ActionKey): PgState => {
  const x = engine.step(s, key);
  if (!x.ok) throw new Error(`${key}: ${x.reason}`);
  return x.state;
};
const isLost = ({ inner }: { readonly inner: PgState["inner"] }): boolean => inner.screen.screen === "over" && inner.screen.result === "lost";
const kept = (base: PgState, keys: readonly ActionKey[], before: FightKept<Shape>["before"] = []): FightKept<Shape> => ({ id: "x", name: "x", hp: base.inner.run.hp, whole: true, base, keys, before, lost: true });

type Line = { readonly keys: readonly ActionKey[]; readonly end: PgState };
/** The strong player's next turn, in the page's keys. */
function turnOf(from: PgState): Line {
  const { turn } = markOf(page, from), keys: ActionKey[] = [];
  let s = from;
  while (markOf(page, s).turn === turn) for (const key of engine.pack!.route(s, ownTurn(page, s))) [s] = [step(s, key), keys.push(key)];
  return { keys, end: s };
}
/** All of its turns to the fight's end, on the cards as they lie. */
function lineOf(from: PgState): readonly (Line & { readonly from: PgState })[] {
  const turns: (Line & { readonly from: PgState })[] = [];
  for (let s = from; markOf(page, s).turn !== null; s = turns.at(-1)!.end) turns.push({ from: s, ...turnOf(s) });
  return turns;
}

type Planted = { readonly fight: FightKept<Shape>; readonly turn: number; readonly follower: number; readonly name: string };
/** A fight lost by one follower that waited. */
function planted(): Planted {
  for (const fight of ["a1-first-stragglers", "a1-first-fangs", "a1-first-threads", "a1-tiger", "a1-gannets", "a1-mackerel", "a1-barracudinas"])
    for (const hp of [7, 3, 5, 9, 12]) {
      const base = made(fight, hp), good = lineOf(base);
      if (isLost(good.at(-1)!.end)) continue;
      for (const [i, t] of good.entries())
        for (const [j, order] of t.keys.entries()) {
          const k = readKey(order);
          if (k?.t !== "order" || k.order.kind === "w") continue;
          // That turn without this one order, as far as it can still be done.
          const did: ActionKey[] = [];
          let on = t.from;
          for (const key of t.keys.slice(0, -1).filter((_, at) => at !== j)) {
            const x = engine.step(on, key);
            if (x.ok) [on] = [x.state, did.push(key)];
          }
          const end = engine.observe(on).turn?.end.key;
          if (end === undefined || !isLost(step(on, end))) continue;
          const lost = kept(base, [...good.slice(0, i).flatMap((x) => x.keys), ...did, end]), { n, parts } = turnsOf(rules, rules.page!.from(lost))!.at(-1)!;
          const saves = parts.length > 1 ? [] : everyChange(rules, parts[0]!, 0).filter((c) => sizeOf(c) <= 2 && lookAt(rules, parts[0]!, c.keys, 2).lives === 2);
          if (saves.length === 0 || saves.some((c) => c.now[0]?.key.startsWith(`order:${k.follower}:`) !== true)) continue;
          return { fight: lost, turn: n, follower: k.follower, name: followerName(game, fallOf(quiet(on.inner))!.followers.find((f) => f.id === k.follower)!) };
        }
    }
  throw new Error("no fight here is lost by one follower that waits: the plant needs other fights");
}

describe("a lost fight looked back at", () => {
  it("names the turn and the follower of a planted blunder, and shows both ways on the page", async () => {
    const p = planted(), t = await told(p.fight);
    expect(t.end).toBe("found");
    expect(t.lines[0]!.toLowerCase()).toMatch(new RegExp(`^turn ${p.turn}\\. you let (a |one )?${p.name.toLowerCase()} wait\\.$`));
    expect(t.lines[1]).toMatch(/^Had you (sent|told) it to .+ instead, you would have (lived through|won the fight) that turn\.$/);
    const { state, ways } = t.show!;
    const [his, other] = ways.map((w) => w.keys.reduce((s, key) => step(s, key as ActionKey), state as PgState));
    expect(his!.inner.run.hp).toBe(0);
    expect(other!.inner.run.hp).toBeGreaterThan(0);
    expect(ways[1]!.keys.some((key) => key.startsWith(`order:${p.follower}:`))).toBe(true);
  });

  it("says so where the fight cannot be won from its start either", async () => {
    const base = made("a2-oarfish", 1), t = await told(kept(base, lineOf(base).flatMap((x) => x.keys), [{ name: "The Pack Squid", cost: 31 }]));
    expect(t.end).toBe("nothing");
    expect(t.lines.slice(0, 2)).toEqual([expect.stringMatching(/^The game could not win it from the start either: /), "On the way here The Pack Squid cost you the most: 31 health."]);
  });
});

// Regression (a run looked back on in a browser, 2026-12-24): "You kept Whisk (practised) in your hand. Had you played Whisk+".
it("a practised card has the one name in both lines, the name the page writes", () => {
  const base = made("a1-shark", 60, { ...DECK, cards: DECK.cards.map((k) => `${k}+`) });
  // Two turns played, and the third only ended.
  const one = turnOf(base), two = turnOf(one.end), fight = kept(base, [...one.keys, ...two.keys, engine.observe(two.end).turn!.end.key]);
  const part = turnsOf(rules, rules.page!.from(fight))!.at(-1)!.parts[0]!;
  const left = everyChange(rules, part, 0).filter((c) => c.kind === "more" && c.about.length === 1), says = left.map((c) => lines(rules).ways(3, { change: c, stood: part.taken.at(-1)!.on, comes: null, goesOn: false }).map((w) => w.says));
  const practised = says.filter(([, other]) => other!.includes("+"));
  expect(practised.length).toBeGreaterThan(0);
  for (const [his] of practised) expect(his).toMatch(/^Turn 3\. You kept [^()]+\+ in your hand\.$/);
});

// Regression (a run looked back on in a browser, 2026-12-24): Whisk opens a look at two cards. "Had you played Whisk+, you
// would have lived through that turn" was said with the look still open and the hunter's strike to come, and SHOW ME stopped there.
it("a turn with a card that opens a look is gone through to its end, where it is judged and where SHOW ME plays it", async () => {
  const base = made("a1-shark", 12, { ...DECK, cards: Array.from({ length: 12 }, () => "goatfish") }), keys: ActionKey[] = [];
  let s = base;
  const does = (key: ActionKey) => ([s] = [step(s, key), keys.push(key)]);
  // One source, in the first turn, and Whisk always kept in the hand.
  const cardIn = (key: string): string => key.split(/[|>]/)[0]!;
  const plays = (on: PgState, card: string) => engine.legal(engine.observe(on)).filter((l) => l.key.startsWith("play:") && engine.name(engine.observe(on), l.key).startsWith(`Play ${card}`));
  while (!isLost(s)) {
    const source = plays(s, "Glow Source")[0];
    if (source !== undefined && markOf(page, s).turn === 1) does(source.key);
    // END TURN, which with too many in the hand first asks what she gives up.
    for (const { turn } = markOf(page, s), done = keys.length; markOf(page, s).turn === turn; ) {
      const o = engine.observe(s), { key } = o.turn!.end;
      does(engine.step(s, key).ok ? key : engine.legal(o).find((l) => readKey(l.key)?.t === "spend" && !keys.includes(l.key, done))!.key);
    }
  }
  const fight = kept(base, keys), turns = turnsOf(rules, rules.page!.from(fight))!, last = turns.at(-1)!.parts[0]!;
  const whisk = (at: number): ReadonlySet<string> => new Set(plays(engine.pack!.enter!(startOf(turns.at(at)!).inner), "Whisk").map((l) => cardIn(l.key)));
  const looks = everyChange(rules, last, 0).filter((c) => c.kind === "more" && c.keys.some((k) => whisk(-1).has(cardIn(k))));
  expect(looks.length).toBeGreaterThan(0);
  for (const { keys } of looks) expect(answer(rules, turns, { t: "look", turn: turns.length - 1, part: 0, keys, shuffles: 2 })).toMatchObject({ goesOn: true });

  // How the plays come out is given: the second turn wins with Whisk in it, and nothing after it does.
  const whisks = whisk(1), all: Told[] = [];
  await lookBack(rules, rules.page!.from(fight), { now: () => 0, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => {
    if (job.t === "look") return answer(rules, turns, job);
    const won = job.turn < 1 || (job.turn === 1 && (job.keys.length === 0 || job.keys.some((k) => whisks.has(cardIn(k)))));
    return { won, hp: won ? 5 : 0, turns: 1 };
  }) });
  const { lines: said, show } = all.at(-1)!;
  expect(said[0]).toBe("Turn 2. You kept Whisk in your hand.");
  expect(said[1]).toMatch(/, and (gone|go) on from there\b/);
  const { state, ways } = rules.page!.to(fight, show!);
  for (const w of ways) expect(markOf(page, w.keys.reduce((on, key) => step(on, key as ActionKey), state as PgState)).turn).not.toBe(2);
});

/** A run of ours on its session, lost in its first fight by one who sets a follower to something now and then and thinks better of it. */
function lostRun(): Session<Shape> {
  const s = Session.newRun(client, { seed: 5, difficulty: "hard", variant: null }, { store: memoryStore(), runlog: null, client: null, kept: () => null, at: () => null, by: "this-build", mode: "run", profile: engine.profiles.fresh });
  for (let n = 0; !s.over(); n++) {
    if (n > 600) throw new Error("the run did not end");
    const o = s.obs(), keys = s.legal().map((l) => l.key as ActionKey);
    if (o.turn == null) {
      s.act(keys[0]!);
      continue;
    }
    const plays = keys.find((k) => k.startsWith("play:")), orders = keys.filter((k) => readKey(k)?.t === "order");
    if (plays !== undefined && n % 3 !== 0) s.act(plays);
    else {
      for (const k of orders.slice(0, 2)) s.act(k);
      if (orders.length > 0) s.undo();
      s.act(s.obs().turn!.end.key);
    }
  }
  return s;
}

describe("the fight a run of ours was lost in", () => {
  it("is gone through by what she did in it, and comes to the same end", () => {
    const lost = lostRun().lostFight()!, mine = rules.page!.from(lost), end = statesOf(engine, lost)!.at(-1)!, turns = turnsOf(rules, mine)!;
    expect(isLost(end)).toBe(true);
    expect(turns.at(-1)!.after.inner).toEqual(end.inner);
    // Every turn ends by the one key, and no follower has two orders in it.
    for (const t of turns) {
      const orders = keysOf(t).flatMap((k) => readKey(k) ?? []).flatMap((k) => (k.t === "order" ? [k.follower] : []));
      expect(new Set(orders).size).toBe(orders.length);
      expect(keysOf(t).at(-1)).toBe(END);
    }
  });
});
