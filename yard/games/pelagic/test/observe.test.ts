// What the screen and the text game see of the fall (T4 unit fall-value, 2026-12-19; 6.1 `observe`, `narrate`, `tell`,
// `amountNow`, `cause`). `FallView` is the screen's contract with the graphics lane: its fields are fixed here, each read
// from the rules' own readers on a planted fight, and the view is plain JSON the step never changes. The text game's lines
// are exact; a card's number now is the count it reads, as the play would deal it.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState, MechEvent } from "../../../packages/core/src/index.ts";
import { endTurnThroughEnemyTurn, observe, wordsOf } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join } from "../mechanics/fall/floor.ts";
import { handLimit } from "../mechanics/fall/hand.ts";
import type { FallView } from "../mechanics/fall/observe.ts";
import { FALL_CAUSE, fallAmountNow, fallNarrate, fallTell, fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn, followerName } from "../mechanics/fall/payload.ts";
import { kinBlocks } from "../mechanics/fall/round.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, Follower } from "../mechanics/types.ts";
import { FALL, FALL_EV, parsePayload } from "../mechanics/types.ts";
import { act, edit, inHand, mechEvents, read } from "./helpers/fight.ts";
import { HUNT, deal, game as fixture, withFall } from "./helpers/fixture.ts";
import { testKey, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
const DECK = ["source-drift", "rockfish"];
const MAKERS = ["source-heat", "source-heat", "source-drift", "source-drift", "settle", "spout", "vent-shrimp", "glass-shrimp", "vent-keeper", "grouper", "rockfish", "hot-plume"];

/** The view's fields and a follower's: what the graphics lane draws, no more and no fewer. */
const VIEW_KEYS = ["away", "blocks", "dealtAgain", "fall", "floor", "followers", "glowNext", "glowing", "grown", "handLimit", "kin", "kitWaiting", "mana", "manaNow", "proposed", "putDown", "rivalHand", "rivalSources", "sources"];
const FOLLOWER_KEYS = ["bites", "card", "damage", "guards", "id", "isNew", "kind", "name", "now", "order", "place", "plate", "printed", "pump", "row", "tapped", "tier"];

const fallIn = (s: GameState): FallState => fallOf(read(game, s))!;
const viewIn = (s: GameState): FallView => (observe(game, s).screen as { readonly mech?: Readonly<Record<string, unknown>> }).mech?.[FALL] as FallView;
const linesIn = (s: GameState): readonly string[] => (observe(game, s).screen as { readonly mechLines?: readonly string[] }).mechLines ?? [];
function ready(es: EncSim, f: FallState, kind: string, bites = 0): Follower {
  const x = join(es, f, kind === "fry" ? "fry" : idOf(kind), null, 0);
  if (x === null) throw new Error("the floor is full");
  x.isNew = false;
  x.bites = bites;
  return x;
}

/**
 * The hunter and two kin; her floor a Rockfish that ate 2, a Glass Shrimp with 1 damage, a fry and a new Moray; a Drift/Heat
 * seam ready and a Glow/Heat seam spent; the pool 1 Glow, 2 Heat and 1 of any colour; a fall of 3 with 1 put down this
 * turn; the first kin Grown 1.
 */
const TABLE = withFall(game, deal(game, HUNT.pack, DECK, { hp: 60 }), (f, es) => {
  ready(es, f, "rockfish", 2);
  ready(es, f, "glass-shrimp").damage = 1;
  ready(es, f, "fry");
  join(es, f, idOf("moray"), null, 0);
  f.sources.push({ card: 1, colours: ["drift", "heat"], laid: 1, rested: false }, { card: 2, colours: ["glow", "heat"], laid: 1, rested: true });
  f.mana = { glow: 1, drift: 0, heat: 2, any: 1 };
  f.fall = 3;
  f.putDown = 1;
  f.grown[String(es.enc.enemies[1]!.uid)] = 1;
});

describe("FallView: the screen's contract with the graphics lane", () => {
  it("has exactly the view's fields and a follower's, in plain JSON, and observing changes nothing", () => {
    const before = JSON.stringify(TABLE);
    const v = viewIn(TABLE);
    expect(JSON.stringify(TABLE)).toBe(before);
    expect(Object.keys(v).sort()).toEqual(VIEW_KEYS);
    for (const f of v.followers) expect(Object.keys(f).sort()).toEqual(FOLLOWER_KEYS);
    expect(JSON.parse(JSON.stringify(v))).toEqual(v);
    expect(v).toEqual(fallView(read(game, TABLE), fallIn(TABLE)));
  });

  it("reads each number from the rules' readers: the floor in two rows of three, the mana she may spend, Grown, the hand's limit", () => {
    const v = viewIn(TABLE);
    const es = read(game, TABLE);
    const f = fallIn(TABLE);
    expect(v.followers.map((x) => [x.id, x.name, x.row, x.place])).toEqual([
      [1, "Rockfish", 0, 0],
      [2, "Glass Shrimp", 0, 1],
      [3, "Fry", 0, 2],
      [4, "Moray", 1, 0],
    ]);
    expect(v.followers[0]).toMatchObject({ printed: { power: 2, toughness: 2 }, now: { power: 4, toughness: 4 }, bites: 2, isNew: false });
    expect(v.followers[1]).toMatchObject({ damage: 1 });
    expect(v.followers[3]).toMatchObject({ isNew: true, printed: { power: 3, toughness: 2 } });
    expect(v.floor).toBe(fallTuning(game).floor);
    expect(v.sources).toEqual([
      { card: 1, colours: ["drift", "heat"], rested: false },
      { card: 2, colours: ["glow", "heat"], rested: true },
    ]);
    // The pool's four and the ready seam's one.
    expect([v.mana, v.manaNow]).toEqual([{ glow: 1, drift: 0, heat: 2, any: 1 }, 5]);
    expect([v.fall, v.putDown]).toEqual([3, 1]);
    expect(v.grown).toEqual({ [es.enc.enemies[1]!.uid]: 1, ...f.grown });
    expect(v.handLimit).toEqual(handLimit(game, es.run));
    expect([v.glowing, v.glowNext, v.away, v.kitWaiting, v.dealtAgain]).toEqual([f.glowing, f.glowNext, f.away, [], false]);
  });

  it("shows the order the game proposes for each follower, and the kin's blocks for those orders with the names the text game says (promise 9)", () => {
    const v = viewIn(TABLE);
    const es = read(game, TABLE);
    const f = fallIn(TABLE);
    expect(v.proposed).toBe(fallEndTurn.menu(es)[0]);
    const p = parsePayload(v.proposed!);
    if ("refused" in p) throw new Error(p.refused);
    for (const x of v.followers) {
      const o = p.orders.find((y) => y.follower === x.id);
      expect([x.order, x.guards], x.name).toEqual([o?.kind ?? null, o?.guards ?? null]);
    }
    const blocks = kinBlocks(es, f, p.orders);
    expect(v.blocks.map((b) => ({ kin: b.kin, striker: b.striker, why: b.why }))).toEqual(blocks);
    // Each kin says the same block on itself, and whether it can block at all.
    for (const k of v.kin) expect(k.blocks, k.name).toEqual(blocks.filter((b) => b.kin === k.uid).map(({ striker, why }) => ({ striker, why }))[0] ?? null);
    for (const b of v.blocks) expect([b.kinName, b.strikerName]).toEqual(["Fixture Kin", followerName(game, f.followers.find((x) => x.id === b.striker)!)]);
    // Every order of every listed end shows its blocks the same way.
    for (const payload of fallEndTurn.menu(es)) {
      const q = parsePayload(payload);
      if (!("refused" in q)) expect(kinBlocks(es, f, q.orders).every((b) => q.orders.some((o) => o.follower === b.striker && o.kind === "s"))).toBe(true);
    }
  });

  it("once her turn has ended (the search's leaf), shows the orders the round took and proposes none; a won fight proposes none", () => {
    const payload = "1:s,2:s,3:g>h";
    const leaf = edit(game, TABLE, (es) => endTurnThroughEnemyTurn(es, payload));
    const v = fallView(read(game, leaf), fallIn(leaf));
    expect(v.proposed).toBeNull();
    const took = fallIn(leaf).orders;
    for (const x of v.followers) expect(x.order).toBe(took.find((o) => o.follower === x.id)?.kind ?? null);
    const won = edit(game, TABLE, (es) => void (es.enc.outcome = "victory"));
    expect(fallView(read(game, won), fallIn(won)).proposed).toBeNull();
  });

  it("is what the screen shows at every state of the greedy player's fights, and never the state changed", () => {
    let seen = 0;
    for (const hunt of [HUNT.pack, HUNT.fed, testKey("eats")]) {
      const player = makeBot(game, { bot: "greedy" });
      player.reset();
      let s = deal(game, hunt, MAKERS, { hp: 60 });
      for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) {
        const before = JSON.stringify(s);
        const v = viewIn(s);
        expect(JSON.stringify(s)).toBe(before);
        expect(Object.keys(v).sort()).toEqual(VIEW_KEYS);
        expect(v.followers.map((x) => x.id)).toEqual([...fallIn(s).followers].sort((a, b) => a.joined - b.joined).map((x) => x.id));
        seen++;
        s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key).state;
      }
    }
    expect(seen).toBeGreaterThan(20);
  });
});

describe("the text game's lines", () => {
  const view: FallView = {
    followers: [
      { id: 1, kind: "rockfish", name: "Rockfish", card: 7, tier: 0, printed: { power: 2, toughness: 2 }, now: { power: 4, toughness: 4 }, plate: { power: 4, toughness: 3, powerIs: "more", toughnessIs: "less" }, bites: 2, pump: { power: 0, toughness: 0 }, damage: 1, isNew: false, tapped: false, order: "s", guards: null, row: 0, place: 0 },
      { id: 2, kind: "fry", name: "Fry", card: null, tier: 0, printed: { power: 1, toughness: 1 }, now: { power: 1, toughness: 1 }, plate: { power: 1, toughness: 1, powerIs: "printed", toughnessIs: "printed" }, bites: 0, pump: { power: 0, toughness: 0 }, damage: 0, isNew: false, tapped: false, order: "g", guards: "h", row: 0, place: 1 },
      { id: 3, kind: "moray", name: "Moray", card: 8, tier: 0, printed: { power: 3, toughness: 2 }, now: { power: 3, toughness: 2 }, plate: { power: 3, toughness: 2, powerIs: "printed", toughnessIs: "printed" }, bites: 0, pump: { power: 0, toughness: 0 }, damage: 0, isNew: true, tapped: false, order: null, guards: null, row: 0, place: 2 },
      { id: 4, kind: "vent_shrimp", name: "Vent Shrimp", card: 9, tier: 0, printed: { power: 1, toughness: 2 }, now: { power: 1, toughness: 2 }, plate: { power: 1, toughness: 2, powerIs: "printed", toughnessIs: "printed" }, bites: 0, pump: { power: 0, toughness: 0 }, damage: 0, isNew: false, tapped: true, order: "w", guards: null, row: 1, place: 0 },
    ],
    floor: 6,
    sources: [
      { card: 5, colours: ["drift", "heat"], rested: false },
      { card: 6, colours: ["glow"], rested: true },
    ],
    mana: { glow: 2, drift: 0, heat: 1, any: 1 },
    manaNow: 5,
    fall: 3,
    putDown: 1,
    glowing: false,
    glowNext: true,
    away: true,
    handLimit: 7,
    blocks: [{ kin: 5, striker: 1, why: "trades", kinName: "Squid", strikerName: "Rockfish" }],
    kin: [
      { uid: 5, name: "Squid", printed: { power: 2, toughness: 2 }, now: { power: 4, toughness: 4 }, plate: { power: 4, toughness: 3, powerIs: "more", toughnessIs: "less" }, bites: 2, damage: 1, tapped: false, canBlock: true, stings: false, blocks: { striker: 1, why: "trades" } },
      { uid: 6, name: "Thread", printed: { power: 1, toughness: 3 }, now: { power: 1, toughness: 3 }, plate: { power: 1, toughness: 3, powerIs: "printed", toughnessIs: "printed" }, bites: 0, damage: 0, tapped: true, canBlock: false, stings: true, blocks: null },
      { uid: 7, name: "Isopod", printed: { power: 1, toughness: 5 }, now: { power: 1, toughness: 5 }, plate: { power: 1, toughness: 5, powerIs: "printed", toughnessIs: "printed" }, bites: 0, damage: 0, tapped: false, canBlock: true, stings: false, blocks: null },
    ],
    grown: {},
    proposed: "1:s,2:g>h",
    kitWaiting: ["Bosun"],
    dealtAgain: true,
    rivalHand: ["Strike 5", "Eat 3"],
    rivalSources: 2,
  };

  it("narrate: one thing a line, plain (LN2060b), exactly", () => {
    expect(fallNarrate(view as never, wordsOf(game))).toEqual([
      "The fall: 3 (1 put down by you this turn).",
      "Mana: 2 Glow, 1 Heat, 1 of any colour, 1 from a seam.",
      "Sources: Drift/Heat, Glow (spent).",
      "Your floor, 4 of 6:",
      "  1. Rockfish 4/3 (ate 2, 1 damage, strikes)",
      "  2. Fry 1/1 (guards the hunter's strike)",
      "  3. Moray 3/2 (new)",
      "  4. Vent Shrimp 1/2 (tapped)",
      "Squid #5 4/3: will block Rockfish 1: both die, 1 damage.",
      "Thread #6 1/3: tapped, cannot block.",
      "Isopod #7 1/5: untapped, can block.",
      "Your floor glows next round.",
      "Away: the next hit on you this round is stopped.",
      "Hand limit: 7.",
      "Waiting for a place: Bosun.",
      "Your opening hand was dealt again.",
      "The hunter's hand: Strike 5, Eat 3.",
      "The hunter's sources: 2.",
    ]);
    const empty: FallView = { ...view, followers: [], sources: [], mana: { glow: 0, drift: 0, heat: 0, any: 0 }, manaNow: 0, putDown: 0, blocks: [], kin: [], glowNext: false, away: false, kitWaiting: [], dealtAgain: false, rivalHand: null, rivalSources: null };
    expect(fallNarrate(empty as never, wordsOf(game))).toEqual(["The fall: 3.", "Mana: none.", "Your floor, 0 of 6: empty.", "Hand limit: 7."]);
  });

  it("the screen's text says the fight's fall as the view holds it", () => {
    const lines = linesIn(TABLE);
    expect(lines).toEqual(expect.arrayContaining(["The fall: 3 (1 put down by you this turn).", "Mana: 1 Glow, 2 Heat, 1 of any colour, 1 from a seam.", "Your floor, 4 of 6:"]));
    expect(lines).toEqual(expect.arrayContaining(fallNarrate(viewIn(TABLE) as never, wordsOf(game)) as string[]));
  });

  it("tell: a sentence for each of the fall's events, none for a vent of nothing or another's event", () => {
    const words = wordsOf(game);
    const ev = (e: string, n: number, block?: number): MechEvent => (block === undefined ? { by: FALL, ev: e, n } : { by: FALL, ev: e, n, about: { block } });
    for (const e of Object.values(FALL_EV)) {
      const line = fallTell(ev(e, 2, 1), words);
      expect(line, e).toMatch(/^[A-Z0-9].*\.$/);
    }
    expect(fallTell(ev(FALL_EV.eat, 2, 2), words)).toBe("Follower 2 eats 2.");
    expect(fallTell(ev(FALL_EV.eat, 2), words)).toBe("A follower eats 2.");
    expect(fallTell(ev(FALL_EV.flee, 1), words)).toBe("A kin flees.");
    expect(fallTell(ev(FALL_EV.flee, 3), words)).toBe("3 kin flee.");
    expect(fallTell(ev(FALL_EV.look, 1), words)).toBe("You look at the top card of your deck.");
    expect(fallTell(ev(FALL_EV.vent, 0), words)).toBeNull();
    expect(fallTell(ev(FALL_EV.late, 1), words)).toBe("The fight runs long: the hunter's strikes grow 1.");
    expect(fallTell(ev("not the fall's", 1), words)).toBeNull();
  });

  it("every event the fall emits in play has its line, but a vent of nothing", () => {
    const words = wordsOf(game);
    const said = new Set<string>();
    const player = makeBot(game, { bot: "greedy" });
    player.reset();
    let s = deal(game, HUNT.fed, MAKERS, { hp: 60 });
    for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) {
      const r = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key);
      for (const e of mechEvents(r.events).filter((x) => x.by === FALL)) {
        const line = fallTell({ by: FALL, ev: e.ev, n: e.n }, words);
        if (e.ev === FALL_EV.vent && e.n === 0) expect(line).toBeNull();
        else expect(line, `${e.ev} ${e.n}`).not.toBeNull();
        said.add(e.ev);
      }
      s = r.state;
    }
    expect(said.size).toBeGreaterThan(2);
  });

  it("a loss is said as the hunt's", () => {
    expect(FALL_CAUSE).toBe("the hunt");
    expect(game.rules.mechanics.defining.cause).toBe(FALL_CAUSE);
  });
});

describe("a card's number now: the count it reads, as its play would deal it", () => {
  /** A fight with these cards in hand over a fall of `fall`, `putDown` put down this turn. */
  const at = (keys: readonly string[], fall: number, putDown = 0, keepsakes: readonly string[] = []) =>
    withFall(game, deal(game, HUNT.alone, [...keys, ...DECK], { keepsakes: keepsakes.map(idOf) }), (f) => ((f.fall = fall), (f.putDown = putDown)));
  const now = (s: GameState, key: string): number | null => {
    const uid = inHand(game, s, idOf(key))[0] as unknown as CardUid;
    return game.rules.mechanics.defining.amountNow!(read(game, s), fallIn(s) as never, uid);
  };

  it("a Vent reads the fall at the tuning's 4 a food: Spout's 4 of a fall of 3 is 12, Hot Plume's all of 5 is 20, the Vent Keeper's put down", () => {
    expect(now(at(["spout"], 3), "spout")).toBe(3 * 4);
    expect(now(at(["spout"], 6), "spout")).toBe(4 * 4);
    expect(now(at(["spout"], 0), "spout")).toBe(0);
    expect(now(at(["hot-plume"], 5), "hot-plume")).toBe(5 * 4);
    expect(now(at(["vent-keeper"], 1, 2), "vent-keeper")).toBe(1 * 4);
    expect(now(at(["vent-keeper"], 3, 2), "vent-keeper")).toBe(2 * 4);
    // Warm Stone: a food vents 1 more.
    expect(now(at(["spout"], 3, 0, ["warm-stone"]), "spout")).toBe(3 * 5);
  });

  it("Eat and double read the fall; a card that reads no count has no number", () => {
    expect(now(at(["gobble"], 2), "gobble")).toBe(2);
    expect(now(at(["what-falls"], 5), "what-falls")).toBe(5);
    expect(now(at(["rockfish"], 5), "rockfish")).toBeNull();
    expect(now(at(["settle"], 5), "settle")).toBeNull();
  });

  it("is what the play deals: Spout over a fall of 3 takes 12 from the hunter", () => {
    const s = withFall(game, at(["spout"], 3), (f) => void (f.mana.heat = 2));
    const hp = read(game, s).enc.enemies[0]!.hp;
    const after = act(game, s, `play:${inHand(game, s, idOf("spout"))[0]}`).state;
    expect(hp - read(game, after).enc.enemies[0]!.hp).toBe(now(s, "spout"));
  });
});
