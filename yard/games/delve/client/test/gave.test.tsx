// What an event, a trade or a night up with Keld gives (gave.tsx; 2026-12-23): the event's page shows it with its name and
// its words, and every step that gives something to keep says what, so that it is seen on its way to where it is kept.
// Regression (a fresh player at Tansy's Cups, 2026-12-23): a bet won "her best piece", and the page never said what it was.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/gave.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EVENTS, betOf } from "../../content/events.ts";
import { freeOf } from "../../mechanics/course/forge.ts";
import { numberWord } from "../../mechanics/course/words.ts";
import { COURSE } from "../../mechanics/types.ts";
import { game } from "../../content/index.ts";
import type { Gave } from "../event.ts";
import { eventPage } from "../event.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { givenBy, nightOf } from "../slice.tsx";
import { obsOf, onward, played } from "./deep-run.ts";
import { choiceKey, eventAt } from "./event-at.ts";

/** The page a run stands at, and the page after each press. */
function pages(s: DelveState, press: readonly string[], phone: boolean): readonly string[] {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  const b = phone ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const draw = () => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
  return [draw(), ...press.map((k) => {
    expect(store.press(k as Parameters<typeof store.press>[0])).toBeNull();
    store.settleNow();
    return draw();
  })];
}

/** The words of a page, with no tag between them. */
const said = (page: string): string => page.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const plain = (s: string): string => s.replace(/[*_[\]{}]/g, "");

const oreIn = (o: DelveObs) => Object.values(o.ore).reduce((n, x) => n + x, 0);
const freeIn = (s: DelveState) => freeOf(s.inner.run.mech?.[COURSE] ?? null);

describe("an event's page shows what the choice taken gave", () => {
  const CHOICES = EVENTS.filter((e) => e.dig === undefined).flatMap((e) => e.choices.map((c, i) => ({ e, c, i, ways: betOf(c)?.length ?? 1 })));

  it("every choice of every event, each way it may fall, as the run holds it after", () => {
    const seen = new Set<Gave["k"]>();
    for (const { e, c, i, ways } of CHOICES) {
      const fell = new Set<string>();
      for (let seed = 1; seed <= 40 && fell.size < ways; seed++) {
        const s = eventAt(e.id, { act: e.acts[0]!, gold: 300, hp: 20, seed });
        const before = engine.observe(s);
        expect(before.event?.id).toBe(e.id);
        expect(before.event?.gave, "nothing is given before a choice").toEqual([]);
        const key = choiceKey(before, i);
        if (key === undefined) throw new Error(`${e.id}: ${c.label} cannot be taken`);
        const r = engine.step(s, key);
        if (!r.ok) throw new Error(`${e.id}: ${c.label}`);
        const after = engine.observe(r.state);
        // Walk on leaves the page.
        if (after.event === undefined) {
          fell.add("on");
          continue;
        }
        const way = JSON.stringify([after.event.said, after.event.gave.map((g) => g.k), after.inner.run.hp]);
        if (fell.has(way)) continue;
        fell.add(way);
        const paid = (k: "gold" | "ore") => c.pays.reduce((n, x) => n + (x.k === k ? -x.n : 0), 0);
        const had = before.inner.run;
        const has = after.inner.run;
        const want: Gave[] = [
          ...has.relics.filter((x) => had.relics.every((y) => y.relic !== x.relic)).map((x): Gave => ({ k: "keepsake", relic: x.relic })),
          ...has.deck.filter((x) => had.deck.every((y) => y.uid !== x.uid)).map((x): Gave => ({ k: "card", uid: x.uid as unknown as number })),
          ...[["gold", has.gold - had.gold + paid("gold")], ["raise", freeIn(r.state) - freeIn(s)]].flatMap(([k, n]) => ((n as number) > 0 ? [{ k, n } as Gave] : [])),
        ];
        expect(after.event.gave.filter((g) => g.k !== "ore"), `${e.id}: ${c.label}`).toEqual(want);
        expect(after.event.gave.reduce((n, g) => n + (g.k === "ore" ? g.n : 0), 0)).toBe(Math.max(0, oreIn(after) - oreIn(before) + paid("ore")));
        const healed = has.hp - had.hp;
        if (healed > 0) seen.add("hp");
        for (const g of want) seen.add(g.k);
        for (const phone of [false, true]) {
          const page = pages(s, [key], phone)[1]!;
          const at = `${e.id}: ${c.label}${phone ? " on a phone" : ""}`;
          expect(page.includes("data-gave="), at).toBe(want.length > 0 || healed > 0);
          // 2026-12-23, as asked for fewer words: what came of it is said only where the page has nothing to show.
          expect(page.includes("data-event-said"), at).toBe(want.length === 0 && healed <= 0);
          if (healed > 0) expect(page, at).toContain(`You got back ${healed} health.`);
          for (const g of want) {
            if (g.k === "keepsake") {
              const relic = has.relics.find((x) => x.relic === g.relic)!;
              const row = page.slice(page.indexOf(`data-gave-relic="${g.relic}"`));
              expect(row, at).toContain(`data-art="relic/${g.relic}"`);
              expect(said(row), at).toContain(relic.name);
              expect(said(row), at).toContain(plain(relic.text).split(" ").slice(0, 3).join(" "));
            } else if (g.k === "card") expect(page, at).toMatch(new RegExp(`data-card-uid="${g.uid}" data-card-zone="gave"`));
            else expect(page.slice(page.indexOf(`data-gave-much="${g.k}"`)), at).toContain(`+${"n" in g ? g.n : 0}`);
          }
        }
      }
      expect(fell.size, `${e.id}: ${c.label}, the ways it fell`).toBe(ways);
    }
    expect([...seen].sort()).toEqual(["card", "gold", "hp", "keepsake", "raise"]);
  });

  it("sets out as many of the tinker's cups as the odds of finding the stone", () => {
    const cups = EVENTS.find((e) => e.id === "cups")!;
    for (const c of cups.choices) {
      const bet = betOf(c);
      if (bet === null) continue;
      const total = bet.reduce((n, o) => n + o.weight, 0);
      expect(cups.opening!.toLowerCase()).toContain(`${numberWord(total / bet[0]!.weight)} cups`);
    }
  });
});

describe("what a step gave to keep", () => {
  /** Takes what is to be had: every event's first choice, and all that gold buys. */
  function taker(o: DelveObs): string {
    const first = (is: (l: (typeof o.inner.legal)[number]) => boolean) => o.inner.legal.find(is)?.key;
    return first((l) => l.action.t === "buyRelic") ?? first((l) => l.action.t === "buyCard") ?? first((l) => l.action.t === "mech" && /^(sit:|event:[a-z]+:0)/.test(l.action.payload)) ?? onward(o);
  }

  it("is each keepsake and card an event or the trader gave, and the card Keld raised overnight; a fight's reward is none", () => {
    const n = { trader: 0, event: 0, bunk: 0 };
    for (const seed of [3, 11]) {
      const { states } = played(seed, (o) => o.inner.run.act === 3 && o.inner.screen.view === "encounter", taker);
      const seen = states.map((s): DelveObs => {
        const event = eventPage(game, s);
        return { ...obsOf(s), ...(event === null ? {} : { event }) };
      });
      for (let i = 1; i < seen.length; i++) {
        const before = seen[i - 1]!;
        const after = seen[i]!;
        const kept = {
          relics: after.inner.run.relics.filter((x) => before.inner.run.relics.every((y) => y.relic !== x.relic)).map((x) => x.relic as string),
          cards: after.inner.run.deck.filter((x) => before.inner.run.deck.every((y) => y.uid !== x.uid)).map((x) => x.uid as unknown as number),
        };
        const trader = before.inner.screen.view === "fence" && after.inner.screen.view === "fence";
        const event = before.event !== undefined && after.event !== undefined;
        const got = givenBy({ before, after }, null);
        if ((trader || event) && kept.relics.length + kept.cards.length > 0) {
          expect(got).toEqual(kept);
          n[trader ? "trader" : "event"]++;
        } else expect(got).toBeNull();
        const raised = after.inner.run.deck.find((x) => before.inner.run.deck.some((y) => y.uid === x.uid && y.tier < x.tier));
        if (raised === undefined) continue;
        const uid = raised.uid as unknown as number;
        const night = nightOf({ before, after, action: { t: "inner", action: { t: "mech", id: COURSE, payload: `sit:${uid}` } } } as unknown as Parameters<typeof nightOf>[0]);
        expect(givenBy({ before, after }, night)).toEqual({ relics: [], cards: [uid] });
        n.bunk++;
      }
    }
    expect(Math.min(...Object.values(n)), JSON.stringify(n)).toBeGreaterThan(0);
  });
});
