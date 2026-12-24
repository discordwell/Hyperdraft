// How the Grey Man comes in (client/lamps.tsx): the dark, three steps nearer that nobody sees, his name, then the fight.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/all-along.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, StopId } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, dealOnEntry, ensureMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import { soundOf } from "../../audio/cues.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { CueTable, Delivered, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { gameOf } from "../acts.ts";
import { GREY_MAN, HIS_SIGN, comesInDark, darkAt } from "../all-along.ts";
import { cues } from "../beats.tsx";
import { lastCaseOf } from "../behind.ts";
import { DRESS } from "../dress.tsx";
import client from "../index.tsx";
import type { BeastEvent, BeastObs, BeastState, Model, Shape } from "../shape.tsx";
import { ALL_ALONG, ROOM_ACTS } from "../skin/room-acts.ts";
import { toldAfter } from "../slice.tsx";
import { sceneWith } from "../table.tsx";

/** Act 1 as a run starts it, on the first seed from 11 on that has him behind its last door: the act has other bosses too. */
function hisAct() {
  for (let n = 11; n < 60; n++) {
    const state = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
    delete state.run.map;
    const g = gameOf(state), map = ensureMap({ game: g, state, log: createLog(false) });
    if (lastCaseOf(g, client.engine.observe(state as BeastState) as BeastObs)?.id === "beast_boss") return { state, g, map };
  }
  throw new Error("no seed from 11 to 59 ends Act 1 on the Grey Man");
}

/** Act 1 walked to its last door. */
function beforeHim(): GameState {
  const { state, g, map } = hisAct(), { run } = state;
  const at = (id: StopId) => map.stops.find((s) => s.id === id);
  const way = [map.stops.reduce((a, b) => (b.row < a.row ? b : a))];
  for (let next = at(way[0]!.to[0]!); next !== undefined; next = next.to.map(at).find((s) => s !== undefined)) way.push(next);
  for (const s of way.slice(0, -1)) {
    map.at = s.id;
    map.taken.push(s.id);
    if (g.content.map!.kinds[s.kind]?.dealt === "entered" && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, run, map, s)! };
    for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
  }
  run.day = way.at(-1)!.row + 1;
  state.screen = { screen: "board" };
  return state;
}

const flat = (log: readonly unknown[]): readonly BeastEvent[] => log.flatMap((x) => ((x as { children?: readonly unknown[] }).children !== undefined ? flat((x as { children: readonly unknown[] }).children) : [x as BeastEvent]));
const e = client.engine;
const from = beforeHim() as BeastState;
const stepped = e.step(from, e.legal(e.observe(from)).find((l) => (l.key as string).startsWith("travel:"))!.key);
if (!stepped.ok) throw new Error(stepped.reason);
const [before, obs] = [e.observe(from), e.observe(stepped.state)];
const starts = flat(e.shown(stepped.log, before, obs)).find((x) => x.e === "encounterStarted")!;
const comes = flat(e.shown(stepped.log, before, obs)).find((x) => x.e === "arrived")!;
const cue = { t: "event", event: comes, within: [] } as unknown as Delivered<BeastEvent>["cue"];
const beatsAt = (level: "lively" | "off") => cues.beats(cue, { obs, before, level } as unknown as Parameters<CueTable<Shape>["beats"]>[1]);

const { out, first, second, third, blink, ends } = ALL_ALONG;

describe("the Grey Man was there all along", () => {
  it("has the lamps out for more than half a second, then on three times, never oftener than half a second apart", () => {
    expect(darkAt(out - 1)).toBe(0);
    for (let t = out; t < first; t += 10) expect(darkAt(t), `${t} ms`).toBeGreaterThan(0.9);
    expect(first - out).toBeGreaterThanOrEqual(600);
    for (const on of [first, second, third]) expect(darkAt(on), `${on} ms`).toBe(0);
    for (const off of [first, second]) expect(darkAt(off + blink), `${off} ms`).toBeGreaterThan(0.9);
    expect(Math.min(second - first, third - second)).toBeGreaterThanOrEqual(500);
  });

  it("stands him nearer each time, and moves him only in the dark", () => {
    const at = (t: number) => ROOM_ACTS.allAlong.at(t, { across: -1.6, up: 0, tall: 1 });
    const tall = [first, second, third].map((t) => at(t).tall!);
    expect(tall[0]).toBeLessThan(tall[1]!);
    expect(tall[1]).toBeLessThan(tall[2]!);
    expect(at(third)).toEqual(at(ends));
    for (let t = 1; t < ends; t++) if (at(t).tall !== at(t - 1).tall) expect(darkAt(t), `moved at ${t} ms`).toBeGreaterThan(0.9);
  });

  it("holds the fight till the lamps are on him: his plate, his name and its first sound come then", () => {
    const beats = beatsAt("lively");
    const heard = beats.flatMap((b) => (b.beat === "sound" ? [[b.sound, b.after ?? 0]] : []));
    expect(heard).toEqual([["lamps.out", 0], ["lamps.contact", first], ["lamps.contact", second], ["lamps.contact", third], ["fight.start", ends]]);
    expect(beats.filter((b) => b.beat === "hold").map((b) => b.ms)).toEqual([ends]);
    expect(beats.filter((b) => b.beat === "arrive").map((b) => b.by?.pose), "and does not walk in").toEqual(["allAlong"]);
    for (const x of [starts, comes]) expect(soundOf(x as unknown as GameEvent), `${x.e}: heard as the lamps are`).toBeNull();

    const box = boxFor({ w: 1728, h: 934 });
    if (!box.ok) throw new Error("no box");
    const { shell } = { shell: { settings: { speed: "normal", motion: "lively" } } } as unknown as Pick<Model, "shell">;
    const look = (told: Model["told"], view = e.present(stepped.state)) => sceneWith(DRESS)({ obs, shown: obs, view, told, legal: [], aim: null, rest: null, scene: 0, shell } as unknown as Model, box.box)!;
    const dark = toldAfter(null, { cue, beats, at: 0 });
    const [then, now, later] = [look(dark), look({ ...dark!, lamps: "lit" }), look(null)];
    const him = (s: typeof then) => s.figures.find((f) => f.art.startsWith("enemy/beast_grey"))!;
    expect([him(then).dark, him(now).dark, him(later).dark]).toEqual([true, false, false]);
    expect([then.scenery, now.scenery, later.scenery]).toEqual([undefined, { sign: HIS_SIGN }, { sign: HIS_SIGN }]);
    let early = e.present(from);
    for (const x of flat(e.shown(stepped.log, before, obs))) {
      if (x.e === "arrived") break;
      early = e.fold(early, x);
    }
    expect(look(null, early).scenery, "the door says nothing of him before").toBeUndefined();
    expect(comesInDark({ told: dark })).toBe(true);
    expect(comesInDark({ told: toldAfter(dark, { cue: { t: "event", event: { e: "turnStarted" } } as unknown as Delivered<BeastEvent>["cue"], beats: [], at: ends }) })).toBe(false);
  });

  // Regression (seen on film, 2026-12-24): "-6 HEALTH" stood under END TURN and the cage's plate shone in the black room, a
  // second and a half before he was seen.
  it.each([["desk", 1728, 934], ["phone", 712, 300]] as const)("shows no number of the fight in the dark: %s", (form, w, h) => {
    const clock = new ManualClock(), { box } = boxFor({ w, h }, form, true) as { box: DesignBox };
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "normal" });
    store.loadFixture(structuredClone(from) as Shape["state"]);
    store.settleNow();
    expect(store.send({ kind: "act", key: store.obs()!.legal.find((l) => l.key.startsWith("travel:"))!.key as never })).toBeNull();
    const numbers = (): readonly boolean[] => {
      const page = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
      return [page.includes('data-region="cage"'), /HEALTH</.test(page)];
    };
    let dark = 0;
    for (let t = 0; t < 400 && store.getSnapshot().model.shown !== null; t++) {
      if (comesInDark(store.getSnapshot().model)) {
        dark++;
        expect(numbers()).toEqual([false, false]);
      }
      clock.advance(50);
    }
    expect(dark).toBeGreaterThan(10);
    store.settleNow();
    expect(numbers()).toEqual([true, true]);
  });

  it("has him standing at once with motion off, and every other foe as before", () => {
    const beats = beatsAt("off");
    expect(beats.map((b) => (b.beat === "sound" ? b.sound : b.beat))).toEqual(["arrive", "thing.arrive.boss", "fight.start"]);
    expect(beats.some((b) => b.beat === "arrive" && b.by !== undefined)).toBe(false);
    expect(toldAfter(null, { cue, beats, at: 0 })).toBeNull();
    expect(obs.screen.view === "encounter" && obs.screen.enemies.map((x) => x.enemy as string)).toEqual([GREY_MAN]);
    expect(soundOf({ ...(starts as object), case: "beast_moths" } as unknown as GameEvent)).toBe("fight.start");
  });
});
