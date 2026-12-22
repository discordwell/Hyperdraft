import { expect, it } from "vitest";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { cardLabel } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Delivered } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import client from "../index.tsx";

const frames = client.frames.scripted();

function fight(id: string) {
  const state = frames.find(f => f.id === id)?.save as GameState;
  const obs = client.engine.observe(state);
  if (obs.screen.view !== "encounter") throw new Error(id);
  const html = renderState(client, state, [1024, 768]);
  return { state, html, obs, enc: obs.screen, facts: client.facts.truth(obs) };
}

function endTurn(state: GameState) {
  const result = client.engine.step(state, "endTurn:" as ActionKey);
  if (!result.ok) throw new Error(result.reason);
  const obs = client.engine.observe(result.state);
  if (obs.screen.view !== "encounter") throw new Error(obs.screen.view);
  return { obs, enc: obs.screen, html: renderState(client, result.state, [1024, 768]) };
}

it("puts every choice on a button, with Done only when exhausting is optional", () => {
  for (const id of ["fight-choice", "fight-topdeck"]) {
    const { html, obs, enc } = fight(id);
    expect(html).toContain('data-words="prompt"');
    expect(html).not.toContain('data-control="end-turn"');
    expect(html.includes('data-control="done-choosing"')).toBe(id === "fight-choice");
    for (const { key } of obs.legal) expect(html).toContain(`data-action-key="${key}"`);
    expect(enc.hand.some(h => h.type === "junk")).toBe(true);
    expect(html).toMatch(/<button [^>]*data-action-key="chooseCard:7"/);
    expect(html).toContain('data-keyword="Pocket"');
  }
});

it("counts a known top card and names it in draw order", () => {
  const { html, enc, facts } = fight("fight-draw");
  expect(enc.window).toHaveLength(1);
  expect(facts["draw"]).toBe(enc.unseenCount + 1);
  expect(html).toContain(`data-value-of="draw">${facts["draw"]}</span>`);
  expect(html).toContain(`data-tip-line="Draw next in this order — ${cardLabel(enc.window[0]!)}."`);
});

it("counts exhausted cards after choosing one and stopping early", () => {
  const { html, enc, facts } = fight("fight-exhausted");
  expect(enc.exhausted.some(c => c.type === "junk")).toBe(true);
  expect(facts["exhausted"]).toBe(enc.exhausted.length);
  expect(html).toContain(`data-value-of="exhausted">${enc.exhausted.length}</span>`);
  expect(html).toContain('data-control="end-turn"');
});

it("keeps the Habit in play on a plaque of its own, and the queued energy visible, after play", () => {
  const { state, html, enc } = fight("fight-effects");
  expect(enc.habits).toHaveLength(1);
  const habit = enc.habits[0]!;
  const plaque = `data-in-play="${habit.card}" data-card-uid="${habit.uid}" data-card-zone="habits"`;
  expect(html).toContain(plaque);
  expect(html).toContain(`data-tip="${cardLabel(habit)}"`);
  expect(html).toMatch(/data-tip="Next turn" data-tip-line="[^"]*energy/);
  const next = endTurn(state);
  expect(next.html).toContain(plaque);
  expect(next.html).not.toContain('data-tip="Next turn"');
  expect(next.enc.energy).toBe(5);
});

it("lights a Habit's plaque as it does something, and as often", () => {
  const { state, enc } = fight("fight-wick");
  const result = client.engine.step(state, "endTurn:" as ActionKey);
  if (!result.ok) throw new Error(result.reason);
  let local = client.slice.init();
  const lit: number[] = [];
  for (const cue of cuesOf(result.log)) {
    const next = client.slice.onCue!({ cue } as Delivered<GameEvent>, local);
    if (next.fired !== local.fired) lit.push(next.fired!.uid);
    local = next;
  }
  // Anchor Light gives its Block as the turn ends.
  expect(lit).toEqual([enc.habits.find((h) => h.card === "moth_anchor")!.uid]);
  expect(local.fired!.n).toBe(1);
});

it("forecasts Anchor Light's extra Block before the attack, then lights the Wick", () => {
  const { state, html, enc } = fight("fight-wick");
  expect(enc.energy).toBe(1);
  expect(enc.block).toBeLessThan(enc.incoming.total);
  expect(html).toContain("Wick lit");
  expect(html).toContain("No attack gets past your Block.");
  const next = endTurn(state);
  expect(next.obs.run.hp).toBe(state.run.hp);
  expect(next.enc.statuses.grit).toBe(2);
});

it("shows the Choir's reinforcement and Shadow's destination with matching intent counts", () => {
  const choir = endTurn(fight("encounter-moth_2_beacon").state);
  const shadow = fight("encounter-moth_3_mast");
  for (const [scenario, glyph] of [[choir, "arrive"], [shadow, "junk"]] as const) {
    expect(client.facts.figures!(scenario.obs)[1]?.intent?.chips).toContainEqual({ glyph, n: 1, times: 1 });
    expect(scenario.html).toContain(`data-chip-glyph="${glyph}" data-chip-n="1"`);
  }
  expect(choir.html).toContain("calls 1 Blue Chime");
  expect(shadow.html).toContain("puts 1 Shadow on top of your draw pile");
  expect(endTurn(shadow.state).enc.hand[0]?.name).toBe("Shadow");
});

it("replaces the cancelled attack with a pause above its foe", () => {
  const { html, enc, obs } = fight("fight-hesitate");
  expect(enc.enemies[0]?.intent?.hesitate).toBe(true);
  expect(client.facts.figures!(obs)[1]?.intent?.chips).toEqual([{ glyph: "hesitate", n: null, times: 1 }]);
  expect(html).toContain('data-chip-glyph="hesitate"');
  expect(html).not.toContain('data-chip-glyph="hit"');
});

it("explains that Exposed and Shaken stacks extend duration", () => {
  const { html } = fight("fight-statuses");
  expect(html).toMatch(/50% more damage[^"]*stacks extend/);
  expect(html).toMatch(/a third less damage[^"]*stacks extend/);
});
