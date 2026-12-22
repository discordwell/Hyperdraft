import { cat, cove, falselight, fire, gap, hermit, keeper, lost, loft, moths, names, net, oil, sea, shop, shark, slack, voice, window, won, wreck, burnt } from './scenes.ts';

export const PICTURES = [
  'falselight', 'window', 'gap', 'fire', 'cat', 'net',
  'loft', 'oil', 'hermit', 'burnt', 'moths',
  'shark', 'keeper', 'slack', 'voice', 'names',
  'wreck', 'cove', 'shop', 'won', 'lost', 'sea-1', 'sea-2', 'sea-3',
] as const;

const makers: Record<string, () => string> = {
  falselight, window, gap, fire, cat, net, loft, oil, hermit, burnt, moths,
  shark, keeper, slack, voice, names, wreck, cove, shop, won, lost,
  'sea-1': () => sea(1), 'sea-2': () => sea(2), 'sea-3': () => sea(3),
};

const cache = new Map<string, string>();

export function picture(id: string): string {
  const known = makers[id] ? id : 'sea-1';
  const previous = cache.get(known);
  if (previous) return previous;
  const result = makers[known]!();
  cache.set(known, result);
  return result;
}
