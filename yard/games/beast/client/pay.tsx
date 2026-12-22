// What the cage pays, on his tag that hangs from it, and on the tag of each cell shut (the owner's page brief,
// 2026-12-22: heads squared, "two pay 4, three pay 9", was read on the reward page, after the choice). The tag is a row
// of prices, one for each thing that could be in the cage: the one it stands at now is lit, the light moves along it as
// things run in, and a card held that sends one in rings the price it would come to.

import type { CSSProperties } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { CageView, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

type Pay = CageView["pays"]["rungs"][number];

const MONEY = game.words?.money ?? "prize money";
const PAID = "You get it when you win the fight.";
const amount = (p: Pay): string => (p.least === p.most ? String(p.least) : `${p.least} to ${p.most}`);

/** The tag's words: what each number of things pays while the cage is empty, then what one more would make it. */
export function payTip(pays: CageView["pays"]): TipWords {
  const { at, rungs } = pays;
  if (at === 0) {
    const each = rungs.slice(0, 3).map((p, i) => (i === 0 ? `1 thing shut in it pays ${amount(p)} ${MONEY}` : i === 1 ? `2 together pay ${amount(p)}` : `${i + 1} pay ${amount(p)}`));
    return { title: "What the cage pays", line: `${each.join(", ")}. ${PAID}` };
  }
  const next = rungs[at];
  return { title: `This cage pays ${amount(rungs[at - 1]!)}`, line: `${next === undefined ? "" : `One more in it before the door shuts makes it ${amount(next)}. `}${PAID}` };
}

/** The same, and what the cells shut so far pay, as the rows a phone's cage lists under a tap. */
export function payRows(pays: CageView["pays"]): readonly { readonly title: string; readonly line: string }[] {
  const shut = pays.shut.reduce((n, x) => n + x, 0);
  return [...(pays.rungs.length === 0 ? [] : [payTip(pays)]), ...(shut === 0 ? [] : [{ title: `Your shut cells pay ${shut}`, line: PAID }])];
}

/** The tag's edge, in the prize's colour. */
const EDGE = `2.5px solid ${PALETTE.pink}`;
const TAG: CSSProperties = { display: "inline-flex", alignItems: "center", background: PALETTE.paper, color: PALETTE.ink, border: EDGE, borderRadius: 3, whiteSpace: "nowrap", lineHeight: 1 };

/** The prices a phone's short tag has room for: where the cage stands, and the next two. */
const PHONE_RUNGS = 3;

/**
 * The open cage's tag, on `rect`, the cage's own box. With a card held that leaves something in the cage, its prices are
 * the ones after the play, the one the cage then comes to dashed. Regression (a first-time player, 2026-12-22): Knitted
 * for You held over the last thing loose dashed the 1 of one thing, and its Special Guest, who counts for two, lit 4.
 */
export function CagePay(props: { readonly pays: CageView["pays"]; readonly preview: PlayPreview | null; readonly rect: Rect; /** A card is held: its prices are what he weighs, and every tooltip stands clear of them. */ readonly clear?: boolean }) {
  const phone = useForm() === "phone";
  const { at, rungs: now } = props.pays;
  const tip = useTip(payTip(props.pays), { focusable: false });
  if (now.length === 0) return null;
  const after = props.preview?.pays;
  const then = after?.at ?? at;
  const same = (k: number, p: Pay): boolean => p.least === now[k - 1]!.least && p.most === now[k - 1]!.most;
  const rungs = after === undefined || then === 0 ? now : now.map((p, i) => after.rungs[i] ?? p);
  const from = phone ? Math.max(0, Math.min(at === 0 ? 0 : at - 1, rungs.length - PHONE_RUNGS)) : 0;
  const shown = rungs.slice(from, phone ? from + PHONE_RUNGS : undefined);
  const r = props.rect;
  // Where the drawing hangs it (art.tsx `openCage`): from the middle of the cage's top rail.
  const place: CSSProperties = { left: r.x + r.w * 0.42, top: r.y + Math.max(5, r.h * 0.07) + r.h * (phone ? 0.03 : 0.1), transform: "translateX(-50%)" };
  return (
    <div {...tip} role="img" aria-label={`${payTip(props.pays).title}. ${payTip(props.pays).line}`} data-cage-pays={String(at)} data-tip-clear={props.clear === true ? "" : undefined} className="display" style={{ ...TAG, position: "absolute", ...place, gap: phone ? 1 : 3, padding: phone ? "1px 2px" : "2px 5px", fontSize: phone ? 12 : 17, zIndex: 2 }}>
      <Glyph name="prize" size={phone ? 12 : 18} />
      {shown.map((p, i) => {
        const k = from + i + 1;
        const held = k === then && (then !== at || !same(k, p));
        const lit = k === at && !held;
        return (
          <span key={k} data-rung={k} {...(lit ? { "data-lit": "" } : {})} {...(held ? { "data-preview": "" } : {})} style={{ padding: phone ? "1px 3px" : "2px 5px", borderRadius: 4, border: held ? `1.5px dashed ${PALETTE.ink}` : "1.5px solid transparent", ...(lit ? { background: PALETTE.ink, color: PALETTE.paper } : {}) }}>
            <span {...(same(k, p) ? { "data-value-of": VALUE.pays(k) } : {})}>{p.least}</span>
            {p.most !== p.least && (
              <>
                –<span {...(same(k, p) ? { "data-value-of": VALUE.paysMost(k) } : {})}>{p.most}</span>
              </>
            )}
          </span>
        );
      })}
    </div>
  );
}

/** A shut cell's tag: what it pays. `i`: its place among the fight's cells; `at`: the tag's middle. */
export function CellPay(props: { readonly i: number; readonly pays: number; readonly at: { readonly x: number; readonly y: number } }) {
  const phone = useForm() === "phone";
  const tip = useTip({ title: `This cell pays ${props.pays}`, line: PAID }, { focusable: false });
  return (
    <div {...tip} role="img" aria-label={`This cell pays ${props.pays}. ${PAID}`} data-cell-pays={String(props.i)} className="display" style={{ ...TAG, position: "absolute", left: props.at.x, top: props.at.y, transform: "translate(-50%, -50%)", gap: 2, padding: phone ? "1px 3px" : "2px 5px", fontSize: phone ? 12 : 17, zIndex: 2 }}>
      <Glyph name="prize" size={phone ? 12 : 18} />
      <span data-value-of={VALUE.cellPays(props.i)}>{props.pays}</span>
    </div>
  );
}
