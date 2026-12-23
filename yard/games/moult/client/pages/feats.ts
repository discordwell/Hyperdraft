// What the pages between fights keep of their own: the hardest blow of any run on this device, for the last page to set
// a run's own beside. Laid round the game's own slice (../slice.tsx), whose state it leaves alone. What a run adds up to
// and what a fight paid are not here: the rules keep them (more.ts).

import type { Committed, Slice } from "../../../../packages/shell/src/game.ts";
import type { Blow } from "../../mechanics/tally.ts";
import type { Local, Model, Shape } from "../engine.tsx";
import { moreOf } from "./more.ts";

/** `best`: the hardest blow of any run ended on this device. `was`: the same before the one that ended here now. */
type Feats = { readonly best: Blow; readonly was: Blow; };
const NO_BLOW: Blow = { n: 0, card: null };
const NONE: Feats = { best: NO_BLOW, was: NO_BLOW };

const inLocal = (l: Local): Feats => ({ ...NONE, ...(l as { readonly feats?: Feats }).feats });
const put = (l: Local, feats: Feats): Local => ({ ...l, feats }) as Local;
export const featsOf = (m: Model): Feats => (m as { readonly feats?: Feats }).feats ?? NONE;

function readBlow(raw: unknown): Blow {
  const { n, card } = (raw ?? {}) as { readonly n?: unknown; readonly card?: { readonly id?: unknown; readonly tier?: unknown } | null };
  if (typeof n !== "number" || !Number.isFinite(n)) return NO_BLOW;
  return { n, card: typeof card?.id === "string" && typeof card.tier === "number" ? { id: card.id as never, tier: card.tier } : null };
}

/** The best with the run that this step ended in it. */
function ended({ before, after }: Committed<Shape>, f: Feats): Pick<Feats, "best" | "was"> {
  const blow = moreOf(after).tally?.blow;
  if (after.screen.view !== "over" || before.screen.view === "over" || blow === undefined) return f;
  return { was: f.best, best: blow.n > f.best.n ? blow : f.best };
}

export function withFeats(inner: Slice<Shape>): Slice<Shape> {
  return {
    ...inner,
    model: (i) => ({ ...inner.model(i), feats: inLocal(i.local) }) as Model,
    onStep: (step, local) => {
      const f = inLocal(local);
      return put(inner.onStep?.(step, local) ?? local, { ...f, ...ended(step, f) });
    },
    device: {
      write: (l) => ({ ...(inner.device?.write(l) as object | undefined), best: inLocal(l).best }),
      read: (raw, local) => {
        const l = inner.device?.read(raw, local) ?? local;
        const best = readBlow((raw as { readonly best?: unknown } | null)?.best);
        return put(l, { ...inLocal(l), best, was: best });
      },
    },
  };
}
