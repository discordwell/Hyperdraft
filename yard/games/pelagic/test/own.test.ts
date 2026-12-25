// The hunters' own rules (mechanics/fall/own.ts), each in its own hunt: what it does, and that the turn says it before it is ended.

import { describe, expect, it } from "vitest";
import type { Json } from "../../../packages/core/src/index.ts";
import { enemyId, observe } from "../../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import type { Turn } from "../content/foes.ts";
import type { FightKey } from "../content/foes.ts";
import { HUNTER_SPECS, easierOf } from "../content/foes.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { FIGHTS } from "../content/keys.ts";
import { idOf, wholeCost } from "../mechanics/fall/data.ts";
import { foeMark, powerOf } from "../mechanics/fall/floor.ts";
import { TURNED } from "../mechanics/fall/foes.ts";
import { costNow } from "../mechanics/fall/mana.ts";
import { ahead } from "../mechanics/fall/ahead.ts";
import { kinBlocks, strikesOn } from "../mechanics/fall/block.ts";
import { bodyOf } from "../mechanics/fall/parts.ts";
import { endAhead, fallNarrate, fallView } from "../mechanics/fall/observe.ts";
import { fallEndTurn } from "../mechanics/fall/payload.ts";
import type { Order } from "../mechanics/types.ts";
import { FALL_EV, parsePayload } from "../mechanics/types.ts";
import type { Given } from "./helpers/water.ts";
import { Water, saidAs } from "./helpers/water.ts";

const own = (w: Water) => fallView(w.es, w.s).hunter!.own!;
/** What the hunter's strikes come to with her orders standing so. */
const comes = (w: Water, orders: readonly Order[] = []): readonly number[] => strikesOn(w.es, w.s, orders).flatMap((x) => (typeof x.ref === "string" ? [x.amount] : []));

/** What a turn of a hunter's strikes for on Regular, before it has grown. */
const written = (turn: Turn, hunt: FightKey): readonly number[] => turn.flatMap((m) => (m.does === "strike" ? [m.n - easierOf(hunt).strike] : []));

const parsed = (text: string): readonly Order[] => ((p) => ("refused" in p ? [] : p.orders))(parsePayload(text));

/** Sends the kin away. */
function alone(w: Water): Water {
  const { enc } = w.es;
  (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.enemy.startsWith("hunter"));
  return w;
}

describe("what a hunter is said to do", () => {
  /** The number of each strike in the sentence of the hunter's intent. */
  const said = (w: Water): readonly number[] | null => {
    const { screen } = observe(w.game, w.state);
    if (screen.view !== "encounter") throw new Error("no fight to read");
    const hunter = screen.enemies.find((e) => e.uid === w.foe("hunter"))!;
    return hunter.intentHidden === true || hunter.intent === null ? null : [...hunter.intent.text.matchAll(/(\d+)(?: damage)? \((?:light|heavy)/g)].map((m) => Number(m[1]));
  };
  const shown = (w: Water): readonly number[] => fallView(w.es, w.s).strikes.flatMap((x) => (x.foe === (w.foe("hunter") as number) && x.n !== null ? [x.n] : []));

  // Three plates said one thing in the hunter's words and another in the lines of its strikes: its Dazzled strike whole, the
  // strikes a Sting was about to take from it gone already, and those of a turn it swims away after as they were printed.
  it.each(FIGHTS.map((f) => f.key))("%s: its words and the lines of its strikes give the same numbers, Dazzled and Stung too", (key) => {
    const w = new Water({ hunt: key, floor: ["grouper", "krill"], food: 4 });
    for (let turn = 2; turn <= 8 && w.state.screen.screen === "encounter"; turn++) {
      const mark = foeMark(w.s, w.foe("hunter"));
      mark.stung = 5;
      if (turn % 2 === 0) mark.dazzled = 1;
      const words = said(w);
      if (words !== null) expect([turn, words]).toEqual([turn, shown(w)]);
      w.end([]);
    }
  });

  it("on the turn it leaves full, the Tiger Shark's strikes are as strong as what it has eaten made them", () => {
    const w = new Water({ hunt: "a1-tiger", food: 20 });
    while (endAhead(w.es, "")!.ends !== "victory") w.end();
    expect([said(w), said(w)!.every((n) => n > 5)]).toEqual([shown(w), true]);
  });

  // Regression (a blind player, 2026-12-22): its plate said 12 and 5 on the turn it fills, and its strikes 13 and 6.
  it("on the turn it fills, the Swallower's words are its strikes as any other turn's are", () => {
    const [fills, other] = [["sperm-whale^9"], ["krill"]].map((floor) => new Water({ hunt: "a2-swallower", floor }).end()) as [Water, Water];
    expect(endAhead(fills.es, "")!.ends).toBe("victory");
    expect([said(fills), said(fills)]).toEqual([shown(fills), said(other)]);
  });
});

describe("the Barracudinas", () => {
  it("strikes as often as its health now says, tells what its Sting will leave, and when its strikes get stronger", () => {
    const w = new Water({ hunt: "a1-barracudinas", health: 23, stung: 1, hand: ["nip"] });
    w.cast("nip", { at: "hunter" });
    expect([comes(w).length, own(w).count!.n, endAhead(w.es, "")!.own!.count!.n]).toEqual([6, 6, 5]);
    const told: (string | null)[] = [];
    const first: number[] = [];
    for (; w.es.enc.turn <= 7; w.end()) {
      told.push(own(w).now);
      first.push(comes(w)[0]!);
    }
    first.forEach((n, i) => expect([i, told[i]]).toEqual([i, (first[i + 1] ?? n) > n ? `Next turn each strike is ${first[i + 1]}.` : null]));
  });
});

describe("the Lancetfish", () => {
  const inside = (w: Water): readonly string[] => fallView(w.es, w.s).mouth.map((m) => m.name);

  it("swallows whole what it sinks, and lets the biggest go for every 6 damage it takes while it holds one", () => {
    const w = new Water({ hunt: "a1-first-fangs", health: 200, floor: ["krill", "grouper", "sperm-whale^12"] }).end();
    const [small, big] = [w.follower("krill").id, w.follower("grouper").id];
    expect(own(w).count).toBeNull();
    w.end([["krill", "g>h"]]);
    w.end([["grouper", "g>h"]]);
    // Whoever is inside has left no food and lies in no pile.
    expect([inside(w).length, w.food, w.spent]).toEqual([2, 0, []]);
    expect(own(w)).toMatchObject({ count: { n: 0, of: 6, what: "damage" }, inside: ["krill", "grouper"], now: "The biggest comes out first." });
    expect(endAhead(w.es, `${w.follower("sperm-whale").id}:s`)).toMatchObject({ frees: [big, small], swallows: [] });
    w.end([["sperm-whale", "s"]]);
    expect([inside(w), own(w).count, w.floor.slice(1, 3).map((f) => f.split(" ")[0])]).toEqual([[], null, ["grouper", "krill"]]);
  });

  it("counts what is left over only while it still holds one, and one it lets go in her turn may guard in it", () => {
    const w = new Water({ hunt: "a1-first-fangs", health: 200, floor: ["krill"], hand: ["nip", "nip", "nip", "nip"] }).end();
    w.cast("nip", { at: "hunter" });
    w.end([["krill", "g>h"]]);
    for (let i = 0; i < 3; i++) w.cast("nip", { at: "hunter" });
    expect([inside(w), own(w).count, w.floor]).toEqual([[], null, ["krill 1/1"]]);
    w.end([["krill", "g>h"]]);
    expect([inside(w).length, own(w).count!.n]).toEqual([1, 0]);
  });

  it("lets nobody out onto a full floor: that one waits inside for a place, and sinks none of hers", () => {
    // Regression (2026-12-23): the freed Rockfish sank a Wreckfish that had been told to strike, and the forecast said only that it joined again.
    const w = new Water({ hunt: "a1-first-fangs", health: 200, floor: ["grouper", "krill", "krill", "krill", "krill", "sperm-whale^12"], hand: ["krill"] }).end();
    w.end([["grouper", "g>h"]]);
    w.cast("krill");
    const floor = w.floor.length;
    expect(endAhead(w.es, `${w.follower("sperm-whale").id}:s`)?.frees).toEqual([]);
    const after = saidAs(w, () => w.end([["sperm-whale", "s"]])).filter((x) => /makes room|lets/.test(x));
    expect([floor, w.floor.length, after]).toEqual([6, 6, []]);
    expect([inside(w).length, own(w).count!.n, own(w).now]).toEqual([1, 6, "The next one comes out when your floor has room."]);
    w.end([["krill", "g>h"]]);
    expect(w.floor.map((f) => f.split(" ")[0])).toContain("grouper");
  });

  it("has room for three: what it sinks past them sinks as ever, so that a deck is never in there whole", () => {
    // Regression (2026-12-22): with every follower inside and nothing in hand that hurt it, the fight had no end.
    const w = new Water({ hunt: "a1-first-fangs", health: 200, floor: ["krill", "krill", "krill", "krill"] }).end();
    for (let i = 0; i < 4; i++) w.end([["krill", "g>h"]]);
    expect([w.floor, inside(w).length, own(w).now, w.food]).toEqual([[], 3, "It is full. The biggest comes out first.", 1]);
  });
});

describe("the Thresher", () => {
  it("stuns with its tail whoever struck: that one stays tapped through her next turn, and no longer", () => {
    const w = new Water({ hunt: "a1-thresher", health: 200, floor: ["grouper", "krill"] }).end();
    const grouper = w.follower("grouper").id;
    const heard = saidAs(w, () => w.end([["grouper", "s"]]));
    expect(heard.filter((x) => x.includes("tail stuns"))).toHaveLength(1);
    const tapped = (): readonly boolean[] => fallView(w.es, w.s).followers.map((f) => f.tapped);
    expect([tapped(), fallEndTurn.menu(w.es).some((o) => o.includes(`${grouper}:`))]).toEqual([[true, false], false]);
    w.end();
    expect(tapped()).toEqual([false, false]);
  });
});

describe("the Hooded Seal", () => {
  const [waking, after] = HUNTER_SPECS["a2-seal"]!.awake!.map((t) => written(t, "a2-seal")) as [readonly number[], readonly number[]];
  /** Those strikes after so many turns asleep, each of which has made them 2 harder. */
  const slept = (strikes: readonly number[], turns: number): readonly number[] => strikes.map((n) => n + 2 * turns);
  // With no kin beside it, so that nothing blocks a strike at it and all that lands is its own.
  const asleep = (): Water => alone(new Water({ hunt: "a2-seal", floor: ["grouper^1", "rockfish"] }));

  it("sleeps until a blow of 3 or more lands on it, and shows the strikes that would come of the orders as they stand", () => {
    const w = asleep();
    const [striker, guard] = w.s.followers.map((f) => f.id) as [number, number];
    expect([own(w).now, comes(w)]).toEqual(["A hit of 3 or more wakes it, or turn 5.", []]);
    expect(comes(w, [{ follower: striker, kind: "s" }])).toEqual(slept(waking, 1));
    // One may be set before a strike that only the other's order brings, whichever is said first, and it stands there.
    expect(fallEndTurn.problem(w.es, `${guard}:g>h`)).toBeNull();
    const heard = saidAs(w, () => w.end([["grouper", "s"], ["rockfish", "g>h"]]));
    expect([heard.includes("The hunter wakes."), w.hurt, own(w).now, comes(w)]).toEqual([true, waking[1]! + waking[2]! + 4, "It is awake.", slept(after, 1)]);
  });

  // Regression (three players by hand, 2026-12-23): the first list the game offers struck, so it told 32 damage of a hunter that slept.
  it("is not woken by the first orders the game offers", () => {
    const { es } = asleep();
    expect(fallEndTurn.menu(es)[0]).not.toContain(":s");
  });
  it("puts on 15 health for each turn it sleeps through, more than it came with, and none once it is awake", () => {
    const w = asleep();
    const hp = (): readonly [number, number] => ((e) => [e.hp, e.maxHp])(w.es.enc.enemies[0]!);
    const [full] = hp();
    expect(ahead(w.game, w.state, { t: "endTurn", payload: "" })!.told.filter((t) => t.ev === FALL_EV.fattens).map((t) => t.n)).toEqual([15]);
    alone(w.end());
    expect(hp()).toEqual([full + 15, full + 15]);
    w.end([["grouper", "s"]]);
    expect([hp()[0] < full + 15, hp()[1]]).toEqual([true, full + 15]);
  });
  it("wakes by itself on turn 5, each strike 2 harder for every turn it slept, and never strikes on turn 1", () => {
    const w = asleep();
    while (w.es.enc.turn < 5) alone(w.end());
    expect([w.es.enc.turn, w.hurt, own(w).now, comes(w)]).toEqual([5, 0, "It is awake.", slept(waking, 4)]);
    const first = alone(new Water({ hunt: "a2-seal", first: "set", floor: ["grouper^1"] }));
    first.end([["grouper", "s"]]);
    expect([first.hurt, first.dealt > 0, comes(first)]).toEqual([0, true, waking]);
  });

  // Regression (a blind player, 2026-12-22): the Cracked Stone's 1 for each source laid woke it on turn 1, and its plate
  // still said that it slept, and that it hunts from turn 5.
  it("sleeps through a scratch, and woken on turn 1 says so and hunts from turn 2", () => {
    const scratched = alone(new Water({ hunt: "a2-seal", first: "set", hand: ["source-heat"], keepsakes: ["cracked-stone"] }));
    scratched.cast("source-heat");
    expect([scratched.dealt, own(scratched).now, comes(scratched)]).toEqual([1, "A hit of 3 or more wakes it, or turn 5.", []]);
    const woken = alone(new Water({ hunt: "a2-seal", first: "set", hand: ["jet"] }));
    const hunts = (): number | undefined => fallView(woken.es, woken.s).hunter!.stages.find((x) => x.stage === 2)?.from;
    expect(hunts()).toBe(5);
    woken.cast("jet", { at: "hunter" });
    expect([own(woken).now, hunts(), comes(woken)]).toEqual(["It wakes on turn 2.", 2, []]);
  });
});

describe("the Oarfish", () => {
  it("loses no more than 4 to one hit, however hard: a strike or its Sting", () => {
    const w = alone(new Water({ hunt: "a2-oarfish", floor: ["sperm-whale", "krill"], stung: 7 }));
    const said = comes(w);
    w.end([["sperm-whale", "s"], ["krill", "s"]]);
    expect([said, w.dealt]).toEqual([written(HUNTER_SPECS["a2-oarfish"]!.turns[1]!, "a2-oarfish").map((n) => n + 1), 4 + 2 + 4]);
  });
});

describe("the Daggertooth", () => {
  const met = (): Water => new Water({ hunt: "a2-first-teeth", floor: ["rockfish^2", "rockfish^2", "rockfish^1"] });
  const go = (w: Water, n: number): string => w.s.followers.slice(0, n).map((f) => `${f.id}:s`).join(",");

  it("cuts each that takes health off it for as many as strike it, once they all have, and shows how many before the turn is ended", () => {
    const [two, three] = [met(), met()];
    expect([own(two).figure, endAhead(two.es, go(two, 2))!.own!.figure, endAhead(two.es, go(two, 3))!.own!.figure]).toEqual([0, 2, 3]);
    two.take({ t: "endTurn", payload: go(two, 2) });
    three.take({ t: "endTurn", payload: go(three, 3) });
    // The third is a 3/3: it lives beside one other and not beside two. (Each strikes for 1 more beside another.)
    expect([two.dealt, two.floor, three.dealt, three.floor]).toEqual([5 + 5, ["rockfish 4/4", "rockfish 4/4", "rockfish 3/3"], 5 + 5 + 4, ["rockfish 4/4", "rockfish 4/4"]]);
  });

  it("is sent nobody by the game's own proposal who would sink of it", () => {
    const w = met();
    const strikers = parsed(fallView(w.es, w.s).proposed ?? "").flatMap((o) => (o.kind === "s" ? [o.follower] : []));
    expect(strikers).toEqual(w.s.followers.slice(0, 2).map((f) => f.id));
  });
});

describe("the Long Arms", () => {
  it("loses no more than 20 in a turn, says how much it has lost, and is out of reach until the next", () => {
    const w = new Water({ hunt: "a2-giant", floor: ["sperm-whale", "sperm-whale", "sperm-whale"] });
    const ids = w.s.followers.map((f) => f.id);
    const end = endAhead(w.es, ids.map((f) => `${f}:s`).join(","))!;
    expect([own(w).count, end.own!.count]).toEqual([{ n: 0, of: 20, what: "damage" }, { n: 20, of: 20, what: "damage" }]);
    w.end([["sperm-whale", "s"]]);
    const one = w.dealt;
    w.take({ t: "endTurn", payload: ids.map((f) => `${f}:s`).join(",") });
    expect([one, w.dealt - one, own(w).count!.n]).toEqual([9, 20, 0]);
  });
});

describe("the Cookiecutters", () => {
  /** Two are here, each about to strike for 2. */
  const met = (floor: readonly string[]): Water => {
    const w = new Water({ hunt: "a2-cookies", floor });
    const { enc } = w.es;
    (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e, i) => i === 0 || i > enc.enemies.length - 3);
    return w;
  };
  const small = (w: Water): readonly number[] => w.es.enc.enemies.filter((e) => e.uid !== w.foe("hunter")).map((e) => Number(e.uid));
  const holes = (w: Water): readonly number[] => fallView(w.es, w.s).followers.map((f) => f.holes);

  it("bite her biggest and not her, say so before, and what they bite out does not come back", () => {
    const w = met(["rockfish^4", "krill"]);
    const big = w.follower("rockfish").id;
    const [before, end] = [w.hurt, endAhead(w.es, "")!];
    expect([end.bitten, end.reaches]).toEqual([small(w).map((foe) => ({ foe, follower: big, n: 2 })), comes(w).reduce((a, x) => a + x, 0)]);
    w.end();
    expect([w.hurt - before, w.floor[0], holes(w)]).toEqual([end.reaches, "rockfish 2/2", [4, 0]]);
  });

  it("are stopped by a guard, which hits back and keeps the hole that was meant for another", () => {
    const w = met(["rockfish^6", "wreckfish", "wreckfish"]);
    const [first, second] = small(w);
    const [, one, other] = w.s.followers.map((f) => f.id);
    w.take({ t: "endTurn", payload: `${one}:g>${first},${other}:g>${second}` });
    expect([small(w).includes(first!), small(w).includes(second!), holes(w)]).toEqual([false, false, [0, 2, 2]]);
  });

  it("bite Maren where nobody of hers is on the floor", () => {
    const w = met([]);
    const end = endAhead(w.es, "")!;
    expect([end.bitten, end.reaches]).toEqual([[], 4 + comes(w).reduce((a, x) => a + x, 0)]);
  });
});

describe("the Cold Squid", () => {
  // Regression (two who played it by hand, 2026-12-23): her ink sank every Squid it sent, so its rule was never felt.
  it("eats its own dead: they leave her no food, and from then on it strikes once more a turn for each", () => {
    const w = new Water({ hunt: "a2-first-cold", floor: ["krill"], hand: ["jet", "jet"], food: 3 });
    const [before, all] = [comes(w), w.kin.length];
    const heard = saidAs(w, () => w.cast("jet", { at: "kin-squid-2" }));
    expect(heard).toContain("The hunter eats Squid 2, and strikes once more each turn.");
    const each = comes(w).at(-1)!;
    expect([w.kin.length, w.food, own(w).count, comes(w)]).toEqual([all - 1, 3, { n: 1, of: null, what: "eaten" }, [...before, each]]);
    expect(own(w).now).toBe(`Each of those is a light strike of ${each}.`);
    const next = written(HUNTER_SPECS["a2-first-cold"]!.turns[2]!, "a2-first-cold").length;
    w.end();
    expect(comes(w).length).toBe(next + 1);
  });
  it("one that a guard sinks in the hunt's own turn strikes from the next, and the plan says so", () => {
    const w = new Water({ hunt: "a2-first-cold", floor: ["wreckfish"] });
    const plan = [["wreckfish", "g>kin-squid-2"]] as const;
    const kin = w.foe("kin-squid-2");
    expect(endAhead(w.es, `${w.follower("wreckfish").id}:g>${kin}`)!.own!.count!.n).toBe(1);
    w.end(plan);
    expect([own(w).count!.n, comes(w).length]).toEqual([1, written(HUNTER_SPECS["a2-first-cold"]!.turns[2]!, "a2-first-cold").length + 1]);
  });
});

describe("A Little Lamp", () => {
  const inked = (): Water => new Water({ hunt: "a2-first-lamp", floor: ["wreckfish"], hand: ["scraps", "scraps", "rockfish"], health: 90 });
  it("each cloud she inks is a light strike more in its next turn, and in that one alone", () => {
    const [plain, w] = [inked(), inked()];
    const lamps = (): number => own(w).count!.n;
    w.ink("scraps:d");
    expect([own(w).count, own(w).now, comes(w)]).toEqual([{ n: 1, of: null, what: "lamps" }, "Next turn it strikes for 2.", comes(plain)]);
    for (const x of [plain, w]) x.end();
    expect([comes(w), lamps()]).toEqual([[...comes(plain), 2], 0]);
    // The next ink takes two cards, and makes two clouds.
    w.ink("scraps:d", "rockfish:h");
    expect(lamps()).toBe(2);
    for (const x of [plain, w]) x.end();
    expect(comes(w)).toEqual([...comes(plain), 2, 2]);
    for (const x of [plain, w]) x.end();
    expect(comes(w)).toEqual(comes(plain));
  });
});

describe("the Fangtooth", () => {
  it("strikes 1 harder for each of hers on the floor, shown as she gives her orders, and has not Grown by it", () => {
    const [few, many] = [["wreckfish"], ["wreckfish", "krill", "krill", "krill"]].map((floor) => new Water({ hunt: "a2-fangtooth", floor })) as [Water, Water];
    const [one, four] = [comes(few), comes(many)];
    expect([own(few).count, own(many).count!.n, four.map((n, i) => n - one[i]!)]).toEqual([{ n: 1, of: null, what: "followers" }, 4, one.map(() => 3)]);
    const [before, end] = [many.hurt, endAhead(many.es, "")!];
    const heard = saidAs(many, () => many.end());
    expect([many.hurt - before, end.reaches]).toEqual([four.reduce((a, n) => a + n, 0), many.hurt - before]);
    expect(heard).toContain("The hunter sees 4 of yours, and strikes 4 harder this turn.");
  });
});

describe("the Stoplight Loosejaw", () => {
  it("is found by no strike while two Lightfish shine, and by every one once a guard has bitten one of them dead or it is Dazzled", () => {
    const w = new Water({ hunt: "a2-red", floor: ["wreckfish^2", "wreckfish^2", "wreckfish^2", "wreckfish^2"] });
    const [a, b, c, d] = w.s.followers.map((f) => f.id);
    const lights = w.es.enc.enemies.slice(1).map((e) => Number(e.uid));
    expect([own(w).count, own(w).now]).toEqual([{ n: lights.length, of: null, what: "lights" }, "Nothing you do can find it now."]);
    w.take({ t: "endTurn", payload: `${a}:s,${b}:g>${lights[0]},${c}:g>${lights[1]},${d}:g>${lights[2] ?? "h"}` });
    // Nothing found it; the guards sank the lights they met, and the one that came after shines alone.
    expect([w.dealt, own(w).count!.n, own(w).now]).toEqual([0, w.es.enc.enemies.length - 1, null]);
    w.take({ t: "endTurn", payload: `${a}:s,${b}:s` });
    expect(w.dealt).toBeGreaterThan(0);
  });
  // Regression (one who played it by hand, 2026-12-23): her Vents and tricks went past the lights, so a deck of them never had to look at one.
  it("is found by no trick either while they shine, and by its Sting all the same", () => {
    const w = new Water({ hunt: "a2-red", floor: ["wreckfish^2", "wreckfish^2", "wreckfish^2"], hand: ["jet", "jet"] });
    w.cast("jet", { at: "hunter" });
    expect(w.dealt).toBe(0);
    foeMark(w.s, w.foe("hunter")).stung = 3;
    w.end(w.kin.map((_, i) => ["wreckfish", `g>${Number(w.es.enc.enemies[i + 1]!.uid)}`] as const).slice(0, 3));
    expect(w.dealt).toBe(3);
  });
});

describe("the Swallower", () => {
  /** Turn 3: it is about to swallow. */
  const hungry = (floor: readonly string[]): Water => new Water({ hunt: "a2-swallower", floor }).end();

  it("swallows her biggest before it strikes, guard or not, leaves no food of it, and says whom first", () => {
    const w = hungry(["grouper", "rockfish^2", "krill"]);
    const big = w.follower("rockfish").id;
    const end = endAhead(w.es, `${big}:g>h`)!;
    expect([end.swallows, end.own!.count]).toEqual([[big], { n: 4, of: 15, what: "toughness" }]);
    const food = w.food;
    const heard = saidAs(w, () => w.end([["rockfish", "g>h"]]));
    expect([heard.filter((x) => x.includes("swallows")).length, w.floor.map((f) => f.split(" ")[0]), w.food, w.spent, own(w).inside]).toEqual([1, ["grouper", "krill"], food, [], ["rockfish"]]);
  });

  it("floats away once it holds enough, and that is a hunt won", () => {
    const w = hungry(["sperm-whale^9"]);
    const { id } = w.follower("sperm-whale");
    expect(endAhead(w.es, "")).toMatchObject({ swallows: [id], ends: "victory", own: null, reaches: 0 });
    w.end();
    expect(w.state.screen.screen).not.toBe("encounter");
  });
});

describe("the Pram Bug", () => {
  /** Turn 2, with one Pram of its own left at home. */
  const met = (floor: readonly string[]): Water => alone(new Water({ hunt: "a2-phronima", floor }));

  // Regression (two who played it by hand, 2026-12-23): it took somebody only where a strike of its got through, so a floor that guards well met a hunt with no rule.
  it("makes the smallest that lives through its turn a Pram, whoever guarded, and says whom before", () => {
    const w = met(["krill", "krill", "wreckfish^4", "wreckfish^4"]);
    const [, small, one, two] = w.s.followers.map((f) => f.id);
    expect(endAhead(w.es, `${one}:g>h,${two}:g>h2`)!.crosses).toEqual([small]);
    w.take({ t: "endTurn", payload: `${one}:g>h,${two}:g>h2` });
    expect([w.kin, w.floor.length]).toEqual([["kin-barrel-2 3/3"], 3]);
  });

  it("takes nobody on turn 1, and nobody while two of its Prams stand", () => {
    const first = new Water({ hunt: "a2-phronima", first: "set", floor: ["krill"] });
    expect(endAhead(first.es, "")!.crosses).toEqual([]);
    const w = met(["krill", "krill", "krill", "krill"]);
    const left = [1, 2, 3].map(() => {
      const crosses = endAhead(w.es, "")!.crosses.length;
      w.end();
      return [crosses, w.kin.length, w.floor.length];
    });
    expect(left).toEqual([[1, 1, 3], [1, 2, 2], [0, 2, 2]]);
  });
});

describe("the Rattails", () => {
  // Regression (a blind player, 2026-12-22): the food they smell was kept as what they had Grown, and the log gave it so.
  it("strike harder for the food in the fall, and have not Grown by it", () => {
    const w = new Water({ hunt: "a3-rattails", food: 5 });
    const first = comes(w);
    const heard = saidAs(w, () => w.end());
    expect(heard).toContain("The hunter smells 5 food, and strikes 5 harder this turn.");
    expect(heard.filter((x) => x.includes("Grown"))).toEqual([]);
    expect(w.hurt).toBe(first.reduce((a, b) => a + b, 0));
    // None of it is eaten, and what they stir up once they have struck lies beside it.
    expect([w.food > 5, fallView(w.es, w.s).hunter!.growth]).toEqual([true, 1]);
  });
});

describe("the Carrier Crab", () => {
  // Regression (a blind player, 2026-12-22): once its Sponge was gone its plate went on stating a rule that was over.
  it("picks up another Sponge once she has had a whole turn with nothing before it, and says when", () => {
    const w = new Water({ hunt: "a3-carrier", first: "set", floor: ["rockfish"] });
    expect([w.kin, own(w).now]).toEqual([["kin-sponge-3 0/9"], null]);
    alone(w);
    expect(own(w).now).toBe("It has none, and picks up another as turn 3 starts.");
    w.end();
    expect([w.es.enc.turn, w.kin, own(w).now]).toEqual([2, [], "It has none, and picks up another as turn 3 starts."]);
    w.end();
    expect([w.es.enc.turn, w.kin, own(w).now]).toEqual([3, ["kin-sponge-3 0/9"], null]);
  });
});

describe("the Sponge", () => {
  // Regression (two players by hand, 2026-12-23): it blocked only whom it could live through, and four who could sink it were blocked by nobody.
  it("is held before her biggest striker, one that sinks it too, and before nobody else", () => {
    const w = new Water({ hunt: "a3-carrier", floor: ["krill", "sperm-whale^2", "wreckfish"] });
    const { power } = w.follower("wreckfish");
    const [krill, whale, wreck] = w.s.followers.map((f) => f.id);
    expect(kinBlocks(w.es, w.s, parsed(`${krill}:s,${whale}:s,${wreck}:s`))).toEqual([{ kin: Number(w.foe("kin-sponge-3")), striker: whale, why: "held" }]);
    w.end([["krill", "s"], ["sperm-whale", "s"], ["wreckfish", "s"]]);
    expect([w.kin, w.dealt >= power, w.dealt < w.follower("sperm-whale").power + power]).toEqual([[], true, true]);
  });

  it("is held before her biggest also where nothing can block her strikers", () => {
    const w = new Water({ hunt: "a3-carrier", floor: ["sperm-whale", "wreckfish"], keepsakes: ["sea-glass"] });
    const [whale, wreck] = w.s.followers.map((f) => f.id);
    expect(kinBlocks(w.es, w.s, parsed(`${whale}:s,${wreck}:s`)).map((b) => b.striker)).toEqual([whale]);
    const heard = saidAs(w, () => w.end([["sperm-whale", "s"], ["wreckfish", "s"]]));
    expect(heard.filter((x) => /^The hunter holds Sponge \d+ out before Sperm Whale \d+\.$/.test(x))).toHaveLength(1);
  });

  // It would else leave her biggest alone to stand before another, on the very turn she has counted out.
  it("steps before nobody else to save the hunter", () => {
    const w = new Water({ hunt: "a3-carrier", floor: ["sperm-whale", "wreckfish"], health: 4 });
    const [whale, wreck] = w.s.followers.map((f) => f.id);
    expect(kinBlocks(w.es, w.s, parsed(`${whale}:s,${wreck}:s`)).map((b) => b.striker)).toEqual([whale]);
  });

  it("cannot be Dazzled, and blocks all the same", () => {
    const w = new Water({ hunt: "a3-carrier", floor: ["rockfish"], keepsakes: ["glims-rod"] });
    w.end();
    expect(fallView(w.es, w.s).kin.map((k) => [k.name, k.dazzled, k.canBlock])).toEqual([["Sponge", false, true]]);
    expect(foeMark(w.s, w.foe("hunter")).dazzled).toBe(1);
  });
});

describe("the Hairy Crab's Wavers", () => {
  it("strike and then grow, every turn, and one that a guard sinks grows no more", () => {
    const w = new Water({ hunt: "a3-wavers", first: "set", floor: ["sperm-whale"] });
    w.end();
    const there = w.kin;
    expect(new Set(there)).toEqual(new Set(["kin-waver-3 2/5"]));
    w.end([["sperm-whale", "g>kin-waver-3"]]);
    expect(w.kin.filter((k) => k === "kin-waver-3 3/6")).toHaveLength(there.length - 1);
  });
});

describe("The One That Hasn't Eaten", () => {
  const said = (w: Water): number => Number(/\d+/.exec(own(w).says));
  it("gets the health it says for each of hers it sinks, and nothing for one who sinks by her own doing", () => {
    const w = new Water({ hunt: "a3-unfed", floor: ["krill", "goatfish", "goatfish"], hand: ["krill", "krill", "krill"] });
    w.cast("krill").cast("krill").cast("krill", { on: "krill" });
    w.es.enc.enemies[0]!.hp -= 20;
    expect([w.floor.length, w.dealt, own(w).count]).toMatchObject([6, 20, { n: 0, what: "health gained" }]);
    const heard = saidAs(w, () => w.end([["goatfish", "g>h"], ["goatfish", "g>h2"]]));
    expect([w.dealt, own(w).count!.n, own(w).figure, heard.filter((x) => /^The hunter eats Whisk /.test(x)).length]).toEqual([20 - 2 * said(w), 2 * said(w), 2, 2]);
  });

  // Regression (two players by hand, 2026-12-23): at full health it was fed for nothing, so whoever sank early cost her nothing.
  it("has them on top of all its health where it has lost none", () => {
    const w = new Water({ hunt: "a3-unfed", floor: ["goatfish", "ghost"] });
    const { hp, maxHp } = w.es.enc.enemies[0]!;
    w.end([["goatfish", "g>h"], ["ghost", "g>h2"]]);
    expect([w.es.enc.enemies[0], own(w).count!.n]).toMatchObject([{ hp: hp + 2 * said(w), maxHp: maxHp + 2 * said(w) }, 2 * said(w)]);
  });
});

describe("the Hairy Crab", () => {
  it("is hit for 2 less for each Waver that stands, and says how much that is", () => {
    const w = new Water({ hunt: "a3-wavers", floor: ["sperm-whale", "krill"] });
    for (const e of w.es.enc.enemies.slice(1)) foeMark(w.s, e.uid).dazzled = 2;
    const n = 2 * w.kin.length;
    expect(own(w).count).toMatchObject({ n, what: "off each hit" });
    const { power } = w.follower("sperm-whale");
    w.end([["sperm-whale", "s"], ["krill", "s"]]);
    expect(w.dealt).toBe(power - n);
  });

  // Regression (the page of Act 3's hunts, 2026-12-23): a strike the Wavers took all of was told by nothing, so that nobody saw it go.
  it("a strike the Wavers take all of is told, as one of 0", () => {
    const w = new Water({ hunt: "a3-wavers", floor: ["krill"] });
    for (const e of w.es.enc.enemies.slice(1)) foeMark(w.s, e.uid).dazzled = 2;
    const heard = saidAs(w, () => w.end([["krill", "s"]]));
    expect([w.dealt, heard.filter((x) => /^Krill .*strikes the hunter for 0/.test(x))]).toMatchObject([0, { length: 1 }]);
  });
});

describe("Sting", () => {
  // Regression (a player by hand, 2026-12-23): a crab Stung 2 behind two Wavers lost nothing to it.
  it("is no hit, so the Wavers take nothing off it", () => {
    const w = new Water({ hunt: "a3-wavers", stung: 3 }).end();
    expect(w.dealt).toBe(3);
  });
});

describe("the Lizardfish", () => {
  // Regression (a player by hand, 2026-12-23): Alarm Jelly's words were silent here, though the plate says that guards hit it back.
  it("is found by whoever strikes it back in its own turn, and by nobody in hers", () => {
    const w = new Water({ hunt: "a3-lizardfish", floor: ["alarm-jelly", "sperm-whale"] });
    const back = powerOf(w.es, w.s, w.follower("alarm-jelly"));
    const heard = saidAs(w, () => w.end([["alarm-jelly", "g>h"], ["sperm-whale", "s"]]));
    expect([w.dealt, heard.filter((x) => x.includes("does not find")).length]).toEqual([back + w.follower("sperm-whale").power, 1]);
  });

  // Regression (a player by hand, 2026-12-23): the log said that it was defeated, and then that it hit for 7.
  it("that a guard bites dead has hit nobody after it", () => {
    const w = new Water({ hunt: "a3-lizardfish", floor: ["sperm-whale"], health: 3 });
    const before = observe(w.game, w.state);
    w.heard = [];
    w.end([["sperm-whale", "g>h"]]);
    const lines = narrate(w.heard as never, before, observe(w.game, w.state));
    const dead = lines.findIndex((x) => x.includes("is defeated"));
    expect([dead >= 0, lines.slice(dead).filter((x) => x.includes("hits for"))]).toEqual([true, []]);
  });
});

describe("the Phantom Jelly", () => {
  it("brings one more arm down as each turn ends, and none on a turn she inks: told before the turn ends, and struck with in the next", () => {
    const deep = (): Water => new Water({ hunt: "a3-phantom", first: "set", floor: ["wreckfish"], hand: ["scraps", "scraps", "rockfish"], health: 400 });
    const stays = "next arm stays up in the ink";
    const [plain, w] = [deep(), deep()];
    const arms = (x: Water): readonly number[] => [own(x).count!.n, own(x).next!, endAhead(x.es, "")!.own!.count!.n];
    expect(arms(w)).toEqual([3, 4, 4]);
    const heard = saidAs(w, () => w.ink("scraps:d"));
    expect(heard.filter((x) => x.includes(stays))).toHaveLength(1);
    expect(arms(w)).toEqual([3, 3, 3]);
    const [without, held]: [number[], number[]] = [[], []];
    for (let turn = 2; turn <= 3; turn++) {
      for (const x of [plain, w]) x.end();
      without.push(comes(plain).length);
      held.push(comes(w).length);
      expect([own(w).count!.n, own(plain).count!.n]).toEqual([held.at(-1), without.at(-1)]);
    }
    expect([without, held]).toEqual([[4, 4], [3, 4]]);
    // With all four down there is none left to hold.
    expect(saidAs(plain, () => plain.ink("scraps:d")).filter((x) => x.includes(stays))).toEqual([]);
  });

  // Regression (a player by hand, 2026-12-23): the third strike was said to be guarded, and the Beckon of the second had taken that guard away.
  it("says before the turn ends whom its Beckon pulls, and off which strike", () => {
    const w = new Water({ hunt: "a3-phantom", floor: ["sperm-whale^30"] }).end([["sperm-whale", "g>h"]]);
    // New, it can only guard, so the first orders have it stand before the first strike.
    const { id } = Object.assign(w.follower("sperm-whale"), { isNew: true });
    const view = fallView(w.es, w.s);
    const [, second, third] = view.strikes;
    expect([second!.flags.includes("beckon"), second!.pulls, endAhead(w.es, `${id}:g>${third!.ref}`)!.met.map((m) => m.ref)]).toEqual([true, id, [second!.ref]]);
    // The words of it with her orders so: the ones shown are the game's own.
    const told = { ...view, strikes: view.strikes.map((x) => ({ ...x, guards: x.ref === third!.ref ? [id] : [] })) };
    const lines = fallNarrate(told as never, {} as never);
    expect(lines.filter((x) => x.includes("Beckon pulls"))).toEqual([expect.stringMatching(/second strike: .*its Beckon pulls Sperm Whale \d+ in its way and off the hunter's third strike\.$/)]);
    expect(lines.find((x) => x.startsWith("The hunter's third strike"))).toMatch(/nothing guards it\.$/);
  });
});

describe("the Goosebeak", () => {
  const deep = (): Water => new Water({ hunt: "a3-goosebeak", floor: ["sperm-whale^9", "krill"], health: 400 });
  const left = (w: Water): readonly unknown[] => [own(w).count!.n, own(w).now];
  it("spends a breath a turn, and one more where a guard lives through its first strike, told before the turn ends", () => {
    const w = deep();
    expect([left(w), endAhead(w.es, "")!.own!.count!.n]).toEqual([[6, "It goes up for air after turn 7, and you win."], 5]);
    const whale = w.follower("sperm-whale").id;
    // One that sinks of it, and one that lives through another strike of its, cost it nothing.
    expect(["", `${w.follower("krill").id}:g>h`, `${whale}:g>h2`, `${whale}:g>h`].map((x) => endAhead(w.es, x)!.own!.count!.n)).toEqual([5, 5, 5, 4]);
    expect(fallNarrate(fallView(w.es, w.s) as never, {} as never).join(" ")).toMatch(/Now 6 of 7 breaths\. It goes up for air after turn 7, and you win\..* It will then have [45] of 7 breaths\./);
    const heard = saidAs(w, () => w.end([["sperm-whale", "g>h"]]));
    expect(heard.filter((x) => /Sperm Whale.* lives through its first strike, and that costs it a breath: five left/.test(x))).toHaveLength(1);
    expect(left(w)).toEqual([4, "It goes up for air after turn 6, and you win."]);
  });
  it("goes up the moment its last breath is spent, and shows the turn before that it will", () => {
    const w = new Water({ hunt: "a3-goosebeak", floor: ["sperm-whale^20", "leatherback^20", "wreckfish^20"], health: 400 }).end();
    (w.state.run as { hp: number }).hp = 400;
    for (; own(w).count!.n > 1; w.end([["sperm-whale", "g>h"], ["leatherback", "g>h2"], ["wreckfish", "g>h2"]]));
    expect([w.es.enc.turn, own(w).now]).toEqual([5, "It goes up for air this turn, and you win."]);
    // The rest of its strikes do not come.
    const [stands, held] = ["", `${w.follower("sperm-whale").id}:g>h`].map((x) => endAhead(w.es, x)!);
    expect([stands!.ends, held!.ends, held!.reaches, stands!.reaches > 0]).toEqual(["victory", "victory", 0, true]);
  });
});

describe("the Giant Isopod", () => {
  it("curls up once a strike has hurt it, and through her next turn nothing hurts it; a trick does not curl it up", () => {
    const w = alone(new Water({ hunt: "a3-first-shells", floor: ["grouper", "krill"], hand: ["nip", "nip", "nip"] }));
    w.cast("nip", { at: "hunter" });
    const nip = w.dealt;
    expect([nip > 0, endAhead(w.es, "")!.own!.now]).toEqual([true, null]);
    const orders = [["grouper", "s"], ["krill", "s"]] as const;
    expect(saidAs(w, () => w.end(orders)).filter((x) => x === "The hunter curls up, and nothing hurts it in your next turn.")).toHaveLength(1);
    const cost = w.dealt;
    expect([cost > nip, own(w)]).toMatchObject([true, { now: "It is curled up, and nothing hurts it this turn.", figure: 1 }]);
    alone(w).cast("nip", { at: "hunter" }).end([["krill", "s"]]);
    expect([w.dealt, own(w).now]).toEqual([cost, null]);
    alone(w).end([["krill", "s"]]);
    expect(w.dealt).toBeGreaterThan(cost);
  });
});

describe("Long Legs", () => {
  /** Turn 2, and what a strike has to be to reach it in that turn. */
  const high = (floor: readonly string[], hand: readonly string[] = []): readonly [Water, number] => {
    const w = new Water({ hunt: "a3-spider", floor, hand });
    return [w, Number(/strike of (\d+) now/.exec(own(w).now!)![1])];
  };

  it("is reached by strong strikes alone, by stronger ones every turn, and by a trick as ever", () => {
    const [w, need] = high(["wreckfish", "goatfish"], ["nip"]);
    const [strong, weak] = [w.follower("wreckfish").power, w.follower("goatfish").power];
    expect([strong >= need, weak < need]).toEqual([true, true]);
    w.cast("nip", { at: "hunter" });
    const nip = w.dealt;
    expect([nip > 0, endAhead(w.es, `${w.follower("goatfish").id}:s`)!.unfound]).toEqual([true, [w.follower("goatfish").id]]);
    const heard = saidAs(w, () => w.end([["wreckfish", "s"], ["goatfish", "s"]]));
    expect([w.dealt - nip, heard.filter((x) => x.startsWith("Whisk") && x.includes("does not reach"))]).toMatchObject([strong, { length: 1 }]);
    expect(own(w).now).toContain(`strike of ${need + 1} now`);
  });

  it("is reached by a crowd whose Shoal makes each strike strong enough, and the first orders send it together", () => {
    const [w, need] = high(["krill", "krill", "krill", "krill"]);
    expect(w.follower("krill").power).toBeLessThan(need);
    const first = parsed(fallView(w.es, w.s).proposed!);
    expect(first.filter((o) => o.kind === "s")).toHaveLength(4);
    expect(endAhead(w.es, `${first[0]!.follower}:s`)!.unfound).toEqual([first[0]!.follower]);
    w.end([["krill", "s"], ["krill", "s"], ["krill", "s"], ["krill", "s"]]);
    expect(w.dealt).toBeGreaterThanOrEqual(4 * need);
  });
});

describe("the Frozen Squid", () => {
  it("holds whoever guards against it and lives: that one stays tapped through her next turn, and it is told before", () => {
    const w = alone(new Water({ hunt: "a3-first-frozen", floor: ["sperm-whale", "krill", "rockfish"] }).end());
    const [whale, krill] = [w.follower("sperm-whale").id, w.follower("krill").id];
    expect(endAhead(w.es, `${whale}:g>h2,${krill}:g>h`)!.stuns).toEqual([whale]);
    const heard = saidAs(w, () => w.end([["sperm-whale", "g>h2"], ["krill", "g>h"]]));
    expect(heard.filter((x) => x.includes("hooks hold"))).toHaveLength(1);
    expect(fallView(w.es, w.s).followers.map((f) => [f.id === whale, f.tapped, f.kept])).toEqual([[true, true, true], [false, false, false]]);
    expect(fallView(w.end().es, w.s).followers.map((f) => f.kept)).toEqual([false, false]);
  });
});

describe("the Hagfish Knot", () => {
  it("slimes whoever strikes it: half its power, on guard too, until it eats", () => {
    const w = alone(new Water({ hunt: "a3-first-slime", floor: ["sperm-whale"], food: 12 }));
    const view = () => fallView(w.es, w.s).followers[0]!;
    const { power } = view().now;
    w.end([["sperm-whale", "s"]]);
    expect([w.dealt, view().slimed, view().now.power]).toEqual([power, true, Math.ceil(power / 2)]);
    alone(w).end([["sperm-whale", "e"]]);
    expect([view().slimed, view().now.power > power]).toEqual([false, true]);
  });

  it("slimes whoever guards against it and lives, and nobody who only waits", () => {
    const w = alone(new Water({ hunt: "a3-first-slime", floor: ["sperm-whale^9", "rockfish"] }));
    w.end([["sperm-whale", "g>h"]]);
    expect(fallView(w.es, w.s).followers.map((f) => f.slimed)).toEqual([true, false]);
  });
});

describe("Broadbill", () => {
  /** Turn 3: his sword comes for the first time. */
  const sword = (floor: readonly string[]): Water => new Water({ hunt: "boss-1", floor }).end();

  it("leaves his sword in the first guard that lives through it, says so before, and frenzies from the next turn without it", () => {
    const w = sword(["krill", "sperm-whale"]);
    const [small, big] = [w.follower("krill"), w.follower("sperm-whale")];
    const power = big.power;
    const n = comes(w)[0]!;
    expect([own(w).later, own(w).turned, own(w).holder, fallView(w.es, w.s).hunter!.stages.at(-1)]).toEqual(["Then he slashes three times or rams by turns, each turn stronger.", null, null, { stage: 3, from: 7 }]);
    // What it goes Through is no guard that lived.
    expect(endAhead(w.es, `${small.id}:g>h`)!.own!.turned).toBeNull();
    expect(endAhead(w.es, `${small.id}:g>h,${big.id}:g>h`)!.own).toMatchObject({ turned: 4, holder: { f: big.id, n } });
    const heard = saidAs(w, () => w.end([["krill", "g>h"], ["sperm-whale", "g>h"]]));
    expect(heard).toContain(`His sword breaks off in Sperm Whale ${big.id}, who keeps it: +${n} power, ${power + n}/${big.toughness}.`.replace(/\/\d+\./, heard.find((x) => x.startsWith("His sword"))!.slice(-3)));
    const slashes = comes(w);
    expect([own(w).later, own(w).holder, w.follower("sperm-whale").power, slashes.length]).toEqual([null, { f: big.id, n }, power + n, 3]);
    expect(fallView(w.es, w.s).hunter).toMatchObject({ stage: 3, sooner: false, stages: [{ stage: 1, from: 1 }, { stage: 2, from: 2 }, { stage: 3, from: 4 }] });
    // Slashes one turn, a ram the next, told the turn before, and each stronger than the last of its kind.
    const ram = Number(/^His sword is broken\. Next turn he rams for (\d+)\.$/.exec(own(w).now!)![1]);
    w.end();
    expect([w.es.enc.turn, comes(w)[0], own(w).now]).toEqual([5, ram, "His sword is broken. Next turn he slashes three times."]);
    w.end();
    expect(comes(w)).toEqual(slashes.map((x) => x + 2));
    expect(own(w).now).toBe(`His sword is broken. Next turn he rams for ${ram + 2}.`);
  });

  // Regression (the players' lead, 2026-12-23): a bot that has not met him yet reads his turns without the sword, and the
  // search for the turn it comes on never ended.
  it("says nothing of his sword where none of his turns is known to hold it", () => {
    const { enemies } = game.content;
    const him = enemies[enemyId("hunter_boss_1")]!;
    const hidden = JSON.parse(JSON.stringify(him).replaceAll('"sword"', '"heavy"')) as typeof him;
    const own = { ...hidden, mech: him.mech } as typeof him;
    const w = new Water({ hunt: "boss-1" }, { ...game, content: { ...game.content, enemies: { ...enemies, [him.id]: own } } });
    expect(fallView(w.es, w.s).hunter!.own!.now).toBeNull();
  });

  // Regression (who played him by hand, 2026-12-22): nobody could tell on turn 3 that the sword comes again, and how hard, so waiting was no choice.
  it("says from turn 1 when his sword comes, and from then on what it strikes for the turn after, as long as he has it", () => {
    const w = new Water({ hunt: "boss-1", first: "dealt" });
    (w.state.run as { hp: number }).hp = 400;
    const of = (): number | undefined => fallView(w.es, w.s).strikes.find((x) => x.flags.includes("sword"))?.n ?? undefined;
    const from: number[] = [];
    let next: number | null = null;
    for (; w.es.enc.turn <= 6; w.end()) {
      const said = own(w).now!;
      const n = of();
      if (n === undefined) from.push(Number(/from turn (\d+)\.$/.exec(said)![1]));
      else {
        if (next !== null) expect([w.es.enc.turn, n]).toEqual([w.es.enc.turn, next]);
        else expect(new Set(from)).toEqual(new Set([w.es.enc.turn]));
        next = Number(/strikes for (\d+)\.$/.exec(said)![1]);
      }
    }
    expect(next).not.toBeNull();
  });

  it("the one that has it is known by it, and loses it as it leaves", () => {
    const w = sword(["krill", "sperm-whale", "snipe-eel^5"]).end([["krill", "g>h"], ["sperm-whale", "g>h"], ["snipe-eel", "g>h"]]);
    const has = (): readonly number[] => fallView(w.es, w.s).followers.map((f) => f.sword);
    expect(has().filter((n) => n > 0)).toEqual([own(w).holder!.n]);
    if (w.follower("snipe-eel").id === own(w).holder!.f) w.rise("snipe-eel");
    else w.s.followers = w.s.followers.filter((f) => f.id !== own(w).holder!.f);
    expect([has().filter((n) => n > 0), own(w).holder]).toEqual([[], null]);
  });
});

describe("Gloves", () => {
  /** Whom each of his pack goes at by the plan. */
  const pack = (w: Water, text = ""): readonly unknown[] => endAhead(w.es, text)!.pack.map((x) => [x.her, x.him !== null]);

  it("his pack bites whoever bled this turn, even him, and circles while neither has; the plan says which", () => {
    const w = new Water({ hunt: "boss-1b", floor: ["sperm-whale", "sperm-whale", "sperm-whale"] });
    const ids = w.s.followers.map((f) => f.id);
    const a = ids[0]!;
    expect([comes(w).length, w.kin.length]).toEqual([3, 1]);
    const guards = strikesOn(w.es, w.s, []).flatMap((x) => (typeof x.ref === "string" ? [x.ref] : [])).map((ref, i) => `${ids[i]!}:g>${ref}`).join(",");
    // Nothing of his gets through: a guard's hurt is not her blood.
    expect([pack(w, ""), pack(w, guards), pack(w, `${a}:s`)]).toEqual([[[true, false]], [[false, false]], [[true, true]]]);
    const calm = new Water({ hunt: "boss-1b", floor: ["sperm-whale", "sperm-whale", "sperm-whale"] });
    const heard = saidAs(calm, () => calm.take({ t: "endTurn", payload: guards }));
    expect([calm.hurt, calm.dealt, heard.some((x) => /circles: neither of you bled/.test(x))]).toEqual([0, 0, true]);
    // He bleeds: the bite of his own takes health off him beside her strike.
    const strike = w.s.followers[0]!.power;
    w.take({ t: "endTurn", payload: `${a}:s` });
    expect(w.dealt).toBe(strike + 2);
  });

  // Regression (the players' count, 2026-12-24: 4.3 health before 19 decks, nothing before nine of them): two strikes a turn, and
  // the two ghosts of one ink stopped both, so that he bled nobody and his pack bit only him.
  it.each([["Regular", {}], ["Hard", { hard: true }]] as const)("one ink does not stop him: on %s he strikes once more than it makes ghosts, and his pack has her blood from turn 2 on", (_, how) => {
    const w = new Water({ hunt: "boss-1b", floor: ["ghost", "ghost"], ...how });
    for (let turn = w.es.enc.turn; turn <= 5; turn++) {
      const [x, y] = w.s.followers.filter((f) => f.key === "ghost").map((f) => f.id) as [number, number];
      const stopped = strikesOn(w.es, w.s, []).flatMap((s) => (typeof s.ref === "string" ? [s] : [])).sort((p, q) => q.amount - p.amount).slice(0, 2);
      const text = stopped.map((s, i) => `${[x, y][i]!}:g>${s.ref}`).join(",");
      expect([turn, pack(w, text)[0]]).toEqual([turn, [true, false]]);
      w.take({ t: "endTurn", payload: "" });
      w.s.followers = new Water({ floor: ["ghost", "ghost"] }).s.followers;
      w.state.run.hp = w.state.run.maxHp;
    }
  });

  it("at his mark he cannot stop bleeding: more of his pack come, they bite him in every turn from then on, and her only if she has bled", () => {
    const w = new Water({ hunt: "boss-1b", floor: ["sperm-whale"], health: 200 });
    const e = w.es.enc.enemies[0]! as { hp: number };
    const mark = Number(/^At (\d+) health/.exec(own(w).later!)![1]);
    e.hp = mark + 1;
    const id = w.follower("sperm-whale").id;
    expect([endAhead(w.es, "")!.own!.turned, endAhead(w.es, `${id}:s`)!.own!.turned]).toEqual([null, w.es.enc.turn + 1]);
    // The rest of them stay away from then on.
    const before = w.kin.length;
    w.take({ t: "endTurn", payload: `${id}:s` });
    expect([w.kin.length, own(w).now]).toEqual([before + 2, "He cannot stop bleeding."]);
    expect(new Set(pack(w).map(String))).toEqual(new Set(["true,true"]));
    // With all three of his strikes stopped they are at him alone, and nobody of hers has touched him.
    w.s.followers = new Water({ floor: ["sperm-whale^9", "sperm-whale^9", "sperm-whale^9"] }).s.followers;
    const walls = strikesOn(w.es, w.s, []).flatMap((x) => (typeof x.ref === "string" ? [x.ref] : [])).map((ref, i) => `${w.s.followers[i]!.id}:g>${ref}`).join(",");
    expect(new Set(pack(w, walls).map(String))).toEqual(new Set(["false,true"]));
    alone(w);
    expect(own(w).now).toBe("He cannot stop bleeding, but none of his pack is left.");
  });

  // Regression (a player by hand, 2026-12-23): his plate said that he frenzies "from turn 8 at the latest", and not that he
  // does so the turn after he is at his mark, so half of what crossing it costs was found out by crossing it.
  it("the orders that turn him say before the turn ends how hard he strikes in the next", () => {
    const w = new Water({ hunt: "boss-1b", floor: ["sperm-whale"], health: 200 });
    (w.es.enc.enemies[0]! as { hp: number }).hp = Number(/^At (\d+) health/.exec(own(w).later!)![1]) + 1;
    const orders = `${w.follower("sperm-whale").id}:s`;
    const said = endAhead(w.es, orders)!.own!.now!;
    w.take({ t: "endTurn", payload: orders });
    const [first, second, third] = comes(w);
    expect([own(w).turned, said]).toEqual([w.es.enc.turn, `He cannot stop bleeding. Next turn two more of his pack come, and he strikes for ${first}, ${second} and ${third}.`]);
  });

  // Regression (a player by hand, 2026-12-23): "Gloves is defeated", and then "Silky 6 hits for 2: 2 stopped, and you take nothing", though nothing guarded.
  it("the one of his pack that bites him dead has hit nobody after it", () => {
    const w = new Water({ hunt: "boss-1b", floor: ["sperm-whale"], health: 200 });
    (w.es.enc.enemies[0]! as { hp: number }).hp = w.follower("sperm-whale").power + 1;
    const before = observe(w.game, w.state);
    w.heard = [];
    w.end([["sperm-whale", "s"]]);
    const lines = narrate(w.heard as never, before, observe(w.game, w.state));
    const dead = lines.findIndex((x) => x.includes("is defeated"));
    const bite = lines.filter((x) => x.includes("Gloves") && /Silky/.test(x));
    expect([dead >= 0, lines.slice(dead).filter((x) => x.includes("hits for")), bite.length]).toEqual([true, [], 1]);
  });
});

describe("the Bull Sea Lion", () => {
  /** The card he will take by the plan, by its name. */
  const takes = (w: Water, text = ""): string | null => {
    const v = endAhead(w.es, text)!.steals;
    return v === null ? null : (fallView(w.es, w.s).hand.find((c) => c.card === v.card)?.name ?? "a card nobody has seen");
  };
  const has = (w: Water): readonly string[] => fallView(w.es, w.s).loot.map((x) => x.name);
  const costs = (w: Water): readonly (readonly [string, number])[] => fallView(w.es, w.s).hand.map((c) => [c.name, wholeCost(costNow(w.es, w.s, c.card))]);
  const half = (w: Water, over = 0): Water => {
    (w.es.enc.enemies[0]! as { hp: number }).hp = Number(/^At (\d+) health/.exec(own(w).later!)![1]) + over;
    return w;
  };

  it("takes the most expensive card she still holds as his turn begins, says which before, and has it with him", () => {
    const w = new Water({ hunt: "boss-1c", hand: ["nip", "grouper", "sperm-whale", "source-glow"], health: 200 });
    expect([takes(w), has(w)]).toEqual(["Sperm Whale", []]);
    // Played, it is not there to be taken: the next one is.
    w.cast("sperm-whale");
    expect(takes(w)).toBe("Bosun");
    const heard = saidAs(w, () => w.end());
    expect([has(w), heard.filter((x) => /^Bull Sea Lion takes Bosun\b.* out of your hand\.$/.test(x)).length]).toEqual([["Bosun"], 1]);
  });

  it("of two that cost the same he takes the one she has held longest, a source last of all, and out of an empty hand nothing", () => {
    const alike = new Water({ hunt: "boss-1c", hand: ["source-glow", "moray", "grouper", "moray"], health: 200 });
    const [, first] = alike.es.enc.piles.hand.map((h) => h.uid as number);
    const dear = (k: string): number => costs(alike).find(([name]) => name === k)![1];
    expect([dear("Moray") >= dear("Bosun"), endAhead(alike.es, "")!.steals]).toEqual([true, { card: first }]);
    expect(takes(new Water({ hunt: "boss-1c", hand: ["source-glow", "nip"], health: 200 }))).toBe("Nip");
    expect(takes(new Water({ hunt: "boss-1c", hand: ["source-glow"], health: 200 }))).toMatch(/Glow|Source|Lantern/);
    expect(takes(new Water({ hunt: "boss-1c", hand: [], health: 200 }))).toBe(null);
  });

  const eight = Array.from({ length: 8 }, () => "nip");
  it("at his mark in her turn he drops them all at once: they are in her hand and cost nothing until they are cast, and he takes no more", () => {
    const w = new Water({ hunt: "boss-1c", hand: ["sperm-whale", "grouper"], deck: [...eight, "eelpout"], health: 200 });
    w.end().end();
    expect([has(w), w.hand.filter((k) => k !== "nip")]).toEqual([["Sperm Whale", "Bosun"], []]);
    half(w, 2).give("eelpout");
    w.s.fall = 4;
    const paid = w.cast("eelpout").paid;
    expect([has(w), costs(w).filter(([k]) => k !== "Nip"), own(w).turned, takes(w)]).toEqual([[], [["Sperm Whale", 0], ["Bosun", 0]], w.es.enc.turn + 1, null]);
    w.cast("sperm-whale");
    expect([w.paid - paid, w.floor.length]).toEqual([0, 2]);
    // It is worth no more to him to be hit again, and what she did not cast costs nothing in the next turn too.
    w.end([]);
    expect([own(w).now, costs(w).filter(([k]) => k !== "Nip")]).toEqual(["He takes no more.", [["Bosun", 0]]]);
  });

  it("what he drops as her turn ends is not over the limit of her hand, and none of it is spent", () => {
    const w = new Water({ hunt: "boss-1c", hand: ["sperm-whale", "grouper"], deck: [...eight, ...eight], health: 200, floor: ["krill"] });
    w.end().end();
    while (w.hand.length < 8) w.give("nip");
    half(w, 1);
    w.end([["krill", "s"]]);
    expect([w.spent, w.hand.filter((k) => ["grouper", "sperm-whale"].includes(k))]).toEqual([[], ["grouper", "sperm-whale"]]);
  });

  it("the orders that turn him say so before the turn ends, with how hard he strikes in the next", () => {
    const w = half(new Water({ hunt: "boss-1c", floor: ["krill"], health: 200 }), 1);
    const orders = `${w.follower("krill").id}:s`;
    const said = endAhead(w.es, orders)!;
    expect([said.steals, endAhead(w.es, "")!.own!.turned]).toEqual([null, null]);
    w.take({ t: "endTurn", payload: orders });
    const [first, second, third] = comes(w);
    expect(said.own!.now).toBe(`He takes no more. Next turn he strikes for ${first}, ${second} and ${third}.`);
  });
});

describe("the Man o' War", () => {
  const [MOUTH, TENTACLE, BROOD] = ["kin-mouth-1", "kin-tentacle-1", "kin-brood-1"] as const;
  const PARTS = [MOUTH, TENTACLE, BROOD];
  /** The sail's own health, then each other's; 0 for one that is down. */
  const left = (w: Water): readonly number[] => [bodyOf(w.es, w.s), ...PARTS.map((k) => w.es.enc.enemies.find((e) => e.enemy === idOf(k))?.hp ?? 0)];
  /** So much health each, in that order; one with none is gone. */
  function has(w: Water, health: readonly number[]): Water {
    const { enc } = w.es;
    for (const e of enc.enemies) if (e.uid !== w.foe("hunter")) (e as { hp: number }).hp = health[1 + PARTS.findIndex((k) => e.enemy === idOf(k))]!;
    (enc.enemies.find((e) => e.uid === w.foe("hunter")) as { hp: number }).hp = health.reduce((a, b) => a + b, 0);
    (enc as { enemies: typeof enc.enemies }).enemies = enc.enemies.filter((e) => e.hp > 0);
    return w;
  }
  /** What the strikes of each come for with these orders, by whose they are. */
  function strikes(w: Water, orders: readonly Order[] = []): Readonly<Record<string, readonly number[]>> {
    const by: Record<string, number[]> = {};
    for (const x of strikesOn(w.es, w.s, orders)) (by[w.es.enc.enemies.find((e) => e.uid === x.foe)!.enemy] ??= []).push(x.amount);
    return by;
  }
  const harder = (n: number, of: readonly number[] | undefined): readonly number[] => (of ?? []).map((x) => x + n);
  const own4 = 55;
  const FULL = [14, 12, 12];
  const sail = own4 - (14 + 12 + 12);
  const rule = HUNTER_SPECS["boss-1d"]!.own!;
  const EACH = rule.word === "parts" ? rule.each : 0;
  const open = (floor: readonly string[], more: Partial<Given> = {}): Water => new Water({ hunt: "boss-1d", floor, health: own4, ...more });

  it("is four with a health each, and what one of them loses is off the health of all", () => {
    const w = open(["grouper", "moray", "krill"]);
    expect([left(w), w.kin.length]).toEqual([[sail, ...FULL], 3]);
    const power = Number(w.floor.find((f) => f.startsWith("grouper"))!.split(" ")[1]!.split("/")[0]);
    w.end([["grouper", `s@${MOUTH}`]]);
    // Its wounds do not close, and nobody stepped in front.
    expect([left(w), w.dealt]).toEqual([[sail, 14 - power, 12, 12], power]);
  });

  it("a strike with no aim goes at the sail and does not go on into the others; once the sail is down it goes at the one with least health", () => {
    const w = has(open(["sperm-whale", "grouper", "moray"]), [5, 16, 14, 14]);
    w.end([["sperm-whale", "s"]]);
    expect(left(w)).toEqual([0, 16, 14, 14]);
    has(w, [0, 16, 14, 5]);
    w.end([["grouper", "s"]]);
    expect(left(w)[3]).toBeLessThan(5);
  });

  it("as one falls every strike of the others is harder in the same turn, said before the turn ends", () => {
    const w = has(open(["sperm-whale", "krill"]), [sail, 16, 6, 14]);
    const was = strikes(w);
    expect(Object.keys(was).sort()).toEqual(["hunter_boss_1d", "kin_mouth_1", "kin_tentacle_1"]);
    const at = Number(w.foe(TENTACLE));
    const orders: readonly Order[] = [{ follower: w.follower("sperm-whale").id, kind: "s", at }];
    const then = strikes(w, orders);
    expect(then).toEqual({ hunter_boss_1d: harder(EACH, was["hunter_boss_1d"]), kin_mouth_1: harder(EACH, was["kin_mouth_1"]) });
    const sum = (x: Readonly<Record<string, readonly number[]>>): number => Object.values(x).flat().reduce((a, b) => a + b, 0);
    const heard = saidAs(w, () => w.end([["sperm-whale", `s@${TENTACLE}`]]));
    expect([w.hurt, heard.filter((x) => new RegExp(`Tentacle \\d+ is down, and every strike of the others is ${EACH} harder by now`).test(x)).length]).toEqual([sum(then), 1]);
  });

  it("the brood makes the others harder every turn, and by more for each that is down; without it nothing does", () => {
    const w = has(open(["sperm-whale", "sperm-whale"]), [sail, 16, 6, 6]);
    (w.state.run as { hp: number }).hp = 400;
    const was = strikes(w)["kin_mouth_1"]![0]!;
    w.end();
    expect(strikes(w)["kin_mouth_1"]).toEqual([was + 1]);
    w.end([["sperm-whale", `s@${TENTACLE}`]]);
    // 1 by the last turn, EACH by the one that fell, and 2 by this turn's brood.
    expect(strikes(w)["kin_mouth_1"]).toEqual([was + 1 + EACH + 2]);
    w.end([["sperm-whale", `s@${BROOD}`]]);
    const now = strikes(w)["kin_mouth_1"]![0]!;
    expect(now).toBe(was + 3 + 2 * EACH);
    w.end();
    expect(strikes(w)["kin_mouth_1"]).toEqual([now]);
  });

  it("the tentacle stings whoever strikes it, none of them strikes back, and the hunt is won with the last of them", () => {
    const w = open(["grouper", "moray"]);
    w.end([["grouper", `s@${TENTACLE}`], ["moray", `s@${MOUTH}`]]);
    expect([w.follower("grouper").damage > 0, w.follower("moray").damage, w.follower("moray").stung]).toEqual([true, 0, 0]);
    const last = has(open(["sperm-whale", "sperm-whale"]), [sail, 0, 0, 5]);
    expect(left(last)).toEqual([sail, 0, 0, 5]);
    has(last, [6, 0, 0, 5]);
    last.end([["sperm-whale", "s"], ["sperm-whale", `s@${BROOD}`]]);
    expect(last.state.screen.screen).not.toBe("encounter");
  });

  it("an order names whom it strikes in words that read back, and one at a part that is down is refused", () => {
    const w = open(["grouper", "krill"]);
    const text = `${w.follower("grouper").id}:s@${w.foe(MOUTH)}`;
    const said = fallEndTurn.name(text, String, w.es);
    expect(said).toMatch(/^End turn: Bosun \d+ strikes at Mouth \d+$/);
    expect(fallEndTurn.read!(said, () => null, fallView(w.es, w.s) as unknown as Json)).toBe(text);
    expect(fallEndTurn.problem(w.es, `${w.follower("grouper").id}:s@${w.foe("hunter")}`)).toMatch(/no part of the hunter/);
  });
});

describe("The Flasher", () => {
  const SOURCES = ["source-glow", "source-glow", "source-glow", "source-drift", "source-drift"];
  const deep = (more: Partial<Given> = {}): Water => {
    const w = new Water({ hunt: "boss-2c", sources: SOURCES, health: 200, hand: ["krill", "moray", "grouper", "sea-cucumber", "nip", "salp"], ...more });
    (w.state.run as { hp: number }).hp = 400;
    return w;
  };
  const blind = (w: Water) => fallView(w.es, w.s).blind!;
  /** Ends the turn, and the mana her next one starts with. */
  const next = (w: Water) => {
    w.take({ t: "endTurn", payload: "" });
    return w.s.mana;
  };

  it("takes the colour she spent most mana on, by the whole cost of the cards of it, and says which before the turn ends", () => {
    const w = deep().cast("krill").cast("grouper").cast("nip", { at: "hunter" });
    // The Bosun's cost is 2, one of it Drift; the Nip is of no colour.
    expect(blind(w)).toEqual({ spent: { glow: 1, drift: 2, heat: 0 }, now: [], next: ["drift"] });
    const heard = saidAs(w, () => expect(next(w)).toEqual({ glow: 3, drift: 0, heat: 0, any: 0 }));
    expect(heard).toContain("The Flasher blinds you to Drift: two of your sources give no mana next turn.");
    expect([blind(w).now, own(w).now, fallView(w.es, w.s).sources.map((x) => x.rested)]).toEqual([["drift"], "You are blind to Drift this turn: no mana from it.", [false, false, false, true, true]]);
    // One laid now is dark with the others, and the turn after they are all lit again.
    expect(next(w)).toEqual({ glow: 3, drift: 2, heat: 0, any: 0 });
  });

  it("takes neither of two colours she spent as much on, none where she spent nothing on a colour, and a card of two counts for both", () => {
    const even = deep().cast("krill").cast("sea-cucumber");
    expect([blind(even).next, next(even)]).toEqual([[], { glow: 3, drift: 2, heat: 0, any: 0 }]);
    expect(blind(deep().cast("nip", { at: "hunter" })).next).toEqual([]);
    expect(blind(deep().cast("salp"))).toMatchObject({ spent: { glow: 2, drift: 2 }, next: [] });
    expect(blind(deep().cast("salp").cast("krill"))).toMatchObject({ spent: { glow: 3, drift: 2 }, next: ["glow"] });
  });

  // Regression (by hand, 2026-12-24): with Blot, which keeps foes from eating, she took no colour after a turn of ink, while the page still said which.
  it("takes the colour it was said she would after a turn of ink with Blot too: she eats nothing", () => {
    const w = deep({ keepsakes: ["blot"] }).cast("krill").ink("grouper");
    expect(blind(w).next).toEqual(["glow"]);
    expect([next(w).glow, blind(w).now]).toEqual([0, ["glow"]]);
  });

  it("a source of two colours gives the other one, and one laid in the dark gives nothing", () => {
    const w = deep({ sources: ["dim-water", "source-glow"], hand: ["krill", "source-glow"] }).cast("krill");
    expect(next(w)).toEqual({ glow: 0, drift: 1, heat: 0, any: 0 });
    expect(fallView(w.es, w.s).sources.map((x) => x.rested)).toEqual([false, true]);
    w.cast("source-glow");
    expect([w.s.mana.glow, fallView(w.es, w.s).sources.at(-1)!.rested]).toEqual([0, true]);
  });

  it("at her mark a second lamp opens, and from the next turn she takes two colours, even ones too", () => {
    const w = deep({ floor: ["sperm-whale"], hand: ["krill", "sea-cucumber", "krill", "sea-cucumber"] });
    (w.es.enc.enemies[0]! as { hp: number }).hp = Number(/^At (\d+) health/.exec(own(w).later!)![1]) + 1;
    const heard = saidAs(w, () => w.cast("krill").cast("sea-cucumber").end([["sperm-whale", "s"]]));
    expect([heard.filter((x) => /second lamp opens/.test(x)).length, blind(w).now, own(w).turned]).toEqual([1, [], w.es.enc.turn]);
    w.cast("krill").cast("sea-cucumber");
    expect([blind(w).next, next(w)]).toEqual([["glow", "drift"], { glow: 0, drift: 0, heat: 0, any: 0 }]);
  });
});

describe("The Fire Body", () => {
  const HALF = "kin-half-2";
  const at = own(new Water({ hunt: "boss-2d" })).at!;
  /** It has so much health as her turn stands. */
  function has(w: Water, hp: number): Water {
    (w.es.enc.enemies.find((e) => e.uid === w.foe("hunter")) as { hp: number }).hp = hp;
    return w;
  }
  const open = (over: number, more: Partial<Given> = {}): Water => has(new Water({ hunt: "boss-2d", floor: ["sperm-whale", "wreckfish"], health: 2 * at, ...more }), at + over);
  const bodies = (w: Water): readonly number[] => [bodyOf(w.es, w.s), ...w.es.enc.enemies.filter((e) => e.enemy === idOf(HALF)).map((e) => e.hp)];

  it("breaks as a turn ends that leaves it half its health or less, and each half has what was left; the turn says so before", () => {
    const w = open(2);
    const breaks = (payload: string): readonly number[] => ahead(w.game, w.state, { t: "endTurn", payload })!.told.filter((t) => t.ev === FALL_EV.splits).map((t) => t.n);
    expect([breaks(""), breaks(`${w.follower("sperm-whale").id}:s`)]).toEqual([[], [at + 2 - 9]]);
    const heard = saidAs(w, () => w.end([["sperm-whale", "s"]]));
    expect([bodies(w), own(w).turned, own(w).at]).toEqual([[at - 7, at - 7], w.es.enc.turn, null]);
    expect(heard.filter((x) => x === `The Fire Body breaks in two, and each half has the ${at - 7} health that was left.`)).toHaveLength(1);
  });

  it("does not break in the middle of a turn, and all that the turn does counts first", () => {
    const w = open(2, { hand: ["jet"] }).cast("jet", { at: "hunter" });
    expect(bodies(w)).toEqual([at - 2]);
    w.end([["sperm-whale", "s"], ["wreckfish", "s"]]);
    expect(bodies(w)).toEqual([at - 2 - 9 - 4, at - 2 - 9 - 4]);
  });

  it("one that has nothing left does not break, and the hunt is won", () => {
    const w = open(1, { floor: ["sperm-whale^90"] });
    w.end([["sperm-whale", "s"]]);
    expect(w.state.screen.screen).not.toBe("encounter");
  });

  // The class of the Flasher's fault with Blot: her plate says that it breaks at so much health, whatever hangs on her cord.
  it("breaks as its plate says whichever keepsake she holds, on a turn she inks too", () => {
    // The Fishing Float asks its question before the first turn, and does nothing after it.
    const whole = Object.keys(SLICE_KEEPSAKES).filter((k) => k !== "fishing-float").filter((k) => {
      const w = open(1, { keepsakes: [k], hand: ["krill"] }).ink("krill");
      return own(w.end([["sperm-whale", "s"]])).turned === null;
    });
    expect(whole).toEqual([]);
  });

  it("in the turn it breaks strikes as the page showed it before, and the half that is new from the next one on", () => {
    const w = open(1).end();
    w.es.run.hp = 200;
    const shown = strikesOn(w.es, w.s, [{ follower: w.follower("sperm-whale").id, kind: "s" }]).map((x) => x.amount);
    const before = w.state.run.hp;
    w.end([["sperm-whale", "s"]]);
    expect([shown.length > 0, before - w.state.run.hp]).toEqual([true, shown.reduce((n, x) => n + x, 0)]);
    const next = strikesOn(w.es, w.s, []);
    const then = w.state.run.hp;
    w.end();
    expect([next.some((x) => typeof x.ref === "number"), then - w.state.run.hp]).toEqual([true, next.reduce((n, x) => n + x.amount, 0)]);
  });

  it("broken, both halves strike, each strike of hers goes at the half it is sent at, and both must fall", () => {
    const w = open(1).end([["sperm-whale", "s"]]);
    const whose = (): readonly string[] => [...new Set(strikesOn(w.es, w.s, []).map((x) => w.es.enc.enemies.find((e) => e.uid === x.foe)!.enemy as string))].sort();
    expect(whose()).toEqual(["hunter_boss_2d", "kin_half_2"]);
    const [front, back] = bodies(w) as [number, number];
    w.end([["wreckfish", `s@${HALF}`]]);
    expect(bodies(w)).toEqual([front, back - 4]);
    // The front one falls: only the other still strikes, and what is told no more is at it.
    const { uid, hp } = w.es.enc.enemies.find((e) => e.uid === w.foe("hunter"))!;
    (w.es.enc.enemies.find((e) => e.uid === uid) as { hp: number }).hp = hp - bodyOf(w.es, w.s) + 3;
    w.end([["wreckfish", "s"]]);
    expect([bodies(w)[0], whose()]).toEqual([0, ["kin_half_2"]]);
    (w.es.enc.enemies.find((e) => e.enemy === idOf(HALF)) as { hp: number }).hp = 4;
    (w.es.enc.enemies.find((e) => e.uid === uid) as { hp: number }).hp = 4;
    w.end([["wreckfish", "s"]]);
    expect(w.state.screen.screen).not.toBe("encounter");
  });
});

describe("Auntie Glim", () => {
  /** Who is in her mouth, and whether for the whole fight. */
  const inside = (w: Water): readonly unknown[] => fallView(w.es, w.s).mouth.map((m) => [m.name, m.stays]);
  /** Sets her health so that so much is still to go until her light is out. */
  function toGo(w: Water, n: number): Water {
    const e = w.es.enc.enemies[0]! as { hp: number };
    e.hp += n - own(w).count!.n;
    return w;
  }

  it("keeps in her mouth whoever takes health off her, and one that a kin blocks stays at home", () => {
    const w = toGo(new Water({ hunt: "boss-2", floor: ["grouper^2", "krill"] }), 20);
    const [striker, idle] = w.s.followers.map((f) => f.id) as [number, number];
    expect(endAhead(w.es, `${striker}:s`)!.enters).toEqual([striker]);
    const heard = saidAs(w, () => w.end([["grouper", "s"]]));
    expect([heard.includes(`Auntie Glim closes her mouth on Bosun ${striker}.`), w.s.followers.map((f) => f.id), w.food]).toEqual([true, [idle], 0]);
    expect(inside(w)).toEqual([["Whisk", true], ["Bosun", false]]);
  });

  it("lets them all out as her light goes out, as big as they were, and frenzies in the dark", () => {
    const dark = (turn: number, grown: number): readonly number[] => written(HUNTER_SPECS["boss-2"]!.turned!.turns[turn]!, "boss-2").map((n) => n + grown);
    const w = alone(toGo(new Water({ hunt: "boss-2", floor: ["grouper^2", "krill", "rockfish^3"] }), 5));
    (w.state.run as { hp: number }).hp = 400;
    w.end([["grouper", "s"]]);
    alone(w);
    expect([own(w).count, own(w).turned]).toMatchObject([{ n: 1, what: "health to go" }, null]);
    // The one whose strike puts it out comes home.
    const last = w.follower("rockfish").id;
    expect(endAhead(w.es, `${last}:s`)).toMatchObject({ enters: [], own: { turned: 4, now: "Her light is out: she strikes three times more this turn. She has Whisk in there until you beat her." } });
    w.end([["rockfish", "s"]]);
    expect(w.floor).toEqual(["krill 1/1", "rockfish 5/5", "grouper 4/5"]);
    expect([w.kin, inside(w), fallView(w.es, w.s).arrivals, comes(w)]).toEqual([[], [["Whisk", true]], [], dark(0, 1)]);
    w.end();
    expect(comes(w)).toEqual(dark(1, 2));
  });

  // Four careful players put her light out with everybody at once and paid next to nothing for it (2026-12-23).
  it("strikes three times more in the turn her light goes out, told before the turn ends; who struck is not there to guard, and who stayed at home is", () => {
    const w = alone(toGo(new Water({ hunt: "boss-2", floor: ["grouper^9", "rockfish^9"] }), 5));
    const [striker, idle] = w.s.followers.map((f) => f.id) as [number, number];
    const lit = comes(w);
    const dark = comes(w, parsed(`${striker}:s`));
    expect([own(w).later, lit.length, dark.slice(0, lit.length), dark.length]).toEqual([expect.stringContaining("she strikes three times more"), 2, lit, 5]);
    // Whoever puts it out swims home, and is on no guard this turn.
    const all = endAhead(w.es, `${striker}:s,${idle}:s`)!;
    expect([all.reaches, all.met]).toEqual([dark.reduce((n, x) => n + x, 0), []]);
    const kept = `${striker}:s,${idle}:g>h4`;
    const home = endAhead(w.es, kept)!;
    expect([home.met.map((m) => m.follower), home.reaches]).toEqual([[idle], all.reaches - dark[3]!]);
    const before = w.hurt;
    w.take({ t: "endTurn", payload: kept });
    expect(w.hurt - before).toBe(home.reaches);
    // From the next turn she frenzies, and strikes three times and no more.
    expect(comes(w)).toHaveLength(3);
  });

  it("strikes in the dark in the turn a trick puts her light out too, and not on turn 1", () => {
    const w = alone(toGo(new Water({ hunt: "boss-2", hand: ["nip"] }), 1));
    const lit = comes(w).length;
    w.cast("nip", { at: "hunter" });
    expect([lit, comes(w).length, own(w).now]).toEqual([2, 5, "Her light is out: she strikes three times more this turn. She has Whisk in there until you beat her."]);
    const ahead = endAhead(w.es, "")!.reaches;
    const before = w.hurt;
    expect(w.end().hurt - before).toBe(ahead);
    expect([comes(w).length, own(w).now]).toEqual([3, "Her light is out. She has Whisk in there until you beat her."]);
    const quiet = alone(toGo(new Water({ hunt: "boss-2", hand: ["nip"], first: "set" }), 1));
    quiet.cast("nip", { at: "hunter" });
    expect([own(quiet).now, comes(quiet), endAhead(quiet.es, "")!.reaches]).toEqual(["Her light is out. She has Whisk in there until you beat her.", [], 0]);
    expect(comes(quiet.end())).toHaveLength(3);
  });

  // Regression (who played her by hand, 2026-12-22): a fry that joins the strike was "one of yours 9" as she closed her mouth on it, and one that came out on to a full floor sank unsaid.
  it("whom she takes and whom a full floor sinks as her light goes out are said by name", () => {
    const screen = (w: Water): string => renderObservation(observe(w.game, w.state));
    const w = alone(toGo(new Water({ hunt: "boss-2", floor: ["lantern-shark", "grouper", "rockfish"] }), 20));
    const text = w.s.followers.map((f) => `${f.id}:s`).join(",");
    const end = endAhead(w.es, text)!;
    expect(end.enters.map((id) => end.names[String(id)] ?? w.s.followers.find((f) => f.id === id)?.key)).toEqual(["lantern_shark", "grouper", "rockfish", "Fry"]);
    expect(screen(w)).not.toContain("one of yours");
    w.take({ t: "endTurn", payload: text });
    // Six stand by now, and her light goes out by the first strike: the four come home on to a full floor.
    w.s.followers = new Water({ floor: ["squat-lobster^9", "grouper^3", "grouper^3", "grouper^3", "grouper^3", "grouper^3"] }).s.followers;
    alone(toGo(w, 5));
    const out = endAhead(w.es, `${w.follower("squat-lobster").id}:s`)!;
    expect([out.own!.turned === null, out.crowded.map((id) => out.names[String(id)]).sort()]).toEqual([false, ["Bosun", "Fry", "Lantern Shark", "Rockfish"]]);
  });

  it("has Whisk from the start until she is beaten", () => {
    const w = new Water({ hunt: "boss-2", first: "dealt" });
    expect([inside(w), [...w.deck, ...w.hand].includes("goatfish")]).toEqual([[["Whisk", true]], false]);
    toGo(w, 1);
    w.s.followers = new Water({ floor: ["grouper"] }).s.followers;
    alone(w).end([["grouper", "s"]]);
    expect([own(w).now, inside(w), w.floor.length]).toEqual(["Her light is out. She has Whisk in there until you beat her.", [["Whisk", true]], 1]);
  });
});

describe("Mother Holdfast", () => {
  const mother = (floor: readonly string[]): Water => new Water({ hunt: "boss-2b", floor });

  it("holds on with each strike that reaches Maren, and from the next turn everyone strikes harder by as many", () => {
    const w = mother(["sperm-whale"]);
    const held = own(w).count!.n;
    const id = w.follower("sperm-whale").id;
    const open = comes(w).length;
    const arms = (text: string): number => endAhead(w.es, text)!.own!.count!.n;
    expect([open > 0, arms(""), arms(`${id}:g>h`)]).toEqual([true, held + open, held + open - 1]);
    // It is said of the orders on the screen too.
    const bare = mother([]);
    expect(renderObservation(observe(bare.game, bare.state))).toContain(`Two arms take hold of you: from the next turn all strikes are ${own(bare).count!.n + 2} stronger, yours and hers.`);
    const heard = saidAs(w, () => w.end());
    expect(heard.some((x) => /arm/.test(x))).toBe(true);
    expect([own(w).count!.n, own(w).now]).toEqual([held + open, `All strikes are ${held + open} stronger, yours and hers.`]);
    const f = w.follower("sperm-whale");
    const dealt = w.dealt;
    w.end([["sperm-whale", "s"]]);
    expect(w.dealt - dealt).toBe(f.power + held + open);
  });

  it("with the fifth arm lets go of Whisk, who joins the fight, and squeezes past any guard", () => {
    const w = mother(["sperm-whale"]);
    const inside = (): readonly string[] => fallView(w.es, w.s).mouth.map((m) => m.name);
    expect(inside()).toEqual(["Whisk"]);
    while (own(w).turned === null && w.state.screen.screen === "encounter") w.end();
    expect([own(w).count!.n >= 5, inside(), w.s.followers.some((f) => f.key === "goatfish"), w.es.enc.outcome]).toEqual([true, [], true, null]);
    const squeeze = fallView(w.es, w.s).strikes.find((x) => x.flags.includes("squeeze"))!;
    expect(squeeze.n).toBeGreaterThan(0);
    // An order to guard it is refused.
    const { ref } = strikesOn(w.es, w.s, []).find((x) => x.flags.includes("squeeze"))!;
    expect(endAhead(w.es, `${w.follower("sperm-whale").id}:g>${String(ref)}`)).toBeNull();
  });

  // Regression (a player by hand, 2026-12-23): "each strike that reaches you holds on", and the squeeze reached her and took no hold.
  it("a squeeze reaches Maren, so it is one arm more", () => {
    const w = mother(["sperm-whale"]);
    while (own(w).turned === null && w.state.screen.screen === "encounter") w.end();
    w.s.followers = new Water({ floor: ["sperm-whale^30", "sperm-whale^30", "sperm-whale^30"] }).s.followers;
    const { n } = own(w).count!;
    const lights = strikesOn(w.es, w.s, []).filter((x) => !x.flags.includes("squeeze")).map((x, i) => `${w.s.followers[i]!.id}:g>${String(x.ref)}`).join(",");
    expect(endAhead(w.es, lights)!.own!.count!.n).toBe(Math.min(n + 1, own(w).count!.of!));
  });

  // Regression (a player by hand, 2026-12-23): nothing said before the fifth arm that she frenzies with it, or how hard she squeezes.
  it("the orders that bring the fifth arm say how hard she squeezes and strikes in the next turn", () => {
    const w = mother(["sperm-whale"]);
    let said = "";
    while (own(w).turned === null) {
      said = endAhead(w.es, "")!.own!.now!;
      w.end();
    }
    const [squeeze, ...others] = comes(w);
    expect(said).toBe(`Whisk is out. Next turn she squeezes for ${squeeze}, and strikes for ${others.join(" and ")}.`);
  });
});

describe("Carmine", () => {
  const carmine = (floor: readonly string[], health = 200): Water => new Water({ hunt: "boss-3", floor, health });

  it("eats the smallest creature, his own or hers, and strikes with its power that turn alone; the turn shows it as it will be", () => {
    const w = alone(carmine(["krill", "grouper^2"]));
    const small = w.follower("krill").id;
    const fed = written(HUNTER_SPECS["boss-3"]!.turns[1]!, "boss-3").map((n) => n + 2);
    expect([comes(w), endAhead(w.es, "")!.meals]).toEqual([fed, [{ who: { f: small }, n: 1 }]]);
    const food = w.food;
    const heard = saidAs(w, () => w.end());
    expect([heard.includes(`The hunter: Carmine eats Krill ${small}, 1/1: +1 on each of his strikes this turn.`), w.floor, w.food, w.hurt]).toEqual([true, ["grouper 4/5"], food, fed.reduce((a, b) => a + b)]);
    // It is no growth of his: that would stay.
    const h = w.foe("hunter") as number;
    expect([w.s.foes[String(h)]!.growth, comes(alone(carmine(["krill", "grouper^2"])))]).toEqual([1, fed]);
    // Of two the same his own goes first.
    const pack = carmine(["grouper"]);
    expect([pack.kin, pack.floor]).toEqual([["kin-pack-3 2/3", "kin-pack-3 2/3"], ["grouper 2/3"]]);
    expect(endAhead(pack.es, "")!.meals.map((m) => "e" in m.who)).toEqual([true]);
  });

  // Regression (who played him by hand, 2026-12-22): the orders the game set told the one he eats first to stand on guard, and said that it stops his strike.
  it("no order the game sets stands on guard whom he eats before he strikes", () => {
    for (const floor of [["fry", "grouper"], ["krill", "rockfish", "squat-lobster^7"], ["fry", "fry", "fry"]]) {
      const w = alone(carmine(floor));
      // All of them came this turn: they can guard, and nothing else.
      for (const f of w.s.followers) f.isNew = true;
      for (const text of fallEndTurn.menu(w.es)) {
        const eaten = new Set(endAhead(w.es, text)!.meals.flatMap((m) => ("f" in m.who ? [m.who.f] : [])));
        expect([floor, text, parsed(text).filter((o) => o.kind === "g" && eaten.has(o.follower))]).toEqual([floor, text, []]);
      }
      expect(fallView(w.es, w.s).strikes.some((x) => x.guards.length > 0), String(floor)).toBe(true);
    }
  });

  it("nothing hurts him for the rest of the turn he falls in, and the orders the game sets send nobody after him; the next turn hurts", () => {
    const w = alone(carmine(["grouper^3", "moray^3", "rockfish^3"], 1));
    (w.state.run as { hp: number }).hp = 400;
    const up = fallView(w.es, w.s).hunter!.second!.now;
    const strikers = (text: string): number => parsed(text).filter((o) => o.kind === "s").length;
    expect(fallEndTurn.menu(w.es).map(strikers)).toContain(1);
    const heard = saidAs(w, () => w.take({ t: "endTurn", payload: w.s.followers.map((f) => `${f.id}:s`).join(",") }));
    expect([heard.filter((x) => x.includes("does not find")).length, w.es.enc.enemies.map((e) => [e.hp, e.maxHp])]).toEqual([2, [[up, up]]]);
    w.take({ t: "endTurn", payload: w.s.followers.map((f) => `${f.id}:s`).join(",") });
    expect(w.es.enc.enemies[0]!.hp).toBeLessThan(up);
  });

  // Four players of whole runs had the body he rises in down before it had a turn of its own (2026-12-23).
  it("risen he loses no more than 45 in a turn, whatever hurts him, says how much it is, and jets off; the body before it goes down however hard it is struck", () => {
    const w = alone(new Water({ hunt: "boss-3", floor: ["sperm-whale^100", "krill", "krill", "krill", "krill", "krill"], hand: ["nip"], sources: ["source-glow", "source-drift", "source-heat"], health: 100 }));
    (w.state.run as { hp: number }).hp = 400;
    const all = (): string => w.s.followers.map((f) => `${f.id}:s`).join(",");
    expect([own(w).count, own(w).later]).toEqual([null, expect.stringContaining("Then each turn he strikes three times, eats two and one for each he ate, and takes 45 at most.")]);
    w.take({ t: "endTurn", payload: all() });
    const { hp, maxHp } = w.es.enc.enemies[0]!;
    expect([hp, own(w).count]).toEqual([maxHp, { n: 0, of: 45, what: "damage" }]);
    // Among the orders the game sets there is one that sends no more after him than get to him.
    expect(fallEndTurn.menu(w.es).map((t) => parsed(t).filter((o) => o.kind === "s").length)).toContain(1);
    // A trick counts as a strike does.
    w.cast("nip", { at: "hunter" });
    const nip = hp - w.es.enc.enemies[0]!.hp;
    expect([nip > 0, own(w).count!.n]).toEqual([true, nip]);
    const heard = saidAs(w, () => w.take({ t: "endTurn", payload: all() }));
    expect([heard.some((x) => x.includes("does not find")), heard.filter((x) => x === "The hunter jets away, out of reach until your next turn.").length]).toEqual([true, 1]);
    expect([w.es.enc.enemies[0]!.hp, own(w).count!.n]).toEqual([hp - 45, 0]);
    // The next turn hurts him again, and by as much.
    w.take({ t: "endTurn", payload: all() });
    expect(w.es.enc.enemies[0]!.hp).toBe(hp - 90);
  });

  it("rises as he falls with his pack in him, and eats two a turn and one more for each; nothing more comes to him", () => {
    const w = carmine(["fry", "fry", "fry", "grouper^3", "moray", "rockfish"], 1);
    (w.state.run as { hp: number }).hp = 400;
    // Two of the three are blocked, and the third fells him.
    const strike = w.s.followers.slice(0, 3).map((f) => `${f.id}:s`).join(",");
    expect(endAhead(w.es, strike)).toMatchObject({ own: { turned: 3, now: "He has risen: he eats four a turn, and strikes 1 harder each turn. He takes 45 damage a turn at most, then jets away. Next turn his strikes have Through." }, meals: [] });
    w.take({ t: "endTurn", payload: strike });
    const view = fallView(w.es, w.s);
    expect([w.es.enc.enemies.map((e) => e.hp), view.arrivals, view.hunter!.second, view.hunter!.stages.length]).toEqual([[118], [], null, 2]);
    // One fry is left of the three: he eats all four that stand there.
    const { length } = w.s.followers;
    expect([length, endAhead(w.es, "")!.meals.length, comes(w).length]).toEqual([4, 4, 3]);
    // Light strikes one turn, which go Through a small guard, and heavy ones the next, which any guard stops: told the turn before.
    const heavy = (): boolean => fallView(w.es, w.s).strikes.every((x) => x.flags.includes("heavy"));
    const next = (): string => /Next turn (.*)\.$/.exec(own(w).now!)![1]!;
    expect([heavy(), next()]).toEqual([false, "any guard stops a strike of his"]);
    w.end();
    expect([w.floor, heavy(), next()]).toEqual([[], true, "his strikes have Through"]);
  });
});

describe("Carmine at the whale", () => {
  const eater = (floor: readonly string[], food = 20): Water => alone(new Water({ hunt: "boss-3b", floor, health: 200, food }));
  const { turns } = HUNTER_SPECS["boss-3b"]!;
  const growth = (w: Water): number => fallView(w.es, w.s).hunter!.growth;
  const eat = (w: Water): Order[] => w.s.followers.map((f) => ({ follower: f.id, kind: "e" as const }));
  const told = (o: readonly Order[]): string => o.map((x) => `${x.follower}:${x.kind}`).join(",");

  it("eats eight of it and is stronger for good for every two, in the strikes of the same turn; what hers eat first he does not get", () => {
    for (const [eaters, his] of [[0, 8], [1, 6], [2, 4], [4, 0]] as const) {
      const w = eater(["grouper^3", "rockfish^3", "goatfish^3", "moray^3"]);
      const orders = eat(w).slice(0, eaters);
      // On turn 1 he has had his first.
      const had = growth(w);
      const strikes = written(turns[1]!, "boss-3b").map((n) => n + had + his / 2);
      const end = endAhead(w.es, told(orders))!;
      expect([comes(w, orders), end.eats.map((x) => x.n), end.left]).toEqual([strikes, [his], 20 - 2 * eaters - his]);
      w.take({ t: "endTurn", payload: told(orders) });
      expect([had, w.food, growth(w)]).toEqual([4, 20 - 2 * eaters - his, had + his / 2]);
      // It stays in every strike of the next turn, with its own meal on top.
      expect(comes(w)).toEqual(written(turns[2]!, "boss-3b").map((n) => n + had + his / 2 + 4));
    }
  });

  it("frenzies from the turn after the last of it is eaten, by him or by hers, and no more of his pack come; then he eats what sinks", () => {
    for (const hers of [false, true]) {
      const w = eater(["grouper^3", "rockfish^3"], 4);
      const orders = hers ? eat(w) : [];
      expect([own(w).turned, own(w).later]).toEqual([null, "When nothing is left of the whale he frenzies."]);
      expect(endAhead(w.es, told(orders))!.own!.turned).toBe(w.es.enc.turn + 1);
      const heard = saidAs(w, () => w.take({ t: "endTurn", payload: told(orders) }));
      expect(heard).toContain("Nothing is left of the whale, and he frenzies from the next turn.");
      const view = fallView(w.es, w.s);
      expect([view.hunter!.stage, view.arrivals, view.strikes.every((x) => x.flags.includes("through"))]).toEqual([3, [], true]);
      w.s.fall = 2;
      expect(endAhead(w.es, "")!.eats.map((x) => x.n)).toEqual([2]);
    }
  });

  it("with Blot he eats nothing on a turn she inks", () => {
    const w = alone(new Water({ hunt: "boss-3b", floor: ["grouper^3"], hand: ["krill"], keepsakes: ["blot"], health: 200, food: 20 }));
    expect(endAhead(w.es, "")!.left).toBe(12);
    w.ink("krill");
    const [had, { left, eats }] = [growth(w), endAhead(w.es, "")!];
    expect([left, eats.map((x) => [x.n, x.kept])]).toEqual([20, [[0, true]]]);
    w.end();
    expect(growth(w)).toBe(had);
  });
});

describe("Carmine's ink over her draw pile", () => {
  const { own: rule, turns } = HUNTER_SPECS["boss-3c"]!;
  const { cards, each } = rule as Extract<NonNullable<typeof rule>, { readonly word: "inks" }>;
  const DECK = ["krill", "krill", "krill", "coelacanth", "sperm-whale", "nip", "scraps", "wreckfish", "goatfish", "goatfish"];
  /** Her third turn: three krill are drawn, and what lay under them is under his ink. */
  const third = (given: Partial<ConstructorParameters<typeof Water>[0]> = {}): Water => {
    const w = alone(new Water({ hunt: "boss-3c", health: 400, deck: DECK, ...given }));
    // What her first two turns did to a deck that is not this one.
    w.es.enc.shuffles = 1;
    delete w.s.flags[TURNED];
    w.s.inked = [];
    return w.end();
  };
  const under = (w: Water): readonly string[] => fallView(w.es, w.s).covered.map((c) => c.name);
  const told = (w: Water, f: () => void): readonly string[] => saidAs(w, f).map((x) => x.replace(/ #\d+/, ""));
  const lacks = (w: Water, orders = ""): readonly number[] => endAhead(w.es, orders)!.covers.map((c) => c.lacks);

  it("lies over the next two she would draw, and they are gone for the fight as his turn begins", () => {
    const w = third();
    expect([under(w), w.deck.slice(0, 3), lacks(w)]).toEqual([["Coelacanth", "Sperm Whale"], ["coelacanth", "sperm-whale", "nip"], [each, 2 * each]]);
    const heard = told(w, () => w.end());
    expect(heard.filter((x) => /under his ink/.test(x))).toEqual(["Coelacanth is gone under his ink, for this fight.", "Sperm Whale is gone under his ink, for this fight."]);
    expect([w.deck, w.spent, fallView(w.es, w.s).inked.map((c) => c.name)]).toEqual([["goatfish", "goatfish"], [], ["Coelacanth", "Sperm Whale"]]);
    expect(w.hand).toEqual(expect.arrayContaining(["nip", "scraps", "wreckfish"]));
    expect([cards, comes(w)]).toEqual([2, written(turns[3]!, "boss-3c")]);
  });

  it("each so much he is hurt in the turn clears one, the next to be drawn first, and she draws it", () => {
    const w = third({ floor: ["sperm-whale^30", "sperm-whale^1"] });
    const [great, small] = w.s.followers.map((f) => powerOf(w.es, w.s, f)) as [number, number];
    const [one, both] = [`${w.s.followers[0]!.id}:s`, w.s.followers.map((f) => `${f.id}:s`).join()];
    expect([lacks(w), lacks(w, one), lacks(w, both)]).toEqual([[each, 2 * each], [Math.max(0, each - great), Math.max(0, 2 * each - great)], [0, Math.max(0, 2 * each - great - small)]]);
    w.es.enc.enemies[0]!.hp = 400;
    const saved = lacks(w, one).map((n) => n === 0);
    expect(saved[0]).toBe(true);
    const heard = told(w, () => w.take({ t: "endTurn", payload: one }));
    expect(heard).toContain("His ink comes off Coelacanth, which stays on your draw pile.");
    expect(w.hand).toContain("coelacanth");
    expect(w.hand.includes("sperm-whale")).toBe(saved[1]);
  });

  it("what she draws or looks at in her turn is out of it, and with Blot so is all of it on a turn she inks", () => {
    const drawn = third({ hand: ["nine-brains"] }).cast("nine-brains");
    expect([drawn.hand.includes("coelacanth"), under(drawn), lacks(drawn)]).toEqual([true, ["Sperm Whale"], [each - 1]]);
    const looked = third({ hand: ["feather-star"] }).cast("feather-star").pick("sperm-whale");
    expect([looked.hand.includes("sperm-whale"), looked.spent, under(looked), lacks(looked)]).toEqual([true, ["coelacanth", "nip"], [], []]);
    const inked = third({ hand: ["krill"], keepsakes: ["blot"] }).ink("krill");
    expect([under(inked).length, lacks(inked)]).toEqual([2, []]);
    expect(inked.end().hand).toEqual(expect.arrayContaining(["coelacanth", "sperm-whale"]));
  });

  it("frenzies from the turn after her draw pile has run out", () => {
    const w = third({ deck: ["krill", "krill", "krill", "coelacanth", "sperm-whale"] });
    w.es.run.hp = 200;
    expect([under(w).length, own(w).turned, own(w).later, endAhead(w.es, "")!.own!.turned]).toEqual([2, null, "When your draw pile runs out he frenzies.", w.es.enc.turn + 1]);
    expect(told(w, () => w.end())).toContain("Your draw pile has run out, and he frenzies from the next turn.");
    const view = fallView(w.es, w.s);
    expect([view.hunter!.stage, view.arrivals, view.strikes.every((x) => x.flags.includes("through"))]).toEqual([3, [], true]);
  });
});
