// The sweep as a client's unit test reads it, every card kind in the pack's first place with the scripted frames' claims,
// made once in a run of the tests (packages/tmp/src/once.ts): pages.test.tsx and sweep-sample.test.tsx each drew all of it.

import { sweep } from "../../../../packages/shell/node/sweep.tsx";
import { once } from "../../../../packages/tmp/src/once.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { script } from "./scripted.ts";

export const unitSweep = (): ReturnType<typeof sweep> =>
  once("beast-unit-sweep", () => {
    script();
    return sweep(client, game);
  });
