// A boss's own page (boss-start.ts; 2026-12-23, asked for so, for The King): in the room he waits in, with him at its end,
// three packs a run really came there with, on a ledge of its stone: each by its kind, three of its cards, its keepsakes and
// the health she had. A press on one stands her there with it. A pointed pack's cards come up and spread, as a hand's do.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { BossDeck } from "../content/boss-decks.ts";
import { game } from "../content/index.ts";
import { figureAspect, look } from "./art.tsx";
import { Card, STILL_CSS, Still, Together } from "./card.tsx";
import type { BossPage } from "./boss-start.ts";
import { cardOf, packName, startName } from "./boss-start.ts";
import { bedrockOf, groundOf } from "./plan.ts";
import type { Shape } from "./shape.tsx";
import { keepsakeArt } from "./shape.tsx";
import { GROUND, INK } from "./skin.tsx";
import { BossRoom } from "./skin/theatre.tsx";
import { CARD, SmallCard } from "./views.tsx";
import { cardFaceAt } from "./wiki.tsx";

const packSaid = (b: BossPage, d: BossDeck): string => `Stand before ${b.before} with it: ${d.cards.length} cards and ${d.keepsakes.length === 1 ? "1 keepsake" : `${d.keepsakes.length} keepsakes`}. A saved run stays as it is.`;

const MOST = game.content.economy.maxHp;
/** How much of the page's width the packs take from its left; he stands in the rest. */
const ROOM = 0.77;

/** The most of the page's width he takes: a long one stands smaller, nobody goes past the page's side, and the packs end before him (2026-12-24: the Badger's head was behind the third). */
const WIDEST = 0.31;
/** The pack pressed comes up and the others go down, on that frame and till the page turns: the shell's own sign of a press leaves alone what holds a card (theme/css.ts). */
const PRESSED_CSS = `[data-pack],[data-pack] [data-fan]{transition:translate 120ms ease-out,opacity 120ms ease-out}
[data-pack]:is(:active,[data-down]) [data-fan]{translate:0 -18px;transition-duration:0s}
[data-region="boss-packs"]:has([data-pack][data-down]) [data-pack]:not([data-down]){translate:0 14px;opacity:.35}`;

/** On a phone he stands behind the last pack, over its pictures and under the page's buttons, so high. */
const BUTTONS = 60;
/** How wide each picture of a pack is on a phone, and how tall the rest of the pack is there: its name, its keepsakes and what is round them. */
const pictured = (w: number): number => Math.floor((w - 20) / 3);
const NAMED = 62;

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

function Pack(props: { readonly deck: BossDeck; readonly boss: BossPage; readonly w: number; readonly phone: boolean; readonly send: Send<Shape> }) {
  const { deck, phone, w } = props;
  const [held, setHeld] = useState(false);
  const faces = deck.shows.map(cardOf).flatMap((c) => cardFaceAt(c.id, c.tier) ?? []);
  const by = Math.min(1, w / 400), size = { w: Math.round(CARD.w * by), h: Math.round(CARD.h * by) }, pic = pictured(w), keep = phone ? 22 : Math.min(44, Math.floor((w - 40) / 7));
  return (
    <TipButton
      words={{ title: packName(deck), line: packSaid(props.boss, deck) }}
      data-control={startName(props.boss, deck)}
      data-move-on="new-run"
      data-pack={deck.id}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onClick={() => props.send({ kind: "start", name: startName(props.boss, deck) })}
      style={{ width: w, minWidth: 0, minHeight: PHONE.tap, display: "flex", flexDirection: "column", alignItems: "center", gap: phone ? 4 : 10, padding: phone ? "6px 6px 8px" : "0 10px 14px", textTransform: "none", letterSpacing: "normal", background: "transparent", border: "none", color: "var(--paper)" }}
    >
      {phone ? (
        <span aria-hidden="true" data-fan="" style={{ display: "flex", gap: 3 }}>
          {faces.map((f) => (
            <Still key={f.id} card={f.id!} w={pic} h={pic} sign={null} />
          ))}
        </span>
      ) : (
        <span aria-hidden="true" data-fan="" style={{ position: "relative", display: "block", width: size.w, height: size.h + 14 }}>
          <Together faces={faces.map((face) => ({ face, ...CARD }))}>
          {faces.map((f, i) => (
            <span key={f.id} style={lies(i, held, w)}>
              <SmallCard layout={CARD} size={size}>
                <Card face={f} w={CARD.w} h={CARD.h} zone="pack" kindWord={false} />
              </SmallCard>
            </span>
          ))}
          </Together>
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

export function BossPacks(props: Pick<ViewProps<Shape>, "box" | "send"> & { readonly boss: BossPage; readonly onTitle: () => void }) {
  const phone = props.box.form === "phone", { w, h } = props.box.size;
  const { boss } = props, ground = GROUND[bedrockOf(groundOf(boss.place, boss.hour))];
  const pad = phone ? 10 : 36, gap = phone ? 6 : 14, wideOf = (room: number): number => Math.floor(Math.min(phone ? 260 : 440, (room - 2 * gap) / 3)), across = w - 2 * pad;
  // Regression (2026-12-24): a phone's page had the room and nobody in it.
  const foot = phone ? h - 8 - NAMED - pictured(wideOf(across)) + 10 : Math.round(h * 0.86), most = phone ? { w: wideOf(across), h: foot - BUTTONS } : { w: w * WIDEST, h: h * 0.62 };
  const art = look.figureArt(boss.foe), wide = Math.round(Math.min(most.h * figureAspect(art), most.w)), tall = Math.round(wide / figureAspect(art));
  const left = phone ? w - pad - Math.round((wideOf(across) + wide) / 2) : Math.round(Math.min(w * (1 + ROOM) / 2 - wide / 2, w - wide));
  const room = phone ? across : Math.min(ROOM * w - 2 * pad, left - pad), each = wideOf(room);
  const stone: CSSProperties = { background: ground.under, borderTop: `${phone ? 6 : 12}px solid ${ground.course}`, boxShadow: `inset 0 ${phone ? 4 : 8}px 0 ${ground.lip}` };
  return (
    <div data-region="boss-packs" style={{ position: "absolute", inset: 0, isolation: "isolate", color: "var(--paper)", overflow: "hidden" }}>
      <style>{STILL_CSS + PRESSED_CSS}</style>
      <BossRoom place={boss.place} hour={boss.hour} />
      <span aria-hidden="true" data-boss={boss.foe} style={{ position: "absolute", left, top: foot - tall, width: wide, height: tall }}>
        <Art artKey={art} w={wide} h={tall} fit="contain" />
      </span>
      <div className="col" style={{ position: "absolute", left: pad, top: phone ? 8 : 36, gap: phone ? 2 : 8, alignItems: "flex-start" }}>
        <h1 className="display" style={{ margin: 0, fontSize: phone ? 24 : "var(--fs-title)", lineHeight: 1, textShadow: `0 ${phone ? 2 : 4}px ${INK.key}` }}>
          {boss.title}
        </h1>
        <p style={{ margin: 0, fontSize: phone ? 14 : "var(--fs-lg)", lineHeight: 1.25, textShadow: `0 2px ${INK.key}` }}>{boss.line}</p>
      </div>
      {/* The shell's own two buttons stand in the title page's top right corner. */}
      <TipButton words={{ title: "Title", line: "" }} data-control="back" onClick={props.onTitle} style={{ position: "absolute", ...(phone ? { right: 280, top: 8, minHeight: PHONE.tap } : { left: pad, bottom: 24 }) }}>
        TITLE
      </TipButton>
      <div style={{ position: "absolute", left: pad, bottom: phone ? 8 : Math.round(h * 0.12), width: room, display: "flex", justifyContent: "space-between", gap }}>
        {/* The ledge they lie on: the cards stand up over its lip. */}
        <span aria-hidden="true" style={{ ...stone, position: "absolute", left: phone ? -pad : -pad, right: 0, bottom: phone ? -8 : -14, height: phone ? 104 : 158, zIndex: -1 }} />
        {boss.decks.map((d) => (
          <Pack key={d.id} deck={d} boss={boss} w={each} phone={phone} send={props.send} />
        ))}
      </div>
    </div>
  );
}
