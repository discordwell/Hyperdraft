// What a foe on the stage holds, or does by its own rule, as the page stands (2026-12-22, the foes' round): the shell
// shut, the horn at his lips, the number he calls. It rides in the figure's art key after a `+` (skin/cast.ts draws it),
// so the stage's director changes the picture and nothing else of the figure.

import type { FoeSign } from "../mechanics/types.ts";
import type { CourseView } from "./shape.tsx";

type Asking = Pick<CourseView["foes"][number], "uid" | "ask" | "at" | "n" | "holds">;
/** What the foes will do with the row as laid, and what they have done so far in the turn being replayed. */
export type Told = { readonly will: readonly FoeSign[]; readonly done: readonly FoeSign[]; /** Its move as the row makes it passes her walls. */ readonly reaches: boolean };

/** How many lights the sack shows; past them it is full. */
const SACK = 6;

/** What this foe does now, or null where it stands as ever. */
export function doingOf(f: Asking | undefined, told: Told): string | null {
  if (f?.ask === undefined) return null;
  const said = (list: readonly FoeSign[], kind: FoeSign["kind"]): number => list.filter((s) => s.foe === f.uid && s.kind === kind).length;
  switch (f.ask) {
    // Shut from the first card it stops until the Work is over.
    case "shell": return said(told.done, "stops") > 0 ? "shut" : null;
    case "hornblower": return said(told.will, "calls") > 0 ? "horn" : null;
    case "climber": return told.reaches ? "grab" : null;
    case "crawler": return f.at === undefined ? null : "hangs";
    case "foreman": return f.n === undefined || f.n < 1 || f.n > 5 ? null : `calls-${f.n}`;
    case "hungry": return said(told.will, "eats") > 0 && said(told.done, "eats") === 0 ? "reach" : null;
    case "thief": return `sack-${Math.max(0, Math.min(SACK, (f.n ?? 0) - said(told.done, "gives") + said(told.done, "takes")))}`;
    case "hallminer": {
      // What the King has taken in the turn being replayed goes to the one he hands it to.
      const handed = told.done.some((s) => s.kind === "hands" && "foe" in s.on && s.on.foe === f.uid);
      const took = (on: "card" | "block"): boolean => handed && told.done.some((s) => s.kind === "takes" && on in s.on);
      const card = (f.holds?.length ?? 0) > 0 || took("card"), block = (f.n ?? 0) > 0 || took("block");
      return card && block ? "laden" : card ? "laden-card" : block ? "laden-block" : null;
    }
    default: return null;
  }
}

/** A figure's art key with what it does. */
export const doingArt = (art: string, doing: string | null): string => (doing === null ? art : `${art}+${doing}`);

/** What a foe's art says while a Mender stands beside it: as it falls it lies there, and is not gone (art.tsx `stage.looks`). It changes nothing else of the figure. */
export const LIES = "lies";
/** The beat a fallen foe gets up on where it lies (beats.tsx, skin/stage.ts). */
export const GETS_UP = "gets-up";
