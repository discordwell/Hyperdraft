/**
 * useFinanceSounds — plays Interactive Brokers-style audio cues in
 * response to FINA game events.
 *
 * Stack cues come from the game_log lines the server writes from the
 * engine's FIN_CARD_CAST / FIN_CARD_RESOLVED / FIN_CARD_COUNTERED events
 * (src/server/modes/finance.py `log_line`). The log is the last 50 lines, a
 * sliding window, so the lines new to it are found by overlap:
 *   - "fin_card_cast"      → /sounds/order-placed.mp3       (ToS Chimes)
 *   - "fin_card_resolved"  → /sounds/order-filled.mp3       (IB voice)
 *   - "fin_card_countered" → /sounds/order-cancelled.mp3    (IB voice)
 *
 * Game-level cues come from gameState transitions:
 *   - First time gameState becomes non-null → /sounds/game-started.mp3
 *     (IB "Trading connection reestablished")
 *   - is_game_over flips true and winner !== playerId → /sounds/game-lost.mp3
 *     (IB "Trading connection lost")
 *
 * On/off is read from localStorage["financeSoundsEnabled"] (default
 * "true"). Missing audio files cause silent fallback.
 */

import { useEffect, useRef } from "react";
import { appendedCount, type LogEntry } from "../components/draft";
import { readSounds } from "../games/finance/SettingsPopover";
import type { GameState } from "../types/game";

const STACK_SOUND_PATHS = {
  fin_card_cast: "/sounds/order-placed.mp3",
  fin_card_resolved: "/sounds/order-filled.mp3",
  fin_card_countered: "/sounds/order-cancelled.mp3",
} as const;

const GAME_SOUND_PATHS = {
  game_started: "/sounds/game-started.mp3",
  game_lost: "/sounds/game-lost.mp3",
} as const;

type StackSoundEvent = keyof typeof STACK_SOUND_PATHS;
type GameSoundEvent = keyof typeof GAME_SOUND_PATHS;

function isStackSoundEvent(value: string): value is StackSoundEvent {
  return value in STACK_SOUND_PATHS;
}

export function useFinanceSounds(
  gameState: GameState | null,
  playerId: string | null = null
) {
  const stackRefs = useRef<Record<StackSoundEvent, HTMLAudioElement> | null>(
    null
  );
  const gameRefs = useRef<Record<GameSoundEvent, HTMLAudioElement> | null>(
    null
  );
  const lastLog = useRef<readonly LogEntry[] | null>(null);
  const startedRef = useRef<boolean>(false);
  const lostFiredRef = useRef<boolean>(false);

  // Lazy-init audio elements once.
  useEffect(() => {
    if (stackRefs.current === null) {
      stackRefs.current = {
        fin_card_cast: new Audio(STACK_SOUND_PATHS.fin_card_cast),
        fin_card_resolved: new Audio(STACK_SOUND_PATHS.fin_card_resolved),
        fin_card_countered: new Audio(STACK_SOUND_PATHS.fin_card_countered),
      };
      Object.values(stackRefs.current).forEach((a) => {
        a.preload = "auto";
        a.volume = 0.5;
      });
    }
    if (gameRefs.current === null) {
      gameRefs.current = {
        game_started: new Audio(GAME_SOUND_PATHS.game_started),
        game_lost: new Audio(GAME_SOUND_PATHS.game_lost),
      };
      Object.values(gameRefs.current).forEach((a) => {
        a.preload = "auto";
        a.volume = 0.6;
      });
    }
  }, []);

  function play(audio: HTMLAudioElement | undefined) {
    if (!audio || !readSounds()) return;
    try {
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Silently swallow autoplay-policy / missing-file errors.
        });
      }
    } catch {
      // No-op
    }
  }

  // Stack cues from the lines new to game_log; the first log seen is history.
  useEffect(() => {
    if (!gameState?.game_log || !stackRefs.current) return;
    const log = gameState.game_log;
    const before = lastLog.current;
    lastLog.current = log;
    if (before === null) return;
    const added = appendedCount(before, log);
    for (const entry of log.slice(log.length - added)) {
      const eventType = (entry.event_type || "").toLowerCase();
      if (isStackSoundEvent(eventType)) play(stackRefs.current[eventType]);
    }
  }, [gameState?.game_log]);

  // Game start cue — fires once when gameState first appears.
  useEffect(() => {
    if (!gameState || startedRef.current || !gameRefs.current) return;
    startedRef.current = true;
    play(gameRefs.current.game_started);
  }, [gameState]);

  // Game lost cue — fires when this player loses.
  useEffect(() => {
    if (!gameState || lostFiredRef.current || !gameRefs.current) return;
    if (!gameState.is_game_over) return;
    if (!playerId) return;
    if (gameState.winner === playerId) return; // we won
    lostFiredRef.current = true;
    play(gameRefs.current.game_lost);
  }, [gameState?.is_game_over, gameState?.winner, playerId]);
}
