// The screen truth plants' pages (harness/checks/screen/truth.ts): the first game's exhaust choice at 1280 by 720 with
// the state the facts step reads beside it (loops/held.ts), held as the page draws it, so the page passes until a plant
// breaks it. The base was taken before the facts carried the state; its held figures and legal keys are read back from
// what it draws: every status chip under its owner, each intent's hit chips, and every enabled control's action.

import type { FrameFactsV1 } from "../../checks/screen/facts.ts";
import type { FigureHeld } from "../../checks/screen/truth.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrame } from "./base.ts";

export const SIZE = "1280x720";

/** The exhaust choice, its page at SIZE holding the state as drawn. */
export function truthBase(): { readonly frame: BaseFrame; readonly page: Mutable<FrameFactsV1> & { legal: string[]; held: FigureHeld[] } } {
  const frame = baseFrame("exhaust");
  const page = frame.pages[SIZE] as Mutable<FrameFactsV1> & { legal: string[]; held: FigureHeld[] };
  const owners = [...new Set([...page.statuses.map((s) => s.owner), ...page.intents.filter((i) => /^\d+$/.test(i.of)).map((i) => i.of)])];
  page.held = owners.map((figure) => {
    const row = page.intents.find((i) => i.of === figure);
    return {
      figure,
      statuses: Object.fromEntries(page.statuses.filter((s) => s.owner === figure).map((s) => [s.status, s.shown ?? 1])),
      intent: row === undefined ? null : { unread: false, chips: row.chips.map((c) => ({ glyph: c.sym ?? "chip", n: c.hit, times: c.hits ?? 1 })) },
    };
  });
  page.legal = page.controls.flatMap((c) => (c.attrs["action-key"] !== undefined ? [c.attrs["action-key"]] : []));
  return { frame, page };
}
