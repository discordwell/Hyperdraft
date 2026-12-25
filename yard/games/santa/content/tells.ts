// The fight told to whoever reads it as text: what the page has in sight and where its signs are pointed at, in the same words (signs.ts, last.ts), read
// out of the state alone and with nothing the page hides. What lies on a foe goes where the text has the foe's own signs: by its uid, under `foes`
// (packages/protocol/src/views.ts).

import type { CardUid, EncSim, EnemyUid, FoeTrait, IntentView, Json } from "../../../packages/core/src/index.ts";
import { ahead } from "./ahead.ts";
import { away, comes, paying } from "./deeds.ts";
import { livesAt } from "./houses.ts";
import { lastClock, lastSeen, lastSack, nameOf, onHisList, sackSays, stillOut, thingIs, windowSays, type LastSeen } from "./last.ts";
import { TURN_WORDS, nightOf, now, turnNow } from "./night.ts";
import { ASLEEP, atStake, clockIs, halvesOut, homeOf, inAll, laterOf, limitIs, moveSaid, outOf, partsShown, paysFor, presentsIn, said, stands, whySays } from "./signs.ts";
import { fullOf, has } from "./things.ts";
import { foes as ways } from "./ways.ts";

/** A foe's sign as the text takes it (views.ts `Mark`): one with the id of a trait stands for it. */
type Mark = { readonly id: string; readonly title: string; readonly n: number | null; readonly says: string };

const all = (names: readonly string[]): string => names.join(", ");

function lastLines(last: LastSeen, gave: readonly string[], name: (card: number) => string): string[] {
  const lit = gave.filter((id) => !last.back.includes(id)), [top, ...under] = [...last.things].reverse();
  return [
    ...(lit.length === 0 ? [] : [`In the sack from ${all(lit.map(nameOf))}: ${windowSays(last.called ? "called" : "lit", last.full)}`]),
    ...(last.back.length === 0 ? [] : [`${all(last.back.map(nameOf))}: ${windowSays("spent")}`]),
    // What a name on it does stands with him, and what the things do with the basket.
    ...(last.has.includes("list") ? [`${onHisList(last).title}${last.names.length === 0 ? "" : `: ${all(last.names.map(name))}`}.${last.struck.length === 0 ? "" : ` Struck off: ${all(last.struck.slice(-3).map(name))}.`}`] : []),
    ...(top === undefined ? [] : [`In the basket, from the top: ${said(thingIs(top, name, stillOut(last) > 0))}${under.length === 0 ? "" : ` Under it: ${all(under.map((t) => thingIs(t, name, false).title))}.`}`]),
  ];
}

function lines(es: EncSim): string[] {
  const s = now(es), { deeds, left, sack } = s, paid = paying(es), full = fullOf(es.run), last = lastSeen(es.game, es.state);
  const name = (card: number): string => es.game.content.cards[es.run.deck[card as CardUid]!.card]!.name;
  return [
    `${limitIs(es.enc.player.energy, full, has(es.run, "sonnet")).title}. This is ${TURN_WORDS[turnNow(s)]}.`,
    said(last === null ? clockIs(comes(es), full, left, has(es.run, "sonnet")) : lastClock(last, left, has(es.run, "sonnet"))),
    ...paid.marks.map((m) => said(paysFor(m.by, m.n))),
    // Two of a card that cost the same for the same reason are told once.
    ...new Set(es.enc.piles.hand.flatMap(({ uid }) => { const c = paid.cards[uid]; return c === undefined || c.why.length === 0 ? [] : [`${name(uid)}: ${c.why.map(whySays).join(" ")}`]; })),
    ...stands(deeds).map(said),
    said(last === null ? presentsIn(sack) : sackSays(lastSack(last, nightOf(es.run)?.gave ?? [], sack))),
    ...(deeds.stake > 0 ? [said(atStake(deeds.stake))] : []),
    ...(deeds.halves > 0 ? [said(halvesOut(deeds.halves))] : []),
    ...outOf(away(es.game, es.state)).map((a) => said(homeOf(a))),
    ...(last === null ? [] : lastLines(last, nightOf(es.run)?.gave ?? [], name)),
  ];
}

/** The number each of its signs has, and what it does in the turns till the limit is whole; nothing of a foe that does nothing in any of them. */
function marksOn(es: EncSim): Readonly<Record<number, readonly Mark[]>> {
  const [first, ...later] = ahead(es.game, es.state), acts = (i: IntentView | null | undefined): boolean => i != null && partsShown(i).length > 0;
  const turns = (uid: EnemyUid): readonly Mark[] => (first === undefined || ![first, ...later].some((t) => acts(t.foes.get(uid)) || t.also.has(uid)) ? [] : later.map((t, i) => { const { title, line } = laterOf(i + 1, t.foes.get(uid), t.also.get(uid)); return { id: `turn${i + 1}`, title, n: null, says: line }; }));
  // One that was put off does two moves in this turn: the text has the first where a foe's move stands, and the second here.
  const signOf = (uid: EnemyUid, { id, name, n, says }: FoeTrait): readonly Mark[] => { const also = id === "both" ? first?.also.get(uid) : undefined; return also !== undefined ? [{ id, title: name, n: null, says: `${says.replace(/\.$/, "")}: ${moveSaid(also)}.` }] : n === undefined || id === "clock" ? [] : [{ id, title: name, n, says }]; };
  return Object.fromEntries(es.enc.enemies.map((e) => [e.uid, [
    // What the clock he sits on gives stands in the line of the clock.
    ...(ways.traits?.(es, now(es), e.uid) ?? []).flatMap((t) => signOf(e.uid, t)),
    ...((n) => (n > 1 ? [{ id: "fault", title: "Fault", n: null, says: inAll(n) }] : []))(e.statuses.bleeding ?? 0),
    // The page draws one fork's turn and no more: there may be eleven of them.
    ...(e.enemy === "fork" ? [] : turns(e.uid)),
  ]]));
}

/** `sack` and `desk`: the rules of these two are told with them (packages/players/src/words.ts). */
export function tells(es: EncSim): Json {
  const { map } = es.run, who = map?.at == null ? null : livesAt(es.run, map.at);
  return { lines: lines(es), foes: marksOn(es), sack: now(es).sack, ...(who === null ? {} : { desk: { name: who.name, says: ASLEEP } }) } as unknown as Json;
}
export const told = (view: Json): readonly string[] => (view as unknown as { readonly lines: readonly string[] }).lines;
