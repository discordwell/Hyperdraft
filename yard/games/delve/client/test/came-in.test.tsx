// A foe that comes in partway through the Work is in the preview (A4 carry, 2026-12-19; ADDENDUM 10 item 4). The Mac's
// browser pass on A4 at 76f867abf: "In Act 2, Hail of Stones hit a foe that arrived partway through the turn for 5+5
// and the preview had not shown that foe." The owner's rule (BRIEF 5.50, LN446): the preview is the fight.
//
// The case: Act 2's fights bring a second wave when the room is cleared (content/act2/fights.ts `then`), and core
// brings it at once, in the middle of the Work, when the blow that fells the last foe lands (core waves.ts
// `checkCleared`, from `settle` after each hit). The fires after that blow strike the wave. The wave is written in the
// case and comes in by no roll, so the preview's own turn end already dealt those hits (forecast.ts `preview`); the page
// read only the foes standing before the Work (turn.tsx `outcomeOf`), so the foes that came in were nowhere on it.
// Held here on that case: the Moss Run's two crawlers worn down, Sledgehammer fells both, the two crawlers of its wave come
// in, and Hail of Stones strikes each of them twice.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, GameEvent, LogEntry, RelicId } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { payloadOf } from "../../mechanics/course/row.ts";
import { engine } from "../engine.tsx";
import { waitingWords } from "../fight.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { faceOf, waitingOf, waveFigure } from "../table.tsx";
import { saidHit } from "./strikes.ts";

const flat = (l: readonly LogEntry[]): GameEvent[] => l.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

function render(state: DelveState): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state);
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

/** The Moss Run (two crawlers, then two more when the room is cleared), its first two worn to 3 health, Sledgehammer and Hail of Stones laid. */
function theCase(difficulty: Difficulty = "regular"): { readonly s: DelveState; readonly payload: string; readonly hail: number } {
  const deck = ["sledge", "hail", "pick", "brace", "brace"].map((k) => ({ card: kindId(k as never) as never, upgraded: true, tier: 1 }));
  const inner = encounterState(game, { caseId: "delve_a2_moss" as CaseId, difficulty, soured: false, deck, relics: [] as RelicId[], flags: [], hp: 90 }, 77);
  if (inner.screen.screen !== "encounter") throw new Error("the Moss Run opens on no fight");
  inner.screen.enc.enemies = inner.screen.enc.enemies.map((e) => ({ ...e, hp: 3 }));
  const hand = inner.screen.enc.piles.hand.map((h) => ({ uid: h.uid as unknown as number, card: inner.run.deck[h.uid as never]!.card }));
  const sledge = hand.find((h) => h.card === kindId("sledge"))!.uid;
  const hail = hand.find((h) => h.card === kindId("hail"))!.uid;
  const row = [{ uid: sledge, at: 0 }, { uid: hail, at: 3 }];
  return { s: { inner, row }, payload: payloadOf(row), hail };
}

describe("a foe that comes in partway through the Work (ADDENDUM 10 item 4)", () => {
  it("the preview holds the wave a cleared room brings, as the fight deals it: Hail of Stones strikes each twice", () => {
    const { s, payload, hail } = theCase();
    const turn = engine.observe(s).turn!;
    expect(turn.after.foes.every((f) => f.down), "Sledgehammer fells the room").toBe(true);
    // The fight itself: the wave comes in as the room is cleared, and Hail of Stones strikes each of its foes twice.
    const r = step(game, s.inner, { t: "endTurn", payload });
    if (!r.ok) throw new Error("the step refuses the row");
    const end = flat(r.events.find((b) => b.block === "endTurn")?.children ?? []);
    expect(end.filter((e) => e.e === "waveIn").map((e) => (e as { readonly why: string }).why)).toEqual(["cleared"]);
    const wave = r.state.screen.screen === "encounter" ? r.state.screen.enc.enemies : [];
    expect(wave).toHaveLength(2);
    const hits = (uid: number) => end.flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" && (e.target.uid as number) === uid ? [e.amount] : []));
    for (const e of wave) expect(hits(e.uid as unknown as number)).toHaveLength(2);
    // The preview: each foe that came in, struck as the fight strikes it and left as the fight leaves it.
    expect(turn.after.came.map((c) => ({ uid: c.uid, enemy: c.enemy, hp: c.hp, down: c.down, struck: c.struck }))).toEqual(
      wave.map((e) => ({ uid: e.uid as unknown as number, enemy: e.enemy as string, hp: e.hp, down: false, struck: hits(e.uid as unknown as number).reduce((a, b) => a + b, 0) })),
    );
    // Hail of Stones's face says both strikes, on the foes that came in.
    const o = engine.observe(s).inner;
    const card = o.run.deck.find((c) => (c.uid as unknown as number) === hail)!;
    expect(saidHit(faceOf(card, hail, o, undefined, undefined, undefined, null, turn.dealt[hail] ?? []).face)).toBe(hits(wave[0]!.uid as unknown as number).reduce((a, b) => a + b, 0));
  });

  // On Hard one more of them waits there too, for turn two (content/second.ts), and nothing of this Work strikes him.
  it.each(["regular", "hard"] as const)("the page shows what the rest of the Work does to each foe that comes in, on its figure past the light, on %s", (difficulty) => {
    const { s } = theCase(difficulty);
    const turn = engine.observe(s).turn!;
    const page = render(s);
    const waiting = waitingOf({ obs: engine.observe(s), shown: null, view: null } as never).filter((w) => w.from === "cleared");
    expect(waiting).toHaveLength(2);
    turn.after.came.forEach((c, k) => {
      expect(page).toContain(html(waitingWords(waiting[k]!, false, true, c)));
      expect(waitingWords(waiting[k]!, false, true, c)).toBe(`This Work fells every foe in the room, so it comes in then, with ${c.hp + c.struck} health, and the rest of the Work hits it for ${c.struck}: ${c.hp} health left.`);
      expect(page).toMatch(new RegExp(`data-value-of="${VALUE.afterHp(waiting[k]!.id)}"[^>]*>${c.hp}<`));
    });
    // Its forecast stands beside its own chip, in the one box over its head: at its feet, a figure in front of it took it
    // for its own (a player's notes on a Hard run, 2026-12-22: a wolf of 103 read "→ 124").
    turn.after.came.forEach((c, k) => {
      const own = page.slice(page.indexOf(`data-waiting="${waiting[k]!.id}"`)).split("data-waiting=")[1]!;
      expect(own).toMatch(new RegExp(`data-value-of="${valueField.hp(waiting[k]!.id)}"[^>]*>${c.hp + c.struck}<[^]*data-value-of="${VALUE.afterHp(waiting[k]!.id)}"[^>]*>${c.hp}<`));
    });
    // Before the mend the figure said only that it comes in.
    expect(page).not.toContain(html(`so it comes in then, with ${waiting[0]!.hp} health.`));
  });

  // As asked, 2026-12-23: "Announced from turn 1 like every newcomer."
  it("each who joins on Hard is on the page from turn one with his own turn, and nobody twice", () => {
    const on = (caseId: string, change: (s: ReturnType<typeof encounterState>) => void = () => {}) => {
      const inner = encounterState(game, { caseId: caseId as CaseId, difficulty: "hard", soured: false, deck: [{ card: kindId("pick") as never, upgraded: false }], relics: [], flags: [], hp: 90 }, 5);
      change(inner);
      return { inner, row: [] } as DelveState;
    };
    const said = (s: DelveState) => waitingOf({ obs: engine.observe(s), shown: null, view: null } as never).map((w) => [w.name, w.from, w.second?.turn ?? null, w.second?.opens ?? null]);
    const thief = on("delve_fight_306");
    expect(said(thief)).toEqual([["Stone Hound", "wave", 2, "Bite"], ["Lamp-eater", "wave", 2, "Creep In"]]);
    const page = render(thief), sign = page.slice(page.indexOf('data-waiting="wave1"')).replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
    expect(sign).toMatch(/^[^>]*> Lamp-eater turn 2 \d+/);
    // The Climber comes by his turn; the fight's own second wave waits for a cleared room, and once it has come in he waits alone.
    const stair = Object.values(game.content.cases).find((c) => c.name === "A Lamp on the Stair")!.id;
    expect(said(on(stair))).toEqual([["Ravine Climber", "wave", 2, "Climb Out"], ["Crawler", "cleared", null, null]]);
    expect(said(on(stair, (s) => void (s.screen.screen === "encounter" && (s.screen.enc.waves[0]!.came = 1))))).toEqual([["Ravine Climber", "wave", 2, "Climb Out"]]);
  });

  // Regression (the same notes): "Nothing had said the fight has a second wave."
  // As asked, 2026-12-24: no "THEN 20" beside a figure that stands there dark already; pointed at, he says when he comes and with what health.
  it("says a wave waits before the last foe falls, by its figures and their words, and how many come on the foe whose fall brings them", () => {
    const { s } = theCase();
    const bare: DelveState = { ...s, row: [] };
    const wave = engine.observe(s).turn!.after.came;
    const page = render(bare);
    wave.forEach((c, k) => {
      expect(page).toMatch(new RegExp(`data-tip-line="It comes in once every foe in the room has fallen[^"]*with ${c.hp + c.struck} health[^"]*"[^>]*data-figure-tip="${waveFigure(k)}"`));
      expect(page).not.toContain(`data-value-of="${valueField.hp(waveFigure(k))}"`);
    });
    expect(page).not.toContain("data-after-comes");
    const laid = render(s);
    expect(laid.match(/data-after-comes=/g)).toHaveLength(1);
    expect(laid).toContain(html("It falls, and 2 more come in."));
  });
});
