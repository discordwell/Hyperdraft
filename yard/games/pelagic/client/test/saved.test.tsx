// A run saved by one build and opened by the next (packages/shell/src/game.ts `openEnvelope`). Regression (the lead's play
// and the lead harness, 2026-12-22): no game filled in `migrateSave`, so every new build threw away the run its player was
// in the middle of. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/saved.test.tsx

import { describe, expect, it } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { rewardCards } from "../../../../packages/core/src/index.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { keptAt, keptOn } from "../../../../packages/shell/src/lookback/kept.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { game } from "../../content/index.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { fallCardText } from "../../mechanics/fall/words.ts";
import { Water } from "../../test/helpers/water.ts";
import { printedFaceOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { rules } from "../lookback/rules.ts";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { KEY, mechOf, readKey } from "../shape.tsx";
import { NO_DRAFT, ahead } from "../turn.tsx";
import { inkKey } from "../play.ts";
import { busyTurn, fallView, overLimit } from "./held.ts";

const now = expectOf({ ns: "pelagic", engine } as never);
const busy = busyTurn(engine);

/** The slot as a build with other content left it: a turn of a fight, its first change of the draft or play still there to undo. */
function left(change: (s: GameState) => GameState = (s) => s): string {
  const old = (s: PgState): PgState => ({ ...s, inner: change({ ...s.inner, contentHash: "an-earlier-build" }) });
  const key = engine.legal(engine.observe(busy)).map((l) => l.key).find((k) => !(k as string).startsWith("endTurn"))!;
  const r = engine.step(busy, key);
  if (!r.ok) throw new Error(r.reason);
  return JSON.stringify({ v: 2, game: "pelagic", schema: engine.schema, contentHash: "an-earlier-build", variant: null, state: old(r.state), profile: null, kept: null, rec: null, undo: { base: old(busy), keys: [key] } });
}

describe("a run an earlier build saved", () => {
  it("is opened in the fight it stood in, with its undo, and the turn can be ended", () => {
    const slot = left();
    const o = openEnvelope<never>(slot, now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const state = o.envelope.state as PgState;
    const was = (JSON.parse(slot) as { state: PgState }).state;
    expect(state.inner.run).toEqual(was.inner.run);
    expect(state.inner.screen).toEqual(was.inner.screen);
    expect(o.envelope.undo?.keys).toHaveLength(1);
    const obs = engine.observe(state) as PgObs;
    expect(obs.turn).not.toBeNull();
    const end = engine.legal(obs).find((l) => (l.key as string).startsWith("endTurn"));
    expect(end).toBeDefined();
    expect(engine.step(state, end!.key).ok).toBe(true);
  });

  it("is opened with the orders given in a turn half planned, but for those that nobody can follow any more", () => {
    const ordered = fallView(engine, busy).followers.reduce((s, { id }) => {
      const key = engine.legal(engine.observe(s)).map((l) => l.key).find((k) => { const c = readKey(k); return c?.t === "order" && c.follower === id && c.order.kind !== "w"; });
      const r = key === undefined ? null : engine.step(s, key);
      return r?.ok ? r.state : s;
    }, busy);
    const given = ordered.draft!.orders.filter((o) => o.kind !== "w");
    expect(given.length).toBeGreaterThan(0);
    const carried = (s: PgState) => (engine.migrateSave!({ ...s, inner: { ...s.inner, contentHash: "an-earlier-build" } }, "an-earlier-build", "now") as PgState).draft;
    expect(carried(ordered)).toEqual(ordered.draft);
    const nobody = { follower: 999, kind: "s" as const };
    expect(carried({ ...ordered, draft: { ...ordered.draft!, orders: [...ordered.draft!.orders, nobody] } })).toEqual(ordered.draft);
  });

  it("goes on in a fight whose hunter was about to take a turn this build has not", () => {
    const slot = left((s) => (s.screen.screen !== "encounter" ? s : { ...s, screen: { ...s.screen, enc: { ...s.screen.enc, enemies: s.screen.enc.enemies.map((e) => (e.intent === null ? e : { ...e, intent: { ...e.intent, action: "turn_99_old" as never } })) } } }));
    const o = openEnvelope<never>(slot, now);
    expect(o.kind).toBe("ok");
    if (o.kind !== "ok") return;
    const obs = engine.observe(o.envelope.state as PgState) as PgObs;
    const end = engine.legal(obs).find((l) => (l.key as string).startsWith("endTurn"))!;
    expect(engine.step(o.envelope.state as PgState, end.key).ok).toBe(true);
  });

  it("is refused, and not half opened, when it holds a card this build has not", () => {
    const gone = left((s) => ({ ...s, run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }));
    expect(openEnvelope(gone, now).kind).toBe("stale");
  });

  it("goes on with the cards that have left the game, which say what they do and are played, and which nothing offers", () => {
    const gone = ["settle", "gobble", "barreleye", "kitefin-shark"];
    const w = new Water({ hunt: "a1-shark", hand: gone, floor: ["wreckfish"], food: 3 }, game);
    w.s.mana = { glow: 0, drift: 0, heat: 0, any: 20 };
    const slot = left(() => ({ ...w.state, contentHash: "an-earlier-build" }));
    const o = openEnvelope<never>(slot, now);
    if (o.kind !== "ok") throw new Error(o.kind);
    let s = o.envelope.state as PgState;
    expect(gone.map((k) => fallCardText(game, game.content.cards[idOf(k) as CardId]!, 0)?.length ?? 0).every((n) => n > 20) && gone.every((k) => printedFaceOf(idOf(k), 0) !== null)).toBe(true);
    for (const h of fallView(engine, s).hand) {
      const key = engine.legal(engine.observe(s) as PgObs).find((l) => new RegExp(`^play:${h.card}(>|$)`).test(l.key as string))!.key;
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${h.name} was refused`);
      s = r.state;
    }
    expect([fallView(engine, s).hand.length, fallView(engine, s).followers.map((f) => f.name)]).toEqual([0, ["Wreckfish", "Barreleye", "Kitefin Shark"]]);
    expect(rewardCards(game).filter((c) => gone.some((k) => c.id === idOf(k)))).toEqual([]);
  });

  it("goes back over a follower and an ink that did not say whose place they take on a full floor", () => {
    // Regression (the lead, 2026-12-24): until then nobody was asked, and this build refused such a play as it stepped
    // through the run again: 17 of 24 runs played in that build came back with nothing to undo or a fight cut short.
    const { state } = new Water({ hunt: "a1-shark", floor: ["rockfish", "wreckfish", "moray", "krill", "ghost", "ghost"], hand: ["barreleye", "source-drift", "scraps"], sources: ["source-drift", "source-heat", "source-glow", "source-drift"] });
    const base: PgState = { inner: { ...state, contentHash: "an-earlier-build" }, draft: NO_DRAFT, spending: false };
    const { screen } = engine.observe(base);
    const card = (name: string): number => (screen.view === "encounter" ? screen.hand : []).find((h) => h.name === name)!.uid;
    const init = { runlog: null, client: null, kept: () => null, at: () => null };
    const floor = (s: Session<Shape>): readonly string[] => mechOf(s.obs())!.fall.followers.map((f) => f.name);
    const act = (s: Session<Shape>, key: string): void => expect(s.act(key as never), key).toMatchObject({ ok: true });

    const store = memoryStore(), before = new Session<Shape>(client, base, { ...init, store, by: "earlier", mode: "run", profile: engine.profiles.fresh, fights: keptAt(engine, base) });
    const full = floor(before);
    for (const key of [`play:${card("Barreleye")}`, `mech:fall:ink:c${card("Drift Source")}`]) {
      // The page offers neither play any more.
      expect(ahead(before.obs().turn!, { t: "key", key: key as never }), key).toBeNull();
      act(before, key);
    }
    // As the rule was: a ghost made room for the card, and the ink's own ghost went as it came.
    expect(floor(before)).toEqual([...full.slice(0, -1), "Barreleye"]);
    act(before, before.obs().turn!.end.key);

    const o = openEnvelope<Shape>(store.getItem("yard.pelagic.save"), now);
    if (o.kind !== "ok") throw new Error("the save was refused");
    const s = Session.resume(client, o.envelope, { ...init, store: memoryStore(), by: "this-build" });
    expect(turnsOf(rules, rules.page!.from(o.envelope.fights!.now!))).toHaveLength(1);
    expect(s.undoDepth()).toBe(3);
    while (s.undoDepth() > 0) s.undo();
    expect(floor(s)).toEqual(full);
  });

  it("goes back over the end of a turn that did not say which strike a Dazzle lay on, and tells it as it was", () => {
    // Regression (the lead, 2026-12-24): each lay on the hunter's next strike then. Read by the rule of now the turn came to
    // other numbers, and of 80 such saves 24 came back with nothing to undo, 35 with a lost fight told wrong or cut short.
    const w = new Water({ hunt: "boss-1b", floor: ["grouper^3", "rockfish"], hand: ["nip", "krill"], food: 6 });
    w.end();
    const base: PgState = { inner: { ...w.state, contentHash: "an-earlier-build" }, draft: NO_DRAFT, spending: false };
    const init = { runlog: null, client: null, kept: () => null, at: () => null };
    const act = (s: Session<Shape>, key: string): void => expect(s.act(key as never), key).toMatchObject({ ok: true });
    const store = memoryStore(), before = new Session<Shape>(client, base, { ...init, store, by: "earlier", mode: "run", profile: engine.profiles.fresh, fights: keptAt(engine, base) });
    const { fall } = mechOf(before.obs())!, nip = fall.hand.find((c) => c.name === "Nip")!.card;
    act(before, inkKey([{ card: nip, colour: "glow" }]));
    act(before, KEY.order(fall.followers[0]!.id, { kind: "g", guards: "h" }));
    const { draft, lights, outcome, end } = before.obs().turn!;
    // This build puts it past the guard, and its END TURN says so.
    expect(lights.lit).not.toContain("h");
    expect(end.key).toBe(KEY.endTurn({ ...draft, light: lights.lit }));
    const hp = (s: Session<Shape>): number => (s as unknown as { now: { state: PgState } }).now.state.inner.run.hp;
    act(before, KEY.endTurn(draft));
    // It lay on the strike the guard stopped, so the one after it came whole.
    expect(hp(before)).toBeLessThan(outcome!.after.hp);

    const o = openEnvelope<Shape>(store.getItem("yard.pelagic.save"), now);
    if (o.kind !== "ok") throw new Error("the save was refused");
    const s = Session.resume(client, o.envelope, { ...init, store: memoryStore(), by: "this-build" });
    const lost = rules.page!.from(o.envelope.fights!.now!);
    const told = lost.keys.reduce((at, key) => { const r = rules.engine.step(at, key); if (!r.ok) throw new Error(`${key} was refused`); return r.state; }, lost.base);
    expect(told.inner.run.hp).toBe(hp(before));
    expect(s.undoDepth()).toBe(3);
    while (s.undoDepth() > 0) s.undo();
    expect(hp(s)).toBe(w.state.run.hp);
  });

  it("keeps the fight it stands in whole, in a turn in which a trick had let Bosun, practised, strike and still guard", () => {
    const { state } = new Water({ hunt: "a1-shark", floor: ["grouper+"], hand: ["scraps", "krill"] });
    const base: PgState = { inner: { ...state, contentHash: "an-earlier-build" }, draft: NO_DRAFT, spending: false };
    const init = { runlog: null, client: null, kept: () => null, at: () => null };
    const store = memoryStore(), before = new Session<Shape>(client, base, { ...init, store, by: "earlier", mode: "run", profile: engine.profiles.fresh, fights: keptAt(engine, base) });
    expect(before.act(`play:${fallView(engine, base).hand.find((h) => h.name === "Scraps")!.card}` as never)).toMatchObject({ ok: true });
    // That build wrote it on him as the trick was played.
    const slot = JSON.parse(store.getItem("yard.pelagic.save")!) as { state: { inner: { screen: { enc: { mech: { fall: { followers: { wake: boolean }[] } } } } } } };
    slot.state.inner.screen.enc.mech.fall.followers[0]!.wake = true;
    const o = openEnvelope<Shape>(JSON.stringify(slot), now);
    if (o.kind !== "ok") throw new Error("the save was refused");
    expect(Session.resume(client, o.envelope, { ...init, store: memoryStore(), by: "this-build" }).undoDepth()).toBe(1);
    expect(keptOn(engine, o.envelope.fights ?? null, o.envelope.state, null, true).now).toMatchObject({ whole: true, keys: [expect.any(String)] });
  });

  it("stands in the spend step as it was left, with the card named and the way back", () => {
    // Regression (2026-12-24): the step was shut as the save was carried over, so the keys after it led nowhere and there was nothing to undo.
    const over = overLimit(engine, busy), base: PgState = { ...over, inner: { ...over.inner, contentHash: "an-earlier-build" } };
    const init = { runlog: null, client: null, kept: () => null, at: () => null }, store = memoryStore();
    const before = new Session<Shape>(client, base, { ...init, store, by: "earlier", mode: "run", profile: engine.profiles.fresh, fights: null });
    expect(before.act(KEY.spendOpen)).toMatchObject({ ok: true });
    const card = before.legal().map((l) => l.key).find((k) => readKey(k)?.t === "spend")!;
    expect(before.act(card)).toMatchObject({ ok: true });
    const o = openEnvelope<Shape>(store.getItem("yard.pelagic.save"), now);
    if (o.kind !== "ok") throw new Error("the save was refused");
    const s = Session.resume(client, o.envelope, { ...init, store: memoryStore(), by: "this-build" });
    expect(s.obs().turn!.spend).toEqual(before.obs().turn!.spend);
    expect(s.undoDepth()).toBe(before.undoDepth());
    expect(s.undoDepth()).toBeGreaterThan(0);
  });
});
