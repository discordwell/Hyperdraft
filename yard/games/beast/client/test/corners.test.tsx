// The four corners of his camera's picture hold everything a run can hold, clear of the fight, at every size (client/corners.ts, finder.tsx).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import type { GameState, MapView } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { publicModel } from "../../../../packages/sim/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { PresenceContext } from "../../../../packages/shell/src/ui/presence.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { DEALS } from "../../deals/index.ts";
import { game } from "../../content/index.ts";
import { cellsAt } from "../battery.tsx";
import type { HeadNeeds } from "../corners.ts";
import { HEAD, ROW, corners, headOf, wordsWide } from "../corners.ts";
import { CHAPTER_NARROW, DRESS } from "../dress.tsx";
import { trophiesKept } from "../fight.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { CONTROL, DRAWER } from "../shape.tsx";
import { framedOf, layoutFrom } from "../table.tsx";
import { walker } from "./walker.ts";

const longest = (xs: readonly string[]): string => [...xs].sort((a, b) => b.length - a.length)[0]!;
const PLACE = longest(game.content.acts.map((a) => a.name));
const SIZES = SIZE_GRID.map(([w, h]) => {
  const box = boxFor({ w, h }, "desk", true);
  if (!box.ok) throw new Error(`no box at ${w} by ${h}`);
  return box.box;
});

/** The most the top left says: the longest place and deal, four digits watching, and that no save is kept. */
const fullest = (w: number, unsaved: boolean): HeadNeeds => ({
  chapter: w > CHAPTER_NARROW ? `Act 2: ${PLACE}` : PLACE,
  items: [{ n: 2214 }, { n: 163 }, { n: 54 }],
  deal: longest(Object.values(DEALS).map((d) => d.name)),
  unsaved,
});
/** The counts of a run at the right of the second row, and the trophies' one chip. */
const COUNTS = ["22", "12", "14", "+10", "+12"].reduce((a, n) => a + ROW.sign + wordsWide(n) + ROW.gap, 0);

const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the picture's corners on the desk", () => {
  it("keep the words at the left clear of the keys and the counts at the right, with all a run can hold", () => {
    for (const { size } of SIZES)
      for (const unsaved of [false, true]) {
        const head = headOf(size.w, fullest(size.w, unsaved));
        const keys = corners(size).battery.x - 10 - 4 * (ROW.key + ROW.keyGap);
        expect(head.first, `the first row at ${size.w}`).toBeLessThanOrEqual(keys);
        expect(head.to + ROW.gap + COUNTS, `the second row at ${size.w}, unsaved ${unsaved}`).toBeLessThanOrEqual(size.w - ROW.edge);
      }
  });

  it("fold nothing where the picture has the room", () => {
    expect(headOf(1728, fullest(1728, false))).toMatchObject({ dealNamed: true });
  });

  // As asked, 2026-12-23: "The corners never touch the stack, a card, a plate or a figure."
  it("touch no card, pile, plate, figure or sign of a fight", () => {
    for (const box of SIZES) {
      const roster = [1, 2, 3, 4];
      const l = layoutFrom({ box, framed: framedOf(DRESS, box), roster, sizes: new Map(), stands: new Map([[2, "cage"]]), fallen: [] });
      const { battery, money, deck, route } = corners(box.size);
      const cards = l.slots(11).map((r) => ({ ...r, x: l.hand.x + r.x, y: l.hand.y + r.y }));
      const things: Rect[] = [...cards, l.piles.draw, l.piles.discard, l.heroPlate, l.cage, l.hero.box, l.ends, l.undo, ...l.things.map((t) => t.box), ...l.lines.values()];
      for (const [name, r] of Object.entries({ battery, money, deck, route })) for (const t of things) expect(meets(r, t), `${name} ${JSON.stringify(r)} on ${JSON.stringify(t)} at ${box.size.w} by ${box.size.h}`).toBe(false);
      for (const s of l.stands.values()) expect(s.intent.y - 40, `${s.id}'s sign at ${box.size.w} by ${box.size.h}`).toBeGreaterThanOrEqual(HEAD - 40);
    }
  });

  // Regression (filmed, 2026-12-23): his health went out for near half a second as each fight opened, till he had walked in.
  it("hold his health as a fight opens, with nobody in his place yet", () => {
    const store = new Store<Shape>({ randomSeed: () => 7, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.newRun("regular", { seed: 7, intro: false });
    const box = SIZES.at(-1)!, page = createElement(PresenceContext.Provider, { value: new Set<string>() }, createElement(Page, { box }));
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, page)));
    const battery = html.slice(html.indexOf("data-battery"), html.indexOf("data-cells"));
    expect(battery).toContain('data-plate-of="hero"');
    expect(battery).not.toContain("visibility:hidden");
  });

  // Regression (my own mend of the trophies' room, 2026-12-22, seen by the resize sweep and never published): read a hair
  // wider with one count than with the next, the count went between the two for ever, and the page went blank.
  it("comes to rest on a count of trophies, whatever it drew before and however its room is rounded", () => {
    for (const total of [1, 7, 43])
      for (let room = 0; room < 400; room += 0.25)
        for (const from of [0, 3, total]) {
          const counts: number[] = [from];
          for (let i = 0; i < 8; i++) counts.push(trophiesKept(counts.at(-1)!, total, room + (counts.at(-1)! % 2 === 0 ? 0.2 : -0.2)));
          expect(counts.at(-1), `${total} in ${room} px from ${from}`).toBe(counts.at(-2));
        }
  });
});

// As asked, 2026-12-24: "You should always have a map button that you can pull up because sometimes when you're taking a
// card, you have to decide on the map", and beside it the deck, the wiki and the menu, the same four everywhere.
describe("the four signs of the corner", () => {
  /** The first state of each kind of page a run has, the quick player playing until it is over. */
  const pages = (): ReadonlyMap<string, GameState> => {
    const found = new Map<string, GameState>();
    for (let n = 1; n <= 4; n++) {
      const bot = walker();
      let s = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
      for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
        const o = observe(game, s), { screen } = o;
        const kind = screen.view === "reward" ? `reward ${screen.choice.choice}` : screen.view === "encounter" && screen.pending !== null ? "encounter, a choice" : screen.view;
        if (!found.has(kind)) found.set(kind, s);
        const next = step(game, s, legalAction(game, s, bot.decide(o, publicModel(game, s)).key)!.action);
        if (!next.ok) throw new Error("refused");
        s = next.state;
      }
    }
    return found;
  };

  /** What a plan is, whatever has been done on it. */
  const ways = (m: MapView) => ({ stops: m.stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: m.paths });

  // Regression (2026-12-24, seen before it went out): on a run's first gift the act has no plan yet, and the map's sign was missing there.
  it("open on the run's first gift the very plan the run then goes by, whichever gift is taken or none", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (let n = 1; n <= 8; n++) {
        const s = client.engine.newRun({ seed: n, difficulty, variant: null }, client.engine.profiles.fresh), o = client.engine.observe(s), legal = client.engine.legal(o), { mapAhead } = o;
        expect(legal.length).toBeGreaterThan(1);
        for (const { key } of legal) {
          const at = `${difficulty}, ${n}, ${key}`, r = client.engine.step(s, key);
          if (!r.ok) throw new Error(r.reason);
          const then = client.engine.observe(r.state);
          expect(then.mapAhead, at).toBeUndefined();
          expect(ways(mapAhead!), at).toEqual(ways(then.run.map!));
        }
      }
  });

  it("open that plan with every room of it on a desk and a phone", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.newRun("regular", { seed: 3, intro: false });
    store.settleNow();
    const { model } = store.getSnapshot(), View = client.views.drawers[DRAWER.map]!;
    for (const b of [boxFor({ w: 1440, h: 900 }), boxFor({ w: 844, h: 390 }, "phone")]) {
      if (!b.ok) throw new Error("no box");
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(View, { model, send: store.send, box: b.box }))));
      expect(model.obs!.mapAhead!.stops.filter((s) => !html.includes(`data-stop="${s.id}"`)), b.box.form).toEqual([]);
    }
  });

  it("stand on every page of a run in one order: deck, map, wiki, menu", () => {
    const met = new Map([...pages(), ["first gift", client.engine.newRun({ seed: 1, difficulty: "regular", variant: null }, client.engine.profiles.fresh)] as const]);
    // The stage of a fight, which its page waits for in a browser, is none of this.
    const { renderer: _, ...table } = client.stage, flat = { ...client, stage: table };
    expect([...met.keys()]).toEqual(expect.arrayContaining(["board", "encounter", "encounter, a choice", "fence", "reward card", "reward eliteRelic", "reward bossRelic", "study"]));
    const desk = boxFor({ w: 1440, h: 900 }), phone = boxFor({ w: 844, h: 390 }, "phone");
    if (!desk.ok || !phone.ok) throw new Error("no box");
    for (const [kind, s] of met)
      for (const { box } of [desk, phone]) {
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: flat, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        store.setSettings({ speed: "instant" });
        store.loadFixture(s as BeastState);
        store.settleNow();
        const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
        // On a phone the tapes with the deck's count are its sign.
        const signs = [CONTROL.deck, CONTROL.map, "rules", "settings"].map((c) => html.indexOf(`data-control="${c}"`));
        expect(signs.every((x, i) => x > (signs[i - 1] ?? 0)), `${kind} on a ${box.form}: ${signs}`).toBe(true);
      }
  }, 300_000);
});

describe("the battery", () => {
  // As asked, 2026-12-23: "the battery's cells go out one by one from the right".
  it("puts its cells out one after the other from the right as he is struck, and lights them from the left", () => {
    const struck = cellsAt(70, 43, 7);
    expect(struck.slice(0, 4)).toEqual([0, 0, 0, 0]);
    expect(struck[6]).toBe(0);
    expect(struck[5]).toBeGreaterThan(struck[6]!);
    expect(struck[4]).toBeGreaterThan(struck[5]!);
    const healed = cellsAt(43, 70, 7);
    expect(healed[4]).toBe(0);
    expect(healed[6]).toBeGreaterThan(healed[5]!);
    expect(Math.max(...cellsAt(100, 0, 10))).toBeLessThanOrEqual(420);
  });
});
