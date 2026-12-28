// While a page goes, and while a Work is told, the page is that moment's (KEPT.md B13, B14, P4).
//
// A page that is left stays as it was until the picture changes (2026-12-23, as asked, as Beast!'s leaves.test.tsx has it):
// every way off every page of a run, on a desk and on a phone, read as the step that leaves is told and as the browser takes
// its picture of the page (packages/shell/src/app/turn.ts). What could be pressed on it stands there still and nothing else
// does; no word or number of the next page is on it; and at the setting Instant it is not drawn again. The pages are the
// scripted run's (scripted.ts), and what a fight's end leaves is played from its own frame.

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
import type { ActionKey, DesignBox, GameShape, Input, Log, LogEntry } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer, layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { CASES } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { CRACKS, RISE } from "../../content/statuses.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { rowOf as laidAs } from "../../mechanics/course/row.ts";
import { NOISE } from "../../mechanics/types.ts";
import type { FoeFight, FoePut, Row } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { cues } from "../beats.tsx";
import { STONE_FROM } from "../foe-looks.ts";
import client from "../index.tsx";
import type { DelveEvent, DelveState, Msg, Shape } from "../shape.tsx";
import { HERO, KEY, foeFigure } from "../shape.tsx";
import { obsOf, rowOf } from "./deep-run.ts";
import { pageOf } from "./drawn.tsx";
import { script } from "./scripted.ts";
import { lastWork } from "./walked.ts";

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

/** Leaves the page: what stood on it, what stands on it every three seconds while it is left and as its picture is taken, and the page after it. */
function leaving(way: Way, form: (typeof FORMS)[number]): { readonly was: Read; readonly left: readonly Read[]; readonly next: Read } {
  const store = storeOf(way.from), clock = store.clock as ManualClock;
  comesTo(store, way);
  const turn = turning(store), was = read(store, form), { shown } = store.getSnapshot(), left: Read[] = [];
  expect(press(store, way.leaves)).toBeNull();
  for (let ms = 0; turn.change === null && shown !== null && store.getSnapshot().shown === shown; ms += 50) {
    if (ms > 20_000) throw new Error("the page never went");
    if (ms % 3000 === 0) left.push(read(store, form));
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
add("fight, the first act's boss falls", { from: lastWork(bossOf(1), true), leaves: KEY.work });
add("fight, the second act's boss falls", { from: lastWork(bossOf(2), true), leaves: KEY.work });
const LOST: Way = { from: lastWork(FRAMES.find((f) => inFight((f.save as DelveState).inner))!.save as DelveState, false), leaves: KEY.work }, WON: Way = { from: lastWork(bossOf(3), true), leaves: KEY.work };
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
  it("stays as it was until the picture changes, on every way off every page of a run", () => {
    expect([...WAYS.keys()]).toEqual(expect.arrayContaining([
      ...["Fight", "Hard fight", "Boss", "Stall", "Event", "Rest"].map((x) => `run, to: ${x}`),
      ...["reward:card, takeCard", "reward:card, skipCard", "reward:eliteRelic, takeRelic", "reward:eliteRelic, leaveRelic", "reward:bossRelic, takeRelic", "reward:bossRelic, leaveRelic"],
      ...["run, raise", "reward:card, raise", "service:fence, buyCard", "service:fence, removeCard", "service:fence, leaveFence", "service:event, event cottage", "service:event, event on"],
      ...["rest, offDuty rest", "rest, sit", "rest, burn", "rest once she has slept, on"],
    ]));
    // Each way at a desk or on a phone, in turn.
    for (const [i, [name, way]] of [...WAYS].entries()) {
      const { was, left, next } = leaving(way, FORMS[i % 2]!);
      expect(was.buttons.length, name).toBeGreaterThan(0);
      if (next.page !== was.page) expect(left.length, `${name}: it is read as it goes`).toBeGreaterThan(0);
      for (const now of left) {
        expect(now.page, name).toBe(was.page);
        expect(now.moves, `${name}: its own moves, and none of the next page's`).toEqual(was.moves.filter((x) => now.moves.includes(x) || !builds(way.from, x)));
        const lights = (x: string): boolean => x === TAKES_BACK && was.buttons.includes(`${x} (dead)`);
        expect(now.buttons.filter((x) => !was.buttons.includes(x) && !PILES.includes(x) && !lights(x)), `${name}: a button that was not there, or is dead now`).toEqual([]);
        const told = (x: string): boolean => next.page === was.page || (was.page === "fight" && (HEALTH.test(x) || MORE.test(x)));
        expect(now.words.filter((x) => !was.words.includes(x) && next.words.includes(x) && !told(x)), `${name}: words of the next page`).toEqual([]);
      }
    }
  });

  it("is not drawn again at the setting Instant", () => {
    for (const [name, way] of WAYS) {
    const store = storeOf(way.from, "instant");
    comesTo(store, way);
    const turn = turning(store), was = store.getSnapshot(), told: Snap[] = [];
    store.page.subscribe(() => void told.push(store.page.getSnapshot()));
    expect(press(store, way.leaves)).toBeNull();
    expect(turn.change, `${name}: no picture of it is kept`).toBeNull();
    expect(told.length, name).toBeGreaterThan(0);
    expect(told.filter((x) => x.shell.screen === was.shell.screen && x.shown === was.shown), name).toEqual([]);
    }
  });
});

/** A Work laid out as the shell plays it: each cue with its beats, from the state it is pressed on. */
function toldOf(s: DelveState, level: "light" | "off" = "light") {
  const r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(`the Work was refused: ${r.reason}`);
  const before = engine.observe(s), after = engine.observe(r.state), shown = engine.shown(r.log, before, after);
  const { cues: laid } = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine: { fold: engine.fold }, cues, obs: after, before, timing: { level, reach: () => 0 } } as never, "normal");
  const acts = laid.flatMap(({ cue, beats }) => (cue.t === "block" && cue.edge === "start" && cue.block.block === "enemyAct" ? [{ block: cue.block, beats }] : []));
  return { end: r.state, before, after, shown: flat(shown), laid, beats: laid.flatMap((x) => x.beats), acts };
}
const flat = (l: Log<DelveEvent>): DelveEvent[] => l.flatMap((x: LogEntry<DelveEvent>): DelveEvent[] => ("children" in x ? flat(x.children) : [x]));
const isBlow = (e: DelveEvent): boolean => e.e === "hit" && e.target.unit === "player";
/** The state of a fight set by hand (foe-fight.ts), its row laid. */
const laidIn = (f: FoeFight, row: Row): DelveState => ({ inner: f.s, row: row.flatMap((r, at) => (r === null || (typeof r === "object" && "stands" in r) ? [] : [{ uid: f.uids[at]! as unknown as number, at }])) });

describe("a Work as it is told", () => {
  // Regression, all 2026-12: a card in her hand shrank at the press of WORK, a foe called in stood there before he came, one
  // who had left was back as the next turn began, and a plate went from one who still stood.
  it("brings each thing on the page once and takes it away once, and her hand lies as it lay until it is thrown away", () => {
    const wrong: string[] = [], seen = new Set<string>();
    // And one where the noise of a Mattock wakes a sleeper.
    const loud: Row = ["brace", "brace", "mattock"], woken = laidIn(foeFight([{ key: "wolf", hp: 90, full: 90 }], loud, { lit: true, len: 4, meadow: true, sleeps: true }), loud);
    const fights = FRAMES.filter((f) => inFight((f.save as DelveState).inner)).filter((_, i) => i % 24 === 0).map((f) => [f.id, f.save as DelveState] as const);
    for (const [id, from] of [...fights, ["the last boss", bossOf(3)], ["one woken", woken]] as const) {
      const store = storeOf(from), clock = store.clock as ManualClock;
      store.settleNow();
      /** Each thing there by its name, and the hand as it lies. */
      const look = () => {
        const page = pageOf(store);
        const all = (attr: string): string[] => [...new Set([...page.matchAll(new RegExp(` ${attr}="([^"]+)"`, "g"))].map((m) => `${attr} ${m[1]}`))];
        return { things: [...all("data-plate-of"), ...all("data-waiting"), ...all("data-hand-card")], hand: [...page.matchAll(/<[^>]* data-hand-card="[^>]*>/g)].map((m) => m[0]) };
      };
      const first = look(), turn = store.getSnapshot().model.view?.inner.encounter?.turn;
      expect(store.press(KEY.work), id).toBeNull();
      const was = new Map(first.things.map((x) => [x, true]));
      for (let ms = 0; ms < 20_000 && store.getSnapshot().model.view?.inner.encounter?.turn === turn; ms += 200, clock.advance(200)) {
        const now = look();
        if (now.hand.length === first.hand.length && now.hand.join() !== first.hand.join()) wrong.push(`${id} at ${ms} ms: the hand lies another way`);
        for (const x of now.things) {
          if (was.get(x) === false) wrong.push(`${id} at ${ms} ms: ${x} is back`);
          if (!was.has(x)) seen.add("came");
          was.set(x, true);
        }
        for (const [x, there] of was) if (there && !now.things.includes(x)) was.set(x, false), seen.add("went");
      }
    }
    expect(wrong.slice(0, 12), `${wrong.length} wrong`).toEqual([]);
    expect([...seen].sort()).toEqual(["came", "went"]);
  });

  // Regression (a reader, 2026-12-28): the wolf her noise woke ran in from the edge, where another of his kind waited, and that one was gone.
  it("leaves who waits at the edge there until he comes himself, whoever of his kind the noise wakes", () => {
    const s = saveOf("encounter-delve_fight_1"), enc = (s.inner.screen as Extract<GameState["screen"], { screen: "encounter" }>).enc, loud = { ...(enc.mech![NOISE] as object), heard: 40 };
    const pick = enc.piles.hand.find((c) => s.inner.run.deck[c.uid]!.card === kindId("pick"))!.uid;
    const from: DelveState = { ...s, inner: { ...s.inner, screen: { screen: "encounter", enc: { ...enc, mech: { ...enc.mech, [NOISE]: loud } } } } as GameState, row: [{ uid: pick as unknown as number, at: 3 }] };
    const store = storeOf(from), clock = store.clock as ManualClock, seen: string[] = [];
    store.settleNow();
    const count = (page: string, attr: string): number => new Set([...page.matchAll(new RegExp(` ${attr}="([^"]+)"`, "g"))].map((m) => m[1])).size;
    expect(store.press(KEY.work)).toBeNull();
    for (let ms = 0; ms < 20_000; ms += 100, clock.advance(100)) {
      const page = pageOf(store), now = `${store.getSnapshot().model.view?.inner.encounter?.enemies.length} there, ${count(page, "data-waiting")} at the edge`;
      if (seen.at(-1) !== now) seen.push(now);
    }
    expect(seen).toEqual(["2 there, 1 at the edge", "3 there, 1 at the edge", "4 there, 0 at the edge"]);
  });

  // Regression (2026-12-22, a run played through in the browser): a Hall Miner brought into the King's fight stands in front of
  // him, and nothing told his place, so the replay ended with the two the wrong way round.
  it("ends where the fight is, in every fight on Hard, and each blow at her has a foe there who strikes it", () => {
    const wrong: string[] = [], came = new Set<string>(), kinds = (Object.keys(KINDS) as KindKey[]).filter((k) => kindId(k) in game.content.cards);
    let blows = 0;
    CASES.forEach((c, i) => {
      const deck = Array.from({ length: 10 }, (_, n) => ({ card: kindId(kinds[(i * 10 + n) % kinds.length]!), upgraded: n % 3 > 0, tier: 1 + (n % 3) }));
      const inner = encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 100 + i);
      // Health for every turn: most hits are heavier than a mixed deck can hold.
      let s: DelveState = { inner: { ...inner, run: { ...inner.run, hp: 9000, maxHp: 9000 } }, row: [] };
      for (let turn = 1; turn <= (c.tier === "boss" ? 3 : 1) && inFight(s.inner); turn++) {
        s = { inner: s.inner, row: laidAs(rowOf(s.inner, obsOf(s.inner)))! };
        const t = toldOf(s), where = `${c.id} turn ${turn}`, differs = engine.differ(t.shown.reduce((v, e) => engine.fold(v, e), engine.present(s)), engine.present(t.end));
        if (differs !== null) wrong.push(`${where}: ${JSON.stringify(differs)}`);
        for (const e of t.shown) if (e.e === "arrived") came.add(c.tier ?? "");
        for (const { block, beats } of t.acts.filter((a) => flat([a.block]).some(isBlow))) {
          blows++;
          if (!beats.some((b) => b.beat === "turn")) wrong.push(`${where}: ${block.label ?? ""} hits her and it is nobody's turn`);
        }
        s = t.end;
      }
    });
    expect(wrong.slice(0, 12), `${wrong.length} wrong`).toEqual([]);
    expect(came.has("boss"), "somebody came in in a boss's fight").toBe(true);
    expect(blows).toBeGreaterThan(CASES.length / 2);
  });

  // Regression, 2026-12-24: the acts were counted off against the row as it stood, so with one called in front of him The King's
  // blow of 110 was struck by a Hall Miner. Each foe has a Rise of its own here, by which its blow is known.
  it.each([
    ["the first of the row felled in the Work", { hp: 1 }, ["pick"], {}],
    ["the first gone down to his Cracks as his turn came", { hp: 5 }, ["brace"], { cracked: 9 }],
    ["one the noise has woken in front of them", {}, ["brace", "brace", "mattock"], { sleeps: true }],
  ] as const)("has the one strike whose blow it is: %s", (_, first, row, { cracked, sleeps }: { readonly cracked?: number; readonly sleeps?: true }) => {
    const miner: FoePut = { key: "hallminer", move: "Strike", hp: 90, full: 90 };
    const f = foeFight([{ ...miner, ...first }, miner, miner], row, { lit: true, len: 4, meadow: true, ...(sleeps ? { sleeps } : {}), before: (es) => {
      es.run.hp = es.run.maxHp = 999;
      es.enc.enemies.forEach((e, i) => void Object.assign(e.statuses, { [RISE]: 100 * (i + 1), ...(i === 0 && cracked !== undefined ? { [CRACKS]: cracked } : {}) }));
    } });
    const { acts } = toldOf(laidIn(f, row));
    const strikes = acts.flatMap((a) => a.beats.flatMap((b) => (b.beat === "attack" && b.at.includes(HERO) ? [b.who] : [])));
    const blows = acts.flatMap((a) => flat([a.block]).flatMap((e) => (e.e === "hit" && isBlow(e) ? [foeFigure(f.foes[Math.floor(e.amount / 100) - 1]!)] : [])));
    expect(blows.length).toBeGreaterThan(0);
    expect(strikes).toEqual(blows);
  });

  // Regression (2026-12-22, seen on the page): a hit does not say what dealt it, and Wren swung once for each hit of a wall's.
  it("has a wall's hit come out of its own block, and Wren swing only for her own", () => {
    const turf = (health: number) => ({ stands: { kind: "turf" as const, health } }), drystone = { stands: { kind: "wall" as const, health: 20 } };
    const plays = (row: Row, key = "bear") => {
      const f = foeFight([{ key, hp: 900 }], row, { lit: true, len: row.length }), who = foeFigure(f.foes[0]!);
      return toldOf(laidIn(f, row)).beats.flatMap((b): (string | number)[] => (b.beat === "attack" && b.who === HERO ? [`her ${b.hits}`] : b.beat === "hit" && b.who === who ? ["hit"] : b.beat === "own" && b.who === who && b.move === STONE_FROM ? [b.n!] : []));
    };
    expect(plays([null, "pick", turf(40), "pick", turf(20)])).toEqual(["her 1", "hit", 2, "hit", "her 1", "hit", 2, "hit", 4, "hit"]);
    // The wall just left of a Brace hits under a Fold.
    expect(plays([{ stands: { kind: "fold", health: 40 } }, "brace", drystone])).toEqual([0, "hit"]);
  });
});
