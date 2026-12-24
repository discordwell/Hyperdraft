// The tutorial: every order that is open in every one of its steps is played, by the rules. And a run knows nothing of it.

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { readRunLog } from "../../../packages/protocol/src/index.ts";
import { looked } from "../../../packages/shell/src/app/looks.ts";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { RunLogBox } from "../../../packages/shell/src/session/runlog.ts";
import { memoryStore, readSlot } from "../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../packages/shell/test/fixture/replayer.ts";
import { replayShellRun } from "../../../packages/shell/node/replay.ts";
import type { Model, Shape } from "../client/engine.ts";
import { FIGHT, engine } from "../client/engine.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight as Seen } from "../client/fight/seam.ts";
import { hush, learnt, line } from "../client/fight/teach.ts";
import type { Said, Step, Table } from "../client/lesson/lead.ts";
import { END, lead, opens, played, told } from "../client/lesson/lead.ts";
import { TAUGHT, steps } from "../client/lesson/steps.ts";
import { table } from "../client/lesson/table.ts";
import { lies } from "../client/lesson/when.ts";
import { fresh, letGo, update } from "../client/local.ts";
import { skins } from "../client/theme.ts";
import { book } from "../content/game.ts";
import type { Door } from "../fight/door.ts";
import { keys, step } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { pilot } from "../players/run.ts";
import type { RunState } from "../rules/types.ts";

const { known } = book.door as Door, six = steps();
/** What whoever learns is asked to do in each step, one after the other. */
const RIGHT = [["grab:a0:f1", END, END], ["grab:a0:c8", END], ["grab:a0:f1", "grab:a1:f1", "grab:a2:f1", END], ["throw:f1:f2"], ["grab:a0:w2", END, END], ["drop:a0", END]] as const;
const open = (l: Step<State>, s: State): string[] => keys(known, s).filter((k) => opens(l, s, k));
const press = (l: Step<State>, s: State, key: string): State => { expect(open(l, s)).toContain(key); return step(known, s, key).state; };

// What is learnt here stayed learnt for the files after this one, and three tests of another failed by the order they came in (2026-12-23).
afterAll(() => { vi.resetModules(); });

describe("the six steps", () => {
  it.each(six.map((l, i) => [l.over, l, RIGHT[i] as readonly string[]] as const))("%s: what is asked for ends well, and says something at every step of the way", (_over, l, right) => {
    let s = l.state;
    for (const key of right) { expect(told(l, s)).toMatchObject({ waits: key === END ? "end" : "order", good: null }); s = press(l, s, key); }
    const { text, waits, good } = told(l, s);
    expect({ waits, good }).toEqual({ waits: null, good: true });
    expect(text).not.toMatch(/undefined|NaN|null/);
  });

  it.each(six.map((l) => [l.over, l] as const))("%s: no open order leads to where nothing is open, and each way it can go wrong has its reason", (_over, l) => {
    const seen = new Set<string>(), ways: State[] = [l.state];
    for (let s = ways.pop(); s !== undefined; s = ways.pop()) {
      const is = JSON.stringify(s);
      if (seen.has(is)) continue;
      seen.add(is);
      const { text, good } = told(l, s);
      expect(text).toMatch(/^[A-Z].*\.$/);
      if (good === false) expect(l.wrong).toBeDefined();
      if (played(l, s)) {
        // What the board shows by itself then changes no word, and nothing comes after it.
        for (const k of open(l, s)) { expect(k).toMatch(l.shows ?? /^$/); const then = step(known, s, k).state; expect(told(l, then)).toEqual(told(l, s)); expect(open(l, then)).toEqual([]); }
        expect(s.blood).toBeGreaterThan(0); continue;
      }
      expect(open(l, s).length).toBeGreaterThan(0);
      // An order that was given wrong can be given anew, and the end of a turn always leads on.
      if (told(l, s).waits === "end") expect(open(l, s)).toContain(END);
      ways.push(...open(l, s).map((k) => step(known, s as State, k).state));
    }
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe("the container", () => {
  const cover = six[1] as Step<State>, held = press(cover, cover.state, "grab:a0:c8"), rib = (s: State): number | null | undefined => s.things.find((x) => x.id === "c8")?.rib;
  const struck = rib(held) as number, others = [0, 1, 2, 3, 4].filter((r) => r !== struck), at = (r: number): State => (r === struck ? held : press(cover, held, `put:c8:${r}`));

  // It hung over another rib, and the box said that it stood in front of the rib and that the turn could be ended (2026-12-23).
  it("is where it belongs only before the rib that is struck", () => {
    expect(struck).toBe(cover.state.foes[0]?.acts[0]?.rib);
    expect(told(cover, at(struck))).toMatchObject({ waits: "end", text: "The hammer gets through. End the turn." });
    for (const r of others) { expect(told(cover, at(r))).toMatchObject({ waits: "order", text: "Drag it in front of the edge." }); expect(open(cover, at(r))).not.toContain(END); }
  });

  it("is not there while it is carried over another rib, or through the air", () => {
    const away = { waits: "order", text: "Drag it in front of the edge." };
    for (const r of others) expect(told(cover, at(struck), at(r))).toMatchObject(away);
    expect(told(cover, at(struck), null)).toMatchObject(away);
    expect(told(cover, at(struck), at(struck))).toMatchObject({ waits: "end" });
    // It is let go of first: over the right rib it does not stand there yet.
    expect(told(cover, at(others[0] as number), at(struck))).toMatchObject(away);
  });
});

describe("an edge and a hammer in one turn", () => {
  it("says of both what they do: the container keeps the wound out, and the hammer takes blood once and leaves none", () => {
    const two = six[1] as Step<State>, [edge, hammer] = two.state.foes.map((f) => f.acts.map((a) => a.n!)) as [number[], number[]], blood = hammer.reduce((n, x) => n + x, 0), held = press(two, two.state, "grab:a0:c8"), after = press(two, held, END);
    expect(told(two, two.state).text).toBe(`An edge comes for ${edge[0]}, a hammer for ${hammer.join(" and ")}. Drag the hand onto a container.`);
    expect(told(two, press(two, held, "put:c8:1")).text).toBe("Drag it in front of the edge.");
    expect(told(two, held).text).toBe("The hammer gets through. End the turn.");
    expect(told(two, after)).toMatchObject({ good: true, text: `The container took the blow. The hammer took ${blood} blood, and leaves no wound.` });
    expect([two.state.blood - after.blood, after.wounds.every((w) => w.n === 0)]).toEqual([blood, true]);
    // Pointed at, that ship says that it strikes two bays: here it does.
    expect(hammer).toHaveLength(known.foes.get("wrecker")!.n["bays"]!);
  });
});

describe("stowing", () => {
  it("is seen once, when the container has taken its blow: it can be put into a cubicle, and that is not asked for", () => {
    const cover = six[1] as Step<State>, over = press(cover, press(cover, cover.state, "grab:a0:c8"), END), keys = open(cover, over);
    expect(told(cover, over)).toMatchObject({ waits: null, good: true });
    expect(keys.length).toBeGreaterThan(0);
    const then = press(cover, over, keys[0] as string);
    expect(then.arms.find((a) => a.id === "a0")).toMatchObject({ on: null, limp: false });
    expect(six.filter((l) => [l.asks, ...l.then, l.answer].some((x) => /stow/i.test(typeof x === "string" ? x : x(over, cover.state))))).toEqual([]);
  });
});

describe("who leads through it", () => {
  type Count = { readonly turn: number; readonly n: number };
  const l = (over: string): Step<Count> => ({ over, state: { turn: 1, n: 0 }, moves: /^add/, given: (s) => s.n > 0, asks: "Add.", then: ["End."], good: (s) => s.n === 1, answer: "One.", wrong: (s) => `It is ${s.n}.` });
  /** A game that only counts: `press` gives an order, if it is open. */
  function counts(steps: readonly Step<Count>[]) {
    let now: Count = { turn: 0, n: 0 }, isOpen: (now: Count, key: string) => boolean = () => false, tell: (now: Count, shown: Promise<void>) => void = () => {}, said: Said | null = null;
    const left: string[] = [], board: Table<Count> = { begin: (state, opens, changed) => { now = state; isOpen = opens; tell = changed; } };
    lead(board, steps, (x) => { said = x; }, (how) => left.push(how));
    return {
      left, said: () => said as unknown as Said, words: () => (said as unknown as Said).buttons.map((b) => b.word),
      press: async (key: string) => { if (!isOpen(now, key)) return false; now = key === END ? { ...now, turn: now.turn + 1 } : { ...now, n: now.n + Number(key.slice(3)) }; tell(now, Promise.resolve()); await Promise.resolve(); await Promise.resolve(); return true; },
      go: (word: string) => (said as unknown as Said).buttons.find((b) => b.word === word)?.go(),
    };
  }

  it("lets a wrong order play out, says why, and sets the step back for Again", async () => {
    const t = counts([l("One"), l("Two")]);
    expect(t.said()).toMatchObject({ at: 0, of: 2, over: "One", text: "Add.", waits: "order" });
    expect(await t.press(END)).toBe(false);
    await t.press("add2");
    expect(await t.press("add1")).toBe(false);
    await t.press(END);
    expect(t.said()).toMatchObject({ text: "It is 2.", good: false });
    expect(t.words()).toEqual(["Again", "Next", "Leave"]);
    t.go("Again");
    expect(t.said()).toMatchObject({ at: 0, text: "Add.", good: null });
    await t.press("add1"); await t.press(END);
    expect(t.said()).toMatchObject({ text: "One.", good: true });
    t.go("Next");
    await t.press("add1"); await t.press(END);
    expect(t.words()).toEqual(["Done"]);
    t.go("Done");
    expect(t.left).toEqual(["done"]);
  });

  it("can be left at every moment", async () => {
    for (const before of [[], ["add1"], ["add1", END]]) {
      const t = counts([l("One"), l("Two")]);
      for (const key of before) await t.press(key);
      t.go("Leave");
      expect(t.left).toEqual(["skipped"]);
    }
  });
});

describe("a run", () => {
  const NOW = Date.UTC(2026, 11, 23, 6, 0, 0);
  const game = {
    id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk"], hooks: null,
    slice: { init: () => fresh, model: (i: Parameters<GameClient<Shape>["slice"]["model"]>[0]) => ({ obs: i.obs, legal: new Set(i.legal.map((l) => l.key)), local: i.local, shell: i.shell }) as unknown as Model, update, onStep: (_: unknown, local: unknown) => local, cancel: letGo },
    cues: { panels: () => [], beats: () => [] },
    views: { route: () => ({ view: "run" }), over: () => null },
  } as unknown as GameClient<Shape>;
  afterEach(() => hush(false));

  /** A new run on its page, played to its first fight. `sent`: the lines of its record, as the page sends them. */
  function begun() {
    const storage = memoryStore(), sent: string[] = [], choose = pilot(), clock = new ManualClock();
    let ids = 0;
    const post = (_url: string, body: string): Promise<number> => { sent.push(...(JSON.parse(body) as { lines: object[] }).lines.map((l) => JSON.stringify(l))); return Promise.resolve(200); };
    const runlog = new RunLogBox({ ns: game.ns, storage, url: "http://play.test/runlog", transport: { post, beacon: () => true }, commit: "abc12345", now: () => NOW, randomId: () => `0000-test-${String(++ids).padStart(4, "0")}`, enabled: true });
    const own = new Store<Shape>({ game, clock, storage, runlog, strict: true, randomSeed: () => 7, replayer: fakeReplayer });
    own.setSettings({ speed: "instant" });
    own.newRun("hard");
    const state = (): RunState => { const slot = readSlot<Shape>(storage, { game: game.ns, schema: engine.schema, contentHash: engine.contentHash }); if (slot.kind !== "ok") throw new Error(slot.kind); return slot.envelope.state; };
    const on = (): void => { expect(own.send({ kind: "act", key: choose(state()) as never })).toBeNull(); clock.advance(1000); };
    while (state().place.at !== "fight") on();
    return { own, state, storage, end: async () => { looked("tip:after"); while (own.getSnapshot().model.legal.size > 0) on(); await runlog.flush(); return { state: state(), sent }; } };
  }
  /** The tutorial over that page, step for step as it is asked for, up to where it is left. */
  async function learns(own: Store<Shape>, upTo = six.length): Promise<string> {
    let page: Store<Shape> | null = null, said: Said | null = null, how = "";
    const board = table(own as unknown as Store<GameShape>, (store) => { page = store; }), press = (word: string): void => (said as unknown as Said).buttons.find((b) => b.word === word)?.go();
    lead(board, steps(), (x) => { said = x; }, (is) => { how = is; board.end(); });
    for (const right of RIGHT.slice(0, upTo)) {
      const store = page as unknown as Store<Shape>;
      expect(store.send({ kind: "act", key: `${FIGHT}rest` as never })).not.toBeNull();
      for (const key of right) { looked("tip:lesson"); await vi.waitFor(() => expect(store.send({ kind: "act", key: `${FIGHT}${key}` as never })).toBeNull(), { interval: 20, timeout: 5000 }); await vi.waitFor(() => expect(store.getSnapshot().shell.busy).toBe(false)); }
      expect(said).toMatchObject({ good: true });
      press(how === "" && (said as unknown as Said).at + 1 === six.length ? "Done" : "Next");
    }
    if (how === "") press("Leave");
    return how;
  }

  it("is the same run after the tutorial, after it was left, and without it, and plays again from its record", async () => {
    const runs = [];
    for (const lesson of [null, "done", "skipped"] as const) {
      const run = begun();
      // Nobody is asked, and nothing opens by itself, at the first fight either (asked for so, 2026-12-24).
      expect(lies()).toBe(false);
      if (lesson !== null) expect(await learns(run.own, lesson === "done" ? six.length : 1)).toBe(lesson);
      runs.push(await run.end());
    }
    const [without, done, skipped] = runs as [Awaited<ReturnType<ReturnType<typeof begun>["end"]>>, ...typeof runs];
    expect(done).toEqual(without);
    expect(skipped).toEqual(without);
    // What is looked at in the lesson is not the run's, and what is looked at after it is.
    expect(without.sent.join()).toContain("tip:after");
    expect(without.sent.join()).not.toContain("tip:lesson");
    const again = replayShellRun(game, readRunLog(`${without.sent.join("\n")}\n`).log, null);
    if (!again.ok) throw new Error(again.refusal.reason);
    expect(again.run.final).toEqual(without.state);
  });

  it("lies in its slot as it lay when the tutorial is played over the title, and goes on from there", async () => {
    const { own, state, storage } = begun(), at = state();
    own.toTitle();
    // The line of what waits to be sent goes on meanwhile, whatever is on the page.
    const kept = () => [...storage.data].filter(([key]) => !key.endsWith(".outbox")), before = kept();
    for (const upTo of [2, six.length]) expect(await learns(own, upTo)).toBe(upTo === six.length ? "done" : "skipped");
    expect(kept()).toEqual(before);
    expect(own.getSnapshot().shell).toMatchObject({ screen: "title", save: { kind: "ok" } });
    expect(own.continueRun()).toBe(true);
    expect(state()).toEqual(at);
  });

  it("is taught as ever after the tutorial, but for what whoever finished it has learnt", () => {
    const fight = six[1]?.state as unknown as Seen, says = (): string | undefined => line(fight, rules, null)?.what;
    const before = says();
    expect(TAUGHT).toContain(before);
    hush(true);
    expect(says()).toBeUndefined();
    hush(false);
    expect(says()).toBe(before);
    for (const what of TAUGHT) learnt(what);
    expect(TAUGHT).not.toContain(says());
  });
});
