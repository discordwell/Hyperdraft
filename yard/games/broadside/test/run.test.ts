import { describe, expect, test } from "vitest";
import { book, run } from "../content/index.ts";
import { loose, pick } from "../../../packages/run/src/dice.ts";
import type { CardOffer } from "../../../packages/run/src/types.ts";
import { pilot, play } from "../players/run.ts";
import { begin, find, must, otherDice, press, quick, quickDoor, wander } from "./quick.ts";
import type { RunState } from "../content/types.ts";

const seeds = (n: number): number[] => Array.from({ length: n }, (_, i) => i + 1);
const pageOf = (s: RunState) => quick.observe(s).page;
const rarity = (c: CardOffer): string | undefined => book.cards[c.id]?.rarity;

function freeze<T>(x: T): T {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(freeze);
  }
  return x;
}

describe("a run", () => {
  test("is the same for the same seed and presses, through a save, and no step changes the state it was given", () => {
    for (const seed of seeds(3)) {
      const { end, keys } = play(seed, "hard", pilot());
      let s = run.newRun({ seed, difficulty: "hard" });
      for (const key of keys) {
        const r = run.step(freeze(JSON.parse(JSON.stringify(s)) as RunState), key);
        if (!r.ok) throw new Error(r.why);
        s = r.state;
      }
      expect(s).toEqual(end);
    }
  });

  test("never gets stuck, whatever is pressed", () => {
    for (const seed of seeds(60)) {
      const s = wander(seed, (at) => {
        const keys = quick.legal(at).map((a) => a.key);
        expect(new Set(keys).size).toBe(keys.length);
        if (quick.ended(at) === null) expect(keys.length).toBeGreaterThan(0);
        expect(at.gold).toBeGreaterThanOrEqual(0);
        expect(at.health).toBeGreaterThan(0);
        expect(at.health).toBeLessThanOrEqual(at.healthMax);
      });
      expect(quick.ended(s)).toBe("won");
      expect(quick.legal(s)).toEqual([]);
    }
  });

  test("opens on one of three artifacts and then the chart", () => {
    const s = begin(4);
    expect(quick.legal(s)).toHaveLength(4);
    const [first] = quick.legal(s);
    const after = press(s, (first as { key: string }).key);
    expect(after.artifacts).toHaveLength(1);
    expect(press(begin(4), "decline").artifacts).toHaveLength(0);
  });

  test("shows nothing that is hidden: other dice behind it look the same", () => {
    for (const seed of seeds(12)) {
      wander(seed, (s) => {
        const place = s.place.at === "fight" && s.place.fight !== null ? { ...s.place, fight: quickDoor.guess(s.place.fight as never, 99) } : s.place;
        expect(quick.observe({ ...otherDice(s), place, rare: 50, shown: { events: [], artifacts: [], groups: [] } })).toEqual(quick.observe(s));
      });
    }
    const s = find((x) => x.place.at === "chart" && x.path.length === 3);
    expect(quick.observe(s).chart.stops.map((x) => x.kind)).toContain("unknown");
  });

  test("lets a step be undone only when it showed nothing: such a step comes out the same with other dice", () => {
    let undoable = 0;
    for (const seed of seeds(12)) {
      wander(seed, (s) => {
        if (s.place.at === "fight" && s.asks.length === 0) return;
        for (const { key } of quick.legal(s)) {
          const r = must(s, key);
          if (r.reveals) continue;
          undoable++;
          expect(quick.observe(must(otherDice(s), key).state)).toEqual(quick.observe(r.state));
        }
      });
    }
    expect(undoable).toBeGreaterThan(200);
  });
});

describe("fights", () => {
  test("start soft, and no foes come back in an act while others have not been seen", () => {
    for (const seed of seeds(40)) {
      let met: string[] = [];
      let act = 0;
      wander(seed, (s, events) => {
        for (const e of events) {
          if (e.e !== "fightBegun") continue;
          if (s.act !== act) [met, act] = [[], s.act];
          if (met.length === 0) expect(book.groups[e.group]?.soft).toBe(true);
          const others = Object.keys(book.groups).filter((id) => book.groups[id]?.act === act && book.groups[id]?.rank === e.rank && !met.includes(id));
          if (met.includes(e.group)) expect(others).toEqual([]);
          expect(met.at(-1)).not.toBe(e.group);
          met.push(e.group);
        }
      });
    }
  });

  test("pay as the chart says, three different cards, and rares that come the likelier the longer they stay away", () => {
    const shown: Record<string, number> = { common: 0, uncommon: 0, rare: 0 };
    const upgraded = [0, 0, 0];
    const cards = [0, 0, 0];
    const gold = new Set<number>();
    let longest = 0;
    for (const seed of seeds(150)) {
      let wait = 0;
      wander(seed, (s, events) => {
        const page = pageOf(s);
        if (!events.some((e) => e.e === "fightWon") || !("ask" in page) || page.ask !== "offer" || page.cards === null) return;
        const [low, high] = book.gold.won[page.from as "fight"];
        expect(page.gold).toBeGreaterThanOrEqual(low);
        expect(page.gold).toBeLessThanOrEqual(high);
        expect(new Set(page.cards.map((c) => c.id)).size).toBe(page.cards.length);
        if (page.from === "boss") {
          expect(page.cards.map(rarity)).toEqual(page.cards.map(() => "rare"));
          expect(page.artifacts).toHaveLength(3);
          return;
        }
        if (page.from === "hard") expect(page.gained === null ? page.gold : s.artifacts.at(-1)?.id).toBeTruthy();
        if (page.from !== "fight") return;
        gold.add(page.gold);
        for (const c of page.cards) {
          shown[rarity(c) as string] = (shown[rarity(c) as string] ?? 0) + 1;
          cards[s.act - 1] = (cards[s.act - 1] ?? 0) + 1;
          if (c.level > 0) upgraded[s.act - 1] = (upgraded[s.act - 1] ?? 0) + 1;
          wait = rarity(c) === "rare" ? 0 : wait + 1;
          longest = Math.max(longest, wait);
        }
      });
    }
    const all = Object.values(shown).reduce((a, b) => a + b, 0);
    expect((100 * (shown["common"] as number)) / all).toBeCloseTo(60, -1);
    expect((100 * (shown["uncommon"] as number)) / all).toBeCloseTo(34, -1);
    expect((100 * (shown["rare"] as number)) / all).toBeGreaterThan(4);
    expect((100 * (shown["rare"] as number)) / all).toBeLessThan(8);
    // At a flat 6 in 100 a run in three would wait more than 60 cards for a rare.
    expect(longest).toBeLessThan(60);
    expect(gold.size).toBe(9);
    expect(upgraded[0]).toBe(0);
    expect((upgraded[1] as number) / (cards[1] as number)).toBeCloseTo(0.25, 1);
    expect((upgraded[2] as number) / (cards[2] as number)).toBeCloseTo(0.5, 1);
  });

  test("offer at least one card of a build the deck holds least of", () => {
    const build = (id: string): string => book.cards[id]?.build ?? "";
    const all = [...new Set(Object.values(book.cards).filter((c) => ["common", "uncommon", "rare"].includes(c.rarity)).map((c) => c.build))];
    for (const seed of seeds(40)) {
      wander(seed, (s, events) => {
        const page = pageOf(s);
        if (!events.some((e) => e.e === "fightWon") || !("ask" in page) || page.ask !== "offer" || page.cards === null) return;
        const held = all.map((b) => s.deck.filter((c) => build(c.id) === b && !book.starter.includes(c.id)).length);
        const least = all.filter((_, i) => held[i] === Math.min(...held));
        expect(page.cards.some((c) => least.includes(build(c.id)))).toBe(true);
      });
    }
  });

  test("come with what the crew repaired, never more than was broken, and the page says how much", () => {
    const chart = { ...find((s) => s.path.length === 2 && s.asks.length === 0 && quick.legal(s).some((a) => press(s, a.key).place.at === "fight")), artifacts: [] };
    const { key } = quick.legal(chart).find((a) => press(chart, a.key).place.at === "fight") as { key: string };
    for (const [hull, mended] of [[30, book.numbers.rules.mends], [chart.healthMax - 3, 3], [chart.healthMax, 0]] as const) {
      const won = press({ ...chart, health: hull }, key, "f:win");
      expect(won.health - hull).toBe(mended);
      expect(pageOf(won)).toMatchObject({ mended });
    }
    expect(book.numbers.rules.mends).toBeGreaterThan(3);
  });

  // The owner, 2026-12-22: "I want skip to be a meaningful choice ... adding a card that's kind of mid is a cost."
  test("pay nothing for taking no card: what it saves is the deck", () => {
    const s = { ...find((_, page) => "ask" in page && page.ask === "offer" && page.from === "fight"), health: 40, artifacts: [] };
    const after = press(s, "pass");
    expect({ gold: after.gold, health: after.health }).toEqual({ gold: s.gold, health: s.health });
    expect(after.deck).toHaveLength(s.deck.length);
  });

  test("lose the run, and the end names what sank the ship", () => {
    const s = find((x) => x.place.at === "fight" && x.asks.length === 0);
    const after = press(s, "f:lose");
    expect(quick.ended(after)).toBe("lost");
    expect(after.tally.lostTo).toBe((s.place as { group: string }).group);
  });
});

describe("a shop", () => {
  const shop = (from = 1): RunState => find((_, page) => "at" in page && page.at === "shop" && page.removal?.open === true, from);

  test("lays out seven cards, three artifacts, one odd thing and one sale: more than the purse holds", () => {
    let more = 0;
    const all = seeds(30).map((i) => shop(i * 200));
    for (const s of all) {
      const page = pageOf(s);
      if (!("at" in page) || page.at !== "shop") throw new Error("no shop");
      expect(new Set(page.cards.map((c) => c.id)).size).toBe(7);
      expect(page.cards.filter((c) => rarity(c) === "rare").length).toBeGreaterThan(0);
      expect(page.artifacts).toHaveLength(3);
      expect(page.odd).toHaveLength(1);
      const wares = [...page.cards, ...page.artifacts, ...page.odd];
      expect(wares.filter((w) => w.sale)).toHaveLength(1);
      // What only mends is of no use to a whole ship, whatever is in the purse.
      for (const w of wares) expect(w.open).toBe(w.price <= s.gold && !("id" in w && w.id === "patching" && s.health === s.healthMax));
      if (wares.reduce((sum, w) => sum + w.price, 0) > 2 * s.gold) more++;
    }
    expect(more).toBeGreaterThan(27);
  });

  test("shows the deck for a removal, takes nothing for looking, and asks more the next time", () => {
    const s = shop();
    const looking = press(s, "remove");
    expect(quick.legal(looking)).toHaveLength(s.deck.length + 1);
    expect(press(looking, "back")).toEqual(s);

    const page = pageOf(s) as { removal: { price: number } };
    const [card] = s.deck;
    const after = press(looking, `pick:${card?.uid}`);
    expect(after.deck).toEqual(s.deck.slice(1));
    expect(s.gold - after.gold).toBe(page.removal.price);
    expect(quick.legal(after).map((a) => a.key)).not.toContain("remove");
    let next = 0;
    wander(1, (x) => {
      const p = pageOf(x);
      if ((x.act > after.act || x.path.length > after.path.length) && "at" in p && p.at === "shop" && p.removal) return void (next = p.removal.price), "stop";
      return undefined;
    }, "win", press(after, "leave"));
    expect(next).toBeGreaterThan(page.removal.price);
  });

  test("sells what it shows for the price it shows", () => {
    const s = shop();
    const page = pageOf(s) as { cards: readonly { id: string; level: number; price: number; open: boolean }[] };
    const ware = page.cards.find((c) => c.open) as { id: string; level: number; price: number };
    const after = press(s, `buy:${ware.id}`);
    expect(s.gold - after.gold).toBe(ware.price);
    expect(after.deck.at(-1)).toMatchObject({ id: ware.id, level: ware.level });
    expect((pageOf(after) as typeof page).cards).toHaveLength(6);
  });
});

describe("a garage", () => {
  test("does one thing: a refit can be looked at and left for a repair, which mends what it says", () => {
    const s = { ...find((_, page) => "at" in page && page.at === "rest"), health: 30, artifacts: [] };
    const looking = press(s, "rest:refit");
    expect(press(looking, "back")).toEqual(s);
    const page = pageOf(s) as { offers: readonly { id: string; mends: number }[] };
    const mended = press(s, "rest:repair");
    expect(mended.health - s.health).toBe(page.offers.find((b) => b.id === "repair")?.mends);
    expect(quick.legal({ ...s, health: s.healthMax }).map((a) => a.key)).not.toContain("rest:repair");
    expect(pageOf(mended)).toEqual({ at: "chart" });

    const card = s.deck.find((c) => c.level === 0 && c.id === "gun") as { uid: string };
    const refitted = press(looking, `pick:${card.uid}`);
    expect(refitted.deck.find((c) => c.uid === card.uid)?.level).toBe(1);
    expect(pageOf(refitted)).toEqual({ at: "chart" });
  });
});

describe("roadside stops", () => {
  /** A ship in the middle of a run, standing at the stop with whatever its promise would have given it. */
  const at = (id: string): RunState => {
    const s = find((x) => x.place.at === "chart" && x.path.length === 4 && x.asks.length === 0);
    const extra = ["bag", "yellow"].map((card, i) => ({ uid: `x${i}`, id: card, level: 0 }));
    return { ...s, act: book.events[id]?.acts?.[0] ?? 2, health: 40, healthMax: 70, gold: 200, artifacts: [], begins: [], deck: [...s.deck, ...extra], place: { at: "event", id } };
  };
  const all = Object.entries(book.events);

  test("every choice takes the price it names and gives the gain it names, and none is a gift", () => {
    expect(all).toHaveLength(35);
    for (const [id, event] of all) {
      expect(event.choices.length).toBeGreaterThanOrEqual(2);
      expect(event.choices.length).toBeLessThanOrEqual(3);
      const page = pageOf(at(id));
      if (!("at" in page) || page.at !== "event") throw new Error("no event");
      for (const c of page.choices) {
        expect(c.price).not.toBe("");
        expect(c.gain).not.toBe("");
        expect(c.open, `${id} ${c.id}`).toBe(true);
        const said = `${c.price} ${c.gain}`;
        const n = (re: RegExp): number => Number(re.exec(said)?.[1] ?? 0);
        const before = at(id);
        let s = press(before, `choose:${c.id}`);
        const fought = /Win a/.test(said);
        if (fought) {
          s = press(s, "f:win");
          s = press(s, (quick.legal(s)[0] as { key: string }).key);
        }
        const won = fought ? s.tally.goldEarned - before.tally.goldEarned - n(/Get (\d+) coins/) : 0;
        expect(s.gold - before.gold, said).toBe(n(/Get (\d+) coins/) - n(/Pay (\d+) coins/) + won);
        // A hard fight's own artifact may be the one that strengthens the hull.
        const keel = s.artifacts.some((a) => a.id === "keel") ? 10 : 0;
        expect(s.healthMax - before.healthMax, said).toBe(keel - n(/Lose (\d+) max hull/));
        const crew = fought ? book.numbers.rules.mends : 0;
        expect(s.health - before.health, said).toBe(keel + (/Repair all/.test(said) ? 30 : Math.min(30, crew + n(/Repair (\d+)/))) - n(/Lose (\d+) hull/));
        expect(s.begins.length > 0, said).toBe(/in the (next|last) fight/i.test(said));
        expect(s.promises.length > 0, said).toBe(/You'll/.test(said));
        const deck = (x: RunState): number => x.deck.length;
        if (!fought) expect(deck(s) - deck(before), said).toBe((said.match(/goes into your deck/g) ?? []).length - (said.match(/leaves your deck/g) ?? []).length);
        const [ask] = s.asks;
        const asks = /one of three/.test(said) ? { ask: "offer", artifacts: null } : /(Throw out|Tune up)/.test(said) ? { ask: "pick" } : undefined;
        if (asks) expect(ask, said).toMatchObject(asks);
        else if (!said.includes("Papers")) expect(ask, said).toBeUndefined();
      }
      expect(pageOf(press(at(id), "leave"))).toEqual({ at: "chart" });
    }
  });

  test("at every stop something can be done without a coin", () => {
    for (const [id] of all) expect(quick.legal({ ...at(id), gold: 0 }).length, id).toBeGreaterThanOrEqual(2);
  });

  test("a price that cannot be paid is shown and cannot be chosen", () => {
    const poor = { ...at("lemonade"), gold: 10 };
    const page = pageOf(poor) as { choices: readonly { id: string; open: boolean }[] };
    expect(page.choices.map((c) => c.open)).toEqual([true, false, true]);
    expect(quick.legal(poor).map((a) => a.key)).toEqual(["choose:cup", "choose:wash", "leave"]);
  });

  test("none comes twice in a run, and one that was promised is the first stop of the next road and of no other", () => {
    let kept = 0;
    for (const seed of seeds(40)) {
      const met: { id: string; act: number }[] = [];
      let owed: { id: string; act: number }[] = [];
      wander(seed, (s, events) => {
        if (events.some((e) => e.e === "stop" && e.kind === "unknown" && s.path.length > 0)) {
          const due = owed.filter((p) => p.act < s.act);
          expect(due.length).toBeLessThanOrEqual(1);
          if (due.length > 0) {
            expect(s.place).toEqual({ at: "event", id: due[0]?.id });
            kept++;
          }
        }
        if (events.some((e) => e.e === "stop" && e.met === "event") && s.place.at === "event") {
          const { id } = s.place;
          if (book.events[id]?.after) expect(owed.map((p) => p.id)).toContain(id);
          met.push({ id, act: s.act });
        }
        owed = [...s.promises];
      });
      expect(new Set(met.map((m) => m.id)).size).toBe(met.length);
      for (const m of met) expect(book.events[m.id]?.acts ?? [m.act]).toContain(m.act);
    }
    expect(kept).toBeGreaterThan(5);
  });

  test("somebody's bag cannot be thrown out before they come back for it", () => {
    const s = press(at("yardSale"), "choose:sell");
    const uids = quick.legal(s).flatMap((a) => (a.do === "pick" ? [a.uid] : []));
    expect(uids).toHaveLength(s.deck.length - 2);
    expect(uids).not.toContain("x0");
  });
});

describe("artifacts", () => {
  const holding = (s: RunState, id: string): RunState => ({ ...s, artifacts: [{ id, counts: {} }] });

  test("act when their moment comes, and bend the numbers the pages show", () => {
    const fight = find((s) => s.place.at === "fight" && s.asks.length === 0 && s.healthMax - s.health >= 20 && (s.place as { rank: string }).rank === "fight");
    expect(press(holding(fight, "surgeon"), "f:win").health - press({ ...fight, artifacts: [] }, "f:win").health).toBe(4);

    const shop = find((_, page) => "at" in page && page.at === "shop");
    const prices = (s: RunState): number[] => (pageOf({ ...s, gold: 999 }) as { cards: readonly { price: number }[] }).cards.map((c) => c.price);
    expect(prices(holding(shop, "ledger"))).toEqual(prices({ ...shop, artifacts: [] }).map((p) => Math.round(p * 0.8)));

    const dock = find((_, page) => "at" in page && page.at === "rest");
    const overhaul = press({ ...holding(dock, "crane"), health: 40 }, "rest:overhaul");
    expect(overhaul.health).toBe(40);
    const [one, two] = quick.legal(overhaul).map((a) => a.key);
    const overhauled = press(overhaul, one as string, two as string);
    expect(overhauled).toMatchObject({ health: 34, place: { at: "chart" }, asks: [] });
    expect(overhauled.tally.upgraded - dock.tally.upgraded).toBe(2);
    expect((pageOf(holding(dock, "furnace")) as { offers: readonly { mends: number }[] }).offers[0]?.mends).toBe(0);
    expect(quick.observe(holding(dock, "furnace")).rules["sides"]).toBe(1);
  });

  test("count across the run: every third card taken upgrades one", () => {
    let s = holding(begin(1), "whetstone");
    s.asks = [];
    const picks: number[] = [];
    let taken = 0;
    while (taken < 6) {
      const [act] = quick.legal(s).filter((a) => a.do !== "leave");
      const key = s.place.at === "fight" && s.asks.length === 0 ? "f:win" : ((act ?? { key: "leave" }) as { key: string }).key;
      const took = key.startsWith("card:");
      s = press(s, key);
      if (!took) continue;
      taken++;
      if (s.asks.some((a) => a.ask === "pick")) picks.push(taken);
    }
    expect(picks).toEqual([3, 6]);
  });
});

describe("between acts", () => {
  test("the hull is mended as the page says, a new chart opens on no fight, and the last boss ends the run", () => {
    for (const difficulty of ["hard", "regular"] as const) {
      const acts: number[] = [];
      const end = wander(7, (s) => {
        const page = pageOf(s);
        if (!("at" in page) || page.at !== "seam") return;
        const next = press({ ...s, artifacts: [] }, "on");
        expect(next.health - s.health).toBe(page.mends);
        expect(page.mends).toBe(Math.round((s.healthMax - s.health) * (difficulty === "hard" ? 0.75 : 1)));
        expect(next.act).toBe(s.act + 1);
        expect(next.path).toEqual([]);
        expect(pageOf(next)).toEqual({ at: "chart" });
        acts.push(s.act);
      }, "graze", begin(7, difficulty));
      expect(acts).toEqual([1, 2]);
      expect(end.act).toBe(3);
      expect(end.tally.won.boss).toBe(3);
    }
  });

  test("Regular is Hard with foes that hit a tenth less", () => {
    const hits = (difficulty: "regular" | "hard"): number => quick.observe(begin(1, difficulty)).rules.foeHits;
    expect(hits("regular")).toBeCloseTo(hits("hard") * 0.9);
  });
});

test("the fight's forecast is what ending the turn does, and what is hidden in it stays hidden", () => {
  const d = loose(5);
  const { door } = book;
  for (const seed of seeds(6)) {
    let s = run.newRun({ seed, difficulty: "hard" });
    while (s.place.at !== "fight" || s.asks.length > 0) s = (run.step(s, pick(d, run.legal(s)).key) as { state: RunState }).state;
    let f = s.place.fight;
    for (let i = 0; i < 80 && door.over(f) === null; i++) {
      const end = door.read(f, "end");
      if (!end) throw new Error("no end");
      expect(door.see(door.forecast(f))).toEqual(door.see(door.step(f, end).state));
      expect(door.see(door.guess(f, i))).toEqual(door.see(f));
      f = door.step(f, pick(d, door.legal(f))).state;
    }
  }
});
