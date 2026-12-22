// Creature combat as Magic plays it (the owner, 2026-12-21: "let's just do everything with power & toughness, full
// MTG!", "just do it the Magic way!"). Each test plays its rule through the engine: the Isopod's exchange, the tapped
// kin that cannot block, whom a kin blocks and in what order, a kin just Called, a sting, a Beckon past the tapped, a
// Dazzle past the tapped, and every plate's numbers against what the engine then does.

import { describe, expect, it } from "vitest";
import type { EncSim, EventBlock, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { BASIC, STARTER } from "../content/keys.ts";
import { fightId } from "../content/fights.ts";
import { foeOf, idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import type { FallView, KinView } from "../mechanics/fall/observe.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { kinBlocks } from "../mechanics/fall/round.ts";
import { fallOf } from "../mechanics/state.ts";
import type { BlockWhy, FallState } from "../mechanics/types.ts";
import { FALL, FALL_EV, parsePayload } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, inHand, play, read } from "./helpers/fight.ts";
import { HUNT, game as fixture } from "./helpers/fixture.ts";
import { FOES, foe, hunt, testKey, wait, withTestFoes } from "./helpers/foes.ts";

const game = withTestFoes(fixture);
const START = STARTER.map(idOf);
const DECK = [...Array.from({ length: 4 }, () => idOf(BASIC.drift)), ...Array.from({ length: 6 }, () => "rockfish")];

/** The fight's floor as given: these followers, ids from 1 in this order, ready to act. */
function withFloor(g: Game, s: GameState, kinds: readonly string[], change: (es: EncSim, f: FallState) => void = () => {}): GameState {
  return edit(g, s, (es) => {
    const f = fallOf(es)!;
    for (const k of kinds) {
      const x = join(es, f, idOf(k), null, 0);
      if (x !== null) x.isNew = false;
    }
    change(es, f);
  });
}
const viewIn = (g: Game, s: GameState): FallView => fallView(read(g, s), fallOf(read(g, s))!);
const hunterHp = (g: Game, s: GameState): number => {
  const es = read(g, s);
  return es.enc.enemies.find((e) => e.uid === theHunter(es))?.hp ?? 0;
};
type Told = { readonly ev: string; readonly n: number; readonly block: number | undefined; readonly foe: number | undefined };
const told = (events: readonly EventBlock[]): Told[] =>
  flat(events as unknown as LogEntry[]).flatMap((e) => (e.e === "mech" && e.by === FALL ? [{ ev: e.ev, n: e.n, block: e.about?.block, foe: e.about?.foe as number | undefined }] : []));
const strikeAll = (v: FallView): string => v.followers.map((f) => `${f.id}:s`).join(",");
const plate = (x: { readonly plate: { readonly power: number; readonly toughness: number } }): string => `${x.plate.power}/${x.plate.toughness}`;

describe("a kin is its power and toughness", () => {
  it("the Isopod is a 1/5 that takes a 2/3's strike and lives: each deals its power to the other, and both are whole again next turn", () => {
    const s = withFloor(pack, fightOf(pack, fightId("a3-first-shells") as string, START, { hp: 80 }), ["grouper"]);
    const [isopod] = viewIn(pack, s).kin as readonly [KinView, ...KinView[]];
    // Its plate read 5/5: its health over its most health, in the form a follower's power and toughness has.
    expect([isopod.name, plate(isopod), isopod.printed]).toEqual(["Isopod", "1/5", { power: 1, toughness: 5 }]);
    expect(observe(pack, s).screen).toMatchObject({ enemies: [{}, { name: "Isopod", body: "1/5" }, { name: "Isopod", body: "1/5" }] });

    // Bosun (2/3) strikes: her round alone, before the hunt acts.
    const round = edit(pack, s, (es) => pack.rules.mechanics.defining.hooks.turnEnd!(es, fallOf(es)! as never, { payload: "1:s", heard: [] }));
    const met = viewIn(pack, round);
    expect([plate(met.kin[0]!), met.kin[0]!.plate.toughnessIs]).toEqual(["1/3", "less"]);
    expect([plate(met.followers[0]!), met.followers[0]!.plate.toughnessIs]).toEqual(["2/2", "less"]);
    expect(hunterHp(pack, round)).toBe(hunterHp(pack, s));

    const next = viewIn(pack, endTurn(pack, s, "1:s").state);
    expect([plate(next.kin[0]!), plate(next.followers[0]!)]).toEqual(["1/5", "2/3"]);
  });

  it("every kin's plate is what the engine does with it, the damage it strikes and blocks for and the damage that kills it, and it blocks whom the screen said", { timeout: 60_000 }, () => {
    let strikes = 0;
    let blocks = 0;
    for (const [i, key] of (["a1-first-stragglers", "a1-long", "a2-first-cold", "a3-first-slime", "a3-first-shells", "boss-3"] as const).entries()) {
      const player = makeBot(pack, { bot: "greedy" });
      player.reset();
      let s = fightOf(pack, fightId(key) as string, [...START, "moray", "lanternfish", "sea_cucumber", "brittle_star", "glass_shrimp", "squat_lobster"], { seed: i + 1, hp: 80 });
      for (let n = 0; n < 60 && s.screen.screen === "encounter"; n++) {
        const o = observe(pack, s);
        if (o.screen.view !== "encounter") throw new Error("not in a fight");
        const v = viewIn(pack, s);
        // No creature strikes for another number than its plate's power.
        for (const e of o.screen.enemies) {
          const hit = e.intent?.parts.find((p) => p.part === "hit");
          const k = v.kin.find((x) => x.uid === (e.uid as number));
          if (k === undefined || hit === undefined || hit.part !== "hit") continue;
          expect([key, k.name, hit.perHit]).toEqual([key, k.name, k.plate.power]);
          strikes++;
        }
        // Everyone who can strikes, so the kin have strikers to block.
        const all = v.followers.filter((f) => !f.isNew && !f.tapped).map((f) => `${f.id}:s`).join(",");
        const chosen = player.decide(o, publicModel(pack, s)).key;
        const action = chosen.startsWith("endTurn") && all !== "" ? `endTurn:${all}` : chosen;
        const r = act(pack, s, action);
        if (action.startsWith("endTurn")) {
          const events = flat(r.events as unknown as LogEntry[]);
          // Promise 9 over whole fights, Gulp and "when it strikes" among them: who blocks whom, as read before the turn ends.
          const p = parsePayload(action.slice("endTurn:".length));
          if ("refused" in p) throw new Error(p.refused);
          const drawn = kinBlocks(read(pack, s), fallOf(read(pack, s))!, p.orders).map((b) => `${b.kin}>${b.striker}`).sort();
          expect([key, told(r.events).filter((e) => e.ev === FALL_EV.block).map((e) => `${e.foe}>${e.n}`).sort()]).toEqual([key, drawn]);
          events.forEach((e, j) => {
            if (e.e !== "mech" || e.by !== FALL || e.ev !== FALL_EV.block) return;
            const k = v.kin.find((x) => x.uid === (e.about?.foe as unknown as number))!;
            // The striker's own hit on it is the next one, and it dies of it exactly when it reaches its plate's toughness.
            const hits = events.slice(j).filter((x) => x.e === "hit" && x.target.unit === "enemy" && (x.target.uid as number) === k.uid);
            const took = (hits[0] as { readonly amount: number } | undefined)?.amount ?? 0;
            const died = events.some((x) => x.e === "defeated" && (x.enemy as number) === k.uid && x.how === "killed");
            if (hits.length === 1) expect([key, k.name, took, died]).toEqual([key, k.name, took, took >= k.plate.toughness]);
            blocks++;
          });
        }
        s = r.state;
      }
    }
    expect(Math.min(strikes, blocks)).toBeGreaterThan(3);
  });
});

describe("tapping", () => {
  it("a kin that struck in the hunt's last turn is tapped and lets every strike by; one that waited blocks", () => {
    let s = withFloor(game, fightOf(game, testKey("waits"), DECK, { hp: 80 }), ["grouper"]);
    const seen: (readonly [tapped: boolean, blocked: boolean, wound: number])[] = [];
    for (let turn = 1; turn <= 5; turn++) {
      const [kin] = viewIn(game, s).kin;
      const r = endTurn(game, s, "1:s");
      const wound = hunterHp(game, s) - hunterHp(game, r.state);
      seen.push([kin!.tapped, told(r.events).some((e) => e.ev === FALL_EV.block), wound]);
      s = r.state;
    }
    // The Waiter (1/3) waits, strikes, waits, strikes: it blocks Bosun's 2 as the fight opens and after each wait.
    expect(seen).toEqual([[false, true, 0], [false, true, 0], [true, false, 2], [false, true, 0], [true, false, 2]]);
  });

  it("a kin that went to eat is tapped, fed or not", () => {
    const s = edit(game, fightOf(game, testKey("eats"), DECK, { hp: 80 }), (es) => {
      // The hunter's Eat of 3 leaves its kin's Eat of 2 nothing.
      fallOf(es)!.fall = 3;
    });
    const [small] = viewIn(game, endTurn(game, s, "").state).kin;
    expect([small!.bites, small!.tapped, small!.canBlock]).toEqual([0, true, false]);
  });

  it("her strikers are tapped too: a Beckon strike pulls none of them, and the smallest follower that stayed back", () => {
    const s = withFloor(game, fightOf(game, testKey("beckon"), []), ["grouper", "lanternfish"]);
    const met = (payload: string) => told(endTurn(game, s, payload).events).filter((e) => e.ev === FALL_EV.guard).map((e) => e.block);
    expect(met("")).toEqual([2]);
    expect(met("2:s")).toEqual([1]);
    expect(met("1:s,2:s")).toEqual([]);
  });

  it("Dazzle passes over a tapped kin for the biggest that could block", () => {
    const g = pack;
    const s = edit(g, fightOf(g, fightId("a1-first-stragglers") as string, [BASIC.glow, "firefly_squid", BASIC.drift, BASIC.glow].map(idOf), { hp: 80 }), (es) => {
      const f = fallOf(es)!;
      const [first] = es.enc.enemies.filter((e) => foeOf(g, e.enemy)?.role === "kin");
      f.tapped = [first!.uid as number];
      f.mana.glow = 2;
    });
    const [tapped, other] = viewIn(g, s).kin;
    const after = play(g, s, inHand(g, s, "firefly_squid")[0]!).state;
    const dazzled = read(g, after).enc.enemies.filter((e) => ((e.statuses as Readonly<Record<string, number>>)["dazzled"] ?? 0) > 0).map((e) => e.uid as number);
    expect(dazzled).toEqual([other!.uid]);
    expect(tapped!.canBlock).toBe(false);
  });

  it("a kin the hunter Calls comes untapped: it does not act the turn it comes, it blocks in her next turn, and acts from the hunt's turn after", () => {
    const s0 = fightOf(game, testKey("calls"), DECK, { hp: 80 });
    const s1 = endTurn(game, s0, "").state;
    const [came] = viewIn(game, s1).kin;
    expect([plate(came!), came!.tapped, came!.canBlock]).toEqual(["1/2", false, true]);
    expect(s0.run.hp - s1.run.hp).toBe(0);
    // It blocks a fry (it kills it and lives), and then takes its own first turn and is tapped for it.
    const s2 = endTurn(game, withFloor(game, s1, ["lanternfish"]), "1:s");
    expect(told(s2.events).filter((e) => e.ev === FALL_EV.block).map((e) => e.foe)).toEqual([came!.uid]);
    expect(viewIn(game, s2.state).kin[0]!.tapped).toBe(true);
  });
});

describe("whom a kin blocks", () => {
  /** One untapped kin of this body and this hunter's health, and what it does before these strikers. */
  function block(power: number, toughness: number, floor: readonly string[], health = 40): readonly [striker: string, why: BlockWhy] | null {
    const kin = foe("asked", "Test Asked", toughness, { role: "kin", family: "flashes", power }, [wait]);
    const c = hunt("asked", FOES.plain, [kin]);
    const g: Game = { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [kin.id]: kin }, cases: { ...game.content.cases, [c.id]: c } } };
    const s = withFloor(g, fightOf(g, testKey("asked"), DECK, { hp: 80 }), floor, (es) => {
      es.enc.enemies.find((e) => e.uid === theHunter(es))!.hp = health;
    });
    const v = viewIn(g, s);
    const drawn = kinBlocks(read(g, s), fallOf(read(g, s))!, v.followers.map((f) => ({ follower: f.id, kind: "s" as const })));
    // What is drawn is what happens (promise 9).
    const happened = told(endTurn(g, s, strikeAll(v)).events).filter((e) => e.ev === FALL_EV.block).map((e) => e.n);
    expect(happened).toEqual(drawn.map((b) => b.striker));
    const [b] = drawn;
    return b === undefined ? null : [v.followers.find((f) => f.id === b.striker)!.name, b.why];
  }

  it("first one it kills and lives, then one it lives through, then a trade, and else it lets them by", () => {
    // A 2/4 before a 1/2 Whisk, a 2/3 Bosun and a 3/2 Moray: it kills the Moray and lives, the biggest such.
    expect(block(2, 4, ["goatfish", "grouper", "moray"])).toEqual(["Moray", "kills"]);
    // A 1/5 kills none of them and lives through all: the biggest, the first to join of a tie.
    expect(block(1, 5, ["goatfish", "grouper", "moray"])).toEqual(["Bosun", "lives"]);
    // A 1/3 lives through Bosun and not through the Moray.
    expect(block(1, 3, ["moray", "grouper"])).toEqual(["Bosun", "lives"]);
    // A 2/2 lives through no 2-power striker: it trades with the Rockfish.
    expect(block(2, 2, ["rockfish"])).toEqual(["Rockfish", "trades"]);
    // It would die to Bosun and not kill him, so it lets him by, though it kept its place in front of a hunter at 40.
    expect(block(2, 2, ["grouper"])).toBeNull();
  });

  it("throws itself in front only to save the hunter, and only where that saves it", () => {
    // Bosun's 2 would fell a hunter at 2.
    expect(block(2, 2, ["grouper"], 2)).toEqual(["Bosun", "saves"]);
    // Two strikes of 2 at a hunter at 2: one kin cannot stop both, so it does not die for nothing.
    expect(block(2, 2, ["grouper", "grouper"], 2)).toBeNull();
    // It leaves the Whisk it would kill for the Moray whose 3 would fell a hunter at 3.
    expect(block(1, 2, ["lanternfish", "moray"], 3)).toEqual(["Moray", "saves"]);
  });

  it("a kin shows no mark that makes it block: the same kin blocks the same striker whatever it is about to do", () => {
    const s = withFloor(pack, fightOf(pack, fightId("a1-first-stragglers") as string, START, { hp: 80 }), ["goatfish"]);
    const met = ["eat_2", "strike_2", "wait"].map((action) => {
      const at = edit(pack, s, (es) => {
        for (const e of es.enc.enemies) if (foeOf(pack, e.enemy)?.role === "kin") e.intent = { action: action as never, hesitate: false };
      });
      return viewIn(pack, at).kin.map((k) => k.blocks);
    });
    const first = kinBlocks(read(pack, s), fallOf(read(pack, s))!, [{ follower: 1, kind: "s" }]);
    expect(first).toEqual([{ kin: viewIn(pack, s).kin[0]!.uid, striker: 1, why: "kills" }]);
    expect(met[1]).toEqual(met[0]);
    expect(met[2]).toEqual(met[0]);
  });
});

describe("a sting", () => {
  const threads = (floor: readonly string[]): GameState => withFloor(pack, fightOf(pack, fightId("a1-first-threads") as string, START, { hp: 80 }), floor);

  it("a Thread is a 1/3 whose any damage kills: Bosun (2/3) dies of its 1 as it blocks him, and as he guards its strike", () => {
    const s = threads(["grouper"]);
    const [thread] = viewIn(pack, s).kin;
    expect([plate(thread!), thread!.stings, thread!.blocks?.why ?? "kills"]).toEqual(["1/3", true, "kills"]);
    expect(viewIn(pack, endTurn(pack, s, "1:s").state).followers).toEqual([]);

    // Its strike: the threads wait the hunt's first turn and strike in its second.
    const s1 = endTurn(pack, s, "").state;
    const uid = viewIn(pack, s1).kin[0]!.uid;
    const guarded = endTurn(pack, s1, `1:g>${uid}`);
    expect(told(guarded.events).filter((e) => e.ev === FALL_EV.guard).map((e) => e.n)).toEqual([1]);
    expect(viewIn(pack, guarded.state).followers).toEqual([]);
  });

  it("Shell that stops all of it saves the follower", () => {
    const s = threads(["scaly_snail"]);
    expect(viewIn(pack, endTurn(pack, s, "1:s").state).followers).toHaveLength(1);
  });
});

describe("the hunter is no creature", () => {
  it("it has no body and never blocks, and a guard before its strike deals it nothing", () => {
    const s = withFloor(game, fightOf(game, HUNT.alone, DECK, { hp: 80 }), ["grouper"]);
    expect(viewIn(game, s).kin).toEqual([]);
    expect(observe(game, s).screen).toMatchObject({ enemies: [{ hp: 20 }] });
    expect((observe(game, s).screen as { readonly enemies: readonly { readonly body?: string }[] }).enemies[0]!.body).toBeUndefined();
    expect(hunterHp(game, endTurn(game, s, "1:g>h").state)).toBe(20);
  });
});
