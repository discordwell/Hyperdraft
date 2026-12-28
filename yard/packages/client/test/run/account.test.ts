// The run screens' readings of the journal and the step (SPEC §7.1, §7.5,
// §7.8), checked on real runs played through the client's session: the
// account's days chain HP from one to the next and end on the case that
// killed the run; the calendar names each past day; the day line words every
// way a lead leaves; Study's diff marks only what the upgrade changed.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";

describe("the profile", () => {
  // Regression (2026-12-03): a cold open counted as seen only when a run ended, so a run abandoned for a new one dealt the same cold open again.
  it("records the cold open as seen when a run starts, so the next new run deals another", () => {
    const first = Session.newRun(noir, { seed: 11, difficulty: "regular" }, { mode: "run", store: null, profile: NEW_CLIENT_PROFILE });
    const open = first.profile.coldOpensSeen;
    expect(open).toHaveLength(1);
    const second = Session.newRun(noir, { seed: 12, difficulty: "regular" }, { mode: "run", store: null, profile: first.profile });
    expect(second.profile.coldOpensSeen).toHaveLength(2);
    expect(second.profile.coldOpensSeen[1]).not.toBe(open[0]);
    expect(second.profile.runsPlayed).toBe(0);
  });

});
