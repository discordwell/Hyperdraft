// The last page: the light met or put out, then the whole run on one page, and the next one a press away.

import type { CSSProperties } from "react";
import { useState } from "react";
import type { CardView, RunView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Send } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, useEndingOffer } from "../../../../packages/shell/src/ui/Again.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { RunDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { faceOf } from "../table.tsx";
import { useArrival } from "./arrive.ts";
import { standsOver } from "./figure.ts";
import { FerryIn } from "./ferry.tsx";
import { DealMarks } from "./offered.tsx";
import { Mark, Place, Quiet, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { glow, night, roadStyle, shadowText, warm } from "./skin/look.ts";
import { MARKS, markOf } from "./skin/marks.ts";
import type { RoadView, WayView } from "./view.ts";
import { list } from "../../mechanics/road.ts";


/** What the run came to, in a line, and what its lantern did. */
export const endedWords = (won: boolean, run: RunView, road: RoadView): string => won ? "Three beacons are lit, and the ferry comes in." : `It ended in ${game.content.acts[run.act - 1]!.name}, with ${["no beacon", "one beacon", "two beacons", "three beacons"][road.way.filter(w => w.lit).length]} burning.`;
export const burnedWords = ({ best }: RoadView): string => best === 0 ? "Your lantern never stayed lit." : `At its brightest your lantern had ${best === 1 ? "one light" : `${best} lights`}.`;

export function LastPage(props: { readonly box: DesignBox; readonly won: boolean; readonly run: RunView; readonly road: RoadView; readonly send: Send<Shape> }) {
  const { won, run, road } = props;
  const beaten = useStore().ended()?.by?.foe ?? null, foe = won ? null : beaten ?? road.lostTo?.foes[0] ?? null, stands = standsOver(foe);
  const over = stands ? { ...ABOVE, top: 76 } : ABOVE;
  const offer = useEndingOffer(won, run.difficulty);
  const wide = wideOf(props.box, 0);
  const comes = useArrival('[data-region="way"] > [role=img]', '[data-region="deck"] > [role=img]');
  // What was carried stands left of the ways on, as large as leaves them their room.
  const relic = Math.min(54, (wide - 128 - (offer ? 1010 : 660)) / Math.max(1, run.relics.length) - 14);
  return (
    <Place box={props.box} bare region="ending" over={won && <FerryIn wide={props.box.size.w} high={props.box.size.h} />} picture={pictureOf(won ? "won" : lostTo(foe), run.act)} shade={`linear-gradient(180deg, transparent 34%, ${night(0.72)} 56%, ${night(0.92)})`}>
      <style>{roadStyle}</style>
      <div data-late="">
        {beaten !== null ? <BeatBy size={stands ? 0 : 190} style={over} /> : !won && road.lostTo !== null && (
          <span className="display" style={over}>
            {!stands && <span style={{ display: "flex", gap: 14 }}>{road.lostTo.foes.map(foe => <FoePicture key={foe} foe={foe} px={150} />)}</span>}
            {list(road.lostTo.names)}
          </span>
        )}
      </div>
      <div ref={comes} className="road-moving" style={{ position: "absolute", left: 64, right: 64, top: 372, bottom: 34, display: "grid", gridTemplateRows: "auto auto 1fr auto", gap: 16 }}>
        <header style={{ display: "flex", alignItems: "flex-end", gap: 30, textShadow: shadowText }}>
          <div style={{ flex: 1 }}>
            <h1 className="display" style={{ margin: 0, fontSize: 64, lineHeight: 1.04 }}>{won ? "She sees your light." : "Your light went out."}</h1>
            <p style={{ margin: "8px 0 0", fontSize: 22, color: "var(--pale)" }}>
              {endedWords(won, run, road)} {burnedWords(road)}
            </p>
          </div>
          <div style={{ display: "grid", justifyItems: "end", gap: 6, fontSize: 18 }}>
            <RunDeal />
            <EndLine />
            <LastRuns />
          </div>
        </header>
        <Way way={road.way} won={won} wide={wide - 128} />
        <Deck deck={run.deck} wide={wide - 128} />
        <footer style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ flex: 1, display: "flex", gap: 14 }}>{run.relics.map(r => <Relic key={r.relic} relic={r} size={relic} />)}</span>
          <Quiet name="Title" control="to-title" moveOn="title" onClick={() => props.send({ kind: "title" })} />
          <ChooseButton<Shape> send={props.send} deals={!offer} className="road-quiet" />
          {offer && <DealMarks send={props.send} />}
          <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={props.send} noDeal={offer} className="road-main" />
        </footer>
      </div>
    </Place>
  );
}

/** The last page's picture of a run that was lost: with the foe that ended it over Pip, where it is drawn. */
export const lostTo = (foe: string | null): string => (standsOver(foe) ? `lost:${foe}` : "lost");

/** What put the light out, over the water: the foe that struck last, or everyone in the fight when it was no foe's blow. */
const ABOVE: CSSProperties = { position: "absolute", right: 64, top: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 28, textShadow: shadowText };

/** Every stop of the run in one line, a lamp's light on each, the beacons between the acts, and where it ended. */
function Way(props: { readonly way: readonly WayView[]; readonly won: boolean; readonly wide: number }) {
  const stops = props.way.flatMap(w => w.stops.map(s => ({ ...s, act: w.act, lit: w.lit })));
  const step = Math.min(66, (props.wide - 60) / Math.max(1, stops.length - 1));
  const at = (i: number) => ({ x: 30 + i * step, y: 42 + Math.sin(i * 1.15) * 13 });
  const d = stops.map((_, i) => { const p = at(i), q = at(i - 1); return i === 0 ? `M${p.x} ${p.y}` : `C${q.x + step * 0.5} ${q.y} ${p.x - step * 0.5} ${p.y} ${p.x} ${p.y}`; }).join("");
  return (
    <div data-region="way" style={{ position: "relative", height: 88 }}>
      <svg width={props.wide} height={88} style={{ position: "absolute", left: 0, top: 0 }} fill="none"><path d={d} stroke={warm(0.2)} strokeWidth={9} strokeLinecap="round" /><path d={d} stroke="var(--warm)" strokeWidth={2.2} /></svg>
      {stops.map((s, i) => {
        const p = at(i), beacon = s.kind === LAST_STOP, end = i === stops.length - 1 && !props.won;
        const size = beacon ? 54 : 28;
        return <WayStop key={i} x={p.x} y={p.y - (beacon ? 12 : 0)} size={size} end={end} word={beacon ? game.content.acts[s.act - 1]!.name : game.content.map!.kinds[s.kind]?.word ?? s.kind} svg={beacon ? MARKS[s.lit || props.won ? "lit" : "last"]! : markOf(s.kind)} bright={beacon && (s.lit || props.won)} />;
      })}
    </div>
  );
}

function WayStop(props: { readonly x: number; readonly y: number; readonly size: number; readonly end: boolean; readonly word: string; readonly svg: string; readonly bright: boolean }) {
  const tip = useTip({ title: props.word, line: props.end ? "Your light went out here." : "" });
  const ground = props.size + (props.bright ? 0 : 12);
  return (
    <span {...tip} role="img" aria-label={props.word} style={{ position: "absolute", left: props.x - ground / 2, top: props.y - ground / 2, width: ground, height: ground, display: "grid", placeItems: "center", borderRadius: "50%", background: props.bright ? undefined : night(0.9), color: props.end ? "var(--danger)" : "var(--pale)", boxShadow: props.end ? "0 0 0 2px var(--danger)" : undefined, filter: props.bright ? glow(12) : undefined }}>
      <Mark svg={props.svg} size={props.size} />
    </span>
  );
}

const DECK_H = 180;
const WHOLE = { w: 200, h: 280 };

/** The deck at a glance: a picture and a name for each card, the rarest first, in two rows; the one pointed at stands over them whole. */
function Deck(props: { readonly deck: readonly CardView[]; readonly wide: number }) {
  const [over, setOver] = useState<number | null>(null);
  const same = new Map<string, CardView[]>();
  for (const c of props.deck) same.set(`${c.card}:${c.tier}`, [...(same.get(`${c.card}:${c.tier}`) ?? []), c]);
  const order = [...same.values()].sort(([a], [b]) => RANK.indexOf(b!.rarity) - RANK.indexOf(a!.rarity) || a!.name.localeCompare(b!.name));
  const rows = order.length <= 8 ? 1 : 2, across = Math.ceil(order.length / rows), gap = 12, line = 24;
  const high = (DECK_H - (rows - 1) * 10) / rows, w = Math.min((high - line) * 2, (props.wide - (across - 1) * gap) / across);
  const left = (i: number) => (i % across) * (w + gap), top = (i: number) => Math.floor(i / across) * (high + 10);
  const whole = over === null ? undefined : order[over]?.[0];
  return (
    <div data-region="deck" style={{ position: "relative", height: DECK_H }} onMouseLeave={() => setOver(null)}>
      {order.map((cards, i) => {
        const face = faceOf(cards[0]!), name = `${face.title}${face.upgraded ? "+" : ""}`;
        return (
          <div key={cards[0]!.uid} role="img" aria-label={`${name}${cards.length > 1 ? `, ${cards.length} of them` : ""}`} onMouseEnter={() => setOver(i)} style={{ position: "absolute", left: left(i), top: top(i), width: w, height: high }}>
            <span style={{ display: "block", height: high - line, borderRadius: 6, overflow: "hidden", border: `1px solid ${over === i ? "var(--warm)" : night(0.9)}` }}><Art artKey={face.art!} w={Math.round(w)} h={Math.round(high - line)} /></span>
            <span style={{ display: "block", marginTop: 4, textAlign: "center", whiteSpace: "nowrap", fontSize: Math.min(16, (w / name.length) * 1.9), lineHeight: "20px", textShadow: shadowText }}>{name}</span>
            {cards.length > 1 && <span className="display" style={{ position: "absolute", right: 5, top: 5, padding: "0 7px", borderRadius: 6, background: night(0.86), fontSize: 17 }}>x{cards.length}</span>}
          </div>
        );
      })}
      {whole !== undefined && <div aria-hidden="true" style={{ position: "absolute", zIndex: 2, left: Math.max(0, Math.min(props.wide - WHOLE.w, left(over!) + w / 2 - WHOLE.w / 2)), bottom: DECK_H - top(over!) + 10, pointerEvents: "none", animation: "road-in .15s both" }}><Card face={faceOf(whole)} w={WHOLE.w} h={WHOLE.h} zone="ending" /></div>}
    </div>
  );
}
const RANK = ["special", "starter", "common", "uncommon", "rare"];

function Relic(props: { readonly relic: RunView["relics"][number]; readonly size: number }) {
  const tip = useTip({ title: props.relic.name, line: props.relic.text }, { page: `r:${props.relic.relic}` });
  return <span {...tip} role="img" aria-label={props.relic.name} ><RelicPicture relic={props.relic.relic} size={props.size} /></span>;
}
