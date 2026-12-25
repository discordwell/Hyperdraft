// The numbers the fight's page draws for the turn as it is laid out (client/ahead.tsx), read off the drawn page and held
// to what the client's engine then does when that end is pressed: each foe's plate, Daisy's, the Heat, the Cinders on
// HIGHBALL, the foe the sight stands on. The reading itself is held to many turns of every fight in test/ahead.test.ts;
// this holds that the page says it, whole, and follows what the player rests on.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { fight as fightId, card, fitting } from "../../content/keys.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { HARD } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { foeDataOf } from "../../mechanics/train/data.ts";
import { TRAIN_TUNING } from "../../mechanics/train/tuning.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { ComesTable, SIGHT, comesPlace, countAfter, meantAt, shownAhead, sightOn, sightWay, workLine } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { FLATCARS_MOST, groundTaken, meets, trainLayout } from "../layout.tsx";
import { ART, DROP } from "../shape.tsx";
import type { FoePlace, LtState, Shape } from "../shape.tsx";
import { openingOf } from "../said.ts";
import { highballLine, wideLine } from "../words.tsx";
import { enemyPlate, firstOf, heroPlate, layoutOfModel } from "../table.tsx";
import { elements as treeOf } from "./elements.ts";
import { drawnAt } from "./page-at.tsx";

/** Every element of a page's markup, by its attributes. */
const elements = (markup: string): { readonly attrs: Readonly<Record<string, string>> }[] =>
  [...markup.matchAll(/<[a-zA-Z][\w-]*([^>]*)>/g)].map((m) => ({ attrs: Object.fromEntries([...m[1]!.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1]!, x[2]!])) }));

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const box = desk.ok ? desk.box : null!;

function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const drawn = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: store.getSnapshot().model, send: sendOf(store) })));
const page = (store: Store<Shape>) => elements(drawn(store));

const start = (key: FightKey, deck: readonly CardKey[], flatcars = 5, relics: readonly FittingKey[] = []): LtState => ({
  inner: fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 60, maxHp: 80, flatcars, seed: 11 }),
  seam: [],
});

/** Presses a key of the client's engine. */
function press(s: LtState, key: string): LtState {
  const r = client.engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
}
const keysOf = (s: LtState): string[] => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string);

/** The numbers the page says each figure is left with, by figure; "falls" for a foe left with none, and for Daisy by her skull. */
const saidOf = (els: ReturnType<typeof elements>): Record<string, string> => Object.fromEntries(els.filter((e) => e.attrs["data-after-of"] !== undefined).map((e) => [e.attrs["data-after-of"]!, e.attrs["data-after-glyph"] ?? (e.attrs["data-after"] === "0" && /^e\d+$/.test(e.attrs["data-after-of"]!) ? "falls" : e.attrs["data-after"]!)]));

// 2026-12-23, as asked: what a beaten foe meant to do goes as the blow lands, his plate stays to be read.
it("leaves a beaten foe his plate, and nothing of what he meant to do", () => {
  const store = storeOf(start("a1_heelers", ["headbutt", "brace"]));
  const model = store.getSnapshot().model;
  const enc = model.view!.inner.encounter!;
  const [first, second] = enc.enemies.map((e) => `e${e.uid as unknown as number}`);
  const at = (hp: number): ReturnType<typeof elements> => {
    const view = { ...model.view!, inner: { ...model.view!.inner, encounter: { ...enc, enemies: enc.enemies.map((e, i) => (i === 0 ? { ...e, hp } : e)) } } };
    return elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: { ...model, view }, send: sendOf(store as unknown as Store<GameShape>) as never }))));
  };
  const of = (els: ReturnType<typeof elements>, mark: string): string[] => els.flatMap((e) => e.attrs[mark] ?? []).sort();
  expect(of(at(1), "data-intent-of")).toEqual([first, second]);
  expect(of(at(0), "data-intent-of")).toEqual([second]);
  expect(of(at(0), "data-plate-of")).toEqual(of(at(1), "data-plate-of"));
});

describe("the turn the page shows", () => {
  const deck: CardKey[] = ["coal_shovel", "steam_hammer", "rivet_gun", "brace", "headbutt", "hot_box", "scalding_jet"];
  for (const key of ["a1_heelers", "a1_hangman", "a2_repo", "a3_outriders"] as const)
    it(`is what the engine then does, number by number: ${key}`, () => {
      let s = start(key, deck);
      for (let turn = 0; turn < 5; turn++) {
        // Lay what can be laid, from the back forward, so some carriages are laid and some are played over turns.
        for (let k = 0; k < 2; k++) {
          const lay = keysOf(s).filter((x) => x.startsWith("lay:")).at(-1);
          if (lay !== undefined) s = press(s, lay);
        }
        if (s.inner.screen.screen !== "encounter") break;
        const store = storeOf(s);
        const said = saidOf(page(store));
        const o = client.engine.observe(s);
        const enc = o.inner.screen.view === "encounter" ? o.inner.screen : null!;
        const next = press(s, keysOf(s).find((x) => x.startsWith("endTurn:") && !x.endsWith(":hb"))!);
        const after = client.engine.observe(next);
        const then = after.inner.screen.view === "encounter" ? after.inner.screen : null;
        // A turn she falls in says so on her own plate, and the fight is over.
        if (after.inner.run.hp <= 0) {
          expect(said["hero"], `${key} turn ${turn}: Daisy`).toBe("falls");
          break;
        }
        for (const e of enc.enemies) {
          const id = `e${e.uid}`;
          const hp = then?.enemies.find((x) => x.uid === e.uid)?.hp ?? null;
          expect(said[id] ?? "as it is", `${key} turn ${turn} ${id}`).toBe(hp === null ? "falls" : hp === e.hp ? "as it is" : String(hp));
        }
        if (then !== null) {
          expect(said["hero"], `${key} turn ${turn}: Daisy`).toBe(String(after.inner.run.hp));
          const heat = trainOf(next.inner)!.heat;
          expect(said["heat"] ?? null, `${key} turn ${turn}: Heat`).toBe(countAfter(o.fight!.train.heat, { n: heat, sure: true }));
        }
        s = next;
        if (then === null) break;
      }
    });

  it("follows the lever's notch rested on, lays the Cinders it throws beside its price, and a card held over a carriage as if it were laid", () => {
    let s = start("a2_gang", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    s = press(s, keysOf(s).find((x) => /^lay:\d+@1$/.test(x))!);
    s = press(s, keysOf(s).find((x) => x === "endTurn:")!);
    const store = storeOf(s);
    const m = store.getSnapshot().model;
    const f = m.obs!.fight!;
    // The coal lies on the notch lump by lump. Regression (a player's run, 2026-12-23): the digit 4 was read as one.
    const lumps = page(store).filter((e) => e.attrs["class"] === "lump").length;
    expect(lumps).toBe(f.pulls.highball.cinders + f.pulls.wide.cinders);
    expect(f.highball!.cinders).toEqual({ n: f.pulls.highball.cinders, sure: true });
    expect(shownAhead(m, null, null)).toBe(f.end);
    const turn = (at: LtState): number => { const v = client.engine.observe(at).inner.screen; return v.view === "encounter" ? v.turn : 0; };
    for (const notch of ["end", "highball", "wide"] as const) expect(shownAhead(m, { on: "lever", notch, turn: turn(s) }, null), notch).toBe(f[notch]);
    const [, card1, flatcar] = /^lay:(\d+)@(\d+)$/.exec(keysOf(s).find((x) => x.startsWith("lay:"))!)!;
    const lay = { card: Number(card1), flatcar: Number(flatcar) };
    const held = shownAhead(m, null, { lay })!;
    expect(held).toEqual(client.engine.observe(press(s, `lay:${lay.card}@${lay.flatcar}`)).fight!.end);
    expect(held).not.toEqual(f.end);
  });

  // Regression (a player's run, 2026-12-22): the button went as it was pressed and the browser told no one the pointer had
  // left it, so the turn after read as another highball would leave it: "10", and 12 came.
  it("reads End turn's on the turn after a highball, though the mouse still stands on Highball", () => {
    let s = start("a2_gang", ["rivet_gun", "rivet_gun", "rivet_gun", "rivet_gun", "rivet_gun", "rivet_gun"]);
    s = press(s, keysOf(s).find((x) => /^lay:\d+@1$/.test(x))!);
    const hb = keysOf(s).find((x) => x.endsWith(":hb"))!;
    const was = client.engine.observe(s).inner.screen;
    const rest = { on: "lever" as const, notch: "highball" as const, turn: was.view === "encounter" ? was.turn : 0 };
    const m = storeOf(press(s, hb)).getSnapshot().model;
    expect(m.obs!.fight!.highball).not.toBeNull();
    expect(m.obs!.fight!.highball).not.toEqual(m.obs!.fight!.end);
    expect(shownAhead(m, rest, null)).toBe(m.obs!.fight!.end);
  });

  // Regression (a player's run, 2026-12-22): held over a carriage a card said what it would leave everyone with; held over
  // a foe it said nothing.
  it("reads a card held over a foe as if it were played there, a foe it fells among them", () => {
    let felled = 0;
    for (const key of ["a1_rustlers", "a1_heelers", "a2_repo", "a3_outriders"] as const) {
      let s = start(key, ["headbutt", "ash_hopper", "steam_hammer", "brace", "scalding_jet", "rivet_gun", "coal_shovel"]);
      for (let turn = 0; turn < 5 && s.inner.screen.screen === "encounter"; turn++) {
        const lay = keysOf(s).find((x) => x.startsWith("lay:"));
        if (lay !== undefined && turn < 2) s = press(s, lay);
        const m = storeOf(s).getSnapshot().model;
        const play = keysOf(s).find((x) => x.startsWith("play:") && /:e\d+$/.test(x));
        if (play === undefined) break;
        const held = shownAhead(m, null, { play: play as never })!;
        const after = press(s, play);
        const then = client.engine.observe(after);
        const up = then.inner.screen.view === "encounter" ? then.inner.screen.enemies.map((e) => e.uid as number) : [];
        for (const e of m.obs!.inner.screen.view === "encounter" ? m.obs!.inner.screen.enemies : []) {
          const said = held.foes[String(e.uid)];
          if (up.includes(e.uid as number)) expect(said, `${key} ${turn} e${e.uid}`).toEqual(then.fight!.end!.foes[String(e.uid)]);
          else {
            expect(said?.falls, `${key} ${turn} e${e.uid}`).toBe("before");
            felled++;
          }
        }
        if (then.fight !== null) expect(held.daisy.n, `${key} ${turn} Daisy`).toBe(then.fight.end!.daisy.n);
        s = after;
        if (s.inner.screen.screen !== "encounter") break;
        s = press(s, keysOf(s).find((x) => x.startsWith("endTurn:") && !x.endsWith(":hb"))!);
      }
    }
    expect(felled).toBeGreaterThan(0);
  });

  it("says it on the plates while the card is held there, as the shell's hand tells it", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const store = storeOf(s);
    const key = keysOf(s).find((x) => x.startsWith("play:") && /:e\d+$/.test(x))!;
    const [, uid, foe] = /^play:(\d+):(e\d+)$/.exec(key)!;
    const then = client.engine.observe(press(s, key)).fight!.end!.foes[foe!.slice(1)]!;
    expect(saidOf(page(store))[foe!]).toBeUndefined();
    handNow.set({ uid: Number(uid), by: "drag", over: DROP.foe(Number(foe!.slice(1))), key: key as ActionKey, marked: [] });
    try {
      expect(saidOf(page(store))[foe!]).toBe(String(then.n));
    } finally {
      handNow.set(null);
    }
    expect(saidOf(page(store))[foe!]).toBeUndefined();
  });

  // Regression (played, 2026-12-22): the number a held card takes off a foe it fells stood over the skull stamped on it.
  it("draws one mark on a foe a held card fells: its number, the skull beside it", () => {
    let s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], 5);
    const fells = (x: LtState): string | undefined => keysOf(x).find((k) => /^play:\d+:e\d+$/.test(k) && shownAhead(storeOf(x).getSnapshot().model, null, { play: k as never })?.foes[k.split(":e")[1]!]?.falls != null);
    for (let i = 0; i < 40 && fells(s) === undefined; i++) s = press(s, keysOf(s).find((k) => /^play:\d+:e\d+$/.test(k)) ?? keysOf(s).find((k) => k.startsWith("endTurn:") && !k.endsWith(":hb"))!);
    const [, uid, foe] = /^play:(\d+):e(\d+)$/.exec(fells(s)!)!;
    const store = storeOf(s);
    handNow.set({ uid: Number(uid), by: "drag", over: DROP.foe(Number(foe)), key: `play:${uid}:e${foe}` as ActionKey, marked: [] });
    try {
      const markup = drawn(store);
      expect(markup).not.toContain(`data-falls="${foe}"`);
      expect(/<span data-now-hit=.*?<\/span><\/span>|<span data-now-hit=.*$/s.exec(markup)![0].slice(0, 2500)).toContain('data-glyph="falls"');
    } finally {
      handNow.set(null);
    }
  });

  // Regression (a look at the Devil on Hard, 2026-12-23): the turn that felled him on his horse said only that he falls; he
  // then stood on the one carriage she had, and she was dead a turn later.
  it("says under the skull on the Devil which carriage he climbs aboard as his horse falls, and with how much health", () => {
    const edited = (s: LtState, hp: number): LtState => {
      const inner = structuredClone(s.inner) as GameState;
      if (inner.screen.screen === "encounter") inner.screen.enc.enemies[0]!.hp = hp;
      return { ...s, inner };
    };
    const marks = (s: LtState) => page(storeOf(s)).flatMap((e) => (e.attrs["data-becomes"] === undefined ? [] : [[e.attrs["data-becomes"], e.attrs["aria-label"]]]));
    const fresh = start("a3_devil", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const laid = press(fresh, keysOf(fresh).find((k) => k.startsWith("lay:") && k.endsWith("@1"))!);
    expect(marks(laid)).toEqual([]);
    const aboard = foeDataOf(game, "devil" as never, "hard")!.then!.hp;
    expect(marks(edited(laid, 2))).toEqual([["1", expect.stringContaining(`climbs aboard carriage 1, which then sits out, with ${aboard} health`)]]);
    // His plate says he fights on, where another foe's says 0.
    const left = (s: LtState) => page(storeOf(s)).flatMap((e) => (e.attrs["data-after-of"]?.startsWith("e") === true ? [[e.attrs["data-after"], e.attrs["data-after-glyph"]]] : []));
    expect(left(edited(laid, 2))).toEqual([["0", "then"]]);
  });

  it("marks half the Town's health on its bar with the house it throws there, lit by a turn that takes it so far, and says the house still comes where the turn fells it", () => {
    const town = (s: LtState, hp: number): LtState => ({ ...s, inner: edit(s.inner as GameState, (es) => void (es.enc.enemies[0]!.hp = hp), game) });
    const fresh = start("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const laid = press(fresh, keysOf(fresh).find((k) => k.startsWith("lay:") && k.endsWith("@1"))!);
    const { maxHp } = (laid.inner as GameState & { readonly screen: { readonly enc: { readonly enemies: readonly { readonly maxHp: number }[] } } }).screen.enc.enemies[0]!;
    const { throws } = foeDataOf(game, "company_town" as never, "hard")!;
    const marked = (s: LtState) => {
      const els = page(storeOf(s));
      const of = (attr: string): string[] => els.flatMap((e) => e.attrs[attr] ?? []);
      // Regression (a player's look, 2026-12-24): the house stood there without its number, and the pointer on the lever
      // had no way to know what the turn would bring.
      expect(of("data-bar-mark-n")).toEqual([String(throws!.hp)]);
      return { at: of("data-hp-notch"), house: of("data-bar-mark"), comes: els.flatMap((e) => (e.attrs["data-becomes"] === undefined ? [] : [e.attrs["aria-label"]])) };
    };
    const half = String(Math.floor(maxHp / 2));
    expect(marked(laid)).toEqual({ at: [half], house: [""], comes: [] });
    expect(marked(town(laid, maxHp / 2 + 1))).toEqual({ at: [half], house: ["lit"], comes: [] });
    expect(marked(town(laid, 2))).toEqual({ at: [half], house: ["lit"], comes: [`With ${throws!.hp} health. When your next turn ends you run into it, and it hits you for the health it has left.`] });
  });

  it("says beside each Hound how many wait behind it and how many will then, and under the skull of one that falls who has its place as the turn ends", () => {
    const [behind, whole] = [HARD.hound.data.behind!, HARD.hound.hp];
    const lay = (s: LtState, at: number): LtState => press(s, keysOf(s).find((k) => k.startsWith("lay:") && k.endsWith(`@${at}`))!);
    const laid = lay(lay(start("a3_hounds", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]), 1), 2);
    const hurt = (hp: number): LtState => ({ ...laid, inner: edit(laid.inner as GameState, (es) => void (es.enc.enemies[0]!.hp = hp), game) });
    const said = (s: LtState) => {
      const els = page(storeOf(s));
      const of = (attr: string): string[] => els.flatMap((e) => e.attrs[attr] ?? []);
      return { waits: els.flatMap((e) => (e.attrs["data-foe-badge"] === "behind" ? [e.attrs["data-tip"]] : [])), then: of("data-sign-then"), next: els.flatMap((e) => (e.attrs["data-next"] === undefined ? [] : [e.attrs["aria-label"]])), left: els.flatMap((e) => (e.attrs["data-after-of"] === "e1" ? [[e.attrs["data-after"], e.attrs["data-after-glyph"]]] : [])) };
    };
    const title = `More wait behind: ${behind}`;
    expect(said(laid)).toMatchObject({ waits: [title, title, title], then: [], next: [] });
    // Two Headbutts, as the turn ends and as the next one opens: the first of the four hits fells it, and the one that leaps in has the rest.
    const butt = (whole - client.engine.observe(laid).fight!.end!.foes["1"]!.n) / 4;
    expect(said(hurt(1))).toEqual({ waits: [title, title, title], then: [1, 1, 1].map((n) => String(behind - n)), next: [`The next one leaps in here with ${whole} health, and has ${whole - 3 * butt} left after this turn.`], left: [["0", "behind"]] });
  });

  // Regression (2026-12-25): the badge of a Night Rider, pointed at, said "Never falls while it sings at 71 Cinders".
  it("names a sign by its number only where that is one of Cinders, or a count", () => {
    const named = (key: FightKey): (string | undefined)[] => [...new Set(page(storeOf(start(key, ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]))).flatMap((e) => (e.attrs["data-foe-badge"] === undefined ? [] : [e.attrs["data-tip"]])))];
    expect((["a3_herd", "a2_furnace", "a3_devil_moon"] as const).map(named)).toEqual([["Never falls while it sings", "Don&#x27;t hurt them"], [`Bursts at ${HARD.bessemer.data.bursts!.at} Cinders`], [expect.stringContaining("×0")]]);
  });

  it("says of the house on the line what her train runs into, the health it will have left, and that it is gone then", () => {
    let s = start("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    // She has the health to go on after it: where she falls by it, it stands.
    s = { ...s, inner: edit(s.inner as GameState, (es) => void ((es.enc.enemies[0]!.hp = 270), (es.run.hp = es.run.maxHp = 200)), game) };
    const { throws } = foeDataOf(game, "company_town" as never, "hard")!;
    const said = () => {
      const o = client.engine.observe(s);
      if (o.inner.screen.view !== "encounter") throw new Error("no fight");
      const e = o.inner.screen.enemies.find((x) => String(x.enemy) === "company_house")!;
      const { tip, after } = enemyPlate(e, null, false, [], o.fight!.end);
      const els = page(storeOf(s));
      return { tip, after: after?.hp, skulls: els.filter((x) => x.attrs["data-falls"] !== undefined).length, struck: els.some((x) => x.attrs["data-chip-misses"] !== undefined) };
    };
    s = press(s, keysOf(s).find((k) => k.startsWith("play:"))!);
    expect(said()).toEqual({ tip: `Health ${throws!.hp} of ${throws!.hp}, and ${throws!.hp} after this turn.\nWhen your next turn ends you run into it, and it hits you for the health it has left.`, after: undefined, skulls: 0, struck: false });
    s = press(s, "endTurn:");
    expect(said()).toEqual({ tip: `Health ${throws!.hp} of ${throws!.hp}.\nWhen this turn ends you run into it, and it hits you for the health it has left.`, after: undefined, skulls: 1, struck: false });
    // A card laid hits it as the turn ends, before the train is there.
    s = press(s, keysOf(s).find((k) => k.startsWith("lay:") && k.endsWith("@1"))!);
    const { tip, after, skulls, struck } = said();
    expect([after! < throws!.hp, skulls, struck]).toEqual([true, 1, false]);
    // Regression (a fight played whole): with Highball under the pointer its plate said 2 and the sign over it 42, the number of a plain end.
    const { fight, inner } = client.engine.observe(s);
    if (inner.screen.view !== "encounter") throw new Error("no fight");
    const e = inner.screen.enemies.find((x) => String(x.enemy) === "company_house")!;
    const [end, highball] = [fight!.end, fight!.highball].map((turn) => {
      const plate = enemyPlate(e, null, false, [], turn);
      const [sign] = plate.intent!.chips;
      expect(sign).toMatchObject({ n: plate.after!.hp, tip: `House Call: hits you for the ${plate.after!.hp} health it has left, and is gone.` });
      return sign!.n!;
    });
    expect(highball!).toBeLessThan(end!);
    expect(tip).toBe(`Health ${throws!.hp} of ${throws!.hp}, and ${after} as this turn ends.\nWhen this turn ends you run into it, and it hits you for the health it has left.`);
  });

  // Regression (a player's look, 2026-12-24): with the Town down, ending the turn won the fight by the run into its house,
  // and neither the lever nor the page said so.
  it("says that ending the turn wins the fight, where only the house is left and she lives through it", () => {
    let s = start("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    s = { ...s, inner: edit(s.inner as GameState, (es) => void (es.enc.enemies[0]!.hp = 3), game) };
    s = press(press(s, keysOf(s).find((k) => k.startsWith("play:"))!), "endTurn:");
    const says = (x: LtState): string => page(storeOf(x)).find((e) => e.attrs["data-tip"] === "End turn")!.attrs["data-tip-line"]!;
    expect(says(s)).toMatch(/^A foe falls after it acts\. That wins the fight\./);
    expect(says({ ...s, inner: edit(s.inner as GameState, (es) => void (es.run.hp = 5), game) })).not.toContain("wins the fight");
    expect(client.engine.observe(press(s, "endTurn:")).inner.screen.view).toBe("reward");
  });

  // Regression (a player's look, 2026-12-24): its line stood where the house was to come down, and jumped 330 px aside at the throw.
  it("the Company Town has said its opening line once it throws, and says it again where the throw is taken back", () => {
    const fresh = start("a2_town", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const near = { ...fresh, inner: edit(fresh.inner as GameState, (es) => void (es.enc.enemies[0]!.hp = 270), game) };
    const line = openingOf(fightId("a2_town") as string)[0]!.text;
    const said = (s: LtState): boolean => drawn(storeOf(s)).includes(line);
    expect([said(near), said(press(near, keysOf(near).find((k) => k.startsWith("play:"))!))]).toEqual([true, false]);
  });

  // Regression (the same look): he said he destroys the carriage that hit hardest, a Cowlossus, and it stood for twelve turns.
  it("a foe that would destroy a carriage that stands shows the damage that one takes of it, and says so", () => {
    let s = start("a3_devil", ["cowlossus", "headbutt", "headbutt", "headbutt", "headbutt", "brace"], 5, []);
    const uid = Number(Object.entries(s.inner.run!.deck).find(([, c]) => String(c!.card) === "cowlossus")![0]);
    s = { ...s, inner: edit(s.inner as GameState, (es, t) => {
      es.enc.piles.hand = es.enc.piles.hand.filter((h) => (h.uid as number) !== uid);
      es.enc.piles.unseen = es.enc.piles.unseen.filter((u) => (u as number) !== uid);
      es.enc.piles.exhausted = [uid as never];
      t.cars = { 1: uid };
      t.order = [uid];
    }, game) };
    s = press(s, "endTurn:");
    const { screen } = client.engine.observe(s).inner;
    if (screen.view !== "encounter") throw new Error("no fight");
    const chip = enemyPlate(screen.enemies[0]!, null, false, [], client.engine.observe(s).fight!.end).intent!.chips[0]!;
    expect([chip.glyph, chip.n]).toEqual(["pull", TRAIN_TUNING.wreck]);
    expect(chip.tip).toContain(`Carriage 1 takes ${TRAIN_TUNING.wreck} damage of it and isn't destroyed yet.`);
    // On the page the number stands on that carriage, once.
    const signs = page(storeOf(s)).flatMap((e) => (e.attrs["data-chip-n"] === String(TRAIN_TUNING.wreck) ? [e.attrs["data-chip-glyph"]] : []));
    expect(signs).toEqual(["car-hit"]);
  });

  // Regression (played, 2026-12-22): "no. 3 6", carriage 3 taking 6 of a hit, read as 36.
  it("draws the number of the carriage that takes a hit on a plate of its own, apart from what it takes", () => {
    const row = { from: "Rustler", glyph: "car-hit", amount: 8, blocked: 2, cars: [{ flatcar: 3, n: 6 }], reached: 0 };
    const store = storeOf(start("a1_rustlers", ["headbutt"]));
    const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ComesTable, { rows: [row], least: 90, row: 24, px: 16 })));
    expect(/<span data-comes-car="3"[^>]*border:[^>]*>3<\/span>6</.test(markup), markup).toBe(true);
    // One that goes on through the train: each carriage by what it takes, not all of it by the first.
    const through = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(ComesTable, { rows: [{ ...row, cars: [{ flatcar: 1, n: 4 }, { flatcar: 2, n: 2 }] }], least: 90, row: 24, px: 16 })));
    expect(/data-comes-car="1"[^>]*>1<\/span>4<.*data-comes-car="2"[^>]*>2<\/span>2</.test(through), through).toBe(true);
  });

  // Regression (played, 2026-12-22): with the Company Town and its two models on the ground, at 1728 by 934 and at 1024
  // by 768, the table of what comes at Daisy lay over the middle one.
  it("stands what comes at Daisy clear of every foe, plate, sign, count and carriage, at every size", () => {
    const stand: Readonly<Record<string, readonly (readonly [string, FoePlace])[]>> = {
      town: [["company_town", { at: "alongside" }], ["town_model", { at: "ahead" }], ["town_model", { at: "ahead" }]],
      heelers: [1, 2, 3].map(() => ["heeler", { at: "alongside" }]),
      devil: [["devil", { at: "alongside" }], ["outrider", { at: "alongside" }], ["outrider", { at: "alongside" }]],
      aboard: [1, 3].map((flatcar) => ["coyote", { at: "aboard", flatcar }]),
      both: [["rustler", { at: "aboard", flatcar: 2 }], ["rustler", { at: "alongside" }], ["rustler", { at: "alongside" }]],
    };
    const over: string[] = [];
    for (const [w, h] of [...SIZE_GRID, [1728, 934] as const])
      for (const [name, foes] of Object.entries(stand))
        for (const flatcars of [3, 6, FLATCARS_MOST])
          for (const n of [1, 3, 4, 8]) {
            const at = boxFor({ w, h }, "desk", true);
            if (!at.ok) throw new Error(`${w}x${h} has no box`);
            const l = trainLayout(at.box, { flatcars, cars: Object.fromEntries(Array.from({ length: flatcars }, (_, i) => [String(i + 1), ART.car("coal_shovel")])), foes: foes.map(([kind, place], i) => ({ uid: i + 1, kind, place })) }, aspectOf);
            const rows = Array.from({ length: n }, (_, i) => ({ from: i === 0 ? "Company Town" : "Model Town", glyph: "hit", amount: 24, blocked: 12, cars: i % 2 === 0 ? [] : [{ flatcar: 1, n: 6 }], reached: 6 }));
            const { rect: r } = comesPlace(l, rows)!;
            if (groundTaken(l).some((t) => meets(r, t))) over.push(`${w}x${h} ${name}, ${flatcars} carriages, ${n} hits`);
          }
    expect(over).toEqual([]);
  });

  it("stands what a foe means to do, four things of it, clear of every other plate", () => {
    const four = [{ glyph: "hit", n: 11, times: 1 }, { glyph: "burn", n: 1, times: 1 }, { glyph: "daze", n: 1, times: 1 }, { glyph: "block", n: 8, times: 1 }] as unknown as Parameters<typeof meantAt>[1];
    for (const flatcars of [3, 5, 6]) {
      const l = trainLayout(box, { flatcars, cars: {}, foes: [{ uid: 1, kind: "tie_burner", place: { at: "ahead" } }, { uid: 2, kind: "coyote", place: { at: "aboard", flatcar: 2 } }] }, aspectOf);
      const plates = [l.hero.plate, l.foes[1]!.plate];
      const at = meantAt(l.foes[0]!.intent, four, plates, l.stage.w);
      const drawnAt = { x: at.x - 90, y: at.y - 28, w: 180, h: 28 };
      expect(plates.filter((p) => meets(drawnAt, p)), `${flatcars} carriages`).toEqual([]);
      expect(drawnAt.x >= 0 && drawnAt.x + drawnAt.w <= l.stage.w, `${flatcars} carriages`).toBe(true);
    }
  });

  it("stands the sight on the foe the carriages hit first: the weakest, and from the moment the player sets it on another, that one", () => {
    let s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const lay = /^lay:(\d+)@1$/.exec(keysOf(s).find((k) => k.endsWith("@1"))!)!;
    const play = keysOf(s).find((k) => k.startsWith("play:") && !k.startsWith(`play:${lay[1]}:`) && k.endsWith(":e2"))!;
    s = press(press(s, play), lay[0]);
    const seen = (): { readonly on: number | undefined; readonly first: number | undefined } => {
      const store = storeOf(s);
      const m = store.getSnapshot().model;
      const left = Number(/left:([\d.]+)px/.exec(page(store).find((e) => e.attrs["data-sight"] !== undefined)!.attrs["style"]!)![1]);
      return {
        on: layoutOfModel(m, box, aspectOf)!.foes.find((x) => Math.abs(x.plate.x + x.plate.w - SIGHT - 6 - left) < 1)?.uid,
        first: m.obs!.fight!.end!.cars.find((w) => w.deals.length > 0)?.deals[0]!.foe,
      };
    };
    expect(seen()).toEqual({ on: 2, first: 2 });
    s = press(s, legalActions(game, s.inner).find((l) => l.action.t === "mech" && l.action.payload === "aim:1")!.key);
    expect(seen()).toEqual({ on: 1, first: 1 });
  });

  // Regression (a player's look, 2026-12-23): the fight is drawn as it stood before the step till the step has played out, so
  // from the blow that felled its foe the sight was on nobody for 700 ms, and then on the next in one picture.
  it("goes over as the foe it is on falls, to the one the next hit lands on, and shuts there after he is down", () => {
    const foe = (uid: number, hp: number, kind: string) => ({ uid, hp, kind: kind as never });
    expect(sightOn(1, [foe(1, 3, "fence_rider"), foe(2, 9, "fence_rider"), foe(3, 7, "fence_rider")])).toBe(1);
    expect(sightOn(1, [foe(1, 0, "fence_rider"), foe(2, 9, "fence_rider"), foe(3, 7, "fence_rider")])).toBe(3);
    expect(sightOn(1, [foe(2, 9, "fence_rider"), foe(3, 7, "fence_rider")]), "he is gone from the fight").toBe(3);
    expect(sightOn(1, [foe(1, 0, "night_rider"), foe(2, 2, "night_herd"), foe(3, 30, "night_rider")]), "never to a herd by itself").toBe(3);
    expect(sightOn(1, [foe(1, 0, "wire_stringer"), foe(2, 9, "fence"), foe(3, 7, "wire_stringer")]), "one in the way first").toBe(2);
    expect(sightOn(1, [foe(1, 0, "fence_rider")])).toBe(null);
    const sings = { ...foe(1, 1, "night_rider"), held: true };
    expect(sightOn(1, [sings, foe(2, 50, "night_herd"), foe(3, 30, "night_rider")]), "past one no hit can fell").toBe(3);
    expect(sightOn(1, [sings, foe(2, 50, "night_herd")]), "but not to a herd").toBe(1);
    expect([sightOn(null, [foe(1, 3, "fence_rider")]), sightOn(1, null)]).toEqual([null, 1]);
  });

  // Regression (a stranger's fight, 2026-12-24): in the piles' row, the cards kept for next turn pushed the discard pile's
  // number under the first card of a hand of six.
  it("keeps what comes next turn under the draw pile, so that neither pile's count moves for it", () => {
    const els = treeOf(drawnAt("fight-next-turn", { w: 1728, h: 934 }, "desk").markup);
    const kept = els.find((e) => e.attrs["data-next-turn"] === "draw")!;
    const row = els.find((e) => e.kids.some((k) => k.attrs["data-tip"] === "Discard pile"))!;
    const moves = row.kids.filter((k) => !(k.attrs["style"] ?? "").includes("position:absolute"));
    expect(kept.parent!.parent).toBe(row);
    expect(moves.map((k) => k.attrs["data-tip"])).toEqual(["Draw pile", "Discard pile"]);
  });

  it("clicks as it shuts: 100 ms after a press at Normal, 260 ms later from a foe who fell, at once with Motion off", () => {
    const at = (speed: "normal" | "fast" | "instant", motion: "full" | "reduced", fell: boolean) => sightWay({ speed, motion }, fell).clicks;
    expect([at("normal", "full", false), at("normal", "full", true), at("fast", "full", false), at("normal", "reduced", false), at("normal", "reduced", true), at("instant", "full", true)].map(Math.round)).toEqual([100, 360, 63, 0, 260, 0]);
  });

  // Regression (a player's run, 2026-12-23): with Till the Cows Come Home coupled the Highball's words said one more pass, and
  // it made two.
  it("says how many passes a Highball makes, and how often a carriage activates Wide open, as the engine makes them", () => {
    const lays = (s: LtState, card: string): LtState => press(s, keysOf(s).find((k) => k.startsWith("lay:") && String(s.inner.run.deck[Number(/\d+/.exec(k)![0]) as never]?.card) === card)!);
    for (const [deck, passes] of [[["till_the_cows_come_home", "headbutt", "headbutt"], 2], [["headbutt", "headbutt", "brace"], 1]] as const) {
      let s = structuredClone(start("a1_heelers", deck)) as LtState;
      if (s.inner.screen.screen === "encounter") s.inner.screen.enc.player.energy = 9;
      for (const c of deck.slice(0, 2)) s = lays(s, c);
      const f = client.engine.observe(s).fight!;
      const flatcar = f.train.flatcars.find((x) => x.laid?.name === "Headbutt")!.flatcar;
      const did = (lever: "highball" | "wide"): number => f[lever]!.cars.filter((c) => c.when === "highball" && c.flatcar === flatcar).length;
      expect([f.makes.passes, did("highball")]).toEqual([passes, passes]);
      expect(highballLine(f.makes.passes, 0)).toBe(`Your whole train activates ${passes === 1 ? "once" : "twice"} more, before the foes act.`);
      expect([f.makes.passes * f.makes.alight, wideLine(f.makes)]).toEqual([did("wide"), expect.stringContaining(passes === 1 ? "activates twice now and twice next turn" : "activates 4 times now and twice next turn")]);
    }
  });

  // Regression (a look, 2026-12-24): the Tuba moves before a Highball on Hard, and the lever said the train goes "before the foes act".
  it("names who moves before the Highball, on Hard alone", () => {
    const pulled = (difficulty: "regular" | "hard") => {
      const inner = fightStart(game, { caseId: fightId("a2_band"), deck: Array.from({ length: 6 }, () => ({ card: card("brace"), tier: 0 })), hp: 60, maxHp: 80, flatcars: 5, seed: 11, difficulty });
      let s: LtState = { inner, seam: [] };
      s = press(s, keysOf(s).find((k) => k.startsWith("lay:"))!);
      const o = client.engine.observe(s);
      const foes = o.inner.screen.view === "encounter" ? o.inner.screen.enemies.map((e) => ({ uid: e.uid as number, kind: e.enemy as string })) : [];
      return firstOf(o.fight!.highball, foes);
    };
    expect([pulled("regular"), pulled("hard")]).toEqual([[], ["The Tuba"]]);
    expect(highballLine(1, 0, ["The Tuba"])).toBe("The Tuba moves first. Your whole train activates once more, before any other foe acts.");
    expect(highballLine(1, 0, ["The Tuba", "The Drum"])).toContain("The Tuba and the Drum move first.");
    // Alone in its room (Model One) there is no other foe for the train to come before.
    expect(highballLine(1, 2, ["Model One"], false)).toBe("Model One moves first. Then your whole train activates once more, and your Drag is gone.");
  });

  // Regression (a player's run, 2026-12-23): with Fourth Stomach on, 23 damage coming and 10 health, the plate read "10, then
  // 12" and nothing said why.
  it("says on Daisy's plate that her health reaches 0 on the way, and what stands her up again", () => {
    const s = structuredClone(start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], 5, ["fourth_stomach"])) as LtState;
    (s.inner.run as { hp: number }).hp = 1;
    const o = client.engine.observe(s);
    const enc = o.inner.screen.view === "encounter" ? o.inner.screen : null!;
    const plate = heroPlate(o.inner, enc, null, o.inner.run.hp, o.fight!.end);
    const then = client.engine.observe(press(s, "endTurn:")).inner.run.hp;
    expect(then).toBeGreaterThan(1);
    expect(plate.after).toEqual({ hp: then, mark: then === 25 ? "0, " : "0, 25, " });
    expect(plate.tip).toBe(`Health 1 of 80, and ${then} after this turn. On the way it reaches 0, and Fourth Stomach makes it 25.`);
  });

  it("says what the turn leaves with a card played from the moment it is played", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const was = storeOf(s).getSnapshot().model;
    const now = storeOf(press(s, keysOf(s).find((k) => k.startsWith("play:"))!)).getSnapshot().model;
    const playing = { ...was, obs: now.obs, shown: was.obs, shell: { ...was.shell, busy: true, replayKind: "own" } } as typeof was;
    expect(was.obs!.fight!.end).not.toEqual(now.obs!.fight!.end);
    expect(shownAhead(playing, null, null)).toBe(now.obs!.fight!.end);
  });

  it("keeps the numbers of the end pressed while it plays out, and lets them go at the next choice", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const store = storeOf(s);
    const before = store.getSnapshot().model.obs!.fight!.end;
    const after = press(s, "endTurn:");
    const step = { key: "endTurn:" as never, action: { t: "inner" as const, action: { t: "endTurn" as const, payload: "" } }, before: client.engine.observe(s), after: client.engine.observe(after), shown: [], lines: [], ended: null };
    const local = client.slice.onStep!(step, client.slice.init());
    const m = client.slice.model({ obs: step.after, shown: step.before, view: client.engine.present(s), legal: [], local, shell: { ...store.getSnapshot().shell, busy: true, replayKind: "other" }, profile: client.engine.profiles.fresh });
    expect(shownAhead(m, null, null)).toEqual(before);
    expect(client.slice.onSettle!(step.after, local).ending).toBeUndefined();
  });
});

describe("what one carriage does, in its tooltip", () => {
  const work = (when: "laid" | "pass", ...deals: number[]) => ({ card: 3, flatcar: 1, when, alight: false, deals: deals.map((n) => ({ foe: 1, n })), heat: 0, block: 0, draws: 0, energy: 0 });
  // Regression (played, 2026-12-22): an alight carriage's two activations read "Next turn's pass: 3 … Next turn's pass: 4 …".
  it("says a moment it activates twice in once, both activations in it", () => {
    expect(workLine([work("laid", 2), work("pass", 3), work("pass", 4)], 3, () => "Heeler")).toBe("\nAs you end the turn: 2 to Heeler. As your next turn starts: 3 to Heeler, then 4 to Heeler.");
  });
});
