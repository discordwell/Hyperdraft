// UNDO (the owner, 2026-12-21: "also, undo button!"; "I like how Beast did undo, where when you draw a card (something
// that you couldn't know beforehand) you can't do that and then undo"). Every step of a turn that shows nothing hidden
// is taken back by one press, each kind of it played here: a card played (a source laid, a follower, a trick), a look's
// answer, a fish put where it is to act, the ink, the spend step's marks; a step that drew or
// showed a card is not, and then UNDO says so on its face. It stands by the hand and END TURN, says its word, and is a
// finger's size on a phone. Every card, foe and number is read from the pack. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/undo.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { LogEntry } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { PHONE_GRID, SIZE_GRID } from "../../../../harness/targets.ts";
import type { BotKind } from "../../../../packages/sim/src/index.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine, keptBy } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { Kept, PgObs, PgState, Shape } from "../shape.tsx";
import { KEY, mechOf, readKey } from "../shape.tsx";
import { keptAfter } from "../slice.tsx";
import { NO_DRAFT, ahead, orderOf } from "../turn.tsx";
import { layoutFor } from "../table.tsx";
import { dice, loose, looseKeys } from "./loose.ts";
import { KEPT_WORDS, undoFace, undoWords } from "../undo.tsx";

const GAME = { id: "pelagic", engine, ns: namespaceOf("pelagic") };
const start = (seed: number): PgState => engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);

/** A run the sim's `bot` plays: each state with the key taken from it. */
function playOf(seed: number, bot: BotKind, cap: number): { readonly state: PgState; readonly key: ActionKey }[] {
  const player = enginePlayer(engine, game, makeBot(game, { bot }));
  const out: { state: PgState; key: ActionKey }[] = [];
  let s = start(seed);
  while (out.length < cap) {
    const keys = player.next(s);
    if (keys.length === 0) return out;
    for (const key of keys) {
      out.push({ state: s, key });
      const r = engine.step(s, key);
      if (!r.ok) return out;
      s = r.state;
      if (engine.ended(r.log) !== null) return out;
    }
  }
  return out;
}

const runs = [playOf(1, "greedy", 300), playOf(2, "random", 300), playOf(3, "greedy", 300), playOf(4, "random", 300)];
/** Steps of random fights, what the sim's players never do among them: an Act, an ink, a card cast young, several things named. */
const loosely: readonly { readonly state: PgState; readonly key: ActionKey }[] = Array.from({ length: 24 }, (_, i) => i + 1).flatMap((n) => [...loose(n, 6)].flatMap((state, i) => (engine.observe(state).turn === null ? [] : looseKeys(dice(n * 100 + i), engine.observe(state)).map((key) => ({ state, key })))).filter((x) => engine.step(x.state, x.key).ok));
const fights = runs.flat().filter((x) => x.state.inner.screen.screen === "encounter" && x.state.inner.screen.enc.outcome === null);

const blocksOf = (log: unknown): readonly LogEntry[] => (log as readonly LogEntry[]).filter((b) => "block" in b && (b.block as string) !== "draft");

/** A step's kind, as the owner names the steps of a turn, from the step `r` the engine took from `s`. */
function kindOf(s: PgState, r: { readonly state: PgState; readonly action: Shape["action"] }): string {
  const a = r.action;
  if (a.t === "client") return a.key.t;
  if (a.action.t === "mech") return a.action.payload.split(":")[0]!;
  if (a.action.t !== "play") return a.action.t;
  const fall = (o: PgObs) => (o.screen.view === "encounter" ? ((o.screen as unknown as { mech?: { fall?: { sources: unknown[]; followers: unknown[] } } }).mech?.fall ?? null) : null);
  const f0 = fall(engine.observe(s));
  const f1 = fall(engine.observe(r.state));
  if (f0 === null || f1 === null) return "play";
  return f1.sources.length > f0.sources.length ? "source laid" : f1.followers.length > f0.followers.length ? "follower played" : "trick played";
}

/** A turn with the hand over its limit (cards of its first card's kind added to it): the spend step opens at END TURN. */
function overLimit(s: PgState): PgState {
  const inner = structuredClone(s.inner) as unknown as { run: { deck: Record<string, { uid: number }> }; screen: { enc: { piles: { hand: { uid: number; paired: boolean }[] }; mech: { fall: { handLimit?: number } } } } };
  const hand = inner.screen.enc.piles.hand;
  const first = inner.run.deck[String(hand[0]!.uid)]!;
  let uid = Math.max(...Object.keys(inner.run.deck).map(Number)) + 1;
  while (hand.length <= 12) {
    inner.run.deck[String(uid)] = { ...structuredClone(first), uid };
    hand.push({ uid, paired: false });
    uid++;
  }
  return { ...s, inner: inner as unknown as PgState["inner"] };
}

describe("UNDO takes back", () => {
  it("every step of a turn that shows nothing hidden, one press each: each kind played", () => {
    const met = new Map<string, number>();
    const kept = new Map<string, number>();
    // Every twelfth position of the sim's runs, a few looks at the deck, and one of them with the hand over its limit and the spend step opened.
    const at = [...fights.filter((_, i) => i % 12 === 0), ...fights.filter((x) => x.key.startsWith("scryPlace:")).slice(0, 4)].map((x) => x.state);
    const crowded = overLimit(at.find((s) => engine.observe(s).turn !== null)!);
    const spending = engine.step(crowded, engine.observe(crowded).turn!.end.key);
    if (!spending.ok) throw new Error("the spend step would not open");
    const listed = [...at, crowded, spending.state].flatMap((s) => (s.inner.screen.screen !== "encounter" ? [] : engine.legal(engine.observe(s)).map((l) => ({ s, l }))));
    for (const { s, l } of [...listed, ...loosely.filter((_, i) => i % 3 === 0).map((x) => ({ s: x.state, l: { key: x.key } }))]) {
      const r = engine.step(s, l.key);
      if (!r.ok || (r.action.t === "pack" && r.action.action.t === "endTurn")) continue;
      const kind = kindOf(s, r);
      const why = keptBy(r.action, blocksOf(r.log));
      const session = new Session(GAME, s, { mode: "fixture", store: null, profile: engine.profiles.fresh });
      expect(session.act(l.key).ok).toBe(true);
      if (why !== null) {
        // It showed something hidden: it stays, and nothing under it can be taken back past it.
        expect(session.undoDepth(), `${kind} ${l.key}`).toBe(0);
        expect(["draw", "look", "shuffle", "intent", "arrive", "turn"], `${kind} ${l.key}`).toContain(why);
        kept.set(`${kind}: ${why}`, (kept.get(`${kind}: ${why}`) ?? 0) + 1);
        continue;
      }
      expect(session.undo(), `${kind} ${l.key}`).toBe(true);
      expect(session.obs(), `${kind} ${l.key}`).toEqual(engine.observe(s));
      met.set(kind, (met.get(kind) ?? 0) + 1);
    }
    for (const kind of ["source laid", "follower played", "trick played", "scryPlace", "order", "act", "ink", "stones", "spendOpen", "spend", "spendBack"]) expect(met.get(kind) ?? 0, kind).toBeGreaterThan(0);
    // What stays is what showed a card or a move: no step that showed nothing is kept.
    expect([...kept.keys()].every((k) => !k.endsWith(": step")), [...kept.keys()].join("; ")).toBe(true);
  });

  it("a look's answer, which only moves cards she has seen (regression: it was kept as if it drew)", () => {
    // Regression (2026-12-21, the owner's undo): a look's answer (one card taken, the others to the bottom) could not be
    // taken back, though it showed nothing.
    let n = 0;
    for (const { state: s } of fights) {
      const answers = engine.legal(engine.observe(s)).filter((l) => l.key.startsWith("scryPlace:"));
      for (const l of answers) {
        const r = engine.step(s, l.key);
        if (!r.ok) continue;
        expect(engine.undoable(r.action, r.log), l.key).toBe(true);
        const session = new Session(GAME, s, { mode: "fixture", store: null, profile: engine.profiles.fresh });
        expect(session.act(l.key).ok).toBe(true);
        expect(session.undo()).toBe(true);
        expect(session.obs()).toEqual(engine.observe(s));
        expect(session.legal().map((x) => x.key)).toContain(l.key);
        n++;
      }
    }
    expect(n).toBeGreaterThan(5);
  });

  it("a whole turn back to its start, or to the last step that showed a card, one press a step the player made", () => {
    let turns = 0;
    let presses = 0;
    for (const run of runs) {
      // Each turn's steps before END TURN, from the turn's first state.
      let from = 0;
      for (let i = 0; i <= run.length; i++) {
        const x = run[i];
        const ends = x === undefined || x.key.startsWith("endTurn:") || x.state.inner.screen.screen !== "encounter";
        if (!ends) continue;
        const steps = run.slice(from, i);
        from = i + 1;
        if (steps.length < 2 || steps[0]!.state.inner.screen.screen !== "encounter") continue;
        const session = new Session(GAME, steps[0]!.state, { mode: "fixture", store: null, profile: engine.profiles.fresh });
        // Where an undo stops: after the last step that showed something, else the turn's start. Each step the player
        // made after it is one press.
        let stop = steps[0]!.state;
        let made = 0;
        for (const st of steps) {
          const r = engine.step(st.state, st.key);
          expect(session.act(st.key).ok).toBe(true);
          if (!r.ok) throw new Error(st.key);
          if (keptBy(r.action, blocksOf(r.log)) !== null) {
            stop = r.state;
            made = 0;
          } else made++;
        }
        let n = 0;
        while (session.undo()) n++;
        expect(n, steps.map((x) => x.key).join(" ")).toBe(made);
        expect(session.obs()).toEqual(engine.observe(stop));
        presses += n;
        turns++;
      }
    }
    expect(turns).toBeGreaterThan(20);
    expect(presses).toBeGreaterThan(50);
  });
});

describe("UNDO and the spend step (the undo check, 2026-12-21)", () => {
  const session = (s: PgState): Session<Shape> => new Session(GAME, s, { mode: "fixture", store: null, profile: engine.profiles.fresh });
  const take = (q: Session<Shape>, ...keys: readonly ActionKey[]) => keys.forEach((k) => expect(q.act(k).ok, k).toBe(true));
  /** A turn with two followers that each have an order to change to. */
  const two = fights.map((x) => x.state).find((s) => !s.spending && Object.values(engine.observe(s).turn?.choices ?? {}).filter((cs) => cs.filter((c) => c.key !== null).length > 1).length >= 2)!;
  const t = engine.observe(two).turn!;
  const ids = Object.keys(t.choices).map(Number).filter((id) => t.choices[id]!.filter((c) => c.key !== null).length > 1);
  const change = (id: number): ActionKey => t.choices[id]!.find((c) => c.key !== null && JSON.stringify(c.order) !== JSON.stringify(orderOf(t.draft, id)))!.key!;

  it("goes past the spend step's BACK, to the step made before", () => {
    // Regression: BACK was a step of its own, so UNDO opened the spend step again.
    const [a] = ids as [number, number];
    const over = overLimit(two);
    const p = session(over);
    const [first] = (engine.observe(over).screen as unknown as { hand: { uid: number }[] }).hand;
    take(p, change(a), KEY.spendOpen, KEY.spend(first!.uid), KEY.spendBack);
    expect(p.undoKey()).toBe(change(a));
    expect(p.undo()).toBe(true);
    expect(p.obs()).toEqual(engine.observe(over));
  });

  it("in the spend step takes back one mark a press, then goes back to the turn", () => {
    const over = overLimit(two);
    const p = session(over);
    const hand = (engine.observe(over).screen as unknown as { hand: { uid: number }[] }).hand;
    take(p, KEY.spendOpen, KEY.spend(hand[0]!.uid), KEY.spend(hand[1]!.uid));
    for (const open of [true, true, false]) {
      expect(p.undo()).toBe(true);
      expect((p.obs() as PgObs).turn!.spend!.open).toBe(open);
    }
    expect(p.undoDepth()).toBe(0);
  });

  it("says on its face whose step goes and, of a fish, what it was sent to do, short enough to stand there whole", () => {
    // Regression (Pelagic's screen, 2026-12-22): the whole sentence was cut there: "Whisk guards ...", "Rockfish ...".
    const did = new Set<string>();
    for (const id of ids) for (const c of t.choices[id]!) {
      if (c.key === null) continue;
      const name = engine.name(engine.observe(two), c.key);
      const face = undoFace(c.key, name);
      const fish = mechOf(engine.observe(two))!.fall.followers.find((f) => f.id === id)!.name;
      expect(face.who).toBe(fish);
      expect(face.did).toBe({ s: "strike", g: "guard", e: "eat", w: "wait" }[c.order.kind]);
      did.add(face.did!);
    }
    expect(did.size).toBeGreaterThan(1);
  });

  it("names a play, an Act, a rise and an ink by the cards and the fish alone, whatever they name", () => {
    // Regression (step 0, 2026-12-22): an ink's name lists its three cards, and ran out over the button and END TURN. And
    // (2026-12-22) one that named several things was in no menu, so UNDO said its key: "play:5>f1.f3".
    const met = new Set<string>();
    for (const { state: s, key } of loosely) {
      const o = engine.observe(s);
      const name = engine.name(o, key);
      expect(name, key).not.toMatch(/[a-z]:[0-9]|#|undefined|A follower|a card|a foe/);
      const face = undoFace(key, name);
      const uid = /^play:(\d+)/.exec(key)?.[1];
      const [, act, fish] = /^mech:fall:(\w+):f?(\d+)?/.exec(key) ?? [];
      if (uid !== undefined) expect(face, name).toEqual({ who: mechOf(o)!.fall.hand.find((h) => h.card === Number(uid))!.name, did: null });
      else if (act === "act" || act === "rise") expect(face, name).toEqual({ who: mechOf(o)!.fall.followers.find((f) => f.id === Number(fish))!.name, did: act });
      else expect(face, name).toEqual({ who: act === "ink" ? "Ink" : "Stones", did: null });
      met.add(act ?? (key.includes(">young") ? "young" : key.includes(".") ? "several" : key.includes(":e") ? "foe" : "play"));
    }
    expect([...met].sort()).toEqual(["act", "foe", "ink", "play", "rise", "several", "stones", "young"]);
  });

  it("names what it takes back as the page it was taken on named it: a card by its name, never a key", () => {
    // Regression: named after the step, a card had left the hand: "Takes back play:11", "Takes back scryPlace:".
    let cards = 0;
    let looks = 0;
    for (const { state: s, key } of fights) {
      const r = engine.step(s, key);
      if (!r.ok || r.action.t !== "pack" || keptBy(r.action, blocksOf(r.log)) !== null) continue;
      const q = session(s);
      take(q, key);
      const name = q.undoName()!;
      expect(name, key).not.toMatch(/[a-z]:[0-9]|[Ss]cry|:$/);
      const obs = engine.observe(s);
      const hand = obs.screen.view === "encounter" ? obs.screen.hand : [];
      const a = r.action.action;
      if (a.t === "play") {
        expect(name, key).toContain(hand.find((h) => h.uid === a.card)!.name);
        cards++;
      }
      if (a.t === "scryPlace") {
        expect(name, key).toMatch(/^Take [A-Z]/);
        looks++;
      }
      expect(undoWords(1, key, name, null)).toBe(`Takes back: ${name}. Anything that drew or showed a card stays.`);
    }
    expect(cards).toBeGreaterThan(20);
    expect(looks).toBeGreaterThan(0);
  });

  it("says nothing of a step that opened the turn, whatever came in with it: never a refusal at a turn's first sight", () => {
    // Regression: 307 of 357 turns opened on "CAN'T UNDO", a fight's first moment among them.
    let opened = 0;
    let fightsOpened = 0;
    for (const { state: s, key } of runs.flat()) {
      const r = engine.step(s, key);
      if (!r.ok || r.action.t !== "pack") continue;
      const next = engine.observe(r.state);
      const was = s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null;
      const now = r.state.inner.screen.screen === "encounter" ? r.state.inner.screen.enc : null;
      if (next.turn === null || now === null || (was !== null && was.key === now.key && was.turn === now.turn)) continue;
      expect(keptAfter("draw", keptBy(r.action, blocksOf(r.log))), key).toBeNull();
      opened++;
      if (was === null) fightsOpened++;
    }
    expect(opened).toBeGreaterThan(50);
    expect(fightsOpened).toBeGreaterThan(3);
  });
});

// ---- the control ----------------------------------------------------------------------------------------------------

function storeOf(s: PgState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`no ${form} box at ${w} by ${h}`);
  return b.box;
};

function page(store: Store<Shape>, box: DesignBox): string {
  const m = store.getSnapshot().model;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Fight, { model: m, send: () => null, box }))));
}

/** UNDO's tag, its box (from its style) and its words. */
function undoIn(html: string): { readonly tag: string; readonly box: { x: number; y: number; w: number; h: number }; readonly words: string } {
  const m = /<button[^>]*data-control="undo"[^>]*>([\s\S]*?)<\/button>/.exec(html);
  if (m === null) throw new Error("no UNDO on the page");
  const tag = /<button[^>]*>/.exec(m[0])![0];
  const style = /style="([^"]*)"/.exec(tag)?.[1] ?? "";
  const n = (k: string) => Number(new RegExp(`(?:^|;)${k}:(-?[0-9.]+)px`).exec(style)?.[1] ?? NaN);
  const words = m[1]!.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
  return { tag, box: { x: n("left"), y: n("top"), w: n("width"), h: n("height") }, words };
}

const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("UNDO on the page", () => {
  const turn = fights.find((x) => engine.observe(x.state).turn !== null && engine.observe(x.state).screen.view === "encounter" && (engine.observe(x.state).screen as unknown as { hand: unknown[] }).hand.length >= 3)!.state;

  it("stands by the hand and END TURN, says its word, and is a finger's size on a phone, at every size of both forms", () => {
    // Regression (2026-12-21): a 40 px arrow with no word at the stage's top left, which the owner never found.
    for (const { form, sizes } of [{ form: "desk" as const, sizes: SIZE_GRID }, { form: "phone" as const, sizes: PHONE_GRID }])
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const store = storeOf(turn);
        const html = page(store, box);
        const u = undoIn(html);
        const l = layoutFor(store.getSnapshot().model, box)!;
        const at = `${form} ${w}x${h}`;
        expect(u.words, at).toBe("UNDO");
        expect(u.box, at).toEqual(l.undo);
        // Off the water, in the band, beside the turn's controls.
        expect(u.box.y, at).toBeGreaterThanOrEqual(l.bandTop);
        if (form === "desk") {
          // Over END TURN, its right edge END TURN's, beside the hand.
          expect(u.box.x + u.box.w, `${at}: over END TURN`).toBe(l.endTurn.x + l.endTurn.w);
          expect(l.endTurn.y - (u.box.y + u.box.h), `${at}: just over END TURN`).toBeLessThan(40);
          expect(u.box.x, `${at}: right of the hand`).toBeGreaterThanOrEqual(l.hand.x + l.hand.w);
        } else {
          expect(u.box.x, `${at}: between the hand and END TURN`).toBeGreaterThan(l.hand.x + l.hand.w);
          expect(u.box.x + u.box.w, at).toBeLessThan(l.endTurn.x);
          expect(Math.min(u.box.w, u.box.h), at).toBeGreaterThanOrEqual(PHONE.tap);
        }
        for (const [what, r] of [["hand", l.hand], ["end turn", l.endTurn], ["sources", l.sources], ["stage", l.stage], ...(l.verdict === null ? [] : [["verdict", l.verdict] as const])] as const) expect(overlap(u.box, r), `${at}: ${what}`).toBe(false);
      }
  });

  it("is off at a turn's start, on after a step, and back off once each is taken back", () => {
    const store = storeOf(turn);
    const box = boxOf(1440, 900, "desk");
    expect(undoIn(page(store, box)).tag).toContain("disabled");
    const step = store.getSnapshot().legal.find((l) => {
      const r = engine.step(turn, l.key);
      return r.ok && r.action.t !== "pack" ? true : r.ok && r.action.t === "pack" && r.action.action.t === "play" && keptBy(r.action, blocksOf(r.log)) === null;
    })!;
    expect(store.press(step.key)).toBeNull();
    store.settleNow();
    const on = undoIn(page(store, box));
    expect(on.tag).not.toContain("disabled");
    // Its face names what a press takes back (the owner's page, 2026-12-21).
    expect(on.words).toBe(`UNDO ${engine.name(engine.observe(turn), step.key).replace(/^Play /, "").replace(/\.$/, "")}`);
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(undoIn(page(store, box)).tag).toContain("disabled");
  });

  it("says on its face why a step that drew or showed a card stays, and not at a turn's start", () => {
    // A play of the sim's that showed a card: a follower's look at the pile, or a draw.
    const shown = fights.flatMap(({ state: s }) =>
      engine.legal(engine.observe(s)).flatMap((l) => {
        const r = engine.step(s, l.key);
        if (!r.ok || r.action.t !== "pack" || r.action.action.t !== "play") return [];
        const why = keptBy(r.action, blocksOf(r.log));
        return why === "look" || why === "draw" ? [{ s, key: l.key, why }] : [];
      }),
    )[0];
    expect(shown).toBeDefined();
    const store = storeOf(shown!.s);
    expect(store.press(shown!.key)).toBeNull();
    store.settleNow();
    for (const box of [boxOf(1440, 900, "desk"), boxOf(844, 390, "phone")]) {
      const u = undoIn(page(store, box));
      expect(u.tag).toContain("disabled");
      expect(u.tag).toContain(`data-kept="${shown!.why}"`);
      expect(u.words).toBe(`CAN'T UNDO ${KEPT_WORDS[shown!.why as Exclude<Kept, "turn">].short}`);
    }
    // A step after it is taken back, and the face says why again.
    expect(store.getSnapshot().model.local.kept).toBe(shown!.why);
    // A new turn says nothing of the last one.
    const end = (store.getSnapshot().model.obs as PgObs).turn?.end.key;
    if (end !== undefined && end.startsWith("endTurn:")) {
      expect(store.press(end)).toBeNull();
      store.settleNow();
      if ((store.getSnapshot().model.obs as PgObs).turn !== null) {
        const u = undoIn(page(store, boxOf(1440, 900, "desk")));
        expect(u.words).toBe("UNDO");
        expect(u.tag).not.toContain("data-kept");
      }
    }
  });
});

describe("a dark hunter's strikes", () => {
  it("stay unread while a light is only held over the floor, and once it stands there UNDO cannot take it back", () => {
    // Regression (the player of 2026-12-22): Lanternfish held over the floor gave the exact life she would be left with,
    // and cast, read by, and undone, the hunter was dark again at no cost.
    for (const hunt of ["a2-first-lamp", "a2-red", "a2-giant"]) {
      const s: PgState = { inner: new Water({ hunt, floor: ["grouper"], hand: ["lanternfish"], sources: ["source-glow"], kin: ["kin-squid-2"], food: 3 }).state, draft: NO_DRAFT, spending: false };
      const strikes = (q: PgState) => mechOf(engine.observe(q))!.fall.strikes.map((x) => x.n);
      expect(strikes(s), hunt).toContain(null);
      const obs = engine.observe(s);
      const key = engine.legal(obs).find((l) => l.key.startsWith("play:"))!.key;
      const out = ahead(obs.turn!, { t: "key", key })!.outcome!;
      expect(out.after.hidden, hunt).toBe(true);
      expect(out.strikes.filter((x) => x.foe === mechOf(obs)!.fall.hunter!.uid), hunt).toMatchObject([{ ref: "h", amount: 0, flags: [], lands: 0 }]);
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(r.reason);
      expect(strikes(r.state), hunt).not.toContain(null);
      expect(keptBy(r.action, blocksOf(r.log)), hunt).toBe("intent");
      expect(engine.undoable(r.action, r.log), hunt).toBe(false);
    }
  });
});

describe("cards in her arms for an ink that takes more", () => {
  it("come back one a press of UNDO, the last given first, and only then the step before them", () => {
    // Regression (the player of 2026-12-22): UNDO was grey with two cards in her arms.
    const s: PgState = { inner: new Water({ hunt: "a1-shark", floor: ["grouper"], hand: ["nip", "krill", "moray"], food: 3 }).state, draft: NO_DRAFT, spending: false };
    const store = storeOf(s);
    const now = () => store.getSnapshot().model;
    const [fish] = mechOf(now().obs)!.fall.followers;
    store.send({ kind: "act", key: KEY.order(fish!.id, { kind: "s" }) });
    store.settleNow();
    const [a, b] = mechOf(now().obs)!.fall.hand.map((h) => h.card);
    store.send({ kind: "local", msg: { t: "arms", arms: [{ card: a! }] } });
    store.send({ kind: "local", msg: { t: "arms", arms: [{ card: a! }, { card: b! }] } });
    const left = () => [now().local.arms.length, now().obs!.turn!.draft.orders.length];
    const seen = [left()];
    for (let i = 0; i < 3; i++) seen.push((store.send({ kind: "undo" }), store.settleNow(), left()));
    expect(seen).toEqual([[2, 1], [1, 1], [0, 1], [0, 0]]);
  });
});
