// The client template (harness/scaffold/client; docs/yard/harness/X5-shell.md section 3) is a game the shell draws:
// copied to a game's folder it typechecks with no edit, and through the shell's store it plays the scaffold's pack from
// a new run through a fight to its reward and on, every page routed, every step's replay ending on the engine's view,
// every number the page shows the engine's. It is the stub's client (games/stub), the shell's proof.

import { cpSync, mkdirSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { GameClient, GameShape } from "../src/game.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { HERO } from "../../../harness/scaffold/client/table.tsx";
import { INERT_MS, Store } from "../src/app/store.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { render, tagsWith } from "./helpers.ts";
import { layHand } from "../src/ui/hand/lay.ts";
import { testDir } from "../../tmp/src/test.ts";

const YARD = join(import.meta.dirname, "../../..");

// Loaded by a path the shell's own TypeScript project does not follow: the template's views resolve React as a game's
// client does (its tsconfig.json), and its types are checked by its own project and by the copy below.
const TEMPLATE = join(YARD, "harness/scaffold/client/index.tsx");
const template = ((await import(/* @vite-ignore */ TEMPLATE)) as { readonly default: GameClient<Shape> }).default;

describe("the client template", () => {
  it("typechecks copied into a game's folder, with no edit", () => {
    // A game's folder at the template's depth under a root that holds the repository's packages and base config.
    const root = testDir("yard-template-");
    try {
      symlinkSync(join(YARD, "packages"), join(root, "packages"));
      symlinkSync(join(YARD, "tsconfig.base.json"), join(root, "tsconfig.base.json"));
      const game = join(root, "games", "copied");
      mkdirSync(game, { recursive: true });
      symlinkSync(join(YARD, "harness/scaffold/content"), join(game, "content"));
      // The page reads the game's word list (client/pack.tsx), which a new game's folder holds from its start.
      symlinkSync(join(YARD, "harness/scaffold/wiki"), join(game, "wiki"));
      cpSync(join(YARD, "harness/scaffold/client"), join(game, "client"), { recursive: true });
      const r = spawnSync(join(YARD, "node_modules/.bin/tsc"), ["-p", join(game, "client")], { encoding: "utf8" });
      expect(`${r.stdout}${r.stderr}`).toBe("");
      expect(r.status).toBe(0);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }, 180_000);

  it("plays the pack through the shell: a fight to its reward and on, on the engine's numbers", () => {
    const clock = new ManualClock();
    const store = new Store<Shape>({ game: template, clock, storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const pages: string[] = [];
    const layers: number[] = [];
    for (let i = 0; i < 400 && store.getSnapshot().legal.length > 0; i++) {
      const snap = store.getSnapshot();
      const page = template.views.route(snap.model, snap.shell);
      const name = page.view === "service" ? page.service : page.view;
      if (pages.at(-1) !== name) pages.push(name);
      if (page.view === "fight") {
        const markup = render(store as never);
        // Every number the fight shows is the engine's (facts.truth) once nothing plays.
        const truth = template.facts.truth(snap.obs!);
        for (const m of markup.matchAll(/data-value-of="([^"]+)"[^>]*>(\d+)/g)) expect(Number(m[2]), m[1]).toBe(truth[m[1]!]);
        expect(tagsWith(markup, { "data-plate-of": HERO, "data-plate-owner": "hero" })).toHaveLength(1);
        expect(tagsWith(markup, { "data-zone": "hand" })).toHaveLength(1);
        expect(markup).toContain("data-intent-of=");
        // A control's words are a player's: no card number or arrow (the HG cold read: "play Scaffold Strike #2 ->
        // Scaffold Dummy 1" on every shell game that copied the template).
        const names = [...markup.matchAll(/data-action-name="([^"]*)"/g)].map((m) => m[1]!);
        expect(names.length).toBeGreaterThan(0);
        for (const n of names) expect(n).not.toMatch(/#\d|-&gt;|->/);
        // The figures the facts say the state holds (screen.truth's held side, ask T7-screen-truth) are those the page
        // draws: a plate each, each held status a chip under its figure, each held intent chip's glyph in its row.
        const figures = template.facts.figures!(snap.obs!);
        expect(figures.length).toBeGreaterThan(1);
        for (const f of figures) {
          expect(tagsWith(markup, { "data-plate-of": f.figure }), f.figure).toHaveLength(1);
          for (const s of Object.keys(f.statuses)) expect(tagsWith(markup, { "data-status-of": f.figure, "data-status": s }).length, `${f.figure} ${s}`).toBeGreaterThan(0);
          for (const c of f.intent?.chips ?? []) expect(tagsWith(markup, { "data-chip-glyph": c.glyph }).length, `${f.figure} ${c.glyph}`).toBeGreaterThan(0);
        }
        expect(template.views.stage(snap.model, { size: { w: 1440, h: 900 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1 })?.figures.length).toBeGreaterThan(1);
      }
      if (page.view === "run") {
        // The run layer is drawn from Views.layer alone: each open place is a control taking its legal action, and the
        // last places passed are the dug cells above it.
        const layer = template.views.layer(snap.model);
        const markup = render(store as never);
        expect(layer.open.length).toBeGreaterThan(0);
        for (const o of layer.open) {
          expect(snap.legal.map((l) => l.key)).toContain(o.key);
          expect(tagsWith(markup, { "data-action-key": o.key })).toHaveLength(1);
        }
        expect(tagsWith(markup, { "data-cell": "dug" })).toHaveLength(Math.min(2, layer.passed.length));
        if (layer.passed.length > 0) layers.push(layer.passed.length);
      }
      const legal = snap.legal;
      const key = (legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal.find((l) => l.action.t === "takeCard") ?? legal[0]!).key;
      expect(store.press(key), key).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    expect(pages.slice(0, 3)).toEqual(["fight", "reward", "run"]);
    expect(layers.length, "a run page with rows dug above it").toBeGreaterThan(0);
    expect(store.errors).toEqual([]);
    expect(store.replayer.errors).toEqual([]);
  });

  // Regression (2026-12-08, screen.clipping on the stub at 1024 by 768): the last of two enemies stood at 90% of the
  // box with a plate 230 wide, so its plate ran 13 px past the right edge; three plates overlapped.
  it("stands every figure's plate whole inside the box and apart from the others, with one to four enemies", async () => {
    const { layoutOf } = (await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/table.tsx"))) as typeof import("../../../harness/scaffold/client/table.tsx");
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900]] as const)
      for (let n = 1; n <= 4; n++) {
        const l = layoutOf({ size: { w, h }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0 }, Array.from({ length: n }, (_, i) => i + 1));
        const plates = l.figures.map((f) => f.plate);
        for (const p of plates) expect(p.x >= 0 && p.x + p.w <= w && p.y + p.h <= l.bandTop, `${n} at ${w}x${h}: ${JSON.stringify(p)}`).toBe(true);
        for (let i = 1; i < plates.length; i++) expect(plates[i]!.x, `${n} at ${w}x${h}: plate ${i} overlaps the one before`).toBeGreaterThanOrEqual(plates[i - 1]!.x + plates[i - 1]!.w);
      }
  });

  // Regression (2026-12-08, the X5 check played by mouse): the fight drew the hand and its piles from the page's
  // observation, the one before the step, so through the enemies' whole turn the old hand stood with the new turn's
  // energy, and at the replay's end all five cards and both piles changed in one frame. They follow the presented view.
  it("draws the hand and its piles as the replay folds them, not as they stood before the step", async () => {
    const { presentedHand } = (await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/table.tsx"))) as typeof import("../../../harness/scaffold/client/table.tsx");
    const e = template.engine;
    const s0 = e.newRun({ seed: 1, difficulty: "regular", variant: null }, e.profiles.fresh);
    const o0 = e.observe(s0);
    expect(o0.screen.view).toBe("encounter");
    const end = e.legal(o0).find((l) => l.action.t === "endTurn")!;
    const r = e.step(s0, end.key);
    if (!r.ok) throw new Error(r.reason);
    const o1 = e.observe(r.state);
    const uids = (o: typeof o0) => (o.screen.view === "encounter" ? o.screen.hand.map((h) => h.uid as unknown as number) : []);
    expect(uids(o1)).not.toEqual(uids(o0));
    // Before the replay folds anything: the old hand. Once it has folded the whole turn: the new hand, as the engine says.
    const at = (view: ReturnType<typeof e.present>) => presentedHand({ obs: o1, shown: o0, view })!;
    expect(at(e.present(s0)).hand.map((h) => h.uid)).toEqual(uids(o0));
    let v = e.present(s0);
    const events = r.log.flatMap(function flat(x): typeof r.log[number][] {
      return "children" in x ? x.children.flatMap(flat) : [x];
    });
    for (const ev of events) v = e.fold(v, ev as never);
    const done = at(v);
    expect(done.hand.map((h) => h.uid)).toEqual(uids(o1));
    if (o1.screen.view === "encounter") expect([done.draw, done.discard]).toEqual([o1.screen.window.length + o1.screen.unseenCount, o1.screen.discard.length]);
  });

  // Regression (the X5b check, 2026-12-08, played by mouse): a step that ends a day and opens the next day's first
  // fight (a rest on the row of days off, a reward) cuts twice. The day's cut shows the fight page while the replay has
  // not folded the fight's start in, and the page drew the fight as it ends: every enemy with its plate and intent, the
  // whole hand, the energy and the piles. Half a second later the start folded in and all of it went, to be dealt again.
  // Nothing of a fight is drawn before its start folds in, so through the replay of a fight's start nothing goes.
  it("draws nothing of a fight before its start folds in, so nothing drawn at a fight's start goes again: the template's fight and the bench's", async () => {
    const bench = ((await import(/* @vite-ignore */ join(YARD, "packages/shell/test/bench/index.tsx"))) as { readonly default: GameClient<GameShape> }).default;
    type L = { readonly key: string; readonly action: { readonly t: string; readonly spend?: readonly unknown[]; readonly action?: { readonly t: string } } };
    const templatePick = (legal: readonly L[]) => legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.spend?.length === 0) ?? legal.find((l) => l.action.t === "takeCard") ?? legal[0]!;
    const benchPick = (legal: readonly L[]) => legal.find((l) => l.action.t === "place") ?? legal.find((l) => l.action.t === "fire") ?? legal.find((l) => l.action.action?.t === "takeCard") ?? legal.find((l) => l.action.t === "inner") ?? legal[0]!;
    const flat = (log: readonly unknown[]): { readonly e: string }[] => log.flatMap((x) => ("children" in (x as object) ? flat((x as { children: unknown[] }).children) : [x as { e: string }]));
    for (const [game, pick] of [[template as unknown as GameClient<GameShape>, templatePick], [bench, benchPick]] as const) {
      const e = game.engine;
      // A state and an action whose step cuts at a day's end before the next fight starts.
      let found: { readonly s: unknown; readonly key: string } | null = null;
      for (let seed = 1; seed < 40 && found === null; seed++) {
        let s = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
        for (let i = 0; i < 600 && found === null; i++) {
          const legal = e.legal(e.observe(s)) as unknown as readonly L[];
          if (legal.length === 0) break;
          for (const l of legal) {
            const r = e.step(s, l.key as never);
            if (!r.ok) continue;
            const kinds = flat(r.log).map((x) => x.e);
            if (kinds.includes("day") && kinds.indexOf("day") < kinds.indexOf("encounterStarted")) found = { s, key: l.key };
          }
          const r = e.step(s, pick(legal).key as never);
          if (!r.ok) break;
          s = r.state;
        }
      }
      if (found === null) throw new Error(`${game.id}: no step ends a day and opens a fight`);
      const clock = new ManualClock();
      const store = new Store<GameShape>({ game, clock, storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
      store.loadFixture(found.s);
      expect(store.press(found.key)).toBeNull();
      const box = { size: { w: 1440, h: 900 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1 };
      let enemies = new Set<string>();
      let hand = 0;
      let fightFrames = 0;
      for (let t = 0; t < 20_000 && store.getSnapshot().shell.busy; t += 16) {
        const snap = store.getSnapshot();
        if (game.views.route(snap.model, snap.shell).view === "fight") {
          fightFrames++;
          const now = new Set((game.views.stage(snap.model, box)?.figures ?? []).map((f) => f.id).filter((id) => id !== HERO));
          const markup = render(store as never);
          const plated = new Set(tagsWith(markup, {}).flatMap((tag) => /data-plate-of="([^"]+)"/.exec(tag)?.[1] ?? []).filter((id) => id !== HERO));
          const cards = tagsWith(markup, { "data-card-zone": "hand" }).length;
          for (const id of enemies) expect(now.has(id), `${game.id}: ${id} stood on the stage, then went, at ${t} ms`).toBe(true);
          for (const id of plated) expect(now.has(id), `${game.id}: ${id}'s plate with no figure at ${t} ms`).toBe(true);
          expect(cards, `${game.id}: the hand shrank at ${t} ms`).toBeGreaterThanOrEqual(hand);
          enemies = now;
          hand = cards;
        }
        clock.advance(16);
      }
      expect(fightFrames, game.id).toBeGreaterThan(3);
      expect(enemies.size, game.id).toBeGreaterThan(0);
    }
  });

  // Regression (2026-12-08, the stub's fight at 1024 by 768): the hand's fifth slot ran under UNDO.
  it("keeps the hand's slots clear of the band's right column, UNDO and END TURN", async () => {
    const { END_COLUMN, HAND_LAY, layoutOf } = (await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/table.tsx"))) as typeof import("../../../harness/scaffold/client/table.tsx");
    for (const w of [1024, 1280, 1440]) {
      const l = layoutOf({ size: { w, h: 768 }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0 }, [1]);
      for (const n of [3, 5, 8, 10]) for (const r of layHand(n, l.hand.w, HAND_LAY)) expect(l.hand.x + r.x + r.w, `${n} cards at ${w}`).toBeLessThanOrEqual(w - END_COLUMN);
    }
  });

  // Regression (the X5 check, 2026-12-08): every chip of an intent had the whole intent's sentence as its tooltip, so
  // the Block chip said "Brace: 3 damage and gains 4 Block". Each chip says its own part.
  it("gives each chip of an intent its own words", async () => {
    const { intentOf } = (await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/table.tsx"))) as typeof import("../../../harness/scaffold/client/table.tsx");
    const i = intentOf({ action: "brace", name: "Brace", text: "3 damage and gains 4 Block", hesitate: false, nothing: null, parts: [{ part: "hit", how: null, hits: 1, perHit: 3, byThen: [] }, { part: "block", amount: 4, to: "self" }] } as never, false)!;
    const tips = i.chips.map((c) => c.tip);
    expect(tips).toEqual(["Brace: 3 damage.", "Brace: gains 4 Block."]);
    expect(new Set(tips).size).toBe(i.chips.length);
  });
});
