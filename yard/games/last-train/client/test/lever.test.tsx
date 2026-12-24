// The lever and the sight, as a player relies on them: what a notch says before it is pressed and what then happens; the
// price a notch asks and why it can't be paid; that no press pulls it while a turn plays; the sight set on a foe and the
// numbers that follow; and that the lever stands clear of every plate, intent and mark. Run from yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/lever.test.tsx --maxWorkers 2

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ActionKey, DesignBox, GameShape, Log } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey, FoeKey } from "../../content/keys.ts";
import { CINDER, card, fight as fightId, fitting, foe as foeId } from "../../content/keys.ts";
import { startState } from "../../content/starts.ts";
import { ROOMS } from "../../content/fights.ts";
import { fightStart, trainOf } from "../../players/record.ts";
import { CHIP_W, badgeRect, chipsAt, shownAhead, workOf } from "../ahead.tsx";
import { aspectOf } from "../art.tsx";
import { Fight, fightKeys } from "../fight.tsx";
import { client } from "../index.tsx";
import { chipBox, intentRect, leverPlace, leverRect, leverRim, trainLayout, undoPlace } from "../layout.tsx";
import { angleAt, handAt, notchAt } from "../lever.tsx";
import type { LayoutInput, Lever, LtEvent, LtState, Model, Shape, TurnAhead } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";
import { aimsOf, endsOf, enemyPlate, presentedHand } from "../table.tsx";
import { madeBy } from "../slice.tsx";
import { readTaught } from "../taught.tsx";
import { LEVER_HEARD } from "../touch.ts";
import { sightOver, signsOf } from "./sight.ts";

/** What the game says of its own hand, to be heard (packages/shell/src/audio/touch.ts `sayTouch`). */
const own = vi.hoisted(() => ({ to: (_what: string, _on: { readonly id: string }): void => undefined }));
vi.mock("../../../../packages/shell/src/audio/touch.ts", async (real) => ({ ...(await real<object>()), sayTouch: (what: string, on: { readonly id: string }) => own.to(what, on) }));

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
const drawn = (s: LtState, change?: (m: Model) => Model): readonly El[] => drawnAt(box, s, change);
const drawnAt = (box: DesignBox, s: LtState, change: (m: Model) => Model = (m) => m): readonly El[] => {
  const store = storeOf(s);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: change(store.getSnapshot().model as Model), send: sendOf(store) })));
  return [...markup.matchAll(/<[a-zA-Z][\w-]*([^>]*)>/g)].map((m) => ({ attrs: Object.fromEntries([...m[1]!.matchAll(/([\w:-]+)="([^"]*)"/g)].map((x) => [x[1]!, x[2]!.replaceAll("&#x27;", "'")])), disabled: / disabled=/.test(m[1]!) }));
};
const notchOf = (els: readonly El[], n: Lever): El => els.find((e) => e.attrs["data-control"] === CONTROLS[n])!;

/** Whether an element of this style takes a press at `p`: inside its box, and inside its outline. */
function takes(style: string, p: { readonly x: number; readonly y: number }): boolean {
  const px = (name: string): number => Number(new RegExp(`(?:^|;)${name}:([-\\d.]+)px`).exec(style)![1]);
  const [x, y] = [(100 * (p.x - px("left"))) / px("width"), (100 * (p.y - px("top"))) / px("height")];
  const ps = /polygon\(([^)]*)\)/.exec(style)![1]!.split(", ").map((q) => q.split(" ").map((v) => Number(v.replace("%", ""))) as [number, number]);
  return ps.reduce((into, [ax, ay], i) => {
    const [bx, by] = ps[(i + 1) % ps.length]!;
    return ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay) ? !into : into;
  }, false);
}

const press = (s: LtState, key: string): LtState => {
  const r = client.engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const legalOf = (s: LtState) => client.engine.legal(client.engine.observe(s));

const start = (key: FightKey, deck: readonly CardKey[], relics: readonly FittingKey[] = []): LtState => ({ inner: fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 60, maxHp: 80, flatcars: 5, seed: 11 }), seam: [] });
const slag = (n = 3): LtState => ({ inner: startState(game, "slag", seed(n)), seam: [] });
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
          const said: TurnAhead = shownAhead(m, { on: "lever", notch: n, turn: enc.turn }, null)!;
          const after = press(s, key);
          const then = foesNow(after);
          for (const e of enc.enemies) {
            const f = said.foes[String(e.uid)]!;
            if (f.falls !== null) expect(then.has(e.uid as unknown as number), `${n} fells ${e.uid}`).toBe(false);
            else if (f.sure) expect(then.get(e.uid as unknown as number), `${n} leaves ${e.uid}`).toBe(f.n);
            else expect(then.get(e.uid as unknown as number) ?? 0, `${n} leaves ${e.uid} no more than`).toBeLessThanOrEqual(f.n);
          }
          // A fight this pull wins heals her after it, on the reward's page.
          if (said.daisy.sure && !said.daisy.falls && after.inner.screen.screen === "encounter") expect(client.engine.observe(after).inner.run.hp, `${n}: Daisy`).toBe(said.daisy.n);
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
    // Each card comes back to the hand, and the count by the draw pile says how many of them the next hand starts with.
    expect(marks.map((e) => e.attrs["data-back"])).toEqual(marks.map(() => "true"));
    expect(drawn(pulled).find((e) => e.attrs["data-next-turn"] === "draw")?.attrs["data-back"]).toBe(String(marks.filter((e) => e.attrs["data-gone"] === "this").length));
    // The fires' own count is there while a replay plays, when no turn is forecast.
    expect(drawn(pulled, (m) => ({ ...m, obs: { ...m.obs!, fight: { ...m.obs!.fight!, end: null } } })).filter((e) => e.attrs["data-gone"] !== undefined).length).toBe(marks.length);
  });

  it("asks the price the rules ask, a highball's less with Bigger Whistle, and at too little energy is drawn but can't be pressed, and says why", () => {
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "brace", "headbutt", "rivet_gun", "brace"];
    const coupledOne = (s: LtState): LtState => press(press(s, legalOf(s).find((l) => l.action.t === "lay")!.key), endsOf(legalOf(press(s, legalOf(s).find((l) => l.action.t === "lay")!.key))).endTurn!);
    const plain = client.engine.observe(coupledOne(start("a2_gang", deck))).fight!.pulls;
    const whistle = client.engine.observe(coupledOne(start("a2_gang", deck, ["bigger_whistle" as FittingKey]))).fight!.pulls;
    expect(whistle.highball.energy).toBeLessThan(plain.highball.energy);
    expect(whistle.wide.energy, "Wide open costs what it did").toBe(plain.wide.energy);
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

  // Regression (a player's look, 2026-12-22): "Laying Powder Car and Headbutt costs 2 energy and Wide open 3 more: you
  // have 2.", beside a gauge that showed 0.
  it("says what a pull lacks by the energy the gauge shows, once cards are laid", () => {
    const lay = (s: LtState): LtState => press(s, legalOf(s).find((l) => l.action.t === "lay")!.key);
    const one = lay(withEnergy(slag(), 2));
    const gauge = (s: LtState) => client.engine.observe(s).fight!.energy;
    expect(gauge(one)).toBe(1);
    expect(client.engine.observe(one).fight!.pulls.wide.why).toBe("Wide open costs 3 energy: you have 1.");
    const two = lay(one);
    expect(gauge(two)).toBe(0);
    expect(client.engine.observe(two).fight!.pulls.highball.why).toBe("A highball costs 1 energy: you have 0.");
  });

  // Regression (a player's look, 2026-12-22): "Your whole train is alight already. Sets your whole train alight."
  it("says of a train alight already only that it is", () => {
    const s = press(slag(), endsOf(legalOf(slag())).wide!);
    expect(notchOf(drawn(withEnergy(s, 6)), "wide").attrs["data-tip-line"]).toBe("Your whole train is alight already.");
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
    for (const [key, does] of [["e", ends.endTurn], ["h", ends.highball], ["O", ends.wide]] as const) {
      expect(fightKeys(e(key), m, (i) => sent.push(i)), key).toBe(true);
      expect(sent.at(-1)).toEqual({ kind: "act", key: does });
    }
    expect(fightKeys(e("o", { repeat: true }), m, (i) => sent.push(i))).toBe(false);
    expect(fightKeys(e("o"), modelOf(withEnergy(slag(), 1)), (i) => sent.push(i))).toBe(false);
    expect(sent.length).toBe(3);
  });

  // Regression (a film, 2026-12-23): in the moment the new hand is free and the arm still falls home, E did nothing and
  // sounded as if it had pulled.
  it("takes no key in the still moment after the foes' turn, and is heard to take none", () => {
    const m = modelOf(slag());
    const early = { ...m, shell: { ...m.shell, inert: true } } as Model;
    const [sent, heard]: [unknown[], string[]] = [[], []];
    own.to = (what, on) => heard.push(`${what} ${on.id}`);
    expect(fightKeys({ key: "e", repeat: false, ctrlKey: false, metaKey: false, altKey: false } as KeyboardEvent, early, (i) => sent.push(i))).toBe(true);
    expect([sent, heard]).toEqual([[], [`refused ${LEVER_HEARD.tooth}`]]);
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

  // Regression (a player's look, 2026-12-22): an empty box round the casting lay over UNDO, whose middle took no press.
  it("leaves every point of UNDO to UNDO", () => {
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const) {
      const at = boxOf(w, h);
      const undo = undoPlace(leverPlace(at.size));
      const els = drawnAt(at, slag()).filter((e) => e.attrs["data-lever-takes"] !== undefined || NOTCHES.some((n) => e.attrs["data-control"] === CONTROLS[n]));
      expect(els.length).toBe(5);
      const over: string[] = [];
      for (const e of els)
        for (let x = 1; x < 48; x += 3) for (let y = 1; y < 40; y += 3) if (takes(e.attrs["style"]!, { x: undo.x + x, y: undo.y + y })) over.push(`${e.attrs["data-control"] ?? "the casting"} at ${x},${y}`);
      expect(over, `${w}x${h}`).toEqual([]);
    }
  });

  // Regression (the same look): the grip was End turn's button, so taking hold of it ended the turn, and pulling it did nothing.
  it("gives the grip to the hand: no notch's press reaches it, and the arm goes to the notch it has come to", () => {
    const { hub } = leverPlace(box.size);
    for (const e of drawn(slag()).filter((x) => NOTCHES.some((n) => x.attrs["data-control"] === CONTROLS[n])))
      for (let r = 110; r <= 190; r += 10) for (const y of [-6, 0, 8, 16]) expect(takes(e.attrs["style"]!, { x: hub.x - r, y: hub.y + y }), `${e.attrs["data-control"]} at ${r},${y}`).toBe(false);
    expect([0, 10, 36, 64, 86].map(notchAt)).toEqual([null, null, "end", "highball", "wide"]);
  });

  // Regression (2026-12-22): let go on the word HIGHBALL the arm ended the turn, and on WIDE OPEN it highballed. The hand
  // may have taken the grip a few degrees above or below the arm's middle.
  it("goes to the notch whose word the hand lets go on", () => {
    const { hub } = leverPlace(box.size);
    const els = drawn(slag());
    for (const n of NOTCHES) {
      const at = (deg: number) => ({ x: hub.x - 160 * Math.cos((deg * Math.PI) / 180), y: hub.y - 160 * Math.sin((deg * Math.PI) / 180) });
      const face = Array.from({ length: 100 }, (_, deg) => deg).filter((deg) => takes(notchOf(els, n).attrs["style"]!, at(deg)));
      const middle = (face[0]! + face.at(-1)!) / 2;
      expect([-5, 0, 5].map((off) => notchAt(middle + off)), `${n}, its middle at ${middle} degrees`).toEqual([n, n, n]);
    }
  });

  // Regression (a player's look, 2026-12-22): a grip pulled to WIDE OPEN, thought better of and let go out over the fight
  // ended the turn, 3 energy and five cards unspent, and nothing takes a turn back.
  it("has lost the hand that lets go off the lever, wherever that is, and holds one that strays a little past its rim", () => {
    for (const { k, hub } of [{ k: 1, hub: leverPlace(box.size).hub }, { k: 0.5, hub: { x: 830, y: 372 } }]) {
      const at = (x: number, y: number) => {
        const deg = (Math.atan2(hub.y - y, hub.x - x) * 180) / Math.PI;
        return handAt(deg < -90 ? deg + 360 : deg, Math.hypot(hub.x - x, hub.y - y), k, null);
      };
      for (const [x, y] of [[-600, -400], [-500, -60], [-60, -500], [20, -420], [60, 20]] as const) expect(at(hub.x + x, hub.y + y), `${x}, ${y} from the hub at ${k}`).toBeNull();
      for (const [deg, n] of [[25, "end"], [50, "highball"], [80, "wide"]] as const)
        for (const away of [60, 160 * k, 218 * k, 218 * k + 40]) expect(handAt(deg, away, k, null)?.notch, `${deg} degrees, ${away} px`).toBe(n);
    }
  });

  // Regression (a player's look, 2026-12-22): with 2 energy the grip pulled to WIDE OPEN, which costs 3, stopped at the
  // strap and, let go, highballed.
  it("pulls nothing where the hand has come to a notch that can't be paid, and the ones before it as ever", () => {
    const goes = (deg: number, strapped: "highball" | "wide") => handAt(deg, 160, 1, strapped);
    for (const deg of [68, 80, 94]) expect(goes(deg, "wide")).toMatchObject({ notch: null, barred: "wide" });
    for (const deg of [43, 64, 90]) expect(goes(deg, "highball")).toMatchObject({ notch: null, barred: "highball" });
    expect(goes(50, "wide")).toMatchObject({ notch: "highball", barred: null });
    expect(goes(25, "highball")).toMatchObject({ notch: "end", barred: null });
    // The arm stops short of the strap, on the face before it.
    expect(goes(94, "wide")!.stands).toBeLessThan(61.5);
    expect(goes(94, "highball")!.stands).toBeLessThan(36);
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
      const said = shownAhead(m, { on: "foe", uid: foe, sight: true }, null);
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
  // And over the vultures there it lay half under the next one's badge (2026-12-22).
  it("stands clear of what every foe means to do and of the other foes' badges, on every plate of every fight", () => {
    const faults: string[] = [];
    const kinds = [...Object.values(ROOMS), ["heeler", "heeler", "heeler"], ["company_town", "town_model", "town_model"]] as readonly (readonly string[])[];
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934]] as const)
      for (const room of kinds)
        for (const chips of [1, 2]) {
          const l = trainLayout(boxOf(w, h), { flatcars: 5, cars: {}, foes: room.map((kind, i) => ({ uid: i + 1, kind, place: placeOf(kind) === "aboard" ? ({ at: "aboard", flatcar: 5 - i } as const) : ({ at: placeOf(kind) } as { at: "ahead" | "alongside" }) })) } as LayoutInput, aspectOf);
          const meant = l.foes.map((f) => chipsAt(f.intent, chips, CHIP_W));
          for (const f of l.foes) {
            const others = l.foes.filter((x) => x !== f).flatMap((x) => badgeRect(x.plate, signsOf(x.art)) ?? []);
            if (sightOver(f.plate, [...meant, ...others], f.art)) faults.push(`${w}x${h} ${room.join(", ")}: ${f.id} with ${chips} chips`);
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

  // Regression (the merge with the shell's hand, 2026-12-22): the hand marks the open ground for a card held, down to the
  // band and over the lever's rim, and a press on the rim's faces played the card.
  it("leaves the lever its presses: it stands over the places marked for a card held, and under the plates with none", () => {
    const s = slag();
    const held = presentedHand(modelOf(s))!.hand[0]!.uid;
    const over = (els: readonly El[]): number => Number(/z-index:calc\(var\(--z-live\) ([+-] \d+)\)/.exec(els.find((e) => e.attrs["data-region"] === "lever")!.attrs["style"]!)![1]!.replace(" ", ""));
    const HAND_PLACES = 1; // packages/shell/src/ui/hand/Hand.tsx: the layer the places of a card held stand in
    expect(over(drawn(s))).toBeLessThan(0);
    expect(over(drawn(s, (m) => ({ ...m, aim: held })))).toBeGreaterThan(HAND_PLACES);
  });
});

describe("the lever while the turn plays", () => {
  // Regression (the shell's finger tests, 2026-12-23): no notch takes a press then, and the iron under them named nothing,
  // so a finger's tap on END TURN only hurried the foes' turn, where a tap on any other control ends it.
  it("goes by the key it was pulled with, so END TURN tapped again ends the foes' turn", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "brace", "brace", "headbutt", "rivet_gun"]);
    const store = storeOf(s);
    const iron = (change: (m: Model) => Model = (m) => m) => {
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: change(store.getSnapshot().model as Model) } as Parameters<typeof Fight>[0])));
      return /<span[^>]*data-lever-takes=""(?![^>]*data-lever-grip)[^>]*>/.exec(markup)![0];
    };
    expect(iron()).not.toContain("data-action-key");
    const key = endsOf(legalOf(s)).endTurn!;
    expect(store.send({ kind: "act", key })).toBeNull();
    expect(iron((m) => ({ ...m, ending: "end" }))).toContain(`data-action-key="${key}"`);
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

describe("the hand as a fight ends in the draw", () => {
  // Regression (a player's look, 2026-12-22): the Cinders of a pull, drawn as the train's next pass won the fight, were
  // told in the log and never shown in the hand: a reward's page knows no card but the deck's.
  it("shows the Cinders drawn beside the other cards", () => {
    const { engine } = client;
    let checked = 0;
    // Foes at a health the pull leaves standing and the next pass does not.
    for (let hp = 10; hp <= 60 && checked === 0; hp += 2) {
      const s = structuredClone(slag()) as unknown as { inner: { screen: { enc: { enemies: { hp: number }[]; piles: Record<"window" | "unseen" | "discard", number[]>; mech: { ash: { pan: number } } } } } };
      s.inner.screen.enc.enemies.forEach((e) => (e.hp = hp));
      // The draw pile is empty, so the draw shuffles, and a full ash pan comes back with it.
      const { piles, mech } = s.inner.screen.enc;
      mech.ash.pan = 30;
      piles.discard.push(...piles.window.splice(0), ...piles.unseen.splice(0));
      const before = engine.observe(s as unknown as LtState);
      const r = engine.step(s as unknown as LtState, endsOf(legalOf(s as unknown as LtState)).wide!);
      if (!r.ok) throw new Error(r.reason);
      const after = engine.observe(r.state);
      if (after.inner.screen.view === "encounter") continue;
      const shown = engine.shown(r.log, before, after);
      const made = madeBy(before, shown, {});
      const events: { readonly e: string }[] = [];
      const walk = (xs: Log<LtEvent>): void => xs.forEach((x) => ("children" in x ? walk(x.children) : events.push(x)));
      walk(shown);
      let view = engine.present(s as unknown as LtState);
      for (const e of events) {
        view = engine.fold(view, e as LtEvent);
        const drawnNow = view.inner.encounter?.hand.map((h) => h.uid as unknown as number) ?? [];
        if (!drawnNow.some((uid) => made[String(uid)]?.card === CINDER)) continue;
        checked++;
        expect(presentedHand({ obs: after, shown: before, view, made } as unknown as Model)!.hand.map((c) => c.uid as unknown as number)).toEqual(drawnNow);
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe("what a carriage makes", () => {
  // Regression (a player's look, 2026-12-22): "10+20+3" over the Powder Car, whose words say 15 to every foe.
  it("is said as one sum where its hits go to several foes", () => {
    const work = { when: "pass", flatcar: 1, card: 7, alight: false, deals: [{ foe: 1, n: 10 }, { foe: 2, n: 20 }], heat: 0, block: 0, draws: 0, energy: 0 } as const;
    expect(workOf([work], 7)).toEqual([{ glyph: "hit", text: "30" }]);
  });


  // Regression: "2 ×2" on a carriage that makes Block read as Block it already had; and "+4" (played, 2026-12-22) as Block
  // against this turn's blow, which only the first 2 meet.
  it("is said each time with its plus, and its hits as they land", () => {
    const work = (block: number, deals: readonly number[]) => ({ when: "pass", flatcar: 1, card: 7, alight: false, deals: deals.map((n) => ({ foe: 1, n })), heat: 0, block, draws: 0, energy: 0 }) as const;
    expect(workOf([work(2, []), work(2, [])], 7)).toEqual([{ glyph: "guard", text: "+2 +2" }]);
    expect(workOf([1, 2, 3, 4].map(() => work(2, [])), 7)).toEqual([{ glyph: "guard", text: "+8" }]);
    expect(workOf([work(0, [3]), work(0, [3])], 7)).toEqual([{ glyph: "hit", text: "3 ×2" }]);
  });
});

describe("the order of a foe's moves", () => {
  // Regression (a player's look, 2026-12-22): the front Heeler's tooltip said "It opens with Snap, then Catch Up" as its
  // first move was Catch Up, and went on saying what it opens with after it had.
  it("begins at the move it makes next", () => {
    const s = start("a1_heelers", ["headbutt", "headbutt", "brace", "brace", "headbutt", "rivet_gun"]);
    const said = (at: LtState): readonly string[] => {
      const o = client.engine.observe(at).inner.screen;
      if (o.view !== "encounter") throw new Error("the fight ended");
      return o.enemies.map((e) => (enemyPlate(e, null, false).tip ?? "").replace(/^.*?(?=After this move|Its moves go|It opens with)/s, ""));
    };
    const round = "go in order: Nip the Heels, then Snap, then round again.";
    expect(said(s)).toEqual([`After this move its moves ${round}`, `After this move comes Catch Up. Then its moves ${round}`]);
    const third = press(press(s, endsOf(legalOf(s)).endTurn!), endsOf(legalOf(press(s, endsOf(legalOf(s)).endTurn!))).endTurn!);
    expect(said(third)).toEqual([`Its moves ${round}`, `Its moves ${round}`]);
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
