// What the text game tells beside the cage's own view (words.ts `cageNarrate`): what the page's signs say when one points at
// them, in the same sentences. It is read from the fight as it is told, and not put in the view, which the page draws from.

import type { EncSim, EnemyDef, Game, Json, RunState, Words } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseDef, deckCards, enemyDef, intentHidden } from "../../../../packages/core/src/index.ts";
import { COUNTED } from "../../content/keys.ts";
import { bagOf } from "./bag.ts";
import { bagTip, bagTitle } from "./bag-words.ts";
import { behindTip, bossSays, byFlags, lastActOf, walkedPast } from "./last-fight.ts";
import { countedWhy, lostBy, noMove, orderLine } from "./moves.ts";
import { UNPAID_ONE, givenBack, offerTip, payTip, shutTip } from "./pay-words.ts";
import { asWho } from "./who.ts";
import type { CageThing, CageView, SignWords, Told } from "./words.ts";
import { cageNarrate } from "./words.ts";

/** A sign in a line of its own: "What the cage pays: 1 thing shut in it pays 1 prize money." */
const said = ({ title, line }: SignWords): string => `${title}${title.includes(":") ? "." : ":"} ${line}`;

// ---- a fight -----------------------------------------------------------------------------------------------------------

/** What is said of a thing beside its own line: what becomes of the move over its head, its moves in order while it is loose, and what makes its hits harder. */
function ofThing(es: EncSim, v: CageView, x: CageThing): readonly string[] {
  const e = es.enc.enemies.find((f) => (f.uid as unknown as number) === x.uid);
  if (e === undefined) return [];
  const whom = (line: string | null): readonly string[] => (line === null ? [] : [asWho(es.game, x.name, line)]);
  // A move it hides is not told here, nor is any of one in the cage, or of a room one hand long, which is over before the second.
  const next = e.intent === null || intentHidden(es, e.uid) ? null : e.intent;
  const moves = x.inCage || v.oneHand !== undefined ? null : orderLine(es.game, e.enemy, next);
  return [
    ...whom(x.letIn === true ? UNPAID_ONE : null),
    ...whom(x.inCage || next === null ? null : noMove(es.game, e.enemy, next.hesitate, lostBy(x))),
    ...(moves === null ? [] : [moves]),
    ...whom((e.statuses[COUNTED] ?? 0) > 0 ? countedWhy(es.game, e.enemy) : null),
  ];
}

/** What the fight pays, and the choice of cards it ends in. */
function paid(es: EncSim, v: CageView): readonly string[] {
  const { pays, offer } = v;
  const tag = pays.rungs.length === 0 && pays.free === undefined ? null : payTip(pays, givenBack(v.things));
  // The sentence is a normal fight's rule: a boss and a Hard fight always show three.
  const cards = offer === undefined ? null : offerTip(offer.cards), grows = caseDef(es.game.content, es.enc.caseId).tier === "normal";
  return [...(tag === null ? [] : [said(tag)]), ...(cards === null ? [] : [grows ? said(cards) : `${cards.title}.`])];
}

/** The cage's lines (core `Mechanic.narrate`). */
export function cageTells(view: Json, words: Words, es: EncSim): readonly string[] {
  const v = view as unknown as CageView, shut = shutTip(v.pays);
  const told: Told = { of: (x) => ofThing(es, v, x), cells: shut === null ? null : `${shut.title}.`, lines: paid(es, v) };
  return cageNarrate(view, words, told);
}

// ---- the run ------------------------------------------------------------------------------------------------------------

/** The deck as the Doorman will count it, and how many Hard rooms were walked past, on every screen's run line (core `run.carried`). */
export function runTells(g: Game, run: RunState): string | null {
  const bag = bagOf(g, deckCards(run).length), past = walkedPast(g, run);
  const small = (s: string): string => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
  const parts = [...(bag === null ? [] : [small(bagTitle(bag))]), ...(past === 0 ? [] : [small(behindTip(past, true).title)])];
  return parts.length === 0 ? null : parts.join(", ");
}

/** What a map says of the fights at the end while they are ahead (core `HubActs.owes`): this act's boss, how the Doorman comes, who waits with him, and a deck he will count against you. */
export function mapTells(g: Game, run: RunState): readonly string[] {
  const last = lastActOf(g), fought = run.map?.stops.some((s) => s.kind === LAST_STOP && run.map!.taken.includes(s.id)) === true;
  if (run.map === undefined || (run.act === last && fought)) return [];
  const caseAt = (act: number) => caseDef(g.content, bossCase(g, { ...run, act: act as RunState["act"] }));
  const gate = caseAt(last), past = walkedPast(g, run), bag = bagOf(g, deckCards(run).length);
  return [
    ...(run.act === last || fought ? [] : [bossSays(g, caseAt(run.act))]),
    bossSays(g, gate),
    past === 0 ? null : behindTip(past, true, byFlags(g, gate, new Set<string>(run.flags))),
    bag === null || bag.over === 0 ? null : bagTip(bag),
  ].flatMap((s) => (s === null ? [] : [said(s)]));
}
