// The client template (harness/scaffold/client; docs/yard/harness/X5-shell.md section 3) is a game the shell draws:
// copied to a game's folder it typechecks with no edit, and through the shell's store it plays the scaffold's pack from
// a new run through a fight to its reward and on, every page routed, every step's replay ending on the engine's view,
// every number the page shows the engine's. It is the stub's client (games/stub), the shell's proof.

import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { INERT_MS, Store } from "../src/app/store.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { render, tagsWith } from "./helpers.ts";

const YARD = join(import.meta.dirname, "../../..");

// Loaded by a path the shell's own TypeScript project does not follow: the template's views resolve React as a game's
// client does (its tsconfig.json), and its types are checked by its own project and by the copy below.
const TEMPLATE = join(YARD, "harness/scaffold/client/index.tsx");
const template = ((await import(/* @vite-ignore */ TEMPLATE)) as { readonly default: GameClient<Shape> }).default;

describe("the client template", () => {
  it("typechecks copied into a game's folder, with no edit", () => {
    // A game's folder at the template's depth under a root that holds the repository's packages and base config.
    const root = mkdtempSync(join(tmpdir(), "yard-template-"));
    try {
      symlinkSync(join(YARD, "packages"), join(root, "packages"));
      symlinkSync(join(YARD, "tsconfig.base.json"), join(root, "tsconfig.base.json"));
      const game = join(root, "games", "copied");
      mkdirSync(game, { recursive: true });
      symlinkSync(join(YARD, "harness/scaffold/content"), join(game, "content"));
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
        expect(tagsWith(markup, { "data-plate-of": "hero" })).toHaveLength(1);
        expect(tagsWith(markup, { "data-zone": "hand" })).toHaveLength(1);
        expect(markup).toContain("data-intent-of=");
        expect(template.views.stage(snap.model, { size: { w: 1440, h: 900 }, scale: 1, offset: { x: 0, y: 0 }, fx: 1, fy: 1 })?.figures.length).toBeGreaterThan(1);
      }
      const legal = snap.legal;
      const key = (legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0) ?? legal.find((l) => l.action.t === "takeCard") ?? legal[0]!).key;
      expect(store.press(key), key).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    expect(pages.slice(0, 3)).toEqual(["fight", "reward", "run"]);
    expect(store.errors).toEqual([]);
    expect(store.replayer.errors).toEqual([]);
  });
});
