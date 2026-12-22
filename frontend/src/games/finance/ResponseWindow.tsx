/**
 * The response window: the engine waits for this player's answer to the
 * Order or Strategy on top of the stack. It shows that card, each Order in
 * hand (playable exactly when the server's `finance_hand` gives it no reason;
 * a refused one shows the reason on hover), Pass, and a countdown that passes
 * for you when the settings give one.
 *
 * Visible iff `gameState.finance_pending_response.prompted_player_id` is this
 * player.
 */

import { useEffect, useRef, useState } from "react";
import type { CardData, GameState } from "../../types/game";
import { DisabledReason } from "../../components/draft";
import { useResponseTimer } from "./SettingsPopover";
import { CostChip, type FinanceHandEntry } from "./faces";

interface Props {
  gameState: GameState | null;
  playerId: string | null;
  myHand: CardData[];
  /** `finance_hand`: each hand card's price and why it cannot be cast now. */
  hand?: Record<string, FinanceHandEntry>;
  onPlayResponse: (cardId: string, targetStackCardId: string) => void;
  onPassResponse: () => void;
}

export function FinanceResponseWindow({ gameState, playerId, myHand, hand, onPlayResponse, onPassResponse }: Props) {
  const pending = gameState?.finance_pending_response;
  const isMyResponse = !!pending && pending.prompted_player_id === playerId;
  const timerSec = useResponseTimer();

  // Countdown state. Reset whenever a new response window opens.
  const [secondsLeft, setSecondsLeft] = useState<number>(timerSec || 0);
  const lastCardId = useRef<string | null>(null);
  const submitted = useRef<boolean>(false);

  useEffect(() => {
    if (!isMyResponse || !pending) {
      lastCardId.current = null;
      submitted.current = false;
      setSecondsLeft(timerSec || 0);
      return;
    }
    if (lastCardId.current !== pending.top_card_id) {
      lastCardId.current = pending.top_card_id;
      submitted.current = false;
      setSecondsLeft(timerSec || 0);
    }
  }, [isMyResponse, pending, timerSec]);

  useEffect(() => {
    if (!isMyResponse || !pending) return;
    if (timerSec === 0) return; // Manual mode — no auto-pass.
    if (submitted.current) return;
    if (secondsLeft <= 0) {
      submitted.current = true;
      onPassResponse();
      return;
    }
    const t = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [isMyResponse, pending, secondsLeft, timerSec, onPassResponse]);

  if (!isMyResponse || !pending) return null;

  const orders = myHand.filter((card) => (card.types || []).includes("FIN_ORDER"));
  const send = (act: () => void) => {
    if (submitted.current) return;
    submitted.current = true;
    act();
  };

  return (
    <div className="fixed inset-x-0 top-24 z-40 flex justify-center px-4">
      <div
        role="dialog"
        aria-label="Respond"
        data-testid="finance-response"
        className="w-full max-w-md border border-amber-400 bg-[#03080f] p-3 font-mono shadow-[0_0_24px_rgba(255,215,0,0.3)]"
      >
        <div className="mb-2 flex items-center justify-between gap-2 text-sm">
          <span className="font-bold text-amber-200">{pending.top_card_name || "An Order"}</span>
          {timerSec > 0 && (
            <span className="tabular-nums text-xs text-amber-300" title="Passes for you when it runs out">
              ⏱ {secondsLeft}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {orders.map((card) => {
            const entry = hand?.[card.id];
            const reason = entry ? entry.reason : "Cannot respond right now";
            return (
              <DisabledReason key={card.id} reason={reason}>
                <button
                  type="button"
                  disabled={reason !== null}
                  onClick={() => send(() => onPlayResponse(card.id, pending.top_card_id))}
                  title={card.text || undefined}
                  className="flex items-center gap-2 border border-emerald-500 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-900 disabled:border-slate-700 disabled:text-slate-500"
                >
                  {card.name}
                  <CostChip cost={entry?.cost ?? 0} affordable={reason === null} />
                </button>
              </DisabledReason>
            );
          })}
          <button
            type="button"
            data-primary-action=""
            onClick={() => send(onPassResponse)}
            className="ml-auto border border-slate-500 px-3 py-1 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            Pass
          </button>
        </div>
      </div>
    </div>
  );
}
