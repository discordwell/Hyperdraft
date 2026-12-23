// Where the run CONTINUE goes back to stands, on a line of its own under the button's word (stands.ts). A title a game draws
// itself puts it in its button too, or beside it where the button has no room: a smaller line in the body's letters, which
// its sheet dresses by `[data-region="goes-on"]`.

import type { CSSProperties } from "react";
import type { GoingOn } from "./going-on.ts";

export const GoesOn = ({ going, style }: { readonly going: GoingOn | null; readonly style?: CSSProperties }) =>
  going === null || going.at === null ? null : (
    <small data-region="goes-on" style={style}>
      {going.at}
    </small>
  );
