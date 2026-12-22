// The cove: rest, or work on the wings; and a warm bed for gold, slept in before either.

import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import type { Action } from "../../../../packages/core/src/index.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { bedOf } from "../../mechanics/road.ts";
import { Place, pictureOf, upgradeWord, wideOf } from "./place.tsx";
import { night, roadStyle, shadowText } from "./skin/look.ts";

/** The bed as the page offers it: what it does, or why it cannot be had now. */
export type Bed = { readonly key: ActionKey | null; readonly does: string };
export function bedShown(legal: readonly { readonly key: ActionKey; readonly action: Action }[], run: Parameters<typeof bedOf>[0], rest: number): Bed {
  const key = legal.find((l) => l.action.t === "mech" && l.action.payload === "bed")?.key ?? null;
  const { hp, gold } = bedOf(run, rest);
  return { key, does: key !== null ? `Pay ${gold} gold, heal ${hp}, then choose` : rest === 0 ? "You are not hurt" : hp === 0 ? "You have no gold for it" : "You have slept" };
}

export function Cove(props: { readonly box: DesignBox; readonly act: number; readonly rest: ActionKey | null; readonly study: ActionKey | null; readonly bed: Bed; readonly hp: number; readonly most: number; readonly heals: number; readonly upgrades: number }) {
  const k = wideOf(props.box) / 1728;
  return (
    <Place box={props.box} region="cove" picture={pictureOf("cove", props.act)} shade={`linear-gradient(0deg, ${night(0.85)}, transparent 42%)`}>
      <style>{roadStyle}</style>
      <h2 className="display" style={{ position: "absolute", left: 0, right: 0, top: 44, margin: 0, textAlign: "center", fontSize: 50, textShadow: shadowText }}>A quiet cove</h2>
      <Do x={864 * k} y={556} actionKey={props.bed.key} control="bed" name="A warm bed" does={props.bed.does} />
      <Do x={620 * k} y={716} actionKey={props.rest} control="rest" name="Rest" does={props.heals > 0 ? `Heal ${props.heals}, to ${props.hp + props.heals} of ${props.most}` : "You are not hurt"} />
      <Do x={1108 * k} y={716} actionKey={props.study} control="study" name="Mend your wings" does={upgradeWord(props.upgrades, "Upgrade")} />
    </Place>
  );
}

function Do(props: { readonly x: number; readonly y: number; readonly actionKey: ActionKey | null; readonly control: string; readonly name: string; readonly does: string }) {
  const tip = useTip({ title: props.name, line: `${props.does}.` });
  return (
    <ActionButton actionKey={props.actionKey} control={props.control} tip={tip} className="road-answer" moveOn={props.control} style={{ position: "absolute", width: 420, left: props.x - 210, top: props.y, textAlign: "center", padding: "22px 24px" }}>
      <strong className="display" style={{ display: "block", fontSize: 34, fontWeight: 600 }}>{props.name}</strong>
      <span style={{ display: "block", fontSize: 21, marginTop: 6 }}>{props.does}</span>
    </ActionButton>
  );
}
