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

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, dealsOf, gameForRun } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../../content/index.ts";
import { fightId, trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { KIND_KEYS, kindId } from "../../mechanics/cage/cards.ts";
import { CRISP } from "../../mechanics/cage/tuning.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { asItWas } from "../../test/helpers/as-it-was.ts";
import { counted, engine } from "../engine.tsx";
import { facts } from "../facts.tsx";
import type { BeastObs, BeastState, PlayPreview } from "../shape.tsx";
import { HERO, VALUE, barsDrawn, thingFigure } from "../shape.tsx";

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
});

// ---- under a deal ----------------------------------------------------------------------------------------------------------

describe("a turn under a deal (2026-12-22)", () => {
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
});

// ---- drawn -----------------------------------------------------------------------------------------------------------------

