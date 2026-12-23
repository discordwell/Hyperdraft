/** What happens in a trick, as the table shows it: how long each part stays, and its line in the log. */
import type { Beat, Step } from '../../types';
import type { CatsBoard, PlaceName, Trick, Who } from './types';

const HOUSE: Record<Who, string> = { you: 'your', foe: 'their' };

/** A beat with the names of the cats and places in it, for the board to draw. */
export type CatBeat = Beat & { cat?: string | null; side?: Who; place?: PlaceName; to_side?: Who; to_place?: PlaceName; points?: number; home?: string | null };

/** A cat goes somewhere in this beat: what it changes there, it changes when it comes down, so many ms later. */
export const LANDS_MS = 470;
export const goes = (beat: Beat | null | undefined): boolean => !!beat && /^(lies|moves|visits)$/.test(beat.kind);

/** Why the winner won, in the words the sill says too. */
export function whyWon(trick: Pick<Trick, 'why' | 'winner' | 'by' | 'lead' | 'answer'>, board: CatsBoard): string {
  if (trick.why === 'tie') return 'A tie goes to the lead';
  if (trick.why === 'smaller') return 'The smaller number wins';
  if (trick.why === 'bigger') return 'The bigger number wins';
  const best = trick.winner === trick.by ? trick.lead : trick.answer;
  return best ? board.cards[best]?.short ?? '' : '';
}

/** How a beat of the server is shown. The one thing that is a scene stays longest: somebody is sick. */
export function beatOf(raw: Record<string, unknown>, board: CatsBoard, step: Step<CatsBoard>): CatBeat | null {
  const b = raw as CatBeat, name = (id: unknown) => step.board.cards[id as string]?.name ?? board.cards[id as string]?.name ?? 'Somebody';
  const cat = name(b.cat), house = HOUSE[b.side ?? 'you'], walked = (l: CatBeat, winner: unknown) => l.kind === 'lies' && !!winner && l.side !== winner; // it lost, and was not taken
  switch (b.kind) {
    case 'meets': return { ...b, down: true, lasts: 1.5, says: undefined };
    case 'fight': {
      const t = board.trick, won = b.winner === t?.by, [lead, answer] = b.numbers as [number, number];
      const [best, other] = won ? [b.lead, b.answer] : [b.answer, b.lead], [n, m] = won ? [lead, answer] : [answer, lead];
      const home = (step.beats as unknown as CatBeat[]).some((l) => l.cat === other && walked(l, b.winner)) ? other as string : null;
      return { ...b, kind: 'bout', home, down: true, lasts: 2.6, says: `${name(best)} (${n}) beats ${name(other)} (${m}). ${t ? whyWon(t, board) : ''}` };
    }
    case 'lies': return { ...b, lasts: 0.95, says: `${cat} ${walked(b, (step.beats.find((f) => f.kind === 'fight') ?? board.trick)?.winner) ? 'goes home' : 'lies down'}: ${house} ${b.place}` };
    case 'moves': return { ...b, lasts: 1.1, says: `${cat} goes to ${HOUSE[b.to_side ?? 'you']} ${b.to_place}` };
    case 'leaves': return { ...b, lasts: 1.2, says: `${cat} runs off` };
    case 'returns': return { ...b, lasts: 1.1, says: `${cat} goes back to ${house} hand` };
    case 'visits': return { ...b, lasts: 1.2, says: `${cat} comes along to ${house} ${b.place}` };
    case 'points': return { ...b, lasts: 1.1, says: `${b.points} points for ${name(b.cat)}` };
    case 'picks': return { ...b, lasts: 0.8, says: `${cat} picks the ${b.place}` };
    case 'again': return { ...b, lasts: 0.9, says: `${cat}: once more` };
    case 'sick': return { ...b, lasts: 3, says: `Everybody at ${house} bowl is sick` };
    case 'well': return { ...b, lasts: 1.4, says: `Nobody is sick at ${house} bowl any more` };
    case 'draws': return { ...b, lasts: 1, says: `${b.cats} cats more for ${house} hand` };
    default: return null; // a lead is the step itself
  }
}
