// The blow that ends a run: she goes down from it, whoever strikes it, and he stands over her on the last page however long
// the page stood still on the way there. Played on the stage's own director, by its own replayer, with a clock that leaps as
// a stalled page's does. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/last-stand.test.tsx

import { act, createElement, useLayoutEffect } from "react";
import type { BufferGeometry, ShaderMaterial, Vector2 } from "three";
import { Mesh, Vector3 } from "three";
import { describe, expect, it, vi } from "vitest";
import type { EncounterView, GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, FigureId, GameShape, MotionSetting, StageApi, StageScene } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { StageDriver } from "../../../../packages/shell/src/stage/driver.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { tableEnv } from "../../../../packages/shell/test/stage/fixture.ts";
import { game } from "../../content/index.ts";
import { act as step, fightOf } from "../../test/helpers/fight.ts";
import { whoseBody } from "../bodies.ts";
import client from "../index.tsx";
import { FightEnds, darkAt, lightOf } from "../last.tsx";
import type { Model, Shape } from "../shape.tsx";
import { DRAWN_SHARE, FIG, pageObs } from "../shape.tsx";
import { isFall } from "../skin/plays.ts";
import { vigil } from "../skin/theatre.tsx";
import { laidEnd } from "../stood.ts";
import { layoutFor } from "../table.tsx";
import { blankCanvas } from "./canvas.ts";

const DECK = ["kickflip", "kickflip", "ollie", "ollie", "ollie"];
const RIDE = "endTurn:ride";
const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return b.box;
};

/** For every kind of foe whose blow can be the last: a fight a turn away from it, with everybody there who stands beside him. */
function losing(): ReadonlyMap<string, GameState> {
  const out = new Map<string, GameState>();
  for (const key of Object.keys(game.content.cases)) {
    let s = fightOf(game, key, DECK, { hp: 900 });
    for (let turn = 0; turn < 4 && s.screen.screen === "encounter"; turn++) {
      const enc = s.screen.enc, hp = s.run.hp, { state } = step(game, s, RIDE);
      for (const left of state.screen.screen === "encounter" ? Array.from({ length: hp - state.run.hp }, (_, i) => i + 1) : []) {
        const near = structuredClone(s);
        near.run.hp = left;
        const by = endedBy(near);
        const kind = by === null ? undefined : enc.enemies.find((e) => (e.uid as number) === by)?.enemy;
        if (kind !== undefined && !out.has(kind as string)) out.set(kind as string, near);
      }
      s = state;
    }
  }
  return out;
}
/** Whose blow is the last in a fight a turn away from its end, by the page's own reckoning; null where she stands. */
function endedBy(s: GameState): number | null {
  const store = storeOf(s, "instant");
  store.press(RIDE);
  store.settleNow();
  return store.getSnapshot().model.stood?.by ?? null;
}
function storeOf(s: GameState, speed: "instant" | "normal" | "fast", clock = new ManualClock()): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: memoryStore(), replayer: createReplayer });
  store.setSettings({ speed });
  store.loadFixture(structuredClone(s) as Shape["state"]);
  store.settleNow();
  return store;
}

/** The fight and the page after it, as far as who stands on the stage goes, and the light on them. */
function Pages(props: { readonly box: DesignBox; readonly place: (scene: StageScene) => void }) {
  const { box, place } = props, m = useSnap().model as unknown as Model, o = pageObs(m), fights = o?.screen.view === "encounter", scene = client.views.stage(m, box, fights ? "fight" : "ending");
  useLayoutEffect(() => void (scene !== null && place(scene)));
  return o !== null && fights ? createElement(FightEnds, { ends: m.ends ?? null, layout: layoutFor(box, o.screen as EncounterView), falls: 0 }) : null;
}

type Played = { readonly store: Store<Shape>; readonly driver: StageDriver; run(ms: number, frame?: number): Promise<void> };
/** Her ride out of a fight she loses by it, on a page and its stage. */
async function rides(s: GameState, box: DesignBox, how: { readonly speed: "normal" | "fast"; readonly motion: MotionSetting }): Promise<Played> {
  const clock = new ManualClock(), store = storeOf(s, how.speed, clock), { replayer } = store, legs = (who: FigureId): boolean => whoseBody(driver.director.rigs.get(who)?.art ?? "") !== null, still = how.motion === "reduced";
  store.setSettings({ motion: how.motion });
  const driver: StageDriver = new StageDriver(clock, replayer, { ...tableEnv(client.stage), strikes: () => true, answers: () => true, gait: (who) => (legs(who) ? { stride: 90, jolt: 4 } : null), falls: (who) => (legs(who) ? [{ at: 320, hard: 1 }] : null) });
  const { director } = driver;
  // As the stage has it for a game that stands on more pages than the fight (cinema/stage.tsx).
  director.dips = (client.stage.pages ?? []).length === 0;
  replayer.subscribe((d) => driver.onCue(d));
  replayer.setReach((who, at) => director.reachMs(who, at));
  replayer.setGoing((who, go, kill) => director.goingMs(who, go, kill));
  replayer.setPlaced(() => director.placed(driver.time.now()));
  store.stageApi = { ready: async () => undefined, draw() {}, probe: () => { throw new Error("nobody asks"); }, drawnAt: (who) => {
    const at = director.whereIs(who, driver.time.now()), comes = director.comes(who);
    return at === null ? null : { x: at.x, y: at.y, w: at.height, strays: director.strays(who, driver.time.now()), thrown: director.thrown(who), ...(comes === null ? {} : { comes }) };
  } } satisfies StageApi;
  const place = (scene: StageScene): void => {
    director.travels = scene.travels ?? null;
    director.ground = scene.ground ?? null;
    driver.place(scene, still, replayer.progress() !== null);
  };
  await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Pages, { box, place })));
  const run = async (ms: number, frame = 40): Promise<void> => {
    for (let t = 0; t < ms; t += frame) await act(async () => {
      clock.advance(Math.min(frame, ms - t));
      director.prune(driver.time.now());
      director.present(driver.time.now());
    });
  };
  await run(2000, 200);
  await act(async () => void store.press(RIDE));
  return { store, driver, run };
}
const over = ({ store }: Played): boolean => pageObs(store.getSnapshot().model as unknown as Model)!.screen.view === "over";

/** When the blow falls that ends her, and when the page turns, ms after she rides. */
async function hours(p: Played): Promise<{ readonly blow: number; readonly turns: number }> {
  let blow = -1, t = 0;
  for (; !over(p); t += 40) {
    if (t > 20000) throw new Error("she stands");
    if (blow < 0 && (p.store.getSnapshot().model as unknown as Model).ends != null) blow = t;
    await p.run(40);
  }
  return { blow, turns: t };
}

/** Both on the last page: how far the stage has each from where the page has them, in their heights, how much of them is to be seen, and how dark it is where he stands. */
function stand({ store, driver }: Played, box: DesignBox) {
  const { her, him, part, l } = laidEnd(store.getSnapshot().model as unknown as Model, "lost", box), { director } = driver, t = driver.time.now();
  const drawn = (who: FigureId) => {
    const r = director.rigs.get(who)!;
    return { x: l.stage.x + r.slot.at(t) + r.side * (r.lunge.at(t) - r.knock.at(t)), seen: r.leaveAt === null ? r.alpha.at(t) : 0 };
  };
  const his = drawn(FIG.foe(him!.uid)), hers = drawn(director.rigs.has(FIG.last) ? FIG.last : FIG.hero);
  return {
    his: { off: Math.abs(his.x - him!.feet.x) / him!.height, seen: his.seen, dark: darkAt(lightOf({ her, him }, Number.POSITIVE_INFINITY), his.x, him!.feet.y - him!.height / 2), inside: his.x > part.x && his.x < part.x + part.w },
    hers: { off: Math.abs(hers.x - her.feet.x) / her.height, seen: hers.seen },
  };
}

const DESK = boxOf(1728, 934, "desk"), PHONE = boxOf(844, 390, "phone"), PLAIN = { speed: "normal", motion: "full" } as const;

/** What is wrong with how `kind` and she stand on the last page, or nothing. */
function wrong(kind: string, how: string, p: Played, box: DesignBox): readonly string[] {
  const { his, hers } = stand(p, box), at = `${kind}, ${how}: `;
  return [
    ...(his.off < 0.01 ? [] : [`${at}he is ${his.off.toFixed(2)} of his height from his place`]), ...(his.seen === 1 ? [] : [`${at}${his.seen} of him is seen`]),
    ...(his.dark < 0.25 ? [] : [`${at}he stands in the dark, ${his.dark.toFixed(2)}`]), ...(his.inside ? [] : [`${at}he is out of the picture`]),
    ...(hers.off < 0.12 ? [] : [`${at}she is ${hers.off.toFixed(2)} of her height from her place`]), ...(hers.seen === 1 ? [] : [`${at}${hers.seen} of her is seen`]),
  ];
}

describe("whoever ends a run", () => {
  const all = losing();
  it("is there whichever kind he is", () => expect(all.size).toBeGreaterThan(40));

  // Regression (filmed, 2026-12-24): the page stood still for half a second as the lost page opened, and Suet was not in his
  // last picture: a patch of light with nobody in it. The page had him where he was drawn last, on his way to her.
  it("stands over her in the light, however long the page stood still on the way there", async () => {
    const out: string[] = [];
    for (const [kind, s] of all) {
      const whole = await rides(s, DESK, PLAIN), { blow, turns } = await hours(whole);
      await whole.run(2000, 100);
      out.push(...wrong(kind, "no leap", whole, DESK));
      for (const leap of [500, 5000]) for (const at of [blow - 40, blow + 120, blow + 560, turns - 200]) {
        const p = await rides(s, DESK, PLAIN);
        await p.run(at);
        await p.run(leap, leap);
        await p.run(2000, 100);
        out.push(...wrong(kind, `${leap} ms at ${at} of ${turns}`, p, DESK));
      }
    }
    expect(out).toEqual([]);
  }, 120000);

  it.each([["on Fast", DESK, { speed: "fast", motion: "full" }], ["on a phone", PHONE, PLAIN], ["with motion off", DESK, { speed: "normal", motion: "reduced" }]] as const)("does so %s", async (_name, box, how) => {
    const out: string[] = [];
    for (const [kind, s] of all) {
      const whole = await rides(s, box, how), { turns } = await hours(whole), p = await rides(s, box, how);
      await p.run(Math.max(0, turns - 160));
      await p.run(500, 500);
      for (const [name, x] of [["no leap", whole], ["500 ms as the page turns", p]] as const) {
        await x.run(2000, 100);
        out.push(...wrong(kind, name, x, box));
      }
    }
    expect(out).toEqual([]);
  }, 60000);

  // Regression (the owner's watcher's film, 2026-12-24): Suet struck from so far off that he was halfway to her as the page
  // turned, and from one picture to the next he was twice as large, across the picture, and she gone from it for half a second.
  it.each([["desk", DESK], ["phone", PHONE]] as const)("is where he was in the picture the page opens on, and she too, and it comes nearer from there: on a %s", async (_name, box) => {
    const out: string[] = [];
    for (const [kind, s] of all) {
      const p = await rides(s, box, PLAIN), { director, time } = p.driver, model = (): Model => p.store.getSnapshot().model as unknown as Model;
      const both = (): readonly (readonly [FigureId, number, number])[] => [FIG.hero, ...(model().ends?.how === "lost" && model().ends!.by !== null ? [model().ends!.by!] : [])].map((who) => {
        const r = director.rigs.get(who), t = time.now();
        return [who, r === undefined || r.leaveAt !== null ? Number.NaN : (r.slot.at(t) + r.side * (r.lunge.at(t) - r.knock.at(t))) / r.height, r?.alpha.at(t) ?? 0] as const;
      });
      let was = both();
      for (; !over(p); await p.run(40)) was = both();
      const { shot, figures } = client.views.stage(model(), box, "ending")!, { her, him, part } = laidEnd(model(), "lost", box);
      if (shot!.over === undefined || shot!.over === 0) out.push(`${kind}: it is cut to`);
      if (figures[0]!.id !== FIG.hero) out.push(`${kind}: she is another figure there`);
      for (let t = 0; t < 1200; t += 40) {
        const now = both();
        for (const [i, [who, x, seen]] of now.entries()) if (!(Math.abs(x - was[i]![1]) < 0.4 && seen === 1)) out.push(`${kind}, ${t} ms: ${who} is ${(x - was[i]![1]).toFixed(2)} of a height off, ${seen} of them seen`);
        was = now;
        await p.run(40);
      }
      // And once it is there both are in it, she to the crown of her head; the hand she has flung out may lie at its edge.
      if (her.feet.x - 0.8 * her.height < part.x || her.feet.x > part.x + part.w) out.push(`${kind}: she is out of the picture`);
      if (him !== null && (him.feet.x < part.x || him.feet.x > part.x + part.w)) out.push(`${kind}: he is out of the picture`);
    }
    expect(out).toEqual([]);
  }, 60000);

  const spot = new Vector3();
  /** How high the crown of her head and her hips are on every picture from the blow until she lies, in her heights over her place, as the stage has her drawn; and by which fall she goes. */
  async function goesDown(s: GameState): Promise<{ readonly by: string; readonly held: readonly [head: number, hips: number]; readonly falls: readonly (readonly [head: number, hips: number])[] }> {
    // Her surfaces are painted on canvases nobody looks at here.
    vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
    const cast = vigil.makeCast("player");
    vi.unstubAllGlobals();
    const p = await rides(s, DESK, PLAIN), { director, time } = p.driver, r = director.rigs.get(FIG.hero)!, falls: (readonly [number, number])[] = [];
    let held: readonly [number, number] = [0, 0], by = "";
    while (!over(p)) {
      const t = time.now(), move = director.actAt(r, t), up = (cast.animate(t / 1000, 0, 0, move, director.toldOf(r, t)) ?? [0, 0])[1];
      cast.root.updateMatrixWorld(true);
      const high = (name: string): number => (cast.root.getObjectByName(name)!.getWorldPosition(spot).y + up) * DRAWN_SHARE, is = [high("crown"), (high("leg1") + high("leg-1")) / 2] as const;
      if (move !== null && isFall(move.name)) falls.push(is), (by = move.name);
      else held = is;
      await p.run(20, 20);
    }
    return { by, held, falls };
  }
  // Regression (the owner's watcher's film, 2026-12-24): after a bayonet, a rifle's butt or a jet of fire she came upright on her
  // board, unhurt and as if she jumped, and only then sank.
  it("has her go down from the pose his blow has her in: she never comes up again before she lies", async () => {
    const out: string[] = [], ways = new Set<string>();
    for (const [kind, s] of all) {
      const { by, held, falls } = await goesDown(s), most = [0, 1].map((i) => Math.max(...falls.map((f) => f[i]!)) - held[i]!), ends = falls.at(-1)!;
      ways.add(by);
      // A crate with all of a Greedygut behind it, and both the Prizefighter's fists, throw her up off her feet.
      if (by.endsWith("thrown")) expect(["brute", "prizefighter"], kind).toContain(kind);
      else if (Math.max(...most) > 0.03) out.push(`${kind}, ${by}: her head comes up by ${most[0]!.toFixed(2)} and her hips by ${most[1]!.toFixed(2)}`);
      if (ends[0] > held[0] - 0.4) out.push(`${kind}, ${by}: her head is ${ends[0].toFixed(2)} up as she lies`);
    }
    expect(out).toEqual([]);
    expect(ways.size).toBe(4);
  }, 120000);

  // Regression (the owner's watcher's film, 2026-12-24): the jet ended an arm's length short of her, where her chest would be if
  // the blow had not driven her back from her place, and nothing on her burnt.
  it("burns her with a fire where the blow has her, and goes on burning on her as she goes down", () => {
    vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() });
    const cast = vigil.makeCast("player"), shots = vigil.makeShots!(), flight = 70, held = 214, hips = new Vector3();
    vi.unstubAllGlobals();
    const sheet = shots.root.children.find((c): c is Mesh<BufferGeometry, ShaderMaterial> => c instanceof Mesh)!;
    for (let ms = 0; ms < 600; ms += 20) {
      const falls = ms < held ? null : { name: "falls/back", at: (ms - held) / 1036, began: held };
      cast.animate(1 + ms / 1000, 0, 0, falls as never, { struck: { ms, toward: -1, hard: 1, big: 1, flash: false }, walked: null } as never);
      // As the stage has it: to the chest of one who stands in her place.
      shots.draw([{ art: "enemy/cook", tall: 1, from: [6, 0.2], to: [0, 0.1], ms: ms + flight, flight, lasts: 700 }]);
      const ends = sheet.material.uniforms["to"]!.value as Vector2;
      hips.copy(cast.root.getObjectByName("leg1")!.getWorldPosition(spot)).add(cast.root.getObjectByName("leg-1")!.getWorldPosition(spot)).divideScalar(2);
      expect(sheet.visible).toBe(true);
      expect(Math.hypot(ends.x - hips.x, ends.y - hips.y), `${ms} ms after it is on her`).toBeLessThan(0.1);
    }
    // She is down by then, and it is down there with her.
    expect(hips.y).toBeLessThan(-0.2);
  });
});
