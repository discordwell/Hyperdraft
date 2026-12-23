// What a run comes to in numbers, for its last page: the hardest blow she has struck, in this run and in any on this
// device, and with which card; the fights won, the turns, the moults, the most Might at once; and how its last fight
// ended. Laid round the game's own slice (../slice.tsx), whose state it leaves alone. It keeps what a won fight paid as
// well, for the reward page to say.

import type { Block, Committed, Log, Slice } from "../../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../../packages/core/src/index.ts";
import { whatBeat } from "../../../../packages/protocol/src/index.ts";
import { MOULT } from "../../mechanics/kinds.ts";
import type { Local, Model, Shape } from "../engine.tsx";

/** One hit on a foe: how much, its Shell counted, and the card it was struck with, if it was a card. */
export type Blow = { readonly n: number; readonly card: string | null };
/** What the last fight paid beside its choice: gold, and the jars that lay in its litter, by id. */
export type Paid = { readonly gold: number; readonly jars: readonly string[] };
/** What a run has added up to so far. */
export type Tally = { readonly fights: number; readonly turns: number; readonly moults: number; readonly might: number };
/** The fight a run ended in: its name, the turn it was, who stood in it, and who took the last of her health with what. */
export type Last = { readonly fight: string; readonly turn: number; readonly foes: readonly string[]; readonly by: { readonly name: string; readonly foe: string | null; readonly move: string | null } | null };
type Feats = { readonly blow: Blow; readonly best: Blow; readonly was: Blow; readonly paid: Paid | null; readonly tally: Tally; readonly last: Last | null };
const NO_BLOW: Blow = { n: 0, card: null };
const NO_TALLY: Tally = { fights: 0, turns: 0, moults: 0, might: 0 };
const NONE: Feats = { blow: NO_BLOW, best: NO_BLOW, was: NO_BLOW, paid: null, tally: NO_TALLY, last: null };

const inLocal = (l: Local): Feats => ({ ...NONE, ...(l as { readonly feats?: Feats }).feats });
const put = (l: Local, feats: Feats): Local => ({ ...l, feats }) as Local;
/** The feats of the run on the page: its hardest blow, the best of any, and the best before this run. */
export const featsOf = (m: Model): Feats => (m as { readonly feats?: Feats }).feats ?? NONE;

const readBlow = (raw: unknown): Blow => {
  const x = (raw ?? {}) as Partial<Blow>;
  return typeof x.n === "number" && Number.isFinite(x.n) ? { n: x.n, card: typeof x.card === "string" ? x.card : null } : NO_BLOW;
};
const harder = (a: Blow, b: Blow): Blow => (b.n > a.n ? b : a);

const readTally = (raw: unknown): Tally => {
  const x = (raw ?? {}) as Partial<Record<keyof Tally, unknown>>;
  const n = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
  return { fights: n(x.fights), turns: n(x.turns), moults: n(x.moults), might: n(x.might) };
};

/** Every event of a step's log, in order. */
const eventsOf = (log: Log<GameEvent>): readonly GameEvent[] => {
  const all = (xs: readonly (GameEvent | Block<GameEvent>)[]): GameEvent[] => xs.flatMap((x) => ("children" in x ? all(x.children) : [x]));
  return all(log);
};

/** The hardest hit on a foe in a step's log. */
const hardest = (log: Log<GameEvent>): number => eventsOf(log).reduce((most, x) => (x.e === "hit" && x.target.unit === "enemy" ? Math.max(most, x.amount) : most), 0);

function counted(step: Committed<Shape>, was: Tally): Tally {
  const all = eventsOf(step.shown);
  const n = (is: (e: GameEvent) => boolean): number => all.filter(is).length;
  const might = all.reduce((most, e) => (e.e === "status" && e.unit.unit === "player" && (e.status as string) === "grit" ? Math.max(most, e.after) : most), was.might);
  return {
    fights: was.fights + n((e) => e.e === "encounterEnded" && e.result === "victory"),
    turns: was.turns + n((e) => e.e === "turnStarted"),
    moults: was.moults + n((e) => e.e === "mech" && (e.by as string) === MOULT && e.ev === "moult"),
    might,
  };
}

/** How the run's last fight ended, as the step that ended it leaves it. */
function lastOf({ before, after, shown }: Committed<Shape>): Last | null {
  if (after.screen.view !== "over" || before.screen.view !== "encounter") return null;
  const { screen } = before;
  const beat = after.screen.result === "won" ? null : whatBeat(shown as never, before);
  const who = beat?.foe == null ? undefined : screen.enemies.find((e) => (e.enemy as string) === beat.foe);
  return { fight: screen.case.name, turn: screen.turn, foes: screen.enemies.map((e) => e.enemy as string), by: beat === null || beat.foe === null ? null : { ...beat, move: who?.intent?.name ?? null } };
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
      return put(inner.onStep?.(step, local) ?? local, { ...f, blow, best: harder(f.best, blow), paid: paidBy(step, f.paid), tally: counted(step, f.tally), last: lastOf(step) ?? f.last });
    },
    kept: {
      write: (l) => ({ ...(inner.kept?.write(l) as object | undefined), blow: inLocal(l).blow, tally: inLocal(l).tally }),
      read: (raw) => {
        const l = inner.kept?.read(raw) ?? inner.init();
        const was = raw as { readonly blow?: unknown; readonly tally?: unknown } | null;
        const blow = readBlow(was?.blow);
        return put(l, { ...NONE, blow, best: blow, tally: readTally(was?.tally) });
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
