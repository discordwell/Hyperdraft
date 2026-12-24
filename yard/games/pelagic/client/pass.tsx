// PASS on a reward's cards: one press takes none, and pays (core `CardChoice.pass`; the owner, 2026-12-22: a pass heals 4
// and gives 15 catch, in one press). What it pays now stands on the button: none of the heal while she is whole.

import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { VALUE } from "./shape.tsx";

export type Pays = { readonly health: number; readonly gold: number };

export const PASS_WORDS = {
  pass: "PASS",
  heal: (n: number) => `Heal ${n}`,
  catch: (n: number) => `+${n} catch`,
  tip: (p: Pays) => ({ title: "Pass", line: `Take no card.${p.health > 0 ? ` You heal ${p.health} and get ${p.gold} catch.` : ` You get ${p.gold} catch.`}` }),
} as const;

export function Pass(props: { readonly k: ActionKey; readonly pays: Pays; readonly tap: number }) {
  const { k, pays } = props;
  const tip = useTip(PASS_WORDS.tip(pays));
  const says = (of: string, n: number) => saysAttrs({ what: "gains", of, n, on: [k] });
  return (
    <ActionButton actionKey={k} tip={tip} moveOn="skip" style={{ minHeight: props.tap, minWidth: 2 * props.tap, display: "inline-flex", alignItems: "center", gap: 12, whiteSpace: "nowrap" }}>
      <span>{PASS_WORDS.pass}</span>
      <span style={{ fontSize: "var(--fs-sm)", textTransform: "none", letterSpacing: 0 }}>
        {pays.health > 0 && (
          <>
            <span {...says(VALUE.hp, pays.health)}>{PASS_WORDS.heal(pays.health)}</span>,{" "}
          </>
        )}
        <span {...says(VALUE.gold, pays.gold)}>{PASS_WORDS.catch(pays.gold)}</span>
      </span>
    </ActionButton>
  );
}
