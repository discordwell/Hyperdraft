/** The painted strikes: one for each thing that flies, and a large one for each light the vast strike with. A strike without a painting is drawn (`sprites.tsx`). */
import { BLOWS, type Sprite } from './blows';
import type { Card, Light } from './types';

const PAINTED = Object.fromEntries(Object.entries(import.meta.glob<string>('./strikes/*.webp', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [path.slice('./strikes/'.length, -'.webp'.length), url]));

/** What strikes with a painting that is not its own: for good, where it is the same thing; and until its own is painted, where a flat sign beside the painted ones
 * looks poorer than the nearest of them (the lead, 2026-12-29). One that has a painting of its own by its name uses that. */
const SAME: Partial<Record<Sprite, string>> = { rain: 'drop', needle: 'thorn', paw: 'claws', lash: 'claws' };
const STANDS_IN: Partial<Record<Sprite, string>> = { sun: 'ember', wave: 'drop', petal: 'leaf', root: 'leaf', note: 'leaf', blade: 'claws', scythe: 'claws', jaw: 'claws' };
const nameOf = (of: Sprite): string | undefined => [of, SAME[of], STANDS_IN[of]].find((name) => name && PAINTED[name]);
export const painted = (of: Sprite): string | undefined => PAINTED[nameOf(of) ?? ''];

/** What a painted thing does as it lands. */
export type Kind = 'ember' | 'drop' | 'gear' | 'leaf' | 'claws';
const KIND: Record<string, Kind> = { ember: 'ember', sun: 'ember', drop: 'drop', wave: 'drop', gear: 'gear', coin: 'gear', leaf: 'leaf', petal: 'leaf', feather: 'leaf', root: 'leaf', claws: 'claws', blade: 'claws', scythe: 'claws', jaw: 'claws' };
/** The drops are painted as rain: blood and poison are the same in another colour. */
const TINT: Record<string, string> = { '#c22a45': 'hue-rotate(143deg) saturate(1.25)', '#a273ea': 'hue-rotate(52deg)' };
/** Whether `Strike` draws it: it has a painting, and that has a way to land. */
export const isPainted = (of: Sprite): boolean => !!KIND[nameOf(of) ?? ''];
export function strikesAs(of: Sprite, colour: string | undefined): { kind: Kind; tint?: string } {
  const kind = KIND[nameOf(of) ?? ''];
  return { kind, tint: kind === 'drop' ? TINT[colour ?? ''] : undefined };
}

const BY_LIGHT = { ember: 'fire', rain: 'rain', leaf: 'leaf', sun: 'sun', moon: 'moon' } as const satisfies Record<Light, string>;
export type Burst = (typeof BY_LIGHT)[Light] | 'brass';
/** The light a thing is thrown in. */
const THROWN: Partial<Record<Sprite, Light>> = { ember: 'ember', drop: 'rain', rain: 'rain', wave: 'rain', leaf: 'leaf', root: 'leaf', petal: 'leaf', sun: 'sun', moon: 'moon' };
/** What bursts where a blow of one of the vast lands. A clockwork strikes with brass; all others with the light that most of their needs are, and of two that are as many
 * with the one they throw: Monsoon Wyrm threw rain, and it burst as fire. */
export function burstOf(card: Card | undefined, form: Card | undefined): Burst | undefined {
  if (card?.size !== 'vast') return undefined;
  if (card.form === 'clockwright') return 'brass';
  const needs = (form?.needs ?? card.lights ?? []).filter((n): n is Light => n !== 'any');
  const throws = (card.attacks ?? []).flatMap(({ name }) => (BLOWS[name] ?? []).flatMap((t) => (typeof t === 'string' ? [] : THROWN[t.sprite] ?? [])));
  const much = (l: Light) => needs.filter((n) => n === l).length + (throws.includes(l) ? 0.5 : 0), most = [...needs].sort((a, b) => much(b) - much(a))[0];
  return most && BY_LIGHT[most];
}
export function giantOf(card: Card | undefined, form: Card | undefined): string | undefined {
  const burst = burstOf(card, form);
  return burst && PAINTED[`giant.${burst}`];
}
export const allPainted: readonly string[] = Object.values(PAINTED);
