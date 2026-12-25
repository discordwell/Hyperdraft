// A fight's page says what it says in pictures and numbers. The owner, 2026-12-23: "an icon with numbers is all you need.
// Generally, icons + damage numbers + hover explanation + wiki is good practice". So no sentence stands on it that is not a
// card's, a name, the story's or a button's one word, but the odd rule's own, whole, until he has done something; and every
// picture has its explanation, which a finger reaches as the pointer does (Tip.tsx: whatever carries `data-tip`).

import { beforeAll, expect, it } from "vitest";
import type { CardUid, CaseId, Game } from "@yard/core";
import type { CaseRoom, CaseView } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import type { Stands } from "../shared/markup.ts";
import { inAttr, inClass, picturesOf, placeOf, pressedOf, reached, textsOf } from "../shared/markup.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame, render } from "./helpers.ts";

const roomOf = (id: string): CaseRoom => (noir.content.cases[id as CaseId]!.mech?.["case"] ?? {}) as CaseRoom;
const ODD = Object.keys(noir.content.cases).filter((id) => roomOf(id).says !== undefined);

const DESK = frameAt(1728, 934);
const slipOf = (page: string): string => textsOf(page).filter((s) => inClass(s, "enc-says")).map((s) => s.text).join(" ");

function opened(id: string, relics: readonly string[] = [], game: Game = noir): Store {
  const { store, clock } = testStore(game);
  store.load(firstTurnSession(game, id, { relics }));
  clock.advance(400);
  return store;
}
/** His first move, whichever he can make: a card spent, or one played. */
function begin(store: Store): Store {
  const spendable = [...store.spendable()][0];
  if (spendable !== undefined) store.stage(spendable as CardUid);
  else store.press(store.getSnapshot().obs!.legal[0]!.key);
  return store;
}

/** Words that may stand: a card's, a name, a button's, the story's, a number's own unit, or "all" where the number is whatever is there, a key. */
const allowed = (s: Stands): boolean =>
  s.text === "all" || inAttr(s, "data-face-up") ||
  inAttr(s, "data-card") || inAttr(s, "data-relic-face") || inAttr(s, "data-favor") || inAttr(s, "data-tab-name") ||
  inAttr(s, "data-words", "story") || inAttr(s, "data-words", "line") || inAttr(s, "role", "tooltip") ||
  inClass(s, "enc-tile-name", "enc-held-name", "enc-say", "enc-found", "enc-sign-word", "keycap", "job-stamp", "enc-join", "enc-deed") ||
  inClass(s, "name-under") || inAttr(s, "data-chip-number") || s.up.some((t) => t.name === "button");

const list = (all: readonly Stands[]): string[] => [...new Set(all.map((s) => `${s.text}  [${placeOf(s)}]`))];

beforeAll(assets);

it("says the odd rule whole as the fight begins, folds it into its sign with the first thing he does, and then stands in pictures, each explained and within reach", () => {
  const wrong: Record<"words" | "shut" | "bare", Stands[]> = { words: [], shut: [], bare: [] };
  const looksAt = (store: Store, frame: Frame): string => {
    const page = render(store, frame);
    wrong.words.push(...textsOf(page).filter((s) => !allowed(s)));
    // Regression (a reader of every sign, 2026-12-24): the energy that carries over and the piles stood in a column that lets
    // every press through, so their words could be reached with neither the pointer nor a finger.
    wrong.shut.push(...pressedOf(page).filter((s) => !reached(s)));
    wrong.bare.push(...picturesOf(page).filter((p) => !inAttr(p, "data-tip") && !inAttr(p, "data-card") && !p.up.some((t) => t.name === "button")));
    return page;
  };
  for (const id of ODD) {
    const store = opened(id);
    // As the rule has it on turn 1: at Captain Royce the relic on his drawer comes first.
    const { line } = (store.getSnapshot().encounter!.mech!["case"] as CaseView).says!;
    const first = render(store, DESK);
    expect(slipOf(first), id).toBe(line);
    expect(first, id).not.toContain("data-rule-sign");
    begin(store);
    const after = looksAt(store, DESK), sign = /<span[^>]*data-rule-sign[^>]*>/.exec(after)?.[0];
    looksAt(store, phoneFrame());
    expect(sign, `${id}: its sign, explained and reached by the keys`).toMatch(/(?=.*data-tip)(?=.*tabindex="0")/);
    expect(picturesOf(after).some((p) => inAttr(p, "data-rule-sign")), id).toBe(true);
  }
  // The Thermos keeps what energy he leaves.
  for (const frame of [DESK, phoneFrame()]) expect(looksAt(begin(opened("night_court", ["thermos"])), frame)).toContain("data-energy-keeps");
  expect({ words: list(wrong.words), shut: list(wrong.shut), bare: list(wrong.bare) }).toEqual({ words: [], shut: [], bare: [] });
});

it("keeps what else there is to know of a rule off its slip, and says it where the sign is pointed at", () => {
  const night = noir.content.cases["night_court" as CaseId]!, room = roomOf("night_court"), more = "She trusts no sergeant.";
  const game: Game = { ...noir, content: { ...noir.content, cases: { ...noir.content.cases, [night.id]: { ...night, mech: { case: { ...room, says: { ...room.says!, more } } } } } } };
  const store = opened("night_court", [], game);
  expect(slipOf(render(store, DESK))).toBe(room.says!.line);
  // A picture in the sign: the innermost round it that carries its words is the sign itself.
  const sign = picturesOf(render(begin(store), DESK)).find((p) => inAttr(p, "data-rule-sign"))!;
  expect(sign.up.map((t) => t.attrs["aria-label"] ?? "").join(" ")).toContain(`${room.says!.line} ${more}`);
});
