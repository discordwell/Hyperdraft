// The fall's offers at a stop, by what their keys say (mechanics/fall/gang.ts): `way:a1-net:0`, `practise:12`.

import { FALL } from "../mechanics/types.ts";
import type { PgObs } from "./shape.tsx";

const MECH = `mech:${FALL}:`;
/** The keys of the cleaners' practice. */
export const PRACTISE = `${MECH}practice:`;
/** The offer a hub key is, or null for another module's. */
export const fallPayload = (key: string): string | null => (key.startsWith(MECH) ? key.slice(MECH.length) : null);

const STEPS: readonly string[] = ["give", "practise", "out", "take"];
/** What an Unknown's way asks of her cards once it is chosen, or null while the ways themselves are open. */
export function stepOf(o: PgObs): string | null {
  if (o.screen.view !== "board") return null;
  return (o.screen.hub ?? []).map((h) => fallPayload(h.key as string)?.split(":")[0] ?? "").find((verb) => STEPS.includes(verb)) ?? null;
}
