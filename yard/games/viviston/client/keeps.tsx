// The marks of the runs the player has kept, on the title: a tick or a cross each, the newest at the right, and a press opens its page.

import { useSyncExternalStore } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { DIFFICULTIES, pastRunWords } from "../../../packages/shell/src/session/past.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { MoreKept, RunMark, useLastRuns } from "../../../packages/shell/src/ui/Past.tsx";

/** How many stand in the row, the "+3" for those before them among them. */
const MOST = { desk: 12, phone: 5 } as const;

/** The title is left as it is (the owner, 2026-12-24): only a kept run has a mark there, and with none kept nothing is drawn. */
export function KeptMarks({ phone }: { readonly phone: boolean }) {
  const store = useStore(), { shelf } = store, kept = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs), { marks } = useLastRuns(Infinity);
  if (kept.length === 0) return null;
  const most = phone ? MOST.phone : MOST.desk, before = kept.length > most ? kept.length - most + 1 : 0;
  return (
    <span className="hf-keeps" role="group" aria-label="The runs you kept, the newest last" data-region="kept-marks">
      <MoreKept runs={kept.slice(0, before)} />
      {kept.slice(before).map((k, i, { length }) => {
        const won = k.result === "won", newest = i === length - 1;
        // One from before the last twelve is known by what lies on the shelf: when it ended, how, and on which difficulty.
        const run = marks.find((m) => m.kept === k)?.run ?? { won, difficulty: DIFFICULTIES.find((d) => d === k.difficulty) ?? "regular", at: k.endedAt, where: null, by: null };
        return <RunMark key={k.runId} won={won} words={pastRunWords(run)} side={phone ? PHONE.tap : newest ? 26 : 20} sign={newest ? 19 : 14} control={`kept-${k.runId}`} onClick={() => store.openKept(k.runId)} />;
      })}
    </span>
  );
}
