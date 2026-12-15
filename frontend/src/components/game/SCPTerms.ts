/**
 * SCP's words and icons: each game term the board names with its one sentence, written as the rules
 * are coded (src/engine/scp.py), the icon that stands for it, the log's icon keys, and the cause of a
 * win in words. SCP-9's wiki glossary becomes the one source of these sentences; until then this
 * file is.
 */
import type { SCPTargets } from '../../hooks/useSCPGame';

export type SCPTerm =
  | 'Funding' | 'Cells' | 'actions' | 'hand' | 'deck' | 'discard' | 'heat' | 'threshold' | 'Value'
  | 'rez' | 'barrier' | 'sentry' | 'sensor' | 'strength' | 'breaker' | 'power' | 'boost' | 'exposed'
  | 'trap' | 'anomaly' | 'layer' | 'asset' | 'operation' | 'event' | 'tool' | 'identity' | 'face-down'
  | 'HQ' | 'Research' | 'Archives' | 'Containment' | 'Liberation' | 'Total Breach' | 'collapse'
  | 'burnout';

/** Each term's sentence; `{containment}`, `{liberation}` and `{breach}` take the match's targets. */
const MEANINGS: Record<SCPTerm, string> = {
  Funding: "The Foundation's money: Gain adds 2; cards, advances and rezzes spend it.",
  Cells: "The Insurgency's money: Gain adds 2; cards and breaks spend it.",
  actions: 'Each turn starts with 4; every verb (Gain, Draw, play, advance, contain, activate, run) spends 1.',
  hand: 'Cards in hand, against the hand limit you discard down to at the end of your turn.',
  deck: 'Cards left to draw. An empty deck draws nothing.',
  discard: 'Cards discarded, trashed, milled or freed.',
  heat: 'The advancement on an installed anomaly. Both players see it.',
  threshold: 'The heat an anomaly needs before the Foundation can contain it.',
  Value: 'What an anomaly scores: Containment when contained, Liberation and Total Breach when freed.',
  rez: 'Paying a face-down layer’s rez cost when a run meets it. It turns face-up and stays rezzed.',
  barrier: 'A layer that ends the run when it fires.',
  sentry: 'A layer that hits the runner when it fires: a breaker trashed, or damage.',
  sensor: 'A layer that exposes the runner, or discards a card, when it fires.',
  strength: 'A layer’s strength. A breaker breaks it free up to its power and pays boost Cells per point above.',
  breaker: 'An Insurgency card in the rig that breaks one type of layer during a run.',
  power: 'The strength a breaker breaks at no cost.',
  boost: 'Cells a breaker pays per point of strength it lacks.',
  exposed: 'Times the Insurgency was exposed. It never goes down.',
  trap: 'An anomaly worth 0 that hurts the runner who reaches it.',
  anomaly: 'Installed face-down in a cell and advanced in the open, then contained or freed.',
  layer: 'Guards a cell or a central, face-down until rezzed. A run meets each in install order.',
  asset: 'An installed card with an ability or a payout at the start of your turn.',
  operation: 'A one-shot Foundation card.',
  event: 'A one-shot Insurgency card.',
  tool: 'An Insurgency card installed in the rig.',
  identity: 'The deck’s identity card: a rule of its own that holds all game.',
  'face-down': 'A card hidden from the other player. Heat stays public.',
  HQ: 'The Foundation’s hand. A run there trashes one of its cards at random.',
  Research: 'The Foundation’s deck. A run there mills its top 2 cards (3 against Black Lodge Cell).',
  Archives: 'The Foundation’s discard. A run there draws the Insurgency a card.',
  Containment: 'The Foundation’s points from contained anomalies. It wins at {containment}.',
  Liberation: 'The Insurgency’s points from freed anomalies. It wins at {liberation}.',
  'Total Breach': 'Rises with each freed anomaly and some events. The Insurgency wins at {breach}.',
  collapse:
    'The Insurgency wins once the Foundation cannot reach {containment} Containment while the Insurgency holds 2 or more cards.',
  burnout: 'The Foundation wins when damage meets an Insurgency with no cards in hand.',
};

export function meaningOf(term: SCPTerm, targets?: SCPTargets): string {
  const t = targets ?? { containment: 6, liberation: 7, breach: 24 };
  return MEANINGS[term]
    .replace('{containment}', String(t.containment))
    .replace('{liberation}', String(t.liberation))
    .replace('{breach}', String(t.breach));
}

/** One icon per term the board draws as an icon. */
export const SCP_ICONS = {
  money: '⌑',
  actions: '◇',
  hand: '✋',
  deck: '⛁',
  discard: '⌫',
  exposed: '⊘',
  heat: '▲',
  value: '★',
  strength: '⛨',
  rez: '⚡',
  power: '✊',
  boost: '⇡',
  collapse: '⛓',
  // Types: one icon each, so no letter means two things.
  anomaly: '☣',
  trap: '⚠',
  layer: '▤',
  barrier: '▦',
  sentry: '⚔',
  sensor: '◉',
  breaker: '⚒',
  tool: '⚙',
  asset: '⌂',
  operation: '✦',
  event: '✶',
  identity: '♛',
  'face-down': '▮',
} as const;

/** The log's SCP icon keys (src/server/modes/scp.py), laid over the kit's by ActionLog's `icons` prop. */
export const SCP_LOG_ICONS: Readonly<Record<string, string>> = {
  advance: SCP_ICONS.heat,
  contain: '🔒',
  run: '➤',
  layer: SCP_ICONS.barrier,
  free: '🔓',
  trap: SCP_ICONS.trap,
  expose: SCP_ICONS.exposed,
  breach: '☢',
  gain: SCP_ICONS.money,
  win: SCP_ICONS.identity,
};

/** The engine's win reason in words. */
export function causeOf(winReason: string | null, targets: SCPTargets): string | null {
  switch (winReason) {
    case 'containment': return `The Foundation contained ${targets.containment} points.`;
    case 'liberation': return `The Insurgency freed ${targets.liberation} points.`;
    case 'total_breach': return `Total Breach reached ${targets.breach}.`;
    case 'burnout': return 'The Insurgency took damage with no cards in hand.';
    case 'foundation_collapse': return `The Foundation can no longer reach ${targets.containment} Containment.`;
    default: return null;
  }
}
