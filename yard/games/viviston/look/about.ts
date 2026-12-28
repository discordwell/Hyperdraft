// What of hers, and of the city, the scene of an event may be about (`calls/`): one place says it to the page that shows it and to whoever fetches its pictures ahead.
import { boxPart } from '../client/her.ts';
import { boxPaint, paintNumber } from '../client/racks.ts';
import { nextOf } from '../rules/cubicles.ts';
import type { Observation } from '../rules/observe.ts';
import type { About } from './calls/call.ts';
import { shotOf } from './people.ts';
import { pieceOf } from './piece.ts';

export const paintOf = (box: number, racks: number): string => `box-${paintNumber(boxPaint(box, racks))}`;
export function aboutOf({ racks: { all }, containers, deck, people, lights, lightsMax, city, day }: Pick<Observation, 'racks' | 'containers' | 'deck' | 'people' | 'lights' | 'lightsMax' | 'city' | 'day'>): About {
  const last = Math.max(0, containers - 1), shot = people[0] === undefined ? null : shotOf(people[0].id);
  return { day, box: { id: boxPart(last), picture: paintOf(last, all) }, piece: pieceOf(deck), rack: `cubicle:${nextOf(all, all - 1) ?? 0}`, first: shot === null ? null : { picture: shot.file, head: shot.round }, lights: { lit: lights, of: lightsMax, drawn: city } };
}
