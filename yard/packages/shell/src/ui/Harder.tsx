// What runs won on Hard have added to it, as he sees it (session/harder.ts): a minus and a plus at the button that begins a run
// on Hard; the rules in plain sentences, readable without pointing at anything; what the run on the page is called, with its
// rules, on the bar and in the menu; and the line that says that one more is open, on the page of the run that opened it. Each
// draws nothing in a game with no such rules, and before the first of them is open. A game that says the rules on its title
// in a way of its own (a list in its picture) leaves `HardRules` out and draws `store.hard()`.

import type { CSSProperties } from "react";
import { useState } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { HardRule } from "../session/harder.ts";
import { ruleSays } from "../session/harder.ts";
import { levelName } from "../session/past.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "./Button.tsx";
import { useTip } from "./Tip.tsx";

/** A rule: its name, where it has one, and what it does. */
export const Rule = ({ of }: { readonly of: HardRule }) => <>{of.name !== undefined && <b>{of.name} </b>}{of.says}</>;

/** The minus and the plus at the button of Hard: down to Hard as it is, and up to the last that is open. `each`: the style of both. */
export function HardSteps(props: { readonly style?: CSSProperties | undefined; readonly each?: CSSProperties | undefined }) {
  const store = useStore(), phone = useForm() === "phone";
  useSnap();
  const now = store.hard();
  if (now === null) return null;
  const { at, open } = now, size = phone ? PHONE.tap : 36, all = store.game.harder!, last = now.rules.at(-1), next = all[at];
  const step = (by: -1 | 1, sign: string, says: string, off: boolean) => (
    <TipButton words={{ title: levelName("hard", at + (off ? 0 : by)), line: says }} data-control={by < 0 ? "hard-down" : "hard-up"} aria-label={off ? says : `Play ${levelName("hard", at + by)}`} disabled={off} onClick={() => store.stepHard(by)} style={{ flex: 1, minWidth: size, minHeight: size, padding: 0, textAlign: "center", ...props.each }}>
      {sign}
    </TipButton>
  );
  return (
    <div role="group" aria-label={`How much harder: ${levelName("hard", at)} of ${open}`} data-region="hard-steps" style={{ display: "flex", gap: 8, ...props.style }}>
      {step(-1, "\u2212", at === 0 ? "This is Hard as it is." : `Without: ${ruleSays(last!)}`, at === 0)}
      {step(1, "+", at < open ? ruleSays(next!) : next === undefined ? "There are no more." : `Win on ${levelName("hard", at)} to open the next one.`, at === open)}
    </div>
  );
}

/** The rules he plays under on Hard now, the newest first. `most`: so many of them, and the rest by a press on "and 2 more". */
export function HardRules(props: { readonly most?: number | undefined; readonly style?: CSSProperties | undefined }) {
  const store = useStore(), [all, setAll] = useState(false);
  useSnap();
  const now = store.hard();
  if (now === null || now.at === 0) return null;
  const rules = now.rules.toReversed(), shown = all ? rules : rules.slice(0, props.most), more = rules.length - shown.length;
  return (
    <div data-region="hard-rules" style={{ textAlign: "left", fontSize: "var(--fs-md)", lineHeight: 1.3, ...props.style }}>
      {shown.map((r, i) => (
        <p key={r.variant} style={{ margin: i === 0 ? 0 : "4px 0 0" }}>
          {i === 0 && now.fresh && <b data-region="hard-new">New: </b>}
          <Rule of={r} />
        </p>
      ))}
      {more > 0 && (
        <TipButton words={{ title: levelName("hard", now.at), line: "Shows all of its rules." }} data-control="hard-more" onClick={() => setAll(true)} style={{ marginTop: 4, padding: "0 10px" }}>
          {`and ${more} more`}
        </TipButton>
      )}
    </div>
  );
}

/** What the run on the page is called where it is harder than Hard, on its bar; pointing at it, or a tap, lists the rules. */
export function LevelMark(props: { readonly style?: CSSProperties | undefined }) {
  const store = useStore(), phone = useForm() === "phone";
  useSnap();
  const level = store.runLevel();
  const tip = useTip({ title: level?.name ?? "", line: (level?.rules ?? []).map(ruleSays).join("\n") });
  if (level === null) return null;
  return (
    <span {...tip} role="img" aria-label={`${level.name}. ${level.rules.map(ruleSays).join(" ")}`} data-region="level" style={{ display: "inline-flex", alignItems: "center", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap } : {}), ...props.style }}>
      {level.name}
    </span>
  );
}

/** On the page of a run that was won: that one more is open, and what it does. */
export function OpenedLine(props: { readonly style?: CSSProperties | undefined }) {
  const store = useStore();
  useSnap();
  const opened = store.ended()?.end?.opened, rule = opened === undefined ? undefined : store.game.harder?.[opened - 1];
  if (opened === undefined || rule === undefined) return null;
  return (
    <p data-region="opened" role="status" style={{ margin: 0, textWrap: "balance", ...props.style }}>
      <b>{levelName("hard", opened)} is open.</b>
      <br />
      <Rule of={rule} />
    </p>
  );
}
