/** What a Magic game gives the frame besides its board (`module.ts`): the main button, how a step reads, what counts as dead. */
import type { Beat, Move, Step } from '../types';
import type { GameModule } from '../module';
import { withSigns } from './mana';
import { TERMS, throwsSign } from './signs';
import { can, eitherFirst } from '../kit/acting';
import { heavyOf } from '../kit/carry';
import { still } from '../kit/motion';
import { between, lays } from './lay';
import { asking, heldSays, keepsSays, wornSays } from './says';
import { has, isRoom, type MagicBoard } from './shape';
import { clockOf } from './clock';
import { blowOf } from './strikes';
import { dies, fallen, fightSaid, goneOf } from './tells';

const first = (moves: Move[], kind: string) => moves.find((m) => m.kind === kind);

/** Of a "you may" that only gives ("Draw a card?"), the yes and the no. What has to be paid for ("Pay 3?") is asked in words. */
export function giftOf(moves: readonly Move[]): { yes: Move; no: Move } | null {
  const yes = moves.find((m) => m.id === '["pick",true]'), no = moves.find((m) => m.id === '["pick",false]');
  return yes && no && !/(^|: )pay /i.test(yes.label) ? { yes, no } : null;
}

/** Done with choosing, take what is given, go on with what is laid out, let things happen, or end the turn. */
const endMove = (moves: Move[]): Move | undefined => first(moves, 'keep') ?? giftOf(moves)?.yes ?? first(moves, 'done') ?? first(moves, 'attack') ?? first(moves, 'block') ?? first(moves, 'pass') ?? first(moves, 'end');

/** Creatures that have been sent forward go with "Attack": "To combat" beside it would be a second word for the same (a player, 2026-12-28). It stays on the page unseen, since a move without a button there is asked for in words. */
export const unsaid = (move: Move, main: Move | undefined): boolean => move.kind === 'combat' && main?.kind === 'attack' && main.attackers.length > 0;

const cap = (words: string): string => words[0].toUpperCase() + words.slice(1);

const KEEPS = /^Keep .* on top$/;
function endWord(move: Move): string {
  if (move.kind === 'choose') return cap(move.label.split(': ').pop()!.split(' ')[0]); // "Ninja of the Deep Hours: draw a card"
  if (move.kind === 'done' && KEEPS.test(move.label)) return /^Keep (both|all \d+)/.exec(move.label)?.[0] ?? 'Keep it'; // "Keep Marang River Regent on top" is wider than its button
  if (move.kind === 'done') return /^Done/.test(move.label) || move.why_not ? 'Done' : move.label;
  if (move.kind === 'attack') return move.attackers.length ? `Attack with ${move.attackers.length}` : 'No attack';
  if (move.kind === 'block') return move.blocks.length ? 'Block' : 'No blocks';
  return move.kind === 'end' ? 'End turn' : /^Let .* happen$/.test(move.label) ? 'Let it happen' : /^No answer/.test(move.label) ? 'No answer' : /^Let their turn end/.test(move.label) ? 'Let it end' : /^Go on/.test(move.label) ? 'Go on' : /^On to the damage/.test(move.label) ? 'Damage' : move.label;
}

/** What a player does with their own things before it comes to anything, and waving on what comes. */
const NO_NEWS = ['pass', 'mark', 'stop', 'hold', 'send', 'home', 'send_all', 'guard', 'unguard', 'first', 'mana', 'combat', 'part'];

const VERBS: [RegExp, string][] = [
  [/^Cast /, 'casts '], [/^Play /, 'plays '], [/^Attack with /, 'attacks with '], [/^Attack: /, 'attacks with '], [/^Keep this hand/, 'keeps the hand'],
  [/^(Mulligan: |Draw a new hand).*/, 'takes a new hand'], [/^No blocks/, 'does not block'], [/^No attack/, 'does not attack'], [/^End turn/, 'ends the turn'],
  [/^Flash back /, 'casts from the graveyard '], [/^(.+): Pay (.+)$/i, 'pays $2 for $1'], [/^(.+): Discard (.+)$/i, 'discards $2 for $1'], [/^(.+): Don't (pay|discard)$/, 'does not $2 for $1'], [/^(.+): Tapped$/, 'lays $1 tapped'], [/^Choose /, 'chooses '], [/^Use /, 'uses '], [/^Cycle /, 'cycles '],
  [/^Keep /, 'keeps '], [/^Put /, 'puts '], [/^Take /, 'takes '], [/^Tap /, 'taps '], [/^Exile /, 'exiles '], [/^Return /, 'returns '], [/^Discard /, 'discards '],
];

/** A step from its verb on. The server's words are the reader's ("Cast Doom Blade → their Goblin"); where the other side
 * does it, "their Goblin" is the doer's own. */
export function tell(step: Pick<Step<MagicBoard>, 'label' | 'by' | 'kind'> & Partial<Step<MagicBoard>>, before?: MagicBoard): string {
  if (NO_NEWS.includes(step.kind)) return '';
  if (step.kind === 'damage') return `· ${fightSaid(step)}`;
  // Who dies of it, or goes into exile, unless its own words say that, or it was given up for what it does.
  const gone = before && step.board ? fallen(before, step.board).filter((id) => id !== step.source && !step.label.includes(`${before.cards[id].name} exiled`)) : [];
  const nothing = step.kind === 'resolve' && /'s ability happens$/.test(step.label);
  if (nothing && !gone.length) return '';
  const foe = step.by === 'foe', label = gone.length ? step.label.replace(/ happens$/, '') : step.label;
  const what = (step.kind === 'act' ? `${/: Cycle$/.test(label) ? 'Cycle' /* it is not cast, and its text does not happen */ : 'Use'} ${label.split(': ')[0]}${/ → .*$/.exec(label)?.[0] ?? ''}` : label).replace(/ → (.*)$/, (_, at: string) => ` on ${foe ? at.replace(/\btheir\b/g, 'their own').replace(/\bthem\b/g, 'themselves') : at.replace(/\byou\b/g, 'yourself')}`);
  const said = gone.length ? `${what}${step.kind === 'turn' ? '. ' : step.kind === 'resolve' && !what.includes(': ') ? ': ' : ', '}${goneOf(gone, before!, step.board!)}` : what;
  const verb = VERBS.find(([from]) => from.test(said));
  return verb ? said.replace(verb[0], verb[1]) : `· ${said}`;
}

/** Where in their turn you are asked. */
const MOMENTS: Readonly<Record<string, string>> = { upkeep: 'Their upkeep', draw: 'Their draw step', main1: 'Their first main', begin: 'Before they attack', attackers: 'They attack', blockers: 'Blocks are made', damage: 'After the blows', end_combat: 'After the fight', main2: 'Their second main', end: 'Their end step', cleanup: 'Their end step' };

/** And in your own, beside your main phases: what you do now comes before that, or after it. */
const OWN: Readonly<Record<string, string>> = { upkeep: 'Your upkeep', draw: 'Your draw step', begin: 'Before your attack', attackers: 'Before they block', blockers: 'Before the blows', damage: 'After the blows', end_combat: 'After the fight', end: 'Your end step', cleanup: 'Your end step' };

/** Before the first turn the hands are drawn, kept, and paid for with cards that go to the bottom. */
export const begun = (board: MagicBoard): boolean => board.turn > 0 && board.step !== 'mulligan';

/** What ended it, as either core says it. */
const LOST: Readonly<Record<string, string>> = { life: 'life ran out', 'Out of life': 'life ran out', 'empty library': 'library ran out', 'Out of cards': 'library ran out' };

/** What a land says of its mana and of how it comes in: nobody has to stop for that when the other side lays one. */
const ONLY_MANA = /^$|^\{T\}: Add [^.]*\.( Activate only if [^.]*\.)?$|enters tapped|^When this land enters, surveil 1\.$/;

/** What nobody has played comes from where it was: a card out of its pile, a token out of who made it, and one that nobody has seen until now off its library. */
export function outOf(id: string, step: Pick<Step<MagicBoard>, 'source'>, before: MagicBoard, now: MagicBoard): string | null {
  const card = now.cards[id];
  if (!card || has(card, 'Land')) return null; // a land is a window, and opens
  for (const who of ['you', 'foe'] as const) for (const pile of ['graveyard', 'exile'] as const) if (before[who][pile].includes(id)) return `zone:${who}.${pile}`;
  const by = now.stack.find((it) => it.card === id)?.by ?? (now.you.creatures.includes(id) || now.you.others.includes(id) ? 'you' : 'foe');
  if (card.token) return step.source && step.source !== id ? `thing:${step.source}` : null;
  return id in before.cards || now[by].hand_size < before[by].hand_size ? null : `zone:${by}.library`;
}

/** What a spell says that does harm to whomever it is aimed at. What only comes back ("exile target creature you control, then return it") does not, nor
 * what a creature of mine does to one of theirs. Read against every aimed card of the eight decks and the cube (2026-12-24). */
const HURTS = new RegExp([
  /\bdeals? (\d+|X|that much|twice)\b[^.]*\bdamage/, /\bdeals? damage equal to[^.]* to (any target|target (?![^.]*you don.t control))/, /\bdestroy target/, /\bgets? -(\d|X)/,
  /\bexile target (?!card)(?!.*\breturns?\b)/, /\bdoesn.t untap\b/, /\b(put|return) target (?!card|creature card)[^.]*\bowner's (library|hand)/, /\bgain control of target/,
].map((r) => r.source).join('|'), 'i');

/** A room of which both halves can be paid for now, let go on the table, asks which: one lies as large as the other on the card (a player of 28 December had the
 * cheap one and had not been asked). With one that can be paid for it is cast at once. */
const eitherDoor = (all: Move[]): Move[] => all.map((m) => (m.kind === 'cast' && m.placement === 'use:door' && can(m) && all.some((o) => o.kind === 'cast' && o.source === m.source && !o.placement && can(o)) ? { ...m, placement: null } : m));

/** A word that a text only mentions is explained, but for this one: "another creature or planeswalker" had four lines about what a planeswalker is, with none on the table (2026-12-29). A card that is one says so (`about`). */
const { Planeswalker: _, ...SPOKEN } = TERMS;

export const magic: Pick<GameModule<MagicBoard>, 'spoken' | 'partly' | 'asksFirst' | 'moves' | 'lays' | 'between' | 'terms' | 'signs' | 'says' | 'about' | 'beat' | 'tell' | 'turnName' | 'yourMove' | 'banner' | 'endMove' | 'endWord' | 'endSign' | 'endSays' | 'pickWord' | 'atOnce' | 'firstAtOnce' | 'question' | 'asking' | 'modeName' | 'modeGroup' | 'dies' | 'saysGone' | 'cause' | 'ends' | 'lands' | 'goesOn' | 'reads' | 'heavy' | 'heads'> = {
  moves: (all) => eitherFirst(eitherDoor(all)),
  lays,
  between,
  heads: (zone, { stack }) => {
    const [at, of] = zone.split('.');
    if (of === 'top') return at === 'you' ? 'Your library' : 'Their library';
    return at !== 'stack' ? undefined : stack[Number(of)]?.by === 'you' ? 'Yours' : 'Theirs'; // a spell on its way is still whose it is
  },
  terms: TERMS,
  spoken: SPOKEN,
  partly: true, // Electrolyze, Burst Lightning and Banefire were held over their target and foretold nothing, where every other spell shows all of it (2026-12-29)
  signs: withSigns,
  says: (card, where) => (where === 'table' || card.token ? [] : isRoom(card) ? ['name', 'line'] : ['name', 'line', 'text']), // held up it is the printed card, wide enough to be read
  about: (card, id, board) => {
    const text = card.text.replace(/ ?\([^)]*\)/g, '').replace(/\n\/\/\n/g, '\n' /* between two doors */).trim(), leaves = card.warped ? 'It leaves when this turn ends, and may be cast again later from exile.' : undefined;
    const tapped = card.tapped && !card.keywords?.includes('stays tapped') ? 'Tapped: it cannot be used. It stands up again when its side’s next turn begins.' : undefined;
    const land = has(card, 'Land');
    const far = !!board?.foe.hand.includes(id) && !!card.cost; // a card of their hand that lies open shows its painting only: what it costs and how strong it is stands over its words
    return { text: far ? `${card.cost}${card.power === undefined ? '' : `  ${card.power}/${card.toughness}`}\n${text}` : text, now: [card.free && 'You may play it for nothing, until this turn ends.', leaves, tapped, wornSays(id, board), heldSays(card), keepsSays(card, board)].filter(Boolean).join('\n') || undefined, announced: land && text.split('\n').every((line) => ONLY_MANA.test(line)) ? null : leaves ? `${text}\n${leaves}` : /^Cascade$/.test(text) ? `${text}. ${TERMS[text]}` /* a large empty sheet with one word on it (2026-12-29) */ : far ? text : undefined, line: card.line, glance: !text && land, terms: Object.keys(TERMS).filter((t) => (card.keywords?.includes(t.toLowerCase()) && !(card.lent && t === 'Goes back')) || (t === 'Planeswalker' && has(card, t))) };
  },
  beat: blowOf,
  lands: (of, has) => (of.kind === 'blow' ? clockOf(has, of as Beat).lands : null),
  // Who has been read goes to its place, or goes off, at once; and so does what it does as it comes.
  // What was read, and whom it has just been aimed at: that happens now.
  goesOn: (step, last) => step.kind === 'part' || (/^(resolve|trigger)$/.test(step.kind) && ((step.source !== null && step.source === last.source) || (last.kind === 'choose' && last.by === step.by && last.targets.some((t) => step.targets.includes(t))))) || undefined,
  reads: (step) => (step.kind === 'land' ? 'little' : true),
  heavy: (card, id, board) => (board.stack.some((i) => i.id === id) ? 0.1 : heavyOf(card)), // a spell is put down lightly, a creature when it stands
  ends: () => (still() ? 1300 : 2300), // what the loser had falls first
  tell,
  turnName: (board) => (begun(board) ? `Turn ${Math.ceil(board.turn / 2)}` : 'The first hand'),
  yourMove: (board) => {
    const kind = board.ask?.kind, next = board.stack[0];
    if (kind === 'mulligan') return 'Keep this hand?';
    if (!begun(board)) return 'What goes to the bottom?'; // of a hand drawn anew
    if (kind === 'block') return 'They attack';
    if (kind === 'respond' && next?.by === 'foe') return `Theirs: ${next.name}${next.kind === 'spell' && next.x !== null ? `, X = ${next.x}` : ''}. Your answer?`;
    return (kind === 'respond' && (board.active === 'foe' ? MOMENTS[board.step] : !next && OWN[board.step])) || undefined;
  },
  banner: (board) => (board.ask?.kind === 'block' ? 'They attack' : board.active === 'foe' || !begun(board) ? null : 'Your turn'),
  endMove,
  endWord,
  endSign: (move, { you }) => (move.kind === 'end' && you.throws ? throwsSign(you.throws) : null),
  endSays: (move, { combat, you, cards }) => (move.kind === 'end' && you.throws ? `A hand holds seven cards at the end of your turn${you.hand.some((id) => cards[id]?.prize) ? ', and the one you won beside them' : ''}: you discard ${you.throws}.` : move.kind === 'choose' || KEEPS.test(move.label) ? `${move.label}.` : endWord(move) === 'Go on' ? `You do nothing now, and the ${combat ? 'fight' : 'turn'} goes on.` : undefined),
  pickWord: (move) => ({ cast: 'Cast it', act: 'Use it', guard: 'Block' }[move.kind] ?? 'This one'),
  // One target on the table, or who crews: Undo takes it back, unless a card is turned up or it is their turn. A finger sees first what comes of it. Only who crews needs no look, on either side's turn.
  atOnce: (move, { active, ask, you, foe }, touch) => !move.chance && ask?.most === 1 && (/^Crew\b/.test(ask.prompt) || (active === 'you' && !touch))
    && [you, foe].some((s) => [s.id, ...s.creatures, ...s.others, ...s.lands].includes(move.targets[0])),
  asksFirst: ({ kind, source, targets: [at], modes }, { you, cards }) => {
    const card = cards[source ?? ''];
    return kind === 'cast' && [you.id, ...you.creatures, ...you.others, ...you.lands].includes(at) && HURTS.test(modes.map((m) => card?.modes?.[m]).filter(Boolean).join('. ') || (card?.text ?? ''))
      && (at === you.id ? 'That is you. Press it if you mean it' : 'It is yours. Press it if you mean it');
  },
  firstAtOnce: true, // 2026-12-28: an arrow to the first target of Electrolyze, and nothing said that it wanted a second touch
  question: ({ ask, cards }) => (ask?.prompt ? withSigns(asking(ask.prompt, cards[ask.source ?? '']?.text)) : undefined),
  asking: (board, on) => ([board.you.creatures, board.you.others, board.you.lands].flat().includes(on) ? null : board.ask?.source ?? null), // your own ground is where it goes: whoever stands there is not meant
  modeName: (move, board) => {
    const card = board.cards[move.source ?? ''], mode = move.modes.map((m) => card?.modes?.[m]).filter(Boolean).join(' ') || undefined;
    if (move.kind === 'mana' && move.placement) return `Tap for {${move.placement}}`;
    return mode ?? (move.x !== null ? undefined /* its number */ : card && move.label.startsWith(`${card.name}: `) ? move.label.slice(card.name.length + 2) : move.label);
  },
  modeGroup: (move) => (move.x === null || move.modes.length ? undefined : move.label.includes('tapping a creature') ? 'Tapping a creature, X =' : 'X ='),
  cause: ({ won, cause }, _last, _page, whose) => (won === null ? 'Both fell at once' : `${whose(won ? 'foe' : 'you')} ${LOST[cause] ?? cause}`),
  dies,
  saysGone: () => true, // `tell` says who dies, and of a blow `blowOf`
};
