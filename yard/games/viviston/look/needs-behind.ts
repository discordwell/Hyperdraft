// What the pages behind the title cannot be seen without (`needs.ts` has the chart and the fight), and what the run may come to next, nearest first, which the shell fetches while a page waits for nothing (asked for so, 2026-12-24).
import type { Fight } from '../client/fight/seam.ts';
import type { Observation } from '../rules/observe.ts';
import type { CardOffer } from '../rules/types.ts';
import { aboutOf } from './about.ts';
import { NAMES, url } from './art.ts';
import { CALLS } from './calls/index.ts';
import { shows } from './drift.tsx';
import { fetched } from './fetched.ts';
import { piecesOf } from './field.tsx';
import { EMPTY, holds, PLAIN } from './holds.ts';
import { homeAt } from './home.ts';
import { theArms, theShips } from './late.ts';
import { at, type Drawn, fighting, FIRST_CHART, herself, type Need, needsFirst, ofKind, one, some } from './needs.ts';
import { partIn } from './parts.ts';
import { shotOf } from './people.ts';
import { handNames } from './plain-hands.ts';
import { painting, seen } from './softly.ts';
import { brokenOf, isPainted, kinOf, wholeOf } from './ships.ts';
import { dressed, firstOf, SKINS } from './skins.tsx';
import { pictureOf } from './station.tsx';
import { brings as slender } from './there.ts';

/** A part held out in a hand of hers, or by itself between the fingers of one. */
const inHand = (card: Pick<CardOffer, 'id' | 'way'>): readonly string[] => { const own = partIn(card.id); return own !== null ? [own.src] : [holds(false), holds(true), ...some(pictureOf(card)?.src)]; };
const person = (id: string | null | undefined): readonly string[] => { const shot = id == null ? null : shotOf(id); return shot === null ? [] : [url(shot.file)]; };
/** Those of these parts that are painted in a hand, and the hand that has none: they come up only when their forearms are slender. */
const slim = (cards: readonly Pick<CardOffer, 'id'>[], bare: Parameters<typeof slender>[0]): readonly Promise<unknown>[] => [...some(...cards.map((c) => partIn(c.id))), bare].map(slender);

type Goods = { readonly goods: { readonly kind: string; readonly id?: string; readonly card?: CardOffer } };
/** What a dock holds out, in the order in which its hands stand: each picture, and whose skin it is in. */
function station(act: number, stop: string, deals: readonly Goods[]): readonly { readonly src: string; readonly skin: (typeof SKINS)[number] | null }[] {
  const first = firstOf(act, stop), OPEN = url('hand-open'), of = ({ goods: { kind, id, card } }: Goods): readonly string[] => (kind === 'person' ? person(id) : card !== undefined ? inHand(card) : kind === 'blood' ? [holds(false), holds(true)] : [OPEN]);
  return [...deals.map((d) => ({ all: of(d), skins: d.goods.kind !== 'person' })), { all: [OPEN], skins: true }].flatMap(({ all, skins }, i) => all.map((src) => ({ src, skin: skins ? SKINS[(first + i) % SKINS.length]! : null })));
}
const drifts = (obs: Observation): readonly string[] => [shows(obs).src, EMPTY.src, ...at(['hand-flat', 'drift-back', 'drift-front'])];

/** All that is drawn on this page as it comes. */
export function needsAt(obs: Observation): readonly Need[] {
  const { page } = obs, of = (src: readonly string[], ...made: readonly Promise<unknown>[]): readonly Need[] => [...one([...src, ...herself(obs)]), ...made], hands = at(handNames());
  if ('at' in page) switch (page.at) {
    case 'port': { const all = station(obs.act, obs.chart.at, page.deals as readonly Goods[]); return of(all.map((q) => q.src), ...all.flatMap(({ src, skin }) => (skin === null ? [] : [dressed(src, skin)]))); }
    case 'quiet': return of([...drifts(obs), ...some(homeAt(obs)?.file).map(url)], slender(shows(obs)), slender(EMPTY));
    // It is known what waits there as she sets out, so it comes while the chart still shows her under way (asked for so, 2026-12-24).
    case 'signal': { const call = CALLS[page.id]; return call === undefined ? of([]) : of([...at(call.pictures(aboutOf(obs))), ...some(call.desk.who, call.desk.too).flatMap((who) => ('cut' in who ? at([who.cut]) : person('aboard' in who ? obs.people[0]?.id : who.id))), ...hands]); }
    case 'graveyard': return of([...page.things.flatMap((t) => piecesOf(t.card, t.salvage).map((p) => p.src)), ...hands]);
    default: return needsFirst(obs);
  }
  switch (page.ask) {
    case 'wrecks': { const all = page.wrecks.flatMap((w) => w.parts); return of([holds(false), holds(true), ...all.flatMap(inHand)], ...slim(all, PLAIN)); }
    case 'parts': return of([EMPTY.src, ...page.cards.flatMap(inHand)], ...slim(page.cards, EMPTY));
    case 'arm': return of(hands);
    default: return of([]);
  }
}
/** The same for a fight that no run stands in: the tutorial's. */
export const fightBrings = (fight: Drawn): Promise<unknown> => Promise.allSettled([theArms(), theShips(), ...fighting(fight).map((src) => fetched(src))]);
/** Whether this fight can be drawn at once: all that is seen of it is here, or its small copy stands for it. */
export const hasCome = (fight: Drawn): boolean => fighting(fight).every((src) => seen(src) !== null);
/** Settles when everything this page needs can be drawn. What does not come keeps nobody waiting. */
export const brings = (obs: Observation): Promise<unknown> => Promise.allSettled(needsAt(obs).map((need) => (typeof need === 'string' ? painting(need) : need)));

/** What waits at a stop of the chart, as far as the page tells of it. */
function waits(obs: Observation, stop: Observation['chart']['stops'][number]): readonly string[] {
  switch (stop.kind) {
    case 'fight': case 'hard': case 'boss': return at(one(stop.foes.flatMap((f) => ofKind(f.id))));
    case 'port': return station(obs.act, stop.id, stop.told?.of === 'port' ? (stop.told.deals as readonly Goods[]) : [{ goods: { kind: 'blood' } }]).map((q) => q.src);
    case 'quiet': return drifts(obs);
    default: return [];
  }
}
/** Hands and containers, then all that is held out at a dock or grown, then who stands there; and last what only another act has. */
const ORDER = [/^(hold|hand|box)-/, /^(part|arm|grip|fight|seat|machine|loose)-/, /^who-/] as const, nth = (name: string): number => { const i = ORDER.findIndex((r) => r.test(name)); return i < 0 ? ORDER.length : i; };
const REST = at([...NAMES].filter((name) => !name.startsWith('face-')).sort((a, b) => nth(a) - nth(b)));
let last: { readonly obs: Observation | null; readonly all: readonly string[] } | null = null;
/** What the run may come to next, nearest first: what this page still has coming, then its next stops, the shortest way first, then the rest of this act's ships, then all else. `obs` null: no run. */
export function comesNext(obs: Observation | null): readonly string[] {
  if (last !== null && last.obs === obs) return last.all;
  const hands = at(handNames()); let near = [...FIRST_CHART, ...hands], kin: readonly string[] = [];
  if (obs !== null) {
    const { page, chart: { stops } } = obs, foes = 'at' in page && page.at === 'fight' ? (page.fight as unknown as Fight).foes : [], open = stops.filter((s) => s.open).sort((a, b) => a.way.length - b.way.length || a.days - b.days);
    near = [...needsAt(obs).filter((n) => typeof n === 'string'), ...at(foes.flatMap((f) => (isPainted(f.kind) ? brokenOf(f.kind) : []))), ...hands, ...open.flatMap((s) => waits(obs, s)), ...FIRST_CHART];
    kin = stops.flatMap((s) => s.foes).map((f) => f.id).filter(isPainted).slice(0, 1).flatMap(kinOf);
  }
  last = { obs, all: one([...near, ...at(kin.flatMap(wholeOf)), ...REST]) }; return last.all;
}
