// The page of a kept run in a game that draws it itself (`GameClient.kept.own`), and in every other: the shell's own page, to the letter as it is without the hook.

import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import type { GameClient, GameShape, KeptOwn } from "../src/game.ts";
import { KeptRunPage } from "../src/kept/Kept.tsx";
import { textOfRun } from "../src/kept/shelf.ts";
import { tellRun } from "../src/kept/tell.ts";
import { RunLogBox } from "../src/session/runlog.ts";
import { memoryStore } from "../src/session/save.ts";
import { Session } from "../src/session/session.ts";
import { readRunLog } from "../../protocol/src/runlog/format.ts";
import { rand, testStore } from "./helpers.ts";

describe("the page of a kept run", async () => {
  const template = ((await import(/* @vite-ignore */ join(import.meta.dirname, "../../../harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<GameShape> }).default, { engine } = template;
  let ids = 0;
  /** A run played by chance to its end. */
  const lines = (seed: number) => {
    const runlog = new RunLogBox({ ns: template.ns, storage: memoryStore(), url: null, transport: null, commit: "test0001", now: () => Date.parse("2026-12-20T10:00:00Z") + 1500 * ids, randomId: () => `0000-own-${++ids}`, enabled: true });
    const s = Session.newRun(template, { seed, difficulty: "hard", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh, runlog }), r = rand(seed);
    for (let i = 0; i < 2_000 && !s.over(); i++) { const all = s.legal(), plays = all.filter((l) => l.key.startsWith("play")), of = plays.length > 0 && r() < 0.9 ? plays : all; s.act(of[Math.floor(r() * of.length)]!.key); }
    return s.recordLines()!;
  };
  const own: KeptOwn = { tells: () => { let n = 0; return { step: () => void n++, story: () => ({ steps: n }) }; }, Page: ({ story, won, phone }) => <p data-own="">{JSON.stringify([story, won, phone])}</p> };
  /** The page as the game draws the run, told by `by` and laid on the shelf. */
  const page = (game: GameClient<GameShape>, run: ReturnType<typeof lines>, phone: boolean, by: KeptOwn | null): string => {
    const store = testStore({ game: game as never, storage: memoryStore() }).store as unknown as Store<GameShape>, { shelf } = store, steps = tellRun(game, readRunLog(textOfRun(run)).log, null, by);
    let at = steps.next();
    while (at.done !== true) at = steps.next();
    shelf.keep(run);
    const { runId } = shelf.runs()[0]!;
    shelf.tell(runId, at.value!.story);
    return renderToStaticMarkup(<StoreContext.Provider value={store}><KeptRunPage runId={runId} room={phone ? { w: 820, h: 360 } : { w: 1600, h: 840 }} phone={phone} /></StoreContext.Provider>);
  };
  const run = lines(3);

  it("is the shell's where the game draws none", () => {
    for (const phone of [false, true]) {
      const html = page(template, run, phone, null);
      expect(html).toContain("data-kept-fight");
      expect(html).not.toContain("data-own");
    }
  });

  it("is the game's where it draws it, once that part of its script is here, under the shell's head", async () => {
    const part = later(() => Promise.resolve(own)), game = { ...template, kept: { own: part } };
    expect(page(game, run, false, own)).toContain("Loading the run");
    await part.want();
    const html = page(game, run, false, own), steps = run.filter((l) => l.t === "act").length, end = run.at(-1)!, won = end.t === "end" && end.summary?.result === "won";
    expect(html).toContain(`<p data-own="">${JSON.stringify([{ steps }, won, false]).replaceAll('"', "&quot;")}</p>`);
    expect(html).toContain('data-control="kept-delete"');
    expect(html).not.toContain("data-kept-fight");
  });

  it("is the shell's for a run that was told before the game drew any", async () => {
    const part = later(() => Promise.resolve(own));
    await part.want();
    expect(page({ ...template, kept: { own: part } }, run, false, null)).toBe(page(template, run, false, null));
  });
});
