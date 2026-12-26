// What each carriage does if it works now, as the train stands: the numbers over the carriages
// (client/ahead.tsx `CarriageWork`).
//
// A number here is what leaves the carriage, never what comes of it: no less for the Block a hit meets, for a foe with
// little health left or for one that falls first, and no more for a foe that takes more. What really lands is the turn's
// own reading (forecast.ts), on the plates and the lever.
//
// Nothing here counts by itself. The end of the turn is played on a copy of the fight where no foe falls and none acts, and
// each act of a carriage is written down as it is done (types.ts `Sees`). A carriage that works again after that, in a
// second pass or as the next turn starts, adds nothing: a sum of several passes is no number that any one of them has.
// What a card played has carriages do comes before the turn's end, and is read the same way (`playWorks`).

import type { CardUid, EncSim, EnemyDef, EnemyUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { SCREEN_SEED, UNHURT, cloneState, createLog, encSim, endTurn, enemyDef, intentHidden, redrawPiles, startCardPlay } from "../../../../packages/core/src/index.ts";
import type { EndStep, TrainCtx, Whistle } from "../types.ts";
import { TRAIN } from "../types.ts";
import { amount, cowsGiving, playCard } from "./acts.ts";
import { foeWordOf } from "./foe-words/table.ts";
import { carFlag } from "./hits.ts";
import { holding } from "./holds.ts";
import { payloadOf } from "./payload.ts";
import { ctxOf, trainIn } from "./port.ts";
import { foesOf, hitNow } from "./strike.ts";

/** The kinds of thing a carriage's number is said for, in the order a card lists them. */
export const WORK_KINDS = ["hit", "heat", "block", "draw", "energy"] as const;
export type WorkKind = (typeof WORK_KINDS)[number];
/** What a carriage does: each kind's numbers in order, a hit's once for each time it lands, and once however many foes it is for. A kind it does nothing of is absent. */
export type Work = Readonly<Partial<Record<WorkKind, readonly number[]>>>;
/** The same for a train, by each carriage's card. */
export type Works = Readonly<Record<string, Work>>;

type Told = (card: number, kind: WorkKind, ns: readonly number[]) => void;

/**
 * Has `told` hear each thing a carriage does on a reading's copy, as it leaves the carriage. Its card's Play line is none of
 * it (lines-now.ts). `activated`: told of a carriage before each act of an activation of its own, whatever comes of the act.
 */
export function watchWorks(ctx: TrainCtx, told: Told, activated?: (card: number) => void): void {
  ctx.sees = {
    act: (a, d, does) => {
      if (d.at.face !== "coupled") return does();
      const { card } = d.at;
      if (!d.at.heard) activated?.(card);
      const { s, port } = ctx;
      if (a.do === "hit") {
        const { n, times } = hitNow(ctx, a, d);
        if (n > 0 && times > 0 && foesOf(ctx, d, a.to).length > 0) told(card, "hit", Array.from({ length: times }, () => n + holding(ctx, "hitsMore", 0)));
        return does();
      }
      if (a.do === "draw" || a.do === "energy") {
        const n = amount(ctx, d, a, a.do === "draw" ? cowsGiving(ctx, d) : 0);
        if (n > 0) told(card, a.do, [n]);
        return does();
      }
      if (a.do !== "heat" && a.do !== "block" && a.do !== "multiply" && a.do !== "next") return does();
      // What these make can be more than their own words say (a Stoker's Pride, a Beef Up), and nothing answers to it: so it is seen on the train.
      const had = { heat: s.heat, block: port.block() + s.next.block, draw: s.next.draw, energy: s.next.energy };
      does();
      const has = { heat: s.heat, block: port.block() + s.next.block, draw: s.next.draw, energy: s.next.energy };
      for (const kind of ["heat", "block", "draw", "energy"] as const) if (has[kind] > had[kind]) told(card, kind, [has[kind] - had[kind]]);
    },
    burnUp: (card, n) => told(card, "hit", [n]),
  };
}

/** Adds what a carriage does to what it has done. */
export function addWork(works: Record<string, Partial<Record<WorkKind, number[]>>>, card: number, kind: WorkKind, ns: readonly number[]): void {
  ((works[String(card)] ??= {})[kind] ??= []).push(...ns);
}

/** On a reading's copy: neither a foe nor Daisy falls, whatever they have left. */
function nobodyFalls(es: EncSim): void {
  for (const e of es.enc.enemies) if (e.hp > 0) e.hp += UNHURT;
  es.run.hp += UNHURT;
  es.run.maxHp += UNHURT;
}

/**
 * What each carriage that a card played has activate does by that, every time the card has it: the first it works, for the
 * card is let go before anything of the turn's end. None for a carriage it leaves alone. `copy`: as in `firstWorks`.
 */
export function playWorks(game: Game, copy: GameState, card: CardUid, target: EnemyUid | null): Works {
  const es = encSim({ game, state: copy, log: createLog(false) });
  nobodyFalls(es);
  startCardPlay(es, card, target);
  const s = trainIn(es);
  if (s === null) return {};
  const ctx = ctxOf(es, s);
  const works: Record<string, Partial<Record<WorkKind, number[]>>> = {};
  const activated = new Set<string>();
  watchWorks(ctx, (uid, kind, ns) => addWork(works, uid, kind, ns), (uid) => void activated.add(String(uid)));
  playCard(ctx, card as number, target as number | null);
  return Object.fromEntries([...activated].map((uid) => [uid, works[uid] ?? {}]));
}

/**
 * What each carriage does the first time it works once the turn is ended on `payload`: as its card couples, in the lever's
 * pass, as the turn ends, or, with none of these to come for it, as the next turn starts. Each kind by itself, for a
 * carriage may answer to something before its own turn in a pass comes; but a kind that its first activation makes none of
 * is none of its first. `copy`: a public copy of the fight, spent by it. `depth`: how many readings this one is asked in (`hitsFirst`).
 */
export function firstWorks(game: Game, copy: GameState, payload: string, depth = 0): Works {
  const es = encSim({ game, state: copy, log: createLog(false) });
  asked.set(es, depth + 1);
  const s = trainIn(es);
  if (s === null) return {};
  // What a foe hides stays hidden, and so does the card on top of the draw pile (types.ts `blind`).
  for (const uid of es.enc.enemies.filter((e) => intentHidden(es, e.uid)).map((e): EnemyUid => e.uid)) es.enc.enemies.find((e) => e.uid === uid)!.intent = null;
  s.blind ??= [];
  nobodyFalls(es);
  const works: Record<string, Partial<Record<WorkKind, number[]>>> = {};
  type When = { readonly step: EndStep | null; readonly pass: number };
  /** When each did its first of a kind, and when it first activated: the step of the turn's end, and the pass in it. */
  const did = new Map<string, When>();
  const activated = new Map<number, When>();
  /** Which pass it is, one more each time the train starts another: a turn may start with several. What is heard as a turn starts, before its first pass, is one with that pass. */
  let pass = 0;
  let run = s.run;
  let opens = false;
  const passNow = (): number => {
    if (s.run !== run) {
      run = s.run;
      if (opens) opens = false;
      else pass += 1;
    }
    return pass;
  };
  const now = (): When => ({ step: s.turn.ending, pass: passNow() });
  const isNow = (w: When): boolean => w.step === s.turn.ending && w.pass === passNow();
  const first = <K>(of: Map<K, When>, key: K): When => of.get(key) ?? of.set(key, now()).get(key)!;
  watchWorks(
    ctxOf(es, s),
    (card, kind, ns) => {
      const began = did.has(`${card}/${kind}`) ? null : activated.get(card);
      if (began !== undefined && began !== null && !isNow(began)) return;
      if (isNow(first(did, `${card}/${kind}`))) addWork(works, card, kind, ns);
    },
    (card) => void first(activated, card),
  );
  // A foe that has just come in takes no part in the foes' turn, and goes on showing the move it shows.
  endTurn(es, payload, () => {
    pass = passNow() + 1;
    opens = true;
    for (const e of es.enc.enemies) e.justIn = true;
  });
  return works;
}

/** How many readings a copy of the fight is played within: none for the fight itself. */
const asked = new WeakMap<EncSim, number>();

/** Whether any of a foe's moves goes by the hits: a hit, a word that names its carriage, or the word that always means that one. */
const byHits = new WeakMap<EnemyDef, boolean>();
function goesByHits(def: EnemyDef): boolean {
  let goes = byHits.get(def);
  if (goes === undefined) {
    const by = (effect: EnemyDef["pattern"]["actions"][number]["effect"]): boolean =>
      effect.some((op) => {
        if (op.op === "if") return by(op.then) || by(op.else);
        if (op.op === "attack") return (op.flags ?? []).some((flag) => carFlag(flag) === "hardest");
        const said = op.op === "mech" && op.id === TRAIN ? foeWordOf(op.ev) : null;
        return said?.car === "hardest" || said?.word === "pull";
      });
    byHits.set(def, (goes = def.pattern.actions.some((a) => by(a.effect))));
  }
  return goes;
}

/**
 * The damage each carriage's number says for this end of the turn, its hits added up, by its card: what "the carriage that
 * hits hardest" goes by (foe-words/cars.ts). Read only while a foe who goes by it stands. A carriage can count the
 * carriages the foes go for, and so ask for this in the middle of its own reading: there, two readings in, no number is
 * known, and the front carriage is the one.
 */
export function hitsFirst(es: EncSim, w: Whistle): Readonly<Record<string, number>> {
  const depth = asked.get(es) ?? 0;
  if (depth > 1 || !es.enc.enemies.some((e) => e.hp > 0 && goesByHits(enemyDef(es.game.content, e.enemy)))) return {};
  const copy = cloneState(es.state);
  redrawPiles(copy, SCREEN_SEED);
  return Object.fromEntries(Object.entries(firstWorks(es.game, copy, payloadOf(w), depth)).flatMap(([card, { hit }]) => (hit === undefined ? [] : [[card, hit.reduce((a, b) => a + b, 0)]])));
}
