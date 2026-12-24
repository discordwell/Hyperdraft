// The last fight's own page (king.ts; 2026-12-23, asked for so): in The King's hall, with him at its end, three packs a run
// really came to him with, on a ledge of his stone: each by its kind, three of its cards, its keepsakes and the health she
// had. A press on one stands her there with it. A pointed pack's cards come up and spread, as a hand's do.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { KingsWay } from "../content/act3/ways.ts";
import { game } from "../content/index.ts";
import type { KingDeck } from "../content/king-decks.ts";
import { KING_DECKS } from "../content/king-decks.ts";
import { figureAspect, look } from "./art.tsx";
import { Card, STILL_CSS, Still } from "./card.tsx";
import { cardOf, kingStart, packName } from "./king.ts";
import type { Shape } from "./shape.tsx";
import { keepsakeArt } from "./shape.tsx";
import { GROUND, INK } from "./skin.tsx";
import { KingsHall } from "./skin/theatre.tsx";
import { VILLAIN } from "./table.tsx";
import { CARD, SmallCard } from "./views.tsx";
import { cardFaceAt } from "./wiki.tsx";

export const KING_WORDS = {
  title: "The King",
  line: "The last fight, on Hard. Pick a pack.",
  tip: (d: KingDeck): string => `Stand before The King's hall with it: ${d.cards.length} cards and ${d.keepsakes.length} keepsakes. A saved run stays as it is.`,
} as const;

const MOST = game.content.economy.maxHp;
/** How much of the page's width the packs take from its left; he stands in the rest. */
const ROOM = 0.77;

/** How a card of the three lies, by its place: fanned, and further apart while the pack is pointed at. */
const lies = (i: number, held: boolean, w: number): CSSProperties => ({
  position: "absolute",
  left: 0,
  bottom: 0,
  transformOrigin: "50% 100%",
  transform: `translateX(${(i - 1) * w * (held ? 0.33 : 0.29)}px) translateY(${held ? -12 : 0}px) rotate(${(i - 1) * (held ? 7 : 4)}deg)`,
  transition: "transform 160ms ease-out",
  zIndex: i === 1 ? 1 : 0,
});

function Pack(props: { readonly deck: KingDeck; readonly way: KingsWay; readonly w: number; readonly phone: boolean; readonly send: Send<Shape> }) {
  const { deck, phone, w } = props;
  const [held, setHeld] = useState(false);
  const faces = deck.shows.map(cardOf).flatMap((c) => cardFaceAt(c.id, c.tier) ?? []);
  const by = Math.min(1, w / 400), size = { w: Math.round(CARD.w * by), h: Math.round(CARD.h * by) }, pic = Math.floor((w - 20) / 3), keep = phone ? 22 : Math.min(44, Math.floor((w - 40) / 7));
  return (
    <TipButton
      words={{ title: packName(deck), line: KING_WORDS.tip(deck) }}
      data-control={kingStart(deck, props.way)}
      data-move-on="new-run"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onClick={() => props.send({ kind: "start", name: kingStart(deck, props.way) })}
      style={{ width: w, minWidth: 0, minHeight: PHONE.tap, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 4 : 10, padding: phone ? "6px 6px 8px" : "0 10px 14px", textTransform: "none", letterSpacing: "normal", background: "transparent", border: "none", color: "var(--paper)" }}
    >
      {phone ? (
        <span aria-hidden="true" style={{ display: "flex", gap: 3 }}>
          {faces.map((f) => (
            <Still key={f.id} card={f.id!} w={pic} h={pic} sign={null} />
          ))}
        </span>
      ) : (
        <span aria-hidden="true" style={{ position: "relative", display: "block", width: size.w, height: size.h + 14 }}>
          {faces.map((f, i) => (
            <span key={f.id} style={lies(i, held, w)}>
              <SmallCard layout={CARD} size={size}>
                <Card face={f} w={CARD.w} h={CARD.h} zone="pack" kindWord={false} />
              </SmallCard>
            </span>
          ))}
        </span>
      )}
      <span className="row" style={{ gap: phone ? 8 : 14, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
        <span className="display" style={{ fontSize: phone ? 16 : 28, lineHeight: 1.1, whiteSpace: "nowrap" }}>
          {packName(deck)}
        </span>
        <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", fontSize: phone ? 13 : "var(--fs-lg)", lineHeight: 1 }}>
          <Glyph name="health" size={phone ? 14 : 20} />
          {`${deck.health}/${MOST}`}
        </span>
      </span>
      <span aria-hidden="true" style={{ display: "flex", gap: 2, height: keep }}>
        {deck.keepsakes.map((k) => (
          <Art key={k} artKey={keepsakeArt(`delve_${k}`)} w={keep} h={keep} fit="contain" />
        ))}
      </span>
    </TipButton>
  );
}

export function KingPage(props: Pick<ViewProps<Shape>, "box" | "send"> & { readonly way: KingsWay; readonly onTitle: () => void }) {
  const phone = props.box.form === "phone", { w, h } = props.box.size;
  const pad = phone ? 10 : 36, gap = phone ? 6 : 14, room = (phone ? 1 : ROOM) * w - 2 * pad, each = Math.floor(Math.min(phone ? 260 : 440, (room - 2 * gap) / 3));
  const art = look.figureArt(VILLAIN), tall = Math.round(h * 0.62), wide = Math.round(tall * figureAspect(art));
  const stone: CSSProperties = { background: GROUND.hall.under, borderTop: `${phone ? 6 : 12}px solid ${GROUND.hall.course}`, boxShadow: `inset 0 ${phone ? 4 : 8}px 0 ${GROUND.hall.lip}` };
  return (
    <div data-region="king-packs" style={{ position: "absolute", inset: 0, isolation: "isolate", color: "var(--paper)", overflow: "hidden" }}>
      <style>{STILL_CSS}</style>
      <KingsHall />
      {!phone && (
        <span aria-hidden="true" style={{ position: "absolute", left: Math.round(w * (1 + ROOM) / 2 - wide / 2), top: Math.round(h * 0.86 - tall), width: wide, height: tall }}>
          <Art artKey={art} w={wide} h={tall} fit="contain" />
        </span>
      )}
      <div className="col" style={{ position: "absolute", left: pad, top: phone ? 8 : 36, gap: phone ? 2 : 8, alignItems: "flex-start" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 24 : "var(--fs-title)", lineHeight: 1, textShadow: `0 ${phone ? 2 : 4}px ${INK.key}` }}>
          {KING_WORDS.title}
        </h1>
        <p style={{ margin: 0, fontSize: phone ? 14 : "var(--fs-lg)", lineHeight: 1.25, textShadow: `0 2px ${INK.key}` }}>{KING_WORDS.line}</p>
      </div>
      {/* The shell's own two buttons stand in the title page's top right corner. */}
      <TipButton words={{ title: "Title", line: "" }} data-control="back" onClick={props.onTitle} style={{ position: "absolute", ...(phone ? { right: 280, top: 8, minHeight: PHONE.tap } : { left: pad, bottom: 24 }) }}>
        TITLE
      </TipButton>
      <div style={{ position: "absolute", left: pad, bottom: phone ? 8 : Math.round(h * 0.12), width: room, display: "flex", justifyContent: "space-between", gap }}>
        {/* The ledge they lie on: the cards stand up over its lip. */}
        <span aria-hidden="true" style={{ ...stone, position: "absolute", left: phone ? -pad : -pad, right: 0, bottom: phone ? -8 : -14, height: phone ? 104 : 158, zIndex: -1 }} />
        {KING_DECKS.map((d) => (
          <Pack key={d.id} deck={d} way={props.way} w={each} phone={phone} send={props.send} />
        ))}
      </div>
    </div>
  );
}
