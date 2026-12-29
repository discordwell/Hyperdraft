import type { Move, Step } from '../../types';
import { Skull } from '../../kit';
import { defineGame } from '../../module';
import { ASKS, said } from './Asked';
import { beat, leaves, letGo } from './beat';
import { Table } from './Board';
import { Face, lineOf } from './Face';
import { flips, heavy } from './Field';
import { TOSSED } from './coin';
import { AnswerScreen, DeckStone, PAGES, StrengthScreen } from './intro';
import { relief } from './leaders';
import lesson from './lesson.json';
import { Opening } from './Opening';
import { Mural } from './Mural';
import { layCourt } from './paintings';
import { MOMENTS, Sign, guessSign, passedBy, wordsOf } from './signs';
import { Ending, cutAhead } from './Ending';
import { ends } from './Ruin';
import { Chip, endsWords } from './Slab';
import { Story } from './Story';
import { TurnSign } from './Turns';
import terms from './terms.json';
import { withAnswers, withSigns } from './Told';
import { SIDES, type Card, type DuelBoard, type Side } from './types';
import './yugioh.css';
import './read.css';
import './lesson.css';

layCourt();

const GUESSES: Record<string, string> = { attack: 'An attack', summon: 'A summon', neither: 'Neither' };

/** One of those a choice is about: who it is, how strong, and whether it falls of it. */
function Stake({ id, board, falls, n, guards }: { id: string; board: DuelBoard; falls?: boolean; n?: number | null; guards?: boolean }) {
  return (
    <span className="yg-gives yg-stake" data-falls={falls ? '' : undefined}>
      <Face id={id} card={board.cards[id]} size="tiny" />{falls && <Skull />}
      {n !== undefined && <Chip tone={guards ? 'guard' : 'attack'}><Sign name={guards ? 'shield' : 'blade'} />{n ?? '?'}</Chip>}
    </span>
  );
}

/** An attack among other ways: the two, their numbers, and who falls. */
function attackName(move: Move, board: DuelBoard) {
  const to = move.targets[0], clash = to && move.source ? board.clashes[move.source]?.[to] : undefined;
  if (!clash) return undefined;
  return <span className="yg-guess yg-uses" role="img" aria-label={move.label}><Stake id={move.source!} board={board} falls={clash.attacker_falls} n={clash.attack} /><Sign name="blade" /><Stake id={to} board={board} falls={clash.target_falls} n={clash.against} guards={board.cards[to]?.stands !== 'atk'} /></span>;
}

/** What a card says that it does itself, as signs: who is given up for it, and what that takes from them. */
function useName(move: Move, card: Card, board: DuelBoard) {
  const [, n, each] = /\bthey take (\d+)( for each charge)?/.exec(card.text ?? '') ?? [], gives = /\bGive (it up|up 1 of your monsters):/.exec(card.text ?? '');
  const itself = gives?.[1] === 'it up', hits = itself && /\bdestroy\b/.test(card.text ?? '') ? move.targets[0] : undefined;
  if (hits) return <span className="yg-guess yg-uses" role="img" aria-label={`Give up ${card.name}: ${board.cards[hits].hidden ? 'a face-down card' : board.cards[hits].name} is destroyed`}><Stake id={move.source!} board={board} falls /><Sign name="by" /><Stake id={hits} board={board} falls /></span>;
  const goes = gives && (itself ? move.source! : move.targets[0] ?? move.source!), much = Number(n) * (each ? card.charge ?? 0 : 1);
  if (goes && much) return <span className="yg-guess yg-uses" role="img" aria-label={`Give up ${board.cards[goes].name}: they take ${much}`}><span className="yg-gives"><Face id={goes} card={board.cards[goes]} size="tiny" /><Skull /></span><b className="yg-much">−{much}</b></span>;
  return gives ? ASKS.tribute[1] : /may turn itself face-down/.test(card.text ?? '') ? ASKS['turn down'][1] : undefined;
}

/** One way of a move that has several: what a guess says, how a monster comes to stand, what a card does itself, or the end of its own words. */
function modeName(move: Move, board: DuelBoard) {
  if (move.kind === 'no') return null; // what cannot be done is no way
  if (move.kind === 'guess') {
    const said = move.id.split(':')[2], fits = (answers: string[]) => (said === 'neither' ? !answers.includes('attack') && !answers.includes('summon') : answers.includes(said));
    const n = board.unseen.filter((c) => c.kind !== 'monster' && fits(c.answers)).reduce((sum, c) => sum + c.left, 0);
    return <span className="yg-guess"><Sign name={guessSign(said)} /><b>{GUESSES[said]}</b><small>{n} of their cards</small></span>;
  }
  if (move.kind === 'attack') return attackName(move, board);
  const stands = /\+(atk|def)$/.exec(move.id)?.[1];
  if (stands) return <span className="yg-guess"><Sign name={stands === 'atk' ? 'blade' : 'shield'} /><b>{stands === 'atk' ? 'In attack' : 'In defence'}</b></span>;
  const card = move.source ? board.cards[move.source] : undefined;
  if (move.kind === 'flip' && card) {
    return <span className="yg-guess yg-turns-up"><b><Sign name="blade" />{card.turned_up ?? card.atk} Turn it up</b>{card.sub === 'flip' && <small>{flips(card)}</small>}</span>;
  }
  const own = move.label.split(': '), life = /^(they take|gain) (\d+)$/.exec(own[own.length - 1]);
  if (life) return <span className="yg-guess yg-uses" role="img" aria-label={own[own.length - 1]}><b className="yg-much" data-good={life[1] === 'gain' || undefined}>{life[1] === 'gain' ? '+' : '−'}{life[2]}</b></span>;
  if (move.kind === 'use' && card && own.length === 1) return useName(move, card, board);
  const fall = move.kind === 'use' ? (['foe', 'you'] as const).map((side) => ({ side, n: board[side].monsters.filter((id) => id && board.cards[id]?.race === own[1] && board.cards[id].stands !== 'set').length })).filter(({ n }) => n) : [];
  if (fall.length) { // a type is named: how many of theirs and of your own go with it
    return <span className="yg-guess yg-type"><b>{own[1]}</b><span>{fall.map(({ side, n }) => <Chip key={side} tone={side === 'foe' ? 'attack' : 'guard'} label={`${n} of ${side === 'foe' ? 'theirs' : 'yours'}`}><Sign name="hit" /><b>{n}</b></Chip>)}</span></span>;
  }
  return own.length > 1 ? own[own.length - 1].replace(/^./, (c) => c.toUpperCase()) : undefined;
}

/** A card that is played on one that lies in a graveyard: it was chosen out of the tray, and not off the table. */
const raises = (move: Move, { you, foe }: DuelBoard) => move.kind !== 'pick' && !!move.source && move.targets.length > 0 && move.targets.every((id) => you.grave.includes(id) || foe.grave.includes(id));

/** What the button says that gives the answer pointed out: the card itself is seen there. */
function pickWord(move: Move, board: DuelBoard): string {
  if (move.kind === 'answer') return { trap: 'Fire it', monster: 'Use it' }[board.cards[move.source!].kind as string] ?? 'Play it';
  if (raises(move, board)) return ASKS[/summon/i.test(board.cards[move.source!].text ?? '') ? 'summon' : 'take'][1];
  const what = move.kind === 'pick' ? board.asks?.what ?? '' : '', at = move.targets[0];
  if (what === 'hero' && (['you', 'foe'] as const).some((s) => board[s].monsters.includes(at) || board[s].backs.includes(at))) return ASKS.destroy[1];
  return ASKS[what]?.[1] ?? move.label;
}

/** "an attack of up to 1900 and a summon": what a face-down card has let go by, or null. */
function wentBy(card: Card): string | null {
  const said = passedBy(card).went.map(({ kind, sizes, most }) => `${MOMENTS[kind].words}${most ? ` of ${sizes.length > 1 ? 'up to ' : ''}${most}` : ''}`);
  return said.join(' and ') || null;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** What is known of a card that lies face-down, whoever's it is; and what you may do about one of theirs. */
function lying(card: Card, id: string, board: DuelBoard): string[] {
  const said: string[] = [], went = wentBy(card), { out } = passedBy(card), not = out.filter((k) => k !== 'neither').map((k) => MOMENTS[k]?.words ?? k);
  if (!card.hidden && !card.live && !card.idle) said.push('Works from the next turn on.');
  if (went) said.push(card.yours ? `They saw it let ${went} pass, and may guess what it answers: right, it is destroyed.` : `Let ${went} pass.`);
  if (not.length) said.push(`Does not answer ${not.join(' or ')}.`);
  if (out.includes('neither')) said.push('Answers an attack or a summon.');
  if (card.hidden && board.guess.at.includes(id)) said.push(board.guess.done ? 'You have made your Guess for this turn.' : `${board.active === 'you' ? 'Guess' : 'On your turn you may guess'} what it answers: right, it is destroyed; wrong, you lose ${board.guess.cost}.`);
  // lead, 2026-12-24 (polish-13): these words.
  else if (card.hidden) said.push(`You may guess this card once you have attacked or summoned and it stayed down. Right: it is destroyed. Wrong: you lose ${board.guess.cost}.`);
  return said;
}

/** What a monster on the field can do now, and what holds it. */
function standing(card: Card, side: Side, board: DuelBoard): string[] {
  const said: string[] = [];
  if (card.stands === 'atk' && card.ready) said.push('Can still attack this turn.');
  if (card.frozen && side !== board.active) said.push('Frozen until the end of its next turn.');
  else if (card.stands === 'atk' && card.why_not && !card.idle) said.push(`${card.why_not}.`);
  if (card.home) said.push(`Goes back to ${card.home === 'you' ? 'your' : 'their'} side at the end of the turn.`);
  return said;
}

function about(card: Card, id: string, board: DuelBoard) {
  const side = SIDES.find((s) => board[s].monsters.includes(id)), set = card.down && !side, gone = card.kind === 'monster' && card.up; // swallowed: nothing printed on it counts now
  const said = [...(side ? standing(card, side, board) : []), card.says ?? card.told ?? card.text ?? ''];
  const costs = board.you.hand.includes(id) ? ['play', 'summon', ...(card.kind === 'trap' ? ['set'] : [])].find((kind) => board.ends_battle?.some((m) => m.startsWith(`${kind}:${id}:`))) : undefined;
  if (costs) said.push(endsWords(costs));
  if (card.hidden && card.kind === 'monster') said.push('Attacked, it turns face-up.');
  if (set) said.push(...lying(card, id, board));
  if (side && card.charge) said.push('Its charge is still there to give up.');
  else if (card.charge) said.push(`${card.charge === 1 ? '1 charge' : `${card.charge} charges`} so far.`);
  if (card.count) {
    const its = board.you.backs.includes(id) ? 'their' : 'your', now = (its === 'your') === (board.active === 'you');
    said.push(`Stays for ${card.count} more of ${its} turns${now ? ', with this one' : ''}.`);
  }
  const [atk, def] = card.printed ?? [], now = card.atk !== atk || card.def !== def;
  return {
    glance: card.hidden || card.kind === 'monster', // a back never needs to be read; a monster you know already goes on standing there
    text: said.filter(Boolean).join('\n'),
    announced: card.told ?? card.text ?? '', // whether it has been read goes by what is printed on it, and not by how it stands now
    line: [gone ? '' : lineOf(card), card.hidden || card.kind !== 'monster' || !card.stands ? '' : `ATK ${card.atk} DEF ${card.def}${card.printed && now ? ` (printed ${atk} / ${def})` : ''}`, card.answers?.length ? `Answers ${wordsOf(card.answers)}` : ''].filter(Boolean).join('\n'),
    terms: gone ? [] : [card.frozen ? 'Frozen' : '', card.sub === 'flip' ? 'Flip' : '', card.sub === 'token' ? 'Token' : '', card.tributes && !card.own_way && !card.stands && !/Tribute Summoned/.test(card.text ?? '') ? 'Tribute' : '', { quick: 'Quick', continuous: 'Continuous', equip: 'Equip', counter: 'Counter', field: 'Field' }[card.sub] ?? ''].filter(Boolean),
    wiki: card.hidden ? undefined : `card-src-cards-yugioh-core-cards-${slug(card.name)}`,
  };
}

const PICKED: Record<string, string> = {
  discard: 'throws away _', limit: 'throws away _', take: 'takes _', summon: 'summons _', destroy: 'destroys _', banish: 'banishes _', 'send back': 'sends back _', 'turn down': 'turns _ face-down',
  tribute: 'gives up _', lay: 'lays _ face-down', grow: 'lets _ grow',
};
/** What becomes of the card that was picked, by what it was picked for. */
function picked(step: Step<DuelBoard>, before: DuelBoard, name: (id: string | null) => string): string {
  const what = (before.asks?.what ?? '').replace(/ \d+$/, ''), its = step.targets.map(name);
  if (what === 'steal') return `takes ${step.label.replace(/^./, (c) => c.toLowerCase()).replace('their', step.by === 'you' ? 'their' : 'your')}`;
  const [, verb, rest] = /^(Pay|Let|Take|Leave)( .+)$/.exec(step.label) ?? [];
  if (verb && (what === 'pay' || what === 'take back')) return `${verb.toLowerCase()}s${rest}`;
  if (!its.length) return 'chooses none';
  if (what === 'banish both') return `banishes ${[before.asks!.card, ...step.targets].map((id) => name(id ?? null)).join(' and ')}`;
  const lay = SIDES.some((s) => before[s].monsters.includes(step.targets[0]) || before[s].backs.includes(step.targets[0]));
  return (PICKED[what === 'hero' ? (lay ? 'destroy' : 'take') : what] ?? 'chooses _').replace('_', () => its.join(' and '));
}

function tell(step: Step<DuelBoard>, before: DuelBoard): string {
  const name = (id: string | null | undefined) => {
    const c = id ? step.board.cards[id] ?? before.cards[id] : undefined, was = id ? before.cards[id] : undefined;
    return !c ? 'a card' : c.hidden || (was?.hidden && step.kind !== 'answer' && id !== step.source) ? (c.kind === 'monster' ? 'a face-down monster' : 'a face-down card') : c.name;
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
    case 'pick': case 'alone': return picked(step, before, name); // alone: the same came of every answer, and the table gave one
    case 'guess': {
      const { said, right } = (step.beats.find((b) => (b as { what?: string }).what === 'guess') ?? {}) as { said?: string; right?: boolean };
      return `guesses that a face-down card answers ${said === 'neither' ? 'neither an attack nor a summon' : MOMENTS[said ?? '']?.words ?? 'something'}: ${right ? 'right' : 'wrong'}`;
    }
    case 'end': return 'ends the turn';
    default: return step.label;
  }
}

/** A card of theirs that is there to be read. Not one that is only laid face-down, and not one you have had in your own hand. */
function reads({ source, board }: Pick<Step<DuelBoard>, 'source' | 'board'>): boolean {
  const card = source ? board.cards[source] : undefined;
  return !card || (!card.hidden && !Object.entries(board.cards).some(([id, c]) => id !== source && c.yours && !c.hidden && c.name === card.name));
}

export default defineGame<DuelBoard>({
  id: 'yugioh',
  name: 'Yu-Gi-Oh!',
  line: 'Attack them down to 0 life points. A card they laid face down may destroy your attacker.',
  theme: {
    '--t-ground': '#1c2140', '--t-ink': '#f4efe2', '--t-panel': '#f7f1e3', '--t-panel-ink': '#1c2140', '--t-accent': '#1f3585', '--t-accent-ink': '#fff8e8',
    '--t-can': '#e0b04a', '--t-aim': '#b8202f', '--t-good': '#1c7a5e', '--t-bad': '#a81f33', '--t-radius': '3px', '--t-line': 'rgb(244 239 226 / .16)',
    '--t-display': "Optima, Candara, 'Gill Sans', Lato, 'Noto Sans', sans-serif", '--t-font': "Optima, Candara, 'Gill Sans', Lato, 'Noto Sans', sans-serif",
  },
  drifts: 'heavy', // slabs of stone
  Board: Table,
  dealsItself: true,
  opening: TOSSED,
  readies: ({ decks }) => SIDES.forEach((side) => void relief(decks[side].id)),
  Face,
  Picture: Mural,
  DeckFace: DeckStone,
  signs: withSigns,
  uses: withAnswers,
  terms,
  plain: ['Guess'], // the card that may be guessed at says it itself; touched there, it says the rest
  about,
  intro: [{ ...PAGES[0], picture: <AnswerScreen /> }, { ...PAGES[1], picture: <StrengthScreen /> }],
  Intro: Opening,
  lesson,
  wiki: true,
  strikes: ({ kind, source }, { you }) => kind === 'attack' || (kind === 'no' && !!source && you.monsters.includes(source)), // of one that can do nothing the server says it once (`why_not` in port.py)
  tell,
  beat,
  leaves,
  callsFirst: true,
  goesOn: (step, last) => (last.by !== 'you' ? undefined : step.by === 'foe' && step.kind === 'pass' && step.beats.length ? 'yours' : letGo(step) || undefined),
  reads,
  modeName,
  pickWord,
  fires: (move, board) => raises(move, board) || undefined,
  // The pointer has shown what stands up there, and which card is meant where one is asked for (critic 14h, 2026-12-25); Undo takes either back.
  atOnce: (move, _board, touch) => !touch && !move.chance && (move.kind === 'flip' || (move.kind === 'pick' && move.targets.length === 1)),
  firstAtOnce: true, // who is given up for Metamorphosis was only pointed at by a finger, and "Put back" was all there was to press (a new player, 29 December 2026)
  again: (id, board, touch) => touch && !!board.cards[id]?.down && board.you.monsters.includes(id), // it turns up, by the button on it or by being touched again
  sole: (move) => (move.kind === 'summon' || move.kind === 'set') && move.targets.length > 0, // lead, 2026-12-24 (polish-14): the king takes the only one there is to give
  ends: (steps) => {
    cutAhead(steps);
    return ends(steps);
  },
  heavy,
  Story,
  Ending,
  emptyDeck: 'Whoever must draw from an empty deck loses.',
  turnName: (board) => (board.active === 'you' ? `Your turn ${board.own_turn}` : `Their turn ${board.own_turn}`),
  yourMove: (board) => (board.asks ? undefined : board.active === 'you' ? '' : (board.moment?.asked === 'you' && said(board.moment, board).replace(/^./, (c) => c.toUpperCase())) || 'Your answer'), // `turnName` says it, right beside this
  banner: (board) => (board.active === 'you' ? 'Your turn' : null),
  TurnSign,
  endWord: (move) => (move.kind === 'pass' ? 'Let it happen' : move.kind === 'end' ? 'End turn' : move.label),
  endMove: (moves) => moves.find((m) => m.kind === 'end' || m.kind === 'pass'),
  cause: (over, _last, _page, whose) => {
    const lost = whose(over.won ? 'foe' : 'you');
    return over.cause.includes('draw') ? `${lost} deck ran out` : over.cause.includes('life') ? `${lost} life is gone` : over.cause;
  },
  saysGone: (step, name) => Object.values(step.board.cards).some((c) => c.name === name && c.kind !== 'monster'), // it was played and has done its work
  dies: (from, to, card) => /monsters|backs|field/.test(from) && (to === null ? card.sub === 'token' : /grave|banished/.test(to)), // any other that is nowhere went to a hand or a deck
});
