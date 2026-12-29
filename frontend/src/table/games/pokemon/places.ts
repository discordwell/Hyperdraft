/** The paintings behind the last page, wide and for a phone held upright. One that is not there yet leaves the drawn hall. */
const PAINTED = import.meta.glob<string>('./end/*.webp', { eager: true, query: '?url', import: 'default' });
export type Mood = 'won' | 'lost' | 'none';
export const endPlace = (mood: Mood, tall: boolean): string | undefined => PAINTED[`./end/${mood === 'none' ? 'lost' : mood}-${tall ? 'tall' : 'wide'}.webp`];

/** A phone held upright, where the tall ones hang. */
export const onPhone = (): boolean => typeof matchMedia === 'function' && matchMedia('(max-width: 700px)').matches;

/** A phone held sideways: every band of the board has its use there (the plan in pokemon.css), and what a question says stands in the strip. */
export const onSide = (): boolean => typeof matchMedia === 'function' && matchMedia('(min-width: 701px) and (max-height: 500px)').matches;

/** Fetched while the last Prize cards are still to be taken: it stands there with the page. */
const asked = new Set<string>();
export function endPlacesAhead(): void {
  if (typeof Image === 'undefined' || typeof matchMedia !== 'function') return;
  const tall = onPhone();
  for (const mood of ['won', 'lost'] as const) {
    const at = endPlace(mood, tall);
    if (at && !asked.has(at)) { asked.add(at); new Image().src = at; }
  }
}
