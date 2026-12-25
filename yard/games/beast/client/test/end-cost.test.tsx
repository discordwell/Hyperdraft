// What each end of the turn says it costs is one number of health, the same mark under END TURN and HOLD DOOR, and it is
// what the press then takes (`EndOffer.costs`, cage.tsx `CostUnder`, phone/play.tsx `EndMarks`; 2026-12-22). From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-cost.test.tsx

import { type ReactElement, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { createLog, observe, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { edit, putIn, read, toHand } from "../../test/helpers/cage-fixture.ts";
import { game as pack } from "../../content/index.ts";
import type { ThingPut } from "../../test/helpers/foe-fight.ts";
import { foeFight, keyBy, lineOf, plain, playIn } from "../../test/helpers/foe-fight.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import client from "../index.tsx";
import type { EndOffer, Shape } from "../shape.tsx";
import { turnOf } from "../turn.tsx";
import { Battery } from "../battery.tsx";
import { Ends, costTip, endLine, endShown, leftBy } from "../cage.tsx";
import { widthOf } from "../letters.ts";
import { UNDER_ROOM, endTurnColumn } from "../table.tsx";

const deck = ["duck", "duck", "duck", "duck", "duck"].map((k) => ({ card: `beast_${k}`, upgraded: false, tier: 0 as const }));
const room = (key: string, difficulty: "regular" | "hard" = "hard"): GameState => encounterState(pack, { caseId: `beast_${key}` as CaseId, difficulty, soured: false, deck, relics: [], flags: [], hp: 70 } as never, 1);
type Setup = { readonly block?: number; readonly bars?: number; readonly hp?: number; /** The places on the board of those in the cage. */ readonly caged?: readonly number[] };
const given = (s: GameState, x: Setup): GameState =>
  edit(s, (es, cage) => {
    es.run.hp = x.hp ?? es.run.maxHp;
    es.enc.player.block = x.block ?? 0;
    for (const i of x.caged ?? []) putIn(es, cage, es.enc.enemies[i]!.uid);
    cage.bars = x.bars ?? 0;
  }, pack);
const end = (s: GameState, payload = "press"): GameState => {
  const r = step(pack, s, { t: "endTurn", payload }, { events: false });
  if (!r.ok) throw new Error("refused");
  return r.state;
};
/** The Doorman's second form, on a turn he hits. */
const two = ((): GameState => {
  let s = end(given(room("a3_gate"), { caged: [0], bars: 200 }));
  for (let i = 0; i < 8 && !((read(s, pack).enc.mech!["cage"] as unknown as { gate?: { hits?: boolean } }).gate?.hits === true && read(s, pack).enc.enemies.length > 1); i++) s = end(given(s, { block: 300 }));
  return s;
})();

/** The page, with a card of the hand in the air where one is named; or one `part` of it alone. */
function page(s: GameState, w: number, h: number, held: number | null = null, text: TextSize = "normal", part?: ReactElement): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant", text });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  if (held !== null) store.send({ kind: "local", msg: { t: "aim", card: held } });
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, part ?? createElement(Page, { box: b.box })));
}

/** The row under one end's control: the pictures in it, in order, and each number with its sign. */
function row(markup: string, payload: string): { readonly glyphs: readonly string[]; readonly text: string } {
  const from = markup.indexOf(`<span data-end-under="${payload}"`);
  if (from < 0) return { glyphs: [], text: "" };
  let depth = 0;
  let to = from;
  for (const m of markup.slice(from).matchAll(/<(\/?)span\b[^>]*>/g)) {
    depth += m[1] === "/" ? -1 : 1;
    to = from + m.index + m[0].length;
    if (depth === 0) break;
  }
  const mine = markup.slice(from, to);
  return { glyphs: [...mine.matchAll(/data-glyph="(\w+)"/g)].map((m) => m[1]!), text: mine.replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, "") };
}

/** The three moths on their second turn, two of them hitting. */
const moths = end(given(room("moths"), { block: 300 }));
const gate = room("a3_gate");
const SCENES: readonly (readonly [string, GameState])[] = [
  ["nothing stops the hits", given(moths, {})],
  ["his Block takes some", given(moths, { block: 3 })],
  ["his Block stops them all", given(moths, { block: 300 })],
  ["the cage bursts", given(moths, { caged: [1], bars: 2 })],
  ["the cage bursts, and Block takes some", given(moths, { caged: [1], bars: 2, block: 3 })],
  ["the cage bursts, and all is stopped", given(moths, { caged: [1], bars: 2, block: 300 })],
  ["the door shuts", given(moths, { caged: [1], bars: 100 })],
  ["the door shuts on them all", given(moths, { caged: read(moths, pack).enc.enemies.map((_, i) => i), bars: 200 })],
  ["the Doorman", given(gate, {})],
  ["the Doorman, his hit stopped", given(gate, { block: 300 })],
  ["the Doorman in a cage too short", given(gate, { caged: [0], bars: 4 })],
  ["the Doorman Unlocked", given(two, {})],
  ["the Doorman Unlocked, his hit stopped", given(two, { block: 300 })],
  ["the Doorman Unlocked, a guest in a cage too short", given(two, { caged: [1], bars: 4, block: 5 })],
];
const pressed = (s: GameState): readonly EndOffer[] => turnOf(pack, s)!.ends;

describe("what an end of the turn costs", () => {
  // Regression (a fresh player, three times, 2026-12-22): END TURN said "12" and "−8" side by side, and whether the turn
  // cost 12, 8 or 20 was not plain; HOLD DOOR beside it left out the hits that still came.
  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("is one number under its control, and what the press takes, on %s", (_, w, h) => {
    const seen = new Set<string>();
    for (const [name, s] of SCENES) {
      const markup = page(s, w, h);
      for (const o of pressed(s)) {
        const at = `${name}: ${o.key}`;
        const took = s.run.hp - end(s, o.payload).run.hp;
        expect([at, o.costs]).toEqual([at, took]);
        const { glyphs, text } = row(markup, o.payload);
        // In words, with no cross before the minus: it read as "plus minus four" (as asked, 2026-12-23).
        expect([at, text.split("HEALTH").length - 1, glyphs.includes("health"), glyphs.includes("hit")]).toEqual([at, took > 0 ? 1 : 0, false, false]);
        // The price stands last, after the bars that break and, on a desk, what the door does.
        if (took > 0) expect([at, text.endsWith(`−${took}HEALTH`)]).toEqual([at, true]);
        // A phone's says what the end costs and no more: what the door does is on the cage's plate (2026-12-23).
        if (h < 500) expect([at, /data-door-does|data-bars-stay/.test(markup), glyphs.includes("block")]).toEqual([at, false, false]);
        else if (took === 0 && !o.clears && o.hits.total > 0) expect([at, glyphs.at(-1)]).toEqual([at, o.hits.bars === o.hits.total ? "bars" : "block"]);
        seen.add(`${o.payload}, ${o.does}, ${took === 0 ? "nothing" : o.hits.afterBlock === 0 ? "the door" : o.takes === 0 ? "the hits" : "both"}`);
      }
    }
    expect([...seen].sort()).toEqual(expect.arrayContaining(["hold, shut, both", "hold, shut, the door", "press, burst, nothing", "press, burst, the hits", "press, none, nothing", "press, none, the hits", "press, shut, nothing", "press, shut, the hits"]));
  });

  it("is split in its words: the hits, what the bars and his Block take of them, and the door", () => {
    const s = given(moths, { caged: [1], bars: 2, block: 3 });
    const [press, hold] = (["press", "hold"] as const).map((p) => pressed(s).find((o) => o.payload === p)!) as [EndOffer, EndOffer];
    const h = press.hits;
    expect(costTip(press)).toMatchObject({ title: `Ending the turn takes ${press.costs} health` });
    expect(costTip(press).line).toContain(`they hit you for ${h.total}: the bars take ${h.bars}, your Block takes 3, and ${press.costs} reaches you.`);
    expect(costTip(hold)).toMatchObject({ title: `Holding the door takes ${hold.costs} health` });
    for (const words of [costTip(hold).line, endLine(hold)]) {
      expect(words).toContain(String(hold.takes));
      expect(words).toContain(`${hold.hits.afterBlock} reaches you.`);
    }
  });

  // Regression (1728 by 934 and 1280 by 720, 2026-12-24): with the words at their largest "2 get out" and "-10 bars" took a
  // row each under END TURN, and the price in the third stood off the page's foot.
  it("grows with the player's words, and what the door does over it keeps to one row", () => {
    const sizes = (text: TextSize, block: number) => {
      const markup = page(given(moths, { caged: [1], bars: 2, block }), 1728, 934, null, text);
      const from = markup.indexOf('<span data-end-under="press"');
      const at = (sign: string) => Number(/font-size:([\d.]+)px/.exec(markup.slice(markup.indexOf(sign, from)))![1]);
      return { door: [at("data-door-does"), at("data-door-breaks")], price: block > 0 ? 0 : at('data-costs="press"') };
    };
    expect(sizes("largest", 0).door).toEqual(sizes("normal", 0).door);
    expect(sizes("largest", 0).price).toBeGreaterThan(sizes("normal", 0).price);
    // With no price under them there is room for two rows of them.
    expect(sizes("largest", 300).door[0]).toBeGreaterThan(sizes("normal", 300).door[0]!);
  });

  // Regression (a fresh player on Hard, 2026-12-23): a burst door with a 1 stood beside the health lost, and pointing there told of the health alone.
  it("says what the door beside it does", () => {
    const [burst] = pressed(given(moths, { caged: [0], bars: 0 })) as [EndOffer];
    expect(row(page(given(moths, { caged: [0], bars: 0 }), 1728, 934), "press").glyphs).toContain("burst");
    // A line for each.
    expect(costTip(burst).line).toMatch(/^The cage bursts and one gets out\.\nThen they hit you for \d+/);
    const [shut] = pressed(given(moths, { caged: [0], bars: 60 })) as [EndOffer];
    expect(costTip(shut).line).toMatch(/^The door shuts on one\.\nThen the rest hit you for \d+/);
    // With nothing in the cage there is no door to tell of.
    expect(costTip(pressed(given(moths, {}))[0]!).line).toMatch(/^When the turn ends, they hit you for \d+/);
  });

  // Regression (a stranger's run on Hard, 2026-12-24): the hand played out and the cage four bars short, END TURN was lit, which
  // would have let the cage burst, and HOLD DOOR beside it was not.
  it("is lit once nothing else is left to press, and never beside a door he can hold", () => {
    const spent = (x: Setup): GameState => edit(given(moths, x), (es) => void es.enc.piles.discard.push(...es.enc.piles.hand.splice(0).map((h) => h.uid)), pack);
    const lit = (s: GameState, w: number, h: number): boolean => page(s, w, h).includes("data-nothing-left");
    const held = spent({ caged: [1], bars: 100 }), short = spent({ caged: [1], bars: 2 });
    expect([pressed(held), pressed(short)].map((ends) => ends.map((o) => o.payload))).toEqual([["press"], ["press", "hold"]]);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) expect([lit(given(moths, { caged: [1], bars: 100 }), w, h), lit(held, w, h), lit(short, w, h)]).toEqual([false, true, false]);
  });

  it("has a mark of its own where it ends the run", () => {
    for (const [w, h] of [[1728, 934], [750, 340]] as const) {
      const costs = pressed(given(moths, {}))[0]!.costs;
      expect(row(page(given(moths, { hp: costs }), w, h), "press").glyphs).toContain("runEnds");
      expect(row(page(given(moths, { hp: costs + 1 }), w, h), "press").glyphs).not.toContain("runEnds");
    }
  });

  it("says a hidden move may add to it", () => {
    const s = given(room("coat_rack", "regular"), {});
    const o = pressed(s)[0]!;
    expect(o.hits.unknown).toBe(true);
    for (const [w, h] of [[1728, 934], [750, 340]] as const) expect(row(page(s, w, h), "press").text).toBe(o.costs === 0 ? "−?HEALTH" : `−${o.costs}+?HEALTH`);
    expect(costTip(o).line).toContain("it may be more");
  });
});

// Regression (a strong player, 2026-12-24): a door held for 54 of his 58 health had the same small mark under it as one held for 4.
describe("an end that takes half or more of his health", () => {
  const SIZES = [[1728, 934], [844, 390]] as const;
  const loud = (m: string, payload: string): boolean => new RegExp(`data-costs="${payload}"[^>]*data-takes-half=""`).test(m);
  const battery = (m: string): string | null => /data-after-of="hero" data-after="([^"]*)"/.exec(m)?.[1] ?? null;
  const costs = (s: GameState, payload: string): number => pressed(s).find((o) => o.payload === payload)!.costs;

  it.each([["press", {}], ["hold", { caged: [1], bars: 2, block: 300 }]] as const)("has its price larger, and what is left on his battery with nothing pointed at, from half on (%s)", (payload, x) => {
    const n = costs(given(moths, x), payload);
    expect(n).toBeGreaterThan(1);
    for (const [w, h] of SIZES) {
      const at = (hp: number) => page(given(moths, { ...x, hp }), w, h);
      const half = at(2 * n), less = at(2 * n + 1);
      expect([loud(half, payload), battery(half)]).toEqual([true, String(n)]);
      expect([loud(less, payload), battery(less)]).toEqual([false, null]);
      // What stands there is what the press leaves him.
      expect(end(given(moths, { ...x, hp: 2 * n }), payload).run.hp).toBe(n);
    }
  });

  it("shows the health each end leaves him while its key is pointed at, whatever it takes", () => {
    let priced = 0;
    for (const [name, s] of SCENES)
      for (const o of pressed(s)) {
        const left = leftBy(endShown(pressed(s), s.run.hp, o.payload), s.run.hp);
        expect([name, o.key, left?.hp]).toEqual([name, o.key, o.costs === 0 ? undefined : end(s, o.payload).run.hp]);
        priced += o.costs > 0 ? 1 : 0;
      }
    expect(priced).toBeGreaterThan(5);
  });

  it("shows the dearer of two such ends, and with a key pointed at that one's alone", () => {
    const ends = [{ payload: "press", costs: 30 }, { payload: "hold", costs: 54 }] as const;
    expect([null, "press", "hold"].map((on) => endShown(ends, 58, on as "press" | null)?.costs)).toEqual([54, 30, 54]);
    expect(endShown([{ payload: "press", costs: 0 }, ends[1]], 58, "press")).toBeNull();
    expect(endShown([{ payload: "press", costs: 28 }], 58, null)).toBeNull();
  });

  it("is hollow on the battery for what goes, and beside its number for what stays", () => {
    const plate = { figure: "hero", hp: 58, maxHp: 70, block: 0, owner: "hero", statuses: [], intent: null } as const;
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    const drawn = (after?: { readonly hp: number }): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Battery, { plate: { ...plate, ...(after === undefined ? {} : { after }) }, rect: { x: 0, y: 0, w: 260, h: 34 } })));
    const text = (m: string): string => m.replace(/<style>[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, "").trim();
    expect([text(drawn()), /data-hp-lost/.test(drawn())]).toEqual(["58/70", false]);
    expect([text(drawn({ hp: 4 })), /data-hp-lost="(\d+)"/.exec(drawn({ hp: 4 }))?.[1]]).toEqual(["58 → 4", "54"]);
  });
});

/** His health once all is taken that an end costs him: as he may play again, in this fight or, where the end wins it, in the next. */
function healthThen(s: GameState, payload: string): number {
  const after = structuredClone(end(s, payload));
  if (after.screen.screen !== "encounter") startEncounter({ game: pack, state: after, log: createLog(false) }, { caseId: "beast_moths" as CaseId, soured: false, street: null });
  return after.run.hp;
}

// As asked, 2026-12-24: a dare lost by the door that cleared the room cost 7 health at the next fight, and END TURN showed nothing of it.
describe("a dare lost by the press", () => {
  const SMALL = keyBy((nerve, push) => nerve <= 14 && push > 0), LARGE = keyBy((nerve) => nerve >= 25);
  const DARES = Object.keys(KINDS).filter((k) => JSON.stringify(pack.content.cards[kindId(k as KindKey)]).includes('"id":"dare"')) as KindKey[];
  const aimed = (k: KindKey): boolean => observe(pack, foeFight([SMALL], [k]).s).legal.some((l) => l.action.t === "play" && l.action.target !== null);
  /** The dare taken with one thing in the cage, some extra push in it and a Duck left in the hand: too little for any of them, on bars far too many or one short. */
  const taken = (k: KindKey, tier: 0 | 1, alone: boolean, short: boolean) => {
    const into = aimed(k), { nerve } = lineOf(foeFight([SMALL]), 0);
    const row: readonly ThingPut[] = [into ? SMALL : { key: SMALL, in: true, fright: nerve + 3 }, ...(alone ? [] : [LARGE])];
    const f = foeFight(row, [[k, tier], "duck"], { bars: 60 });
    let s = playIn({ ...f, s: plain(f.s) }, 0, into ? 0 : null).s;
    while (!observe(pack, s).legal.some((l) => l.action.t === "endTurn")) {
      const r = step(pack, s, observe(pack, s).legal[0]!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    const { push } = turnOf(pack, s)!.cage;
    return short ? edit(s, (_, cage) => void (cage.bars = push - 1), pack) : s;
  };

  it("is in the one number under END TURN and HOLD DOOR, which is what the press costs him in the end, for every dare", () => {
    const seen = new Map<KindKey, Set<string>>(DARES.map((k) => [k, new Set()]));
    for (const k of DARES)
      for (const tier of [0, 1] as const)
        for (const alone of [true, false])
          for (const short of [false, true]) {
            const s = taken(k, tier, alone, short), markups = tier === 0 ? [page(s, 1728, 934), page(s, 750, 340)] : [];
            for (const o of pressed(s)) {
              const at = `${k}${"+".repeat(tier)}, ${alone ? "alone" : "one loose"}, ${o.payload}, ${o.does}`, took = s.run.hp - healthThen(s, o.payload);
              expect([at, o.costs]).toEqual([at, took]);
              for (const m of markups) expect([at, row(m, o.payload).text.endsWith(`−${took}HEALTH`)]).toEqual([at, took > 0]);
              // His battery shows what the press leaves him, and no health gone that he still has then.
              const left = end(s, o.payload).run.hp;
              expect([at, leftBy(endShown(pressed(s), s.run.hp, o.payload), s.run.hp)?.hp ?? s.run.hp]).toEqual([at, left]);
              if (o.dare.lost.length > 0) seen.get(k)!.add("next turn");
              if (o.dare.owed.length > 0) seen.get(k)!.add(`next fight, by ${o.payload}`);
            }
          }
    expect(DARES.length).toBeGreaterThan(7);
    // Don't Flinch is won by a door that shuts clean, and one that clears the room does.
    expect([...seen].map(([k, how]) => [k, [...how].sort()])).toEqual(DARES.map((k) => [k, k === "dont_flinch" ? ["next turn"] : ["next fight, by hold", "next fight, by press", "next turn"]]));
  });

  it("has its reason in the words behind the number", () => {
    const [o] = pressed(taken("last_to_leave", 0, true, false)) as [EndOffer];
    expect(costTip(o)).toMatchObject({ title: `Ending the turn takes ${o.costs} health`, line: expect.stringContaining(`Clearing the room loses the dare: its forfeit is ${o.costs} health, owed at your next fight.`) });
  });
});

// As asked (2026-12-24): a dare that the turn's end would lose said its 7 health once it lay there, and nothing while it was
// still in the air.
describe("a dare this turn's end would lose", () => {
  const DARES = ["bet_i_can", "winner_takes", "last_to_leave", "bet_cant"] as const satisfies readonly KindKey[];
  const dared = (k: KindKey, x: Setup): { readonly s: GameState; readonly uid: number } => {
    const s = encounterState(pack, { caseId: "beast_moths" as CaseId, difficulty: "regular", soured: false, deck: [...deck, { card: kindId(k), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 70 } as never, 1);
    const uid = Number(Object.entries(s.run.deck).find(([, c]) => c.card === kindId(k))![0]);
    return { s: edit(given(s, x), (es) => void toHand(es, uid as never), pack), uid };
  };
  const SETUPS: readonly (readonly [string, Setup])[] = [["one in, the bars hold", { caged: [0], bars: 60, block: 99 }], ["one in, short", { caged: [0], bars: 1, block: 99 }], ["all in", { caged: [0, 1, 2], bars: 60, block: 99 }], ["nobody in", { block: 99 }]];

  it("costs in the air what it costs once it lies there, and what the press then takes", () => {
    let lost = 0;
    for (const [name, x] of SETUPS)
      for (const k of DARES) {
        const { s, uid } = dared(k, x), l = observe(pack, s).legal.find((y) => y.action.t === "play" && Number(y.action.card) === uid);
        if (l === undefined) continue;
        const r = step(pack, s, l.action, { events: false });
        if (!r.ok) throw new Error("refused");
        const says = (ends: readonly EndOffer[]) => ends.filter((o) => o.dare.lost.length > 0).map((o) => [o.payload, o.costs]);
        const air = turnOf(pack, s)!.previews[l.key as string]!.ends ?? [], down = pressed(r.state);
        expect([name, k, says(air)]).toEqual([name, k, says(down)]);
        for (const o of air) expect([name, k, o.payload, o.costs]).toEqual([name, k, o.payload, r.state.run.hp - healthThen(r.state, o.payload)]);
        lost += air.length;
      }
    expect(lost).toBeGreaterThan(3);
  });

  it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("shows it under the end while the card is held, on %s", (_, w, h) => {
    const { s, uid } = dared("last_to_leave", { caged: [0], bars: 60, block: 99 });
    const then = turnOf(pack, s)!.previews[`play:${uid}`]!.ends!.find((o) => o.payload === "press")!;
    expect(then.costs).toBeGreaterThan(pressed(s)[0]!.costs);
    const drawn = (m: string): boolean => /data-costs="press"[^>]*data-preview=""/.test(m);
    const up = page(s, w, h, uid), lies = page(s, w, h);
    expect([drawn(lies), drawn(up)]).toEqual([false, true]);
    expect(row(up, "press").text.endsWith(`−${then.costs}HEALTH`)).toBe(true);
    // His battery goes by the price under the key: this one takes half of what he has, and the end without the card did not.
    const few = page(edit(s, (es) => void (es.run.hp = 2 * then.costs), pack), w, h, uid);
    expect(/data-after-of="hero" data-after="([^"]*)"/.exec(few)?.[1]).toBe(String(then.costs));
    // A card that takes no dare leaves the end as it is.
    const duck = Number(Object.entries(s.run.deck).find(([, c]) => c.card === kindId("duck"))![0]);
    expect(drawn(page(s, w, h, duck))).toBe(false);
  });
});

/**
 * How large what stands under an end is, by its own styles and the widths of the letters, as a browser lays it out: its rows,
 * each a width and a height, in a column `w` wide.
 */
function rowsUnder(markup: string, payload: string, w: number): readonly { readonly w: number; readonly h: number }[] {
  type Node = { readonly css: Readonly<Record<string, string>>; readonly svg: number | null; readonly kids: (Node | string)[] };
  const root: Node = { css: {}, svg: null, kids: [] }, open = [root];
  for (const [, shut, tag, attrs, text] of markup.slice(markup.indexOf(`<span data-end-under="${payload}"`)).matchAll(/<(\/?)(\w+)([^>]*)>|([^<]+)/g)) {
    if (tag === undefined) open.at(-1)!.kids.push(text!);
    else if (shut === "/") open.pop();
    else {
      const css = Object.fromEntries((/ style="([^"]*)"/.exec(attrs!)?.[1] ?? "").split(";").map((x) => x.split(/:(.*)/) as [string, string]));
      const node: Node = { css, svg: tag === "svg" ? Number(/ width="([\d.]+)"/.exec(attrs!)![1]) : null, kids: [] };
      open.at(-1)!.kids.push(node);
      if (!attrs!.endsWith("/")) open.push(node);
    }
    if (open.length === 1) break;
  }
  const px = (x: string | undefined): number => Number.parseFloat(x ?? "0");
  const flat = (n: Node): readonly (Node | string)[] => n.kids.flatMap((k) => (typeof k !== "string" && k.css["display"] === "contents" ? flat(k) : [k]));
  const size = (n: Node | string, letters: number): { readonly w: number; readonly h: number } => {
    if (typeof n === "string") return { w: widthOf(n.replace(/\u00a0|&nbsp;/g, " "), letters, "loud"), h: letters };
    if (n.svg !== null) return { w: n.svg, h: n.svg };
    const at = n.css["font-size"] === undefined ? letters : px(n.css["font-size"]), kids = flat(n).map((k) => size(k, at));
    const [top = 0, right = top, bottom = top, left = right] = (n.css["padding"] ?? "0").split(" ").map(px), border = 2 * px(n.css["border"]);
    const down = n.css["flex-direction"] === "column", sum = (of: "w" | "h") => kids.reduce((a, k) => a + k[of], 0), most = (of: "w" | "h") => Math.max(0, ...kids.map((k) => k[of]));
    return { w: (down ? most("w") : sum("w") + px(n.css["gap"]) * Math.max(0, kids.length - 1)) + (n.css["padding-left"] === undefined ? left : px(n.css["padding-left"])) + right + border, h: Math.max(px(n.css["min-height"]), (down ? sum("h") : most("h")) + top + bottom + border) };
  };
  const rows: { w: number; h: number }[] = [];
  for (const k of flat(root.kids[0] as Node).map((x) => size(x, 16))) {
    const last = rows.at(-1);
    if (last === undefined || last.w + 6 + k.w > w) rows.push({ ...k });
    else Object.assign(last, { w: last.w + 6 + k.w, h: Math.max(last.h, k.h) });
  }
  return rows;
}

// Regression (1728 by 934, 2026-12-24): under a turn that ended the run the skull took a row of its own, and "-175 HEALTH" lost
// its foot at the page's edge; with a cage short of bars it stood off the page.
describe("a price under an end, on a desk", () => {
  const [press, hold] = (["press", "hold"] as const).map((p) => pressed(given(moths, { caged: [1], bars: 2 })).find((o) => o.payload === p)!) as [EndOffer, EndOffer];
  const none = { does: "none", out: [], hits: { total: 9, bars: 0, afterBlock: 9, unknown: false } } as const, breaks = { total: 99, bars: 60, afterBlock: 39, unknown: false } as const;
  const SIGNS: Readonly<Record<string, Partial<EndOffer>>> = {
    "nothing over it": none,
    "a cage that bursts": { does: "burst", out: [1, 2], hits: breaks },
    "a cage that bursts under Stampede": { does: "burst", out: [1, 2], hits: breaks, tramples: 12 },
    "a hidden move": { ...none, hits: { ...none.hits, unknown: true } },
    "the Doorman's own door": { does: "burst", out: [1], hits: { ...breaks, bars: 4 }, doors: { ...press.doors, swings: 8, shuts: false, back: false } as NonNullable<EndOffer["doors"]> },
    "a card that SCP-106 takes": { ...none, sinks: { card: 1, name: "One More Crisp" } },
    "a card that SCP-106 takes, and the cage bursts": { does: "burst", out: [1], hits: breaks, sinks: { card: 1, name: "One More Crisp" } },
  };
  /** What it takes, and what he has. */
  const TAKES = { "a little": [4, 70, false], "half": [54, 70, false], "all he has": [175, 70, true] } as const;

  it.each([[1728, 934], [1440, 900], [1024, 768]].flatMap(([w, h]) => (["normal", "largest"] as const).map((text) => [w!, h!, text] as const)))("ends above the page's foot, and beside the other end's, at %i by %i with the words %s", (w, h, text) => {
    const s = given(moths, { caged: [1], bars: 2 }), whole = page(s, w, h, null, text);
    const [, left, top, bw, bh] = /data-region="ends"[^>]*?left:([\d.]+)px;top:([\d.]+)px;width:([\d.]+)px;height:([\d.]+)px/.exec(whole)!.map(Number) as [number, number, number, number, number];
    const b = boxFor({ w, h });
    // The room is what the page has: from the ends' foot to its own.
    expect(b.ok && b.box.size.h - (top + bh) + 44).toBe(UNDER_ROOM);
    const box = { x: left, y: top, w: bw, h: bh }, column = endTurnColumn(box), other = bw - column - 6;
    for (const [over, signs] of Object.entries(SIGNS))
      for (const [much, [costs, hp, endsRun]] of Object.entries(TAKES)) {
        const ends = [{ ...press, ...signs, costs, endsRun }, { ...hold, costs, endsRun }] as const;
        const markup = page(s, w, h, null, text, createElement(Ends, { ends, free: null, hp, box, disabled: false } as never));
        const under = rowsUnder(markup, "press", column), beside = rowsUnder(markup, "hold", other), at = `${over}, ${much}`;
        const high = (rows: typeof under) => rows.reduce((sum, r) => sum + r.h, rows.length - 1);
        expect(Math.max(high(under), high(beside)), at).toBeLessThanOrEqual(UNDER_ROOM);
        // Each stands in the middle of its own column, and the two never touch; under Stampede, which no run is dealt any more, they may at 1024 wide.
        if (signs.tramples === undefined || w > 1024) under.slice(0, beside.length).forEach((r, i) => expect((r.w + beside[i]!.w) / 2, `${at}, row ${i}`).toBeLessThan((column + other) / 2 + 6));
      }
  });
});

// Regression (played by mouse, 2026-12-24): Monster in the Vents held up drew the cage too weak for whoever it would run in,
// and the end under it still said what it cost without them.
it("a card that scares things as the turn ends has the end say in the air what it says once it lies there", () => {
  const f = foeFight([{ key: "moth", fright: 5 }, "moth"], ["monster_vents", "duck"]), key = `play:${f.hand[0]}`;
  const r = step(pack, f.s, observe(pack, f.s).legal.find((l) => l.key === key)!.action, { events: false });
  if (!r.ok) throw new Error("refused");
  const said = (ends: readonly EndOffer[]) => ends.map((o) => [o.payload, o.does, o.costs]);
  const air = turnOf(pack, f.s)!.previews[key]!.ends!;
  expect(said(air)).toEqual(said(turnOf(pack, r.state)!.ends));
  expect(said(air)).not.toEqual(said(turnOf(pack, f.s)!.ends));
});

// Regression (seen in a browser, 2026-12-24): Force It Shut held up, with nobody left in the cage at the turn's end, drew an
// empty dashed box under a desk's END TURN, and a phone's still said how many bars would break.
it("says nothing of the door where the card in the air has the end do nothing to it", () => {
  const f = foeFight([{ key: "moth", in: true }, { key: "moth", in: true }], ["final_round", "duck"], { bars: 6 });
  expect(turnOf(pack, f.s)!.previews[`play:${f.hand[0]}`]!.ends!.map((o) => [o.payload, o.does])).toContainEqual(["press", "none"]);
  const held = f.hand[0] as unknown as number;
  expect(page(f.s, 1728, 934, held)).not.toMatch(/data-door-then="\w+"[^>]*><\/span>/);
  expect([page(f.s, 750, 340), page(f.s, 750, 340, held)].map((m) => row(m, "press").glyphs.includes("bars"))).toEqual([true, false]);
});

// Regression (seen in a browser, 2026-12-24): Monster in the Vents held up with everybody in the cage dashed both ends' prices, as if it changed them.
it.each([["a desk", 1728, 934], ["a phone", 750, 340]] as const)("dashes no price that the card in the air leaves as it is, on %s", (_, w, h) => {
  const f = foeFight([{ key: "moth", in: true }, { key: "moth", in: true }], ["monster_vents", "duck"]);
  const held = page(f.s, w, h, f.hand[0] as unknown as number);
  expect(held).toContain('data-costs="hold"');
  expect(held).not.toMatch(/data-costs="\w+"[^>]*data-preview=""/);
});
