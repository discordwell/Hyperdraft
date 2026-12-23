// Who draws which event.

import { container } from "./kinds/container.ts";
import { alongside } from "./kinds/alongside.ts";
import { hands } from "./kinds/hands.ts";
import type { Shows } from "./scene.ts";
import type { Happens } from "./table.ts";

export function shows(what: Happens): Shows {
  switch (what.is) {
    case "container": return container(what);
    case "hands": return hands(what);
    case "alongside": return alongside(what);
  }
}
