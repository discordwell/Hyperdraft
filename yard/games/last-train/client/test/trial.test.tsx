// Every boss, and every start of new cards, opened by the page's address (client/trial.tsx): each of the three trains a boss of its act is met with is
// made of cards and fittings the game has, and the way in leads to that boss.

import { describe, expect, it } from "vitest";
import { cardDef, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, fight } from "../../content/keys.ts";
import { engine } from "../engine.tsx";
import { STARTS } from "../../content/starts.ts";
import { CARD_STARTS, COMES, NAMES, TRIAL_STARTS, doorOf, wayIn } from "../trial.tsx";

describe("a boss opened directly", () => {
  it("is there for every boss of the game, each by a name of its own", () => {
    expect(NAMES.map(([, b]) => b.key).toSorted()).toEqual(Object.keys(FIGHTS).filter((k) => FIGHTS[k as keyof typeof FIGHTS].kind === "boss").toSorted());
    expect(new Set(NAMES.map(([n]) => n)).size).toBe(NAMES.length);
  });

  it.each(NAMES.flatMap(([name, boss]) => COMES[boss.act].map((it, i) => ({ name, boss, it, i }))))("leads to $name, with train $i", ({ boss, it: comes, i }) => {
    const s = doorOf(boss, i);
    expect(Object.keys(s.run.deck)).toHaveLength(comes.cards.length);
    for (const c of Object.values(s.run.deck)) expect(cardDef(game.content, c.card)).toBeDefined();
    for (const r of s.run.relics) expect(game.content.relics[r]).toBeDefined();
    const obs = engine.observe({ inner: s, seam: [] });
    const at = engine.step({ inner: s, seam: [] }, wayIn(obs.inner.run.map!.stops));
    expect(at.ok).toBe(true);
    if (!at.ok) return;
    const { screen, run } = at.state.inner;
    expect(screen.screen).toBe("encounter");
    if (screen.screen !== "encounter") return;
    expect([String(screen.enc.caseId), run.difficulty, run.act]).toEqual([String(fight(boss.key)), "hard", boss.act]);
    // The fight goes on from there.
    expect(step(game, at.state.inner, { t: "endTurn", payload: "" }).ok).toBe(true);
  });
});

describe("new cards opened directly", () => {
  it.each(Object.entries(CARD_STARTS))("opens %s on its fight's first turn, by a name no boss has, with the card it is called by in the hand", (id, key) => {
    expect(NAMES.map(([n]) => n)).not.toContain(id);
    const door = TRIAL_STARTS[id]!(3);
    const opened = engine.step(door, engine.legal(engine.observe(door))[0]!.key);
    if (!opened.ok) throw new Error(opened.reason);
    const s = opened.state;
    const { screen } = engine.observe(s).inner;
    expect(screen.view).toBe("encounter");
    expect(engine.legal(engine.observe(s)).length).toBeGreaterThan(1);
    expect(STARTS[id as keyof typeof STARTS].hand).toContain(key);
  });
});
