// What the text game tells beside the cage's own view (words.ts `cageNarrate`): what the page's signs say when one points at
// them, in the same sentences. It is read from the fight as it is told, and not put in the view, which the page draws from.

import type { EncSim, Game, Json, MapState, RunState, Words } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseDef, deckCards, forecastTurn, intentHidden, planOf } from "../../../../packages/core/src/index.ts";
import { COUNTED } from "../../content/keys.ts";
import type { CageState, DoorPayload, FoeSign } from "../types.ts";
import { CAGE } from "../types.ts";
import { bagOf } from "./bag.ts";
import { bagTip, bagTitle } from "./bag-words.ts";
import { BEAST_MODE_SAYS } from "./beast-mode.ts";
import { HYPE_UNREAD } from "./counts.ts";
import { pastTheDoor } from "./end-words.ts";
import { fieldAhead } from "./field.ts";
import { FIELD_NAME, fieldCosts, fieldGives } from "./field-words.ts";
import { signIn } from "./foes/forecast.ts";
import { IN_ITS_NUMBERS, signText } from "./foes/words.ts";
import { behindTip, bossSays, byFlags, comesAlone, lastActOf, leavingKinds, putPast, walkedPast, wayPastLine } from "./last-fight.ts";
import { countedWhy, lostBy, noMove, orderLine } from "./moves.ts";
import { cardSaid } from "./named.ts";
import { UNPAID_ONE, givenBack, offerTip, payTip, shutTip } from "./pay-words.ts";
import { PILE_TIPS, pileTip } from "./pile-words.ts";
import { signsNow } from "./sign-tips.ts";
import type { MoveShown } from "./turn-end.ts";
import { turnEnd } from "./turn-end.ts";
import { asWho } from "./who.ts";
import type { CageThing, CageView, Told } from "./words.ts";
import { cageNarrate, signSaid, wanedSaid } from "./words.ts";

// ---- a fight -----------------------------------------------------------------------------------------------------------

/** What is said of a thing beside its own line: what becomes of the move over its head, its moves in order while it is loose, and what makes its hits harder. */
function ofThing(es: EncSim, v: CageView, x: CageThing): readonly string[] {
  const e = es.enc.enemies.find((f) => (f.uid as unknown as number) === x.uid);
  if (e === undefined) return [];
  const whom = (line: string | null): readonly string[] => (line === null ? [] : [asWho(es.game, x.name, line)]);
  // A move it hides is not told here, nor is any of one in the cage, or of a room one hand long, which is over before the second.
  const next = e.intent === null || intentHidden(es, e.uid) ? null : e.intent;
  const moves = x.inCage || v.oneHand !== undefined ? null : orderLine(es.game, e.enemy, next);
  // One that waits its turn says so by its mark (words.ts `turn`), and its lost move is told only where that move counts for something.
  const by = lostBy(x), counts = countedWhy(es.game, e.enemy), marked = by === "turn" && counts === null;
  return [
    ...whom(x.letIn === true ? UNPAID_ONE : null),
    ...whom(x.inCage || next === null || marked ? null : noMove(es.game, e.enemy, next.hesitate, by)),
    ...(moves === null ? [] : [moves]),
    ...whom((e.statuses[COUNTED] ?? 0) > 0 ? counts : null),
  ];
}

/** The signs a line of the cage or a move says already: who walks in ("As the turn ends, ... will be in"), and what stays in the cage and breaks its bars. */
const SAID_ALREADY: ReadonlySet<FoeSign["kind"]> = new Set([...IN_ITS_NUMBERS, "walksIn", "leans", "breaksIn"]);
/** A hand is five cards: with fewer left to draw, what becomes of those just played bears on this turn. */
const FEW_LEFT = 5;

/** What ending the turn now brings: what he is shown of each thing's move, and the signs of the things' own rules, in order. */
function aheadIn(es: EncSim): { readonly shown: readonly MoveShown[]; readonly signs: readonly FoeSign[] } {
  const signs: FoeSign[] = [];
  const turn = forecastTurn(es, { payload: "press", listen: (e) => signs.push(...[signIn(e)].filter((s) => s !== null)) });
  const cuts = new Map(planOf(es, turn).actors.map((a) => [a.uid, (a.unknown ? [] : (a.intent?.parts ?? [])).reduce((n, p) => n + (p.part === "mech" && p.ev === "cut" ? p.n : 0), 0)]));
  return { shown: es.enc.enemies.map((e) => ({ uid: e.uid as unknown as number, idle: e.intent === null && !intentHidden(es, e.uid), cuts: cuts.get(e.uid) ?? 0 })), signs };
}

/** What the turn is as it stands: what each end of it does past the door, what the things' rules do as it ends, the cards played, and Hype no card reads yet. */
function thisTurn(es: EncSim, v: CageView): Pick<Told, "ends" | "turn"> {
  if (es.enc.outcome !== null || es.enc.phase !== "player") return { ends: {}, turn: [] };
  const { shown, signs } = aheadIn(es), held = { padlock: v.padlock, waned: wanedSaid(v) };
  const past = (payload: DoorPayload): Told["ends"] => ((end) => (end === null ? {} : { [payload]: pastTheDoor(end, held) }))(turnEnd(es.game, es.state, payload, v, shown));
  const name = (uid: number): string => v.things.find((x) => x.uid === uid)?.name ?? "It";
  const ending = signs.filter((s) => !SAID_ALREADY.has(s.kind)).map((s) => signText(s, name, (uid) => cardSaid(es, uid as never)));
  // As the page lays them out (client/table.tsx `presentedHand`): one used up, drawn again or handed back is not among them.
  const { piles } = es.enc, played = (es.enc.turnState.out ?? []).filter((uid) => piles.discard.includes(uid)).map((uid) => cardSaid(es, uid));
  const few = played.length > 0 && piles.window.length + piles.unseen.length < FEW_LEFT && pileTip("draw", es.game) === PILE_TIPS.draw;
  const hype = (es.enc.mech![CAGE] as unknown as CageState).hype ?? 0, field = fieldAhead(es);
  return {
    ends: { ...past("press"), ...(v.door.hold === null ? {} : past("hold")) },
    turn: [
      ...(ending.length === 0 ? [] : [`As your turn ends: ${ending.join(" ")}`]),
      ...(played.length === 0 ? [] : [`${PILE_TIPS.played.title}: ${played.join(", ")}. ${PILE_TIPS.played.line}${few ? ` ${PILE_TIPS.draw.title}: ${PILE_TIPS.draw.line}` : ""}`]),
      ...(field === null ? [] : [`${FIELD_NAME}: ${fieldCosts(field.next, field.anew, false)}${field.next * field.block > 0 ? ` ${fieldGives(field.next, field.next * field.block)}` : ""}`]),
      ...(v.gate?.beastMode === true ? [BEAST_MODE_SAYS] : []),
      ...(v.hype === null && hype > 0 ? [`Hype: ${hype}. ${HYPE_UNREAD}`] : []),
    ],
  };
}

/** What the fight pays, and the choice of cards it ends in. */
function paid(es: EncSim, v: CageView): readonly string[] {
  const { pays, offer } = v;
  const tag = pays.rungs.length === 0 && pays.free === undefined ? null : payTip(pays, givenBack(v.things));
  // The sentence is a normal fight's rule: a boss and a Hard fight always show three.
  const cards = offer === undefined ? null : offerTip(offer.cards), grows = caseDef(es.game.content, es.enc.caseId).tier === "normal";
  return [...(tag === null ? [] : [signSaid(tag)]), ...(cards === null ? [] : [grows ? signSaid(cards) : `${cards.title}.`])];
}

/** The cage's lines (core `Mechanic.narrate`). */
export function cageTells(view: Json, words: Words, es: EncSim): readonly string[] {
  const v = view as unknown as CageView, shut = shutTip(v.pays);
  const now = (x: CageThing): readonly string[] => signsNow(x, v.oneHand?.asleep.includes(x.uid) === true).map((line) => asWho(es.game, x.name, line));
  const told: Told = { ...thisTurn(es, v), now, of: (x) => ofThing(es, v, x), cells: shut === null ? null : `${shut.title}.`, lines: paid(es, v) };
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

/** What each way open now walks past, where the Doorman takes in what is walked past: the ways that say the same on one line. */
function pastTells(g: Game, map: MapState): readonly string[] {
  const kinds = leavingKinds(g), leaves = map.stops.filter((s) => kinds.has(s.kind)), word = g.content.map?.kinds[[...kinds][0] ?? ""]?.word ?? "Hard fight";
  const ways = map.stops.flatMap((s) => s.to.map((to) => [s.id, to] as const)), said = new Map<string, string[]>();
  for (const [from, to] of ways) {
    if (from !== map.at) continue;
    const line = wayPastLine(putPast(ways, from, to, leaves.map((s) => s.id)).length, word, leaves.some((s) => s.id === to));
    if (line !== "") said.set(line, [...(said.get(line) ?? []), to]);
  }
  return [...said].map(([line, stops]) => `${stops.join(", ")}: ${line}`);
}

/** What a map says of the ways open now, and of the fights at the end while they are ahead (core `HubActs.owes`): this act's boss, how the Doorman comes, who waits with him, and a deck he will count against you. */
export function mapTells(g: Game, run: RunState): readonly string[] {
  const last = lastActOf(g), fought = run.map?.stops.some((s) => s.kind === LAST_STOP && run.map!.taken.includes(s.id)) === true;
  if (run.map === undefined || (run.act === last && fought)) return [];
  const caseAt = (act: number) => caseDef(g.content, bossCase(g, { ...run, act: act as RunState["act"] }));
  const gate = caseAt(last), past = walkedPast(g, run), bag = bagOf(g, deckCards(run).length);
  const ends = [
    ...(run.act === last || fought ? [] : [bossSays(g, caseAt(run.act))]),
    bossSays(g, gate),
    past === 0 ? null : behindTip(past, true, byFlags(g, gate, new Set<string>(run.flags))),
    bag === null || bag.over === 0 ? null : bagTip(bag),
  ].flatMap((s) => (s === null ? [] : [signSaid(s)]));
  return [...(comesAlone(g, gate) ? [] : pastTells(g, run.map)), ...ends];
}
