// The end of a fight is seen where it happens (docs/yard/shell/ends.md). Regression (the players' films of eleven games,
// 2026-12-27; docs/yard/HOW.md section 6, BRIEF 5.228): in five the hand and END TURN stood for four to six seconds under the
// last blow, and in as many the word that the run was won came after a story, up to seven presses on. On the glass:
// gfx/input/fight-ends.spec.ts.

import { describe, expect, it } from "vitest";
import type { Decided, GameClient, Speed } from "../src/game.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { undoStands } from "../src/ui/UndoButton.tsx";
import type { TinyShape, TinyState } from "./fixture/engine.ts";
import { FIGHTS, engine, newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** The fixture, whose run is won with the blow that wins its last fight. */
const game: GameClient<TinyShape> = {
  ...tiny,
  words: { ...tiny.words, over: { won: "All gone home." } },
  engine: {
    ...engine,
    step: (s, key) => {
      const r = engine.step(s, key);
      return r.ok && r.state.page === "reward" && r.state.fights === FIGHTS - 1 ? { ...r, state: { ...r.state, page: "over", result: "won" }, log: [...r.log, { e: "ended", result: "won" }] } : r;
    },
  },
};
/** With nothing to be seen of a step: no blow, no fall, no turn of the page. */
const bare: GameClient<TinyShape> = { ...game, cues: { ...tiny.cues, beats: () => [] } };

const start = newRun({ seed: 1, difficulty: "regular", variant: null });
const weak = { ...start, foe: { ...start.foe!, hp: 6 }, hand: [{ uid: 1, card: "hit" }] } satisfies TinyState;
/** One Hit from the end of its first fight or of its last, or one turn from the hero's. */
const save = { fight: weak, won: { ...weak, fights: FIGHTS - 1 }, lost: { ...start, hp: 1 } } satisfies Record<string, TinyState>;

type Seen = { readonly at: number; readonly page: string; readonly decided: Decided | undefined };
/** What the page says of a fight's end from the press that brings it until the next one stands, each change of it once. `pressAt`: a press on the page after so many ms. */
async function ends(which: keyof typeof save, opts: { readonly game?: GameClient<TinyShape>; readonly speed?: Speed; readonly pressAt?: number } = {}): Promise<Seen[]> {
  const { store, clock } = testStore({ game: opts.game ?? game, speed: opts.speed ?? "normal", replayer: createReplayer });
  clock.frozen = () => false;
  store.loadFixture(save[which]);
  const seen: Seen[] = [];
  expect(store.press(which === "lost" ? "end" : "play:1")).toBeNull();
  for (let at = 0; at < 20_000 && (seen.at(-1)?.page ?? "fight") === "fight"; at += 20) {
    await Promise.resolve();
    const { shell, model } = store.getSnapshot(), now = { page: store.game.views.route(model, shell).view, decided: shell.decided };
    if (JSON.stringify(now) !== JSON.stringify({ ...seen.at(-1), at: undefined })) seen.push({ at, ...now });
    if (at === opts.pressAt) store.skip();
    clock.advance(20);
  }
  return seen;
}
const said = (seen: readonly Seen[]) => seen.map(({ page, decided }) => [page, decided]);
const words = (seen: readonly Seen[]): number => seen.find((s) => s.decided?.says !== undefined)!.at;
/** How long the words stood. */
const stood = (seen: readonly Seen[]): number => seen.at(-1)!.at - words(seen);

describe("a fight that is decided", () => {
  it("says so with the blow that decides it, and a run that is over with it says how on the same page before another opens", async () => {
    expect(said(await ends("fight"))).toEqual([["fight", undefined], ["fight", { how: "won" }], ["reward", undefined]]);
    const won = await ends("won");
    expect(said(won)).toEqual([["fight", undefined], ["fight", { how: "won" }], ["fight", { how: "won", says: "All gone home." }], ["ending", undefined]]);
    expect(stood(won)).toBeGreaterThan(2000);
    // The shell's own words, for a game that gives none; the foe strikes with the press.
    expect(said(await ends("lost"))).toEqual([["fight", { how: "lost" }], ["fight", { how: "lost", says: "You lost." }], ["ending", undefined]]);
  });

  it("does so where there is nothing to be seen of the step, and at Instant", async () => {
    for (const opts of [{ game: bare }, { speed: "instant" }, { game: bare, speed: "instant" }] as const) {
      const seen = await ends("won", opts);
      expect(said(seen)).toEqual([["fight", { how: "won", says: "All gone home." }], ["ending", undefined]]);
      expect(stood(seen)).toBeGreaterThan(1000);
    }
  });

  it("is decided where the game says so, in a step that strikes no blow", async () => {
    // Its last picture takes a second and a half, and it is won with that picture or so far into it.
    for (const after of [undefined, 700]) {
      const own: GameClient<TinyShape> = { ...game, cues: { ...tiny.cues, beats: (c) => (c.t !== "event" ? [] : c.event.e === "played" ? [{ beat: "hold", ms: 1000 }] : c.event.e === "defeat" ? [{ beat: "decided", ...(after === undefined ? {} : { after }) }, { beat: "hold", ms: 1500 }] : c.event.e === "page" ? [{ beat: "cut" }] : []) } };
      const blow = 1000 + (after ?? 0), says = Math.min(blow + 900, 2500);
      expect((await ends("won", { game: own })).map((s) => s.at)).toEqual([0, expect.closeTo(blow, -2), expect.closeTo(says, -2), expect.closeTo(says + 2400, -2)]);
    }
  });

  // On Regular UNDO stands all the run long, and what won the run is not taken back: it stood grey on the last page.
  it("leaves UNDO on a run's last page only where it leads back into the run", () => {
    const stands = (which: keyof typeof save): boolean => {
      const { store } = testStore({ game });
      store.loadFixture(save[which]);
      expect(store.press(which === "lost" ? "end" : "play:1")).toBeNull();
      store.settleNow();
      return undoStands(store.getSnapshot());
    };
    expect({ fight: stands("fight"), lost: stands("lost"), won: stands("won") }).toEqual({ fight: true, lost: true, won: false });
  });

  it("goes on at a press once the words can have been read, and a press before them comes to them", async () => {
    const alone = await ends("won");
    for (const pressAt of [40, words(alone) + 100, words(alone) + 1200]) {
      const seen = await ends("won", { pressAt });
      expect(said(seen)).toEqual(said(alone));
      expect(stood(seen)).toBeGreaterThanOrEqual(pressAt === 40 ? 2000 : 900);
      if (pressAt !== 40) expect(stood(seen)).toBeLessThan(stood(alone));
    }
  });

  it("leaves the words to a page that has a way of its own of saying it", async () => {
    expect(said(await ends("won", { game: { ...game, words: { ...game.words, over: { won: null } } } }))).toEqual([["fight", undefined], ["fight", { how: "won" }], ["ending", undefined]]);
  });
});
