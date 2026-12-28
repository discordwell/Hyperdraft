// What a run adds up to, for its last page: the fights won, the turns, the moults, the most Might at once, the hardest
// blow and the card that struck it, each fight by itself, and who took the last of her health with what. The rules keep it in the run, so a
// run closed and opened again, taken back a step or played from its seed says the same. Nothing here changes a fight.

import type { CardId, EncSim, EncounterState, Json, Mechanic, RunState } from "../../../packages/core/src/index.ts";
import { fact, favorsOf } from "../../../packages/core/src/index.ts";
import { MOULT } from "./kinds.ts";
import type { Fight } from "./moult.ts";

/** One hit on a foe, its Shell counted, and the card it was struck with, if it was a card. */
export type Blow = { readonly n: number; readonly card: { readonly id: CardId; readonly tier: number } | null };
/** Her purse, how many jars, and her health; a run begun before 2026-12-23 kept no health here. */
type Had = { readonly gold: number; readonly jars: number; readonly hp?: number };
/** One fight, in the order they were fought; the one she died in is the last. */
export type Bout = {
  /** The fight, by its id. */
  readonly at: string;
  /** Who fell in it, in the order they did, and not whoever walked out. */
  readonly fell: readonly string[];
  readonly turns: number; readonly moults: number;
  /** The health it cost her, and the hardest blow she struck in it. */
  readonly lost: number; readonly blow: number;
};
/** A foe as a fight left it: the move it showed, the Shell it had, and the signs of its rules. */
export type As = { readonly move: string | null; readonly block: number; readonly signs: readonly { readonly id: string; readonly n?: number }[] };
export type Tally = {
  readonly fights: number; readonly turns: number; readonly moults: number; readonly might: number; readonly blow: Blow;
  /** The cast that was hers as the last fight ended: one that stood, one that lay there, or none. */
  readonly cast: "stands" | "lies" | null;
  /** The fights since 2026-12-23, when the run began to keep them: a run begun before has fewer than it won. */
  readonly bouts?: readonly Bout[];
  /** Whose blow she died of, the move it was, how hard it landed, as the fight showed it, and how much of that her Shell stopped; a run that ended before 2026-12-23, 14:30 does not say how hard. */
  readonly by?: { readonly foe: string; /** How many of its kind the fight had before it: the second Chucker-out has a face of its own. */ readonly kin?: number; readonly move: string | null; readonly blow?: { readonly n: number; readonly shell: number } };
  /** Who still stood as she died; a run that ended before 2026-12-23 does not say. */
  readonly stood?: readonly string[];
  /** And how many of its kind each of them had before it; a run that ended before 2026-12-27 does not say. */
  readonly kin?: readonly number[];
  /** And as what each of them stood there, for the picture it has of that: an open door is no door (2026-12-28). A run that ended before does not say. */
  readonly as?: readonly As[];
  /** What she had as the last fight ended, before it paid, and the stop it was at. */
  readonly had?: Had & { readonly stop: string | null };
};
type InFight = { might: number; blow: Blow; /** Her health as it began. */ hp?: number; by?: Tally["by"]; had?: Had; /** What each foe has struck her for in this fight, as its blows came down (halved by the hurdle, 0 where they missed), before Shell, by uid. */ struck?: Record<number, number>; /** How hard the blow lands that is landing now. */ lands?: number; /** What the card being played has struck each foe for so far, by uid: all its hits on one foe are one blow (nine of 24 were told as 24, 2026-12-23). */ strikes?: Record<number, number> };
const NO_BLOW: Blow = { n: 0, card: null };
const NONE: Tally = { fights: 0, turns: 0, moults: 0, might: 0, blow: NO_BLOW, cast: null };

/** The tally of a run, or null for one begun before there was any: then nobody knows. */
export const tallyOf = (run: RunState): Tally | null => ((run.mech?.[MOULT] ?? {}) as { readonly tally?: Tally }).tally ?? null;

/** Its state with no count in it. */
const without = (x: Json): Json => ({ ...(x as object), tally: null }) as unknown as Json;
/** The same of what she carries through the run, which is given anew whenever it changes. */
const carriedWithout = fact((r: object) => without(r as Json) as object);
const harder = (a: Blow, b: Blow): Blow => (b.n > a.n ? b : a);

/** What each foe has struck her for in the fight as it stands, as its blows came down and before Shell, by uid. */
export const struckIn = (enc: EncounterState): Readonly<Record<number, number>> => (enc.mech?.[MOULT] as unknown as { readonly tally?: InFight } | undefined)?.tally?.struck ?? {};

/** How many of its kind stand before it in the fight, dead or alive. */
const kinOf = (es: EncSim, e: EncounterState["enemies"][number]): number => es.enc.enemies.filter((x) => x.enemy === e.enemy && (x.uid as number) < (e.uid as number)).length;

export function withTally(inner: Mechanic): Mechanic {
  /** The fight, with its count; one saved before there was a count starts it here. */
  const of = (s: Json): Fight & { tally: InFight } => {
    const fight = s as unknown as Fight & { tally?: InFight };
    fight.tally ??= { might: 0, blow: NO_BLOW };
    return fight as Fight & { tally: InFight };
  };
  /** The card a blow came from, or the one being played when it fell. */
  const cardOf = (es: EncSim, uid: number | null): Blow["card"] => {
    const c = uid === null ? undefined : es.run.deck[uid as never];
    return c === undefined ? null : { id: c.card, tier: c.tier };
  };
  const asIs = (es: EncSim, s: Json, e: EncounterState["enemies"][number]): As => ({ move: e.intent?.action ?? null, block: e.block, signs: (inner.foes?.traits?.(es, s, e.uid) ?? []).map(({ id, n }) => ({ id, ...(n === undefined ? {} : { n }) })) });
  const has = (es: EncSim): Had => ({ gold: es.run.gold, jars: favorsOf(es.run).length, hp: es.run.hp });
  return {
    ...inner,
    init: (es, run) => {
      const s = of(inner.init!(es, run));
      s.tally.hp = es.run.hp;
      return s as unknown as Json;
    },
    copy: (s) => {
      const c = of(inner.copy!(s)), { struck, strikes } = c.tally;
      c.tally = { ...c.tally };
      if (struck !== undefined) c.tally.struck = Object.assign({}, struck);
      if (strikes !== undefined) c.tally.strikes = Object.assign({}, strikes);
      return c as unknown as Json;
    },
    // Two turns that leave the same fight are one to whoever searches it, whatever was counted on the way.
    position: (es, s, r) => { const fight = without(s), run = r === null ? null : carriedWithout(r as object) as Json; return inner.position?.(es, fight, run) ?? ([fight, run] as Json); },
    hooks: {
      ...inner.hooks,
      statusApplied: (es, s, put) => {
        inner.hooks.statusApplied?.(es, s, put);
        const { tally } = of(s);
        if (put.unit.unit === "player") tally.might = Math.max(tally.might, es.enc.player.statuses.grit);
      },
      cardDone: (es, s, card, target) => {
        delete of(s).tally.strikes;
        inner.hooks.cardDone?.(es, s, card, target);
      },
    },
    afterFoeHit: (es, s, hit) => {
      const { tally } = of(s), { source } = hit, card = source.src === "card" || source.src === "habit" ? source.card : es.enc.piles.resolving;
      let n = hit.amount;
      if (source.src === "card" && source.card === es.enc.piles.resolving) {
        const strikes = (tally.strikes ??= {}), foe = hit.foe as number;
        n = strikes[foe] = (strikes[foe] ?? 0) + n;
      }
      tally.blow = harder(tally.blow, { n, card: cardOf(es, card) });
      inner.afterFoeHit?.(es, s, hit);
    },
    beforeBlock: (es, s, hit) => {
      const answer = inner.beforeBlock?.(es, s, hit) ?? { pass: hit.amount, block: true };
      of(s).tally.lands = answer.amount ?? hit.amount;
      return answer;
    },
    afterHit: (es, s, hit) => {
      const { source } = hit;
      // What a rule of its takes from her is said in that rule's own words, and not as a blow.
      if (source.src === "enemy" && hit.attack) {
        const struck = (of(s).tally.struck ??= {}), uid = source.enemy as number;
        struck[uid] = (struck[uid] ?? 0) + (of(s).tally.lands ?? hit.amount);
      }
      const foe = source.src === "enemy" && es.run.hp <= 0 ? es.enc.enemies.find((e) => e.uid === source.enemy) : undefined;
      if (foe !== undefined) of(s).tally.by ??= { foe: foe.enemy, kin: kinOf(es, foe), move: foe.intent?.action ?? null, blow: { n: of(s).tally.lands ?? hit.amount, shell: hit.absorbed ?? 0 } };
      inner.afterHit?.(es, s, hit);
    },
    // What lies in its litter is hers before the fight is closed.
    cleared: {
      most: inner.cleared!.most,
      say: (es, s, heard) => {
        of(s).tally.had ??= has(es);
        inner.cleared!.say(es, s, heard);
      },
    },
    run: {
      ...inner.run!,
      // `pearls`: she pays with pearls. A run begun before 2026-12-23, 12:00 has gold, five to a pearl, and no mark (client/engine.tsx).
      init: (game, run) => ({ ...(inner.run!.init(game, run) as object), tally: NONE, pearls: true }) as unknown as Json,
      close: (es, s, r) => {
        const next = (inner.run!.close!(es, s, r) ?? r) as { readonly tally?: Tally };
        if (next.tally === undefined || s === null) return next as Json;
        const { tally: was } = next, { tally: now, moults, cast, stand } = of(s);
        const had = { ...(now.had ?? has(es)), stop: es.run.map?.at ?? null };
        const bout: Bout = {
          at: es.enc.caseId as string, fell: es.enc.defeated.flatMap((d) => (d.left === true ? [] : [d.enemy as string])), turns: es.enc.turn, moults,
          lost: Math.max(0, (now.hp ?? es.run.hp) - (had.hp ?? es.run.hp)), blow: now.blow.n,
        };
        return {
          ...next,
          tally: {
            fights: was.fights + (es.enc.outcome === "victory" ? 1 : 0), turns: was.turns + es.enc.turn, moults: was.moults + moults,
            might: Math.max(was.might, now.might), blow: harder(was.blow, now.blow),
            cast: stand !== null ? "stands" : cast > 0 ? "lies" : null, had, bouts: [...(was.bouts ?? []), bout], ...(now.by === undefined ? {} : { by: now.by }),
            ...(es.enc.outcome === "victory" ? {} : ((stood) => ({ stood: stood.map((e) => e.enemy as string), kin: stood.map((e) => kinOf(es, e)), as: stood.map((e) => asIs(es, s, e)) }))(es.enc.enemies.filter((e) => e.hp > 0))),
          } satisfies Tally,
        } as unknown as Json;
      },
    },
  };
}
