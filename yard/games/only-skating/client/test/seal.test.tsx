// A press says what it costs: on every fight's last landing, and on every end of the turn of the kept fights, the health
// drawn on the button is the health the engine takes; and a landing that wins the fight is not charged for by the place.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/seal.test.tsx
//
// Regression (2026-12-23, a fresh player on Hard): The Play, Again said ALL DOWN with nothing under it and took 7, since a
// Bailiff who went with his debt, and not the landing itself, had left the room empty; at 7 health that ends the run.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, STARTER, fight, foe } from "../../content/keys.ts";
import { bringBailiff } from "../../mechanics/debt/bailiff.ts";
import { stepsIn } from "../../mechanics/line/spot-verbs.ts";
import type { Kind } from "../../mechanics/types.ts";
import { debtIn, edit, endTurn, fightOf, flat, lineIn, read } from "../../test/helpers/fight.ts";
import { lineFor, tricksFor, unhurt } from "../../test/helpers/spots.ts";
import { volley } from "../blows.ts";
import client from "../index.tsx";
import type { Costs } from "../costs.ts";
import { costsOf } from "../costs.ts";
import { sumLine } from "../bill-words.ts";
import { LandMark, ThingMark } from "../land.tsx";
import type { End, Shape } from "../shape.tsx";
import { ThrownCards } from "../thrown.tsx";
import { turnOf } from "../turn.tsx";

const inFight = (s: GameState): boolean => s.screen.screen === "encounter";
const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer }) as unknown as Store<GameShape>;
const costs = (s: GameState, asked: string | null = null): Costs => costsOf(turnOf(s), null, asked, { hp: s.run.hp, block: read(game, s).enc.player.block }, null);
/** The strip of this landing, as it lies on its foe. */
const strip = (s: GameState, e: End): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(LandMark, { end: e, at: { x: 0, y: 0 }, look: { size: "wide", parts: 1 }, name: () => "", his: 1, hp: s.run.hp, block: 0, price: costs(s).prices.get(e.key)!, points: false, aimed: false, parts: costs(s).strips.get(e.key) ?? [], thing: null, taken: false })));
/** What it says it takes of her: a number, all she has where who goes down lies by it, or null where some of it is hidden. */
function drawn(s: GameState, e: End): number | null {
  const html = strip(s, e), hp = s.run.hp, said = /data-price="([^"]*)"/.exec(html)![1]!;
  // The number itself stands on it, and not in an attribute alone.
  expect(html).toContain(`>${said}<`);
  if (said.startsWith("+") || said === "0") return 0;
  if (said.startsWith("0 → ")) return hp;
  return /^\u2212\d+$/.test(said) ? Math.min(hp, Number(said.slice(1))) : null;
}
const lands = (s: GameState): readonly End[] => (inFight(s) ? (turnOf(s)?.ends ?? []) : []).filter((e) => e.kind === "land");

/** A Bailiff in for what she owes, whom no landing fells: he goes with the debt that it pays. */
const bailiffIn = (s: GameState): GameState =>
  edit(game, s, (es) => {
    lineIn(game, es.state).grip = 2;
    const d = debtIn(game, es.state);
    for (const debt of d.owed) if (!d.standing.some((b) => b.debt === debt.id)) bringBailiff(es, d, debt);
    for (const b of d.standing) for (const e of es.enc.enemies) if ((e.uid as number) === b.uid) e.hp = e.maxHp = 10 ** 9;
  });

/** The fight as its last room stands, everybody before it felled. */
function lastRoom(s: GameState): GameState | null {
  for (let i = 0; i < 12 && inFight(s); i++) {
    if (read(game, s).enc.waves.every((w) => w.came > 0)) return s;
    const e = lands(lineFor(s, 900_000))[0];
    if (e === undefined) return null;
    s = unhurt(endTurn(game, lineFor(s, 900_000), e.key.replace("endTurn:", "")).state);
  }
  return null;
}

/** Four of every kind, each a card of her own (`DECK`): a landing that pays any debt and reaches everybody. */
const FOUR: readonly (readonly [number, Kind])[] = (["spin", "grind", "hands", "flip"] as const).flatMap((k) => Array.from({ length: 4 }, () => [9000, k] as const));
const DECK = [...STARTER, ...STARTER];
const OWES = { debt: <R extends object>(r: R): R => ({ ...r, owed: [{ id: 1, god: "flip", blessing: "edge", act: 1, from: "stash" }] }) };

describe("a landing's button", () => {
  it.each(Object.keys(FIGHTS))("says what the last one of %s takes, and the place takes nothing for a fight that is won", (key) => {
    for (const owes of [{}, OWES]) {
      const at = lastRoom(unhurt(fightOf(game, fight(key), DECK, { difficulty: "hard", act: FIGHTS[key]!.act, hp: 60, ...owes } as never)));
      if (at === null) continue;
      const s = bailiffIn(at);
      for (const line of [lineFor(s, 5), lineFor(s, 900_000), tricksFor(s, FOUR)])
        for (const e of lands(line)) {
          const after = endTurn(game, line, e.key.replace("endTurn:", "")).state;
          const lost = line.run.hp - after.run.hp;
          const says = drawn(line, e);
          if (says !== null) expect([e.key, says]).toEqual([e.key, Math.max(0, lost)]);
          if (e.wins) expect([e.key, lost, e.words]).toEqual([e.key, 0, expect.not.stringMatching(/you lose/)]);
        }
    }
  });

  it("says ALL DOWN and takes nothing in The Play, Again where the last to go is a Bailiff paid by it", () => {
    const at = lastRoom(unhurt(fightOf(game, fight("a3-rewrite"), DECK, { difficulty: "hard", act: 3, hp: 60, ...OWES } as never)))!;
    const s = tricksFor(edit(game, bailiffIn(at), (es) => void (es.run.hp = 7)), FOUR);
    expect(debtIn(game, s).standing).toHaveLength(1);
    const e = lands(s).find((x) => x.wins)!;
    expect(e.after?.takes).toBe(0);
    expect(endTurn(game, s, e.key.replace("endTurn:", "")).state.run.hp).toBe(7);
  });

  // Regression (2026-12-23, a stranger on Hard): the room's sign said 6, the landing took 24, and nothing said that the other
  // 18 were their hits (his who stepped in, as the rule then was).
  it("says the room's price and their hits apart in The Play, Again", () => {
    const s = edit(game, lineFor(unhurt(fightOf(game, fight("a3-rewrite"), DECK, { difficulty: "hard", act: 3, hp: 60 } as never)), 40), (es) => void (lineIn(game, es.state).grip = 3));
    const e = lands(s)[0]!;
    const { place, blows } = costs(s, e.key), hits = [...blows.values()].reduce((n, b) => n + Number(b.n), 0) - read(game, s).enc.player.block;
    expect([place!.n, hits > 0, Number(place!.n) + hits]).toEqual([3, true, e.after!.takes]);
    expect(s.run.hp - endTurn(game, s, e.key.replace("endTurn:", "")).state.run.hp).toBe(e.after!.takes);
    // Of one thing alone there is nothing to tell apart.
    const loose = edit(game, s, (es) => void (lineIn(game, es.state).grip = 0));
    expect(costs(loose, e.key).place).toBeNull();
  });

  // Regression (2026-12-23, a player on Hard): the Last Park's sign said "every card you have out", and that the cards in her
  // hand hit her too was told by no number.
  it("says with how many of the cards she lands, and how many in her hand, the Receiver hits her", () => {
    const at = edit(game, unhurt(fightOf(game, fight("a4-park"), DECK, { difficulty: "hard", act: 4 } as never)), (es) => {
      es.enc.enemies.splice(1);
      es.enc.enemies[0]!.hp = 1;
    });
    const THREE = FOUR.slice(0, 3);
    const s = tricksFor(at, THREE), e = lands(s)[0]!, inHand = read(game, s).enc.piles.hand.length;
    expect(inHand).toBeGreaterThan(0);
    expect(costs(s).place!.n).toBe(THREE.length + inHand);
    expect(sumLine(e, 0)).toContain(`${THREE.length + inHand} from the three cards you land and the ${["", "one", "two", "three", "four", "five", "six"][inHand]!} in your hand`);
    const thrown = flat(endTurn(game, s, e.key.replace("endTurn:", "")).events).find((x) => x.e === "mech" && x.ev === "thrown") as unknown as { readonly about: { readonly own: { readonly landed: readonly number[]; readonly hand: readonly number[] } } };
    expect([thrown.about.own.landed.length, thrown.about.own.hand.length]).toEqual([THREE.length, inHand]);
  });

  // Regression (seen on film, 2026-12-23, after a player there saw one card fly): those of the landing were still on their way
  // to their pile, where the page hides a card, and struck her unseen.
  it("shows every card the Receiver hits her with on its way, those of the landing too", () => {
    const s = unhurt(fightOf(game, fight("a4-park"), DECK, { difficulty: "hard", act: 4 } as never)), deck = client.engine.observe(s).run.deck;
    const landed = deck.slice(0, 3).map((c) => c.uid as number);
    const thrown = (t: number): string => {
      const going = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: (...of) => ({ ...fakeReplayer(...of), progress: () => ({ replay: 1, t, factor: 1, total: 9999 }) }) });
      going.fx.flying = (uid) => landed.includes(uid);
      const at = { feet: { x: 1500, y: 500 }, height: 300, plate: { x: 0, y: 0, w: 0, h: 0 } };
      const flung = { landed, hand: [], n: 3, foe: 5, replay: 1, at: 0 };
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: going as unknown as Store<GameShape> }, createElement(ThrownCards, { flung, deck, l: { hero: at, foes: [{ ...at, uid: 5, intent: at.feet, land: at.feet }] } })));
    };
    const cards = (m: string): readonly string[] => [...m.matchAll(/<[^>]*data-card-uid="[^"]*"[^>]*>/g)].map((x) => x[0]);
    expect(cards(thrown(200))).toHaveLength(3);
    expect(cards(thrown(200)).filter((c) => c.includes("visibility:hidden"))).toEqual([]);
    // And they go one after another.
    expect([1, 2, 3].map((n) => cards(thrown(volley(3).lands[n - 1]! + 1)).length)).toEqual([2, 1, 0]);
  });

  it("says 0 where her turn goes on, as everywhere", () => {
    const s = lineFor(fightOf(game, fight("a1-first-boots"), DECK, { difficulty: "hard", act: 1, hp: 60, parts: ["double_set"] } as never), 5);
    const e = lands(s)[0]!;
    expect([e.goesOn, e.after?.takes, drawn(s, e) === 0]).toEqual([true, 0, true]);
  });

  // Regression (2026-12-23, a fresh player on Hard): ALL DOWN with no heart on it, and 39 health became 33.
  it("says what the way down costs on the landing that clears The Flyover and the gap in one", () => {
    const S = fightOf(game, fight("a2-gap"), DECK, { difficulty: "hard", act: 2, hp: 39 } as never);
    const one = edit(game, S, (es) => void es.enc.enemies.splice(1));
    const s = lineFor(one, 118);
    const e = lands(s)[0]!;
    expect([e.wins, drawn(s, e), e.after?.takes]).toEqual([true, 6, 6]);
    expect(endTurn(game, s, e.key.replace("endTurn:", "")).state.run.hp).toBe(33);
    // Whoever was coming doesn't, so nothing is said of what he'd do.
    expect(e.words).toContain("nobody else comes");
    expect(e.words).not.toContain("steps in");
  });

  // Regression (2026-12-24, on the page with five of them planted): health was on the button, and a landing that costs coin or
  // cards said so in a corner of the page alone.
  it("says what clearing a room of Private View costs, by the head, in what it is paid in", () => {
    const five = edit(game, unhurt(fightOf(game, fight("a3-private"), DECK, { difficulty: "hard", act: 3 } as never)), (es) => {
      while (es.enc.enemies.length < 5) stepsIn(es, "deep_attendant");
      for (const e of es.enc.enemies) Object.assign(e, { hp: 60, block: 0 });
      es.run.gold = 300;
    });
    const paid = (kind: Kind, points: number): readonly unknown[] => {
      const s = tricksFor(five, [[points, kind], [points, kind], [points, kind], [points, kind === "hands" ? "spin" : "hands"]]);
      return lands(s).map((e) => {
        // What it asks that is no health stands in the place of a price of none.
        const html = strip(s, e), asks = /data-land-asks="(\w+)".*?>([^<]*)<\/span><\/span>/.exec(html);
        return [asks !== null && !html.includes("data-price") && e.after?.takes === 0 ? 0 : drawn(s, e), ...(asks === null ? [""] : [asks[1]!, asks[2]!])];
      });
    };
    const all = (x: readonly unknown[]): readonly unknown[] => Array.from({ length: 5 }, () => x);
    expect(paid("spin", 900)).toEqual(all([40, ""]));
    expect(paid("hands", 900)).toEqual(all([0, "coin", "125"]));
    expect(paid("flip", 900)).toEqual(all([0, "short", "5"]));
    // One left standing, and it costs nothing.
    for (const kind of ["spin", "hands", "flip"] as const) for (const [i, x] of paid(kind, 1).entries()) expect([kind, i, (x as readonly unknown[]).slice(1)]).toEqual([kind, i, [""]]);
  });

  // Regression (2026-12-24, somebody's whole evening): the ditch flooded with nobody left to take, and LAND had shown only what
  // the water costs her; and the pots went over on nobody.
  it("says that what it brings down comes for nobody", () => {
    const at = (key: string, act: number, keep: (n: number) => boolean) => edit(game, unhurt(fightOf(game, fight(key), DECK, { difficulty: "hard", act } as never)), (es) => {
      es.enc.enemies = es.enc.enemies.filter((_, i) => keep(i));
      for (const e of es.enc.enemies) Object.assign(e, { hp: 60, block: 0 });
    });
    const html = (s: GameState): readonly string[] => lands(s).map((e) => strip(s, e)), floods = (keep: (n: number) => boolean) => html(tricksFor(at("a3-ditch", 3, keep), [[900, "spin"]]));
    expect(floods((n) => n === 0).map((x) => /data-land-asks="out".*?>(\d+)<\/span><\/span>/.exec(x)?.[1])).toEqual(["0"]);
    for (const x of floods(() => true)) expect(x).not.toContain('data-land-asks="out"');
    const pots = (who: (enemy: string) => boolean): string => {
      const s = lineFor(edit(game, at("a2-pots", 2, () => true), (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => who(e.enemy as string)))), 100), e = turnOf(s)!.ends.find((x) => x.key === "endTurn:thing")!;
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(ThingMark, { end: e, at: { x: 0, y: 0 }, look: { size: "wide", parts: 1 }, on: "the pots", thing: "pots", foeName: () => "", hp: s.run.hp, block: 0, price: costs(s).prices.get(e.key)!, parts: [], taken: false, onAsk: () => undefined })));
    };
    const eats = foe("brute") as string;
    expect(pots((k) => k === eats)).toMatch(/nobody in front.*×0/);
    expect(pots(() => true)).toMatch(/on each of them.*×[1-9]/);
  });

  it("says it on every landing of the kept fights", () => {
    const kept = client.frames.scripted().filter((f) => f.save !== null && f.tags.includes("page:fight")).map((f) => f.save as GameState);
    let n = 0;
    for (const s of kept) for (const e of lands(s)) {
      const says = drawn(s, e);
      if (says === null) continue;
      n += 1;
      const after = endTurn(game, s, e.key.replace("endTurn:", "")).state;
      expect(says).toBe(e.after?.bail === undefined ? Math.min(s.run.hp, Math.max(0, s.run.hp - after.run.hp)) : e.after.takes);
    }
    expect(n).toBeGreaterThan(10);
  });
});
