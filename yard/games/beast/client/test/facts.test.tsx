// The frames unit's tests: the scripted frames reach every moment they name, each through the client's engine; every
// save loads as the graphics loop loads it (written out as JSON and read back); the facts give the screen's every number
// as the state holds it; and synthesis 11 plays on the real module as the frames show it. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, MOTION_TAG, STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { FIGHT_KEYS } from "../../content/keys.ts";
import { BEHIND } from "../../mechanics/cage/foes/scp_1471.ts";
import { CAGE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { AIM_TAG, EXAMPLE_TAG, FALLEN_TAG, FRAME_TAKE_OUT, REMOVING_TAG, REST_TAG, SCENE_PAST_TAG, endingLost, endingWon, facts, frames, madeFor } from "../facts.tsx";
import { BOSSES_LATER, RUTH_HELD, ruthHeld } from "../acts.ts";
import { INTRO } from "../intro.ts";
import { seamAt, seamPictures } from "../seam.ts";
import { endingPagesOf } from "../views.tsx";
import type { BeastObs, BeastState, Msg } from "../shape.tsx";
import { COMPOSED, DECK_RAISED_TAG, DRAWER, FRAME, HERO, HISTORY_TAG, RAISED_TAG, SCENES_SHOWN, SEAM_TAG, VALUE, VIDEO_TAG, WHERE, composeTag, sceneTag, thingFigure } from "../shape.tsx";

const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
/** The frames as the page itself makes them and keeps them, so `frames.place` below makes none again. */
const scripts = new Map(variants.map((v) => [v, madeFor(v)]));
const all = scripts.get(null)!.frames;

const byId = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};
const stateOf = (id: string): BeastState => byId(id).save as BeastState;
/** What the page shows of a save, read once: many tests here ask every frame, and none changes one (2026-12-23). */
const looked = new WeakMap<BeastState, BeastObs>();
const look = (s: BeastState): BeastObs => {
  const o = looked.get(s) ?? engine.observe(s);
  looked.set(s, o);
  return o;
};
const obsOf = (id: string): BeastObs => look(stateOf(id));
type Fight = Extract<Observation["screen"], { view: "encounter" }>;
const fightOf = (id: string): Fight => {
  const s = obsOf(id).screen;
  if (s.view !== "encounter") throw new Error(`${id} is no fight`);
  return s;
};
const saved = all.filter((f) => f.save !== null);
const fightFrames = saved.filter((f) => (f.save as BeastState).screen.screen === "encounter");
/** A thing's statuses by their keys (the game's own, beside the chassis's). */
const statusesOf = (e: { readonly statuses: unknown }): Readonly<Record<string, number>> => e.statuses as Readonly<Record<string, number>>;
/** The cage's things of a frame, in board order. */
const thingsOf = (id: string) => obsOf(id).turn!.cage.things;
const cageOf = (id: string) => obsOf(id).turn!.cage;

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
    intro.forEach((f, i) => expect(f.tags).toEqual(expect.arrayContaining(["page:fight", INTRO_TAG, `${INTRO_SCREEN_TAG}:${i + 1}`, sceneTag(`intro-${i + 1}` as (typeof SCENES_SHOWN)[number])])));
    expect((intro[0]!.save as BeastState).screen.screen).toBe("encounter");
  });

  // The resize sweep drags the first frame of each kind of page (packages/shell/gfx/resize.ts `screensOf`).
  it("draw first the plain page of each kind: the opening fight bare of the intro, a reward of a card, the plan bare", () => {
    expect(all.find((f) => f.tags.includes("page:fight"))?.id).toBe("fight");
    expect(all.find((f) => f.tags.includes("page:reward"))?.id).toBe("reward");
    expect(all.find((f) => f.tags.includes("page:run"))?.id).toMatch(/^run-/);
    expect(obsOf("fight").run.map?.scenes).toBeUndefined();
  });

  it("load every save as the graphics loop does: written as JSON, read back, observed the same", () => {
    for (const v of variants)
      for (const f of scripts.get(v)!.frames) {
        if (f.save === null) continue;
        const back = JSON.parse(JSON.stringify(f.save)) as BeastState;
        const o = engine.observe(back), c = engine.counted!(back);
        expect(o, f.id).toEqual(look(f.save as BeastState));
        expect([facts.truth(c), facts.where!(c)], `${f.id}, by its counts alone`).toEqual([facts.truth(o), facts.where!(o)]);
        // The sponsors' frames play a deal of the game's; every other plays the variant asked for.
        expect(engine.variantOf(back), f.id).toEqual(/deal/.test(f.id) ? expect.stringMatching(/^deal-/) : v);
        engine.present(back);
        const over = back.screen.screen === "over";
        expect(engine.legal(o).length > 0, `${f.id} has a legal action unless the run is over`).toBe(!over);
      }
  });

  it("reach each page between fights, and both endings", () => {
    for (const id of ["reward", "opening", "reward-trophy", "trophy-taken", "stores", "shop", "study", "rest", "block-hundred", "ending-won", "ending-lost"]) expect(all.some((f) => f.id === id), id).toBe(true);
    expect(obsOf("opening").screen).toMatchObject({ view: "reward", opening: true });
    expect(obsOf("stores").screen).toMatchObject({ view: "reward", choice: { choice: "prizeRelic" } });
    expect(obsOf("reward-trophy").screen).toMatchObject({ view: "reward", choice: { choice: "eliteRelic" } });
    expect(obsOf("shop").screen.view).toBe("fence");
    expect(obsOf("study").screen.view).toBe("study");
    // The rest page over the plan he slept on, the ways on open (views.tsx `route` draws it only over the plan).
    expect(byId("rest").tags.filter((t) => !t.startsWith(`${REST_TAG}:`))).toEqual(["page:rest"]);
    expect(obsOf("rest").screen.view).toBe("board");
    expect(engine.legal(obsOf("rest")).some((l) => l.action.t === "travel")).toBe(true);
    expect(Number(byId("rest").tags.find((t) => t.startsWith(`${REST_TAG}:`))!.slice(REST_TAG.length + 1))).toBeGreaterThan(0);
    expect(engine.legal(obsOf("stores")).map((l) => l.action.t)).toEqual(expect.arrayContaining(["takeRelic", "leaveRelic"]));
    expect([obsOf("ending-won").screen, obsOf("ending-lost").screen].map((s) => s.view === "over" && s.result)).toEqual(["won", "lost"]);
    // A lost run that caged something has a frame of its own: its ending says the report on one page and what it locked
    // up on the next (views.tsx `endingPagesOf`; T7 r11), and the drawing loop counts the words of the first.
    const caged = obsOf("ending-lost-caged");
    expect([caged.screen.view === "over" && caged.screen.result, caged.inCells > 0]).toEqual(["lost", true]);
    expect(obsOf("ending-lost").inCells).toBe(0);
    // Act 1's close is the first picture of the seam into Act 2 (A4: three acts), not the won ending's.
    expect(byId(FRAME.seam12).tags).toContain(sceneTag("act1-close"));
    expect(byId("ending-won").tags).not.toContain(sceneTag("act1-close"));
    // A rest from a stop with one way on, drawn over the page the run went straight on to (slice.tsx `healedBefore`).
    const rested = all.find((f) => f.id === "rested");
    if (rested !== undefined) {
      expect(rested.tags.some((t) => t.startsWith(`${REST_TAG}:`))).toBe(true);
      expect(obsOf("rested").screen.view).not.toBe("board");
    }
  });

  // B5.14-scene-shown: a frame of each scene the run plays, each picture a frame, on the step that comes to its row.
  // A later act's first row's scenes play after its seam, in the seam's frames ("draw each seam ..." below holds them).
  it("draw every scene of the plan, each picture a frame, on the step that comes to its row", () => {
    const shown = all.flatMap((x) => (x.save === null || x.tags.includes(INTRO_TAG) || x.tags.includes(SEAM_TAG) ? [] : [{ ...x, scenes: look(x.save as BeastState).run.map?.scenes ?? [] }]));
    for (const sc of game.content.map!.scenes!.filter((x) => x.act === 1 || x.row > 0)) {
      const f = shown.filter((x) => x.scenes.some((y) => y.id === sc.id));
      expect(f.length, sc.id).toBe(sc.panels.length);
      expect(f.map((x) => x.tags.find((t) => t.startsWith(`${SCENE_PAST_TAG}:`))), sc.id).toEqual(sc.panels.map((_, k) => `${SCENE_PAST_TAG}:${k}`));
    }
  });

  it("show each moment of the cage its name says (synthesis 2.4 to 2.6)", () => {
    // A moth run in in the middle of the turn, the bars short of its push: both ends offered, holding for its price.
    const cells = cageOf("cells");
    expect(cells.things.filter((t) => t.inCage)).toHaveLength(1);
    expect([cells.door.press, cells.door.short > 0, cells.door.hold]).toEqual(["burst", true, cells.door.short * 2]);
    expect(obsOf("cells").turn!.ends.map((e) => e.payload)).toEqual(["press", "hold"]);
    // The run-in held at the Surprise! that runs it: before it, nothing is in the cage.
    expect(byId("run-in").tags.some((t) => t.startsWith(`${MOMENT_TAG}:play:`))).toBe(true);
    expect(cageOf("run-in").things.some((t) => t.inCage)).toBe(false);
    // Held: the press held where it hits him; the next turn with a cell of one shut and the moth down in it.
    expect(byId("held").tags).toContain(`${MOMENT_TAG}:endTurn:hold`);
    expect([cageOf("held-after").cells, fightOf("held-after").caged?.length]).toEqual([1, 1]);
    expect(obsOf("held-after").run.hp).toBe(obsOf("cells").run.hp - cells.door.hold! - obsOf("cells").turn!.ends.find((e) => e.payload === "hold")!.hits.afterBlock);
    // Shut: the bars cover the push, the press shuts the door free; the next turn the moth stays down in its cell.
    expect(cageOf("shut-ready").door.press).toBe("shut");
    expect(obsOf("shut-ready").turn!.ends.map((e) => e.payload)).toEqual(["press"]);
    expect(byId("shut").tags).toContain(`${MOMENT_TAG}:endTurn:press`);
    expect(fightOf("caged").caged?.map((c) => c.name)).toEqual(["Hall Moth"]);
    expect(cageOf("caged").bars).toBe(0);
    // A burst: forecast, held at the press, and the next turn with the moth loose at half its nerve and Cornered once.
    expect(cageOf("burst-forecast").door.press).toBe("burst");
    expect(byId("burst").tags).toContain(`${MOMENT_TAG}:endTurn:press`);
    const out = cageOf("burst-forecast").things.find((t) => t.inCage)!;
    const after = cageOf("burst-after").things.find((t) => t.uid === out.uid)!;
    expect([after.inCage, after.fright, after.out]).toEqual([false, Math.floor(out.nerve / 2), 1]);
    expect(statusesOf(fightOf("burst-after").enemies.find((e) => (e.uid as number) === out.uid)!)["cornered"]).toBeGreaterThan(0);
  });

  it("show the moments of the cards: a card back on top, a dare, Hype and this turn's Loud, the marks, the picks", () => {
    expect(fightOf("fight-choice").pending).toMatchObject({ choice: "topdeck" });
    expect(obsOf("fight-choice").turn).toBeNull();
    expect(obsOf("dare").turn!.dare.open).toHaveLength(1);
    // Both counts stand on the frame; how much of each is the cards' own numbers, which the probes tune.
    expect([cageOf("hype-noise").hype, cageOf("hype-noise").noise].map((n) => n !== null && n > 0)).toEqual([true, true]);
    expect(new Set(thingsOf("marks").flatMap((t) => t.marks.map((m) => m.id)))).toEqual(new Set(["spooked", "prize", "hiding"]));
    expect(fightOf("marks").enemies.some((e) => (statusesOf(e)["starstruck"] ?? 0) > 0)).toBe(true);
    // A pick is drawn while its card is held: the frame picks the card up.
    for (const [id, card, pick] of [
      ["pick-hundred", "A Hundred Days", "lockOne"],
      ["pick-last-one", "Last One In", "runNow"],
    ] as const) {
      const uid = Number(byId(id).tags.find((t) => t.startsWith(`${AIM_TAG}:`))!.slice(AIM_TAG.length + 1));
      expect(fightOf(id).hand.find((h) => (h.uid as number) === uid)?.name, id).toBe(card);
      expect(cageOf(id).picks[pick], id).not.toBeNull();
    }
    // His block between fights: A Hundred Days' cell, its days the hundred and the rows climbed since.
    const block = obsOf("block-hundred").block;
    expect(block.some((c) => c.hundred && c.days >= 100)).toBe(true);
  });

  it("show the rest of the room: a cut of the bars, the boss and his count, Hard's junk, the large hands, the fallen", () => {
    expect(fightOf("bars-cut").enemies.some((e) => e.intent?.parts.some((p) => p.part === "mech" && p.ev === "cut"))).toBe(true);
    expect(fightOf("boss").enemies.map((e) => e.name)).toContain("The Grey Man");
    expect(statusesOf(fightOf("boss-2").enemies.find((e) => e.name === "The Grey Man")!)["grit"]).toBeGreaterThan(0);
    expect(obsOf("fight-hard").run.difficulty).toBe("hard");
    const junk = fightOf("fight-hard").hand.filter((h) => h.card === game.content.hardJunk).map((h) => h.uid as number);
    expect(junk.length).toBeGreaterThan(0);
    expect(engine.legal(obsOf("fight-hard")).filter((l) => l.action.t === "play" && junk.includes(l.action.card as number))).toEqual([]);
    expect([fightOf("fight-hand-9").hand.length, fightOf("fight-hand-7").hand.length]).toEqual([9, 7]);
    expect(engine.legal(obsOf("fight-hand-9")).filter((l) => l.action.t === "play").length).toBeGreaterThan(9);
    const fallen = all.filter((f) => f.tags.includes(FALLEN_TAG));
    expect(fallen).toHaveLength(1);
    expect(obsOf(fallen[0]!.id).fallen.length).toBeGreaterThan(0);
    // A Thousand Eyes on its first turn, laid: something run into the cage beside the eyes.
    expect(byId("eyes-laid").tags).toContain(composeTag("eyes"));
    expect(cageOf("eyes-laid").things.some((t) => t.inCage)).toBe(true);
    // The plan from a stop past the middle room, the way taken behind it.
    const run = all.find((f) => f.tags.includes(composeTag("run")))!;
    const map = look(run.save as BeastState).run.map!;
    expect(map.stops.find((x) => x.id === map.at)!.row).toBeGreaterThanOrEqual(5);
  });
});

// Regression (T7 r11, 2026-12-15): round 10's tests held the document's numbers for each turn (health 65, 36 of 68, 28
// bars), and its script named each card of each turn. The probes tuned two of those cards beside the round (T5 r8,
// r9), the script lost its second Surprise!, and 8 tests of this file had no frame of the example to read at the
// stage's end. The frames are held here to the engine's own reading of each state, so a tuned number moves what they
// show and nothing else.
// G2 (the frames unit, 2026-12-17): the screen list's frames beyond Act 1, each made by the engine from a run (the later
// acts from their starts, acts.ts `atAct`): a boss's trophies and the step that ends the act, each act's pages, the
// front gate and Day One, a raised face, the deck, and the cover's past videos and book.
describe("the screen list's frames beyond Act 1", () => {
  const tagged = (prefix: string): string[] => all.flatMap((f) => f.tags.filter((t) => t.startsWith(`${prefix}:`)).map((t) => t.slice(prefix.length + 1)));
  const tagOf = (id: string, prefix: string): string => byId(id).tags.find((t) => t.startsWith(`${prefix}:`))!.slice(prefix.length + 1);
  const pageOf = (s: BeastState): string => ({ encounter: "page:fight", board: "page:run", reward: "page:reward", over: "page:ending" } as Record<string, string>)[s.screen.screen] ?? "page:service";

  it("offer one of three trophies from Act 1's boss room, or none, and the step after it ends the act", () => {
    const o = obsOf(FRAME.bossTrophies);
    expect(o.run.act).toBe(1);
    expect(o.screen).toMatchObject({ view: "reward", choice: { choice: "bossRelic" } });
    const kinds = engine.legal(o).map((l) => l.action.t);
    expect(kinds.filter((k) => k === "takeRelic")).toHaveLength(3);
    expect(kinds).toContain("leaveRelic");
    expect(obsOf(FRAME.seam12).run.act).toBe(2);
  });

  // B5.14-scene-shown at the seams: an act's closing and the next act's opening, one frame a picture, then the scenes of
  // the row the step came to, each frame placed with the seam kept (`seam`) and k pictures gone on from.
  it("draw each seam on the step that ends its act, a picture a frame, and state it as a scene playing now", () => {
    for (const [id, ended] of [
      [FRAME.seam12, 1],
      [FRAME.seam23, 2],
    ] as const) {
      const family = all.filter((f) => f.id === id || f.id.startsWith(`${id}-`));
      const o = obsOf(id);
      const seam = seamAt(o);
      const pictures = seamPictures(seam).length + (o.run.map?.scenes ?? []).reduce((n, x) => n + x.panels.length, 0);
      expect([seam?.ended, seam?.began, o.run.day], id).toEqual([ended, ended + 1, 1]);
      expect(seamPictures(seam).length, id).toBeGreaterThan(0);
      expect(family.map((f) => f.tags.filter((t) => t === SEAM_TAG || t.startsWith(`${SCENE_PAST_TAG}:`))), id).toEqual(Array.from({ length: pictures }, (_, k) => [SEAM_TAG, `${SCENE_PAST_TAG}:${k}`]));
      expect(facts.scenes!(o)[0], id).toEqual({ id: `seam:${ended}-${ended + 1}`, lines: seamPictures(seam).flatMap((p) => p.lines.map((l) => l.text)) });
    }
  });

  // Regression (the frames unit, G2 r1, 2026-12-17): the front gate entered from Act 3's first day stated its seam on the
  // gate, Day One and the end card, none of which draws it, so screen.scene-shown read three pages that play a scene and
  // draw none. A seam is stated where a frame draws it, and nowhere else.
  it("state a seam only on a frame that keeps it on the page", () => {
    const stated = saved.filter((f) => facts.scenes!(look(f.save as BeastState)).some((x) => x.id.startsWith("seam:")));
    expect(stated.length).toBeGreaterThan(0);
    for (const f of stated) expect(f.tags, f.id).toContain(SEAM_TAG);
  });

  // Regression (the frames unit, G2 r1, 2026-12-17): the gate's fight was entered on the state the plan of Act 3 was
  // framed on, and the frame drew the gate's fight under page:run. Each frame's save is the page its tag names.
  it("keep each save as it was framed: its page tag is its state's page", () => {
    for (const v of variants) for (const f of scripts.get(v)!.frames) if (f.save !== null && f.tags.some((t) => t.startsWith("page:") && t !== "page:rest")) expect(f.tags, `${v} ${f.id}`).toContain(pageOf(f.save as BeastState));
  });

  it("walk Act 2: its plan with no seam over it, the Shop, a Rest room while Ruth is held, and the Director's room", () => {
    const plan = obsOf(FRAME.runAct2);
    expect([plan.run.act, plan.screen.view, seamAt(plan)]).toEqual([2, "board", null]);
    expect([obsOf(FRAME.shopAct2).run.act, obsOf(FRAME.shopAct2).screen.view]).toEqual([2, "fence"]);
    const held = obsOf(FRAME.studyHeld);
    expect([held.run.act, held.screen.view, ruthHeld(held), held.run.flags.includes(RUTH_HELD)]).toEqual([2, "study", true, true]);
    const director = fightOf(`encounter-${BOSSES_LATER.cases.director}`);
    expect(director.enemies.map((e) => e.enemy)).toContain(BOSSES_LATER.enemies.director);
    expect(byId(`encounter-${BOSSES_LATER.cases.director}`).tags).toEqual(expect.arrayContaining([encounterTag(BOSSES_LATER.cases.director), "act:2"]));
  });

  // A4 r3 (2026-12-21, LN696): the gate's fight opens on the Doorman alone; the two walked past wait in line behind him.
  it("walk Act 3 to the front gate, fight the Doorman with the two things walked past first behind his doors, and end on Day One and the end card", () => {
    const plan = obsOf(FRAME.runAct3);
    expect([plan.run.act, plan.screen.view, seamAt(plan)]).toEqual([3, "board", null]);
    const gate = fightOf(FRAME.gate);
    expect(gate.enemies.map((e) => e.enemy)).toEqual([BOSSES_LATER.enemies.doorman]);
    expect(((stateOf(FRAME.gate).screen as { enc: { mech: Record<string, { waiting?: string[] }> } }).enc.mech[CAGE]!.waiting ?? []).length).toBe(4);
    const won = obsOf(FRAME.dayOne);
    expect(won.screen.view === "over" && won.screen.result).toBe("won");
    expect(won.screen.view === "over" ? won.screen.ending.length : 0).toBeGreaterThan(0);
    // The end card is the ending's last page (views.tsx `endingPagesOf`), after Day One's.
    const pages = endingPagesOf(won);
    expect([tagOf(FRAME.dayOne, SCENE_PAST_TAG), tagOf(FRAME.endCard, SCENE_PAST_TAG)]).toEqual(["0", String(pages.length - 1)]);
    expect([pages[0]!.card, pages.at(-1)!.card]).toEqual([undefined, true]);
    expect(stateOf(FRAME.endCard)).toEqual(stateOf(FRAME.dayOne));
  });

  it("open a raised face on a hand card and on an offered card, and the deck from the plan with its toggle off and on", () => {
    const hand = Number(tagOf(FRAME.handRaised, RAISED_TAG));
    expect(fightOf(FRAME.handRaised).hand.find((h) => (h.uid as number) === hand)?.upgrade).not.toBeNull();
    expect(tagOf(FRAME.rewardRaised, RAISED_TAG)).toBe("1000");
    expect(obsOf(FRAME.rewardRaised).screen).toMatchObject({ view: "reward", choice: { choice: "card" } });
    expect(tagged(RAISED_TAG).sort()).toEqual([String(hand), "1000"].sort());
    for (const id of [FRAME.deckRun, FRAME.deckRaised]) expect([obsOf(id).screen.view, tagOf(id, "drawer")], id).toEqual(["board", DRAWER.deck]);
    expect(all.filter((f) => f.tags.includes(DECK_RAISED_TAG)).map((f) => f.id)).toEqual([FRAME.deckRaised]);
  });

  it("open the cover's past videos, one of them, and the Site's book on the history of the frames' own finished runs", () => {
    const { history } = scripts.get(null)!;
    for (const id of [FRAME.videos, FRAME.video, FRAME.book]) expect([byId(id).save, byId(id).tags.includes(HISTORY_TAG)], id).toEqual([null, true]);
    expect([tagOf(FRAME.videos, "drawer"), tagOf(FRAME.video, "drawer"), tagOf(FRAME.book, "drawer")]).toEqual([DRAWER.videos, DRAWER.videos, DRAWER.book]);
    // Lost, lost with things caged, the gate won from Act 3's start, and the three acts walked to the gate: the last is opened.
    expect(history.videos.map((v) => v.result)).toEqual(["lost", "lost", "won", "won"]);
    expect(tagOf(FRAME.video, VIDEO_TAG)).toBe(String(history.videos.length - 1));
    expect(history.videos.at(-1)!.plans.map((p) => p.act)).toEqual([1, 2, 3]);
    expect(history.book.length).toBeGreaterThan(0);
  });

  it("place a G2 frame past its save as its tags say: the seam kept before its pictures, the deck's toggle, a history, a video", () => {
    const sent = (tags: readonly string[]) => {
      const out: unknown[] = [];
      frames.place(tags, (x) => void out.push(x));
      return out;
    };
    const local = (msg: Msg) => ({ kind: "local", msg });
    expect(sent([SEAM_TAG, `${SCENE_PAST_TAG}:1`])).toEqual([local({ t: "seamAt" }), local({ t: "scene" })]);
    expect(sent([DECK_RAISED_TAG])).toEqual([local({ t: "raised" })]);
    frames.scripted();
    expect(sent([HISTORY_TAG, `${VIDEO_TAG}:3`])).toEqual([local({ t: "history", history: scripts.get(null)!.history }), local({ t: "video", n: 3 })]);
  });
});

describe("synthesis 11's room and deck on the real module, as the frames show it", () => {
  const ids = ["example-1", "example-1-in", "example-1-laid", "example-2", "example-2-laid", "example-3", "example-3-laid"];
  const starter = game.content.starterDeck.length;

  it("is tagged as the example on every frame of it, each in the Counting Man's room with the starter and four finds", () => {
    for (const id of ids) {
      expect(byId(id).tags, id).toContain(EXAMPLE_TAG);
      expect(byId(id).tags.filter((t) => t.startsWith("case:")), id).toEqual(byId("example-1").tags.filter((t) => t.startsWith("case:")));
      expect(Object.keys(stateOf(id).run.deck).length, id).toBe(starter + 4);
    }
    expect(thingsOf("example-1")).toHaveLength(4);
    expect(thingsOf("example-1").every((x) => !x.inCage && x.fright === 0)).toBe(true);
    expect(fightOf("example-1").hand).toHaveLength(5);
  });

  it("shows the first thing run in as it stands in the open cage: at its nerve or past it, its push on the door", () => {
    const c = cageOf("example-1-in");
    const inside = c.things.filter((x) => x.inCage);
    expect(inside.length).toBeGreaterThan(0);
    // The moths fly in right behind it, with whatever Fright they have (2026-12-22).
    expect(inside.some((x) => x.fright >= x.nerve)).toBe(true);
    for (const x of inside) expect(x.panic, `thing ${x.uid}`).toBe(Math.max(0, x.fright - x.nerve));
    expect([c.door.heads, c.push, c.door.short]).toEqual([inside.length, inside.reduce((n, x) => n + x.push, 0), Math.max(0, inside.reduce((n, x) => n + x.push, 0) - c.bars)]);
    // The door says what the press would do, and a hold is priced only on a short cage.
    expect(c.door.press).toBe(c.door.short > 0 ? "burst" : "shut");
    if (c.door.short === 0) expect(c.door.hold).toBeNull();
  });

  it("opens each turn on what the turn before it left: the health its end took, the things its door shut in", () => {
    for (const n of [1, 2, 3]) {
      const next = all.find((f) => f.id === `example-${n + 1}`);
      if (next === undefined) continue;
      const laid = obsOf(`example-${n}-laid`);
      const after = obsOf(`example-${n + 1}`);
      // The end the script pressed is one of the ends the laid frame offers, at the price and the hits it shows.
      const lost = laid.run.hp - after.run.hp;
      expect(laid.turn!.ends.filter((e) => !e.hits.unknown).map((e) => e.takes + e.hits.afterBlock), `turn ${n}`).toContain(lost);
      expect(after.turn!.played, `turn ${n + 1}`).toEqual([]);
      expect(after.turn!.cage.caged, `turn ${n + 1}`).toBeGreaterThanOrEqual(laid.turn!.cage.caged);
    }
  });
});

describe("the facts", () => {
  /** The fields a fight's page draws from the contract (shape.tsx VALUE and the plates'), as the observation holds them. */
  const wanted = (o: BeastObs): string[] => {
    const e = o.screen as Fight;
    const want: string[] = [valueField.hp(HERO), valueField.maxHp(HERO), valueField.block(HERO), VALUE.prize, VALUE.trophies, VALUE.deck, VALUE.draw, VALUE.exhausted, VALUE.inCells];
    for (const x of e.enemies) want.push(valueField.hp(thingFigure(x.uid as number)), valueField.maxHp(thingFigure(x.uid as number)), valueField.block(thingFigure(x.uid as number)));
    const turn = o.turn;
    if (turn !== null) {
      want.push(VALUE.discard, VALUE.played, VALUE.bars, VALUE.push, VALUE.short, VALUE.cells, VALUE.caught, VALUE.chalk);
      if (turn.cage.hype !== null) want.push(VALUE.hype);
      if (turn.cage.noise !== null) want.push(VALUE.noise);
      for (const x of turn.cage.things) {
        want.push(...[VALUE.fright, VALUE.nerve, VALUE.thingPush, VALUE.out].map((f) => f(thingFigure(x.uid))));
      }
      for (const end of turn.ends) want.push(VALUE.costs(end.payload), VALUE.lets(end.payload));
      turn.dare.open.forEach((_, i) => want.push(VALUE.dareBet(i), VALUE.dareForfeit(i), VALUE.darePays(i)));
    }
    return want;
  };

  it("give a number for every field a fight's page draws: the plates, the piles, the cage, each thing, the ends, the dares, the hits", () => {
    expect(fightFrames.length).toBeGreaterThan(40);
    for (const f of fightFrames) {
      const o = look(f.save as BeastState);
      const t = facts.truth(o);
      expect(wanted(o).filter((k) => typeof t[k] !== "number"), f.id).toEqual([]);
      // Every field it names is one the contract names (shape.tsx VALUE and the plates').
      for (const k of Object.keys(t)) expect(k, f.id).toMatch(/^((hero|e\d+)\.(hp|maxHp|block)|(gold|relics|deck|left-behind|draw|discard|played|exhausted|box|next-hand|free|in-cells|bars|push|short|hype|noise|chalk|cells|caught|choice-left|cage-panic|next-draw|plays-left)|(fright|nerve|push|out):e\d+|(costs|lets|breaks|stays):(press|hold)|dare-(bet|forfeit|pays):\d+|cell-(heads|days|pays):\d+|pays(-most)?:\d+)$/);
    }
  });

  it("give the cage's numbers, and each end's price in health as the turn holds them", () => {
    const o = obsOf("cells");
    const t = facts.truth(o);
    const c = o.turn!.cage;
    expect([t[VALUE.bars], t[VALUE.push], t[VALUE.short]]).toEqual([c.bars, c.push, c.door.short]);
    const hold = o.turn!.ends.find((e) => e.payload === "hold")!;
    const pressed = o.turn!.ends.find((e) => e.payload === "press")!;
    expect([t[VALUE.costs("hold")], t[VALUE.costs("press")], t[VALUE.lets("press")]]).toEqual([hold.takes + hold.hits.afterBlock, pressed.hits.afterBlock, pressed.out.length]);
    const moth = c.things.find((x) => x.inCage)!;
    expect([t[VALUE.fright(thingFigure(moth.uid))], t[VALUE.thingPush(thingFigure(moth.uid))]]).toEqual([moth.fright, moth.push]);
    const dare = facts.truth(obsOf("dare"));
    expect([dare[VALUE.dareBet(0)], dare[VALUE.dareForfeit(0)]].every((n) => typeof n === "number" && n > 0)).toBe(true);
    expect([facts.truth(obsOf("hype-noise"))[VALUE.hype], facts.truth(obsOf("hype-noise"))[VALUE.noise]]).toEqual([cageOf("hype-noise").hype, cageOf("hype-noise").noise]);
  });

  it("give the cards played this turn in played, and the discard pile without them", () => {
    const o = obsOf("example-1-laid");
    const e = fightOf("example-1-laid");
    const t = facts.truth(o);
    const out = o.turn!.played;
    expect(out.length).toBeGreaterThan(0);
    expect([t[VALUE.played], t[VALUE.discard]]).toEqual([e.discard.filter((c) => out.includes(c.uid as number)).length, e.discard.length - e.discard.filter((c) => out.includes(c.uid as number)).length]);
    // The turn ends: what was out goes to the discard pile, and nothing is out on the next turn's first frame.
    expect(obsOf("example-2").turn!.played).toEqual([]);
  });

  // Regression (the frames unit, T7 r10, 2026-12-15): while the hand waits on a choice the turn is null, so a card played
  // before the card that asks was counted in the discard pile, and each pick of the choice moved it to played: the
  // generated sweep read every pick as a change of the piles that no claim named.
  it("give neither the cards out nor the discard pile while the hand waits on a choice, and the pick changes neither", () => {
    const f = byId("fight-choice");
    const o = obsOf("fight-choice");
    expect(fightOf("fight-choice").discard.length).toBeGreaterThan(0);
    const t = facts.truth(o);
    expect([t[VALUE.played], t[VALUE.discard]]).toEqual([undefined, undefined]);
    // The one card placed is the Duck given away, which is used up.
    expect(Object.values(facts.where!(o)).filter((x) => x !== "hand" && x !== "loose" && x !== "cage")).toEqual(["exhausted"]);
    const pick = engine.legal(o).find((l) => l.action.t === "chooseCard")!;
    const r = engine.step(f.save as BeastState, pick.key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    expect(after.turn!.played).toHaveLength(2);
    expect(facts.truth(after)[VALUE.played]).toBe(2);
  });

  it("count what is in his cells: this fight's caught, then his block's", () => {
    // "held-after": the cold open's moth, shut in by a held door, the first thing in his cells.
    expect([obsOf("example-1").inCells, obsOf("held-after").inCells]).toEqual([0, 1]);
    expect(facts.truth(obsOf("held-after"))[VALUE.inCells]).toBe(1);
    for (const id of ["example-2", "example-3"]) expect(facts.truth(obsOf(id))[VALUE.inCells], id).toBe(obsOf(id).inCells);
    const block = obsOf("block-hundred").block;
    const t = facts.truth(obsOf("block-hundred"));
    block.forEach((c, i) => expect([t[VALUE.cellHeads(i)], t[VALUE.cellDays(i)]]).toEqual([c.heads, c.days]));
    expect(t[VALUE.cells]).toBe(block.length);
  });

  it("say what the run bar shows on every page: health, prize money, trophies, the deck", () => {
    for (const id of ["reward", "opening", "shop", "trophy-taken", "study", "rest", "ending-won"]) {
      const o = obsOf(id);
      const t = facts.truth(o);
      expect([t[valueField.hp(HERO)], t[VALUE.prize], t[VALUE.trophies], t[VALUE.deck]], id).toEqual([o.run.hp, o.run.gold, o.run.relics.length, o.run.deck.length]);
    }
  });

  it("place each card and thing where the state holds it: a card in hand, out, discarded or used up; a thing loose, in the cage or shut", () => {
    const w = facts.where!(obsOf("example-1-laid"));
    const e = fightOf("example-1-laid");
    for (const c of e.hand) expect(w[WHERE.card(c.uid as number)]).toBe("hand");
    // The first hand's five are each in hand, played or discarded, and the played are the turn's.
    const played = Object.values(w).filter((x) => x === "played");
    expect(played).toHaveLength(obsOf("example-1-laid").turn!.played.length);
    expect(played.length + Object.values(w).filter((x) => x === "discard").length + e.hand.length).toBe(5);
    const c = obsOf("example-1-laid").turn!.cage;
    for (const x of c.things) expect(w[WHERE.thing(x.uid)]).toBe(x.inCage ? "cage" : "loose");
    const caged = facts.where!(obsOf("caged"));
    for (const x of fightOf("caged").caged ?? []) expect(caged[WHERE.thing(x.uid as number)]).toBe("shut");
    const used = facts.where!(obsOf("dare"));
    expect(Object.values(used)).toContain("exhausted");
    expect(facts.where!(obsOf("reward"))).toEqual({});
  });

  it("state each figure of a fight: its statuses by their chips' glyphs, and its intent as the chips the page draws", () => {
    let caught = 0;
    let hidden = 0;
    let lost = 0;
    let hits = 0;
    let cuts = 0;
    for (const f of fightFrames) {
      const o = look(f.save as BeastState);
      const e = o.screen as Fight;
      const held = facts.figures!(o);
      expect(held.map((x) => x.figure), f.id).toEqual([HERO, ...e.enemies.map((x) => thingFigure(x.uid as number))]);
      for (const x of e.enemies) {
        const h = held.find((y) => y.figure === thingFigure(x.uid as number))!;
        // A thing every end of the turn shuts in shows the cage (table.tsx `intentOf`): it never moves again.
        if (o.turn !== null && o.turn.ends.length > 0 && o.turn.ends.every((end) => end.caught.includes(x.uid as number))) {
          caught++;
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["cage"]);
        } else if (x.intentHidden === true) {
          hidden++;
          expect(h.intent, f.id).toEqual({ unread: true, chips: [] });
        } else if (x.intent?.hesitate === true) {
          lost++;
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["lost"]);
        } else if (o.turn?.cage.oneHand?.asleep.includes(x.uid as number) === true) {
          // Asleep in a room one hand long: it makes no move until a card frightens it (one-hand.tsx `idleSign`).
          expect(h.intent?.chips.map((c) => c.glyph), f.id).toEqual(["asleep"]);
        } else if (x.intent !== null) {
          // A blow that waits till it is right behind him has no hit yet, and shows as one.
          const want = x.intent.parts.flatMap((p) => (p.part === "hit" ? [{ n: p.perHit, times: p.flags?.includes(BEHIND) === true ? 1 : p.hits }] : []));
          expect(h.intent!.chips.filter((c) => c.glyph === "hit").map((c) => ({ n: c.n, times: c.times })), `${f.id} ${x.name}`).toEqual(want);
          hits += want.length;
          cuts += h.intent!.chips.filter((c) => c.glyph === "cut").length;
        }
      }
    }
    expect([caught, hidden, lost, hits, cuts].map((n) => n > 0), "a thing caught, a hidden intent, a move lost, a blow and a cut of the bars").toEqual([true, true, true, true, true]);
    // The Counting Man's count is held under the classic Grit key and drawn as his count.
    const counting = fightOf("boss-2").enemies.find((e) => e.name === "The Grey Man")!;
    const boss = facts.figures!(obsOf("boss-2")).find((x) => x.figure === thingFigure(counting.uid as number))!;
    expect(boss.statuses).toMatchObject({ counted: statusesOf(counting)["grit"] });
    expect("grit" in boss.statuses).toBe(false);
    expect(facts.figures!(obsOf("reward"))).toEqual([]);
  });

  it("name the pending choice only where the engine waits on one: Give It Away's card back on top, Clear the Shelves' name, and Sneak Peek's look", () => {
    const pending = saved.filter((f) => facts.pending(look(f.save as BeastState)) !== null).map((f) => f.id);
    expect(pending).toEqual(["fight-choice", "fight-name", "fight-look"]);
    expect(facts.pending(obsOf("fight-choice"))).toBe("topdeck");
    expect(facts.pending(obsOf("fight-look"))).toBe("scryPlace");
  });

  it("stage the Beast acting on the loose things by their kinds' names, on every frame the staging question reads", () => {
    const staged = all.filter((x) => x.tags.includes(STAGING_TAG));
    expect(staged.length).toBe(FIGHT_KEYS.length * 3);
    for (const f of staged) {
      expect(f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:play:`)), f.id).toBe(true);
      expect(f.tags.some((t) => t.startsWith(`${MOTION_TAG}:`)), f.id).toBe(true);
      const o = look(f.save as BeastState);
      const e = o.screen as Fight;
      expect(facts.staging!(o), f.id).toEqual({ actor: "the Beast", on: [...new Set(e.enemies.map((x) => game.content.enemies[x.enemy]!.name))], by: [] });
    }
    expect(facts.staging!(obsOf("reward"))).toBeNull();
    // A thing in the cage is no card's target, so it is not acted on: the first fight's one moth, and the worked example's.
    expect(facts.staging!(obsOf("cells"))?.on).toEqual([]);
    const loose = (obsOf("example-1-in").screen as Fight).enemies.filter((x) => !cageOf("example-1-in").things.find((t) => t.uid === (x.uid as number))!.inCage);
    expect(facts.staging!(obsOf("example-1-in"))?.on).toEqual([...new Set(loose.map((x) => game.content.enemies[x.enemy]!.name))]);
  });

  it("state the scenes the run plays now, each with its lines", () => {
    const f = all.find((x) => x.tags.includes(`${SCENE_PAST_TAG}:0`))!;
    const o = look(f.save as BeastState);
    expect(facts.scenes!(o).length).toBeGreaterThan(0);
    expect(facts.scenes!(o)[0]!.lines.length).toBeGreaterThan(0);
    expect(facts.scenes!(obsOf("fight"))).toEqual([]);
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
    expect(fightOf("fight-aim").hand.find((h) => (h.uid as number) === uid)?.name).toBe("Surprise!");
    expect(sent([aim])).toEqual([{ kind: "local", msg: { t: "aim", card: uid } satisfies Msg }]);
    // His deck opened over the Shop (LN539): one he can pay the take-out at, the deck opened as its offer opens it.
    const takeOut = byId(FRAME_TAKE_OUT);
    const shop = obsOf(FRAME_TAKE_OUT).screen;
    expect(shop.view === "fence" && !shop.removalUsed && obsOf(FRAME_TAKE_OUT).run.gold >= shop.removalPrice).toBe(true);
    expect(sent(takeOut.tags.filter((t) => t === REMOVING_TAG))).toEqual([{ kind: "local", msg: { t: "removing", open: true } satisfies Msg }]);
    expect(byId("shop").tags).not.toContain(REMOVING_TAG);
  });

  // The endings stand by themselves too, for a run that does not reach one.
  it("reach either ending without the run: lost by ending every turn with nothing played, won at the front gate", () => {
    for (const v of variants) {
      const lost = endingLost(v).screen;
      const won = endingWon(v).screen;
      expect([lost.screen === "over" && lost.result, won.screen === "over" && won.result], v ?? "the default").toEqual(["lost", "won"]);
    }
  });

  it("hand every reader of the page the same frames", () => {
    expect(frames.scripted(null)).toBe(frames.scripted());
    expect(frames.scripted()).toBe(all);
  });
});
