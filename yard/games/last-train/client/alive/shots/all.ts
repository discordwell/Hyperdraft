// Every painting that has a life, by its picture's key.
import type { Shot } from "../shot.ts";
import { ACT_1 } from "./act-1.ts";
import { ACT_2 } from "./act-2.ts";
import { ACT_2_STOPS } from "./act-2-stops.ts";
import { ACT_3 } from "./act-3.ts";
import { END } from "./end.ts";
import { OPENING } from "./opening.ts";

export const SHOTS: Readonly<Record<string, Shot | undefined>> = { ...OPENING, ...ACT_1, ...ACT_2, ...ACT_2_STOPS, ...ACT_3, ...END };
