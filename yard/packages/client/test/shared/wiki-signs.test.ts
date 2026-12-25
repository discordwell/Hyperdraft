// The questions the wiki answers about a sign on the screen or about the save (games/four-dollars/wiki/questions.ts), each
// proved by what the client draws or keeps, and by what the engine then does; those about UNDO are wiki-undo.test.ts'. The
// others are played by the game's own test (games/four-dollars/test/wiki-questions.test.ts), which reads the names given to
// `proves` here: a question proved in neither place fails there. A drawing's words ("the wilted plant") hold for the drawing as it is: `drawn` keeps a piece of
// its path, so one drawn anew fails here until its question has been read again.

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Action, BoardLead, DeckEntry, GameState, LeadView, RunExample, RunExampleSetup } from "@yard/core";
import { actionKey, buildRunExampleState, caseId, endTurnPlan, leadId, observe, relicId, runRunExample, spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { SOUR_DAYS, SOUR_DAYS_HARD, SOUR_FEWER } from "../../../../games/four-dollars/wiki/numbers.ts";
import { QUESTIONS } from "../../../../games/four-dollars/wiki/questions.ts";
import { inCase, card, endTurn, expect as check, play } from "../../../wiki/src/examples/dsl.ts";
import { tellChip } from "../../src/encounter/chips.ts";
import { heartOf } from "../../src/encounter/plan.ts";
import { LeadCard, SOURED, daysOf } from "../../src/run/LeadCard.tsx";
import { DaysOff } from "../../src/run/hub/dayoff.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { Store } from "../../src/shared/app/store.ts";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { eventsOf } from "../../src/shared/preview/preview.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import type { Session } from "../../src/shared/session/session.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { SYMBOLS } from "../../src/shared/theme/symbols.ts";
import type { SymbolName } from "../../src/shared/theme/symbols.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { Corner } from "../../src/shared/ui/Corner.tsx";
import { Symbols } from "../../src/shared/ui/Glyph.tsx";
import { RarityCorner } from "../../src/shared/ui/card/rarity.tsx";
import { cardName } from "../../src/shared/ui/card/words.ts";
import { printedCard } from "../../src/shared/wiki/pages.ts";
import { assets, enc, frameAt, render, tagsWith } from "../encounter/helpers.ts";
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
const run = (start: RunExample["setup"]["start"], board: readonly BoardLead[], more: Partial<RunExampleSetup> = {}): GameState => buildRunExampleState(noir, { difficulty: "regular", seed: 1, start, board, ...more }).state;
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
const after = (lead: string, more: Partial<RunExampleSetup> = {}) => {
  const s = run({ at: "morning", day: 6 }, [open(lead, 5), open(MIDPOINT, 11)], more);
  return { lead: leadsOf(s).find((l) => l.lead === lead), flags: s.run.flags };
};
/** A sign's drawing has this piece in it, and the markup draws that sign. */
function drawn(markup: string, name: SymbolName, piece: string): void {
  expect(SYMBOLS[name].svg, `${name} is still drawn as its question says`).toContain(piece);
  expect(markup, `${name} is on the screen`).toContain(piece);
}
/** The lens, the first of the four in it. */
const FOUR = "M5.4 .8a4.7 4.7 0 1 0 0 9.4";
/** The flower that hangs its head. */
const WILTED = "M3.4 5.2C5.5 5.3 6.9 6.9 6.9 9";
const SNOWFLAKE = "M12 1.6v20.8M9 3.4l3 3 3-3";

// ---- a fight or a map on the page --------------------------------------------------------------------------------------------

const jabs = (n: number) => Array.from({ length: n }, (_, i) => card(`J${i + 1}`, "jab"));
const labels = (deck: readonly DeckEntry[]): string[] => deck.map((d) => d.label);
/** A case as the game starts it, the first hand drawn as the deck is listed. */
function fight(c: string, deck: readonly DeckEntry[], more: Partial<Parameters<typeof inCase>[1]> = {}): RunExampleSetup {
  const s = inCase(c, { deck, shuffles: [labels(deck)], ...more });
  return s.start.at === "case" ? { ...s, start: { at: "case", day: s.start.day, case: s.start.case, soured: false } } : s;
}
const stateOf = (s: RunExampleSetup): GameState => buildRunExampleState(noir, s).state;
function shown(state: GameState): { readonly store: Store; readonly session: Session } {
  const t = testStore();
  const session = saveSession(noir, state);
  t.store.load(session);
  t.clock.advance(400);
  return { store: t.store, session };
}
/** Does the first thing of the kind that can be done now. */
function does(s: Session, is: (a: Action) => boolean): void {
  const l = s.obs().legal.find((x) => is(x.action));
  if (l === undefined) throw new Error("nothing of the kind can be done now");
  expect(s.act(l.key).ok).toBe(true);
}
const fightOf = (s: Session) => {
  const { screen } = s.obs();
  if (screen.view !== "encounter") throw new Error(`no fight: ${screen.view}`);
  return screen;
};
const ends = (s: Session, ...spent: readonly number[]): void => expect(s.act(actionKey(spendAction(fightOf(s).hand.map((h) => h.uid).filter((u) => spent.includes(u))))).ok).toBe(true);
const NINTH = "ninth_street_shakedown";
const page = (store: Store, what: ReactElement): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frameAt(1728, 934) }, what)));


describe("the questions the wiki answers about what is on the screen", () => {
  proves("wild-look", () => {
    drawn(renderToStaticMarkup(createElement(Symbols, { symbols: ["wild"] })), "wild", FOUR);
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
    drawn(await cardOf(SAL, 7), "sour", WILTED);
    drawn(await cardOf(TAR, 7), "consequence", SNOWFLAKE);
  });

  proves("just-gone", async () => {
    expect(await cardOf(SORKIN, 7)).not.toContain("data-cold=");
    expect(after(SORKIN).lead).toBeUndefined();
    // Nothing else: the casebook is what it is with no such lead.
    expect(after(SORKIN).flags).toEqual(run({ at: "morning", day: 6 }, [open(MIDPOINT, 11)]).run.flags);
  });

  proves("sour-look", async () => {
    drawn(await cardOf(SAL, 7), "sour", WILTED);
    // His money and his relic as before, and so many cards fewer. Regressions: the sign of a lead that sours, the soured lead's sign and the
    // lead's days said it pays no card; then "3 cards, not 5", which was one off with a relic that changes the offer, and
    // "2 more days" for the one day it has on Hard (2026-12-24).
    const offers = (l: LeadView): number => l.pays[0]!.takes[0]!.slots.length;
    const seen = ([["regular", SOUR_DAYS], ["hard", SOUR_DAYS_HARD]] as const).flatMap(([difficulty, days]) => [[], ["pawnbrokers_loupe"], ["retainer"]].map((held) => {
      const more = { difficulty, relics: held.map(relicId) };
      const back = after(SAL, more).lead!, fresh = leadsOf(run({ at: "board", day: 5 }, [open(SAL, 7), open(MIDPOINT, 11)], more)).find((l) => l.lead === SAL)!;
      expect([back.soured, back.lastDay - 6 + 1], difficulty).toEqual([true, days]);
      expect(daysOf(fresh, 5).after).toContain(`It stays ${days} more ${days === 1 ? "day" : "days"}.`);
      expect([back, fresh].map((l) => l.pays.map((p) => [p.goldRange, p.relic, p.takes.length]))).toEqual(Array(2).fill([[{ min: 28, max: 40 }, true, 1]]));
      for (const said of [daysOf(fresh, 5).after, SOURED, SYMBOLS.sour.line]) expect(said).toContain(`with ${SOUR_FEWER} fewer cards to choose from`);
      return [offers(fresh), offers(fresh) - offers(back)];
    }));
    expect(new Set(seen.map(([whole]) => whole)).size).toBe(3);
    expect(seen.map(([, fewer]) => fewer)).toEqual(Array(6).fill(SOUR_FEWER));
    // Whatever sours is a hard case's, so this holds for every lead that sours.
    const sours = Object.values(noir.content.leads).filter((l) => l.cold.cold === "sour");
    expect(sours.length).toBeGreaterThan(5);
    expect(sours.every((l) => l.target.kind === "case" && noir.content.cases[l.target.case]!.tier === "elite")).toBe(true);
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

  proves("fist-what", async () => {
    await assets();
    // Two on Ninth Street, and two more to come: barred, with no hat.
    const ninth = render(shown(stateOf(fight(NINTH, jabs(5)))).store);
    expect(tagsWith(ninth, { "data-fist-barred": "true" })).toHaveLength(1);
    expect(ninth).not.toMatch(/data-fist="\d/);
    // The wine cellar has nobody behind the ones there: a hat for each, and beaten they close it.
    const cellar = fight("wine_cellar", [card("Shot", "shot_of_rye"), card("BrawlA", "bar_brawl"), card("BrawlB", "bar_brawl"), ...jabs(2)], { day: 5 });
    const { store } = shown(stateOf(cellar));
    const wine = render(store);
    expect(tagsWith(wine, { "data-fist": String(enc(store).enemies.length) })).toHaveLength(1);
    expect(wine).not.toContain("data-fist-barred");
    expect(runRunExample(noir, { kind: "run", id: "fist", title: "", teaches: [], setup: cellar, script: [play("Shot"), play("BrawlA"), play("BrawlB"), check({ check: "ended", result: "victory", way: "passed" })] }).failures).toEqual([]);
  });

  proves("paired-chain", async () => {
    await assets();
    const chains = (deck: readonly DeckEntry[], relics: readonly string[]) => tagsWith(render(shown(stateOf(fight(NINTH, deck, { relics: relics.map((r) => relicId(r)) }))).store), { "data-pair-tie": "true" });
    const others = [card("Duck", "duck"), card("Sweet", "sweet_talk"), card("Snoop", "snoop")] as const;
    const together = [...jabs(2), ...others];
    const apart = [card("J1", "jab"), others[0], card("J2", "jab"), others[1], others[2]];
    // Matchbook asks for a card that becomes Paired; without it nobody does.
    expect(chains(together, ["matchbook"])).toHaveLength(1);
    expect(chains(together, ["matchbook"])[0]).toContain("They share a symbol. Matchbook wants that.");
    expect(chains(together, [])).toEqual([]);
    expect(chains(apart, ["matchbook"])).toEqual([]);
  });

  proves("justin-arrow", async () => {
    await assets();
    const { store, session } = shown(stateOf(fight(NINTH, jabs(5))));
    const markup = () => render(store);
    const marks = () => tagsWith(markup(), { "data-just-in-mark": "true" }).length;
    const gray = () => tagsWith(markup(), { "data-chip-later": "true" });
    const moves = () => enc(store).enemies.map((e) => e.intent?.text);
    /** The HP one more end of the turn costs. */
    const costs = (): number => {
      const { hp } = session.obs().run;
      ends(session);
      store.load(session);
      return hp - session.obs().run.hp;
    };
    // The case opens: each one does nothing, the pause, and behind an arrow his moves, every one gray.
    const foes = enc(store).enemies.length;
    const arrow = /d="([^"]+)"/.exec(SYMBOLS.chevron.svg)![1]!;
    expect(marks()).toBe(foes);
    const [pause, behind] = markup().split('data-just-in-mark="true"')[1]!.split('data-chip-later="true"')[0]!.split(arrow);
    expect([pause!.includes(/<rect[^>]*>/.exec(SYMBOLS.hesitate.svg)![0].slice(0, 20)), behind !== undefined]).toEqual([true, true]);
    expect(gray().length).toBeGreaterThanOrEqual(foes);
    for (const chip of gray()) expect(chip).toContain("grayscale");
    const shows = moves();
    expect(costs()).toBe(0);
    // The turn after, the same moves with no arrow and no gray, and they land.
    expect([marks(), gray(), moves()]).toEqual([0, [], shows]);
    expect(costs()).toBeGreaterThan(0);
    // Mayor Hale has been in the room a while: he shows what he does now, and behind an arrow of its own the move after.
    const special = shown(stateOf({ ...fight("the_mayors_special", jabs(5), { act: 2, day: 5 }), start: { at: "case", day: 5, case: caseId("the_mayors_special"), soured: false, acting: true } })).store;
    const hale = enc(special).enemies.find((e) => e.next !== undefined)!;
    expect([hale.justIn, hale.intent === null]).toEqual([false, false]);
    const ahead = render(special).split(`data-ahead-of="${hale.uid}"`)[1]!;
    expect(ahead).toContain(arrow);
    expect(ahead).toContain('data-chip-later="true"');
  });

  proves("rarity-corner", async () => {
    await assets();
    const { store } = testStore();
    const corner = (rarity: "common" | "uncommon" | "rare") => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(RarityCorner, { rarity, w: 200, radius: 0 })));
    const [DIAMOND, STAR] = ["M5 0.7L9.3 5L5 9.3L0.7 5Z", "M5 0.2L6.08 3.52L9.57 3.52"];
    expect(corner("common")).toBe("");
    for (const piece of ["var(--rarity-uncommon)", DIAMOND]) expect(corner("uncommon")).toContain(piece);
    for (const piece of ["var(--rarity-rare)", STAR]) expect(corner("rare")).toContain(piece);
    const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
    const { uncommon, rare } = skin.color.card.rarity;
    for (const blue of [uncommon.fill, uncommon.frame]) expect(rgb(blue)[2], blue).toBeGreaterThan(rgb(blue)[0]);
    expect(rgb(rare.fill)[0]).toBeGreaterThan(rgb(rare.fill)[2]);
    // An upgrade is no corner: it is the + behind the name, on a card of any rarity.
    const jab = printedCard("jab")!;
    expect([cardName(jab), cardName({ ...jab, tierMark: { ...jab.tierMark, plus: 1 } })]).toEqual(["Jab", "Jab+"]);
  });

  proves("off-red", async () => {
    await assets();
    const deck = [card("CrossRef", "cross_reference"), card("IndexCards", "index_cards"), ...jabs(3)];
    let [red, plain] = [0, 0];
    for (let day = 3; day <= 10; day++) {
      const { store, session } = shown(stateOf({ difficulty: "regular", seed: 1, start: { at: "board", day }, deck, board: [open(TAR, 11), open(MIDPOINT, 11)], offDutyLeft: 3, encounters: [{ case: caseId("smoke_over_tar_street"), day: null, shuffles: [labels(deck)], picks: [], enemies: {} }] }));
      const board = () => {
        const { screen } = session.obs();
        if (screen.view !== "board") throw new Error(`no map: ${screen.view}`);
        return screen;
      };
      const usable = board().offDutyUsable;
      const [sign] = tagsWith(page(store, createElement(DaysOff, { board: board(), size: 26, ground: "dark" })), { "data-off-duty-left": String(usable) });
      const hot = sign!.includes('data-loses-one="true"');
      // The lead followed, its case closed and its card left: how many can be taken is one fewer if it was red, and the same if not.
      does(session, (a) => a.t === "follow" && a.lead === leadId(TAR));
      for (let turns = 0; session.obs().screen.view === "encounter" && turns < 9; turns++) ends(session, 1, 2);
      while (session.obs().screen.view === "reward") does(session, (a) => a.t === "skipCard" || a.t === "takeRelic");
      expect(session.obs().run.day).toBe(day + 1);
      expect(board().offDutyUsable, `day ${day}`).toBe(hot ? usable - 1 : usable);
      if (hot) red++;
      else plain++;
    }
    expect([red > 0, plain > 0]).toEqual([true, true]);
  });

  proves("casebook-number", async () => {
    await assets();
    const { store, session } = shown(stateOf(fight(NINTH, [card("Sucker", "sucker_punch"), ...jabs(4)])));
    const onTab = (): string | undefined => /data-control="casebook"[^]*?<small>(\d+)<\/small>/.exec(page(store, createElement(Corner)))?.[1];
    expect(onTab()).toBeUndefined();
    // “What they took” filled writes a line.
    ends(session, 1, 2);
    store.load(session);
    const lines = (): number => session.casebook().flatMap((d) => d.notes).length;
    const written = lines();
    expect(written).toBeGreaterThan(0);
    expect(onTab()).toBe(String(written));
    // The casebook opened (run/drawers/Casebook.tsx) reads them, and they stay in it.
    store.readCasebook();
    expect(onTab()).toBeUndefined();
    expect(lines()).toBe(written);
  });

  proves("glasses-heart", () => {
    /** Everybody in the room a turn already, and five Jabs. */
    const inside = (c: string, relics: readonly string[]) => stateOf(inCase(c, { deck: jabs(5), shuffles: [labels(jabs(5))], relics: relics.map((r) => relicId(r)) }));
    const heart = (state: GameState) => {
      const s = saveSession(noir, state);
      return heartOf(endTurnPlan(noir, state, "")!, fightOf(s), (u) => `Enemy ${u}`, state.run.hp);
    };
    const loses = (state: GameState): number => {
      const r = step(noir, state, spendAction([]));
      if (!r.ok) throw new Error("the turn doesn't end");
      return state.run.hp - r.state.run.hp;
    };
    const glasses = ["smoked_glasses"];
    // A Mugger's 4 and a Pickpocket's 6.
    const [bare, dark] = [inside(NINTH, []), inside(NINTH, glasses)];
    expect([heart(bare)?.loss, loses(bare)]).toEqual([10, 10]);
    expect([heart(dark)?.loss, loses(dark)]).toEqual([0, 10]);
    expect(heart(dark)?.unknown.map((u) => u.why)).toEqual(["hiddenIntents"]);
    // Tar Street's fire.
    const fire = inside("smoke_over_tar_street", glasses);
    expect([heart(fire)?.loss, loses(fire)]).toEqual([4, 4]);
  });
});
