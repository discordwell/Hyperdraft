// What the text game tells beside the cage's own view (words.ts `cageNarrate`): what the page's signs say when one points at
// them, in the same sentences. It is read from the fight as it is told, and not put in the view, which the page draws from.

import type { EncSim, EnemyUid, Game, Json, MapState, RunState, Words } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, bossCase, caseDef, deckCards, enemyDef, forecastTurn, intentHidden, planOf, wordsOf } from "../../../../packages/core/src/index.ts";
import { COUNTED } from "../../content/keys.ts";
import type { CageState, DoorPayload, FoeSign } from "../types.ts";
import { CAGE } from "../types.ts";
import { bagOf } from "./bag.ts";
import { bagTip, bagTitle } from "./bag-words.ts";
import { BEAST_MODE_SAYS } from "./beast-mode.ts";
import { HYPE_UNREAD } from "./counts.ts";
import { pastTheDoor } from "./end-words.ts";
import { fieldAhead } from "./field.ts";
import { FIELD_NAME, fieldCosts, fieldDraws, fieldGives } from "./field-words.ts";
import { signsAhead, signsUnseen } from "./foes/forecast.ts";
import { FOES, keyOf } from "./foes/index.ts";
import { IN_ITS_NUMBERS, signText } from "./foes/words.ts";
import { behindTip, bossSays, byFlags, comesAlone, lastActOf, leavingKinds, putPast, walkedPast, wayPastLine } from "./last-fight.ts";
import { countedWhy, lostBy, noMove, orderLine, shotsAhead } from "./moves.ts";
import { nameSays } from "./off-air.ts";
import { cardSaid } from "./named.ts";
import { UNPAID_ONE, givenBack, offerTip, payTip, shutTip } from "./pay-words.ts";
import { COUNTED_THERE, PILE_TIPS, pileTip } from "./pile-words.ts";
import { signsNow } from "./sign-tips.ts";
import type { MoveShown } from "./turn-end.ts";
import { turnEnd } from "./turn-end.ts";
import { asWho } from "./who.ts";
import type { CageThing, CageView, Told } from "./words.ts";
import { cageNarrate, endForecast, signSaid, thingName, wanedSaid } from "./words.ts";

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

/** The signs a line of the cage, of an end or a move says already: who walks in ("As the turn ends, ... will be in"), what stays in the cage and breaks its bars, and who rams him (end-words.ts). */
const SAID_ALREADY: ReadonlySet<FoeSign["kind"]> = new Set([...IN_ITS_NUMBERS, "walksIn", "leans", "breaksIn", "rams"]);
/** A hand is five cards: with fewer left to draw, what becomes of those just played bears on this turn. */
const FEW_LEFT = 5;

/** What pressing on now brings: what he is shown of each thing's move, and the signs of the things' own rules, in order. */
type Pressed = { readonly shown: readonly MoveShown[]; readonly signs: readonly FoeSign[] };
function pressedNow(es: EncSim): Pressed {
  const signs: FoeSign[] = [], signOf = signsUnseen();
  const turn = forecastTurn(es, { payload: "press", listen: (e) => signs.push(...[signOf(e)].filter((s) => s !== null)) });
  const cuts = new Map(planOf(es, turn).actors.map((a) => [a.uid, (a.unknown ? [] : (a.intent?.parts ?? [])).reduce((n, p) => n + (p.part === "mech" && p.ev === "cut" ? p.n : 0), 0)]));
  return { shown: es.enc.enemies.map((e) => ({ uid: e.uid as unknown as number, idle: e.intent === null && !intentHidden(es, e.uid), cuts: cuts.get(e.uid) ?? 0 })), signs };
}

/**
 * What the things' rules do as the turn ends, a sentence each: `both` whichever end he takes, and what the cage that bursts and the door he holds bring
 * alone. `held`: the signs of that door, null where he may not hold it. The text game says each with its end (`thisTurn`), and so does the page of
 * the held door (client/turn.tsx `endsOf`).
 */
export function endsSaid(es: EncSim, v: Pick<CageView, "things">, signs: readonly FoeSign[], held: readonly FoeSign[] | null): { readonly both: readonly string[]; readonly press: readonly string[]; readonly hold: readonly string[] } {
  const name = (uid: number): string => v.things.find((x) => x.uid === uid)?.name ?? "It";
  const said = (of: readonly FoeSign[]): readonly string[] => of.filter((s) => !SAID_ALREADY.has(s.kind)).map((s) => signText(s, name, (uid) => cardSaid(es, uid as never)));
  const pressed = said(signs), holding = held === null ? pressed : said(held), both = pressed.filter((line) => holding.includes(line));
  return { both, press: pressed.filter((line) => !both.includes(line)), hold: holding.filter((line) => !both.includes(line)) };
}

/**
 * What the turn is as it stands: what each end of it does past the door, what the things' rules do as it ends, the cards played, and Hype no
 * card reads yet. `held`: the signs of a door he holds, null where he may not. Regression (2026-12-26): "As your turn ends" was worked out for
 * the cage that bursts alone, and stood under a door he holds as well: SCP-023 "does nothing" there, and hit him for 18. So a line
 * stands there only where both ends have it, and else with the end that does.
 */
function thisTurn(es: EncSim, v: CageView, { shown, signs }: Pressed, held: readonly FoeSign[] | null): Pick<Told, "ends" | "turn"> {
  if (es.enc.outcome !== null || es.enc.phase !== "player") return { ends: {}, turn: [] };
  const own = endsSaid(es, v, signs, held);
  const trophies = { padlock: v.padlock, waned: wanedSaid(v) };
  const past = (payload: DoorPayload): Told["ends"] =>
    ((end) => (end === null ? {} : { [payload]: [pastTheDoor(end, trophies), ...own[payload]].filter((line) => line !== "").join(" ") }))(turnEnd(es.game, es.state, payload, v, shown));
  // As the page lays them out (client/table.tsx `presentedHand`): one used up, drawn again or handed back is not among them.
  const { piles } = es.enc, played = (es.enc.turnState.out ?? []).filter((uid) => piles.discard.includes(uid)).map((uid) => cardSaid(es, uid));
  const few = played.length > 0 && piles.window.length + piles.unseen.length < FEW_LEFT && pileTip("draw", es.game) === PILE_TIPS.draw;
  const hype = (es.enc.mech![CAGE] as unknown as CageState).hype ?? 0, field = fieldAhead(es);
  return {
    ends: { ...past("press"), ...(held === null ? {} : past("hold")) },
    turn: [
      ...(own.both.length === 0 ? [] : [`As your turn ends: ${own.both.join(" ")}`]),
      ...(played.length === 0 ? [] : [`${PILE_TIPS.played.title}: ${played.join(", ")}. ${PILE_TIPS.played.line} ${COUNTED_THERE}${few ? ` ${PILE_TIPS.draw.title}: ${PILE_TIPS.draw.line}` : ""}`]),
      ...(field === null ? [] : [`${FIELD_NAME}: ${fieldCosts(field.next, field.anew, false)}${field.drawn === 0 ? "" : ` ${fieldDraws(field.drawn, field.next)}`}${field.next * field.block > 0 ? ` ${fieldGives(field.next, field.next * field.block)}` : ""}`]),
      ...(v.air === undefined ? [] : [`The name over the door: ${asWho(es.game, v.things.find((x) => v.air!.who.includes(x.uid))?.name ?? "", nameSays(v.air))}`]),
      ...(v.gate?.beastMode === true ? [BEAST_MODE_SAYS] : []),
      ...(v.hype === null && hype > 0 ? [`Hype: ${hype}. ${HYPE_UNREAD}`] : []),
    ],
  };
}

const shotBy = (signs: readonly FoeSign[], uid: number): FoeSign | undefined => signs.find((s) => s.kind === "shoots" && s.foe === uid);

/**
 * The move of a thing that shoots another in place of him as the turn ends (foes/scout.ts), in the words of the move over it (core
 * `Mechanic.intentText`), which the page draws as the Fright it gives (client/table.tsx `intentOf`); null for every other move. A move is
 * read for the cage that bursts, as each is where he may hold the door, so it says where holding makes another of it. Regression (2026-12-26):
 * "Take Cover: winds up, and hits for 11 next turn" stood over a squad that shot the one in front of it, and "Open Fire 1x0" over the next.
 */
export function shotText(es: EncSim, _s: Json, enemy: EnemyUid): string | null {
  const at = es.enc.enemies.findIndex((x) => x.uid === enemy), e = es.enc.enemies[at];
  // With nobody before it in the row there is none to shoot, and nothing to play forward for.
  if (at < 1 || e!.intent === null || es.enc.phase !== "player" || FOES[keyOf(e!.enemy)]?.shoots === undefined) return null;
  const { action } = e!.intent, uid = enemy as unknown as number, on = (s: FoeSign | undefined): number | null => (s !== undefined && "thing" in s.on ? s.on.thing : null);
  const shot = shotBy(signsAhead(es), uid), who = on(shot);
  if (who === null) return null;
  const held = (endForecast(es)?.hold ?? null) === null ? who : on(shotBy(signsAhead(es, "hold"), uid)), burst = wordsOf(es.game).plainEnd;
  const name = enemyDef(es.game.content, e!.enemy).pattern.actions.find((a) => a.id === action)!.name;
  return `${name}: shoots ${held === null || held === who ? thingName(es, who) : "the one in front of it"} for ${shot!.n} Fright, and not you${held !== null || burst === undefined ? "" : `, ${burst}`}`;
}

/** What the fight pays, and the choice of cards it ends in. */
function paid({ pays, offer, things }: CageView): readonly string[] {
  const tag = pays.rungs.length === 0 && pays.free === undefined ? null : payTip(pays, givenBack(things));
  return [...(tag === null ? [] : [signSaid(tag)]), ...(offer === undefined ? [] : [signSaid(offerTip(offer))])];
}

/** The cage's lines (core `Mechanic.narrate`). */
export function cageTells(view: Json, words: Words, es: EncSim): readonly string[] {
  const v = view as unknown as CageView, shut = shutTip(v.pays);
  const now = (x: CageThing): readonly string[] => signsNow(x, v.oneHand?.asleep.includes(x.uid) === true).map((line) => asWho(es.game, x.name, line));
  const pressed = pressedNow(es), held = v.door.hold === null ? null : signsAhead(es, "hold");
  // Whom a thing shoots is the turn's end's to say, and not the row's as it stands now; with two ends, only what both of them say.
  const seen = shotsAhead(v, pressed.signs.filter((s) => s.kind !== "shoots" || held === null || shotBy(held, s.foe) !== undefined));
  const told: Told = { ...thisTurn(es, v, pressed, held), now, of: (x) => ofThing(es, v, seen.things.find((y) => y.uid === x.uid) ?? x), cells: shut === null ? null : `${shut.title}.`, lines: paid(v) };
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
