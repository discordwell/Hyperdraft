// The tricks that stay with Maren "for the rest of the fight" (the fall's `kept`), each a small round picture of its card
// under her life, its words when pointed at or tapped. Regression (the player of 2026-12-22): a False Bottom played was
// shown nowhere after, and the hunter only lost health each time a follower joined.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { KeptView } from "../mechanics/fall/observe.ts";
import { idOf } from "../mechanics/fall/data.ts";
import type { Measure } from "./board/measure.ts";
import { lifeBox, lifeLeft } from "./board/measure.ts";
import { asItIs } from "./cards.tsx";
import { ART, THING } from "./shape.tsx";

/** The same trick held twice is one picture and how many. */
export function byTrick(kept: readonly KeptView[]): readonly { readonly held: KeptView; readonly n: number }[] {
  const out: { held: KeptView; n: number }[] = [];
  for (const held of kept) {
    const same = out.find((x) => x.held.kind === held.kind && x.held.tier === held.tier && saidNow(x.held) === saidNow(held));
    if (same === undefined) out.push({ held, n: 1 });
    else same.n += 1;
  }
  return out;
}

const saidNow = (k: KeptView): string => (k.counts.length === 0 ? k.text : `${k.text} (${k.counts.map((x) => `${x.n} ${x.says}`).join(", ")})`);

function Trick(props: { readonly held: KeptView; readonly n: number; readonly size: number; readonly phone: boolean }) {
  const { held, n, size, phone } = props;
  const tip = useTip({ title: n === 1 ? held.name : `${held.name}, ${n} of them`, line: saidNow(held) }, { page: THING.card(idOf(held.kind)) });
  const room: CSSProperties = phone ? { minWidth: PHONE.tap, minHeight: PHONE.tap, justifyContent: "center" } : {};
  return (
    <span {...asItIs({ card: idOf(held.kind), tier: held.tier })} style={{ display: "inline-flex" }}>
      <span {...tip} role="img" aria-label={n === 1 ? held.name : `${held.name}, ${n} of them`} data-kept-trick={held.kind} style={{ position: "relative", display: "inline-flex", alignItems: "center", pointerEvents: "auto", ...room }}>
        <span style={{ width: size, height: size, boxSizing: "border-box", borderRadius: "50%", overflow: "hidden", border: "2.5px solid var(--game-glow)", boxShadow: "0 0 0 2px var(--ink)" }}>
          <Art artKey={ART.card(idOf(held.kind))} w={size} h={size} fit="cover" />
        </span>
        {n > 1 && <span className="display" style={{ position: "absolute", right: phone ? 0 : -6, bottom: phone ? 4 : -4, padding: "1px 5px", borderRadius: 99, background: "var(--ink)", color: "var(--paper)", border: "1.5px solid var(--line)", fontSize: 12, lineHeight: 1 }}>{n}</span>}
      </span>
    </span>
  );
}

/** Under her life, on the water at `stage`. */
export function KeptTricks(props: { readonly kept: readonly KeptView[]; readonly stage: Rect; readonly u: Measure; readonly phone: boolean }) {
  const { kept, stage, u, phone } = props;
  if (kept.length === 0) return null;
  const box = lifeBox(u, { moves: true, doubt: true, marks: 1 });
  const left = stage.x + lifeLeft(u, u.marenBar.x, box, true) + (phone ? 0 : 8);
  return (
    <div data-region="kept" className="row" style={{ position: "absolute", left, top: stage.y + u.marenBar.y * u.k + box.h / 2 + (phone ? 0 : 10), width: phone ? 3 * PHONE.tap : 124, gap: phone ? 0 : 10, rowGap: phone ? 0 : 8, flexWrap: "wrap", alignItems: "center", zIndex: 3, pointerEvents: "none" }}>
      {byTrick(kept).map((x) => <Trick key={x.held.card} held={x.held} n={x.n} size={phone ? 26 : 44} phone={phone} />)}
    </div>
  );
}
