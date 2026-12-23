// The number she will want to beat: the hardest blow she has struck, in this run and in any on this device, and with
// which card. Laid round the game's own slice (../slice.tsx), whose state it leaves alone. It keeps what a won fight
// paid as well, for the reward page to say.

import type { Block, Committed, Log, Slice } from "../../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import type { Local, Model, Shape } from "../engine.tsx";

/** One hit on a foe: how much, its Shell counted, and the card it was struck with, if it was a card. */
export type Blow = { readonly n: number; readonly card: string | null };
/** What the last fight paid beside its choice: gold, and the jars that lay in its litter, by id. */
export type Paid = { readonly gold: number; readonly jars: readonly string[] };
type Feats = { readonly blow: Blow; readonly best: Blow; readonly was: Blow; readonly paid: Paid | null };
const NO_BLOW: Blow = { n: 0, card: null };
const NONE: Feats = { blow: NO_BLOW, best: NO_BLOW, was: NO_BLOW, paid: null };

const inLocal = (l: Local): Feats => ({ ...NONE, ...(l as { readonly feats?: Feats }).feats });
const put = (l: Local, feats: Feats): Local => ({ ...l, feats }) as Local;
/** The feats of the run on the page: its hardest blow, the best of any, and the best before this run. */
export const featsOf = (m: Model): Feats => (m as { readonly feats?: Feats }).feats ?? NONE;

const readBlow = (raw: unknown): Blow => {
  const x = (raw ?? {}) as Partial<Blow>;
  return typeof x.n === "number" && Number.isFinite(x.n) ? { n: x.n, card: typeof x.card === "string" ? x.card : null } : NO_BLOW;
};
const harder = (a: Blow, b: Blow): Blow => (b.n > a.n ? b : a);

/** The hardest hit on a foe in a step's log. */
function hardest(log: Log<GameEvent>): number {
  let most = 0;
  const walk = (xs: readonly (GameEvent | Block<GameEvent>)[]): void => {
    for (const x of xs) {
      if ("children" in x) walk(x.children);
      else if (x.e === "hit" && x.target.unit === "enemy") most = Math.max(most, x.amount);
    }
  };
  walk(log);
  return most;
}

function struck(step: Committed<Shape>): Blow {
  const { action: a, before } = step;
  const hand = before.screen.view === "encounter" ? before.screen.hand : [];
  return { n: hardest(step.shown), card: a.t === "play" ? (hand.find((c) => c.uid === a.card)?.name ?? null) : null };
}

function paidBy({ before, after }: Committed<Shape>, was: Paid | null): Paid | null {
  if (after.screen.view !== "reward") return null;
  if (before.screen.view !== "encounter") return was;
  return { gold: after.run.gold - before.run.gold, jars: (after.run.favors ?? []).slice((before.run.favors ?? []).length).map((f) => f.favor as string) };
}

export function withFeats(inner: Slice<Shape>): Slice<Shape> {
  return {
    ...inner,
    model: (i) => ({ ...inner.model(i), feats: inLocal(i.local) }) as Model,
    onStep: (step, local) => {
      const f = inLocal(local);
      const blow = harder(f.blow, struck(step));
      return put(inner.onStep?.(step, local) ?? local, { ...f, blow, best: harder(f.best, blow), paid: paidBy(step, f.paid) });
    },
    kept: {
      write: (l) => ({ ...(inner.kept?.write(l) as object | undefined), blow: inLocal(l).blow }),
      read: (raw) => {
        const l = inner.kept?.read(raw) ?? inner.init();
        const blow = readBlow((raw as { readonly blow?: unknown } | null)?.blow);
        return put(l, { ...NONE, blow, best: blow });
      },
    },
    device: {
      write: (l) => ({ ...(inner.device?.write(l) as object | undefined), best: inLocal(l).best }),
      read: (raw, local) => {
        const l = inner.device?.read(raw, local) ?? local;
        const was = readBlow((raw as { readonly best?: unknown } | null)?.best);
        const f = inLocal(l);
        return put(l, { ...f, was, best: harder(was, f.blow) });
      },
    },
  };
}
