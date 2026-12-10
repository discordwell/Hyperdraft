// What `yard advance` (harness/cmd/advance.ts) calls from this unit: the briefs of a launch, and step 3, the late
// notes. `integrate.ts` holds the edits that wire these into advance.ts.

import type { Shape, StageId } from "../graph.ts";
import { type BriefIndex, writeBriefs } from "./generate.ts";
import { workerFolder } from "./worker.ts";

export { type BriefIndex, briefIndex } from "./generate.ts";
export { lateNotesStep, notesStatusLine, redLines } from "./late-notes.ts";

/** A launch's briefs, written; and what its launch line's args carry: the folder, the seats, worker.md's folder. */
export function writeStageBriefs(o: {
  readonly game: string;
  readonly dir: string;
  readonly id: StageId;
  readonly round: number;
  readonly part: number;
  readonly role: string;
  readonly shape: Shape;
  readonly index: BriefIndex;
  /** The repository whose lanes' folder holds the seats' scratch folders, made with the briefs. */
  readonly repo: string | null;
}): { readonly folder: string; readonly agents: ReturnType<typeof writeBriefs>["agents"]; readonly worker: string } {
  const worker = workerFolder();
  const { folder, agents } = writeBriefs({ ...o, worker });
  return { folder, agents, worker };
}
