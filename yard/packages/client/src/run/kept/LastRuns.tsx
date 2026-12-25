// His last runs on the title (the owner, 2026-12-24), the oldest left and the newest right: each by its leaf (RunLeaf.tsx),
// which says when it was, how it ended, how far he got and who beat him where one points at it. One he kept is pinned there, and a press opens its page (KeptPage.tsx);
// those he kept that have no leaf here any more stand before them as a number. Nothing in a browser that never ended a run.

import { useSyncExternalStore } from "react";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { PICTURES } from "../../shared/app/parts.ts";
import { useLater } from "../../shared/app/later.tsx";
import { useFrameNow } from "../../shared/layout/phone.ts";
import { titleWords } from "../../shared/layout/title-picture.ts";
import type { PastRun } from "../../shared/session/past.ts";
import { whereOf } from "../../shared/session/past.ts";
import { useTip } from "../../shared/ui/Tip.tsx";
import { keptOf } from "../../../../shell/src/kept/shelf.ts";
import { RunLeaf } from "./RunLeaf.tsx";
import { lastRunWords } from "./words.ts";

/** How many leaves there is room for, and how wide one is: at a desk in the title's own pixels, whose foot is as low as its window. */
const ROOM = { desk: { most: 12, w: 40 }, phone: { most: 6, w: 40 } } as const;

function Mark(props: { readonly run: PastRun; readonly kept: string | null; readonly w: number }) {
  const { run, kept, w } = props;
  const store = useStore();
  const words = lastRunWords(run, kept !== null);
  const tip = useTip(words);
  const leaf = <RunLeaf won={run.won} at={whereOf(run.where)} foe={run.foe ?? null} w={w} />;
  const says = { "aria-label": `${words.title}. ${words.line}`, "data-past-run": run.won ? "won" : "lost" };
  return kept === null ? (
    <span {...tip} {...says} role="img" className="last-run">
      {leaf}
    </span>
  ) : (
    <button type="button" {...tip} {...says} className="last-run" data-control={`kept-${kept}`} onClick={() => store.openKept(kept)}>
      {leaf}
      <i className="last-run-pin" aria-hidden="true" />
    </button>
  );
}

function More(props: { readonly n: number; readonly newest: string }) {
  const store = useStore();
  const tip = useTip({ title: `${props.n} more you kept`, line: props.n === 1 ? "A run from before these." : "Runs from before these.", page: null });
  return (
    <button type="button" {...tip} className="last-run last-run-more num" data-control="kept-more" onClick={() => store.openKept(props.newest)}>
      +{props.n}
    </button>
  );
}

export function LastRuns() {
  const { shelf } = useStore().keeps;
  const { past } = useSnap();
  const kept = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const frame = useFrameNow(), { most, w: wide } = ROOM[frame?.form ?? "desk"];
  const w = frame === null || frame.form === "phone" ? wide : Math.floor(wide * titleWords(frame.size));
  // The faces are cut from the paintings once the page knows them; somebody else asks for that.
  useLater(PICTURES, false);
  const all = past.last.map((run) => ({ run, kept: keptOf(run, kept) }));
  const outside = (n: number) => kept.filter((k) => !all.slice(0, n).some((m) => m.kept === k));
  const shown = outside(most).length > 0 ? most - 1 : most, more = outside(shown);
  if (all.length === 0 && more.length === 0) return null;
  return (
    <div role="group" aria-label="Your last runs, the newest last" data-region="last-runs" className="last-runs">
      {more.length > 0 && <More n={more.length} newest={more.at(-1)!.runId} />}
      {all
        .slice(0, shown)
        .reverse()
        .map(({ run, kept: k }, i) => (
          <Mark key={`${run.at ?? ""}:${i}`} run={run} kept={k?.runId ?? null} w={w} />
        ))}
    </div>
  );
}
