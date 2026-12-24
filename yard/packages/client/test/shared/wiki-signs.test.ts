// The questions the wiki answers about a sign on the screen or about the save (games/four-dollars/wiki/questions.ts), each
// proved by what the client draws or keeps, and by what the engine then does. The others are played by the game's own
// test (games/four-dollars/test/wiki-questions.test.ts), which reads the names given to `proves` here: a question proved
// in neither place fails there. A drawing's words ("the lemon") hold for the drawing as it is: `drawn` keeps a piece of
// its path, so one drawn anew fails here until its question has been read again.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BoardLead, GameState, LeadView, RunExample } from "@yard/core";
import { buildRunExampleState, leadId, observe, runRunExample } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SOUR_DAYS } from "../../../../games/four-dollars/wiki/numbers.ts";
import { QUESTIONS } from "../../../../games/four-dollars/wiki/questions.ts";
import { inCase, card, endTurn, expect as check } from "../../../wiki/src/examples/dsl.ts";
import { tellChip } from "../../src/encounter/chips.ts";
import { LeadCard } from "../../src/run/LeadCard.tsx";
import { TitlePage } from "../../src/run/TitlePage.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { eventsOf } from "../../src/shared/preview/preview.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { SYMBOLS } from "../../src/shared/theme/symbols.ts";
import type { SymbolName } from "../../src/shared/theme/symbols.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Symbols } from "../../src/shared/ui/Glyph.tsx";
import { assets } from "../encounter/helpers.ts";
import { testStore } from "./store-runs.ts";

const answers = new Map(Object.values(QUESTIONS).flatMap((qs) => qs.map((q) => [q.id, q] as const)));
/** One question's proof, under the question and its answer. */
const proves = (id: string, proof: () => void | Promise<void>): void => {
  const q = answers.get(id);
  it(`${id}: ${q?.q ?? "no such question"} ${q?.a ?? ""}`, async () => {
    expect(q, "a question of the wiki").toBeDefined();
    await proof();
  });
};

const SAL = "a1_9_big_sal";
const SORKIN = "a1_8_sorkin_writes_everything_down";
const TAR = "a1_7_tar_street";
const MIDPOINT = "a1_midpoint_the_jungle_under_the_viaduct";
const open = (lead: string, lastDay: number, soured = false): BoardLead => ({ lead: leadId(lead), lastDay, soured });
const run = (start: RunExample["setup"]["start"], board: readonly BoardLead[]): GameState => buildRunExampleState(noir, { difficulty: "regular", seed: 1, start, board }).state;
const leadsOf = (s: GameState): readonly LeadView[] => {
  const { screen } = observe(noir, s);
  if (screen.view !== "board") throw new Error("not a map");
  return screen.leads;
};
/** A lead's card on the map on day 5. */
async function cardOf(lead: string, lastDay: number): Promise<string> {
  await assets();
  const { store } = testStore();
  const s = run({ at: "board", day: 5 }, [open(lead, lastDay), open(MIDPOINT, 11)]);
  const l = leadsOf(s).find((x) => x.lead === lead)!;
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(LeadCard, { lead: l, obs: observe(noir, s), content: noir.content, must: false, follow: true, arrived: true, lifting: false, onFollow: () => {}, style: {} })));
}
/** The leads the morning after a lead's last day, with the casebook. */
const after = (lead: string) => {
  const s = run({ at: "morning", day: 6 }, [open(lead, 5), open(MIDPOINT, 11)]);
  return { lead: leadsOf(s).find((l) => l.lead === lead), flags: s.run.flags };
};
/** A sign's drawing has this piece in it, and the markup draws that sign. */
function drawn(markup: string, name: SymbolName, piece: string): void {
  expect(SYMBOLS[name].svg, `${name} is still drawn as its question says`).toContain(piece);
  expect(markup, `${name} is on the screen`).toContain(piece);
}
const DIAMOND = "M12 3.2L20.8 12L12 20.8L3.2 12z";
const LEMON = "M3 13.6C3 8.6 7 4.6 12.4 4.6";
const SNOWFLAKE = "M12 1.6v20.8M9 3.4l3 3 3-3";

describe("the questions the wiki answers about what is on the screen", () => {
  proves("wild-look", () => {
    drawn(renderToStaticMarkup(createElement(Symbols, { symbols: ["wild"] })), "wild", DIAMOND);
    // A Bathtub Gin's wild goes on the first step of every case that opens with one step for symbols, whichever it asks for.
    const gins = ["G1", "G2", "G3", "G4", "G5"];
    const asked = new Set<string>();
    for (const c of Object.values(noir.content.cases)) {
      const goals = c.beats[0]!.steps.length === 1 ? c.beats[0]!.steps[0]!.goals : [];
      const goal = goals.length === 1 && goals[0]!.goal === "symbols" ? goals[0]! : null;
      if (goal === null || goal.count < 2) continue;
      const ran = runRunExample(noir, { kind: "run", id: "wild", title: "", teaches: [], setup: inCase(c.id, { act: c.act, deck: gins.map((l) => card(l, "bathtub_gin")), shuffles: [gins, gins] }), script: [endTurn("G1")] });
      // Not where the case ends a turn in its own way, or puts a card of its own in the deck.
      if (ran.trace.length === 0) continue;
      // As he lays it down: somebody may take it off again before the turn is out (Lot Thirty-One's bidders).
      const did = [...eventsOf(ran.trace[0]!.events)].map(({ e }) => e);
      // Nor where a card pays what it costs, whatever it shows (Lot Thirty-One).
      if (did.some((e) => e.e === "spent" && e.symbols.length === 0)) continue;
      const put = did.find((e) => e.e === "placed");
      expect(put, `a wild on ${c.id}'s first step`).toMatchObject({ step: c.beats[0]!.steps[0]!.key, n: 1 });
      for (const symbol of goal.accepts) asked.add(symbol);
    }
    expect([...asked].sort()).toEqual(["book", "boot", "key", "lens", "lips"]);
  });

  proves("door-sign", () => {
    const five = ["J1", "J2", "J3", "J4", "J5"];
    const setup = inCase("ninth_street_shakedown", { deck: five.map((l) => card(l, "jab")), shuffles: [five, five, five, five], enemies: { Mugger: 1, Pickpocket: 2, Mack: 3, Second: 4 } });
    const ran = runRunExample(noir, { kind: "run", id: "door", title: "", teaches: [], setup, script: [endTurn(), endTurn(), endTurn(), check({ check: "enemies", are: ["Mugger", "Pickpocket", "Mack", "Second"] })] });
    expect(ran.failures).toEqual([]);
    const tell = (s: GameState) => {
      const { screen } = observe(noir, s);
      return screen.view === "encounter" ? screen.scene.tell : null;
    };
    const [one, two, three] = ran.trace.map((t) => tell(t.before));
    expect([one, two]).toEqual([null, null]);
    const chip = tellChip(three!);
    expect([chip.sym, chip.n, chip.faces.length]).toEqual(["arrive", "2", 2]);
  });

  proves("lead-dots", async () => {
    for (const lastDay of [5, 6, 8]) {
      const markup = await cardOf(SORKIN, lastDay);
      expect(markup).toContain(`data-lead-days="${lastDay - 5 + 1}"`);
      expect(markup).toMatch(new RegExp(`class="by-day"[^>]*data-by-day="${lastDay}"[^>]*>${lastDay}<`));
      expect(markup.includes('data-last="true"')).toBe(lastDay === 5);
    }
  });

  proves("cold-ignore", async () => {
    // Every lead that can go cold does one of the three, and the two that do more than go have their sign.
    const kinds = new Set(Object.values(noir.content.leads).map((l) => l.cold.cold));
    expect([...kinds].sort()).toEqual(["consequence", "sour", "vanish"]);
    expect(await cardOf(SORKIN, 7)).not.toContain("data-cold=");
    drawn(await cardOf(SAL, 7), "sour", LEMON);
    drawn(await cardOf(TAR, 7), "consequence", SNOWFLAKE);
  });

  proves("just-gone", async () => {
    expect(await cardOf(SORKIN, 7)).not.toContain("data-cold=");
    expect(after(SORKIN).lead).toBeUndefined();
    // Nothing else: the casebook is what it is with no such lead.
    expect(after(SORKIN).flags).toEqual(run({ at: "morning", day: 6 }, [open(MIDPOINT, 11)]).run.flags);
  });

  proves("lemon", async () => {
    drawn(await cardOf(SAL, 7), "sour", LEMON);
    const back = after(SAL).lead!;
    expect([back.soured, back.lastDay - 6 + 1, back.pays.some((p) => p.card)]).toEqual([true, SOUR_DAYS, false]);
  });

  proves("snowflake", async () => {
    const markup = await cardOf(TAR, 7);
    drawn(markup, "consequence", SNOWFLAKE);
    expect(markup).toMatch(/data-cold="consequence"/);
    expect(after(TAR).lead).toBeUndefined();
    expect(after(TAR).flags).toContain("fire_unanswered");
  });

  proves("save-run", () => {
    const storage = memoryStore();
    const page = () => {
      const store = new Store({ game: noir, clock: new ManualClock(), storage, strict: true, randomSeed: () => 1 });
      store.setSettings({ speed: "instant" });
      return store;
    };
    const first = page();
    first.newRun("regular");
    const key = first.getSnapshot().obs!.legal[0]!.key;
    first.press(key);
    const was = first.getSnapshot().obs;
    const later = page();
    expect(later.continueRun()).toBe(true);
    expect(later.getSnapshot().obs).toEqual(was);
  });
});
