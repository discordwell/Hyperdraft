// What stands on a notch of the lever without being pointed at (client/lever.tsx `NotchFace`), read off the drawn page and
// held to what the engine then does, over whole fights played by the computer player: what the pull gives in all, in damage
// by the time the player acts again and in Block as the foes act, and never less than nothing; who falls by it; how many
// carriages it sets alight. A notch that can't be paid says what it would do, so it is held to the same pull with the energy for it.
// With a card held over a place it says what it says once the card is let go there. And which notch a card pointed at dims:
// each it would leave too little energy for. From yard/:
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
import { countWords, givesInAll } from "../ahead.tsx";
import { Fight } from "../fight.tsx";
import { client } from "../index.tsx";
import { NOTCHES } from "../lever.tsx";
import type { LtState, Model, Shape } from "../shape.tsx";
import { fellsLine, givesLine } from "../words.tsx";

const desk = boxFor({ w: 1728, h: 934 }, "desk", true);
const box = desk.ok ? desk.box : null!;
const phones = [{ w: 844, h: 390 }, { w: 712, h: 300 }].map((size) => { const at = boxFor(size, "phone", true); return at.ok ? at.box : null!; });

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
/** The smallest digits of what a notch gives, in px of type, by their height and by their width (a digit is 0.53 of its type wide); null for none. */
const sizeOf = (face: string): number | null => {
  const k = 1 / Number(/viewBox="0 0 ([\d.]+) /.exec(face)?.[1]);
  const all = [...face.matchAll(/class="gives".*?font-size="([\d.]+)" textLength="([\d.]+)"[^>]*>([^<]*)</g)].map(([, px, long, says]) => k * Math.min(Number(px), Number(long) / says!.length / 0.53));
  return all.length === 0 ? null : Math.min(...all);
};
/** The page of a fight. */
function pageOf(s: LtState, on = box): string {
  const store = new Store<Shape>({ game: client, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1, replayer: fakeReplayer });
  store.loadFixture(s);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Fight, { box: on, model: store.getSnapshot().model as Model, send: sendOf(store) })));
}
/** What each notch says on the page, off its own marks. */
function said(s: LtState): Readonly<Record<(typeof NOTCHES)[number], Said>> {
  const markup = pageOf(s);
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
  const met = { pulls: 0, poor: 0, damage: 0, block: 0, further: 0, fells: 0, lights: 0 };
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
          const d = notch === "end" ? done(game, s.inner, "") : done(game, says.poor ? withEnergy(s.inner, pulls[notch].energy) : s.inner, payloadOf({ lays: [], lever: notch }));
          const falls = enc.enemies.filter((e) => e.hp > 0 && would.foes[String(e.uid)]!.sure && ["before", "after"].includes(d.felled.get(e.uid as unknown as number) ?? ""));
          expect(says.fells.length, `${where}: who falls`).toBe(falls.length);
          if (key !== "a3_devil") expect(says.fells, `${where}: one skull for each`).toEqual(falls.map(() => "falls"));
          met.fells += falls.length;
          if (notch === "end") continue;
          for (const [sign, k, gave] of [["hit", "damage", d.damage], ["guard", "block", Math.max(0, d.by.block - enc.player.block)]] as const) {
            const { n: least, sure } = read(says.gives[sign]);
            if (sure) expect(`${where} gives ${gave} ${k}`).toBe(`${where} gives ${least} ${k}`);
            else expect(gave, `${where}: ${k}, at least`).toBeGreaterThanOrEqual(least);
            if (gave > 0) met[k]++;
            if (sure && k === "damage" && gave !== d.by.damage) met.further++;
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
    // A pull whose damage goes on past the foes' turn.
    expect(met.further).toBeGreaterThan(30);
    expect(met.fells).toBeGreaterThan(5);
    expect(met.lights).toBeGreaterThan(100);
  });

  /** A fight whose Wide open gives two numbers of two digits. */
  const twoLong = (): LtState => {
    let s = start("a2_gang", ["rivet_gun", "rivet_gun", "rivet_gun", "brace", "brace", "brace", "brace"], 9);
    const long = (n: "highball" | "wide"): boolean => { const { gives } = said(s)[n]; return Object.keys(gives).length === 2 && Object.values(gives).every((x) => x.length === 2); };
    for (let turn = 0; turn < 8 && !long("wide"); turn++) {
      for (let lay; (lay = keysOf(s).find((k) => k.startsWith("lay:") && !k.endsWith("over"))) !== undefined && encOf(s)!.piles.hand.length > 0; ) s = press({ ...s, inner: withEnergy(s.inner, 9) }, lay);
      if (!long("wide")) s = press(s, "endTurn:");
      if (encOf(s) === null) break;
      s = { ...s, inner: withEnergy(s.inner, 9) };
    }
    return s;
  };

  it("stands in digits of 16 px and more at 1728 wide, two numbers of two digits too", () => {
    // Regression (a player's look, 2026-12-24): they were 13.6 px wide of type on Wide open, on a long train, where the pull is worth most.
    const s = twoLong();
    expect(said(s).wide.gives).toEqual({ hit: expect.stringMatching(/^\d\d$/), guard: expect.stringMatching(/^\d\d$/) });
    const markup = pageOf(s);
    for (const n of ["highball", "wide"]) expect(sizeOf(markup.split('<g class="notch"').find((x) => x.startsWith(` data-notch="${n}"`))!), n).toBeGreaterThan(16);
  });

  // Regression (a stranger's look by finger, 2026-12-24): with two numbers on Wide open the strap before it lay over the sword
  // that says what the first one is, and the last letter of HIGHBALL ran into it.
  it("stands clear of the strap before a notch that can't be paid, on a desk and on phones", () => {
    const s = twoLong();
    for (const [form, at] of [["desk", box], ...phones.map((b) => [`${b.size.w} by ${b.size.h}`, b] as const)] as const)
      for (const energy of [0, 1]) {
        const markup = pageOf({ ...s, inner: withEnergy(s.inner, energy) }, at);
        const strap = /class="strap" data-strap="(\w+)" transform="rotate\(([\d.]+)\) translate\(0 ([-\d.]+)\)"><rect x="[-\d.]+" y="([-\d.]+)" width="[\d.]+" height="([\d.]+)"/.exec(markup)!;
        expect(strap[1]).toBe(energy === 0 ? "highball" : "wide");
        const [turn, down, y, high] = strap.slice(2).map(Number) as [number, number, number, number];
        /** How far a point stands off the strap's middle line, its own edge and rim taken off: over it (toward its notch) and under it. */
        const off = (px: number, py: number) => { const a = (turn * Math.PI) / 180, ly = py * Math.cos(a) - px * Math.sin(a) - down; return { over: y - 1.3 - ly, under: ly - (y + high + 1.3) }; };
        const face = (n: string): string => markup.split('<g class="notch"').find((x) => x.startsWith(` data-notch="${n}"`))!.split("</button>")[0]!;
        const name = (n: string, word: string) => { const m = new RegExp(`<text x="([-\\d.]+)" y="([-\\d.]+)" font-size="([\\d.]+)" textLength="([\\d.]+)"[^>]*>${word}<`).exec(face(n))!; const [x, base, size, w] = m.slice(1).map(Number) as [number, number, number, number]; return { right: x + w / 2, top: base - 0.7 * size, size }; };
        // The foot of the first sign's left side, where a sword has its hilt.
        const [, sx, sy, tall, size] = /class="gives"[^>]*><g transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(1 ([\d.]+)\)"><g transform="translate\(0 0\) scale\(([\d.]+)\)/.exec(face(strap[1]!))!.map(Number) as [number, number, number, number, number];
        expect(off(sx, sy + 24 * size * tall).over, `${form}, the sign on ${strap[1]}`).toBeGreaterThan(-0.5);
        const { right, top } = name("highball", "HIGHBALL");
        if (strap[1] === "wide") expect(off(right, top).under, `${form}, HIGHBALL`).toBeGreaterThan(-0.5);
        const k = 1 / Number(/viewBox="0 0 ([\d.]+) [^>]*><g class="notch" data-notch="wide"/.exec(markup)![1]);
        for (const [n, word] of [["highball", "HIGHBALL"], ["wide", "WIDE OPEN"]] as const) expect(name(n, word).size * k, `${form}, ${word}`).toBeGreaterThanOrEqual(10.99);
      }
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
    expect(givesLine([{ glyph: "hit", n: 14, sure: true }, { glyph: "guard", n: 6, sure: true }])).toBe("14 damage and 6 Block in all.");
    expect(givesLine([{ glyph: "hit", n: 0, sure: true }])).toBe("");
    expect(givesLine([{ glyph: "hit", n: 14, sure: false }, { glyph: "guard", n: 6, sure: false }])).toBe("At least 14 damage and at least 6 Block in all.");
    expect(fellsLine(["before", "before", "after", "then"])).toBe(" 2 foes fall before they act. A foe falls after it acts. A foe falls and fights on.");
    expect([fellsLine(["next", "before"]), fellsLine(["next", "next"])]).toEqual([" A foe falls before it acts. A foe falls and another takes its place.", " 2 foes fall and others take their places."]);
  });

  it("holds two things at the most, damage and Block before the rest, and a number not known for sure as so much or more", () => {
    const at = (damage: number, block: number, draw: number, heat: number, sure = true) => {
      const came = { damage, block, draw, energy: 0, heat };
      return { gains: { on: [{ had: { block: 4, heat: 4 }, foes: { ...came, block: 4 + block, heat: 4 + heat }, next: { ...came, block: 4 + block, heat: 4 + heat } }], sure: { foes: sure, next: sure } } } as never;
    };
    const signs = (pulled: Parameters<typeof givesInAll>[0]) => givesInAll(pulled).map((g) => `${g.glyph} ${countWords(g.n, g.sure)}`);
    expect(signs(at(18, 6, 2, 3))).toEqual(["hit 18", "guard 6"]);
    expect(signs(at(0, 0, 2, 3))).toEqual(["draw 2", "heat 3"]);
    // Block and Heat it only spends are nothing it gives.
    expect(signs(at(18, -4, 0, -3))).toEqual(["hit 18"]);
    expect(signs(at(18, 0, 0, 0, false))).toEqual(["hit ≥18", "guard ?"]);
    expect(signs(at(0, 0, 0, 0, false))).toEqual(["hit ?", "guard ?"]);
    expect(signs(null)).toEqual(["hit 0"]);
  });

  it("says the damage a HIGHBALL deals where the turn only ended would deal more", () => {
    // Regression (a stranger's look, 2026-12-24): the notch said what the pull adds to END TURN. With the Coal Scuttle, which deals
    // damage for the energy left over, that was "-4" for a pull that dealt damage, and nothing at all where both deal the same.
    const fresh = start("a1_rustlers", ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], 5, ["coal_scuttle"]);
    const s = press(fresh, keysOf(fresh).find((k) => /^lay:\d+@1$/.test(k))!);
    const pulled = done(game, s.inner, ":hb").damage;
    expect(pulled).toBeGreaterThan(0);
    expect(done(game, s.inner, "").damage).toBeGreaterThan(pulled);
    expect(said(s).highball.gives).toEqual({ hit: String(pulled) });
  });

  // Regression (a look, 2026-12-24): with the Herd Bull ("You can't go Wide open.") WIDE OPEN said 0 damage beside a full train.
  // So it did on the turn after a WIDE OPEN, with the whole train alight already (played, 2026-12-25).
  it("has no number on a pull that can't be made whatever is paid", () => {
    const heads = Array.from({ length: 10 }, () => "headbutt" as const);
    const coupled = (relics: readonly FittingKey[]) => {
      const s = start("a1_gate", heads, 5, relics);
      const laid = press(s, keysOf(s).find((k) => /^lay:\d+@1$/.test(k))!);
      return press(laid, keysOf(laid).find((k) => k.startsWith("endTurn"))!);
    };
    const barred = said(coupled(["herd_bull"])), free = coupled([]);
    expect(barred.wide.gives).toEqual({});
    expect(barred.highball.gives["hit"]).toMatch(/^[1-9]/);
    expect(said(free).wide.gives["hit"]).toMatch(/^[1-9]/);
    const lit = press(free, keysOf(free).find((k) => k.endsWith(":wo"))!);
    for (const energy of [0, 6]) {
      const alight = said({ ...lit, inner: withEnergy(lit.inner, energy) });
      expect(alight.wide.gives, `${energy} energy`).toEqual({});
      expect(alight.highball.gives["hit"], `${energy} energy`).toMatch(/^[1-9]/);
    }
    // And over a card held that sets it all alight itself (the deck's first card has the uid 1).
    const one = press(start("a1_gate", ["twice_cooked", "headbutt", "headbutt", "headbutt", "headbutt"]), "lay:2@1");
    const next = press(one, keysOf(one).find((k) => k.startsWith("endTurn"))!);
    expect(said(next).wide.gives["hit"]).toMatch(/^[1-9]/);
    expect(with_(next, { uid: 1, by: "drag", over: "there", key: "play:1" as ActionKey, marked: [] }).wide.gives).toEqual({});
  });
});

/** What each notch says while the hand holds that. */
const with_ = (s: LtState, now: Parameters<typeof handNow.set>[0]) => {
  handNow.set(now);
  const on = said(s);
  handNow.set(null);
  return on;
};

describe("a notch while a card is held over a place", () => {
  // Regression (a player's look, 2026-12-24): the plates and the energy counted a card held over a carriage or a foe, and the
  // lever's numbers and skulls stayed those of the turn without it.
  it("says what it says once the card is let go there, but that it can't be paid", () => {
    const met = { held: 0, moved: 0, shut: 0, felled: 0 };
    for (const [key, deck] of [["a1_heelers", HITS], ["a2_gang", BLOCKS]] as const) {
      const player = enginePlayer(client.engine, game, makeBot(game, { bot: "greedy" }));
      let s = start(key, deck);
      while (encOf(s) !== null)
        for (const k of player.next(s)) {
          if (encOf(s) === null) break;
          const legal = keysOf(s);
          if (legal.includes("endTurn:") && encOf(s)!.turn <= 4) {
            const before = said(s);
            for (const uid of new Set(encOf(s)!.piles.hand.map((h) => h.uid as unknown as number)))
              for (const way of ["play", "lay"]) {
                const act = legal.find((x) => new RegExp(`^${way}:${uid}(\\D|$)`).test(x));
                if (act === undefined) continue;
                const after = press(s, act);
                const where = `${key} turn ${encOf(s)!.turn}: ${act}`;
                const held = with_(s, { uid, by: "drag", over: "there", key: act as ActionKey, marked: [] });
                met.held++;
                // The fight won by it, no pull adds anything and nobody is left to fall.
                if (encOf(after) === null) {
                  for (const n of NOTCHES) expect([held[n].fells, held[n].gives], `${where}, ${n}`).toEqual([[], n === "end" ? {} : { hit: "0" }]);
                  continue;
                }
                const then = said(after);
                for (const n of NOTCHES) {
                  // A number that hangs on the card it draws is told once that is seen.
                  const known = Object.values(held[n].gives).every((x) => /^\u2212?\d+$/.test(x));
                  if (known) expect({ gives: held[n].gives, fells: held[n].fells }, `${where}, ${n}`).toEqual({ gives: then[n].gives, fells: then[n].fells });
                  if (n !== "end") expect(held[n].lights ?? 0, `${where}, ${n} lights`).toBe(then[n].lights ?? 0);
                  if (n !== "end" && !before[n].poor) expect(held[n].shut, `${where}, ${n} dims`).toBe(then[n].poor);
                  if (JSON.stringify(held[n].gives) !== JSON.stringify(before[n].gives)) met.moved++;
                  if (held[n].shut) met.shut++;
                  if (JSON.stringify(held[n].fells) !== JSON.stringify(before[n].fells)) met.felled++;
                }
              }
          }
          s = press(s, k);
        }
    }
    expect(met.held).toBeGreaterThan(50);
    expect(met.moved).toBeGreaterThan(30);
    expect(met.shut).toBeGreaterThan(10);
    expect(met.felled).toBeGreaterThan(0);
  });
});

describe("a card that would shut the lever", () => {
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
    // Put back with Escape it has the focus still, and nobody is going to play it. Regression (a player's look, 2026-12-24): the notch stayed dim.
    expect(with_(s, { ...read(uid), back: true })).toEqual(before);
    // With two energy, a card of one leaves enough.
    const two = { ...s, inner: withEnergy(s.inner, 2) };
    expect(with_(two, read(uid)).highball.shut).toBe(false);
  });
});
