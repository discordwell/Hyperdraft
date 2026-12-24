// A step told as what was done (session/did.ts): UNDO and the way back on Hard said "before Play First Light on Harbour
// Seal" (2026-12-24), an order after "before".

import { describe, expect, it } from "vitest";
import { didBy, didOf } from "../src/session/did.ts";

const did = (name: string): string => didOf(name).did;

describe("a step told as what was done", () => {
  it("turns the order a name is", () => {
    expect(did("Play First Light on Harbour Seal")).toBe("played First Light on Harbour Seal");
    expect(did("Take Rivet Gun, for free")).toBe("took Rivet Gun, for free");
    expect(did("Go to the Fight on the left")).toBe("went to the Fight on the left");
    expect(did("Skip the card")).toBe("skipped the card");
    expect(did("Carry a stone away")).toBe("carried a stone away");
    expect(did("Practise")).toBe("practised");
    expect(didOf("Throw a Cinder")).toEqual({ do: "throw a Cinder", did: "threw a Cinder", done: "thrown a Cinder" });
  });

  it("turns every order in it, and no card's name", () => {
    expect(did("End turn")).toBe("ended the turn");
    expect(did("End turn: hold the door (take 4)")).toBe("ended the turn: held the door (took 4)");
    expect(did("Feed it (burn First Light)")).toBe("fed it (burned First Light)");
    expect(did("Get off and run")).toBe("got off and ran");
    expect(did("Play Stop and Go")).toBe("played Stop and Go");
    expect(did("Take Hit and Take Hold")).toBe("took Hit and Take Hold");
  });

  it("tells the order after a stop's name alone", () => {
    expect(did("The Tinker: Walk on, for nothing")).toBe("walked on, for nothing");
    expect(did("Scry: keep Duck; discard Surprise!")).toBe("kept Duck; discarded Surprise!");
  });

  it("leaves out what comes of it", () => {
    expect(did("Land on Trooper 1: 5 × 3.5 = 17. Trooper 1 stands at 7.")).toBe("landed on Trooper 1");
    expect(did("Ride on: you take nothing. Decay takes a flip.")).toBe("rode on");
    expect(did("Work: Pick on 1, Brace on 2")).toBe("worked");
    expect(did("End turn: the cage bursts (2 get out)")).toBe("ended the turn");
    expect(did("Leave behind: a long rope, for 3 gold")).toBe("left a long rope behind, for 3 gold");
  });

  it("quotes a name that is no order", () => {
    expect(did("Loophole, for Land 3 flips in one line. Until then he is in every fight.")).toBe('chose "Loophole"');
    expect(did("A warm bed")).toBe('chose "A warm bed"');
    expect(did('"No."')).toBe('said "No."');
    expect(did("Sleep's end")).toBe("chose \"Sleep's end\"");
  });

  it("has a game's own words before its own", () => {
    const engine = { name: () => "Play Brace", did: (_: unknown, key: string) => (key === "pull" ? { do: "pull it", did: "pulled it", done: "pulled it" } : null) } as unknown as Parameters<typeof didBy>[0];
    expect(didBy(engine, null, "pull" as never).did).toBe("pulled it");
    expect(didBy(engine, null, "x" as never).did).toBe("played Brace");
  });
});
