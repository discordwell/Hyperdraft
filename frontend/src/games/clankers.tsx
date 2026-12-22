/** What the deck builder shows for a Clankers deck. The game itself is played on `table/games/clankers`. */
import { useMemo } from 'react';
import type { GameModule } from './types';
import type { DeckStats } from '../types/deckbuilder';
import { StackedBar } from './StackedBar';

const CLANK = { steelLight: '#4b5563', ink: '#e5e7eb', inkFaint: '#6b7280', coolantBlue: '#60a5fa' } as const;

const MONO = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const CARD_TYPE_TINT: Record<string, string> = {
  CLANKERS_CHASSIS: '#38bdf8',
  CLANKERS_WEAPON: '#ef4444',
  CLANKERS_ADD_ON: '#4ade80',
  CLANKERS_TRANSIENT: '#fbbf24',
  CLANKERS_STRUCTURE: '#c084fc', // soft violet — workshop fixture
  CLANKERS_CORE: CLANK.coolantBlue,
};

const STATS_TILE_LABELS: { key: string; label: string }[] = [
  { key: 'chassis_count', label: 'Chassis' },
  { key: 'weapon_count', label: 'Weapons' },
  { key: 'add_on_count', label: 'Add-Ons' },
];

function getNum(extras: Record<string, unknown> | undefined, key: string): number {
  const v = extras?.[key];
  return typeof v === 'number' ? v : 0;
}

function ClankersStatsExtras({ stats }: { stats: DeckStats }) {
  const extras = (stats.extras ?? {}) as Record<string, number>;
  // A simple bar by card type — average compute cost per type if available,
  // otherwise just the count distribution.
  const segments = useMemo(
    () => [
      {
        key: 'chassis',
        label: 'Chassis',
        value: extras.chassis_count ?? 0,
        color: CARD_TYPE_TINT.CLANKERS_CHASSIS,
      },
      {
        key: 'weapon',
        label: 'Weapons',
        value: extras.weapon_count ?? 0,
        color: CARD_TYPE_TINT.CLANKERS_WEAPON,
      },
      {
        key: 'add_on',
        label: 'Add-Ons',
        value: extras.add_on_count ?? 0,
        color: CARD_TYPE_TINT.CLANKERS_ADD_ON,
      },
      {
        key: 'transient',
        label: 'Transients',
        value: extras.transient_count ?? 0,
        color: CARD_TYPE_TINT.CLANKERS_TRANSIENT,
      },
      {
        key: 'structure',
        label: 'Structures',
        value: extras.structure_count ?? 0,
        color: CARD_TYPE_TINT.CLANKERS_STRUCTURE,
      },
    ],
    [extras],
  );

  return (
    <div className="mt-4 space-y-3">
      <StackedBar title="Robot parts distribution" segments={segments} />
      {/* Average compute cost per type — small monospace grid */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        {STATS_TILE_LABELS.map(({ key, label }) => {
          const avgKey = `avg_compute_${key.replace('_count', '')}`;
          const avg = extras[avgKey];
          return (
            <div
              key={key}
              className="rounded border px-3 py-2"
              style={{
                borderColor: CLANK.steelLight,
                background: 'rgba(31,41,55,0.6)',
                color: CLANK.ink,
                fontFamily: MONO,
              }}
            >
              <div className="text-[10px] uppercase" style={{ color: CLANK.inkFaint, letterSpacing: '0.16em' }}>
                {label}
              </div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-base font-semibold tabular-nums">
                  {extras[key] ?? 0}
                </span>
                {typeof avg === 'number' && (
                  <span className="text-[10px]" style={{ color: CLANK.coolantBlue }}>
                    avg {avg.toFixed(1)} comp
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export const clankers: GameModule = {
  id: 'clankers',
  label: 'Clankers',
  showColors: false,
  costLabel: 'Compute',
  typeFilters: [
    'CLANKERS_CHASSIS',
    'CLANKERS_WEAPON',
    'CLANKERS_ADD_ON',
    'CLANKERS_TRANSIENT',
    'CLANKERS_STRUCTURE',
    'CLANKERS_CORE',
  ],
  formatType: (t) => {
    // Strip CLANKERS_ prefix and Title-Case (preserving the existing
    // hyphen-y casing: ADD_ON → Add_On per the brief).
    const stripped = t.replace(/^CLANKERS_/, '');
    return stripped.charAt(0) + stripped.slice(1).toLowerCase();
  },
  tiles: (stats) => {
    if (!stats) return [];
    const extras = (stats.extras ?? {}) as Record<string, unknown>;
    return [
      { label: 'Chassis', value: getNum(extras, 'chassis_count') },
      { label: 'Weapons', value: getNum(extras, 'weapon_count') },
      { label: 'Add-Ons', value: getNum(extras, 'add_on_count') },
    ];
  },
  StatsExtras: ClankersStatsExtras,
};
