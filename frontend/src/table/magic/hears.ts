/** What a match of Magic lets be heard beside what its board says itself as it draws it (a blow at its contact, a creature put down, one torn): the same for both tables. */
import type { Cue, Moment } from '../audio';
import type { Card, MagicBoard, Side } from './shape';
import { risen } from './rises';
import { doesOf } from './strikes';

const ids = (side: Side): string[] => [...side.creatures, ...side.lands, ...side.others];
/** How many of these are turned in one and not in the other. */
const turned = (a: MagicBoard, b: MagicBoard, who: 'you' | 'foe', which: (id: string) => boolean): number =>
  ids(b[who]).filter((id) => which(id) && a.cards[id]?.tapped && b.cards[id] && !b.cards[id].tapped).length;

const size = ({ power = 0, toughness = 0 }: Card): number => power + toughness;
/** A creature has grown by what was aimed at nothing (its own ability, a trigger): no mark falls on it that says so. */
const grew = ({ step, before, after }: Moment<MagicBoard>): boolean => {
  const stood = [...before.you.creatures, ...before.foe.creatures], stand = [...after.you.creatures, ...after.foe.creatures];
  return step.kind === 'resolve' && !before.stack[0]?.targets.length && stand.every((id) => stood.includes(id)) && stand.some((id) => after.cards[id] && before.cards[id] && size(after.cards[id]) > size(before.cards[id]));
};

/** Said by the board where it is drawn. */
const LOST = new Set(['hit', 'graze', 'slam']);
const DRAWN = new Set(['fall', 'blocked', ...LOST]);

export function hears(m: Moment<MagicBoard>): Cue[] | null {
  const { before, after, step } = m, wakes = step.kind === 'trigger' && !after.stack[0]?.targets.some((t) => t !== after.stack[0].card) ? [{ voice: 'wakes', after: 0.05 }] : []; // it lifts as its ability goes off; one that is aimed is heard to strike (`Blows`). A table without that voice says nothing
  const land = (id: string) => before.you.lands.includes(id) || before.foe.lands.includes(id);
  if (m.beat?.kind === 'blow' || m.beat?.kind === 'falls' || m.beat?.kind === 'part') return null;
  if (m.beat?.kind === 'comes') return [{ voice: 'play', gain: -3 }];
  if (m.is === 'move') {
    // What you play was heard as you let go of it, and a land is heard again as it opens.
    const heard = step.kind === 'land' || step.by === 'you' ? m.usual.map((cue) => ({ ...cue, gain: -5 })) : [...m.usual];
    // A card of your hand is chosen among those that are asked for, or put back.
    const [had, has] = [before, after].map((b) => (b.ask?.picked ?? []).filter((id) => b.you.hand.includes(id)).length);
    if (step.by === 'you' && before.ask && after.ask && had !== has && !heard.length) heard.push({ voice: has > had ? 'lift' : 'back' });
    if (step.kind === 'attack' && after.combat) heard.push({ voice: 'unfurl', gain: Math.min(3, after.combat.lanes.length - 2) });
    if (step.kind === 'attack' && after.combat?.by === 'foe') heard.push({ voice: 'alarm', after: 0.2 }); // a table without that voice says nothing more
    return [...heard, ...wakes];
  }
  const fell = step.beats.some((b) => b.kind === 'blow'), top = step.kind === 'resolve' ? before.stack[0] : undefined;
  const burnt = !!top?.targets.includes(before.foe.id) && doesOf(top, before.cards[top.card ?? '']) === 'burn'; // the board says it as it gets there
  const bled = !fell && !burnt && after.foe.life < before.foe.life; // no blow shows it: they pay, or a trigger takes it
  const heard = m.usual.filter((cue) => (!DRAWN.has(cue.voice) || (bled && LOST.has(cue.voice))) && !(fell && cue.voice === 'hurt')).map((cue) => (LOST.has(cue.voice) ? { ...cue, gain: (cue.gain ?? 0) - 5 } : cue)); // nothing strikes there
  if (grew(m) && !risen(step, before, after).ids.length /* that runs along the row, and is heard as it does */) heard.push({ voice: 'grow', gain: -2 });
  for (const who of ['you', 'foe'] as const) {
    const lands = turned(before, after, who, land), used = turned(after, before, who, land);
    if (lands) heard.push({ voice: 'open', after: 0.12, gain: Math.min(2, lands - 4) + (who === 'you' ? 0 : -4) });
    if (used) heard.push({ voice: 'tap', after: 0.04, gain: Math.min(2, used - 3) + (who === 'you' ? 0 : -3) });
  }
  const struck = step.beats.some((b) => b.kind === 'falls' && b.item); // the board has said it as it got there, by what it took
  const dead = after.you.life <= 0 || after.foe.life <= 0; // how it breaks the board says itself (`Blows`), and nobody is healed out loud beside a broken die: a lifelink that comes after the last blow
  return [...wakes, ...heard].filter((cue, i, heard) => !(dead && cue.voice === 'heal') && !((dead || struck) && (LOST.has(cue.voice) || cue.voice === 'hurt')) && heard.findIndex((other) => other.voice === cue.voice) === i);
}
