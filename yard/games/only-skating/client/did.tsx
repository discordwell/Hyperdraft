// What a lost run was, small, in his museum (glass.tsx): her road by the stops she stood on, scratched into his plate, and
// her parts and her blessings, dealt from the left one after another. Each says its words when pointed at. Her cards lie
// on her board (her-board.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { blessingState } from "./bar.tsx";
import { mapGlyphs } from "./grid.tsx";
import { GODS_SAY_INK, godName } from "./offer.tsx";
import { paceOf } from "./pace.ts";
import type { SkateObs } from "./shape.tsx";
import { ART, godGlyph } from "./shape.tsx";

/** After the page: when the first is dealt, and how far apart they are. */
const DEALT = { first: 900, apart: 35, each: 160 } as const;
const DEALS = `@keyframes did-deals { from { opacity: 0; transform: translateX(-24px) rotateY(70deg); } }`;
const THING = { desk: 48, phone: 26 } as const;

type Blessing = NonNullable<SkateObs["gods"]["places"][number]["blessing"]>;

/** Her parts and her blessings, in one row no wider than `width`. */
export function HerThings(props: { readonly o: SkateObs; readonly phone: boolean; readonly width: number }) {
  const { o, phone } = props, px = THING[phone ? "phone" : "desk"], pace = paceOf(useSnap().shell.settings);
  const blessings = o.gods.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing])), all = o.run.relics.length + blessings.length;
  if (all === 0) return null;
  const step = Math.min(px + 10, (props.width - px) / Math.max(1, all - 1));
  const dealt = (i: number): CSSProperties => ({ flex: "none", display: "block", width: px, marginRight: i === all - 1 ? 0 : step - px, ...(pace === 0 ? {} : { animation: `did-deals ${DEALT.each * pace}ms var(--ride-ease) ${Math.round((DEALT.first + i * DEALT.apart) * pace)}ms backwards` }) });
  return (
    <div data-region="run-did" className="row" style={{ alignItems: "center", flexWrap: "nowrap" }}>
      <style>{DEALS}</style>
      {o.run.relics.map((p, i) => (
        <span key={p.relic} style={dealt(i)}>
          <ThingHeld thing={{ picture: ART.part(p.relic), name: p.name, text: p.text }} size={px} />
        </span>
      ))}
      {blessings.map((b, i) => (
        <span key={b.id} style={dealt(o.run.relics.length + i)}>
          <Blessed o={o} blessing={b} px={px} />
        </span>
      ))}
    </div>
  );
}

/** The stops she stood on, joined by the road, the one she fell at struck out; of an act gone by, its number, since its map is gone with it. */
export function Road(props: { readonly o: SkateObs; /** How large a stop stands. */ readonly stop: number; readonly link: number }) {
  const { act, map } = props.o.run, { stop, link } = props, glyphs = mapGlyphs();
  const stops = (map?.stops ?? []).filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  const marks: readonly { readonly key: string; readonly says: string; readonly fell: boolean; readonly draws: ReactNode }[] = [
    ...Array.from({ length: act - 1 }, (_, i) => ({ key: `act${i + 1}`, says: `Act ${i + 1}, ridden through.`, fell: false, draws: <ActGone n={i + 1} px={stop} /> })),
    ...stops.map((s, i) => ({ key: s.id, says: map?.kinds[s.kind] ?? s.kind, fell: i === stops.length - 1, draws: <Glyph name={glyphs[s.kind] ?? "unknown"} size={stop} /> })),
  ];
  return (
    <div data-region="her-road" style={{ display: "flex", alignItems: "center" }}>
      {marks.map((m, i) => (
        <span key={m.key} style={{ display: "flex", alignItems: "center", flex: "none" }}>
          {i > 0 && <span aria-hidden="true" style={{ width: link, marginInline: 3, borderTop: "2px dotted currentColor", opacity: 0.6 }} />}
          <span role="img" aria-label={m.fell ? `${m.says}. Here she fell` : m.says} data-fell={m.fell || undefined} style={{ position: "relative", display: "flex", ...(m.fell ? { color: "var(--game-rose-shade)" } : {}) }}>
            {m.draws}
            {m.fell && <span aria-hidden="true" style={{ position: "absolute", left: "-22%", right: "-22%", top: "50%", height: 3, marginTop: -1.5, background: "currentColor", transform: "rotate(-38deg)" }} />}
          </span>
        </span>
      ))}
    </div>
  );
}

function ActGone(props: { readonly n: number; readonly px: number }) {
  return (
    <span className="display" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: props.px, height: props.px, borderRadius: "50%", background: "var(--game-brass)", color: "var(--game-ink)", fontSize: Math.round(props.px * 0.7), lineHeight: 1 }}>
      {props.n}
    </span>
  );
}

function Blessed(props: { readonly o: SkateObs; readonly blessing: Blessing; readonly px: number }) {
  const { blessing: b, px } = props;
  const tip = useTip({ title: b.name, line: `${godName(b.god)}. ${blessingState(props.o.gods, b.id)}` });
  return (
    <span {...tip} role="img" aria-label={b.name} data-blessing={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: px, height: px, borderRadius: "50%", boxSizing: "border-box", color: GODS_SAY_INK, border: "var(--stroke-hair) solid currentColor" }}>
      <Glyph name={godGlyph(b.god)} size={Math.round(px * 0.62)} />
    </span>
  );
}
