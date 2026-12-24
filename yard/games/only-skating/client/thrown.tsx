// The last boss hits her with her own cards (the line's `thrown`, mechanics/line/park.ts): those of the landing that put it
// down fly out of its hand, those she still held out of hers, one close behind another, and each strikes her on the frame
// the stage bends her for it (blows.ts `volley`). A number beside her counts what they have taken so far.

import { useEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { Point } from "../../../packages/shell/src/page.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { THROWN, volley } from "./blows.ts";
import type { FightLayout, Flung } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { INK_EDGE, chestOf, useSince } from "./sum.tsx";
import { faceOf } from "./table.tsx";

/** Its hand as it throws, as shares of the height it is drawn at: ahead of its feet, and up from them. */
const HAND = { ahead: 0.24, up: 0.46 } as const;

export function ThrownCards(props: { readonly flung: Flung | null; readonly deck: readonly CardView[]; readonly l: Pick<FightLayout, "foes" | "hero">; readonly phone?: boolean }) {
  const { flung, l } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(flung);
  const here = useRef<HTMLDivElement>(null);
  /** Where each of those in her hand lies as it is thrown. */
  const [held, setHeld] = useState<ReadonlyMap<number, Point>>(new Map());
  const when = flung === null ? null : `${flung.replay}:${flung.at}`;
  useEffect(() => {
    if (flung === null) return;
    const fight = here.current?.closest('[data-region="fight"]');
    setHeld(new Map(flung.hand.flatMap((uid): [number, Point][] => {
      const el = fight?.querySelector(`[${ATTR.cardUid}="${uid}"]`) ?? null;
      if (el === null) return [];
      const r = designRect(el);
      return [[uid, { x: r.x + r.w / 2, y: r.y + r.h / 2 }]];
    })));
    // Read once for each throw: the hand goes as her turn ends.
  }, [when]);
  if (flung === null || still || t === null) return null;
  const { lands, all } = volley(flung.landed.length + flung.hand.length);
  if (t >= all) return null;
  const boss = l.foes.find((f) => f.uid === flung.foe);
  const its = boss === undefined ? null : { x: boss.feet.x - HAND.ahead * boss.height, y: boss.feet.y - HAND.up * boss.height };
  const to = chestOf(l.hero, -1);
  const h = props.phone === true ? 60 : 128, w = Math.round(h / 1.4);
  const struck = lands.filter((at) => at <= t).length;
  const away = flung.hand.filter((_, i) => t >= lands[flung.landed.length + i]! - THROWN.fly);
  const fan = props.phone === true ? 5 : 10;
  return (
    <div ref={here} aria-hidden="true" data-thrown="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {/* The count stands in place of a number for each, and a card of hers on its way is not in her hand too. */}
      <style>{`[data-fx="pop"][data-fx-of="hit"][data-fx-who="${FIG.hero}"] { visibility: hidden; } ${away.map((uid) => `[data-region="fight"] [${ATTR.cardUid}="${uid}"]:not([data-thrown] *)`).join(", ") || "none"} { opacity: 0.25; }`}</style>
      {[...flung.landed, ...flung.hand].map((uid, i) => {
        const set = lands[i]! - THROWN.fly, mine = i >= flung.landed.length;
        const from = mine ? (held.get(uid) ?? null) : its;
        const card = props.deck.find((c) => c.uid === uid);
        if (from === null || t >= lands[i]!) return null;
        // Those it holds stand fanned in its hand until each goes; hers leave the hand where they lie.
        if (t < set && mine) return null;
        // By a number of its own: the page hides a card while it is on its way to its pile, and those of the landing still are
        // (2026-12-23: they struck her unseen).
        const u = Math.max(0, (t - set) / THROWN.fly), eased = u * (0.35 + 0.65 * u);
        const spread = t < set ? i - (flung.landed.length - 1) / 2 : 0;
        const up = Math.min(1, t / THROWN.back);
        return (
          <span key={`${uid}:${i}`} style={{ position: "absolute", left: from.x + spread * fan + (to.x - from.x) * eased, top: from.y + (to.y - from.y) * eased - Math.sin(u * Math.PI) * h * (mine ? 0.5 : 0.25), width: w, height: h, opacity: mine ? 1 : up, transform: `translate(-50%, -50%) rotate(${Math.round(u > 0 ? (mine ? 1 : -1) * 420 * eased : 7 * spread)}deg) scale(${(0.62 + 0.38 * Math.min(1, u * 3)) * (1 - 0.35 * u * u)})` }}>
            {card === undefined ? <span style={{ display: "block", width: w, height: h, borderRadius: h / 13, background: "var(--paper)", border: `${h / 40}px solid var(--ink)` }} /> : <Card kindWord={false} face={{ ...faceOf(card, uid), uid: -uid }} w={w} h={h} />}
          </span>
        );
      })}
      {struck > 0 && (
        <span className="display" data-thrown-took={struck} style={{ position: "absolute", left: to.x, top: to.y - l.hero.height * 0.46, transform: `translate(-50%, -100%) scale(${1 + 0.18 * Math.max(0, 1 - (t - lands[struck - 1]!) / 90)})`, fontSize: (props.phone === true ? 26 : 52) + Math.min(24, struck * 2), lineHeight: 1, color: "var(--game-rose)", textShadow: INK_EDGE }}>−{Math.round((flung.n * struck) / lands.length)}</span>
      )}
    </div>
  );
}
