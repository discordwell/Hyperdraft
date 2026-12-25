// A fight's page says what it says in pictures and numbers. The owner, 2026-12-23: "an icon with numbers is all you need.
// Generally, icons + damage numbers + hover explanation + wiki is good practice". So no sentence stands on it that is not a
// card's, a name, the story's or a button's one word, but the odd rule's own, whole, until he has done something; and every
// picture has its explanation, which a finger reaches as the pointer does (Tip.tsx: whatever carries `data-tip`).

import { beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardUid, CaseId, Game, LeadPay } from "@yard/core";
import type { CaseRoom, CaseView, RuleSign } from "@yard/mechanics";
import { wholeRule } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { ruleDrawing } from "../../src/encounter/rule-things.ts";
import { PayMark } from "../../src/run/parts.tsx";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import type { Stands } from "../shared/markup.ts";
import { inAttr, inClass, picturesOf, placeOf, pressedOf, reached, textsOf } from "../shared/markup.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

const roomOf = (id: string): CaseRoom => (noir.content.cases[id as CaseId]!.mech?.["case"] ?? {}) as CaseRoom;
const ODD = Object.keys(noir.content.cases).filter((id) => roomOf(id).says !== undefined);

function opened(id: string, hard = false, relics: readonly string[] = [], game: Game = noir): Store {
  const { store, clock } = testStore(game);
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(game, id, hard ? { hard: true, relics } : { relics }));
  clock.advance(400);
  return store;
}

/** The fight after his first move, whichever he can make: a card played, or one spent. */
function begun(id: string, hard = false, relics: readonly string[] = [], game: Game = noir): Store {
  const store = opened(id, hard, relics, game);
  const legal = store.getSnapshot().obs!.legal.map((l) => l.key);
  const spendable = [...store.spendable()][0];
  if (spendable !== undefined) store.stage(spendable as CardUid);
  else store.press(legal[0]!);
  return store;
}

const PAGES = [["the desk", frameAt(1728, 934)], ["a phone", phoneFrame()]] as const;

/** Words that may stand: a card's, a name, a button's, the story's, a number's own unit, or "all" where the number is whatever is there, a key. */
const allowed = (s: Stands): boolean =>
  s.text === "all" || inAttr(s, "data-face-up") ||
  inAttr(s, "data-card") || inAttr(s, "data-relic-face") || inAttr(s, "data-favor") || inAttr(s, "data-tab-name") ||
  inAttr(s, "data-words", "story") || inAttr(s, "data-words", "line") || inAttr(s, "role", "tooltip") ||
  inClass(s, "enc-tile-name", "enc-held-name", "enc-say", "enc-found", "enc-sign-word", "keycap", "job-stamp", "enc-join", "enc-deed") ||
  inClass(s, "name-under") || inAttr(s, "data-chip-number") || s.up.some((t) => t.name === "button");

const list = (all: readonly Stands[]): string[] => [...new Set(all.map((s) => `${s.text}  [${placeOf(s)}]`))];

describe("a fight's page", () => {
  beforeAll(assets);

  it("says the odd rule whole as the fight begins, and folds it into its sign with the first thing he does", () => {
    for (const id of ODD) {
      const store = opened(id);
      // As the rule has it on turn 1: at Captain Royce the relic on his drawer comes first.
      const { line } = (store.getSnapshot().encounter!.mech!["case"] as CaseView).says!;
      const first = render(store, frameAt(1728, 934));
      expect(textsOf(first).filter((s) => inClass(s, "enc-says")).map((s) => s.text).join(" "), id).toBe(line);
      expect(first, id).not.toContain("data-rule-sign");
      const after = render(begun(id), frameAt(1728, 934));
      const sign = /<span[^>]*data-rule-sign[^>]*>/.exec(after)?.[0];
      expect(sign, `${id}: its sign`).toBeDefined();
      expect(sign, `${id}: explained`).toContain("data-tip");
      expect(sign, `${id}: reached by the keys`).toContain('tabindex="0"');
      expect(picturesOf(after).some((p) => inAttr(p, "data-rule-sign")), id).toBe(true);
    }
  });

  it("keeps what else there is to know of a rule off its slip, and says it where the sign is pointed at", () => {
    const night = noir.content.cases["night_court" as CaseId]!, room = roomOf("night_court"), more = "She trusts no sergeant.";
    const game: Game = { ...noir, content: { ...noir.content, cases: { ...noir.content.cases, [night.id]: { ...night, mech: { case: { ...room, says: { ...room.says!, more } } } } } } };
    const first = render(opened("night_court", false, [], game), frameAt(1728, 934));
    expect(textsOf(first).filter((s) => inClass(s, "enc-says")).map((s) => s.text).join(" ")).toBe(room.says!.line);
    expect(first).not.toContain(more);
    // A picture in the sign: the innermost round it that carries its words is the sign itself.
    const sign = picturesOf(render(begun("night_court", false, [], game), frameAt(1728, 934))).find((p) => inAttr(p, "data-rule-sign"))!;
    expect(sign.up.map((t) => t.attrs["aria-label"] ?? "").join(" ")).toContain(`${room.says!.line} ${more}`);
  });

  it.each(PAGES)("wears the eye that is on her by the health of whoever no blow can reach yet, on %s", (_, frame) => {
    // A player's first half hour, 2026-12-23: "Hear June's story first" was read as a step that is shut, and his best blow was meant for her.
    const lock = /<span[^>]*data-lock[^>]*>/.exec(render(begun("night_court"), frame))?.[0];
    expect(lock).toContain("data-tip");
    expect(lock).toContain("until you have filled “June&#x27;s story”.");
  });

  it("has a drawing for every rule's sign, and no number on one that its rule doesn't say", () => {
    const signs = ODD.flatMap((id) => [roomOf(id), { ...roomOf(id), ...roomOf(id).hard }].map((r) => ({ id, says: r.says!, sign: r.says!.sign as RuleSign })));
    for (const { id, says, sign } of signs) {
      expect(() => ruleDrawing(sign.pic), id).not.toThrow();
      for (const n of String(sign.n ?? "").match(/\d+/g) ?? []) if (Number(n) > 3) expect(`${wholeRule(says)} ${says.short}`, `${id}: ${n}`).toMatch(new RegExp(`\\b${n}\\b`));
    }
  });

  // Regression (a reader of every sign, 2026-12-24): the Night Exchange's sign showed the turns left as 5, and pointed at
  // it spoke only of 8 for each line left ringing, so it was read as five lines.
  it("says of every number on a rule's sign what it counts", () => {
    const said: Readonly<Record<string, string>> = { 1: "1|one|another", 2: "2|two|second", 3: "3|three|third" };
    const mute = [false, true].flatMap((hard) =>
      ODD.flatMap((id) => {
        const sign = /<span[^>]*data-rule-sign[^>]*>/.exec(render(begun(id, hard), frameAt(1728, 934)))?.[0] ?? "";
        const words = /aria-label="([^"]*)"/.exec(sign)?.[1] ?? "";
        const numbers = /data-sign-n="([^"]*)"/.exec(sign)?.[1]?.match(/\d+/g) ?? [];
        return numbers.filter((n) => !new RegExp(`\\b(?:${said[n] ?? n})\\b`, "i").test(words)).map((n) => `${id}: ${n} on "${words}"`);
      }),
    );
    expect(mute).toEqual([]);
  });

  it("gives the tune's note to the band alone, and shows your hand of cards as a hand, not as the pile it goes to", () => {
    const pic = (id: string): string | undefined => /data-rule-sign="([^"]*)"/.exec(render(begun(id), frameAt(1728, 934)))?.[1];
    // The +3 for each card held is on Farrell's blow, so the sign wears what he hits with.
    expect([pic("the_eleventh_day_of_the_dance"), pic("the_back_room_at_dunphys")]).toEqual(["club", "hand"]);
  });

  // Regression (a reader of every sign, 2026-12-24): "Closed by turn 4", "Later" and "POT" stood as words where a picture and
  // a number say as much.
  it("draws a way of ending a case that names a number, and a deed, as a thing and its number", () => {
    const ways = [...Object.values(noir.content.cases).flatMap((c) => ((c.pays?.length ?? 0) > 1 ? c.pays! : [])), ...Object.values(noir.content.jobs?.kinds ?? {}).flatMap((j) => (j.pays ?? []).flat())];
    // The one health he has left is a man's, and stands on his bar.
    expect(ways.filter((w) => w.mark === undefined && /\d|\bturn\b/.test(w.says)).map((w) => w.says)).toEqual(["He talks, with 1 health left"]);
    const pay = { gold: 10, card: false, relic: false, says: "Closed by turn 4", mark: { pic: "clock", atMost: 4 } } as LeadPay;
    const drawn = (p: LeadPay, turn?: number) => tagsWith(renderToStaticMarkup(createElement(PayMark, { pay: p, size: 20, ...(turn === undefined ? {} : { turn }) })), { "data-pay-mark": "clock" }).map((t) => /data-n="([^"]*)"/.exec(t)![1]);
    // On the lead at most 4; in the fight the turn it is before it, until it is too late.
    expect([drawn(pay), drawn(pay, 2), drawn(pay, 5)]).toEqual([["\u22644"], ["2/4"], ["\u22644"]]);
    const deeds = Object.values(noir.content.cases).flatMap((c) => c.beats.flatMap((b) => b.steps.flatMap((s) => s.goals.filter((g) => g.goal === "deed"))));
    expect(deeds.filter((d) => d.pic === undefined && /[a-z]/i.test(d.mark)).map((d) => d.mark)).toEqual([]);
    for (const d of deeds) if (d.pic !== undefined) expect(() => ruleDrawing(d.pic!.pic), d.mark).not.toThrow();
    // The word itself is on no tile.
    expect(textsOf(render(begun("the_back_room_at_dunphys"), frameAt(1728, 934))).filter((s) => /^pot$/i.test(s.text))).toEqual([]);
  });

  it.each(PAGES)("has no sentence on it that is not a card's, a name or the story's, on %s", (_, frame) => {
    const wrong = ODD.flatMap((id) => textsOf(render(begun(id), frame)).filter((s) => !allowed(s)));
    expect(list(wrong)).toEqual([]);
  });

  // Regression (a reader of every sign, 2026-12-24): the energy that carries over and the piles stood in a column that lets
  // every press through, so their words could be reached with neither the pointer nor a finger.
  it.each(PAGES)("lets the pointer and a finger through to everything that is pressed or explained, on %s", (_, frame) => {
    // The Thermos keeps what energy he leaves.
    const pages = [...ODD.map((id) => begun(id)), begun("night_court", false, ["thermos"])].map((s) => render(s, frame));
    expect(pages.some((p) => p.includes("data-energy-keeps"))).toBe(true);
    const shut = pages.flatMap((p) => pressedOf(p).filter((s) => !reached(s)));
    expect(list(shut)).toEqual([]);
  });

  it.each(PAGES)("explains every picture on it, on %s", (_, frame) => {
    const bare = ODD.flatMap((id) => picturesOf(render(begun(id), frame)).filter((p) => !inAttr(p, "data-tip") && !inAttr(p, "data-card") && !p.up.some((t) => t.name === "button")));
    expect(list(bare)).toEqual([]);
  });
});
