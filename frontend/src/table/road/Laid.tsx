/**
 * The cards of the road, laid out as a board of the frame: they are read, taken up, pulled and put back like those of any match
 * (`play.tsx`), with moves that this page makes up itself and that spend nothing. No server is asked for them, and no game's own hooks.
 */
import { useMemo, type ReactNode } from 'react';
import { Here } from '../here';
import { PACES, readPace } from '../memory';
import type { FaceProps, GameModule } from '../module';
import { PlayProvider } from '../play';
import { Inspect } from '../kit/Inspect';
import { Held, Notes } from '../kit/Over';
import type { Board, Move, Step } from '../types';
import type { Table } from '../useTable';
import type { Road } from './api';

/** The game as the road needs it: its faces and its words, drawn where there is no match. */
export function onRoad({ id, name, line, theme, Board, Face, intro, says, terms, spoken, plain, about, signs, uses, wiki, RoadDeck }: GameModule): GameModule {
  const Bare = (props: FaceProps) => <Here.Provider value={null}><Face {...props} /></Here.Provider>;
  return {
    id, name, line, theme, Board, Face: Bare, intro, says, terms, spoken, plain, signs, uses, wiki, RoadDeck, lightly: true,
    about: about && ((card, of) => about(card, of, undefined as unknown as Board)),
    endMove: (moves) => moves.find((m) => m.kind === 'on'), endWord: (move) => move.label,
  };
}

export const moveOf = (id: string, more: Partial<Move>): Move => ({
  id, label: '', kind: 'lay', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});

const nothing = () => {};
const NO_MOVES: Move[] = [];

export function Laid({ road, game, cards, moves = NO_MOVES, act, undo, strip, children }: {
  road: Road; game: GameModule; cards: Board['cards'];
  moves?: Move[];
  /** Does it, and says why not where it cannot. */
  act?: (move: Move) => Promise<string | null>;
  undo?: () => void;
  strip: ReactNode; children: ReactNode;
}) {
  const board = useMemo<Board>(() => ({ turn: 0, active: 'you', you: {}, foe: {}, cards }), [cards, moves]); // eslint-disable-line react-hooks/exhaustive-deps -- a new one puts down what was held
  const table = useMemo<Table>(() => {
    const step: Step = { n: 0, by: null, kind: 'deal', label: '', source: null, targets: [], placement: null, board, beats: [], undoes: null };
    const you = road.decks[road.deck], can = { can: !!undo, why: undo ? null : 'Nothing to undo' };
    return {
      page: { id: road.id, game: road.game, level: road.level ?? 'regular', decks: { you, foe: you }, last: 0, turn: 'you', ask: null, moves, undo: can, over: null, watch: false, moving: 'you', guest: null },
      steps: [step], step, board, coming: null, beats: [], beat: null, beatMs: 0, standsMs: 0, pace: PACES[readPace()], rests: () => 0, shows: null, upMs: 0, keep: nothing,
      watching: false, thinking: false, answers: false, amid: false, open: moves, yours: true, busy: false, lookingBack: false, ask: null, moves, over: null, ended: null,
      act: async (move) => (typeof move === 'string' ? null : act?.(move) ?? null), line: async () => null, look: async () => ({ ok: false, reason: 'late' }),
      undo: { ...can, take: async () => { undo?.(); return null; } }, concede: async () => null, next: nothing, paused: false, pause: nothing, wait: nothing, skip: nothing, revisit: nothing,
      gone: null, offline: false, replayed: false, replay: () => {},
    };
  }, [road, board, moves, act, undo]);
  return <PlayProvider game={game} table={table} strip={strip} over={<><Held /><Inspect /><Notes /></>}>{children}</PlayProvider>;
}
