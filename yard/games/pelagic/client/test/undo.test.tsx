// UNDO (the owner, 2026-12-21: "also, undo button!"; "I like how Beast did undo, where when you draw a card (something
// that you couldn't know beforehand) you can't do that and then undo"). Every step of a turn that shows nothing hidden
// is taken back by one press, each kind of it played here: a card played (a source laid, a follower, a trick), a look's
// answer, an order given by its ring or by a drag, the ink and the Bite, the spend step's marks; a step that drew or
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
import { engine, keptBy } from "../engine.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import type { Kept, PgObs, PgState, Shape } from "../shape.tsx";
import { readKey } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { KEPT_WORDS } from "../undo.tsx";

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
const fights = runs.flat().filter((x) => x.state.inner.screen.screen === "encounter" && x.state.inner.screen.enc.outcome === null);

const blocksOf = (log: unknown): readonly LogEntry[] => (log as readonly LogEntry[]).filter((b) => "block" in b && (b.block as string) !== "draft");

/** A step's kind, as the owner names the steps of a turn, from the step `r` the engine took from `s`. */
function kindOf(s: PgState, r: { readonly state: PgState; readonly action: Shape["action"] }): string {
  const a = r.action;
  if (a.t === "client") return a.key.t === "order" ? (s.ring === a.key.follower ? "order (ring)" : "order (drag)") : a.key.t;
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
    // Every third position of the sim's runs, and one of them with the hand over its limit and the spend step opened.
    const at = fights.filter((_, i) => i % 3 === 0).map((x) => x.state);
    const crowded = overLimit(at.find((s) => engine.observe(s).turn !== null)!);
    const spending = engine.step(crowded, engine.observe(crowded).turn!.end.key);
    if (!spending.ok) throw new Error("the spend step would not open");
    for (const s of [...at, crowded, spending.state]) {
      if (s.inner.screen.screen !== "encounter") continue;
      for (const l of engine.legal(engine.observe(s))) {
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
    }
    for (const kind of ["source laid", "follower played", "trick played", "scryPlace", "ring", "order (ring)", "order (drag)", "ink", "bite", "spendOpen", "spend", "spendBack"]) expect(met.get(kind) ?? 0, kind).toBeGreaterThan(0);
    // What stays is what showed a card or a move: no step that showed nothing is kept.
    expect([...kept.keys()].every((k) => !k.endsWith(": step")), [...kept.keys()].join("; ")).toBe(true);
  });

  it("a look's answer, which only orders cards she has seen (regression: it was kept as if it drew)", () => {
    // Regression (2026-12-21, the owner's undo): a look's answer (to the top or the bottom of the pile) could not be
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
        // made after it is one press; a ring opened goes with its order.
        let stop = steps[0]!.state;
        let made = 0;
        for (const st of steps) {
          const r = engine.step(st.state, st.key);
          expect(session.act(st.key).ok).toBe(true);
          if (!r.ok) throw new Error(st.key);
          if (keptBy(r.action, blocksOf(r.log)) !== null) {
            stop = r.state;
            made = 0;
          } else if (readKey(st.key)?.t !== "ring") made++;
        }
        let n = 0;
        while (session.undo()) n++;
        const ringsOnly = made === 0;
        if (!ringsOnly) expect(n, steps.map((x) => x.key).join(" ")).toBe(made);
        expect(session.obs()).toEqual(engine.observe(stop));
        presses += n;
        turns++;
      }
    }
    expect(turns).toBeGreaterThan(20);
    expect(presses).toBeGreaterThan(50);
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
  const turn = fights.find((x) => x.state.ring === null && engine.observe(x.state).turn !== null && engine.observe(x.state).screen.view === "encounter" && (engine.observe(x.state).screen as unknown as { hand: unknown[] }).hand.length >= 3)!.state;

  it("stands by the hand and END TURN, says its word, and is a finger's size on a phone, at every size of both forms", () => {
    // Regression (2026-12-21): a 40 px arrow with no word at the stage's top left, which the owner never found.
    for (const { form, sizes } of [{ form: "desk" as const, sizes: SIZE_GRID }, { form: "phone" as const, sizes: PHONE_GRID }])
      for (const [w, h] of sizes) {
        const box = boxOf(w, h, form);
        const store = storeOf(turn);
        const html = page(store, box);
        const u = undoIn(html);
        const l = layoutFor(store.getSnapshot().model, box)!.l;
        const at = `${form} ${w}x${h}`;
        expect(u.words, at).toBe("UNDO");
        expect(u.box, at).toEqual(l.undo);
        // Off the stage, beside the turn's controls: in the band on a desk, in the rail on a phone.
        expect(u.box.y, at).toBeGreaterThanOrEqual(form === "desk" ? l.bandTop : l.outcome.y);
        if (form === "desk") {
          // At the hand's right end, against the column of END TURN, its foot level with END TURN's.
          expect(u.box.x, `${at}: right of the hand`).toBeGreaterThanOrEqual(l.hand.x + l.hand.w);
          expect(l.sources.x - (u.box.x + u.box.w), `${at}: by the column of END TURN`).toBeLessThanOrEqual(12);
          expect(u.box.y + u.box.h, `${at}: its foot`).toBe(l.endTurn.y + l.endTurn.h);
        } else {
          expect(u.box.x, at).toBeGreaterThanOrEqual(l.stage.x + l.stage.w);
          expect(l.ink.y - (u.box.y + u.box.h), `${at}: over the ink`).toBeLessThan(12);
          expect(Math.min(u.box.w, u.box.h), at).toBeGreaterThanOrEqual(PHONE.tap);
        }
        for (const [what, r] of [["hand", l.hand], ["end turn", l.endTurn], ["ink", l.ink], ["bite", l.bite], ["sources", l.sources], ["outcome", l.outcome], ["stage", l.stage]] as const) expect(overlap(u.box, r), `${at}: ${what}`).toBe(false);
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
    expect(on.words).toBe("UNDO");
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
