// The turn as she plans it, and END TURN: nothing is spent, ended or chosen for her, and what she told stays told. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/turn.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readRunLog, refusalText } from "../../../../packages/protocol/src/index.ts";
import { namespaceOf } from "../../../../packages/shell/src/game.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { replayShellRun } from "../../../../packages/shell/node/replay.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { theHunter } from "../../mechanics/fall/floor.ts";
import { FALL, FALL_EV, payloadText } from "../../mechanics/types.ts";
import { Water } from "../../test/helpers/water.ts";
import { live } from "../board/live.ts";
import { engine } from "../engine.tsx";
import { inkKey, namesOf } from "../play.ts";
import type { FallPayload, InkCard, OrderChoice, PgState } from "../shape.tsx";
import { KEY, mechOf, readKey } from "../shape.tsx";
import { orderOf, ordered, outcomeOf, quiet, redraft, sameOrder, winsOf } from "../turn.tsx";
import { anyhow } from "./loose.ts";
import { BOTH, busy, drawn, eventsOf, go, keysOf, overLimit, playOf, pressed, start, stateOf, storeOf, took } from "./page.ts";

const frozen = <T,>(x: T): T => {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) Object.values(Object.freeze(x)).forEach(frozen);
  return x;
};
const SEEDS = [3, 4, 6], runs = SEEDS.map((seed) => playOf(seed, 300));
const turns = runs.flat().flatMap(({ s }) => (engine.observe(s).turn === null ? [] : [s]));
const turnOf = (s: PgState) => engine.observe(s).turn!;
const handIn = (s: PgState): number[] => quiet(s.inner).enc.piles.hand.map((h) => h.uid as number);

describe("a step", () => {
  // Regression (2026-12-21): a look's cards put at the bottom of the deck, and a spent pile shuffled in under the last
  // cards, left the page's draw pile in another order than the engine's.
  it("is taken wherever the page offers it, changes nothing of what it was taken from, and its events lead the page to where the game stands", () => {
    let toBottom = 0;
    for (const [i, { s, key }] of runs.flat().entries()) {
      frozen(s);
      if (i % 18 === 0) for (const k of keysOf(s)) took(s, k);
      const r = took(s, key), events = eventsOf(engine.shown(r.log, engine.observe(s), engine.observe(r.state)));
      expect(engine.differ(events.reduce((v, e) => engine.fold(v, e), engine.present(s)), engine.present(r.state)), key).toBeNull();
      if (events.some((e) => e.e === "cardMoved" && e.to === "unseen")) toBottom++;
    }
    expect(toBottom).toBeGreaterThan(0);
  });

  it("goes into the run's record, from which the same run is played again; one taken back is not in it", () => {
    const GAME = { id: "pelagic", engine, ns: namespaceOf("pelagic") };
    let now = 0, undone = 0, state = start(4);
    const runlog = new RunLogBox({ ns: GAME.ns, storage: memoryStore(), url: "http://play.test/runlog", transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: "test0001", now: () => (now += 700), randomId: () => `0000-test-${String(now).padStart(6, "0")}`, enabled: true });
    const session = Session.newRun(GAME, { seed: 4, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: engine.profiles.fresh, runlog });
    const keys = anyhow(4);
    while (session.obs().screen.view !== "over") for (const key of keys(state)) {
      // Every order is taken back once and given again.
      for (const again of readKey(key)?.t === "order" ? [true, false] : [false]) {
        expect(session.act(key).ok, key).toBe(true);
        session.ready();
        if (again) expect([session.undo(), undone++ >= 0]).toEqual([true, true]);
      }
      state = go(state, key);
    }
    expect(undone).toBeGreaterThan(0);
    const replayed = replayShellRun(GAME, readRunLog(session.recordLines()!.map((l) => `${JSON.stringify(l)}\n`).join("")).log, null);
    if (!replayed.ok) throw new Error(refusalText(replayed.refusal));
    expect(replayed.run.final).toEqual(state);
  });
});

describe("her orders", () => {
  // The owner, 2026-12-21: the game never acts for the player.
  it("stay as she gave them into the next turn, but one a fish may not follow there or would die of; and nobody gets one she did not give", () => {
    const met = { stays: 0, freed: 0, waits: 0 };
    for (const { s, key } of runs.flat()) {
      if (!key.startsWith("endTurn:") || s.draft === null) continue;
      const next = go(s, key), t = engine.observe(next).turn;
      if (t === null || t.outcome === null || winsOf(t.outcome, theHunter(quiet(next.inner)))) continue;
      const carried = redraft(s.draft, next.inner)!, deaths = Object.values(outcomeOf(next.inner, carried)!.after.followers).filter((f) => f.dies !== null).length;
      for (const [id, ways] of Object.entries(t.choices)) {
        const [was, has] = [orderOf(s.draft, Number(id)), orderOf(next.draft!, Number(id))], may = ways.some((c) => c.key !== null && sameOrder(c.order, was));
        if (sameOrder(has, was)) met[was.kind === "w" ? "waits" : "stays"]++;
        else expect([has.kind, !may || deaths > 0, met.freed++ >= 0], `${key}: ${id}`).toEqual(["w", true, true]);
        if (has.kind !== "w") expect(t.outcome.after.followers[Number(id)]?.dies ?? null, `${key}: ${id}`).toBeNull();
      }
    }
    for (const [what, n] of Object.entries(met)) expect(n, what).toBeGreaterThan(0);
  });

  it("stay through a card she plays after them", () => {
    let kept = 0;
    for (const s of turns.filter((_, i) => i % 4 === 0)) {
      const t = turnOf(s), play = keysOf(s).find((k) => k.startsWith("play:"));
      const set = Object.entries(t.choices).flatMap(([id, ways]) => ways.flatMap((c) => (c.key !== null && c.order.kind !== "w" && !sameOrder(c.order, orderOf(t.draft, Number(id))) ? [{ id: Number(id), order: c.order, key: c.key }] : [])))[0];
      if (play === undefined || set === undefined || s.spending) continue;
      const after = go(s, set.key, play), ways = engine.observe(after).turn?.choices[set.id];
      if (ways?.some((c) => c.key !== null && sameOrder(c.order, set.order)) !== true) continue;
      expect(orderOf(after.draft!, set.id), `${set.key}, ${play}`).toEqual(set.order);
      kept++;
    }
    expect(kept).toBeGreaterThan(5);
  });

  const none: FallPayload = { orders: [], spend: [] };
  // Regression (a stranger's run, 2026-12-23): they went as they had joined, whichever she sent first.
  it("go in the order they were told: strikes, meals and guards; one called back and told again is the last", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper", "rockfish", "moray"], food: 5 });
    const [a, b, c] = w.s.followers.map((f) => f.id) as [number, number, number];
    for (const o of [{ kind: "s" }, { kind: "e" }, { kind: "g", guards: "h" }] as const satisfies readonly OrderChoice[]) {
      const all = [c, a, b].reduce((d, id) => ordered(w.state, d, id, o), none), again = ordered(w.state, ordered(w.state, all, c, { kind: "w" }), c, o);
      expect([all, again].map((d) => d.orders.map((x) => x.follower))).toEqual([[c, a, b], [a, b, c]]);
    }
  });

  it("take a guard back with the strike it stood before, where the hunter strikes only as she does (the Seal)", () => {
    const w = new Water({ hunt: "a2-seal", floor: ["grouper^1", "rockfish"] });
    (w.es.enc as { enemies: unknown[] }).enemies = w.es.enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
    const [a, b] = w.s.followers.map((f) => f.id) as [number, number];
    const guarded = ordered(w.state, ordered(w.state, none, a, { kind: "s" }), b, { kind: "g", guards: "h" });
    expect(orderOf(guarded, b)).toEqual({ kind: "g", guards: "h" });
    expect(orderOf(ordered(w.state, guarded, a, { kind: "w" }), b)).toEqual({ kind: "w" });
  });
});

describe("a hand over its limit at END TURN", () => {
  const over = overLimit(turns.find((s) => !s.spending)!);
  const spendIn = (s: PgState) => turnOf(s).spend!, { extra } = spendIn(over);

  // Regression (the owner, 2026-12-23: "It's like the game is choosing for me instead of doing things to me"): it opened
  // with the newest cards raised and DONE lit.
  it("asks which cards go: none is raised for her, DONE is shut till she raised as many as must go, and those go and no other", () => {
    let s = go(over, KEY.spendOpen);
    const hand = handIn(s), picks = hand.slice(1, extra + 1);
    expect(spendIn(s)).toMatchObject({ open: true, marked: [], short: extra });
    for (const c of picks) {
      expect(engine.step(s, turnOf(s).end.key).ok).toBe(false);
      s = go(s, KEY.spend(c));
    }
    expect(spendIn(s)).toMatchObject({ marked: picks, short: 0 });
    // One more takes the place of the first; a second press lets a card back.
    expect(spendIn(go(s, KEY.spend(hand[0]!))).marked).toEqual([...picks.slice(1), hand[0]]);
    expect(spendIn(go(s, KEY.spend(picks[0]!)))).toMatchObject({ marked: picks.slice(1), short: 1 });
    const back = go(s, KEY.spendBack);
    expect([back.spending, back.inner === over.inner, spendIn(go(back, KEY.spendOpen)).marked]).toEqual([false, true, picks]);
    const spent = eventsOf(took(s, turnOf(s).end.key).log, "endTurn").flatMap((e) => (e.e === "mech" && e.by === FALL && e.ev === FALL_EV.spend ? [e.n] : []));
    expect(spent).toEqual(picks);
  });

  // Regression (three runs by hand, 2026-12-23): a card drawn as the turn played out sent itself or another away, and she was asked nothing.
  it("asks too where only the turn's own draws fill it: the new card lies face down and goes, or the one she picks in its place", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["basket-star", "grouper"], hand: ["nip", "scraps", "krill", "moray", "settle", "goatfish", "rockfish", "grouper"], food: 6 });
    const before = stateOf(w), [nip] = handIn(before) as [number], eats = go(before, KEY.order(w.follower("grouper").id, { kind: "e" }));
    expect([turnOf(before).spend, turnOf(eats).end.key]).toEqual([null, KEY.spendOpen]);
    const open = go(eats, KEY.spendOpen), named = go(open, KEY.spend(nip));
    const page = (s: PgState) => /data-draws="(\d+)"[^]*?data-going="(\d+)"|data-going="(\d+)"[^]*?data-draws="(\d+)"/.exec(drawn(storeOf(s)))?.slice(1).filter((x) => x !== undefined);
    expect([page(eats), page(open), page(named)?.includes("0")]).toEqual([undefined, ["1", "1"], true]);
    const [kept, went] = [open, named].map((s) => handIn(go(s, turnOf(s).end.key))) as [number[], number[]];
    expect([kept.includes(nip), went.includes(nip), kept.length === went.length]).toEqual([true, false, true]);
  });

  // Regression (Pelagic's screen, 2026-12-22): with YOU WIN on the page, END TURN answered SPEND 2 CARDS.
  it("is not asked about on a turn that wins", () => {
    const met = { wins: 0, asks: 0 };
    for (const at of turns.filter((s, i) => !s.spending && i % 8 === 0)) for (const hp of [null, 1]) {
      const s = overLimit(at), hunter = theHunter(quiet(s.inner));
      if (hp !== null) (quiet(s.inner).enc.enemies.find((e) => e.uid === hunter)! as { hp: number }).hp = hp;
      const t = turnOf(s);
      if (t.end.why !== null) continue;
      const won = winsOf(t.outcome, hunter);
      met[won ? "wins" : "asks"]++;
      expect(t.end.key === KEY.spendOpen, payloadText(t.draft)).toBe(!won);
      if (won) expect(engine.observe(go(s, t.end.key)).screen.view).not.toBe("encounter");
    }
    expect([met.wins > 0, met.asks > 20]).toEqual([true, true]);
  });
});

// Regression (a stranger, 2026-12-24, on a boss's sixth turn): four cards lay in the ink and YOU WIN stood there, the ink asked
// whose places its ghosts take and nobody saw it; END TURN gave all four back without a word, and every strike landed.
describe("what is begun and not made", () => {
  beforeEach(() => vi.stubGlobal("requestAnimationFrame", () => 0));
  afterEach(() => (handNow.set(null), (live.tried = null), vi.unstubAllGlobals()));
  type Shown = ReturnType<typeof storeOf>;
  /** What the turn is said to come to: by the sum, and by END TURN. */
  const said = (html: string) => [/data-verdict="(wins|dies)" role/.exec(html)?.[1] ?? null, /data-control="end-turn"[\s\S]*?<\/button>|data-control="end-turn"[\s\S]*?data-words="end-turn"[\s\S]*?<\/span>/.exec(html)![0].replace(/id="[^"]*"/g, "")];
  /** END TURN by its key, and whether the turn ended. */
  const ends = (store: Shown): boolean => {
    const sent = pressed("e", store.getSnapshot().model);
    if (sent !== null && sent.kind !== "act") store.send(sent);
    return sent?.kind === "act";
  };
  const up = (store: Shown, uid: number, marked: readonly string[] = []): void => {
    store.send({ kind: "local", msg: { t: "hand", card: uid } });
    handNow.set({ uid, by: "up", over: null, key: null, marked });
  };

  it("a card that is up and still asks changes nothing END TURN says, and the first press on it ends nothing", () => {
    const s = busy("cannonball"), [uid] = handIn(s) as [number], store = storeOf(s), rest = said(drawn(store));
    const names = namesOf(mechOf(engine.observe(s))!.fall.hand[0]!);
    expect(names.length).toBeGreaterThan(0);
    up(store, uid, names.slice(0, 1));
    expect(said(drawn(store))).toEqual(rest);
    expect([ends(store), store.getSnapshot().model.local.hand, drawn(store).includes("not played yet."), ends(store)]).toEqual([false, uid, true, true]);
  });

  it("a card that is up and was told nothing is only read, unless it was let go in the open water", () => {
    const s = stateOf(new Water({ hunt: "a1-shark", hand: ["nip"] })), [card] = handIn(s) as [number];
    for (const tried of [null, card]) {
      const store = storeOf(s);
      up(store, card);
      live.tried = tried;
      expect([ends(store), drawn(store).includes("Nip is not played yet.")]).toEqual([tried === null, tried !== null]);
    }
  });

  it("an ink that wants a card, a colour or a place is not in the sum, END TURN gives nothing back unsaid, and asks again once it was told more", () => {
    /** The shark falls to one Heat; her floor is full; this ink takes two. */
    const s = stateOf(new Water({ hunt: "a1-shark", health: 2, hand: ["nip", "scraps", "krill"], floor: Array<string>(6).fill("grouper"), fight: { inks: 1 } }));
    const { hand } = mechOf(engine.observe(s))!.fall, nip = hand[0]!.card, open = hand.find((h) => h.card !== nip && h.clouds.length === 0)!.card;
    const wants: readonly (readonly InkCard[])[] = [[{ card: nip, colour: "heat" }], [{ card: nip, colour: "heat" }, { card: open }], [{ card: nip, colour: "heat" }, { card: open, colour: "drift" }]];
    const lay = (store: Shown, arms: readonly InkCard[]) => store.send({ kind: "local", msg: { t: "arms", arms } });
    for (const arms of wants) for (const box of BOTH) {
      const store = storeOf(s), rest = said(drawn(store, box));
      lay(store, arms);
      expect(said(drawn(store, box))).toEqual(rest);
      expect([ends(store), store.getSnapshot().model.local.arms]).toEqual([false, arms]);
      expect(drawn(store, box)).toContain("END ANYWAY");
      expect(ends(store)).toBe(true);
    }
    const [again, asks] = [storeOf(s), storeOf(s)];
    expect(wants.slice(1).map((arms) => (lay(again, arms), ends(again)))).toEqual([false, false]);
    lay(asks, wants[2]!);
    for (const box of BOTH) expect(drawn(asks, box)).toContain("WHO SINKS TO LET THE GHOST IN?");
  });

  // Regression (a stranger, 2026-12-28): the ink still asked for its ghost's place, the water had her health go up, -13 hung on
  // END TURN beside YOU WIN, and one press would have ended the turn at that price.
  it("a turn won at a price has none beside a water that shows it won without, and the first press on it ends nothing", () => {
    const w = new Water({ hunt: "boss-1b", health: 2, hand: ["nip", "krill"], floor: ["rockfish"], fight: { inks: 1 } });
    const s = go(stateOf(w), KEY.order(w.follower("rockfish").id, { kind: "g", guards: "h" }));
    const [nip, krill] = handIn(s) as [number, number], arms: readonly InkCard[] = [{ card: nip, colour: "heat" }, { card: krill }];
    const price = (html: string) => /data-price="\d+"/.test(html);
    for (const box of BOTH) {
      const store = storeOf(s);
      expect(price(drawn(store, box))).toBe(true);
      store.send({ kind: "local", msg: { t: "arms", arms } });
      live.hold({ t: "key", key: inkKey(arms), soFar: true });
      expect(price(drawn(store, box))).toBe(false);
      expect([ends(store), ends(store)]).toEqual([false, true]);
      live.hold(null);
    }
  });
});
