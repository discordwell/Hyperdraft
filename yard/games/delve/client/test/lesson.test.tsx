// The lesson on the page (client/lesson.ts; packages/shell/src/app/Boards.tsx): each step played through the store as a
// player plays it, on to the title it was pressed on. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/lesson.test.tsx

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { BoardSeen } from "../../../../packages/shell/src/game.ts";
import { LESSON_WORDS } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LESSON_ROWS, LESSON_STEPS } from "../../content/lesson.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { downIn, type HandDown } from "../fight.tsx";
import { handSinksAfter } from "../foe-looks.ts";
import client from "../index.tsx";
import { boards } from "../lesson.ts";
import type { Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

function fresh(storage = memoryStore(), clock = new ManualClock(), speed: "instant" | "normal" = "instant"): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage, replayer: createReplayer });
  store.setSettings({ speed });
  return store;
}

const uidOf = (store: Store<Shape>, card: string): number => store.obs()!.inner.run.deck.find((d) => d.card === card)!.uid as unknown as number;
const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key), key).toBeNull();
  store.settleNow();
};
const work = (store: Store<Shape>, row: readonly (readonly [string, number])[]): void => {
  for (const [card, at] of row) press(store, KEY.lay(uidOf(store, kindId(card as never)), at));
  press(store, KEY.work);
};
const seenBy = (store: Store<Shape>, input: BoardSeen["input"], shown = false): BoardSeen<Shape> => {
  const { model, obs } = store.getSnapshot();
  return { model, obs, input, shown };
};
const ringed = (store: Store<Shape>, shown = false): readonly string[] => boards[store.getSnapshot().shell.boards!.at]!.at(seenBy(store, "mouse", shown));
const says = (store: Store<Shape>, input: BoardSeen["input"] = "mouse"): string => boards[store.getSnapshot().shell.boards!.at]!.says(input, seenBy(store, input));

describe("Delve's lesson", () => {
  it("says at most eight words a step, to a mouse and to a finger", () => {
    const store = fresh();
    boards.forEach((_, at) => {
      store.openBoards(at);
      for (const input of ["mouse", "touch", "keys"] as const) expect(says(store, input).split(/\s+/).length, says(store, input)).toBeLessThanOrEqual(LESSON_WORDS);
    });
  });

  it("goes board by board as each is solved, and back to the title it was pressed on", () => {
    const store = fresh();
    expect(store.openTutorial()).toBe(true);
    const seen: number[] = [];
    for (const step of LESSON_STEPS) {
      const { shell } = store.getSnapshot();
      expect(shell.mode).toBe("fixture");
      seen.push(shell.boards!.at);
      work(store, LESSON_ROWS[step]);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5]);
    expect(store.getSnapshot().shell.boards).toBeNull();
    expect(store.getSnapshot().shell.screen).toBe("title");
    store.newRun("hard");
    expect(store.getSnapshot().shell.mode).toBe("run");
    expect(store.obs()!.inner.run.deck.length).toBeGreaterThan(3);
    // What it taught, the first fight does not say again.
    expect((store.getSnapshot().model as { readonly hintsDone?: readonly string[] }).hintsDone).toEqual(["lay", "work", "dig"]);
  });

  // Regression (2026-12-23): the ore a won fight pays was told after the fight was over, and as the board gave way to the
  // next it stood without its table, dark.
  it("draws a board as it was fought until the next one stands", async () => {
    const clock = new ManualClock();
    const store = fresh(memoryStore(), clock, "normal");
    store.openBoards();
    for (const [card, at] of LESSON_ROWS.lay) expect(store.press(KEY.lay(uidOf(store, kindId(card)), at))).toBeNull();
    for (let i = 0; i < 200; i++) clock.advance(16);
    const told: boolean[] = [];
    store.subscribe(() => {
      const { shell, model } = store.getSnapshot();
      const view = (model as { readonly view: { readonly inner: { readonly encounter: unknown } } | null }).view;
      if (shell.boards?.at === 0 && view !== null) told.push(view.inner.encounter !== null);
    });
    expect(store.press(KEY.work)).toBeNull();
    for (let i = 0; i < 1000 && store.getSnapshot().shell.boards?.at === 0; i++) {
      clock.advance(16);
      await Promise.resolve();
    }
    expect(store.getSnapshot().shell.boards).toEqual({ at: 1, of: 6, wrong: 0 });
    expect(told.length).toBeGreaterThan(3);
    expect(told).not.toContain(false);
  });

  // Regression (played by mouse, 2026-12-24): a board waited till Wren had walked home and a pay nobody gets was heard, and
  // the title came with the last mark never full.
  it("fills a step's mark as what it asks for is seen done, and opens the next board on that, with no pay heard", async () => {
    const clock = new ManualClock(), store = fresh(memoryStore(), clock, "normal"), heard: string[] = [];
    store.replayer.subscribe((d) => {
      if (!d.snap) heard.push(...d.beats.flatMap((b) => (b.beat === "sound" ? [b.sound] : [])));
    });
    store.openTutorial();
    for (const [at, step] of LESSON_STEPS.entries()) {
      for (const [card, block] of LESSON_ROWS[step]) expect(store.press(KEY.lay(uidOf(store, kindId(card)), block))).toBeNull();
      for (let i = 0; i < 200; i++) clock.advance(16);
      expect(store.press(KEY.work)).toBeNull();
      const now = () => store.getSnapshot().shell.boards;
      let done = 0, busy = 0;
      for (let i = 0; i < 1000 && now()?.at === at; i++) {
        if (now()!.done === true) done += 16;
        if (store.replayer.busy()) busy += 16;
        clock.advance(16);
        await Promise.resolve();
      }
      expect(now()?.at ?? null, step).toBe(at + 1 < LESSON_STEPS.length ? at + 1 : null);
      expect(done, step).toBeGreaterThan(300);
      expect(done, step).toBeLessThan(500);
      expect(busy, step).toBeGreaterThan(0);
    }
    expect(store.getSnapshot().shell.screen).toBe("title");
    expect(heard).not.toContain("ore.pay");
  });

  it("holds the next board's cards up, after the hand went down as the one before was won", async () => {
    const clock = new ManualClock(), store = fresh(memoryStore(), clock, "normal"), now = () => store.getSnapshot().shell.session;
    store.openBoards();
    for (const [card, at] of LESSON_ROWS.lay) expect(store.press(KEY.lay(uidOf(store, kindId(card)), at))).toBeNull();
    for (let i = 0; i < 200; i++) clock.advance(16);
    let won: HandDown | null = null;
    store.replayer.subscribe((d) => {
      const after = handSinksAfter(d.beats);
      if (after !== null) won = { after, session: now() };
    });
    expect(store.press(KEY.work)).toBeNull();
    const down: boolean[] = [];
    for (let i = 0; i < 1000 && store.getSnapshot().shell.boards?.at === 0; i++) {
      if (won !== null) down.push(downIn(won, now()) !== null);
      clock.advance(16);
      await Promise.resolve();
    }
    expect(store.getSnapshot().shell.boards?.at).toBe(1);
    expect(down.length).toBeGreaterThan(3);
    expect(down).not.toContain(false);
    expect(downIn(won, now())).toBeNull();
  });

  it("opens the same board again after a wrong try, and rings the move after two", () => {
    const store = fresh();
    store.openBoards(1);
    const pick: readonly (readonly [string, number])[] = [["pick", 0]];
    work(store, pick);
    expect(store.getSnapshot().shell.boards).toEqual({ at: 1, of: 6, wrong: 1 });
    expect(ringed(store)).toEqual([]);
    work(store, pick);
    expect(store.getSnapshot().shell.boards).toEqual({ at: 1, of: 6, wrong: 2 });
    expect(ringed(store, true)).toEqual([`[data-hand-card="${uidOf(store, kindId("swing"))}"]`, '[data-block="0"]']);
    press(store, KEY.lay(uidOf(store, kindId("swing")), 0));
    expect(ringed(store, true)[1]).toBe('[data-block="1"]');
    press(store, KEY.lay(uidOf(store, kindId("pick")), 1));
    expect(ringed(store, true)).toEqual(['[data-control="work"]']);
    press(store, KEY.work);
    expect(store.getSnapshot().shell.boards).toEqual({ at: 2, of: 6, wrong: 0 });
  });

  it("asks for the Pick first, then for Work once it lies", () => {
    const store = fresh();
    store.openBoards();
    const pick = uidOf(store, kindId("pick"));
    expect(ringed(store)).toEqual([`[data-hand-card="${pick}"]`]);
    expect([says(store), says(store, "touch")]).toEqual(["Drag the Pick onto a block.", "Tap the Pick, then a block."]);
    press(store, KEY.lay(pick, 2));
    expect(ringed(store)).toEqual(['[data-control="work"]']);
    expect([says(store), says(store, "touch")]).toEqual(["Now WORK.", "Now WORK."]);
  });
});
