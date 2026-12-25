// A page that is left stays as it was until the picture changes (2026-12-23, as asked, as Beast!'s leaves.test.tsx has it):
// every way off every page of a run, on a desk and on a phone, read as the step that leaves is told and as the browser takes
// its picture of the page (packages/shell/src/app/turn.ts). What could be pressed on it stands there still and nothing else
// does, so a page that goes by itself brings up no button nobody could press in time; no word or number of the next page is on it; and at the setting
// Instant it is not drawn again.
//
// The pages are the scripted run's (scripted.ts), and what a fight's end leaves is played from its own frame.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Snapshot } from "../../../../packages/shell/src/app/store.ts";
import type { TurnWorld } from "../../../../packages/shell/src/app/turn-world.ts";
import { installTurns, standing } from "../../../../packages/shell/src/app/turn.ts";
import type { ActionKey, DesignBox, GameShape, Input } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import { rowOf as laidAs } from "../../mechanics/course/row.ts";
import client from "../index.tsx";
import type { DelveState, Msg, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { eased, obsOf, rowOf } from "./deep-run.ts";
import { script } from "./scripted.ts";

const { engine, views } = client;
type Snap = Snapshot<Shape>;

/** One way off a page: the state it is taken from (null: the title), what is pressed before it and settled, and the press that leaves. */
type Way = { readonly from: DelveState | null; readonly first?: readonly (ActionKey | Input<Msg>)[]; readonly leaves: ActionKey | Input<Msg> };

const press = (store: Store<Shape>, what: Way["leaves"]): string | null => (typeof what === "string" ? store.press(what) : store.send(what));
const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
const pageAt = (snap: Snap): string => standing(views, snap).page;

const FRAMES = script(null).frames.filter((f) => f.save !== null);
const saveOf = (id: string): DelveState => {
  const f = FRAMES.find((x) => x.id === id);
  if (f === undefined) throw new Error(`the script has no frame ${id}`);
  return f.save as DelveState;
};

/** What an action does, for its kind: a stop of the map by the word for it, the course's own by theirs. */
function doesOf(s: DelveState, key: string): string {
  const [t, ...rest] = key.replace(/^mech:course:/, "").split(":");
  if (t === "travel") {
    const { kinds, last } = game.content.map!, kind = s.inner.run.map!.stops.find((x) => x.id === rest[0])!.kind;
    return `to: ${(kinds[kind] ?? last).word}`;
  }
  return [t, ...(t === "event" || t === "offDuty" ? rest : [])].filter((x) => !/^\d*$/.test(x!)).join(" ");
}

/** Every kind of step off the script's pages between fights, from the first page that has it. */
function between(): Map<string, Way> {
  const found = new Map<string, Way>();
  for (const f of FRAMES) {
    const s = f.save as DelveState;
    if (inFight(s.inner) || s.inner.screen.screen === "over") continue;
    const store = storeOf(s), at = pageAt(store.getSnapshot());
    for (const l of store.getSnapshot().legal) {
      const kind = `${at}, ${doesOf(s, l.key as string)}`;
      if (!found.has(kind)) found.set(kind, { from: s, leaves: l.key });
    }
  }
  return found;
}

/** The state whose Work ends the fight `s` stands in: `wins` with each foe at its last point, else with nothing laid until she falls. */
function lastWork(s: DelveState, wins: boolean): Way {
  let at: DelveState = s;
  for (let i = 0; i < 60; i++) {
    const inner = wins ? eased(at.inner, 0) : at.inner;
    at = { ...at, inner, row: wins ? laidAs(rowOf(inner, obsOf(inner)))! : [] };
    const r = engine.step(at, KEY.work);
    if (!r.ok) throw new Error(r.reason);
    if (!inFight(r.state.inner)) return { from: at, leaves: KEY.work };
    at = r.state;
  }
  throw new Error("the fight never ended");
}
const bossOf = (act: number): DelveState => saveOf(`encounter-${Object.values(game.content.cases).find((c) => c.act === act && c.tier === "boss")!.id}`);

const FORMS = [[1728, 934], [844, 390]] as const;
function boxAt(w: number, h: number): DesignBox {
  const b = h < 500 ? boxFor({ w, h }, "phone") : boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box as DesignBox;
}

function storeOf(from: DelveState | null, speed: "normal" | "instant" = "normal"): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
  store.setSettings({ speed, motion: "full" });
  if (from !== null) store.loadFixture(structuredClone(from));
  return store;
}

/** Goes on to the page that is left. */
function comesTo(store: Store<Shape>, way: Way): void {
  for (const x of way.first ?? []) {
    expect(press(store, x)).toBeNull();
    store.settleNow();
  }
}

/** The store's pages turned by hand: `change` is the browser with its picture taken, null while no page gives way. */
function turning(store: Store<Shape>): { change: (() => void) | null } {
  const at: { change: (() => void) | null } = { change: null };
  const never = new Promise<never>(() => {});
  const world: TurnWorld = {
    begin: (change) => ((at.change = change), { changed: never, drawn: never, gone: never, end: () => {} }),
    hidden: () => false,
    draw: (change) => change(),
    after: () => () => {},
    dress: () => {},
  };
  installTurns(store, { frozen: () => false, stand: () => () => {} }, world);
  store.page.subscribe(() => {});
  return at;
}

type Read = { readonly page: string; readonly moves: readonly string[]; readonly buttons: readonly string[]; readonly words: readonly string[] };
const wordsIn = (markup: string): readonly string[] => markup.replace(/<style[^>]*>.*?<\/style>/gs, "").split(/<[^>]*>/).map((x) => x.trim()).filter((x) => x !== "");
/** What stands on the glass: the moves that can be made there (a thing that costs something counts by what pays for it), every button, and its words. */
function read(store: Store<Shape>, [w, h]: (typeof FORMS)[number]): Read {
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxAt(w, h) })));
  const attr = (tag: string, name: string): string | undefined => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];
  const buttons = [...markup.matchAll(/<button([^>]*)>(.*?)<\/button>/gs)].map((m) => ({ key: attr(m[1]!, "data-action-key") ?? attr(m[1]!, "data-goods"), name: attr(m[1]!, "data-control") ?? attr(m[1]!, "aria-label") ?? wordsIn(m[2]!).join(" "), off: m[1]!.includes(' disabled=""') }));
  return { page: pageAt(store.page.getSnapshot()), moves: buttons.flatMap((b) => (b.key === undefined ? [] : [b.key])), buttons: buttons.map((b) => `${b.key ?? b.name}${b.off ? " (dead)" : ""}`), words: wordsIn(markup) };
}

/** Leaves the page: what stood on it, what stands on it at each second while it is left and as its picture is taken, and the page after it. */
function leaving(way: Way, form: (typeof FORMS)[number]): { readonly was: Read; readonly left: readonly Read[]; readonly next: Read } {
  const store = storeOf(way.from), clock = store.clock as ManualClock;
  comesTo(store, way);
  const turn = turning(store), was = read(store, form), { shown } = store.getSnapshot(), left: Read[] = [];
  expect(press(store, way.leaves)).toBeNull();
  for (let ms = 0; turn.change === null && shown !== null && store.getSnapshot().shown === shown; ms += 50) {
    if (ms > 20_000) throw new Error("the page never went");
    if (ms % 1000 === 0) left.push(read(store, form));
    clock.advance(50);
  }
  if (turn.change !== null) left.push(read(store, form));
  turn.change?.();
  store.settleNow();
  return { was, left, next: read(store, form) };
}

const WAYS = between();
const add = (name: string, way: Way): void => void WAYS.set(name, way);
add("title, to the run", { from: null, leaves: { kind: "newRun", difficulty: "regular", variant: null } });
// With one way on she goes straight into the fight, with no map between.
const OPENING = saveOf("opening");
add("reward:card, takeCard and into the fight", { from: OPENING, leaves: engine.observe(OPENING).legal.find((l) => (l.key as string).startsWith("takeCard:"))!.key });
const WINS = { from: saveOf("example-2"), leaves: KEY.work } satisfies Way;
add("fight, won", WINS);
add("reward:card of the fight just won, skipCard", { from: WINS.from, first: [KEY.work], leaves: "skipCard" as ActionKey });
add("fight, the first act's boss falls", lastWork(bossOf(1), true));
add("fight, the second act's boss falls", lastWork(bossOf(2), true));
const LOST = lastWork(FRAMES.find((f) => inFight((f.save as DelveState).inner))!.save as DelveState, false), WON = lastWork(bossOf(3), true);
add("fight, lost", LOST);
add("fight, the run won", WON);
add("ending of a lost run, to the title", { ...LOST, first: [KEY.work], leaves: { kind: "title" } });
add("ending of a won run, to the next run", { ...WON, first: [KEY.work], leaves: { kind: "newRun", difficulty: "hard", variant: null } });
const NIGHT = WAYS.get("rest, offDuty rest")!, slept = storeOf(NIGHT.from);
press(slept, NIGHT.leaves);
slept.settleNow();
add("rest once she has slept, on", { from: NIGHT.from, first: [NIGHT.leaves], leaves: slept.getSnapshot().legal.find((l) => (l.key as string).startsWith("travel:"))!.key });

/** What a page tells of itself as it is left is its own: a night, on the page that stays; and as a fight ends, her health falls there as the blow lands, and the end of the run says the same. */
const HEALTH = /^\d+\/\d+$/;
/** How many signs a foe has besides those under its feet: it changes with the last blow, and a won room says what ore came by the same words. */
const MORE = /^\+\d+$/;
/** Whether a move is the lift of a card that stays: once it is worked it stands built on its block, and there is nothing to lift. */
const builds = (s: DelveState | null, key: string): boolean => {
  const card = Object.entries(s?.inner.run.deck ?? {}).find(([uid]) => KEY.lift(Number(uid)) === key)?.[1];
  return card !== undefined && ["stands", "spike"].includes(dataFn(game)(card.card).kind);
};
/** The piles come up on the fight's page as her hand is laid: they open a drawer and are no move. */
const PILES = ["discard-pile", "draw-pile"];
/** On Regular UNDO takes back the very step that is playing (the shell's Session): it can be pressed for as long as the blow it takes back is on the glass, and stood there grey before. */
const TAKES_BACK = "undo";

describe("a page that is left", () => {
  it("is every page of a run", () => {
    expect([...WAYS.keys()]).toEqual(expect.arrayContaining([
      ...["Fight", "Hard fight", "Boss", "Stall", "Event", "Rest"].map((x) => `run, to: ${x}`),
      ...["reward:card, takeCard", "reward:card, skipCard", "reward:eliteRelic, takeRelic", "reward:eliteRelic, leaveRelic", "reward:bossRelic, takeRelic", "reward:bossRelic, leaveRelic"],
      ...["run, raise", "reward:card, raise", "service:fence, buyCard", "service:fence, removeCard", "service:fence, leaveFence", "service:event, event cottage", "service:event, event on"],
      ...["rest, offDuty rest", "rest, sit", "rest, burn", "rest once she has slept, on"],
    ]));
  });

  it.each([...WAYS])("stays as it was until the picture changes: %s", (_, way) => {
    for (const form of FORMS) {
      const { was, left, next } = leaving(way, form);
      expect(was.buttons.length).toBeGreaterThan(0);
      if (next.page !== was.page) expect(left.length, "it is read as it goes").toBeGreaterThan(0);
      for (const now of left) {
        expect(now.page).toBe(was.page);
        expect(now.moves, "its own moves, and none of the next page's").toEqual(was.moves.filter((x) => now.moves.includes(x) || !builds(way.from, x)));
        const lights = (x: string): boolean => x === TAKES_BACK && was.buttons.includes(`${x} (dead)`);
        expect(now.buttons.filter((x) => !was.buttons.includes(x) && !PILES.includes(x) && !lights(x)), "a button that was not there, or is dead now").toEqual([]);
        const told = (x: string): boolean => next.page === was.page || (was.page === "fight" && (HEALTH.test(x) || MORE.test(x)));
        expect(now.words.filter((x) => !was.words.includes(x) && next.words.includes(x) && !told(x)), "words of the next page").toEqual([]);
      }
    }
  });

  it.each([...WAYS])("is not drawn again at the setting Instant: %s", (_, way) => {
    const store = storeOf(way.from, "instant");
    comesTo(store, way);
    const turn = turning(store), was = store.getSnapshot(), told: Snap[] = [];
    store.page.subscribe(() => void told.push(store.page.getSnapshot()));
    expect(press(store, way.leaves)).toBeNull();
    expect(turn.change, "no picture of it is kept").toBeNull();
    expect(told.length).toBeGreaterThan(0);
    expect(told.filter((x) => x.shell.screen === was.shell.screen && x.shown === was.shown)).toEqual([]);
  });
});
