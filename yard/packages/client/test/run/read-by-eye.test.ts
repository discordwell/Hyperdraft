// The pages between fights read by eye: what each shows as a sign or a number is what is so, and what a press did not do it says why.

import { beforeAll, expect, it } from "vitest";
import type { DeckEntry, RunState } from "@yard/core";
import { relicId, runRunExample } from "@yard/core";
import { A1_2, noir } from "@yard/content-noir";
import { act, card } from "../../../wiki/src/examples/dsl.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { exampleState } from "../../src/shared/hooks/fixtures.ts";
import { assets, render, tagsWith } from "../encounter/helpers.ts";
import { morning, shown } from "../shared/stands.ts";

beforeAll(assets);
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** A morning with one lead open, on which a day off can be taken. */
const boardOn = (day: number, more: Partial<RunState> = {}) => {
  const { store } = shown(morning((run) => Object.assign(run, { day, leads: [{ lead: A1_2, lastDay: day + 2, soured: false }], offered: [A1_2], actLog: { ...run.actLog, followed: 4, lastOffDuty: 0 }, offDutyLeft: 4 }, more)));
  const { screen } = store.getSnapshot().obs!;
  if (screen.view !== "board") throw new Error("not a board");
  return { store, board: screen };
};

// Regression (a player's first half hour, 2026-12-23): how many days off are left was written nowhere but in the shop.
it("how many days off can still be taken stands wherever a day is chosen, in red when any lead today would lose one", () => {
  for (const [day, loses] of [[4, false], [9, true]] as const) {
    const { store, board } = boardOn(day);
    expect([board.offDutyLosers, board.offDutyUsable < board.offDutyLeft]).toEqual([loses ? [A1_2] : [], loses]);
    for (const at of ["office", "map"] as const) {
      store.goHub({ at });
      expect(tagsWith(render(store), { "data-off-duty-left": String(board.offDutyUsable) }).map((t) => t.includes('data-loses-one="true"')), `${at}, day ${day}`).toEqual([loses]);
    }
  }
});

// The lead, 2026-12-22, for a player whose one press upgraded the card beside the one he meant.
it("the Study has equal cards once with their count, each as it is; a press picks one up beside what it becomes, the change marked, and only the second upgrades it", () => {
  let state = exampleState(noir, "study", 0);
  for (let i = 1; state.screen.screen !== "study"; i++) state = exampleState(noir, "study", i);
  const { store } = shown(state), obs = store.getSnapshot().obs!, markup = render(store), keys = legalOf(obs, "upgrade");
  if (obs.screen.view !== "study") throw new Error("not in Study");
  expect(markup).not.toContain('data-action-key="upgrade:');
  const says = new Map(obs.screen.upgrades.map((u) => [u.uid, JSON.stringify([u.name, u.text, u.cost, u.symbols])] as const));
  const stand = markup.slice(0, markup.indexOf('data-region="beside"')).split('class="study-slot"').slice(1).map((one) => {
    const { uid, tierMark } = obs.run.deck.find((c) => c.uid === keys.find((l) => unescape(one).includes(`data-pick-up="${l.key}"`))!.action.card)!, all = [...says.values()].filter((x) => x === says.get(uid)).length;
    // Regression (2026-12-24): the list drew each card as it would be, so a plain Duck stood there as DUCK+ before anything was done.
    expect([/data-up="/.test(one), one.includes("data-plus"), tagsWith(one, { "data-many": String(all) }).length], `${uid}`).toEqual([false, tierMark.plus > 0, all > 1 ? 1 : 0]);
    return says.get(uid)!;
  });
  expect(stand.sort()).toEqual([...new Set(says.values())].sort());
  store.pickUp(keys[0]!.key);
  expect(store.getSnapshot().obs).toEqual(obs);
  const page = render(store), picked = page.slice(page.indexOf('data-region="picked-up"'));
  expect([tagsWith(picked, { "data-action-key": keys[0]!.key }).length, /data-up="(new|cost|symbol)"/.test(picked)]).toEqual([1, true]);
  store.cancel();
  expect(render(store)).not.toContain('data-region="picked-up"');
});

// Regressions from the look of 2026-12-06, "a day off looked at first".
it("the first upgrade out of the look takes the day and moves nothing: the card is ticked where it stood; and Rest says what it would leave him", () => {
  const slots = (markup: string): string[] => [...markup.matchAll(/class="study-slot" data-card-uid="(\d+)"/g)].map((m) => m[1]!);
  // The Forged Library Card makes it two upgrades, so a first one leaves one.
  const { store } = boardOn(5, { relics: [relicId("forged_library_card")] }), look = store.currentSession()!.lookDayOff("study")!, { deck } = store.getSnapshot().obs!.run;
  store.askDayOff("study");
  const before = slots(render(store)), up = legalOf(look, "upgrade").find((l) => deck.filter((d) => d.name === deck.find((c) => c.uid === l.action.card)!.name).length === 1)!;
  expect(store.takeDayOff(up.key)).toBeNull();
  const after = render(store);
  expect([before.length > 2, slots(after), after.includes('data-day-mark="taken"')]).toEqual([true, before, true]);
  expect(tagsWith(after, { "data-card-uid": String(up.action.card), "data-done": "true" })).toHaveLength(1);

  const rest = boardOn(5, { hp: 40 }).store;
  rest.askDayOff("rest");
  const said = /data-rest-hp="(\d+)" data-rest-after="(\d+)"/.exec(render(rest))!.slice(1).map(Number);
  expect(rest.press(legalOf(rest.getSnapshot().obs!, "offDuty").find((l) => l.action.what === "rest")!.key)).toBeNull();
  expect(said).toEqual([40, rest.getSnapshot().obs!.run.hp]);
});

// Regressions (2026-12-22): why a card can't be removed stood only in the browser's own title of a dead button, which a finger never
// sees; and only the look at the shop could be left by Escape, on a visit the page held you in till BACK.
it("the shop says at the dialog's foot why it won't take a card that is pressed, and Escape leaves the dialog", () => {
  const deck: readonly DeckEntry[] = [card("Hangover", "hangover"), card("Jab", "jab"), card("Duck", "duck")];
  const { store } = shown(runRunExample(noir, { kind: "run", id: "shop", title: "", teaches: [], setup: { difficulty: "hard", seed: 1, start: { at: "board", day: 6 }, gold: 300, deck, board: [], offDutyLeft: 2 }, script: [act({ do: "fence" })] }).trace.at(-1)!.after);
  for (const [name, says] of [["Hangover", "Hangover can't be taken out of your deck."], ["Jab", "The shop won't take your last Attack."], ["Duck", "Duck leaves your deck."]] as const) {
    store.setRemoval({ pick: store.getSnapshot().obs!.run.deck.find((c) => c.name === name)!.uid });
    const page = unescape(render(store)), dialog = page.slice(page.indexOf('data-region="remove-dialog"'));
    expect(dialog.replace(/<[^>]+>/g, " ")).toContain(says);
    // Marked `aria-disabled`, a mouse's press on it opened the wiki over the page and said no reason.
    expect((dialog.match(/<[^>]*data-card-uid[^>]*>/g) ?? []).filter((t) => /disabled/.test(t)), "every card can be pressed").toEqual([]);
  }
  store.cancel();
  expect([store.getSnapshot().removal, store.getSnapshot().screen]).toEqual([null, "fence"]);
});
