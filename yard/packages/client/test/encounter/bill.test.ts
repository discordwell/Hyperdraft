// The bill on the encounter screen (SPEC §6.5; rules 165-172; the owner's
// "play now, pay later", 2026-12-03), rendered from the wiki's "bill-paid"
// night and the client's Iron Liver and Rosa's Tab nights: the next bill in
// the observation's words on Augie's Drunk chip (ui-v2 D18, its tooltip), a
// drink's preview as the chip's ghost, a Blurred card's stamp, the Reeling chip
// and the Attack cards that will miss, the marks a replay lays for a Blur,
// Reeling and a miss, and no line left of the old rule that a drink costs
// spends.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import type { Mark } from "../../src/shared/timeline/cue.ts";
import { layoutReplay } from "../../src/shared/timeline/timeline.ts";
import { blurWords } from "../../src/encounter/bill.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, render, tagsWith } from "./helpers.ts";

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
  // Elements of the same name nested inside are counted, so the right close is found.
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

describe("the bill on the encounter screen", () => {
  it("says the next turn's bill in the observation's words on Augie's Drunk chip and on END TURN's line, at Drunk 4", async () => {
    await assets();
    const store = at("bill-paid", 2);
    const e = enc(store);
    expect(e.drunk).toBe(4);
    const next = e.bill.next!;
    expect(next.text).toBe("Next turn: bill 2, each drawn card 40% Blurred, 50% Reeling; then bill 1");
    for (const [w, h] of [
      [1440, 900],
      [1024, 768],
    ] as const) {
      const markup = render(store, frameAt(w, h));
      // One Drunk chip, its count the Drunk now, billed (red-rimmed), its tooltip the bill in the observation's words.
      const chip = tagsWith(markup, { "data-region": "drunk" });
      expect(chip).toHaveLength(1);
      expect(chip[0]).toContain('data-drunk="4"');
      expect(chip[0]).toContain('data-next-bill="2"');
      expect(chip[0]).toContain(`data-tip="Drunk 4"`);
      expect(chip[0]).toContain(`aria-label="Drunk 4. ${next.text}."`);
      expect(chip[0]).toContain("var(--chip-hurt)");
      expect(inner(markup, 'data-end-turn-line="true"')).toMatch(/ · BILL 2$/);
      // The glasses the chip replaced are gone.
      expect(markup).not.toContain("enc-glass");
    }
  });

  it("shows no bill at Drunk 2, the free line's edge", async () => {
    await assets();
    const store = at("bill-paid", 1);
    expect(enc(store).drunk).toBe(2);
    expect(enc(store).bill.next).toBeNull();
    const markup = render(store);
    expect(markup).not.toContain("data-next-bill");
    expect(inner(markup, 'data-end-turn-line="true"')).not.toContain("BILL");
    // Under the free line the chip is not billed: paper in an ink rim, and its tooltip says there is no bill.
    const chip = tagsWith(markup, { "data-region": "drunk" });
    expect(chip).toHaveLength(1);
    expect(chip[0]).toContain('data-drunk="2"');
    expect(chip[0]).toContain("var(--chip-board)");
    expect(chip[0]).toContain(`aria-label="Drunk 2. No bill at ${enc(store).bill.free} or under."`);
  });

  it("previews a drink's Drunk and next bill as the Drunk chip's ghost, and says nothing of spends", async () => {
    await assets();
    const store = at("bill-paid", 1);
    const gin = enc(store).hand.find((h) => h.name === "Bathtub Gin")!;
    store.select(gin.uid);
    const markup = render(store);
    const ghost = tagsWith(markup, { "data-drink-preview": "4" });
    expect(ghost).toHaveLength(1);
    expect(ghost[0]).toContain('data-tip="Drunk 4 after this card"');
    expect(ghost[0]).toMatch(/aria-label="Drunk 4 after this card\. Next turn: bill 2, [^"]*"/);
    expect(text(markup)).not.toMatch(/FEWER SPEND|DRUNK STAYS|CLOSED BY THIS DRINK/);
  });

  it("stamps the Blurred card with what rule 167 leaves it, and the Attack cards that will miss while Reeling", async () => {
    await assets();
    const store = at("bill-paid", 3);
    const e = enc(store);
    expect(e.bill.reeling).toBe(true);
    const markup = render(store);
    for (const h of e.hand) {
      const lift = tagsWith(markup, { "data-select": String(h.uid) })[0]!;
      expect(lift.includes('data-blurred="true"'), h.name).toBe(h.blurred);
      expect(lift.includes('data-misses="true"'), h.name).toBe(h.type === "attack" && !h.blurred);
    }
    expect(e.hand.filter((h) => h.blurred).map((h) => h.name)).toEqual(["Haymaker"]);
    expect(inner(markup, 'data-blurred-stamp="true"')).toBe(`BLURRED ${blurWords(e.bill.blurred)}`);
    expect(blurWords(e.bill.blurred)).toBe("CAN'T PLAY OR SPEND THIS TURN");
    expect(tagsWith(markup, { "data-blur-smear": "true" })).toHaveLength(1);
    expect(tagsWith(markup, { "data-misses-stamp": "true" })).toHaveLength(e.hand.filter((h) => h.type === "attack" && !h.blurred).length);
    expect(tagsWith(markup, { "data-reeling": "true" })).toHaveLength(1);
  });

  it("says what Iron Liver and Rosa's Tab leave a Blurred card", async () => {
    await assets();
    const liver = enc(at("client-bill-iron-liver", "end"));
    expect(blurWords(liver.bill.blurred)).toBe("PLAYS FOR +1 ENERGY · CAN'T SPEND");
    const haymaker = liver.hand.find((h) => h.blurred)!;
    expect([haymaker.cost, haymaker.playable]).toEqual([3, true]);
    const rosa = enc(at("client-bill-rosas-tab", "end"));
    expect(blurWords(rosa.bill.blurred)).toBe("CAN'T PLAY · SPENDS AS 1 WILD");
  });

  it("marks a turn's Blur and Reeling, and an Attack's miss, at the events they belong to", () => {
    const session = exampleSession(noir, "bill-paid", 2);
    const endKey = session.obs().legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 1)!.key;
    const end = session.act(endKey, []);
    if (!end.ok) throw new Error("end refused");
    if (end.after.screen.view !== "encounter") throw new Error("not in the encounter");
    const haymaker = end.after.screen.hand.find((h) => h.name === "Haymaker")!.uid;
    expect(end.replay.marks).toEqual<Mark[]>([{ mark: "blurred", card: haymaker }, { mark: "reeling" }]);
    const laid = layoutReplay(end.from, end.replay.events, [], "normal", end.replay.marks ?? []).cues;
    const where = (m: Mark["mark"]) => laid.findIndex((c) => c.cue.t === "mark" && c.cue.mark.mark === m);
    const blur = where("blurred");
    const before = laid[blur - 1]!.cue;
    expect(before.t === "event" && before.event.e === "cardMoved" && before.event.card === haymaker && before.event.to === "hand").toBe(true);
    const reel = laid[where("reeling")]!;
    expect(reel.cue.t === "mark" && reel.cue.within.at(-1)).toBe("turnStart");
    expect(laid[where("reeling") + 1]!.cue).toMatchObject({ t: "block", block: "turnStart", edge: "end" });

    // Needle Beer is an Attack: played while Reeling, it misses (rule 170), and the mark follows it to the play point.
    const beer = end.after.screen.hand.find((h) => h.name === "Needle Beer")!;
    const play = end.after.legal.find((l) => l.action.t === "play" && l.action.card === beer.uid)!;
    const r = session.act(play.key, []);
    if (!r.ok || play.action.t !== "play") throw new Error("play refused");
    expect(r.replay.marks).toEqual<Mark[]>([{ mark: "missed", card: beer.uid, target: play.action.target }]);
    const cues = layoutReplay(r.from, r.replay.events, [], "normal", r.replay.marks ?? []).cues;
    const miss = cues.findIndex((c) => c.cue.t === "mark");
    const moved = cues[miss - 1]!.cue;
    expect(moved.t === "event" && moved.event.e === "cardMoved" && moved.event.from === "hand" && moved.event.to === "resolving").toBe(true);
    expect(r.after.screen.view === "encounter" && r.after.screen.bill.reeling).toBe(false);
  });
});
