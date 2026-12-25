import type { Build } from '../kit.ts';
import { brass } from './brass.ts';
import { corgi } from './corgi.ts';
import { crab } from './crab.ts';
import { gator } from './gator.ts';
import { goat } from './goat.ts';
import { grub } from './grub.ts';
import { hawk, hawkLow } from './hawk.ts';
import { hider } from './hider.ts';
import { ink } from './ink.ts';
import { robot } from './robot.ts';
import { snake } from './snake.ts';
import { squid } from './squid.ts';
import { squonk } from './squonk.ts';
import { truck } from './truck.ts';

/** Fourteen more numbers of the wiki (2026-12-24), a file each, by the key behind `beast_`. `kit.who` says which of several of a kind in one room each is, from 0 (../prisoners.ts). */
export const SCPS: Readonly<Record<string, Build>> = {
  squonk,
  a2_robot: robot, a2_brass: brass, a2_ink: ink, a2_grub: grub, a2_hawk: hawk, a2_hawk_low: hawkLow, a2_hider: hider, a2_snake: snake,
  a3_squid: squid, a3_corgi: corgi, a3_goat: goat, a3_gator: gator, a3_truck: truck, a3_crab: crab,
};
