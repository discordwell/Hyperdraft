// The screens between fights read by eye (screen R4, 2026-12-05): what each
// draws as a symbol or a number is the observation's, never a sentence parsed
// and never a guess, and the sentences the old screens printed are gone from
// rest (each is a tooltip or a click away). Rendered to markup in Node.

import { describe, expect, it } from "vitest";
import type { DeckEntry, Observation, RunExample } from "@yard/core";
import { newRun, relicId, runRunExample, seed } from "@yard/core";
import { A1_2, noir } from "@yard/content-noir";
import { act, card } from "../../../wiki/src/examples/dsl.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";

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
