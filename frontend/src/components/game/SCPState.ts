/**
 * A match of the older SCP as the server sends it to those who watch it: `gameState.scp`, built by
 * SCPModeAdapter.client_fields in src/server/modes/scp.py. What a viewer may not see is taken out there:
 * a face-down card arrives as `[FACE-DOWN]` with `hidden: true`, while its heat is always public.
 */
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
  run: SCPRun | null;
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
    run: run ? { target: arr<string>(run.target), layer: run.layer ?? null, pending: run.pending ?? null } : null,
  };
}
