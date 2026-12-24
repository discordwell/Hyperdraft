// Where his symbols go is his to say (the owner, of every game: it never chooses for the player). A card let go on a step
// lies on that step if one of its symbols fits it; a press on a step puts it first for all that comes, and it stays marked,
// over UNDO and a reload; and what the page pencils in beforehand is what lies there after, whichever step is marked.

import { describe, expect, it } from "vitest";
import type { CardUid, EventBlock, GameState, LogEntry, StepKey } from "@yard/core";
import { buildExampleState, cardId, caseId, legalAction, step, withFirst } from "@yard/core";
import { noir } from "@yard/content-noir";
import { drop } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { NOWHERE, placesOf, stepAt } from "../../src/encounter/places.ts";
import { openKeys, stepsOf } from "../../src/encounter/beats.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { firstKey } from "../../src/shared/session/first.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore, readSave } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { testStore } from "../shared/store-runs.ts";
import { enc, frameAt } from "./helpers.ts";

const model = (store: Store) => encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
const uidOf = (store: Store, card: string): CardUid => enc(store).hand.find((h) => h.card === card)!.uid as CardUid;

/** A fight on its first turn with these cards in hand. */
function fight(id: string, ids: readonly string[], enemies: Readonly<Record<string, number>> = {}, relics: readonly string[] = []): GameState {
  const deck = ids.map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
  return buildExampleState(noir, { difficulty: "regular", hp: 70, gold: 99, relics: relics as never, flags: [], case: caseId(id), deck, shuffles: [deck.map((d) => d.label)], picks: [], enemies });
}

function open(state: GameState, storage = memoryStore(), mode: "run" | "fixture" = "fixture"): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode, store: storage, profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  return store;
}

const all = (store: Store) => [...stepsOf(enc(store).beats), ...(enc(store).optional === null ? [] : [enc(store).optional!])];
/** What END TURN would lay on each step as the slots stand. */
function lands(store: Store): Record<string, number> {
  const { spend, sent } = store.getSnapshot().staging;
  return Object.fromEntries(store.currentSession()!.plan(spend, false, sent)!.landing.steps.filter((x) => x.adds > 0).map((x) => [x.step, x.adds]));
}
const certain = (store: Store): boolean => {
  const { spend, sent } = store.getSnapshot().staging;
  return store.currentSession()!.plan(spend, false, sent)!.landing.certain;
};
const dropOn = (store: Store, uid: CardUid, key: string) => {
  const spot = placesOf(store, model(store), uid).get(stepAt(key));
  return drop(store, model(store), { uid, from: "hand", x: 0, y: 0, ...(spot?.goes ?? { ...NOWHERE, no: key }) });
};

/** What the end of the turn laid down before the others moved, and with what they lay down how many lie there after. */
function laid(events: readonly EventBlock[]): { readonly his: Record<string, number>; readonly theirs: Record<string, number> } {
  const [his, theirs]: Record<string, number>[] = [{}, {}] as [Record<string, number>, Record<string, number>];
  const walk = (entries: readonly LogEntry[], turn: boolean): void => {
    for (const x of entries) {
      if ("block" in x) walk(x.children, turn || x.block === "enemyTurn");
      else if (x.e === "placed" && turn) theirs![x.step] = x.after;
      else if (x.e === "placed") his![x.step] = (his![x.step] ?? 0) + x.n;
    }
  };
  walk(events, false);
  return { his: his!, theirs: theirs! };
}

describe("a card let go on a step", () => {
  // Regression (2026-12-24): with a lens on Roy's step already, a card with lips let go on it was taken for having its wish
  // by that lens; its lips went to Ray's, Roy's step did not light, and the card came back.
  it("lies there, though another card's symbol lies there too", () => {
    const store = open(fight("the_dolan_brothers", ["snoop", "sweet_talk", "jab", "jab", "jab"]));
    store.stage(uidOf(store, "snoop"));
    expect(lands(store)).toEqual({ tell_roy: 1 });
    const lips = uidOf(store, "sweet_talk");
    const n = enc(store).hand.find((h) => h.uid === lips)!.symbols.length;
    for (const key of ["tell_ray", "tell_roy"]) {
      expect(dropOn(store, lips, key)).toBe("staged");
      expect(lands(store)).toEqual(key === "tell_roy" ? { tell_roy: 1 + n } : { tell_ray: n, tell_roy: 1 });
      store.unstage(lips);
    }
  });

  it("comes back when none of it fits, and nothing is spent or said", () => {
    const store = open(fight("the_dolan_brothers", ["snoop", "duck", "jab", "jab", "jab"]));
    const [lens, key] = [uidOf(store, "snoop"), uidOf(store, "duck")];
    expect(dropOn(store, lens, "tell_ray")).toBe("none");
    expect(dropOn(store, key, "tell_ray")).toBe("none");
    expect(store.getSnapshot().staging.spend).toEqual([]);
    expect(store.getSnapshot().status ?? null).toBeNull();
  });

  it("goes to the optional step alone, and the others in the slots go on as before", () => {
    const store = open(fight("ashworth_study", ["duck", "duck", "snoop", "jab", "jab"], { Butler: 1, Footman: 2 }));
    const optional = enc(store).optional!.key;
    const [one, two] = enc(store).hand.filter((h) => h.card === "duck").map((h) => h.uid as CardUid) as [CardUid, CardUid];
    store.stage(one);
    const before = lands(store);
    expect(before[optional]).toBeUndefined();
    expect(dropOn(store, two, optional)).toBe("staged");
    expect(lands(store)).toEqual({ ...before, [optional]: 1 });
  });
});

describe("a step he has pressed", () => {
  const study = (mode: "run" | "fixture" = "fixture", storage = memoryStore()) => open(fight("ashworth_study", ["duck", "snoop", "jab", "off_the_books", "jab"], { Butler: 1, Footman: 2 }), storage, mode);
  const optionalOf = (store: Store): StepKey => enc(store).optional!.key;

  it("goes first, the optional one like any other, until it is pressed again", () => {
    const store = study();
    const key = optionalOf(store);
    store.stage(uidOf(store, "duck"));
    const before = lands(store);
    store.markFirst(key);
    expect([enc(store).first, lands(store)[key]]).toEqual([key, 1]);
    store.markFirst(key);
    expect([enc(store).first ?? null, lands(store)]).toEqual([null, before]);
  });

  it("goes first with a Hunch and with what a card gives in the middle of the turn, and once full is marked no more", () => {
    const store = study();
    const key = optionalOf(store);
    store.markFirst(key);
    store.press(`play:${uidOf(store, "off_the_books")}`);
    store.timeline.finish();
    expect(enc(store).optional!.filled).toBe(true);
    expect(enc(store).first ?? null).toBeNull();
    expect(store.endTurnKey()).not.toBeNull();
  });

  it("stays marked over UNDO, a reload and a reload after more was done", () => {
    const storage = memoryStore();
    const run = Session.newRun(noir, { seed: 5, difficulty: "regular" }, { mode: "run", store: storage, profile: NEW_CLIENT_PROFILE });
    while (run.obs().screen.view !== "encounter") if (!run.act(run.obs().legal[0]!.key).ok) throw new Error("no way into a fight");
    const first = (s: Session) => (s.obs().screen.view === "encounter" ? ((s.obs().screen as { first?: string }).first ?? null) : null);
    const reload = (): Session => {
      const l = readSave(storage, noir);
      if (l.kind !== "ok") throw new Error(l.kind);
      return Session.resume(noir, l.envelope, storage);
    };
    const screen = run.obs().screen;
    if (screen.view !== "encounter") throw new Error("not in a fight");
    const key = stepsOf(screen.beats).find((x) => run.isLegal(firstKey(x.key)))!.key;
    const undone = run.obs();
    expect(run.putFirst(key)).toBe(true);
    expect([first(run), first(reload())]).toEqual([key, key]);
    const play = run.obs().legal.find((l) => l.action.t === "play")!.key;
    expect(run.act(play).ok).toBe(true);
    const again = reload();
    expect(first(again)).toBe(key);
    // The card he played is taken back; the mark he set before it is no step to take back, and stays.
    for (const s of [run, again]) {
      expect(s.undo()).not.toBe(false);
      expect(first(s)).toBe(key);
      expect({ ...s.obs(), screen: { ...s.obs().screen, first: undefined } }).toEqual({ ...undone, screen: { ...undone.screen, first: undefined } });
    }
    expect(run.putFirst(null)).toBe(true);
    expect(first(reload())).toBeNull();
  });
});

describe("over every case", () => {
  const CARDS = ["jab", "duck", "snoop", "sweet_talk", "dig_up_dirt", "squeeze", "cross_check", "stack_the_deck", "double_cross", "called_shot"];

  it("what is penciled in is what lies there after, with each step marked in turn, and a card let go on a step it fits lies on it", () => {
    let [ends, drops] = [0, 0];
    Object.values(noir.content.cases).forEach((c, i) => {
      const state = firstTurnState(noir, c.id, { seed: i + 1, day: 8, cards: [...CARDS, ...CARDS] });
      const store = open(state);
      if (enc(store).pending !== null) return;
      const s = store.currentSession()!;
      const steps = all(store).filter((x) => s.isLegal(firstKey(x.key)));
      // One that waits takes a card only where the spend itself opens it.
      const now = openKeys(enc(store).beats);
      const hand = enc(store).hand.filter((h) => store.spendable().has(h.uid));
      for (const [k, mark] of [null, ...steps.map((x) => x.key)].entries()) {
        expect(s.putFirst(mark), c.id).toBe(true);
        for (const [n, card] of hand.entries()) {
          if ((n + k) % 2 === 1) continue;
          const uid = card.uid as CardUid;
          for (const x of steps) {
            const of = `${card.name} on ${x.key} in ${c.id}, first ${mark}`;
            const fits = card.symbols.some((y) => y === "wild" || x.goals.some((g) => g.goal === "symbols" && g.accepts.includes(y)));
            const went = dropOn(store, uid, x.key);
            if (!fits || now.has(x.key) || x.key === enc(store).optional?.key) expect(went, of).toBe(fits ? "staged" : "none");
            if (went === "none") continue;
            drops++;
            // A door that does not say what it wants takes the try, and nobody knows what comes of it.
            if (!certain(store)) {
              store.unstage(uid);
              continue;
            }
            expect(lands(store)[x.key], of).toBeGreaterThan(0);
            // With another beside it, where the rules put that one, END TURN lays down what the page said.
            const other = hand[(n + 1) % hand.length]!.uid as CardUid;
            if (other !== uid && enc(store).spendLimit > 1) store.stage(other);
            const said = lands(store);
            const at = withFirst(state, mark);
            const ended = step(noir, at, legalAction(noir, at, store.endTurnKey()!)!.action);
            if (!ended.ok) throw new Error(of);
            if (certain(store)) {
              const { theirs = [] } = store.currentSession()!.plan([uid, ...(other === uid ? [] : [other])].filter((u) => store.getSnapshot().staging.spend.includes(u)), false, store.getSnapshot().staging.sent)!.landing;
              expect(laid(ended.events), of).toEqual({ his: said, theirs: Object.fromEntries(theirs.map((x) => [x.step, x.after])) });
              ends++;
            }
            store.unstage(uid);
            store.unstage(other);
          }
        }
      }
    });
    expect([ends > 1000, drops > 1000]).toEqual([true, true]);
  }, 120_000);
});

describe("what a relic fills as the case starts", () => {
  it("waits, penciled in, where more than one step could take it, and goes on the one he marks with the first card he plays", () => {
    const at = () => open(fight("the_dolan_brothers", ["jab", "jab", "duck", "snoop", "sweet_talk"], {}, ["press_card"]));
    const on = (store: Store) => all(store).map((x) => x.placed);
    for (const mark of [null, "tell_ray", "tell_roy"] as const) {
      const store = at();
      if (mark !== null) store.markFirst(mark as StepKey);
      const key = mark ?? "tell_ray";
      expect([on(store), lands(store)]).toEqual([[0, 0], { [key]: 1 }]);
      const played = at();
      if (mark !== null) played.markFirst(mark as StepKey);
      played.press(`play:${uidOf(played, "duck")}`);
      played.timeline.finish();
      expect(on(played)).toEqual(key === "tell_ray" ? [1, 0] : [0, 1]);
      expect(lands(played)).toEqual({});
      store.press(store.endTurnKey()!);
      store.timeline.finish();
      expect(on(store)).toEqual(key === "tell_ray" ? [1, 0] : [0, 1]);
    }
  });

  it("lies there from the start where one step alone could take it", () => {
    const one = Object.values(noir.content.cases).find((c) => c.optional === null && c.beats[0]!.steps.length === 1 && c.beats[0]!.steps[0]!.goals.every((g) => g.goal === "symbols" && g.count > 1) && c.enemies.length > 0)!;
    const store = open(firstTurnState(noir, one.id, { relics: ["press_card"] }));
    expect([enc(store).given, all(store)[0]!.placed > 0]).toEqual([undefined, true]);
  });
});

it("Judge Birdsall opens the step he marks to every symbol, and with none marked the one that asks the most", () => {
  const sworn = (mark: string | null) => {
    const store = open(firstTurnState(noir, "the_dolan_brothers", { favors: ["judge_birdsall"] }));
    if (mark !== null) store.markFirst(mark as StepKey);
    store.press(`play:${enc(store).rack![0]!.card.uid}`);
    store.timeline.finish();
    return all(store).filter((x) => x.goals.some((g) => g.goal === "symbols" && g.accepts.length === 5)).map((x) => x.key);
  };
  expect([sworn(null), sworn("tell_ray"), sworn("tell_roy")]).toEqual([["tell_ray"], ["tell_ray"], ["tell_roy"]]);
});
