// What somebody is told who passed the Tutorial by: a few lines, each once on this device, at the moment it would have helped, and gone with the
// next press. In the Tutorial the same moments come, and are told there.

import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { storageKey } from "../../../packages/shell/src/game.ts";
import { HAND, LIMIT } from "../content/limit.ts";
import { SPENT } from "../content/signs.ts";

const SAYS = {
  // As a turn begins with tokens spent.
  out: (when: string, full: number) => `${SPENT} You have ${full} again ${when}.`,
  // The first card he looks at that has a word of the rules on it: a reader found that they are explained after 22 minutes (12-25).
  words: (_: string, __: number, phone: boolean) => `${phone ? "Hold a finger on" : "Right click"} a card to see what its words mean, and what it can become.`,
  // Nothing in the hand can be played any more, with a present to open.
  dry: (_: string, full: number, __: boolean, cards: number) => `Too few tokens? Open a present: ${full} tokens and ${cards} new cards.`,
  // On the first map (the Mac for the owner, 2026-12-25, in these words: a stranger did not see that a house is a fight).
  house: () => "A lit house is a fight. Win it, and you can give the developer a present.",
  desk: () => "You open these presents in a fight. If you give one away here, you have 1 fewer.",
} as const;
export type HintId = keyof typeof SAYS;

/** Whether the moment has come for the first time: it is remembered then, told or not. */
function useFirst(id: HintId, now: boolean): boolean {
  const store = useStore(), [on, setOn] = useState(false);
  useEffect(() => {
    if (!now) return setOn(false);
    try {
      const kept = store.deviceStore(), key = storageKey(store.game.ns, "hinted"), had = (kept?.getItem(key) ?? "").split(" ");
      if (had.includes(id)) return;
      kept?.setItem(key, [...had, id].join(" ").trim());
    } catch {
      // A store that refuses: it is told in each fight.
    }
    if (store.inTutorial() === null) setOn(true);
  }, [now]);
  useEffect(() => {
    if (!on) return;
    const off = (): void => setOn(false);
    addEventListener("pointerdown", off, true);
    addEventListener("keydown", off, true);
    return () => { removeEventListener("pointerdown", off, true); removeEventListener("keydown", off, true); };
  }, [on]);
  return on;
}

export function Hint(props: { readonly id: HintId; readonly now: boolean; /** When the clock resets. */ readonly whole?: string; /** So many tokens a reset gives here. */ readonly full?: number | undefined; readonly cards?: number | undefined; readonly phone: boolean; readonly style: CSSProperties }) {
  const { phone } = props;
  return useFirst(props.id, props.now) ? <div className="tip santa-in" role="status" data-region="hint" data-table="" data-words="line" style={{ position: "absolute", zIndex: "calc(var(--z-live) + 1)", pointerEvents: "none", padding: phone ? "2px 9px" : "4px 13px", fontSize: phone ? 15 : 19, fontWeight: 700, lineHeight: 1.25, background: "var(--game-snow)", color: "var(--game-ink)", ...props.style }}>{SAYS[props.id](props.whole ?? "", props.full ?? LIMIT, phone, props.cards ?? HAND)}</div> : null;
}
