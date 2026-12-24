// What a player types for a play and an Act is read as what they meant, listed or not, and a name that is nowhere is
// answered with that name.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, Json, TypedAt } from "../../../packages/core/src/index.ts";
import { readAct, readPlay } from "../mechanics/fall/say.ts";

const CARDS: Readonly<Record<string, number>> = { nip: 5, krill: 6, "spawn and die": 7, "nip #5": 5, "#5": 5, "krill #6": 6, "spawn and die #7": 7 };
const FOES: Readonly<Record<string, number>> = { squid: 3, "squid 3": 3, "the ragged one": 2 };
const view = {
  followers: [
    { id: 1, name: "Bosun", guests: [] },
    { id: 2, name: "Whisk", guests: [{ id: 4, name: "Remora" }] },
    { id: 8, name: "Fry", guests: [] },
    { id: 9, name: "Fry", guests: [] },
  ],
  sources: [{ card: 20, name: "Warm Stone" }],
  hand: [{ card: 5, name: "Nip" }, { card: 9, name: "Nip" }, { card: 6, name: "Krill" }],
} as unknown as Json;
const at: TypedAt = {
  view,
  card: (n) => (CARDS[n.toLowerCase()] ?? null) as CardUid | null,
  foe: (n) => (FOES[n.toLowerCase()] ?? null) as EnemyUid | null,
};
const play = (typed: string) => readPlay(typed, 5 as CardUid, at);
const act = (typed: string) => readAct(typed, at);

describe("a typed play", () => {
  it.each([
    ["", null, ""],
    ["-> Squid 3", 3, ""],
    ["on the ragged one", 2, ""],
    ["young", null, "young"],
    ["aboard Bosun 1", null, "on=f1"],
    ["aboard Bosun -> Squid 3", 3, "on=f1"],
    ["-> Squid 3 aboard Bosun 1", 3, "on=f1"],
    ["on Whisk 2 and Bosun 1", null, "f2.f1"],
    ["on Remora 4", null, "f4"],
    ["with Nip #5, Spawn and Die #7 and Krill #6", null, "c5.c7.c6"],
    ["with Spawn and Die", null, "c7"],
    ["on Warm Stone", null, "s20"],
    ["young with Nip", null, "young;c5"],
  ])("%s", (typed, target, how) => {
    expect(play(typed)).toEqual({ target, how });
  });

  it("answers a name that is nowhere, or stands for two, by that name", () => {
    expect(play("on Grouper 7 and Bosun 1")).toEqual({ refused: '"Grouper 7" is not on the floor, in your hand, in your spent pile or among your sources' });
    expect(play("on Fry")).toHaveProperty("refused");
    expect(play("on Fry 9")).toEqual({ target: null, how: "f9" });
    expect(play("aboard Squid 3")).toHaveProperty("refused");
  });
});

describe("a typed act", () => {
  it.each([
    ["Bosun 1 acts", "act:f1"],
    ["bosun acts on Squid 3", "act:f1>e3"],
    ["act Whisk 2 on Bosun 1", "act:f2:f1"],
    ["Whisk acts with Nip #5", "act:f2:c5"],
    ["ink with Nip #5 and Krill #6", "ink:c5.c6"],
    ["ink Nip, Spawn and Die (heat), Krill", "ink:c5.c7h.c6"],
    ["ink with Nip #5 (Glow)", "ink:c5g"],
    ["ink with Nip (Heat) and Nip (Drift)", "ink:c5h.c9d"],
    ["ink with Nip (Drift) replacing Bosun 1", "ink:c5d;in=f1"],
    ["ink with Krill and Nip #5 (Glow) (Drift) (Heat)", "ink:c6.c5gdh"],
    ["stones: Glow and Heat", "stones:glow.heat"],
    ["stones glow glow", "stones:glow.glow"],
    ["stone d", "stones:drift"],
  ])("%s", (typed, payload) => {
    expect(act(typed)).toBe(payload);
  });

  it("is no act where nothing says so, and is refused by name where it is one", () => {
    expect(act("look around")).toBeNull();
    expect(act("stones: Glow and Blue")).toEqual({ refused: '"Blue" is no colour: Glow, Drift or Heat' });
    expect(act("ink with Bosun 1")).toHaveProperty("refused");
    expect(act("Squid 3 acts")).toHaveProperty("refused");
  });
});

// The owner, 2026-12-24: "cards should show if they have an upgrade or not. Little + next to the card title!"
describe("the + of a practised card", () => {
  const plus: TypedAt = { ...at, view: { ...(view as object), followers: [{ id: 1, name: "Bosun+", guests: [] }, { id: 2, name: "Whisk", guests: [] }] } as unknown as Json };

  it.each([["on Bosun+ 1", "f1"], ["on Bosun 1", "f1"], ["on bosun", "f1"], ["on Bosun+ and Whisk", "f1.f2"], ["on Bosun + Whisk", "f1.f2"], ["on Whisk 2+Bosun+", "f2.f1"]])("%s", (typed, how) => {
    expect(readPlay(typed, 5 as CardUid, plus)).toEqual({ target: null, how });
  });
});
