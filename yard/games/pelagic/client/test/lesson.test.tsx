// What teaches her: the first lesson, played as a player plays it, and "Why did I lose?", asked of a fight with a blunder planted
// in it. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/lesson.test.tsx

import { describe, expect, it } from "vitest";
import { everyChange } from "../../../../packages/lookback/src/changes.ts";
import type { Rules } from "../../../../packages/lookback/src/fight.ts";
import { keysOf as keysIn, markOf, startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import { lines } from "../../../../packages/lookback/src/words.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { opens, played, told } from "../../../../packages/shell/src/lesson/lead.ts";
import { playLesson } from "../../../../packages/shell/src/lesson/play.ts";
import type { FightKept } from "../../../../packages/shell/src/lookback/kept.ts";
import { statesOf } from "../../../../packages/shell/src/lookback/kept.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import { boardOf } from "../board/board.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { lesson, waters } from "../lesson/waters.ts";
import { rules } from "../lookback/rules.ts";
import { END } from "../lookback/turns.ts";
import type { PgState, Shape } from "../shape.tsx";
import { mechOf, readKey } from "../shape.tsx";
import { drawn, go, modelOf, start, stateOf } from "./page.ts";

// BRIEF 5.117.
describe("the first lesson", () => {
  it("ends each step by whatever is left open in it, one of its ends is right, and it is wrong only where she dies", () => {
    for (const w of waters()) {
      const met = new Set<string>(), ends = new Set<boolean>();
      const walk = (s: PgState, done: readonly string[]): void => {
        const now = lesson.at(engine.observe(s))!;
        if (played(w, now)) {
          const { good } = told(w, now);
          expect(good, `${w.over}: ${done.join()}`).toBe(now.obs.run.hp > 0);
          return void ends.add(now.obs.run.hp > 0);
        }
        // However often a fish is sent about, a turn is what it is told as it ends.
        const id = JSON.stringify([s.inner.screen, s.draft]);
        if (met.has(id)) return;
        met.add(id);
        // The squids are all alike: each of hers tries to guard but one of them, and no two the same.
        const kin = boardOf(modelOf(s))!.kin.map((k) => k.uid);
        const open = engine.legal(now.obs).filter((l) => opens(w, now, lesson.order(l.key)!)).filter((l) => { const g = /^order:(\d+):g>(\d+)$/.exec(l.key); return g === null || kin[Number(g[1]) - 1] === Number(g[2]); });
        expect(open.length, `${w.over}: ${done.join()}`).toBeGreaterThan(0);
        for (const l of open) walk(go(s, l.key), [...done, l.key]);
      };
      walk(w.state.from!, []);
      expect(ends, w.over).toContain(true);
    }
  });

  it("points at what is still to be done, and at END TURN only where that is right", () => {
    const TO = { strike: /^order:\d+:s$/, guard: /:g>/, food: /:e$/, water: /^play:/, maren: /:ink:/ };
    for (const w of waters()) {
      let s = w.state.from!, over = false;
      for (;;) {
        const now = lesson.at(engine.observe(s))!, next = (over = played(w, now)) ? "end" : w.move(now);
        if (next === null || next === "end") break;
        const who = next.take === "card" ? "" : `order:${next.take.follower}:`;
        s = go(s, engine.legal(now.obs).find((x) => x.key.startsWith(who) && TO[next.to].test(x.key) && opens(w, now, lesson.order(x.key)!))!.key);
      }
      const after = over ? s : go(s, engine.observe(s).turn!.end.key);
      expect(told(w, lesson.at(engine.observe(after))!).good, w.over).toBe(true);
    }
  });

  it("asks a step again after a wrong move, goes on after a right one, and gives the run back", async () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer }), run = start(7), said = () => store.lesson();
    store.setSettings({ speed: "instant" });
    store.loadFixture(run);
    playLesson(store as unknown as Store<GameShape>);
    const way = async (sees: RegExp, ...keys: RegExp[]) => {
      expect(drawn(store)).toMatch(sees);
      for (const key of keys) {
        const now = lesson.at(store.obs()!)!, step = lesson.steps()[said()!.at]!;
        store.send({ kind: "act", key: engine.legal(store.obs()!).find((x) => key.test(x.key) && opens(step, now, lesson.order(x.key)!))!.key });
        store.settleNow();
        await new Promise((r) => setTimeout(r, 0));
      }
      const { good } = said()!;
      said()!.buttons.find((b) => b.is === "on")!.go();
      return good;
    };
    const DONE = /^endTurn:/, GUARD = /data-drop="place:g/, INK = /data-region="ink"/;
    const went = [
      await way(/data-drop="place:s"/, /:s$/, DONE), await way(GUARD, /:s$/, DONE), await way(GUARD, /:g>2$/, DONE), await way(/data-drop="place:e"/, /:e$/),
      await way(/data-hand-card="\d+"/, /^play:/, /^play:/, DONE), await way(INK, /:ink:c\d+d$/, DONE), await way(INK, /:ink:c\d+g$/, /^order:1:s$/, /^order:2:s$/, DONE),
    ];
    expect(went).toEqual([true, false, true, true, true, false, true]);
    expect([said(), store.obs()]).toEqual([null, engine.observe(run)]);
  });
});

// BRIEF 5.141.
describe("a lost fight looked back at", () => {
  /** The page's own keys: what a run of ours is kept in. */
  const page: Rules<Shape> = { engine, game };
  const isLost = ({ inner }: PgState): boolean => inner.screen.screen === "over" && inner.screen.result === "lost";
  const kept = (base: PgState, keys: readonly string[], before: FightKept<Shape>["before"] = []): FightKept<Shape> => ({ id: "x", name: "x", hp: base.inner.run.hp, whole: true, base, keys: keys as readonly ActionKey[], before, lost: true });
  /** The whole answer in Node, by the way the worker takes: the page's fight in, the page's turn to show out. */
  async function answered(fight: FightKept<Shape>): Promise<Told> {
    const mine = rules.page!.from(fight), turns = turnsOf(rules, mine) ?? [], all: Told[] = [];
    let ms = 0;
    await lookBack(rules, mine, { now: () => ms, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(rules, turns, job))) });
    const { show, ...last } = all.at(-1)!;
    return { ...last, ...(show === undefined ? {} : { show: rules.page!.to(fight, show) }) };
  }
  /** She has 1 health, the shark strikes, and END TURN is all she does. */
  const lostAt = (given: Given, before: FightKept<Shape>["before"] = []) => {
    const w = new Water({ hunt: "a1-shark", hand: [], deck: ["krill"], ...given });
    w.state.run.hp = 1;
    const s = stateOf(w), end = engine.observe(s).turn!.end.key;
    expect(isLost(go(s, end))).toBe(true);
    return kept(s, [end], before);
  };

  it("names the turn and the follower of a planted blunder and shows both ways on the page; and says so where nothing would have won it", async () => {
    // The Grouper waited, and nobody but he could have kept the strike off her.
    const fight = lostAt({ floor: ["grouper^9"], health: 5 }), t = await answered(fight), [who] = mechOf(engine.observe(fight.base))!.fall.followers;
    expect([t.end, t.lines[0]]).toEqual(["found", expect.stringMatching(new RegExp(`^Turn 2\\. You let (a |one )?${who!.name} wait\\.$`, "i"))]);
    expect(t.lines[1]).toMatch(/^Had you (sent|told) it to .+ instead, you would have (lived through|won the fight) that turn\.$/);
    const { state, ways } = t.show!, hp = ways.map((way) => go(state as PgState, ...way.keys).inner.run.hp);
    expect([hp[0], hp[1]! > 0, ways[1]!.keys.some((key) => key.startsWith(`order:${who!.id}:`))]).toEqual([0, true, true]);
    const lost = await answered(lostAt({}, [{ name: "The Pack Squid", cost: 31 }]));
    expect([lost.end, lost.lines[0]!, lost.lines[1]]).toEqual(["nothing", expect.stringMatching(/^The game could not win it from the start either: /), "On the way here The Pack Squid cost you the most: 31 health."]);
  });

  // Regression (a run looked back on in a browser, 2026-12-24): "You kept Whisk (practised) in your hand. Had you played Whisk+".
  it("calls a practised card by the one name in both lines, the name the page writes", () => {
    const fight = lostAt({ hand: ["rockfish+", "nip"] }), part = turnsOf(rules, rules.page!.from(fight))!.at(-1)!.parts[0]!;
    const says = everyChange(rules, part, 0).filter((c) => c.kind === "more" && c.about.length === 1).map((c) => lines(rules).ways(2, { change: c, stood: part.taken.at(-1)!.on, comes: null, goesOn: false }).map((w) => w.says)).filter(([, other]) => other!.includes("+"));
    expect(says.length).toBeGreaterThan(0);
    for (const [his] of says) expect(his).toMatch(/^Turn 2\. You kept [^()]+\+ in your hand\.$/);
  });

  // Regression (a run looked back on in a browser, 2026-12-24): Whisk opens a look at two cards. "Had you played Whisk+, you would
  // have lived through that turn" was said with the look still open and the hunter's strike to come, and SHOW ME stopped there.
  it("goes through a turn with a card that opens a look to its end, where it is judged and where SHOW ME plays it", async () => {
    const w = new Water({ hunt: "a1-shark", hand: ["goatfish"], deck: Array<string>(8).fill("goatfish"), mana: { any: 2 } });
    w.state.run.hp = 30;
    const base = stateOf(w), keys: string[] = [];
    let s = base;
    while (!isLost(s)) {
      const o = engine.observe(s), { key } = o.turn!.end, may = engine.step(s, key).ok && readKey(key)?.t !== "spend" ? key : engine.legal(o).find((l) => readKey(l.key)?.t === "spend" && !o.turn!.spend!.marked.includes(Number(l.key.split(":")[1])))!.key;
      keys.push(may);
      s = go(s, may);
    }
    const fight = kept(base, keys), turns = turnsOf(rules, rules.page!.from(fight))!;
    const looks = everyChange(rules, turns[0]!.parts[0]!, 0).filter((c) => c.kind === "more" && c.keys.some((k) => k.startsWith("play:")));
    expect([looks.length > 0, turns.length > 1]).toEqual([true, true]);
    for (const c of looks) expect(answer(rules, turns, { t: "look", turn: 0, part: 0, keys: c.keys, shuffles: 2 })).toMatchObject({ goesOn: true });
    // How the plays come out is given: her first turn here wins with Whisk in it, and nothing after it does.
    const all: Told[] = [];
    await lookBack(rules, rules.page!.from(fight), { now: () => 0, tell: (t) => all.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => {
      if (job.t === "look") return answer(rules, turns, job);
      const won = job.turn === 0 && (job.keys.length === 0 || job.keys.some((k) => k.startsWith("play:")));
      return { won, hp: won ? 5 : 0, turns: 1 };
    }) });
    const { lines: said, show } = all.at(-1)!;
    expect(said.slice(0, 2)).toEqual([expect.stringMatching(/ You kept \w+ in your hand\.$/), expect.stringMatching(/, and (gone|go) on from there\b/)]);
    const { state, ways } = rules.page!.to(fight, show!), { turn } = markOf(page, startOf(turns[0]!) as never);
    for (const way of ways) expect(markOf(page, go(state as PgState, ...way.keys)).turn).not.toBe(turn);
  });

  it("goes through a run's fight by what she did in it, taken back orders left out, and comes to the same end", () => {
    const s = Session.newRun(client, { seed: 5, difficulty: "hard", variant: null }, { store: memoryStore(), runlog: null, client: null, kept: () => null, at: () => null, by: "this-build", mode: "run", profile: engine.profiles.fresh });
    for (let n = 0; !s.over() && n < 600; n++) {
      const o = s.obs(), keys = s.legal().map((l) => l.key), plays = keys.find((k) => k.startsWith("play:"));
      if (o.turn == null) s.act(keys[0]!);
      else if (plays !== undefined && n % 3 !== 0) s.act(plays);
      else {
        const orders = keys.filter((k) => readKey(k)?.t === "order").slice(0, 2);
        for (const k of orders) s.act(k);
        if (orders.length > 0) s.undo();
        s.act(s.obs().turn!.end.key);
      }
    }
    const lost = s.lostFight()!, end = statesOf(engine, lost)!.at(-1)!, turns = turnsOf(rules, rules.page!.from(lost))!;
    expect([isLost(end), turns.at(-1)!.after.inner]).toEqual([true, end.inner]);
    for (const t of turns) {
      const orders = keysIn(t).flatMap((k) => { const c = readKey(k); return c?.t === "order" ? [c.follower] : []; });
      expect([new Set(orders).size, keysIn(t).at(-1)]).toEqual([orders.length, END]);
    }
  });
});
