// What the cage pays, told before the choice (mechanics/cage/pays.ts, client/pay.tsx). Regression (the first player,
// 2026-12-22): a cell pays its heads squared, and the page said so only on the reward, after every door was shut.
// And the cards he will choose from, one more than the fullest cell held (`cageOffer`, client/offer.tsx), told the same way.

import type { ReactNode } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../../packages/core/src/index.ts";
import { cloneState, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { numberWord } from "../../mechanics/cage/words.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import type { CageState, TrophyKey } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { counted, engine } from "../engine.tsx";
import client from "../index.tsx";
import { OfferFan, cellRow, cellsRow, shutInOf } from "../offer.tsx";
import { Mores, rungTip } from "../one-hand.tsx";
import { CageSlips, payTip } from "../pay.tsx";
import type { BeastObs, BeastState, CageView, PlayPreview } from "../shape.tsx";
import { shutOn } from "../fight.tsx";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { paidLine, rewardHeading } from "../views.tsx";

const DECK: readonly KindKey[] = [...Array.from({ length: 6 }, () => "surprise" as const), "put_up_bars", "put_up_bars", "put_up_bars", "hello"];

const start = (key: string, seed: number, trophies: readonly TrophyKey[] = [], deck: readonly KindKey[] = DECK): GameState =>
  encounterState(game, { caseId: pieceCaseId({ key }), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: trophies.map(trophyId), flags: [], hp: game.content.economy.maxHp }, seed);

// Each state's page is made once, and what each play would do from it, the most of the work, only where a test reads that:
// `seen` has it, and `tally` the counts alone (2026-12-23).
const pages = new WeakMap<GameState, BeastObs>(), counts = new WeakMap<GameState, BeastObs>();
const kept = (of: WeakMap<GameState, BeastObs>, s: GameState, make: (s: BeastState) => BeastObs): BeastObs => {
  const o = of.get(s) ?? make(s as unknown as BeastState);
  of.set(s, o);
  return o;
};
const seen = (s: GameState): BeastObs => kept(pages, s, engine.observe);
const tally = (s: GameState): BeastObs => pages.get(s) ?? kept(counts, s, counted);
const pays = (o: BeastObs): CageView["pays"] => o.turn!.cage.pays;
const after = (s: GameState, l: LegalAction): GameState => {
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`refused: ${l.key}`);
  return r.state;
};

/** Plays every card at the first thing it can, then holds the door where he may; each state he chose at. */
function played(s0: GameState): readonly GameState[] {
  const out = [s0];
  let s = s0;
  for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
    const o = tally(s);
    s = after({ ...s, run: { ...s.run, hp: s.run.maxHp } }, o.legal.find((l) => l.action.t === "play") ?? o.legal.find((l) => l.key === "endTurn:hold") ?? o.legal.find((l) => l.action.t === "endTurn") ?? o.legal[0]!);
    out.push(s);
  }
  return out;
}

const tag = (p: CageView["pays"], preview: PlayPreview | null = null): string => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(CageSlips, { cage: { pays: p }, preview, rect: { x: 0, y: 0, w: 300, h: 200 }, plate: null })));
};

describe("what the cage pays", () => {
  it("is on the cage before the first card: 1 for one thing, 4 for two shut together, 9 for three", () => {
    const p = pays(seen(start("moths", 1)));
    expect(p).toEqual({ at: 0, rungs: [1, 4, 9].map((n) => ({ least: n, most: n })), shut: [] });
    expect(tag(p).replace(/<title>[^<]*<\/title>/g, "").match(/>\d+</g)).toEqual([">1<", ">4<", ">9<"]);
    expect(tag(p)).not.toContain("data-lit");
    expect(payTip(p).line).toMatch(/^1 thing shut in it pays 1 .*, 2 together pay 4, 3 pay 9\. You get it when you win the fight\.$/);
  });

  it("is what the won fight then pays: the shut cells' tags, and the open cage's where it stands", () => {
    let won = 0;
    for (const trophies of [[], ["collector_shelf"]] as const)
      for (const room of ["moths", "chairs", "gym"])
        for (let seed = 1; seed <= 4; seed++) {
          const states = played(start(room, seed, trophies));
          const last = states.at(-1)!;
          const o = tally(last);
          if (o.paid === undefined) continue;
          const p = pays(tally(states.at(-2)!));
          const promised = p.shut.reduce((a, b) => a + b, 0) + (p.at === 0 ? 0 : p.rungs[p.at - 1]!.least);
          expect([room, seed, promised]).toEqual([room, seed, o.paid.pay]);
          won++;
        }
    expect(won).toBeGreaterThan(8);
  });

  it("rings, for a card held, the price the cage then comes to, and lights it once played", () => {
    let rang = 0;
    for (const s of played(start("moths", 2))) {
      if (s.screen.screen !== "encounter") continue;
      const o = seen(s);
      for (const l of o.legal.filter((x) => x.action.t === "play")) {
        const then = o.turn!.previews[l.key as string]!;
        const next = after(s, l);
        if (next.screen.screen === "encounter") expect(then.pays).toEqual(pays(tally(next)));
        if (then.pays.at <= pays(o).at) continue;
        rang++;
        expect(tag(pays(o), then)).toMatch(new RegExp(`data-rung="${then.pays.at}" data-preview=""`));
        expect(tag(then.pays)).toMatch(new RegExp(`data-rung="${then.pays.at}" data-lit=""`));
      }
    }
    expect(rang).toBeGreaterThan(0);
  });

  // Regression (a first-time player, 2026-12-22): the tag dashed the price of so many things as they stood before the
  // play, so Seeing Double, whose Special Guest counts for two, promised 1 and paid 4.
  it("rings the price the play itself makes of it: a Special Guest counts for two, one already in the cage too", () => {
    let guests = 0;
    for (const s of [3, 5, 7].flatMap((seed) => [...played(start("lockers", seed, [], [...DECK, "knitted", "knitted", "knitted", "knitted"]))])) {
      if (s.screen.screen !== "encounter") continue;
      const o = seen(s);
      const now = pays(o);
      for (const l of o.legal.filter((x) => x.action.t === "play")) {
        const then = o.turn!.previews[l.key as string]!;
        const price = then.pays.rungs[then.pays.at - 1];
        if (price === undefined) continue;
        const was = now.rungs[then.pays.at - 1]!;
        if (then.pays.at === now.at && was.least === price.least && was.most === price.most) continue;
        if (was.least !== price.least) guests++;
        expect(tag(now, then).replace(/<title>[^<]*<\/title>/g, "")).toMatch(new RegExp(`data-rung="${then.pays.at}" data-preview=""[^>]*><span[^>]*>${price.least}<`));
      }
    }
    expect(guests, "plays that make a guest of what is in the cage or runs in").toBeGreaterThan(2);
  });

  // The class of the regression above: whatever a card does to what the door will pay, the price ringed before the play is
  // the price lit after it. Every card of the pool and its better face, on each thing it can go to, with the cage empty,
  // with all but nothing left to frighten, and with one thing in it; and under the trophy that counts heads.
  it("rings before the play what it lights after it, for every card, on each thing it can go to", () => {
    const read = (markup: string, mark: string): string =>
      [...markup.replace(/<title>[^<]*<\/title>/g, "").matchAll(/<span data-rung="(\d+)"([^>]*)>(.*?)(?=<span data-rung|<\/div>)/g)].filter((x) => x[2]!.includes(mark)).map((x) => `${x[1]} pays ${x[3]!.replace(/<[^>]*>/g, "")}`).join();
    const wrong: string[] = [];
    let moved = 0;
    for (const trophies of [[], ["collector_shelf"]] as const)
      for (const kind of Object.keys(KINDS) as KindKey[])
        for (const upgraded of [false, true]) {
          const s0 = encounterState(game, { caseId: pieceCaseId({ key: "chairs" }), difficulty: "regular", soured: false, deck: [kind, "surprise", "put_up_bars"].map((k, i) => ({ card: kindId(k as KindKey), upgraded: upgraded && i === 0 })), relics: trophies.map(trophyId), flags: [], hp: 70 }, 3);
          const all = s0.screen.screen === "encounter" ? [...s0.screen.enc.piles.hand.map((x) => x.uid), ...s0.screen.enc.piles.unseen] : [];
          const mine = all.find((u) => s0.run.deck[u]!.card === kindId(kind) && s0.run.deck[u]!.tier === (upgraded ? 1 : 0))!;
          const scare = all.find((u) => u !== mine && s0.run.deck[u]!.card === kindId("surprise"))!;
          const holding = (s: GameState, hand: readonly number[], left: number | null): GameState => {
            const next = cloneState(s);
            if (next.screen.screen !== "encounter") return next;
            const { enc } = next.screen;
            enc.piles.hand = hand.map((uid) => ({ uid: uid as typeof mine, paired: false }));
            enc.piles.unseen = all.filter((u) => !hand.includes(u as unknown as number));
            if (left !== null) for (const e of enc.enemies) if (e.hp > left) e.hp = left;
            return next;
          };
          const near = holding(s0, [scare as unknown as number], 3);
          const run = tally(near).legal.find((l) => l.action.t === "play");
          const one = run === undefined ? null : after(near, run);
          for (const s of [holding(s0, [mine as unknown as number], null), holding(s0, [mine as unknown as number], 2), ...(one === null || one.screen.screen !== "encounter" ? [] : [holding(one, [mine as unknown as number], null)])]) {
            const o = seen(s);
            const stood = read(tag(pays(o)), "data-lit");
            for (const l of o.legal) {
              if (l.action.t !== "play") continue;
              const next = after(s, l);
              const then = next.screen.screen === "encounter" ? tally(next).turn : null;
              const preview = o.turn!.previews[l.key as string];
              if (then === null || preview === undefined) continue;
              const before = tag(pays(o), preview);
              const lit = read(tag(then.cage.pays), "data-lit");
              if (lit !== stood) moved++;
              const ringed = read(before, "data-preview") || read(before, "data-lit");
              if (ringed !== lit) wrong.push(`${kind}${upgraded ? "+" : ""} ${trophies.join()} ${l.key}: ringed ${ringed || "none"}, lit ${lit || "none"}`);
            }
          }
        }
    expect(wrong).toEqual([]);
    expect(moved).toBeGreaterThan(100);
  });

  it("gives the least and the most where it hangs on which thing runs in", () => {
    const s = cloneState(start("chairs", 1));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    famOf(s.screen.enc.mech![CAGE] as unknown as CageState, "crowd").guests[String(s.screen.enc.enemies[0]!.uid)] = 1;
    const p = pays(seen(s));
    // One of the three counts as 2: a door on it alone pays 4, and on another alone 1.
    expect(p.rungs).toEqual([{ least: 1, most: 4 }, { least: 4, most: 9 }, { least: 16, most: 16 }]);
    expect(payTip(p).line).toContain("2 together pay 4 to 9");
  });
});

// Regression (the players' count, 2026-12-22): 7 of 19 ended Feeding Time at once and nobody got to three, for nothing on
// the page said what one more would pay or cost.
describe("a room one hand long, before he ends the turn", () => {
  const drawn = (node: ReactNode): string => {
    const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node));
  };

  it("has under each thing left out what it would win him and cost him, and by END TURN every prize he would leave", () => {
    const costs = new Set<string>();
    for (const key of ["feeding", "lost", "more"])
      for (let seed = 1; seed <= 3; seed++)
        for (const s of played(start(key, seed))) {
          const cage = s.screen.screen === "encounter" ? tally(s).turn?.cage : undefined;
          const room = cage?.oneHand;
          if (cage === undefined || room === undefined) continue;
          const at = drawn(createElement(Mores, { cage, turn: null, plays: [], feetOf: () => ({ x: 0, y: 0, beside: 0 }) }));
          for (const x of room.more.map(({ doors, ...more }) => ({ ...more, costs: doors[0]!.costs }))) {
            const sign = at.split(/(?=<div [^>]*(?:data-one-more|data-sleeps-on)=)/).find((d) => new RegExp(`(?:data-one-more|data-sleeps-on)="${x.uid}"`).test(d));
            // What it sleeps on is a sign of its own; in a room that asks how many only a price stands before it.
            const bed = room.rungs.some((r) => r.on === x.uid);
            expect(sign !== undefined).toBe(x.wins.length > 0 && (bed || x.costs !== 0));
            if (sign !== undefined && !bed) expect(sign.slice(0, sign.indexOf("</div>"))).not.toMatch(/data-glyph="(prize|trophy|cage|raised|gone)"/);
            expect(/data-one-more-costs="(\w+)"/.exec(sign ?? "")?.[1]).toBe(sign === undefined || x.costs === 0 ? undefined : String(x.costs ?? "burst"));
            costs.add(x.costs === 0 ? "nothing" : "health");
          }
        }
    expect(costs.size).toBe(2);
  });

  // Regression (a player, 2026-12-22, in Lost Property): "Your bars would hold it", of rats that push 2 harder for each card
  // and take three to frighten, so by then the four bars never do.
  it("prices what pushes harder with each card at the fewest cards that can frighten it in, and with one held at the fewest after it", () => {
    let priced = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let s = start("lost", seed);
      for (let played = 0; ; played++) {
        if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) break;
        const turn = seen(s).turn!;
        const more = turn.cage.oneHand!.more.find((x) => x.doors.length > 1);
        if (more === undefined) break;
        const signOf = (plays: readonly PlayPreview[]) => drawn(createElement(Mores, { cage: turn.cage, turn, plays, feetOf: () => ({ x: 0, y: 0, beside: 0 }) })).split(/(?=<div [^>]*data-sleeps-on=)/).find((d) => d.includes(`data-sleeps-on="${more.uid}"`))!;
        const [, cards, push] = /It takes at least (\w+) of your cards, and by then it pushes (\d+)\./.exec(signOf([])) ?? [];
        const costs = /data-one-more-costs="(\w+)"/.exec(signOf([]))?.[1] ?? "0";
        const best = Object.entries(turn.previews).filter(([k]) => k.endsWith(`:e${more.uid}`)).sort(([, a], [, b]) => b.things[String(more.uid)]!.fright - a.things[String(more.uid)]!.fright)[0];
        if (cards === undefined || best === undefined) break;
        const n = more.doors.findIndex((_, i) => numberWord(i) === cards);
        expect(more.doors[n]).toEqual({ push: Number(push), costs: costs === "burst" ? null : Number(costs) });
        // Held over it, his best card is one of those: the price stays, unless it runs the thing in.
        if (n > 1) expect(/data-one-more-costs="(\w+)"/.exec(signOf([best[1]]))?.[1] ?? "0").toBe(costs);
        if (played === 0 && more.doors[0]!.costs === 0 && costs !== "0") priced++;
        s = after(s, seen(s).legal.find((l) => (l.key as string) === best[0])!);
      }
    }
    expect(priced).toBeGreaterThan(0);
  });

  // Regression (a player, 2026-12-22): two trophies stood one after the other in a sign's words, and nothing said which he gets.
  it("says of a prize of two trophies that it is one of the two", () => {
    const { oneHand } = seen(start("more", 1)).turn!.cage;
    const two = oneHand!.rungs.find((r) => r.trophies?.length === 2)!;
    expect(rungTip(two, null).line).toBe(`One of these two: ${two.trophies!.map((t) => `${t.name}: ${t.text}`).join(" ")}`);
    expect(rungTip({ ...two, trophies: two.trophies!.slice(0, 1) }, null).line).not.toContain("One of");
  });

  // Regression (2026-12-22, a phone in Room for One More): the second of two near together hid what the first would cost.
  it("stands two signs that would overlap one above the other, and two that would not side by side", () => {
    const { cage } = seen(start("more", 1)).turn!;
    const tops = (gap: number): readonly string[] =>
      [...drawn(createElement(Mores, { cage, turn: null, plays: [], feetOf: (uid) => ({ x: uid * gap, y: 500, beside: uid * gap }) })).matchAll(/data-one-more="\d+"[^>]*?top:([\d.]+)px/g)].map((m) => m[1]!);
    expect(tops(400)).toEqual(["500", "500"]);
    expect(new Set(tops(60)).size).toBe(2);
  });
});

// Regression (a first-time player, One Wish, 2026-12-22): its bonus paid a second card, and nothing on the page said so: he read
// his bonus as not paid.
it("says how many of the cards are his where a bonus pays a second, and one once he has the first", () => {
  const s = played(start("moths", 2)).at(-1)!;
  if (s.screen.screen !== "reward") throw new Error(`the fight ends on ${s.screen.screen}`);
  expect(rewardHeading(seen(s))?.words).toBe("Pick a card");
  const paid = cloneState(s);
  if (paid.screen.screen === "reward") paid.screen.queue = paid.screen.queue.map((c) => (c.choice === "card" ? { ...c, picks: 2 } : c));
  expect(rewardHeading(seen(paid))?.words).toBe("Pick 2 cards");
  const next = after(paid, seen(paid).legal.find((l) => l.action.t === "takeCard")!);
  expect(next.screen.screen).toBe("reward");
  expect(rewardHeading(seen(next))?.words).toBe("Pick a card");
});

describe("the cards a won fight gives", () => {
  const offer = (o: BeastObs): NonNullable<CageView["offer"]> => o.turn!.cage.offer!;
  const cardsOf = (o: BeastObs): number => o.legal.filter((l) => l.action.t === "takeCard").length;
  const fan = (now: CageView["offer"], preview: PlayPreview | null = null): string => {
    const store = new Store({ randomSeed: () => 1, strict: true, game: client as never, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(OfferFan, { offer: now, preview, boxOf: () => ({ x: 0, y: 0, w: 300, h: 200 }) })));
  };

  it("are one more than its fullest cell held, as the fight's last fan said, and everybody shut in is drawn over them", () => {
    const shown = new Set<number>();
    let several = 0;
    for (const room of ["moths", "chairs", "gym", "a2_lab"])
      for (let seed = 1; seed <= 4; seed++) {
        const states = played(start(room, seed));
        const o = tally(states.at(-1)!);
        if (o.paid === undefined || cardsOf(o) === 0) continue;
        const heads = Math.max(...o.paid.cells.map((c) => c.heads));
        expect([room, seed, cardsOf(o)]).toEqual([room, seed, Math.min(5, heads + 1)]);
        expect([room, seed, offer(tally(states.at(-2)!)).cards]).toEqual([room, seed, cardsOf(o)]);
        // Regression (a first-time player, 2026-12-22): the fullest cell's alone were drawn, so a guard shut in too was missing.
        expect(shutInOf(o).map((c) => c.length)).toEqual(o.paid.cells.map((c) => c.heads));
        if (o.paid.cells.length > 1) several++;
        shown.add(cardsOf(o));
      }
    expect(shown.size).toBeGreaterThan(1);
    expect(several).toBeGreaterThan(0);
  });

  it("are three after a Hard fight and a boss, whatever the cells hold", () => {
    for (const room of ["room_173", "monitor", "boss"]) for (const s of played(start(room, 1)).slice(0, 6)) if (s.screen.screen === "encounter") expect([room, offer(tally(s)).cards]).toEqual([room, 3]);
  });

  it("show on the open cage before the first card, two of them, and one more dashed for a card that would send a second thing in", () => {
    const o = seen(start("moths", 1));
    expect(offer(o)).toEqual({ cards: 2, on: "cage" });
    expect(fan(offer(o)).match(/data-fan-card/g)).toHaveLength(2);
    let more = 0;
    for (const s of played(start("moths", 2))) {
      if (s.screen.screen !== "encounter") continue;
      const now = offer(seen(s));
      for (const then of Object.values(seen(s).turn!.previews)) {
        if (then.offer === undefined || then.offer.cards <= now.cards) continue;
        more++;
        expect(fan(now, then)).toMatch(new RegExp(`data-offer-cards="${then.offer.cards}" data-preview=""`));
        expect(fan(now, then).match(/2px dashed/g)!.length).toBeGreaterThan(0);
      }
    }
    expect(more).toBeGreaterThan(0);
  });
});

// Regression (a first-time player, 2026-12-22): over the cards he won, the chairs stood with no eyes and the guards with
// no caps, cut by the cell's top and its bars.
it("the cell over the cards he won holds each thing whole, no bar across one, however many it holds", () => {
  for (const [w, h] of [[648, 150], [864, 150], [1080, 120], [648, 56], [330, 44]] as const)
    for (let n = 1; n <= 8; n++) {
      const [rail, post] = [Math.max(5, Math.round(h * 0.1)), Math.max(4, Math.round(h * 0.08))];
      const { size, bars } = cellRow(n, w, h - 2 * rail, post);
      const at = `${n} things in ${w} by ${h}`;
      expect(size, at).toBeLessThanOrEqual(h - 2 * rail);
      expect(size, at).toBeGreaterThan(20);
      expect([bars[0], bars.at(-1)], at).toEqual([0, w - post]);
      for (let i = 0; i < n; i++) {
        const mid = post / 2 + ((i + 0.5) * (w - post)) / n;
        expect(bars.filter((x) => x + post > mid - size / 2 + 0.01 && x < mid + size / 2 - 0.01), at).toEqual([]);
      }
      for (const [i, x] of bars.entries()) if (i > 0) expect(x - bars[i - 1]!, at).toBeGreaterThanOrEqual(post);
    }
});

it("the fight's cells stand side by side as wide as the cards, everybody in them of one size", () => {
  for (const [w, h] of [[444, 150], [648, 150], [240, 46]] as const)
    for (const cells of [[1], [1, 1], [2, 1], [1, 3, 1], [1, 1, 1, 1, 1]]) {
      const [rail, post] = [Math.max(5, Math.round(h * 0.1)), Math.max(4, Math.round(h * 0.08))];
      const row = cellsRow(cells, w, h - 2 * rail, post), at = `${cells} in ${w} by ${h}`;
      expect(row.reduce((a, c) => a + c.w, 0) + 6 * (cells.length - 1), at).toBeCloseTo(w);
      expect(new Set(row.map((c) => c.size)).size, at).toBe(1);
      expect(row[0]!.size, at).toBeGreaterThan(20);
    }
});

// FREE PIZZA! (2026-12-24): whoever it lets in brings no prize money, and the page says so before it is played and after.
describe("what is paid for those who came for the pizza", () => {
  const PIZZA = "play:";
  const play = (s: GameState, uid: unknown): GameState => {
    const r = engine.step(s as BeastState, `${PIZZA}${uid}` as never);
    if (!r.ok) throw new Error("FREE PIZZA! is not played");
    return r.state;
  };
  const f = () => foeFight(["monitor"], ["leave_the_light_on", "duck"]);

  it("is a 0 of their own on the price tag, dashed while the card is held", () => {
    const s = f(), o = engine.observe(s.s as BeastState), then = o.turn!.previews[`${PIZZA}${s.hand[0]}`]!;
    expect(tag(pays(o))).not.toContain("data-pays-none");
    expect(tag(pays(o), then)).toMatch(/data-pays-none="2" data-preview=""/);
    // The prices themselves stay as they were: one thing in the room is paid for.
    expect([pays(o).rungs, then.pays.rungs]).toEqual([[{ least: 1, most: 1 }], [{ least: 1, most: 1 }]]);
    const now = pays(engine.observe(play(s.s, s.hand[0]) as BeastState));
    expect(tag(now)).toMatch(/data-pays-none="2" style/);
    expect(payTip(now).line).toMatch(/Whoever comes for the pizza brings no prize money\.$/);
  });

  it("is 0 on the tag of a cell that holds nobody else, and nothing in the sum of the fight won", () => {
    const s = f(), o = engine.observe(play(s.s, s.hand[0]) as BeastState), cage = o.turn!.cage;
    const inside = { ...cage, things: cage.things.map((x) => ({ ...x, inCage: x.letIn === true })) };
    expect(shutOn(inside, 0).pays).toEqual({ at: 0, rungs: [{ least: 1, most: 1 }], shut: [0] });
    // One of them in with the Monitor: the cell pays for him alone.
    expect(paidLine({ pay: 1, cells: [{ heads: 2, pays: 1, paid: 1 }] })).toBe("A cell pays the square of how many are in it: a cell of 1 pays 1. Whoever came for the pizza is not counted.");
  });
});
