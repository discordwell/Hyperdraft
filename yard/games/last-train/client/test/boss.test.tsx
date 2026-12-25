// The moments a run is remembered by, on the page's own store and the shell's real replay: an act's boss comes and is
// waited for, he goes and is seen to go before the page turns, words go with who said them, and a run lost ends with a
// train that stands.

import { Texture } from "pixi.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, FallHow, FigureId, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import type { Carry, SceneryDeps, SceneryFrame, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { createReplayer, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card, fight as fightId } from "../../content/keys.ts";
import { fightStart } from "../../players/record.ts";
import { SETTLES_MS, comingOf } from "../arrival.ts";
import { aspectOf, isPainted } from "../art.tsx";
import { hurriesFall } from "../fight.tsx";
import { GOES } from "../going.ts";
import { client } from "../index.tsx";
import { speedFactor } from "../../../../packages/shell/src/stage/timing.ts";
import { Arrival } from "../rail/arrival.ts";
import { COMES, FALLS, RUNS, isLeftBehind, quickerBy, valueAt } from "../rail/falls.ts";
import { CRUISE, type Going } from "../rail/parts.ts";
import { makeScenery } from "../rail/scenery.ts";
import type { SmokeAtlas } from "../rail/smoke-atlas.ts";
import { Travel } from "../rail/travel.ts";
import { openingStands } from "../said.ts";
import { reachOf } from "../reach.ts";
import type { Shape } from "../shape.tsx";
import { ART, FIG } from "../shape.tsx";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { SIZES } from "../sizes.tsx";

class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

/** A fight as it begins, every foe left with `foeHp`; `threw`: the Company Town's house is gone already. */
type Start = { readonly foeHp?: number; readonly hp?: number; readonly threw?: true };
function startOf(key: FightKey, o: Start): GameState {
  const deck: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"];
  const inner = structuredClone(fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: [], hp: o.hp ?? 80, maxHp: Math.max(80, o.hp ?? 80), flatcars: 5, seed: 3 })) as GameState;
  if (o.foeHp !== undefined && inner.screen.screen === "encounter") for (const e of inner.screen.enc.enemies) (e as { hp: number }).hp = o.foeHp;
  if (o.threw === true && inner.screen.screen === "encounter") (inner.screen.enc.mech![TRAIN] as unknown as { thrown: TrainState["thrown"] }).thrown = { foe: 99, turn: 1, down: true };
  return inner;
}

/** A replay as a stage has it, whose falls go with their blows (`Replayer.setGoing`). */
const GOING = (_who: FigureId, _how: FallHow, kill: number | null): number => 400 + (kill ?? 0);
const staged: typeof createReplayer = (deps) => {
  const r = createReplayer(deps);
  r.setGoing(GOING);
  return r;
};

/** A page on a fight of its own. */
function fought(key: FightKey, o: Start = {}) {
  const inner = startOf(key, o);
  const clock = new RunningClock();
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: staged });
  store.loadFixture({ inner, seam: [] });
  const model = () => store.getSnapshot().model;
  return {
    store,
    model,
    press: (starts: string): void => {
      const l = store.getSnapshot().legal.find((x) => (x.key as string).startsWith(starts))!;
      expect(store.press(l.key as ActionKey)).toBeNull();
    },
    foes: (): number => (model().view?.inner.encounter?.enemies ?? []).length,
    /** Runs on until `done`, and says after how long. */
    until: async (done: () => boolean, most = 15_000): Promise<number> => {
      let t = 0;
      for (; !done() && t < most; t += 10) {
        clock.advance(10);
        await Promise.resolve();
      }
      return t;
    },
  };
}

/** A canvas that anything may be drawn on and that shows nothing, and pictures that never come: enough for the scenery to run in. */
const brush: unknown = new Proxy(() => brush, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : brush), apply: () => brush, set: () => true });
class FakeCanvas {
  width = 1;
  height = 1;
  getContext(): unknown {
    return brush;
  }
}
class FakePath {
  addPath(): void {}
}
const NO_PICTURES = { figure: () => "none.webp" };
afterEach(() => vi.unstubAllGlobals());

const VIEW = { left: 0, right: 1700, top: 0, bottom: 500, width: 1700, height: 500 } as unknown as SceneryView;
const STANDS = { mirror: false, dx: 0, dy: 0, turn: 0 } as unknown as Carry;

describe("an act's boss comes", () => {
  const { model } = fought("a1_hangman");
  const enc = model().obs!.inner.screen;
  if (enc.view !== "encounter") throw new Error("no fight");
  const { settings } = model().shell;
  const first = comingOf(enc, settings, false)!;

  it("in the time a boss has had, and a second time in one evening in a second and a half at most", () => {
    const again = comingOf(enc, settings, true)!;
    expect(first.beside + first.holds).toBeLessThanOrEqual(5100);
    expect(again.beside + again.holds).toBeLessThanOrEqual(1500);
    // He says his name himself the second time (voice), and no board says it again.
    expect(again.board).toBeNull();
  });

  // Regression (films, 2026-12-23): the board went over his face just as he drew up, in every act.
  it("after his name has gone by: the board is off the page before any of him is on it", () => {
    for (const how of ["train", "town", "rides", "boat", "casts"] as const) {
      for (const speed of ["normal", "fast"] as const) {
        const { beside, board } = comingOf(enc, { ...settings, speed }, false)!;
        const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
        a.place(how, [{ id: "e1", art: ART.foe("hangman"), feet: { x: 900, y: 400 }, height: 200, comes: beside - SETTLES_MS } as unknown as StageFigure], VIEW, 0, true);
        expect(a.carry(STANDS, board!.from + board!.ms).dx, `${how}, ${speed}`).toBe(a.carry(STANDS, 0).dx);
        expect(a.carry(STANDS, 0).past).toBe(true);
        // It says his name for a second at least.
        expect(board!.ms - board!.turns! - 440).toBeGreaterThan(800);
      }
    }
  });

  // Regression (films, 2026-12-24): his line and his plates came, and the hand after them, once he had long stood there.
  it("in step with her a moment after he says his line, nearly all of his way behind him as he does", () => {
    for (const how of ["train", "town", "rides"] as const) {
      const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
      const says = first.beside - SETTLES_MS;
      a.place(how, [{ id: "e1", art: ART.foe("hangman"), feet: { x: 900, y: 400 }, height: 200, comes: says } as unknown as StageFigure], VIEW, 0, true);
      const off = (t: number): number => Math.abs(a.carry(STANDS, t).dx);
      expect(off(says), how).toBeGreaterThan(0);
      expect(off(says), how).toBeLessThan(0.12 * off(0));
      expect(off(first.beside), how).toBe(0);
    }
  });

  it("level as it says its line, where it casts a train under hers as it comes: only its arm folds in after that", () => {
    for (const speed of ["normal", "fast"] as const) {
      const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
      const says = comingOf(enc, { ...settings, speed }, false)!.beside - SETTLES_MS;
      a.place("casts", [{ id: "e1", art: ART.foe("copy_works"), feet: { x: 400, y: 400 }, height: 200, comes: says } as unknown as StageFigure], VIEW, 0, true);
      expect(a.carry(STANDS, says - 300).dx, speed).toBeGreaterThan(1);
      expect(a.carry(STANDS, says).dx, speed).toBe(0);
    }
  });

  // Regression (films, 2026-12-24): a rider's cloud of dust stood in one place for two seconds, and he came out of it alone.
  it("with a rider's dust on its way all the while, and in with him", () => {
    const a = new Arrival({ soot: Texture.WHITE, smoke: [1, 2, 3, 4].map(() => [Texture.WHITE, Texture.WHITE, Texture.WHITE]) } as unknown as SmokeAtlas);
    a.place("rides", [{ id: "e1", art: ART.foe("devil"), feet: { x: 900, y: 400 }, height: 200, comes: 4000 - SETTLES_MS } as unknown as StageFigure], VIEW, 0, true);
    /** How far into the page the cloud is. */
    const cloud = (clock: number): number => {
      a.draw({ moving: true, act: 3, rail: 330, view: VIEW } as unknown as Going, 500, clock);
      const seen = a.front.children.filter((p) => p.scale.x !== 0 && p.alpha > 0.3);
      return Math.min(...seen.map((p) => p.x));
    };
    const at = [1000, 1700, 2400, 2800].map(cloud);
    for (const [i, x] of at.slice(1).entries()) expect(x, `${i}`).toBeLessThan(at[i]! - 20);
  });

  // Regression (a player's look, 2026-12-24): her smoke stood over the caboose before her, and her own two funnels gave none.
  it("with a boat's smoke out of her own two funnels, from where they are on the page until she stands", () => {
    const a = new Arrival({ soot: Texture.WHITE, smoke: [1, 2, 3, 4].map(() => [Texture.WHITE, Texture.WHITE, Texture.WHITE]) } as unknown as SmokeAtlas);
    const she = { id: "e1", art: ART.foe("riverboat_queen"), feet: { x: 700, y: 520 }, height: 260 };
    a.place("boat", [{ ...she, comes: 4000 - SETTLES_MS } as unknown as StageFigure], VIEW, 0, true);
    const w = 260 * aspectOf(ART.foe("riverboat_queen"));
    const over = (clock: number): readonly number[] => {
      const boat = { id: "e1", art: ART.foe("riverboat_queen"), x: 700 + a.carry(STANDS, clock).dx, y: 520, w, h: 260 };
      a.draw({ moving: true, act: 1, rail: 330, scale: 0.4, speed: CRUISE, view: VIEW } as unknown as Going, 500, clock, boat as never);
      const seen = a.front.children.filter((p) => p.scale.x !== 0 && p.alpha > 0.2);
      return [0.0094, 0.0802].map((m) => Math.min(...seen.map((p) => Math.hypot(p.x - boat.x - m * w, p.y - boat.y + 0.79 * 260))));
    };
    for (const clock of [2500, 2800, 3200, 3700]) for (const near of over(clock)) expect(near, `${clock}`).toBeLessThan(75);
    // The scene has her there before she is quite level: what is in the air goes up and is gone by itself.
    a.place("boat", [she as unknown as StageFigure], VIEW, 3950, true);
    for (const near of over(4350)) expect(near).toBeLessThan(300);
    over(5200);
    expect(a.front.children.every((p) => p.scale.x === 0)).toBe(true);
  });

  // Regression (films, 2026-12-23): the board stood across him for 1.7 s and the hand was dealt only after it.
  it("standing there at once with the motion off, the hand dealt, his name beside him for less than a second", () => {
    const still = comingOf(enc, { ...settings, motion: "reduced" }, false)!;
    expect([still.beside, still.holds]).toEqual([0, 0]);
    expect(still.board!.stands).toBe(true);
    expect(still.board!.ms).toBeLessThan(1000);
  });
});

describe("an act's boss goes", () => {
  const standing = (f: ReturnType<typeof fought>): number => (f.model().view?.inner.encounter?.enemies ?? []).filter((e) => e.hp > 0).length;

  it("before the page turns to what he paid: he lies there first, and what he pulled goes down with him", async () => {
    const f = fought("a1_hangman", { foeHp: 3 });
    f.press("play:");
    // Not one of them is left before the other.
    await f.until(() => f.foes() < 2);
    expect(f.foes()).toBe(0);
    const turns = await f.until(() => f.model().shown === null);
    expect(turns).toBeGreaterThanOrEqual(750);
    expect(turns).toBeLessThan(1500);
  });

  it("under what he says, where he goes with his line still over him: it stands long enough to be read, until the page turns", async () => {
    for (const [key, line] of [["a1_queen", "I'm broke."], ["a2_furnace", "Well done."]] as const) {
      const f = fought(key, { foeHp: 3 });
      f.press("play:");
      await f.until(() => f.model().saying !== undefined);
      expect(f.model().saying?.text).toBe(line);
      const read = await f.until(() => f.model().saying === undefined || f.model().shown === null);
      expect(f.model().shown, key).toBeNull();
      expect(read, key).toBeGreaterThan(1300);
    }
  });

  // Regression (a film, 2026-12-23): the cars after the one that felled him went on firing, his crane stood whole on the
  // line until they were done, and his wreck slid through it.
  it("with all he pulled when a carriage fells him, and no carriage after it is waited for", async () => {
    const f = fought("a1_hangman", { foeHp: 3 });
    for (const flatcar of [1, 2, 3]) {
      const lay = f.store.getSnapshot().legal.find((x) => (x.key as string).includes("lay:") && (x.key as string).endsWith(`@${flatcar}`));
      expect(lay, `nothing to lay on ${flatcar}`).toBeDefined();
      f.store.press(lay!.key as ActionKey);
      await f.until(() => !f.model().shell.busy);
    }
    f.press("endTurn:");
    await f.until(() => f.foes() < 2);
    expect(f.foes()).toBe(0);
    expect(await f.until(() => f.model().shown === null)).toBeLessThan(1500);
  });

  // Regression (a film, 2026-12-23): a click on the open page did nothing while he fell to a card.
  it("sooner for a click on the open page, whatever felled him; none is taken before, nor from what is there to press", async () => {
    const open = { closest: () => null };
    const f = fought("a1_hangman", { foeHp: 3 });
    expect(hurriesFall(f.model(), open)).toBe(false);
    f.press("play:");
    expect(hurriesFall(f.model(), open)).toBe(false);
    await f.until(() => standing(f) === 0);
    expect(hurriesFall(f.model(), { closest: () => ({}) })).toBe(false);
    expect(hurriesFall(f.model(), open)).toBe(true);
    f.store.skip();
    expect(await f.until(() => f.model().shown === null)).toBeLessThan(400);
  });
});

/** What a card that fells the boss of `key` plays, on a stage that has a fall go with its blow. */
function felledBy(key: FightKey): { readonly blow: Laid<Shape>; readonly page: number } {
  const { engine } = client;
  const start: Start = { foeHp: 3, threw: true };
  const s = { inner: startOf(key, start), seam: [] };
  const before = engine.observe(s);
  const r = engine.step(s, fought(key, start).store.getSnapshot().legal.find((x) => (x.key as string).startsWith("play:"))!.key as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const obs = engine.observe(r.state);
  const { cues } = layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, obs), panels: [] }, { engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0, going: GOING } }, "normal");
  const over = cues.find((c) => c.cue.t === "event" && c.cue.event.e === "encounterEnded")!;
  return { blow: cues.find((c) => c.beats.some((b) => b.beat === "hit"))!, page: over.at };
}

// Regression (films, 2026-12-24): felled, a boss stood whole again with his book in his hand under the number that had killed
// him, and only then left the rails: his fall waited for the blow to be over, and was drawn from the picture of him unhurt.
describe("the fall of a boss a card fells", () => {
  for (const key of ["a1_hangman", "a2_town"] as const)
    it(`begins out of the blow's own picture, with all that is his (${key})`, () => {
      const { blow } = felledBy(key);
      const goes = blow.beats.filter((b) => b.beat === "defeat");
      expect(goes.map((b) => b.who)).toEqual(key === "a1_hangman" ? ["e1", "e2"] : ["e1"]);
      for (const b of goes) expect(b.after).toBeLessThan(220);
      expect(FALLS[ART.foe(key === "a1_hangman" ? "hangman" : "company_town")]!.pose).toBe("hit");
    });

  // Regression (a film, 2026-12-24): the page turned to what the Company Town paid 40 ms before its boiler burst, and the
  // burst, the case closed and her whistle were one noise.
  it("has burst, and been heard to, before the page turns", () => {
    for (const key of ["a1_hangman", "a2_town"] as const) {
      const { blow, page } = felledBy(key);
      const begins = blow.at + blow.beats.find((b) => b.beat === "defeat")!.after!;
      const way = FALLS[ART.foe(key === "a1_hangman" ? "hangman" : "company_town")]!;
      const big = [...way.bursts!].sort((a, b) => b.r - a.r)[0]!;
      const heard = blow.falls![0]!.beats.flatMap((b) => (b.beat === "sound" && b.sound === "goes.bursts" ? [b.after] : []));
      expect(heard, key).toEqual([big.t]);
      expect(page - begins - big.t, key).toBeGreaterThanOrEqual(300);
    }
  });
});

describe("a fall's cuts", () => {
  // Regression (2026-12-23): the Hangman, his crane and the Company Town were painted anew, and would have come apart where the
  // old pictures had their stack, their hat and their houses.
  it("are places in the picture that is there: one of another shape is cut anew, by eye", () => {
    for (const way of [...Object.values(FALLS), ...Object.values(COMES), ...Object.values(RUNS)]) {
      const at = SIZES[`${way.art.replace("enemy/", "char.")}.${way.pose}`];
      expect(at, `${way.art} has no ${way.pose} picture`).toBeDefined();
      const [l, t, r, b] = at!.box;
      expect((r - l) / (b - t), `${way.art}'s ${way.pose} picture`).toBeCloseTo(way.shape, 2);
    }
  });
});

describe("the house the Company Town throws", () => {
  const box = boxFor({ w: 1728, h: 934 }, "desk", true);
  if (!box.ok) throw new Error("no box");
  /** The foes the stage draws, where the house on its way will stand, and what its plate's badge says. */
  const seen = (m: ReturnType<ReturnType<typeof fought>["model"]>) => {
    const scene = client.views.stage(m, box.box)!;
    const house = scene.scenery?.["house"] as string | undefined;
    return {
      foes: Object.fromEntries(scene.figures.filter((f) => f.art.startsWith("enemy/")).map((f) => [f.art.slice("enemy/".length), Math.round(f.feet.x)])),
      up: house === undefined ? null : Math.round((JSON.parse(house) as { readonly x: number }).x),
      engine: Math.round(scene.figures.find((f) => f.id === "engine")!.feet.x),
    };
  };
  const left = isPainted("company_town_two") ? "company_town_two" : "company_town";
  /** The still moment after a turn over, too: a press in it is none. */
  const still = (f: ReturnType<typeof fought>) => f.until(() => !f.model().shell.busy && !f.model().shell.inert);

  it("is on its way until the next turn's pass has run, stands where its shadow lay, and is gone as the train has run into it", async () => {
    // She has the health to go on after it: her deck gains no Block.
    const f = fought("a2_town", { foeHp: 284, hp: 200 });
    const before = seen(f.model());
    expect(before.up).toBeNull();
    f.press("play:");
    // The Town gathers itself first, whole.
    await f.until(() => f.model().view?.thrown != null);
    expect(f.model().view!.thrown).toEqual({ foe: null, up: true });
    expect(seen(f.model())).toEqual(before);
    await still(f);
    const thrown = seen(f.model());
    expect(thrown.foes).toEqual({ [left]: before.foes["company_town"] });
    expect(thrown.up).toBeLessThan(thrown.engine);
    expect(thrown.engine).toBe(before.engine);
    f.press("endTurn:");
    await f.until(() => f.model().view?.thrown?.up === false);
    const down = { ...thrown, up: null, foes: { ...thrown.foes, company_house: thrown.up } };
    expect(seen(f.model())).toEqual(down);
    await still(f);
    expect(seen(f.model())).toEqual(down);
    // The page counts what it is told, and it comes to what the engine has. The house has no health left as the train
    // meets it, so its plate falls, and goes with it.
    const health = f.model().view!.inner.hp;
    const house = () => f.model().view!.inner.encounter!.enemies.find((x) => (x.uid as number) === f.model().view!.thrown!.foe);
    expect(house()!.hp).toBe(50);
    f.press("endTurn:");
    await f.until(() => house()?.hp !== 50);
    expect(house()!.hp).toBe(0);
    await still(f);
    expect(house()).toBeUndefined();
    expect(seen(f.model()).foes).toEqual(thrown.foes);
    expect(f.model().view!.inner.hp).toBeLessThan(health - 40);
  });

  // Regression (the page looked at, 2026-12-24): UNDO said the card had shown her something she hadn't seen.
  it("goes back with the card that set it off: the page says beforehand that it comes, so nothing was shown her", async () => {
    const f = fought("a2_town", { foeHp: 284 });
    const before = seen(f.model());
    f.press("play:");
    await still(f);
    expect(seen(f.model()).up).not.toBeNull();
    expect(f.store.send({ kind: "undo" })).toBeNull();
    await still(f);
    expect(seen(f.model())).toEqual(before);
    expect(f.model().view!.thrown).toBeNull();
  });

  it("comes though the blow that set it off fells the Town, and the fight goes on until it is gone", async () => {
    const f = fought("a2_town", { foeHp: 3 });
    f.press("play:");
    await still(f);
    const thrown = seen(f.model());
    expect(thrown.foes).toEqual({});
    expect(thrown.up).not.toBeNull();
    f.press("endTurn:");
    await still(f);
    expect(seen(f.model()).foes).toEqual({ company_house: thrown.up });
    f.press("endTurn:");
    await still(f);
    expect(f.model().obs!.inner.screen.view).toBe("reward");
  });
});

describe("the Devil thrown from his horse", () => {
  // Regression (a film, 2026-12-23): the page stands on the fight as it was while a step plays, and nobody was on the ground for two seconds.
  it("is on the stage the moment his horse is gone, a step's end or not", async () => {
    const f = fought("a3_devil", { foeHp: 3 });
    const box = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!box.ok) throw new Error("no box");
    const drawn = (): readonly string[] => (client.views.stage(f.model(), box.box)?.figures ?? []).map((x) => x.art).filter((a) => a.startsWith("enemy/"));
    f.press("play:");
    await f.until(() => (f.model().view?.inner.encounter?.enemies ?? []).some((e) => (e.uid as number) > 1 && e.hp > 3));
    expect(f.model().shell.busy).toBe(true);
    expect(drawn()).toContain(ART.foe("devil_aboard"));
    await f.until(() => !f.model().shell.busy);
    expect(drawn()).toEqual([ART.foe("devil_aboard")]);
  });

  // Regression (films, 2026-12-24): the land took the horse back over him at its own pace, so at Fast he got up behind it.
  it("gets up with the horse out of his way at every speed: it bolts ahead by the clock that raises him", () => {
    const [horse, thrown] = [FALLS[ART.foe("devil")]!.parts.find((p) => p.name === "horse")!, COMES[ART.foe("devil_aboard")]!];
    // He is thrown 250 ms after it rears.
    const up = 250 + thrown.parts.find((p) => p.name === "stands")!.from!;
    expect(horse.left).toBeUndefined();
    expect(valueAt(horse.x!, up)).toBeLessThan(-1.2);
    expect(valueAt(horse.x!, FALLS[ART.foe("devil")]!.stands!)).toBeLessThan(-4);
  });
});

describe("words go with who said them", () => {
  it("the Devil's last ones with his fall", async () => {
    const f = fought("a3_devil", { foeHp: 3 });
    f.press("play:");
    await f.until(() => !f.model().shell.busy);
    const { inner } = f.model().obs!;
    if (inner.screen.view !== "encounter") throw new Error("he is not on foot");
    expect(inner.screen.enemies.map((e) => String(e.enemy))).toEqual(["devil_aboard"]);
    expect(f.model().saying).toBeUndefined();
  });

  it("a boss's with him, whoever comes after; one of the herd's with the last foe she spoke of", () => {
    const [rider, man] = [{ uid: 1, name: "The Devil" }, { uid: 2, name: "The Devil" }];
    expect(openingStands(fightId("a3_devil") as string, [rider], new Set([1]))).toBe(true);
    expect(openingStands(fightId("a3_devil") as string, [rider], new Set([man.uid]))).toBe(false);
    const dogs = [{ uid: 1, name: "Heeler" }, { uid: 2, name: "Heeler" }];
    expect(openingStands(fightId("a1_heelers") as string, dogs, new Set([2]))).toBe(true);
    expect(openingStands(fightId("a1_heelers") as string, dogs, new Set([3]))).toBe(false);
  });
});

describe("a boss on his way", () => {
  const figure = (id: string, x: number): StageFigure => ({ id, art: ART.foe("hangman"), feet: { x, y: 400 }, height: 200, comes: 4000 - SETTLES_MS }) as unknown as StageFigure;

  // Regression (filmed, 2026-12-23): the fight's page drew its scene anew while he stood beside her, and he drove up from behind a second time.
  it("comes once, however often the scene is drawn while he is said to come", () => {
    const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
    const he = figure("e1", 900);
    const off = (clock: number): number => a.carry(STANDS, clock).dx;
    a.place("train", [he], VIEW, 1000, true);
    expect(off(1000)).toBeGreaterThan(500);
    // What is his comes a moment after him: it is the same coming.
    a.place("train", [figure("e1", 800), figure("e2", 1200)], VIEW, 1400, true);
    expect([a.comes("e2" as FigureId, 1400), off(4990) < 5, off(5000)]).toEqual([true, true, 0]);
    a.place("train", [figure("e1", 800), figure("e2", 1200)], VIEW, 5900, true);
    expect([a.comes("e1" as FigureId, 5900), off(5900)]).toEqual([false, 0]);
  });

  it("is there when the stage says so, however slow the frames are", () => {
    // Regression (a player's look, 2026-12-24): with frames slower than 100 ms his plate stood over the empty line for a second and a half.
    const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
    a.place("train", [figure("e1", 900)], VIEW, 0, true);
    const travel = new Travel();
    for (let t = 0; t < 4000; t += 250) travel.step(100, 200, a.step(travel.clock, 100, 250));
    expect([travel.clock, a.carry(STANDS, travel.clock).dx]).toEqual([4000, 0]);
    // After it, the land goes on as it does.
    expect(a.step(travel.clock, 100, 250)).toBe(100);
  });

  it("is all past the page's edge until he comes, whatever of him stands before his feet", () => {
    // Regression (a player's look, 2026-12-24): the tip of the Riverboat Queen's rake lay at the edge for 3.5 s.
    for (const kind of ["riverboat_queen", "hangman", "company_town"] as const) {
      const f = { ...figure("e1", 1200), art: ART.foe(kind), height: 300, faces: "left" } as StageFigure;
      const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
      a.place("boat", [f], VIEW, 0, true);
      expect(f.feet.x + a.carry(STANDS, 1000).dx - reachOf(f.art, "left").left * f.height * aspectOf(f.art), kind).toBeGreaterThan(VIEW.right);
    }
  });

  it("is there within a fifth of a second of a press, without a jump", () => {
    const a = new Arrival({ soot: Texture.EMPTY } as unknown as SmokeAtlas);
    a.place("train", [figure("e1", 900)], VIEW, 0, true);
    const far = a.carry(STANDS, 1500).dx;
    a.place(null, [{ ...figure("e1", 900), comes: undefined } as unknown as StageFigure], VIEW, 1500, true);
    expect(a.carry(STANDS, 1500).dx).toBeCloseTo(far);
    expect(a.carry(STANDS, 1700).dx).toBe(0);
  });

  /** The scenery of a fight whose foe `kind` is on his way, and how far off his place he is drawn; `flatcars` of hers, bare. */
  function brought(kind: string, how: string, flatcars: number) {
    vi.stubGlobal("HTMLCanvasElement", FakeCanvas);
    vi.stubGlobal("document", { createElement: () => new FakeCanvas() });
    vi.stubGlobal("Path2D", FakePath);
    vi.stubGlobal("Image", class {});
    const scenery = makeScenery({ art: NO_PICTURES, tokens: {} } as unknown as SceneryDeps);
    const hers = [["engine", ART.engine] as const, ...Array.from({ length: flatcars }, (_, i) => [FIG.car(i + 1), ART.empty] as const)];
    const figures = [...hers.map(([id, art], i) => ({ ...figure(id, 200 + 150 * i), art, comes: undefined }) as unknown as StageFigure), { ...figure("e1", 900), art: ART.foe(kind) } as StageFigure];
    const scene = { figures, scenery: { page: "fight", act: 1, rail: 351, engine: 700, flatcars, heat: 0, fight: 1, comes: how, ...(how === "casts" ? { copies: JSON.stringify({ who: "e1", cards: {} }) } : {}) } } as unknown as StageScene;
    const where = (id: FigureId) => {
      const f = figures.find((x) => x.id === id);
      return f === undefined ? null : { x: f.feet.x, y: f.feet.y, height: f.height };
    };
    return {
      scenery,
      place: (t: number, s: StageScene = scene): void => void scenery.place(s, VIEW, { t, moving: true }),
      frame: (t: number, dt = 16): void => scenery.frame({ now: t, t, dt, level: "full", moving: true, where } as unknown as SceneryFrame),
      off: (): number => scenery.carry("e1" as FigureId)!.dx,
    };
  }

  // Regression (a stranger's film, 2026-12-24): where a frame takes longer than the 100 ms the ride's clock goes on by at
  // most, he came by that clock and his signs, his health and his line by the stage's: they stood there a second before him.
  it("stands there as his signs come, however long a frame takes", () => {
    const { place, frame, off } = brought("hangman", "train", 0);
    place(0);
    const seen: number[] = [];
    for (let t = 716; t <= 4216; t += 700) {
      frame(t, 100);
      seen.push(off());
    }
    expect(seen[0]).toBeGreaterThan(1000);
    expect(seen.at(-1)).toBeLessThan(5);
  });

  // Regression (a stranger's look, 2026-12-24): the lamp let go of the moon's picture after the sprite that wore it, so every
  // page that left a fight's stage for another without one (START at `?start=slag`) stopped there.
  it("is taken down whole, before anything stood in it and after", () => {
    const { scenery, place, frame } = brought("hangman", "train", 2);
    expect(() => makeScenery({ art: NO_PICTURES, tokens: {} } as unknown as SceneryDeps).destroy()).not.toThrow();
    place(0);
    frame(16);
    expect(() => scenery.destroy()).not.toThrow();
  });

  // Regression (a film, 2026-12-24): opened by its address, the moon stood there as the map went, was gone as he spoke, and stood there again.
  it("comes up in the dark once, where it is the moon he stands in, on a page that went on to his fight at once", () => {
    vi.stubGlobal("HTMLCanvasElement", FakeCanvas);
    vi.stubGlobal("document", { createElement: () => new FakeCanvas() });
    vi.stubGlobal("Path2D", FakePath);
    vi.stubGlobal("Image", class {});
    const scenery = makeScenery({ art: { ...NO_PICTURES, picture: () => null }, tokens: {} } as unknown as SceneryDeps);
    const engine = { id: "engine", art: ART.engine, feet: { x: 200, y: 400 }, height: 200 } as unknown as StageFigure;
    const moon = (comes?: number) => JSON.stringify({ who: "e1", x: 900, y: 200, r: 150, feet: 300, h: 220, light: comes === undefined ? 0 : 2, ...(comes === undefined ? {} : { comes }) });
    const scene = (comes?: number) => ({ figures: [engine, { ...figure("e1", 900), art: ART.foe("devil_moon"), comes } as unknown as StageFigure], scenery: { page: "fight", act: 3, rail: 351, engine: 700, flatcars: 0, heat: 0, fight: 1, moon: moon(comes), ...(comes === undefined ? {} : { comes: "rises" }) } }) as unknown as StageScene;
    const where = (id: FigureId) => (id === "engine" ? { x: 200, y: 400, height: 200 } : { x: 900, y: 400, height: 200 });
    const frame = (t: number): void => scenery.frame({ now: t, t, dt: 100, level: "full", moving: true, where } as unknown as SceneryFrame);
    /** How much of her own colour the engine has: the land is as dark as the moon is low. */
    const lit = (): number => scenery.carry("engine" as FigureId)!.value!;
    scenery.place({ ...scene(), scenery: { page: "run", act: 3, rail: 351, engine: 700, flatcars: 0, heat: 0 } } as unknown as StageScene, VIEW, { t: 0, moving: true });
    frame(0);
    scenery.snap();
    scenery.place(scene(4000), VIEW, { t: 0, moving: true });
    const seen: number[] = [];
    for (let t = 100; t <= 4900; t += 300) {
      frame(t);
      seen.push(lit());
      // What is his comes to the scene after him, and as late as he stands there.
      scenery.place(scene(4000), VIEW, { t, moving: true });
    }
    expect(seen[0]).toBeLessThan(0.8);
    expect(seen.at(-1)).toBe(1);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });

  // Regression (a stranger's films, 2026-12-24): the scenery knew that the stage moves, and what time it was there, only
  // from a frame. A fight that was its first scene (a phone hides the train over the map; a slow page has none yet) had
  // the boss stand there, gone again at the page's next render and rolling in late, with all his wagons cast already;
  // and one that came after the map had hidden the stage took the time of the last frame before that, and had him there
  // with no coming at all.
  it("is on his way in the first picture of the fight, whatever was drawn before it", () => {
    for (const before of ["nothing", "a page the map hid since"] as const) {
      const b = brought("copy_works", "casts", 3);
      if (before !== "nothing") {
        b.place(0, { figures: [], scenery: { page: "title", act: 1, rail: 351, engine: 700, flatcars: 0, heat: 0, fight: 0 } } as unknown as StageScene);
        b.frame(16);
      }
      b.place(30_000);
      b.frame(30_016);
      expect(b.off(), before).toBeGreaterThan(500);
      // The page draws its scene again as he comes.
      b.place(30_400);
      let poured = 0;
      for (let t = 30_032; t < 34_000; t += 16) {
        b.frame(t);
        // Its arm is out behind it as long as one of its wagons is still to be cast.
        if (b.off() > 5 && b.scenery.carry("e1" as FigureId)!.pose === "cast") poured += 16;
      }
      // He sways about his place, no more.
      expect(Math.abs(b.off()), before).toBeLessThan(10);
      expect(poured, before).toBeGreaterThan(1000);
    }
  });
});

describe("a run lost", () => {
  it("is a train that comes to a stand before the last page opens", async () => {
    const f = fought("a1_hangman", { hp: 1 });
    for (let i = 0; i < 6 && f.model().obs!.inner.screen.view === "encounter"; i++) {
      f.press("endTurn:");
      if (f.model().obs!.inner.screen.view === "encounter") await f.until(() => !f.model().shell.busy);
    }
    expect(f.model().obs!.inner.screen).toMatchObject({ view: "over", result: "lost" });
    const box = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!box.ok) throw new Error("no box");
    // Regression (a film, 2026-12-23): her thin smoke came full again at the blow that killed her, until she was said to be lost.
    await f.until(() => f.model().view!.inner.hp <= 0);
    expect(client.views.stage(f.model(), box.box)?.scenery).toMatchObject({ out: 1 });
    await f.until(() => f.model().land !== undefined);
    expect(client.views.stage(f.model(), box.box)?.scenery).toMatchObject({ page: "fight", heat: 0, over: 1, out: 1 });
    const stood = await f.until(() => !f.model().shell.busy);
    expect(stood).toBeGreaterThanOrEqual(2000);
    expect(stood).toBeLessThan(2400);
  });

  it("stands within 1200 ms, stays there whatever is heard after, and runs again on another page", () => {
    const t = new Travel();
    for (let i = 0; i < 30; i++) t.step(16);
    t.dies(false);
    for (let ms = 0; ms < 1200; ms += 16) t.step(16);
    expect(t.pace).toBe(0);
    const { way } = t;
    t.whistle();
    t.car();
    for (let ms = 0; ms < 3000; ms += 16) t.step(16);
    expect(t.way).toBe(way);
    expect(t.breath).toBe(0);
    t.lives();
    t.step(16);
    expect(t.way).toBeGreaterThan(way);
  });
});

describe("the page a boss is paid on", () => {
  it("is come to a stand on as soon as after any fight, however far his wreck has yet to go", () => {
    const [plain, past] = [0, 900].map((least) => {
      const t = new Travel();
      for (let i = 0; i < 30; i++) t.step(16);
      const from = t.way;
      t.stand(true, false);
      t.pulls(least);
      let ms = 0;
      for (; ms < 4000 && t.pace !== 0; ms += 16) t.step(16);
      return { ms, way: t.way - from };
    });
    expect(plain!.way).toBeLessThan(900);
    expect(past!.way).toBeGreaterThanOrEqual(899);
    expect(past!.ms).toBe(plain!.ms);
  });

  // Regression (films, 2026-12-24): what he paid rolled in at Fast with his wreck still behind the last of it.
  it.each(["normal", "fast"] as const)("has his wreck's way behind it by the time what he paid rolls in, at %s", (speed) => {
    const within = GOES.after * speedFactor[speed];
    const t = new Travel();
    t.load(5);
    for (let i = 0; i < 30; i++) t.step(16);
    const from = t.way;
    t.stand(true, false);
    t.pulls(900, within);
    for (let ms = 0; ms < within; ms += 16) t.step(16);
    expect(t.way - from).toBeGreaterThan(890);
  });

  // Regression (a player's look, 2026-12-24): the walls of the house she had run into stood among the prizes. Only what
  // lay whole was reckoned, and behind a long train her hardest pull brings her some 1000 px, where the house needs 1700.
  it("has nothing on it of what fell, behind a train of any length, but the last of them, whom the dark keeps", () => {
    // The Devil's horse runs off by itself, and its fall wins no fight.
    expect([...Object.values(FALLS), ...Object.values(RUNS)].filter((w) => !isLeftBehind(w)).map((w) => w.art)).toEqual(["enemy/devil", "enemy/devil_aboard"]);
    for (const cars of [1, 5, 12])
      for (const needs of [400, 1000, 1700, 2600]) {
        const t = new Travel();
        t.load(cars);
        for (let i = 0; i < 30; i++) t.step(16);
        t.stand(true, false);
        t.pulls(needs);
        const [from, by] = [t.way, quickerBy(needs, t.toRest)];
        for (let ms = 0; ms < 4000 && t.pace !== 0; ms += 16) t.step(16);
        expect((t.way - from) * by, `${needs} px behind ${cars} carriages`).toBeGreaterThanOrEqual(needs - 1);
      }
  });
});

describe("a part of a fall", () => {
  it("is at each value of its track at its time, and stays at the last", () => {
    const track = [[100, 0], [200, 10, "in"], [300, 4, "out"]] as const;
    expect([0, 100, 150, 200, 300, 9000].map((t) => valueAt(track, t))).toEqual([0, 0, 2.5, 10, 4, 4]);
  });
});
