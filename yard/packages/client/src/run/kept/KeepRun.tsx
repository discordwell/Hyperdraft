// KEEP THIS RUN on the page a run ends on (the owner, 2026-12-24: "we should store run histories locally but only on
// demand"). One press lays the whole run on the shelf (shared/session/kept.ts) and has it told at once, for a later build
// could not step it again; the button is then the way to its page. Where the browser has no room for it nothing else goes for
// it: the page says so, and the button saves it as a file. It draws nothing for a run that was not recorded.

import { useState, useSyncExternalStore } from "react";
import { sound } from "../../audio/door.ts";
import { useSnap, useStore } from "../../shared/app/context.tsx";
import { useTip } from "../../shared/ui/Tip.tsx";
import { fileName, saveFile } from "../../../../shell/src/kept/file.ts";
import type { Keeping } from "../../../../shell/src/kept/shelf.ts";
import { textOfRun } from "../../../../shell/src/kept/shelf.ts";
import { tellKept } from "../../../../shell/src/kept/telling.ts";
import type { TipWords } from "../../shared/ui/Tip.tsx";
import { frontChoice } from "../TitlePage.tsx";
import { KEPT } from "./words.ts";
import "../style.ts";

function Quiet(props: { readonly control: string; readonly words: TipWords; readonly press: () => void; readonly children: string }) {
  const tip = useTip(props.words);
  return (
    <button type="button" {...tip} data-control={props.control} {...frontChoice(false, true)} onClick={props.press}>
      {props.children}
    </button>
  );
}

export function KeepRun() {
  const store = useStore();
  useSnap();
  const { keeps } = store, { shelf } = keeps;
  const runs = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const [no, setNo] = useState<{ readonly of: string; readonly why: Exclude<Keeping, "kept"> } | null>(null);
  const ended = store.endedRun();
  if (ended === null) return null;
  const { run, lines } = ended;
  const keep = (): void => {
    const kept = shelf.keep(lines);
    if (kept !== "kept") return setNo({ of: run.runId, why: kept });
    sound("leaf");
    void tellKept(keeps, run.runId, run.endedAt, store.getSnapshot().obs);
  };
  const why = no?.of === run.runId ? no.why : null;
  return (
    <div className="end-keep">
      {runs.some((r) => r.runId === run.runId && r.endedAt === run.endedAt) ? (
        <Quiet control="kept-open" words={KEPT.open} press={() => store.openKept(run.runId)}>
          LOOK AT THIS RUN
        </Quiet>
      ) : why === null ? (
        <Quiet control="keep-run" words={KEPT.keep} press={keep}>
          KEEP THIS RUN
        </Quiet>
      ) : (
        <>
          <p role="status" className="serif" data-region="keep-refused">
            {KEPT[why]}
          </p>
          <Quiet control="kept-file" words={KEPT.file} press={() => saveFile(fileName(keeps.game.id, run), textOfRun(lines))}>
            SAVE AS A FILE
          </Quiet>
        </>
      )}
    </div>
  );
}
