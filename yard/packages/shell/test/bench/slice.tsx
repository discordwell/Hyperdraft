// The bench's slice: the rows of the run layer dug (kept over a reload, as the template keeps them), a rest just
// taken, and the shop's deck shown to take a card out (fence.tsx: opened by REMOVE A CARD, closed by BACK, by Escape
// and by any step). A bench holds nothing before an action: a card is placed by its own action, and lifted by another.

import type { Legal, Slice } from "../../../../packages/shell/src/game.ts";
import type { Shape as TShape } from "../../../../harness/scaffold/client/engine.tsx";
import { dugOf } from "../../../../harness/scaffold/client/grid.tsx";
import { slice as template } from "../../../../harness/scaffold/client/slice.tsx";
import type { Local, Shape } from "./engine.tsx";

const NONE: Local = { dug: [], rest: null, removing: false };

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, dug: i.local.dug, rest: i.local.rest, removing: i.local.removing, shell: i.shell }),
  update: (local, msg) => (msg.t === "removing" ? { ...local, removing: msg.open } : { ...local, rest: { heal: msg.heal } }),
  // A cell of the run layer picked digs its row; a rest taken opens the rest page with what it healed.
  onStep: (step, local) => {
    const inner = step.before.legal.flatMap((l): Legal<TShape>[] => (l.action.t === "inner" ? [{ key: l.key, action: l.action.action }] : []));
    const dug = dugOf(step.before.inner, inner, step.key);
    const a = step.action;
    const healed = a.t === "inner" && a.action.t === "offDuty" && a.action.what === "rest" ? step.after.inner.run.hp - step.before.inner.run.hp : null;
    return { dug: dug === null ? local.dug : [...local.dug, dug], rest: healed === null ? null : { heal: healed }, removing: false };
  },
  // Escape closes the shop's deck, as BACK does.
  cancel: (local) => (local.removing ? { ...local, removing: false } : null),
  kept: {
    write: (local) => ({ dug: local.dug }),
    read: (raw) => {
      const t = template.kept?.read(raw) ?? null;
      return t === null ? null : { ...NONE, dug: t.dug };
    },
  },
};
