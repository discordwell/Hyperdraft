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
import type { LtState, Model } from "../shape.tsx";
import { laysOf, playsOf, presentedHand } from "../table.tsx";
import { phoneHandTabs } from "../phone/fight.tsx";
import { drawnAt, frameOf } from "./page-at.tsx";

afterEach(() => vi.unstubAllGlobals());

const FORMS: readonly (readonly [Form, Size])[] = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }], ["phone", { w: 800, h: 360 }]];

/** A fight's page kept as a browser keeps it: where each card of the hand stands across its row, and what is pressed there. `first`: what the first cards of its hand are. */
async function fightAt(id: string, form: Form, size: Size, first: readonly string[] = []) {
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener"]) vi.stubGlobal(name, () => 0);
  vi.stubGlobal("Image", class { removeAttribute(): void {} });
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
    stands: (): ReadonlyMap<string, number> => {
      const uids = page.of("div").flatMap((d) => d["data-hand-card"] ?? []);
      return new Map(page.styles("data-hand-card").map((s, i) => [uids[i]!, Number.parseFloat(String(s["left"]))]));
    },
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
  it("stay where they are while a new one has room in the place it takes, and are laid anew where it has none", () => {
    const row = { w: 700, h: 50 }, names = ["Headbutt", "Brace", "Rivet Gun", "Mail Car"];
    const was = phoneHandTabs(row, names);
    expect(phoneHandTabs(row, ["Headbutt", "Graze", "Rivet Gun", "Mail Car"], [], was)).toBe(was);
    const long = phoneHandTabs({ w: 330, h: 50 }, names);
    expect(phoneHandTabs({ w: 330, h: 50 }, ["Headbutt", "Circle the Wagons", "Rivet Gun", "Mail Car"], [], long)).not.toBe(long);
  });
});
