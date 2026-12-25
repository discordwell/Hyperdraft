// React's `act`, for a page that stands: runs `does`, and lets the page take in all that comes of it. React has it in its development half alone, which draws
// two to three times as slowly; with the production one, a player's, whatever `does` sets going waits in React's own queue (`scheduler`), and one more call put at the
// very end of that queue comes once everything before it is done.

import { createRequire } from "node:module";
import * as React from "react";

type Queue = { readonly unstable_scheduleCallback: (priority: number, does: () => void) => unknown; readonly unstable_IdlePriority: number };
const from = createRequire(import.meta.url), queue = createRequire(from.resolve("react-dom"))("scheduler") as Queue;
/** What an effect sets off waits behind the effect: so deep they may lie. */
const DEEP = 8;

export const act: (does: () => unknown) => Promise<void> = "act" in React && typeof React.act === "function"
  ? (does) => React.act(async () => void (await does()))
  : async (does) => {
      await does();
      for (let i = 0; i < DEEP; i++) await new Promise<void>((go) => void queue.unstable_scheduleCallback(queue.unstable_IdlePriority, () => go()));
    };
