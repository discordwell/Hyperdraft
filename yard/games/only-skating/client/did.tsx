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

/** The stops she stood on, joined by the road, the one she fell at struck out, and what was left of the act, faint; of an act gone by, its number, since its map is gone with it. */
export function Road(props: { readonly o: SkateObs; /** How large a stop stands, the most between two of them, and the room for all. */ readonly stop: number; readonly link: number; readonly wide: number }) {
  const { act, map } = props.o.run, { stop } = props, glyphs = mapGlyphs();
  const stops = (map?.stops ?? []).filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  const left = Math.max(0, ...(map?.stops ?? []).map((s) => s.row)) - (stops.at(-1)?.row ?? 0);
  const marks: readonly { readonly key: string; readonly says: string; readonly fell: boolean; readonly draws: ReactNode }[] = [
    ...Array.from({ length: act - 1 }, (_, i) => ({ key: `act${i + 1}`, says: `Act ${i + 1}, ridden through.`, fell: false, draws: <ActGone n={i + 1} px={stop} /> })),
    ...stops.map((s, i) => ({ key: s.id, says: map?.kinds[s.kind] ?? s.kind, fell: i === stops.length - 1, draws: <Glyph name={glyphs[s.kind] ?? "unknown"} size={stop} /> })),
  ];
  // From one stop to the next: a dotted link with a little room at both ends, which a long road gives up.
  const step = Math.max(4, Math.min(props.link + 6, Math.floor((props.wide - marks.length * stop - left * stop * 0.4) / Math.max(1, marks.length + left - 1)))), end = step > 9 ? 3 : 1;
  const link: CSSProperties = { width: step - 2 * end, marginInline: end, borderTop: "2px dotted currentColor" };
  return (
    <div data-region="her-road" style={{ display: "flex", alignItems: "center" }}>
      {marks.map((m, i) => (
        <span key={m.key} style={{ display: "flex", alignItems: "center", flex: "none" }}>
          {i > 0 && <span aria-hidden="true" style={{ ...link, opacity: 0.6 }} />}
          <Stood says={m.says} fell={m.fell}>
            {m.draws}
          </Stood>
        </span>
      ))}
      {/* What was left of the act: each row of stops not come to, and the boss. */}
      {Array.from({ length: left }, (_, i) => (
        <span key={i} aria-hidden="true" style={{ display: "flex", alignItems: "center", flex: "none", opacity: 0.55 }}>
          <span style={link} />
          <span style={{ width: Math.round(stop * (i === left - 1 ? 0.62 : 0.36)), height: Math.round(stop * (i === left - 1 ? 0.62 : 0.36)), boxSizing: "border-box", border: "2px solid currentColor", borderRadius: i === left - 1 ? 1 : "50%" }} />
        </span>
      ))}
    </div>
  );
}

/** One stop of that road, with its words; the one she fell at struck out. */
function Stood(props: { readonly says: string; readonly fell: boolean; readonly children: ReactNode }) {
  const tip = useTip({ title: props.says, line: props.fell ? "Here she fell." : "" }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={props.fell ? `${props.says}. Here she fell` : props.says} data-fell={props.fell || undefined} style={{ position: "relative", display: "flex", ...(props.fell ? { color: "var(--game-rose-shade)" } : {}) }}>
      {props.children}
      {props.fell && <span aria-hidden="true" style={{ position: "absolute", left: "-22%", right: "-22%", top: "50%", height: 3, marginTop: -1.5, background: "currentColor", transform: "rotate(-38deg)" }} />}
    </span>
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
