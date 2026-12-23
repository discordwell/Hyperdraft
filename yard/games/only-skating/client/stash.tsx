// A Stash on the map: a hole in a wall by the road, its plate lifted off, where skaters leave things for each other
// (skin/hide.ts; nobody says so). What lies in it stands on its floor, three things unlike one another (content/map.ts
// `STASH`), each the control that takes it, its few words on the sill under it: tools for work on her deck, two boards
// tied together for another of a card, a drum with a fire in it for what goes, a tin of coin, and a card is the card. Work
// on the deck goes on to the deck itself (`WORK`, views.tsx `Fix`), which has a way back; a card and coin, which would be
// taken there and then, are first brought up close (closer.tsx). The desk's page and the phone's are the same place, cut
// to their own shape.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { DeckWork, ThingView } from "../../../packages/core/src/index.ts";
import type { Legal } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { numberWord } from "../mechanics/line/say.ts";
import type { CloseUp } from "./closer.tsx";
import { BARE, LookAt, WithCloser } from "./closer.tsx";
import { PageCard } from "./pick.tsx";
import type { Shape } from "./shape.tsx";
import { ZONE } from "./shape.tsx";
import { HIDE } from "./skin/hole.ts";
import { faceOf } from "./table.tsx";

/** Work on the deck as the pages say it: the act that does it, its glyph, what is asked of her for `n` cards, and the button that does it to one. */
export const WORK: Readonly<Record<DeckWork, { readonly act: "upgrade" | "removeCard" | "copyCard"; readonly glyph: string; readonly ask: (n: number) => string; readonly tip: (n: number) => string; readonly take: string }>> = {
  upgrade: { act: "upgrade", glyph: "upgrade", ask: (n) => `Fix ${numberWord(n)}`, tip: (n) => `Fix ${numberWord(n)} ${cards(n)} of your deck.`, take: "Fix it" },
  remove: { act: "removeCard", glyph: "junk", ask: (n) => `Take ${numberWord(n)} out`, tip: (n) => `Take ${numberWord(n)} ${cards(n)} out of your deck for good.`, take: "Take it out" },
  copy: { act: "copyCard", glyph: "deck", ask: (n) => (n === 1 ? "Double one" : `Double ${numberWord(n)}`), tip: (n) => (n === 1 ? "Pick a card of your deck and get another of it." : `Pick ${numberWord(n)} cards of your deck and get another of each.`), take: "Get another" },
};
const cards = (n: number): string => (n === 1 ? "card" : "cards");

/** What each thing of a Stash is seen as (skin/hideshots.ts), by the work it does; coin is a tin of it. */
const SEEN: Readonly<Record<DeckWork | "gold", string>> = { upgrade: "thing/hide_upgrade", copy: "thing/hide_copy", remove: "thing/hide_remove", gold: "thing/hide_gold" };
const COIN = { word: (n: number): string => `+${n}`, tip: (n: number) => ({ title: `${n} coin`, line: "A shop takes it." }) } as const;

type Size = { readonly w: number; readonly h: number };

/** Where the hole stands on a page's room: the picture covers the room, and its middle holds. */
export function holeIn(room: Size): { readonly x: number; readonly w: number; readonly top: number; readonly floor: number; readonly k: number } {
  const k = Math.max(room.w / HIDE.w, room.h / HIDE.h), left = (room.w - HIDE.w * k) / 2, over = (room.h - HIDE.h * k) / 2, { hole } = HIDE;
  const x = Math.max(8, left + hole.left * HIDE.w * k), right = Math.min(room.w - 8, left + hole.right * HIDE.w * k);
  return { x, w: right - x, top: over + hole.top * HIDE.h * k, floor: over + hole.floor * HIDE.h * k, k };
}

/** The Stash as it lies open: the place, its name on the wall, the things in the hole, and the way on. */
export function StashPlace(props: { readonly things: readonly ThingView[]; readonly legal: readonly Legal<Shape>[]; readonly room: Size; /** The run bar's height, over it. */ readonly top: number; readonly title: string; readonly behind?: ReactNode; readonly way: ReactNode }) {
  const { things, top } = props;
  const room = { w: props.room.w, h: props.room.h - top };
  const hole = holeIn(room);
  const keyOf = (at: number): string | null => props.legal.find((l) => l.action.t === "takeThing" && l.action.at === at)?.key ?? null;
  const slot = Math.floor(hole.w / Math.max(3, things.length));
  const sill = Math.round(HIDE.sill * HIDE.h * hole.k);
  const tall = Math.round((hole.floor - hole.top) * 0.9);
  const find = (key: string): CloseUp | null => {
    const at = things.findIndex((_, i) => keyOf(i) === key), t = things[at];
    if (t === undefined || t.gives === "deck") return null;
    if (t.gives === "card") return { key, show: { cards: [faceOf(t.card, 1000 + at)] }, take: TAKE };
    if (t.gives !== "gold") return null;
    const px = Math.round(tall * 0.7);
    return { key, show: { picture: <span aria-hidden="true" style={{ width: px, height: px, flex: "none" }}><Art artKey={SEEN.gold} w={px} h={px} fit="contain" /></span>, name: COIN.word(t.n), text: COIN.tip(t.n).line }, take: TAKE };
  };
  return (
    <WithCloser
      room={props.room}
      zone={ZONE.reward}
      find={find}
      page={(look) => (
        <div data-region="reward" style={{ position: "absolute", left: 0, top, width: room.w, height: room.h, overflow: "hidden" }}>
          <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <Art artKey="thing/hide" w={room.w} h={room.h} fit="cover" />
          </div>
          {props.behind}
          <h2 data-region="stash-title" className="display" style={{ position: "absolute", left: hole.x + 4, bottom: room.h - hole.top + Math.round(44 * hole.k), fontSize: Math.max(18, Math.round(38 * hole.k)), lineHeight: 1, color: "var(--game-bone)", textShadow: "0 2px 6px var(--ink)" }}>
            {props.title}
          </h2>
          <div data-region="options" data-zone={ZONE.reward} style={{ position: "absolute", left: hole.x, top: hole.top, width: hole.w, height: hole.floor - hole.top + sill, display: "flex", justifyContent: "space-evenly", alignItems: "stretch" }}>
            {things.map((t, at) => (
              <Lying key={at} at={at} thing={t} k={keyOf(at)} slot={slot} tall={tall} sill={sill} onLook={look} />
            ))}
          </div>
          <div style={{ position: "absolute", right: Math.round(Math.max(12, 40 * hole.k)), bottom: Math.round(Math.max(12, 36 * hole.k)) }}>{props.way}</div>
        </div>
      )}
    />
  );
}
const TAKE = "Take it";

/** One thing of the Stash on the hole's floor, its words on the sill: lit while a pointer or the keys are on it. */
function Lying(props: { readonly at: number; readonly thing: ThingView; readonly k: string | null; readonly slot: number; readonly tall: number; readonly sill: number; readonly onLook: (key: string) => void }) {
  const { thing: t, k, slot, tall, sill } = props;
  const [on, setOn] = useState(false);
  const tip = useTip(t.gives === "deck" ? { title: WORK[t.does].ask(t.n), line: WORK[t.does].tip(t.n) } : COIN.tip(t.gives === "gold" ? t.n : 0));
  // A Stash holds nothing else (content/map.ts STASH).
  if (t.gives !== "card" && t.gives !== "gold" && t.gives !== "deck") return null;
  const word = t.gives === "card" ? null : t.gives === "gold" ? COIN.word(t.n) : WORK[t.does].ask(t.n);
  const style: CSSProperties = { ...BARE, position: "relative", width: slot, height: "100%", minWidth: 0, display: "block", textTransform: "none", color: "inherit" };
  const cardH = Math.min(tall, Math.round(slot * 0.86 * 1.4));
  const inner = (
    <>
      <span aria-hidden="true" style={{ position: "absolute", left: "-6%", right: "-6%", bottom: sill * 0.7, height: tall, borderRadius: "50%", background: "radial-gradient(closest-side, color-mix(in srgb, var(--game-spin) 46%, transparent), transparent)", opacity: on ? 1 : 0, transition: "opacity 120ms" }} />
      <span aria-hidden="true" style={{ position: "absolute", left: "10%", right: "10%", bottom: sill + tall * 0.005, height: tall * 0.13, borderRadius: "50%", background: "radial-gradient(closest-side, var(--ink), transparent)", opacity: 0.85 }} />
      <span style={{ position: "absolute", left: "4%", right: "4%", bottom: sill + tall * 0.05, height: tall, display: "flex", alignItems: "flex-end", justifyContent: "center", transformOrigin: "50% 100%", transition: "transform 120ms, filter 120ms", transform: on ? "scale(1.05)" : "none", filter: on ? "brightness(1.35)" : "none" }}>
        {t.gives === "card" ? (
          <span style={{ transform: "rotate(-4deg)", transformOrigin: "50% 100%" }}>
            <PageCard face={faceOf(t.card, 1000 + props.at)} size={{ w: Math.round(cardH / 1.4), h: cardH }} zone={ZONE.reward} />
          </span>
        ) : (
          <Art artKey={SEEN[t.gives === "gold" ? "gold" : t.does]} w={Math.round(slot * 0.92)} h={tall} fit="contain" style={{ objectPosition: "50% 100%" }} />
        )}
      </span>
      {word !== null && (
        <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: sill, display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.max(17, Math.round(sill * 0.5)), lineHeight: 1, whiteSpace: "nowrap", color: on ? "var(--hot)" : "var(--game-bone)", textShadow: "0 2px 4px var(--ink)" }}>
          {word}
        </span>
      )}
    </>
  );
  return (
    <div onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={{ flex: "none", width: slot }}>
      {t.gives === "deck" || k === null ? (
        <ActionButton actionKey={k} {...(t.gives === "card" ? {} : { tip })} moveOn="thing" style={style}>
          {inner}
        </ActionButton>
      ) : (
        <LookAt at={k} label={word ?? (t.gives === "card" ? t.card.name : "")} tip={t.gives === "card" ? { title: t.card.name, line: "" } : COIN.tip(t.n)} onLook={props.onLook} style={style}>
          {inner}
        </LookAt>
      )}
    </div>
  );
}
