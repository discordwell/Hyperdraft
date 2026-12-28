// How a run ends (KEPT.md B22, B26, B30, R21 to R23): the page after it names who felled her and leads on, the climb up to it is passed
// by a press, the run can be kept, his wins in a row are told, and a lost fight can be asked about.

import { createElement, useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import type { StateOf } from "../../../../packages/shell/src/engine.ts";
import type { CardFace, GameShape, SoundAsk } from "../../../../packages/shell/src/game.ts";
import { keptIn } from "../../../../packages/shell/src/kept/shelf.ts";
import { storyAt, taleFrom } from "../../../../packages/shell/src/kept/tale.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { endedRun } from "../../../../packages/shell/test/ended-run.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { CardId, CaseId } from "../../../../packages/core/src/index.ts";
import { startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import type { FoePut } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { Climbs, climbComes, useClimb, useEndingAhead } from "../climb.tsx";
import { engine } from "../engine.tsx";
import { besideHer } from "../frame/herself.tsx";
import { overBelt } from "../frame/room.ts";
import client from "../index.tsx";
import { digFrame, digRoom, dugOf } from "../lastdig.tsx";
import { rules } from "../lookback.worker.ts";
import type { DelveState, Shape } from "../shape.tsx";
import { CONTROL, FRAME, KEY, foeFigure } from "../shape.tsx";
import { Boss } from "../skin/boss.ts";
import { climbUp } from "../skin/climb.ts";
import { takeBeds } from "../skin/quiet.ts";
import { cardFaceAt } from "../wiki.tsx";
import { FORMS, boxOf, draw, frame, frames, html, pageOf, storeAt, words } from "./drawn.tsx";
import type { Form } from "./drawn.tsx";

vi.mock("../skin/alive.ts", async (real) => ({ ...(await real<typeof import("../skin/alive.ts")>()), live: () => () => {} }));
// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

const standing = (store: Store<Shape>, form: Form, what = createElement(Page, { box: boxOf(form) })) =>
  mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxOf(form) }, what)));
type Stood = Awaited<ReturnType<typeof mounted>>;
const keysOf = (page: Stood, control: string) => page.pressable().filter((k) => k.attrs.get("data-control") === control);
/** The one button of this name that can be pressed. */
function one(page: Stood, control: string) {
  const all = keysOf(page, control);
  expect(all.length, control).toBe(1);
  return all[0]!;
}
const by = (form: Form) => (form === "phone" ? "touch" : "mouse");

describe("the page after a run", () => {
  // Regression (three players, 2026-12-12): it named the fight by its place ("THE ICE CAVE") and not the Thaw whose hit took her,
  // and a run lost to an act's boss named nobody. 2026-12-25: nor did one lost in her own Work, to a King's Miner's pick.
  it("names who felled her, in every fight that can", () => {
    const wrong: string[] = [], fights = frames().filter((f) => f.id.startsWith("encounter-"));
    const named = new Map<string, DelveState["took"]>();
    for (const { id, s } of fights) {
      let at: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 1 } } }, there: readonly string[] = [];
      for (let n = 0; n < 12 && at.inner.screen.screen === "encounter"; n++) {
        there = at.inner.screen.enc.enemies.map((e) => e.enemy as string);
        const r = engine.step({ ...at, row: [] }, KEY.work);
        if (!r.ok) throw new Error(`${id}: ${r.reason}`);
        at = r.state;
      }
      // A foe that never hits a row left empty fells nobody.
      if (at.inner.screen.screen !== "over") wrong.push(`${id}: she still stands`);
      else if (at.took === undefined || !there.includes(at.took.enemy)) wrong.push(`${id}: ${at.took?.enemy} is named, with ${there.join()} there`);
      else named.set(at.took.enemy, at.took);
    }
    expect(wrong).toEqual([]);
    expect(named.size).toBeGreaterThan(15);
    // Of two, the one who strikes, wherever he stands.
    const two: readonly FoePut[] = [{ key: "stone", move: "Settle" }, { key: "wolf", move: "Bite" }];
    for (const foes of [two, [...two].reverse()]) {
      const { s } = foeFight(foes, [null], { lit: true }), r = engine.step({ inner: { ...s, run: { ...s.run, hp: 1 } }, row: [] }, KEY.work);
      expect(r.ok && r.state.took?.enemy, foes[0]!.key).toBe("delve_wolf");
    }
    // And in her own Work, before any foe has moved.
    const works: readonly FoePut[] = [{ key: "stone", move: "Settle" }, { key: "household" }];
    for (const foes of [works, [...works].reverse()]) {
      const { s } = foeFight(foes, [null], { lit: true }), r = engine.step({ inner: { ...s, run: { ...s.run, hp: 1 } }, row: [] }, KEY.work);
      expect(r.ok && [r.state.took?.enemy, r.log.some((x) => "block" in x && x.block === "enemyAct")], foes[0]!.key).toEqual(["delve_household", false]);
    }
    for (const [i, took] of [...named.values()].entries()) {
      const tags = [...draw({ ...frame("ending-lost"), took: took! }, FORMS[i % 2]!).matchAll(/<[^>]* data-took="([^"]*)"[^>]*>/g)];
      expect(tags.map((t) => t[1])).toEqual([took!.enemy]);
      expect(tags[0]![0]).toContain(html(took!.name));
    }
  });

  // 2026-12-12: a won run's last page led nowhere. 2026-12-22: three presses a start.
  it("leads on: the next run in one press from each, a won one's to its credits, and both to the title", () => {
    const won = storeAt(frame(FRAME.summary)), lost = storeAt(frame("ending-lost"));
    const has = (store: Store<Shape>): readonly string[] => [CONTROL.credits, CONTROL.toTitle, "again"].filter((c) => FORMS.every((form) => pageOf(store, form).includes(`data-control="${c}"`)));
    expect([has(won), has(lost)]).toEqual([[CONTROL.credits, CONTROL.toTitle, "again"], [CONTROL.toTitle, "again"]]);
    won.send({ kind: "local", msg: { t: "credits" } });
    expect(pageOf(won)).toContain('data-ending="credits"');
    expect(has(won)).toEqual([CONTROL.toTitle, "again"]);
  });

  // Regression (a player by finger, 2026-12-28): a hammer and "1257" beside its words, and nobody could tell what was counted.
  it("names the number beside the hammer, the biggest Work of the run", () => {
    for (const form of FORMS) expect(words(draw(frame("ending-won-deals"), form).split('data-region="best-work"')[1]!.split("data-region=")[0]!), form).toMatch(/\d+\s*biggest Work/);
  });

  // Regression (a player by hand, 2026-12-28): she ended with an "Heirloom++", and the page of the kept run had "Heirloom+++", which hits for 24.
  it("has each card of the deck in the page of a kept run at the level she had it", () => {
    const at = frame("ending-lost"), o = engine.observe(at), kinds = Object.values(game.content.cards), told = (tier: number) => {
      const deck = kinds.map((c, uid) => ({ ...o.inner.run.deck[0]!, uid, card: c.id, name: c.name, tier }));
      const last = { ...o, inner: { ...o.inner, run: { ...o.inner.run, deck } } } as unknown as typeof o, model = () => null;
      return storyAt(client, taleFrom(client, last, model), last, model);
    };
    for (const tier of [1, 2, 3, 4]) {
      const { faces, end } = told(tier);
      expect(end!.deck.length).toBe(kinds.length);
      const read = (f: CardFace | null | undefined) => [f?.title, f?.plus, f?.first, f?.text];
      for (const { card } of end!.deck) expect(read(faces[card]), card).toEqual(read(cardFaceAt(faces[card]!.id!, tier)));
    }
  });

  // Regression (a reader, 2026-12-28): she stood by her house, and the lamp on the scale of how deep she is hung at the bottom still.
  it("has her lamp on the scale over every depth once she is home, and where she fell on a lost run's", () => {
    const won = storeAt(frame(FRAME.summary)), credits = storeAt(frame(FRAME.summary));
    credits.send({ kind: "local", msg: { t: "credits" } });
    for (const form of FORMS) {
      const lamp = (page: string) => /data-depth-lamp="([^"]*)" style="[^"]*?top:(-?[\d.]+)px/.exec(page)!.slice(1), [, first] = lamp(draw(frame("fight"), form));
      for (const store of [won, credits]) {
        const [at, top] = lamp(pageOf(store, form));
        expect(at, form).toBe("home");
        expect(Number(top), form).toBeLessThan(Number(first));
        expect(pageOf(store, form), form).not.toContain("rows down");
      }
      expect(Number(lamp(draw(frame("ending-lost"), form))[0]), form).toBeGreaterThan(0);
    }
  });
});

// 2026-12-23, as asked: "a press anywhere else ends the climb at the top. No second press for anybody."
describe("the climb up to a lost run's page", () => {
  const idle: (() => void)[] = [];
  async function climbing(settings: Parameters<Store<Shape>["setSettings"]>[0], fellIn: "the caves" | "the first fight" = "the caves") {
    idle.length = 0;
    vi.stubGlobal("requestIdleCallback", (w: () => void) => idle.push(w));
    vi.stubGlobal("cancelIdleCallback", (id: number) => (idle[id - 1] = () => {}));
    vi.stubGlobal("requestAnimationFrame", () => 0);
    vi.stubGlobal("cancelAnimationFrame", () => {});
    takeBeds({ sink: () => {}, end: () => {}, again: () => {}, play: (_: SoundAsk) => {} } as never);
    const store = storeAt(frame("ending-lost")), b = boxOf("desk"), first = dugOf(store.obs()!)!, last = first.hollows.at(-1)!;
    const dug = fellIn === "the caves" ? { ...first, hollows: [{ ...last, stood: [] }, { ...last, act: 1 }] } : first, body = overBelt(b.size, "desk"), act = dug.hollows.at(-1)!.act;
    store.setSettings(settings);
    const measure = digFrame(digRoom(body, besideHer(b).from, "desk", act, false, dug.won)!, "desk", b.scale, act);
    let turn = () => {};
    const Fight = () => (useEndingAhead(measure, dug, "desk"), null);
    const Top = () => createElement(Climbs, { climb: useClimb(dug, measure, b, { ...body, top: 0 }), measure, children: createElement("b", { "data-words": "" }) });
    function Both() {
      const [ended, to] = useState(false);
      turn = () => to(true);
      return createElement(ended ? Top : Fight);
    }
    const page = await standing(store, "desk", createElement(Both));
    const doc = document as unknown as { createElement: (name: string) => object }, make = doc.createElement;
    doc.createElement = (name) => Object.assign(make(name), { getContext: () => ({}), getAnimations: () => [{ currentTime: 0 }] });
    for (let i = 0; i < idle.length; i++) idle.splice(i, 1, () => {})[0]!();
    expect(climbComes()).toBeNull();
    await page.after(() => turn());
    return { page, climbs: () => page.of("div").some((d) => "data-climbs" in d) };
  }

  it("is at the top at the first press or key, which goes on to what it was made on, and is not there with motion off or at Instant", async () => {
    for (const kind of ["pointerdown", "keydown"]) {
      const { page, climbs } = await climbing({ speed: "normal", motion: "full" }), press = { preventDefault: vi.fn(), stopPropagation: vi.fn(), stopImmediatePropagation: vi.fn() };
      expect(climbs(), kind).toBe(true);
      expect(await page.tells(kind, press), kind).toBeGreaterThan(0);
      expect([climbs(), page.of("b").length], kind).toEqual([false, 1]);
      for (const kept of Object.values(press)) expect(kept, kind).not.toHaveBeenCalled();
    }
    for (const settings of [{ speed: "instant", motion: "full" }, { speed: "normal", motion: "reduced" }] as const) expect((await climbing(settings)).climbs(), `${settings.speed}, ${settings.motion}`).toBe(false);
    // Lost in the first fight, on the grass, she has nothing to climb out of.
    expect((await climbing({ speed: "normal", motion: "full" }, "the first fight")).climbs()).toBe(false);
  });

  // Regression (a fresh reader, 2026-12-27): "He won't come up again." stood over an empty hall, and it was empty on the way up. With the last of the replay
  // the fight's picture lost him, and whoever fell after him pushed him out of his room under the last page.
  it("leaves the King where he fell while his words stand, and has him up again where that act is taken back", () => {
    const he = new Boss(), stands = { who: foeFigure(1), is: "stowe", body: 1, rise: 0, guard: 0, share: 1, felled: false } as const;
    he.seen(stands, 0, true, false, true);
    he.goesDown({ who: stands.who, art: "enemy/delve_stowe", x: 0, y: 0, height: 100, her: 0 }, 1);
    he.seen(null, 9000, false, false, true);
    expect(he.down(stands.who)).toBe(true);
    he.seen(stands, 9001, false, false, false);
    expect(he.down(stands.who)).toBe(false);
  });

  it("goes by the King in his hall, however many of his fell after him", () => {
    const f = { w: 750, h: 368, sky: 75, foot: 40, left: 60, reached: 2 }, his = Array.from({ length: 9 }, () => "enemy/delve_hallminer");
    const hall = (felled: readonly string[]): string => {
      const up = climbUp(f, { won: true, shut: [], hollows: [{ act: 2, row: 6, stop: "boss", from: 1, to: 1, felled, stood: [], got: [] }] }, 72);
      for (;;) { const x = up.next(); if (x.done) return x.value.pixels.join(); }
    };
    expect(hall(["enemy/delve_stowe", ...his])).not.toBe(hall(his));
  });
});

// As asked, 2026-12-24: "we should store run histories locally but only on demand".
describe("KEEP THIS RUN", () => {
  const ENDS: readonly (readonly [string, "won" | "lost", () => Store<Shape>])[] = [
    ["a lost run", "lost", () => endedRun(client, frame("ending-lost"), "lost")],
    ["a run lost in Act 3, its wager laid out", "lost", () => endedRun(client, frame("ending-lost-wager"), "lost", { difficulty: "hard" })],
    ["a won run's summary", "won", () => endedRun(client, frame(FRAME.summary), "won")],
    ["a won run's credits", "won", () => { const s = endedRun(client, frame(FRAME.summary), "won"); s.send({ kind: "local", msg: { t: "credits" } }); return s; }],
  ];
  const openIn = (store: Store<Shape>) => keptIn(store.getSnapshot().model.shell.drawer ?? "");

  it("stands on every ending: one press keeps the run, and the same place opens it", async () => {
    for (const [name, result, made] of ENDS) for (const form of FORMS) {
      const store = made(), page = await standing(store, form), key = one(page, "keep-run"), place = key.parentNode!;
      await page.pressOn(key, by(form));
      expect(store.shelf.runs(), `${name}, ${form}`).toMatchObject([{ result }]);
      expect(keysOf(page, "keep-run"), `${name}, ${form}`).toEqual([]);
      const opens = one(page, "kept-open");
      expect(opens.parentNode === place, `${name}, ${form}`).toBe(true);
      await page.pressOn(opens, by(form));
      expect(openIn(store), `${name}, ${form}`).toBe(store.shelf.runs()[0]!.runId);
      await page.away();
    }
  });

  // 2026-12-25: a phone's title had no room for his mark beside a saved run's button.
  it("opens a run kept from the title too, with another one begun or none", async () => {
    for (const form of FORMS) for (const begun of [false, true]) {
      const store = endedRun(client, frame("ending-lost"), "lost");
      store.shelf.keep(store.endedRun()!.lines, null);
      const { runId } = store.shelf.runs()[0]!;
      if (begun) store.newRun("regular", { seed: 5, intro: false });
      store.toTitle();
      store.settleNow();
      const page = await standing(store, form);
      await page.pressOn(one(page, `kept-${runId}`), by(form));
      expect(openIn(store), `${form}, ${begun}`).toBe(runId);
      await page.away();
    }
  });

  it("with no room in the browser says so, and the button is the file's", async () => {
    const storage = memoryStore(), store = endedRun(client, frame("ending-lost"), "lost", { storage }), set = storage.setItem;
    storage.setItem = (k, v) => { if (v.includes('"t":"end"')) throw new DOMException("full", "QuotaExceededError"); set(k, v); };
    const page = await standing(store, "desk"), key = one(page, "keep-run"), place = key.parentNode!;
    await page.pressOn(key, "mouse");
    expect(store.shelf.runs()).toEqual([]);
    expect(one(page, "kept-file").closest('[data-region="keep-refused"]')!.parentNode === place).toBe(true);
    await page.away();
  });
});

// As asked, 2026-12-22: "I want to try streaking on these runs."
it("the title says his wins in a row and marks his last runs, and a lost run's page says what it did to them", () => {
  const storage = memoryStore();
  writePast(storage, client.ns, [..."WWWWWLWWW"].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST));
  const store = storeAt(null, storage);
  store.toTitle();
  for (const form of FORMS) {
    const page = pageOf(store, form);
    expect(page, form).toContain("3 in a row on Hard. Best 5.");
    expect(page.split('data-past-run="').length, form).toBeGreaterThan(3);
  }
  store.newRun("hard", { seed: 1, intro: false });
  for (let i = 0; i < 80 && store.getSnapshot().legal.length > 0; i++) {
    const { legal } = store.getSnapshot();
    store.press((legal.find((l) => l.key === KEY.work) ?? legal[0]!).key);
    store.settleNow();
  }
  expect(store.past.last[0]).toMatchObject({ won: false, difficulty: "hard" });
  expect(store.past.last[0]!.by).toBeTruthy();
  for (const form of FORMS) expect(pageOf(store, form), form).toContain("Your 3 in a row ends here. Best 5.");
});

// 2026-12-24: a fight lost by one planted blunder is told as that turn and that card.
describe("\"Why did I lose?\"", () => {
  /** Act 1's fights, the first deck with a wall more, by the health she comes with and the shuffle. */
  function* fights(): Generator<StateOf<Shape>> {
    const deck = [...STARTER, "wall" as const].map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 1 }));
    const enter = (c: { readonly id: CaseId }, hp: number, seed: number) => rules.engine.pack!.enter!(encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp }, seed));
    // The one that has such a turn, found by going through all of these; they stand by for the day it has none.
    yield enter({ id: "delve_a1_diggers" as CaseId }, 20, 82);
    for (const [hp, seed] of [[20, 82], [26, 82], [26, 81], [32, 81], [20, 80], [32, 80]] as const)
      for (const c of Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss")) yield enter(c, hp, seed);
  }
  it("names the turn a wall was laid on the wrong block, and the block, and shows that turn as it was", async () => {
    const on = lostOnPurpose(rules), p = on.planted(fights(), "elsewhere", (card) => /wall/i.test(card)), told = (await on.told(p.fight)).at(-1)!;
    expect(told.end).toBe("found");
    expect(told.lines[0]).toMatch(new RegExp(`^Turn ${p.turn.n}\\. You laid `));
    const [was, now] = told.lines.map((l) => new RegExp(`${p.card} on block (\\d)`).exec(l)?.[1]);
    expect([was, now].every((x) => x !== undefined) && was !== now).toBe(true);
    expect(told.show!.state).toEqual(startOf(turnsOf(rules, p.fight)!.find((x) => x.n === p.turn.n)!));
  });

  it("can still be asked of a run lost before an update", () => {
    expect(client.lookback).toBeTypeOf("function");
    expect(lostBeforeAnUpdate(client, (keys) => keys.find((k) => /^work/.test(k)))).toMatchObject({ lost: true, whole: true });
  });
});
