import { defineGame } from '../../module';
import type { ReactNode } from 'react';
import { slug } from '../../kit/Inspect';
import { SignOf, magic, type Card, type MagicBoard } from '../../magic';
import { Pip } from '../../magic/mana';
import { great, rising } from '../../magic/rises';
import { stands as lasts } from '../../magic/struck';
import { PACE_MS } from '../../pace';
import type { Move } from '../../types';
import { Table } from './Board';
import { POUR_MS, pours, standsIn } from './comings';
import { Ending, sewAhead } from './Ending';
import { aimsOf } from './blows';
import { Face, beside } from './Face';
import { PULL } from './flights';
import lesson from './lesson.json';
import { uses, withSigns } from './manual';
import { DeckStands, Door } from './Doorway';
import { DoesSign } from './Signs';
import { FightScene, LandScene } from './Scenes';
import { TurnSign } from './TurnSign';
import { UNDONE_MS } from './unrolls';
import './cord.css';
import './tapestry.css';
import './first.css';
import './read.css';
import './lesson.css';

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

/** With its price stands what it deals that way: one had to press one to see it (a filmer, 2026-12-29). Null: it deals the same whatever is paid, or nothing. */
function pricedOf(move: Move, card: Card | undefined): ReactNode {
  const says = wayOf(move, card), [, life] = /additional cost was paid, you gain (\d+) life/.exec(card?.text ?? '') ?? [];
  if (says && life && / \((blight|collect evidence) /.test(move.label)) return <span className="ty-priced">{withSigns(says)}<b data-good="" role="img" aria-label={`: you gain ${life} life`}><SignOf word="lifelink" />+{life}</b></span>;
  const [, least] = /deals? (\d+) damage/.exec(card?.text ?? '') ?? [], [, kicked] = /was kicked, it deals (\d+) damage/.exec(card?.text ?? '') ?? [];
  if (!says || !least || !kicked) return null;
  const n = / \(kicker /.test(move.label) ? kicked : least;
  return <span className="ty-priced">{withSigns(says.replace(', nothing more', ''))}<b role="img" aria-label={`: ${n} damage`}><DoesSign of="burn" />{n}</b></span>;
}

export default defineGame<MagicBoard>({
  ...magic,
  id: 'mtg',
  name: 'Magic',
  wiki: true,
  signs: withSigns,
  uses,
  line: 'Play a land each turn, and use them to pay for creatures and spells. Bring them from 20 life to 0 to win.',
  lesson,
  seasoned: { kinds: ['combat', 'hold'], are: 'To combat, and where you stop' },
  emptyDeck: 'Whoever has to draw from an empty library loses.',
  theme: {
    '--t-ground': '#33243d', '--t-ink': '#f3e8cc', '--t-ink-2': '#cdbfa8', '--t-panel': '#f3e8cc', '--t-panel-ink': '#21172a', '--t-line': '#6b5670', '--t-accent': '#dcb25c', '--t-accent-ink': '#21172a',
    '--t-good': '#2c6b3f', '--t-bad': '#b0232f', '--t-can': '#ffdf8d', '--t-aim': '#e8655f', '--t-display': "Grenze, Palatino, serif",
  },
  // The attackers stand on their banners: the button need not count them.
  endWord: (move, board) => (move.kind === 'attack' && move.attackers.length ? 'Attack' : magic.endWord!(move, board)),
  about: (card, id, board) => ({ ...magic.about!(card, id, board), wiki: card.token ? undefined : `card-src-cards-${slug(card.room ?? card.name)}` }),
  says: (_, where) => (where === 'table' ? [] : where === 'row' || beside() ? ['name'] : ['name', 'line', 'text']),
  // A player of 29 December: "with Jeskai Revelation half aimed, no words say what the second choice is for".
  wants: (held, { cards }) => { const next = aimsOf(cards[held])[1]; return next && ({ burn: `${next.n} damage to whom?`, back: 'Send which back?', kill: 'Destroy which?', grow: 'Which grows?' } as Partial<Record<string, string>>)[next.does]; },
  // While something is asked of you a card of the hand says so as one too dear says what it lacks: it lay back without a sound (a filmer, 2026-12-29).
  moves: (all, board) => {
    const moves = magic.moves!(all, board), { ask, you, cards } = board;
    if (!ask || !['target', 'choice', 'divide'].includes(ask.kind)) return moves;
    const meant = new Set(moves.flatMap((m) => [m.source, ...m.targets])), of = cards[ask.source ?? '']?.name;
    return [...moves, ...you.hand.filter((id) => !meant.has(id)).map((id): Move => ({ id: `waits ${id}`, label: cards[id]?.name ?? '', kind: 'cast', source: id, targets: [], modes: [], placement: null, x: null, why_not: of ? `First choose for ${of}` : 'First answer what is asked', chance: false, attackers: [], blocks: [] }))];
  },
  // Which colour a land gives: the two signs beside it, and no words.
  modeName: (move, board) => (move.kind === 'mana' && move.placement ? <span className="ty-makes" role="img" aria-label={`Tap for ${move.placement}`}><Pip of={move.placement} /></span> : null) ?? pricedOf(move, board.cards[move.source ?? '']) ?? wayOf(move, board.cards[move.source ?? '']) ?? magic.modeName!(move, board),
  aimName: (move) => (move.kind === 'act' ? / on .+?: (.+)$/.exec(move.label)?.[1] : undefined), // "Vivien Reid on their Food (1 of 2): -3: Destroy target artifact"
  // A creature is woven, a land opens, and who is struck down comes undone, before your turn is called. Their own next deed waits for none of it but the fall,
  // except what the creature itself does as it comes: it is whole when it does it; and what an ability takes, a life or a card out of your hand, is seen to go.
  leaves: (step, before, next) => {
    const { by, kind, board } = step;
    if (pours(before, board).length) return POUR_MS / PACE_MS;
    if (next?.kind === 'part') return (kind === 'part' ? 350 : 450) / PACE_MS; // each part of a spell has its beat (the critic, 2026-12-24: five things in 0.9 s)
    // Your own turn, too, waits for what they pull out of your hand. Where a quiet step lies between, the frame rests 0.34 more by itself before a turn (`LEFT`).
    if (by === 'foe' && before.you.hand.some((id) => board.you.exile.includes(id))) return PULL.over / PACE_MS - (next?.kind === 'still' ? 0.34 : 0);
    // One that may end the match stands alone for a moment before anything else happens, and what lifts a whole row is through with it.
    const stand = (b: MagicBoard) => [...b.you.creatures, ...b.foe.creatures], now = stand(board), stood = stand(before), came = now.filter((id) => !stood.includes(id));
    const most = Math.max(rising(step, before, board), ...came.filter((id) => great(board.cards[id])).map((id) => standsIn(board.cards[id]))) / PACE_MS;
    // A land that asks something as it comes (Steam Vents) is still on its way when they have answered: it opens before anything else begins.
    const opens = by === 'foe' && kind === 'choose' && board.foe.lands.some((id) => step.label.startsWith(`${board.cards[id]?.name}: `)) ? 0.5 : 0;
    // Before the turn goes over the last deed of it is through: a life that was struck in the middle is read and has gone home, whoever came stands and has been heard to, whoever fell is gone. The beam rolled
    // over the banner in the blow, and over a creature that was half woven (a filmer, 2026-12-29).
    if (next && (next.kind === 'turn' || next.board.active !== board.active)) {
      const fell = Math.max(0, ...(['you', 'foe'] as const).map((who) => before[who].life - board[who].life)), here = [...now, ...board.you.others, ...board.foe.others], gone = [...stood, ...before.you.others, ...before.foe.others].some((id) => !here.includes(id));
      return Math.max(most, opens, kind === 'land' ? 0.5 : 0, gone ? 0.62 : 0, fell && kind !== 'attack' ? (lasts(fell) + 340) / PACE_MS : 0, came.length ? (Math.max(...came.map((id) => standsIn(board.cards[id]))) + 260) / PACE_MS : 0);
    }
    if (next?.by === 'foe') {
      const does = came.length && (next.kind === 'attack' || (next.kind === 'trigger' && came.includes(next.source ?? ''))), size = (b: MagicBoard, id: string) => (b.cards[id]?.power ?? 0) + (b.cards[id]?.toughness ?? 0);
      const lost = (['you', 'foe'] as const).some((who) => board[who].life < before[who].life), grew = now.some((id) => stood.includes(id) && size(board, id) > size(before, id)), threw = before.foe.hand.some((id) => board.foe.graveyard.includes(id));
      // It stands, and has been heard to: the Hellkite's attack was called 0.27 s before it had landed (two filmers, 2026-12-29).
      const stands = does ? (Math.max(...came.map((id) => standsIn(board.cards[id]))) + 310) / PACE_MS : 0;
      return Math.max(most, opens, stands, kind === 'resolve' && (lost || grew) ? 0.3 : 0, threw ? 0.35 : 0);
    }
    return Math.max(most, opens, kind === 'land' ? 0.5 /* it has opened before the sign of your turn comes over it */ : kind !== 'resolve' && kind !== 'part' && !came.length ? 0 : stood.some((id) => !now.includes(id)) ? 0.62 : 0.38);
  },
  TurnSign,
  // "They attack" lay on the numbers one had to read then, and sounded like "Your turn" (both filmers of 29 December): the banners say it, and two beats on the beam (`hears`).
  banner: (board) => (board.ask?.kind === 'block' ? null : magic.banner!(board)),
  drifts: 'blown', // cloth
  Board: Table,
  Face,
  Ending,
  ends: (steps) => {
    sewAhead(steps);
    return magic.ends!(steps);
  },
  Picture: Door,
  DeckStands,
  opening: UNDONE_MS,
  intro: [
    { title: 'Play one land each turn', text: 'Each land gives you 1 mana every turn, and with mana you pay for creatures and spells. Drag a card onto the table and your lands pay for it by themselves.', picture: <LandScene /> },
    { title: 'Attack and block', text: 'Drag your creatures to the middle to attack, or onto an attacker to block it. You see which creatures would die before you agree. Bring them from 20 life to 0 to win.', picture: <FightScene /> },
  ],
});
