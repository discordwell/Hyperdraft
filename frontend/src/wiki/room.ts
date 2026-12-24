/** Where the page stands while the wiki lies over it: a step back between the frame's rail and its line, or small in the rail, where a press leads back to it. */
import { holeOf, stoodBack } from '@kit/shell/src/wiki/room';

export interface Room {
  w: number;
  h: number;
  form: 'desk' | 'phone';
}

export const roomNow = (w = window.innerWidth, h = window.innerHeight): Room => ({ w, h, form: w < 760 || h < 480 ? 'phone' : 'desk' });

/** The page's place, and how large it is drawn (`k`). */
export const stands = (how: 'table' | 'rail', room: Room): { x: number; y: number; k: number } => stoodBack(how, room, room.form);

/** How high the hole is that the page stands in on the rail. */
export const hole = (room: Room): number => holeOf(room, room.form);
