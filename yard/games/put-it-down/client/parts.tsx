// What the pages share: a card's and an artifact's face, the run bar, and a page under it with its picture behind.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { ActionKey, CardFace, ViewProps } from "../../../packages/shell/src/game.ts";
import type { MarkRule } from "../../../packages/shell/src/ui/hand/marks.ts";
import { marksOf } from "../../../packages/shell/src/ui/hand/marks.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { MORNING, TURN_MINUTES } from "../content/index.ts";
import { WAY, words } from "../content/words.ts";
import type { Shape } from "./engine.ts";
import { Key } from "./key.tsx";

export type Props = ViewProps<Shape>;
export const BAR_H = 36;
export const key = (k: string): ActionKey => k as ActionKey;

/** The shell's parts tell cards apart by a number; the run's are "c12". */
export const uidOf = (uid: string): number => Number(uid.slice(1));

/** What a card gives, for a face too narrow for its words. */
const MARKS: readonly MarkRule[] = [
  { find: /end up (\d+)/, glyph: "up" }, { find: /holds (\d+)/, glyph: "hold" }, { find: /goes (\d+) places/, glyph: "push" }, { find: /gets (\d+) strength/, glyph: "arms" },
  { find: /it (\d+) less/, glyph: "word" }, { find: /Draw (\d+)/, glyph: "draw" },
];

export function faceOf(id: string, level: number, uid = 0): CardFace {
  const c = words.card(id, level);
  const kind = c.cost === null ? "burden" : c.aims === "foe" ? "strike" : c.aims === "place" ? "move" : "trick";
  return { uid, id, tier: level, title: c.name, text: c.text, kind, rarity: c.rarity === "curse" ? "special" : c.rarity, art: `card/${id}`, glyph: null, cost: c.cost, upgraded: level > 0, marks: marksOf(c.text, MARKS) };
}
export const thingOf = (id: string): Thing => ({ picture: `relic/${id}`, name: words.name(id), text: words.artifactWords(id) });

/** What a thing takes of the morning. */
export const Minutes = (props: { readonly n: number | string; readonly size?: number }) => (
  <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: props.size ?? "var(--fs-lg)" }}><Glyph name="gold" size={20} />{props.n}</span>
);
/** The time by the clock when so many minutes of the morning are left. */
export const clock = (left: number): string => ((at) => `${Math.floor(at / 60)}:${String(at % 60).padStart(2, "0")}`)(7 * 60 + MORNING - left);

export function Bar(props: Props) {
  const { obs: o, view: v } = props.model;
  if (o === null || v === null) return null;
  const open = (drawer: string) => () => props.send({ kind: "drawer", open: drawer });
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H }}
      left={
        <>
          <BarItem glyph="health" n={`${v.health}/${v.healthMax}`} valueOf="health" label={`Health ${v.health} of ${v.healthMax}`} tip={{ title: `Health ${v.health} of ${v.healthMax}`, line: "At 0 the run is over." }} />
          <BarItem glyph="gold" n={clock(v.gold)} valueOf={undefined} label={`${clock(v.gold)}, ${v.gold} minutes till noon`} tip={{ title: `${v.gold} minutes till noon`, line: `Each turn of a fight takes ${TURN_MINUTES}. At noon people come home, and every floor has one more of them.` }} />
          {o.artifacts.map((a) => <ThingHeld key={a.id} thing={thingOf(a.id)} size={28} />)}
        </>
      }
      right={
        <>
          <BarItem glyph="deck" n={o.deck.length} valueOf="deck" label={`Deck ${o.deck.length}`} control="deck" onClick={open("deck")} tip={{ title: `Your deck, ${o.deck.length} cards`, line: "Every card you own." }} />
          <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={open("map")} tip={{ title: WAY.name, line: "Every stop, and the ways between them." }} />
        </>
      }
    />
  );
}

/** What a page holds, drawn smaller where the window is too low for it, so that no way on is ever cut off. */
function Fitted(props: { readonly room: number; readonly children: ReactNode }) {
  const held = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(1);
  useLayoutEffect(() => setSize(Math.min(1, props.room / (held.current?.offsetHeight ?? props.room))));
  return <div ref={held} className="col" style={{ flex: "none", alignItems: "center", gap: 24, transform: size < 1 ? `scale(${size})` : undefined }}>{props.children}</div>;
}

/** A page of the run: its picture, the bar over it, what it holds in the middle and UNDO in its corner. */
export function Page(props: Props & { readonly region: string; readonly picture: string; readonly title?: string; readonly says?: ReactNode; readonly children: ReactNode; readonly bare?: boolean }) {
  const { w, h } = props.box.size;
  return (
    <>
      <Behind picture={props.picture} w={w} h={h} />
      {props.bare !== true && <Bar {...props} />}
      <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0, alignItems: "center", justifyContent: "center" }}>
        <Fitted room={h - BAR_H - 48}>
          {props.title !== undefined && (
            <div style={{ textAlign: "center" }}>
              <h1 className="display" style={{ fontSize: "var(--fs-title)", margin: 0 }}>{props.title}</h1>
              {props.says !== undefined && <p data-words="story" style={{ margin: "8px auto 0", maxWidth: 640, fontSize: "var(--fs-lg)" }}>{props.says}</p>}
            </div>
          )}
          {props.children}
        </Fitted>
      </div>
      {props.bare !== true && <UndoButton style={{ position: "absolute", right: 20, bottom: 20 }} />}
    </>
  );
}

export const Behind = (props: { readonly picture: string; readonly w: number; readonly h: number }) => (
  <div aria-hidden="true" style={{ position: "absolute", inset: 0, opacity: 0.55 }}><Art artKey={props.picture} w={props.w} h={props.h} /></div>
);

/** A button that is only what it holds: a card, a picture. */
const BARE: CSSProperties = { padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" };

const CARD = { w: 210, h: 292 } as const;
export function CardButton(props: { readonly id: string; readonly level: number; readonly at: string; readonly uid: number; readonly zone: string }) {
  return (
    <ActionButton actionKey={props.at} style={BARE}>
      <Key face={faceOf(props.id, props.level, props.uid)} {...CARD} zone={props.zone} tips />
    </ActionButton>
  );
}

export const GoOn = (props: { readonly at: string; readonly word: string }) => (
  <ActionButton actionKey={props.at} moveOn="leave" style={{ minWidth: 160, minHeight: 52, fontSize: "var(--fs-lg)" }}>{props.word}</ActionButton>
);

/** Cards looked at in a drawer: like ones stand once, with how many there are. */
export function Pile(props: { readonly cards: readonly { readonly id: string; readonly level: number }[]; readonly zone: string }) {
  const many = new Map<string, number>();
  for (const c of props.cards) many.set(`${c.id}:${c.level}`, (many.get(`${c.id}:${c.level}`) ?? 0) + 1);
  const each = [...many].map(([k, n]) => ({ face: faceOf(k.split(":")[0]!, Number(k.split(":")[1])), n })).sort((a, b) => a.face.title.localeCompare(b.face.title));
  return (
    <div className="row" data-zone={props.zone} style={{ gap: 8, marginTop: 8 }}>
      {each.map(({ face, n }) => (
        <span key={face.title} style={{ position: "relative", display: "inline-flex" }}>
          <Key face={face} w={150} h={210} zone={props.zone} tips />
          {n > 1 && <b className="display" style={{ position: "absolute", right: 4, bottom: 4, padding: "0 6px", borderRadius: 6, background: "var(--ink)", color: "var(--paper)" }}>x{n}</b>}
        </span>
      ))}
    </div>
  );
}
