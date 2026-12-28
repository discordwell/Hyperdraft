// What is kept and what goes back: UNDO, a saved run in a later build, a run kept, looked back at and rewound, and the runs before
// (KEPT.md B27, R20, R23, R25, R26, P1, P2).
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/saves.test.tsx

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { type CardId, cloneState, createLog, dealOnEntry, dealsOf, ensureMap, finishEndedEncounters, flagId, type GameEvent, type GameState, LAST_STOP, NEW_PROFILE, newRun, seed, type StopId } from "../../../../packages/core/src/index.ts";
import { startOf, turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { lostBeforeAnUpdate, lostOnPurpose } from "../../../../packages/lookback/test/lost-on-purpose.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { type ActionKey, KEY, type Log, openEnvelope, storageKey } from "../../../../packages/shell/src/game.ts";
import { keptIn } from "../../../../packages/shell/src/kept/shelf.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { expectOf, Session } from "../../../../packages/shell/src/session/session.ts";
import { endedRun } from "../../../../packages/shell/test/ended-run.ts";
import { fakeReplayer, ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { encounterState, makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { kindId, STARTER } from "../../mechanics/cage/cards.ts";
import { families } from "../../mechanics/cage/ops/index.ts";
import { CAGE } from "../../mechanics/types.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { BOSSES_LATER, gameOf } from "../acts.ts";
import { comesInDark } from "../all-along.ts";
import { look } from "../art.tsx";
import { lastCaseOf } from "../behind.ts";
import { DRESS } from "../dress.tsx";
import { engine, goesOn } from "../engine.tsx";
import { historyOf, readHistory } from "../history.tsx";
import client, { clientWith } from "../index.tsx";
import { rules } from "../lookback.worker.ts";
import { stageScene } from "../room-behind.tsx";
import { tapeTimes } from "../run-tape.ts";
import { type BeastObs, type BeastState, type CageView, HERO, type Shape } from "../shape.tsx";
import { endingLines, route } from "../views.tsx";
import oneLastFight from "./one-last-fight.json";
import { boxAt, FORMS, inPage, local, pageOf, plainly, storeAt, tagged } from "./page.tsx";
import { inRoom } from "./rooms.ts";
import { finished } from "./scripted.ts";
import { stand } from "./stand.tsx";

const fresh = (n: number, difficulty: "regular" | "hard", variant: string | null = null): BeastState => engine.newRun({ seed: n, difficulty, variant }, engine.profiles.fresh);
const step = (s: BeastState, key: string) => {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r;
};
const legal = (s: BeastState) => engine.legal(engine.observe(s));
/** A fight won as it stands. */
function won(s: GameState): BeastState {
  const state = cloneState(s);
  if (state.screen.screen !== "encounter") throw new Error("no fight stands here");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters({ game: gameOf(state), state, log: createLog(false) });
  return state;
}
/** One of a list at random, the same at every run of the tests. */
const dice = (n: number) => {
  let x = n * 7919 + 1;
  return <T,>(xs: readonly T[]): T => xs[(x = (x * 48271) % 2147483647) % xs.length]!;
};

// Asked for so, 2026-12-24 (BRIEF 5.145): whatever he chose at a stop goes back until he sets out for the next one, but for a choice that showed him
// something new; on Regular the shell goes back to where the fight or the stop began (the owner, 2026-12-26).
describe("UNDO", () => {
  const at = (state: BeastState): Session<Shape> => Session.fixture<Shape>(plainly, state, engine.profiles.fresh);
  const stateOf = (s: Session<Shape>): BeastState => s["now"].state;
  const hash = (s: Session<Shape>): string => stateHash(stateOf(s));

  it("gives back every choice but one that showed him the next prize, and the page, the money, the deck and the offers stand as they did", () => {
    /** The cards and trophies of a page's choice. */
    const offered = (o: BeastObs): readonly string[] => (o.screen.view === "reward" ? o.screen.choice.options.map((x) => JSON.stringify(x)) : []);
    const taken = new Set<string>(), KINDS = ["takeCard", "skipCard", "takeRelic", "leaveRelic", "buyCard", "buyRelic", "removeCard", "leaveFence", "offDuty", "upgrade", "finishStudy", "mech"];
    let dealt = 0;
    // Runs until they have had every kind of choice there is at a stop, and four that showed him a new prize. He can pay for all of it. At each he chooses what no run has chosen yet, else at random, and before he sets out he takes back all that goes back, then does it again.
    for (const n of [2, 10, 20, 30, 40]) {
      const any = dice(n);
      let state = cloneState(fresh(n * 1009 + 17, "hard"));
      state.run.gold = 9999;
      for (let stop = 0; stop < 90 && state.screen.screen !== "over" && (dealt < 4 || KINDS.some((k) => !taken.has(k))); stop++) {
        if (state.screen.screen === "encounter") {
          state = won(state);
          continue;
        }
        const s = at(state);
        let steps: { readonly hash: string; readonly key: string }[] = [];
        for (;;) {
          const all = s.legal(), untried = all.filter((x) => KINDS.includes(x.action.t) && !taken.has(x.action.t));
          const l = any(untried.length > 0 ? untried : all), was = { hash: hash(s), key: l.key }, had = offered(s.obs()), depth = s.undoDepth(), sets = s.copy();
          if (!sets.act(l.key).ok) throw new Error(`${l.key} was refused`);
          if (l.action.t === "travel" || ["encounter", "over"].includes(stateOf(sets).screen.screen)) {
            expect(sets.undoDepth(), l.key).toBe(0);
            break;
          }
          s.act(l.key);
          const isNew = offered(s.obs()).some((o) => !had.includes(o));
          // It goes back, unless there is a prize on the page now that he had not seen.
          expect(s.undoDepth(), l.key).toBe(isNew ? 0 : depth + 1);
          steps = isNew ? [] : [...steps, was];
          if (isNew) dealt++;
          else taken.add(l.action.t);
        }
        const end = hash(s);
        for (const was of [...steps].reverse()) expect([s.undo(), hash(s)], was.key).toEqual([true, was.hash]);
        expect(s.undo()).toBe(false);
        for (const was of steps) s.act(was.key);
        expect(hash(s)).toBe(end);
        state = step(stateOf(s), any(s.legal().filter((l) => l.action.t === "travel" || stateOf(s).screen.screen !== "board")).key).state;
      }
    }
    expect([...taken]).toEqual(expect.arrayContaining(KINDS));
    expect(dealt).toBeGreaterThan(3);
  });

  // The owner, 2026-12-26, of every roguelike: "for easy mode it should be "when you started the fight."" The run's last two are "two separate fights" (BRIEF 5.168).
  it("goes back on Regular to where the fight began, won or lost, a boss's too, and never into the fight before", () => {
    const fell = new Set<number>(), met = new Set<string>();
    for (const n of [1, 2]) {
      const any = dice(n);
      let state = fresh(n * 1009 + 17, "regular");
      for (let fight = 0; fight < 60 && state.screen.screen !== "over"; ) {
        if (state.screen.screen !== "encounter") {
          // He goes in at the open door, to the last two.
          const all = legal(state);
          state = step(state, (all.find((l) => l.key === "mech:cage:enter") ?? any(all)).key).state;
          continue;
        }
        const { run, screen: { enc } } = state, boss = run.map!.stops.find((q) => q.id === run.map!.at)?.kind === LAST_STOP;
        if (!boss && ++fight > 2) {
          state = won(state);
          continue;
        }
        const weak = cloneState(state);
        weak.run.hp = weak.run.maxHp = 9999;
        if (weak.screen.screen === "encounter") for (const e of weak.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
        const s = at(weak), began = hash(s);
        const inIt = (): boolean => ((is) => is.screen === "encounter" && is.enc.caseId === enc.caseId)(stateOf(s).screen);
        for (let k = 0; k < 4000 && inIt(); k++) {
          const all = s.legal(), end = all.find((l) => l.action.t === "endTurn"), plays = all.filter((l) => l !== end);
          s.act((end !== undefined && (plays.length === 0 || k % 6 === 5) ? end : any(plays)).key);
        }
        state = stateOf(s);
        const is = state.screen;
        // The next one has begun, or the run is won: nothing goes back.
        if (is.screen === "encounter" || (is.screen === "over" && is.result === "won")) expect(s.undoDepth(), enc.caseId).toBe(0);
        else {
          while (s.undo());
          expect(hash(s), enc.caseId).toBe(began);
        }
        met.add(enc.caseId);
        if (boss && !(is.screen === "over" && is.result === "lost")) fell.add(run.act);
      }
    }
    expect([...fell].sort()).toEqual([1, 2, 3]);
    expect([...met]).toEqual(expect.arrayContaining([...BOSSES_LATER.cases.last]));
  }, 120_000);

  // Regression (2026-12-24): on Hard a look at a hiding thing's move was free, and so was one at what the field would take.
  it("takes back no play that found a hiding thing, or on which the field took one card of several at random", () => {
    const takesBack = (s: GameState, key: string): boolean => engine.undoable({ t: "play" } as never, step(s as BeastState, key).log, s as BeastState);
    const quiet = foeFight(["beast_a2_balloons", "security"], ["surprise", "surprise"], { room: "a2_quiet_room" }), { screen } = engine.observe(quiet.s as BeastState);
    const seen = screen.view === "encounter" ? (screen.mech![CAGE] as unknown as CageView).things : [], [open, hides] = [false, true].map((h) => seen.find((t) => t.marks.some((m) => m.id === "hiding") === h)!.uid);
    expect([open, hides].map((uid) => takesBack(quiet.s, `play:${quiet.hand[0]}:e${uid}`))).toEqual([true, false]);
    expect(takesBack(step(quiet.s as BeastState, `play:${quiet.hand[0]}:e${hides}`).state, `play:${quiet.hand[1]}:e${hides}`), "it is found already").toBe(true);
    // The Grey Man's field takes a card as every second one is done: out of two it is a roll, and the last one is no news.
    const field = [4, 3].map((n) => foeFight(["grey"], Array.from({ length: n }, () => "duck" as const)));
    expect(field.map((f) => takesBack(step(f.s as BeastState, `play:${f.hand[0]}`).state, `play:${f.hand[1]}`))).toEqual([false, true]);
  });

  it("is in the save and in the run's record too: both go on from where it went back to", () => {
    const store = memoryStore(), runlog = new RunLogBox({ ns: client.ns, storage: store, url: null, transport: null, commit: null, now: () => 0, randomId: () => "1", enabled: true });
    const s = Session.newRun<Shape>(client, { seed: 4, difficulty: "hard", variant: null }, { mode: "run", store, runlog, profile: engine.profiles.fresh }), was = hash(s), first = s.legal()[0]!.key;
    s.act(first);
    expect(s.undo()).toBe(true);
    const saved = openEnvelope<Shape>(store.getItem(storageKey(client.ns, KEY.save)), expectOf(client));
    if (saved.kind !== "ok") throw new Error(saved.kind);
    const on = Session.resume<Shape>(client, saved.envelope, { store: null }), lines = JSON.stringify(saved.envelope.rec);
    expect([hash(on), on.undoDepth()]).toEqual([was, 0]);
    expect([lines.includes(`"undo":["${first}"]`), lines.includes(`"key":"${first}"`)]).toEqual([true, false]);
  });

  it.each(["regular", "hard"] as const)("is a key of his corner between fights, on Hard only while there is something to take back, and in no fight: %s", (difficulty) => {
    // The second fight: the first one's card is followed by the trophies, which stand once he has seen them.
    let state = fresh(4, difficulty);
    for (let fights = 0; state.screen.screen !== "encounter" || fights++ === 0; ) state = state.screen.screen === "encounter" ? won(state) : step(state, legal(state)[0]!.key).state;
    for (const [form, w, h] of [["desk", 1728, 934], ["phone", 844, 390], ["phone", 667, 331]] as const) {
      const box = boxAt(form, { w, h }), corner = (store: Store<Shape>) => tagged(inPage(store, box, createElement(client.views.corner!, { model: store.getSnapshot().model, send: store.send, box } as never)), "data-control").filter((t) => t.v === "undo").map((t) => !t.tag.includes("disabled"));
      expect(corner(storeAt(state)), "a fight").toEqual([]);
      const store = storeAt(won(state));
      expect(corner(store), `${w}`).toEqual(difficulty === "regular" ? [false] : []);
      store.send({ kind: "act", key: store.getSnapshot().model.legal.find((l) => l.key.startsWith("takeCard"))!.key });
      store.settleNow();
      expect(corner(store), `${w}, a card taken`).toEqual([true]);
      store.send({ kind: "undo" });
      store.settleNow();
      // A press on it still opens the way, which leads forward from here.
      expect(corner(store), `${w}, taken back`).toEqual([true]);
    }
  });
});

// Regression (2026-12-22): every new build refused the run its player was in the middle of, and the first step of a new run was written over it.
describe("a run an earlier build saved", () => {
  const EARLIER = "an-earlier-build", now = expectOf(client);
  /** The slot as a build with other content left it: a run one step in, the first step still there to undo. */
  function left(variant: string | null, change: (s: GameState) => GameState = (s) => s): string {
    const start = fresh(7, "hard", variant), key = legal(start)[0]!.key, old = (s: GameState): GameState => change({ ...s, contentHash: EARLIER });
    return JSON.stringify({ v: 2, game: client.ns, schema: engine.schema, contentHash: EARLIER, variant, state: old(step(start, key).state), profile: null, kept: null, rec: null, undo: { base: old(start), keys: [key] } });
  }
  /** A fight whose cage keeps something else than this build's does. */
  const fight = { ...foeFight(["monitor", { key: "fence_walker", in: true }], ["duck", "duck"], { bars: 4 }).s, contentHash: EARLIER } as GameState;
  const holding = (change: (cage: Record<string, unknown>) => void): GameState => {
    const s = structuredClone(fight) as unknown as { screen: { enc: { mech: Record<string, Record<string, unknown>> } } };
    change(s.screen.enc.mech[CAGE]!);
    return s as unknown as GameState;
  };

  it.each([null, dealsOf(game)[0]!.tuning])("is opened where it stands, with its undo and its deal (%s)", (variant) => {
    const o = openEnvelope<Shape>(left(variant), now);
    if (o.kind !== "ok") throw new Error(`it did not open: ${o.kind === "stale" ? o.why : "no save"}`);
    const state = o.envelope.state as BeastState;
    expect(state.run).toEqual((JSON.parse(left(variant)) as { state: GameState }).state.run);
    expect([engine.variantOf(state), legal(state).length > 0, o.envelope.undo?.keys.length]).toEqual([variant, true, 1]);
  });

  it("is refused where it can't be played on: with a card or a deal this build has not, or a cage that is none", () => {
    const gone = left(null, (s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
    expect(goesOn((JSON.parse(left(null, (s) => ({ ...s, run: { ...s.run, tuning: "a-deal-gone" as never } }))) as { state: GameState }).state)).toBeNull();
    expect(goesOn(holding((cage) => void (cage["marks"] = null)))).toBeNull();
  });

  // Regression (2026-12-22): 127 of 144 runs of that morning's build lacked a field which core does not fill, for it lies inside what the cage keeps.
  it("goes on in the middle of a fight that lacks what the cage, or any of its word families, keeps now", () => {
    const fam = Object.fromEntries(families().map((f) => [f.id, f.fresh()])) as unknown as Record<string, object>, whole = goesOn(holding((cage) => void (cage["fam"] = fam)));
    expect(whole).not.toBeNull();
    expect(goesOn(holding((cage) => void delete cage["marks"]))).toEqual(goesOn(fight));
    const kept = Object.keys(fam).filter((id) => Object.keys(fam[id] ?? {}).length > 0);
    expect(kept).toContain("build");
    for (const id of kept) expect(goesOn(holding((cage) => void (cage["fam"] = { ...fam, [id]: {} }))), id).toEqual(whole);
  });

  // BRIEF 5.168: "two separate fights". The three saves are of a run of the build before that (one-last-fight.json): at the open door, with SCP-3125, and in the script on the fourth of its turns.
  it("goes on in the fight it belongs to where its last three were one, and is asked where it stood at the open door", () => {
    const at = (key: "door" | "part" | "script") => goesOn(structuredClone(oneLastFight)[key] as unknown as GameState)! as BeastState, [first, again] = BOSSES_LATER.cases.last;
    expect(legal(at("door")).map((l) => l.key as string).sort()).toEqual(["mech:cage:enter", "mech:cage:leave"]);
    for (const [key, id, turn] of [["part", first, 1], ["script", again, 4]] as const) {
      let s = at(key);
      const was = (oneLastFight[key] as unknown as GameState).screen, is = s.screen;
      if (was.screen !== "encounter" || is.screen !== "encounter") throw new Error("not in a fight");
      expect(engine.observe(s).screen).toMatchObject({ view: "encounter", case: { id }, mech: { [CAGE]: { gate: { turn } } } });
      expect([is.enc.piles, is.enc.enemies.map((e) => [e.uid, e.hp])]).toEqual([was.enc.piles, was.enc.enemies.map((e) => [e.uid, e.hp])]);
      // It is played on from there, the script to its end.
      for (let n = 0; n < (key === "part" ? 1 : 9) && s.screen.screen === "encounter" && s.screen.enc.caseId === id; n++) {
        s = structuredClone(s);
        s.run.hp = s.run.maxHp = 9999;
        s = step(s, legal(s).find((l) => l.key.startsWith("endTurn:"))!.key).state;
      }
      if (key === "script") expect(s.screen).toEqual({ screen: "over", result: "won" });
    }
  });
});

it("the same presses give the same run, and each step told ends on the page after it", () => {
  // Played by the sim's player, who holds the door the first time he can, until the run has had plays, both ends of a turn, a way of the map and a prize.
  const wanted = [/^play:/, /^endTurn:press$/, /^endTurn:hold$/, /^travel/, /^(takeCard|skipCard|takeRelic|leaveRelic)/], leaves = (log: Log<never>): GameEvent[] => log.flatMap((x) => ("children" in x ? leaves(x.children as never) : [x as GameEvent]));
  for (const n of [2, 3, 5, 7, 11, 13, 17, 19]) {
    const player = enginePlayer(engine, game, makeBot(game, { bot: "t2" })), keys: ActionKey[] = [];
    let s = fresh(n, "regular");
    while (keys.length < 800 && s.screen.screen !== "over" && !wanted.every((w) => keys.some((k) => w.test(k)))) {
      const holds = legal(s).find((l) => l.key === "endTurn:hold");
      for (const key of holds !== undefined && !keys.includes(holds.key) ? [holds.key] : player.next(s)) {
        const { state, log } = step(s, key);
        const told = leaves(engine.shown(log, engine.observe(s), engine.observe(state)) as never).reduce((v, e) => engine.fold(v, e as never), engine.present(s));
        expect([key, engine.differ(told, engine.present(state))]).toEqual([key, null]);
        keys.push(key);
        s = state;
      }
    }
    if (!wanted.every((w) => keys.some((k) => w.test(k)))) continue;
    expect(keys.reduce((x, k) => step(x, k).state, fresh(n, "regular"))).toEqual(s);
    return;
  }
  throw new Error("no seed's run had plays, both ends, a stop and a prize");
});

// BRIEF 5.147: on the last page of every ending one press keeps the run, the same place opens it, and where the browser has no room its place is the file's.
describe("KEEP THIS RUN", () => {
  const SIZES = [["desk", 1728, 934], ["phone", 844, 390], ["phone", 667, 331]] as const;
  const end = (how: "lost" | "won", more: Partial<GameState["run"]> = {}): BeastState => ((s) => ({ ...s, run: { ...s.run, ...more } }))(finished(how) as BeastState);
  const lost = (opts = {}) => endedRun(client, end("lost"), "lost", opts);
  /** The last page of its ending, gone through to it, with its one key of a name. */
  async function lastPage(store: Store<Shape>, [form, w, h]: readonly ["desk" | "phone", number, number]) {
    local(store, { t: "scene", to: 99 });
    const page = await stand(store, boxAt(form, { w, h })), all = (control: string) => page.pressable().filter((k) => k.attrs.get("data-control") === control);
    return { ...page, all, one: (control: string) => { expect(all(control).length, control).toBe(1); return all(control)[0]!; } };
  }
  const opened = (store: Store<Shape>) => keptIn(store.getSnapshot().model.shell.drawer ?? "");

  it.each([
    ["a lost run", "lost", lost],
    ["a won run that walked away", "won", () => endedRun(client, end("won"), "won")],
    ["a won run out of SCP-3125's room", "won", () => endedRun(client, end("won", { flags: [...finished("won").run.flags, flagId("beast_a3_script_won")] }), "won")],
    ["a won run on Hard", "won", () => endedRun(client, end("won", { difficulty: "hard" }), "won", { difficulty: "hard" })],
  ] as const)("%s: one press keeps it, and the same place opens it", async (_, result, made) => {
    for (const size of SIZES) {
      const store = made(), page = await lastPage(store, size), key = page.one("keep-run"), place = key.parentNode!, by = size[0] === "phone" ? "touch" : "mouse";
      // In one row with the other ways on.
      expect(place.parentNode === page.one("again").parentNode).toBe(true);
      await page.pressOn(key, by);
      expect(store.shelf.runs()).toMatchObject([{ result }]);
      expect(page.all("keep-run")).toHaveLength(0);
      const opens = page.one("kept-open");
      expect(opens.parentNode === place).toBe(true);
      await page.pressOn(opens, by);
      expect(opened(store)).toBe(store.shelf.runs()[0]!.runId);
      await page.away();
    }
  });

  // Regression (a player on a phone, 2026-12-28): a square of dashes stood for six stops of the way, and money was "Gold".
  it("its page has the plan's mark for every kind of stop, and the sign of money", () => {
    const marks = client.stopGlyphs?.() ?? {}, kinds = [...Object.keys(game.content.map!.kinds), LAST_STOP];
    expect(kinds.filter((kind) => client.glyphs[marks[kind] ?? kind] === undefined)).toEqual([]);
    expect(client.glyphs["gold"]).toEqual(client.glyphs["prize"]);
  });

  // On a phone the title had no room for his mark beside a saved run's button (2026-12-25).
  it.each(SIZES)("a run kept is opened from the title too, with another one begun or none: %s, %i by %i", async (...size) => {
    const store = lost();
    store.shelf.keep(store.endedRun()!.lines, null);
    const { runId } = store.shelf.runs()[0]!;
    for (const begun of [false, true]) {
      if (begun) store.newRun("regular", { seed: 5, intro: false });
      store.toTitle();
      store.settleNow();
      const page = await lastPage(store, size);
      await page.pressOn(page.one(`kept-${runId}`), size[0] === "phone" ? "touch" : "mouse");
      expect(opened(store)).toBe(runId);
      await page.away();
    }
  });

  it("with no room in the browser says so once, and the key is the file's", async () => {
    for (const size of SIZES) {
      const storage = memoryStore(), store = lost({ storage }), set = storage.setItem;
      storage.setItem = (k, v) => { if (v.includes('"t":"end"')) throw new DOMException("full", "QuotaExceededError"); set(k, v); };
      const page = await lastPage(store, size), key = page.one("keep-run"), place = key.parentNode!;
      await page.pressOn(key, "mouse");
      expect(store.shelf.runs()).toEqual([]);
      expect(page.one("kept-file").closest('[data-region="keep-refused"]')!.parentNode === place).toBe(true);
      expect(page.of("p").filter((a) => a["role"] === "status")).toHaveLength(1);
      await page.away();
    }
  });
});

describe("the runs before", () => {
  it("are kept on the device as they are played, and are there on another page after it", () => {
    const storage = memoryStore(), page = () => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      return store;
    };
    const store = page();
    store.newRun("regular", { seed: 7 });
    store.closeIntro();
    // A browser's first run opens the lesson over it, a fight of its own that no video is made of; the run waits under it.
    store.endCoached();
    store.settleNow();
    for (let i = 0; i < 60 && store.obs()?.screen.view !== "over"; i++) {
      expect(store.press("endTurn:press")).toBeNull();
      store.settleNow();
    }
    const { history } = store.getSnapshot().model, next = page();
    expect(history!.videos.map((v) => [v.n, v.result, v.difficulty, v.plans.map((p) => p.act)])).toEqual([[1, "lost", "regular", [1]]]);
    next.toTitle();
    expect(next.getSnapshot().model.history).toEqual(history);
  });

  it("show the way he walked, and a shut door in every room of it but the one a lost run ended in", () => {
    const history = historyOf([finished("lost"), finished("won")]), store = storeAt(null), box = boxAt("desk");
    local(store, { t: "history", history });
    for (const [n, { result, plans }] of history.videos.entries()) {
      local(store, { t: "video", n });
      const { map } = plans[0]!, been = map.stops.filter((s) => s.been === "taken").map((s) => s.id);
      const page = inPage(store, box, createElement(client.views.drawers["videos"]!, { model: store.getSnapshot().model, send: () => {}, box } as never)), drawn = (attr: string) => tagged(page, attr).map((t) => t.v).sort();
      expect(been.length, result).toBeGreaterThan(result === "won" ? 1 : 0);
      expect(drawn("data-past-walked"), result).toEqual(map.paths.filter(([a, b]) => been.includes(a) && been.includes(b)).map(([a, b]) => `${a}>${b}`).sort());
      expect(drawn("data-past-door"), result).toEqual(been.filter((id) => result === "won" || id !== map.at).sort());
    }
  });

  it("are none where what the device holds is no history, and lack a thing this build has not", () => {
    for (const raw of [null, undefined, 3, "videos", [], { videos: "x", book: 2 }]) expect(readHistory(raw)).toEqual({ videos: [], book: [] });
    const store = storeAt(null), box = boxAt("desk");
    local(store, { t: "history", history: { videos: [], book: ["beast_moth", "beast_gone"] } });
    expect(tagged(inPage(store, box, createElement(client.views.drawers["book"]!, { model: store.getSnapshot().model, send: () => {}, box } as never)), "data-book-page").map((t) => t.v)).toEqual(["beast_moth"]);
  });
});

// BRIEF 5.141, "Why did I lose?": a fight lost by one planted blunder, bars kept in the hand while the cage bursts, is told as that turn and that card.
describe("a lost fight looked back at", () => {
  const on = lostOnPurpose(rules);
  /** Act 1's fights with ten health left, the first deck with a bar more; the one that was lost so soonest comes first (2026-12-25). */
  function* fights(): Generator<GameState> {
    const deck = [...STARTER, "steel_bars" as const].map((k) => ({ card: kindId(k) as CardId, upgraded: false, tier: 0 })), cases = Object.values(game.content.cases).filter((x) => x.act === 1 && x.tier !== "boss").map((c) => c.id);
    for (const [caseId, n] of [...cases.filter((c) => c === "beast_laundry").map((c) => [c, 78] as const), ...[77, 78, 79, 80].flatMap((k) => cases.map((c) => [c, k] as const))]) yield encounterState(game, { caseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 10 }, n);
  }

  it("names the turn the bars stayed in the hand while the cage burst, counts both ways and shows them", async () => {
    const p = on.planted(fights(), "kept", (card) => /bars/i.test(card)), t = (await on.told(p.fight)).at(-1)!;
    expect([t.end, t.lines.length <= 4]).toEqual(["found", true]);
    expect(t.lines[0]).toContain(`Turn ${p.turn.n}. `);
    expect(t.lines.slice(0, 2).join(" ")).toContain(p.card);
    expect(t.show!.state).toEqual(startOf(turnsOf(rules, p.fight)!.find((x) => x.n === p.turn.n)!));
    expect(t.show!.ways).toHaveLength(2);
  }, 60_000);

  it("can still be asked about after an update", () => {
    expect(lostBeforeAnUpdate(clientWith(DRESS), (keys) => keys.find((k) => /^endTurn/.test(k)))).toMatchObject({ lost: true, whole: true });
  });
});

// "A LOST RUN REWINDS: the picture stops at the blow that felled him, the tape runs back through this run's stops in two seconds and halts at the first cage, and SHOOT IT AGAIN goes on
// from there." (Asked for in these words, 2026-12-23.)
describe("a lost run's ending", () => {
  const modelOf = (store: Store<Shape>) => store.getSnapshot().model;
  /** A fight played on, with one health left, until something fells him. */
  function fell(state: GameState, speed: "instant" | "normal" = "instant"): Store<Shape> {
    const s = structuredClone(state);
    s.run.hp = 1;
    const store = storeAt(s, plainly);
    store.setSettings({ speed, motion: "full" });
    for (let i = 0; i < 20 && store.obs()!.screen.view === "encounter"; i++) {
      expect(store.send({ kind: "act", key: (store.obs()!.legal.find((l) => l.key === "endTurn:press") ?? store.obs()!.legal[0]!).key as never })).toBeNull();
      store.settleNow();
    }
    expect(store.obs()!.screen).toMatchObject({ view: "over", result: "lost" });
    return store;
  }
  /** A run lost in Act 3 with one cell in his block, whose report is a page of its own. */
  const lost = () => {
    const save = inRoom("a3_dogs"), cells = [{ heads: 1, kinds: ["beast_moth"], classes: [], row: 1, hundred: false }];
    return fell({ ...save, run: { ...save.run, mech: { ...save.run.mech, [CAGE]: { ...(save.run.mech?.[CAGE] as object), cells } } } } as GameState, "normal");
  };

  it("rewinds in two seconds for a whole run at Normal, in less for a short one, and in a third of that at Fast", () => {
    expect(tapeTimes(34, "normal").runs).toBe(2000);
    expect(tapeTimes(3, "normal").runs).toBeLessThan(1000);
    for (const n of [0, 3, 34]) expect(tapeTimes(n, "fast").runs).toBeCloseTo(tapeTimes(n, "normal").runs / 3);
  });

  // Regression (2026-12-23): a run opens in one of three rooms, and every tape halted in the one a player's first run opens in.
  it.each(FORMS)("halts in the very room that run opened in: %s", (form) => {
    const { coldOpens } = game.content.acts[0]!, box = boxAt(form);
    const rooms = coldOpens.map((room) => {
      const run = engine.newRun({ seed: 7, difficulty: "regular", variant: null }, { ...NEW_PROFILE, runsPlayed: 1, coldOpensSeen: coldOpens.filter((c) => c !== room) }), { quiet, ...halted } = stageScene(modelOf(fell(run)), box, "ending")!;
      expect([run.screen, quiet]).toMatchObject([{ screen: "encounter", enc: { caseId: room } }, { alive: [HERO] }]);
      // He is alone there, and sits on that floor till the next run has him up.
      const opens = stageScene(modelOf(storeAt(run, plainly)), box)!;
      expect(JSON.parse(JSON.stringify(halted))).toEqual(JSON.parse(JSON.stringify({ ...opens, figures: opens.figures.filter((f) => f.id === HERO), won: "sits" })));
      return halted.backdrop;
    });
    expect(rooms).toEqual(coldOpens.map((c) => look.backdrop(c)));
    expect(new Set(rooms).size).toBe(coldOpens.length);
  });

  it("says every word it said and has every way on it had, on both its pages", () => {
    const controls = (page: string): readonly string[] => tagged(page.slice(page.indexOf('data-region="scene"')), "data-control").map((t) => t.v);
    for (const form of FORMS) {
      const store = lost(), page = pageOf(store, form);
      for (const l of endingLines(false)) expect(page).toContain(l.text);
      expect(controls(page)).toEqual(["ending-continue", "again"]);
      expect(local(store, { t: "scene" })).toBeNull();
      const next = controls(pageOf(store, form));
      expect([next.at(-1), next.includes("to-title")]).toEqual(["again", true]);
    }
  });

  // As asked, 2026-12-23: a press on the place where SHOOT IT AGAIN is about to stand counts from the blow that felled him on, and never before it.
  it("offers SHOOT IT AGAIN from the blow that felled him on, and on no run that goes on or was won", () => {
    const m = modelOf(lost()), ahead = client.views.ahead!, health = (hp: number) => ({ ...m, view: { ...m.view!, hp } });
    expect([health(1), health(0), m, { ...health(0), lost: null }].map((x) => ahead(x as never))).toEqual([null, "again", "again", null]);
    const won = { ...m, lost: null, obs: { ...m.obs!, screen: { ...m.obs!.screen, result: "won" } }, shown: { ...m.shown!, screen: { ...m.shown!.screen, result: "won" } } } as unknown as typeof m;
    expect([route(won), stageScene(won, boxAt("desk"), "ending")]).toEqual([{ view: "ending" }, null]);
  });
});

// How the Grey Man comes in: the dark, three steps nearer that nobody sees, his name, then the fight. Regression (2026-12-24): "-6 HEALTH" stood under END TURN and the cage's plate shone in
// the black room, a second and a half before he was seen.
it.each([["desk", 1728, 934], ["phone", 712, 300]] as const)("the Grey Man comes in the dark, with no number of the fight in it: %s", (form, w, h) => {
  /** Act 1 walked to its last door, on the first seed that has him behind it. */
  const from = ((): BeastState => {
    for (let n = 11; n < 60; n++) {
      const state = newRun(game, { seed: seed(n), difficulty: "regular", profile: NEW_PROFILE });
      delete state.run.map;
      const g = gameOf(state), map = ensureMap({ game: g, state, log: createLog(false) }), at = (id: StopId | undefined) => map.stops.find((s) => s.id === id);
      if (lastCaseOf(g, engine.observe(state as BeastState))?.id !== "beast_boss") continue;
      const way = [map.stops.reduce((a, b) => (b.row < a.row ? b : a))];
      for (let next = at(way[0]!.to[0]); next !== undefined; next = at(next.to[0])) way.push(next);
      for (const s of way.slice(0, -1)) {
        map.at = s.id;
        map.taken.push(s.id);
        if (g.content.map!.kinds[s.kind]?.dealt !== undefined && s.case === null) map.dealt = { ...map.dealt, [s.id]: dealOnEntry(g, state.run, map, s)! };
        for (const o of map.stops) if (o.row === s.row && o.id !== s.id) map.passed.push(o.id);
      }
      state.run.day = way.at(-1)!.row + 1;
      state.screen = { screen: "board" };
      return state as BeastState;
    }
    throw new Error("no seed from 11 to 59 ends Act 1 on the Grey Man");
  })();
  const clock = new ManualClock(), box = boxAt(form, { w, h }), store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "normal" });
  store.loadFixture(from);
  store.settleNow();
  expect(store.send({ kind: "act", key: store.obs()!.legal.find((l) => l.key.startsWith("travel:"))!.key as never })).toBeNull();
  const numbers = (): readonly boolean[] => ((page) => [page.includes('data-region="cage"'), /HEALTH</.test(page)])(pageOf(store, form, box));
  let dark = 0;
  for (let t = 0; t < 400 && store.getSnapshot().model.shown !== null; t++) {
    if (comesInDark(store.getSnapshot().model) && dark++ % 4 === 0) expect(numbers()).toEqual([false, false]);
    clock.advance(50);
  }
  expect(dark).toBeGreaterThan(10);
  store.settleNow();
  expect(numbers()).toEqual([true, true]);
});
