// The fight's hand keeps its places until END TURN (seats.ts). Regression (a stranger's run, 2026-12-24): the hand had
// closed up after a card was played, and Buckshot was taken for the Mail Car that had stood there. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/seats.test.tsx

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { HandSeats } from "../seats.ts";
import type { LtState, Model } from "../shape.tsx";
import { laysOf, playsOf, presentedHand } from "../table.tsx";
import { drawnAt, frameOf } from "./page-at.tsx";

afterEach(() => vi.unstubAllGlobals());

const FORMS: readonly (readonly [Form, Size])[] = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }], ["phone", { w: 800, h: 360 }]];

/** Where across its row each card of the hand is seen: from its left edge as far as the next one's, or its own. */
function seen(page: Awaited<ReturnType<typeof mounted>>): ReadonlyMap<string, { readonly x: number; readonly w: number }> {
  const uids = page.of("div").flatMap((d) => d["data-hand-card"] ?? []), px = (v: unknown): number => Number.parseFloat(String(v));
  const at = page.styles("data-hand-card").map((s) => ({ x: px(s["left"]), w: px(s["width"]) }));
  return new Map(at.map(({ x, w }, i) => [uids[i]!, { x, w: Math.min(w, (at[i + 1]?.x ?? Number.POSITIVE_INFINITY) - x) }]));
}

/** A fight's page kept as a browser keeps it: where each card of the hand stands across its row, and what is pressed there. `first`: what the first cards of its hand are. */
async function fightAt(id: string, form: Form, size: Size, first: readonly string[] = []) {
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener"]) vi.stubGlobal(name, () => 0);
  const { store, box } = drawnAt(id, size, form, "mouse", (st) => {
    const save = structuredClone(frameOf(id).save) as unknown as { readonly inner: GameState };
    if (first.length === 0 || save.inner.screen.screen !== "encounter") return;
    const deck = save.inner.run.deck as unknown as Record<number, { card: string }>, { hand } = save.inner.screen.enc.piles;
    first.forEach((card, i) => (deck[hand[i]!.uid as unknown as number]!.card = card));
    st.loadFixture(save as unknown as LtState);
    st.settleNow();
  });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  const model = (): Model => store.getSnapshot().model as unknown as Model;
  return {
    stands: (): ReadonlyMap<string, number> => new Map([...seen(page)].map(([uid, { x }]) => [uid, x])),
    /** And how wide each is seen there. */
    seen: () => seen(page),
    model,
    /** How a card of the hand is played, by its key. */
    play: (uid: string): string => playsOf(model().legal, Number(uid))[0]!.key,
    /** The first play or lay of a card of the hand, by its key. */
    next: (): string | undefined => presentedHand(model())!.hand.flatMap((h) => [...playsOf(model().legal, h.uid), ...laysOf(model().legal, h.uid)]).map((x) => x.key)[0],
    press: (key: string) => page.after(() => { expect(store.press(key)).toBeNull(); store.settleNow(); }),
    undo: () => page.after(() => { expect(store.undo()).toBe(true); store.settleNow(); }),
    away: page.away,
  };
}

describe("the hand in a fight", () => {
  it.each(FORMS)("leaves every card where it stands as others are played, drawn and taken back, on a %s", async (form, size) => {
    let played = 0;
    for (const id of ["fight-2", "fight-3", "fight-hand-10", "fight"]) {
      const fight = await fightAt(id, form, size);
      let was = fight.stands();
      const places = new Set(was.values());
      for (let i = 0; i < 6; i++) {
        const key = fight.next();
        if (key === undefined || presentedHand(fight.model())!.hand.length < 2) break;
        await fight.press(key);
        if (presentedHand(fight.model()) === null) break;
        const now = fight.stands();
        for (const [uid, x] of now) {
          if (was.has(uid)) expect(x, `${id}, card ${uid} after ${key}`).toBe(was.get(uid));
          // One that comes takes a place that was there.
          else expect([...places], `${id}, card ${uid} drawn by ${key}`).toContain(x);
        }
        played++;
        if (i % 2 === 0) {
          await fight.undo();
          expect(fight.stands(), `${id}, ${key} taken back`).toEqual(was);
          await fight.press(key);
          expect(fight.stands()).toEqual(now);
        }
        was = now;
      }
      await fight.away();
    }
    expect(played).toBeGreaterThan(6);
  });

  it.each(FORMS)("gives a card that comes back its place, and the first empty ones to those drawn, on a %s", async (form, size) => {
    const fight = await fightAt("fight-2", form, size, ["brace", "return_ticket", "brace", "mail_car"]);
    const was = fight.stands(), [brace, ticket, again, mail] = [...was.keys()] as [string, string, string, string];
    await fight.press(fight.play(ticket));
    await fight.press(fight.play(brace));
    // The Ticket brings back the next card she plays.
    expect([...fight.stands()]).toEqual([...was].filter(([uid]) => uid !== ticket));
    await fight.press(fight.play(again));
    await fight.press(fight.play(mail));
    const now = fight.stands(), at = [...now.keys()], came = at.filter((uid) => !was.has(uid));
    expect(came).toHaveLength(3);
    // The Mail Car draws three: they stand where the Ticket, the second Brace and the Mail Car stood.
    expect(came.map((uid) => now.get(uid))).toEqual([ticket, again, mail].map((uid) => was.get(uid)));
    expect(now.get(brace)).toBe(was.get(brace));
    await fight.away();
  });

  // Regression (a stranger's look, 2026-12-24): On the Fly was played first and draws two, the second had a place at the end of
  // the row, and the whole hand went aside for it: the pointer where Brace had stood was on Headbutt.
  it.each(FORMS)("has every card where one reaches for it as the first one played draws two or three, whichever that is, on a %s", async (form, size) => {
    for (const draws of ["on_the_fly", "mail_car"]) {
      for (const at of [0, 1, 2, 3, 4]) {
        const fight = await fightAt("fight", form, size, ["brace", "headbutt", "brace", "headbutt", "brace"].with(at, draws));
        const was = fight.seen(), played = [...was.keys()][at]!;
        await fight.press(fight.play(played));
        const now = fight.seen(), says = `${draws} at ${at}: ${JSON.stringify([[...was], [...now]])}`;
        expect(now.size, says).toBeGreaterThan(5);
        for (const [uid, { x, w }] of was) {
          if (uid === played) continue;
          const on = [...now].find(([, s]) => s.x <= x + w / 2 && x + w / 2 < s.x + s.w)?.[0];
          expect(on, says).toBe(uid);
          if (form === "desk") expect(now.get(uid)!.x, says).toBe(x);
        }
        await fight.undo();
        expect(fight.seen(), says).toEqual(was);
        await fight.away();
      }
    }
  });

  it("lies close again with the next turn", async () => {
    const fight = await fightAt("fight-2", "desk", { w: 1728, h: 934 });
    await fight.press(fight.next()!);
    const gaps = (x: readonly number[]) => new Set([...x].sort((a, b) => a - b).slice(1).map((at, i) => at - [...x].sort((a, b) => a - b)[i]!));
    const first = [...fight.stands().values()];
    await fight.press(fight.model().legal.find((l) => l.action.t === "inner" && l.action.action.t === "endTurn")!.key);
    expect(gaps([...fight.stands().values()]).size, JSON.stringify(first)).toBe(1);
    await fight.away();
  });
});

describe("a phone's names", () => {
  const card = (uid: number, name = "Headbutt") => ({ uid, name });
  const tabs = (w: number) => {
    const seats = new HandSeats<ReturnType<typeof card>>();
    return (hand: readonly ReturnType<typeof card>[]) => seats.at("a turn", hand, { w, h: 50 }, ({ name }) => ({ name, sign: 14 }));
  };
  const hand = ["Headbutt", "Brace", "Rivet Gun", "Mail Car"].map((name, i) => card(i + 1, name));

  it("stay where they are while a new one has room in the place it takes, and make room for a longer one", () => {
    for (const [w, name, stays] of [[700, "Graze", true], [420, "Circle the Wagons", false]] as const) {
      const at = tabs(w), was = at(hand).spots;
      at(hand.toSpliced(1, 1));
      const now = at([...hand.toSpliced(1, 1), card(9, name)]);
      expect(now.cards.map((c) => c.name)).toEqual(["Headbutt", name, "Rivet Gun", "Mail Car"]);
      if (stays) expect(now.spots).toEqual(was);
      else expect(now.spots[1]!.w).toBeGreaterThan(was[1]!.w);
      for (const i of [0, 2, 3]) {
        const middle = was[i]!.x + was[i]!.w / 2;
        expect([now.spots[i]!.x < middle, now.spots[i]!.x + now.spots[i]!.w > middle]).toEqual([true, true]);
      }
    }
  });

  it("stay where they are when one more than the row holds is drawn, which stands past its end", () => {
    const at = tabs(400), was = at(hand).spots;
    at(hand.slice(1));
    const now = at([...hand.slice(1), card(90), card(91)]);
    expect(now.spots.slice(0, -1)).toEqual(was);
    expect([now.cards.at(-1)!.uid, now.spots.at(-1)!.x]).toEqual([91, was.at(-1)!.x + was.at(-1)!.w + 3]);
  });
});
