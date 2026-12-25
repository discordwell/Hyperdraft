// Drinking on the encounter screen (SPEC §6.5; rules 165-172; the owner's
// third design, BRIEF 5.3, 2026-12-04), rendered from the wiki's
// "drunk-the-night-after" night and the client's Iron Liver and Rosa's Tab
// nights: Augie's Drunk chip (ui-v2 D18), red-rimmed while its chances are
// above 0, its tooltip the debuff and the next turn's read in the
// observation's words; a drink's preview as the chip's ghost; the miss stamp
// on an Attack card marked to miss; and the miss mark a replay lays at the
// play point. Nothing of Blurred, Reeling or the bill is left.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { TuningName } from "@yard/core";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession, referenceSession } from "../../src/shared/hooks/fixtures.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { Mark } from "../../src/shared/timeline/cue.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";
import { testStore } from "../shared/store-runs.ts";
import { drunkChip } from "../../src/encounter/PlayerPlate.tsx";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

const NIGHT = "drunk-the-night-after";

const ENTITIES: Readonly<Record<string, string>> = { "&#x27;": "'", "&quot;": '"', "&amp;": "&", "&lt;": "<", "&gt;": ">" };
const text = (markup: string): string =>
  markup
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&quot;|&amp;|&lt;|&gt;/g, (m) => ENTITIES[m]!)
    .replace(/\s+/g, " ");

function at(id: string, n: "start" | "end" | number): Store {
  const t = testStore();
  t.store.load(exampleSession(noir, id, n));
  t.clock.advance(400);
  return t.store;
}

/** The inner text of the first element whose opening tag carries `attr`. */
function inner(markup: string, attr: string): string | null {
  const i = markup.indexOf(attr);
  if (i < 0) return null;
  const open = markup.lastIndexOf("<", i);
  const tag = markup.slice(open + 1).match(/^[a-z]+/)![0];
  const start = markup.indexOf(">", i) + 1;
  let depth = 1;
  let k = start;
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = start;
  for (let m = re.exec(markup); m !== null; m = re.exec(markup)) {
    depth += m[1] === "/" ? -1 : 1;
    k = m.index;
    if (depth === 0) break;
  }
  return text(markup.slice(start, k)).trim();
}

describe("drinking on the encounter screen", () => {
  it("draws Drunk 5 as a status chip with its count and the next turn's two chances, its words in the tooltip, at both sizes", async () => {
    await assets();
    const store = at(NIGHT, 3);
    const e = enc(store);
    expect(e.drunk).toBe(5);
    expect(e.drinking.next).toMatchObject({ drunk: 5, miss: 4000, dead: 2000 });
    for (const [w, h] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const markup = render(store, frameAt(w, h));
      // One Drunk chip, its count the Drunk now, red-rimmed, the next turn's miss and dead chances on it as glyphs.
      const chip = tagsWith(markup, { "data-region": "drunk" });
      expect(chip).toHaveLength(1);
      expect(chip[0]).toContain('data-drunk="5"');
      expect(chip[0]).toContain('data-drunk-miss="4000"');
      expect(chip[0]).toContain('data-drunk-dead="2000"');
      expect(chip[0]).toContain("var(--chip-hurt)");
      expect(inner(markup, 'data-region="drunk"')).toBe("5 40% 20%");
      // The tooltip: the chances as the next turn starts, and that it drops by one a turn.
      expect(chip[0]).toContain('data-tip="Drunk 5"');
      expect(chip[0]).toContain("aria-label=\"Drunk 5. Nothing in this hand misses. As your next turn starts, each Attack you draw misses on 40% and each card loses its symbols on 20%. Then it drops by 1.\"");
      // Ruling 26: a card drawn later in the turn comes clean, in the tooltip's small line, which says no chance twice.
      expect(drunkChip(e.drinking, e.drunk, e.hand).tip.math).toMatch(/come clean\./);
      expect(drunkChip(e.drinking, e.drunk, e.hand).tip.math).not.toContain("%");
      // Nothing stands under END TURN any more (ui-v2 D19).
      expect(markup).not.toContain("data-end-turn-line");
      expect(markup).not.toContain("enc-glass");
    }
  });

  it("shows no chances and no red rim at Drunk 2, and says from where it does something and that it drops by one a turn", async () => {
    await assets();
    const store = at(NIGHT, 1);
    expect(enc(store).drunk).toBe(2);
    expect(enc(store).drinking.next).toBeNull();
    const markup = render(store);
    const chip = tagsWith(markup, { "data-region": "drunk" });
    expect(chip).toHaveLength(1);
    expect(chip[0]).toContain('data-drunk="2"');
    expect(chip[0]).not.toContain("data-drunk-miss");
    expect(chip[0]).toContain("var(--chip-board)");
    // The words table's words (2026-12-09).
    expect(chip[0]).toContain(`aria-label="Drunk 2. From ${enc(store).drinking.free + 1}, the Attacks you draw as your turn starts may miss. It drops by 1 a turn."`);
    expect(inner(markup, 'data-region="drunk"')).toBe("2");
  });

  // Regression (Old Tuesday's telling, 2026-12-25): at the number it never drops below, the sign said it would drop by 1.
  it("says it drops only where the turn after has less", () => {
    const { store } = testStore();
    store.newRun("hard", { seed: 1, coldOpen: "night_court", tuning: "deal-old-tuesday" as TuningName });
    const e = enc(store);
    const { drunk, then } = e.drinking.next!;
    expect(then.drunk).toBe(drunk);
    expect(drunkChip(e.drinking, e.drunk, e.hand).tip.line).not.toMatch(/drops by/);
  });

  it("previews a drink's Drunk and the next turn's chances as the Drunk chip's ghost, and says nothing of spends, Blur or Reeling", async () => {
    await assets();
    const store = at(NIGHT, 2);
    const shot = enc(store).hand.find((h) => h.name === "Shot of Rye")!;
    store.select(shot.uid);
    const markup = render(store);
    const ghost = tagsWith(markup, { "data-drink-preview": "5" });
    expect(ghost).toHaveLength(1);
    expect(ghost[0]).toContain('data-tip="Drunk 5 after this card"');
    expect(ghost[0]).toMatch(/aria-label="Drunk 5 after this card\. As your next turn starts, each Attack you draw misses on 40% and each card loses its symbols on 20%\."/);
    expect(text(markup)).not.toMatch(/FEWER SPEND|DRUNK STAYS|BLURRED|REELING|BILL/);
  });

  it("stamps the Attack card rolled to miss and strikes the dead symbols on the band, exactly as the draw rolled them, with no words", async () => {
    await assets();
    const store = at(NIGHT, 4);
    const e = enc(store);
    expect(e.hand.filter((h) => h.miss === "misses").map((h) => h.name)).toEqual(["Needle Beer"]);
    expect(e.hand.filter((h) => h.deadSymbols.length > 0).map((h) => h.name)).toEqual(["Case File"]);
    const markup = render(store);
    const stamp = tagsWith(markup, { "data-misses-stamp": "true" });
    expect(stamp).toHaveLength(1);
    expect(stamp[0]).toContain('data-tip="Misses this turn"');
    expect(inner(markup, 'data-misses-stamp="true"')).toBe("");
    const dead = tagsWith(markup, { "data-dead-symbols": "lens book" });
    expect(dead).toHaveLength(1);
    expect(tagsWith(markup, { "data-dead-symbol": "lens" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-dead-symbol": "book" })).toHaveLength(1);
    expect(text(markup)).not.toMatch(/THIS MISSES|DRUNK THIS/);
  });

  // Regression (a look at a phone, 2026-12-24): the badge said "Jab misses this turn", and the phone's small cards wore no mark of it.
  it("marks the same two on a phone's small cards", async () => {
    await assets();
    const markup = render(at(NIGHT, 4), phoneFrame());
    const misses = tagsWith(markup, { class: "enc-hand-card enc-phone-tab" }).filter((t) => t.includes("it misses"));
    expect(misses).toHaveLength(1);
    expect(misses[0]).toContain("Needle Beer");
    expect(tagsWith(markup, { "data-misses-stamp": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-dead-symbols": "lens book" })).toHaveLength(1);
  });

  it("marks Iron Liver's paid miss apart from a miss, and Open Tab's dead card with the wild it spends as", async () => {
    await assets();
    const liver = at("client-drunk-iron-liver", "end");
    const beer = enc(liver).hand.find((h) => h.name === "Needle Beer")!;
    expect([beer.miss, beer.cost, enc(liver).drinking.relief.missPaid]).toEqual(["paid", 1, 1]);
    const lm = render(liver);
    expect(tagsWith(lm, { "data-miss-paid": "true" })).toHaveLength(1);
    expect(tagsWith(lm, { "data-misses-stamp": "true" })).toHaveLength(0);
    const rosa = at("client-drunk-rosas-tab", "end");
    expect(enc(rosa).drinking.relief.deadSpendsWild).toBe(true);
    expect(enc(rosa).hand.find((h) => h.name === "Case File")!.deadSymbols).toEqual(["lens", "book"]);
    expect(inner(render(rosa), 'data-dead-symbols="lens book"')).toBe("");
  });

  it("at ten drinks: the refused glass in place of the Drunk glyph, and every drink in hand stamped refused and knocked out", async () => {
    await assets();
    const t = testStore();
    t.store.load(referenceSession("v2-refused"));
    t.clock.advance(400);
    const markup = render(t.store);
    expect(tagsWith(markup, { "data-region": "drunk", "data-status-chip": "refused" })).toHaveLength(1);
    const shot = enc(t.store).hand.find((h) => h.name === "Shot of Rye")!;
    expect([shot.refused, shot.playable]).toEqual([true, false]);
    expect(tagsWith(markup, { "data-refused-stamp": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-card": "shot_of_rye" }).length).toBe(1);
    expect(legalOf(t.store.getSnapshot().obs, "play").some((l) => l.action.card === shot.uid)).toBe(false);
  });

  it("lays a miss at the play point of the Attack card it belongs to", () => {
    const session = exampleSession(noir, NIGHT, 4);
    const obs = session.obs();
    if (obs.screen.view !== "encounter") throw new Error("not in the encounter");
    const beer = obs.screen.hand.find((h) => h.name === "Needle Beer")!;
    const play = obs.legal.find((l) => l.action.t === "play" && l.action.card === beer.uid)!;
    const r = session.act(play.key, []);
    if (!r.ok || play.action.t !== "play") throw new Error("play refused");
    expect(r.replay.marks).toEqual<Mark[]>([{ mark: "missed", card: beer.uid, target: play.action.target }]);
    const cues = layoutReplay(r.from, r.replay.events, [], "normal", r.replay.marks ?? []).cues;
    const miss = cues.findIndex((c) => c.cue.t === "mark");
    const moved = cues[miss - 1]!.cue;
    expect(moved.t === "event" && moved.event.e === "cardMoved" && moved.event.from === "hand" && moved.event.to === "resolving").toBe(true);
  });
});
