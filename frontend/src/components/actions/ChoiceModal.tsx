/**
 * ChoiceModal Component
 *
 * Modal overlay for player choices like modal abilities, target selection,
 * scry, surveil, divide_allocation, modal_with_targeting, and other game decisions.
 */

import { useCallback, useMemo, useState, useEffect } from 'react';
import clsx from 'clsx';
import { Card } from '../cards';
import { useCardZoneStore } from '../../stores/cardZoneStore';
import type { PendingChoice, CardData, PlayerData } from '../../types';

// Extended PendingChoice for divide_allocation
interface DivideAllocationChoice extends PendingChoice {
  total_amount?: number;
  effect_type?: string;
}

// Note: modal_with_targeting uses standard PendingChoice with extended ChoiceOption properties

interface ChoiceModalProps {
  pendingChoice: PendingChoice;
  battlefield: CardData[];
  hand: CardData[];
  graveyard: Record<string, CardData[]>;
  players?: Record<string, PlayerData>;  // For player targeting labels
  onSubmit: (selectedIds: string[]) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function ChoiceModal({
  pendingChoice,
  battlefield,
  hand,
  graveyard,
  players = {},
  onSubmit,
  onCancel,
  isLoading = false,
}: ChoiceModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // For divide_allocation: track amount allocated to each target
  const [allocations, setAllocations] = useState<Record<string, number>>({});

  const { choice_type, prompt, options: rawOptions, min_choices, max_choices } = pendingChoice;

  // Phase 5b: cast-time target prompts from the MTG engine ship with
  // ``interaction_mode='overlay'`` — render only a floating Cancel /
  // Pass-priority pill so the player can click targets directly on the
  // board (GameBoard wires the click handler). All other engines /
  // choice types continue to render the modal panel below.
  const isOverlayMode = pendingChoice.interaction_mode === 'overlay';

  // Get divide_allocation specific data
  const totalAmount = (pendingChoice as DivideAllocationChoice).total_amount ?? 0;
  const effectType = (pendingChoice as DivideAllocationChoice).effect_type ?? 'damage';
  const isDivideAllocation = choice_type === 'divide_allocation';

  // Build a lookup map of card data by ID
  const cardLookup = useMemo(() => {
    const lookup: Record<string, CardData> = {};

    // Add battlefield cards
    battlefield.forEach((card) => {
      lookup[card.id] = card;
    });

    // Add hand cards
    hand.forEach((card) => {
      lookup[card.id] = card;
    });

    // Add graveyard cards
    Object.values(graveyard).forEach((cards) => {
      cards.forEach((card) => {
        lookup[card.id] = card;
      });
    });

    return lookup;
  }, [battlefield, hand, graveyard]);

  // Normalize options - handle both raw string IDs and object options.
  // Object options may include extended properties like name, type, life (for divide_allocation).
  // An option's label is its `label`, else its `name`, else its `text` (a Spree
  // mode at the wave-3 base), else the name of a card the board holds with its
  // id, else the id: no row is blank, and a card id is never printed when the
  // board knows the card.
  type OptionInput = string | {
    id: string;
    label?: string;
    description?: string;
    name?: string;
    text?: string;
    type?: string;
    life?: number;
    index?: number;
    requires_targeting?: boolean;
  };
  const options = useMemo(() => {
    return rawOptions.map((opt: OptionInput) => {
      if (typeof opt === 'string') {
        // Raw ID string - convert to option object
        // Check if it's a player ID and use their name
        const player = players[opt];
        if (player) {
          return { id: opt, label: `${player.name} (${player.life} life)`, description: undefined };
        }
        return { id: opt, label: cardLookup[opt]?.name ?? opt, description: undefined };
      }
      // Preserve all properties from the option object
      const label = opt.label || opt.name || opt.text || cardLookup[opt.id]?.name || (opt.id != null ? String(opt.id) : '');
      return { ...opt, label };
    });
  }, [rawOptions, players, cardLookup]);

  // Reset selection when pending choice changes
  useEffect(() => {
    setSelectedIds([]);
    setAllocations({});
  }, [pendingChoice.source_id, pendingChoice.prompt]);

  // Calculate remaining amount for divide_allocation
  const allocatedTotal = useMemo(() => {
    return Object.values(allocations).reduce((sum, val) => sum + val, 0);
  }, [allocations]);
  const remainingAmount = totalAmount - allocatedTotal;

  // Check if selection is valid
  const isSelectionValid = useMemo(() => {
    if (isDivideAllocation) {
      // For divide_allocation: must allocate exact total, each target must have at least 1
      const hasValidAllocations = Object.values(allocations).every(val => val >= 1);
      const totalAllocated = Object.values(allocations).reduce((sum, val) => sum + val, 0);
      return totalAllocated === totalAmount && Object.keys(allocations).length > 0 && hasValidAllocations;
    }
    return selectedIds.length >= min_choices && selectedIds.length <= max_choices;
  }, [selectedIds, min_choices, max_choices, isDivideAllocation, allocations, totalAmount]);

  // Check if we can select more
  const canSelectMore = useMemo(() => {
    return selectedIds.length < max_choices;
  }, [selectedIds, max_choices]);

  // Toggle selection of an option
  const toggleSelection = useCallback((optionId: string) => {
    if (isDivideAllocation) {
      // For divide_allocation, toggle adds/removes from allocation list
      setAllocations((prev) => {
        if (optionId in prev) {
          // Remove from allocations
          const { [optionId]: _, ...rest } = prev;
          return rest;
        } else {
          // Add with minimum allocation of 1
          return { ...prev, [optionId]: 1 };
        }
      });
      return;
    }

    setSelectedIds((prev) => {
      const isSelected = prev.includes(optionId);

      if (isSelected) {
        // Deselect
        return prev.filter((id) => id !== optionId);
      } else if (canSelectMore) {
        // Select
        // If single select and something is already selected, replace it
        if (max_choices === 1) {
          return [optionId];
        }
        return [...prev, optionId];
      }

      return prev;
    });
  }, [canSelectMore, max_choices, isDivideAllocation]);

  // Adjust allocation for a target (for divide_allocation)
  const adjustAllocation = useCallback((targetId: string, delta: number) => {
    setAllocations((prev) => {
      const current = prev[targetId] ?? 0;
      const newValue = Math.max(1, Math.min(current + delta, totalAmount));

      // Check if this would exceed total
      const otherTotal = Object.entries(prev)
        .filter(([id]) => id !== targetId)
        .reduce((sum, [, val]) => sum + val, 0);

      if (otherTotal + newValue > totalAmount) {
        // Cap at remaining available
        return { ...prev, [targetId]: totalAmount - otherTotal };
      }

      return { ...prev, [targetId]: newValue };
    });
  }, [totalAmount]);

  // Handle confirm
  const handleConfirm = useCallback(() => {
    if (isSelectionValid && !isLoading) {
      if (isDivideAllocation) {
        // Submit allocations as array of {target_id, amount} objects
        const allocationList = Object.entries(allocations).map(([targetId, amount]) => ({
          target_id: targetId,
          amount
        }));
        onSubmit(allocationList as unknown as string[]);
      } else {
        onSubmit(selectedIds);
      }
    }
  }, [isSelectionValid, isLoading, selectedIds, allocations, isDivideAllocation, onSubmit]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to cancel (if allowed)
      if (e.key === 'Escape' && onCancel) {
        onCancel();
        return;
      }

      // Enter to confirm (if valid)
      if (e.key === 'Enter' && isSelectionValid && !isLoading) {
        handleConfirm();
        return;
      }

      // Number keys 1-9 to toggle selection for modal choices
      if (choice_type === 'modal') {
        const num = parseInt(e.key);
        if (num >= 1 && num <= options.length) {
          toggleSelection(options[num - 1].id);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [choice_type, options, isSelectionValid, isLoading, handleConfirm, toggleSelection, onCancel]);

  // Check if we should render options as cards (grid).
  // Many non-target choices still present a list of card/permanent IDs.
  const isTargetChoice = [
    'target',
    'target_with_callback',
    // Common card/permanent selection choices
    'discard',
    'sacrifice',
    // Additional-cost helper choices
    'tap',
    'exile_from_graveyard',
    'return_to_hand',
    'exile_you_control',
  ].includes(choice_type);

  // Get icon based on choice type
  const choiceIcon = useMemo(() => {
    switch (choice_type) {
      case 'modal':
      case 'modal_with_targeting':
        return '?';
      case 'target':
      case 'target_with_callback':
        return '⎯';
      case 'scry':
        return 'S';
      case 'surveil':
        return 'E';
      case 'divide_allocation':
        return '÷';
      default:
        return '*';
    }
  }, [choice_type]);

  // Get color theme based on choice type
  const themeColor = useMemo(() => {
    switch (choice_type) {
      case 'modal':
      case 'modal_with_targeting':
        return 'cyan';
      case 'target':
      case 'target_with_callback':
        return 'amber';
      case 'scry':
        return 'blue';
      case 'surveil':
        return 'purple';
      case 'divide_allocation':
        return 'rose';
      default:
        return 'cyan';
    }
  }, [choice_type]);

  // Overlay-mode rendering: floating pill that shows progress + Confirm +
  // Cancel. Click-to-target highlighting + click-handling of legal targets
  // lives in cardZoneStore via the GameView effect (PR A1). The pill reads
  // pendingTargets from the store to render progress and submits the
  // accumulated selection when the user confirms.
  if (isOverlayMode) {
    return <ChoiceOverlayPill
      prompt={prompt}
      minChoices={min_choices ?? 1}
      maxChoices={max_choices ?? 1}
      stackDepth={pendingChoice.stack_depth ?? 1}
      onSubmit={onSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
    />;
  }

  // Arc D1 — X-value choice: render a number input bounded by
  // min_choices/max_choices (which encode X bounds for this choice_type).
  // Submission is a single-element list containing the chosen integer.
  if (choice_type === 'x_value') {
    return <XValueInputPanel
      prompt={prompt}
      minX={min_choices ?? 0}
      maxX={max_choices ?? 99}
      defaultX={(pendingChoice as PendingChoice & { default_x?: number }).default_x}
      stackDepth={pendingChoice.stack_depth ?? 1}
      onSubmit={onSubmit}
      onCancel={onCancel}
      isLoading={isLoading}
    />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onCancel}
      />

      {/* Modal */}
      <div className="relative bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-opacity-50 rounded-2xl p-6 shadow-2xl max-w-4xl w-full mx-4 max-h-[85vh] overflow-hidden flex flex-col"
        style={{ borderColor: `var(--color-${themeColor}-500, #06b6d4)` }}
      >
        {/* Header */}
        <div className="mb-6 pb-4 border-b border-slate-700">
          <div className="flex items-center gap-3 mb-2">
            <div className={clsx(
              'w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg',
              themeColor === 'cyan' && 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50',
              themeColor === 'amber' && 'bg-amber-500/20 text-amber-400 border border-amber-500/50',
              themeColor === 'blue' && 'bg-blue-500/20 text-blue-400 border border-blue-500/50',
              themeColor === 'purple' && 'bg-purple-500/20 text-purple-400 border border-purple-500/50',
              themeColor === 'rose' && 'bg-rose-500/20 text-rose-400 border border-rose-500/50',
            )}>
              {choiceIcon}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                {choice_type === 'modal' && 'Choose a Mode'}
                {choice_type === 'modal_with_targeting' && 'Choose a Mode'}
                {(choice_type === 'target' || choice_type === 'target_with_callback') && 'Select Target'}
                {choice_type === 'scry' && 'Scry'}
                {choice_type === 'surveil' && 'Surveil'}
                {choice_type === 'divide_allocation' && `Allocate ${effectType.charAt(0).toUpperCase() + effectType.slice(1)}`}
                {!['modal', 'modal_with_targeting', 'target', 'target_with_callback', 'scry', 'surveil', 'divide_allocation'].includes(choice_type) && 'Make a Choice'}
              </h2>
              <p className="text-slate-400 text-sm">{prompt}</p>
            </div>
          </div>

          {/* Selection info */}
          <div className="flex items-center gap-4 text-xs mt-3">
            {isDivideAllocation ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Allocated:</span>
                  <span className={clsx(
                    'px-2 py-0.5 rounded font-medium',
                    isSelectionValid
                      ? 'bg-emerald-600/30 text-emerald-300'
                      : 'bg-slate-600/30 text-slate-400'
                  )}>
                    {allocatedTotal} / {totalAmount}
                  </span>
                </div>
                {remainingAmount > 0 && (
                  <div className="text-rose-400">
                    {remainingAmount} remaining to allocate
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Selected:</span>
                  <span className={clsx(
                    'px-2 py-0.5 rounded font-medium',
                    isSelectionValid
                      ? 'bg-emerald-600/30 text-emerald-300'
                      : 'bg-slate-600/30 text-slate-400'
                  )}>
                    {selectedIds.length} / {max_choices === min_choices ? min_choices : `${min_choices}-${max_choices}`}
                  </span>
                </div>
                {min_choices !== max_choices && (
                  <div className="text-slate-500">
                    (min: {min_choices}, max: {max_choices})
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Options */}
        <div className="flex-1 overflow-y-auto">
          {options.length === 0 ? (
            <div className="text-slate-500 text-center py-8 italic border border-dashed border-slate-700 rounded-lg">
              No options available.
            </div>
          ) : isDivideAllocation ? (
            // Divide allocation UI - show targets with +/- controls
            <div className="flex flex-col gap-3">
              {options.map((option) => {
                const cardData = cardLookup[option.id];
                const allocation = allocations[option.id] ?? 0;
                const isAllocated = allocation > 0;

                return (
                  <div
                    key={option.id}
                    className={clsx(
                      'p-4 rounded-xl border-2 transition-all duration-200',
                      isAllocated
                        ? 'bg-rose-600/20 border-rose-500'
                        : 'bg-slate-800 border-slate-600 hover:border-rose-500/50'
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* Target info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {cardData ? (
                          <>
                            <div className="w-12 h-12 bg-slate-700 rounded-lg flex items-center justify-center text-lg font-bold">
                              {cardData.power !== null && cardData.toughness !== null
                                ? `${cardData.power}/${cardData.toughness}`
                                : '?'}
                            </div>
                            <div className="min-w-0">
                              <div className="font-medium text-white truncate">{cardData.name}</div>
                              <div className="text-xs text-slate-400 truncate">
                                {cardData.types?.join(' ')}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="min-w-0">
                            <div className="font-medium text-white truncate">
                              {option.name || option.label || option.id}
                            </div>
                            {option.type === 'player' && option.life !== undefined && (
                              <div className="text-xs text-slate-400">
                                Life: {option.life}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Allocation controls */}
                      <div className="flex items-center gap-2">
                        {/* Add/Remove button (toggle) */}
                        {!isAllocated ? (
                          <button
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-medium text-sm transition-colors"
                            onClick={() => toggleSelection(option.id)}
                          >
                            Add
                          </button>
                        ) : (
                          <>
                            {/* Decrease */}
                            <button
                              className={clsx(
                                'w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg transition-colors',
                                allocation > 1
                                  ? 'bg-slate-600 hover:bg-slate-500 text-white'
                                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                              )}
                              onClick={() => allocation > 1 && adjustAllocation(option.id, -1)}
                              disabled={allocation <= 1}
                            >
                              −
                            </button>

                            {/* Current allocation */}
                            <div className="w-12 h-10 bg-rose-600/30 border border-rose-500 rounded-lg flex items-center justify-center font-bold text-lg text-rose-200">
                              {allocation}
                            </div>

                            {/* Increase */}
                            <button
                              className={clsx(
                                'w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg transition-colors',
                                remainingAmount > 0
                                  ? 'bg-slate-600 hover:bg-slate-500 text-white'
                                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                              )}
                              onClick={() => remainingAmount > 0 && adjustAllocation(option.id, 1)}
                              disabled={remainingAmount <= 0}
                            >
                              +
                            </button>

                            {/* Remove */}
                            <button
                              className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-700 hover:bg-red-600 text-slate-400 hover:text-white transition-colors ml-2"
                              onClick={() => {
                                setAllocations((prev) => {
                                  const { [option.id]: _, ...rest } = prev;
                                  return rest;
                                });
                              }}
                            >
                              ×
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : isTargetChoice ? (
            // Target choice - show cards if available
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {options.map((option, index) => {
                const cardData = cardLookup[option.id];
                const isSelected = selectedIds.includes(option.id);
                const isDisabled = !isSelected && !canSelectMore;

                if (cardData) {
                  // Render as card
                  return (
                    <div
                      key={option.id}
                      className={clsx(
                        'cursor-pointer transition-all duration-200 relative group',
                        isSelected && 'scale-105 z-10',
                        isDisabled && 'opacity-40 cursor-not-allowed',
                        !isDisabled && 'hover:scale-105 hover:z-10',
                        'rounded-xl'
                      )}
                      onClick={() => !isDisabled && toggleSelection(option.id)}
                    >
                      <Card
                        card={cardData}
                        size="small"
                        isSelected={isSelected}
                        isTargetable={!isSelected && !isDisabled}
                        showDetails={true}
                      />
                      {/* Keyboard shortcut hint */}
                      {index < 9 && (
                        <div className={clsx(
                          'absolute -top-2 -left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border transition-colors',
                          isSelected
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-slate-700 border-slate-600 text-slate-300 group-hover:bg-amber-600 group-hover:border-amber-500'
                        )}>
                          {index + 1}
                        </div>
                      )}
                    </div>
                  );
                } else {
                  // Render as button (fallback for non-card targets)
                  return (
                    <button
                      key={option.id}
                      className={clsx(
                        'p-4 rounded-xl border-2 transition-all duration-200 text-left',
                        isSelected
                          ? 'bg-emerald-600/30 border-emerald-500 text-emerald-100'
                          : isDisabled
                            ? 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-amber-500 hover:bg-amber-500/10'
                      )}
                      onClick={() => !isDisabled && toggleSelection(option.id)}
                      disabled={isDisabled}
                    >
                      <div className="font-medium">{option.label}</div>
                      {option.description && (
                        <div className="text-xs mt-1 opacity-70">{option.description}</div>
                      )}
                    </button>
                  );
                }
              })}
            </div>
          ) : (
            // Modal/other choices - show as buttons
            <div className="flex flex-col gap-3">
              {options.map((option, index) => {
                const isSelected = selectedIds.includes(option.id);
                const isDisabled = !isSelected && !canSelectMore;

                return (
                  <button
                    key={option.id}
                    className={clsx(
                      'p-4 rounded-xl border-2 transition-all duration-200 text-left flex items-start gap-4',
                      isSelected
                        ? 'bg-cyan-600/30 border-cyan-500 text-cyan-100'
                        : isDisabled
                          ? 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
                          : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-cyan-500 hover:bg-cyan-500/10'
                    )}
                    onClick={() => !isDisabled && toggleSelection(option.id)}
                    disabled={isDisabled}
                  >
                    {/* Number badge */}
                    {index < 9 && (
                      <div className={clsx(
                        'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border flex-shrink-0 transition-colors',
                        isSelected
                          ? 'bg-cyan-600 border-cyan-500 text-white'
                          : 'bg-slate-700 border-slate-600 text-slate-300'
                      )}>
                        {index + 1}
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-lg">{option.label}</div>
                      {option.description && (
                        <div className="text-sm mt-1 opacity-80">{option.description}</div>
                      )}
                    </div>
                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-700">
          <p className="text-xs text-slate-500">
            {choice_type === 'modal'
              ? 'Press 1-9 to select, Enter to confirm'
              : 'Click to select, Enter to confirm'
            }
            {onCancel && ', Escape to cancel'}
          </p>
          <div className="flex gap-3">
            {onCancel && (
              <button
                className="px-5 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-medium transition-colors"
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancel
              </button>
            )}
            <button
              className={clsx(
                'px-6 py-2 rounded-lg font-medium transition-all duration-200',
                isSelectionValid && !isLoading
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'bg-slate-700 text-slate-500 cursor-not-allowed'
              )}
              onClick={handleConfirm}
              disabled={!isSelectionValid || isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Submitting...
                </span>
              ) : (
                `Confirm${selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChoiceModal;

// ---------------------------------------------------------------------------
// ChoiceOverlayPill — floating target-pick UI for overlay-mode pending_choice.
// Reads accumulated selections from cardZoneStore.pendingTargets (Arc A);
// submits via the onSubmit callback when user clicks Confirm.
// ---------------------------------------------------------------------------

interface ChoiceOverlayPillProps {
  prompt: string;
  minChoices: number;
  maxChoices: number;
  /** Arc C — when >1, render "Resolving N of M" so the player knows
   *  another choice is queued behind this one. */
  stackDepth?: number;
  onSubmit: (selectedIds: string[]) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

function ChoiceOverlayPill({
  prompt,
  minChoices,
  maxChoices,
  stackDepth = 1,
  onSubmit,
  onCancel,
  isLoading = false,
}: ChoiceOverlayPillProps) {
  const pendingTargets = useCardZoneStore((s) => s.pendingTargets);
  const targetMetadata = useCardZoneStore((s) => s.targetMetadata);
  const clearChoice = useCardZoneStore((s) => s.clearChoice);

  const picked = pendingTargets.length;
  // Prefer engine-supplied metadata when present (Arc B); fall back to
  // the choice's flat min/max fields.
  const min = targetMetadata?.min ?? minChoices;
  const max = targetMetadata?.max ?? maxChoices;
  const label = targetMetadata?.label || prompt;
  const predicate = targetMetadata?.predicate_description;
  const groupProgress =
    targetMetadata && targetMetadata.total_groups && targetMetadata.total_groups > 1
      ? `Step ${(targetMetadata.group_index ?? 0) + 1} of ${targetMetadata.total_groups}`
      : null;

  const canConfirm = picked >= min && picked <= max && !isLoading;
  const canSubmitImmediately = picked === max;

  // Auto-submit when max reached — saves a click for the common
  // min=max=1 case. Players who want to swap a selection mid-flow can
  // click another lit zone (togglePendingTarget swaps oldest for newest).
  useEffect(() => {
    if (canSubmitImmediately) {
      // Defer one tick so the click that filled the max can settle in
      // the store before we read pendingTargets and submit.
      const t = setTimeout(() => {
        onSubmit([...useCardZoneStore.getState().pendingTargets]);
      }, 0);
      return () => clearTimeout(t);
    }
  }, [canSubmitImmediately, onSubmit]);

  const handleConfirm = useCallback(() => {
    onSubmit([...pendingTargets]);
  }, [onSubmit, pendingTargets]);

  const handleCancel = useCallback(() => {
    clearChoice();
    onCancel?.();
  }, [clearChoice, onCancel]);

  return (
    <div
      data-testid="choice-overlay"
      className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 pointer-events-none"
    >
      <div className="pointer-events-auto bg-amber-900/90 border border-amber-500/70 text-amber-100 text-xs px-3 py-2 rounded-lg shadow-lg max-w-xs">
        <div className="font-semibold uppercase tracking-wide text-amber-300 mb-0.5">
          {label}
        </div>
        {predicate && (
          <div className="text-amber-200/90 italic mb-0.5">{predicate}</div>
        )}
        <div className="text-amber-100">
          Picked <span className="font-semibold">{picked}</span> of {max === Infinity ? '∞' : max}
          {min !== max && min > 0 ? <span className="text-amber-200/80"> (min {min})</span> : null}
        </div>
        {groupProgress && (
          <div className="text-[10px] text-amber-200/70 mt-0.5">{groupProgress}</div>
        )}
        {stackDepth > 1 && (
          <div className="text-[10px] text-amber-200/60 mt-0.5">
            +{stackDepth - 1} more pending after this
          </div>
        )}
      </div>
      <div className="flex gap-2 pointer-events-auto">
        {onCancel && (
          <button
            data-testid="choice-overlay-cancel"
            className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium shadow-lg border border-slate-500 transition-colors"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
        )}
        {min < max && (
          <button
            data-testid="choice-overlay-confirm"
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium shadow-lg border transition-colors',
              canConfirm
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                : 'bg-slate-700 text-slate-400 border-slate-600 cursor-not-allowed',
            )}
            onClick={handleConfirm}
            disabled={!canConfirm}
          >
            Confirm ({picked}/{max})
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// XValueInputPanel — Arc D1 number-input UI for choice_type='x_value'.
// X-cost spells (Banefire X, Genesis Wave X, "name a number") emit one of
// these BEFORE their target choices. min_choices / max_choices encode
// the bounds; the submission is `[String(chosenX)]`.
// ---------------------------------------------------------------------------

interface XValueInputPanelProps {
  prompt: string;
  minX: number;
  maxX: number;
  defaultX?: number;
  stackDepth?: number;
  onSubmit: (selectedIds: string[]) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

function XValueInputPanel({
  prompt,
  minX,
  maxX,
  defaultX,
  stackDepth = 1,
  onSubmit,
  onCancel,
  isLoading = false,
}: XValueInputPanelProps) {
  const initial = defaultX ?? minX;
  const [value, setValue] = useState<number>(initial);
  const clamped = Math.max(minX, Math.min(maxX, value));
  const canSubmit = clamped >= minX && clamped <= maxX && !isLoading;

  const handleSubmit = useCallback(() => {
    onSubmit([String(clamped)]);
  }, [clamped, onSubmit]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onCancel}
      />
      <div className="relative bg-slate-800 border-2 border-amber-500/60 rounded-xl shadow-2xl p-6 max-w-md w-full mx-4">
        <h3 className="text-amber-300 text-xs uppercase tracking-widest font-semibold mb-2">
          Choose a value
        </h3>
        <div className="text-white text-base mb-4">{prompt}</div>
        {stackDepth > 1 && (
          <div className="text-[11px] text-amber-200/70 mb-3">
            +{stackDepth - 1} more pending after this
          </div>
        )}
        <div className="flex items-center gap-3 mb-4">
          <label htmlFor="x-value-input" className="text-slate-300 text-sm font-semibold">
            X =
          </label>
          <input
            id="x-value-input"
            type="number"
            min={minX}
            max={maxX}
            value={value}
            onChange={(e) => setValue(parseInt(e.target.value, 10) || minX)}
            className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-lg w-24 focus:outline-none focus:border-amber-400"
            autoFocus
          />
          <span className="text-slate-400 text-xs">
            range: {minX}–{maxX}
          </span>
        </div>
        <div className="flex justify-end gap-2">
          {onCancel && (
            <button
              className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
              onClick={onCancel}
              disabled={isLoading}
            >
              Cancel
            </button>
          )}
          <button
            className={clsx(
              'px-6 py-2 rounded-lg font-medium transition-all',
              canSubmit
                ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-lg shadow-amber-500/30'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed',
            )}
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {isLoading ? 'Submitting…' : `Submit (X = ${clamped})`}
          </button>
        </div>
      </div>
    </div>
  );
}
