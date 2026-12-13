// What a layer over the page leaves inert under it (app/App.tsx `inertUnder`; ask G2-drawer-inert: under the deck's
// drawer the second game's fight took a laid card and a press on WORK, and played the turn the drawer hid).

import { describe, expect, it } from "vitest";
import { inertUnder } from "../src/app/App.tsx";

describe("the page under a layer", () => {
  it("is inert under an open drawer, as under the intro and a panel; a panel is inert under a drawer and the intro", () => {
    expect(inertUnder({ intro: false, panel: false, drawer: true })).toEqual({ page: true, panel: true });
    expect(inertUnder({ intro: false, panel: true, drawer: false })).toEqual({ page: true, panel: false });
    expect(inertUnder({ intro: true, panel: true, drawer: false })).toEqual({ page: true, panel: true });
    expect(inertUnder({ intro: false, panel: false, drawer: false })).toEqual({ page: false, panel: false });
  });
});
