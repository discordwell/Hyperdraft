// The proofs of the wiki's answers about what the page itself does (wiki/questions.ts): what UNDO takes back, and what a
// page that was shut opens on. They are played by the shell's own session on the page's own engine (client/engine.tsx),
// which draws as well: client/test/wiki-questions.test.tsx has it and runs them. How one is written: test/helpers/proof.ts.

import { expect } from "vitest";
import type { Action, GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE } from "../../../../packages/core/src/index.ts";
import type { Engine, GameShape } from "../../../../packages/shell/src/game.ts";
import { memoryStore, readSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { edit, fightOf, inHand } from "../helpers/fight.ts";
import type { Proof } from "../helpers/proof.ts";
import { foes, lined, start } from "../helpers/proof.ts";
import { atShop, keysOf, run } from "../helpers/stops.ts";

type Shape = GameShape & { State: GameState; Action: Action; Profile: Profile };
export type PageEngine = Engine<Shape>;
export type PageProof = Omit<Proof, "run"> & { readonly run: (answer: string, engine: PageEngine) => void };

const pageOf = (engine: PageEngine) => ({ id: "only-skating", engine, ns: "only-skating" as never });
type Difficulty = "regular" | "hard";
const on = (s: GameState, difficulty: Difficulty): GameState => ({ ...s, run: { ...s.run, difficulty } });
/** This state on the page. */
const opened = (engine: PageEngine, s: GameState): Session<Shape> => Session.fixture(pageOf(engine), s, NEW_PROFILE);
const sees = (s: Session<Shape>): string => JSON.stringify(s.obs());
const viewOf = (s: Session<Shape>): string => (s.obs() as { readonly screen: { readonly view: string } }).screen.view;
/** Presses one after another: a key, or the first there is that begins so. */
function press(s: Session<Shape>, ...keys: readonly string[]): void {
  for (const k of keys) {
    const key = s.legal().find((l) => l.key === k)?.key ?? s.legal().find((l) => (l.key as string).startsWith(k))?.key;
    expect(key !== undefined && s.act(key).ok, k).toBe(true);
  }
}
/** Whether UNDO takes the last of these presses back, to the page as it was. */
function takesBack(engine: PageEngine, from: GameState, ...keys: readonly string[]): boolean {
  const s = opened(engine, from);
  press(s, ...keys.slice(0, -1));
  const was = sees(s);
  press(s, ...keys.slice(-1));
  expect(sees(s)).not.toBe(was);
  const did = s.undo();
  if (did) expect(sees(s)).toBe(was);
  return did;
}

/** What UNDO takes back in a run of this difficulty: a card that showed nothing, one that drew, a turn ended; a card bought, the shop left, and the way to the next stop. */
function undoes(engine: PageEngine, difficulty: Difficulty): readonly boolean[] {
  const s = on(start({ hand: ["ollie", "scout"] }), difficulty), shop = on(atShop(), difficulty);
  return [
    takesBack(engine, s, `play:${inHand(game, s, "ollie")[0]}`),
    takesBack(engine, s, `play:${inHand(game, s, "scout")[0]}`),
    takesBack(engine, s, "endTurn:ride"),
    takesBack(engine, shop, "buyCard:"),
    takesBack(engine, shop, "leaveFence"),
    takesBack(engine, shop, "leaveFence", "travel:"),
  ];
}
const ALL = [true, true, true, true, true, true];
const ON_HARD = [true, false, false, true, true, false];

/** Her last turns: she rides on until she is down. */
function lost(engine: PageEngine, difficulty: Difficulty): Session<Shape> {
  const s = opened(engine, edit(game, on(start(), difficulty), (es) => void (es.run.hp = 30)));
  for (let i = 0; viewOf(s) === "encounter"; i++) {
    expect(i).toBeLessThan(20);
    press(s, "endTurn:ride");
  }
  expect(viewOf(s)).toBe("over");
  return s;
}

export const PROOFS: Readonly<Record<string, PageProof>> = {
  "take-it-back": {
    says: "yes",
    shows: "a card played, a thing bought and the shop left are taken back on both difficulties; a card that drew, a turn ended and the way to the next stop on Regular alone",
    run: (_, engine) => {
      expect(undoes(engine, "regular")).toEqual(ALL);
      expect(undoes(engine, "hard")).toEqual(ON_HARD);
    },
  },
  "undo-how-far": {
    says: "fact",
    shows: "on Regular from the map after a fight back into its first turn, one press at a time, and by the list at once; with an act's boss down nothing goes back past his fall, and what comes after it does",
    run: (_, engine) => {
      const s = opened(engine, start({ health: 5 }));
      const first = sees(s);
      press(s, "endTurn:ride");
      for (let i = 0; viewOf(s) === "encounter"; i++) {
        expect(i).toBeLessThan(60);
        press(s, ["endTurn:land:", "play:", "endTurn:"].find((k) => s.legal().some((l) => (l.key as string).startsWith(k)))!);
      }
      while (viewOf(s) === "reward") press(s, s.legal().at(-1)!.key as string);
      const depth = s.undoDepth();
      expect(depth).toBeGreaterThan(3);
      const [last, { at }] = [sees(s), s.whole()];
      expect(at).toBe(depth);
      expect(s.goTo(0)).toBe(true);
      expect(sees(s)).toBe(first);
      expect(s.goTo(at)).toBe(true);
      expect(sees(s)).toBe(last);
      for (let i = depth; i > 0; i--) expect(s.undo()).toBe(true);
      expect([s.undo(), sees(s)]).toEqual([false, first]);
      const boss = lined(fightOf(game, fight("a1-boss"), ["ollie"], { act: 1 }), 9999);
      const b = opened(engine, boss);
      press(b, `endTurn:land:${foes(boss)[0]}`);
      expect([viewOf(b), b.undoDepth(), b.begins()]).toEqual(["reward", 0, "later"]);
      const fallen = sees(b);
      press(b, b.legal()[0]!.key as string);
      expect([b.undo(), sees(b), b.undo()]).toEqual([true, fallen, false]);
    },
  },
  "undo-a-lost-run": {
    says: "yes",
    shows: "a run lost by riding on: on Regular each UNDO is a turn back, as far as the first one; on Hard there is none",
    run: (_, engine) => {
      const s = lost(engine, "regular"), turns = s.undoDepth();
      expect(turns).toBeGreaterThan(2);
      const turnOf = (): number => (s.obs() as { readonly screen: { readonly turn: number } }).screen.turn;
      for (let i = turns; i > 0; i--) {
        expect(s.undo()).toBe(true);
        expect([viewOf(s), turnOf()]).toEqual(["encounter", i]);
      }
      const hard = lost(engine, "hard");
      expect([hard.undoDepth(), hard.undo(), viewOf(hard)]).toEqual([0, false, "over"]);
    },
  },
  "undo-on-hard": {
    says: "yes",
    shows: "what goes back on Hard and what on Regular, side by side: a card that drew, a turn ended and the way to the next stop stand on Hard",
    run: (_, engine) => {
      expect([undoes(engine, "hard"), undoes(engine, "regular")]).toEqual([ON_HARD, ALL]);
    },
  },
  "undo-and-offers": {
    says: "no",
    shows: "at every page between the fights of whole runs' first acts, what undo takes back and she does again shows the same page, the way to the next stop among it; a shop has the same things at the same prices after a card bought and taken back",
    run: (_, engine) => {
      let again = 0;
      for (const n of [1, 2])
        for (const x of run(n)) {
          if (x.run.act > 1) break;
          if (x.screen.screen === "encounter") continue;
          const s = opened(engine, x);
          const before = sees(s);
          for (const key of keysOf(x).slice(0, 4)) {
            press(s, key);
            const did = sees(s);
            expect(s.undo()).toBe(true);
            expect(sees(s)).toBe(before);
            press(s, key);
            expect(sees(s)).toBe(did);
            s.undo();
            again++;
          }
        }
      expect(again).toBeGreaterThan(20);
    },
  },
  "close-the-game": {
    says: "yes",
    shows: "two cards into a fight's second turn the page is shut: what was saved opens on the same turn, with the same hand, line, bar and health, and goes on from there",
    run: (_, engine) => {
      const store = memoryStore(), PAGE = pageOf(engine);
      const s = Session.newRun(PAGE, { seed: 5, difficulty: "regular", variant: null }, { mode: "run", store, profile: NEW_PROFILE });
      while (viewOf(s) !== "encounter") press(s, s.legal()[0]!.key as string);
      press(s, "play:", "endTurn:", "play:", "play:");
      const saved = readSlot<Shape>(store, { game: PAGE.ns, schema: engine.schema, contentHash: engine.contentHash });
      if (saved.kind !== "ok") throw new Error(`the save is ${saved.kind}`);
      const back = Session.resume(PAGE, saved.envelope, { store });
      expect(back.obs()).toEqual(s.obs());
      expect(back.legal()).toEqual(s.legal());
      expect((back.obs() as { readonly screen: unknown }).screen).toMatchObject({ view: "encounter", turn: 2 });
    },
  },
};
