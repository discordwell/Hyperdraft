// A run a player keeps, won or lost (asked for so, 2026-12-24). What is promised of it: without the press nothing is kept; a kept one
// opens again and tells the run that was played; and it does so in a later build too, which may have none of its parts, ships and people.
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts kept

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readRunLog } from "../../../../packages/protocol/src/runlog/format.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { Shelf, textOfRun } from "../../../../packages/shell/src/kept/shelf.ts";
import { storyOf as stored } from "../../../../packages/shell/src/kept/story.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { run } from "../../content/game.ts";
import { pilot } from "../../players/run.ts";
import type { Shape } from "../engine.ts";
import { engine } from "../engine.ts";
import { OWN } from "../kept/own.ts";
import type { Story } from "../kept/story.ts";
import { TELLS } from "../kept/tell.ts";
import { storyOf } from "../kept/story.ts";
import { fresh, update } from "../local.ts";
import { skins } from "../theme.ts";

const game = {
  id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk", "phone"], hooks: null,
  slice: { init: () => fresh, model: (i: { readonly obs: unknown }) => ({ obs: i.obs }), update },
  kept: { tells: TELLS }, cues: { panels: () => [], beats: () => [] }, views: { route: () => ({ view: "run" }), over: () => null },
} as unknown as GameClient<Shape>;

/** A run played to its end by one of the game's own players, as the browser records it. */
function played(difficulty: "regular" | "hard", seed: number) {
  let t = Date.parse("2026-12-24T18:00:00Z"), n = 0;
  const storage = memoryStore(), box = new RunLogBox({ ns: game.ns, storage, url: null, transport: null, commit: "test0001", now: () => (t += 1500), randomId: () => `0000-kept-${++n}-${seed}`, enabled: true });
  const s = Session.newRun(game, { seed, difficulty, variant: null }, { mode: "run", store: storage, profile: engine.profiles.fresh, runlog: box }), next = pilot(undefined, "QUICK", seed);
  let state = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh);
  for (let i = 0; i < 9000 && run.ended(state) === null; i++) { const key = next(state), r = engine.step(state, key as never); if (!r.ok) throw new Error(`${key} refused`); expect(s.act(key as never).ok).toBe(true); state = r.state; }
  const end = run.ended(state); if (end === null) throw new Error("it never ended");
  return { won: end === "won", state, storage, lines: s.recordLines()! };
}
function told(text: string): Story {
  const steps = tellRun(game, readRunLog(text).log, null); let at = steps.next(); while (at.done !== true) at = steps.next();
  expect(at.value!.story.whole).toBe(true);
  // As it comes back out of the browser.
  return storyOf(stored(JSON.stringify(at.value!.story))!.own)!;
}
/** The first on Hard that was won and the first that was lost: which seeds those are changes with the cards. */
const byEnd = new Map<boolean, ReturnType<typeof played>>();
for (let seed = 1; seed <= 60 && byEnd.size < 2; seed++) { const r = played("hard", seed); if (!byEnd.has(r.won)) byEnd.set(r.won, r); }

const store = new Store<Shape>({ game, clock: new ManualClock(), storage: memoryStore(), strict: true, randomSeed: () => 7, replayer: fakeReplayer });
/** All that its page says, on it and where one points. */
const said = (story: Story, won: boolean): string => renderToStaticMarkup(<StoreContext.Provider value={store as unknown as Store<GameShape>}><OWN.Page story={story} won={won} room={{ w: 1640, h: 820 }} phone={false} note={null} /></StoreContext.Provider>).replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

describe.each([["won", true], ["lost", false]] as const)("a run that was %s", (_, won) => {
  const { state, storage, lines } = byEnd.get(won)!, shelf = new Shelf(game.ns, storage);

  it("is kept by the press alone, and opens again as the run that was played", () => {
    expect(shelf.runs()).toEqual([]);
    expect(shelf.keep(lines, null)).toBe("kept");
    const [kept] = new Shelf(game.ns, storage).runs(), story = told(shelf.text(kept!.runId)!), obs = engine.observe(state), { end } = story;
    expect(kept!.result).toBe(won ? "won" : "lost");
    expect([end.day, end.people, end.deck.reduce((n, d) => n + d.n, 0), end.containers, end.to]).toEqual([obs.day, obs.people.map((p) => p.id), obs.deck.length, obs.containers, obs.tally.lostTo]);
    for (const line of end.lost) expect(said(story, won)).toContain(line);
    expect(end.lost.length > 0).toBe(!won);
    // Regression (2026-12-26): the blow that ended a run was counted whole, -96 beside 58 blood, and whoever read it took it for a mistake.
    for (const p of story.stops.flatMap((q) => q.parts)) if (p.t === "fight") expect(p.turns.reduce((n, t) => n + t.cost, 0), p.group).toBeCloseTo(p.from - p.to);
  });

  it("opens in a later build that has none of its parts, ships and people any more, by the names they had", () => {
    const story = told(textOfRun(lines)), ids = new Set([...Object.keys(story.names), ...Object.values(story.cards).map((c) => c.id)]);
    // Each id in it is another one, but for `what`, where the story has words of its own.
    const page = said(JSON.parse(JSON.stringify(story).replaceAll(/(?<!"what":)"(\w+)"(?=[:,\]}])/g, (all, id: string) => (ids.has(id) ? `"gone${id}"` : all))) as Story, won);
    for (const name of [...story.end.deck.map(({ card }) => story.cards[card]!.name), ...story.end.people.map((id) => story.names[id]!.name)]) expect(page).toContain(name);
    expect(/.{0,60}(?:>gone\w|undefined).{0,20}/.exec(page)?.[0]).toBeUndefined();
  });
});
