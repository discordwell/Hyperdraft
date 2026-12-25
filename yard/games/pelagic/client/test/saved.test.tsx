// A run saved by one build and opened by the next. Regression (the lead's play and the lead harness, 2026-12-22): every new build
// threw away the run its player was in the middle of. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/saved.test.tsx

import { describe, expect, it } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { rewardCards } from "../../../../packages/core/src/index.ts";
import { turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { openEnvelope } from "../../../../packages/shell/src/game.ts";
import { keptAt } from "../../../../packages/shell/src/lookback/kept.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session, expectOf } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import { idOf } from "../../mechanics/fall/data.ts";
import { fallCardText } from "../../mechanics/fall/words.ts";
import { Water } from "../../test/helpers/water.ts";
import { printedFaceOf } from "../cards.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { rules } from "../lookback/rules.ts";
import { inkKey } from "../play.ts";
import type { PgState, Shape } from "../shape.tsx";
import { KEY, mechOf, readKey } from "../shape.tsx";
import { ahead } from "../turn.tsx";
import { overLimit } from "./held.ts";
import { busy, go, keysOf, stateOf } from "./page.ts";

const now = expectOf({ ns: "pelagic", engine } as never);
const EARLIER = "an-earlier-build";
const turn = go(busy("nip"), keysOf(busy("nip")).find((k) => k.startsWith("order:"))!);
const old = (s: PgState, change: (s: GameState) => GameState = (x) => x): PgState => ({ ...s, inner: change({ ...s.inner, contentHash: EARLIER }) });
const fallIn = (s: PgState) => mechOf(engine.observe(s))!.fall;

/** A slot as a build with other content left it: a turn of a fight, its first order still there to undo; and how this build opens it. */
function opened(s: PgState = busy("nip"), change?: (s: GameState) => GameState): PgState | null {
  const key = keysOf(s).find((k) => /^(order|play):/.test(k))!;
  const o = openEnvelope<never>(JSON.stringify({ v: 2, game: "pelagic", schema: engine.schema, contentHash: EARLIER, variant: null, state: old(go(s, key), change), profile: null, kept: null, rec: null, undo: { base: old(s, change), keys: [key] } }), now);
  if (o.kind !== "ok") return null;
  expect(o.envelope.undo?.keys).toEqual([key]);
  return o.envelope.state as PgState;
}
const ends = (s: PgState): PgState => go(s, engine.observe(s).turn!.end.key);

const session = { runlog: null, client: null, kept: () => null, at: () => null } as const;
/** A run played on in an earlier build, and how it goes on in this one. */
function played(base: PgState) {
  const store = memoryStore(), before = new Session<Shape>(client, old(base), { ...session, store, by: "earlier", mode: "run", profile: engine.profiles.fresh, fights: keptAt(engine, old(base)) });
  return {
    before,
    act: (...keys: readonly string[]) => keys.forEach((key) => expect(before.act(key as never), key).toMatchObject({ ok: true })),
    here: () => {
      const o = openEnvelope<Shape>(store.getItem("yard.pelagic.save"), now);
      if (o.kind !== "ok") throw new Error("the save was refused");
      return { envelope: o.envelope, s: Session.resume(client, o.envelope, { ...session, store: memoryStore(), by: "this-build" }) };
    },
  };
}
const undoAll = (s: Session<Shape>): number => { let n = 0; while (s.undoDepth() > 0) n += Number(s.undo()); return n; };

describe("a run an earlier build saved", () => {
  it("is opened in the fight it stood in, with its orders and its undo, and goes on, though its hunter was about to do what this build has not", () => {
    const s = opened(turn)!, was = go(turn, keysOf(turn).find((k) => /^(order|play):/.test(k))!);
    expect([s.inner.run, s.inner.screen, s.draft]).toEqual([was.inner.run, was.inner.screen, was.draft]);
    ends(s);
    ends(opened(turn, (x) => (x.screen.screen !== "encounter" ? x : { ...x, screen: { ...x.screen, enc: { ...x.screen.enc, enemies: x.screen.enc.enemies.map((e) => (e.intent === null ? e : { ...e, intent: { ...e.intent, action: "turn_99_old" as never } })) } } }))!);
  });

  it("loses an order nobody can follow any more, and is refused, not half opened, when it holds a card this build has not", () => {
    const stray = { ...turn, draft: { ...turn.draft!, orders: [...turn.draft!.orders, { follower: 999, kind: "s" as const }] } };
    expect((engine.migrateSave!(old(stray), EARLIER, "now") as PgState).draft).toEqual(turn.draft);
    expect(opened(turn, (x) => ({ ...x, run: { ...x.run, deck: Object.fromEntries(Object.entries(x.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }])) as never } }))).toBeNull();
  });

  it("goes on with the cards that have left the game: they say what they do and are played, and nothing offers them", () => {
    const gone = ["settle", "gobble", "barreleye", "kitefin-shark"];
    for (const k of gone) expect([fallCardText(game, game.content.cards[idOf(k) as CardId]!, 0)!.length > 20, printedFaceOf(idOf(k), 0) !== null], k).toEqual([true, true]);
    let s: PgState = opened(stateOf(new Water({ hunt: "a1-shark", hand: ["nip", ...gone], floor: ["wreckfish"], food: 3 })))!;
    for (const h of fallIn(s).hand) s = go(s, keysOf(s).find((k) => new RegExp(`^play:${h.card}([:>]|$)`).test(k))!);
    expect(fallIn(s).followers.map((f) => f.name)).toEqual(expect.arrayContaining(["Barreleye", "Kitefin Shark"]));
    expect(rewardCards(game).filter((c) => gone.some((k) => c.id === idOf(k)))).toEqual([]);
  });

  // Regression (the lead, 2026-12-24): until then nobody was asked, and this build refused such a play as it stepped through the
  // run again: 17 of 24 runs came back with nothing to undo or a fight cut short.
  it("goes back over a follower and an ink that did not say whose place they take on a full floor", () => {
    const base = stateOf(new Water({ hunt: "a1-shark", floor: ["rockfish", "wreckfish", "moray", "krill", "ghost", "ghost"], hand: ["barreleye", "source-drift", "scraps"], sources: ["source-drift", "source-heat", "source-glow", "source-drift"] }));
    const [barreleye, source] = fallIn(base).hand.map((h) => h.card), keys = [`play:${barreleye}`, `mech:fall:ink:c${source}`], { before, act, here } = played(base);
    const floor = (s: Session<Shape>) => mechOf(s.obs())!.fall.followers.map((f) => f.name), full = floor(before);
    for (const key of keys) {
      // The page offers neither play any more.
      expect(ahead(before.obs().turn!, { t: "key", key: key as never }), key).toBeNull();
      act(key);
    }
    // As the rule was: a ghost made room for the card, and the ink's own ghost went as it came.
    expect(floor(before)).toEqual([...full.slice(0, -1), "Barreleye"]);
    act(before.obs().turn!.end.key);
    const { envelope, s } = here();
    expect(turnsOf(rules, rules.page!.from(envelope.fights!.now!))).toHaveLength(1);
    expect([undoAll(s), floor(s)]).toEqual([3, full]);
  });

  // Regression (the lead, 2026-12-24): each lay on the hunter's next strike then. Read by the rule of now the turn came to other
  // numbers, and of 80 such saves 24 came back with nothing to undo, 35 with a lost fight told wrong or cut short.
  it("goes back over a turn that did not say which strike a Dazzle lay on, and tells it as it was; a build of that evening said another", () => {
    const base = stateOf(new Water({ hunt: "boss-1b", floor: ["grouper^3", "rockfish"], hand: ["nip", "krill"], food: 6 }).end()), hp = (s: Session<Shape>) => (s as unknown as { now: { state: PgState } }).now.state.inner.run.hp;
    const { followers, hand } = fallIn(base), guard = KEY.order(followers[0]!.id, { kind: "g", guards: "h" }), ink = inkKey([{ card: hand.find((c) => c.name === "Nip")!.card, colour: "glow" }]);
    const { before, act, here } = played(base);
    act(guard, ink);
    const { draft: { light: _, ...draft }, lights, outcome } = before.obs().turn!;
    // This build puts it past the guard; there it lay on the strike the guard stopped, so the one after it came whole.
    expect(lights.lit).not.toContain("h");
    act(KEY.endTurn(draft));
    expect(hp(before)).toBeLessThan(outcome!.after.hp);
    const { envelope, s } = here(), lost = rules.page!.from(envelope.fights!.now!);
    const told = lost.keys.reduce((at, key) => { const r = rules.engine.step(at, key); if (!r.ok) throw new Error(`${key} was refused`); return r.state; }, lost.base);
    expect([told.inner.run.hp, undoAll(s), hp(s)]).toEqual([hp(before), 3, base.inner.run.hp]);
    // Till that evening it went to another strike with her orders, and END TURN said where it lay.
    const other = go(base, ink, guard), t = engine.observe(other).turn!;
    expect(engine.step(other, KEY.endTurn({ ...t.draft, light: [t.lights.may[0]!, t.lights.may[1]!] }))).toMatchObject({ ok: false });
    expect(engine.step(other, KEY.endTurn({ ...t.draft, light: [t.lights.may[0]!] }))).toMatchObject({ ok: true });
  });

  // Regression (2026-12-24): the step was shut as the save was carried over, so the keys after it led nowhere and there was nothing to undo.
  it("stands in the spend step as it was left, with the card named and the way back", () => {
    const { before, act, here } = played(overLimit(engine, turn));
    act(KEY.spendOpen);
    act(before.legal().map((l) => l.key).find((k) => readKey(k)?.t === "spend")!);
    const { s } = here();
    expect([s.obs().turn!.spend, s.undoDepth()]).toEqual([before.obs().turn!.spend, before.undoDepth()]);
    expect(s.undoDepth()).toBeGreaterThan(0);
  });
});
