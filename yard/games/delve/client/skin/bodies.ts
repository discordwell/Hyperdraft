// Who of the hill has a body of its own, by its content id (`hod`). Every other is built from its family's parts (cast.ts).

import { climber } from "./climber.ts";
import { denMother } from "./den-mother.ts";
import type { Body } from "./joints.ts";
import { MEN } from "./men.ts";
import { STONES } from "./old-stones.ts";

const BODIES: Readonly<Record<string, Body>> = { ...MEN, ...STONES, climber, dam: denMother };
export const bodyOf = (name: string): Body | undefined => (Object.hasOwn(BODIES, name) ? BODIES[name] : undefined);
