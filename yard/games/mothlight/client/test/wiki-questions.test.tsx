// The questions of the wiki (wiki/questions.ts) about the page itself, each played on the page's own session: Undo, the save,
// why a card can't be played, and where one is let go. test/wiki-questions.test.ts reads the names given to `proves` here,
// and plays every other one.
// From yard/: node_modules/.bin/vitest run --config games/mothlight/client/vitest.config.ts test/wiki-questions.test.tsx

import { expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { memoryStore, readSlot } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import type { Proof } from "../../test/helpers/proof.ts";
import { FILL, saysOf } from "../../test/helpers/proof.ts";
import { enc, fight, legal, page, quiet, withEnergy } from "../../test/table.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { playAt, playsOf } from "../phone/plays.tsx";
import { HERO, enemyId } from "../table.tsx";
import { refusal } from "../wiki.tsx";

const answers = new Map(Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => [q.id, q] as const)));
/** One question's proof, under the question and its answer; `says`: the way the answer goes, held against its first word. */
const proves = (id: string, says: Proof["says"], proof: () => void): void => {
  const q = answers.get(id);
  it(`${id}: ${q?.q ?? "no such question"} ${q?.a ?? ""}`, () => {
    expect(q, "a question of the wiki").toBeDefined();
    expect(saysOf(q!.a), "the way the answer goes").toBe(says);
    proof();
  });
};

/** This fight on the page, on this difficulty. */
const onPage = (state: GameState, difficulty: Difficulty): Session<Shape> => {
  Object.assign(state.run, { difficulty });
  return new Session<Shape>(client, state as Shape["state"], { mode: "fixture", store: null, profile: client.engine.profiles.fresh });
};
const begun = (difficulty: Difficulty, seed = 1): Session<Shape> =>
  Session.newRun<Shape>(client, { seed, difficulty, variant: null }, { mode: "fixture", store: null, profile: client.engine.profiles.fresh });
const keys = (s: Session<Shape>): string[] => s.legal().map((l) => l.key as string);
const press = (s: Session<Shape>, what: string | RegExp): void => {
  const key = keys(s).find((k) => (typeof what === "string" ? k === what : what.test(k)));
  expect(key === undefined ? `none of ${keys(s).join(" ")}` : s.act(key).ok, String(what)).toBe(true);
};
const view = (s: Session<Shape>): string => s.obs().screen.view;
/** Sails and fights on by the first thing it may do, until `there`. */
function sailTo(s: Session<Shape>, there: (s: Session<Shape>) => boolean, most = 900): boolean {
  for (let i = 0; i < most && !there(s) && keys(s).length > 0; i++) {
    const all = keys(s), foe = all.find((k) => /^play:\d+:e/.test(k));
    if (!s.act(foe ?? all.find((k) => /^(takeRelic|takeCard|travel|play)/.test(k)) ?? all[0]!).ok) return false;
  }
  return there(s);
}
/** A run that comes to a page, whichever start it takes. */
function reach(difficulty: Difficulty, there: (s: Session<Shape>) => boolean): Session<Shape> {
  for (let seed = 1; seed < 60; seed++) {
    const s = begun(difficulty, seed);
    if (sailTo(s, there)) return s;
  }
  throw new Error("no start leads there");
}
const back = (s: Session<Shape>): boolean => s.undoDepth() > 0 && s.undo() !== false;

proves("undo-card", "yes", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    const s = onPage(quiet(fight(["fold", "beam", "dust", "fold", "fold", ...FILL, ...FILL])), difficulty), start = s.obs().screen;
    // Two cards go back, the last one first.
    press(s, "play:1");
    const one = s.obs().screen;
    press(s, "play:2:e1");
    expect(back(s)).toBe(true);
    expect(s.obs().screen).toEqual(one);
    expect(back(s)).toBe(true);
    expect(s.obs().screen).toEqual(start);
    // A card that draws another, and the end of a turn.
    for (const key of ["play:3", "endTurn:"]) {
      press(s, key);
      expect([difficulty, key, back(s)]).toEqual([difficulty, key, difficulty === "regular"]);
      if (difficulty === "regular") expect(s.obs().screen).toEqual(start);
    }
  }
});

proves("close-the-page", "yes", () => {
  const store = memoryStore();
  const s = Session.newRun<Shape>(client, { seed: 5, difficulty: "regular", variant: null }, { mode: "run", store, profile: client.engine.profiles.fresh });
  const step = (what: RegExp): void => press(s, s.legal().map((l) => l.key as string).find((k) => what.test(k))!);
  step(/^takeRelic/);
  step(/^travel/);
  step(/^endTurn/);
  step(/^play/);
  // The page is gone, and all that is left of the run is what lies in the browser.
  const slot = readSlot<Shape>(store, expectOf<Shape>(client));
  if (slot.kind !== "ok") throw new Error(slot.kind);
  const came = new Session<Shape>(client, slot.envelope.state, { mode: "run", store, profile: client.engine.profiles.fresh });
  expect(came.obs().screen.view).toBe("encounter");
  expect([came.obs().screen, came.obs().run]).toEqual([s.obs().screen, s.obs().run]);
  expect((came.obs().screen as { readonly turn: number }).turn).toBe(2);
});

proves("why-not-play", "fact", () => {
  const s = withEnergy(fight(["soot", "jetty", "updraft", "fold", "shadow", ...FILL]), 1), { hand, energy } = page(s);
  /** The words the page has by the card, as its tooltip asks for them (wiki.tsx `whyNot`). */
  const why = (name: string): string => { const c = hand.find((h) => h.name === name)!; return refusal(c, energy, c.refused === true ? (c.why ?? null) : null); };
  expect(legal(s).filter((k) => k.startsWith("play:"))).toEqual(["play:4"]);
  expect([why("Soot"), why("Shadow")]).toEqual(["Soot can't be played.", "Shadow can't be played."]);
  expect(why("Breakwater")).toBe(`It costs ${hand.find((h) => h.name === "Breakwater")!.cost} energy, and you have 1.`);
  expect(why("Updraft")).toMatch(/Flame/);
  enc(s).player.statuses.grit = 1;
  expect(legal(s)).toContain("play:3");
});

proves("back-to-hand", "fact", () => {
  const s = fight(["beam", "fold", ...FILL], { room: "1_jetty" }), ways = client.engine.legal(client.engine.observe(s as Shape["state"]));
  const [aimed, free] = [1, 2].map((uid) => playsOf(ways, uid)) as [ReturnType<typeof playsOf>, ReturnType<typeof playsOf>];
  const foes = enc(s).enemies.map((e) => enemyId(e.uid as unknown as number));
  expect(["stage", HERO, null, ...foes].map((at) => playAt(aimed, at))).toEqual([null, null, null, "play:1:e1", "play:1:e2"]);
  expect(["stage", HERO, null, ...foes].map((at) => playAt(free, at))).toEqual(["play:2", "play:2", null, "play:2", "play:2"]);
});

proves("undo-bought", "yes", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    const s = reach(difficulty, (x) => view(x) === "fence" && keys(x).some((k) => /^buy(Card|Relic)/.test(k)));
    const { gold, deck, relics } = s.obs().run, bought = (): boolean => s.obs().run.gold < gold;
    press(s, /^buy(Card|Relic)/);
    press(s, /^leaveFence/);
    expect([difficulty, bought(), view(s)]).toEqual([difficulty, true, "board"]);
    s.undo();
    s.undo();
    expect([s.obs().run.gold, s.obs().run.deck, s.obs().run.relics]).toEqual([gold, deck, relics]);
    press(s, /^buy(Card|Relic)/);
    press(s, /^leaveFence/);
    press(s, /^travel/);
    while (bought() && s.undo());
    expect([difficulty, bought()]).toEqual([difficulty, difficulty === "hard"]);
  }
});

proves("undo-far", "fact", () => {
  // On Regular a run lost in the first act goes back to its first page, over a fight it won, its turns and its cards.
  const won = (x: Session<Shape>): boolean => view(x) === "reward" && x.obs().run.day > 1, lost = (x: Session<Shape>): boolean => view(x) === "over";
  const at = [...Array(60).keys()].find((seed) => { const x = begun("regular", seed); return sailTo(x, won) && sailTo(x, lost) && x.obs().run.act === 1; });
  const s = begun("regular", at), first = [s.obs().run, view(s)];
  expect([sailTo(s, won), sailTo(s, lost)]).toEqual([true, true]);
  while (s.undo());
  expect([s.obs().run, view(s)]).toEqual(first);
  // A beacon that is lit stays lit.
  const b = onPage(fight(["beam", ...FILL], { room: "1_quay", foes: [1] }), "regular");
  press(b, "play:2");
  expect(b.undoDepth()).toBe(1);
  press(b, "play:1:e1");
  expect([view(b), b.undoDepth()]).toEqual(["reward", 0]);
  // On Hard a card that shows nothing goes back; a card drawn, a turn ended, a stop sailed to and a fight won do not.
  const h = onPage(quiet(fight(["fold", "dust", "fold", "fold", "beam", ...FILL, ...FILL], { room: "1_shore" })), "hard");
  press(h, "play:1");
  expect(h.undoDepth()).toBe(1);
  press(h, "play:2");
  expect(h.undoDepth()).toBe(0);
  press(h, "play:3");
  expect(h.undoDepth()).toBe(1);
  press(h, "endTurn:");
  expect(h.undoDepth()).toBe(0);
  const sails = begun("hard");
  press(sails, /^leaveRelic/);
  press(sails, /^travel/);
  expect([view(sails), sails.undoDepth()]).toEqual(["encounter", 0]);
});

proves("undo-same", "no", () => {
  // A card drawn, taken back and drawn again; and the next turn's hand.
  const s = begun("regular");
  press(s, /^leaveRelic/);
  press(s, /^travel/);
  const hand = (): string[] => (s.obs().screen as unknown as { readonly hand: readonly { readonly uid: number }[] }).hand.map((c) => String(c.uid));
  const then = (): string[] => { press(s, /^endTurn/); const drawn = hand(); s.undo(); return drawn; };
  const drawn = then();
  expect([drawn.length, then(), then()]).toEqual([5, drawn, drawn]);
  // Won by other plays, the fight offers the same cards.
  const offered = (order: readonly string[]): unknown => {
    const f = onPage(fight(["beam", "fold", "firefly", ...FILL], { room: "1_shore", foes: [1] }), "regular");
    for (const key of order) press(f, key);
    expect(view(f)).toBe("reward");
    const first = JSON.stringify(f.legal().filter((l) => (l.key as string).startsWith("takeCard")).map((l) => l.action));
    while (f.undo());
    for (const key of ["play:3:e1"]) press(f, key);
    expect(JSON.stringify(f.legal().filter((l) => (l.key as string).startsWith("takeCard")).map((l) => l.action))).toBe(first);
    return first;
  };
  expect(offered(["play:1:e1"])).toBe(offered(["play:2", "play:1:e1"]));
});
