// The run's counts and the statistics drawer (stats.tsx; G2, the bar unit, 2026-12-12; screens.json, Pause and
// statistics): each count is read off the observation alone (`runCounts`), as the pack's own rules leave it at every
// step of a run played into the last act; the drawer draws each count that is not null as a glyph, what it is, and its
// number under its field, its words a tooltip; a null count, and the keepers before the act that has them, are not
// drawn. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/stats.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, Legal, ShellState } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { KIT, KIT_FLAGS } from "../../content/kit.ts";
import { oreOf } from "../../mechanics/course/forge.ts";
import client from "../index.tsx";
import type { DelveObs, Model, Shape } from "../shape.tsx";
import { COUNTS, VALUE } from "../shape.tsx";
import { EMPTY_KEEPSAKES, Stats, deepestRow, depthWords, runCounts, statLines } from "../stats.tsx";
import { engine } from "../engine.tsx";

/** The pack's observation as the client's engine gives it off the row: every action wrapped. */
function obsOf(s: GameState): DelveObs {
  const inner = observe(game, s);
  const legal = inner.legal.map((l): Legal<Shape> => ({ key: l.key as unknown as ActionKey, action: { t: "inner", action: l.action } }));
  return { inner, row: [], ore: oreOf((s.run.mech?.["course"] ?? null) as never), turn: null, legal };
}

/** The way on: cards left, the trader left, a fight's stop where one is open. */
function onward(o: DelveObs): string {
  const legal = o.inner.legal;
  const of = (t: string) => legal.find((l) => l.action.t === t)?.key;
  const travel = legal.filter((l) => l.action.t === "travel");
  const kind = (k: string) => o.inner.run.map?.stops.find((x) => `travel:${x.id}` === k)?.kind ?? "";
  const fight = travel.find((l) => game.content.map?.kinds[kind(l.key)]?.does.does === "fight") ?? travel[0];
  return of("skipCard") ?? of("leaveRelic") ?? of("leaveFence") ?? fight?.key ?? legal[0]!.key;
}

/** Every state of a run from seed `n` into the last act's map, Wren's health topped up at each step so it goes deep. */
function played(n: number): readonly GameState[] {
  const out: GameState[] = [];
  let s = newRun(game, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 1500 && s.screen.screen !== "over" && !(s.run.act === 3 && s.screen.screen === "board"); i++) {
    s = { ...s, run: { ...s.run, hp: 999, maxHp: 999 } };
    out.push(s);
    const o = obsOf(s);
    if (o.inner.screen.view === "encounter") {
      const len = (o.inner.screen.mech?.["course"] as { readonly len: number }).len;
      let row: { readonly uid: number; readonly at: number }[] = [];
      for (const h of o.inner.screen.hand)
        for (let at = 0; at < len; at++) {
          const next = [...row, { uid: h.uid as unknown as number, at }].sort((a, b) => a.at - b.at);
          if (legalAction(game, s, `endTurn:${next.map((l) => `${l.uid}@${l.at}`).join(",")}`) !== null) {
            row = next;
            break;
          }
        }
      const r = step(game, s, { t: "endTurn", payload: row.map((l) => `${l.uid}@${l.at}`).join(",") });
      if (!r.ok) throw new Error(`a row the pack took was refused: ${JSON.stringify(r.rejected)}`);
      s = r.state;
      continue;
    }
    const a = legalAction(game, s, onward(o));
    if (a === null) throw new Error(`not legal: ${onward(o)}`);
    const r = step(game, s, a.action);
    if (!r.ok) throw new Error(`refused: ${JSON.stringify(r.rejected)}`);
    s = r.state;
  }
  out.push(s);
  return out;
}

/** The first run from seed 10 on that gets there: a lost fight ends this player's run at any health, and which seeds do changes with the game. */
const RUN = (() => {
  for (let n = 10; n < 60; n++) {
    const run = played(n);
    if (run.at(-1)!.run.act === 3) return run;
  }
  throw new Error("no run of fifty reached the last act");
})();

/** The drawer's body drawn from an observation, as the shell draws a game's drawer. */
function drawer(o: DelveObs): string {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.loadFixture({ inner: RUN[0]!, row: [] });
  const model: Model = { obs: o, shown: o, view: null, legal: o.legal, aim: null, raised: null, opening: null, rested: 0, shell: {} as ShellState };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Stats, { box: b.box, model, send: () => undefined })));
}

/** Each number the drawer draws under a field: the field and the number. */
const numbersOf = (markup: string): Readonly<Record<string, number>> => Object.fromEntries([...markup.matchAll(/data-value-of="([^"]+)"[^>]*>(\d+)</g)].map((m) => [m[1]!, Number(m[2])]));

/** The words a markup shows: its text runs that hold a letter (the facts walker's rule, packages/shell/gfx/facts.ts). */

/** `s` with these keepers' things and no other: a hard fight of Act 2 already gives the horn, so the run may hold it. */
const withFlags = (s: GameState, flags: readonly string[]): DelveObs => {
  const o = obsOf(s);
  const rest = o.inner.run.flags.filter((f) => !KIT_FLAGS.some((k) => k.id === f));
  return { ...o, inner: { ...o.inner, run: { ...o.inner.run, flags: [...rest, ...(flags as typeof o.inner.run.flags)] } } };
};

describe("the run's counts", () => {
  it("are what the pack's observation holds at every step of a run into the last act", () => {
    expect(RUN.at(-1)!.run.act).toBe(3);
    let was = { act: 0, row: 0 };
    for (const s of RUN) {
      const o = obsOf(s);
      const c = runCounts(o);
      const map = o.inner.run.map;
      const at = map?.stops.find((x) => x.id === map.at);
      expect(c.act).toBe(s.run.act);
      // The row the run stands on is the deepest of its act: it never goes back up the map.
      expect(c.row).toBe(at === undefined ? 0 : at.row + 1);
      if (c.act === was.act) expect(c.row).toBeGreaterThanOrEqual(was.row);
      expect(c.keepers).toBe(KIT_FLAGS.filter((f) => o.inner.run.flags.includes(f.id)).length);
      // Waiting on the pack (asks G2-run-counts, G2-dug-count): null, so never drawn as a number nobody counted.
      expect([c.fights, c.harder, c.dug]).toEqual([null, null, null]);
      was = { act: c.act, row: c.row };
    }
    expect(Math.max(...RUN.map((s) => runCounts(obsOf(s)).row))).toBeGreaterThan(3);
  });

  it("read the deepest row a map was stood on, from 1, and 0 before its first row or with no map", () => {
    expect(deepestRow(undefined)).toBe(0);
    const top = RUN.find((s) => obsOf(s).inner.run.map?.at === null);
    expect(top).toBeDefined();
    expect(deepestRow(obsOf(top!).inner.run.map)).toBe(0);
  });

  it("count the keepers beaten by the kit's pieces the run holds", () => {
    const act3 = RUN.at(-1)!;
    expect(runCounts(withFlags(act3, [KIT.dew])).keepers).toBe(1);
    expect(runCounts(withFlags(act3, [KIT.dew, KIT.song, KIT.colour, KIT.warmth])).keepers).toBe(4);
  });
});

describe("the statistics drawer", () => {
  it("draws each count that is not null under its field, the engine's number, with what it is beside it and its words a tooltip", () => {
    const act1 = RUN.find((s) => s.run.act === 1 && s.screen.screen === "board" && obsOf(s).inner.run.map?.at !== null)!;
    const act3 = withFlags(RUN.at(-1)!, [KIT.song]);
    for (const o of [obsOf(act1), act3]) {
      const m = drawer(o);
      const c = runCounts(o);
      const got = numbersOf(m);
      for (const name of COUNTS) {
        const v = c[name];
        if (v === null) expect(got[VALUE.count(name)], name).toBeUndefined();
      }
      expect(got[VALUE.count("act")]).toBe(c.act);
      expect(got[VALUE.count("row")]).toBe(c.row);
      // Each line anchors a tooltip and is no control: the drawer is read, never pressed.
      for (const l of statLines(o)) {
        expect(m).toContain(`data-stat="${l.id}"`);
        expect(m, "said at rest").toContain(`>${l.label}<`);
        const tag = new RegExp(`<[^>]*data-stat="${l.id}"[^>]*>`).exec(m)![0];
        expect(tag).toContain(`data-tip="${l.words.title.replaceAll("'", "&#x27;")}"`);
        expect(tag).not.toContain("data-control");
        expect(tag.startsWith("<button")).toBe(false);
      }
    }
  });

  it("counts the keepers in the last act, and holds no keeper before it, where none has been met", () => {
    const act1 = obsOf(RUN.find((s) => s.run.act === 1)!);
    expect(numbersOf(drawer(act1))[VALUE.count("keepers")]).toBeUndefined();
    const act3 = withFlags(RUN.at(-1)!, [KIT.song]);
    expect(numbersOf(drawer(act3))[VALUE.count("keepers")]).toBe(1);
    const line = statLines(act3).find((l) => l.id === "keepers")!;
    expect(line.words.line).toContain("the horn");
    // A4 r3 (2026-12-19; LN470, LN481): a count of the keepers beaten, never one out of the four there are.
    expect(line.n?.of).toBeUndefined();
    expect(`${line.words.title} ${line.words.line}`).not.toMatch(/of 4|of four/);
    expect(drawer(act3)).not.toMatch(/\/4|of 4\b|of four/);
  });
});

// Regression (G2 r1 p1, looker-first-timer F11): on the run's first choice the depth chip read "1 · 0", and its tooltip
// said only "Where you are in the run.", leaving the 0 unexplained.
describe("the depth chip before the act's map", () => {
  it("says what its second number is while it reads 0", () => {
    const o = engine.observe(engine.newRun({ seed: 7, difficulty: "regular", variant: null }, engine.profiles.fresh));
    expect(o.inner.run.map).toBeUndefined();
    expect(runCounts(o).row).toBe(0);
    expect(depthWords(o).line).toBe("The second number is how many rows down you are. You haven't gone down yet.");
  });
});

// Regression (a fresh player, 2026-12-22): the drawer was four glyphs with numbers and no words, and no difficulty.
describe("the difficulty", () => {
  it("is the drawer's first line, by its name", () => {
    for (const [difficulty, name] of [["regular", "Regular"], ["hard", "Hard"]] as const) {
      const o = engine.observe(engine.newRun({ seed: 7, difficulty, variant: null }, engine.profiles.fresh));
      expect(statLines(o)[0]).toMatchObject({ label: "Difficulty", said: name });
      expect(drawer(o)).toContain(`>${name}<`);
    }
  });
});

// ADDENDUM 10 item 6c (A4 carry, 2026-12-19): the run panel ("This run") showed only the act and the row. It holds
// Wren's health of her most, the cards in the deck, the lights lit in a fight, and the keepsakes, each the pack's own.
describe("the run panel's health, deck, lights and keepsakes (ADDENDUM 10 item 6c)", () => {
  it("draws each from the observation, the lights in a fight only", () => {
    const fight = RUN.find((s) => s.screen.screen === "encounter" && s.run.relics.length > 0) ?? RUN.find((s) => s.screen.screen === "encounter")!;
    const board = RUN.find((s) => s.screen.screen === "board" && s.run.act === 1)!;
    for (const s of [fight, board]) {
      const o = obsOf(s);
      const m = drawer(o);
      const got = numbersOf(m);
      expect(got[VALUE.count("health")]).toBe(o.inner.run.hp);
      expect(m).toContain(`/${o.inner.run.maxHp}<`);
      expect(got[VALUE.count("deck")]).toBe(o.inner.run.deck.length);
      expect(got[VALUE.count("keepsakes")]).toBe(o.inner.run.relics.length);
      const lights = s.screen.screen === "encounter" ? (o.inner.screen as { readonly mech?: { readonly course?: { readonly lights?: number } } }).mech?.course?.lights : undefined;
      expect(got[VALUE.count("lights")]).toBe(lights);
      for (const id of ["health", "deck", "keepsakes"]) expect(m).toContain(`data-stat="${id}"`);
    }
    expect(typeof numbersOf(drawer(obsOf(fight)))[VALUE.count("lights")]).toBe("number");
    const named = statLines(obsOf(fight)).find((l) => l.id === "keepsakes")!.words;
    if (fight.run.relics.length > 0) expect(named.line).toContain(observe(game, fight).run.relics[0]!.name);
    else expect(named.line).toBe(EMPTY_KEEPSAKES);
  });

  // A4 r4 fixer (2026-12-20; L102): with none carried the line said "A fight won can give you one." A plain fight gives
  // none: a harder fight offers one (economy `eliteRelicOffer`), an Act 1 or 2 boss its own, the Trader sells three, and
  // some events give one. Each source is read off the pack, and the line names it.
  it("says where a keepsake comes from while Wren carries none, each source the pack has", () => {
    const eco = game.content.economy;
    const sources = [
      ...(eco.eliteRelicOffer > 0 ? ["hard fights"] : []),
      ...(Object.values(game.content.relics).some((r) => r.rarity === "boss") ? ["bosses"] : []),
      ...(eco.fence.relics > 0 ? ["the Trader"] : []),
      ...(EVENTS.some((e) => e.choices.some((c) => [...givesOf(c), ...(betOf(c) ?? []).flatMap((x) => x.gets)].some((x) => x.k === "keepsake"))) ? ["events"] : []),
    ];
    expect(sources.length).toBe(4);
    const none = statLines(obsOf(RUN[0]!)).find((l) => l.id === "keepsakes")!.words;
    expect(RUN[0]!.run.relics).toEqual([]);
    for (const s of sources) expect(none.line, s).toContain(s);
  });
});
