// Her last runs on the title, the newest first, each read without pointing at it: the head of whoever stood over her, or her
// own after a run won; the act it ended in; and the biggest landing of it, large and in brass as a run's last page has it (end.tsx).

import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { PastRun } from "../../../packages/shell/src/session/past.ts";
import { pastRunWords } from "../../../packages/shell/src/session/past.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { HEADS } from "./heads.ts";
import { FoeSign, HER } from "./stop-figure.tsx";
import { whole } from "./sum.tsx";

/** How many of them stand in a row. */
const MOST = { desk: 3, phone: 1 } as const;

/** Whoever beat a run, by his id: kept since 2026-12-24, and before that by his name alone. */
export const foeOf = (run: PastRun): string | null => run.foe ?? Object.entries(game.content.enemies).find(([, d]) => d.name === run.by)?.[0] ?? null;
/** The act a run ended in, as `runSaid` (counted.ts) has it. */
export const actOf = (run: PastRun): string | null => /Act \d/.exec(run.where ?? "")?.[0] ?? null;
/** The runs that say something: one given up for another has nobody in it and no end. */
export const shownRuns = (last: readonly PastRun[], most: number): readonly PastRun[] => last.filter((r) => r.left !== true && (r.won || foeOf(r) !== null)).slice(0, most);

export function LastRuns() {
  useSnap();
  const runs = shownRuns(useStore().past.last, MOST[useForm()]);
  return runs.length === 0 ? null : (
    <div role="group" aria-label="Your last runs, the newest first" data-region="last-runs">
      {runs.map((run, i) => (
        <Run key={`${run.at ?? ""}:${i}`} run={run} />
      ))}
    </div>
  );
}

function Run(props: { readonly run: PastRun }) {
  const { run } = props, phone = useForm() === "phone", words = pastRunWords(run), foe = foeOf(run), act = actOf(run), px = phone ? 30 : 52;
  const best = run.best === undefined ? null : `Your biggest landing: ${whole(run.best)}.`, tip = useTip({ ...words, math: best });
  return (
    <span {...tip} role="img" aria-label={[`${words.title}.`, words.line, best].filter((x) => x !== null && x !== "").join(" ")} data-past-run={run.won ? "won" : "lost"}>
      {run.won || foe === null ? <Her size={px} /> : <FoeSign foe={foe} size={px} />}
      <span aria-hidden="true">
        {act !== null && <small>{act}</small>}
        {run.best !== undefined && <b className="display">{whole(run.best)}</b>}
      </span>
    </span>
  );
}

/** Her own head, as a foe's is drawn: cut from her picture, which is 480 px wide, by its place in it (heads.ts). */
function Her(props: { readonly size: number }) {
  const url = useStore().game.art.picture(HER), { size } = props, { x, y, side } = HEADS.player, k = size / side;
  return url === null ? null : (
    <span style={{ position: "relative", flex: "none", width: size, height: size, overflow: "hidden", borderRadius: Math.round(size / 6), background: "radial-gradient(circle at 50% 40%, #b9a77d, #5d5340)" }}>
      <img src={url} alt="" draggable={false} style={{ position: "absolute", left: -x * k, top: -y * k, width: 480 * k, maxWidth: "none" }} />
    </span>
  );
}
