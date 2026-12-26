// The cards she left at home, laid out while a follower's Act asks for one (Homesick Eel): over the water, the dearest
// first, each with what it would cost once it is fetched. Every one of them can come and has a green edge; those she
// could pay for now are bright, the others under the shade of a card of the hand. A press takes one, and one beside them
// all puts the Act back. A finger reads first: its first touch shows the card whole, its second takes it.

import { useEffect, useState } from "react";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import type { Rect, Send } from "../../../packages/shell/src/game.ts";
import { PAN_Y } from "../../../packages/shell/src/theme/touch.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { wholeCost } from "../mechanics/fall/data.ts";
import { actKeyOn } from "./board/act.ts";
import type { Fish } from "./board/board.ts";
import { live } from "./board/live.ts";
import { TAKES } from "./board/skin-paint.ts";
import { faceInHand } from "./cards.tsx";
import { readable } from "./letters.ts";
import type { PgObs, Shape, TurnView } from "./shape.tsx";
import { HAND_WORDS } from "./table.tsx";
import { ahead } from "./turn.tsx";

const GAP = 10;
/** The narrowest a card lies there; past that the page scrolls. */
const LEAST = { desk: 104, phone: 62 } as const;

/** Where so many cards lie in this room, as large as they can and no larger than `most`: rows from the top, each in the middle. */
export function homeRows(room: Rect, n: number, most: { readonly w: number; readonly h: number }, least: number): { readonly card: { readonly w: number; readonly h: number }; readonly at: readonly { readonly x: number; readonly y: number }[]; readonly tall: number } {
  const lay = (w: number) => {
    const h = Math.round((w * most.h) / most.w);
    const across = Math.max(1, Math.floor((room.w + GAP) / (w + GAP)));
    const rows = Math.ceil(n / across);
    return { w, h, across, rows, tall: rows * (h + GAP) - GAP };
  };
  let made = lay(most.w);
  while (made.tall > room.h && made.w > least) made = lay(made.w - 2);
  const { w, h, across, tall } = made;
  const top = Math.max(0, (room.h - tall) / 2);
  const places = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / across), inRow = Math.min(across, n - row * across);
    return { x: (room.w - inRow * (w + GAP) + GAP) / 2 + (i % across) * (w + GAP), y: top + row * (h + GAP) };
  });
  return { card: { w, h }, at: places, tall };
}

type Props = { readonly o: PgObs; readonly t: TurnView; readonly fish: Fish; readonly stage: Rect; readonly card: { readonly w: number; readonly h: number }; readonly phone: boolean; readonly send: Send<Shape> };

export function AtHome(props: Props) {
  const { o, t, fish, stage, phone, send } = props;
  const [read, setRead] = useState<number | null>(null);
  const uids = fish.act!.aims.cards;
  useEffect(() => () => live.hold(null), []);
  const cards = uids
    .flatMap((uid) => {
      const c = o.run.deck.find((x) => (x.uid as number) === uid);
      const key = actKeyOn(fish.id, { t: "c", id: uid });
      const now = ahead(t, { t: "key", key })?.now;
      if (c === undefined || now == null) return [];
      const view = now.fall.hand.find((x) => x.card === uid) ?? null;
      return [{ uid, key, name: c.name, face: faceInHand(c, uid, view), cost: view?.cost == null ? 0 : wholeCost(view.cost.now), pays: now.plays.includes(uid) }];
    })
    .sort((a, b) => b.cost - a.cost || a.name.localeCompare(b.name) || a.uid - b.uid);
  const pad = phone ? 8 : 40;
  const foot = phone ? 34 : 120;
  const room: Rect = { x: pad, y: phone ? 26 : 56, w: stage.w - 2 * pad, h: stage.h - foot - (phone ? 26 : 56) };
  const { card, at: places, tall } = homeRows(room, cards.length, props.card, LEAST[phone ? "phone" : "desk"]);
  const back = (): void => send({ kind: "local", msg: { t: "act", follower: null } });
  const take = (key: (typeof cards)[number]["key"]): void => send({ kind: "act", key });
  const whole = phone ? cards.find((c) => c.uid === read) : undefined;
  return (
    <div data-region="at-home" onPointerDown={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest("[data-home-card]") === null) back(); }} style={{ ...at(stage), zIndex: "var(--z-live)", background: "linear-gradient(to bottom, color-mix(in srgb, var(--ink) 74%, transparent) 78%, transparent)" }}>
      <div className="display" style={{ position: "absolute", left: 0, right: 0, top: phone ? 3 : 14, textAlign: "center", fontSize: phone ? 15 : 24, color: "var(--paper)", letterSpacing: "0.06em", pointerEvents: "none" }}>AT HOME</div>
      <div style={{ ...at(room), overflowX: "hidden", overflowY: tall > room.h ? "auto" : "visible", touchAction: tall > room.h ? PAN_Y : "none" }}>
        {cards.map((c, i) => (
          <div
            key={c.uid}
            role="button"
            tabIndex={0}
            aria-label={`${c.name} comes to your hand`}
            data-home-card={c.uid}
            data-pays={c.pays ? "" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && live.hold({ t: "key", key: c.key })}
            onPointerLeave={(e) => e.pointerType === "mouse" && live.hold(null)}
            onFocus={() => live.hold({ t: "key", key: c.key })}
            onClick={(e) => {
              if (phone && e.detail > 0 && read !== c.uid) return setRead(c.uid);
              swallowReleaseClick();
              take(c.key);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              take(c.key);
            }}
            style={{ position: "absolute", left: places[i]!.x, top: places[i]!.y, width: card.w, height: card.h, borderRadius: 11, boxShadow: `0 0 0 ${read === c.uid ? 5 : 3}px ${TAKES}`, cursor: "pointer" }}
          >
            <Card face={c.face} w={card.w} h={card.h} zone="home" playable={c.pays} kindWord={false} tips={!phone} brief={card.w < 92 ? "cut" : false} {...readable(phone, card.w)} textLeast={HAND_WORDS} wordsFirst />
            {!c.pays && <span data-shade="" style={{ position: "absolute", inset: 0, borderRadius: 9, background: "var(--ink)", opacity: 0.42, pointerEvents: "none" }} />}
          </div>
        ))}
      </div>
      {whole !== undefined && (
        <div data-home-card={whole.uid} onClick={() => take(whole.key)} style={{ position: "absolute", left: stage.w / 2 - 78, top: Math.max(4, (stage.h - 216) / 2), width: 156, height: 216, borderRadius: 11, boxShadow: `0 0 0 5px ${TAKES}, 0 8px 30px var(--ink)` }}>
          <Card face={whole.face} w={156} h={216} zone="peek" playable kindWord={false} tips={false} wordsFirst />
        </div>
      )}
    </div>
  );
}
