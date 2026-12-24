// The stops that ask something of her on their page (stop.tsx, pages.tsx `seamPictures`), on the desk and on the phones: every
// stop can be answered from what is drawn, a choice's signs are what it does, and what she takes, leaves and owes is seen.
// What a choice does is test/road.test.ts's; what a press looks like in a browser is not these tests' to show. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/stop.test.tsx

import { afterEach, describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { story } from "../../bible/story.ts";
import { BILLED } from "../../content/flags.ts";
import { EVENTS, EVENT_KEYS } from "../../content/events/index.ts";
import { game } from "../../content/index.ts";
import type { RiderKey } from "../../content/riders.ts";
import { stopNow } from "../../mechanics/road/index.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { runTrain, take, walkTo, winFight } from "../../test/helpers/chart-walk.ts";
import type { Run } from "../../test/helpers/road-stops.ts";
import { asks, between, changed, choose, standing } from "../../test/helpers/road-stops.ts";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import { SELL_OPEN } from "../shop.tsx";
import { BILL } from "../road.tsx";
import type { Model, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { oneOn } from "../chart.tsx";
import { postLay } from "../milepost.tsx";
import { CARRIAGES, LIP } from "../wreck.tsx";
import { STOP_LOW, askedMark, givenLaid, givenMarks, leftAfter, linesAt, stopStaging, whichWords } from "../stop.tsx";
import { wayKey, waysOf } from "../stopnow.ts";
import { aspectDrawn, shownOf } from "../staged.tsx";
import { PHONES, attr, drawnAt, esc, redraw, redrawOver, tagsWith } from "./page-at.tsx";

afterEach(() => setInputKind("mouse", undefined));

const BOXES: readonly (readonly [Form, Size])[] = [
  ["desk", { w: 1728, h: 934 }],
  ["desk", { w: 1024, h: 768 }],
  ...PHONES.map((s) => ["phone", s] as const),
];
const PLAY: Run = { cards: ["steam_hammer", "cowhand", "coal_shovel", "dead_mans_switch"], fittings: ["big_stack", "cab_lantern"] };

/** A run standing at each stop of the road there is, every Unknown stop's scene and the Devil's offers among them. */
const stops = (x: Run): readonly (readonly [string, GameState])[] => [
  ...EVENT_KEYS.map((k) => [k, standing("unknown", { ...x, act: EVENTS[k].act, stands: k })] as const),
  ...([1, 2] as const).map((act) => [`deal-${act}`, standing("unknown", { ...x, act, stands: "deal" })] as const),
  ...([1, 2, 3] as const).flatMap((act) => [[`pickup-${act}`, standing("pickup", { ...x, act })] as const, [`wreck-${act}`, standing("find", { ...x, act })] as const]),
];

/** The page a run stands at, on a box of `form`. */
function at(state: GameState, form: Form, size: Size) {
  return drawnAt("run-pickup", size, form, form === "phone" ? "touch" : "mouse", (s) => {
    s.loadFixture({ inner: state, seam: [] });
    s.settleNow();
  });
}
/** Takes a choice of the stop by its payload after "road:", as its control does. */
function press(store: Store<Shape>, key: string): void {
  const refused = store.press(key as never);
  if (refused !== null) throw new Error(`${key}: ${String(refused)}`);
  store.settleNow();
}
const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;
const controls = (markup: string, key: string): number => tagsWith(markup, { "data-action-key": key }).length;
const told = (markup: string): string => markup.replace(/<style>.*?<\/style>/gs, "").replace(/<[^>]*>/g, "");
const times = (text: string, x: string): number => text.split(x).length - 1;
const drawn = (markup: string, art: string): number => tagsWith(markup, { "data-stood": art }).length;

describe("a stop on its page", () => {
  it("draws every choice she may take as its control, a way past always among them", () => {
    for (const [name, s] of stops(PLAY)) {
      const { choices, past } = waysOf(asks(s));
      for (const [form, size] of BOXES) {
        const { markup, model } = at(s, form, size);
        const where = `${name} on ${form} ${size.w}x${size.h}`;
        const legal = model.legal.map((l) => l.key);
        expect(legal.filter((k) => k.startsWith("mech:train:road:")), where).toEqual([...choices, past].map(wayKey));
        for (const k of legal) expect(controls(markup, k), `${where}: ${k}`).toBe(1);
      }
    }
  });

  // Regression (2026-12-22, a phone of 844 by 390): every painted stop kept the same part of its picture, and the Bum Steer at
  // the points had no horns, the Cash Cow no head and the Devil no hat as they spoke.
  it("shows whoever speaks in a painted stop, head and all, under the bar and over what is said", () => {
    // From the top of the head to the chin, as shares of the picture's height.
    const HEADS: Readonly<Record<string, readonly [number, number]>> = {
      "deal-1": [0.015, 0.17], "deal-2": [0.035, 0.18], "a1-desk": [0.57, 0.69], "a1-form": [0.32, 0.42], "a1-points": [0.09, 0.29], "a1-sorry": [0.31, 0.56], "a1-yard": [0.26, 0.37],
      "a2-bar": [0.32, 0.51], "a2-grill": [0.5, 0.65], "a2-store": [0.36, 0.48], "a2-union": [0.27, 0.37], "a2-wages": [0.5, 0.61],
      "a3-auction": [0.1, 0.24], "a3-camp": [0.32, 0.46], "a3-moon": [0.5, 0.6], "a3-tent": [0.28, 0.42], "a3-wait": [0.27, 0.38], "a3-wreck": [0.53, 0.65],
    };
    const BAR = 48;
    /** Where what is said begins on a phone, of the room under the bar. */
    const SAID = 0.7;
    for (const [name, s] of stops(PLAY)) {
      const head = HEADS[name];
      if (head === undefined) continue;
      for (const [form, size] of BOXES) {
        const box: Size = { w: size.w, h: size.h - BAR };
        const { staging } = stopStaging(pageObs(modelOf(at(s, form, size).store))!, { kind: "unknown", key: name.startsWith("deal") ? "deal" : name }, box, STOP_LOW[form === "phone" ? "phone" : "desk"]);
        const shown = shownOf(box, staging.low!);
        const where = `${name} on ${form} ${size.w}x${size.h}`;
        expect(shown.top, where).toBeLessThanOrEqual(head[0]);
        if (form === "phone") expect((head[1] - shown.top) / shown.h, where).toBeLessThanOrEqual(SAID);
      }
    }
  });

  it("a choice she can't pay for is no control, and says what she has", () => {
    const poor = standing("unknown", { act: 1, stands: "a1-desk", money: 12 });
    const claim = asks(poor).ways.find((w) => !w.can)!;
    for (const [form, size] of BOXES) {
      const { markup } = at(poor, form, size);
      expect(controls(markup, wayKey(claim))).toBe(0);
      expect(told(markup)).toContain(esc(claim.name));
      expect(told(markup)).toContain("You have 12.");
    }
  });

  it("the auction's bid says it takes all her money, and the least it takes where she has less", () => {
    for (const [money, says] of [[310, "All: −310"], [65, "All, 120 at the least"]] as const)
      for (const [form, size] of BOXES) expect(told(at(standing("unknown", { act: 3, stands: "a3-auction", money }), form, size).markup), form).toContain(says);
  });

  it("the auction's sale says what each thing pays, and how many of a card she has, before one is picked", () => {
    const s = choose(standing("unknown", { act: 3, stands: "a3-auction", cards: ["cowhand", "cowhand", "rivet_gun"], fittings: ["salt_lick"] }), "sell").state;
    const { deck } = observe(game, s).run;
    for (const [form, size] of BOXES) {
      const things = at(s, form, size).markup.split(/(?=<button[^>]*data-control="pick-out:)/).slice(1);
      expect(things.length, form).toBe(waysOf(asks(s)).choices.length);
      for (const t of things) expect(t, form).toMatch(/data-tag="can".*?\+\d+</s);
      const hands = things.find((t) => t.includes('data-card="Cowhand"'))!;
      expect(attr(hands, "data-copies"), form).toBe(String(deck.filter((c) => String(c.card) === "cowhand").length));
      expect(attr(hands, "data-count"), form).toBe(attr(hands, "data-copies"));
    }
  });

  // Regression (a player's look, 2026-12-23): a choice shut for want of a plain fight ahead, or of a card to give, said "Not now."
  it("a choice that is shut for any other reason says which", () => {
    // Every plain fight of the line is behind her.
    const last = standing("unknown", { act: 1, stands: "a1-desk", money: 200 });
    last.run.map = { ...last.run.map!, stops: last.run.map!.stops.map((s) => (s.kind === "fight" ? { ...s, kind: "water" as const, case: null } : s)) };
    const bare = standing("unknown", { act: 3, stands: "a3-wait", cards: [] });
    bare.run.relics = [];
    for (const [s, why] of [[last, "There is no plain fight left ahead."], [bare, "You have no rare card and no fitting."]] as const) {
      expect(asks(s).ways.filter((w) => !w.can).map((w) => w.short)).toContain(why);
      for (const [form, size] of BOXES) expect(told(at(s, form, size).markup)).toContain(why);
    }
  });

  // Regression (a player's look, 2026-12-23): nothing on the page said where she was, though the chart and the page after it did.
  it("is headed with its name, the one the chart has for it", () => {
    for (const [name, s] of stops(PLAY))
      for (const [form, size] of BOXES) {
        const { markup } = at(s, form, size);
        const title = story.scenes.find((x) => x.key === name.replace(/^deal-(\d)$/, "a$1-deal"))?.title ?? (name.startsWith("pickup") ? "Pick-up" : "Wreck");
        expect(/data-region="stop-name"[^>]*><h2[^>]*>([^<]*)</.exec(markup)?.[1], `${name} on ${form}`).toBe(esc(title));
      }
  });

  it("the signs on a choice add up to what it does to her health, money and train", () => {
    let held = 0;
    for (const [name, s] of [...stops({ ...PLAY, hp: 40 }), ...[7, 8].map((n) => [`pickup at ${n}`, standing("pickup", { ...PLAY, hp: 40, train: { flatcars: n } })] as const)]) {
      const { markup } = at(s, "desk", BOXES[0]![1]);
      for (const w of waysOf(asks(s)).choices) {
        const after = choose(s, w.payload.slice("road:".length)).state;
        // One that asks which card or fitting first does nothing until that is answered.
        if (after.screen.screen === "board" && after.run.map?.at === s.run.map?.at && observe(game, after).legal.some((l) => l.key.includes("road:it/"))) continue;
        const { marks } = givenMarks(w.gives);
        const asked = askedMark(w.asks);
        const all = [...(asked === null ? [] : [asked]), ...marks];
        for (const m of all) expect(told(markup), `${name} ${w.name}`).toContain(m.text);
        const sum = (glyph: string): number => all.filter((m) => m.glyph === glyph).reduce((n, m) => n + (m.text.includes("/") ? 0 : Number(/[−+]?\d+/.exec(m.text)![0].replace("−", "-"))), 0);
        const did = changed(s, after);
        // Health for good is felt only by one at full health; a heal to full has no sign but its words.
        const words = `${w.asks} ${w.gives}`;
        if (!/for good|to full/.test(words)) expect(did.health ?? 0, `${name} ${w.name}: health`).toBe(sum("health"));
        expect(did.money ?? 0, `${name} ${w.name}: money`).toBe(sum("gold"));
        expect(did.carriages ?? 0, `${name} ${w.name}: carriages`).toBe(sum("flatcar"));
        held += all.length;
      }
    }
    expect(held).toBeGreaterThan(20);
  });

  // Regression (a player's run, 2026-12-23): Death's "A rare card or a fitting" was read as what he gives.
  it("a price in words says that it is taken", () => {
    let held = 0;
    for (const [name, s] of stops(PLAY)) {
      const words = [...new Set(asks(s).ways.map((w) => w.asks))].filter((x) => x !== "" && askedMark(x) === null);
      for (const [form, size] of BOXES) {
        const markup = told(at(s, form, size).markup);
        // The card his bill goes on is shown beside the choices, and not said again on them.
        for (const x of words) expect(markup, `${name} on ${form} ${size.w}x${size.h}`).toContain(esc(`Takes ${x.split(" on ")[0]!}`));
      }
      held += words.length;
    }
    expect(held).toBeGreaterThan(0);
  });

  it("the Devil's offers show the card his bill goes on, whole, with what he takes said once", () => {
    for (const act of [1, 2] as const) {
      const s = standing("unknown", { act, stands: "deal", cards: ["steam_hammer", "cowhand", "coal_shovel"] });
      const words = new Set(asks(s).ways.flatMap((w) => (w.bill === undefined ? [] : [w.bill.words])));
      const [uid] = asks(s).ways.flatMap((w) => w.bill?.cards ?? []);
      const card = observe(game, s).run.deck.find((c) => (c.uid as unknown as number) === uid)!;
      for (const [form, size] of BOXES) {
        const { markup } = at(s, form, size);
        const where = `act ${act} on ${form} ${size.w}x${size.h}`;
        expect(tagsWith(markup, { "data-region": "stop-billed" }).length, where).toBe(1);
        expect(told(markup), where).toContain(esc(card.name));
        expect(tagsWith(markup, { "data-bill": null }).length, where).toBe(1);
        for (const x of words) expect(times(told(markup), esc(x)), `${where}: ${x}`).toBe(1);
      }
    }
  });

  it("says its scene on its own page and not over it, and goes straight on to what a choice gives unless someone answers", () => {
    const answered: string[] = [];
    for (const [name, s] of stops(PLAY)) {
      const { store, model } = at(s, "desk", BOXES[0]![1]);
      expect(client.views.over?.(model) ?? null, name).toBeNull();
      const [first] = waysOf(asks(s)).choices;
      const answer = linesAt(asks(s).kind === "deal" ? "deal/taken" : `${asks(s).key}/${first!.payload.slice("road:".length)}`);
      const now = () => pageObs(modelOf(store))!.road!.stop;
      const says = (): string => client.views.over?.(modelOf(store))?.says?.join(" ") ?? "";
      press(store, wayKey(first!));
      // One that asks which card or fitting is answered once she has given all she will.
      if (now()?.asking === true) press(store, wayKey(waysOf(now()!).choices[0]!));
      if (now()?.asking === true) press(store, wayKey(waysOf(now()!).past));
      const said = says();
      if (answer.length === 0) expect(client.views.over?.(modelOf(store)) ?? null, name).toBeNull();
      else answered.push(name);
      for (const l of answer) expect(said, name).toContain(l.text);
    }
    expect(answered).toEqual(["a1-desk"]);
  });
});

describe("what a choice opens", () => {
  // "Strike a line out" took 5 health and led to the engine shed, where every card stood dim: the page knew one kind of work on a deck.
  it("draws everything she may do there: a card to take out, one to choose, one to make better, a fitting", () => {
    const kinds = new Set<string>();
    for (const [name, s] of stops(PLAY))
      for (const w of waysOf(asks(s)).choices) {
        const after = choose(s, w.payload.slice("road:".length)).state;
        if (after.screen.screen === "encounter") continue;
        kinds.add(after.screen.screen);
        for (const [form, size] of [BOXES[0]!, BOXES[2]!]) {
          const { markup, model } = at(after, form, size);
          // The trough's card was made better under the heading of the engine shed at a station.
          expect(markup, `${name}, ${w.name}, on ${form}`).not.toContain("Engine shed");
          for (const l of model.legal) {
            const g = gestures(l, model.obs!);
            if (g.kind !== "click") throw new Error(`${l.key} is no click`);
            expect(markup.includes((g.via?.[0] ?? g.at).slice(1, -1)), `${name}, ${w.name}, on ${form}: ${l.key}`).toBe(true);
          }
        }
      }
    expect([...kinds].sort()).toEqual(["board", "reward", "study"]);
  });
});

describe("the riders", () => {
  const met = (s: GameState): readonly RiderKey[] => waysOf(asks(s)).choices.map((w) => w.payload.slice("road:".length) as RiderKey);

  it("both stand by the line, each the control that picks her up", () => {
    for (const act of [1, 2, 3] as const) {
      const s = standing("pickup", { ...PLAY, act });
      for (const [form, size] of BOXES) {
        const { markup } = at(s, form, size);
        for (const key of met(s)) expect(drawn(markup, key), `${key} on ${form} ${size.w}x${size.h}`).toBe(1);
        for (const w of waysOf(asks(s)).choices) expect(told(markup)).toContain(esc(w.name));
      }
    }
  });

  it("the one she takes rides at once, with no page between her and the chart", () => {
    for (const act of [1, 2, 3] as const) {
      const s = standing("pickup", { ...PLAY, act });
      const { store } = at(s, "desk", BOXES[0]![1]);
      const [took] = met(s);
      press(store, `mech:train:road:${took!}`);
      const m = modelOf(store);
      expect(client.views.over?.(m) ?? null).toBeNull();
      expect(m.obs!.inner.screen.view).toBe("board");
      expect(pageObs(m)!.road!.train.riders).toContain(took);
    }
  });
});

describe("what the Devil is owed", () => {
  const CARDS: NonNullable<Run["cards"]> = ["steam_hammer", "cowhand", "coal_shovel", "mail_car"];
  /** Act 2's last screen with `n` bills nailed on, and the key that leaves it for Act 3. */
  function lastOfAct2(n: number): { readonly state: GameState; readonly key: string } {
    const s = between({ act: 2, cards: CARDS });
    const uids = Object.keys(s.run.deck).map(Number).slice(-n);
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), flatcars: 6, road: { ...runTrain(s).road, bills: uids } } };
    s.run.flags = [...s.run.flags, BILLED];
    let state = winFight(walkTo(s, s.run.map!.stops.find((x) => x.to.length === 0)!.id).state).state;
    for (let i = 0; i < 12; i++) {
      const { legal } = observe(game, state);
      const { key } = legal.find((l) => /^(skip|leave|done|finish|continue)/.test(l.key)) ?? legal[0]!;
      const next = take(state, key).state;
      if (next.run.act === 3) return { state, key };
      state = next;
    }
    throw new Error("Act 2 does not end");
  }

  // Act 3 opens straight on a fight, and the page knew no train of hers in a fight: the carriages he takes were never drawn, and the act's title showed three bare ones.
  it("as Act 3 opens, the carriages with his bills on are seen let go, the word why under them", () => {
    for (const n of [1, 2]) {
      const { state, key } = lastOfAct2(n);
      const { store } = at(state, "desk", BOXES[0]![1]);
      press(store, key);
      const says = (): string => client.views.over?.(modelOf(store))?.says?.join(" ") ?? "";
      const heard = [says()];
      for (let i = 0; i < 12 && !says().includes("Those had his bill of sale on them."); i++) {
        store.send({ kind: "local", msg: { t: "seam" } });
        heard.push(says());
      }
      expect(says()).toContain("Those had his bill of sale on them.");
      // Regression (2026-12-22, the page as played): between the fights he was named as his last fight names him.
      expect(heard.join(" ")).toContain("The Devil: ");
      expect(heard.join(" ")).not.toContain("The Devil Himself");
      const over = redrawOver(store, BOXES[0]![1], "desk");
      expect(drawn(over.slice(over.indexOf('data-region="scene')), BILL)).toBe(n);
    }
  });
});

describe("which one", () => {
  it("a stop that asks for a card or a fitting lays out all it takes, each picked before it is given, with a way back", () => {
    const s = choose(standing("unknown", { ...PLAY, act: 3, stands: "a3-auction" }), "sell").state;
    const { choices, past } = waysOf(asks(s));
    expect(choices.some((w) => /it\/\d/.test(w.payload)) && choices.some((w) => /it\/[a-z]/.test(w.payload))).toBe(true);
    for (const [form, size] of BOXES) {
      const { markup, model } = at(s, form, size);
      const picks = choices.map((w) => {
        const g = gestures(model.legal.find((l) => l.key === wayKey(w))!, model.obs!);
        return g.kind === "click" ? g.via![0]!.slice(1, -1) : "";
      });
      expect(new Set(picks).size).toBe(choices.length);
      for (const p of picks) expect(markup.split(p).length, `${p} on ${form} ${size.w}x${size.h}`).toBe(2);
      for (const w of choices) expect(controls(markup, wayKey(w))).toBe(0);
      expect(controls(markup, wayKey(past))).toBe(1);
    }
  });

  it("asks with the word its choices are named by, and its button says the same", () => {
    const VERBS = ["Give him", "Give up", "Leave", "Sell"];
    const said = new Set<string>();
    for (const [name, s] of stops({ ...PLAY, money: 400 }))
      for (const w of waysOf(asks(s)).choices) {
        const after = choose(s, w.payload.slice("road:".length)).state;
        const stop = after.screen.screen === "board" ? stopNow(game, after.run) : null;
        if (stop === null || !stop.ways[0]!.payload.includes("it/")) continue;
        const verb = VERBS.find((v) => waysOf(stop).choices[0]!.name.startsWith(`${v} `))!;
        expect(whichWords(stop).toLowerCase(), name).toContain(verb.toLowerCase());
        for (const l of givenLaid(pageObs(modelOf(at(after, "desk", BOXES[0]![1]).store))!, waysOf(stop).choices.map((way) => ({ way, key: wayKey(way), it: way.payload.split("it/")[1]! })))) expect(l.take!.word.startsWith(verb), `${name}: ${l.take!.word}`).toBe(true);
        said.add(verb);
      }
    expect([...said].sort()).toEqual([...VERBS].sort());
  });

  // The fittings were numbered by their place in the list, so with one sold the next stood picked in its place, one press from sold.
  it("a fitting sold, the ones left are picked by the names they had", () => {
    const s = choose(standing("unknown", { ...PLAY, act: 3, stands: "a3-auction" }), "sell").state;
    const picks = (x: GameState): Map<string, string> => {
      const { model } = at(x, "desk", BOXES[0]![1]);
      return new Map(model.legal.filter((l) => /it\/[a-z]/.test(l.key)).map((l) => [l.key, (gestures(l, model.obs!) as { readonly via: readonly string[] }).via[0]!]));
    };
    const before = picks(s);
    const [sold] = before.keys();
    const after = picks(take(s, sold!).state);
    expect(after.size).toBe(before.size - 1);
    for (const [key, pick] of after) expect(pick).toBe(before.get(key));
    expect([...after.values()]).not.toContain(before.get(sold!));
  });

  it("the shop buys a card back behind one control, and no card of it is one press from sold", () => {
    const s = standing("shop", PLAY);
    for (const [form, size] of BOXES) {
      const { markup, model, store } = at(s, form, size);
      const sales = model.legal.filter((l) => l.key.includes("road:sell/"));
      expect(sales.length).toBeGreaterThan(0);
      expect(tagsWith(markup, { "data-control": SELL_OPEN }).length, `${form} ${size.w}x${size.h}`).toBe(1);
      for (const l of sales) expect(controls(markup, l.key)).toBe(0);
      store.send({ kind: "local", msg: { t: "removing", open: "sell" } });
      const open = redraw(store, size, form).markup;
      expect(open).toContain("She buys none you started with.");
      for (const l of sales) {
        expect(tagsWith(open, { "data-control": TAKE_OUT.pick(Number(l.key.split("/")[1])) }).length, l.key).toBe(1);
        expect(controls(open, l.key)).toBe(0);
      }
    }
  });
});

describe("what lies ahead of a price in health", () => {
  const takes = (s: GameState): boolean => asks(s).ways.some((w) => /^\d+ health/.test(w.asks));
  // A price paid in health is weighed against the next stop (2026-12-23), which stood on no page that took one.
  it("stands on every page that takes health, one board for each way on, and on no other", () => {
    let seen = 0;
    for (const [name, s] of stops(PLAY))
      for (const [form, size] of BOXES) {
        const { markup, model } = at(s, form, size);
        const boards = tagsWith(markup, { "data-next": null });
        const next = oneOn(pageObs(model)!.inner);
        const where = `${name} on ${form} ${size.w}`;
        expect(next.length, where).toBeGreaterThan(0);
        expect(boards.length, where).toBe(takes(s) ? next.length : 0);
        if (!takes(s)) continue;
        seen++;
        const post = markup.slice(markup.indexOf('data-region="milepost"'));
        for (const n of next) expect(post, where).toContain(`${esc(n.name)}</span>`);
        expect(tagsWith(markup, { "data-region": "milepost" })[0], where).not.toContain("data-action-key");
      }
    expect(seen).toBeGreaterThan(5);
  });

  it("the price says what it leaves her", () => {
    const s = standing("find", { ...PLAY, act: 1 });
    const { hp } = observe(game, s).run;
    for (const [form, size] of BOXES) expect(told(at(s, form, size).markup), form).toContain(`−8, ${hp - 8} left`);
    expect(leftAfter("8 health", 17)).toBe(", 9 left");
    for (const [asked, hp] of [["12 health for good", 40], ["30 money", 40], ["8 health", 8]] as const) expect(leftAfter(asked, hp), asked).toBe("");
  });

  it("lies in boards that are read, one over the next, clear of her train, down to the line", () => {
    const next = ["fight", "hard", "water"].map((kind, i) => ({ id: String(i), kind, foes: null, name: "Water tower" }));
    for (const [foot, phone, tall] of [[340, false, 40], [118, true, 20]] as const) for (const n of [1, 2, 3]) {
      const p = postLay(next.slice(0, n), foot, phone);
      expect(p.px).toBeGreaterThanOrEqual(phone ? 11 : 16);
      expect(p.board, `${n}`).toBeGreaterThanOrEqual(tall);
      expect(p.top + n * p.board).toBeLessThanOrEqual(foot);
      expect(p.right).toBeLessThan(phone ? 200 : 300);
    }
  });
});

describe("a Wreck", () => {
  // Regression (a player's look, 2026-12-23): three clean carriages hung at an angle over flat grass looked like a page that had failed to load.
  it("lies in a torn bank by a broken line, a lantern burning, her own train whole beside it", () => {
    for (const act of [1, 2, 3] as const) for (const [form, size] of BOXES) {
      const { markup } = at(standing("find", { ...PLAY, act }), form, size);
      expect(tagsWith(markup, { "data-region": "wreck" }), `${act} ${form}`).toHaveLength(1);
      const wreck = markup.slice(markup.indexOf('data-region="wreck"'));
      for (const c of CARRIAGES) expect(drawn(wreck, c.art), c.art).toBe(1);
      for (const part of ["lamp", "flange"]) expect(tagsWith(wreck, { "data-wreck": part }).length, part).toBeGreaterThan(0);
      expect(drawn(markup.slice(0, markup.indexOf('data-region="wreck"')), "engine")).toBe(1);
    }
    // Each goes into the ground: its lowest part is under the bank's edge.
    for (const c of CARRIAGES) {
      const turned = (c.lean * Math.PI) / 180;
      const down = (Math.abs(Math.sin(turned)) * c.h * aspectDrawn(c.art) + Math.abs(Math.cos(turned)) * c.h) / 2;
      expect(c.y + down, c.art).toBeGreaterThan(Math.max(...LIP.filter(([x]) => Math.abs(x - c.x) < 200).map(([, y]) => y)));
    }
  });
});
