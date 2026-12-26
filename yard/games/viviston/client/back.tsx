// Whoever comes back because of a choice: their small face, at the stop of the chart where they stand and at the choice that brings them, and nothing there of what they will offer (asked for so, 2026-12-24).

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { COME_BACK } from "../look/people.ts";
import type { Coming } from "../rules/types.ts";
import type { BackId } from "../story/signals.ts";
import { Face, Small } from "./marks.tsx";
import { COMES_BACK } from "./say.ts";

/** Who of them can also be aboard; the others are in `look/people.ts`. */
const ABOARD: Readonly<Record<Exclude<BackId, keyof typeof COME_BACK>, string>> = { wilfWrites: "wilf", wilfBack: "wilf", usherAgain: "usher", usherLast: "usher", claireAsked: "claire" };

export function BackFace({ id, size }: { readonly id: string; readonly size: number }) {
  const who = (ABOARD as Readonly<Record<string, string>>)[id];
  return who !== undefined ? <Face id={who} size={size} /> : id in COME_BACK ? <Small id={id} size={size} /> : null;
}

/** The sign of a choice that brings them back, beside its other gains: who, and when. Pointing at it says where. */
function Sign({ of, size }: { readonly of: Coming; readonly size: number }) {
  const el = useRef<HTMLSpanElement>(null), when = COMES_BACK.when(of);
  const tip = useTip({ title: when, line: COMES_BACK.where(of) }, { focusable: false, /* a tap on it is the choice's, and a finger that is held explains */ acts: true, /* it lies over no word of that choice */ anchor: () => el.current?.closest<HTMLElement>(".hf-choice") ?? el.current });
  return <span ref={el} {...tip} className="hf-back" data-back={of.id} style={{ "--face": `${size}px` } as CSSProperties}><BackFace id={of.id} size={size} /><b>{when}</b></span>;
}
export const Backs = ({ of, phone }: { readonly of: readonly Coming[]; readonly phone: boolean }) => (of.length === 0 ? null : <span className="hf-backs">{of.map((x) => <Sign key={x.id} of={x} size={phone ? 24 : 38} />)}</span>);
