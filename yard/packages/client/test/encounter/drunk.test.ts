// Drinking on today's encounter screen (SPEC §6.5; rules 165-172; the owner's
// third design, BRIEF 5.3, 2026-12-04), rendered from the wiki's
// "drunk-the-night-after" night and the client's Iron Liver and Rosa's Tab
// nights, until the redraw draws the chip and the card marks
// (notes/core2-client-asks.md, game2-drink): the next turn's Drunk in the
// observation's words, the debuff while either chance is above 0, a drink's
// preview, the miss stamp on an Attack card marked to miss, and the miss mark
// a replay lays at the play point. Nothing of Blurred or Reeling is left.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import type { Mark } from "../../src/shared/timeline/cue.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";
import { nextDrunkShort } from "../../src/encounter/bill.ts";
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

describe("drinking on today's encounter screen", () => {
  it("says the next turn's Drunk in the observation's words on Augie's plate and on END TURN's line, and shows the debuff, at Drunk 5", async () => {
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
      expect(inner(markup, 'data-next-drunk="5"')).toBe(next.text);
      expect(inner(markup, 'data-end-turn-line="true"')).toMatch(/ · DRUNK 5$/);
      expect(inner(markup, 'data-drunk-debuff="5"')).toBe("Drunk 5: 40% miss, 20% dead symbols");
      expect(tagsWith(markup, { class: "enc-glass", "data-glass": "full" })).toHaveLength(5);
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
    expect(markup).not.toContain("data-drunk-debuff");
    expect(inner(markup, 'data-end-turn-line="true"')).not.toContain("DRUNK");
  });

  it("previews a drink's Drunk and the next turn's chances, and says nothing of spends, Blur or Reeling", async () => {
    await assets();
    const store = at(NIGHT, 2);
    const shot = enc(store).hand.find((h) => h.name === "Shot of Rye")!;
    store.select(shot.uid);
    const markup = render(store);
    expect(inner(markup, 'data-drink-preview="true"')).toBe("→ 5 · NEXT 40%/20%");
    expect(text(markup)).not.toMatch(/FEWER SPEND|DRUNK STAYS|BLURRED|REELING|BILL/);
    expect(nextDrunkShort(null)).toBeNull();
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
