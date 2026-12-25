// What a run told by somebody else has that no other has (content-noir witnesses/): where that changes what one does with
// one's cards, the run's first fight says it first, on the slip its own odd rule comes out on after it (Says.tsx), with the
// teller's photograph at its head. That photograph lies at the top right in every fight, and pointing at it says the whole.

import type { ReactNode } from "react";
import type { RunView } from "@yard/core";
import type { WITNESSES } from "@yard/content-noir";
import { witnessOf } from "@yard/content-noir";
import { Portrait } from "../shared/ui/Face.tsx";
import { Drawing, Sym, TRAIT_GLYPH } from "../shared/ui/Sym.tsx";

/** Whoever tells it, the picture their face is cut from, and the sentence. */
export type Telling = { readonly id: string; readonly face: string; readonly line: string };

/** What the fight that stands says first of it: in a run's first one, of a telling that has something to say there. */
export function tellingOf(run: Pick<RunView, "act" | "day" | "tuning">): Telling | null {
  const w = witnessOf(run.tuning?.name);
  return w?.first === undefined || run.act !== 1 || run.day !== 1 ? null : { id: w.id, face: w.face, line: w.first };
}

/**
 * The sign the fight shows of it afterwards (under every man who gets up, at the hatchet's count, on his Drunk, on a price),
 * met here beside its words. Regression (a stranger with a phone, Dot's run, 2026-12-24): "gets up" under every man meant
 * nothing until it was pressed. The Fingers' way has no sign of its own.
 */
const SIGN: { readonly [id in keyof typeof WITNESSES]?: (size: number) => ReactNode } = {
  dot: (size) => <Drawing svg={TRAIT_GLYPH["gets_up"]!} size={size} name="gets_up" />,
  "mrs-abernathy": (size) => <Sym name="hatchet" size={size} />,
  "old-tuesday": (size) => <Sym name="drunk" size={size} />,
  "big-sal": (size) => <Sym name="coin" size={size} />,
};

/**
 * The sentence as its slip is reckoned with it (shared/layout/encounter.ts `slipTall`): the photograph and that sign are one
 * long word before it, and what the photograph takes of the second row (styles.ts `.enc-says-teller`) is one after it.
 */
export const tellerWords = (line: string): string => `${"#".repeat(11)} ${line} ${"#".repeat(6)}`;

/** The photograph at the head of those words, and the sign after it. */
export function TellerHead(props: { readonly telling: Telling; readonly act: number; /** The slip's letters, in pixels. */ readonly size: number }) {
  const sign = SIGN[props.telling.id as keyof typeof WITNESSES];
  return (
    <>
      <span className="enc-says-teller" aria-hidden="true">
        <Portrait art={props.telling.face} act={props.act} />
      </span>
      {sign !== undefined && <span className="enc-sign-head" aria-hidden="true">{sign(props.size * 1.25)}</span>}
    </>
  );
}
