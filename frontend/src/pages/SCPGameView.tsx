/**
 * SCPGameView — SCP: SECURE / CONTAIN / SUBVERT (asymmetric Foundation vs Chaos Insurgency), on the
 * Draft-door kit: the turn banner with the pending prompt, the log of both seats, refusals at the
 * controls, the Inspector and the end screen. The table is SCPParts.tsx, which the read-only SCPBoard
 * draws too.
 *
 * Every control is an offer of the state's `legal` list, sent as the server wrote it: enabled when the
 * offer has no reason, disabled with its reason on hover when it has one, absent when there is none.
 * Selecting a hand card lights the places its play offers name; a lit place plays it there.
 *
 * Self-bootstraps from the route (mirrors GameView's spectator join) so a direct
 * /game/:matchId/scp link works; reads the viewer-redacted state via useSCPGame.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { useGameStore } from '../stores/gameStore';
import { matchAPI } from '../services/api';
import { useSCPGame, type SCPOffer, type SCPState } from '../hooks/useSCPGame';
import { usePageRulesSheet } from '../components/lab/RulesSheet';
import { getMode } from '../components/brand/modes';
import { ActionLog, EndScreen, Inspector, RefusalNote, TurnBanner, useInspector } from '../components/draft';
import type { LogEntry, Outcome } from '../components/draft';
import {
  Glyph, OfferButton, SCPFace, SCPSeatArea, SCPTracks, cardFace, seatsOf,
  type FaceControl, type SCPControls,
} from '../components/game/SCPParts';
import { SCP_ICONS, SCP_LOG_ICONS, causeOf } from '../components/game/SCPTerms';
import { DRAFT } from '../routes';

/** The layer a run is at, on the Foundation's board: the viewer's own at a rez, the opponent's at a break. */
function runLayer(state: SCPState, seat: SCPState['me']) {
  const layers = seat ? [...seat.cells.flatMap((c) => c.layers), ...Object.values(seat.centrals).flat()] : [];
  const layer = layers.find((l) => l.id === state.run?.layer);
  return layer && !layer.hidden ? layer : null;
}

/** The prompt for a decision of the viewer's that is not its main one (at most 8 words), or null. */
function promptOf(state: SCPState): string | null {
  const kinds = new Set(state.legal.map((o) => o.kind));
  if (kinds.has('rez')) {
    const layer = runLayer(state, state.me);
    return layer ? `Rez ${layer.name}?` : 'Rez this layer?';
  }
  if (kinds.has('break')) {
    const layer = runLayer(state, state.opponent);
    return layer ? `Break ${layer.name}?` : 'Break this layer?';
  }
  if (kinds.has('neutralize')) return 'Choose a breaker to trash';
  if (kinds.has('discard')) return `Discard down to ${state.me?.hand_limit ?? ''}`;
  return null;
}

export function SCPGameView() {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const storeMatchId = useGameStore((s) => s.matchId);
  const storePlayerId = useGameStore((s) => s.playerId);
  const storeGameState = useGameStore((s) => s.gameState);
  const setConnection = useGameStore((s) => s.setConnection);
  const setGameState = useGameStore((s) => s.setGameState);
  // The match this page shows: the route's, else the one the store names.
  const shownMatch = matchId ?? storeMatchId;
  // A match id the server answered it does not have.
  const [missingMatch, setMissingMatch] = useState<string | null>(null);
  usePageRulesSheet('scp');

  useEffect(() => {
    if (!shownMatch) return;
    const gone = () => setMissingMatch(shownMatch);
    if (storeMatchId === shownMatch) {
      // The store names this match already (set by Draft, or restored after a reload), and the
      // socket brings its state. Ask the server only whether it still has the match.
      if (!useGameStore.getState().gameState) matchAPI.getState(shownMatch).catch(gone);
      return;
    }
    (async () => {
      try {
        const initial = await matchAPI.getState(shownMatch);
        const pids = Object.keys((initial.players as Record<string, unknown>) || {});
        const me = pids[0];
        if (!me) return;
        setConnection(shownMatch, me, false);
        const full = await matchAPI.getState(shownMatch, me);
        setGameState(full);
      } catch {
        gone();
      }
    })();
  }, [shownMatch, storeMatchId, setConnection, setGameState]);

  const { state, dispatch, refusal, busy, error } = useSCPGame();
  const inspector = useInspector();
  const [selected, setSelected] = useState<string | null>(null);

  const offers = useMemo(() => new Map((state?.legal ?? []).map((o) => [o.id, o])), [state]);
  // A card's play offers: `play:<card>` for a card that takes no place, `play:<card>:<place>` for one that does.
  const playsOf = useCallback(
    (cardId: string) => (state?.legal ?? []).filter(
      (o) => o.kind === 'play' && (o.id === `play:${cardId}` || o.id.startsWith(`play:${cardId}:`)),
    ),
    [state],
  );
  // A selection the state no longer offers a play for is dropped.
  const selection = selected && playsOf(selected).length > 0 ? selected : null;

  useEffect(() => {
    if (!selection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selection]);

  const matchConfig = storeGameState?.match_config;
  const rematch = useCallback(async () => {
    if (!matchConfig) return;
    const created = await matchAPI.create(matchConfig);
    await matchAPI.start(created.match_id);
    const next = await matchAPI.getState(created.match_id, created.player_id);
    // One render for the store and the URL, so the page never sees two match ids.
    flushSync(() => {
      setConnection(created.match_id, created.player_id, false);
      setGameState(next);
      navigate(`/game/${created.match_id}${getMode('scp')?.gameViewSuffix ?? ''}`);
    });
  }, [matchConfig, setConnection, setGameState, navigate]);

  if (!state || !state.me) {
    const missing = shownMatch != null && missingMatch === shownMatch;
    const noMatch = !matchId
      && (!storeMatchId || missing || (storeGameState != null && storeGameState.game_mode !== 'scp'));
    const lost = matchId && missing ? 'Match not found.'
      : noMatch ? 'No match open.'
      : null;
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center relative">
        <button
          onClick={() => navigate(DRAFT)}
          className="absolute left-4 top-4 text-[11px] uppercase tracking-widest text-slate-500 hover:text-slate-200 transition-colors"
          aria-label="Back to HYPERDRAFT main"
        >
          ← Home
        </button>
        <div className="flex flex-col items-center gap-3">
          <div className="text-sm tracking-widest uppercase text-slate-500">{lost ?? 'Connecting…'}</div>
          {lost && (
            <button onClick={() => navigate(DRAFT)}
              className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-sm text-slate-200">Back to Draft</button>
          )}
        </div>
      </div>
    );
  }

  const me = state.me;
  const opp = state.opponent;
  const targets = state.targets;
  const send = (offer: SCPOffer) => {
    setSelected(null);
    dispatch(offer);
  };
  const selectedPlays = selection ? playsOf(selection) : [];
  const places = new Map(
    selectedPlays.filter((o) => o.id !== `play:${selection}`).map((o) => [o.id.slice(`play:${selection}:`.length), o]),
  );
  const controls: SCPControls = { offer: (id) => offers.get(id), send, busy, places };
  const prompt = promptOf(state);
  const promptOffers = state.legal.filter((o) => ['rez', 'break', 'decline', 'neutralize'].includes(o.kind));
  const opponentId = opp?.faction === 'foundation' ? state.foundationId : state.insurgencyId;
  const opponentName = (opponentId && storeGameState?.players?.[opponentId]?.name) || 'Bot';
  const outcome: Outcome = state.winner == null ? 'none' : state.winner === storePlayerId ? 'win' : 'loss';
  const { foundation, insurgency } = seatsOf(state);
  const money = me.faction === 'foundation' ? 'Funding' : 'Cells';
  const playOffer = selection ? offers.get(`play:${selection}`) : undefined;
  const gain = offers.get('gain');
  const draw = offers.get('draw');
  const endTurn = offers.get('end_turn');
  const reach = state.foundationReachable;
  const pressure = !state.gameOver && reach != null && reach <= targets.containment + 6 ? reach - targets.containment : null;

  const handControl = (cardId: string, name: string): FaceControl => {
    const discard = offers.get(`discard:${cardId}`);
    if (discard) return { label: discard.label, onClick: () => send(discard), disabledReason: discard.disabledReason, busy };
    const plays = playsOf(cardId);
    const enabled = plays.some((o) => !o.disabledReason);
    const reason = plays.length === 0 ? (state.yourTurn ? 'Not playable now' : 'Not your turn')
      : enabled ? null : plays[0].disabledReason;
    return {
      label: name,
      onClick: () => setSelected(selection === cardId ? null : cardId),
      disabledReason: reason,
      pressed: selection === cardId,
      busy,
    };
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-3 flex flex-col gap-2">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-2">
        <button
          onClick={() => navigate(DRAFT)}
          className="text-[11px] uppercase tracking-widest text-slate-500 hover:text-slate-200 transition-colors"
          aria-label="Back to HYPERDRAFT main"
        >
          ← Home
        </button>
        <SCPTracks state={state} />
        {pressure != null && (
          <Glyph
            term="collapse"
            targets={targets}
            className={pressure <= 1 ? 'text-rose-300' : pressure <= 3 ? 'text-amber-300' : 'text-slate-300'}
            icon={SCP_ICONS.collapse}
            value={` reachable ${reach}/${targets.containment}`}
            note={`You can still reach ${reach} Containment.`}
          />
        )}
      </header>

      <TurnBanner turn={state.gameOver ? 'over' : state.yourTurn ? 'mine' : 'theirs'} opponent={opponentName} prompt={prompt} />
      {promptOffers.length > 0 && (
        <div className="flex flex-wrap justify-center gap-2">
          {promptOffers.map((o) => (
            <OfferButton key={o.id} offer={o} controls={controls} primary
              className={o.kind === 'rez' || o.kind === 'break' ? 'bg-amber-700 text-amber-50 hover:bg-amber-600' : 'bg-slate-700 text-slate-100 hover:bg-slate-600'}>
              {o.label}
            </OfferButton>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-3 lg:flex-row">
        <main className="flex min-w-0 flex-1 flex-col gap-2">
          {opp && <SCPSeatArea seat={opp} targets={targets} controls={controls} run={state.run} inspect={inspector.bind} />}
          <SCPSeatArea seat={me} targets={targets} controls={controls} run={state.run} inspect={inspector.bind} />

          <section aria-label="Hand" className="flex flex-wrap gap-1">
            {(me.hand ?? []).map((card) => (
              <SCPFace key={card.id} face={cardFace(card, money, true)} targets={targets}
                control={handControl(card.id, card.name)} inspect={inspector.bind} />
            ))}
          </section>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-2">
            {gain && <OfferButton offer={gain} controls={controls} primary className="bg-slate-800 hover:bg-slate-700">Gain</OfferButton>}
            {draw && <OfferButton offer={draw} controls={controls} primary className="bg-slate-800 hover:bg-slate-700">Draw</OfferButton>}
            {playOffer && (
              <OfferButton offer={playOffer} controls={controls} primary label={playOffer.label}
                className="bg-violet-800 hover:bg-violet-700">Play</OfferButton>
            )}
            <div className="flex-1" />
            {endTurn && (
              <OfferButton offer={endTurn} controls={controls} primary className="bg-emerald-800 px-3 hover:bg-emerald-700">
                End turn
              </OfferButton>
            )}
            <RefusalNote reason={refusal ?? error} className="w-full" />
          </div>
        </main>
        <aside className="lg:w-72">
          <ActionLog entries={(storeGameState?.game_log ?? []) as LogEntry[]} viewer={storePlayerId} icons={SCP_LOG_ICONS} />
        </aside>
      </div>

      <Inspector target={inspector.target} onClose={inspector.close} game="scp" />
      {state.gameOver && (
        <EndScreen
          outcome={outcome}
          cause={causeOf(state.winReason, targets)}
          numbers={[
            { label: 'Containment', value: `${foundation?.containment_points ?? 0}/${targets.containment}` },
            { label: 'Liberation', value: `${insurgency?.liberation_points ?? 0}/${targets.liberation}` },
            { label: 'Total Breach', value: `${foundation?.total_breach ?? 0}/${targets.breach}` },
          ]}
          onRematch={matchConfig ? rematch : null}
          onBack={() => navigate(DRAFT)}
        />
      )}
    </div>
  );
}

export default SCPGameView;
