// The bench's cue table: a card placed or taken back flies between the hand and its slot; every other cue is the
// client template's, read on the chassis's part of the presented view.

import type { Cue, CueTable } from "../../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { cues as template } from "../../../../harness/scaffold/client/beats.tsx";
import type { Shape } from "./engine.tsx";

export const cues: CueTable<Shape> = {
  beats: (c, at) => {
    if (c.t === "event" && c.event.e === "benched") {
      const b = c.event as { readonly card: number; readonly from: string; readonly to: string };
      return [{ beat: "card", uid: b.card, from: b.from, to: b.to }];
    }
    return template.beats(c as unknown as Cue<GameEvent>, { view: at.view.inner, obs: at.obs?.inner ?? null, before: at.before?.inner ?? null, ...(at.level === undefined ? {} : { level: at.level }) });
  },
  panels: () => [],
};
