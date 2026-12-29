/** Kindling: small paper creatures on a table at night. What each may become stands as a shadow on the wall, and you feed it light. */
import { defineGame } from '../../module';
import { beat, stays } from './beat';
import { DeckFace, DoorPicture } from './Door';
import { Ending } from './Ending';
import { sealsOf } from './Halves';
import lesson from './lesson.json';
import { Lights, Shadows } from './Screens';
import { signs } from './signs';
import { Slip } from './Slip';
import { Story } from './Story';
import { KinTable } from './Table';
import type { Move } from '../../types';
import type { KinBoard } from './types';
import { TurnSign } from './Tools';
import { modeName } from './Ways';
import { TERMS, about, tell } from './words';
import './kindling.css';
import './read.css';
import './lesson.css';

export default defineGame<KinBoard>({
  id: 'kindling',
  name: 'Kindling',
  line: 'Each turn you feed a card to a creature, so that it grows, and then you attack. Put out all their candles to win.',
  theme: {
    '--t-ground': '#4b615d', '--t-ink': '#f3ead3', '--t-panel': '#fbf3df', '--t-panel-ink': '#2b2f4a', '--t-accent': '#a8363c', '--t-accent-ink': '#fff6e2',
    '--t-good': '#2f7d4a', '--t-bad': '#a92a3b', '--t-can': '#fff0b8', '--t-turn': '#ffb42a', '--t-aim': '#b8323f', '--t-radius': '8px',
    '--t-display': "'Young Serif', Georgia, serif", '--t-font': "'Alegreya', Georgia, serif",
  },
  fonts: 'https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,500;0,700;1,500&family=Young+Serif&display=swap',
  drifts: 'blown', // a slip of paper over a fire
  Board: KinTable,
  Face: Slip,
  Picture: DoorPicture,
  DeckFace,
  intro: [
    { title: 'Feed a creature each turn', text: 'Once a turn you burn a card from your hand at a creature, and its light stays there. When all the cups in a shadow are full, the creature can grow into it.', picture: <Shadows /> },
    { title: 'Put out their six candles', text: 'Your creature in front attacks theirs. When a creature falls, its side loses one, two or three candles: the larger it was, the more. It leaves a ghost, which either side can feed to a creature. Whoever has no candle left loses.', picture: <Lights /> },
  ],
  lesson,
  terms: TERMS,
  // What it lacks to grow stands on the wall: it was said first to whoever asked why it cannot attack (2026-12-27).
  refusal: (own) => {
    const those = own.some((m) => m.kind !== 'grow') ? own.filter((m) => m.kind !== 'grow') : own, whys = new Set(those.map((m) => m.why_not!));
    return whys.size === 1 ? [...whys][0] : [...new Set(those.map((m) => `${m.label}: ${m.why_not}`))].join('\n');
  },
  signs,
  emptyDeck: 'A turn that begins with an empty deck puts out one of that side’s candles.',
  wiki: true,
  // A phone's strip has room for whose turn it is; the rest stands in the question.
  whose: (board) => board.turn_of ?? (board.whose === 'over' ? null : board.whose),
  banner: (board) => (board.turn_of === 'foe' || board.deciding === 'open' || board.no_attack_yet ? null : 'Your turn'), // whoever begins is asked who stands in front, and needs no third word for it
  says: (_, where) => (where === 'hand' ? ['name'] : []),
  plain: ['feed', 'grow', 'candle', 'burns', 'light', 'lights', 'step back', 'steps back'], // what the first pages are about; and whoever burns another says all of it
  about,
  beat,
  leaves: stays,
  lands: () => 0, // 'hurt' begins with the contact: what draws back before it is the 'blow' (Fx.tsx)
  ends: () => 950, // whoever lost falls first (kindling.css: a match ends)
  tell,
  Story,
  Ending,
  TurnSign,
  reads: (step) => step.kind !== 'feed', // it burns, and what it says does not matter
  modeName,
  // Whoever stands in front is the front: one of the bench that is let go anywhere on it changes places with it.
  leads: (spot, spots, board) => (spot === `thing:${board.you.front}` && spots.has('place:front') ? 'place:front' : null),
  // Whoever a blow strikes takes it, also on the bench: the second one Forked Lightning hits, and each that Downpour falls on. It is the same move.
  // And who can go to the front by a power of its own does so for nothing: that is what bringing it there means, and not to step there for the lights of the other.
  // A charm that brings something to one of yours is let go on that one as well, and then asks what: The Wake, let go on who should eat the ghost, said only
  // "Choose what it goes for, or put it back" (a new player, 2026-12-28).
  moves: (all, board) => all.filter((m) => m.kind !== 'step' || !all.some((p) => p.kind === 'power' && p.source === m.source && p.placement === 'front')).flatMap((m) => {
    const mine = (id: string) => id === board.you.front || board.you.bench.includes(id), [first, ...others] = m.targets;
    // On the body of one of yours a card is food; what it does to that one has a place of its own, the seal over its head (`Seal` in Halves.tsx).
    // Bad Bargain, let go on Moonwing to feed it, felled it, and that lost the match (2026-12-29). Jaws that swallow one's own are no slip away either:
    // Mirewyrm, pulled onto the one in front, changes places with it.
    const sealed = (id: string, rest: string[]): Move => ({ ...m, placement: `on_${id}`, targets: rest });
    // And a card that is food for this one and does something to this one, let go on its body, is neither: two seals ask which is meant (`Both`), and that is the next answer.
    if (m.kind === 'feed' && m.why_not === null && all.some((p) => p.source === m.source && sealsOf(p, board).some((id) => m.placement === `mouth_${id}`))) return [{ ...m, targets: [m.placement!.replace('mouth_', 'feed_')] }];
    // Where nobody may feed any more this turn nothing is left to ask, and it is played: Hold Fast, let go on her after the feeding, was told "You have fed this turn" (a new
    // player, twice in two matches, 2026-12-29; decided by the coordinator). But not what fells her: whoever has forgotten that he has fed would lose her by it (Bad Bargain on Moonwing).
    const fells = !!board.cards[m.source ?? '']?.fells_own, eats = (id: string) => all.some((f) => f.kind === 'feed' && f.why_not === null && f.source === m.source && f.placement === `mouth_${id}`);
    const asked = sealsOf(m, board).filter((id) => eats(id) || !fells)
      .map((id): Move => ({ ...m, placement: `mouth_${id}`, targets: [...(eats(id) ? [`play_${id}`] : []), ...m.targets.filter((t) => t !== id)] }));
    if (m.kind === 'power' && first && mine(first) && board.cards[m.source ?? '']?.swallows) return [sealed(first, others)];
    if (m.kind === 'play') return [...asked, ...(first && mine(first) ? [sealed(first, others)] : others.length === 1 && mine(others[0]) ? [m, sealed(others[0], [first])] : [m])];
    if (m.kind !== 'attack' || m.why_not !== null || m.placement !== null) return [m];
    return [m, ...[...m.targets.slice(1), ...(board.cards[m.source ?? '']?.attacks?.[m.modes[0] ?? 0]?.also ?? [])].filter((id) => board.foe.bench.includes(id)).map((id) => ({ ...m, targets: [id] }))];
  }),
  sole: () => true, // with one creature there to be lit, Lamplighter lights that one: it was a pull and two taps (2026-12-24)
  pickWord: (m) => (/^(open|promote)$/.test(m.kind) ? 'To the front' : m.kind === 'attack' ? 'Attack' : m.label),
  endsToo: (m) => m.kind === 'attack',
  // Moonwing's blow asks one thing more, and the bell went on saying only "Put back" (a new player, 2026-12-29).
  wants: (held, { you }) => (held === you.front ? 'Who comes?' : undefined),
  dies: (from, to, card) => /front|bench/.test(from) && (to === null ? card.form !== 'jack' : /ghosts$/.test(to)), // Jack of Knives goes back to their hand by himself, and leaves a ghost when he falls
});
