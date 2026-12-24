// UNDO in this game, on Regular and on Hard: where it stands, the strips of paper a held one opens (way-back.tsx), and what
// it says one did (engine.tsx `did`). How far it goes is packages/shell's; what each page says there is way-back.test.tsx's.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/way-list.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cardLabel, gameForRun, legalActions } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, Difficulty, Form, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { didBy } from "../../../../packages/shell/src/session/did.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { greedyPolicy, rand } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { WayStrip, stood } from "../way-back.tsx";

const { engine } = client;
const boxOf = (form: Form) => ((b) => (b.ok ? b.box : null)!)(boxFor(form === "phone" ? { w: 844, h: 390 } : { w: 1728, h: 934 }, form));

/** What the page of this store has standing in a form's box, as text. */
const drawn = (store: Store<Shape>, form: Form, what: (box: DesignBox) => ReactNode): string => {
  const box = boxOf(form);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, what(box))));
};

/** A run begun as the title begins it, and its next steps by greedy hands in a fight and by the dice between two. */
function run(difficulty: Difficulty, seed: number) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.newRun(difficulty, { seed, intro: false });
  const r = rand(seed);
  const settles = () => {
    store.settleNow();
    for (let n = 0; n < 40 && client.views.over(store.getSnapshot().model) !== null; n++) store.send({ kind: "local", msg: store.getSnapshot().model.rest === null ? { t: "scene" } : { t: "restSeen" } });
  };
  settles();
  const state = () => (store as unknown as { readonly session: { readonly now: { readonly state: GameState } } }).session.now.state;
  const on = (until: (s: GameState) => boolean): GameState => {
    for (let n = 0; n < 900 && !until(state()) && state().screen.screen !== "over"; n++) {
      const s = state(), g = gameForRun(game, s.run), legal = legalActions(g, s);
      expect(store.press((s.screen.screen === "encounter" ? greedyPolicy(r, legal, s, g) : legal[r.below(legal.length)]!).key as string)).toBeNull();
      settles();
    }
    return state();
  };
  /** Each UNDO on the page as a form has it; `off`: one that nothing comes of. */
  const undo = (form: Form): string[] =>
    [...drawn(store, form, (box) => createElement(Page, { box })).matchAll(/<button[^>]*data-control="undo"[^>]*>/g)].map(([tag]) => (/ disabled=/.test(tag) ? "off" : "on"));
  return { store, state, on, undo };
}
const FORMS = ["desk", "phone"] as const;

describe("UNDO", () => {
  it("stands on every page of a run of Regular, off where the way back begins, and on the page of one that is lost", () => {
    const r = run("regular", 7);
    for (const form of FORMS) expect(r.undo(form), form).toEqual(["off"]);
    const seen = new Set<string>();
    while (seen.size < 4 && r.state().screen.screen !== "over") {
      const was = r.store.getSnapshot().shell.undoDepth;
      r.on(() => r.store.getSnapshot().shell.undoDepth > was && !seen.has(r.state().screen.screen));
      const at = r.state().screen.screen;
      seen.add(at);
      for (const form of FORMS) expect(r.undo(form), `${at}, ${form}`).toEqual(["on"]);
    }
    expect(r.on(() => false).screen).toMatchObject({ screen: "over", result: "lost" });
    for (const form of FORMS) expect(r.undo(form), `lost, ${form}`).toEqual(["on"]);
  }, 60_000);

  it("is on a page of Hard only while there is something to take back there", () => {
    const r = run("hard", 7);
    for (const until of [() => true, (s: GameState) => s.screen.screen === "encounter", (s: GameState) => s.screen.screen !== "encounter", (s: GameState) => s.screen.screen === "over"]) {
      r.on(until);
      const back = r.store.getSnapshot().shell.undoDepth > 0;
      if (r.state().screen.screen !== "encounter") for (const form of FORMS) expect(r.undo(form), `${r.state().screen.screen}, ${form}`).toEqual(back ? ["on"] : []);
    }
    expect(r.state().screen).toMatchObject({ screen: "over", result: "lost" });
    expect(r.store.getSnapshot().shell.undoDepth).toBe(0);
  }, 60_000);

  it("says of every step what she did, not how its button reads", () => {
    const said = new Set<string>(), r = rand(4);
    for (const [seed, difficulty] of [[16, "regular"], [5, "hard"]] as const) {
      const fresh = engine.newRun({ seed, difficulty, variant: null }, { ...engine.profiles.fresh, runsPlayed: 9 });
      let s: Shape["state"] = { ...fresh, run: { ...fresh.run, hp: 9999 as never, maxHp: 9999 as never } };
      for (let n = 0; n < 500 && s.screen.screen !== "over"; n++) {
        const obs = engine.observe(s), g = gameForRun(game, s.run), legal = legalActions(g, s);
        for (const l of obs.legal) said.add(didBy(engine, obs, l.key as never).did);
        const next = engine.step(s, (s.screen.screen === "encounter" && r.below(12) > 0 ? greedyPolicy(r, legal, s, g) : legal[r.below(legal.length)]!).key as never);
        if (!next.ok) throw new Error(next.reason);
        s = next.state;
      }
    }
    expect([...said].filter((x) => /^(chose|said) "/.test(x) || x.length > 60)).toEqual([]);
    for (const x of ["rode on", "finished fixing", "walked on"]) expect(said).toContain(x);
    expect([...said].some((x) => /^put .+ on top$/.test(x)) || ![...said].some((x) => /on top/i.test(x))).toBe(true);
    expect([...said].filter((x) => x.startsWith("landed on")).every((x) => !x.includes(":"))).toBe(true);
    // A bargain goes by what it gives: what is owed for it is a sentence or two of its own.
    expect([...said].filter((x) => /^took \w+$/.test(x)).length).toBeGreaterThan(2);
    expect([...said].some((x) => x.includes(", for "))).toBe(false);
  }, 200_000);
});

describe("the way back's strips", () => {
  it("say each in a few words what stood there or what she went away with, with somebody or something on it and her health there", () => {
    const left = { with: 0, without: 0 };
    for (const seed of [16, 3, 5, 8]) {
      const r = run("regular", seed);
      r.on((s) => s.run.act === 1 && s.screen.screen === "encounter" && r.store.getSnapshot().shell.undoDepth > 45);
      expect(r.store.openWay(null)).toBe(true);
      const { list, on } = r.store.wayList()!;
      expect(list.lines.length).toBeGreaterThan(5);
      list.lines.forEach((line, i) => {
        const { obs, step } = on(line.at);
        const strip = drawn(r.store, "desk", () => createElement(WayStrip, { line, obs, step }));
        const words = strip.replace(/<style>.*?<\/style>/g, "").replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").slice(0, -`${obs.run.hp}`.length);
        expect(strip.match(/<(img|svg|canvas)/g)?.length, line.says).toBeGreaterThan(1);
        const next = list.lines[i - 1], at = stood(obs);
        // What one goes back for: what came to her there, by name. "The reward" on half the lines said nothing of it.
        const after = next === undefined || at === null || "turn" in at ? obs.run : on(next.at).obs.run;
        const came = [...after.deck.filter((c) => !obs.run.deck.some((x) => x.uid === c.uid)).map(cardLabel), ...after.relics.filter((p) => !obs.run.relics.some((x) => x.relic === p.relic)).map((p) => p.name)];
        const paid = at !== null && "stop" in at && at.stop === "the reward";
        if (came.length > 0) expect(words.toLowerCase().split(", ").sort(), line.says).toEqual(came.map((x) => x.toLowerCase()).sort());
        else if (paid) expect(words, on(line.at).step ?? "").not.toBe(line.name);
        expect(words, line.says).not.toMatch(/walked on/i);
        if (came.length > 0) left.with++;
        if (words === "Took nothing") left.without++;
        if (next === undefined || (at !== null && "turn" in at)) expect(words).toBe(line.name);
      });
    }
    expect(left.with).toBeGreaterThan(0);
    expect(left.without).toBeGreaterThan(0);
  }, 60_000);

  it("know a god's offer and what a fight paid from the stop she stands at", () => {
    const r = run("regular", 16), names = new Set<string>();
    r.on((s) => {
      const at = stood(engine.observe(s as Shape["state"]));
      if (at !== null && "stop" in at) names.add(at.stop);
      return names.has("the dark gods") && names.has("the reward");
    });
    expect([...names]).toEqual(expect.arrayContaining(["the dark gods", "the reward"]));
  });
});
