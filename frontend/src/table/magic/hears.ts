/** What a match of Magic lets be heard beside what its board says itself as it draws it (a blow at its contact, a creature put down, one torn): the same for both tables. */
import type { Cue, Moment } from '../audio';
import type { MagicBoard, Side } from './shape';

const ids = (side: Side): string[] => [...side.creatures, ...side.lands, ...side.others];
/** How many of these are turned in one and not in the other. */
const turned = (a: MagicBoard, b: MagicBoard, who: 'you' | 'foe', which: (id: string) => boolean): number =>
  ids(b[who]).filter((id) => which(id) && a.cards[id]?.tapped && b.cards[id] && !b.cards[id].tapped).length;

/** Said by the board where it is drawn. */
const DRAWN = new Set(['fall', 'hit', 'graze', 'slam', 'blocked']);

export function hears(m: Moment<MagicBoard>): Cue[] | null {
  const { before, after, step } = m, land = (id: string) => before.you.lands.includes(id) || before.foe.lands.includes(id);
  if (m.beat?.kind === 'blow' || m.beat?.kind === 'falls') return null;
  if (m.is === 'move') {
    const heard = step.kind === 'land' ? m.usual.map((cue) => ({ ...cue, gain: -5 })) : [...m.usual];
    if (step.kind === 'attack' && after.combat) heard.push({ voice: 'unfurl', gain: Math.min(3, after.combat.lanes.length - 2) });
    return heard;
  }
  const fell = step.beats.some((b) => b.kind === 'blow');
  const heard = m.usual.filter((cue) => !DRAWN.has(cue.voice) && !(fell && cue.voice === 'hurt'));
  for (const who of ['you', 'foe'] as const) {
    const lands = turned(before, after, who, land), used = turned(after, before, who, land);
    if (lands) heard.push({ voice: 'open', after: 0.12, gain: Math.min(2, lands - 4) + (who === 'you' ? 0 : -4) });
    if (used) heard.push({ voice: 'tap', after: 0.04, gain: Math.min(2, used - 3) + (who === 'you' ? 0 : -3) });
  }
  return heard.filter((cue, i) => heard.findIndex((other) => other.voice === cue.voice) === i);
}
