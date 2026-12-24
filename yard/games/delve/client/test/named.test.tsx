// A card named by a keepsake, an event or a wager shows itself when its name is pointed at (named.tsx). Regression (a
// first-time player, 2026-12-22): the Two-Headed Hammer on offer said "Each edge a Temper lifts fires once more", and nothing
// on the page said what a Temper is. Held over every keepsake, event and wager of the pack, on the pages that say them.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/named.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { RelicId } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { DEALS } from "../../deals/index.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { DEALS_DRESS } from "../deals.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { namedIn, takeWords } from "../named.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { pageObs } from "../table.tsx";
import { script } from "./scripted.ts";

const CARDS = Object.values(game.content.cards);
const RELICS = Object.values(game.content.relics);
const quoted = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const wordOf = (name: string): RegExp => new RegExp(`(?<![\\w-])${quoted(name)}s?(?![\\w-])`, "g");

/** The cards a text names, read here by themselves: each name whole, one or several, the longest first, none inside another thing's name. */
function named(text: string): string[] {
  let left = text;
  for (const x of [...RELICS, ...EVENTS, ...Object.values(game.content.enemies), ...Object.values(game.content.cases)]) left = left.split(x.name).join("~");
  const out: string[] = [];
  for (const c of [...CARDS].sort((a, b) => b.name.length - a.name.length)) {
    const without = left.replace(wordOf(c.name), "~");
    if (without !== left) out.push(c.id);
    left = without;
  }
  return out.sort();
}

const BOXES = (["desk", "phone"] as const).map((form) => {
  const b = form === "phone" ? boxFor({ w: 844, h: 390 }, "phone") : boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error(`no box on the ${form}`);
  return { form, box: b.box };
});
const frames = script(null).frames;
const frame = (id: string): DelveState => structuredClone(frames.find((x) => x.id === id)!.save) as DelveState;

function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const drawn = (store: Store<Shape>, box: (typeof BOXES)[number]["box"], node = createElement(Page, { box })): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node)));

/** The cards whose names stand as words of their own on a page, each by its own name, saying what it is when pointed at. */
function shown(page: string): string[] {
  const out = new Set<string>();
  for (const [, tag, id, text] of page.matchAll(/<span( [^>]*data-names-card="([^"]+)"[^>]*)>([^<]*)<\/span>/g)) {
    const card = game.content.cards[id as keyof typeof game.content.cards]!;
    expect(text, id).toMatch(new RegExp(`^${quoted(card.name)}s?$`));
    expect(tag, `${card.name}'s words`).toContain('data-tip="');
    expect(/data-tip-line="([^"]*)"/.exec(tag!)?.[1], `what ${card.name} is`).toBeTruthy();
    out.add(id!);
  }
  return [...out].sort();
}

/** The one card the run took, which an event takes: a foe has its name too, and `named` reads no foe's name as a card's. */
const STANDING = kindId("standing");

/** The event page of `def` at its stop, every other event met elsewhere. */
function atEvent(def: (typeof EVENTS)[number]): DelveState {
  const s = frame(FRAME.bench);
  const inner = structuredClone(s.inner);
  Object.assign(inner.run, { act: def.acts[0]!, gold: 300, hp: inner.run.maxHp, deck: Object.fromEntries(Object.entries(inner.run.deck).map(([uid, c]) => [uid, c.card === STANDING ? { ...c, card: kindId("cairn") } : c])) });
  const course = inner.run.mech?.["course"] as CourseRun;
  inner.run.mech = { ...inner.run.mech, course: { ...course, met: EVENTS.filter((e) => e.id !== def.id).map((e) => ({ act: 9, stop: "elsewhere", event: e.id })) } };
  return { ...s, inner };
}

/** The page that offers `relics`, as a prize stop does. */
function offering(relics: readonly string[]): DelveState {
  const s = frame(FRAME.trader);
  return { ...s, inner: { ...s.inner, screen: { screen: "reward", queue: [{ choice: "prizeRelic", options: relics as RelicId[] }], later: [], followUps: [], bossClosed: false } } } as unknown as DelveState;
}

describe("a card named by its name shows itself", () => {
  const naming = RELICS.filter((r) => named(r.says ?? "").length > 0);

  it("in what every keepsake says: in its tooltip and its Take's, and as a word where it is offered", () => {
    expect(naming.map((r) => r.name)).toContain("Two-Headed Hammer");
    for (const r of RELICS) {
      const cards = named(r.says ?? "");
      expect((namedIn(r.says ?? "").extra?.key ?? "").split(",").filter((x) => x !== "").sort(), r.name).toEqual(cards);
      expect(takeWords({ name: r.name, text: r.says ?? "" }).extra?.key, r.name).toBe(namedIn(r.says ?? "").extra?.key);
    }
    for (const r of naming) for (const { form, box } of BOXES) expect(shown(drawn(storeOf(offering([r.id])), box)), `${r.name} offered on the ${form}`).toEqual(named(r.says ?? ""));
  });

  it("in every event: its way in, what each choice costs and gives, and what comes of it", () => {
    let met = 0;
    for (const def of EVENTS) {
      const at = atEvent(def);
      const ev = engine.observe(at).event!;
      expect(ev.id).toBe(def.id);
      const said = [ev.opening ?? "", ...(def.dig === undefined ? ev.choices.flatMap((c) => [c.label, c.price, c.gives]) : [])].join(" | ");
      // One that is dug says its cards in words; the others show each as a small card.
      const on = (page: string): string[] => (def.dig !== undefined ? shown(page) : [...page.matchAll(/data-sign-card="([^"]+)"/g)].map((m) => m[1]!).sort());
      for (const { form, box } of BOXES) expect(on(drawn(storeOf(at), box)), `${def.id} on the ${form}`).toEqual(named(said));
      met += named(said).length;
      if (def.dig !== undefined) continue;
      for (const c of ev.choices.filter((x) => !x.walk && x.short === null)) {
        const store = storeOf(at);
        store.send({ kind: "act", key: store.getSnapshot().legal.find((l) => (l.key as string).endsWith(c.payload))!.key });
        store.settleNow();
        const page = pageObs(store.getSnapshot().model)?.event;
        // A keepsake it gave stands there with its own words.
        const after = named([page?.said ?? "", ...(page?.gave ?? []).flatMap((g) => (g.k === "keepsake" ? [game.content.relics[g.relic as RelicId]?.says ?? ""] : []))].join(" | "));
        for (const { form, box } of BOXES) expect(shown(drawn(store, box)), `${def.id} "${c.label}" on the ${form}, after`).toEqual(after);
        met += after.length;
      }
    }
    expect(met, "cards the events name").toBeGreaterThan(0);
  });

  it("in every wager's words", () => {
    const store = storeOf(frame(FRAME.trader));
    const all = Object.entries(DEALS).map(([id, d]) => ({ id, ...d }));
    expect(all.flatMap((d) => named(d.face)).length).toBeGreaterThan(1);
    for (const deal of all)
      for (const { form, box } of BOXES)
        expect(shown(drawn(store, box, createElement(DEALS_DRESS.Card, { deal: deal as never, held: false, won: 0, phone: form === "phone" }) as never)), `${deal.name} on the ${form}`).toEqual(named(deal.face));
  });

  // Regression (every sign held by a finger, 2026-12-23): a finger held at a name gets the wager's own words, so they show the card.
  it("shows a wager's cards under the words a finger's hold on it opens", () => {
    for (const deal of Object.values(DEALS)) expect(String(DEALS_DRESS.shows!(deal as never)?.key ?? "").split(",").flatMap((k) => (k === "" ? [] : [k.split(":")[0]!])).sort(), deal.name).toEqual(named(deal.face));
  });
});
