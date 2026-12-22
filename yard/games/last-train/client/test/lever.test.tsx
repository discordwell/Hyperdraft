// The lever and the sight, as a player relies on them: what a notch says before it is pressed and what then happens; the
// price a notch asks and why it can't be paid; that no press pulls it while a turn plays; the sight set on a foe and the
// numbers that follow; and that the lever stands clear of every plate, intent and mark. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lever.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey, FoeKey } from "../../content/keys.ts";
import { card, fight as fightId, fitting } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { ROOMS } from "../../content/fights.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { SIGHT, chipsAt, shownAhead, sightX, workOf } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import { client } from "../index.tsx";
import { chipBox, intentRect, leverPlace, leverRect, leverRim, trainLayout } from "../layout.tsx";
import { angleAt } from "../lever.tsx";
import type { LayoutInput, Lever, LtState, Model, Shape, TurnAhead } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";
import { aimsOf, endsOf, presentedHand } from "../table.tsx";
import { readTaught } from "../taught.tsx";

const placeOf = (kind: string) => (game.content.enemies as unknown as Record<string, { mech: { train: { at: "ahead" | "alongside" | "aboard" } } }>)[kind]!.mech.train.at;
const NOTCHES: readonly Lever[] = ["end", "highball", "wide"];
const KEY = { end: "endTurn", highball: "highball", wide: "wide" } as const;
const CONTROLS = { end: CONTROL.endTurn, highball: CONTROL.highball, wide: CONTROL.wideOpen } as const;

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h }, "desk", true);
  if (!b.ok) throw new Error(`${w} by ${h} is a desk`);
  return b.box;
};
const box = boxOf(1728, 934);

function storeOf(s: LtState): Store<Shape> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return store;
}
const modelOf = (s: LtState): Model => storeOf(s).getSnapshot().model as Model;

type El = { readonly attrs: Readonly<Record<string, string>>; readonly disabled: boolean };
const drawn = (s: LtState, change: (m: Model) => Model = (m) => m): readonly El[] => {
  const store = storeOf(s);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: change(store.getSnapshot().model as Model), send: sendOf(store) })));
  return [...markup.matchAll(/<[a-zA-Z][\w-]*([^>]*)>/g)].map((m) => ({ attrs: Object.fromEntries([...m[1]!.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1]!, x[2]!.replaceAll("&#x27;", "'")])), disabled: / disabled=/.test(m[1]!) }));
};
const notchOf = (els: readonly El[], n: Lever): El => els.find((e) => e.attrs["data-control"] === CONTROLS[n])!;

const press = (s: LtState, key: string): LtState => {
  const r = client.engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const legalOf = (s: LtState) => client.engine.legal(client.engine.observe(s));

const start = (key: FightKey, deck: readonly CardKey[], relics: readonly FittingKey[] = []): LtState => ({ inner: fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 60, maxHp: 80, flatcars: 5, seed: 11 }), lays: [], seam: [] });
const slag = (n = 3): LtState => ({ inner: startState(game, "slag", seed(n)), lays: [], seam: [] });
const withEnergy = (s: LtState, energy: number): LtState => {
  const out = structuredClone(s) as { inner: { screen: { enc: { player: { energy: number } } } } };
  out.inner.screen.enc.player.energy = energy;
  return out as unknown as LtState;
};
const foesNow = (s: LtState): ReadonlyMap<number, number> => {
  const o = client.engine.observe(s).inner.screen;
  return new Map(o.view === "encounter" ? o.enemies.map((e) => [e.uid as unknown as number, e.hp]) : []);
};

describe("a notch of the lever", () => {
  it("does what it says before it is pressed: each foe's health and Daisy's, on every notch that can be pulled", () => {
    const seen = new Set<Lever>();
    const states = [slag(1), slag(2), slag(3), start("a2_gang", ["headbutt", "headbutt", "brace", "headbutt", "rivet_gun", "brace"])];
    for (let s of states)
      for (let turn = 0; turn < 3 && s.inner.screen.screen === "encounter"; turn++) {
        const lay = legalOf(s).find((l) => l.action.t === "lay");
        if (turn === 1 && lay !== undefined) s = press(s, lay.key);
        const m = modelOf(s);
        const enc = m.obs!.inner.screen.view === "encounter" ? m.obs!.inner.screen : null!;
        for (const n of NOTCHES) {
          const key = endsOf(m.legal)[KEY[n]];
          if (key === null) continue;
          const said: TurnAhead = shownAhead(m, { on: "lever", notch: n, turn: enc.turn }, null, () => false)!;
          const after = press(s, key);
          const then = foesNow(after);
          for (const e of enc.enemies) {
            const f = said.foes[String(e.uid)]!;
            if (f.falls !== null) expect(then.has(e.uid as unknown as number), `${n} fells ${e.uid}`).toBe(false);
            else if (f.sure) expect(then.get(e.uid as unknown as number), `${n} leaves ${e.uid}`).toBe(f.n);
            else expect(then.get(e.uid as unknown as number) ?? 0, `${n} leaves ${e.uid} no more than`).toBeLessThanOrEqual(f.n);
          }
          if (said.daisy.sure && !said.daisy.falls) expect(client.engine.observe(after).inner.run.hp, `${n}: Daisy`).toBe(said.daisy.n);
          seen.add(n);
        }
        s = press(s, endsOf(m.legal).endTurn!);
      }
    expect([...seen].sort()).toEqual(["end", "highball", "wide"]);
  });

  it("Wide open says which carriages go, when, and what each foe has once they have burned, and the next turn's end does it", () => {
    let burned = 0;
    for (const n of [1, 2, 3, 4]) {
      const s = slag(n);
      const said = client.engine.observe(s).fight!.wide!;
      expect(said.fire!.gone.length).toBeGreaterThan(0);
      const pulled = press(s, endsOf(legalOf(s)).wide!);
      if (pulled.inner.screen.screen !== "encounter") continue;
      const standing = new Set(Object.values(trainOf(pulled.inner)!.cars));
      for (const g of said.fire!.gone) expect(standing.has(g.card as never), `seed ${n}: card ${g.card} ${g.at}`).toBe(g.at === "next");
      const ended = press(pulled, endsOf(legalOf(pulled)).endTurn!);
      const left = new Set(Object.values(trainOf(ended.inner)?.cars ?? {}));
      for (const g of said.fire!.gone) expect(left.has(g.card as never), `seed ${n}: card ${g.card} after the next turn`).toBe(false);
      const then = foesNow(ended);
      for (const [uid, f] of Object.entries(said.fire!.foes!)) {
        if (!f.sure) expect(then.get(Number(uid)) ?? 0).toBeLessThanOrEqual(f.n);
        else expect(then.get(Number(uid)) ?? null, `seed ${n}: foe ${uid}`).toBe(f.falls ? null : f.n);
        burned++;
      }
    }
    expect(burned).toBeGreaterThan(0);
  });

  it("marks every carriage that will go on the page, and one alight already whatever is rested on", () => {
    const s = slag();
    const pulled = press(s, endsOf(legalOf(s)).wide!);
    const marks = drawn(pulled).filter((e) => e.attrs["data-gone"] !== undefined);
    expect(marks.length).toBe(client.engine.observe(pulled).fight!.train.flatcars.filter((f) => f.alight !== null).length);
    expect(marks.length).toBeGreaterThan(0);
    // The fires' own count is there while a replay plays, when no turn is forecast.
    expect(drawn(pulled, (m) => ({ ...m, obs: { ...m.obs!, fight: { ...m.obs!.fight!, end: null } } })).filter((e) => e.attrs["data-gone"] !== undefined).length).toBe(marks.length);
  });

  it("asks the price the rules ask, cheaper with Bigger Whistle, and at too little energy is drawn but can't be pressed, and says why", () => {
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "brace", "headbutt", "rivet_gun", "brace"];
    const coupledOne = (s: LtState): LtState => press(press(s, legalOf(s).find((l) => l.action.t === "lay")!.key), endsOf(legalOf(press(s, legalOf(s).find((l) => l.action.t === "lay")!.key))).endTurn!);
    const plain = client.engine.observe(coupledOne(start("a2_gang", deck))).fight!.pulls;
    const whistle = client.engine.observe(coupledOne(start("a2_gang", deck, ["bigger_whistle" as FittingKey]))).fight!.pulls;
    expect(whistle.highball.energy).toBeLessThan(plain.highball.energy);
    expect(whistle.wide.energy).toBeLessThan(plain.wide.energy);
    for (const energy of [0, 1, 2, 3]) {
      const els = drawn(withEnergy(slag(), energy));
      const { pulls } = client.engine.observe(withEnergy(slag(), energy)).fight!;
      for (const n of ["highball", "wide"] as const) {
        const b = notchOf(els, n);
        expect(b.disabled, `${n} at ${energy}`).toBe(energy < pulls[n].energy);
        if (energy < pulls[n].energy) expect(b.attrs["data-tip-line"], `${n} at ${energy}`).toMatch(new RegExp(`costs ${pulls[n].energy} energy.*you have ${energy}`));
      }
      expect(notchOf(els, "end").disabled).toBe(false);
    }
  });

  // Regression (the shell's press rule, app/App.tsx `mouseGoesOn`): a second press where the first was made only hurries the
  // turn on; on a button that came live again under the mouse it would have ended the next turn too.
  it("takes no press while the turn it ended plays: the lever stands where it was pulled", () => {
    const s = slag();
    for (const n of NOTCHES) {
      const els = drawn(s, (m) => ({ ...m, ending: n }));
      expect(els.find((e) => e.attrs["data-region"] === "lever")!.attrs["data-pulled"]).toBe(n);
      for (const x of NOTCHES) expect(notchOf(els, x).attrs["style"], `${x} after ${n}`).toContain("pointer-events:none");
    }
    for (const x of NOTCHES) expect(notchOf(drawn(s), x).attrs["style"]).toContain("pointer-events:auto");
  });

  it("has a key of its own on each, and a key held down pulls once", () => {
    const m = modelOf(slag());
    const ends = endsOf(m.legal);
    const sent: unknown[] = [];
    const e = (key: string, more: object = {}) => ({ key, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...more }) as KeyboardEvent;
    for (const [key, does] of [["e", ends.endTurn], ["h", ends.highball], ["W", ends.wide]] as const) {
      expect(fightKeys(e(key), m, (i) => sent.push(i)), key).toBe(true);
      expect(sent.at(-1)).toEqual({ kind: "act", key: does });
    }
    expect(fightKeys(e("w", { repeat: true }), m, (i) => sent.push(i))).toBe(false);
    expect(fightKeys(e("w"), modelOf(withEnergy(slag(), 1)), (i) => sent.push(i))).toBe(false);
    expect(sent.length).toBe(3);
  });

  it("stands clear of every foe's plate and intent, every carriage's card and the hand, in every fight and with the longest train", () => {
    const faults: string[] = [];
    const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
    const rooms: [string, readonly string[]][] = [...Object.entries(ROOMS).map(([k, v]) => [k, v as readonly FoeKey[]] as [string, readonly string[]]), ["a2_town with two models", ["company_town", "town_model", "town_model"]], ["three alongside", ["heeler", "heeler", "heeler"]]];
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const)
      for (const [name, kinds] of rooms)
        for (const flatcars of [3, 10]) {
          const at = boxOf(w, h);
          const foes = kinds.map((kind, i) => ({ uid: i + 1, kind, place: placeOf(kind) === "aboard" ? ({ at: "aboard", flatcar: flatcars - i } as const) : ({ at: placeOf(kind) } as { at: "ahead" | "alongside" }) }));
          const l = trainLayout(at, { flatcars, cars: {}, foes } as LayoutInput, aspectOf);
          const rim = leverRim(leverPlace(at.size));
          for (const f of l.foes) {
            if (meets(f.plate, rim)) faults.push(`${w}x${h} ${name}: ${f.id}'s plate`);
            if (meets(intentRect(f.intent), rim)) faults.push(`${w}x${h} ${name}: ${f.id}'s intent`);
          }
          for (const c of l.cars) if (meets(chipBox(c.chip), rim)) faults.push(`${w}x${h} ${name}: carriage ${c.flatcar}'s card`);
          if (l.hand.x + l.hand.w > leverRect(leverPlace(at.size)).x + 0.5) faults.push(`${w}x${h}: the hand`);
        }
    expect(faults).toEqual([]);
  });

  it("moves its arm the whole way of a pull and rests at its end", () => {
    const move = [[0, 0], [100, 40], [200, 36]] as const;
    expect([0, 100, 200, 900].map((t) => angleAt(move, t))).toEqual([0, 40, 36, 36]);
  });
});

describe("the sight", () => {
  it("is set on any foe the train can reach by a press on it, for nothing, any number of times a turn, and the numbers follow", () => {
    let s = slag();
    for (let i = 0; i < 3; i++) {
      const m = modelOf(s);
      const [[foe, key]] = [...aimsOf(m.legal)] as [[number, ActionKey]];
      // What the page shows while the foe is rested on is the turn once the sight has moved.
      const turn = m.obs!.inner.screen.view === "encounter" ? m.obs!.inner.screen.turn : 0;
      const said = shownAhead(m, { on: "foe", uid: foe, sight: true }, null, () => false);
      expect(turn).toBeGreaterThan(0);
      const next = press(s, key);
      const o = client.engine.observe(next);
      expect(o.fight!.aim).toBe(foe);
      expect(o.fight!.energy).toBe(m.obs!.fight!.energy);
      expect(o.fight!.end!.foes).toEqual(said!.foes);
      expect(o.fight!.end!.foes).not.toEqual(m.obs!.fight!.end!.foes);
      s = next;
    }
  });

  it("can be taken back", () => {
    const s = slag();
    const m = modelOf(s);
    const [[foe, key]] = [...aimsOf(m.legal)] as [[number, ActionKey]];
    const store = storeOf(s);
    sendOf(store)({ kind: "act", key });
    expect((store.getSnapshot().model as Model).obs!.fight!.aim).toBe(foe);
    sendOf(store)({ kind: "undo" });
    expect((store.getSnapshot().model as Model).obs!.fight!.aim).toBe(m.obs!.fight!.aim);
  });

  // Regression: at 1024 by 768 two dogs' intents stand over their plates' right half, and the sight lay on "1".
  it("stands clear of what the foe means to do, on every plate of every fight", () => {
    const faults: string[] = [];
    const kinds = [...Object.values(ROOMS), ["heeler", "heeler", "heeler"], ["company_town", "town_model", "town_model"]] as readonly (readonly string[])[];
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const)
      for (const room of kinds)
        for (const chips of [1, 2]) {
          const l = trainLayout(boxOf(w, h), { flatcars: 5, cars: {}, foes: room.map((kind, i) => ({ uid: i + 1, kind, place: placeOf(kind) === "aboard" ? ({ at: "aboard", flatcar: 5 - i } as const) : ({ at: placeOf(kind) } as { at: "ahead" | "alongside" }) })) } as LayoutInput, aspectOf);
          for (const f of l.foes) {
            const at = chipsAt(f.intent, chips, 52);
            const x = sightX(f.plate, at, f.art.includes("town_model"));
            if (at.y + at.h > f.plate.y - 9 - SIGHT / 2 && at.y < f.plate.y && x + SIGHT / 2 > at.x + 0.5 && x - SIGHT / 2 < at.x + at.w - 0.5) faults.push(`${w}x${h} ${room.join(", ")}: ${f.id} with ${chips} chips`);
          }
        }
    expect(faults).toEqual([]);
  });

  it("is drawn on the foe it stands on, and every other foe the train can reach is a press; none while a card is held", () => {
    const s = slag();
    const [[, key]] = [...aimsOf(legalOf(s))] as [[number, ActionKey]];
    const els = drawn(s);
    expect(els.filter((e) => "data-sight" in e.attrs).length).toBe(1);
    expect(els.filter((e) => e.attrs["data-action-key"] === key).length).toBeGreaterThan(0);
    const held = presentedHand(modelOf(s))!.hand[0]!.uid;
    expect(drawn(s, (m) => ({ ...m, aim: held })).filter((e) => e.attrs["data-action-key"] === key)).toEqual([]);
  });
});

describe("a card laid over a loaded carriage", () => {
  // Regression: with Swing Coupling the card that was coupled there was not shown back in the hand.
  it("puts the old one back in the hand", () => {
    let s = start("a1_heelers", ["headbutt", "headbutt", "brace", "brace", "headbutt", "rivet_gun"], ["swing_coupling" as FittingKey]);
    // Two coupled: the dogs go for the back one.
    for (const car of ["@1", "@2"]) s = press(s, legalOf(s).find((l) => l.action.t === "lay" && l.key.endsWith(car))!.key);
    s = press(s, endsOf(legalOf(s)).endTurn!);
    const old = modelOf(s).obs!.fight!.train.flatcars[0]!.card!.uid;
    const inHand = (at: LtState) => presentedHand(modelOf(at))!.hand.map((c) => c.uid as unknown as number);
    expect(inHand(s)).not.toContain(old);
    const over = legalOf(s).find((l) => l.action.t === "lay" && l.key.endsWith("@1"))!;
    const after = press(s, over.key);
    expect(inHand(after)).toContain(old);
    expect(modelOf(after).obs!.fight!.train.flatcars[0]!.card?.uid).not.toBe(old);
  });
});

describe("what a carriage makes", () => {
  // Regression: "2 ×2" on a carriage that makes Block read as Block it already had.
  it("is said as the sum it adds, and its hits as they land", () => {
    const work = (block: number, deals: readonly number[]) => ({ when: "pass", flatcar: 1, card: 7, alight: false, deals: deals.map((n) => ({ foe: 1, n })), heat: 0, block, draws: 0, energy: 0 }) as const;
    expect(workOf([work(2, []), work(2, [])], 7)).toEqual([{ glyph: "guard", text: "+4" }]);
    expect(workOf([work(0, [3]), work(0, [3])], 7)).toEqual([{ glyph: "hit", text: "3 ×2" }]);
  });
});

describe("what a fight says once", () => {
  it("is remembered on the device, and a store that holds nonsense remembers nothing", () => {
    const kept = (text: string | null) => ({ getItem: () => text });
    expect(readTaught(kept('["lever"]'), "x")).toEqual(["lever"]);
    expect(readTaught(kept('{"lever":1}'), "x")).toEqual([]);
    expect(readTaught(kept("[lever"), "x")).toEqual([]);
    expect(readTaught(kept(null), "x")).toEqual([]);
    expect(readTaught(null, "x")).toEqual([]);
  });
});
