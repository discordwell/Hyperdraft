// Which anchors of words the phone pass opens by a finger (loops/phone-facts.ts `tipPlan`, `anchorKind`): each kind of
// anchor once, disabled controls among them, and the kinds past the pass's most tries named, not dropped. The
// verifier's faults, 2026-12-19: the pass skipped every disabled anchor, so a disabled control whose reason a finger
// cannot open (DESIGN 1.1, touch rule 4) passed; and the anchors it left untried were not counted anywhere.

import { describe, expect, it } from "vitest";
import { MOST_TIPS, anchorKind, tipPlan } from "./phone-facts.ts";

const press = (id: string, tip: string | null, acts: boolean, disabled = false) => ({ id, tip, acts, disabled });

describe("the anchors of words a finger tries", () => {
  it("tries a disabled control, by its words: a tap opens its reason", () => {
    const { tried } = tipPlan([press("control:undo", "Undo", false, true), press("control:undo~2", "Undo", false, true)], new Set(), MOST_TIPS);
    expect(tried.map((p) => p.id)).toEqual(["control:undo"]);
    expect(anchorKind(tried[0]!)).toBe("words Undo");
  });

  it("takes one anchor of each kind, its numbers folded, and none a kind already seen", () => {
    const seen = new Set(["words Health # of #"]);
    const got = tipPlan([press("tip:99 gold", "99 gold", false), press("tip:114 gold", "114 gold", false), press("tip:Health 59 of 60", "Health 59 of 60", false), press("action:buyCard:3", "Buy", true), press("action:buyCard:4", "Buy", true), press("card:1", null, false)], seen, MOST_TIPS);
    expect(got.tried.map((p) => p.id)).toEqual(["tip:99 gold", "action:buyCard:3"]);
    expect([...seen].sort()).toEqual(["acts action:buyCard", "words # gold", "words Health # of #"]);
  });

  it("names the kinds past its room as untried, and adds them to what is seen", () => {
    const seen = new Set<string>();
    const got = tipPlan([press("tip:A", "A", false), press("tip:B", "B", false), press("tip:C", "C", false)], seen, 1);
    expect(got.tried.map((p) => p.id)).toEqual(["tip:A"]);
    expect(got.untried).toEqual(["words B", "words C"]);
    expect(seen.has("words C")).toBe(true);
  });
});
