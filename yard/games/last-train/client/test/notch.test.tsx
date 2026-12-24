// What stands on a notch of the lever without being pointed at (client/lever.tsx `NotchFace`), read off the drawn page and
// held to what the engine then does, over whole fights played by the computer player: what the pull adds in damage and Block
// by the time the foes act, against the turn only ended; who falls by it; how many carriages it sets alight. A notch that
// can't be paid says what it would do, so it is held to the same pull with the energy for it. And which notch a card pointed
// at dims: each it would leave too little energy for. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts games/last-train/client/test/notch.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { fight as fightId, card, fitting } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { handNow } from "../../../../packages/shell/src/ui/hand/now.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import { fightStart } from "../../players/record.ts";
import { done } from "../../test/helpers/ahead.ts";
import { countWords, givesOver } from "../ahead.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { NOTCHES } from "../lever.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { fellsLine, givesLine } from "../words.tsx";

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const box = desk.ok ? desk.box : null!;

const start = (key: FightKey, deck: readonly CardKey[], flatcars = 5, relics: readonly FittingKey[] = []): LtState => ({
  inner: fightStart(game, { caseId: fightId(key), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 70, maxHp: 80, flatcars, seed: 11 }),
  seam: [],
});
const press = (s: LtState, key: string): LtState => {
  const r = client.engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key}: ${r.reason}`);
  return r.state;
};
const keysOf = (s: LtState): string[] => client.engine.legal(client.engine.observe(s)).map((l) => l.key as string);
const encOf = (s: LtState) => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc : null);
const withEnergy = (inner: GameState, energy: number): GameState => {
  const out = structuredClone(inner);
  if (out.screen.screen === "encounter") out.screen.enc.player.energy = energy;
  return out;
};

type Said = { readonly gives: Readonly<Record<string, string>>; readonly fells: readonly string[]; readonly lights: number | null; readonly poor: boolean; readonly shut: boolean };
/** What each notch says on the page, off its own marks. */
function said(s: LtState, change: (m: Model) => Model = (m) => m): Readonly<Record<(typeof NOTCHES)[number], Said>> {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box, model: change(store.getSnapshot().model as Model), send: sendOf(store) })));
  const face = (n: string): string => markup.split('<g class="notch"').find((x) => x.startsWith(` data-notch="${n}"`))?.split("</button>")[0] ?? "";
  const marks = [...markup.matchAll(/<g class="fells" data-fells="([^"]*)" data-n="(\d+)" data-by="([^"]*)"/g)];
  return Object.fromEntries(
    NOTCHES.map((n) => {
      const at = face(n);
      const lights = /class="hearth" data-lights="(\d+)"/.exec(at)?.[1];
      return [n, {
        gives: Object.fromEntries([...at.matchAll(/class="gives" data-gives="([^"]*)" data-n="([^"]*)"/g)].map((m) => [m[1]!, m[2]!])),
        fells: marks.filter((m) => m[3] === n).flatMap((m) => Array.from({ length: Number(m[2]) }, () => m[1]!)),
        lights: lights === undefined ? null : Number(lights),
        poor: / data-poor=/.test(at.slice(0, at.indexOf(">"))),
        shut: / data-shuts=/.test(at.slice(0, at.indexOf(">"))),
      }];
    }),
  ) as never;
}

/** A number of the page, as the least it says and whether it says just that. */
const read = (x: string | undefined): { readonly n: number; readonly sure: boolean } => (x === undefined ? { n: 0, sure: true } : x === "?" ? { n: 0, sure: false } : { n: Number(x.replace("≥", "")), sure: !x.startsWith("≥") });

const HITS: CardKey[] = ["headbutt", "headbutt", "headbutt", "brace", "brace", "coal_shovel", "steam_hammer", "rivet_gun", "scalding_jet", "salvage_crew"];
const BLOCKS: CardKey[] = ["brace", "brace", "brace", "headbutt", "headbutt", "hot_box", "coal_shovel", "dining_car", "double_shift", "runaway_boiler"];

describe("what stands on a notch", () => {
  const met = { pulls: 0, poor: 0, damage: 0, block: 0, fells: 0, lights: 0 };
  for (const [key, deck] of [["a1_heelers", HITS], ["a1_hangman", BLOCKS], ["a2_gang", HITS], ["a2_repo", BLOCKS], ["a3_outriders", HITS], ["a3_devil", HITS]] as const)
    it(`is what the engine then does, every turn of a fight played to its end: ${key}`, () => {
      const player = enginePlayer(client.engine, game, makeBot(game, { bot: "greedy" }));
      let s = start(key, deck);
      /** Every notch of the page as it stands, against the same end of the turn played. */
      const looks = (): void => {
        const enc = encOf(s);
        if (enc === null || enc.pending !== null || !keysOf(s).includes("endTurn:")) return;
        const { pulls, end } = client.engine.observe(s).fight!;
        const on = said(s);
        const ends = done(game, s.inner, "");
        for (const notch of NOTCHES) {
          const where = `${key} turn ${enc.turn} ${notch}`;
          const says = on[notch];
          if (notch !== "end") expect(says.poor, where).toBe(pulls[notch].why !== null);
          const would = notch === "end" ? end : pulls[notch].would;
          if (would === null) {
            // A pull that does nothing says so.
            expect(says, where).toEqual({ gives: { hit: "0" }, fells: [], lights: null, poor: true, shut: false });
            continue;
          }
          const d = notch === "end" ? ends : done(game, says.poor ? withEnergy(s.inner, pulls[notch].energy) : s.inner, payloadOf({ lays: [], lever: notch }));
          const falls = enc.enemies.filter((e) => e.hp > 0 && would.foes[String(e.uid)]!.sure && ["before", "after"].includes(d.felled.get(e.uid as unknown as number) ?? ""));
          expect(says.fells.length, `${where}: who falls`).toBe(falls.length);
          if (key !== "a3_devil") expect(says.fells, `${where}: when`).toEqual(falls.map((e) => (d.felled.get(e.uid as unknown as number) === "before" ? "falls" : "then-falls")));
          met.fells += falls.length;
          if (notch === "end") continue;
          for (const [sign, k] of [["hit", "damage"], ["guard", "block"]] as const) {
            const { n: least, sure } = read(says.gives[sign]);
            const adds = d.by[k] - ends.by[k];
            if (sure) expect(`${where} adds ${adds} ${k}`).toBe(`${where} adds ${least} ${k}`);
            else expect(adds, `${where}: ${k}, at least`).toBeGreaterThanOrEqual(least);
            if (adds > 0) met[k]++;
          }
          if (notch === "wide") expect(says.lights, `${where}: sets alight`).toBe(d.lit);
          met.lights += d.lit;
          if (says.poor) met.poor++;
          met.pulls++;
        }
      };
      while (encOf(s) !== null)
        for (const k of player.next(s)) {
          if (encOf(s) === null) break;
          looks();
          s = press(s, k);
        }
    });

  it("met enough of each in those fights to say something", () => {
    expect(met.pulls).toBeGreaterThan(100);
    expect(met.poor).toBeGreaterThan(20);
    expect(met.damage).toBeGreaterThan(60);
    expect(met.block).toBeGreaterThan(10);
    expect(met.fells).toBeGreaterThan(5);
    expect(met.lights).toBeGreaterThan(100);
  });

  it("changes as a card is laid and taken back", () => {
    let s = start("a2_gang", HITS);
    const none = said(s);
    expect(none.highball).toEqual({ gives: { hit: "0" }, fells: [], lights: null, poor: true, shut: false });
    s = press(s, keysOf(s).find((k) => /^lay:\d+@1$/.test(k))!);
    const laid = said(s);
    expect(laid.highball.gives).not.toEqual(none.highball.gives);
    expect(laid.wide.lights).toBe(1);
    s = press(s, keysOf(s).find((k) => k.startsWith("lift:"))!);
    expect(said(s)).toEqual(none);
  });

  it("has for the Devil whose horse falls the sign of one who fights on, and not the skull", () => {
    const fresh = start("a3_devil", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const laid = press(fresh, keysOf(fresh).find((k) => /^lay:\d+@1$/.test(k))!);
    const inner = structuredClone(laid.inner) as GameState;
    if (inner.screen.screen === "encounter") inner.screen.enc.enemies[0]!.hp = 2;
    expect(said({ ...laid, inner }).end.fells).toEqual(["then"]);
  });

  it("says the same in words where it is pointed at", () => {
    expect(givesLine([{ glyph: "hit", n: 14, sure: true }, { glyph: "guard", n: 6, sure: true }])).toBe("Adds 14 damage and 6 Block.");
    expect(givesLine([{ glyph: "hit", n: 0, sure: true }])).toBe("Adds no damage.");
    expect(givesLine([{ glyph: "guard", n: -8, sure: true }])).toBe("Adds \u22128 Block.");
    expect(givesLine([{ glyph: "hit", n: 14, sure: false }])).toBe("Adds at least 14 damage.");
    expect(fellsLine(["falls", "falls", "then"])).toBe(" 2 foes fall before they act. A foe falls and fights on.");
  });

  // Regression (a player's look, 2026-12-24): "Adds \u22122 damage", true with a Coal Scuttle, which hits for each energy left, and
  // read as a mistake: nothing said why.
  it("names what does less for the energy a pull spends, where the pull takes some away", () => {
    const heads = Array.from({ length: 10 }, () => "headbutt" as const);
    const after = (relics: readonly FittingKey[]) => {
      const s = start("a1_gate", heads, 5, relics);
      const laid = press(s, keysOf(s).find((k) => /^lay:\d+@1$/.test(k))!);
      const { fight } = client.engine.observe(press(laid, keysOf(laid).find((k) => k.startsWith("endTurn"))!));
      return givesLine(givesOver(fight!.end!, fight!.pulls.wide.would), fight!.paidByEnergy);
    };
    expect(after(["coal_scuttle"])).toBe("Adds \u22122 damage: Coal Scuttle does less with less energy left.");
    expect(after([])).toBe("Adds 4 damage.");
    expect(givesLine([{ glyph: "hit", n: 4, sure: true }, { glyph: "draw", n: -4, sure: true }], [{ name: "Coal Scuttle", glyph: "hit" }, { name: "Chew the Cud", glyph: "draw" }])).toBe("Adds 4 damage and \u22124 cards next turn: Chew the Cud does less with less energy left.");
  });

  it("holds two things at the most, damage and Block before the rest, and a number not known for sure as so much or more", () => {
    const left = (n: number, sure = true) => ({ n, sure });
    const at = (damage: number, block: number, draw: number, heat: number, sure = true) => ({ byFoes: { damage: left(damage, sure), block: left(block), draw: left(draw), energy: left(0), heat: left(heat) } }) as never;
    const signs = (...a: Parameters<typeof givesOver>) => givesOver(...a).map((g) => `${g.glyph} ${countWords(g.n, g.sure)}`);
    expect(signs(at(4, 0, 0, 0), at(18, 6, 2, 3))).toEqual(["hit 14", "guard 6"]);
    expect(signs(at(4, 0, 0, 0), at(4, 0, 2, 3))).toEqual(["draw 2", "heat 3"]);
    expect(signs(at(4, 8, 0, 0), at(18, 0, 0, 0))).toEqual(["hit 14", "guard \u22128"]);
    expect(signs(at(4, 0, 0, 0), at(18, 0, 0, 0, false))).toEqual(["hit ≥14"]);
    expect(signs(at(4, 0, 0, 0, false), at(18, 0, 0, 0, false))).toEqual(["hit ?"]);
    expect(signs(at(4, 0, 0, 0), null)).toEqual(["hit 0"]);
  });
});

describe("a card that would shut the lever", () => {
  /** What each notch says while the hand holds that. */
  const with_ = (s: LtState, now: Parameters<typeof handNow.set>[0]) => {
    handNow.set(now);
    const on = said(s);
    handNow.set(null);
    return on;
  };
  const read = (uid: number) => ({ uid, by: "read", over: null, key: null, marked: [] }) as const;
  const uidsOf = (s: LtState): number[] => encOf(s)!.piles.hand.map((h) => h.uid as unknown as number);
  const openNow = (s: LtState) => client.engine.observe(s).fight!;

  it("dims each notch open now that it would leave too little energy for, and no other, as the engine then has it", () => {
    let [dimmed, left] = [0, 0];
    for (const key of ["a1_heelers", "a2_gang"] as const) {
      const player = enginePlayer(client.engine, game, makeBot(game, { bot: "greedy" }));
      let s = start(key, HITS);
      while (encOf(s) !== null)
        for (const k of player.next(s)) {
          if (encOf(s) === null) break;
          const legal = keysOf(s);
          if (legal.includes("endTurn:"))
            for (const uid of uidsOf(s)) {
              const ways = legal.filter((x) => new RegExp(`^(play|lay):${uid}(\\D|$)`).test(x));
              const on = with_(s, read(uid));
              for (const n of ["highball", "wide"] as const) {
                const shuts = ways.length > 0 && openNow(s)[n] !== null && ways.every((w) => {
                  const after = press(s, w);
                  const enc = encOf(after);
                  return enc !== null && enc.player.energy < client.engine.observe(after).fight!.pulls[n].energy;
                });
                expect(on[n].shut, `${key} turn ${encOf(s)!.turn}: card ${uid}, ${n}`).toBe(shuts);
                if (shuts) dimmed++;
                else left++;
              }
            }
          s = press(s, k);
        }
    }
    expect(dimmed).toBeGreaterThan(20);
    expect(left).toBeGreaterThan(20);
  });

  it("brings it back as the pointer leaves the card, and says all it said while it is dim", () => {
    let s = start("a2_gang", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    s = press(s, keysOf(s).find((k) => /^lay:\d+@1$/.test(k))!);
    s = { ...s, inner: withEnergy(s.inner, 1) };
    const uid = uidsOf(s)[0]!;
    const [before, pointed] = [said(s), with_(s, read(uid))];
    expect(before.highball.shut).toBe(false);
    expect(pointed.highball).toEqual({ ...before.highball, shut: true });
    // What can't be paid already is not dimmed twice, and END TURN never is.
    expect([pointed.wide, pointed.end]).toEqual([before.wide, before.end]);
    expect(said(s)).toEqual(before);
    // It stays so held over a foe, and picked up over nothing.
    const play = keysOf(s).find((k) => k.startsWith(`play:${uid}`))!;
    expect(with_(s, { uid, by: "drag", over: "foe", key: play as ActionKey, marked: [] }).highball.shut).toBe(true);
    expect(with_(s, { uid, by: "up", over: null, key: null, marked: [] }).highball.shut).toBe(true);
    // With two energy, a card of one leaves enough.
    const two = { ...s, inner: withEnergy(s.inner, 2) };
    expect(with_(two, read(uid)).highball.shut).toBe(false);
  });
});
