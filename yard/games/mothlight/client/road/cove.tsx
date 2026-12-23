// The cove: rest, or work on the wings; and a warm bed for gold, slept in before either.

import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Action } from "../../../../packages/core/src/index.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { buttons } from "../../content/economy.ts";
import { bedOf } from "../../mechanics/road.ts";
import { boatOn } from "../shore.tsx";
import { HIGH, Place, pictureOf, upgradeWord, wideOf } from "./place.tsx";
import { night, roadStyle } from "./skin/look.ts";

/** The bed as the page offers it: what it does, or why it cannot be had now. */
export type Bed = { readonly key: ActionKey | null; readonly does: string };
/** Of a cove, with the Anchor Chain. */
const NO_REST = "You cannot rest";
export const restSaid = ({ rest, heals, hp, most }: { readonly rest: ActionKey | null; readonly heals: number; readonly hp: number; readonly most: number }): string =>
  heals === 0 ? "You are not hurt" : rest === null ? NO_REST : `Heal ${heals}, to ${hp + heals} of ${most}`;
export function bedShown(legal: readonly { readonly key: ActionKey; readonly action: Action }[], run: Parameters<typeof bedOf>[0], rest: number): Bed {
  const key = legal.find((l) => l.action.t === "mech" && l.action.payload === "bed")?.key ?? null;
  const { hp, gold } = bedOf(run, rest);
  return { key, does: key !== null ? `Pay ${buttons(gold)}, heal ${hp}, then choose` : rest === 0 ? "You are not hurt" : !legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest") ? NO_REST : hp === 0 ? "You have too few buttons" : "You have slept" };
}

export function Cove(props: { readonly box: DesignBox; readonly act: number; readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly bed: Bed; readonly hp: number; readonly most: number; readonly heals: number; readonly upgrades: number }) {
  // Each stands under its part of the picture; in a narrow window they draw together, clear of Pip's boat.
  const k = wideOf(props.box) / 1728, wide = Math.min(420, 444 * k - 16), clear = Math.max(0, (boatOn(props.box) * HIGH) / props.box.size.h - (436 * k - wide / 2));
  const at = (x: number) => ({ left: x * k + clear - wide / 2, width: wide });
  return (
    <Place box={props.box} region="cove" picture={pictureOf("cove", props.act)} shade={`linear-gradient(0deg, ${night(0.85)}, transparent 42%)`}>
      <style>{roadStyle}</style>
      <Do at={at(436)} actionKey={props.bed.key} control="bed" name="A warm bed" does={props.bed.does} />
      <Do at={at(880)} actionKey={props.rest} control="rest" name="Rest" does={restSaid(props)} />
      <Do at={at(1324)} actionKey={props.study} control="study" name="Practise" does={upgradeWord(props.upgrades, "Upgrade")} />
    </Place>
  );
}

function Do(props: { readonly at: { readonly left: number; readonly width: number }; readonly actionKey: ActionKey | null; readonly control: string; readonly name: string; readonly does: string }) {
  const tip = useTip({ title: props.name, line: `${props.does}.` });
  return (
    <ActionButton actionKey={props.actionKey} control={props.control} tip={tip} className="road-answer" moveOn={props.control} style={{ position: "absolute", ...props.at, top: 716, textAlign: "center", padding: "22px 24px" }}>
      <strong className="display" style={{ display: "block", fontSize: 34, fontWeight: 600 }}>{props.name}</strong>
      <span style={{ display: "block", fontSize: 21, marginTop: 6 }}>{props.does}</span>
    </ActionButton>
  );
}
