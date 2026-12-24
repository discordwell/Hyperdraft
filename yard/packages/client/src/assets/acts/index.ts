// The three acts' looks (look.ts), in order.

import { act1Look } from "./act1.ts";
import { act2Look } from "./act2.ts";
import { act3Look } from "./act3.ts";
import type { ActLook } from "./look.ts";

export const looks: readonly ActLook[] = [act1Look, act2Look, act3Look];
