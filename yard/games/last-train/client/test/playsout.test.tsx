// A fight's page at every state of a turn as it plays, on the page's own store and the shell's real replay: it is drawn
// without an error, it always comes to its end, and the cards are still there. Every boss, ended by a card, by a carriage
// and by a loss; how a fight opens; what is on its way as the last blow falls; a picture that never comes; and every scene
// taken down.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EnemyId, GameState } from "../../../../packages/core/src/index.ts";
import { createCard, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { Page, pageKindOf } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, WAIT_MOST_MS, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { forgetComing } from "../../../../packages/shell/src/art/coming.ts";
import type { ActionKey, ArtTable, FigureId, GameShape, StageScene } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import type { SceneryDeps, SceneryFrame, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { COMES_MS, layLine } from "../../../../packages/shell/test/fixture/line.ts";
import { game } from "../../content/index.ts";
import type { ActNo, FightKey } from "../../content/keys.ts";
import { FIGHTS, card, fight, fightsOf, fitting } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { onChart } from "../../test/helpers/on-chart.ts";
import { between } from "../../test/helpers/road-stops.ts";
import { MOST_MS } from "../arrive.ts";
import { client } from "../index.tsx";
import { makeScenery } from "../rail/scenery.ts";
import { stageScene } from "../scene.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { DROP, FIG, ZONE } from "../shape.tsx";
import { presentedHand, waysOf } from "../table.tsx";
import { boxAt, drawnAt, scripted } from "./page-at.tsx";
import { begun, changed, encOf, press } from "./play.ts";

/** The page's clock, moved by the test and never held: the page waits for its figures on it as in the browser. */
class Running extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const SIZE = { desk: { w: 1728, h: 934 }, phone: { w: 844, h: 390 } } as const;
/** How long a step may take to play out, ms: far longer than any does. */
const MOST = 60_000;

/**
 * The page on a state, drawn at every state it comes to. `stage`: the page waits for the figures of a
 * stage, which has those that the page has drawn, or none ever. `held`: each card dealt since the turn began is held over a place of its own meanwhile.
 */
function playing(s: LtState, how: { readonly form?: Form; readonly motion?: "full" | "reduced"; readonly stage?: "drawn" | "none"; readonly held?: true } = {}) {
  const { form = "desk" } = how, box = boxAt(SIZE[form], form), clock = new Running();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ motion: how.motion ?? "full" });
  store.hasStage = how.stage !== undefined;
  store.loadFixture(s);
  if (store.hasStage) store.setPresent([]);
  const its = store as unknown as Store<GameShape>, snap = () => store.getSnapshot();
  const markup = (): string => {
    const model = snap().model as unknown as Model, over = client.views.over(model);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: its }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }), over === null ? null : createElement(over.view, { box, model, send: sendOf(its) }))));
  };
  let [turn, seen] = [0, 0], last: unknown = null;
  const draws = (): void => {
    const { model } = snap(), m = model as unknown as Model;
    if (snap() === last) return;
    last = snap();
    seen++;
    const drawn = markup();
    if (drawn.replace(/<[^>]*>/g, "").length < 40) throw new Error(`a blank page: ${drawn.slice(0, 300)}`);
    const page = presentedHand(m), hand = page?.hand ?? [];
    if (page !== null && m.view !== null && m.view.inner.encounter !== null) expect(hand.map((h) => Number(h.uid)).sort()).toEqual(m.view.inner.encounter.hand.map((h) => Number(h.uid)).sort());
    const late = how.held === true ? hand.flatMap((h) => waysOf(m.legal, Number(h.uid)).map((way) => ({ uid: Number(h.uid), way }))) : [];
    if (late.length > 0) {
      const { uid, way } = late[turn++ % late.length]!;
      drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: way.at });
      handNow.set({ uid, by: "drag", over: way.at, key: way.key, marked: [] });
      markup();
      drags.set(null), handNow.set(null);
    }
    if (how.stage === "drawn") store.setPresent([FIG.hero, ...(client.views.stage(m, box)?.figures ?? []).map((f) => f.id)]);
  };
  return {
    store,
    clock,
    snap,
    markup,
    scene: () => client.views.stage(snap().model as never, box)?.scenery as unknown as Readonly<Record<string, unknown>> | undefined,
    figures: (): readonly string[] => (client.views.stage(snap().model as never, box)?.figures ?? []).map((f) => String(f.id)),
    seen: () => seen,
    route: (): string => {
      const r = client.views.route(snap().model, snap().shell);
      return [r.view, r.part].filter((x) => x !== undefined).join(":");
    },
    /** A press, and all that comes of it, drawn. */
    async press(key: string, most = MOST): Promise<void> {
      expect(store.press(key as ActionKey), key).toBeNull();
      await this.runs(most);
    },
    async waits(ms: number): Promise<void> {
      for (let t = 0; t < ms; t += 50) {
        draws();
        clock.advance(50);
        await vi.advanceTimersByTimeAsync(50);
      }
    },
    async runs(most = MOST): Promise<void> {
      let t = 0;
      for (; t < most && (t === 0 || snap().shell.busy || snap().shell.inert); t += 50) {
        draws();
        clock.advance(50);
        await vi.advanceTimersByTimeAsync(50);
      }
      draws();
      expect(t, "the step has not ended").toBeLessThan(most);
    },
  };
}
const viewOf = (p: ReturnType<typeof playing>) => p.snap().obs!.inner.screen;
const legalOf = (p: ReturnType<typeof playing>): string[] => p.snap().legal.map((l) => String(l.key));

const BOSSES = ([1, 2, 3] as ActNo[]).flatMap((act) => fightsOf(act, "boss"));

describe("a fight", () => {
  // 22 to 24 December, players and the live build: the page went blank as a foe who had struck fell, as the blow landed that
  // lost the run, and at END TURN on a phone. The owner, 5.133: another boss may wait, and he fights and falls.
  it.each<FightKey>(["a1_heelers", "a1_gate", ...BOSSES])("with %s is drawn at every state and ends: by a card, by a carriage and by a loss, on a desk and a phone by turns", async (key) => {
    const deck = ["headbutt", "headbutt", "headbutt", "brace", "headbutt", "headbutt", "brace"];
    for (const [i, by] of (["a card", "a carriage", "a loss"] as const).entries()) {
      const lost = by === "a loss", form = (BOSSES.indexOf(key) + i) % 2 === 0 ? "phone" : "desk";
      const p = playing(changed(begun(key, deck, { hp: lost ? 1 : 200, seed: 3 + i }), (es) => es.enc.enemies.forEach((e) => (e.hp = lost ? e.hp : 12))), form === "phone" ? { form, motion: "reduced", held: true } : {});
      for (let n = 0; n < 40 && viewOf(p).view === "encounter"; n++) await p.press(legalOf(p).find((k) => k.startsWith(by === "a card" ? "play:" : "lay:")) ?? "endTurn:");
      expect(viewOf(p).view, `${by}, ${form}`).toBe(lost || (FIGHTS[key].act === 3 && BOSSES.includes(key)) ? "over" : "reward");
      expect(p.seen()).toBeGreaterThan(3);
    }
  });

  // 21 December, a player: her first train's pass felled a foe before the first turn; the page never drew him, and the fight never opened.
  it("opens though the pass before the first turn fells a foe, once he has been drawn, and where no figure ever comes", async () => {
    const run = (): GameState => {
      const s = between({ seed: 5 });
      const uids = ["coal_shovel", "steam_hammer", "double_shift"].map((k) => createCard(s.run, card(k as "coal_shovel"), 1, "run", "start") as unknown as number);
      s.run.relics.push(...(["first_class_berth", "brass_bell", "long_siding"] as const).map(fitting));
      const train = s.run.mech!["train" as never] as unknown as Record<string, unknown>;
      Object.assign(train, { berths: { berth_1: uids[0], berth_2: uids[1], berth_3: uids[2] }, flatcars: 5 });
      return s;
    };
    let felled = 0;
    for (const stage of ["drawn", "none"] as const) {
      for (const l of observe(game, run()).legal.filter((x) => x.action.t === "travel")) {
        const p = playing({ inner: run(), seam: [] }, { stage }), came = new Set<string>();
        p.store.subscribe(() => p.snap().model.view?.inner.encounter?.enemies.forEach((e) => came.add(FIG.foe(e.uid as unknown as number))));
        // He is waited for no longer than it takes to draw him.
        await p.press(String(l.key), stage === "drawn" ? WAIT_MOST_MS : MOST);
        const screen = viewOf(p);
        if (screen.view !== "encounter") continue;
        expect(p.snap().model.view?.inner.encounter?.turn).toBe(1);
        felled += came.size - screen.enemies.length;
      }
    }
    expect(felled).toBeGreaterThan(1);
  });

  // 23 December, a player on a slow line: a page opens though its picture does not come, and leaves her free to go on.
  it.each(["fight", "unknown"] as const)("or a stop (%s) opens though no picture of it ever comes", async (kind) => {
    vi.stubGlobal("Image", class { onload = null; onerror = null; src = ""; decode = () => new Promise(() => undefined); });
    forgetComing();
    const ways = [1, 2, 3, 4, 5, 6].flatMap((n) => [0, 1, 2].map((rows) => onChart(rows, { seed: n }))).flatMap((s) => s.run.map!.stops.filter((o) => o.kind === kind).map((o) => ({ s, key: `travel:${o.id}` })));
    const { s, key } = ways.find((w) => observe(game, w.s).legal.some((l) => String(l.key) === w.key))!;
    const p = playing({ inner: s, seam: [] });
    p.store.press(key as ActionKey);
    await p.waits(2000);
    expect(p.route()).toBe("run");
    await p.waits(MOST_MS);
    expect(p.route()).toBe(kind === "fight" ? "fight" : "run:stop");
    await p.waits(WAIT_MOST_MS);
    const next = legalOf(p)[0]!;
    expect(p.store.press(next as ActionKey)).toBeNull();
    expect(p.store.lastStep()?.key).toBe(next);
  });
});

describe("the cards of a turn", () => {
  // 22 December, a player: with Swing Coupling the card that was coupled there was not shown back in the hand; and the Cinders
  // of a pull, drawn as the train's next pass won the fight, were told and never shown.
  it("are in the hand the page draws: the one another took the place of, and Cinders drawn as the fight ends", async () => {
    const p = playing(begun("a1_heelers", ["headbutt", "brace", "steam_hammer", "headbutt", "brace"], { fittings: ["swing_coupling"], hp: 200 }));
    await p.press("lay:1@1");
    await p.press("endTurn:");
    await p.press(legalOf(p).find((k) => /^lay:.*@1$/.test(k))!);
    expect(p.markup()).toContain('data-hand-card="1"');

    let shown = 0;
    for (let hp = 10; hp <= 60 && shown === 0; hp += 2) {
      const s = changed({ inner: startState(game, "slag", seed(3)), seam: [] }, (es) => {
        es.enc.enemies.forEach((e) => (e.hp = hp));
        (es.enc.mech!["ash" as never] as unknown as { pan: number }).pan = 30;
        es.enc.piles.discard.push(...es.enc.piles.window.splice(0), ...es.enc.piles.unseen.splice(0));
      });
      const q = playing(s);
      q.store.subscribe(() => {
        const m = q.snap().model as unknown as Model;
        if (viewOf(q).view !== "encounter") shown += presentedHand(m)?.hand.filter((h) => String(h.card) === "cinder").length ?? 0;
      });
      await q.press(legalOf(q).find((k) => k.endsWith(":wo"))!);
    }
    expect(shown).toBeGreaterThan(0);
  });
});

describe("a boss", () => {
  // The owner, 5.133: another boss may wait at the act's end, and she is told which from the first step.
  it("is named on the map from the first step, whichever of the act's it is", () => {
    const names = (key: FightKey): string => {
      const s = newRun(game, { seed: seed(1), difficulty: "regular" }), { deal } = s.run;
      const dealt = { ...s, run: { ...s.run, deal: { ...deal!, places: { ...deal!.places, 1: { ...deal!.places[1]!, boss: fight(key) } } } } };
      return playing({ inner: dealt, seam: [] }).markup();
    };
    const bosses = fightsOf(1, "boss").map((key) => ({ key, name: game.content.enemies[FIGHTS[key].room[0]! as unknown as EnemyId]!.name }));
    for (const { key } of bosses) {
      const map = names(key);
      expect(bosses.filter((b) => map.includes(b.name)).map((b) => b.key)).toEqual([key]);
    }
  });

  // 24 December, a player: the house the Company Town throws was not on the page, and the fight went on for no reason seen.
  it("felled by the blow that has the Town throw its house leaves the house to come, and the fight goes on until it is gone", async () => {
    const p = playing(changed(begun("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { hp: 200 }), (es) => es.enc.enemies.forEach((e) => (e.hp = 3))));
    const foes = () => p.figures().filter((f) => f !== FIG.hero && /^e\d+$/.test(f)).length;
    await p.press(legalOf(p).find((k) => k.startsWith("play:"))!);
    expect([foes(), p.scene()?.["house"] !== undefined, viewOf(p).view]).toEqual([0, true, "encounter"]);
    await p.press("endTurn:");
    expect([foes(), viewOf(p).view]).toEqual([1, "encounter"]);
    await p.press("endTurn:");
    expect(viewOf(p).view).toBe("reward");
  });

  // 25 December: the pull at the moon's cord, set off by a carriage's hit, was over in the time of that hit.
  it("has the whole time of what a carriage's hit sets off: nothing else happens while the Devil puts out the moon", async () => {
    const lasts: number[] = [];
    for (const by of ["play:", "lay:"]) {
      // The third turn is in the full light.
      const third = press(press(begun("a3_devil_moon", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { hp: 200 }), "endTurn:"), "endTurn:");
      const p = playing(changed(third, (es) => es.enc.enemies.forEach((e) => (e.hp = Math.floor(e.maxHp / 2) + 1))));
      const seen: { readonly at: number; readonly light: number | null }[] = [];
      let last = "";
      p.store.subscribe(() => {
        const { view } = p.snap().model as unknown as Model, now = JSON.stringify([view?.moon, view?.inner.hp, view?.inner.encounter]);
        if (now !== last) seen.push({ at: p.clock.now(), light: view?.moon?.light ?? null });
        last = now;
      });
      await p.press(legalOf(p).find((k) => k.startsWith(by))!);
      if (by === "lay:") await p.press("endTurn:");
      seen.push({ at: p.clock.now(), light: 0 });
      const out = seen.findIndex((x) => x.light === 0);
      lasts.push(seen.find((x) => x.at > seen[out]!.at)!.at - seen[out]!.at);
    }
    expect(lasts[1]).toBe(lasts[0]);
  });
});

// ---- the scenes ----------------------------------------------------------------------------------------------------------

const VIEW = { left: 0, right: 1700, top: 0, bottom: 500, width: 1700, height: 500 } as unknown as SceneryView;
const art = { picture: (key: string) => `${key}.webp`, figure: (key: string, pose: string) => `${key}.${pose}.webp`, standIn: () => () => "<svg/>" } as unknown as ArtTable;

/** A canvas that takes whatever is drawn on it, gives gradients and patterns that take it too, and is read back full. */
const pixels = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) });
const read: Readonly<Record<PropertyKey, unknown>> = { getImageData: (_x: number, _y: number, w: number, h: number) => pixels(w, h), createImageData: pixels, [Symbol.toPrimitive]: () => 0 };
const brush: unknown = new Proxy(() => brush, { get: (_, k) => read[k] ?? brush, apply: () => brush, set: () => true });
class FakeCanvas extends EventTarget {
  width = 1;
  height = 1;
  getContext(kind: string): unknown {
    return kind === "2d" ? brush : null;
  }
}

/** What every page of the game stands on the stage, once for each kind: the same page, act, foes and things to draw make the same scene. */
function scenes(): readonly (readonly [string, StageScene])[] {
  const all = new Map<string, StageScene>();
  for (const { id } of scripted) {
    const { store, box } = drawnAt(id, { w: 1728, h: 934 }, "desk");
    const { model, shell } = store.getSnapshot();
    const page = pageKindOf(shell, shell.screen === "game" ? client.views.route(model, shell) : { view: "run" });
    const scene = stageScene(model, box, page);
    if (scene?.scenery === undefined) continue;
    const own = scene.scenery as unknown as Readonly<Record<string, unknown>>;
    const foes = [...new Set(scene.figures.map((f) => f.art).filter((a) => a.startsWith("enemy/")))];
    const kind = [page, own["act"], foes.join(" "), Object.keys(own).sort().join(" ")].join(" | ");
    if (!all.has(kind)) all.set(kind, scene);
  }
  return [...all];
}

// 24 December, the live build: the lamp let go of the moon's picture after the sprite that wore it, and one way on from the title stopped the page for a day.
it("every scene is taken down without an error while its pictures are on their way, and twice in a row", async () => {
  const all = scenes();
  vi.stubGlobal("Path2D", class { addPath(): void {} });
  layLine();
  vi.stubGlobal("HTMLCanvasElement", FakeCanvas);
  vi.stubGlobal("document", { images: [], createElement: () => new FakeCanvas() });
  forgetComing();
  const faults: string[] = [];
  for (const [kind, scene] of all) for (const ms of [0, COMES_MS - 1, 4 * COMES_MS]) {
    try {
      // Pictures are kept by the table that names them: with one of its own each scene waits for its own.
      const scenery = makeScenery({ art: { ...art }, tokens: {} } as unknown as SceneryDeps);
      if (ms > 0) void scenery.place(scene, VIEW, { t: 0, moving: true });
      const where = (id: FigureId) => {
        const f = scene.figures.find((x) => x.id === id);
        return f === undefined ? null : { x: f.feet.x, y: f.feet.y, height: f.height };
      };
      for (let t = 0; t < ms; ) {
        const dt = Math.min(ms - t, 20);
        t += dt;
        await vi.advanceTimersByTimeAsync(dt);
        scenery.frame({ now: t, t, dt, level: "full", moving: true, where } as unknown as SceneryFrame);
      }
      scenery.destroy();
      scenery.destroy();
      // What was on its way comes to a scene that is gone.
      await vi.advanceTimersByTimeAsync(3 * COMES_MS);
    } catch (e) {
      faults.push(`${kind}, ${ms} ms: ${(e as Error).stack?.split("\n").slice(0, 3).join(" ")}`);
    }
  }
  expect(faults.slice(0, 5), `${faults.length} of ${all.length}`).toEqual([]);
});
