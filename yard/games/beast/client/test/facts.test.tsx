// The frames unit's tests: the scripted frames reach every moment they name, each through the client's engine; every
// save loads as the graphics loop loads it (written out as JSON and read back); the facts give the screen's every number
// as the state holds it; and synthesis 9 plays on the real module as the frames show it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { AIM_TAG, EXAMPLE_TAG, REST_TAG, SCENE_PAST_TAG, endingLost, endingWon, facts, frames, script } from "../facts.tsx";
import { INTRO } from "../intro.ts";
import type { BeastObs, BeastState, Model, Msg } from "../shape.tsx";
import { viewsOf } from "../views.tsx";
import { COMPOSED, HERO, SCENES_SHOWN, VALUE, composeTag, sceneTag, thingFigure } from "../shape.tsx";

const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
const scripts = new Map(variants.map((v) => [v, script(v)]));
const all = scripts.get(null)!.frames;

const byId = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};
const stateOf = (id: string): BeastState => byId(id).save as BeastState;
const obsOf = (id: string): BeastObs => engine.observe(stateOf(id));
type Fight = Extract<Observation["screen"], { view: "encounter" }>;
const fightOf = (id: string): Fight => {
  const s = obsOf(id).screen;
  if (s.view !== "encounter") throw new Error(`${id} is no fight`);
  return s;
};
const saved = all.filter((f) => f.save !== null);
const fightFrames = saved.filter((f) => (f.save as BeastState).inner.screen.screen === "encounter");
/** The pen's things of a frame, by board order. */
const thingsOf = (id: string) => obsOf(id).turn!.pen.things;

describe("the scripted frames", () => {
  it.each(variants.map((v) => [v ?? "the default"] as const))("reach every moment they name, under %s", (name) => {
    expect(scripts.get(name === "the default" ? null : name)!.missed).toEqual([]);
  });

  it("give each frame its own id", () => {
    const ids = all.map((f) => f.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it("give every fight of the pack a first turn, tagged with its id and its act", () => {
    for (const c of Object.values(game.content.cases)) {
      const f = all.find((x) => x.id === `encounter-${c.id}`);
      expect(f, c.id).toBeDefined();
      expect(f!.tags).toEqual(expect.arrayContaining(["page:fight", encounterTag(c.id), `act:${c.act}`]));
    }
  });

  it("tag each composed screen and each picture shown whole on exactly one frame", () => {
    for (const name of COMPOSED) expect(all.filter((f) => f.tags.includes(composeTag(name))).map((f) => f.id), name).toHaveLength(1);
    for (const name of SCENES_SHOWN) expect(all.filter((f) => f.tags.includes(sceneTag(name))).map((f) => f.id), name).toHaveLength(1);
  });

  it("open the run on its introduction, one frame a screen in order, over the opening fight", () => {
    const intro = all.filter((f) => f.tags.includes(INTRO_TAG));
    const n = introScreens(INTRO).length;
    expect(intro.map((f) => f.id)).toEqual(["intro", ...Array.from({ length: n - 1 }, (_, i) => `intro-${i + 2}`)]);
    intro.forEach((f, i) => expect(f.tags).toEqual(["page:fight", INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`, sceneTag(`intro-${i + 1}` as (typeof SCENES_SHOWN)[number])]));
    expect((intro[0]!.save as BeastState).inner.screen.screen).toBe("encounter");
  });

  // The resize sweep drags the first frame of each kind of page (packages/shell/gfx/resize.ts `screensOf`).
  it("draw first the plain page of each kind: the opening fight bare of the intro and the scene, the reward of a card, the plan bare", () => {
    expect(all.find((f) => f.tags.includes("page:fight"))?.id).toBe("fight");
    expect(all.find((f) => f.tags.includes("page:reward"))?.id).toBe("reward");
    expect(all.find((f) => f.tags.includes("page:run"))?.id).toBe("run-1a");
    for (const id of ["fight", "run-1a"]) expect(obsOf(id).run.map?.scenes, id).toBeUndefined();
  });

  it("load every save as the graphics loop does: written as JSON, read back, observed the same", () => {
    for (const v of variants)
      for (const f of scripts.get(v)!.frames) {
        if (f.save === null) continue;
        const back = JSON.parse(JSON.stringify(f.save)) as BeastState;
        expect(engine.observe(back), f.id).toEqual(engine.observe(f.save as BeastState));
        expect(engine.variantOf(back), f.id).toBe(v);
        engine.present(back);
        const over = back.inner.screen.screen === "over";
        expect(engine.legal(engine.observe(back)).length > 0, `${f.id} has a legal action unless the run is over`).toBe(!over);
      }
  });

  it("reach each page between fights, and both endings", () => {
    for (const id of ["reward", "reward-trophy", "trophy-taken", "stores", "shop", "read", "rest", "ending-won", "ending-lost"]) expect(all.some((f) => f.id === id), id).toBe(true);
    expect(obsOf("shop").screen.view).toBe("fence");
    expect(obsOf("read").screen.view).toBe("study");
    // The rest page over the plan he slept on, the ways on open (views.tsx `route` draws it only over the plan).
    expect(byId("rest").tags.filter((t) => !t.startsWith(`${REST_TAG}:`))).toEqual(["page:rest"]);
    expect(obsOf("rest").screen.view).toBe("board");
    expect(engine.legal(obsOf("rest")).filter((l) => l.action.t === "travel").length).toBeGreaterThan(1);
    expect(Number(byId("rest").tags.find((t) => t.startsWith(`${REST_TAG}:`))!.slice(REST_TAG.length + 1))).toBeGreaterThan(0);
    expect(engine.legal(obsOf("stores")).map((l) => l.action.t)).toEqual(expect.arrayContaining(["takeRelic", "leaveRelic"]));
    expect(engine.legal(obsOf("reward-trophy")).map((l) => l.action.t)).toContain("takeRelic");
    expect([obsOf("ending-won").screen, obsOf("ending-lost").screen].map((s) => s.view === "over" && s.result)).toEqual(["won", "lost"]);
  });

  // B5.14-scene-shown: a frame of each scene the run plays, on the step that comes to its row.
  it("draw every scene of the plan, each picture a frame, on the step that comes to its row", () => {
    for (const sc of game.content.map!.scenes!) {
      const f = all.filter((x) => x.save !== null && !x.tags.includes(INTRO_TAG) && (engine.observe(x.save as BeastState).run.map?.scenes ?? []).some((y) => y.id === sc.id));
      expect(f.length, sc.id).toBe(sc.panels.length);
      expect(f.map((x) => x.tags.find((t) => t.startsWith(`${SCENE_PAST_TAG}:`))), sc.id).toEqual(sc.panels.map((_, k) => `${SCENE_PAST_TAG}:${k}`));
    }
  });

  it("show each moment its name says", () => {
    // The plan from a stop past the middle room, the way taken behind it.
    const run = all.find((f) => f.tags.includes(composeTag("run")))!;
    const map = engine.observe(run.save as BeastState).run.map!;
    expect(map.stops.find((x) => x.id === map.at)!.row).toBeGreaterThanOrEqual(5);
    // A moth held behind the door, and the forecast up.
    expect(thingsOf("cells").some((t) => t.inside)).toBe(true);
    // A cell shut and staying: the moth caged beside the eyes.
    expect(fightOf("example-3").caged?.map((c) => c.name)).toEqual(["Hall Moth"]);
    // The burst: forecast, and the next turn with every thing loose at half its nerve.
    expect(obsOf("burst-forecast").turn!.pen.bursts).toBe(true);
    expect(byId("burst").tags).toContain(`${MOMENT_TAG}:endTurn:hold`);
    const scared = thingsOf("burst-forecast").find((t) => t.runs !== null)!;
    const after = thingsOf("burst-after");
    expect(after.some((t) => t.inside)).toBe(false);
    // Out at half its nerve since T7 r4 (LN156): the burst calms what it lets out, so it does not run straight back in.
    expect(after.find((t) => t.uid === scared.uid)!.fright).toBe(Math.floor(scared.nerve / 2));
    // S21 (LN43): the pen counts the fight's bursts, which the plate draws.
    expect([obsOf("burst-forecast").turn!.pen.burstsSoFar ?? 0, obsOf("burst-after").turn!.pen.burstsSoFar ?? 1]).toEqual([0, 1]);
    // The Hall Monitor: its intent shuts the door; at the next press the pen offers the shut alone.
    expect(fightOf("monitor-shuts").enemies.some((e) => e.intent?.parts.some((p) => p.part === "mech" && p.ev === "shut"))).toBe(true);
    expect(obsOf("monitor-shut").turn!.pen.forcedShut).toBe(true);
    expect(obsOf("monitor-shut").turn!.menu).toEqual(["shut"]);
    expect(obsOf("monitor-shut").turn!.pen.caughtAtPress).toBeGreaterThan(0);
    // The boss's room; and his count on after his first move.
    expect(fightOf("boss").enemies.map((e) => e.name)).toContain("The Counting Man");
    expect(fightOf("boss-2").enemies.find((e) => e.name === "The Counting Man")!.statuses.grit).toBeGreaterThan(0);
    // Hard's junk in the hand, which nothing plays.
    expect(obsOf("fight-hard").run.difficulty).toBe("hard");
    expect(fightOf("fight-hard").hand.some((h) => h.card === game.content.hardJunk)).toBe(true);
    const junk = fightOf("fight-hard").hand.filter((h) => h.card === game.content.hardJunk).map((h) => h.uid as number);
    expect(engine.legal(obsOf("fight-hard")).filter((l) => l.action.t === "play" && junk.includes(l.action.card))).toEqual([]);
    // Nine cards among three things.
    expect([fightOf("fight-hand-9").hand.length, fightOf("fight-hand-9").enemies.length]).toEqual([9, 3]);
  });
});

describe("synthesis 9, A Thousand Eyes on the real module, as the frames show it", () => {
  it("is tagged as the example on every frame of it", () => {
    for (const id of ["example-1", "example-1-scared", "example-1-laid", "example-2", "example-2-laid", "example-3", "example-3-laid", "example-4", "example-4-laid"]) expect(byId(id).tags, id).toContain(EXAMPLE_TAG);
  });

  // "Surprise! on the moth (6 of 8, with its own noise), two Surprise! on the eyes (their noise takes the moth to 8, its
  // nerve), Last to Leave (ten quiet bars, and a dare: the door shuts on one by the end of next turn, forfeit 7)".
  it("turn 1, three scares and Last to Leave: the moth at its nerve, ten bars, the dare open", () => {
    // The eyes: the moth's scare's noise, then two scares of 5 with their own noise of 1 each.
    const [eyes, moth] = thingsOf("example-1-scared");
    expect([eyes!.fright, moth!.fright, moth!.nerve]).toEqual([13, 8, 8]);
    const t = facts.truth(obsOf("example-1-scared"));
    expect([t[VALUE.bars], t[VALUE.dareBet(0)], t[VALUE.dareForfeit(0)]]).toEqual([10, 1, 7]);
  });

  // "Put Up Bars was played last, and its noise took the moth one past its nerve: it runs in at 9 of 8 and pushes with 7,
  // its strain and a point of panic. The pen holds it: 18 bars."
  it("turn 1, all six cards: the moth runs in at 9 of 8, pushing 7 against 18 bars, and the held door holds it", () => {
    const o = obsOf("example-1-laid");
    const moth = o.turn!.pen.things[1]!;
    expect([moth.fright, moth.panic, moth.push, o.turn!.pen.bars]).toEqual([9, 1, 7, 18]);
    expect(o.turn!.plans.hold!.held).toEqual([moth.uid]);
    expect(o.turn!.plans.hold!.bursts).toBe(false);
  });

  // "The eyes hit 10 into Block 5: health 65. The moth rattles one bar away: bars 17, and day one is chalked on the door.
  // ... The eyes take 1 for the moth in the pen: 15 of 29."
  it("turn 2 opens at health 65, bars 17, one day, the eyes at 15 of 29", () => {
    const o = obsOf("example-2");
    const [eyes] = o.turn!.pen.things;
    expect([o.run.hp, o.turn!.pen.bars, o.turn!.pen.days, eyes!.fright]).toEqual([65, 17, 1, 15]);
  });

  // "Surprise! on the eyes (21), Lean on It, Hello, Everybody! (25), Put Up Bars (bars 25, the eyes at 26). ... The door:
  // shut. The dare comes due this turn ... The moth is caught".
  it("turn 2 laid and the door set to shut: bars 25, the eyes at 26, the moth caught as a cell of one", () => {
    const o = obsOf("example-2-laid");
    expect([o.turn!.pen.bars, o.turn!.pen.things[0]!.fright, o.turn!.door]).toEqual([25, 26, "shut"]);
    expect(o.turn!.plans.shut!.caught).toEqual([o.turn!.pen.things[1]!.uid]);
  });

  // "Turn 3. The pen is empty, so nothing frightens the eyes: 26 of 29".
  it("turn 3 opens with a cell shut, the pen empty and the eyes at 26 of 29", () => {
    const o = obsOf("example-3");
    expect([o.turn!.pen.cells, o.turn!.pen.bars, o.turn!.pen.things.length, o.turn!.pen.things[0]!.fright, o.run.hp]).toEqual([1, 0, 1, 26, 65]);
  });

  // "Put Up Bars twice first ... Then Last to Leave ... Only then Surprise! on the eyes: 34 of 29. The door: shut. ... The
  // pen holds with 26, the door shuts, the room is clear".
  it("turn 4, the order is the turn: the eyes run in at 34 of 29 pushing 23 against 26 bars, and the shut clears the room", () => {
    const o = obsOf("example-4-laid");
    const eyes = o.turn!.pen.things[0]!;
    expect([eyes.fright, eyes.push, o.turn!.pen.bars]).toEqual([34, 23, 26]);
    expect(o.turn!.plans.shut!.clears).toBe(true);
    // "Won on turn 4 at 65 of 70".
    expect(obsOf("example-reward").run.hp).toBe(65);
    expect(engine.legal(obsOf("example-reward")).map((l) => l.action.t)).toContain("takeRelic");
  });
});

describe("the facts", () => {
  it("give a number for every field a fight's page draws: the plates, the piles, the pen, each thing, the dares, the hits", () => {
    expect(fightFrames.length).toBeGreaterThan(30);
    for (const f of fightFrames) {
      const o = engine.observe(f.save as BeastState);
      const t = facts.truth(o);
      const e = o.screen as Fight;
      const want: string[] = [valueField.hp(HERO), valueField.maxHp(HERO), valueField.block(HERO), VALUE.prize, VALUE.trophies, VALUE.deck, VALUE.draw, VALUE.discard, VALUE.played, VALUE.inCells];
      for (const x of e.enemies) want.push(valueField.hp(thingFigure(x.uid)), valueField.maxHp(thingFigure(x.uid)), valueField.block(thingFigure(x.uid)));
      const turn = o.turn;
      if (turn !== null) {
        want.push(VALUE.bars, VALUE.holds, VALUE.push, VALUE.pushAtPress, VALUE.days, VALUE.pot, VALUE.hype, VALUE.cells, VALUE.caught, VALUE.bursts, VALUE.hits, VALUE.hitsPast);
        for (const x of turn.pen.things) want.push(VALUE.fright(thingFigure(x.uid)), VALUE.nerve(thingFigure(x.uid)), VALUE.panic(thingFigure(x.uid)), VALUE.thingPush(thingFigure(x.uid)), VALUE.rattle(thingFigure(x.uid)));
        turn.dare.open.forEach((_, i) => want.push(VALUE.dareBet(i), VALUE.dareForfeit(i), VALUE.darePays(i)));
      }
      expect(want.filter((k) => typeof t[k] !== "number"), f.id).toEqual([]);
      // Every field it names is one the contract names (shape.tsx VALUE and the plate's).
      for (const k of Object.keys(t)) expect(k, f.id).toMatch(/^((hero|e\d+)\.(hp|maxHp|block)|(gold|relics|deck|left-behind|draw|discard|played|in-cells|bars|holds|push|push-at-press|days|pot|hype|cells|caught|bursts|hits|hits-past)|(fright|nerve|panic|push|rattle):e\d+|dare-(bet|forfeit|pays):\d+)$/);
    }
  });

  it("give the cards played this turn in played, and the discard pile without them", () => {
    // Turn 1 of the worked example after the three scares and Last to Leave: four cards out until the turn ends.
    const o = obsOf("example-1-scared");
    const e = fightOf("example-1-scared");
    const t = facts.truth(o);
    const out = o.turn!.played;
    expect(out.length).toBeGreaterThan(0);
    for (const uid of out) expect(e.discard.map((c) => c.uid as unknown as number)).toContain(uid);
    expect([t[VALUE.played], t[VALUE.discard]]).toEqual([out.length, e.discard.length - out.length]);
    // The turn ends: what was out goes to the discard pile, and nothing is out on the next turn's first frame.
    expect(obsOf("example-2").turn!.played).toEqual([]);
  });

  it("count what is in his cells this run: this fight's caught, then the block's once the fight is won", () => {
    // Turn 3: the moth caged in a cell of one. The reward: the eyes caught too, and the fight's cells in the block.
    expect(obsOf("example-1").inCells).toBe(0);
    expect(obsOf("example-3").inCells).toBe(1);
    expect(obsOf("example-reward").inCells).toBe(2);
    expect(facts.truth(obsOf("example-reward"))[VALUE.inCells]).toBe(2);
  });

  it("give the pen's numbers and the hits as the turn holds them", () => {
    const o = obsOf("example-1-laid");
    const t = facts.truth(o);
    const pen = o.turn!.pen;
    expect([t[VALUE.bars], t[VALUE.pushAtPress], t[VALUE.days]]).toEqual([pen.bars, pen.pushAtPress, pen.days]);
    expect([t[VALUE.hits], t[VALUE.hitsPast]]).toEqual([o.turn!.plans.hold!.hits.total, o.turn!.plans.hold!.hits.afterBlock]);
    const moth = pen.things[1]!;
    expect([t[VALUE.fright(thingFigure(moth.uid))], t[VALUE.panic(thingFigure(moth.uid))], t[VALUE.thingPush(thingFigure(moth.uid))]]).toEqual([9, 1, 7]);
  });

  it("say what the run bar shows on every page: health, prize money, trophies, the deck", () => {
    for (const id of ["reward", "run-2a", "shop", "trophy-taken", "ending-won"].filter((x) => all.some((f) => f.id === x))) {
      const o = obsOf(id);
      const t = facts.truth(o);
      expect([t[valueField.hp(HERO)], t[VALUE.prize], t[VALUE.trophies], t[VALUE.deck]], id).toEqual([o.run.hp, o.run.gold, o.run.relics.length, o.run.deck.length]);
    }
    expect(facts.truth(obsOf("trophy-taken"))[VALUE.trophies]).toBe(1);
  });

  it("state each figure of a fight: its statuses by their chips' glyphs, and its intent as the chips the page draws", () => {
    let hidden = 0;
    let rattles = 0;
    let lost = 0;
    let hits = 0;
    for (const f of fightFrames) {
      const o = engine.observe(f.save as BeastState);
      const e = o.screen as Fight;
      const held = facts.figures!(o);
      expect(held.map((x) => x.figure), f.id).toEqual([HERO, ...e.enemies.map((x) => thingFigure(x.uid))]);
      const inside = new Set((o.turn?.pen.things ?? []).filter((t) => t.inside).map((t) => t.uid));
      // A thing the press with the door in force catches shows the cage (the looker-rules, T7 r3).
      const caught = new Set(o.turn === null || o.turn === undefined ? [] : (o.turn.plans[o.turn.door]?.caught ?? []));
      for (const x of e.enemies) {
        const h = held.find((y) => y.figure === thingFigure(x.uid))!;
        if (caught.has(x.uid as unknown as number)) {
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["cage"]);
        } else if (x.intentHidden === true) {
          hidden++;
          expect(h.intent, f.id).toEqual({ unread: true, chips: [] });
        } else if (inside.has(x.uid)) {
          rattles++;
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["rattle"]);
        } else if (x.intent?.hesitate === true) {
          lost++;
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["lost"]);
        } else if (x.intent !== null) {
          const want = x.intent.parts.flatMap((p) => (p.part === "hit" ? [{ n: p.perHit, times: p.hits }] : []));
          expect(h.intent!.chips.filter((c) => c.glyph === "hit").map((c) => ({ n: c.n, times: c.times })), `${f.id} ${x.name}`).toEqual(want);
          hits += want.length;
        }
      }
    }
    expect([hidden, rattles, lost, hits].map((n) => n > 0), "a hidden intent, a held thing, a move lost and a blow").toEqual([true, true, true, true]);
    // The Counting Man's count is held under the classic Grit key and drawn as his count.
    const counting = fightOf("boss-2").enemies.find((e) => e.name === "The Counting Man")!;
    const boss = facts.figures!(obsOf("boss-2")).find((x) => x.figure === thingFigure(counting.uid))!;
    expect(boss.statuses).toMatchObject({ counted: counting.statuses.grit });
    expect("grit" in boss.statuses).toBe(false);
    expect(facts.figures!(obsOf("reward"))).toEqual([]);
  });

  it("name no pending choice on any frame: no card of the game opens one", () => {
    for (const f of saved) expect(facts.pending(engine.observe(f.save as BeastState)), f.id).toBeNull();
  });

  it("stage the Beast acting on the loose things by their kinds' names, on every frame the staging question reads", () => {
    const staged = all.filter((x) => x.tags.includes(STAGING_TAG));
    expect(staged.length).toBe(24);
    for (const f of staged) {
      expect(f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:play:`)), f.id).toBe(true);
      expect(f.tags.some((t) => t.startsWith(`${MOTION_TAG}:`)), f.id).toBe(true);
      const o = engine.observe(f.save as BeastState);
      const e = o.screen as Fight;
      expect(facts.staging!(o), f.id).toEqual({ actor: "the Beast", on: [...new Set(e.enemies.map((x) => game.content.enemies[x.enemy]!.name))], by: [] });
    }
    expect(facts.staging!(obsOf("reward"))).toBeNull();
    // A thing behind the door is not acted on.
    expect(facts.staging!(obsOf("example-2"))?.on).toEqual(["The Thing with a Thousand Eyes"]);
  });

  it("state the scenes the run plays now, each with its lines", () => {
    const o = obsOf("scene-a1-home");
    expect(facts.scenes!(o).map((x) => x.id)).toEqual(["a1-home"]);
    expect(facts.scenes!(o)[0]!.lines.length).toBeGreaterThan(0);
    expect(facts.scenes!(obsOf("fight"))).toEqual([]);
  });

  // Regression (the looker-screen, T7 r2, 2026-12-11): the first step after a row's scene replays from the observation
  // before it, which still holds the scene, and the scene's first picture flashed back over the fight for a second.
  it("draw a row's scene over the page only while the page shows the newest observation's scenes", () => {
    const over = viewsOf(null).over!;
    const withScene = obsOf("scene-a1-home");
    const without = obsOf("run-1a");
    const m = (obs: BeastObs, shown: BeastObs) => ({ obs, shown, view: null, legal: [], aim: null, rest: null, scene: 0, shell: {} }) as unknown as Model;
    expect(withScene.run.map?.scenes?.length).toBeGreaterThan(0);
    expect(over(m(withScene, withScene))).not.toBeNull();
    // The step on from the scene, replaying from the observation before it: no scene over the page.
    expect(over(m(without, withScene))).toBeNull();
    // A step that comes to a scene shows it once the page has reached it.
    expect(over(m(withScene, without))).toBeNull();
    expect(over(m(without, without))).toBeNull();
  });

  it("place a frame past its save as its tags say: a rest healed, pictures gone on from, a card picked up", () => {
    const sent = (tags: readonly string[]) => {
      const out: unknown[] = [];
      frames.place(tags, (x) => void out.push(x));
      return out;
    };
    expect(sent([`${REST_TAG}:21`])).toEqual([{ kind: "local", msg: { t: "rested", heal: 21 } satisfies Msg }]);
    expect(sent([`${SCENE_PAST_TAG}:2`])).toEqual([{ kind: "local", msg: { t: "scene" } }, { kind: "local", msg: { t: "scene" } }]);
    // The scene shown whole is the screens tool's tag, and moves nothing.
    expect(sent([sceneTag("intro-1")])).toEqual([]);
    const aim = byId("fight-aim").tags.find((t) => t.startsWith(`${AIM_TAG}:`))!;
    const uid = Number(aim.slice(AIM_TAG.length + 1));
    expect(fightOf("fight-aim").hand.find((h) => h.uid === uid)?.name).toBe("Surprise!");
    expect(sent([aim])).toEqual([{ kind: "local", msg: { t: "aim", card: uid } satisfies Msg }]);
  });

  // The endings stand by themselves too, for a run that does not reach one.
  it("reach either ending without the run: lost by ending every turn with nothing played, won in the Counting Man's room", () => {
    for (const v of variants) {
      const lost = endingLost(v).inner.screen;
      const won = endingWon(v).inner.screen;
      expect([lost.screen === "over" && lost.result, won.screen === "over" && won.result], v ?? "the default").toEqual(["lost", "won"]);
    }
  });

  it("hand every reader of the page the same frames", () => {
    expect(frames.scripted(null)).toBe(frames.scripted());
  });
});
