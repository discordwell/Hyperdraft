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
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import type { Mark } from "../../src/shared/timeline/cue.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, render, tagsWith } from "./helpers.ts";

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
  it("says the debuff and the next turn's Drunk in the observation's words on Augie's Drunk chip and on END TURN's line, at Drunk 5", async () => {
    await assets();
    const store = at(NIGHT, 3);
    const e = enc(store);
    expect(e.drunk).toBe(5);
    const next = e.drinking.next!;
    expect(next.text).toBe("Next turn reads Drunk 5: 40% miss, 20% dead symbols; then Drunk 4: 20% miss, 20% dead symbols");
    for (const [w, h] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const markup = render(store, frameAt(w, h));
      // One Drunk chip, its count the Drunk now, red-rimmed, its tooltip the debuff and the next turn's read.
      const chip = tagsWith(markup, { "data-region": "drunk" });
      expect(chip).toHaveLength(1);
      expect(chip[0]).toContain('data-drunk="5"');
      expect(chip[0]).toContain('data-next-drunk="5"');
      expect(chip[0]).toContain(`aria-label="Drunk 5. Drunk 5: 40% miss, 20% dead symbols. ${next.text}."`);
      expect(chip[0]).toContain("var(--chip-hurt)");
      expect(inner(markup, 'data-end-turn-line="true"')).toMatch(/ · DRUNK 5$/);
      // The glasses and the debuff's badge the chip replaced are gone.
      expect(markup).not.toContain("enc-glass");
      expect(markup).not.toContain("data-drunk-debuff");
    }
  });

  it("shows nothing of the next turn and no debuff at Drunk 2", async () => {
    await assets();
    const store = at(NIGHT, 1);
    expect(enc(store).drunk).toBe(2);
    expect(enc(store).drinking.next).toBeNull();
    expect(enc(store).drinking.debuff).toBeNull();
    const markup = render(store);
    expect(markup).not.toContain("data-next-drunk");
    expect(inner(markup, 'data-end-turn-line="true"')).not.toContain("DRUNK");
    // Under the free line the chip is not red-rimmed, and its tooltip says the count does nothing yet.
    const chip = tagsWith(markup, { "data-region": "drunk" });
    expect(chip).toHaveLength(1);
    expect(chip[0]).toContain('data-drunk="2"');
    expect(chip[0]).toContain("var(--chip-board)");
    expect(chip[0]).toContain(`aria-label="Drunk 2. Nothing at ${enc(store).drinking.free} or under."`);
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
    expect(ghost[0]).toMatch(/aria-label="Drunk 5 after this card\. Next turn reads Drunk 5: 40% miss, 20% dead symbols[^"]*"/);
    expect(text(markup)).not.toMatch(/FEWER SPEND|DRUNK STAYS|BLURRED|REELING|BILL/);
  });

  it("stamps the Attack card marked to miss, and only that one", async () => {
    await assets();
    const store = at(NIGHT, 4);
    const e = enc(store);
    expect(e.hand.filter((h) => h.miss === "misses").map((h) => h.name)).toEqual(["Needle Beer"]);
    expect(e.hand.filter((h) => h.deadSymbols.length > 0).map((h) => h.name)).toEqual(["Case File"]);
    const markup = render(store);
    expect(tagsWith(markup, { "data-misses-stamp": "true" })).toHaveLength(1);
    expect(inner(markup, 'data-misses-stamp="true"')).toBe("DRUNK THIS MISSES");
  });

  it("reads what Iron Liver and Rosa's Tab leave a marked card", () => {
    const liver = enc(at("client-drunk-iron-liver", "end"));
    const beer = liver.hand.find((h) => h.name === "Needle Beer")!;
    expect([beer.miss, beer.cost, liver.drinking.relief.missPaid]).toEqual(["paid", 1, 1]);
    const rosa = enc(at("client-drunk-rosas-tab", "end"));
    expect(rosa.drinking.relief.deadSpendsWild).toBe(true);
    expect(rosa.hand.find((h) => h.name === "Case File")!.deadSymbols).toEqual(["lens", "book"]);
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
