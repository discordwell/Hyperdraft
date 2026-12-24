// Who leads through a first lesson (lesson/lead.ts). A whole one, over a run, is the starter's: harness/test/new.test.ts.

import { describe, expect, it } from "vitest";
import type { Fought, Said, Step, Table } from "../src/lesson/lead.ts";
import { END, lead } from "../src/lesson/lead.ts";
import { hasPlayed, playLesson } from "../src/lesson/play.ts";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast } from "../src/session/save.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { guideKey } from "../src/wiki/Tutorial.tsx";
import type { TinyObs, TinyShape, TinyState } from "./fixture/engine.ts";
import { newRun, observe } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { fakeReplayer } from "./fixture/replayer.ts";
import { render, testStore } from "./helpers.ts";

const tick = (): Promise<void> => new Promise((done) => setTimeout(done));

describe("who leads through it", () => {
  type Count = { readonly turn: number; readonly n: number };
  const l = (over: string): Step<Count> => ({ over, state: { turn: 1, n: 0 }, moves: /^add/, given: (s) => s.n > 0, asks: "Add.", then: ["End."], good: (s) => s.n === 1, answer: "One.", wrong: (s) => `It is ${s.n}.` });
  /** A game that only counts: `press` gives an order, if it is open. */
  function counts(steps: readonly Step<Count>[]) {
    let now: Count = { turn: 0, n: 0 };
    let opens: (now: Count, key: string) => boolean = () => false;
    let tell: (now: Count, shown: Promise<void>) => void = () => {};
    let over: (how: Fought, shown: Promise<void>) => void = () => {};
    let said: Said | undefined;
    const left: string[] = [];
    const board: Table<Count> = { begin: (state, open, changed, ends) => void ([now, opens, tell, over] = [state, open, changed, ends]) };
    lead(board, steps, (x) => (said = x), (how) => left.push(how));
    return {
      left,
      said: () => said!,
      words: () => said!.buttons.map((b) => b.word),
      async press(key: string) {
        if (!opens(now, key)) return false;
        now = key === END ? { ...now, turn: now.turn + 1 } : { ...now, n: now.n + Number(key.slice(3)) };
        tell(now, Promise.resolve());
        await tick();
        return true;
      },
      /** The order given ends the fight; `undo`: and is taken back before it has been seen. */
      async ends(how: Fought, undo = false) {
        over(how, Promise.resolve());
        if (undo) tell(now, Promise.resolve());
        await tick();
      },
      go: (word: string) => said!.buttons.find((b) => b.word === word)!.go(),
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
    expect(t.words()).toEqual(["Again", "Next", "Skip"]);
    t.go("Again");
    expect(t.said()).toMatchObject({ at: 0, text: "Add.", good: null });
    for (const word of ["Next", "Done"]) {
      await t.press("add1");
      await t.press(END);
      expect(t.said()).toMatchObject({ text: "One.", good: true });
      expect(t.words()).toEqual([word, "Skip"]);
      t.go(word);
    }
    expect(t.left).toEqual(["done"]);
  });

  it("says what came of a step whose order ended the fight, and says nothing of one taken back", async () => {
    const t = counts([l("One"), l("Two")]);
    await t.ends("lost", true);
    expect(t.said()).toMatchObject({ text: "Add.", good: null });
    await t.ends("lost");
    expect(t.said()).toMatchObject({ text: "It is 0.", waits: null, good: false });
    expect(t.words()).toEqual(["Again", "Next", "Skip"]);
    t.go("Again");
    await t.ends("won");
    expect(t.said()).toMatchObject({ text: "One.", waits: null, good: true });
    expect(t.words()).toEqual(["Next", "Skip"]);
  });
});

// Regression (2026-12-24, a game's lead): the page turned to the reward, or to the run's end, and the lesson waited behind it for good.
describe.each([["the stage's", createReplayer], ["the tests' own", fakeReplayer]] as const)("an order in the middle of a step that ends the fight, on %s replayer", (_, replayer) => {
  const board = (of: Partial<TinyState>): TinyObs & { readonly turn: number } => ({ ...observe({ ...newRun({ seed: 1, difficulty: "regular", variant: null }), ...of }), turn: 1 });
  type At = ReturnType<typeof board>;
  function begun(of: Partial<TinyState>) {
    const from = { ...newRun({ seed: 1, difficulty: "regular", variant: null }), ...of };
    const step: Step<At> = { over: "It", state: board(of), moves: /./, given: () => false, asks: "Hit it, or wait.", then: ["End your turn."], good: () => false, answer: "It is down.", wrong: "You are down." };
    const lesson = { steps: () => [step, step], run: () => from, at: (o: TinyObs) => (o.page === "fight" ? { ...o, turn: 1 } : null), order: (key: string) => key };
    const { store, clock } = testStore({ speed: "normal", replayer, game: { ...tiny, lesson } });
    store.newRun("regular");
    store.closeIntro();
    playLesson(store as unknown as Store<GameShape>);
    const page = (): string | undefined => /data-region="(fight|reward|ending)"/.exec(render(store))?.[1];
    return {
      store,
      page,
      word: () => store.lesson()!.buttons.map((b) => b.word),
      async press(key: string) {
        expect(store.send({ kind: "act", key: key as never })).toBeNull();
        const pages = new Set([page()]);
        for (let i = 0; i < 400; i++) {
          clock.advance(25);
          pages.add(page());
        }
        await tick();
        return [...pages];
      },
    };
  }
  const hit = (s: TinyState): string => `play:${s.hand.find((h) => h.card === "hit")!.uid}`;
  const first = newRun({ seed: 1, difficulty: "regular", variant: null });

  it("won: the last board stays with nothing to press on it, and the step is good", async () => {
    const t = begun({ foe: { ...first.foe!, hp: 6 } });
    expect(await t.press(hit(first))).toEqual(["fight"]);
    expect(t.store.lesson()).toMatchObject({ text: "It is down.", waits: null, good: true });
    expect(t.word()).toEqual(["Next", "Skip"]);
    const { obs, shown, legal, model } = t.store.getSnapshot();
    expect([obs?.page, shown?.page, legal, model.view?.foeHp]).toEqual(["fight", "fight", [], 0]);
    expect(t.store.errors).toEqual([]);
    t.store.lesson()!.buttons[0]!.go();
    expect(t.store.lesson()).toMatchObject({ at: 1, waits: "order", good: null });
    expect(t.store.getSnapshot().model.view?.foeHp).toBe(6);
  });

  it("lost: it says why, and Again lays the step as it was", async () => {
    const t = begun({ hp: 1 });
    // One that ends nothing first: the step goes on.
    await t.press(hit(first));
    expect(t.store.lesson()).toMatchObject({ waits: "order", good: null });
    expect(await t.press("end")).toEqual(["fight"]);
    expect(t.store.lesson()).toMatchObject({ text: "You are down.", waits: null, good: false });
    expect(t.word()).toEqual(["Again", "Next", "Skip"]);
    expect(t.store.getSnapshot().model.view?.hp).toBe(0);
    t.store.lesson()!.buttons[0]!.go();
    expect(t.store.lesson()).toMatchObject({ at: 0, waits: "order", good: null });
    expect([t.page(), t.store.getSnapshot().model.view?.hp]).toEqual(["fight", 1]);
    t.store.lesson()!.buttons.at(-1)!.go();
    expect([t.store.lesson(), t.store.sessionMode(), t.page()]).toEqual([null, "run", "fight"]);
  });
});

describe("who is met by it unasked", () => {
  const played = (storage: ReturnType<typeof memoryStore>): boolean => hasPlayed(testStore({ storage }).store as unknown as Store<GameShape>);

  it("is somebody new, and nobody with a run behind him or the guide beside a fight", () => {
    expect(played(memoryStore())).toBe(false);
    const lost = memoryStore();
    writePast(lost, tiny.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    expect(played(lost)).toBe(true);
    const guided = memoryStore();
    guided.setItem(guideKey(tiny.ns), "done");
    expect(played(guided)).toBe(true);
  });
});
