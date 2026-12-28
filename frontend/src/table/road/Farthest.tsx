/** On a game's door: how far your best road there went, a dot for each deck beaten. Nothing before the first is begun. */
import { LEVEL_WORDS, type Level } from '../types';
import { roadsOf } from './api';
import './road.css';

export function Farthest({ game }: { game: string }) {
  const { best, of = 6 } = roadsOf(game), level = (['hard', 'regular'] as Level[]).find((l) => best[l]);
  if (!level) return null;
  const words = `Your best road on ${LEVEL_WORDS[level]}: ${best[level]} of ${of} decks beaten`;
  return (
    <span className="rd-far" role="img" aria-label={words} title={words}>
      Best road{Array.from({ length: of }, (_, i) => <i key={i} data-is={i < best[level]! ? 'beaten' : undefined} />)}
    </span>
  );
}
