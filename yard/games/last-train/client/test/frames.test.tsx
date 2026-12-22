// This client's scripted frames (facts.tsx `frames`): each one page by an id of its own (the frames pass throws on an id
// met twice, packages/shell/gfx/frames.ts), each save a state of this client's engine (`LtState`) whose pack state core
// reads, every case of the pack's first turn, the run's introduction, each act seam the content declares and both
// endings, and the pages the slice must show (a lay marked, a coupled train, the highball offered, the stops) and what
// the pack seldom deals.
// Runs alone: it reads the frames from facts.tsx, not the joined client. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/frames.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { CardDef, CardFace, Game, GameState, PlayableCardDef } from "../../../../packages/core/src/index.ts";
import { legalAction, observe } from "../../../../packages/core/src/index.ts";
import { introLine, introScreens } from "../../../../packages/shell/src/game.ts";
import { INTRO_SCREEN_TAG, INTRO_TAG, MOMENT_TAG, STAGING_TAG, encounterTag } from "../../../../packages/shell/src/page.ts";
import ownerWords from "../../bible/owner-words.json" with { type: "json" };
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { card } from "../../content/keys.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { choiceAt, firstFight, frames } from "../facts.tsx";
import { INTRO } from "../intro.ts";
import type { LtState } from "../shape.tsx";
import { ACT_CARD, troubleOf } from "../shape.tsx";
import { TITLE_LINE } from "../title.tsx";

const all = frames.scripted();
const byId = (id: string) => all.find((f) => f.id === id);
const saveOf = (id: string): LtState => {
  const f = byId(id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as LtState;
};
const trainOf = (s: GameState): TrainState => {
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  return s.screen.enc.mech![TRAIN] as unknown as TrainState;
};
const isLt = (x: unknown): x is LtState => typeof x === "object" && x !== null && "inner" in x && Array.isArray((x as LtState).lays) && Array.isArray((x as LtState).seam);

/** Core's operations that pause a play for a choice (engine/choose.ts, engine/scry.ts). */
const CHOICE_OPS: ReadonlySet<string> = new Set(["topdeck", "exhaustFromHand", "scry"]);

/** Every operation a card's faces hold, by name. */
function opsIn(x: unknown): string[] {
  if (Array.isArray(x)) return x.flatMap(opsIn);
  if (x === null || typeof x !== "object") return [];
  const o = x as Record<string, unknown>;
  return [...(typeof o["op"] === "string" ? [o["op"]] : []), ...Object.values(o).flatMap(opsIn)];
}

/** A fight at rest on the player's turn with a choice open and cards in the hand to choose from. */
function expectChoiceOpen(s: GameState, g: Game = game): void {
  if (s.screen.screen !== "encounter") throw new Error("not a fight");
  expect(s.screen.enc.pending).not.toBeNull();
  expect(s.screen.enc.phase).toBe("player");
  expect(s.screen.enc.outcome).toBeNull();
  expect(s.screen.enc.piles.hand.length).toBeGreaterThan(0);
  expect(observe(g, s).screen.view).toBe("encounter");
}

describe("this client's scripted frames", () => {
  it("names each frame once", () => {
    const ids = all.map((f) => f.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("saves this client's state, whose pack state core observes, its marks a payload the module takes", () => {
    const bad: string[] = [];
    for (const f of all) {
      if (f.save === null) continue;
      if (!isLt(f.save)) {
        bad.push(`${f.id}: not an LtState`);
        continue;
      }
      const s = f.save;
      try {
        observe(game, s.inner);
      } catch (e) {
        bad.push(`${f.id}: observe threw ${(e as Error).message}`);
      }
      if (s.lays.length > 0 && legalAction(game, s.inner, `endTurn:${payloadOf({ lays: s.lays, lever: "end" })}`) === null) bad.push(`${f.id}: its marked lays are no payload the module takes`);
    }
    expect(bad).toEqual([]);
  });

  it("draws the title, its settings, the new-run page and each screen of the introduction in order", () => {
    for (const id of ["title", "title-settings", "new-run"]) expect(byId(id)?.save).toBeNull();
    const intro = all.filter((f) => f.tags.includes(INTRO_TAG));
    expect(intro.length).toBe(introScreens(INTRO).length);
    expect(intro.length).toBeGreaterThanOrEqual(2);
    intro.forEach((f, i) => expect(f.tags).toContain(`${INTRO_SCREEN_TAG}:${i + 1}`));
  });

  // Regression (2026-12-22): the bible held his line for a new driver, the story's test read the bible, and no page said it.
  it("says every line the owner worded on the title or in the introduction, each a line of its own", () => {
    const said = [TITLE_LINE, ...introScreens(INTRO).flatMap((s) => s.lines.map((l) => introLine(l).text))];
    expect(ownerWords.map((w) => w.text).filter((t) => !said.includes(t))).toEqual([]);
  });

  it("goes on from each act's opening into the talk aboard as it begins", () => {
    for (const act of game.content.acts.slice(1)) {
      const call = story.scenes.find((s) => s.act === act.act && s.slot === "call")!;
      const said = (act.opening ?? []).flatMap((slot) => [slot[0]!.says ?? []].flat()).map((l) => l.says);
      expect(said.slice(-call.lines!.length), `act ${act.act}`).toEqual(call.lines!.map((l) => l.text));
    }
  });

  it("holds every case of the pack's first turn, in its act, with its staging blow at each motion level", () => {
    for (const c of Object.values(game.content.cases)) {
      const mine = all.filter((f) => f.tags.includes(encounterTag(c.id)));
      expect(mine.length, c.id).toBeGreaterThan(0);
      const first = byId(`encounter-${c.id}`);
      expect(first?.tags, c.id).toContain(`act:${c.act}`);
      const blows = mine.filter((f) => f.tags.includes(STAGING_TAG));
      expect(blows.map((f) => f.tags.find((t) => t.startsWith("motion:"))).sort(), c.id).toEqual(["motion:off", "motion:light", "motion:lively"].sort());
      for (const f of blows) expect(f.tags.some((t) => t.startsWith(`${MOMENT_TAG}:play:`)), f.id).toBe(true);
    }
  });

  it("plays a seeded run that lays as well as plays: a lay marked, a card played, a coupled train, the highball offered", () => {
    const lay = saveOf("fight-lay");
    expect(lay.lays.length).toBe(1);
    expect(saveOf("fight-played").inner.screen.screen).toBe("encounter");
    const train = saveOf("fight-train");
    expect(Object.keys(trainOf(train.inner).cars).length).toBeGreaterThanOrEqual(2);
    expect(legalAction(game, saveOf("fight-highball").inner, "endTurn::hb")).not.toBeNull();
    expect(byId("fight-deck")?.tags).toContain("drawer:deck");
    expect(byId("fight-aim")?.tags.some((t) => /^aim:\d+$/.test(t))).toBe(true);
  });

  it("meets the reward with a card and with fittings, the board's rows and each stop", () => {
    const reward = observe(game, saveOf("reward").inner).screen;
    expect(reward.view === "reward" && reward.choice.choice === "card").toBe(true);
    const relic = observe(game, saveOf("reward-relic").inner).screen;
    expect(relic.view === "reward" && relic.choice.choice !== "card").toBe(true);
    expect(all.some((f) => f.id.startsWith("run-"))).toBe(true);
    expect(byId("rest")?.tags.some((t) => /^rest:[1-9]\d*$/.test(t))).toBe(true);
    expect(saveOf("shop").inner.screen.screen).toBe("fence");
    expect(saveOf("shed").inner.screen.screen).toBe("study");
  });

  // screen.map-shows-ahead (LN22, the early slice's gate, 2026-12-14) read nothing: every run frame offered one lead.
  it("records a run page with two stops open or more, so the chart's choice is read against the act ahead", () => {
    const ways = all.filter((f) => f.id.startsWith("run-") && isLt(f.save)).map((f) => observe(game, (f.save as LtState).inner).legal.filter((l) => l.action.t === "travel").length);
    expect(Math.max(0, ...ways)).toBeGreaterThanOrEqual(2);
  });

  // The seams are the content's (the architect's shape rule 1) and the act card the client adds to each act it starts
  // (engine.tsx `actCard`; T7 r2 looker-rules 1): the trunk's acts declare no closing or opening, so each seam is its
  // card alone, and a closing and an opening the content adds (ask T7-seam-scenes) stand round it.
  it("crosses each act seam with the next act's card and a frame of each picture the content declares, and ends the run both ways", () => {
    const acts = game.content.acts;
    for (let i = 0; i + 1 < acts.length; i++) {
      const [ended, next] = [acts[i]!, acts[i + 1]!];
      // Core plays a slot's first choice whose conditions hold (run/rewards.ts `panelsOf`): each picture is one of its slot's.
      const slots = [...(ended.closing ?? []), ...(next.opening ?? [])];
      const seam = all.filter((f) => f.id === `seam-${ended.act}` || f.id.startsWith(`seam-${ended.act}-`));
      expect(seam.length, `act ${ended.act}`).toBeGreaterThan(0);
      expect(seam.length, `act ${ended.act}`).toBeLessThanOrEqual(slots.length + 1);
      seam.forEach((f, k) => {
        const s = f.save as LtState;
        expect(f.tags).toContain(`seam:${k}`);
        expect(s.seam.length).toBe(seam.length);
        expect(s.inner.run.act, f.id).toBe(next.act);
      });
      const shown = (seam[0]!.save as LtState).seam.map((p) => p.panel);
      expect(shown.filter((panel) => panel === `${ACT_CARD}${next.act}`), `act ${next.act}'s card`).toHaveLength(1);
      expect(shown.filter((panel) => !panel.startsWith(ACT_CARD)).every((panel) => slots.some((slot) => slot.some((c) => c.panel === panel))), `act ${ended.act}`).toBe(true);
    }
    for (const result of ["won", "lost"] as const) {
      const end = saveOf(`ending-${result}`).inner;
      expect(end.screen.screen === "over" && end.screen.result === result, result).toBe(true);
    }
  });

  // L100's hand-veil check reads the cards in reach under a pending choice. The trunk's pack asks none (each card is one
  // train-module act, and the module never pauses), so its plants are the fixture's alone; a card that asks one, tuned
  // or added (LN381), brings its frame with it.
  it("scripts a fight at rest with a choice from the hand open exactly when a card of the pack asks one", () => {
    const asks = Object.values(game.content.cards).some((c) => opsIn(c).some((op) => CHOICE_OPS.has(op)));
    const f = byId("fight-choice");
    expect(f !== undefined).toBe(asks);
    if (f !== undefined) expectChoiceOpen((f.save as LtState).inner);
  });

  it("finds a card that asks a choice from the hand, played from a hand of five on a fight's first turn", () => {
    const first = firstFight(game, saveOf("intro").inner);
    expect(choiceAt(game, first) === null).toBe(!Object.values(game.content.cards).some((c) => opsIn(c).some((op) => CHOICE_OPS.has(op))));
    // The pack with Headbutt's faces first putting one card of the hand on top of the draw pile (core's topdeck).
    const cards = game.content.cards as unknown as Readonly<Record<string, CardDef>>;
    const head = cards[card("headbutt")] as PlayableCardDef;
    const asking = (f: CardFace): CardFace => ({ ...f, effect: [{ op: "topdeck", n: 1 }, ...f.effect] });
    const g: Game = { ...game, content: { ...game.content, cards: { ...cards, [head.id]: { ...head, base: asking(head.base), upgraded: asking(head.upgraded) } } } as Game["content"] };
    const s = choiceAt(g, first);
    expect(s).not.toBeNull();
    expectChoiceOpen(s!, g);
    expect(s!.screen.screen === "encounter" && s!.screen.enc.pending?.choice.choice).toBe("topdeck");
  });

  it("builds what the pack seldom deals on a fight: a foe aboard, a foe in each place, Drag laid, the hook holding a card, the Town's two models, ten carriages, hands of 10 and 15, a card kept for the next turn", () => {
    expect(Object.keys(trainOf(saveOf("fight-aboard").inner).boarders).length).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-drag").inner).drag).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-hook").inner).hook.length).toBeGreaterThan(0);
    expect(trainOf(saveOf("fight-town").inner).built).toBeGreaterThanOrEqual(2);
    const places = saveOf("fight-three-places").inner;
    if (places.screen.screen !== "encounter") throw new Error("not a fight");
    const boarders = new Set(Object.values(trainOf(places).boarders));
    const at = places.screen.enc.enemies.map((e) => (boarders.has(e.uid as number) ? "aboard" : troubleOf(String(e.enemy))));
    for (const place of ["ahead", "alongside", "aboard"]) expect(at, place).toContain(place);
    const ten = trainOf(saveOf("fight-ten-flatcars").inner);
    expect(ten.flatcars).toBe(10);
    expect(Object.keys(ten.cars).length).toBeGreaterThanOrEqual(6);
    expect(engine.observe(saveOf("fight-next-turn")).fight!.end!.next.draw).toBeGreaterThan(0);
    for (const n of [10, 15]) {
      const s = saveOf(`fight-hand-${n}`).inner;
      expect(s.screen.screen === "encounter" && s.screen.enc.piles.hand.length, String(n)).toBe(n);
    }
  });

  // Regression (G1 r2, art.screens and art.outline): Over the Moon's screen was the ties fight's first turn, its opening
  // line in the figure band (11.8% at 1280 by 720, over the line) and three empty flatcars pale on the canyon's pale rim
  // (five figures out). The fight as it stands most of its length: past its first turn, every flatcar's car coupled.
  it("plays Act 3's burning ties past the first turn until every carriage carries its coupled carriage", () => {
    const s = saveOf("fight-a3-coupled").inner;
    if (s.screen.screen !== "encounter") throw new Error("not a fight");
    expect(String(s.screen.enc.caseId)).toBe("a3_ties");
    expect(s.screen.enc.turn).toBeGreaterThan(1);
    const train = trainOf(s);
    expect(Object.keys(train.cars).length).toBe(train.flatcars);
    expect(byId("fight-a3-coupled")!.tags).toEqual(expect.arrayContaining(["page:fight", "act:3"]));
  });

  it("is made once a variant: the same records every time it is asked", () => {
    expect(frames.scripted()).toBe(all);
  });
});
