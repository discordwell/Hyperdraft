// The fight's numbers as far as the step that plays has told them. The page has the step's end the moment it is sent, and
// tells it for a second or more: a number that stood at the end already ran ahead of what changed it. So the engine is
// looked on as it plays the step (mechanics/fall/stand.ts), each event told keeps the numbers as they were after it, the
// presented view carries the last of them, and the board reads them until the step is told.
//
// Regression (the film of 2026-12-23, "numbers that run ahead"): a kin was marked Dazzled 1.1 s before the flash, Bosun's
// power rose before the card that feeds him was played, and a Wreckfish grown at the turn's start said 1/1 for five seconds.

import type { EnemyView, MechAbout } from "../../../packages/core/src/index.ts";
import type { Stand } from "../mechanics/fall/observe.ts";
import { plateOf, standOf } from "../mechanics/fall/observe.ts";
import { watched } from "../mechanics/fall/stand.ts";
import type { ToldOf } from "../mechanics/types.ts";
import { FALL_EV } from "../mechanics/types.ts";
import type { FallView, Model } from "./shape.tsx";
import { mechOf } from "./shape.tsx";

/** A step as it was looked on: the numbers once its card was paid for, before anything else; and what each of hers has that comes in it, as it comes. */
type Step = { opens: Stand | null; readonly comes: Record<string, Stand["followers"][string]> };
/** The last the page was told: the numbers then, and of which step. */
export type Told = { readonly step: Step; readonly stand: Stand };

/** What each event told left, by its own `about`. */
const left = new WeakMap<object, Told>();
/** The step that led to a state, and to its observation. */
const steps = new WeakMap<object, Step>();

/**
 * One that joins grown by a keepsake says what it has grown by as that has come to it (beats.tsx), with whatever is told
 * next. Regression (2026-12-23): a strike that a keepsake makes harder names it and by how much too, and that was taken off
 * the striker: a Herring Ball of 8/11 said "-8/0" from its blow to the turn's end.
 */
function bare(s: Stand, about: MechAbout): Stand {
  const n = (about.own as Partial<ToldOf> | undefined)?.keepsake?.n ?? 0;
  const f = n === 0 ? undefined : s.followers[about.block as number];
  if (f === undefined) return s;
  const now = { power: f.now.power - n, toughness: f.now.toughness - n };
  return { ...s, followers: { ...s.followers, [about.block as number]: { ...f, now, growth: f.growth - n, plate: plateOf(f.printed, now, f.damage) } } };
}

/** Plays a step looking on, and gives what came of it with the step (`cameBy`). */
export function lookedOn<T>(play: () => T): { readonly r: T; readonly step: Step } {
  const step: Step = { opens: null, comes: {} };
  let last: Stand | null = null;
  const r = watched((es, s, event) => {
    if (!es.log.enabled) return;
    const now = standOf(es, s);
    // Whoever is gone keeps the numbers it went with, for as long as it is still seen to go. Regression (the film of
    // 2026-12-23): a guard that a strike of 8 sank stood at its full 2/2 again while it sank.
    const stand: Stand = last === null ? now : { ...now, followers: { ...last.followers, ...now.followers }, kin: { ...last.kin, ...now.kin } };
    last = stand;
    const told = event?.ev === FALL_EV.join ? bare(stand, event.about) : stand;
    for (const [id, f] of Object.entries(told.followers)) step.comes[id] ??= f;
    if (event !== null) left.set(event.about, { step, stand: told });
    else step.opens ??= stand;
  }, play);
  return { r, step };
}
/** `to` is the state `step` led to. */
export function cameBy<T extends object>(step: Step, to: T): T {
  steps.set(to, step);
  return to;
}
/** `to` is of the step that led to `from`: a state and what is seen of it. */
export function sameStep<T extends object>(from: object, to: T): T {
  const step = steps.get(from);
  if (step !== undefined) steps.set(to, step);
  return to;
}
/** What the event leaves the page told, or null where it says nothing of the fight's numbers. */
export const toldBy = (about: object | undefined): Told | null => (about === undefined ? null : (left.get(about) ?? null));

const byId = <X, V>(all: readonly X[], id: (x: X) => number, v: (x: X) => V): Readonly<Record<string, V>> => Object.fromEntries(all.map((x) => [id(x), v(x)]));
const standing = (f: FallView): Stand => ({ sources: f.sources, lays: f.lays, mana: f.mana, manaNow: f.manaNow, foodPays: f.foodPays, blind: f.blind, dry: f.dry, fall: f.fall, followers: byId(f.followers, (x) => x.id, (x) => x), kin: byId(f.kin, (x) => x.uid, (x) => x), hunter: f.hunter });

/**
 * The numbers as far as they are told, or null where nothing is being told and the observation's own are so. One that is on
 * its way in has what it comes with. Regression (the film of 2026-12-23): a Krill said "2/2" as its card was let go, then
 * "1/1", and "2/2" again as Barnacles grew it.
 */
export function standNow(m: Pick<Model, "obs" | "shown" | "view" | "shell">): Stand | null {
  const step = m.obs === null || m.shell.replayKind === null ? undefined : steps.get(m.obs);
  if (step === undefined) return null;
  const last = m.view?.told;
  const was = last?.step === step ? null : mechOf(m.shown);
  const s = last?.step === step ? last.stand : (step.opens ?? (was === null ? null : standing(was.fall)));
  return s === null ? null : { ...s, followers: { ...step.comes, ...s.followers } };
}

const FOLLOWER = ["printed", "now", "plate", "growth", "sword", "pump", "damage", "holes", "slimed", "stung", "strikes", "young"] as const;
const KIN = ["printed", "now", "plate", "growth", "damage", "stung", "dazzled"] as const;
const only = <X extends object, K extends keyof X>(x: X, keys: readonly K[]): Pick<X, K> => Object.fromEntries(keys.map((k) => [k, x[k]])) as Pick<X, K>;

/** `fall` with what she has to spend as it is told: what a card costs is gone from the pool as it is let go, and what is gained is there as it comes. */
export function purseOf(m: Pick<Model, "obs" | "shown" | "view" | "shell">, fall: FallView): FallView {
  const s = standNow(m);
  return s === null ? fall : { ...fall, sources: s.sources, lays: s.lays, mana: s.mana, manaNow: s.manaNow, foodPays: s.foodPays, blind: s.blind, dry: s.dry };
}

/** The fight as it stands in `fall`, with its numbers as `s` has them. A foe's health is the presented view's, which falls as a blow lands. */
export function asTold(fall: FallView, s: Stand | null, foes: readonly Pick<EnemyView, "uid" | "hp">[]): FallView {
  if (s === null) return fall;
  return {
    ...fall,
    sources: s.sources,
    lays: s.lays,
    mana: s.mana,
    manaNow: s.manaNow,
    foodPays: s.foodPays,
    blind: s.blind,
    dry: s.dry,
    fall: s.fall,
    followers: fall.followers.map((f) => (s.followers[f.id] === undefined ? f : { ...f, ...only(s.followers[f.id]!, FOLLOWER) })),
    kin: fall.kin.map((k) => {
      const n = s.kin[k.uid];
      if (n === undefined) return k;
      const hp = foes.find((e) => (e.uid as number) === k.uid)?.hp;
      const damage = hp === undefined ? n.damage : Math.max(0, n.now.toughness - hp);
      return { ...k, ...only(n, KIN), damage, plate: plateOf(n.printed, n.now, damage) };
    }),
    hunter: fall.hunter === null || s.hunter === null ? fall.hunter : { ...fall.hunter, ...only(s.hunter, ["growth", "stung", "dazzled"]) },
  };
}
