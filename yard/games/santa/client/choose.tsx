// What the page asks where a card leaves something open, and never answers itself. A card that can be played in several ways (whom it is sent to and
// for how long, how much is put in, whose present is opened) shows each way as a plate over the table and is let go on one of them; let go
// beside them it stays up. And the page of a card that takes another out of a pile.

import type { CSSProperties, ReactNode } from "react";
import type { ListView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CardsBeside, type ListedCard } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Place, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import type { Shape } from "./engine.tsx";
import type { Size } from "./ink.tsx";
import { LimitStrip } from "./light.tsx";
import { TablePage } from "./places.tsx";
import { Parcel } from "./presents.tsx";
import { enemyId, faceOf } from "./table.tsx";

type Play = Extract<Shape["action"], { readonly t: "play" }>;
const playsOf = (legal: readonly Pick<Legal<Shape>, "action">[], uid: number): number => legal.filter((l) => l.action.t === "play" && l.action.card === uid).length;

/** Where a play goes (page.ts `data-drop`): at a foe, on the table, or, where the card can be played in several ways, on the plate of this one. */
export const placeOf = (legal: readonly Pick<Legal<Shape>, "action">[], { card, target, how }: Play): string => (target !== null ? enemyId(target) : playsOf(legal, card) > 1 ? `way:${card}:${how ?? ""}` : TABLE);
/** Every way a card of the hand can be played now. */
export const waysOf = (legal: readonly Legal<Shape>[], uid: number): readonly Way[] => legal.flatMap(({ key, action: a }) => (a.t === "play" && a.card === uid ? [{ key, at: placeOf(legal, a) }] : []));

/** One way of a card as a plate: where it stands, the module's words for it (core `playNames`), and what is drawn on it by them. */
export type Plate = Place & { readonly uid: number; readonly key: ActionKey; readonly is: "when" | "put" };
const SIZE = { desk: { when: [268, 128, 22], put: [80, 104, 8] }, phone: { when: [196, 84, 12], put: [54, 66, 5] } } as const;

/** The plates of every card in the hand that has some, in rows about `on`, the middle of the lowest row. */
export function platesOf(legal: readonly Legal<Shape>[], names: Readonly<Record<string, string>>, on: { readonly x: number; readonly y: number; readonly w: number; readonly phone: boolean }): readonly Plate[] {
  const all = legal.flatMap(({ key, action: a }) => (a.t === "play" && placeOf(legal, a).startsWith("way:") ? [{ key, a, says: names[key as string] ?? "" }] : []));
  return [...new Set(all.map((p) => p.a.card))].flatMap((card): Plate[] => {
    const its = all.filter((p) => p.a.card === card), is = its.every((p) => p.says.startsWith("Pay ")) ? "put" : "when";
    const row = is === "put" ? [...its].sort((p, q) => Number(p.a.how) - Number(q.a.how)) : its, [most, h, gap] = SIZE[on.phone ? "phone" : "desk"][is];
    // As many as there are stand in one row for as long as a finger gets each of them.
    const w = Math.max(Math.min(44, most), Math.min(most, Math.floor((on.w - gap * (row.length - 1)) / row.length)));
    const across = Math.max(1, Math.floor((on.w + gap) / (w + gap))), rows = Math.ceil(row.length / across);
    return row.map(({ key, a, says }, i) => {
      const r = Math.floor(i / across), n = Math.min(across, row.length - r * across);
      return { name: placeOf(legal, a), says, line: `${says}.`, uid: card as unknown as number, key, is, rect: { x: on.x - (n * (w + gap) - gap) / 2 + (i % across) * (w + gap), y: on.y - h / 2 - (rows - 1 - r) * (h + gap), w, h } };
    });
  });
}

/** The band over a plate's words. */
const Band = ({ small, children }: { readonly small: boolean; readonly children: ReactNode }) => <span className="display" style={{ display: "block", padding: small ? "1px 8px 2px" : "3px 12px 4px", background: "var(--ink)", color: "var(--paper)", fontSize: small ? 16 : 22, lineHeight: 1.1, whiteSpace: "nowrap", textTransform: "uppercase" }}>{children}</span>;

function Face({ of, small, sack }: { readonly of: Plate; readonly small: boolean; readonly sack: number }) {
  const says = of.says as string;
  if (of.is === "put") {
    const n = /\d+/.exec(says)?.[0];
    return <span style={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: small ? 2 : 6 }}><b className="display" style={{ fontSize: small ? 32 : 50, lineHeight: 0.9 }}>{n}</b><LimitStrip left={1} of={1} h={small ? 14 : 22} /></span>;
  }
  const [when, what = ""] = says.split(": "), [, n = "", whom = what] = /^(\d+) (.*)$/.exec(what) ?? [];
  return <><Band small={small}>{when}</Band><span style={{ display: "flex", alignItems: "center", gap: small ? 6 : 10, padding: small ? "4px 8px" : "10px 14px" }}><span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "var(--game-red)" }}><Glyph name="hit" size={small ? 24 : 36} /><b className="display" style={{ fontSize: small ? 36 : 56, lineHeight: 0.95 }}>{n}</b></span><span style={{ fontSize: small ? 15 : 19, lineHeight: 1.15, fontWeight: 700 }}>{whom}</span></span></>;
}

/** The plates of the card that is held; the one it would go to stands out. The shell lays the press over each (Hand.tsx). */
export const Plates = (props: { readonly of: readonly Plate[]; readonly lit: ActionKey | null; readonly phone: boolean; readonly sack: number; readonly title: string | null }) => {
  const [first] = props.of;
  if (first === undefined) return null;
  const top = Math.min(...props.of.map((p) => p.rect.y)), left = Math.min(...props.of.map((p) => p.rect.x)), right = Math.max(...props.of.map((p) => p.rect.x + p.rect.w)), h = props.phone ? 24 : 32;
  return (
    <div data-region="ways" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {props.title !== null && <span className="display" style={{ position: "absolute", left: (left + right) / 2, top: top - h - (props.phone ? 5 : 9), transform: "translateX(-50%)", height: h, lineHeight: `${h}px`, padding: "0 12px", fontSize: h * 0.72, whiteSpace: "nowrap", background: "var(--ink)", color: "var(--paper)" }}>{props.title}</span>}
      {props.of.map((p) => <span key={p.name} className="tip" style={{ position: "absolute", left: p.rect.x, top: p.rect.y, width: p.rect.w, height: p.rect.h, boxSizing: "border-box", overflow: "hidden", padding: 0, ...(props.lit === p.key ? { outline: "4px solid var(--paper)", transform: "translateY(-6px)" } : {}) } as CSSProperties}><Face of={p} small={props.phone} sack={props.sack} /></span>)}
    </div>
  );
};

/** The cards a card may take one of, over the whole fight: one is picked, and the button beside it takes it. */
export function TakeOne(props: { readonly list: ListView; readonly words: { readonly pick: string; readonly done: string }; readonly legal: readonly Legal<Shape>[]; readonly size: Size; readonly phone: boolean; readonly act: number; readonly left: number | null }) {
  const { list, words, legal, phone } = props, back = legal.find((l) => l.action.t === "doneChoosing")?.key ?? null;
  const cards = list.cards.map(({ card, why }): ListedCard => ({ face: faceOf(card, card.uid as unknown as number), takes: legal.find((l) => l.action.t === "chooseCard" && l.action.card === card.uid)?.key ?? null, why }));
  return (
    <div data-region="take-one" style={{ position: "absolute", inset: 0, zIndex: "calc(var(--z-flight) + 1)" } as CSSProperties}>
      <TablePage size={props.size} phone={phone} act={props.act} region="pick">
        <CardsBeside
          cards={cards}
          zone="choice"
          act={{ word: words.pick, title: words.pick }}
          over={<h1 className="display" style={{ display: "flex", alignItems: "center", gap: phone ? 12 : 22, fontSize: phone ? "var(--fs-lg)" : "var(--fs-title)", lineHeight: 1.1, margin: 0 }}>{list.title}{!phone && props.left !== null && <LimitStrip left={props.left} h={24} label={`${props.left} tokens left`} />}</h1>}
          under={back !== null && <ActionButton actionKey={back} className="i-press" attrs={{ "data-quiet": "" }}>{words.done}</ActionButton>}
        />
      </TablePage>
    </div>
  );
}

/** What the button beside the hand does with the cards that are marked. Nothing goes before it is pressed (a player, 2026-12-27: three presses threw three cards away, and one of them was another than they meant). */
export function doneSays(ev: string, n: number): string {
  const cards = n === 1 ? "1 card" : `${n} cards`;
  switch (ev) {
    case "triage": return n === 0 ? "Discard none" : `Discard ${cards}`;
    case "fan": return n === 0 ? "Send none" : `Send ${cards}`;
    case "stash": return "Put it aside";
    default: return "Choose it";
  }
}

/** What a choice from the hand asks, in the module's words where it has some. */
export function askOf(choice: { readonly choice: string; readonly remaining: number; readonly marked?: readonly unknown[]; readonly own?: { readonly pick: string } }, inHand: number): string {
  const n = choice.marked === undefined ? Math.min(choice.remaining, inHand) : choice.remaining;
  if (choice.own !== undefined) return n > 1 ? `${choice.own.pick}: up to ${n}` : choice.own.pick;
  const cards = n === 1 ? "a card" : `${n} cards`;
  return choice.choice === "topdeck" ? `Put ${cards} on top of your draw pile` : `Exhaust ${cards}`;
}

/** Where a plate has its place no dashed ring lies over it. */
export const ringOf = (place: string): CSSProperties => (place.startsWith("way:") ? { borderColor: "transparent", background: "transparent" } : {});
