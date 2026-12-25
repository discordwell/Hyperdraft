// A step told as what was done (session/did.ts): UNDO and the way back on Hard said "before Play First Light on Harbour
// Seal" (2026-12-24), an order after "before".

import { describe, expect, it } from "vitest";
import { didOf } from "../src/session/did.ts";

const did = (name: string): string => didOf(name).did;

describe("a step told as what was done", () => {
  it("turns every order in it, and no card's name", () => {
    expect(did("End turn")).toBe("ended the turn");
    expect(did("End turn: hold the door (take 4)")).toBe("ended the turn: held the door (took 4)");
    expect(did("Feed it (burn First Light)")).toBe("fed it (burned First Light)");
    expect(did("Get off and run")).toBe("got off and ran");
    expect(did("Play Stop and Go")).toBe("played Stop and Go");
    expect(did("Take Hit and Take Hold")).toBe("took Hit and Take Hold");
    // UNDO said "before you played St" (2026-12-25).
    expect(did("Play St. Elmo's Fire on Harbour Seal. 14 lands")).toBe("played St. Elmo's Fire on Harbour Seal");
  });

  it("quotes a name that is no order", () => {
    expect(did("Loophole, for Land 3 flips in one line. Until then he is in every fight.")).toBe('chose "Loophole"');
    expect(did("A warm bed")).toBe('chose "A warm bed"');
    expect(did('"No."')).toBe('said "No."');
    expect(did("Sleep's end")).toBe("chose \"Sleep's end\"");
  });
});
