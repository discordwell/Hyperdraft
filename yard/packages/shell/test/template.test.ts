// What a new game's client starts from (harness/scaffold/client): copied, it compiles with no edit, and it plays the
// scaffold's pack through the shell.

import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../../tmp/src/test.ts";
import type { Shape } from "../../../harness/scaffold/client/engine.tsx";
import { END_COLUMN, HAND_LAY, HERO, layoutOf } from "../../../harness/scaffold/client/table.tsx";
import { INERT_MS, Store } from "../src/app/store.ts";
import type { GameClient } from "../src/game.ts";
import { layHand } from "../src/ui/hand/lay.ts";
import { ManualClock, fakeReplayer } from "./fixture/replayer.ts";
import { boxAt, render, tagsWith } from "./helpers.ts";

const YARD = join(import.meta.dirname, "../../..");
// By a path the shell's own TypeScript project does not follow: the template is checked by its own, and by the copy below.
const template = ((await import(/* @vite-ignore */ join(YARD, "harness/scaffold/client/index.tsx"))) as { readonly default: GameClient<Shape> }).default;

function opened() {
  const clock = new ManualClock(), store = new Store<Shape>({ game: template, clock, storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  return { clock, store };
}
type Legal = ReturnType<Store<Shape>["getSnapshot"]>["legal"];
const next = (legal: Legal): string => (legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal.find((l) => l.action.t === "takeCard") ?? legal[0]!).key;
/** Lets what is played play out, `see` called on every frame of it with how many cards the hand shows. */
function plays({ store, clock }: ReturnType<typeof opened>, see: (cards: number) => void = () => {}): void {
  for (let ms = 0; store.getSnapshot().shell.busy; clock.advance(16)) {
    if ((ms += 16) > 60_000) throw new Error("it does not end");
    see(tagsWith(render(store as never), { "data-card-zone": "hand" }).length);
  }
  clock.advance(INERT_MS + 1);
}

it("compiles as it is copied into a game's folder", { timeout: 180_000 }, () => {
  const root = testDir("yard-template-"), game = join(root, "games/copied");
  mkdirSync(game, { recursive: true });
  for (const [from, to] of [["packages", join(root, "packages")], ["tsconfig.base.json", join(root, "tsconfig.base.json")], ["harness/scaffold/content", join(game, "content")], ["harness/scaffold/wiki", join(game, "wiki")]] as const) symlinkSync(join(YARD, from), to);
  cpSync(join(YARD, "harness/scaffold/client"), join(game, "client"), { recursive: true });
  const r = spawnSync(join(YARD, "node_modules/.bin/tsc"), ["-p", join(game, "client")], { encoding: "utf8" });
  expect([`${r.stdout}${r.stderr}`, r.status]).toEqual(["", 0]);
});

// Bug (2026-12-08): at 1024 by 768 the hand's fifth card lay under UNDO.
it.each([1024, 1280, 1440])("the hand is clear of the column of UNDO and END TURN on a page %i wide", (w) => {
  const { hand } = layoutOf({ size: { w, h: 768 }, scale: 1, offset: { x: 0, y: 0 }, fx: 0, fy: 0 }, [1]);
  for (const n of [3, 5, 8, 10]) for (const card of layHand(n, hand.w, HAND_LAY)) expect(hand.x + card.x + card.w, `${n} cards`).toBeLessThanOrEqual(w - END_COLUMN);
});

it("plays a fight to its reward and on, with the engine's numbers on every page and every foe in sight", () => {
  const { store, clock } = opened(), pages: string[] = [];
  store.setSettings({ speed: "instant" });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  for (let i = 0; i < 400 && store.getSnapshot().legal.length > 0; i++) {
    const { model, shell, obs, legal } = store.getSnapshot(), page = template.views.route(model, shell), markup = render(store as never);
    const name = page.view === "service" ? page.service : page.view;
    if (pages.at(-1) !== name) pages.push(name);
    if (page.view === "fight") {
      const truth = template.facts.truth(obs!);
      for (const m of markup.matchAll(/data-value-of="([^"]+)"[^>]*>(\d+)/g)) expect(Number(m[2]), m[1]).toBe(truth[m[1]!]);
      for (const f of template.facts.figures!(obs!)) {
        expect(tagsWith(markup, { "data-plate-of": f.figure }), f.figure).toHaveLength(1);
        for (const s of Object.keys(f.statuses)) expect(tagsWith(markup, { "data-status-of": f.figure, "data-status": s }).length, `${f.figure} ${s}`).toBeGreaterThan(0);
      }
      // A cold read, 2026-12-08: every game that copied it said "play Scaffold Strike #2 -> Scaffold Dummy 1".
      expect([...markup.matchAll(/data-action-name="([^"]*)"/g)].map((m) => m[1]!).filter((n) => /#\d|-&gt;|->/.test(n))).toEqual([]);
    }
    if (page.view === "run") for (const o of template.views.layer(model).open) expect(tagsWith(markup, { "data-action-key": o.key })).toHaveLength(1);
    expect(store.press(next(legal))).toBeNull();
    clock.advance(INERT_MS + 1);
  }
  expect(pages.slice(0, 3)).toEqual(["fight", "reward", "run"]);
  expect([store.errors, store.replayer.errors]).toEqual([[], []]);
});

// Two bugs, 2026-12-08, both played by mouse. The old hand stood through the foes' whole turn, and then all five cards and
// both piles changed at once. And a day that ended on the next day's first fight showed that fight as it ends, every foe and
// the whole hand, and half a second later took all of it away to deal it again.
it("a fight is seen as it is played: the hand goes and comes in the foes' turn, and nothing of a fight is there before it starts", () => {
  const turn = opened(), hands: number[] = [];
  turn.store.newRun("regular", { seed: 1, mode: "fixture" });
  plays(turn);
  turn.store.press(turn.store.getSnapshot().legal.find((l) => l.action.t === "endTurn")!.key);
  plays(turn, (cards) => hands.push(cards));
  expect(Math.min(...hands)).toBe(0);
  expect(new Set(hands).size).toBeGreaterThan(3);

  const e = template.engine, kinds = (log: readonly unknown[]): readonly string[] => log.flatMap((x) => ("children" in (x as object) ? kinds((x as { children: unknown[] }).children) : [(x as { e: string }).e]));
  let s = e.newRun({ seed: 1, difficulty: "regular", variant: null }, e.profiles.fresh), over: string | null = null;
  for (let i = 0; i < 2000 && over === null; i++) {
    const legal = e.legal(e.observe(s));
    over = legal.map((l) => l.key).find((key) => ((r) => r.ok && ((k) => k.includes("day") && k.indexOf("day") < k.indexOf("encounterStarted"))(kinds(r.log)))(e.step(s, key))) ?? null;
    const r = e.step(s, next(legal as Legal) as never);
    if (over === null && r.ok) s = r.state;
  }
  const day = opened();
  day.store.loadFixture(s);
  expect(day.store.press(over!)).toBeNull();
  let foes: readonly string[] = [], hand = 0;
  plays(day, (cards) => {
    const { model, shell } = day.store.getSnapshot();
    if (template.views.route(model, shell).view !== "fight") return;
    const now = (template.views.stage(model, boxAt(1440, 900))?.figures ?? []).map((f) => f.id).filter((id) => id !== HERO);
    expect(now).toEqual(expect.arrayContaining([...foes]));
    expect(cards).toBeGreaterThanOrEqual(hand);
    [foes, hand] = [now, cards];
  });
  expect([foes.length > 0, hand > 0]).toEqual([true, true]);
});
