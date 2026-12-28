// Which piece of a ship an event is about: the last she took, for that is the one she gives back (`lastTaken`, rules/run-verbs.ts).
import { faceOf } from '../client/face.ts';
import type { CardInDeck } from '../rules/types.ts';
import { has } from './art.ts';
import { inked } from './dress.ts';
import { partOf } from './parts.ts';

/** Its picture, without the hand that has it; one that is not painted alone, or none, is a piece of torn hull. */
export function pieceOf(deck: readonly CardInDeck[]): string { const one = deck.findLast((c) => faceOf(c).family === 'taken'), name = `loose-${one === undefined ? '' : (partOf(one.id) ?? '')}`; return has(name) ? name : inked ? 'loose-torn-hull' : 'loose-hull-iron'; }
