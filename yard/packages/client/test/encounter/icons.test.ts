// A fight's page says what it says in pictures and numbers. The owner, 2026-12-23: "an icon with numbers is all you need.
// Generally, icons + damage numbers + hover explanation + wiki is good practice". So no sentence stands on it that is not a
// card's, a name, the story's or a button's one word, but the odd rule's own, whole, until he has done something; and every
// picture has its explanation, which a finger reaches as the pointer does (Tip.tsx: whatever carries `data-tip`).

import { beforeAll, describe, expect, it } from "vitest";
import type { CardUid, CaseId } from "@yard/core";
import type { CaseRoom, RuleSign } from "@yard/mechanics";
import { noir } from "@yard/content-noir";
import { ruleDrawing } from "../../src/encounter/rule-things.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import type { Stands } from "../shared/markup.ts";
import { inAttr, inClass, picturesOf, placeOf, textsOf } from "../shared/markup.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, phoneFrame, render } from "./helpers.ts";

const roomOf = (id: string): CaseRoom => (noir.content.cases[id as CaseId]!.mech?.["case"] ?? {}) as CaseRoom;
const ODD = Object.keys(noir.content.cases).filter((id) => roomOf(id).says !== undefined);

function opened(id: string, hard = false): Store {
  const { store, clock } = testStore();
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(noir, id, hard ? { hard: true } : {}));
  clock.advance(400);
  return store;
}

/** The fight after his first move, whichever he can make: a card played, or one spent. */
function begun(id: string, hard = false): Store {
  const store = opened(id, hard);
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
      const line = roomOf(id).says!.line;
      const first = render(opened(id), frameAt(1728, 934));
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

  it.each(PAGES)("wears a padlock by the health of whoever no blow can reach yet, on %s", (_, frame) => {
    // A player's first half hour, 2026-12-23: "Hear June's story first" was read as a step that is shut, and his best blow was meant for her.
    const lock = /<span[^>]*data-lock[^>]*>/.exec(render(begun("night_court"), frame))?.[0];
    expect(lock).toContain("data-tip");
    expect(lock).toContain("until you have filled “June&#x27;s story”.");
  });

  it("has a drawing for every rule's sign, and no number on one that its rule doesn't say", () => {
    const signs = ODD.flatMap((id) => [roomOf(id), { ...roomOf(id), ...roomOf(id).hard }].map((r) => ({ id, says: r.says!, sign: r.says!.sign as RuleSign })));
    for (const { id, says, sign } of signs) {
      expect(() => ruleDrawing(sign.pic), id).not.toThrow();
      for (const n of String(sign.n ?? "").match(/\d+/g) ?? []) if (Number(n) > 3) expect(`${says.line} ${says.short}`, `${id}: ${n}`).toMatch(new RegExp(`\\b${n}\\b`));
    }
  });

  it.each(PAGES)("has no sentence on it that is not a card's, a name or the story's, on %s", (_, frame) => {
    const wrong = ODD.flatMap((id) => textsOf(render(begun(id), frame)).filter((s) => !allowed(s)));
    expect(list(wrong)).toEqual([]);
  });

  it.each(PAGES)("explains every picture on it, on %s", (_, frame) => {
    const bare = ODD.flatMap((id) => picturesOf(render(begun(id), frame)).filter((p) => !inAttr(p, "data-tip") && !inAttr(p, "data-card") && !p.up.some((t) => t.name === "button")));
    expect(list(bare)).toEqual([]);
  });
});
