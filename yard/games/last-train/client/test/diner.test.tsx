// The Devil at his table on the page: at each notch of the lever the light along her train, the number of her places beside
// him and what he hits for are what then happens; his carriage stands at the end of her last place beside him at every size
// of page; and his dinner, his fork and his going are played in that order.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { flat } from "../../../../packages/sim/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { shownAhead } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { cues } from "../beats.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { trainLayout } from "../layout.tsx";
import { phoneTrainLayout } from "../phone/fight.tsx";
import { figuresOf } from "../scene.tsx";
import type { FoePlace, LtEvent, LtState, LtView, Model, Shape } from "../shape.tsx";
import { FIG } from "../shape.tsx";
import { HIS_HALF, badgeOf, barMarkOf, enemyPlate, endsOf, foeNow, layoutInputOf } from "../table.tsx";
import { elements } from "./elements.ts";
import { PHONES, boxAt } from "./page-at.tsx";

const DESK = boxAt({ w: 1728, h: 934 }, "desk");
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const NOTCHES = ["end", "highball", "wide"] as const;
const HIM = FIG.foe(1);

/** His fight on Hard as it opens, with those carriages coupled from the front of six places. */
function dinner(cars: readonly CardKey[]): LtState {
  const deck = [...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a3_devil_table"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty: "hard" });
  const inner = edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [on, rest] = [all.slice(0, cars.length), all.slice(cars.length)];
    const held = es.enc.piles.hand.map((h, i) => ({ ...h, uid: rest[i]! }));
    Object.assign(es.enc.piles, { hand: held, exhausted: [...on], discard: [], unseen: [], window: rest.slice(held.length) });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
  }, game);
  return { inner, seam: [] };
}
function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;
const keyOf = (s: LtState, notch: keyof typeof KEY) => endsOf(modelOf(s).legal)[KEY[notch]]!;
const step = (s: LtState, key: string) => {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r;
};
const drawn = (s: LtState) => {
  const store = storeOf(s);
  return elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: DESK, model: store.getSnapshot().model as Model, send: sendOf(store) }))));
};
const TRAIN = ["headbutt", "headbutt", "headbutt", "brace"] as const;
/** His three moves, each as its turn is the player's, a Highball pulled on the way to the last. */
const moves = (): readonly (readonly [string, LtState])[] => {
  const first = dinner(TRAIN);
  const second = step(first, keyOf(first, "end")).state;
  const third = step(second, keyOf(second, "highball")).state;
  return [["Dinner Is Served", first], ["I'll Have That One", second], ["Spill the Gravy", third]];
};

describe("the places beside him", () => {
  it("are at each notch of the lever as many as there then are, on his badge and in the light", () => {
    for (const [name, s] of moves()) {
      const m = modelOf(s);
      const { screen } = m.obs!.inner;
      if (screen.view !== "encounter") throw new Error("no fight");
      const now = layoutInputOf(m)!.beside!;
      for (const notch of NOTCHES) {
        const turn = shownAhead(m, { on: "lever", notch, turn: screen.turn }, null);
        const badge = badgeOf(foeNow(m.obs!.fight!.foes["devil_table"], m.view), false, turn)!;
        const sign = badge.signs.find((x) => x.glyph === "beside")!;
        const r = step(s, keyOf(s, notch));
        const told = (flat(r.log as never) as readonly GameEvent[]).flatMap((e) => (e.e === "mech" && e.ev === "beside" ? [e.n] : []));
        const then = told.at(-1) ?? now;
        expect([sign.n, sign.then ?? sign.n], `${name}, ${notch}`).toEqual([now, then]);
        expect(layoutInputOf(modelOf(r.state))!.beside, `${name}, ${notch}: once it has played`).toBe(then);
        expect(badge.rules.join(" ").includes("As the lever stands"), `${name}, ${notch}`).toBe(then !== now);
      }
      expect(drawn(s).flatMap((e) => e.attrs["data-beside"] ?? []), `${name}: the light, with the lever at rest`).toEqual([String(Math.max(1, now - 1))]);
    }
  });

  it("make his dinner what it lands for, at each notch", () => {
    const s = dinner(TRAIN);
    const m = modelOf(s);
    const { screen } = m.obs!.inner;
    if (screen.view !== "encounter") throw new Error("no fight");
    const shown = NOTCHES.map((notch) => enemyPlate(screen.enemies[0]!, null, false, [], shownAhead(m, { on: "lever", notch, turn: screen.turn }, null)).intent!.chips.find((c) => c.glyph === "hit")!.n);
    const lands = NOTCHES.map((notch) => (flat(step(s, keyOf(s, notch)).log as never) as readonly GameEvent[]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []))[0]);
    expect(shown).toEqual(lands);
    expect(shown).toEqual([20, 60, 60]);
  });
});

describe("where his carriage stands", () => {
  it("ends where her last place beside him ends, under her rail, on every page", () => {
    for (const size of [{ w: 1728, h: 934 }, { w: 1280, h: 720 }, { w: 1440, h: 900 }, ...PHONES]) {
      const desk = !PHONES.includes(size);
      let was = Number.NEGATIVE_INFINITY;
      for (const beside of [1, 2, 3, 4, 5, 6]) {
        const input = { flatcars: 6, cars: {}, beside, foes: [{ uid: 1, kind: "devil_table", place: { at: "alongside" } as FoePlace }] };
        const l = desk ? trainLayout(boxAt(size, "desk"), input, aspectOf) : phoneTrainLayout(boxAt(size, "phone"), input, aspectOf);
        const f = l.foes[0]!;
        const name = `${size.w} by ${size.h}, ${beside} beside him`;
        const [ends, wants] = [f.box.x + f.box.w, l.cars[beside - 1]!.box.x + l.cars[beside - 1]!.box.w];
        // At the front his carriage is longer than what of hers is over it, and on a phone the lever's corner ends the ground.
        if (f.box.x > l.stage.x + 40 && (desk || beside < 5)) expect(Math.abs(ends - wants), name).toBeLessThan(2);
        expect(ends, `${name}: no further back than with one fewer`).toBeGreaterThanOrEqual(was);
        was = ends;
        // On the lowest phone the crown of his hat goes behind her wheels.
        expect(f.box.y, `${name}: under her rail`).toBeGreaterThan(l.rail - 8);
      }
    }
  });
});

/** What the page plays as `key` is pressed, each beat with when; and what it is told of his words and his fall. */
function played(s: LtState, key: string, hp?: number, level: "light" | "off" = "light") {
  const { engine } = client;
  if (hp !== undefined && s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = hp;
  const [before, r] = [engine.observe(s), step(s, key)];
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level, reach: () => 0 } }, "normal");
  return laid.flatMap((c) => c.beats.map((b) => ({ at: c.at, dur: c.dur, b })));
}
const cue = (beats: ReturnType<typeof played>, name: RegExp) => beats.filter(({ b }) => b.beat === "scenery" && name.test(b.cue));

describe("what he does, played", () => {
  it("opens a hatch for each of her places beside him before the dinner lands, and lands it as one blow", () => {
    const s = dinner(TRAIN);
    for (const [notch, n] of [["end", 1], ["highball", 3]] as const) {
      const beats = played(s, keyOf(s, notch));
      const [serves, ...more] = cue(beats, /^serves$/);
      expect(more).toEqual([]);
      expect((serves!.b as { n: number }).n).toBe(n);
      const lands = beats.filter(({ b }) => b.beat === "hit" && b.who === FIG.hero);
      expect(lands).toHaveLength(1);
      expect(serves!.at + serves!.dur).toBeLessThanOrEqual(lands[0]!.at);
    }
  });

  it("puts his fork into the carriage at his table, and throws the gravy at her", () => {
    const [, second, third] = moves().map(([, s]) => s);
    const [fork] = cue(played(second!, keyOf(second!, "highball")), /^drives:/);
    expect(fork!.b).toMatchObject({ who: HIM, n: 2, cue: expect.stringMatching(/:stabs$/) });
    expect(cue(played(third!, keyOf(third!, "end")), /^drives:/)[0]!.b).toMatchObject({ who: HIM, cue: expect.stringMatching(/:gravy$/) });
  });

  it("has his train leave as he says so, and him left behind after it", () => {
    const beats = played(dinner(TRAIN), "endTurn:", 1);
    const [leaves] = cue(beats, /^leaves$/);
    const falls = beats.find(({ b }) => b.beat === "defeat")!;
    expect(leaves!.b).toMatchObject({ who: HIM });
    expect(leaves!.at).toBeLessThan(falls.at);
    expect(falls.dur).toBeGreaterThanOrEqual(2000);
  });
});

describe("at half his health", () => {
  /** His fight with him at half already, on the turn his dinner is served. */
  const half = (cars: readonly CardKey[] = TRAIN): LtState => {
    const s = dinner(cars);
    if (s.inner.screen.screen === "encounter") s.inner.screen.enc.enemies[0]!.hp = 550;
    return s;
  };
  const shown = (s: LtState, notch: (typeof NOTCHES)[number]) => {
    const m = modelOf(s);
    const { screen } = m.obs!.inner;
    if (screen.view !== "encounter") throw new Error("no fight");
    const turn = shownAhead(m, { on: "lever", notch, turn: screen.turn }, null);
    const data = foeNow(m.obs!.fight!.foes["devil_table"], m.view)!;
    return { intent: enemyPlate(screen.enemies[0]!, null, false, [], turn).intent!.chips, badge: badgeOf(data, false, turn)!, light: turn!.beside, mark: barMarkOf(data, screen.enemies[0]!.maxHp, m.view, undefined) };
  };

  it("his sign is all her places in place of the dinner, his badge goes there, and the light stays with what hits him this turn", () => {
    for (const [notch, light] of [["end", 1], ["highball", 3]] as const) {
      const { intent, badge, light: lit } = shown(half(), notch);
      expect(intent.map((c) => [c.glyph, c.n])).toEqual([["beside", 6]]);
      expect(intent[0]!.tip).toContain("doesn't attack this turn");
      expect([badge.signs[0]!.n, badge.signs[0]!.then, lit]).toEqual([2, 6, light]);
    }
  });

  it("the mark on his bar says so until he has done it", () => {
    expect(shown(half(), "end").mark).toMatchObject({ hp: 550, title: HIS_HALF });
    expect(shown(step(half(), keyOf(half(), "end")).state, "end").mark).toBeNull();
  });

  it("is played as one move: he points, his train goes by hers, and nothing lands on her; with the motion off he stands there", () => {
    const s = half();
    const beats = played(s, keyOf(s, "end"));
    const [back, ...more] = cue(beats, /^comesBack$/);
    expect([back!.b, more, cue(beats, /^(serves|drives|throws)/)]).toMatchObject([{ who: HIM, n: 6 }, [], []]);
    expect(beats.filter(({ b }) => b.beat === "hit" && b.who === FIG.hero)).toEqual([]);
    // Seen, and no longer than a boss's other great moments.
    expect(back!.dur).toBeGreaterThan(1200);
    expect(back!.dur).toBeLessThan(2500);
    expect(cue(played(half(), keyOf(half(), "end"), undefined, "off"), /^comesBack$/)).toEqual([]);
    expect(layoutInputOf(modelOf(step(s, keyOf(s, "end")).state))!.beside).toBe(6);
  });

  // Regression (a film, 2026-12-24): the stage took his carriage past the whole of her train in the third of a second one place takes.
  it("rolls his carriage there in that move's own time, and to any other place in the usual", () => {
    const rolls = (s: LtState) => {
      const { engine } = client;
      const r = step(s, keyOf(s, "end"));
      const views = (flat(engine.shown(r.log, engine.observe(s), engine.observe(r.state)) as never) as readonly LtEvent[]).reduce<LtView[]>((all, e) => [...all, engine.fold(all.at(-1)!, e)], [engine.present(s)]);
      return views.flatMap((v, i) => {
        if (v.beside === null || v.beside === (views[i - 1]?.beside ?? 2)) return [];
        const input = { flatcars: 6, cars: {}, beside: v.beside, foes: [{ uid: 1, kind: "devil_table", place: { at: "alongside" } as FoePlace }] };
        return [[v.beside, figuresOf(trainLayout(DESK, input, aspectOf), input.foes, new Set(), v, v.beside).find((f) => f.id === HIM)!.rolls !== undefined]];
      });
    };
    expect(rolls(half())).toEqual([[1, false], [6, true]]);
    expect(rolls(dinner(TRAIN))).toEqual([[1, false]]);
  });
});
