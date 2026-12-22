// The line each sign of a thing's own rule says (2026-12-22): in the log and the text game as it happens, and on the
// page's marks before it does.

import type { FoeSign } from "../../types.ts";

/** The cage's event that carries a sign. */
export const SIGN = "sign";

/** A sign in words: `thing` and `card` name one by its uid. */
export function signText(s: FoeSign, thing: (uid: number) => string, card: (uid: number) => string): string {
  const on = "thing" in s.on ? thing(s.on.thing) : "card" in s.on ? card(s.on.card) : "";
  switch (s.kind) {
    case "cuts":
      return `${thing(s.foe)} cuts you for ${s.n ?? 0}: ${on} is out of order.`;
    case "slips":
      return `${on} slips out between the bars as the door shuts.`;
    case "stepsOver":
      return `${on} steps over the bars as the door shuts.`;
  }
}
