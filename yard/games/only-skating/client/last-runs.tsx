// Her last runs on the title, the newest at the right, each read without pointing at it: the head of whoever stood over her,
// or her own after a run won; the act it ended in; and the biggest landing of it, large and in brass as a run's last page has
// it (end.tsx). A run he kept is framed and a press opens its page; those he kept that don't stand here are "+3" before them.

import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { KeptRun } from "../../../packages/shell/src/kept/shelf.ts";
import type { PastRun } from "../../../packages/shell/src/session/past.ts";
import { pastRunWords } from "../../../packages/shell/src/session/past.ts";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { MoreKept, useLastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Img } from "../../../packages/shell/src/ui/Img.tsx";
import { game } from "../content/index.ts";
import { HEADS } from "./heads.ts";
import { FoeSign, HER } from "./stop-figure.tsx";
import { whole } from "./sum.tsx";

/** How many of them stand in a row. */
const MOST = { desk: 3, phone: 1 } as const;

/** "+3" before them: as high as a head beside it (`HEAD`). */
const HEAD = { desk: 52, phone: 30 } as const;
const MORE = { desk: { height: HEAD.desk, minWidth: 34, fontSize: 28 }, phone: { height: HEAD.phone, minWidth: 24, fontSize: 18 } } as const;

/** Whoever beat a run, by his id: kept since 2026-12-24, and before that by his name alone. */
export const foeOf = (run: PastRun): string | null => run.foe ?? Object.entries(game.content.enemies).find(([, d]) => d.name === run.by)?.[0] ?? null;
/** The act a run ended in, as `runSaid` (counted.ts) has it. */
export const actOf = (run: PastRun): string | null => /Act \d/.exec(run.where ?? "")?.[0] ?? null;
/** Whether a run says something here: one given up for another has nobody in it and no end. */
export const says = (r: PastRun): boolean => r.left !== true && (r.won || foeOf(r) !== null);

export function LastRuns() {
  useSnap();
  const form = useForm(), { marks, more } = useLastRuns(MOST[form], { shows: says, gives: 0 });
  return marks.length + more.length === 0 ? null : (
    <div role="group" aria-label="Your last runs, the newest last" data-region="last-runs">
      <MoreKept runs={more} style={MORE[form]} />
      {marks.map(({ run, kept }, i) => (
        <Run key={`${run.at ?? ""}:${i}`} run={run} kept={kept} />
      ))}
    </div>
  );
}

function Run(props: { readonly run: PastRun; readonly kept: KeptRun | null }) {
  const { run, kept } = props, store = useStore(), { title, line } = pastRunWords(run), foe = foeOf(run), act = actOf(run), px = HEAD[useForm()];
  const best = run.best === undefined ? null : `Your biggest landing: ${whole(run.best)}.`, words = { title, line, math: best }, tip = useTip(words);
  const names = { "aria-label": [`${title}.`, line, best].filter((x) => x !== null && x !== "").join(" "), "data-past-run": run.won ? "won" : "lost" };
  const drawn = (
    <>
      {run.won || foe === null ? <Her size={px} /> : <FoeSign foe={foe} size={px} />}
      <span aria-hidden="true">
        {act !== null && <small>{act}</small>}
        {run.best !== undefined && <b className="display">{whole(run.best)}</b>}
      </span>
    </>
  );
  return kept === null ? (
    <span {...tip} {...names} role="img">{drawn}</span>
  ) : (
    <TipButton words={words} {...names} data-control={`kept-${kept.runId}`} onClick={() => store.openKept(kept.runId)}>{drawn}</TipButton>
  );
}

/** Her own head, as a foe's is drawn: cut from her picture, which is 480 px wide, by its place in it (heads.ts). */
function Her(props: { readonly size: number }) {
  const url = useStore().game.art.picture(HER), { size } = props, { x, y, side } = HEADS.player, k = size / side;
  return url === null ? null : (
    <span style={{ position: "relative", flex: "none", width: size, height: size, overflow: "hidden", borderRadius: Math.round(size / 6), background: "radial-gradient(circle at 50% 40%, #b9a77d, #5d5340)" }}>
      <Img src={url} style={{ position: "absolute", left: -x * k, top: -y * k, width: 480 * k, maxWidth: "none" }} />
    </span>
  );
}
