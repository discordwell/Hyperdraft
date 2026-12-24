/**
 * The tutorial of the draft: its first pack is taken together, then a word on the page of the deck and one on whom it plays first. It is
 * given in a draft of its own, dealt from a fixed seed. Nothing of it is kept but which draft that is (`lessonAt`): what it says is read off
 * the draft as it stands, so whoever puts a card back, goes another way or comes again tomorrow is told what is so then.
 * `tests/table/test_draft_tutorial.py` plays it on the real rules and reads each line beside the pack it stands over.
 */
import type { PackCard, Picking, Settled } from './api';
import { coloursOf } from './words.ts';

/** The deal: a dragon and a small creature in the first pack, their colours in all that follow, and early cards in the third. */
export const SEED = 1822;
const GOOD: readonly string[] = ['Glorybringer', 'Ajani\'s Pridemate'];
export const STEPS = 7;

export interface Told {
  /** Of the `STEPS`. */
  done: number;
  /** One sentence, at most twelve words. */
  say: string;
  /** The cards it means. */
  lit: readonly string[];
  /** It means the big button, or that is what is left to be pressed. */
  go: boolean;
  /** What it asks for has been done, though the pack is not passed on yet. */
  met?: boolean;
  /** It speaks of what they cost. */
  cost?: boolean;
  /** It speaks of the pile the person has. */
  pile?: boolean;
}

const EARLY = [1, 2];
const coloursIn = (card: PackCard): string => (card.colors ?? []).join('');
/** Those of `names` that a deck of these colours can pay for. */
const inThese = (names: readonly string[], cards: Record<string, PackCard>, colours: string) =>
  names.filter((n) => coloursIn(cards[n]) !== '' && [...coloursIn(cards[n])].every((c) => colours.includes(c)));

/** What is said over a pack. Null: the first pack is over, and the person drafts alone. `taken`: what is lifted out of this one. */
export function inPack(run: Picking, { sealed, taken }: { sealed: boolean; taken: readonly string[] }): Told | null {
  const { made } = run.picks, { cards } = run;
  if (run.round > 1) return run.round === 2 && sealed ? { done: 6, say: 'Open the second pack, and from here on you choose for yourself.', lit: [], go: true } : null;
  if (sealed) return { done: 0, say: 'Tear your pack open, and look for two cards you want.', lit: [], go: true };
  const go = run.pack.length <= run.take || taken.length === run.take, left = run.pack.filter((n) => !taken.includes(n));
  if (made === 0) {
    return go ? { done: 2, say: `Pass the rest to ${run.around[0].name}, and you get what ${run.around[2].name} passes on.`, lit: [], go }
      : { done: 1, say: 'Take two cards you like, because your deck is built from them.', lit: left.filter((n) => GOOD.includes(n)), go };
  }
  const many = (c: string) => run.pool.filter((n) => coloursIn(cards[n]).includes(c)).length;
  const own = 'WUBRG'.split('').filter(many), second = [...own].sort((a, b) => many(b) - many(a))[1];
  const most = own.filter((c) => many(c) >= many(second ?? c)).join(''); // the two they have most of: one blue card among ten does not make blue theirs
  const lit = go ? [] : inThese(left, cards, most), early = (names: readonly string[]) => inThese(names, cards, most).filter((n) => EARLY.includes(cards[n].value));
  if (made === 1 || (made === 2 && !early(run.pack).length)) {
    const again = own.length === 0 ? 'Take cards of one colour' : own.length > 2 ? 'Stay with two colours' : `Take ${coloursOf(own.join(''), 'or')} again`;
    return { done: 3, say: `${again}, because every colour needs its own lands.`, lit, go, met: go };
  }
  if (made === 2) {
    const met = early(taken).length > 0;
    return { done: 4, say: 'Take one that costs 1 or 2, to play early, and another.', lit: met || go ? lit : early(left), go, met, cost: !met };
  }
  if (made === 3) return { done: 5, say: 'Take two more, and your first pack comes back to you next.', lit, go, met: go };
  if (made === 4) return { done: 5, say: 'Your first pack is back, so take what they have left you.', lit, go, met: go };
  if (run.pack.length <= run.take) return { done: 6, say: 'Take the last two, and your pile below shows what each costs.', lit, go, pile: true };
  return { done: 6, say: 'Go on until the pack is empty, then open the next one.', lit, go };
}

const HERS: Readonly<Record<string, string>> = { Ada: 'her', Bruno: 'his', Cleo: 'her' };
/** What is said over the first deck. Null: a match has been dealt. `seen`: the person has changed it, or keeps it as it is. `deck`: as it lies now; `short`: so many cards it lacks. */
export function atDeck(run: Settled, { seen, deck, short }: { seen: boolean; deck: Settled['deck']; short: number }): Omit<Told, 'done'> | null {
  if (run.phase !== 'build' || run.matches.length) return null;
  const own = 'WUBRG'.split('').filter((c) => deck.lands[c as keyof typeof deck.lands]).join('');
  const lit = inThese(run.pool.filter((n) => !deck.spells.includes(n)), run.cards, own);
  if (short > 0) return { say: 'A deck has at least forty cards, so put one back in.', lit, go: false };
  if (!seen) return { say: 'Your deck is ready, so press a card only to change it.', lit: [], go: false };
  const { name } = run.next!;
  return { say: `Play ${name} first, and a win earns you one of ${HERS[name] ?? 'their'} cards.`, lit: [], go: true };
}
