// A card of the hand drawn narrow, where its rules would be too small to read: its cost, its picture, its name whole on a
// line of its own, and what it gives as marks (game.ts `CardFace.marks`), a mark's glyph and its number. Its rules are
// read in the look (Look.tsx). In a fan it stands inside the part of it the next card leaves in sight.

import type { CSSProperties, PointerEvent } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace, SlotAt } from "../../game.ts";
import type { Says } from "../../page.ts";
import { saysAttrs } from "../../page.ts";
import { useForm } from "../../app/box.ts";
import { useStore } from "../../app/context.tsx";
import { Art } from "../Art.tsx";
import { useFontsIn } from "../fonts.ts";
import { Glyph } from "../Glyph.tsx";
import { CardAlso, framePath, useFlying } from "../card/Card.tsx";
import { setCardFace } from "../card/faces.ts";
import { RarityCorner, rarityFrame } from "../card/rarity.tsx";

/** The name's sizes, the largest that stands whole first; the last is the smallest word a hand shows. */
const NAME_PX = [18, 17, 16, 15, 14] as const;
const NAME_LINE = 1.12;
const NAME_LINES = 3;
/** In a fan, the least in sight that a name is written in. */
const NAME_ROOM = 56;
const PAD = 5;
const DISC = 26;
const MARK = { glyph: 20, text: 19 } as const;
/** The least height that holds a picture, a name of two lines and a row of marks. A lower face leaves its marks out. */
const MARKS_AT = 96;

/** The name at the largest size at which its words stand whole on at most three lines; a longer word is drawn condensed. */
function Name(props: { readonly title: string; readonly room: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fonts = useFontsIn();
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    el.style.transform = "";
    for (const px of NAME_PX) {
      el.style.fontSize = `${px}px`;
      if (el.scrollWidth <= props.room + 0.5 && el.scrollHeight <= Math.ceil(px * NAME_LINE * NAME_LINES) + 1) return;
    }
    if (el.scrollWidth > props.room) el.style.transform = `scaleX(${props.room / el.scrollWidth})`;
  }, [props.title, props.room, fonts]);
  return (
    <span ref={ref} data-card-name="true" className="display" style={{ width: props.room, fontSize: 14, lineHeight: NAME_LINE, letterSpacing: 0, textAlign: "center", textWrap: "balance", transformOrigin: "left center" }}>
      {props.title}
    </span>
  );
}

export function NarrowFace(props: {
  readonly face: CardFace;
  readonly w: number;
  readonly h: number;
  readonly inSight: number;
  readonly playable: boolean;
  readonly selected?: boolean;
  readonly zone?: string;
  readonly says?: Says | null | undefined;
  readonly onPointerDown?: ((e: PointerEvent<HTMLDivElement>) => void) | undefined;
  readonly style?: CSSProperties;
}) {
  const f = props.face;
  const { w, h } = props;
  const slots = useStore().skin.card;
  const at: SlotAt = { form: useForm(), w };
  const flying = useFlying(f.uid);
  const el = useRef<HTMLDivElement>(null);
  // Its whole words and its page, for the explanation of the control round it (card/faces.ts).
  useLayoutEffect(() => {
    if (el.current !== null) setCardFace(el.current, f);
  });
  const own = slots?.whole?.({ face: f, w, h, zone: props.zone ?? null, narrow: true, inSight: props.inSight, playable: props.playable, selected: props.selected === true, tips: false, says: props.says ?? null, readAt: 0, onCut: undefined });
  const radius = Math.min(10, w / 12);
  const room = Math.max(DISC, Math.min(w, props.inSight) - 2 * PAD);
  const says = props.says === null || props.says === undefined ? {} : saysAttrs(props.says);
  const rows = f.marks ?? (f.glyph === null ? [] : [[{ glyph: f.glyph }]]);
  const title = `${f.title}${f.upgraded ? "+" : ""}`;
  const cost = slots?.cost !== undefined ? slots.cost(f, at) : f.cost === null ? null : (
    <span className="card-cost display" data-playable={props.playable ? "true" : "false"} aria-label={`costs ${f.cost}${props.playable ? "" : ", cannot be played now"}`} style={{ width: DISC, height: DISC, fontSize: 20 }}>
      {f.cost}
    </span>
  );
  return (
    <div
      ref={el}
      className="card"
      data-card={f.title}
      data-card-uid={f.uid}
      data-card-zone={props.zone}
      data-card-kind={f.kind}
      data-card-spine=""
      data-rarity={f.rarity}
      data-upgraded={f.upgraded ? "true" : undefined}
      data-tier={f.tier}
      data-thing={f.id === undefined ? undefined : `c:${f.id}`}
      data-selected={props.selected === true ? "true" : undefined}
      onPointerDown={props.onPointerDown}
      style={{ position: "relative", width: w, height: h, color: "var(--on-card)", ...props.style, ...(flying ? { visibility: "hidden" } : {}) }}
    >
      {own ?? (
        <>
          <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }} aria-hidden="true">
            <path d={framePath(w, h, 3, radius)} style={{ fill: "var(--card)", stroke: (slots?.frame === "game" ? null : rarityFrame(f.rarity)) ?? "var(--card-frame)", strokeWidth: 3 }} />
            {f.upgraded && <path d={framePath(w - 10, h - 10, 1.5, Math.max(1, radius - 4))} transform="translate(5 5)" style={{ fill: "none", stroke: "var(--card-frame)", strokeWidth: 1.5 }} />}
          </svg>
          {slots?.rarity === undefined ? <RarityCorner rarity={f.rarity} w={w} radius={radius + 1.5} words={false} /> : slots.rarity(f, at)}
          <div style={{ position: "absolute", left: PAD, width: room, top: PAD, bottom: PAD + 2, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            {/* Asked for in a card picture's own shape, twice as wide as high: a game that draws to the size asked for squeezed it into the window. */}
            <div className="card-window" style={{ position: "relative", width: room, flex: 1, minHeight: DISC, overflow: "hidden", borderRadius: 2 }}>
              {f.art !== null ? <Art artKey={f.art} w={2 * h} h={h} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} /> : f.glyph !== null && <Glyph name={f.glyph} size={Math.min(40, room - 6)} />}
            </div>
            {room >= NAME_ROOM - 2 * PAD && <Name title={title} room={room - 4} />}
            {rows.length > 0 && h >= MARKS_AT && (
              <div data-card-marks="" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                {rows.map((row, i) => (
                  <span key={i} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: 7, maxWidth: room }}>
                    {row.map((m, k) => (
                      <span key={k} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                        {m.glyph !== undefined && <Glyph name={m.glyph} size={MARK.glyph} />}
                        {m.text !== undefined && <span className="display" style={{ fontSize: MARK.text, lineHeight: 1 }}>{m.text}</span>}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            )}
          </div>
          <span {...says} style={{ position: "absolute", left: PAD, top: PAD }}>{cost}</span>
          {f.also !== undefined && <CardAlso mark={f.also} left={PAD} top={PAD + DISC + 4} />}
          {f.pinned !== undefined && <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: room + 2 * PAD, pointerEvents: "none" }}>{slots?.pinned?.(f.pinned, h, at)}</div>}
        </>
      )}
    </div>
  );
}
