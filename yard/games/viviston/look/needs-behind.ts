// What the pages behind the title cannot be seen without (`needs.ts` has the chart and the fight), and what the run may come to next, nearest first, which the shell fetches while a page waits for nothing (asked for so, 2026-12-24).
import type { Fight } from '../client/fight/seam.ts';
import type { Observation } from '../rules/observe.ts';
import type { CardOffer } from '../rules/types.ts';
import { GROUPS } from '../content/groups.ts';
import { aboutOf } from './about.ts';
import { NAMES, url } from './art.ts';
import { CALLS } from './calls/index.ts';
import { inked, newBody } from './dress.ts';
import { shows } from './drift.tsx';
import { piecesOf } from './field.tsx';
import { EMPTY, holds, PLAIN } from './holds.ts';
import { EVENT_SHOTS } from './event-shots.ts';
import { homeAt } from './home.ts';
import { at, FIRST_CHART, herself, type Need, needsFirst, ofKind, one, some } from './needs.ts';
import { partIn } from './parts.ts';
import { shotOf } from './people.ts';
import { handNames } from './plain-hands.ts';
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
  const first = firstOf(act, stop), OPEN = newBody ? [url('trade-docker'), url('trade-keeper')] : [url('hand-open')], of = ({ goods: { kind, id, card } }: Goods): readonly string[] => (kind === 'person' ? person(id) : card !== undefined ? inHand(card) : kind === 'blood' ? (newBody ? at(['trade-nurse', 'trade-blood']) : [holds(false), holds(true)]) : newBody ? [url('trade-fitter')] : OPEN);
  return [...deals.map((d) => ({ all: of(d), skins: d.goods.kind !== 'person' })), { all: OPEN, skins: true }].flatMap(({ all, skins }, i) => all.map((src) => ({ src, skin: skins ? SKINS[(first + i) % SKINS.length]! : null })));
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

/** What waits at a stop of the chart, as far as the page tells of it. */
function waits(obs: Observation, stop: Observation['chart']['stops'][number]): readonly string[] {
  // Whoever came back is met there before all else, and the chart says who it is.
  if (stop.returns !== null && stop.returns in EVENT_SHOTS) return person(stop.returns);
  switch (stop.kind) {
    case 'fight': case 'hard': case 'boss': return at(one(stop.foes.flatMap((f) => ofKind(f.id))));
    case 'port': return station(obs.act, stop.id, stop.told?.of === 'port' ? (stop.told.deals as readonly Goods[]) : [{ goods: { kind: 'blood' } }]).map((q) => q.src);
    case 'quiet': return drifts(obs);
    default: return [];
  }
}
/** Hands and containers, then all that is held out at a dock or grown, then who stands there; and last what only another act has. */
const ORDER = [/^(hold|hand|box)-/, /^(part|arm|grip|fight|seat|machine|loose)-/, /^who-/] as const, nth = (name: string): number => { const i = ORDER.findIndex((r) => r.test(name)); return i < 0 ? ORDER.length : i; };
/** What in ink stands for a ship of the look before begins with its name: `orchard-ink-stern` is there, so `orchard-side` is fetched by nobody who doesn't ask for it. */
const DRAWN_ANEW = inked ? [...new Set(NAMES.flatMap((name) => /^(.+?)-ink(?:-|$)/.exec(name)?.[1] ?? []))] : [], isOld = (name: string): boolean => inked && !/[-.]ink\b/.test(name) && (/* and these have another name there, or none */ /^(?:city-(?:middle|far)|corrigan|bays-|whale|jib-\d|glasshouse|winter-garden|orchard|harrow|lyrebird|capstan|oxpecker|rookery|albatross|precedent|rank|first|second|third|fourth|adjutant|course|court-over|moon-|garden-spar|eye-|crane|beak-|jaw-|arm-|fight-|hang-|bare-|hand-|lift-|hold-|great-|usher-|box-(?:asleep|supper|full)|crossing$)/.test(name) || DRAWN_ANEW.some((of) => name === of || name.startsWith(`${of}-`)));
/** The ships that can be the first of a run, which nobody has begun: only soft groups lie beside the way in (`rules/chart.ts`; asked for so, 2026-12-26). */
const FIRST_FIGHT = at(one(Object.values(GROUPS).flatMap((g) => (g.act === 1 && g.soft === true ? g.foes : [])).flatMap(ofKind)));
const REST = at([...NAMES].filter((name) => !name.startsWith('face-') && !isOld(name)).sort((a, b) => nth(a) - nth(b)));
let last: { readonly obs: Observation | null; readonly near: readonly string[]; readonly all: readonly string[] } | null = null;
/** What the run may come to next, nearest first: what this page still has coming, then its next stops, the shortest way first, then who ends the act and what else its chart shows, then the rest of these people's ships, then all else. `obs` null: no run. */
export function comesNext(obs: Observation | null): readonly string[] {
  if (last !== null && last.obs === obs) return last.all;
  const hands = at(handNames()); let near = [...FIRST_CHART, ...hands, ...FIRST_FIGHT], kin: readonly string[] = [];
  if (obs !== null) {
    const { page, chart: { stops } } = obs, foes = 'at' in page && page.at === 'fight' ? (page.fight as unknown as Fight).foes : [], on = stops.filter((s) => !s.been).sort((a, b) => a.way.length - b.way.length || a.days - b.days), open = on.filter((s) => s.open), later = on.filter((s) => !s.open);
    /* the flagship comes with one press from the page of the arrival */ const behind = 'at' in page && page.at === 'arrival' ? (GROUPS[page.flagship]?.foes ?? []) : [];
    near = [...needsAt(obs).filter((n) => typeof n === 'string'), ...at(one(behind.flatMap(ofKind))), ...at(foes.flatMap((f) => (isPainted(f.kind) ? brokenOf(f.kind) : []))), ...hands, ...open.flatMap((s) => waits(obs, s)), /* who ends the act is known as its chart opens, and is met by whoever goes on: all of it is here long before (asked for so, 2026-12-24) */ ...later.filter((s) => s.kind === 'boss').flatMap((s) => waits(obs, s)), ...FIRST_CHART, ...later.flatMap((s) => waits(obs, s))];
    kin = stops.flatMap((s) => s.foes).map((f) => f.id).filter(isPainted).slice(0, 1).flatMap(kinOf);
  }
  last = { obs, near, all: one([...near, ...at(kin.flatMap(wholeOf)), ...REST]) }; return last.all;
}
/** Of what was asked for last the nearest: this page, and the next stops of the run. As this file lands nobody has asked it yet, and the wiki had the line before the ships of the next fight (found 2026-12-24): then it is `obs` that counts. */
export const nearest = (obs: Observation | null): readonly string[] => { if (last === null) comesNext(obs); return last!.near; };
