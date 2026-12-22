/**
 * SCPBoard — read-only board for SCP: SECURE / CONTAIN / SUBVERT
 * (asymmetric Foundation vs Chaos Insurgency).
 *
 * Used by ReplayView + SpectatorGameBody to render a recorded/spectated match. Projects the server's
 * `gameState.scp` payload (SCPModeAdapter.client_fields in src/server/modes/scp.py) with the same
 * `projectSCPState` the live hook uses, and draws the same parts as the live page (SCPParts.tsx), with
 * no controls. Hands stay hidden; fog-of-war identities arrive pre-redacted from the server.
 */
import type { GameState } from '../../types';
import { projectSCPState } from '../../hooks/useSCPGame';
import { Inspector, useInspector } from '../draft';
import { SCPSeatArea, SCPTracks, seatsOf } from './SCPParts';
import { causeOf } from './SCPTerms';

export function SCPBoard({ gameState }: { gameState: GameState; playerId?: string | null; readOnly?: boolean }) {
  const inspector = useInspector();
  const raw = (gameState as unknown as { scp?: Record<string, unknown> }).scp;
  if (!raw) {
    return <div className="p-6 text-slate-500 text-sm">SCP match state unavailable.</div>;
  }
  const state = projectSCPState(raw);
  const { foundation, insurgency } = seatsOf(state);
  const active = state.activePlayer === state.foundationId ? 'Foundation' : 'Insurgency';
  const header = state.gameOver ? `Game over. ${causeOf(state.winReason, state.targets) ?? ''}` : `${active}'s turn`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <div role="status" className="text-sm font-semibold text-slate-200">{header.trim()}</div>
        <SCPTracks state={state} />
      </div>
      {!foundation && !insurgency && (
        <div className="p-6 text-slate-500 text-sm">No seat detail available for this viewer.</div>
      )}
      {insurgency && <SCPSeatArea seat={insurgency} targets={state.targets} run={state.run} inspect={inspector.bind} />}
      {foundation && <SCPSeatArea seat={foundation} targets={state.targets} run={state.run} inspect={inspector.bind} />}
      <Inspector target={inspector.target} onClose={inspector.close} game="scp" />
    </div>
  );
}

export default SCPBoard;
