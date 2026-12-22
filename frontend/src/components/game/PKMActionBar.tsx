/**
 * PKMActionBar: the person's attacks, Retreat, Abilities and End Turn, each from the server's offers.
 *
 * An attack is enabled only when offered legal, and shows its cost and its damage to the opposing Active after
 * Weakness; a refused one sits in `DisabledReason` with the engine's reason. A move offered once per way to pay
 * (a retreat or Ember with a Fire and a Water attached) first asks which Energy goes: the Energy choice draws each
 * way as pips, its names on hover.
 */

import { DisabledReason } from '../draft';
import { TYPE_NAMES, TYPE_PIP } from './PKMCard';
import type { PKMOffer, PKMRequest } from '../../hooks/usePokemonGame';
import type { CardData } from '../../types';

interface PKMActionBarProps {
  active: CardData | null;
  offers: PKMOffer[];
  /** The ways to pay the person is choosing among, or null. */
  energyChoice: PKMOffer[] | null;
  onChoose: (offers: PKMOffer[]) => void;
  onSend: (request: PKMRequest) => void;
  /** Light these Benched Pokémon as the retreat's targets. */
  onRetreatTargets: (benchIds: string[]) => void;
  onCancelEnergy: () => void;
}

const button = 'rounded px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-400';

function CostPips({ cost }: { cost: { type: string; count: number }[] }) {
  return (
    <span className="flex gap-0.5" aria-hidden="true">
      {cost.flatMap((c, j) =>
        Array.from({ length: c.count || 1 }, (_, k) => (
          <span key={`${j}-${k}`} className={`inline-block h-2.5 w-2.5 rounded-full border border-white/40 ${TYPE_PIP[c.type] ?? TYPE_PIP.C}`} />
        )),
      )}
    </span>
  );
}

export function PKMActionBar({ active, offers, energyChoice, onChoose, onSend, onRetreatTargets, onCancelEnergy }: PKMActionBarProps) {
  if (energyChoice) {
    return (
      <div data-energy-choice="" className="flex items-center gap-2 rounded bg-black/50 px-3 py-1">
        {energyChoice.map((offer) => {
          const names = (offer.discard ?? []).map((e) => e.name).join(', ');
          return (
            <button key={offer.id} type="button" data-primary-action="" title={names} aria-label={names}
              onClick={() => onSend(offer.request)}
              className="flex gap-0.5 rounded px-2 py-1 ring-1 ring-gray-500 hover:bg-gray-700">
              {(offer.discard ?? []).map((e) => (
                <span key={e.id} className={`inline-block h-3 w-3 rounded-full border border-white/50 ${TYPE_PIP[e.type] ?? TYPE_PIP.C}`}
                  title={`${TYPE_NAMES[e.type] ?? e.type} Energy`} />
              ))}
            </button>
          );
        })}
        <button type="button" onClick={onCancelEnergy} className={`${button} bg-gray-700 text-gray-200 hover:bg-gray-600`}>Back</button>
      </div>
    );
  }
  if (!offers.length) return <div data-action-bar="" className="h-7" />;

  const attacks = active?.attacks ?? [];
  const retreats = offers.filter((o) => o.type === 'PKM_RETREAT');
  const retreatTargets = [...new Set(retreats.filter((o) => !o.disabled_reason).map((o) => o.payload.bench_pokemon_id as string))];
  const abilities = offers.filter((o) => o.type === 'PKM_USE_ABILITY');
  const end = offers.find((o) => o.type === 'PKM_END_TURN');

  return (
    <div data-action-bar="" className="flex flex-wrap items-center justify-center gap-2 px-2 py-1">
      {attacks.map((attack, index) => {
        const group = offers.filter((o) => o.type === 'PKM_ATTACK' && o.payload.attack_index === index);
        if (!group.length) return null;
        const enabled = group.filter((o) => !o.disabled_reason);
        const reason = enabled.length ? null : group[0].disabled_reason;
        const damage = group[0].damage ?? attack.damage;
        return (
          <DisabledReason key={index} reason={reason}>
            <button type="button" data-primary-action="" data-attack={index} disabled={!enabled.length}
              onClick={() => onChoose(group)}
              className={`${button} flex items-center gap-1.5 bg-red-700 text-white hover:bg-red-600`}>
              <CostPips cost={attack.cost ?? []} />
              <span>{attack.name}</span>
              {damage > 0 && <span data-damage={damage} className="tabular-nums text-red-100">{damage}</span>}
            </button>
          </DisabledReason>
        );
      })}
      {retreats.length > 0 && (
        <DisabledReason reason={retreatTargets.length ? null : retreats[0].disabled_reason}>
          <button type="button" data-primary-action="" data-retreat="" disabled={!retreatTargets.length}
            onClick={() => (retreatTargets.length === 1
              ? onChoose(retreats.filter((o) => o.payload.bench_pokemon_id === retreatTargets[0]))
              : onRetreatTargets(retreatTargets))}
            className={`${button} flex items-center gap-1.5 bg-sky-800 text-white hover:bg-sky-700`}>
            <CostPips cost={active?.retreat_cost ? [{ type: 'C', count: active.retreat_cost }] : []} />
            Retreat
          </button>
        </DisabledReason>
      )}
      {abilities.map((offer) => (
        <DisabledReason key={offer.id} reason={offer.disabled_reason}>
          <button type="button" data-primary-action="" disabled={!!offer.disabled_reason} onClick={() => onSend(offer.request)}
            className={`${button} bg-purple-800 text-white hover:bg-purple-700`}>
            ✦ {offer.label.replace(/^Use .*?'s /, '')}
          </button>
        </DisabledReason>
      ))}
      {end && (
        <button type="button" data-primary-action="" data-end-turn="" onClick={() => onSend(end.request)}
          className={`${button} bg-amber-500 text-black hover:bg-amber-400`}>
          End turn
        </button>
      )}
    </div>
  );
}
