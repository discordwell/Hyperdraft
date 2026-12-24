// The Hall Moth (2026-12-22): one scare is no longer one thing in the cage, so the bars for all of them come first.

import type { Foe } from "./foe.ts";

export const moth: Foe = {
  says: () => "When anything runs into the cage, it flies in right behind, so have the bars up first.",
  more: [
    "It goes in whatever its Fright, and it gets no panic by going in.",
    "It flies in behind another moth too, so one scared moth brings every loose one, front to back.",
    "One that something holds back stays out, and flies in behind the next thing that runs in once it is let go.",
    "Each moth is a run-in of its own.",
  ],
  follows: () => true,
};
