// "Keep this run" on an ending (the owner, 2026-12-24: "we should store run histories locally but only on demand"), as a
// game's own ending places it, beside "Why did I lose?". Pressed, the whole run is laid on the shelf (shelf.ts) and the
// button is the way to its page. It draws nothing on a run that goes on, on a frame's, and on one that was not recorded.

import type { CSSProperties } from "react";
import { useState, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { Store } from "../app/store.ts";
import type { GameShape } from "../game.ts";
import { PHONE } from "../theme/css.ts";
import { QUIET } from "../ui/Again.tsx";
import { TipButton } from "../ui/Button.tsx";
import { fileName, saveFile } from "./file.ts";
import type { Keeping } from "./shelf.ts";
import { textOfRun } from "./shelf.ts";
import { tellKept } from "./telling.ts";

export const KEEP_WORDS = {
  keep: { title: "Keep this run", line: "It stays in this browser, with its map, its fights and its deck, until you delete it." },
  open: { title: "Look at this run", line: "You kept it. Its mark in your last runs opens it too." },
  file: { title: "Save as a file", line: "The whole run, as a file on your device." },
  full: "There is no room left for this run in this browser. Save it as a file, or delete one you kept.",
  shut: "This browser does not let the game store anything. Save the run as a file.",
} as const;

/** What the button says before it is pressed and after, where a game gives no words of its own for it. */
const LABELS = { keep: "KEEP THIS RUN", open: "LOOK AT THIS RUN" } as const;

/** `style`: where the page has the button stand; `box`: where the words do that say it found no room; `labels`: the button's words as the page's other buttons are written; `className`: a class of the page's own buttons, whose look it has then and none of the shell's. */
export function KeepRun(props: { readonly labels?: { readonly keep: string; readonly open: string; readonly file?: string } | undefined; readonly className?: string | undefined; readonly style?: CSSProperties | undefined; readonly box?: CSSProperties | undefined }) {
  const store = useStore() as unknown as Store<GameShape>;
  useSnap();
  const phone = useForm() === "phone";
  const runs = useSyncExternalStore(store.shelf.subscribe, store.shelf.runs, store.shelf.runs);
  const [no, setNo] = useState<{ readonly of: string; readonly why: Exclude<Keeping, "kept"> } | null>(null);
  const ended = store.endedRun();
  if (ended === null) return null;
  const { run, lines } = ended, labels = props.labels ?? LABELS, { className } = props;
  const look: CSSProperties = { ...(className !== undefined ? {} : { ...QUIET, ...(phone ? { fontSize: "var(--fs-md)", minHeight: PHONE.tap } : {}) }), ...props.style };
  if (runs.some((r) => r.runId === run.runId && r.endedAt === run.endedAt))
    return (
      <TipButton words={KEEP_WORDS.open} data-control="kept-open" className={className} style={look} onClick={() => store.openKept(run.runId)}>
        {labels.open}
      </TipButton>
    );
  if (no?.of === run.runId)
    return (
      <div data-region="keep-refused" className="col" style={{ alignItems: "center", gap: 6, ...props.box }}>
        <p role="status" className="small" style={{ margin: 0, maxWidth: "36em", textWrap: "balance" }}>
          {KEEP_WORDS[no.why]}
        </p>
        <TipButton words={KEEP_WORDS.file} data-control="kept-file" className={className} style={look} onClick={() => saveFile(fileName(store.game.id, run), textOfRun(lines))}>
          {props.labels?.file ?? "SAVE AS A FILE"}
        </TipButton>
      </div>
    );
  const keep = () => {
    const kept = store.shelf.keep(lines);
    if (kept !== "kept") return setNo({ of: run.runId, why: kept });
    void tellKept(store, run.runId, run.endedAt, store.getSnapshot().obs);
  };
  return (
    <TipButton words={KEEP_WORDS.keep} data-control="keep-run" className={className} style={look} onClick={keep}>
      {labels.keep}
    </TipButton>
  );
}
