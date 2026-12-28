// What the page draws of a hunter's own rule is what the turn does (the owner, 2026-12-21), for every hunter there is; and
// what was told wrong once. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/hunters.test.tsx

import { describe, expect, it } from "vitest";
import { HUNTER_SPECS } from "../../content/foes.ts";
import { FIGHTS } from "../../content/keys.ts";
import { fallView } from "../../mechanics/fall/observe.ts";
import { payloadText } from "../../mechanics/types.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { Given } from "../../test/helpers/water.ts";
import { Water } from "../../test/helpers/water.ts";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { signOf } from "../board/signs.ts";
import { engine } from "../engine.tsx";
import { inkKey } from "../play.ts";
import type { FallPayload, PgState } from "../shape.tsx";
import { DROP, KEY, mechOf } from "../shape.tsx";
import { outcomeOf } from "../turn.tsx";
import { BOTH, drawn, eventsOf, go, keysOf, modelOf, stateOf, storeOf, took, viewOf } from "./page.ts";

const boardIn = (s: PgState): Board => boardOf(modelOf(s))!;
const fallIn = (s: PgState) => mechOf(engine.observe(s))!.fall;
type Order = FallPayload["orders"][number];
/** `count` turns of a hunt: the page as she plans each, with all of hers who may sent to do this or none, the page after it with nobody told anything, and its strikes as it opens, her orders gone on into it. */
function turns(given: Given, count: number, as: Omit<Order, "follower"> | null, hp?: number): readonly { readonly was: Board; readonly now: Board | null; readonly opens: Board["lanes"] }[] {
  const { state } = new Water(given), out: { was: Board; now: Board | null; opens: Board["lanes"] }[] = [];
  let s = stateOf(hp === undefined ? state : { ...state, run: { ...state.run, hp, maxHp: hp } });
  while (out.length < count) {
    const { followers, hand, fall: food } = fallIn(s);
    const draft: FallPayload = { orders: as === null || (as.kind === "e" && food === 0) ? [] : followers.filter((f) => f.ready).map((f) => ({ follower: f.id, ...as })), spend: hand.map((c) => c.card as number).slice(0, Math.max(0, hand.length - 8)) };
    const planned = { ...s, draft, spending: draft.spend.length > 0 }, was = boardIn({ ...s, draft });
    const next = go(planned, `endTurn:${payloadText(draft)}`), goesOn = engine.observe(next).screen.view === "encounter";
    s = { ...next, draft: { orders: [], spend: [] } };
    out.push({ was, now: goesOn ? boardIn(s) : null, opens: goesOn ? boardIn(next).lanes : [] });
    if (!goesOn) break;
  }
  return out;
}

describe("every hunter", () => {
  it("does what its number, its sign and its marks on her fish say it will", () => {
    const met = new Set<string>();
    for (const { key: hunt } of FIGHTS) for (const as of [{ kind: "s" }, { kind: "e" }, null] as const)
      for (const { was, now, opens } of [...turns({ hunt, first: "dealt", health: 60 }, 1, as), ...turns({ hunt, floor: ["grouper", "wreckfish", "rockfish", "goatfish", "krill"], food: 4, health: 60 }, 3, as)]) {
        const h = was.hunter!, at = `${hunt}, turn ${was.turn}, ${as === null ? "nobody" : "all"} sent${as?.kind === "e" ? " to eat" : ""}`;
        // A sign is no number gone wrong.
        const sign = signOf(was), word = HUNTER_SPECS[hunt]!.own?.word;
        // The owner, 2026-12-23: "an icon with numbers is all you need". A boss's rule stands in words.
        if (word !== undefined && !h.boss && !["told", "sleeps", "tires"].includes(word)) expect(sign, at).not.toBeNull();
        for (const x of sign === null ? [] : [...sign.left, ...sign.right]) expect(`${x.n} ${x.then}`, at).not.toMatch(/NaN|-|Infinity/);
        if (now === null) continue;
        expect(now.maren.hp, at).toBe(was.maren.after);
        expect(now.floor.now, at).toBe(was.floor.next);
        // Regression (a player by hand, 2026-12-27): 3 food was foretold and 5 lay there, for one that sank from its Sting as the turn began left 2.
        expect([at, now.food.now]).toEqual([at, was.food.after + was.bait.comes]);
        // Regressions: a first turn on which nothing struck, and nothing said how hard the second would be (a stranger, 2026-12-24); Carmine's
        // next strikes, told as if nobody of hers would go on eating, came for 4 less each (a player, 2026-12-28).
        expect(opens.map((x) => [x.ref, x.amount]), `${at}: the next strikes`).toEqual(was.next.map((x) => [x.ref, x.amount]));
        // One that has no end, or counts the turns or this turn's own strikes, is not the plan's to change.
        const own = h.own, counts = own?.count;
        if (own != null && counts != null && counts.of !== null && ["strikes", "food", "places", "hits", "toughness"].includes(counts.what)) expect([at, own.will, met.add("will").size > 0]).toEqual([at, now.hunter?.own?.wears, true]);
        if (now.hunter?.uid === h.uid && own?.turns !== true) expect([at, h.grown.then]).toEqual([at, now.hunter.grown.now]);
        // Who is marked to go is gone, by whichever mouth, and everyone else is there.
        const there = new Set(now.fish.map((f) => f.id));
        for (const f of was.fish) {
          const goes = f.dies !== null || f.goes !== null || f.eaten !== null || f.crowded || f.stings?.sinks === true;
          expect([at, f.name, there.has(f.id)]).toEqual([at, f.name, !goes]);
          if (goes) met.add(f.goes ?? "dies");
          // Its numbers after the turn, less what its Sting and the slime will take, which it is told apart.
          const then = f.then ?? f.plate, is = now.fish.find((x) => x.id === f.id)?.plate;
          if (is !== undefined) expect([at, f.name, is.power, is.toughness]).toEqual([at, f.name, then.power, then.toughness - (f.stings?.n ?? 0)]);
        }
      }
    expect([...met].sort()).toEqual(expect.arrayContaining(["dies", "in", "over", "will"]));
  });
});

describe("what a hunter was told to do and did not", () => {
  it("a guard that Carmine has eaten by then stops nothing (2026-12-22)", () => {
    const w = new Water({ hunt: "boss-3", floor: ["krill", "grouper^2"], health: 200 });
    const s = go(stateOf(w), KEY.order(w.follower("krill").id, { kind: "g", guards: "h" })), b = boardIn(s);
    expect(b.fish.find((f) => f.name === "Krill")!.eaten).not.toBeNull();
    const strike = b.lanes.find((l) => l.ref === "h")!;
    expect([strike.comes, strike.lands]).toEqual([true, strike.amount]);
    expect(go(s, engine.observe(s).turn!.end.key).inner.run.hp).toBe(b.maren.after);
  });

  it("one that will swim away is won with the health it has, and does not die (2026-12-22)", () => {
    const last = turns({ hunt: "a1-tiger", food: 20, health: 30 }, 9, null).at(-1)!;
    expect(last.now).toBeNull();
    expect(last.was.hunter).toMatchObject({ leaves: true, dies: false, hp: 30, after: 30 });
    expect(last.was.verdict).toBe("wins");
  });

  it("on a turn that kills her every strike is told, those behind the one she dies of too (Carmine risen, 2026-12-23)", () => {
    const w = new Water({ hunt: "boss-3", floor: ["grouper^9"] });
    const lanes = (hp: number) => {
      w.state.run.hp = hp;
      const o = outcomeOf(w.state, { orders: [], spend: [] })!;
      return [o.after.hp > 0, o.strikes.map((x) => [x.ref, x.comes, x.lands, x.reaches])] as const;
    };
    const [lives, whole] = lanes(60);
    expect([lives, whole.length > 1]).toEqual([true, true]);
    expect(lanes(1)).toEqual([false, whole]);
  });

  it("while she is still asked for her stones no card of hers is seen to come clear of Carmine's ink (2026-12-24)", () => {
    const water = new Water({ hunt: "boss-3c", deck: Array<string>(40).fill("krill") }).end();
    water.s.stones = { n: 1, colours: null };
    const { fate } = boardIn(stateOf(water)).hunter!;
    if (fate?.word !== "inks") throw new Error("no ink");
    expect(fate.lie.length).toBeGreaterThan(0);
    for (const c of fate.lie) expect(c.lacks).toBeGreaterThan(0);
  });

  it("the strike that hurts the Giant Isopod is said to curl it up, and it is curled up the turn after (2026-12-23)", () => {
    const [first] = turns({ hunt: "a3-first-shells", floor: ["grouper", "grouper"], health: 80 }, 1, { kind: "s" });
    expect([first!.was.hunter!.own!.will, first!.now!.hunter!.own!.wears]).toEqual([1, 1]);
  });

  // Played, 2026-12-24: those that wait strike once a strike has reached Maren, with Stargazer. The sign counted them, and told of six strikes more that never came.
  it("the Brisinga has a strike more for each that was sent, and none for who strikes after its own have come", () => {
    const w = new Water({ hunt: "a3-brisinga", floor: ["stargazer", "grouper", "krill", "rockfish"], health: 116 });
    const [none, one] = [stateOf(w), go(stateOf(w), KEY.order(w.follower("grouper").id, { kind: "s" }))].map(boardIn) as [Board, Board], comes = (b: Board) => b.lanes.filter((l) => l.comes).length;
    expect([none.hunter!.own!.wears, one.hunter!.own!.wears, comes(one) - comes(none)]).toEqual([0, 1, 1]);
  });

  // "37 x2" was read as 74 and dealt 70.
  it("one that strikes twice, the first the harder, says each for itself: they come to what the hunter loses (a stranger, 2026-12-23)", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper^5"], keepsakes: ["rent-book", "bill-chip"] }), s = go(stateOf(w), KEY.order(w.follower("grouper").id, { kind: "s" })), { fish: [f], hunter } = boardIn(s);
    expect([f!.blows.length, f!.blows[0]! > f!.blows[1]!, f!.blows[0]! + f!.blows[1]!]).toEqual([2, true, hunter!.hp - hunter!.after]);
    // On its sign too, where "+12 ×2" stood for one of 12 more and one of 6 (a player on a phone, 2026-12-28).
    const page = drawn(storeOf(s)), says = (at: string): string => page.slice(page.indexOf(at)).replace(/^[^>]*>/, "").replace(/<svg.*?<\/svg>|<[^>]*>/gs, " ").trim().split(/\s+/)[0]!;
    expect([says('data-adds="'), says('data-strikes="')]).toEqual(f!.blows.map((n) => `+${n - f!.view.now.power}`));
  });

  // Rent Book has her biggest strike once more: "1/4 ×2" stood on a Brittle Star that struck once, for the Goatfish that ate first was the biggest by then.
  it("one is marked to strike as often as it does, also where another has eaten and is her biggest by then (a player on a phone, 2026-12-28)", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["brittle-star", "goatfish"], keepsakes: ["rent-book"], food: 6 }), [star, goat] = ["brittle-star", "goatfish"].map((k) => w.follower(k).id) as [number, number];
    const alone = go(stateOf(w), KEY.order(star, { kind: "s" })), after = go(alone, KEY.order(goat, { kind: "e" }));
    for (const s of [alone, after]) {
      const b = boardIn(s), f = b.fish.find((x) => x.id === star)!;
      expect([f.times, f.times * f.view.now.power]).toEqual([f.blows.length, b.hunter!.hp - b.hunter!.after]);
      expect(drawn(storeOf(s)).includes("data-strikes="), `${f.times}`).toBe(f.times > 1);
    }
    expect(boardIn(alone).fish.find((x) => x.id === star)!.times).toBeGreaterThan(boardIn(after).fish.find((x) => x.id === star)!.times);
  });

  // The light took the strike Bosun stood against, and he hung on before nothing: "I thought it was broken".
  it("a guard whose strike the held light would take goes home, and the others stay (a stranger, 2026-12-23)", () => {
    const w = new Water({ hunt: "a1-shark", floor: ["grouper^2", "wreckfish"], hand: ["source-glow"], kin: ["kin-squid-1"] }), [one, two] = ["grouper", "wreckfish"].map((k) => w.follower(k).id) as [number, number];
    const kins = boardIn(stateOf(w)).lanes.find((l) => typeof l.ref === "number")!.ref, s = go(stateOf(w), KEY.order(one, { kind: "g", guards: kins }), KEY.order(two, { kind: "g", guards: "h" }));
    expect(boardOf(modelOf(s), { t: "key", key: inkKey([{ card: fallIn(s).hand[0]!.card }]) })!.fish.map((f) => f.order.kind)).toEqual(["w", "g"]);
  });

  it("the Fire Body breaks on the page as in the game: its new half has the health it has there (by finger, 2026-12-24)", () => {
    const fresh = new Water({ hunt: "boss-2d" }), mark = fallView(fresh.es, fresh.s).hunter!.own!.at!;
    const w = new Water({ hunt: "boss-2d", floor: ["sperm-whale"] });
    (w.es.enc.enemies[0]! as { hp: number }).hp = mark + 8;
    const before = go(stateOf(w), KEY.order(w.follower("sperm-whale").id, { kind: "s" }));
    expect(boardIn(before).hunter).toMatchObject({ after: mark - 1, splits: mark - 1 });
    const r = took(before, engine.observe(before).turn!.end.key), events = eventsOf(engine.shown(r.log, engine.observe(before), engine.observe(r.state)));
    expect(events.some((e) => e.e === "arrived")).toBe(true);
    expect(engine.differ(events.reduce((v, e) => engine.fold(v, e), engine.present(before)), engine.present(r.state))).toBeNull();
  });
});

// Regression (a stranger, 2026-12-23): under YOU WIN they pressed at once and lost 24 health to Gloves, who fell only after his strikes.
describe("YOU WIN", () => {
  const priced = (kind: "g" | "s") => {
    const w = new Water({ hunt: "boss-1b", floor: ["rockfish", "wreckfish"], health: 2 });
    const [one, two] = ["rockfish", "wreckfish"].map((k) => w.follower(k).id) as [number, number];
    const s = go(stateOf(w), ...(kind === "g" ? [KEY.order(one, { kind, guards: "h" })] : [KEY.order(one, { kind }), KEY.order(two, { kind })]));
    return { b: boardIn(s), pages: BOTH.map((box) => drawn(storeOf(s), box)).map((html) => [html.includes('data-verdict="wins"'), /data-price="(\d+)"/.exec(html)?.[1] ?? null]) };
  };
  it("says what the turn costs where he strikes before he falls, and nothing where a strike of hers ends it before", () => {
    const { b, pages } = priced("g");
    expect(b.maren.after).toBeLessThan(b.maren.hp);
    expect(pages).toEqual(BOTH.map(() => [true, String(b.maren.hp - b.maren.after)]));
    expect(priced("s").pages).toEqual(BOTH.map(() => [true, null]));
  });
});

describe("what a turn's sum is made of is on the page", () => {
  it("the food each strike will drop, a kin's as the hunter's (the lead, 2026-12-24)", () => {
    const s = stateOf(new Water({ hunt: "a1-tiger", floor: ["wreckfish"], hand: ["chum"], kin: ["kin-squid-1", "kin-isopod-1"] }).cast("chum"));
    const b = boardIn(s), each = b.lanes.filter((l) => l.comes && l.reaches > 0), html = drawn(storeOf(s));
    expect(each.some((l) => l.foe !== b.hunter!.uid)).toBe(true);
    for (const l of each) expect(html).toContain(`data-bait="${b.bait.each * l.reaches}" data-bait-of="${l.ref}"`);
  });

  it("the cards a strike let through will bring, on its own arm, and so many come (the owner's page, 2026-12-28)", () => {
    const w = new Water({ hunt: "a2-blackfish", floor: ["rockfish"], hand: ["remora"], health: 300 });
    const alone = w.hand.length - 1;
    w.board("rockfish", "remora");
    const lanes = boardIn(stateOf(w)).lanes, html = drawn(storeOf(stateOf(w)));
    expect(lanes.map((l) => l.brings)).toEqual([1, 1]);
    for (const l of lanes) expect(html).toContain(`data-brings="1" data-brings-of="${l.ref}"`);
    const bare = new Water({ hunt: "a2-blackfish", floor: ["rockfish"], hand: [], health: 300 }).end();
    expect(w.end().hand.length - bare.hand.length - alone).toBe(2);
  });

  it("what a keepsake heals as her turn ends, less for each mana she spends (a stranger, 2026-12-24)", () => {
    const w = new Water({ hunt: "a1-tiger", hand: ["krill"], keepsakes: ["sailors-ledger"], mana: { any: 5 } });
    w.state.run.hp -= 30;
    const heals = () => Number(/data-heals="(\d+)"/.exec(drawn(storeOf(stateOf(w))))![1]), was = heals();
    w.cast("krill");
    expect(heals()).toBeLessThan(was);
  });

  // Regression (a player, 2026-12-28): "the page promised 137 to 83. He stands at 25." A guard that sank joined again as the turn began, and had the shark strike.
  it("what the hunter loses as her next turn starts, to one that joins then, a card drawn before that strike or not", () => {
    for (const more of [[], ["pink-sail"]]) {
      const w = new Water({ hunt: "a1-shark", floor: ["moray", "sixgill-shark", "grouper", "rockfish"], keepsakes: ["bit-of-amber", ...more], health: 80 });
      const s = go(stateOf(w), KEY.order(w.follower("moray").id, { kind: "g", guards: "h" })), was = boardIn(s), now = boardIn(go(s, KEY.endTurn(s.draft!)));
      expect(was.hunter!.after).toBeLessThan(was.hunter!.hp);
      expect(now.hunter!.hp).toBe(was.hunter!.after);
    }
  });
});

// The lead, 2026-12-24, of a stranger ("The ink picks which strike Glow halves. It took the 14, which one guard stops anyway"): "She aims the light."
describe("a Dazzle on a hunter that strikes three times", () => {
  const lit = ((): PgState => {
    const s = stateOf(new Water({ hunt: "boss-1b", floor: ["grouper^3", "rockfish"], hand: ["nip", "krill", "jet-away"], food: 6 }).end());
    return go(s, inkKey([{ card: fallIn(s).hand.find((c) => c.name === "Nip")!.card, colour: "glow" }]));
  })();
  const turnOf = (s: PgState) => engine.observe(s).turn!;
  const strikes = (s: PgState) => turnOf(s).outcome!.strikes.filter((x) => typeof x.ref === "string");
  const on = (s: PgState) => strikes(s).filter((x) => x.lit).map((x) => x.ref);
  const [first, ...others] = strikes(lit).map((x) => x.ref);
  const guard = KEY.order(fallIn(lit).followers[0]!.id, { kind: "g", guards: first! });

  // Regression (a stranger, 2026-12-24): she guarded the halved strike with one that lives through the half, and the half jumped to another.
  it("lies where it saves her the most, stays there as a guard comes, and stays where she has put it", () => {
    expect([on(lit), on(go(lit, guard))]).toEqual([[first], [first]]);
    const put = go(lit, guard, KEY.light([others[1]!]));
    expect([on(put), on(go(put, KEY.order(fallIn(lit).followers[0]!.id, { kind: "w" })))]).toEqual([[others[1]], [others[1]]]);
  });

  it("is moved to each other strike by a press, and what the page shows then is what the hunt does", () => {
    const { may } = turnOf(lit).lights, html = drawn(storeOf(lit));
    expect([...may].sort()).toEqual([...others].sort());
    for (const ref of may) {
      expect(html).toContain(`data-action-key="${KEY.light([ref])}"`);
      const put = go(lit, KEY.light([ref])), amount = (s: PgState) => strikes(s).find((x) => x.ref === ref)!.amount;
      expect([on(put), amount(put) < amount(lit)]).toEqual([[ref], true]);
      expect(go(put, turnOf(put).end.key).inner.run.hp).toBe(turnOf(put).outcome!.after.hp);
    }
  });

  // Regression (a player, 2026-12-28, three fights): the page showed it on another strike than it lay on, and no loss, for all of her turn.
  // The number had come up under a mouse that lay still; a finger that rested on one and left it the focus did the same.
  it("is shown elsewhere only while she looks there: by a mouse that moves on it or by the keys, not by a mouse that lay there nor by a finger's focus", async () => {
    const page = await mounted(viewOf(storeOf(lit)), { setTimeout, clearTimeout }), is = page.says(), at = ["data-drop", DROP.light(others[0]!)] as const, mouse = { pointerType: "mouse" };
    const shown = async (by: () => Promise<void>): Promise<boolean> => (await by(), page.says() !== is);
    const focus = (kind: "keys" | "touch") => async (): Promise<void> => (setInputKind(kind), await page.focus(...at));
    expect(await shown(focus("touch"))).toBe(false);
    await page.unfocus();
    expect(await shown(focus("keys"))).toBe(true);
    expect(await shown(page.unfocus)).toBe(false);
    expect(await shown(() => page.point(...at, mouse))).toBe(false);
    expect(await shown(() => page.move(...at, mouse))).toBe(true);
    expect(await shown(() => page.point("nowhere", "", mouse))).toBe(false);
  });

  // Regression (a stranger's run, 2026-12-24): the light lay on "a strike Jet Away had already made miss".
  it("neither lies on a strike that misses nor may be moved to it, and leaves it if she had put it there", () => {
    for (const s of [lit, go(lit, KEY.light([others[0]!]), KEY.light([first!]))]) {
      const jet = fallIn(s).hand.find((c) => c.name === "Jet Away")!.card, missed = go(s, keysOf(s).find((k) => k.startsWith(`play:${jet}`))!);
      expect(strikes(missed).find((x) => x.ref === first)!.amount).toBe(0);
      expect([...on(missed), ...turnOf(missed).lights.may].sort()).toEqual([...others].sort());
    }
  });
});
