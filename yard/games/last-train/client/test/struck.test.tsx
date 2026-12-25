// What a turn will do, read off the fight's drawn page at a glance: the blow on the carriage it lands on and the torn card
// of one it destroys (client/struck.tsx), and the skull before or after a foe's own signs (client/ahead.tsx
// `asItFalls`). Each is held to what the engine then does when the turn is ended. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/struck.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { elements } from "./elements.ts";
import type { El } from "./elements.ts";

const boxes = (["desk", "phone"] as const).map((form) => {
  const r = boxFor(form === "desk" ? { w: 1728, h: 934 } : { w: 844, h: 390 }, form, true);
  if (!r.ok) throw new Error(`no ${form}`);
  return { form, box: r.box };
});

function storeOf(s: LtState, clock = new ManualClock()): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock, storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const drawn = (store: Store<Shape>, box = boxes[0]!.box): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: store.getSnapshot().model, send: sendOf(store) })));

/** The fight's page as it is drawn, by its tags' attributes. */
function page(s: LtState, box = boxes[0]!.box) {
  const html = drawn(storeOf(s), box);
  type Tag = Readonly<Record<string, string>>;
  // The line through a chip has the mark of a carriage's signs, with no carriage.
  const tags = [...html.replaceAll('data-struck=""', "").matchAll(/<[a-zA-Z][\w-]*([^>]*)>/g)].map((m): Tag => Object.fromEntries([...m[1]!.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1]!, x[2]!])));
  const sign = (t: Tag): string => `${t["data-chip-misses"] === undefined ? "" : "out: "}${t["data-chip-glyph"]}${t["data-chip-n"] === undefined ? "" : ` ${t["data-chip-times"] === "1" ? "" : `${t["data-chip-times"]}x`}${t["data-chip-n"]}`}`;
  /** The chips after the tag that has `mark`, up to the next that has it or a plate: each as its sign, or as `said`. */
  const chips = (mark: string, said: (t: Tag) => string = sign): Record<string, string[]> => {
    const out: Record<string, string[]> = {};
    let on: string[] | null = null;
    for (const t of tags) {
      if (t[mark] !== undefined) on = out[t[mark]] = [];
      else if (["data-plate-of", "data-intent-of", "data-struck", "data-card-uid", "data-then-act"].some((x) => t[x] !== undefined)) on = null;
      else if (on !== null && t["data-chip-glyph"] !== undefined) on.push(said(t));
    }
    return out;
  };
  return {
    /** By carriage, what is said there. */
    struck: chips("data-struck"),
    /** By carriage, what each sign there says under the pointer. */
    tips: chips("data-struck", (t) => t["data-tip-line"] ?? ""),
    /** By foe, its own signs. */
    means: chips("data-intent-of"),
    torn: [...new Set(tags.flatMap((t) => (t["data-torn"] === undefined ? [] : [Number(t["data-torn"])])))],
    skulls: tags.flatMap((t) => (t["data-falls"] === undefined ? [] : [`e${t["data-falls"]}`])),
  };
}

/** A card of the pack, or the Ear Tag, Hard's own, which no reward offers. */
type Kind = CardKey | "ear_tag";
const started = (key: FightKey, deck: readonly Kind[], flatcars = 5, fittings: readonly FittingKey[] = []): GameState => fightStart(game, { caseId: fight(key), deck: deck.map((k) => ({ card: card(k as CardKey), tier: 0 })), relics: fittings.map(fitting), hp: 60, maxHp: 80, flatcars, seed: 11 });
const at = (inner: GameState): LtState => ({ inner, seam: [] });
const legal = (s: LtState): string[] => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string);
function press(s: LtState, key: string): LtState {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}
/** Each foe about to make the move of this name, those of its order that it has. */
const meaning = (s: GameState, moves: readonly string[]): GameState =>
  edit(s, (es) => {
    for (const e of es.enc.enemies) {
      const a = game.content.enemies[e.enemy]!.pattern.actions.find((x) => moves.includes(x.name));
      if (a !== undefined) e.intent = { ...e.intent!, action: a.id };
    }
  }, game);
/** These cards coupled from the front, out of wherever they are. */
function coupled(s: GameState, cars: readonly Kind[]): GameState {
  return edit(s, (es, t) => {
    const { piles } = es.enc;
    for (const k of cars) {
      const uid = Object.values(es.run.deck).find((c) => c.card === card(k as CardKey) && !Object.values(t.cars).includes(c.uid))!.uid;
      for (const p of ["hand", "unseen", "window", "discard"] as const) (piles[p] as unknown[]).splice(0, piles[p].length, ...(piles[p] as readonly unknown[]).filter((x) => (typeof x === "object" ? (x as { uid: number }).uid : x) !== uid));
      piles.exhausted.push(uid);
      t.cars[String(Object.keys(t.cars).length + 1) as never] = uid;
      t.order.push(uid);
    }
  }, game);
}
const DECK: readonly Kind[] = ["brace", "train_robbery", "coal_shovel", "ear_tag", "headbutt", "headbutt", "brace", "brace"];
const uidOn = (s: LtState, flatcar: number): number => trainOf(s.inner)!.cars[String(flatcar) as never] as unknown as number;

describe("the carriage that will be hit says so itself", () => {
  // Regression (a player's run, 2026-12-23): she laid an Ear Tag at the back as a buffer against the Bronc Rider, who goes
  // for the hardest hitter in the middle. Thin corners stood round that one, and nothing at it said a blow or its loss.
  it("a buffer at the back takes nothing from a foe that goes for the hardest hitter: the number stands on that one, its card torn", () => {
    const s = at(meaning(coupled(started("a1_paint", DECK), ["brace", "train_robbery", "coal_shovel", "ear_tag"]), ["Break the Wild One"]));
    const said = client.engine.observe(s).fight!.end!;
    const act = said.acts.find((a) => a.hits.some((h) => h.struck !== null))!;
    for (const { form, box } of boxes) {
      const p = page(s, box);
      expect(p.struck, form).toEqual({ "2": [`car-hit ${act.hits[0]!.amount}`] });
      expect(p.torn, form).toEqual([uidOn(s, 2)]);
      // Once on the page: over the foe stands for whom it goes, with no number.
      expect(p.means[`e${act.foe}`], form).toContain("car-hit");
    }
    const after = press(s, "endTurn:");
    expect(trainOf(after.inner)!.cars["2" as never]).toBeUndefined();
    expect(uidOn(after, 4)).toBe(uidOn(s, 4));
  });

  // Regression (a player's look at the Devil's table, 2026-12-24): with the Big Stack bolted on, the sign on the carriage said
  // 42 and its explanation 43; with the Iron Couplings, that a carriage takes up to 10 of a hit where it took 20.
  it("its explanation has the numbers of the sign and of the hit, with what is bolted on", () => {
    const said = (fittings: readonly FittingKey[], cars: readonly Kind[] = ["brace", "headbutt"]) => {
      const p = page(at(meaning(coupled(started("a3_devil_table", cars.length > 0 ? [...DECK, ...cars] : DECK, 5, fittings), cars), ["I'll Have That One"])));
      const [[flatcar, [sign]]] = Object.entries(p.struck) as [[string, string[]]];
      return { n: Number(sign!.split(" ")[1]), tip: p.tips[flatcar]!.join(" ") };
    };
    const [bare, stack, irons] = [said([]), said(["big_stack"]), said(["iron_couplings"])];
    expect([bare.n - stack.n, irons.n - bare.n]).toEqual([1, 0]);
    for (const x of [bare, stack, irons]) expect(x.tip).toContain(`: ${x.n} damage to the carriage`);
    expect([bare, stack, irons].map((x) => /takes up to (\d+) of it/.exec(x.tip)?.[1])).toEqual(["10", "10", "20"]);
  });

  it("each of three foes at its own carriage, and one that Block stops whole leaves its card whole", () => {
    const three = meaning(coupled(started("a3_outriders", DECK), ["headbutt", "brace", "coal_shovel"]), ["Out of the Blue", "Whitewash", "Yellow Streak"]);
    const s = at(edit(three, (es) => { es.enc.enemies.splice(3); es.enc.player.block = 12; }, game));
    const p = page(s);
    const end = client.engine.observe(s).fight!.end!;
    expect(p.struck).toEqual(Object.fromEntries(end.acts.map((a, i) => [String(i + 1), [`car-hit ${a.hits[0]!.amount}`]])));
    expect(p.torn).toEqual([uidOn(s, 2), uidOn(s, 3)]);
    const cars = trainOf(press(s, "endTurn:").inner)!.cars;
    expect(Object.keys(cars)).toEqual(["1"]);
  });

  it("a Vulture's bag stands on the carriage that gained the most Block in the last pass, its number under the pointer, and on the back one while none did", () => {
    const birds = (gained: readonly number[]): LtState =>
      at(edit(meaning(coupled(started("a3_birds", DECK), ["headbutt", "brace", "coal_shovel"]), ["Circle"]), (es, t) => {
        t.lastBlock = Object.fromEntries([1, 2, 3].flatMap((f, i) => ((gained[i] ?? 0) > 0 ? [[String(t.cars[String(f) as never]), gained[i]!]] : [])));
        const bag = game.content.enemies[es.enc.enemies[2]!.enemy]!.pattern.actions.find((x) => x.name === "Doggy Bag")!;
        es.enc.enemies[2]!.intent = { ...es.enc.enemies[2]!.intent!, action: bag.id };
        es.enc.player.block = 99;
      }, game));
    /** The carriage it stands on, what is under the pointer there, and the one that is gone once the turn has ended. */
    const reads = (s: LtState) => {
      const said = Object.entries(page(s).struck).filter(([, chips]) => chips.some((c) => c.startsWith("hook")));
      expect(said).toHaveLength(1);
      const [flatcar] = said[0]!;
      const taken = uidOn(s, Number(flatcar));
      expect(Object.values(trainOf(press(s, "endTurn:").inner)!.cars)).not.toContain(taken);
      return [Number(flatcar), page(s).tips[flatcar]!.find((x) => x.startsWith("Doggy Bag"))];
    };
    const line = (which: string) => expect.stringContaining(`takes ${which} off the train.`);
    expect(reads(birds([0, 6, 0]))).toEqual([2, line("carriage 2, which just gained the most Block,")]);
    expect(reads(birds([4, 6, 9]))).toEqual([3, line("carriage 3, which just gained the most Block,")]);
    // None did: the back one, and the one laid behind it as soon as it is.
    const none = birds([]);
    const said = line("your back carriage (none just gained Block)");
    expect(reads(none)).toEqual([3, said]);
    const laid = press(none, legal(none).find((k) => k.startsWith("lay:") && k.endsWith("@4"))!);
    expect(Object.entries(page(laid).struck).filter(([, chips]) => chips.some((c) => c.startsWith("hook"))).map(([f]) => f)).toEqual(["4"]);
  });

  it("moves to a card the moment it is laid in the way, and stands over the foe, for her, while there is no carriage", () => {
    const s = at(edit(started("a2_committee", ["brace", "brace", "headbutt", "headbutt", "headbutt"]), (es) => void es.enc.enemies.splice(2), game));
    const [man] = Object.keys(page(s).means);
    expect(page(s).struck).toEqual({});
    expect(page(s).means[man!]![0]).toMatch(/^hit \d+$/);
    const lay = (x: LtState, n: number): LtState => press(x, legal(x).find((k) => k.startsWith("lay:") && k.endsWith(`@${n}`))!);
    const [third, front] = [lay(s, 3), lay(lay(s, 3), 2)];
    expect(Object.keys(page(third).struck)).toEqual(["3"]);
    expect(page(third).means[man!]![0]).toBe("car-hit");
    expect(Object.keys(page(front).struck)).toEqual(["2"]);
  });
});

/** A fight's page after END TURN, its turn played out: what the page keeps of the step is there, as after a player's press. */
function played(s: LtState, box = boxes[0]!.box): readonly El[] {
  const clock = new ManualClock();
  const store = storeOf(s, clock);
  store.send({ kind: "act", key: "endTurn:" as never });
  for (let ms = 0; store.getSnapshot().shell.busy && ms < 20000; ms += 100) clock.advance(100);
  expect(store.getSnapshot().shell.busy).toBe(false);
  return elements(drawn(store, box));
}

describe("a carriage destroyed in the last turn", () => {
  // Regression (a stranger's look, 2026-12-24): a dashed box stood on it with the sign of the blow that had taken it, the
  // same as of a blow to come, and she kept her cards off that carriage for nothing.
  it("bears no sign, for each sign of a blow is one to come, and says what took it where it is pointed at", () => {
    const s = at(edit(meaning(coupled(started("a1_heelers", DECK), ["brace", "headbutt", "coal_shovel"]), ["Nip the Heels"]), (es) => void es.enc.enemies.splice(1), game));
    for (const { form, box } of boxes) {
      const els = played(s, box);
      const within = (e: El, attr: string): boolean => e.attrs[attr] !== undefined || (e.parent !== null && within(e.parent, attr));
      const blows = els.filter((e) => e.attrs["data-glyph"] === "car-hit");
      expect(blows.filter((e) => !["data-intent-of", "data-then-act", "data-struck"].some((x) => within(e, x))), form).toEqual([]);
      const gone = els.find((e) => e.attrs["data-free-flatcar"] === "3")!;
      expect([gone.attrs["data-tip"], gone.attrs["aria-label"], gone.kids.length], form).toEqual(["Carriage 3: destroyed", "Carriage 3: destroyed", 0]);
      expect(gone.attrs["data-tip-line"], form).toMatch(/^Heeler destroyed it: a hit got past your Block\. Coal Shovel went to your discard pile\./);
      expect(els.find((e) => e.attrs["data-free-flatcar"] === "4")!.attrs["data-tip"], form).toBe("Carriage 4: empty");
    }
  });
});

describe("the small card over a carriage", () => {
  // Regression (a stranger's look, 2026-12-24): the one that activates first wore a yellow frame and number, said nowhere,
  // and was taken for the one a foe goes for, the more as an Outrider shoots "your first yellow carriage".
  it("is drawn alike on every carriage, its own card's paint apart", () => {
    const s = at(coupled(started("a1_heelers", DECK), ["brace", "headbutt", "coal_shovel"]));
    for (const { form, box } of boxes) {
      const els = elements(drawn(storeOf(s), box));
      const cards = els.filter((e) => e.attrs["data-card-zone"]?.startsWith("car:"));
      expect(cards.length, form).toBe(3);
      expect(new Set(cards.map((e) => e.attrs["style"])).size, form).toBe(1);
      expect(new Set(els.filter((e) => e.attrs["data-flatcar-number"] !== undefined).map((e) => e.attrs["style"])).size, form).toBe(1);
      // White, blue and yellow.
      expect(new Set(cards.map((e) => /border:[^;]*/.exec(e.kids[0]!.attrs["style"]!)![0])).size, form).toBe(3);
    }
  });
});

describe("the first turn", () => {
  // Regression (a player's run, 2026-12-22): on turn 1 a card a Berth had coupled was shown as nobody's aim though two foes
  // went for it, and an Armour Plate there gave no Block: the aims were counted before the Berths couple on.
  it("shows the blow on a Berth's card, and an Armour Plate counts the carriage aimed at", () => {
    const s = at(fightStart(game, { caseId: fight("a2_committee"), deck: (["brace", "brace", "headbutt", "headbutt", "headbutt", "armour_plate"] as const).map((k) => ({ card: card(k), tier: 0 })), relics: [], berths: { berth_1: "armour_plate" }, hp: 60, maxHp: 80, flatcars: 4, seed: 11 }));
    expect(Object.keys(page(s).struck)).toEqual(["1"]);
    const { screen } = client.engine.observe(s).inner;
    // 2, and 3 for the one carriage they go for.
    expect(screen.view === "encounter" ? screen.block : null).toBe(5);
  });
});

describe("the skull and the blow", () => {
  /** A dog that bites the back carriage, with so much health left, and a card that hits coupled. */
  const dog = (hp: number): LtState => at(edit(meaning(coupled(started("a1_heelers", DECK), ["brace", "headbutt", "coal_shovel"]), ["Nip the Heels"]), (es) => { es.enc.enemies.splice(1); es.enc.enemies[0]!.hp = hp; }, game));

  // Regressions (three players' runs, 2026-12-23 and 24): with the skull alone on both she took 3 from one she held for dead, and
  // told apart by a second skull behind an arrow they were taken for the same.
  it("a foe the train fells only after it has struck wears the skull, and its blow stands as it is", () => {
    const s = dog(1);
    const foe = client.engine.observe(s).inner.screen as unknown as { readonly enemies: readonly { readonly uid: number }[] };
    const id = `e${foe.enemies[0]!.uid}`;
    const p = page(s);
    expect(p.skulls).toEqual([id]);
    expect(p.means[id]).toEqual(["car-hit", "grit 1"]);
    expect(p.struck["3"]).toEqual([expect.stringMatching(/^car-hit \d+$/)]);
    // And so it goes: the carriage is lost, and the foe falls in the pass after.
    const after = press(s, "endTurn:");
    expect(trainOf(after.inner) === null || trainOf(after.inner)!.cars["3" as never] === undefined).toBe(true);
    expect(after.inner.screen.screen === "encounter" && after.inner.screen.enc.outcome === null).toBe(false);
  });

  it("one felled before it can act wears the same skull and no other, its blow struck out with its number, and the carriage has none", () => {
    let s = dog(1);
    s = press(s, legal(s).find((k) => {
      const uid = /^lay:(\d+)@4$/.exec(k)?.[1];
      return uid !== undefined && String(s.inner.run.deck[uid as never]!.card) === card("headbutt");
    })!);
    const p = page(s);
    const [foe] = p.skulls;
    expect(p.skulls).toHaveLength(1);
    for (const { box } of boxes) expect(page(s, box).means[foe!]).toEqual([expect.stringMatching(/^out: car-hit \d+$/), "out: grit 1"]);
    expect([p.struck, p.torn]).toEqual([{}, []]);
  });

  // Regression (two walks, 2026-12-23): the turn is shown until it has played out, and the page went blank as a foe who had
  // struck fell in it and as the blow landed that ended the run: nobody had a place there any more.
  it("is drawn at every moment of the turn that ends the fight, won by a foe's fall after its blow or lost to one", () => {
    const last = at(edit(started("a1_gate", ["brace", "brace", "brace", "brace", "brace"]), (es) => { es.run.hp = 1; }, game));
    for (const [s, over] of [[dog(1), "reward"], [last, "over"]] as const) {
      const clock = new ManualClock();
      const store = storeOf(s, clock);
      for (let turn = 0; turn < 3 && store.getSnapshot().obs!.inner.screen.view === "encounter"; turn++) {
        store.send({ kind: "act", key: "endTurn:" as never });
        for (let ms = 0; store.getSnapshot().shell.busy && ms < 20000; ms += 100) {
          drawn(store);
          clock.advance(100);
        }
      }
      expect(store.getSnapshot().obs!.inner.screen.view).toBe(over);
    }
  });
});
