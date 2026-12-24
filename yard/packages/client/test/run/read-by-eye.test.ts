// The screens between fights read by eye (screen R4, 2026-12-05): what each
// draws as a symbol or a number is the observation's, never a sentence parsed
// and never a guess, and the sentences the old screens printed are gone from
// rest (each is a tooltip or a click away). Rendered to markup in Node.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DeckEntry, Observation, RunExample } from "@yard/core";
import { legalActions, newRun, observe, relicId, runRunExample, seed, step } from "@yard/core";
import { A1_2, A1_9, BIG_SAL, BIG_SAL_OFFICE, cardWords, content, leadHooks, noir } from "@yard/content-noir";
import { act, card } from "../../../wiki/src/examples/dsl.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { salSpendGame } from "../encounter/sal-game.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { LeadCard } from "../../src/run/LeadCard.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";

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

/** The places between cases where a day off stands closed, by kind: the office's cot and desk (Act 1), the map's buildings. */
function closedDaysOff(store: Store): string {
  store.goHub({ at: "office" });
  const office = render(store);
  store.goHub({ at: "map" });
  const map = render(store);
  store.goHub({ at: "office" });
  return unescape(office + map);
}

describe("between cases", () => {
  it("draws each lead in the case file with its pays, days and going cold from the observation, its bringer's face and one speech from the story, and the marks of what it reads", async () => {
    await assets();
    const { store, obs } = at("a-full-board", (o) => o.screen.view === "board");
    if (obs.screen.view !== "board") throw new Error("not a board");
    store.goHub({ at: "file" });
    const markup = unescape(render(store));
    for (const l of obs.screen.leads) {
      const card = markup.slice(markup.indexOf(`data-lead-id="${l.lead}"`));
      const end = card.indexOf("</article>");
      const one = card.slice(0, end);
      expect(one, l.lead).toContain(`data-pays="${l.reward}"`);
      for (const p of l.pays) expect(one, l.lead).toContain(`data-pay-gold="${p.gold}"`);
      expect(one.includes("data-pay-card"), `${l.lead} pays a card`).toBe(l.pays.some((p) => p.card));
      expect(one.includes("data-pay-relic"), `${l.lead} pays a relic`).toBe(l.pays.some((p) => p.relic));
      // Teeth (gameplay-client-asks.md): an elite's take, one more card a choice of rares (LeadView.pays[].takes).
      expect([...one.matchAll(/data-pay-take="(\w+)"/g)].map((m) => m[1]), `${l.lead}'s takes`).toEqual(l.pays.flatMap((p) => p.takes.map((t) => t.tier)));

      expect(one, l.lead).toContain(`data-lead-days="${l.lastDay - obs.run.day + 1}"`);
      if (l.goesCold.cold === "never" || l.goesCold.cold === "vanishes") expect(one).not.toContain("data-cold=");
      else expect(one, l.lead).toContain(`data-cold="${l.goesCold.cold}"`);
      // A card whose title says it has no line (the words table, 2026-12-09: the Packard on Pier Nine's).
      if (leadHooks[l.lead] !== undefined) expect(one, l.lead).toContain(leadHooks[l.lead]!);
      // BUILD-WORDS W5: the speech is its bringer's, their face in its corner, and the card has no back to turn over.
      const words = cardWords(l.lead, null);
      if (words.says.length > 0) expect(one, l.lead).toContain(`data-said-by="${words.corner}"`);
      expect(one, l.lead).not.toContain("data-lead-text");
      // Rule 105: each flag it reads that the run has set is a mark, its meaning under the pointer, never a sentence on
      // the card. Regression (W5): the back said them after the lead's text.
      const marks = (content.leads[l.lead]?.reads ?? []).filter((f) => obs.run.flags.includes(f));
      expect([...one.matchAll(/data-mark="(\w+)"/g)].map((m) => m[1]), `${l.lead}'s marks`).toEqual(marks);
      for (const f of marks) expect(one).toContain(`aria-label=". ${obs.run.flagMeanings[f]}"`);
    }
    // The old card's labels and the calendar's words are gone.
    for (const gone of ["OPEN TO", "PAYS", "IF COLD", "ELITE", "YOUR DECK", "OFF DUTY", "Uses the day and 1 off duty", "TODAY", "BOSS"]) expect(markup).not.toContain(`>${gone}<`);
  });

  // Rule 100 (the one tuning, 2026-12-08, BRIEF 5.19): an elite's own card reward joins its take, one choice of a Habit,
  // a rare and 3 at elite odds; soured, the take alone. Trunk check B, defect 1: the take offers a Habit first (the
  // maintainer's ruling, 2026-12-07), and the tooltip had promised 3 rares. The known fault (trunk notes): the tooltip
  // said the content's offer size, 3, where the Retainer made the take 2; it says the run's now.
  it("draws an elite's take as one choice with its own card, counted with the relics held: the Retainer's is 1 fewer", async () => {
    await assets();
    const tip = (relics: readonly string[], soured: boolean): string => {
      const { store, obs } = boardOn(5, { followed: 2, lastOffDuty: 3 }, 4, { relics });
      if (obs.screen.view !== "board") throw new Error("not a board");
      const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
      s.run.relics = relics.map(relicId);
      s.screen = { screen: "board" };
      s.run.day = 5;
      s.run.leads = [{ lead: A1_9, lastDay: 7, soured }];
      s.run.offered = [A1_9];
      const lead = (observe(noir, s).screen as Extract<Observation["screen"], { view: "board" }>).leads[0]!;
      const markup = unescape(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(LeadCard, { lead, obs, content: store.game.content, must: false, follow: true, arrived: true, lifting: false, onFollow: () => {}, style: {} }))));
      expect(tagsWith(markup, { "data-pay-take": "power" })).toHaveLength(1);
      expect(tagsWith(markup, { "data-pay-card": "true" })).toHaveLength(0);
      expect(tagsWith(markup, { "data-pay-rare": "true" })).toHaveLength(1);
      return markup;
    };
    // In the words table's words (2026-12-09).
    expect(tip([], false)).toContain("When the case closes, you pick one of 5 cards: a Habit, a rare and 3 more, likelier to be rare.");
    const retainer = tip(["retainer"], false);
    expect(retainer).toContain("When the case closes, you pick one of 4 cards: a Habit, a rare and 2 more, likelier to be rare.");
    expect(retainer).not.toContain("of 5");
    expect(tip(["retainer"], true)).toContain("When the case closes, you pick one of 2 cards: a Habit and a rare.");
    expect(tip([], true)).toContain("When the case closes, you pick one of 3 cards: a Habit and 2 rares.");
  });

  it("puts every open lead on the map as a pin at its case's spot, a split lead's routes as two", async () => {
    await assets();
    const { store, obs } = at("a-full-board", (o) => o.screen.view === "board");
    if (obs.screen.view !== "board") throw new Error("not a board");
    store.goHub({ at: "map" });
    const markup = render(store);
    for (const l of obs.screen.leads) expect(tagsWith(markup, { "data-pin": l.lead }), l.lead).toHaveLength(Math.max(1, l.routes.length));
    expect(tagsWith(markup, { "data-district-name": "narrows" })).toHaveLength(1);
  });

  it("closes a day off the observation does not allow, with why in its words, and opens one it does", async () => {
    await assets();
    const open = at("rest-and-walk-the-beat", (o) => o.screen.view === "board" && legalOf(o, "offDuty").length > 0);
    expect(tagsWith(closedDaysOff(open.store), { "data-dayoff": "rest", "data-closed": "true" })).toHaveLength(0);
    const walk = at("rest-and-walk-the-beat", (o) => o.screen.view === "board" && legalOf(o, "offDuty").length === 0 && legalOf(o, "walkBeat").length > 0);
    const closed = closedDaysOff(walk.store);
    for (const what of ["rest", "study"]) expect(tagsWith(closed, { "data-dayoff": what, "data-closed": "true" }), what).toHaveLength(1);
    // The shop stands on the map, and a day with one way on has only that on it.
    expect(tagsWith(closed, { "data-dayoff": "fence" })).toHaveLength(0);
    expect(closed).toContain("No days off are left in this act.");
  });
});

/** A board on `day` with one lead open, as the act's record and the days off left make it (ruling 22's bars). */
function boardOn(day: number, actLog: { readonly followed: number; readonly lastOffDuty: number }, offDutyLeft = 4, opts: { readonly hp?: number; readonly relics?: readonly string[] } = {}) {
  const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
  s.run.relics = (opts.relics ?? []).map(relicId);
  s.screen = { screen: "board" };
  s.run.day = day;
  s.run.leads = [{ lead: A1_2, lastDay: day + 2, soured: false }];
  s.run.offered = [A1_2];
  s.run.actLog = { ...actLog };
  s.run.offDutyLeft = offDutyLeft;
  if (opts.hp !== undefined) s.run.hp = opts.hp;
  const t = testStore();
  t.store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  const o = t.store.getSnapshot().obs!;
  if (o.screen.view !== "board") throw new Error("not a board");
  return { store: t.store, board: o.screen, obs: o, state: s };
}

// Ruling 22 (2026-12-04, built in the retuning's engine): "Days off are earned, not taken up front": none before a lead
// is followed in the act and none on the day after another (rule 109). The board says which (`offDutyNot`) and how many
// can still be taken (`offDutyUsable`).
describe("the board's days off, earned (ruling 22)", () => {
  // BUILD-WORDS W4: a padlock where CLOSED stood, and its reason under the pointer in the words table's sentences
  // (new:office:padlock-no-lead and :padlock-yesterday), not the core's words the text game cites its rule after.
  it("closes every day off with a padlock and the table's reason before a lead is followed, and the day after a day off", async () => {
    await assets();
    const why = { 2: "Go out on a lead first. A day off takes a whole day of its own.", 5: "You can't take a day off two days running." } as const;
    for (const [day, log] of [[2, { followed: 0, lastOffDuty: 0 }], [5, { followed: 2, lastOffDuty: 4 }]] as const) {
      const { store, board, obs } = boardOn(day, log);
      expect(legalOf(obs, "offDuty"), `day ${day}`).toEqual([]);
      expect(board.offDutyNot, `day ${day}`).not.toBeNull();
      const markup = closedDaysOff(store);
      for (const what of ["rest", "study", "fence"]) expect(tagsWith(markup, { "data-dayoff": what, "data-closed": "true" }), `day ${day} ${what}`).toHaveLength(1);
      expect(markup, `day ${day}`).toContain(`aria-label="Rest: closed today. ${why[day]}"`);
      expect(markup, `day ${day}: no word CLOSED`).not.toMatch(/>CLOSED</);
      expect(tagsWith(markup, { "data-padlock": "true" }).length, `day ${day}: padlocks`).toBeGreaterThanOrEqual(3);
    }
    // Regression (Her Mark 4a's look, finding 7): the day after the cold open, which Acts 2 and 3 follow from the
    // office, "until you have followed a lead this act" read false. The cold open is not a lead (rule 107).
    expect(boardOn(2, { followed: 0, lastOffDuty: 0 }).board.offDutyNot).toBe("No day off until you have followed a lead after the cold open");
    // A lead followed, no day off yesterday: the cot opens.
    const { store } = boardOn(5, { followed: 2, lastOffDuty: 3 });
    expect(tagsWith(closedDaysOff(store), { "data-dayoff": "rest", "data-closed": "true" })).toHaveLength(0);
  });

  // Regression (a player's first half hour, 2026-12-23): how many days off are left was written nowhere but in the shop.
  it("shows how many days off can still be taken wherever a day is chosen, in red when any lead today would lose one", async () => {
    await assets();
    for (const [day, loses] of [[4, false], [9, true]] as const) {
      const { store, board } = boardOn(day, { followed: 4, lastOffDuty: 0 });
      expect(board.offDutyLosers).toEqual(loses ? board.leads.map((l) => l.lead) : []);
      for (const at of ["office", "map"] as const) {
        store.goHub({ at });
        const [sign, ...more] = tagsWith(render(store), { "data-off-duty-left": String(board.offDutyUsable) });
        expect(more, `${at}, day ${day}`).toEqual([]);
        expect(sign?.includes('data-loses-one="true"'), `${at}, day ${day}`).toBe(loses);
      }
    }
    expect(boardOn(9, { followed: 4, lastOffDuty: 0 }).board.offDutyUsable).toBeLessThan(boardOn(9, { followed: 4, lastOffDuty: 0 }).board.offDutyLeft);
  });

  // Screen look 5, defect 2 (2026-12-05): STUDY said the base economy's 2 while the Forged Library Card made Study give 3.
  it("says on Study's sign the upgrades the engine's Study gives, with the relics owned", async () => {
    await assets();
    for (const relics of [[], ["forged_library_card"]]) {
      const { store, obs, state } = boardOn(5, { followed: 2, lastOffDuty: 3 }, 4, { relics });
      const study = legalOf(obs, "offDuty").find((l) => l.action.t === "offDuty" && l.action.what === "study")!;
      const s = new Session(noir, structuredClone(state), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
      if (!s.act(study.key).ok) throw new Error("Study refused");
      const opened = s.obs().screen;
      if (opened.view !== "study") throw new Error("not in Study");
      const says = `Upgrade ${opened.left} ${opened.left === 1 ? "card" : "cards"}.`;
      expect(closedDaysOff(store), `${relics.join(",") || "no relic"}: Study gives ${opened.left}`).toContain(says);
    }
  });
});

// Ruling 23 (2026-12-04, built in the retuning's engine): "An elite's relic is a choice of two (the boss's is a choice
// of three), not one at random." The reward screen lays out a relic choice of any size from the observation.
describe("an elite's reward", () => {
  it("offers the elite's two relics, each the button that takes it, before the card, with no SKIP", async () => {
    await assets();
    // Big Sal's office with the ledger read, Sal alone at 1 HP: a blow at him fills his Defeat and the case closes.
    const { game, states } = salSpendGame();
    const read = states.find((x) => x.screen.screen === "encounter" && x.screen.enc.progress.beats.some((b) => b.steps.some((st) => st.key === "the_ledger" && st.filled)));
    const s = structuredClone(read!);
    if (s.screen.screen !== "encounter") throw new Error("not an encounter");
    s.screen.enc.enemies = s.screen.enc.enemies.filter((e) => e.enemy === BIG_SAL);
    s.screen.enc.enemies[0]!.hp = 1;
    s.screen.enc.enemies[0]!.block = 0;
    const blow = legalActions(game, s).find((l) => l.action.t === "play" && l.action.target !== null);
    expect(blow, "a blow at Sal in hand").toBeDefined();
    const r = step(game, s, blow!.action);
    if (!r.ok) throw new Error("refused");
    const t = testStore();
    t.store.load(new Session(game, r.state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    t.clock.advance(400);
    t.store.timeline.finish();
    const o = t.store.getSnapshot().obs!;
    if (o.screen.view !== "reward" || o.screen.choice.choice !== "eliteRelic") throw new Error(`not an elite's relic choice: ${o.screen.view}`);
    const options = o.screen.choice.options;
    expect(options).toHaveLength(noir.content.economy.eliteRelicOffer);
    const markup = render(t.store);
    expect(tagsWith(markup, { "data-region": "options", "data-choice": "eliteRelic" })).toHaveLength(1);
    for (const opt of options) {
      const key = legalOf(o, "takeRelic").find((l) => l.action.relic === opt.relic)!.key;
      const tile = markup.slice(markup.indexOf(`data-relic-id="${opt.relic}"`));
      expect(tile.slice(0, tile.indexOf("</button>")), opt.name).toContain(`data-action-key="${key.replace(/"/g, "&quot;")}"`);
    }
    expect(markup).not.toContain(">SKIP<");
  });

  // Trunk check B: the take's name was tested only as the engine's field (sim/test/elite-take.test.ts) once the
  // client's test went (deeff1a3); this reads it on the screen.
  // BUILD-WORDS W6 (2026-12-09): no heading over the cards; the elite's portrait heads the receipt and says whose take
  // they are. Regression: the take's screen headed the cards «BIG SAL'S TAKE».
  it("heads the take's receipt with the elite's portrait, and no heading over its cards", async () => {
    await assets();
    const { game, states } = salSpendGame();
    const read = states.find((x) => x.screen.screen === "encounter" && x.screen.enc.progress.beats.some((b) => b.steps.some((st) => st.key === "the_ledger" && st.filled)));
    let s = structuredClone(read!);
    if (s.screen.screen !== "encounter") throw new Error("not an encounter");
    s.screen.enc.enemies = s.screen.enc.enemies.filter((e) => e.enemy === BIG_SAL);
    s.screen.enc.enemies[0]!.hp = 1;
    s.screen.enc.enemies[0]!.block = 0;
    const blow = legalActions(game, s).find((l) => l.action.t === "play" && l.action.target !== null)!;
    // The blow closes the case; then take the first relic and skip the ordinary card until the take is offered.
    for (let next: typeof blow | undefined = blow, n = 0; next !== undefined && n < 6; n++) {
      const r = step(game, s, next.action);
      if (!r.ok) throw new Error("refused");
      s = r.state;
      const o = observe(game, s);
      if (o.screen.view === "reward" && o.screen.choice.choice === "card" && o.screen.choice.take !== null) break;
      next = legalActions(game, s).find((l) => l.action.t === "takeRelic" || l.action.t === "skipCard");
    }
    const t = testStore();
    const caseName = game.content.cases[BIG_SAL_OFFICE]!.name;
    const receipt = { caseName, way: "cracked" as const, heal: 0, hpAfter: s.run.hp, maxHp: s.run.maxHp, gold: 30, relics: [] };
    t.store.load(new Session(game, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE, receipt }));
    t.clock.advance(400);
    t.store.timeline.finish();
    const o = t.store.getSnapshot().obs!;
    if (o.screen.view !== "reward" || o.screen.choice.choice !== "card" || o.screen.choice.take === null) throw new Error(`not the take: ${o.screen.view}`);
    const markup = unescape(render(t.store));
    expect(markup).not.toContain('data-region="take"');
    expect(markup).not.toContain(o.screen.choice.take.toUpperCase());
    expect(tagsWith(markup, { "data-receipt-head": "bust/big_sal" })).toHaveLength(1);
  });
});

describe("Study", () => {
  // The lead, 2026-12-22, for a player whose one press upgraded the card beside the one he meant.
  it("shows equal cards once with their count, each as it is; a press picks one up large beside what it becomes, the change marked, and only the second upgrades it", async () => {
    await assets();
    const { store, obs } = at("study", (o) => o.screen.view === "study");
    if (obs.screen.view !== "study") throw new Error("not in Study");
    const markup = render(store);
    expect(markup).not.toContain('data-action-key="upgrade:');
    const keys = legalOf(obs, "upgrade");
    const said = new Map(obs.screen.upgrades.map((u) => [u.uid, JSON.stringify([u.name, u.text, u.cost, u.symbols])] as const));
    const slots = markup.slice(0, markup.indexOf('data-region="beside"')).split('class="study-slot"').slice(1);
    const shown = slots.map((one) => {
      const uid = keys.find((l) => one.includes(`data-pick-up="${l.key.replace(/"/g, "&quot;")}"`))!.action.card;
      // Regression (2026-12-24): the list drew each card as it would be, so a plain Duck stood there as DUCK+ before anything was done.
      const now = obs.run.deck.find((c) => c.uid === uid)!;
      expect([/data-up="/.test(one), one.includes("data-plus")], `${uid}: it stands as it is`).toEqual([false, now.tierMark.plus > 0]);
      const [says, all] = [said.get(uid)!, [...said.values()].filter((x) => x === said.get(uid)).length];
      expect(tagsWith(one, { "data-many": String(all) }), `${uid}: how many it stands for`).toHaveLength(all > 1 ? 1 : 0);
      return says;
    });
    expect([...shown].sort()).toEqual([...new Set(said.values())].sort());
    const first = legalOf(obs, "upgrade")[0]!.key;
    store.pickUp(first);
    expect(store.getSnapshot().obs).toEqual(obs);
    const up = render(store);
    expect(tagsWith(up, { "data-region": "picked-up" })).toHaveLength(1);
    const picked = up.slice(up.indexOf('data-region="picked-up"'));
    expect(tagsWith(picked, { "data-action-key": first })).toHaveLength(1);
    expect(/data-up="(new|cost|symbol)"/.test(picked), "what it becomes is marked").toBe(true);
    store.cancel();
    expect(render(store)).not.toContain('data-region="picked-up"');
  });
});

/** One of each: a deck's cards that say the same stand in a list once. */
const oneOfEach = <T extends { readonly name: string; readonly upgraded: boolean }>(cards: readonly T[]): readonly T[] => cards.filter((c, i) => cards.findIndex((d) => d.name === c.name && d.upgraded === c.upgraded) === i);

/** The `data-card-uid` of each Study slot drawn, in order. */
const slotUids = (markup: string): number[] => [...markup.matchAll(/class="study-slot" data-card-uid="(\d+)"/g)].map((m) => Number(m[1]));

// The owner, 2026-12-06 (BRIEF 5.9): "I should be able to back out if I want to check the study to see what I can
// upgrade before forcing a spend." Regressions from the peek look (2026-12-06).
describe("a day off looked at first", () => {
  it("Study keeps every card in its place after the first upgrade, the upgraded one ticked where it stood (defect 5)", async () => {
    await assets();
    // Study upgrades 1 since tune-economy (2026-12-06); the Forged Library Card makes it 2, so a first upgrade leaves one.
    const { store, obs } = boardOn(5, { followed: 2, lastOffDuty: 3 }, 4, { relics: ["forged_library_card"] });
    const look = store.currentSession()!.lookDayOff("study")!;
    if (look.screen.view !== "study") throw new Error("no Study look");
    store.askDayOff("study");
    const before = slotUids(render(store));
    const open = obs.run.deck.filter((c) => look.screen.view === "study" && look.screen.upgrades.some((u) => u.uid === c.uid));
    expect(before).toEqual(oneOfEach(open).map((c) => c.uid));
    // A card of which there is one, upgraded from the look: the day taken, the list unmoved.
    const pick = open.find((c, i) => i > 0 && open.filter((d) => d.name === c.name).length === 1)!.uid as number;
    expect(store.takeDayOff(legalOf(look, "upgrade").find((l) => l.action.card === pick)!.key)).toBeNull();
    const markup = render(store);
    expect(markup).toContain('data-day-mark="taken"');
    expect(slotUids(markup)).toEqual(before);
    expect(tagsWith(markup, { "data-card-uid": String(pick), "data-done": "true" })).toHaveLength(1);
  });

  it("Rest's look keeps the run's bar, says LOOKING and the HP the rest would leave, and holds its past-tense line back (defect 7)", async () => {
    await assets();
    const { store, obs } = boardOn(5, { followed: 2, lastOffDuty: 3 }, 4, { hp: 40 });
    expect(obs.run.hp).toBe(40);
    store.askDayOff("rest");
    const markup = unescape(render(store));
    const look = markup.slice(markup.indexOf('data-region="dayoff-look"'));
    expect(tagsWith(look, { "data-region": "run-bar" })).toHaveLength(1);
    expect(look).toContain('data-day-mark="look"');
    const heal = Number(/data-rest-heal="(\d+)"/.exec(look)![1]);
    expect(heal).toBeGreaterThan(0);
    expect(tagsWith(look, { "data-rest-hp": "40", "data-rest-after": String(Math.min(obs.run.maxHp, 40 + heal)) })).toHaveLength(1);
    expect(look).not.toContain('data-words="story"');
  });

  it("on a closed day Study and the Fence still open a look, marked CLOSED, nothing in it pressable, and the run untouched (defect 11)", async () => {
    await assets();
    const { store, obs } = boardOn(2, { followed: 0, lastOffDuty: 0 });
    expect(legalOf(obs, "offDuty")).toEqual([]);
    for (const what of ["study", "fence"] as const) {
      const closed = store.currentSession()!.lookClosedDayOff(what)!;
      store.askDayOff(what);
      const markup = render(store);
      const look = markup.slice(markup.indexOf('data-region="dayoff-look"'));
      expect(look, what).toContain('data-day-mark="closed"');
      expect(look, what).not.toContain("data-look-key=");
      expect(look, what).not.toContain("data-action-key=");
      if (what === "study" && closed.screen.view === "study") expect(slotUids(look)).toHaveLength(oneOfEach(closed.screen.upgrades).length);
      if (what === "fence" && closed.screen.view === "fence") for (const c of closed.screen.cards) expect(look, c.card.card).toContain(`data-offer="${c.card.card}"`);
      store.askDayOff(null);
    }
    expect(store.getSnapshot().obs).toEqual(obs);
    // Its sign is a button that opens the look, still marked CLOSED.
    store.goHub({ at: "map" });
    expect(tagsWith(render(store), { "data-ask-off": "fence" })).toHaveLength(1);
  });

  // Regression (2026-12-22): why a card can't be removed stood only in the browser's own title of a dead button, which a
  // finger never sees; pressed, such a card did nothing and said nothing.
  it("says at the dialog's foot why the shop won't take a card that is pressed", async () => {
    await assets();
    const { store } = testStore();
    const setup = (deck: readonly DeckEntry[]): RunExample["setup"] => ({ difficulty: "hard", seed: 1, start: { at: "board", day: 6 }, gold: 300, deck, board: [], offDutyLeft: 2 });
    const deck: readonly DeckEntry[] = [card("Hangover", "hangover"), card("Jab", "jab"), card("Duck", "duck")];
    const shop = runRunExample(noir, { kind: "run", id: "shop", title: "", teaches: [], setup: setup(deck), script: [act({ do: "fence" })] });
    store.load(new Session(noir, shop.trace.at(-1)!.after, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    const cards = store.getSnapshot().obs!.run.deck;
    const said = (name: string): string => {
      store.setRemoval({ pick: cards.find((c) => c.name === name)!.uid });
      const html = unescape(render(store));
      const dialog = html.slice(html.indexOf('data-region="remove-dialog"'));
      expect(tagsWith(dialog, { disabled: "" }).filter((t) => t.includes("data-card-uid")), "every card can be pressed").toEqual([]);
      // Regression (2026-12-22): marked `aria-disabled`, a mouse's press on it opened the wiki over the page and said no reason.
      expect(tagsWith(dialog, { "aria-disabled": "true" }).filter((t) => t.includes("data-card-uid")), "a press on a card is the page's own").toEqual([]);
      return dialog.replace(/<[^>]+>/g, " ");
    };
    expect(said("Hangover")).toContain("Hangover can't be taken out of your deck.");
    expect(said("Jab")).toContain("The shop won't take your last Attack.");
    expect(said("Duck")).toContain("Duck leaves your deck.");
    // Regression (2026-12-22): only the look at the shop could be left by Escape; on a visit the page held you in till BACK.
    expect(tagsWith(render(store), { "data-beside": "" })).toHaveLength(1);
    store.cancel();
    expect(store.getSnapshot().removal).toBeNull();
    expect(store.getSnapshot().screen).toBe("fence");
  });
});
