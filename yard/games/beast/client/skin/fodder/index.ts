import type { Build } from '../kit.ts';
import { balloons } from './balloons.ts';
import { burningPiece } from './burning_piece.ts';
import { celebrant } from './celebrant.ts';
import { gorilla } from './gorilla.ts';
import { gull } from './gull.ts';
import { hut } from './hut.ts';
import { king, pin } from './king.ts';
import { lizard } from './lizard.ts';
import { penguin } from './penguin.ts';
import { scout } from './scout.ts';
import { scrap } from './scrap.ts';
import { suit } from './suit.ts';

/** The small fry of the first hallways (2026-12-24), a file each, by the key behind `beast_`. `kit.who` says which of several of a kind in one room each is, from 0 (../prisoners.ts). */
export const FODDER: Readonly<Record<string, Build>> = { balloons, hut, gorilla, king, pin, lizard, penguin, scout, a2_gull: gull, a2_suit: suit, a3_scrap: scrap, a3_celebrant: celebrant, a3_scp_457: burningPiece };
