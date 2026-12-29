// The number on whatever is offered (content/goes.ts), as its page asks for it. The owner, 28 December 2026 (BRIEF 5.237): "It shows
// you at a glance how many cards in your deck interact with it", and "I do like my "unstated combos" where you kind of have to figure it out."

import { describe, expect, it } from "vitest";
import { together } from "../content/goes.ts";
import { words } from "../content/words.ts";
import { CARDS } from "../fight/cards.ts";

const card = (id: string) => ({ card: id, tier: 0 }), ids = Object.keys(CARDS), its = (thing: string): string[] => ids.filter((id) => together({ thing }, card(id)));

describe("what is on offer", () => {
  // Read off the words alone "Write 6 emails" brought nothing (the game's lead, 2026-12-28).
  it("goes with a card that counts what the other says it makes, whichever of the two is offered", () => {
    const writes = ids.filter((id) => /^Write \d+ emails\.$/.test(words.card(id, 0).text)), counts = ids.filter((id) => /for each email\b/.test(words.card(id, 0).text));
    expect([writes.length, counts.length].every((n) => n > 0)).toBe(true);
    for (const a of writes) for (const b of counts) expect([together(card(a), card(b)), together(card(b), card(a))]).toEqual([true, true]);
  });

  it("tells nothing of a piece whose combinations are to be found out", () => {
    for (const thing of ["dark", "mitts", "coat", "laced", "flatcap"]) expect(its(thing), thing).toEqual([]);
    expect(ids.filter((id) => together(card("referral"), card(id)))).toEqual([]);
    // That whoever has no can sleeps stands on no card.
    expect(together(card("nightshift"), card("sleepwalk"))).toBe(false);
  });
});
