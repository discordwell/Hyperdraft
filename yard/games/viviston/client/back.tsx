// Whoever comes back because of a choice: their small face, at the stop of the chart where they stand and at the choice that brings them, and nothing there of what they will offer (asked for so, 2026-12-24).

import type { CSSProperties } from "react";
import { useRef } from "react";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { url } from "../look/art.ts";
import type { Round } from "../look/people.ts";
import type { Coming } from "../rules/types.ts";
import type { BackId } from "../story/signals.ts";
import { painted } from "./art.ts";
import { Face } from "./marks.tsx";
import { COMES_BACK } from "./say.ts";

/** Whose face it is: somebody who can also be aboard, or a round window over a picture, as in `look/people.ts`. The sentry is known by the nose of his ship and the teacher by her book as long as nobody has painted their faces. */
type Whose = { readonly person: string } | { readonly src: () => string | null; readonly round: Round; /** The picture turned round its middle, in degrees. */ readonly turn?: number };
const WHOSE = {
  /* the arm you paid for: she herself is pale (chosen by the lead, 2026-12-24) */ maudBack: { src: () => url("who-maud"), round: [0.29, 0.61, 0.46] }, wilfWrites: { person: "wilf" }, wilfBack: { person: "wilf" }, usherAgain: { person: "usher" }, usherLast: { person: "usher" },
  armBack: { src: () => url("whole-dock-master"), round: [0.415, 0.2, 0.44] },
  supperPaid: { src: () => url("box-knocked"), round: [0.79, 0.196, 0.39] },
  blanketBack: { src: () => url("sentry"), round: [0.17, 0.056, 0.36], turn: -35 },
  register: { src: () => painted("deed/logbook"), round: [0.52, 0.37, 0.6] },
} as const satisfies Readonly<Record<BackId, Whose>>;

export function BackFace({ id, size }: { readonly id: string; readonly size: number }) {
  const whose: Whose | undefined = (WHOSE as Readonly<Record<string, Whose>>)[id];
  if (whose === undefined) return null;
  if ("person" in whose) return <Face id={whose.person} size={size} />;
  const { round: [x, y, wide], turn = 0 } = whose, w = size / wide, src = whose.src();
  return <span className="hf-photo" style={{ width: size, height: size }}>{src !== null && <img src={src} alt="" draggable={false} style={{ position: "absolute", maxWidth: "none", width: w, left: size / 2 - x * w, top: size / 2 - y * w, rotate: `${turn}deg`, transformOrigin: `${x * w}px ${y * w}px` }} />}</span>;
}

/** The sign of a choice that brings them back, beside its other gains: who, and when. Pointing at it says where. */
function Sign({ of, size }: { readonly of: Coming; readonly size: number }) {
  const el = useRef<HTMLSpanElement>(null), when = COMES_BACK.when(of);
  const tip = useTip({ title: when.charAt(0).toUpperCase() + when.slice(1), line: COMES_BACK.where(of) }, { focusable: false, /* a tap on it is the choice's, and a finger that is held explains */ acts: true, /* it lies over no word of that choice */ anchor: () => el.current?.closest<HTMLElement>(".hf-choice") ?? el.current });
  return <span ref={el} {...tip} className="hf-back" data-back={of.id} style={{ "--face": `${size}px` } as CSSProperties}><BackFace id={of.id} size={size} /><b>{when}</b></span>;
}
export const Backs = ({ of, phone }: { readonly of: readonly Coming[]; readonly phone: boolean }) => (of.length === 0 ? null : <span className="hf-backs">{of.map((x) => <Sign key={x.id} of={x} size={phone ? 24 : 38} />)}</span>);
