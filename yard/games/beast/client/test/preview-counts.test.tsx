// A card's preview shows every count the card changes (LN675, the Mac's browser check of the hosted build, 2026-12-20:
// "a card that adds Hype does not show the Hype in its preview"). The preview read Hype off the cage's view, which holds
// none until a card in the deck reads it, and the counts by his plate drew Hype's ghost only once one did, so Wait For It
// ("Gain 2 Hype") showed nothing while held. Held here over the pool: every card of the pack, at either face, played on a
// fight's first turn and on the turn after its first play, and with the Stick of Chalk's Fright waiting. A count the page
// draws after the play (facts.tsx `truth`, the numbers the screen checks hold the page to) that the play changes is the
// preview's; and the counts by his plate draw the preview's Hype and chalk as a ghost. A card that draws shows nothing of
// what it would draw (turn.tsx `previewsOf`), and every card is free, so the counts are the cage's and his Block. From
// yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/preview-counts.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, dealsOf, gameForRun } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { tiny } from "../../../../packages/shell/test/fixture/game.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fightId, trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { CRISP } from "../../mechanics/cage/tuning.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { CageCounts } from "../cage.tsx";
import { counted, engine } from "../engine.tsx";
import { facts } from "../facts.tsx";
import { glyphs } from "../glyphs.tsx";
import type { BeastObs, BeastState, PlayPreview } from "../shape.tsx";
import { HERO, VALUE, barsDrawn, plateMarks, thingFigure } from "../shape.tsx";

/** A fight of the moths' room with ten of one card at one face, his trophies held: its first hand is that card. */
function fightOf(k: KindKey, upgraded: boolean, relics: readonly string[] = []): BeastState {
  const deck = Array.from({ length: 10 }, () => ({ card: kindId(k), upgraded }));
  return encounterState(asItWas(game), { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: relics.map((r) => trophyId(r as never)), flags: [], hp: game.content.economy.maxHp }, 1) as BeastState;
}

/** What the page shows of a state, read once: this file asks each state several things, and changes none it has asked (2026-12-23). */
const looked = new WeakMap<BeastState, BeastObs>();
function look(s: BeastState): BeastObs {
  const o = looked.get(s) ?? engine.observe(s);
  looked.set(s, o);
  return o;
}

/** The plays offered now, by key. */
const playsOf = (s: BeastState): readonly ActionKey[] => engine.legal(look(s)).flatMap((l) => (l.action.t === "play" ? [l.key] : []));

/** The counts a preview stands for, by the fields the page draws them under. */
function countsOf(pv: PlayPreview): Readonly<Record<string, number | null>> {
  const out: Record<string, number | null> = { [VALUE.bars]: barsDrawn(pv), [VALUE.push]: pv.push, [VALUE.short]: pv.door.short, [VALUE.hype]: pv.hype, [VALUE.noise]: pv.noise, [VALUE.chalk]: pv.chalk, [valueField.block(HERO)]: pv.block };
  for (const [uid, x] of Object.entries(pv.things)) {
    const fig = thingFigure(Number(uid));
    Object.assign(out, { [VALUE.fright(fig)]: x.fright, [VALUE.thingPush(fig)]: x.push });
  }
  return out;
}

/** Each count the page draws after a play, where the play changed it: its field, before and after. */
function changed(before: BeastObs, after: BeastObs, fields: readonly string[]): { readonly field: string; readonly was: number | undefined; readonly now: number }[] {
  const a = facts.truth(after);
  const b = facts.truth(before);
  return fields.flatMap((f) => (a[f] !== undefined && a[f] !== b[f] ? [{ field: f, was: b[f], now: a[f]! }] : []));
}

/** Every play offered at `s` whose step leaves a fight: each count it changes on the page, held to its preview. */
function holdPreviews(s: BeastState, name: string): number {
  const o = look(s);
  const previews = o.turn?.previews ?? {};
  let held = 0;
  for (const key of playsOf(s)) {
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(`${name}: ${key} was refused`);
    // Its counts alone: what every card would do from there is read by nobody, and was most of this file's time (2026-12-23).
    const after = counted(r.state);
    if (after.screen.view !== "encounter") continue;
    const pv = previews[key as string];
    expect(pv, `${name}: ${key} has a preview`).toBeDefined();
    const counts = countsOf(pv!);
    for (const c of changed(o, after, Object.keys(counts))) {
      expect([name, key, c.field, counts[c.field]], `${name}: ${key} changes ${c.field} from ${c.was} to ${c.now}`).toEqual([name, key, c.field, c.now]);
      held++;
    }
  }
  return held;
}

describe("a card's preview (LN675)", () => {
  it("shows every count the card changes, for every card of the pool at either face", () => {
    let held = 0;
    const hype: string[] = [];
    for (const k of KIND_KEYS)
      for (const upgraded of [false, true]) {
        const name = `${k}${upgraded ? "+" : ""}`;
        const s0 = fightOf(k, upgraded);
        const before = look(s0);
        held += holdPreviews(s0, name);
        const first = playsOf(s0)[0];
        if (first === undefined) continue;
        const r = engine.step(s0, first);
        if (!r.ok || r.state.screen.screen !== "encounter") continue;
        held += holdPreviews(r.state as BeastState, `${name}, its second`);
        // The cards that raise Hype in a deck that reads none: the bug's own class.
        if ((counted(r.state).hype ?? 0) > (before.hype ?? 0) && facts.truth(before)[VALUE.hype] === undefined) hype.push(name);
      }
    expect(held).toBeGreaterThan(KIND_KEYS.length);
    expect(hype.length, "a card of the pool raises Hype in a deck that reads none").toBeGreaterThan(0);
  }, 900_000); // Every card of the pool at both faces: 450 s on a full machine.

  // 2026-12-21 (LN743): Duck's calm leaves half and a found one pays by what it takes off, so each is held with a thing in
  // the cage: at its nerve, one step past it, and a long way past it, with a loose one a point from its nerve beside it.
  it("shows what each calm takes off, what it leaves and what it pays, at no panic, at a little and at a lot", () => {
    const calms: readonly KindKey[] = ["duck", "hold_still", "quiet_set", "mosh_pit", "mic_drop", "reaction_shot"];
    for (const k of calms)
      for (const upgraded of [false, true])
        for (const panic of [0, 1, 3, 40]) {
          const s = cloneState(fightOf(k, upgraded) as GameState) as BeastState;
          if (s.screen.screen !== "encounter") throw new Error("no fight");
          const enc = s.screen.enc;
          const c = enc.mech![CAGE] as unknown as CageState;
          const [caged, loose] = enc.enemies;
          caged!.hp = 0;
          c.inCage.push(caged!.uid as unknown as number);
          if (panic > 0) c.panic[String(caged!.uid)] = panic;
          loose!.hp = 1;
          const name = `${k}${upgraded ? "+" : ""} at ${panic} panic`;
          const held = holdPreviews(s, name);
          if (panic > 0) expect(held, name).toBeGreaterThan(0);
          // The panic it leaves, on the thing's line before the play: half with Duck, none with any other.
          const pv = look(s).turn!.previews[playsOf(s)[0] as string]!;
          expect([name, pv.things[String(caged!.uid)]!.panic]).toEqual([name, k === "duck" ? Math.floor(panic / 2) : 0]);
        }
  });

  it("shows the Stick of Chalk's Fright the card takes, and the Fright it gives every loose thing", () => {
    const s = cloneState(fightOf("put_up_bars", false, ["chalk"]) as GameState) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    (s.screen.enc.mech![CAGE] as unknown as CageState).chalk.ready = 3;
    expect(facts.truth(look(s))[VALUE.chalk]).toBe(3);
    expect(holdPreviews(s, "Put Up Bars with the chalk waiting")).toBeGreaterThan(0);
    const pv = look(s).turn!.previews[playsOf(s)[0] as string]!;
    expect(pv.chalk).toBe(0);
  });
});

// ---- under a deal ----------------------------------------------------------------------------------------------------------

/** What each deal turns over, and cards its rule is about. */
const UNDER = {
  "enormous-trousers": ["surprise", "put_up_bars", "duck", "hello"],
  "same-again-porridge": ["surprise", "put_up_bars", "duck", "hello", "bump", "steel_bars"],
  "back-to-front-earmuffs": ["surprise", "put_up_bars", "duck", "hello", "jump_scare"],
  "one-more-crisp": ["surprise", "put_up_bars", "duck", "hello"],
  "a-cell-for-two": ["surprise", "put_up_bars", "duck", "hello"],
  "shush-storage": ["surprise", "put_up_bars", "peer_pressure", "hello"],
} as const satisfies Readonly<Record<string, readonly KindKey[]>>;

describe("a turn under a deal (2026-12-22)", () => {
  it.each(Object.entries(UNDER))("%s: every play changes the counts its preview shows, and END TURN does what it says, for three turns", (id, kinds) => {
    const deal = dealsOf(game).find((d) => d.id === id)!;
    const dealt = gameForRun(game, { tuning: deal.tuning });
    let ends = 0;
    for (const room of ["moths", "guards", "chairs"] as const) {
      const deck = Array.from({ length: 12 }, (_, i) => ({ card: kindId(kinds[i % kinds.length]!), upgraded: false }));
      let s = encounterState(asItWas(dealt), { caseId: fightId(room), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 3) as BeastState;
      expect(s.run.tuning).toBe(deal.tuning);
      for (let turn = 0; turn < 3 && s.screen.screen === "encounter"; turn++) {
        // Each card of the hand in turn while one may be played, its preview held at every step.
        for (let i = 0; i < 6; i++) {
          expect(holdPreviews(s, `${id} in ${room}`)).toBeGreaterThanOrEqual(0);
          const plays = playsOf(s);
          const r = plays.length === 0 ? null : engine.step(s, plays[(i * 3) % plays.length]!);
          if (r === null || !r.ok || r.state.screen.screen !== "encounter") break;
          s = r.state as BeastState;
        }
        const next = holdEnds(s, `${id} in ${room}, turn ${turn + 1}`);
        ends += next.held;
        s = next.state;
      }
    }
    // One in each room at the least: a deck that does twice as much clears one within its three turns.
    expect(ends).toBeGreaterThanOrEqual(3);
  });

  it("one-more-crisp: a card held shows the same whatever comes up next, Buffering too", () => {
    const deal = dealsOf(game).find((d) => d.id === "one-more-crisp")!;
    const dealt = gameForRun(game, { tuning: deal.tuning });
    const deck = [...Array.from({ length: 6 }, () => ({ card: kindId("put_up_bars"), upgraded: false })), { card: game.content.hardJunk, upgraded: false }];
    const s = encounterState(asItWas(dealt), { caseId: fightId("moths"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 3) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const caged = s.screen.enc.enemies[0]!;
    caged.hp = 0;
    (s.screen.enc.mech![CAGE] as unknown as CageState).inCage.push(caged.uid as unknown as number);
    const isJunk = (uid: number): boolean => s.run.deck[uid as never]!.card === game.content.hardJunk;
    const shown = [true, false].map((junkFirst) => {
      const t = cloneState(s as GameState) as BeastState;
      if (t.screen.screen !== "encounter") throw new Error("no fight");
      const { piles } = t.screen.enc;
      // The last card Buffering cannot be is in his hand, so the next may be it.
      t.screen.enc.turnState.played = CRISP.safe - 1;
      piles.unseen = [...piles.unseen].sort((a, b) => (Number(isJunk(b as unknown as number)) - Number(isJunk(a as unknown as number))) * (junkFirst ? 1 : -1));
      return { pv: look(t).turn!.previews, after: engine.step(t, playsOf(t)[0]!) };
    });
    expect(shown[0]!.pv).toEqual(shown[1]!.pv);
    // The play itself is told apart: Buffering lets out what is in the cage.
    const inCage = shown.map(({ after }) => (after.ok && after.state.screen.screen === "encounter" ? (after.state.screen.enc.mech![CAGE] as unknown as CageState).inCage.length : -1));
    expect(inCage).toEqual([0, 1]);
  });

  it("a-cell-for-two: a card held shows whom it would pair off, who would be left over, and the push with it doubled", () => {
    const deal = dealsOf(game).find((d) => d.id === "a-cell-for-two")!;
    const dealt = gameForRun(game, { tuning: deal.tuning });
    const deck = Array.from({ length: 8 }, () => ({ card: kindId("surprise"), upgraded: false }));
    const s = encounterState(asItWas(dealt), { caseId: fightId("moths"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 3) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const [caged, near, last] = s.screen.enc.enemies;
    caged!.hp = 0;
    near!.hp = 5;
    (s.screen.enc.mech![CAGE] as unknown as CageState).inCage.push(caged!.uid as unknown as number);
    const { cage, previews } = look(s).turn!;
    const marks = (pv: PlayPreview | null) => cage.things.map((x) => plateMarks(x, pv === null ? null : pv.things[String(x.uid)]!).map((m) => m.id).filter((id) => id === "paired" || id === "leftOver").join());
    expect([marks(null), cage.push]).toEqual([["leftOver", "", ""], 8]);
    // It breaks the second moth to the point, and the third flies in behind it.
    const pv = previews[playsOf(s).find((k) => k.endsWith(String(near!.uid)))!]!;
    expect(pv.things[String(last!.uid)]!.inCage).toBe(true);
    expect([marks(pv), pv.push]).toEqual([["paired", "paired", "leftOver"], pv.things[String(last!.uid)]!.push + pv.things[String(caged!.uid)]!.panic + pv.things[String(near!.uid)]!.panic]);
    expect(pv.things[String(last!.uid)]!.push).toBe(8);
  });
});

/** Each end of the turn offered at `s`, held to its step: the health it takes, who it shuts in, and whether it clears the room. Hands back the state after the press. */
function holdEnds(s: BeastState, name: string): { readonly held: number; readonly state: BeastState } {
  let held = 0;
  let after = s;
  for (const e of look(s).turn?.ends ?? []) {
    const r = engine.step(s, e.key);
    if (!r.ok) throw new Error(`${name}: ${e.key} was refused`);
    expect([name, e.key, r.state.screen.screen !== "encounter"], `${name}: ${e.key} clears the room`).toEqual([name, e.key, e.clears || e.endsRun]);
    if (r.state.screen.screen === "encounter") {
      if (!e.hits.unknown) expect([name, e.key, s.run.hp - r.state.run.hp], `${name}: ${e.key} takes`).toEqual([name, e.key, e.costs]);
      const inCage = (r.state.screen.enc.mech![CAGE] as unknown as CageState).inCage;
      if (e.does === "shut") expect(e.caught.filter((uid) => inCage.includes(uid)), `${name}: ${e.key} shuts in`).toEqual([]);
      held++;
    }
    if (e.payload === "press") after = r.state as BeastState;
  }
  return { held, state: after };
}

// ---- drawn -----------------------------------------------------------------------------------------------------------------

function render(el: ReturnType<typeof createElement>): string {
  const store = new Store({ randomSeed: () => 1, strict: true, game: { ...tiny, glyphs }, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
}

const BOX = { x: 0, y: 0, w: 220, h: 60 };
const ghost = (n: number): RegExp => new RegExp(`data-preview=""[^>]*>→${n}<`);

describe("the counts by his plate, with a card held", () => {
  it("draw the Hype a card would give, in a deck that reads none and from none", () => {
    const s = fightOf("reaction_shot", false);
    const o = look(s);
    const t = o.turn!;
    expect(t.cage.hype).toBeNull();
    const pv = t.previews[playsOf(s)[0] as string]!;
    expect(pv.hype).toBeGreaterThan(o.hype ?? 0);
    const markup = render(createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: pv, held: o.hype }));
    expect(markup).toMatch(ghost(pv.hype!));
    expect(markup).toContain(`data-hype-after="${pv.hype}"`);
    // Nothing held, nothing drawn: Hype stands only once he has some.
    expect(render(createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: null, held: o.hype }))).toBe("");
  });

  it("draw the Stick of Chalk's Fright a card takes", () => {
    const s = cloneState(fightOf("put_up_bars", false, ["chalk"]) as GameState) as BeastState;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    (s.screen.enc.mech![CAGE] as unknown as CageState).chalk.ready = 3;
    const t = look(s).turn!;
    const pv = t.previews[playsOf(s)[0] as string]!;
    expect(render(createElement(CageCounts, { cage: t.cage, chalk: t.chalk, box: BOX, preview: pv }))).toMatch(ghost(0));
  });
});
