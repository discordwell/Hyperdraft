// Who leads through a first lesson (lesson/lead.ts). A whole one, over a run, is the starter's: harness/test/new.test.ts.

import { describe, expect, it } from "vitest";
import type { Said, Step, Table } from "../src/lesson/lead.ts";
import { END, lead } from "../src/lesson/lead.ts";
import { lessonLeft } from "../src/lesson/play.ts";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { NO_PAST, withRun } from "../src/session/past.ts";
import { memoryStore, writePast } from "../src/session/save.ts";
import { guideKey } from "../src/wiki/Tutorial.tsx";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const tick = (): Promise<void> => new Promise((done) => setTimeout(done));

describe("who leads through it", () => {
  type Count = { readonly turn: number; readonly n: number };
  const l = (over: string): Step<Count> => ({ over, state: { turn: 1, n: 0 }, moves: /^add/, given: (s) => s.n > 0, asks: "Add.", then: ["End."], good: (s) => s.n === 1, answer: "One.", wrong: (s) => `It is ${s.n}.` });
  /** A game that only counts: `press` gives an order, if it is open. */
  function counts(steps: readonly Step<Count>[]) {
    let now: Count = { turn: 0, n: 0 };
    let opens: (now: Count, key: string) => boolean = () => false;
    let tell: (now: Count, shown: Promise<void>) => void = () => {};
    let said: Said | undefined;
    const left: string[] = [];
    const board: Table<Count> = { begin: (state, open, changed) => void ([now, opens, tell] = [state, open, changed]) };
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
});

describe("who is met by it", () => {
  const left = (storage: ReturnType<typeof memoryStore>): boolean => lessonLeft(testStore({ storage }).store as unknown as Store<GameShape>);

  it("is somebody new, and nobody who has played: a run ended, or the guide beside a fight was left", () => {
    expect(left(memoryStore())).toBe(false);
    const played = memoryStore();
    writePast(played, tiny.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    expect(left(played)).toBe(true);
    const guided = memoryStore();
    guided.setItem(guideKey(tiny.ns), "done");
    expect(left(guided)).toBe(true);
  });
});
