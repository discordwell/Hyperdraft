// The Croupier (fights.md 57): red or black is his own two moves. Once you have looked into the wheel it never comes up red
// again, so what red costs you is no more to be said.

import type { StepKey } from "@yard/core";
import { progressSteps } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const wheelRule: RoomRule = {
  id: "wheel",
  observe: (es) => {
    const wheel = roomOf(es).rule!["step"] as StepKey;
    return progressSteps(es.enc.progress).some((x) => x.key === wheel && x.filled) ? { short: "", sign: { off: true } } : null;
  },
};
