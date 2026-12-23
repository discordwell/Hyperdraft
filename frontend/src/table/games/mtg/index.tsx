import { defineGame } from '../../module';
import { slug } from '../../kit/Inspect';
import { termsIn } from '../../kit/Words';
import { TERMS, magic, type Card, type MagicBoard } from '../../magic';
import { PACE_MS } from '../../pace';
import type { Move } from '../../types';
import { Table } from './Board';
import { Ending, sewAhead } from './Ending';
import { Face } from './Face';
import { PULL, SPELL } from './flights';
import { Door, FightScene, LandScene } from './Scenes';
import './cord.css';
import './tapestry.css';

/** One of several ways to cast a card: what it costs that way, and what else that means. */
function wayOf(move: Move, card: Card | undefined): string | undefined {
  if (move.kind !== 'cast' || !card?.cost || move.modes.length) return undefined;
  const door = card.also?.find((a) => a.how === 'door' && move.label.includes(a.name ?? ''));
  if (door) return `${door.cost}: ${door.name}`;
  const [, how, much] = / \((warp|kicker|blight|collect evidence) ([^)]+)\)/.exec(move.label) ?? [];
  const also = { warp: `Warp ${much}: leaves at end of turn, and you may cast it again later`, kicker: `${card.cost} and kicker ${much}`,
    blight: `${card.cost} and ${much === '1' ? 'a' : much} -1/-1 counter${much === '1' ? '' : 's'} on a creature of yours`, 'collect evidence': `${card.cost} and evidence: cards worth ${much} in your graveyard are exiled` }[how];
  const other = card.also?.[0]?.how;
  return also ?? (move.x === null ? `${card.cost}${other === 'warp' ? ': it stays' : other ? `: ${card.name}` : ', nothing more'}` : undefined);
}

export default defineGame<MagicBoard>({
  ...magic,
  id: 'mtg',
  name: 'Magic',
  wiki: true,
  line: 'Twenty life each, and eight decks that have won tournaments.',
  emptyDeck: 'Whoever has to draw from an empty library loses.',
  theme: {
    '--t-ground': '#33243d', '--t-ink': '#f3e8cc', '--t-ink-2': '#cdbfa8', '--t-panel': '#f3e8cc', '--t-panel-ink': '#21172a', '--t-line': '#6b5670', '--t-accent': '#dcb25c', '--t-accent-ink': '#21172a',
    '--t-good': '#2c6b3f', '--t-bad': '#b0232f', '--t-can': '#ffdf8d', '--t-aim': '#e8655f', '--t-display': "Grenze, Palatino, serif",
  },
  // The attackers stand on their banners: the button need not count them.
  endWord: (move, board) => (move.kind === 'attack' && move.attackers.length ? 'Attack' : magic.endWord!(move, board)),
  // The card beside it is the printed one: at a desk, where it can be read, only what does not stand on it is said again.
  about: (card, id, board) => {
    const about = magic.about!(card, id, board), read = !card.token && window.innerWidth >= 700;
    return {
      ...about, wiki: card.token ? undefined : `card-src-cards-${slug(card.room ?? card.name)}`, announced: about.announced === null ? null : about.text,
      ...(read && { text: card.warped ? `Cast for its warp cost ${card.warped}: it leaves at end of turn.` : undefined, terms: [...new Set([...about.terms!, ...termsIn(about.text!, TERMS)])] }),
    };
  },
  modeName: (move, board) => wayOf(move, board.cards[move.source ?? '']) ?? magic.modeName!(move, board),
  // What a spell takes is seen and heard as its card gets there (`Blow.tsx`).
  lands: (of, has) => (of.kind === 'resolve' ? SPELL.lands : magic.lands!(of, has)),
  // A creature is woven, a land opens, and who is struck down comes undone, before your turn is called. Their own next deed waits for none of it but the fall,
  // except what the creature itself does as it comes: it is whole when it does it; and what an ability takes, a life or a card out of your hand, is seen to go.
  leaves: ({ kind, source, board }, before, next) => {
    if (next?.by === 'foe') return next.kind === 'trigger' && next.source === source && board.foe.creatures.includes(source ?? '') ? 0.38 : before.you.hand.some((id) => board.you.exile.includes(id)) ? PULL.over / PACE_MS : kind === 'resolve' && (['you', 'foe'] as const).some((who) => board[who].life < before[who].life) ? 0.3 : 0;
    const stand = (b: MagicBoard) => [...b.you.creatures, ...b.foe.creatures], now = stand(board);
    return kind === 'land' ? 0.3 : kind !== 'resolve' ? 0 : stand(before).some((id) => !now.includes(id)) ? 0.62 : 0.38;
  },
  Board: Table,
  Face,
  Ending,
  ends: (steps) => {
    sewAhead(steps);
    return magic.ends!(steps);
  },
  Picture: Door,
  intro: [
    { title: 'Your lands are your mana', text: 'Lay one a turn. A blossom closes when it pays for a card, and opens again on your next turn. Paying goes by itself.', picture: <LandScene /> },
    { title: 'You see the fight before you agree to it', text: 'Drag your creatures to the middle to attack, or onto an attacker to block. What comes unwoven will die. Each of you has 20 life.', picture: <FightScene /> },
  ],
});
