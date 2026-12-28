// UNDO (the owner, 2026-12-21, "undo button!"): each step that shows nothing hidden goes back by one press, in a fight and at a
// stop, and UNDO says what its press takes back. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/undo.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { tagsWith } from "../../../../packages/shell/test/helpers.ts";
import { STOP } from "../../content/keys.ts";
import { Water } from "../../test/helpers/water.ts";
import { engine, keptBy } from "../engine.tsx";
import client from "../index.tsx";
import { putBack } from "../shelf.ts";
import type { Kept, PgObs, PgState, Shape } from "../shape.tsx";
import { KEY, mechOf, orderText, readKey } from "../shape.tsx";
import { keptAfter } from "../slice.tsx";
import { orderOf, putAt } from "../turn.tsx";
import { KEPT_WORDS, backKey, undoFace } from "../undo.tsx";
import { dice, loose, looseKeys } from "./loose.ts";
import { BOTH, DESK, drawn, go, keysOf, overLimit, playOf, sessionOf, stateOf, storeOf, took } from "./page.ts";
import { EACH_PAGE, come } from "./stood.ts";

// On Hard a step that showed something stays; on Regular UNDO goes back over every step of the fight (the shell's session/way.ts).
const runs = [3, 4, 6].map((seed) => playOf(seed, 300, "hard"));
const turns = runs.flat().flatMap(({ s }) => (engine.observe(s).turn === null || s.spending ? [] : [s]));
const why = (r: ReturnType<typeof took>): Kept | null => keptBy(r.action, (r.log as unknown as readonly LogEntry[]).filter((b) => "block" in b && (b.block as string) !== "draft"));
const ends = (key: string): boolean => key.startsWith("endTurn:");

describe("in a fight UNDO takes back", () => {
  // Regressions: a look's answer stayed as if it drew (2026-12-21); UNDO said a raw key, for a card had left the hand by then
  // (2026-12-21), and for one that named several things (2026-12-22).
  it("every kind of step that shows nothing hidden, by one press, and calls it by its card or its fish; what showed a card stays on Hard", () => {
    const met = new Set<string>(), over = go(overLimit(turns[0]!), KEY.spendOpen);
    const listed = [over, stateOf(new Water({ hunt: "a1-shark", floor: ["yeti-crab"], hard: true })), ...turns.filter((_, i) => i % 48 === 0), ...runs.flat().filter((x) => x.key.startsWith("scryPlace:")).map((x) => x.s)].flatMap((s) => keysOf(s).map((key) => ({ s, key })));
    // What the page's lists leave out: an ink, a card cast young, several things named.
    const loosely = Array.from({ length: 8 }, (_, i) => i + 1).flatMap((n) => [...loose(n, 2)].flatMap((s, i) => (engine.observe(s).turn === null ? [] : looseKeys(dice(n * 100 + i), engine.observe(s)).map((key) => ({ s, key: key as string }))))).filter((x) => engine.step(x.s, x.key as ActionKey).ok);
    for (const { s, key } of [...listed, ...loosely]) {
      if (ends(key)) continue;
      const kept = why(took(s, key)), q = sessionOf(s), o = engine.observe(s);
      expect(q.act(key as ActionKey).ok).toBe(true);
      if (kept !== null) {
        expect(q.undoDepth(), key).toBe(s.inner.run.difficulty === "regular" ? 1 : 0);
        met.add(kept);
        continue;
      }
      const name = q.undoName()!, face = undoFace(key as ActionKey, name), fall = mechOf(o)?.fall;
      expect(name, key).not.toMatch(/[a-z]:[0-9]|#|undefined|[Ss]cry|:$|A follower|a card|a foe/);
      const [, card] = /^play:(\d+)/.exec(key) ?? [], [, act, fish] = /^(?:mech:fall:)?(act|rise|order):f?(\d+)/.exec(key) ?? [];
      if (card !== undefined) expect(face, key).toEqual({ who: fall!.hand.find((h) => h.card === Number(card))!.name, did: null });
      if (fish !== undefined) expect(face, key).toEqual({ who: fall!.followers.find((f) => f.id === Number(fish))!.name, did: act === "order" ? { s: "strike", g: "guard", e: "eat", w: "wait" }[key.split(":")[2]![0]!] : act });
      expect(q.undo(), key).toBe(true);
      expect(q.obs(), key).toEqual(o);
      met.add(readKey(key as ActionKey)?.t ?? /^(mech:fall:\w+|\w+)/.exec(key)![0]);
    }
    expect([...met]).toEqual(expect.arrayContaining(["play", "scryPlace", "order", "mech:fall:act", "mech:fall:ink", "mech:fall:rise", "spend", "spendBack", "spendOpen", "draw", "look"]));
  });

  it("a whole turn, one press a step, to its start or to the last step that showed a card", () => {
    let presses = 0;
    for (const run of runs) for (let i = 0, q = sessionOf(run[0]!.s), stop = run[0]!.s, made = 0; i < run.length; i++) {
      const { s, key } = run[i]!;
      if (engine.observe(s).turn === null || ends(key)) {
        for (let n = 0; n < made; n++) expect(q.undo(), key).toBe(true);
        expect([q.undo(), q.obs()], key).toEqual([false, engine.observe(stop)]);
        presses += made;
        [stop, made] = [run[i + 1]?.s ?? s, 0];
        q = sessionOf(stop);
        continue;
      }
      expect(q.act(key).ok).toBe(true);
      const r = took(s, key);
      if (why(r) === null) made++;
      else [stop, made] = [r.state, 0];
    }
    expect(presses).toBeGreaterThan(50);
  });

  // Regression (the undo check, 2026-12-21): BACK was a step of its own, so UNDO opened the spend step again.
  it("past the spend step's BACK, the step made before it", () => {
    const over = overLimit(turns.find((s) => Object.values(engine.observe(s).turn!.choices).some((ways) => ways.length > 2))!);
    const order = keysOf(over).find((k) => k.startsWith("order:"))! as ActionKey, q = sessionOf(over);
    for (const key of [order, KEY.spendOpen, KEY.spend(mechOf(engine.observe(over))!.fall.hand[0]!.card), KEY.spendBack]) expect(q.act(key).ok, key).toBe(true);
    expect([q.undoKey(), q.undo(), q.obs()]).toEqual([order, true, engine.observe(over)]);
  });

  // Regression (the player of 2026-12-22): UNDO was grey with two cards in her arms.
  it("the cards in her arms for an ink, the last given first, and only then the step before them", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper"], hand: ["nip", "krill", "moray"], food: 3 }), store = storeOf(stateOf(w));
    const now = () => store.getSnapshot().model, [a, b] = mechOf(now().obs)!.fall.hand.map((h) => h.card) as [number, number];
    press(store, KEY.order(w.follower("grouper").id, { kind: "s" }));
    for (const arms of [[{ card: a }], [{ card: a }, { card: b }]]) store.send({ kind: "local", msg: { t: "arms", arms } });
    const left = () => [now().local.arms.length, now().obs!.turn!.draft.orders.length], seen = [left()];
    for (let i = 0; i < 3; i++) seen.push((undo(store), left()));
    expect(seen).toEqual([[2, 1], [1, 1], [0, 1], [0, 0]]);
  });

  // Regression (the lead, 2026-12-24): Bosun struck, then guarded besides, and UNDO wore the fin, though its press took the guard back.
  it("the later of two orders one fish has, and wears that one's sign", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper+"] }), { id } = w.follower("grouper+"), h = { kind: "g", guards: "h" } as const;
    for (const [places, signs] of [
      [[{ kind: "s" }, h, { kind: "w" }], ["strike", "guard", "wait"]],
      [[h, { kind: "s" }, { kind: "w" }, { kind: "w" }], ["guard", "strike", "wait", "wait"]],
    ] as const) {
      const p = sessionOf(stateOf(w)), turn = () => (p.obs() as PgObs).turn!, now = (): string => orderText(orderOf(turn().draft, id));
      const stood = places.map((place) => {
        const was = now();
        expect(p.act(KEY.order(id, putAt(turn(), id, place))).ok).toBe(true);
        return was;
      });
      const wore = stood.toReversed().map((was) => {
        const on = p.undoTo() as PgObs, key = backKey(on, p.undoKey() as ActionKey);
        expect([p.undo(), now()]).toEqual([true, was]);
        return undoFace(key, engine.name(on, key)).did;
      });
      expect(wore.toReversed()).toEqual(signs);
    }
  });
});

const model = (store: Store<Shape>) => store.getSnapshot().model;
function press(store: Store<Shape>, key: string): void {
  expect(store.press(key as ActionKey), key).toBeNull();
  store.settleNow();
}
function undo(store: Store<Shape>): void {
  expect(store.send({ kind: "undo" })).toBeNull();
  store.settleNow();
}

describe("UNDO on the page", () => {
  const undoIn = (html: string) => {
    const [all, inside] = /<button[^>]*data-control="undo"[^>]*>([\s\S]*?)<\/button>/.exec(html)!, tag = /<button[^>]*>/.exec(all)![0];
    return { off: tag.includes("disabled"), opens: tag.includes('aria-haspopup="menu"'), kept: /data-kept="(\w+)"/.exec(tag)?.[1] ?? null, words: inside!.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() };
  };

  // Regression (the shell's UNDO builder, 2026-12-24): it had a press alone, and the way back opened from every UNDO but this one.
  it("is off at a turn's start and on after a step, and once each is taken back it still leads forward", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper"] }), store = storeOf(stateOf(w)), seen = () => undoIn(drawn(store));
    expect(seen()).toMatchObject({ off: true, opens: false, words: "UNDO" });
    press(store, KEY.order(w.follower("grouper").id, { kind: "s" }));
    expect(seen()).toMatchObject({ off: false, opens: true, words: expect.stringMatching(/^UNDO .+/) });
    undo(store);
    expect(seen()).toMatchObject({ off: false, opens: true, words: "UNDO" });
  });

  // Regression (the undo check, 2026-12-21): 307 of 357 turns opened on "CAN'T UNDO", a fight's first moment among them.
  it("says why a step that drew or showed a card stays, on Hard; and nothing of the kind of a step that opened the turn", () => {
    const shown = turns.flatMap((s) => keysOf(s).flatMap((key) => (key.startsWith("play:") && ["draw", "look"].includes(why(took(s, key)) ?? "") ? [{ s, key }] : [])))[0]!, store = storeOf(shown.s);
    press(store, shown.key);
    const kept = why(took(shown.s, shown.key)) as Exclude<Kept, "turn">;
    for (const box of BOTH) expect(undoIn(drawn(store, box))).toMatchObject({ off: true, kept, words: `CAN'T UNDO ${KEPT_WORDS[kept].short}` });
    const opened = runs.flat().flatMap(({ s, key }) => (ends(key) || key.startsWith("travel:") ? [took(s, key)] : [])).filter((r) => engine.observe(r.state).turn !== null);
    expect(opened.length).toBeGreaterThan(50);
    for (const r of opened) expect(keptAfter("draw", why(r))).toBeNull();
  });
});

// The owner, 2026-12-24, of every roguelike (BRIEF 5.145): "It should also let you undo shopping decisions and choices when you
// haven't moved on yet". A practice, a rest, a pass, a keepsake, a way of an Unknown and the page left all stood for good.
describe("what she chose at a stop", () => {
  const HARD = (inner: GameState): GameState => ({ ...inner, run: { ...inner.run, difficulty: "hard" } });
  const at = (inner: GameState): PgState => stateOf(inner);
  const { "a hunt": _hunt, ...STOPS } = EACH_PAGE;

  it("can be taken back on every page, on Regular and on Hard, but the way on and the next act's first sight", () => {
    for (const [what, state] of Object.entries(STOPS)) for (const on of [(x: GameState) => x, HARD]) {
      const seen = new Set<string>(), kept = new Set<string>();
      const walk = (s: PgState, left: number): void => {
        for (const key of keysOf(s)) {
          const kind = `${left}${key.replace(/\d+/g, "#")}`;
          if (seen.has(kind)) continue;
          seen.add(kind);
          const r = took(s, key);
          if (!engine.undoable(r.action, r.log, s)) kept.add(r.state.inner.run.act !== s.inner.run.act ? "opens an act" : key.split(":")[0]!);
          else if (left > 0) walk(r.state, left - 1);
        }
      };
      walk(at(on(state())), 3);
      expect([[...kept].filter((k) => k !== "travel" && k !== "opens an act"), kept.size > 0], what).toEqual([[], true]);
    }
  });

  it("is given back one press a step after the page is left, on Regular and on Hard, and no more once she has set out", () => {
    for (const inner of [come(STOP.shop), HARD(come(STOP.shop))]) {
      const store = storeOf(at(inner)), keys = () => store.getSnapshot().legal.map((l) => l.key as string), was = [store.obs()], buy = keys().find((k) => k.startsWith("buyCard:"))!;
      for (const next of [() => buy, () => keys().find((k) => k.startsWith("mech:fall:practice:"))!, () => "leaveFence"]) {
        press(store, next());
        was.push(store.obs());
      }
      expect(store.obs()!.screen.view).toBe("board");
      for (const o of was.slice(0, -1).reverse()) {
        undo(store);
        expect(store.obs()).toEqual(o);
      }
      // All taken back, it still leads forward again.
      expect(tagsWith(drawn(store, DESK, CornerLayer as never, { fight: false, panel: null, inert: false }), { "data-control": "undo" })[0]).toContain('aria-haspopup="menu"');
      press(store, buy);
      press(store, "leaveFence");
      press(store, keys().find((k) => k.startsWith("travel:"))!);
      expect(store.getSnapshot().shell.undoDepth).toBe(0);
    }
  });

  it("goes back one thing at a time at the shop: a card put back on its shelf takes its own practice with it and leaves the other's", () => {
    const store = storeOf(at(come(STOP.shop))), keys = () => store.getSnapshot().legal.map((l) => l.key as string);
    const [first, second] = keys().filter((k) => k.startsWith("buyCard:")) as [string, string], idOf = (key: string) => key.split(":")[1]!;
    /** Buys it and practises the copy that came, in this store. */
    const buy = (on: Store<Shape>, key: string): number => {
      const had = new Set(on.obs()!.run.deck.map((c) => c.uid as number));
      press(on, key);
      return on.obs()!.run.deck.find((c) => !had.has(c.uid as number) && c.card === idOf(key))!.uid as number;
    };
    for (const uid of [buy(store, first), buy(store, second)]) press(store, `mech:fall:practice:${uid}`);
    putBack(store, first as ActionKey);
    store.settleNow();
    const alone = storeOf(at(come(STOP.shop)));
    press(alone, `mech:fall:practice:${buy(alone, second)}`);
    const all = (x: Store<Shape>) => [x.obs()!.run.gold, x.obs()!.run.deck.map((c) => `${c.card}:${c.tier}`).sort()];
    expect([all(store), keys().includes(first)]).toEqual([all(alone), true]);
  });

  // The owner, 2026-12-24 (the way back): "a page that plays a film as it opens must not play it again on the way back."
  it("does not play its page's opening again when she goes back to it", () => {
    for (const what of ["a boss's keepsakes", "three cards to take"] as const) {
      const store = storeOf(at(EACH_PAGE[what]()));
      store.setSettings({ speed: "normal" });
      const m = model(store), still = (back: boolean) => tagsWith(drawn(store, DESK, client.views.reward as never, { model: { ...m, shell: { ...m.shell, back } } }), { "data-won-page": "" })[0]!.includes("data-still");
      expect([still(false), still(true)], what).toEqual([false, true]);
    }
  });
});
