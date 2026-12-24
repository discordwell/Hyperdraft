// What the page draws of a hunter's own rule is what END TURN does (board/own.ts; the owner, 2026-12-21: "I want to make
// the mechanic something that a human will infer, without text, simply from how the visual elements work"): the count its
// body will wear, the strikes that will not come, the places its ring takes and whom that sinks, whom its tail hits, its
// quiet turn, and that it swims off alive. Each hunt that has a rule or a count is played some turns with everyone who can
// strike striking, and each turn's drawing is held to the next. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hunts.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { HUNTER_SPECS } from "../../content/foes.ts";
import { FIGHTS } from "../../content/keys.ts";
import type { FallView } from "../../mechanics/fall/observe.ts";
import { payloadText } from "../../mechanics/types.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { heldBy, leftPast } from "../board/bottom.ts";
import type { Part } from "../board/signs.ts";
import { beadsOf, signOf } from "../board/signs.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { FallPayload, PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { NO_DRAFT } from "../turn.tsx";

function boardIn(s: PgState): Board | null {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return boardOf(store.getSnapshot().model);
}

type Turn = { readonly was: Board; readonly now: Board | null; /** The fall as `now` has it. */ readonly fall: FallView | null };
type Sent = Omit<FallPayload["orders"][number], "follower">;
/** `turns` turns of a hunt as the page has them, with those `sends` picks sent to strike, or to do `as`, one for each turn where it is several; `hp` hers as it begins, `hurt` what the hunter has lost by then. */
function turns(given: Given, count: number, sends: (ready: readonly number[]) => readonly number[], as: Sent | readonly Sent[] = { kind: "s" }, hp?: number, hurt = 0): readonly Turn[] {
  const water = new Water(given);
  water.es.enc.enemies[0]!.hp -= hurt;
  const { state: made } = water;
  let state: PgState = { inner: hp === undefined ? made : { ...made, run: { ...made.run, hp, maxHp: hp } }, draft: NO_DRAFT, spending: false };
  const out: Turn[] = [];
  for (let i = 0; i < count; i++) {
    const fall = mechOf(engine.observe(state))!.fall;
    const orders = sends(fall.followers.filter((f) => f.ready).map((f) => f.id)).map((follower) => ({ follower, ...("kind" in as ? as : as[i % as.length]!) }));
    const spend = fall.hand.map((c) => c.card as number).slice(0, Math.max(0, fall.hand.length - 8));
    const draft: FallPayload = { orders, spend };
    const planned: PgState = { ...state, draft };
    const was = boardIn(planned)!;
    const r = engine.step({ ...planned, spending: spend.length > 0 }, `endTurn:${payloadText(draft)}` as unknown as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const next = engine.observe(r.state);
    const goes = next.screen.view === "encounter";
    out.push({ was, now: goes ? boardIn({ ...r.state, draft: NO_DRAFT }) : null, fall: goes ? mechOf(next)!.fall : null });
    if (!goes) break;
    state = { ...r.state, draft: NO_DRAFT };
  }
  return out;
}
const FLOOR = ["grouper", "wreckfish", "rockfish", "goatfish", "krill"] as const;
/** A deck that does not run out while a test lasts. */
const DEEP = Array<string>(40).fill("krill");
const all = (ids: readonly number[]): readonly number[] => ids;
const none = (): readonly number[] => [];

describe("a hunter's own rule on the page", () => {
  it.each(FIGHTS.map((f) => f.key))("%s: the number its body will wear, her places and who has none are as the plan says", (hunt) => {
    for (const sends of [all, none]) for (const { was, now } of turns({ hunt, floor: FLOOR, food: 4, health: 60 }, 4, sends)) {
      if (now === null) continue;
      // One that has no end, or counts the turns or this turn's own strikes, is not the plan's to change.
      const counts = was.hunter?.own?.count;
      if (was.hunter?.own != null && counts != null && counts.of !== null && ["strikes", "food", "places", "hits", "toughness"].includes(counts.what)) expect([was.turn, was.hunter.own.will]).toEqual([was.turn, now.hunter?.own?.wears]);
      expect([was.turn, was.floor.next]).toEqual([was.turn, now.floor.now]);
      const left = new Set(now.fish.map((f) => f.id));
      expect(was.fish.filter((f) => f.crowded && left.has(f.id)).map((f) => f.name)).toEqual([]);
      if (was.hunter?.rests === true && was.kin.length === 0) expect([was.lanes.length, now.maren.hp]).toEqual([0, was.maren.hp]);
    }
  });

  it("the Hooded Seal strikes in the plan that would hurt it, and sleeps on with those orders taken back", () => {
    const given: Given = { hunt: "a2-seal", floor: FLOOR, health: 60 };
    const its = (b: Board): readonly number[] => b.lanes.filter((l) => typeof l.ref === "string" && l.comes).map((l) => l.lands);
    const [hurt, left] = [all, none].map((sends) => turns(given, 1, sends)[0]!) as [Turn, Turn];
    expect([hurt.was.hunter!.own!.wakes, hurt.was.hunter!.own!.will, its(hurt.was).length > 0]).toEqual([hurt.was.turn, 1, true]);
    expect(left.was.hunter!.own).toMatchObject({ until: 5, wakes: null, will: 0 });
    expect([its(left.was), left.now!.maren.hp]).toEqual([[], left.was.maren.after]);
    // And by itself on the turn it says.
    expect(turns(given, 4, none).map(({ was }) => [was.turn, its(was).length > 0])).toEqual([[2, false], [3, false], [4, false], [5, true]]);
  });

  it("whom the Swallower will take goes into it, and is in there the turn after; and when that fills it the hunt is won", () => {
    const seen = turns({ hunt: "a2-swallower", floor: ["wreckfish", "coelacanth", "wreckfish", "coelacanth"], health: 80 }, 9, none, undefined, 400);
    let taken = 0;
    for (const { was, now } of seen) for (const f of was.fish) if (f.goes === "in") {
      taken++;
      expect(was.hunter!.own!.adds).toEqual([f.art]);
      if (now !== null) expect([now.fish.some((x) => x.id === f.id), now.hunter!.own!.holds]).toEqual([false, [...was.hunter!.own!.holds, f.art]]);
    }
    expect(taken).toBe(3);
    expect(seen.at(-1)!.now).toBeNull();
    expect(seen.at(-1)!.was).toMatchObject({ verdict: "wins", hunter: { leaves: true, dies: false, own: { then: 15 } } });
  });

  it("whom the Pram Bug will take stands opposite the turn after, as the Pram the page showed", () => {
    let over = 0;
    for (const { was, now } of turns({ hunt: "a2-phronima", floor: ["rockfish", "krill", "goatfish"], health: 80 }, 5, none)) for (const f of was.fish) if (f.goes === "over") {
      over++;
      expect(now!.fish.some((x) => x.id === f.id)).toBe(false);
      expect(now!.kin.filter((k) => k.glass && k.art === f.art && !was.kin.some((x) => x.uid === k.uid)).map((k) => [k.plate.power, k.plate.toughness])).toEqual([[f.stands!.power, f.stands!.toughness]]);
    }
    expect(over).toBeGreaterThan(0);
  });

  it("a big follower's hit at the Oarfish says what it throws and what that comes to, and no small one does", () => {
    const [, { was }] = turns({ hunt: "a2-oarfish", floor: ["coelacanth", "rockfish"], health: 60 }, 2, all) as [Turn, Turn];
    const most = was.hunter!.own!.count!.each!;
    expect(was.fish.map((f) => [f.cut, f.strike!.n])).toEqual(was.fish.map((f) => (f.plate.power > most ? [f.plate.power, most] : [null, f.plate.power])));
    expect(was.hunter!.hp - was.hunter!.after).toBe(was.fish.reduce((n, f) => n + f.strike!.n, 0));
  });

  // It said "34 -> 0" of a shark that swims off with all its health (Pelagic's Act 1 hunts, 2026-12-22).
  it("one that will swim away is won with the health it has, and does not die", () => {
    const last = turns({ hunt: "a1-tiger", food: 20, health: 30 }, 9, none).at(-1)!;
    expect(last.now).toBeNull();
    expect(last.was.hunter).toMatchObject({ leaves: true, dies: false, hp: 30, after: 30 });
    expect(last.was.hunter!.own!.then).toBe(last.was.hunter!.own!.count!.of);
    expect([last.was.verdict, last.was.maren.after]).toEqual(["wins", last.was.maren.hp]);
  });

  it("the tail is up on the turns it hits, over each that strikes and nobody else", () => {
    const seen = turns({ hunt: "a1-thresher", floor: ["wreckfish", "wreckfish", "grouper"], health: 60 }, 4, (ids) => ids.slice(0, 2));
    expect(seen.map(({ was }) => was.hunter!.tail !== null)).toEqual([false, true, false, true]);
    for (const { was } of seen) {
      expect(was.hunter!.own!.wears).toBe(was.hunter!.tail === null ? 0 : 1);
      if (was.hunter!.tail !== null) expect(was.hunter!.tail.on).toEqual(was.fish.filter((f) => f.order.kind === "s").map((f) => f.id));
    }
  });

  it("with each four health taken from the Barracudinas one strike the page shows does not come", () => {
    const [{ was }] = turns({ hunt: "a1-barracudinas", floor: ["wreckfish", "grouper"] }, 1, all) as [Turn];
    const { own } = was.hunter!;
    expect(own!.then).toBeLessThan(own!.count!.n);
    expect(was.lanes.filter((l) => l.comes).length).toBeLessThanOrEqual(own!.then!);
  });

  it("the food her orders leave is what the Rattails wear, and what each of their strikes is stronger by", () => {
    const given: Given = { hunt: "a3-rattails", floor: FLOOR, food: 12, health: 60 };
    const [full, eaten] = [turns(given, 2, none).at(-1)!.was, turns(given, 2, (ids) => ids.slice(0, 1), { kind: "e" }).at(-1)!.was];
    for (const b of [full, eaten]) expect(b.hunter!.own!.will).toBe(b.hunter!.own!.wears);
    expect(eaten.hunter!.own!.wears).toBeLessThan(full.hunter!.own!.wears);
    const bare = (b: Board): readonly number[] => b.lanes.map((l) => l.amount - b.hunter!.own!.wears);
    expect(bare(eaten)).toEqual(bare(full));
  });

  it("an arm of the Brisinga's is down for each that is told to strike, and a strike comes with it", () => {
    const given: Given = { hunt: "a3-brisinga", floor: FLOOR, health: 80 };
    const [two, one, nobody] = [2, 1, 0].map((n) => turns(given, 2, (ids) => ids.slice(0, n)).at(-1)!.was) as [Board, Board, Board];
    expect([two, one, nobody].map((b) => b.hunter!.own!.wears)).toEqual([2, 1, 0]);
    expect([two, one, nobody].map((b) => b.lanes.filter((l) => l.comes).length - nobody.lanes.length)).toEqual([2, 1, 0]);
  });

  // Regressions (played, 2026-12-24): those that wait strike once a strike has reached Maren, with Stargazer. The plate counted them,
  // and told of six strikes more that never came.
  const withStargazer = (hunt: string, sent: number): Board => {
    const w = new Water({ hunt, floor: ["stargazer", ...FLOOR], health: 116 });
    const orders = w.s.followers.slice(1, 1 + sent).map((f) => ({ follower: f.id, kind: "s" as const }));
    return boardIn({ inner: w.state, draft: { orders, spend: [] }, spending: false })!;
  };
  it.each([[0, /^Each is a light strike/], [1, /^Now that is one strike more/], [2, /^Now that is 2 strikes more/]] as const)("the Brisinga has an arm down for each of the %i that are sent, and none for who strikes once its own have come", (sent, says) => {
    const b = withStargazer("a3-brisinga", sent);
    const sign = signOf(b)!;
    expect([b.hunter!.own!.wears, b.lanes.filter((l) => l.comes).length, sign.lit]).toEqual([sent, HUNTER_SPECS["a3-brisinga"]!.turns[1]!.length + sent, sent > 0]);
    expect(sign.now).toMatch(says);
  });
  it.each([[0, /^6 strike it now, and take 6 each\.$/], [1, /^6 strike it now: one takes 1 and 5 take 6 each\.$/], [2, /^6 strike it now: 2 take 2 each and 4 take 6 each\.$/]] as const)("the Daggertooth cuts each for as many as had struck it by then: %i sent, and the rest after them", (sent, says) => {
    expect(signOf(withStargazer("a2-first-teeth", sent))!.now).toMatch(says);
  });

  it("a strike at the Lizardfish is seen to be lost, and a guard's bite to land", () => {
    const given: Given = { hunt: "a3-lizardfish", floor: FLOOR, health: 80 };
    const struck = turns(given, 2, (ids) => ids.slice(0, 2)).at(-1)!.was;
    const sent = struck.fish.filter((f) => f.order.kind === "s");
    expect([sent.length, sent.every((f) => f.lost && f.strike === null), struck.hunter!.after]).toEqual([2, true, struck.hunter!.hp]);
    const kept = turns(given, 2, (ids) => ids.slice(0, 1), { kind: "g", guards: "h" }).at(-1)!.was;
    expect([kept.fish.some((f) => f.lost), kept.hunter!.after < kept.hunter!.hp]).toEqual([false, true]);
  });

  it("the Phantom Jelly's next arm hangs in sight until she inks, with a card in the hand too, and is down in the next turn if she does not", () => {
    const water = (): Water => new Water({ hunt: "a3-phantom", first: "set", floor: ["wreckfish"], hand: ["scraps", "nip"], health: 80 });
    const seen = (w: Water, x: Partial<PgState> = {}): readonly unknown[] => {
      const { wears, will, then } = boardIn({ inner: w.state, draft: NO_DRAFT, spending: false, ...x })!.hunter!.own!;
      return [wears, will, then];
    };
    const w = water();
    expect(seen(w)).toEqual([3, 4, 4]);
    w.ink("scraps:d");
    expect(seen(w)).toEqual([3, 3, null]);
    expect([seen(w.end()), seen(water().end())]).toEqual([[3, 4, 4], [4, 4, null]]);
  });

  it("a guard that will live through the Goosebeak's first strike is seen to cost it a breath, and the turn it goes up on comes nearer", () => {
    const given: Given = { hunt: "a3-goosebeak", floor: ["sperm-whale^20"], health: 80 };
    const [waits, holds] = [none, (ids: readonly number[]) => ids].map((who) => turns(given, 1, who, { kind: "g", guards: "h" })[0]!) as [Turn, Turn];
    expect([waits, holds].map(({ was, now }) => [was.hunter!.own!.wears, was.hunter!.own!.will, was.hunter!.own!.then, now!.hunter!.own!.wears])).toEqual([[6, 5, 5, 5], [6, 4, 4, 4]]);
    expect([waits, holds].map(({ was }) => was.hunter!.own!.now)).toEqual([7, 6].map((n) => `It goes up for air after turn ${n}, and you win.`));
    // With two breaths left it goes up on the turn a guard holds.
    const up = turns(given, 9, (ids) => ids, { kind: "g", guards: "h" }, 400).at(-1)!;
    expect([up.was.turn, up.was.hunter!.own!.count!.n, up.was.hunter!.own!.now, up.was.verdict, up.now]).toEqual([4, 2, "It goes up for air this turn, and you win.", "wins", null]);
  });

  it("the Goosebeak's last breath wins the hunt, with its health on it and hers lost to its last strikes", () => {
    const last = turns({ hunt: "a3-goosebeak", floor: ["wreckfish"], health: 80 }, 9, none, undefined, 400).at(-1)!;
    expect([last.was.turn, last.now]).toEqual([7, null]);
    expect(last.was.hunter).toMatchObject({ leaves: true, dies: false, after: last.was.hunter!.hp });
    expect(last.was.hunter!.own).toMatchObject({ wears: 1, will: 0, then: 0 });
    expect([last.was.verdict, last.was.maren.after < last.was.maren.hp]).toEqual(["wins", true]);
  });

  it("whom The One That Hasn't Eaten will sink is seen to go into its mouth, and its health is said with what that gives back", () => {
    const { was, now } = turns({ hunt: "a3-unfed", floor: ["krill", "goatfish", "sperm-whale"], health: 80 }, 1, (ids) => ids.slice(0, 2), { kind: "g", guards: "h" }, undefined, 30)[0]!;
    const fed = was.fish.filter((f) => f.feeds);
    expect(fed.length).toBeGreaterThan(0);
    expect(fed.map((f) => f.dies)).toEqual(fed.map(() => "hunt"));
    expect([was.hunter!.own!.will, was.hunter!.after > was.hunter!.hp]).toEqual([fed.length, true]);
    expect([now!.hunter!.own!.wears, now!.hunter!.hp]).toEqual([fed.length, was.hunter!.after]);
  });

  it("a hit on the Hairy Crab loses 2 at each Waver's claw, and one that comes to nothing is seen to go all the same", () => {
    const { was, now } = turns({ hunt: "a3-wavers", floor: ["sperm-whale", "grouper", "grouper", "grouper", "grouper", "grouper"], health: 80 }, 1, all)[0]!;
    const { count, wears } = was.hunter!.own!;
    const each = count!.n / wears;
    const on = was.fish.filter((f) => f.strike?.at === "h");
    expect([wears, each, on.length > 1, on.some((f) => f.strike!.n === 0), on.some((f) => f.strike!.n > 0)]).toEqual([was.kin.length, 2, true, true, true]);
    for (const f of on) {
      const left = leftPast(f.cut!, f.strike!.n, each, wears);
      expect([f.cut, left.at(-1)]).toEqual([f.plate.power, f.strike!.n]);
      expect([f.cut!, ...left].slice(0, -1).map((n, i) => n - left[i]!).every((n) => n > 0 && n <= each)).toBe(true);
    }
    expect(now!.hunter!.hp).toBe(was.hunter!.after);
  });

  // Regression (the page of Act 3's hunts, 2026-12-23): the plan that curls it up never said so, since the rule's own count begins with her next turn.
  it("the strike that hurts the Giant Isopod is said to curl it up, and in the next turn a strike comes to nothing on it", () => {
    const [first, next] = turns({ hunt: "a3-first-shells", floor: ["grouper", "grouper", "grouper", "grouper"], health: 80 }, 2, all) as [Turn, Turn];
    expect(first.was.hunter!.own).toMatchObject({ wears: 0, will: 1 });
    expect(first.was.hunter!.own!.now).toMatch(/curls it up/);
    const on = next.was.fish.filter((f) => f.strike?.at === "h");
    expect([next.was.hunter!.own!.wears, on.length > 0, on.map((f) => [f.cut, f.strike!.n])]).toEqual([1, true, on.map((f) => [f.plate.power, 0])]);
    expect(next.was.hunter!.after).toBe(next.was.hunter!.hp);
    expect(turns({ hunt: "a3-first-shells", floor: ["grouper"], health: 80 }, 1, none)[0]!.was.hunter!.own).toMatchObject({ wears: 0, will: 0 });
  });

  it("whoever strikes too weakly is seen to pass under Long Legs, and the others get up to it, Shoal and all", () => {
    const { was } = turns({ hunt: "a3-spider", floor: ["sperm-whale", "wreckfish", "krill", "grouper", "goatfish"], health: 80 }, 1, all)[0]!;
    const free = was.fish.filter((f) => !was.kin.some((k) => k.holds?.fish === f.id));
    const need = Number(/strike of (\d+) now/.exec(was.hunter!.own!.now!)![1]);
    const throws = (f: (typeof free)[number]): number => f.parts.reduce((n, x) => n + x.n, 0);
    expect(free.map((f) => [f.lost, f.strike === null])).toEqual(free.map((f) => [throws(f) < need, throws(f) < need]));
    expect([new Set(free.map((f) => f.lost)).size, free.some((f) => !f.lost && f.plate.power < need)]).toEqual([2, true]);
  });

  it("the Frozen Squid's hooks are on each guard that lives, and still on it, tapped, all through the next turn", () => {
    let turn = 0;
    const [first, next] = turns({ hunt: "a3-first-frozen", floor: ["sperm-whale", "krill"], health: 80 }, 2, (ids) => ids.slice(0, turn++ === 0 ? 1 : 0), { kind: "g", guards: "h2" }) as [Turn, Turn];
    const whale = first.was.fish[0]!.id;
    expect([first.was.hunter!.tail?.by, heldBy(first.was)]).toEqual(["hooks", [whale]]);
    expect([next.was.fish.find((f) => f.id === whale)!.tapped, heldBy(next.was)]).toEqual([true, [whale]]);
    expect(heldBy(next.now!)).toEqual([]);
  });

  it("whom the Hagfish Knot will slime says the power it will be left with, has it the turn after, and is clean once it has eaten", () => {
    const [struck, eats] = turns({ hunt: "a3-first-slime", floor: ["sperm-whale"], food: 12, health: 80 }, 2, all, [{ kind: "s" }, { kind: "e" }], 400) as [Turn, Turn];
    const was = struck.was.fish[0]!;
    expect(was.slimes).toBe(Math.ceil(was.plate.power / 2));
    expect(struck.now!.fish[0]).toMatchObject({ slimes: null, view: { slimed: true }, plate: { power: was.slimes } });
    expect([eats.was.fish[0]!.ate > 0, eats.now!.fish[0]!.view.slimed]).toEqual([true, false]);
  });

  it("the Sponge has no eyes for a light, and nobody else is without", () => {
    const { was } = turns({ hunt: "a3-carrier", floor: FLOOR, health: 80 }, 1, none)[0]!;
    expect(was.kin.map((k) => k.blind)).toEqual(was.kin.map((k) => k.name === "Sponge"));
    expect(was.kin.some((k) => k.blind)).toBe(true);
  });

  it("a Waver strikes every turn, says what it will be once it has, and is that", () => {
    let seen = 0;
    for (const { was, now } of turns({ hunt: "a3-wavers", floor: FLOOR, health: 80 }, 4, none)) for (const k of was.kin) if (was.turn > 1 && now !== null) {
      seen++;
      expect([k.does, k.then?.power]).toEqual(["strike", k.plate.power + 1]);
      expect(now.kin.find((x) => x.uid === k.uid)!.plate).toMatchObject({ power: k.then!.power, toughness: k.then!.toughness });
    }
    expect(seen).toBeGreaterThan(1);
  });

  it("each boss says from its first turn what turns its fight, until that has", () => {
    for (const hunt of ["boss-1", "boss-2", "boss-2b", "boss-3", "boss-3b", "boss-3c"]) {
      const { was, now } = turns({ hunt, floor: FLOOR, food: hunt === "boss-3b" ? 20 : 0, ...(hunt === "boss-3c" ? { deck: DEEP } : {}) }, 1, none)[0]!;
      // Mother Holdfast has five arms round her at the end of turn 3 where nobody guards.
      for (const b of hunt === "boss-2b" ? [was] : [was, now!]) expect([b.hunter!.own!.later?.length ?? 0, b.hunter!.own!.turned, b.hunter!.own!.turns], hunt).toEqual([expect.toSatisfy((n: number) => n > 20), false, false]);
    }
  });

  it("Broadbill's sword is marked in the guard that lives through it, with the power it gets, and stands in it after", () => {
    const given: Given = { hunt: "boss-1", floor: ["squat-lobster^12", "krill"] };
    const [, broken, after] = turns(given, 3, (ids) => ids.slice(0, 1), { kind: "g", guards: "h" });
    const { was, now } = broken!;
    const keeps = was.fish[0]!;
    if (was.hunter!.fate?.word !== "sword" || now!.hunter!.fate?.word !== "sword") throw new Error("no sword");
    expect([was.lanes.map((l) => l.flags.includes("sword")), was.hunter!.fate.holder, was.hunter!.own!.turns]).toEqual([[true, false], null, true]);
    expect(was.hunter!.fate.gives).toEqual({ who: keeps.fig, n: keeps.then!.power - keeps.plate.power });
    expect(now!.hunter!.fate).toEqual({ word: "sword", holder: keeps.fig, gives: null });
    expect(now!.fish.find((f) => f.id === keeps.id)!.plate).toMatchObject(keeps.then!);
    // He has none now, and strikes three times.
    expect([now!.lanes.map((l) => l.flags.includes("sword")), now!.hunter!.own!.turned, after!.was.hunter!.own!.later]).toEqual([[false, false, false], true, null]);
  });

  it("whoever strikes Auntie Glim is in her mouth the turn after, and all are out again in the turn her light is said to go out", () => {
    let turn = 0;
    const glim = HUNTER_SPECS["boss-2"]!.own!;
    if (glim.word !== "mouth") throw new Error("no mouth");
    // Two strike first, and leave her light a little; the third puts it out. How much is to go the page says itself, as
    // her health and her light's are by the difficulty.
    const glims = { hunt: "boss-2", floor: ["grouper^2", "rockfish^1", "squat-lobster^5"] };
    const toGo = turns({ ...glims, health: glim.at }, 1, none)[0]!.was.hunter!.own!.count!.n;
    const [went, , out] = ((t) => [t[0]!, t[1]!, t.at(-1)!])(turns({ ...glims, health: glim.at - toGo + 8 }, 2, (ids) => (turn++ === 0 ? ids.slice(0, 2) : ids.slice(0, 1))));
    const mouth = (b: Board) => (b.hunter!.fate?.word === "mouth" ? b.hunter!.fate : null)!;
    const sent = went.was.fish.filter((f) => f.order.kind === "s");
    expect([mouth(went.was).enters, mouth(went.was).opens, sent.map((f) => f.goes)]).toEqual([sent.map((f) => f.id), false, ["in", "in"]]);
    // Whisk is in there from the first turn on, till the fight is won.
    expect(mouth(out.was).inside.filter((x) => !x.stays).map((x) => [x.art, x.body.power])).toEqual(sent.map((f) => [f.art, f.plate.power]));
    expect(out.was.hunter!.own!.count!.n).toBe(went.was.hunter!.own!.then);
    expect([mouth(out.was).opens, out.was.hunter!.own!.turns, out.was.hunter!.own!.will]).toEqual([true, true, 0]);
    // Whoever the plan has back stands on her floor, and nobody is held any more.
    expect([mouth(out.now!).inside.filter((x) => !x.stays), out.now!.hunter!.own!.turned, out.now!.comes]).toEqual([[], true, []]);
    expect(out.now!.fish.map((f) => f.name)).toEqual(expect.arrayContaining(out.was.ghosts.filter((x) => !x.goes).map((x) => x.name)));
    expect(out.was.ghosts.length).toBeGreaterThan(0);
  });

  it("each arm of Mother Holdfast's that will hold on is round Maren the turn after; with five she lets go of Whisk, and from then on she squeezes every turn", () => {
    const held = (b: Board) => (b.hunter!.fate?.word === "clasp" ? b.hunter!.fate : null)!;
    const seen = turns({ hunt: "boss-2b", floor: ["krill"] }, 6, none, { kind: "s" }, 400);
    let last = 0;
    for (const { was, now } of seen) {
      const [then, next] = [held(was), held(now!)];
      expect([next.arms, now!.maren.hp]).toEqual([then.soon, was.maren.after]);
      // Everyone strikes one harder for each arm that is round her, hers and Maren's own.
      expect(then.harder).toBe(then.arms);
      expect([next.turned, next.has === null, next.of]).toEqual(then.turned || was.hunter!.own!.turns ? [true, true, 8] : [false, false, 5]);
      if (!then.turned) continue;
      const squeeze = was.lanes.filter((l) => l.flags.includes("squeeze"));
      expect(squeeze.map((l) => l.reaches > last)).toEqual([true]);
      last = squeeze[0]!.reaches;
    }
    const turned = seen.find(({ was }) => was.hunter!.own!.turns)!;
    expect([held(turned.was).soon >= 5, turned.now!.fish.filter((f) => f.name === held(turned.was).has!.name).length]).toEqual([true, 1]);
  });

  it("Carmine's smallest is marked and gone the turn after, on either side; and one he eats stops nothing it was told to", () => {
    // Regression (the bosses, 2026-12-22): a guard he had eaten by then still stopped the strike on the page.
    const eaten = (b: Board): readonly string[] => [...b.fish, ...b.kin].filter((x) => x.eaten !== null).map((x) => x.fig);
    const sides = new Set<string>();
    for (const sends of [all, none]) for (const { was, now } of turns({ hunt: "boss-3", floor: ["krill", "grouper^2", "rockfish^1"], health: 200 }, 4, sends, { kind: "g", guards: "h" }, 400)) {
      const fate = was.hunter!.fate?.word === "smallest" ? was.hunter!.fate : null;
      expect(fate!.meals.map((x) => x.who)).toEqual(eaten(was));
      const left = new Set([...now!.fish, ...now!.kin].map((x) => x.fig));
      for (const x of fate!.meals) {
        sides.add(x.hers ? "hers" : "his");
        expect(left.has(x.who)).toBe(false);
      }
      expect(now!.maren.hp).toBe(was.maren.after);
      // With nobody else in front of it, that strike comes on whole.
      const alone = was.fish.filter((f) => f.order.kind === "g");
      if (alone.length === 1 && alone[0]!.eaten !== null) expect(was.lanes.filter((l) => l.ref === "h").map((l) => l.lands)).toEqual(was.lanes.filter((l) => l.ref === "h").map((l) => l.amount));
    }
    expect([...sides].sort()).toEqual(["hers", "his"]);
  });

  it("what Carmine is shown to take of the whale is gone the turn after and in his strikes for good; what hers eat first he has not", () => {
    for (const [floor, his] of [[["grouper^9"], 6], [["grouper^9", "rockfish^9", "goatfish^9", "moray^9"], 0]] as const)
      for (const { was, now } of turns({ hunt: "boss-3b", floor, food: 40, health: 200 }, 3, all, { kind: "e" }, 400)) {
        expect([was.hunter!.fate, was.hunter!.ate, now!.food.now]).toEqual([{ word: "whale", wants: 8 }, his, was.food.after]);
        expect([was.hunter!.eats!.gives, now!.hunter!.grown.now - was.hunter!.grown.now]).toEqual([his / 2, his / 2]);
      }
  });

  it("what Carmine's ink is shown to take of her draw pile is gone the turn after, and what it is shown to leave she draws", () => {
    const cleared = new Set<number>();
    for (const floor of [["krill"], ["sperm-whale^25"], ["sperm-whale^50", "sperm-whale^50"]]) {
      // The table is set in the middle of a turn, so what lies under his ink in the first is no card of it.
      const [first, ...rest] = turns({ hunt: "boss-3c", floor, deck: DEEP, health: 900 }, 4, all, { kind: "s" }, 400);
      const gone = first!.fall!.inked.map((c) => c.card);
      for (const { was, fall } of rest) {
        const fate = was.hunter!.fate;
        if (fate?.word !== "inks") throw new Error("no ink");
        const [left, lost] = [fate.lie.filter((c) => c.lacks === 0), fate.lie.filter((c) => c.lacks > 0)];
        gone.push(...lost.map((c) => c.card));
        cleared.add(left.length);
        expect([fate.lie.length, fall!.inked.map((c) => c.card), left.filter((c) => !fall!.hand.some((h) => h.card === c.card))]).toEqual([2, gone, []]);
      }
    }
    expect([...cleared].sort()).toEqual([0, 1, 2]);
  });

  it("while she is still asked for her stones no card of hers is seen to come clear of Carmine's ink", () => {
    // Regression (2026-12-24): with no plan yet both stood there clear, and the ink fell over them once she had chosen.
    const water = new Water({ hunt: "boss-3c", deck: DEEP }).end();
    water.s.stones = { n: 1, colours: null };
    const { fate } = boardIn({ inner: water.state, draft: NO_DRAFT, spending: false })!.hunter!;
    expect(fate).toMatchObject({ word: "inks", lie: [{ lacks: 30, under: 1 }, { lacks: 60, under: 1 }] });
  });

  it("Carmine rises with the health his second bar said, his pack in him and none of it left", () => {
    const { was, now } = turns({ hunt: "boss-3", floor: ["grouper^5", "wreckfish", "rockfish^3", "goatfish"], health: 1 }, 1, all)[0]!;
    const second = was.hunter!.view!.second!;
    expect([was.hunter!.own!.turns, was.kin.length, second.now]).toEqual([true, 2, second.health + 2 * second.each]);
    expect([now!.hunter!.max, now!.hunter!.view!.second, now!.kin.length, now!.hunter!.hp]).toEqual([second.now, null, 0, was.hunter!.after]);
    expect(now!.hunter!.own!).toMatchObject({ turned: true, later: null });
  });
});

// The owner, 2026-12-23: "an icon with numbers is all you need"; and of its faults, "a number that is not what then happens".
describe("the sign of a hunter's own rule", () => {
  /** What stands on it, as words. */
  const text = (parts: readonly Part[]): string => parts.map((x) => `${typeof x.mark === "string" ? x.mark : "picture"} ${x.then ?? x.n ?? ""}`.trim()).join(", ");
  /** These count on from turn to turn, so what one turn promises is what the next one says. */
  const GOES_ON = ["fewer", "ring", "ribbons", "breath", "tall", "leaves", "lights", "wards"];

  it.each(FIGHTS.map((f) => f.key))("%s: it is there or in the beads, a boss's is neither, and what it promises is what comes", (hunt) => {
    const word = HUNTER_SPECS[hunt]!.own?.word;
    for (const sends of [all, none]) for (const { was, now } of turns({ hunt, floor: FLOOR, food: 4, health: 60 }, 4, sends)) {
      const [sign, h] = [signOf(was), was.hunter!];
      const marked = [...beadsOf(h, was.turn).values()];
      if (word === undefined || h.boss) expect([sign, marked]).toEqual([null, []]);
      else if (!["told", "sleeps", "tires"].includes(word)) expect(sign).not.toBeNull();
      else if (sign === null && word !== "sleeps") expect(marked.length).toBeGreaterThan(0);
      // What its strikes are said to grow by is what they have grown by in the next turn.
      if (now !== null && now.hunter?.uid === h.uid && h.own?.turns !== true) expect([was.turn, h.grown.then]).toEqual([was.turn, now.hunter.grown.now]);
      if (sign === null) continue;
      // Two sentences at the most for whoever points at it: the rule as it is said, and what it comes to.
      expect(`${h.own!.says} ${sign.now ?? ""}`.match(/[.!?](?= |$)/g)!.length).toBeLessThanOrEqual(2);
      for (const part of [...sign.left, ...sign.right]) expect(`${part.n} ${part.then}`).not.toMatch(/NaN|null|-|Infinity/);
      const next = now === null ? null : signOf(now);
      if (next !== null && GOES_ON.includes(word!)) {
        const bare = (parts: readonly Part[]): string => text(parts.map((x) => ({ ...x, then: undefined })));
        expect([was.turn, text([...sign.left, ...sign.right])]).toEqual([was.turn, bare([...next.left, ...next.right])]);
      }
    }
  });

  it("the Cookiecutters bite no more out of anybody than there is of it, and each of those they bite has a number of its own", () => {
    const { was } = turns({ hunt: "a2-cookies", floor: ["rockfish", "krill"], health: 90 }, 1, none)[0]!;
    expect(was.fish.map((f) => f.plate.toughness)).toEqual([2, 1]);
    expect(text(signOf(was)!.right)).toBe("biggest −2, −1");
  });

  it("the strike a lamp of the Dragonfish's is said to make is the one that comes, in its frenzy too", () => {
    // None of them has a colour.
    const HAND = ["scraps", "nip", "wreckfish", "rockfish"];
    const w = new Water({ hunt: "a2-first-lamp", floor: ["sperm-whale^9"], hand: HAND, health: 200 });
    for (let turn = 2; turn < 8; turn++) {
      w.es.run.hp = 80;
      // Its frenzy begins on turn 6, and it is a strike of the turn after that is said.
      if (turn !== 2 && turn !== 6) {
        w.end();
        continue;
      }
      w.ink(...HAND.slice(0, mechOf(engine.observe({ inner: w.state, draft: NO_DRAFT, spending: false }))!.fall.ink.takes).map((k) => `${k}:d`));
      const said = signOf(boardIn({ inner: w.state, draft: NO_DRAFT, spending: false })!)!;
      expect(said.lit).toBe(true);
      w.end();
      const lamp = boardIn({ inner: w.state, draft: NO_DRAFT, spending: false })!.lanes.filter((l) => l.flags.includes("lamp"));
      expect([turn, `strike ${lamp[0]?.amount}${lamp.length > 1 ? ` ×${lamp.length}` : ""}`]).toEqual([turn, text(said.right)]);
    }
  });
});

// The owner, 2026-12-23: that one has to learn what a sign means "is expected for new players".
describe("the first meeting with a hunter", () => {
  it("has its rule in words through turn 1, once on a device", () => {
    const met = (hunt: string): Store<Shape> => {
      const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
      store.setSettings({ speed: "instant" });
      store.loadFixture({ inner: new Water({ hunt, first: "dealt" }).state, draft: NO_DRAFT, spending: false });
      store.settleNow();
      return store;
    };
    const greets = (s: Store<Shape>, local = s.getSnapshot().model.local): boolean => boardOf({ ...s.getSnapshot().model, local })!.hunter!.greets;
    const first = met("a1-tiger");
    expect(greets(first)).toBe(true);
    first.press(`endTurn:${payloadText(NO_DRAFT)}`);
    first.settleNow();
    expect(greets(first)).toBe(false);
    const kept = slice.device!.read(JSON.parse(JSON.stringify(slice.device!.write(first.getSnapshot().model.local))), slice.init());
    expect([greets(met("a1-tiger"), kept), greets(met("a1-humpback"), kept)]).toEqual([false, true]);
  });
});
