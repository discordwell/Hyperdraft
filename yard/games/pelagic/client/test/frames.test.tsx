// Pelagic's scripted frames (facts.tsx `frames`), as the graphics loop and the gate read them: each page by an id of its
// own (the frames pass throws on an id met twice, packages/shell/gfx/frames.ts); one frame of each screen of the
// introduction (`screen.intro-pictured`); one frame of each screen T6 composed (shape.tsx `COMPOSED`, `compose:<name>`);
// a fight of every case (`screen.wired`); the fights the input specs load by id; every moment's key legal on its save,
// and a blow landed when it is pressed (MOMENT_TAG: the shell throws when nobody is struck); both endings. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/frames.test.tsx

import { describe, expect, it } from "vitest";
import type { FrameRecord } from "../../../../packages/shell/src/game.ts";
import { cuesOf, introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import { wholeCost } from "../../mechanics/fall/data.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { frames, offersHarder } from "../facts.tsx";
import { INTRO } from "../intro.ts";
import type { PgState } from "../shape.tsx";
import { COMPOSED, DEPTH_OF_ACT, composeTag, mechOf } from "../shape.tsx";

const all = frames.scripted();
const byId = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};
const save = (f: FrameRecord): PgState => f.save as PgState;
const tagged = (tag: string): readonly FrameRecord[] => all.filter((f) => f.tags.includes(tag));
const momentOf = (f: FrameRecord): string | undefined => f.tags.find((t) => t.startsWith(`${MOMENT_TAG}:`))?.slice(MOMENT_TAG.length + 1);

describe("Pelagic's scripted frames", () => {
  it("names each frame once", () => {
    const ids = all.map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("draws each screen of the introduction once, in order, over the run's first page", () => {
    const screens = introScreens(INTRO).length;
    const intro = tagged(INTRO_TAG);
    expect(intro.map((f) => f.tags.find((t) => t.startsWith(`${INTRO_SCREEN_TAG}:`)))).toEqual(Array.from({ length: screens }, (_, i) => `${INTRO_SCREEN_TAG}:${i + 1}`));
    expect(intro[0]!.id).toBe("intro");
    for (const f of intro) expect(save(f).inner.screen.screen).toBe("board");
  });

  it("draws every screen T6 composed, each fight at its depth and each boss's fight with that boss", () => {
    for (const name of COMPOSED) expect(tagged(composeTag(name)).map((f) => f.id), name).toHaveLength(1);
    for (const [act, depth] of Object.entries(DEPTH_OF_ACT)) expect(save(tagged(composeTag(`fight-${depth}` as never))[0]!).inner.run.act).toBe(Number(act));
    for (const name of COMPOSED.filter((c) => c.startsWith("boss-"))) {
      const o = engine.observe(save(tagged(composeTag(name))[0]!));
      const foes = o.screen.view === "encounter" ? o.screen.enemies.map((e) => e.name.toLowerCase()) : [];
      expect(foes.some((n) => n.endsWith(name.slice("boss-".length))), `${name}: ${foes.join(", ")}`).toBe(true);
    }
  });

  it("composes home from a page that draws the game's picture, never the shell's bare title (the verifier's finding 8)", () => {
    const home = tagged(composeTag("home"));
    expect(home.map((f) => f.id)).toHaveLength(1);
    expect(home[0]!.save, "a page of the run, not the title").not.toBeNull();
    expect(home[0]!.tags, "the introduction's first pictured screen").toContain(`${INTRO_SCREEN_TAG}:1`);
  });

  it("draws a fight of every case of the pack", () => {
    const missing = Object.keys(game.content.cases).filter((id) => tagged(encounterTag(id)).length === 0);
    expect(missing).toEqual([]);
  });

  it("holds the fights the input specs load by id: the first turn, and a hand of fifteen", () => {
    expect(save(byId("fight")).inner.screen.screen).toBe("encounter");
    const o = engine.observe(save(byId("fight-hand-15")));
    expect(o.screen.view === "encounter" ? o.screen.hand.length : null).toBe(15);
  });

  it("draws each of the new rules at work: stones waiting, an ink, an Act, a rise, two guests on one of hers, a full floor, a dark strike, a crowd", () => {
    const seen = (id: string) => {
      const o = engine.observe(save(byId(id)));
      return { o, fall: mechOf(o)!.fall };
    };
    expect(seen("fight-stones").fall.stones.wait).toBe(true);
    expect(seen("fight-ink").fall.ink.inks).toBeGreaterThan(0);
    expect(engine.legal(seen("fight-act").o).length).toBeGreaterThan(0);
    // It is back in her hand, and costs less than its card says.
    expect(seen("fight-rise").fall.hand.some((h) => h.cost !== null && wholeCost(h.cost.now) < wholeCost(h.cost.printed))).toBe(true);
    expect(seen("fight-guests").fall.followers[0]!.guests).toHaveLength(2);
    const full = seen("fight-full").fall;
    expect(full.followers.length).toBe(full.floor);
    expect(seen("fight-dark").fall.strikes.some((x) => x.n === null)).toBe(true);
    const crowd = seen("fight-crowd").fall;
    expect(crowd.strikes.length).toBeGreaterThanOrEqual(3);
    expect(crowd.followers.length + crowd.kin.length).toBeGreaterThanOrEqual(5);
  });

  it("opens the spend step on a hand over its limit", () => {
    const o = engine.observe(save(byId("fight-spend")));
    expect(o.turn?.spend?.open).toBe(true);
    expect(o.screen.view === "encounter" ? o.screen.hand.length : 0).toBeGreaterThan(mechOf(o)!.fall.handLimit);
  });

  it("holds every moment's key legal on its save, and lands a blow when it is pressed", () => {
    const moments = all.filter((f) => momentOf(f) !== undefined);
    expect(moments.length).toBeGreaterThan(0);
    for (const f of moments) {
      const s = save(f);
      const key = momentOf(f)!;
      expect(engine.legal(engine.observe(s)).map((l) => l.key as string), f.id).toContain(key);
      const before = engine.observe(s);
      const r = engine.step(s, key as never);
      if (!r.ok) throw new Error(`${f.id}: ${r.reason}`);
      const after = engine.observe(r.state);
      const shown = engine.shown(r.log, before, after);
      const view = engine.present(s);
      const hits = cuesOf(shown).flatMap((c) => cues.beats(c, { view, obs: after, before }).filter((b) => b.beat === "hit" || (b.beat === "own" && (b.move === "land" || b.move === "struck"))));
      expect(hits.length, f.id).toBeGreaterThan(0);
    }
  });

  // Regression (the T7 frames unit, 2026-12-20): Carmine's opening hand holds no card at a foe, so his fight had no
  // staged blow; it is staged on the first turn that holds one.
  it("stages a blow at a moment on the first fight of each depth and on each boss", () => {
    const staged = tagged(STAGING_TAG);
    for (const f of staged) expect(momentOf(f), f.id).toBeDefined();
    const acts = new Set(staged.map((f) => save(f).inner.run.act));
    expect([...acts].sort()).toEqual(Object.keys(DEPTH_OF_ACT).map(Number).sort());
    const bosses = Object.values(game.content.cases).filter((c) => all.some((f) => f.tags.includes(encounterTag(c.id)) && f.tags.some((t) => /^compose:boss-/.test(t))));
    expect(bosses.length).toBe(3);
    for (const c of bosses) expect(staged.filter((f) => f.tags.includes(encounterTag(c.id))).length, c.id).toBe(3);
  });

  // Regression (the T7 frames unit, 2026-12-20): the policy walks the run as no player does and falls in the third act,
  // so the run's own won ending was never drawn.
  it("draws both endings", () => {
    for (const result of ["won", "lost"] as const) {
      const s = save(byId(`ending-${result}`)).inner.screen;
      expect(s.screen === "over" ? s.result : null).toBe(result);
    }
  });

  // Regression (the slice's fixer, 2026-12-20; `screen.harder-way`, B5.24-harder-shown): the walk recorded each act's first
  // board alone, and none of the 45 recorded run pages offered a hard fight among its ways.
  it("records a board that offers a harder fight beside a plain one", () => {
    const boards = all.filter((f) => f.tags.includes("page:board") && f.save !== null && offersHarder(engine.observe(save(f))));
    expect(boards.map((f) => f.id)).toContain("run-harder");
  });

  it("places a card picked up, the shop's clean-out open and the picture an act begins on as the page's own messages", () => {
    const sent: unknown[] = [];
    frames.place(["hand:12", "removal:open", "scene:2"], (m) => sent.push(m));
    expect(sent).toEqual([
      { kind: "local", msg: { t: "hand", held: { card: 12, way: { way: "whole" }, foe: null, things: [] } } },
      { kind: "local", msg: { t: "scene", act: 2 } },
      { kind: "local", msg: { t: "removal", open: true } },
    ]);
  });
});
