// The crowd at the Last Park. As the last fight opens it asks what she came to do, and she calls one of the four kinds.
// From then on every trick of that kind in a line adds more to the multiplier than the one before it (`tuning.crowd.step`
// more each time, with no limit), so a deck built on one kind pays out whole in the last fight and a heap of everything
// gets a little. The Receiver's reach into a riding line takes the other kinds' tricks first (`foes.ts`, `pocket`).
//
// The call is one act of the turn (core `Acts`), and the last fight starts with it: until she has called, no card is
// played, so nobody skates the fight without having been asked. A turn ended without a word is answered for her, with the
// kind her deck holds most of. A call is undone like a card.

import type { Acts, EncSim } from "../../../../packages/core/src/index.ts";
import { capitalize, defOf, emitMech } from "../../../../packages/core/src/index.ts";
import type { Bar, CrowdView, Kind, LineCard, LineState, LineTuning, TimesPart } from "../types.ts";
import { KINDS, LINE, LINE_EV, emptyBar } from "../types.ts";
import { symbolsHere } from "./bar.ts";
import { cardLineOf, caseLineOf } from "./data.ts";
import { lineTuning } from "./tuning.ts";
import { KIND_WORD } from "./say.ts";

const PAYLOAD = "call:";
const callOf = (payload: string): Kind | null => KINDS.find((k) => payload === `${PAYLOAD}${k}`) ?? null;

/** Whether the crowd is waiting for her call: the Last Park's first turn, nothing done in it yet. A fight saved further on before there was a crowd goes on without one. */
export const crowdAsks = (es: EncSim, s: LineState): boolean => (s.called ?? null) === null && es.enc.turn === 1 && s.plays === 0 && s.landings === 0 && caseLineOf(es.game, es.enc.caseId)?.park === true;

/** Why nothing else is done while it waits. */
export const ANSWER_FIRST = "They're waiting. Tell them what you came to do.";

/** What `n` tricks of the called kind in one line add to its multiplier: a step for the first, two for the second, and so on. */
export const crowdAdds = (t: LineTuning, n: number): number => (t.crowd.step * n * (n + 1)) / 2;

/** Whether the crowd counts this card of the line: it has the called kind on the bar. One that stayed from the last landing is there to see, and counts. */
export const ofTheCall = (s: LineState, c: LineCard): boolean => s.called != null && c.put[s.called] > 0;

/** How many tricks of the called kind the line holds. */
export const crowdCount = (s: LineState, cards: readonly LineCard[] = s.cards): number => cards.filter((c) => ofTheCall(s, c)).length;

/** What the crowd adds to a line of these cards, or nothing. */
export function crowdPart(t: LineTuning, s: LineState, cards: readonly LineCard[] = s.cards): readonly TimesPart[] {
  const n = crowdCount(s, cards);
  return n === 0 ? [] : [{ what: "crowd", n, adds: crowdAdds(t, n) }];
}

/** What the crowd counts, said: cards, and never the symbols they put on the bar, which are more. */
export const crowdCards = (n: number): string => `${n} ${n === 1 ? "card" : "cards"}`;

/** How many cards of her deck are tricks of each kind here: a plain one is a trick of the place's own kind under Locals Only. */
export function deckTricks(es: EncSim, s: LineState): Bar {
  const out = emptyBar();
  for (const c of Object.values(es.run.deck)) {
    if (c.lifetime !== "run") continue;
    const d = cardLineOf(es.game, defOf(es.game, es.run, c.uid));
    if (d === null) continue;
    const put = symbolsHere(es, s, d, c.tier);
    for (const k of KINDS) if (put[k] > 0) out[k] += 1;
  }
  return out;
}

/** The kinds she may call, the one her deck holds most of first. */
const callable = (es: EncSim, s: LineState): readonly { readonly kind: Kind; readonly tricks: number }[] => {
  const has = deckTricks(es, s);
  return KINDS.map((kind) => ({ kind, tricks: has[kind] })).sort((a, b) => b.tricks - a.tricks);
};

function callKind(es: EncSim, s: LineState, kind: Kind, says: string): void {
  s.called = kind;
  emitMech(es, LINE, LINE_EV.called, KINDS.indexOf(kind), () => says);
}

/** She ended the turn without a word: they take the kind her deck holds most of. */
export function crowdPicks(es: EncSim, s: LineState): void {
  const kind = callable(es, s)[0]!.kind;
  callKind(es, s, kind, `You say nothing. The crowd picks ${KIND_WORD[kind].many}.`);
}

export const crowdActs: Acts<LineState> = {
  menu: (es, s) => (crowdAsks(es, s) ? callable(es, s).map((c) => `${PAYLOAD}${c.kind}`) : []),
  problem: (es, s, payload) => (callOf(payload) === null ? "The crowd knows four kinds: spins, grinds, Hands and flips." : crowdAsks(es, s) ? null : "The crowd isn't asking."),
  name: (_es, _s, payload) => `Call ${KIND_WORD[callOf(payload) ?? "spin"].many}`,
  read: (typed) => {
    const named = /^call (\w+)$/i.exec(typed.trim())?.[1]?.toLowerCase();
    if (named === undefined) return null;
    const kind = KINDS.find((k) => [KIND_WORD[k].one, KIND_WORD[k].many, k].some((w) => w.toLowerCase() === named));
    return kind === undefined ? { refused: `${named} is no kind of trick` } : `${PAYLOAD}${kind}`;
  },
  apply: (es, s, payload) => {
    const kind = callOf(payload)!;
    callKind(es, s, kind, `${capitalize(KIND_WORD[kind].many)}, you tell them. The crowd wants ${KIND_WORD[kind].many}.`);
  },
  play: true,
};

/** What a screen shows of the crowd, or null in any fight but the last. */
export function crowdView(es: EncSim, s: LineState): CrowdView | null {
  if (caseLineOf(es.game, es.enc.caseId)?.park !== true) return null;
  const t = lineTuning(es.game);
  const n = crowdCount(s);
  const called = s.called ?? null;
  return {
    asks: crowdAsks(es, s) ? callable(es, s).map((c) => ({ ...c, key: `mech:${LINE}:${PAYLOAD}${c.kind}` })) : null,
    called,
    n,
    adds: crowdAdds(t, n),
    next: called === null ? 0 : crowdAdds(t, n + 1) - crowdAdds(t, n),
    step: t.crowd.step,
  };
}
