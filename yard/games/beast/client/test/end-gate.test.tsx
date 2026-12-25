// END TURN pressed twice (cage.tsx `endGate`, `endKeyStale`): a second press queued behind the engine's step of the
// first is dropped by its event's time against when that step came back, never by a wall clock, so a press made after
// the new turn is drawn ends it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-gate.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/keys.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { endGate, endKeyStale, endKeyTaken } from "../cage.tsx";
import type { Shape } from "../shape.tsx";
import client from "../index.tsx";

/** The moths' room with ten Surprises, his health full. */
function moths(): GameState {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false }));
  return encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
}

function storeAt(state: GameState): Store<Shape> {
  const st = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  st.setSettings({ speed: "instant" });
  st.loadFixture(state as Shape["state"]);
  st.settleNow();
  return st;
}

const turnOf = (st: Store<Shape>): number => (st.obs()!.screen as unknown as { readonly turn: number }).turn;
const endKey = (st: Store<Shape>): string => {
  const end = st.obs()!.legal.find((l) => l.action.t === "endTurn" && (l.action as { readonly payload?: unknown }).payload === "press");
  if (end === undefined) throw new Error("END TURN is not offered");
  return end.key;
};

/** The button a press lands on: END TURN, an action's control. */
const onEnd = { closest: (sel: string) => (sel === "[data-action-key]" ? {} : null) } as unknown as EventTarget;

describe("END TURN pressed twice", () => {
  // Regression (wave 1, the shell-touch verifier, 2026-12-19): a double tap on END TURN ended two turns. The engine's
  // step of the first tap holds the page (the store's `press` runs it before it returns), the second tap waits behind
  // it, and when it lands the new turn's END TURN stands under it and takes it.
  it("ends one turn when the second press was made while the first was being taken", () => {
    const st = storeAt(moths());
    const clock = { t: 0 };
    const gate = endGate(() => clock.t);
    const first = turnOf(st);
    /** A tap on END TURN at `timeStamp`, through the gate as the page's handlers run it; the step takes `stall` ms. */
    const tap = (timeStamp: number, stall: number): boolean => {
      let dropped = false;
      gate.onClickCapture({ timeStamp, preventDefault: () => void (dropped = true), stopPropagation: () => undefined });
      if (dropped) return false;
      clock.t = Math.max(clock.t, timeStamp);
      expect(st.send({ kind: "act", key: endKey(st) as never })).toBeNull();
      // The step's replay played out by the time the finger comes back (a press during it would only skip it).
      st.settleNow();
      clock.t += stall;
      gate.onClick({ target: onEnd });
      return true;
    };
    expect(tap(1000, 3000)).toBe(true);
    expect(turnOf(st)).toBe(first + 1);
    // The second tap of the pair, 100 ms after the first, reaches the page when the step is done.
    expect(tap(1100, 3000)).toBe(false);
    expect(turnOf(st)).toBe(first + 1);
    // A tap made after the new turn came back ends it.
    expect(tap(4100, 3000)).toBe(true);
    expect(turnOf(st)).toBe(first + 2);
  });

  it("drops a key press queued the same way, and takes one made after", () => {
    const clock = { t: 10_000 };
    endKeyTaken(() => clock.t);
    expect(endKeyStale(9_950)).toBe(true);
    expect(endKeyStale(10_050)).toBe(false);
  });

  // Regression (the phone unit's second player, 2026-12-19): a tap that landed during the foe's replay skipped the replay,
  // and its click, arriving after the replay was done, ended the turn that had just begun.
  it("drops a tap whose press began during the foe's replay, though its click comes on his turn, and takes one begun on it", () => {
    let live = false;
    const gate = endGate(() => 0, () => live);
    const click = (timeStamp: number): boolean => {
      let dropped = false;
      gate.onClickCapture({ timeStamp, preventDefault: () => void (dropped = true), stopPropagation: () => undefined });
      return dropped;
    };
    gate.onPointerDownCapture({ timeStamp: 1e12 });
    live = true;
    expect(click(1e12 + 80)).toBe(true);
    gate.onPointerDownCapture({ timeStamp: 1e12 + 500 });
    expect(click(1e12 + 580)).toBe(false);
    // A click with no press before it (the keys, a screen reader) is taken.
    expect(click(1e12 + 900)).toBe(false);
  });
});
