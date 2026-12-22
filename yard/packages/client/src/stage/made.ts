// Which paintings have a 3D body in public/bodies (`char.<id>.<pose>`), as the build found them, and the outline each waits
// in until his body has come (scripts/made-bodies.ts).

import { KNOWN } from "../shared/assets/known.ts";
import type { Loop } from "./outline.ts";
import { unpackLoops } from "./outline.ts";

export const MADE: ReadonlySet<string> = KNOWN.made;

/** Whether a person (by whose paintings he wears, catalog.ts `artIdOf`) fights as a body of his own: he has one he rests in. */
export const hasBody = (id: string): boolean => MADE.has(`char.${id}.idle`);

/** The outline of whoever stands in a painting, and the gaps in it; none where he has no body. */
export const outlineOf = (file: string): readonly Loop[] => (KNOWN.outlines[file] === undefined ? [] : unpackLoops(KNOWN.outlines[file]));
