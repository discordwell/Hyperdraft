// The found cards' sign on the run bar (found.tsx; 2026-12-23): what it says is what the next fight draws, with the deck as
// it is and as a card pointed at would leave it, for a new card, a second copy and a card taken out; and every page that
// deals in cards marks each of them with what its press does.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/found.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { KEEP, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { Change } from "../event.ts";
import { engine } from "../engine.tsx";
import { MORE_CSS, dealsInCards, foundNow, foundWords, smallCards } from "../found.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { handOpened } from "../slice.tsx";
import { obsOf, onward, played } from "./deep-run.ts";
import { eventAt } from "./event-at.ts";
import { script } from "./scripted.ts";
import { controlAt } from "./control-of.ts";

/** A frame of the scripted run, or for "bench" Keld's own bench, whichever event the run's seed drew there. */
const frame = (id: string): DelveState => {
  if (id === "bench") return eventAt("bench", { act: 1, gold: 200 });
  const f = script(null).frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

/** The way on of a player who takes every card offered, buys what it can and burns a card a night, where `onward` leaves them all. */
function greedy(o: DelveObs): string {
  const legal = o.inner.legal;
  const first = (is: (l: (typeof legal)[number]) => boolean) => legal.find(is)?.key;
  return first((l) => l.action.t === "takeCard") ?? first((l) => l.action.t === "takeRelic") ?? first((l) => l.action.t === "buyCard") ?? first((l) => l.action.t === "removeCard") ?? first((l) => l.action.t === "mech" && l.action.payload.startsWith("burn:")) ?? onward(o);
}

/** What a step did to the deck. */
function changeBy(before: DelveObs, after: DelveObs): Change {
  const had = before.inner.run.deck;
  const has = after.inner.run.deck;
  return { adds: has.filter((c) => had.every((x) => x.uid !== c.uid)).map((c) => c.card as string), drops: had.filter((c) => has.every((x) => x.uid !== c.uid)).map((c) => c.uid as unknown as number) };
}

const opens = (o: DelveObs) => (o.inner.screen.view === "encounter" ? o.inner.screen : null);

describe("the found cards' sign says what the next fight draws", () => {
  const RUNS = [3, 11].map((n) => played(n, (o) => o.inner.run.act === 3 && o.inner.screen.view === "encounter", greedy).states.map((s: GameState) => ({ s, o: obsOf(s) })));

  it("before every fight of a run that takes every card, and after each card taken, bought or given up", () => {
    let fights = 0;
    let up = 0;
    const kinds = { fresh: 0, copy: 0, out: 0 };
    for (const run of RUNS)
      for (let i = 1; i < run.length; i++) {
        const before = run[i - 1]!.o;
        const after = run[i]!.o;
        if (opens(before) !== null) continue;
        const change = changeBy(before, after);
        const now = foundNow(before);
        const then = foundNow(before, change);
        const fight = opens(after);
        if (fight !== null && fight.turn === 1) {
          const boots = after.inner.run.relics.some((r) => r.relic === keepsakeId("hobnails")) ? KEEP.hobnails.cards : 0;
          expect(fight.hand.length - boots, `the hand at step ${i}`).toBe(then.hand);
          fights++;
        } else if (change.adds!.length + change.drops!.length > 0) expect(foundNow(after), `the deck after step ${i}`).toEqual(then);
        if (then.hand > now.hand) up++;
        for (const card of change.adds!) {
          if (before.inner.run.deck.some((c) => c.card === card)) {
            expect(then.found, `a second ${card}`).toBe(now.found);
            kinds.copy++;
          } else kinds.fresh++;
        }
        kinds.out += change.drops!.length;
      }
    expect(fights).toBeGreaterThan(10);
    expect(up).toBeGreaterThan(1);
    expect(kinds.fresh).toBeGreaterThan(8);
  });

  it("counts a new card once, a second copy not at all, and a card taken out only with its last copy", () => {
    const o = engine.observe(frame("reward"));
    const base = foundNow(o);
    const [a, b, c, d] = (["drive", "cairn", "swing", "grain"] as const).map((k) => kindId(k) as string);
    const held = new Set(o.inner.run.deck.map((x) => x.card as string));
    for (const card of [a, b, c, d]) expect(held.has(card!)).toBe(false);
    expect(foundNow(o, { adds: [a!] })).toEqual({ ...base, found: base.found + 1, hand: base.hand + (base.found % base.per === base.per - 1 ? 1 : 0) });
    expect(foundNow(o, { adds: [a!, a!] }).found).toBe(base.found + 1);
    const full = foundNow(o, { adds: [a!, b!, c!, d!] });
    expect([full.found, full.hand]).toEqual([base.found + 4, base.hand + 1]);
    // A card she started with was not found.
    expect(foundNow(o, { drops: [o.inner.run.deck.find((x) => x.rarity === "starter")!.uid as unknown as number] })).toEqual(base);
  });

  it("fills the next small card before the press, and shows the step full with the card more in the hand", () => {
    expect(smallCards(2, 2, 4)).toEqual(["found", "found", "not", "not"]);
    expect(smallCards(2, 3, 4)).toEqual(["found", "found", "comes", "not"]);
    expect(smallCards(3, 4, 4)).toEqual(["found", "found", "found", "comes"]);
    expect(smallCards(4, 4, 4)).toEqual(["not", "not", "not", "not"]);
    expect(smallCards(4, 3, 4)).toEqual(["found", "found", "found", "goes"]);
    expect(smallCards(6, 5, 4)).toEqual(["found", "goes", "not", "not"]);
  });

  it("says the hand and the count when pointed at, in the numbers it draws", () => {
    const says = foundWords({ found: 5, per: 4, hand: 7 });
    expect(says.title).toBe("You draw 7 cards a turn");
    expect(says.line).toContain("every four different cards you find");
    expect(says.line).toContain("You've found 5.");
  });

  it("shows as come in the cards by which a fight deals more than the last one did, once", () => {
    for (const run of RUNS) {
      let hand: number | null = null;
      let more = 0;
      for (let i = 1; i < run.length; i++) {
        const [before, after] = [run[i - 1]!.o, run[i]!.o];
        const was = hand;
        const said = handOpened({ before, after }, { hand });
        hand = said.hand;
        const fight = opens(after);
        const fresh = fight !== null && (opens(before)?.case.id ?? null) !== fight.case.id;
        expect(said.more.length).toBe(fresh && was !== null ? Math.max(0, fight.hand.length - was) : 0);
        for (const uid of said.more) expect(fight!.hand.some((c) => (c.uid as unknown as number) === uid)).toBe(true);
        more += said.more.length;
      }
      expect(more).toBeGreaterThan(0);
    }
  });

  it("leaves the card more in sight and in its place as it lights, for the deal flies to where it stands", () => {
    // Regression (every fight's opening filmed, 2026-12-24): it hung unseen 90 px over the hand while its flight came in, so
    // it came down there, was gone, and came a second time.
    const moments = [...MORE_CSS.matchAll(/[\d%,]+\{([^{}]*)\}/g)].flatMap((m) => m[1]!.split(";")).filter((d) => d !== "");
    expect(moments.length).toBeGreaterThan(1);
    for (const said of moments) expect(said).toMatch(/^filter:drop-shadow\(/);
  });
});

describe("the sign on the pages", () => {
  const draw = (s: DelveState, phone = false): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.loadFixture(s);
    store.settleNow();
    const b = phone ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  };

  it("stands beside the deck's on every page where a card can be taken or given up, and on no other", () => {
    for (const [id, on] of [["opening", true], ["reward", true], ["trader", true], ["bench", true], ["rest", true], ["fight", false], ["run", false], ["reward-keepsake", false]] as const) {
      const s = frame(id);
      const o = engine.observe(s);
      expect(dealsInCards(o), id).toBe(on);
      for (const phone of [false, true]) {
        const page = draw(s, phone);
        const at = page.indexOf("data-found=");
        expect(at >= 0, `${id}${phone ? " on a phone" : ""}`).toBe(on);
        if (!on) continue;
        const now = foundNow(o);
        const sign = page.slice(at, page.indexOf('data-control="pack"'));
        expect(sign.split("data-small=").length - 1, id).toBe(now.per);
        expect(sign.split('data-small="found"').length - 1, id).toBe(now.found % now.per);
        expect(sign, id).toContain(`data-found-hand="${now.hand}"`);
      }
    }
  });

  it("finds on each card offered what its press does to the deck", () => {
    for (const id of ["opening", "reward", "trader", "bench"]) {
      const s = frame(id);
      const o = engine.observe(s);
      const markup = draw(s);
      let marked = 0;
      for (const l of o.legal) {
        const r = engine.step(s, l.key);
        if (!r.ok) continue;
        const { adds, drops } = changeBy(o, engine.observe(r.state));
        if (adds!.length === 0 || drops!.length > 0) continue;
        const el = markup.split(/(?=data-adds=")/).find((x) => x.startsWith("data-adds=") && controlAt(x, l.key) >= 0) ?? markup.split("<button").find((x) => x.includes("data-adds=") && controlAt(x, l.key) >= 0);
        expect(el, `${id} ${l.key}`).toBeDefined();
        expect(/data-adds="([^"]*)"/.exec(el!)![1]!.split(" ").sort(), `${id} ${l.key}`).toEqual([...adds!].sort());
        marked++;
      }
      expect(marked, id).toBeGreaterThan(0);
    }
  });
});
