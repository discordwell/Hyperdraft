/**
 * useSCPGame — SCP: SECURE / CONTAIN / SUBVERT (asymmetric Foundation vs Chaos Insurgency).
 *
 * Subscribes to gameState via useSocket and projects the server's viewer-redacted
 * `gameState.scp` payload (built by SCPModeAdapter.client_fields in src/server/modes/scp.py) into the typed
 * SCPState the board renders. Fog of war is enforced server-side: face-down identities
 * arrive as `[FACE-DOWN]` with `hidden:true`, while advancement "heat" is always public.
 *
 * Every move is an offer of the state's `legal` list: `dispatch` sends the offer's `request` as the
 * server wrote it, with the player's id. The client builds no request of its own.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { PlayerActionRequest } from '../types';

// ---------------------------------------------------------------------------
// Types — mirror the SCPModeAdapter.client_fields wire shape
// ---------------------------------------------------------------------------
export type SCPFaction = 'foundation' | 'insurgency';
export type SCPKind =
  | 'SCP_ANOMALY' | 'SCP_LAYER' | 'SCP_ASSET' | 'SCP_OPERATION'
  | 'SCP_OPERATIVE' | 'SCP_TOOL' | 'SCP_EVENT' | 'SCP_IDENTITY' | null;
export type SCPLayerType = 'barrier' | 'sentry' | 'sensor';

export interface SCPCard {
  id: string;
  name: string;
  hidden: boolean;
  kind: SCPKind;
  text?: string;
  /** Shown in the Inspector only. */
  flavor?: string;
  cost?: number;
  // anomaly
  threshold?: number;
  value?: number;
  trap?: boolean;
  // layer
  ltype?: SCPLayerType | null;
  strength?: number;
  rez?: number;
  rezzed?: boolean;
  // operative
  breaks?: SCPLayerType | null;
  power?: number;
  boost?: number;
}

export interface SCPCellAnomaly {
  id: string;
  advancement: number;
  name: string;
  hidden: boolean;
  /** Advancement needed to contain, Value, trap flag and rules text: absent for one the viewer sees face-down. */
  threshold?: number;
  value?: number;
  trap?: boolean;
  text?: string;
  /** Shown in the Inspector only. */
  flavor?: string;
}

/** A layer on a cell or a central. Type, strength, rez cost and text only where the viewer may see it. */
export interface SCPLayer {
  id: string;
  name: string;
  rezzed: boolean;
  hidden: boolean;
  ltype?: SCPLayerType | null;
  strength?: number;
  rez?: number;
  text?: string;
}

export interface SCPCell {
  id: number;
  anomaly: SCPCellAnomaly | null;
  layers: SCPLayer[];
}

export type SCPCentralName = 'hq' | 'research' | 'archives';
export type SCPCentrals = Record<SCPCentralName, SCPLayer[]>;

/** An anomaly the Foundation contained: its score. */
export interface SCPContained {
  id: string;
  name: string;
  value: number;
}

export interface SCPSeat {
  faction: SCPFaction;
  credits: number;
  ap: number;
  containment_points: number;
  liberation_points: number;
  total_breach: number;
  exposed: number;
  cells: SCPCell[];
  centrals: SCPCentrals;
  rig: SCPCard[];
  assets: SCPCard[];
  hand: SCPCard[] | null; // own hand only; null for opponent
  hand_count: number;
  hand_limit: number;
  deck_count: number;
  discard_count: number;
  identity: string | null;
  /** The identity's flavor, for the Inspector only; absent when it has none. */
  identity_flavor?: string;
  contained: SCPContained[];
}

export interface SCPTargets {
  containment: number;
  liberation: number;
  breach: number;
}

/** One move the server offers the viewer now; `request` is sent as written. */
export interface SCPOffer {
  id: string;
  kind: string;
  label: string;
  disabledReason: string | null;
  request: Record<string, unknown>;
}

/** The run in progress: its target as a request writes it, the layer it is at, the stop it waits at. */
export interface SCPRun {
  target: string[];
  layer: string | null;
  pending: 'rez' | 'break' | 'neutralize' | null;
}

export interface SCPState {
  foundationId: string | null;
  insurgencyId: string | null;
  viewerFaction: SCPFaction | null;
  activePlayer: string | null;
  yourTurn: boolean;
  gameOver: boolean;
  winner: string | null;
  winReason: string | null;
  targets: SCPTargets;
  // Collapse telegraph: the most Containment the Foundation could still reach (current points +
  // every anomaly it can still contain). null for the Insurgency viewer (it counts the Foundation's
  // hidden cards — fog). When it nears the target, the Foundation is being denied toward collapse.
  foundationReachable: number | null;
  me: SCPSeat | null;
  opponent: SCPSeat | null;
  legal: SCPOffer[];
  run: SCPRun | null;
}

export interface UseSCPGameResult {
  state: SCPState | null;
  /** Sends an offer. Does nothing while an earlier move is still waiting for the server. */
  dispatch: (offer: SCPOffer) => void;
  /** The server's reason for the last refused move; cleared when the next move is sent. */
  refusal: string | null;
  /** True while a move is waiting for the server. */
  busy: boolean;
  isLoading: boolean;
  isConnected: boolean;
  /** A refusal or fault that came by socket (the store's `ui.error`); cleared when the next move is sent. */
  error: string | null;
}

// ---------------------------------------------------------------------------
// Projector — the server shape is already clean; type it with safe defaults.
// ---------------------------------------------------------------------------
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const num = (v: unknown): number => (typeof v === 'number' ? v : 0);

function projectSeat(raw: unknown): SCPSeat | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const centrals = (r.centrals ?? {}) as Record<string, unknown>;
  return {
    faction: (r.faction as SCPFaction) ?? 'foundation',
    credits: num(r.credits),
    ap: num(r.ap),
    containment_points: num(r.containment_points),
    liberation_points: num(r.liberation_points),
    total_breach: num(r.total_breach),
    exposed: num(r.exposed),
    cells: arr<SCPCell>(r.cells),
    centrals: {
      hq: arr<SCPLayer>(centrals.hq),
      research: arr<SCPLayer>(centrals.research),
      archives: arr<SCPLayer>(centrals.archives),
    },
    rig: arr<SCPCard>(r.rig),
    assets: arr<SCPCard>(r.assets),
    hand: Array.isArray(r.hand) ? (r.hand as SCPCard[]) : null,
    hand_count: num(r.hand_count),
    hand_limit: num(r.hand_limit),
    deck_count: num(r.deck_count),
    discard_count: num(r.discard_count),
    identity: (r.identity as string) ?? null,
    identity_flavor: typeof r.identity_flavor === 'string' ? r.identity_flavor : undefined,
    contained: arr<SCPContained>(r.contained),
  };
}

function projectOffer(raw: Record<string, unknown>): SCPOffer {
  return {
    id: String(raw.id),
    kind: String(raw.kind),
    label: String(raw.label ?? ''),
    disabledReason: (raw.disabled_reason as string | null) ?? null,
    request: (raw.request as Record<string, unknown>) ?? {},
  };
}

export function projectSCPState(raw: Record<string, unknown>): SCPState {
  const targets = (raw.targets as Record<string, number>) ?? {};
  const run = raw.run as SCPRun | null | undefined;
  return {
    foundationId: (raw.foundation_id as string) ?? null,
    insurgencyId: (raw.insurgency_id as string) ?? null,
    viewerFaction: (raw.viewer_faction as SCPFaction) ?? null,
    activePlayer: (raw.active_player as string) ?? null,
    yourTurn: Boolean(raw.your_turn),
    gameOver: Boolean(raw.game_over),
    winner: (raw.winner as string) ?? null,
    winReason: (raw.win_reason as string) ?? null,
    targets: {
      containment: targets.containment ?? 6,
      liberation: targets.liberation ?? 7,
      breach: targets.breach ?? 24,
    },
    foundationReachable:
      typeof raw.foundation_reachable === 'number' ? raw.foundation_reachable : null,
    me: projectSeat(raw.me),
    opponent: projectSeat(raw.opponent),
    legal: arr<Record<string, unknown>>(raw.legal).map(projectOffer),
    run: run ? { target: arr<string>(run.target), layer: run.layer ?? null, pending: run.pending ?? null } : null,
  };
}

export function useSCPGame(): UseSCPGameResult {
  const store = useGameStore();
  const { matchId, playerId, gameState, setGameState, setError } = store;

  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (msg) => setError(msg),
  });

  const [refusal, setRefusal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A ref as well as state: two clicks can land before React re-renders with busy set.
  const inFlight = useRef(false);

  const state = useMemo<SCPState | null>(() => {
    if (gameState) {
      const raw = (gameState as unknown as { scp?: Record<string, unknown> | null }).scp;
      if (raw) return projectSCPState(raw);
    }
    return null;
  }, [gameState]);

  const dispatch = useCallback(
    async (offer: SCPOffer) => {
      if (inFlight.current || !matchId || !playerId) return;
      inFlight.current = true;
      setBusy(true);
      setRefusal(null);
      setError(null);
      // The state the request was sent from. A state the socket pushes while it is out is at least as
      // new as the answer (the bot's turn runs after End Turn answers), so the answer then is dropped.
      const sentFrom = useGameStore.getState().gameState;
      try {
        const request = { ...offer.request, player_id: playerId } as unknown as PlayerActionRequest;
        const result = await matchAPI.submitAction(matchId, request);
        if (!result.success) setRefusal(result.message);
        else if (result.new_state && useGameStore.getState().gameState === sentFrom) setGameState(result.new_state);
      } catch (err) {
        setRefusal(err instanceof Error ? err.message : 'Action failed');
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [matchId, playerId, setGameState, setError],
  );

  return { state, dispatch, refusal, busy, isLoading: !state, isConnected, error: store.ui?.error ?? null };
}
