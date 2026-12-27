// A stop where something happens and nobody fights: the place (things.tsx), and beside it each choice as a note with what it costs and what
// it gives, and the way out, which is free. The events are the game's own data (packages/mechanics/src/events); this page
// draws whichever one the run stands at.

import type { ReactNode } from "react";
import { cardId, relicId, relicText } from "../../../packages/core/src/index.ts";
import type { EventAt, EventChoice, EventCost, EventGain } from "../../../packages/mechanics/src/index.ts";
import { eventAt } from "../../../packages/mechanics/src/index.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Card, saidText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { wordsOf } from "../../../packages/shell/src/ui/card/faces.ts";
import { game } from "../content/index.ts";
import { GUESTS } from "../content/things.ts";
import type { Model } from "./engine.tsx";
import type { Size } from "./ink.tsx";
import { useFits } from "./fits.ts";
import { Page } from "./ink.tsx";
import { cardFace } from "./pack.tsx";
import { painted } from "./painted.ts";
import { PLACE_CSS, Scene } from "./places.tsx";
import { Under } from "./things.tsx";

/** The event the page stands at, or null on any other page. */
export function eventOf(m: Pick<Model, "obs" | "shown">): EventAt | null {
  const screen = (m.shown ?? m.obs)?.screen;
  return screen?.view === "board" ? eventAt(game, screen.hub) : null;
}

/** One thing of a trade: a number and what it is of, a card by its face, an artifact by its picture with what it does. */
function Thing(props: { readonly of: EventCost | EventGain; readonly gets: boolean; readonly phone: boolean; /** Its note is called after it already. */ readonly unnamed?: boolean }) {
  const { glyphs } = useStore().game, { of, phone } = props, words = { fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: 1.2 } as const;
  if ("health" in of || "gold" in of) {
    const [n, what] = "health" in of ? [of.health, "health"] : [of.gold, "cookies"];
    return <span style={{ ...words, display: "inline-flex", alignItems: "baseline", gap: 6 }}><b className="display" style={{ fontSize: phone ? "var(--fs-xl)" : 44, lineHeight: 1 }}>{props.gets ? "+" : "\u2212"}{n}</b>{what}</span>;
  }
  // A guest pass is drawn on its note as any artifact is.
  if ("own" in of && of.own.startsWith("guest:")) return <Thing of={{ relic: `${GUESTS}${of.own.slice(6)}` }} gets={props.gets} phone={phone} unnamed />;
  if ("says" in of) return <span data-words="rules" style={{ ...words, textAlign: "left" }}>{of.says[0]!.toUpperCase()}{of.says.slice(1)}{of.says.endsWith(".") ? "" : "."}</span>;
  if ("relic" in of) {
    const r = game.content.relics[relicId(of.relic)], s = phone ? 40 : props.unnamed === true ? 54 : 72;
    return r === undefined ? null : <span style={{ ...words, display: "inline-flex", alignItems: "center", gap: 10, textAlign: "left" }}><span aria-hidden="true" style={{ width: s, height: s, flex: "none" }}><Art artKey={`relic/${r.id}`} w={s} h={s} fit="contain" /></span><span>{props.unnamed !== true && <b>{r.name}</b>}<span data-words="rules" style={{ display: "block", fontSize: "var(--fs-md)" }}>{relicText({ game, combat: null }, r)}</span></span></span>;
  }
  const face = cardFace(cardId("card" in of ? of.card : of.curse));
  if (face === null) return null;
  // On a phone a card is its name and its words: two whole ones do not go under each other.
  return phone ? <span style={{ ...words, maxWidth: 200, textAlign: "left" }}><b>{face.title}</b><span data-words="rules" style={{ display: "block", fontSize: "var(--fs-sm)" }}>{saidText(wordsOf(face), glyphs)}</span></span> : <Card face={face} w={128} h={178} zone="event" tips kindWord={false} />;
}

function Choice(props: { readonly choice: EventChoice; readonly actionKey: string | null; readonly phone: boolean; /** One of so many that they stand closer. */ readonly close: boolean }) {
  const { choice, phone, close } = props, side = (word: string, of: readonly (EventCost | EventGain)[], gets: boolean): ReactNode => of.length === 0 ? null : <span style={{ display: "flex", alignItems: "center", gap: phone ? 8 : 12, minWidth: 0 }}><span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-md)", opacity: 0.75, width: phone ? 44 : 58, flex: "none" }}>{word}</span>{of.map((x, i) => <Thing key={i} of={x} gets={gets} phone={phone} />)}</span>;
  return (
    <ActionButton actionKey={props.actionKey} reason="You can't pay for it, or you have it already." className="i-bare p-half" style={{ position: "relative", display: "block", width: "100%" }}>
      <span className="i-note" style={{ display: "block", padding: phone ? "4px 14px 6px" : close ? "9px 24px 10px" : "16px 24px 18px" }}>
        <span className="display" style={{ display: "block", fontSize: phone ? "var(--fs-lg)" : close ? 27 : 32, lineHeight: 1.1 }}>{choice.label}</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: phone ? "4px 18px" : "10px 34px", marginTop: phone || close ? 3 : 10, alignItems: "center" }}>{side(choice.pays.some((p) => "curse" in p) ? "with it" : "costs", choice.pays, false)}{side("gives", choice.gets, true)}</span>
      </span>
    </ActionButton>
  );
}

/** The place, and beside what stands in its light the choices, each a note with its price. */
export function EventPage(props: { readonly at: EventAt; readonly phone: boolean; readonly size: Size; readonly act: number }) {
  const { def, keys, leave } = props.at, { phone, size } = props, from = painted(`event.${def.id}`) !== null ? (phone ? 0.5 : 0.58) : phone ? 0.42 : 0.47;
  // The words lie on black, whatever is painted behind them; where Krampus stands on the roof, right of them, they make way for him.
  const apart = def.id === "basket", name = (
    <div style={{ alignSelf: "flex-start", background: "var(--k)", padding: phone ? "1px 12px 4px" : "12px 22px 14px", ...(apart ? { position: "absolute", left: phone ? 14 : 44, top: phone ? 58 : 66, width: phone ? size.w * 0.44 : 560, boxSizing: "border-box" } : {}) }}>
      <h1 className="display" style={{ margin: 0, fontSize: phone ? 27 : 60, lineHeight: 1 }}>{def.name}</h1>
      {def.says !== undefined && <p data-words="story" style={{ margin: phone ? "2px 0 0" : "8px 0 0", fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-md)" : 22, lineHeight: 1.3 }}>{def.says}</p>}
    </div>
  );
  const fits = useFits<HTMLDivElement>(phone || def.choices.length > 2), gap = phone ? 6 : 18;
  return (
    <Page act={props.act} region="event">
      <style>{PLACE_CSS}</style>
      <Scene size={size}><Under id={def.id} /></Scene>
      <div ref={fits} style={{ position: "absolute", left: size.w * from, right: phone ? 14 : 44, top: phone ? 50 : 60, bottom: phone ? 8 : 34, display: "flex", flexDirection: "column", justifyContent: apart ? "flex-end" : "center" }}><div style={{ flex: "none", display: "flex", flexDirection: "column", gap }}>
        {!apart && name}
        <div data-region="choices" style={{ display: "flex", flexDirection: "column", gap: phone ? 6 : def.choices.length > 2 ? 11 : 16 }}>{def.choices.map((c, i) => def.id === "guest" && keys[i] == null ? null : <Choice key={c.label} choice={c} actionKey={keys[i] ?? null} phone={phone} close={def.choices.length > 2} />)}</div>
        <div><ActionButton actionKey={leave} moveOn="leave" className="i-press" attrs={{ "data-quiet": "" }} style={phone ? { padding: "4px 14px" } : undefined}>{def.leave}</ActionButton></div>
      </div></div>
      {apart && name}
    </Page>
  );
}
