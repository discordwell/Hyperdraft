// The frames unit's tests: the scripted frames reach every moment they name, each through the client's engine; every
// save loads as the graphics loop loads it (written out as JSON and read back); and the facts give the screen's every
// number. Run from yard/: node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/facts.test.tsx

import { describe, expect, it } from "vitest";
import type { Observation } from "../../../../packages/core/src/index.ts";
import { gameForRun, waitsAt } from "../../../../packages/core/src/index.ts";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { KIT } from "../../content/kit.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import { nightsAt } from "../bunk.tsx";
import { engine } from "../engine.tsx";
import { KEEPSAKES_SHOWN } from "../bar.tsx";
import { CREDITS_TAG, PEEK_TAG, PIECE, PRESS_TAG, RUN_SEED, facts, frames, script } from "../facts.tsx";
import type { DelveObs, DelveState, Msg } from "../shape.tsx";
import { COMPOSED, COUNTS, FRAME, HERO, VALUE, composeTag, foeFigure, scaleNumber } from "../shape.tsx";
import { runCounts } from "../stats.tsx";
import { COURSE_SPAN, nextInDark, nextOf } from "../table.tsx";
import { hintNow } from "../hints.tsx";

const variants = [null, ...engine.variants.filter((v) => !v.isDefault).map((v) => v.name)];
const scripts = new Map(variants.map((v) => [v, script(v)]));
const all = scripts.get(null)!.frames;

const byId = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};
const stateOf = (id: string): DelveState => byId(id).save as DelveState;
const obsOf = (id: string): DelveObs => engine.observe(stateOf(id));
const screenOf = (id: string): Observation["screen"] => obsOf(id).inner.screen;
const fightFrames = all.filter((f) => f.save !== null && (f.save as DelveState).inner.screen.screen === "encounter");
const x = (f: FrameRecord): DelveState => f.save as DelveState;

describe("the scripted frames", () => {
  it.each(variants.map((v) => [v ?? "the default"] as const))("reach every moment they name, under %s", (name) => {
    const s = scripts.get(name === "the default" ? null : name)!;
    expect(s.missed).toEqual([]);
  });

  // Regression (2026-12-22): two frames offered, and a third held, five keepsakes written for them before the pool had any
  // (Fleece Wrap, Hazel Rod, Waymark Stone, Waller's Line, Bluesilver Band), long after the pool had its own.
  it("name only what the game has: every id of the pack's kind in a frame's save is one the pack holds", () => {
    // The pack as the frame's run plays it: a deal adds cards of its own.
    const held = (s: DelveState): ReadonlySet<string> => {
      const { cards, relics, enemies, cases, leads, people, flags } = gameForRun(game, s.inner.run).content;
      return new Set([cards, relics, enemies, cases, leads, people, flags].flatMap((table) => Object.keys(table ?? {})));
    };
    // A key of the run's dice joins several ids in one string.
    const named = (v: unknown): readonly string[] =>
      typeof v === "string" ? (v.match(/\bdelve_\w+/g) ?? []) : v !== null && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => [...named(k), ...named(x)]) : [];
    const strange = [...scripts].flatMap(([variant, { frames: made }]) =>
      made.flatMap((f) => {
        if (f.save === null) return [];
        const has = held(f.save as DelveState);
        return [...new Set(named(f.save))].filter((id) => !has.has(id)).map((id) => `${id} in ${f.id} under ${variant ?? "the default"}`);
      }),
    );
    expect(strange).toEqual([]);
    expect(named(stateOf(FRAME.rewardKeepsake)).some((id) => id in game.content.relics)).toBe(true);
  });

  it("give each frame its own id", () => {
    const ids = all.map((f) => f.id);
    expect(ids.length).toBe(new Set(ids).size);
  });

  it("give every fight of the pack a first turn, tagged with its id, its act and the staging question", () => {
    for (const c of Object.values(game.content.cases)) {
      const f = all.find((x) => x.tags.includes(encounterTag(c.id)) && x.tags.includes(STAGING_TAG));
      expect(f, c.id).toBeDefined();
      expect(f!.tags).toContain(`act:${c.act}`);
    }
  });

  it("tag each composed screen on exactly one frame", () => {
    for (const name of COMPOSED) expect(all.filter((f) => f.tags.includes(composeTag(name))).map((f) => f.id), name).toHaveLength(1);
  });

  // Round 9 (2026-12-11): the frames other units' tests read by id (shape.tsx FRAME).
  it("make each frame the contract names once", () => {
    for (const id of Object.values(FRAME)) expect(all.filter((f) => f.id === id), id).toHaveLength(1);
  });

  // The resize sweep drags the first frame of each kind of page (packages/shell/gfx/resize.ts `screensOf`).
  it("draw first the fullest page of each kind: the fight, the reward with the forge, the run page", () => {
    expect(all.find((f) => f.tags.includes("page:fight"))?.id).toBe("fight");
    expect(all.find((f) => f.tags.includes("page:reward"))?.id).toBe("reward");
    expect(all.find((f) => f.tags.includes("page:run"))?.id).toBe("run");
  });

  // Ask T5-frames-starter (2026-12-11): the opening is a real new run on LN109's starter, never a deck of the script's own.
  // A1 r2 (2026-12-12, LN122): the run opens on its first choice; left, the first fight is the starter's alone.
  it("open on a new run of the game's own starter: its first choice, and the first fight with the choice left", () => {
    const opening = stateOf(FRAME.opening);
    expect(opening).toEqual(engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant: null }, engine.profiles.fresh));
    expect(opening.inner.screen.screen === "reward" && opening.inner.screen.opening).toBe(true);
    const skip = engine.observe(opening).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    const left = engine.step(opening, skip.key);
    if (!left.ok) throw new Error(left.reason);
    const s = stateOf("fight");
    expect(s).toEqual(left.state);
    expect(Object.values(s.inner.run.deck).map((d) => d.card).sort()).toEqual([...game.content.starterDeck].sort());
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-screen 8): the discard drawer's frame opened the pile empty, "No cards are in the
  // discard pile.", a page no player sees: the pile's drawer opens only while it holds a card.
  it("open the discard pile's drawer only on a pile that holds a card", () => {
    for (const f of all.filter((x) => x.tags.includes("drawer:discard"))) {
      const o = screenOf(f.id);
      expect(o.view === "encounter" && o.discard.length > 0, f.id).toBe(true);
    }
    expect(all.some((f) => f.tags.includes("drawer:discard"))).toBe(true);
  });

  // T7 r9 p1 fixer, 2026-12-11 (looker-rules 2, looker-screen 1): on Hard a run page offered one way, which no check
  // saw. LN117 (2) (2026-12-11, the maintainer): the run goes straight on from the reward before it, so the frame is
  // that reward, and no frame is a run page with one way on. A1 r2 (2026-12-12): on the map a row of one stop is gone
  // straight on to (core run/days.ts `startDay`), unless the forge has a raise to offer, which is a second thing to do.
  it("record the reward before a row with one way on, on Hard, and no run page with one way and nothing else", () => {
    const s = stateOf(FRAME.rewardOneWay);
    expect(s.inner.run.difficulty).toBe("hard");
    expect(s.inner.screen.screen).toBe("reward");
    expect(byId(FRAME.rewardOneWay).tags).toContain("page:reward");
    // Drawn with Wren's own health, not the health the walk there was fought with.
    expect(s.inner.run.maxHp).toBeLessThan(999);
    // Its choice goes straight on to a fight of this act that is not its boss, and the page names it.
    const next = obsOf(FRAME.rewardOneWay).next!;
    expect(next).toMatchObject({ boss: false, act: null });
    const skip = obsOf(FRAME.rewardOneWay).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    const on = engine.step(s, skip.key);
    if (!on.ok) throw new Error(on.reason);
    const fight = engine.observe(on.state).inner.screen;
    expect(fight.view === "encounter" && fight.case.name).toBe(next.name);
    // ADDENDUM 10 item 7 (2026-12-19): or its one way is a stop that waits for the player's press, the act's boss or a
    // bunk that would mend nothing (content/map.ts `waits`): a stretch of the map with one way on is fine (LN379).
    let waited = 0;
    for (const v of variants)
      for (const fr of scripts.get(v)!.frames) {
        if (fr.save === null || (fr.save as DelveState).inner.screen.screen !== "board") continue;
        const run = (fr.save as DelveState).inner.run;
        const legal = engine.observe(fr.save as DelveState).legal;
        const ways = legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [l.action.action.stop] : []));
        const forge = legal.filter((l) => l.action.t === "inner" && l.action.action.t === "mech");
        const stop = ways.length === 1 ? run.map?.stops.find((x) => x.id === ways[0]) : undefined;
        const waits = stop !== undefined && waitsAt(gameForRun(game, run), run, stop);
        if (waits) waited++;
        expect(ways.length > 1 || forge.length > 0 || waits, `${fr.id} offers more than one way on, the forge, or a stop that waits`).toBe(true);
      }
    expect(waited, "the run page before the boss is a frame").toBeGreaterThan(0);
  });

  it("load every save as the graphics loop does: written as JSON, read back, observed the same", () => {
    for (const v of variants)
      for (const f of scripts.get(v)!.frames) {
        if (f.save === null) continue;
        const back = JSON.parse(JSON.stringify(f.save)) as DelveState;
        const o = engine.observe(back);
        expect(o, f.id).toEqual(engine.observe(f.save as DelveState));
        const c = engine.counted!(back);
        expect([facts.truth(c), facts.where!(c)], `${f.id}, by its counts alone`).toEqual([facts.truth(o), facts.where!(o)]);
        // The wagers' frames play a deal of the game's; every other plays the variant asked for.
        expect(engine.variantOf(back), f.id).toEqual(/deal/.test(f.id) ? expect.stringMatching(/^deal-/) : v);
        engine.present(back);
        const over = back.inner.screen.screen === "over";
        expect(engine.legal(o).length > 0, `${f.id} has a legal action unless the run is over`).toBe(!over);
      }
  });

  it("show each moment its name says", () => {
    const course = (id: string) => obsOf(id).turn!.course;
    const fightOf = (id: string) => {
      const s = screenOf(id);
      if (s.view !== "encounter") throw new Error(`${id} is no fight`);
      return s;
    };
    // The opening: the front wolf read, the one behind it in the dark.
    expect(fightOf("fight").enemies.map((e) => e.intentHidden === true)).toEqual([false, true]);
    // Hard's Rubble in the hand, where the player first meets it.
    expect(fightOf("fight-hard").hand.some((c) => c.card === game.content.hardJunk)).toBe(true);
    // The aim's card is two blocks wide.
    const aim = Number(byId("fight-aim").tags.find((t) => t.startsWith("aim:"))!.slice(4));
    expect(obsOf("fight-aim").turn!.widths[aim]).toBe(2);
    // The full row: every block taken, the last on the seam's face.
    expect(obsOf("fell-row").row.map((l) => l.at)).toEqual([0, 1, 2, 3]);
    // The Lampstone gone beside the course, every foe lit, and the third wolf shied as it came in: it hesitates.
    expect(course("fell-lit").beside.map((b) => b.name)).toEqual(["Lampstone"]);
    expect(course("fell-lit").lit).toBe(true);
    expect(fightOf("fell-lit").enemies.some((e) => e.intent?.hesitate === true)).toBe(true);
    // The dig woke the wolf by the seam: it stands in front of the others, the hollow is empty, and the wall still stands.
    expect(fightOf("fell-woken").enemies.map((e) => e.uid)[0]).toBe(Math.max(...fightOf("fell-woken").enemies.map((e) => e.uid as unknown as number)));
    expect(obsOf("fell-woken").turn!.noise!.next).toBeNull();
    expect(course("fell-woken").blocks.some((b) => b.stands?.wall === true)).toBe(true);
    // The wall broken: no drystone wall stands.
    expect(course("fell-broken").blocks.some((b) => b.stands?.wall === true)).toBe(false);
    expect(course("fell-rime").blocks.some((b) => b.rime)).toBe(true);
    // A foe's moves in order (ask T3-moves-order): one read, its next move marked; one unread, its moves with none marked.
    const moves = fightOf(FRAME.moves).enemies;
    expect(moves.some((e) => e.intentHidden === true && e.moves !== undefined && e.moves.next === undefined)).toBe(true);
    expect(moves.some((e) => e.intentHidden !== true && e.moves?.next !== undefined)).toBe(true);
    // Two things beside the course, each firing on its own as the Work starts (A3 r1: Temper and Light the Room keep their
    // blocks, bold B1 and B3; the Lampstone and the Glowworm Jar leave theirs).
    const beside = obsOf(FRAME.beside).turn!;
    expect(beside.beside.map((b) => b.name)).toEqual(["Lampstone", "Glowworm Jar"]);
    expect(beside.beside.map((b) => b.fires.length)).toEqual([1, 1]);
    expect(beside.fires.filter((f) => f.at === -1)).toHaveLength(2);
    // Two Folds standing among two drystone walls, and the Work counts both (ask T5-fold-chip; A3 r1 cap 5).
    const folds = obsOf(FRAME.twoFolds).turn!;
    const standing = folds.course.blocks.flatMap((b) => (b.stands === null || b.stands.flat || !b.stands.wall ? [] : [b.stands]));
    expect(standing.filter((x) => x.spike)).toHaveLength(2);
    expect(standing.filter((x) => !x.spike)).toHaveLength(2);
    const fold = standing.filter((x) => x.spike).map((x) => folds.scales[x.uid]);
    expect(fold.map((x) => x?.op)).toEqual(["foldMend", "foldMend"]);
    // A3 r1 cap 5: every Fold counts.
    expect(fold.filter((x) => x?.op === "foldMend" && x.counts)).toHaveLength(2);
    // The run page offering the harder way beside a plain one: stops of the map open now, by their kind.
    const map = obsOf(FRAME.runElite).inner.run.map!;
    const ways = obsOf(FRAME.runElite).legal.flatMap((l) => {
      if (l.action.t !== "inner" || l.action.action.t !== "travel") return [];
      const stop = l.action.action.stop;
      const d = game.content.map?.kinds[map.stops.find((x) => x.id === stop)!.kind]?.does;
      return [d?.does === "fight" && d.tier === "elite"];
    });
    expect(ways).toContain(true);
    expect(ways).toContain(false);
    expect(screenOf(FRAME.opening)).toMatchObject({ view: "reward", opening: true });
    // A4 r3 (2026-12-19; LN469): the bench's stop is an event, on the board until its choice is made.
    expect(screenOf(FRAME.bench).view).toBe("board");
    expect(obsOf(FRAME.bench).event?.chose).toBeNull();
    expect(byId(FRAME.bench).tags).toContain("page:service");
    expect(obsOf(FRAME.cache).event?.chose).not.toBeNull();
    expect(screenOf(FRAME.trader).view).toBe("fence");
    expect(byId(FRAME.trader).tags).toContain("page:service");
    expect(byId(FRAME.traderTraded).tags.some((t) => /^press:.*tradeCard:/.test(t))).toBe(true);
    expect(screenOf(FRAME.rest).view).toBe("board");
    expect(byId(FRAME.rest).tags).toContain("page:rest");
    expect(nightsAt(obsOf(FRAME.rest))?.heals).toBeGreaterThan(0);
    expect([FRAME.restSit, FRAME.restBurn].map((f) => byId(f).tags.find((t) => t.startsWith("night:")))).toEqual(["night:sit", "night:burn"]);
    expect(Number(byId(FRAME.restSlept).tags.find((t) => t.startsWith("rested:"))!.slice(7))).toBeGreaterThan(0);
    const seam = stateOf(FRAME.seam);
    expect(seam.inner.screen.screen).toBe("encounter");
    expect(seam.inner.run.act).toBe(stateOf(FRAME.rewardActEnd).inner.run.act + 1);
    expect(seam.inner.run.map?.scenes).toBeUndefined();
    expect(course("tor-flat").blocks.some((b) => b.stands?.flat === true && b.stands.spike)).toBe(true);
    expect(course("tor-stood").blocks.some((b) => b.stands !== null && b.stands.wall && b.stands.spike && !b.stands.flat && b.stands.health > 0)).toBe(true);
    // The widest course: the cap's blocks, or with no top (A3 r1 caps 1 and 2) the eight the page is drawn for, and the
    // hand a turn draws there.
    const ct = courseTuning(game);
    const widest = ct.cap > 0 ? ct.cap : COURSE_SPAN;
    expect(course("hall-8").len).toBe(widest);
    expect(fightOf("hall-8").hand.length).toBeGreaterThanOrEqual(Math.min(game.content.economy.handCap, widest + ct.drawOver));
    expect(obsOf("hall-8-row").row.length).toBeGreaterThan(4);
    expect(course("hall-row").place).toBe("hall");
    expect(course("salt-row").place).toBe("salt");
    // The reward offers the forge; a raise taken leaves the card choice open.
    const reward = screenOf("reward");
    expect(reward.view === "reward" && (reward.hub?.length ?? 0) > 0).toBe(true);
    expect(screenOf("reward-raised").view).toBe("reward");
    // The run layer keeps the ore the fight dug, and the forge is open on it.
    const board = screenOf("run");
    expect(board.view === "board" && (board.hub?.length ?? 0) > 0).toBe(true);
    expect([screenOf(FRAME.summary), screenOf("ending-lost")].map((s) => s.view === "over" && s.result)).toEqual(["won", "lost"]);
  });
});

// G2 (2026-12-12): the frames of the screen list (parity.ts), each showing its moment, from a real state the engine
// reaches.
describe("the screen list's frames", () => {
  const tag = (id: string, k: string): string | undefined => byId(id).tags.find((t) => t.startsWith(`${k}:`))?.slice(k.length + 1);
  const presses = (id: string): string[] => byId(id).tags.filter((t) => t.startsWith(`${PRESS_TAG}:`)).map((t) => t.slice(PRESS_TAG.length + 1));
  const raises = (o: DelveObs): number[] => o.legal.flatMap((l) => { const uid = /raise:(\d+)$/.exec(l.key)?.[1]; return uid === undefined ? [] : [Number(uid)]; });
  const oreOf = (s: DelveState): Record<string, number> => ((s.inner.run.mech?.["course"] ?? {}) as { ore?: Record<string, number> }).ore ?? {};

  it("open a card's peek on a card the page draws, in the hand with a card laid, on a reward, at the forge and in the deck", () => {
    const fight = screenOf(FRAME.fightPeek);
    const peek = Number(tag(FRAME.fightPeek, PEEK_TAG));
    expect(fight.view === "encounter" && fight.hand.some((c) => c.uid === peek)).toBe(true);
    expect(stateOf(FRAME.fightPeek).row.length).toBeGreaterThan(0);
    expect(stateOf(FRAME.fightPeek).row.some((l) => l.uid === peek)).toBe(false);
    // The reward page draws its offers from 1000 (views.tsx `Reward`).
    const reward = screenOf(FRAME.rewardPeek);
    const offered = Number(tag(FRAME.rewardPeek, PEEK_TAG)) - 1000;
    expect(reward.view === "reward" && reward.choice.choice === "card" && offered >= 0 && offered < reward.choice.options.length).toBe(true);
    expect(raises(obsOf(FRAME.forgePeek))).toContain(Number(tag(FRAME.forgePeek, PEEK_TAG)));
    expect(byId(FRAME.deckPeek).tags).toContain("drawer:deck");
    expect(obsOf(FRAME.deckPeek).inner.run.deck.map((c) => c.uid as unknown as number)).toContain(Number(tag(FRAME.deckPeek, PEEK_TAG)));
  });

  it("open the run page's drawers: the deck, the run's counts and the pause", () => {
    for (const [id, drawer] of [
      [FRAME.deckRun, "deck"],
      [FRAME.stats, "stats"],
      [FRAME.pause, "settings"],
    ] as const) {
      expect(screenOf(id).view, id).toBe("board");
      expect(tag(id, "drawer"), id).toBe(drawer);
    }
  });

  // Regression (G2 integrator, 2026-12-12): the hints' frames pressed a lay and Work on the page from the first turn's
  // save, so the gate's page.says-true read the dig page's claims (its new hand's lays) against a save that held none.
  it("draw the hints' frames from saves of the pages they show, each hint read off its save", () => {
    const modelOf = (id: string) => {
      const o = obsOf(id);
      return { obs: o, shown: o, view: engine.present(stateOf(id)), hintsDone: [] };
    };
    for (const id of [FRAME.hintFight, FRAME.hintDig]) expect(presses(id), id).toEqual([]);
    // The first fight's first turn with the wall laid: the hint to press Work.
    const fight = obsOf(FRAME.hintFight);
    expect(stateOf(FRAME.hintFight).row).toHaveLength(1);
    expect(fight.inner.screen.view === "encounter" ? fight.inner.screen.turn : null).toBe(1);
    expect(hintNow(modelOf(FRAME.hintFight))?.id).toBe("work");
    // The turn after that Work, nothing dug: the seam holds ore and a card of the hand digs the face laid alone.
    const dig = obsOf(FRAME.hintDig);
    expect(dig.inner.screen.view).toBe("encounter");
    expect(dig.turn?.course.dug).toBe(0);
    expect(dig.turn!.course.seam.ore).toBeGreaterThan(0);
    expect(dig.turn!.course.reach.some((r) => (r.after ?? []).length === 0)).toBe(true);
    expect(hintNow(modelOf(FRAME.hintDig))?.id).toBe("dig");
  });

  it("list the forge's raises with some short of ore, and raise a forged card to roots-metal in the last act", () => {
    // Every raise: some in reach, and a card the forge raised a tier is short of the next metal.
    const all = obsOf(FRAME.forgeAll);
    expect(all.inner.screen.view).toBe("board");
    expect(raises(all).length).toBeGreaterThan(0);
    const raised = all.inner.run.deck.filter((c) => c.tier > game.content.tuning.starterTier!);
    expect(raised.length).toBeGreaterThan(0);
    for (const c of raised) expect(raises(all)).not.toContain(c.uid as unknown as number);
    // Roots-metal: the last act, a card forged to lake-iron offered its raise to roots-metal, and that ore in the pack.
    const roots = stateOf(FRAME.forgeRoots);
    const top = Math.max(...game.content.acts.map((a) => a.act));
    expect(roots.inner.run.act).toBe(top);
    const metals = courseTuning(game).seamMetal;
    const rootsMetal = metals[metals.length - 1]!;
    expect(oreOf(roots)[String(rootsMetal)]).toBeGreaterThan(0);
    const tiers = new Map(obsOf(FRAME.forgeRoots).inner.run.deck.map((c) => [c.uid as unknown as number, c.tier]));
    expect(raises(obsOf(FRAME.forgeRoots)).some((uid) => tiers.get(uid) === rootsMetal - 1)).toBe(true);
  });

  it("draw the run bar of the last act with the kit the keepers gave, and the bar holding everything it can", () => {
    const top = Math.max(...game.content.acts.map((a) => a.act));
    const kit = stateOf(FRAME.barKit);
    expect([kit.inner.run.act, kit.inner.screen.screen]).toEqual([top, "board"]);
    expect(kit.inner.run.flags.filter((f) => (Object.values(KIT) as string[]).includes(f)).length).toBeGreaterThan(0);
    const full = stateOf(FRAME.barFull);
    // More than the bar draws, so the chip that counts the rest is on it.
    expect(new Set(full.inner.run.relics).size).toBeGreaterThan(KEEPSAKES_SHOWN);
    expect(full.inner.run.gold).toBeGreaterThan(0);
    for (const m of new Set(courseTuning(game).seamMetal)) expect(oreOf(full)[String(m)], `ore ${m}`).toBeGreaterThan(0);
    // Drawn with Wren's own health, not the walk's.
    for (const id of [FRAME.barKit, FRAME.barFull]) expect(stateOf(id).inner.run.maxHp, id).toBeLessThan(999);
  });

  it("offer the keepsakes as each reward offers them: a harder fight's and a boss's, as many as the game offers", () => {
    const { economy } = game.content;
    const offers = [
      [FRAME.rewardKeepsake, "eliteRelic", economy.eliteRelicOffer],
      [FRAME.bossKeepsakes, "bossRelic", economy.offerSize],
    ] as const;
    for (const [id, choice, n] of offers) {
      const o = screenOf(id);
      expect(o.view === "reward" ? [o.choice.choice, o.choice.options.length] : o.view, id).toEqual([choice, n]);
      const keys = obsOf(id).legal.flatMap((l) => (l.action.t === "inner" ? [l.action.action.t] : []));
      expect(keys.filter((k) => k === "takeRelic"), id).toHaveLength(n);
    }
  });

  it("open a pool piece's fight with nothing said over it", () => {
    const s = stateOf(FRAME.piece);
    expect(s.inner.screen.screen === "encounter" && s.inner.screen.enc.caseId).toBe(PIECE);
    const o = obsOf(FRAME.piece).inner.screen;
    expect(o.view === "encounter" && o.case.id).toBe(PIECE);
    expect(o.view === "encounter" && o.stage.line).toBeNull();
  });

  it("end a whole run won: its summary, then the credits", () => {
    for (const id of [FRAME.summary, FRAME.credits]) {
      const o = screenOf(id);
      expect(o.view === "over" && o.result, id).toBe("won");
      // A run walked to its end, every act's last fight closed on the way, not a new run put into the King's fight.
      expect(stateOf(id).inner.run.closed.length, id).toBeGreaterThan(game.content.acts.length);
    }
    expect(byId(FRAME.credits).tags).toContain(CREDITS_TAG);
    expect(byId(FRAME.summary).tags).not.toContain(CREDITS_TAG);
  });

  // Regression (G2 r1 p1, looker-screen 8): the frame `ending-won` drew a won run's ending for a run put straight into the
  // King's fight, "You got 0 rows down its map" with 0 keepers beaten, a summary no won run shows.
  it("draw a won run's ending only as a won run reaches it: on the last act's last row", () => {
    const last = Math.max(...game.content.acts.map((a) => a.act));
    const over = (f: FrameRecord) => engine.observe(x(f)).inner.screen;
    const won = all.filter((f) => f.save !== null && over(f).view === "over" && (over(f) as { readonly result?: string }).result === "won");
    expect(won.map((f) => f.id).sort()).toEqual([FRAME.credits, FRAME.summary, "ending-won-deals"].sort());
    for (const f of won) {
      const o = engine.observe(x(f));
      const map = o.inner.run.map!;
      const counts = runCounts(o);
      expect(counts.act, f.id).toBe(last);
      expect(counts.row, f.id).toBe(Math.max(...map.stops.map((s) => (s.row ?? 0) + 1)));
    }
  });

  it("place a frame's peek after its presses, and its credits", () => {
    const sent = (id: string): unknown[] => {
      const out: unknown[] = [];
      frames.place(byId(id).tags, (x) => void out.push(x));
      return out;
    };
    expect(sent(FRAME.fightPeek)).toEqual([{ kind: "local", msg: { t: "peek", card: Number(tag(FRAME.fightPeek, PEEK_TAG)) } satisfies Msg }]);
    expect(presses("reward-raised")).toHaveLength(1);
    expect(sent("reward-raised")).toEqual(presses("reward-raised").map((key) => ({ kind: "act", key })));
    const credits = sent(FRAME.credits);
    expect(credits).toEqual([{ kind: "local", msg: { t: "credits" } satisfies Msg }]);
  });
});

// Round 9 (2026-12-11, ask T5-frames-starter): the example runs on a deck of its own, its first hand 9.1's, since LN109's
// starter holds no Cairn and no Drive Home; Drive Home's count is the Cairns standing (synthesis 9.0: "one Cairn
// standing makes it 2M, 16 at bluesilver").
describe("synthesis 9.1, the first fight on the real module, as the frames show it", () => {
  // "The Cairn stands; every card to its right gains a tier. The wall stands at bluesilver with health 16 ... Drive Home
  // fires at bluesilver ... The front wolf falls."
  it("turn 1: Drive Home fires once at bluesilver, counting one Cairn, and the front wolf falls in the Work", () => {
    const o = obsOf("example-1");
    const t = facts.truth(o);
    expect(t[VALUE.fireTimes(2)]).toBe(1);
    const drive = o.row.find((l) => l.at === 2)!.uid;
    expect(o.turn!.fires.filter((f) => f.uid === drive).map((f) => f.tier)).toEqual([2]);
    expect(o.turn!.scales[drive]).toMatchObject({ op: "hitStanding", count: 1 });
    expect(t[VALUE.scale(drive)]).toBe(1);
    const front = o.turn!.course.foes.find((f) => f.front)!;
    expect(t[VALUE.afterHp(foeFigure(front.uid))]).toBe(0);
  });

  // "The second wolf bites for 8; the wall takes it."
  it("turn 2 opens with the wall on block 2 at 16 less the bite", () => {
    expect(facts.truth(obsOf("example-2-start"))[VALUE.wall(1)]).toBe(8);
  });

  // "Swing Through makes Drive Home fire twice at bluesilver ... Both wolves fall."
  it("turn 2: Drive Home fires twice, and both wolves fall", () => {
    const o = obsOf("example-2");
    const t = facts.truth(o);
    expect(t[VALUE.fireTimes(3)]).toBe(2);
    expect(o.turn!.fires.filter((f) => f.at === 3).map((f) => f.tier)).toEqual([2, 2]);
    expect(o.turn!.after.won).toBe(true);
  });
});

describe("the facts", () => {
  it("give a number for every field a fight's turn has: piles, plates, the course, each fire and what the Work leaves", () => {
    expect(fightFrames.length).toBeGreaterThan(20);
    for (const f of fightFrames) {
      const o = engine.observe(f.save as DelveState);
      const t = facts.truth(o);
      const want = [valueField.hp(HERO), valueField.maxHp(HERO), valueField.block(HERO), VALUE.gold, VALUE.deck, VALUE.draw, VALUE.discard, VALUE.seam];
      const e = o.inner.screen;
      if (e.view === "encounter") for (const x of e.enemies) want.push(valueField.hp(foeFigure(x.uid)), valueField.maxHp(foeFigure(x.uid)), valueField.block(foeFigure(x.uid)));
      const turn = o.turn;
      expect(turn, `${f.id} waits on the row`).not.toBeNull();
      for (const b of turn!.course.blocks) {
        if (b.stands?.wall === true) want.push(VALUE.wall(b.at));
        if (b.stands?.spike === true) want.push(VALUE.spike(b.at));
      }
      for (const x of turn!.fires) want.push(VALUE.fireTimes(x.at));
      want.push(VALUE.afterHp(HERO), VALUE.afterBlock(HERO));
      for (const x of turn!.after.foes) want.push(VALUE.afterHp(foeFigure(x.uid)), VALUE.afterBlock(foeFigure(x.uid)));
      for (const m of courseTuning(game).seamMetal) want.push(VALUE.ore(m));
      // Round 9: each thing beside the course by its own number, and each count a card reads in the Work as laid.
      for (const b of turn!.beside) want.push(VALUE.besideN(b.uid));
      for (const uid of Object.keys(turn!.scales)) want.push(VALUE.scale(Number(uid)));
      expect(want.filter((k) => typeof t[k] !== "number"), f.id).toEqual([]);
    }
  });

  it("say each number beside the course and each count as the turn holds it", () => {
    let beside = 0;
    let scales = 0;
    for (const f of fightFrames) {
      const turn = engine.observe(f.save as DelveState).turn!;
      const t = facts.truth(engine.observe(f.save as DelveState));
      for (const b of turn.beside) expect(t[VALUE.besideN(b.uid)], `${f.id} ${b.name}`).toBe(b.n);
      for (const [uid, s] of Object.entries(turn.scales)) expect(t[VALUE.scale(Number(uid))], `${f.id} ${uid}`).toBe(scaleNumber(s));
      beside += turn.beside.length;
      scales += Object.keys(turn.scales).length;
    }
    expect(beside, "a thing beside the course").toBeGreaterThan(0);
    expect(scales, "a card that reads a count").toBeGreaterThan(0);
  });

  it("say what the run bar shows on every page: health, gold, ore by metal, the deck", () => {
    for (const id of ["reward", "run", FRAME.summary]) {
      const o = obsOf(id);
      const t = facts.truth(o);
      expect([t[valueField.hp(HERO)], t[VALUE.gold], t[VALUE.deck]], id).toEqual([o.inner.run.hp, o.inner.run.gold, o.inner.run.deck.length]);
    }
    // G2 (2026-12-12): the act and the row of the map the run stands on, from 1, on every frame; the run's counts the
    // observation holds, and no number for a count it does not.
    for (const f of all) {
      if (f.save === null) continue;
      const o = engine.observe(f.save as DelveState);
      const t = facts.truth(o);
      const map = o.inner.run.map;
      const at = map?.stops.find((x) => x.id === map.at);
      expect([t[VALUE.act], t[VALUE.row]], f.id).toEqual([o.inner.run.act, at === undefined ? 0 : at.row + 1]);
      const counts = runCounts(o);
      for (const k of COUNTS) expect(t[VALUE.count(k)], `${f.id} ${k}`).toBe(counts[k] ?? undefined);
    }
    expect(facts.truth(obsOf(FRAME.barKit))[VALUE.row]).toBeGreaterThan(1);
    // The ore the full row dug, kept in its metal.
    const t = facts.truth(obsOf("run"));
    expect(Object.entries(obsOf("run").ore).every(([m, n]) => t[VALUE.ore(Number(m))] === n)).toBe(true);
  });

  // T7 r4 fixer, 2026-12-09 (LN37 (1), looker-rules 3, looker-screen 3): delve stated no figures, so screen.truth held
  // none of its statuses or intents to the state ("0 figures and 480 controls").
  it("state each figure of a fight: its statuses, and its intent as the chips the page draws, or unread while hidden", () => {
    let hidden = 0;
    let numbers = 0;
    for (const f of fightFrames) {
      const o = engine.observe(f.save as DelveState);
      const e = o.inner.screen;
      if (e.view !== "encounter") continue;
      const held = facts.figures!(o);
      expect(held.map((x) => x.figure), f.id).toEqual([HERO, ...e.enemies.map((x) => foeFigure(x.uid))]);
      for (const x of e.enemies) {
        const h = held.find((y) => y.figure === foeFigure(x.uid))!;
        for (const [k, n] of Object.entries(x.statuses as unknown as Record<string, number>)) expect(h.statuses[k] ?? 0, `${f.id} ${k}`).toBe(n);
        if (x.intentHidden === true) {
          hidden++;
          // Where the pack marks its next move all the same (LN94), the chip names that move (G2 r1 p1, looker-rules 6). One
          // just in does nothing in the coming foes' turn, seen or not, and its chip says that first (table.tsx `intentOf`).
          expect(h.intent, f.id).toEqual(!x.justIn && nextOf(x.moves) === undefined ? { unread: true, chips: [] } : { unread: false, chips: (x.justIn ? ["waits"] : nextInDark(x.enemy, x.moves)!.hits ? ["hit", "unread"] : ["act"]).map((glyph) => ({ glyph, n: null, times: 1 })) });
          continue;
        }
        // A move that will do nothing draws no number, but one that runs her row draws its 0 (2026-12-22; table.tsx `runsRow`).
        // One just in waits this turn: its move after that is listed, not over its head (2026-12-23, table.tsx `headOf`).
        const hits = (x.justIn ? [] : x.intent?.parts ?? []).flatMap((p) => (p.part === "hit" && !x.intent!.hesitate && ((x.intent!.nothing ?? null) === null || p.flags?.includes("stretch") === true) ? [{ n: p.perHit, times: p.hits }] : []));
        const drawn = (h.intent?.chips ?? []).filter((c) => c.glyph === "hit" || c.glyph === "reach").map((c) => ({ n: c.n, times: c.times }));
        expect(drawn, `${f.id} ${x.name}`).toEqual(hits);
        numbers += hits.length;
      }
    }
    expect(hidden, "a hidden intent").toBeGreaterThan(0);
    expect(numbers, "an intent's numbers").toBeGreaterThan(0);
    expect(facts.figures!(obsOf("reward"))).toEqual([]);
  });

  it("name no pending choice on any frame", () => {
    for (const f of all) if (f.save !== null) expect(facts.pending(engine.observe(f.save as DelveState)), f.id).toBeNull();
  });

  it("stage Wren acting on the foes by their names, on every first turn", () => {
    for (const f of all.filter((x) => x.tags.includes(STAGING_TAG))) {
      const o = engine.observe(f.save as DelveState);
      const e = o.inner.screen;
      if (e.view !== "encounter") throw new Error(`${f.id} is no fight`);
      expect(facts.staging!(o), f.id).toEqual({ actor: "Wren", on: [...new Set(e.enemies.map((x) => x.name))], by: [] });
    }
    expect(facts.staging!(obsOf("run"))).toBeNull();
  });

  it("pick up the card a frame's aim names, as a click on it does", () => {
    const f = byId("fight-aim");
    const aim = f.tags.find((t) => t.startsWith("aim:"))!;
    const uid = Number(aim.slice(4));
    const s = screenOf("fight-aim");
    expect(s.view === "encounter" && s.hand.find((h) => h.uid === uid)?.name).toBe("Mattock");
    const sent: unknown[] = [];
    frames.place(f.tags, (x) => void sent.push(x));
    expect(sent).toEqual([{ kind: "local", msg: { t: "aim", card: uid } satisfies Msg }]);
  });
});
