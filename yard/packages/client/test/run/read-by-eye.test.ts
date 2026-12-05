// The screens between fights read by eye (screen R4, 2026-12-05): what each
// draws as a symbol or a number is the observation's, never a sentence parsed
// and never a guess, and the sentences the old screens printed are gone from
// rest (each is a tooltip or a click away). Rendered to markup in Node.

import { describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { leadHooks, noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

function at(example: string, when: (o: Observation) => boolean) {
  for (let i = 0; i < 80; i++) {
    const t = testStore();
    t.store.load(exampleSession(noir, example, i));
    t.clock.advance(400);
    t.store.timeline.finish();
    t.clock.advance(400);
    const o = t.store.getSnapshot().obs!;
    if (when(o)) return { ...t, obs: o };
  }
  throw new Error(`${example} never reaches the moment asked`);
}

const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

describe("the board", () => {
  it("draws each lead's pays, days and going cold from the observation, its hook from the content, and its text only when turned over", async () => {
    await assets();
    const { store, obs } = at("a-full-board", (o) => o.screen.view === "board");
    if (obs.screen.view !== "board") throw new Error("not a board");
    const markup = unescape(render(store));
    for (const l of obs.screen.leads) {
      const card = markup.slice(markup.indexOf(`data-lead-id="${l.lead}"`));
      const end = card.indexOf("</article>");
      const one = card.slice(0, end);
      expect(one, l.lead).toContain(`data-pays="${l.reward}"`);
      for (const p of l.pays) expect(one, l.lead).toContain(`data-pay-gold="${p.gold}"`);
      expect(one.includes("data-pay-card"), `${l.lead} pays a card`).toBe(l.pays.some((p) => p.card));
      expect(one.includes("data-pay-relic"), `${l.lead} pays a relic`).toBe(l.pays.some((p) => p.relic));
      expect(one, l.lead).toContain(`data-lead-days="${l.lastDay - obs.run.day + 1}"`);
      if (l.goesCold.cold === "never") expect(one).not.toContain("data-cold=");
      else expect(one, l.lead).toContain(`data-cold="${l.goesCold.cold}"`);
      expect(one, l.lead).toContain(leadHooks[l.lead]!);
      // The whole text is a click away, not on the card at rest.
      expect(one, l.lead).not.toContain(l.text);
    }
    // The old card's labels and the calendar's words are gone.
    for (const gone of ["OPEN TO", "PAYS", "IF COLD", "ELITE", "YOUR DECK", "OFF DUTY", "Uses the day and 1 off duty", "TODAY", "BOSS"]) expect(markup).not.toContain(`>${gone}<`);
  });

  it("closes a day off the observation does not allow, with why in its words, and opens one it does", async () => {
    await assets();
    const open = at("rest-and-walk-the-beat", (o) => o.screen.view === "board" && legalOf(o, "offDuty").length > 0);
    const markup = render(open.store);
    expect(tagsWith(markup, { "data-duty-closed": "rest" })).toHaveLength(0);
    const walk = at("rest-and-walk-the-beat", (o) => o.screen.view === "board" && legalOf(o, "offDuty").length === 0 && legalOf(o, "walkBeat").length > 0);
    const closed = unescape(render(walk.store));
    for (const what of ["rest", "study", "fence"]) expect(tagsWith(closed, { "data-duty-closed": what })).toHaveLength(1);
    expect(closed).toContain("No days off are left in this act.");
  });
});

describe("Study", () => {
  it("shows each card once, its upgrade marked on it, and the card is the button that upgrades it", async () => {
    await assets();
    const { store, obs } = at("study", (o) => o.screen.view === "study");
    if (obs.screen.view !== "study") throw new Error("not in Study");
    const markup = render(store);
    for (const up of obs.screen.upgrades) {
      const key = legalOf(obs, "upgrade").find((l) => l.action.card === up.uid)!.key;
      const slot = markup.slice(markup.indexOf(`data-card-uid="${up.uid}"`));
      const one = slot.slice(0, slot.indexOf("study-slot", 20) > 0 ? slot.indexOf("study-slot", 20) : slot.length);
      expect(one, up.name).toContain(`data-action-key="${key.replace(/"/g, "&quot;")}"`);
      expect(one.includes('data-up="new"') || one.includes('data-up="cost"'), `${up.name}: its change is marked`).toBe(true);
    }
    expect(markup.split('class="study-slot"').length - 1).toBe(obs.screen.upgrades.length);
    expect(markup).not.toMatch(/>UPGRADE [A-Z]/);
  });
});
