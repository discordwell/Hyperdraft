/** The painted strikes: one for each thing that flies, and a large one for each light the vast strike with. A strike without a painting is drawn (`sprites.tsx`). */
import { hasCome } from '../../kit/soon';
import { BLOWS, JAWS, type Sprite, type Thrown } from './blows';
import type { Card, Light } from './types';

const PAINTED = Object.fromEntries(Object.entries(import.meta.glob<string>('./strikes/*.webp', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [path.slice('./strikes/'.length, -'.webp'.length), url]));

/** What strikes with a painting that is not its own: for good, where it is the same thing; and where a flat sign beside the painted ones looks poorer than the nearest of
 * them (the lead, 2026-12-29). One that has a painting of its own by its name uses that. */
const SAME: Partial<Record<Sprite, string>> = { rain: 'drop', needle: 'thorn', paw: 'claws', lash: 'blade' };
const STANDS_IN: Partial<Record<Sprite, string>> = { note: 'leaf' };
const nameOf = (of: Sprite): string | undefined => [of, SAME[of], STANDS_IN[of]].find((name) => name && PAINTED[name]);
export const painted = (of: Sprite): string | undefined => PAINTED[nameOf(of) ?? ''];

/** What a painted thing does as it lands. */
export type Kind = 'ember' | 'drop' | 'gear' | 'leaf' | 'claws' | 'moon' | 'puff' | 'root' | 'scythe' | 'blade' | 'sun' | 'ring' | 'web' | 'wave' | 'jaw' | 'thorn' | 'petal';
const KIND: Record<string, Kind> = {
  ember: 'ember', drop: 'drop', gear: 'gear', coin: 'gear', leaf: 'leaf', petal: 'petal', feather: 'leaf', claws: 'claws', moon: 'moon', puff: 'puff', root: 'root', scythe: 'scythe', blade: 'blade', sun: 'sun', ring: 'ring',
  web: 'web', wave: 'wave', jaw: 'jaw', thorn: 'thorn',
};
/** Of one thing there is one painting: in another hand it has another colour. */
const TINT: Record<string, string> = {
  'drop #c22a45': 'hue-rotate(143deg) saturate(1.25)', 'drop #a273ea': 'hue-rotate(52deg)', 'drop #7ba35c': 'hue-rotate(-105deg) saturate(.8)', // blood, poison and slime; rain is painted
  'puff #f4f6f8': 'grayscale(1) brightness(3.6) contrast(.55)', 'puff #8a94b8': 'saturate(.4) brightness(1.7)', // steam, and forgetting; night is painted
  'ring #a273ea': 'hue-rotate(255deg) brightness(1.1)', 'ring #eef1f6': 'saturate(.25) brightness(1.5)', 'ring #ffc531': 'hue-rotate(24deg) brightness(1.3)', 'ring #ff6b2c': 'hue-rotate(10deg) brightness(1.15)',
  'jaw #6b4aa8': 'hue-rotate(218deg)', 'jaw #8d3b44': 'hue-rotate(-58deg) saturate(1.2)', 'jaw #7f9a7a': 'saturate(.5) brightness(1.2)',
  'blade #c22a45': 'hue-rotate(-48deg) saturate(1.5) brightness(.8)', 'thorn #a273ea': 'hue-rotate(215deg) brightness(1.2)', 'thorn #3a2f52': 'saturate(.4) brightness(.7)',
};
/** Whether `Strike` draws it: it has a painting, and that has a way to land. What bursts out of the enemy is many small things, but for the rings. */
export const isPainted = ({ sprite, act }: Pick<Thrown, 'sprite' | 'act'>): boolean => !!KIND[nameOf(sprite) ?? ''] && (act !== 'burst' || sprite === 'ring') && hasCome(painted(sprite)!);
export function strikesAs(of: Sprite, colour: string | undefined): { kind: Kind; tint?: string } {
  const kind = KIND[nameOf(of) ?? ''];
  return { kind, tint: TINT[`${kind} ${colour}`] };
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
/** The painting of a giant's blow: where its heart is in it, as shares of its square, and the light of that. All are thrown to the right. */
interface Giant { src: string; heart: readonly [number, number]; light: string }
const GIANTS: Record<Burst, Omit<Giant, 'src'>> = {
  fire: { heart: [0.25, 0.53], light: '#ffb14a' }, rain: { heart: [0.15, 0.62], light: '#a8e2ff' }, brass: { heart: [0.27, 0.54], light: '#ffd9a0' }, moon: { heart: [0.17, 0.49], light: '#b98cff' },
  leaf: { heart: [0.17, 0.555], light: '#f3dd8e' }, sun: { heart: [0.245, 0.457], light: '#ffe68a' },
};
export function giantOf(card: Card | undefined, form: Card | undefined): Giant | undefined {
  const burst = burstOf(card, form), src = burst && PAINTED[`giant.${burst}`];
  return src && hasCome(src) ? { ...GIANTS[burst], src } : undefined; // a blow whose painting is still on its way is thrown as it was before there were paintings
}
/** The paintings of what this card strikes with, as it stands and as each of these forms. All of them, 2.3 MB, were fetched with the first hand (2026-12-29). */
export function strikesOf(card: Card, forms: readonly (Card | undefined)[]): string[] {
  const thrown = [card, ...forms].flatMap((c) => c?.attacks ?? []).flatMap(({ name }) => (BLOWS[name] ?? []).flatMap((t) => (typeof t === 'string' ? [] : painted(t.sprite) ?? []))), vast = forms.flatMap((form) => { const of = burstOf({ ...card, size: form?.size ?? card.size, form: form?.form ?? card.form, attacks: form?.attacks ?? card.attacks }, form); return of ? [PAINTED[`giant.${of}`]] : []; });
  return [...new Set([...thrown, ...vast, painted(JAWS.sprite) ?? ''])].filter(Boolean);
}
