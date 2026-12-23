import type { Move, Step } from '../../types';
import { defineGame } from '../../module';
import { ASKS } from './Asked';
import { beat } from './beat';
import { Table } from './Board';
import { Face, lineOf } from './Face';
import { heavy } from './Field';
import { AnswerScreen, Court, DeckStone, StrengthScreen } from './intro';
import { layCourt } from './paintings';
import { MOMENTS, Sign, wordsOf } from './signs';
import { Ending, cutAhead } from './Ending';
import { ends } from './Ruin';
import { Story } from './Story';
import terms from './terms.json';
import type { Card, DuelBoard } from './types';
import './yugioh.css';
import './read.css';

layCourt();

const GUESSES: Record<string, string> = { attack: 'An attack', summon: 'A summon', neither: 'Neither' };

/** One way of a move that has several: what a guess says, how a monster comes to stand, or the end of its own words. */
function modeName(move: Move, board: DuelBoard) {
  if (move.kind === 'guess') {
    const said = move.id.split(':')[2], fits = (answers: string[]) => (said === 'neither' ? !answers.includes('attack') && !answers.includes('summon') : answers.includes(said));
    const n = board.unseen.filter((c) => c.kind !== 'monster' && fits(c.answers)).reduce((sum, c) => sum + c.left, 0);
    return <span className="yg-guess"><Sign name={said === 'neither' ? 'asks' : MOMENTS[said].sign} /><b>{GUESSES[said]}</b><small>{n} of their cards</small></span>;
  }
  const stands = /\+(atk|def)$/.exec(move.id)?.[1];
  if (stands) return <span className="yg-guess"><Sign name={stands === 'atk' ? 'blade' : 'shield'} /><b>{stands === 'atk' ? 'In attack' : 'In defence'}</b></span>;
  const card = move.source ? board.cards[move.source] : undefined;
  if (move.kind === 'flip' && card) {
    return <span className="yg-guess yg-turns-up"><b><Sign name="blade" />{card.printed?.[0] ?? card.atk} Turn it up</b>{card.sub === 'flip' && <small>{card.text?.replace(/^Flip: ./, (c) => c.slice(-1).toUpperCase())}</small>}</span>;
  }
  const own = move.label.split(': ');
  return own.length > 1 ? own[own.length - 1].replace(/^./, (c) => c.toUpperCase()) : undefined;
}

/** What the button says that gives the answer pointed out: the card itself is seen there. */
function pickWord(move: Move, board: DuelBoard): string {
  if (move.kind === 'answer') return { trap: 'Fire it', monster: 'Use it' }[board.cards[move.source!].kind as string] ?? 'Play it';
  const what = move.kind === 'pick' ? board.asks?.what ?? '' : '', at = move.targets[0];
  if (what === 'hero' && (['you', 'foe'] as const).some((s) => board[s].monsters.includes(at) || board[s].backs.includes(at))) return ASKS.destroy[1];
  return ASKS[what]?.[1] ?? move.label;
}

/** "an attack of 1900 and a summon" */
function passed(card: Card): string {
  const seen = (card.let_pass ?? []).filter(Array.isArray).map(([kind, size]) => `${MOMENTS[kind]?.words ?? kind}${size ? ` of ${size}` : ''}`);
  return [...new Set(seen)].join(', ');
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function about(card: Card, id: string, board: DuelBoard) {
  const said: string[] = [card.text ?? ''];
  if (card.hidden && card.kind === 'monster') said.push('Attacked, it turns face-up.');
  const let_go = passed(card), out = (card.ruled_out ?? []).filter((k) => typeof k === 'string');
  if (let_go) said.push(`It let pass: ${let_go}.`);
  if (out.includes('neither')) said.push('It answers an attack or a summon.');
  const not = out.filter((k) => k !== 'neither').map((k) => MOMENTS[k]?.words ?? k);
  if (not.length) said.push(`It does not answer ${not.join(' or ')}.`);
  if (board.guess.at.includes(id)) said.push(board.guess.done ? 'You have made your guess this turn.' : `Guess what it answers, on your turn. Right: it is destroyed. Wrong: you lose ${board.guess.cost}.`);
  else if (card.hidden && card.kind === 'back') said.push('Once it lets an attack or a summon pass, you may guess what it answers.');
  if (card.frozen) said.push('Frozen: it can neither attack nor change how it stands through its side’s next turn.');
  else if (card.why_not && card.yours) said.push(`${card.why_not}.`);
  const [atk, def] = card.printed ?? [], now = card.atk !== atk || card.def !== def;
  return {
    glance: card.hidden || card.kind === 'monster', // a back never needs to be read; a monster you know already goes on standing there
    text: said.filter(Boolean).join('\n'),
    line: [lineOf(card), card.hidden || card.kind !== 'monster' || !card.stands ? '' : `ATK ${card.atk} DEF ${card.def}${card.printed && now ? ` (printed ${atk} / ${def})` : ''}`, card.answers?.length ? `Answers ${wordsOf(card.answers)}` : ''].filter(Boolean).join('\n'),
    terms: [card.sub === 'flip' ? 'Flip' : '', card.sub === 'token' ? 'Token' : '', card.tributes && !card.stands ? 'Tribute' : '', { quick: 'Quick', continuous: 'Continuous', equip: 'Equip', counter: 'Counter', field: 'Field' }[card.sub] ?? ''].filter(Boolean),
    wiki: card.hidden ? undefined : `card-src-cards-yugioh-core-cards-${slug(card.name)}`,
  };
}

function tell(step: Step<DuelBoard>, before: DuelBoard): string {
  const name = (id: string | null | undefined) => {
    const c = id ? step.board.cards[id] ?? before.cards[id] : undefined, was = id ? before.cards[id] : undefined;
    return !c ? 'a card' : c.hidden || (was?.hidden && step.kind !== 'answer') ? (c.kind === 'monster' ? 'a face-down monster' : 'a face-down card') : c.name;
  };
  const on = step.targets.length ? ` on ${step.targets.map(name).join(' and ')}` : '';
  switch (step.kind) {
    case 'summon': return `summons ${name(step.source)}${step.targets.length ? ` for ${step.targets.map(name).join(' and ')}` : ''}`;
    case 'call': return `summons ${name(step.source)}`;
    case 'set': return `sets ${step.by === 'you' ? name(step.source) : 'a card'} face-down`;
    case 'play': return `plays ${name(step.source)}${on}`;
    case 'answer': return `answers with ${name(step.source)}${on}`;
    case 'use': return `uses ${name(step.source)}${on}`;
    case 'attack': return step.targets.length ? `attacks ${name(step.targets[0])} with ${name(step.source)}` : `attacks with ${name(step.source)}`;
    case 'flip': return `turns up ${name(step.source)}`;
    case 'turn': return `turns ${name(step.source)}`;
    case 'pass': return 'lets it happen';
    case 'pick': return step.targets.length ? `chooses ${step.targets.map(name).join(' and ')}` : 'chooses none';
    case 'guess': return `guesses at ${name(step.source)}`;
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

/** A card of theirs that is there to be read. Not one that is only laid face-down, and not one you have had in your own hand. */
export function reads({ source, board }: Pick<Step<DuelBoard>, 'source' | 'board'>): boolean {
  const card = source ? board.cards[source] : undefined;
  return !card || (!card.hidden && !Object.entries(board.cards).some(([id, c]) => id !== source && c.yours && !c.hidden && c.name === card.name));
}

export default defineGame<DuelBoard>({
  id: 'yugioh',
  name: 'Yu-Gi-Oh!',
  line: 'Every face-down card may be the end of your attack.',
  theme: {
    '--t-ground': '#1c2140', '--t-ink': '#f4efe2', '--t-panel': '#f7f1e3', '--t-panel-ink': '#1c2140', '--t-accent': '#1f3585', '--t-accent-ink': '#fff8e8',
    '--t-can': '#e0b04a', '--t-aim': '#b8202f', '--t-good': '#1c7a5e', '--t-bad': '#a81f33', '--t-radius': '3px', '--t-line': 'rgb(244 239 226 / .16)',
    '--t-display': "Optima, Candara, 'Gill Sans', Lato, 'Noto Sans', sans-serif", '--t-font': "Optima, Candara, 'Gill Sans', Lato, 'Noto Sans', sans-serif",
  },
  Board: Table,
  Face,
  Picture: Court,
  DeckFace: DeckStone,
  terms,
  about,
  says: () => [],
  reminder: (board) => (board.you.can_lose >= board.you.life ? 'They can finish you next turn' : board.you.backs.some((id) => id !== null && !board.cards[id]?.up) ? 'They see what your face-down cards let pass' : null),
  intro: [
    { title: 'Your face-down cards answer', text: 'Drag a card into the small row to lay it face-down. When they attack or summon, it asks you: now, or not yet? Once it lets something pass, they may guess what it waits for.', picture: <AnswerScreen /> },
    { title: 'The higher number stands', text: 'Drag a monster onto what it should attack. The weaker one breaks, and its side loses the difference. Summon one monster a turn; the strongest cost you others.', picture: <StrengthScreen /> },
  ],
  wiki: true,
  tell,
  beat,
  reads,
  modeName,
  pickWord,
  ends: (steps) => {
    cutAhead(steps);
    return ends(steps);
  },
  heavy,
  Story,
  Ending,
  emptyDeck: 'Whoever must draw from an empty deck loses.',
  turnName: (board) => (board.active === 'you' ? `Your turn ${board.own_turn}` : `Their turn ${board.own_turn}`),
  yourMove: (board) => (board.active === 'you' ? 'Your turn' : 'Your answer'),
  banner: (board) => (board.active === 'you' ? 'Your turn' : null),
  endWord: (move) => (move.kind === 'pass' ? 'Let it happen' : move.kind === 'end' ? 'End turn' : move.label),
  endMove: (moves) => moves.find((m) => m.kind === 'end' || m.kind === 'pass'),
  cause: (over, _last, _page, whose) => {
    const lost = whose(over.won ? 'foe' : 'you');
    return over.cause.includes('draw') ? `${lost} deck ran out` : over.cause.includes('life') ? `${lost} life is gone` : over.cause;
  },
  dies: (from, to, card) => /monsters|backs|field/.test(from) && (to === null ? card.sub === 'token' : /grave|banished/.test(to)), // any other that is nowhere went to a hand or a deck
});
