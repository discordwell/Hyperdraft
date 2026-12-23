// What a lost run was, laid down small at the end of it under the words (end.tsx): her road by the stops she stood on,
// every card of her deck, her parts and her blessings, dealt from the left one after another. Each says its words when
// pointed at.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { blessingState } from "./bar.tsx";
import { mapGlyphs } from "./grid.tsx";
import { GODS_SAY_INK, godName } from "./offer.tsx";
import { paceOf } from "./pace.ts";
import type { SkateObs } from "./shape.tsx";
import { ART, godGlyph } from "./shape.tsx";

/** After the page: when the first is dealt, how far apart they are, and when the last must lie, however many there are. */
const DEALT = { first: 300, apart: 35, last: 1040, each: 160 } as const;
const DEALS = `@keyframes did-deals { from { opacity: 0; transform: translateX(-24px) rotateY(70deg); } }`;
const SIZE = { desk: { card: { w: 60, h: 82 }, row: 24, stop: 30, link: 14, thing: 44, gap: 16 }, phone: { card: { w: 26, h: 36 }, row: 40, stop: 18, link: 6, thing: 26, gap: 5 } } as const;

type Size = (typeof SIZE)[keyof typeof SIZE];
type Blessing = NonNullable<SkateObs["gods"]["places"][number]["blessing"]>;

/** `width`: the room it has across the page. */
export function Did(props: { readonly o: SkateObs; readonly phone: boolean; readonly width: number }) {
  const { o, phone } = props, at = SIZE[phone ? "phone" : "desk"], pace = paceOf(useSnap().shell.settings);
  const blessings = o.gods.places.flatMap((p) => (p.blessing === null ? [] : [p.blessing]));
  const deck = o.run.deck, all = deck.length + o.run.relics.length + blessings.length;
  const apart = Math.min(DEALT.apart, (DEALT.last - DEALT.first) / Math.max(1, all));
  const dealt = (i: number): CSSProperties => ({ flex: "none", display: "block", transformOrigin: "0 100%", ...(pace === 0 ? {} : { animation: `did-deals ${DEALT.each * pace}ms var(--ride-ease) ${Math.round((DEALT.first + i * apart) * pace)}ms backwards` }) });
  const rows = Array.from({ length: Math.ceil(deck.length / at.row) }, (_, r) => deck.slice(r * at.row, (r + 1) * at.row));
  return (
    <div data-region="run-did" className="col" style={{ alignItems: "flex-start", gap: at.gap, width: props.width }}>
      <style>{DEALS}</style>
      <Road o={o} at={at} />
      <div data-region="her-cards" className="col" style={{ alignItems: "flex-start", gap: 4 }}>
        {rows.map((row, r) => {
          const step = Math.min(at.card.w + 4, (props.width - at.card.w) / Math.max(1, row.length - 1));
          return (
            <div key={r} style={{ display: "flex", height: at.card.h }}>
              {row.map((c, i) => (
                <span key={c.uid} style={{ ...dealt(r * at.row + i), width: at.card.w, marginRight: i === row.length - 1 ? 0 : step - at.card.w }}>
                  <SmallCard card={c} {...at.card} />
                </span>
              ))}
            </div>
          );
        })}
      </div>
      {all > deck.length && (
        <div className="row" style={{ alignItems: "center", gap: phone ? 6 : 10 }}>
          {o.run.relics.map((p, i) => (
            <span key={p.relic} style={dealt(deck.length + i)}>
              <ThingHeld thing={{ picture: ART.part(p.relic), name: p.name, text: p.text }} size={at.thing} />
            </span>
          ))}
          {blessings.map((b, i) => (
            <span key={b.id} style={dealt(deck.length + o.run.relics.length + i)}>
              <Blessed o={o} blessing={b} px={at.thing} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** The stops she stood on, joined by the road, the one she fell at struck out; of an act gone by, its number, since its map is gone with it. */
function Road(props: { readonly o: SkateObs; readonly at: Size }) {
  const { act, map } = props.o.run, { stop, link } = props.at, glyphs = mapGlyphs();
  const stops = (map?.stops ?? []).filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  const marks: readonly { readonly key: string; readonly says: string; readonly fell: boolean; readonly draws: ReactNode }[] = [
    ...Array.from({ length: act - 1 }, (_, i) => ({ key: `act${i + 1}`, says: `Act ${i + 1}, ridden through.`, fell: false, draws: <ActGone n={i + 1} px={stop} /> })),
    ...stops.map((s, i) => ({ key: s.id, says: map?.kinds[s.kind] ?? s.kind, fell: i === stops.length - 1, draws: <Glyph name={glyphs[s.kind] ?? "unknown"} size={stop} /> })),
  ];
  return (
    <div data-region="her-road" style={{ display: "flex", alignItems: "center" }}>
      {marks.map((m, i) => (
        <span key={m.key} style={{ display: "flex", alignItems: "center", flex: "none" }}>
          {i > 0 && <span aria-hidden="true" style={{ width: link, marginInline: 3, borderTop: "2px dotted var(--game-line)" }} />}
          <span role="img" aria-label={m.fell ? `${m.says}. Here she fell` : m.says} data-fell={m.fell || undefined} style={{ position: "relative", display: "flex", color: m.fell ? "var(--game-rose)" : "var(--game-bone)" }}>
            {m.draws}
            {m.fell && <span aria-hidden="true" style={{ position: "absolute", left: "-22%", right: "-22%", top: "50%", height: 3, marginTop: -1.5, background: "var(--game-rose)", transform: "rotate(-38deg)" }} />}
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

/** A card as small as a stamp: its picture in its rarity's edge. */
function SmallCard(props: { readonly card: CardFaceView & { readonly card: string }; readonly w: number; readonly h: number }) {
  const { card, w, h } = props;
  const tip = useTip({ title: card.name, line: card.text });
  return (
    <span {...tip} role="img" aria-label={card.name} data-small-card={card.card} style={{ display: "block", width: w, height: h, boxSizing: "border-box", overflow: "hidden", borderRadius: 4, border: `2px solid var(--rarity-${card.rarity})`, background: "var(--back)", boxShadow: "-3px 0 6px var(--shadow)" }}>
      <Art artKey={ART.card(card.card)} w={w - 4} h={h - 4} fit="cover" />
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
