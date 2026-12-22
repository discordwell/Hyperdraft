// The last page: the light met or put out, then the whole run on one page, and the next one a press away.

import type { CSSProperties } from "react";
import type { CardView, RunView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Send } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton } from "../../../../packages/shell/src/ui/Again.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { faceOf } from "../table.tsx";
import { Mark, Place, Quiet, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { glow, night, roadStyle, shadowText, warm } from "./skin/look.ts";
import { MARKS, markOf } from "./skin/marks.ts";
import type { RoadView, WayView } from "./view.ts";

const list = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)!}`);

/** What the run came to, in a line, and what its lantern did. */
export const endedWords = (won: boolean, run: RunView, road: RoadView): string => won ? "Three beacons answer, and the ferry comes in." : `It ended in ${game.content.acts[run.act - 1]!.name}, with ${["no beacon", "one beacon", "two beacons", "three beacons"][road.way.filter(w => w.lit).length]} burning.`;
export const burnedWords = ({ best }: RoadView): string => best === 0 ? "Your lantern never stayed lit." : `Your lantern stayed lit for ${best} ${best === 1 ? "fight" : "fights in a row"}.`;

export function LastPage(props: { readonly box: DesignBox; readonly won: boolean; readonly run: RunView; readonly road: RoadView; readonly send: Send<Shape> }) {
  const { won, run, road } = props;
  const beaten = useStore().ended()?.by?.foe != null;
  const wide = wideOf(props.box, 0);
  return (
    <Place box={props.box} bare region="ending" picture={pictureOf(won ? "won" : "lost", run.act)} shade={`linear-gradient(180deg, transparent 34%, ${night(0.72)} 56%, ${night(0.92)})`}>
      <style>{roadStyle}</style>
      {beaten ? <BeatBy size={190} style={ABOVE} /> : road.lostTo !== null && (
        <span className="display" style={ABOVE}>
          <span style={{ display: "flex", gap: 14 }}>{road.lostTo.foes.map(foe => <FoePicture key={foe} foe={foe} px={150} />)}</span>
          {list(road.lostTo.names)}
        </span>
      )}
      <div className="road-moving" style={{ position: "absolute", left: 64, right: 64, top: 372, bottom: 34, display: "grid", gridTemplateRows: "auto auto 1fr auto", gap: 16 }}>
        <header style={{ display: "flex", alignItems: "flex-end", gap: 30, textShadow: shadowText }}>
          <div style={{ flex: 1 }}>
            <h1 className="display" style={{ margin: 0, fontSize: 64, lineHeight: 1.04 }}>{won ? "She sees your light." : "Your light went out."}</h1>
            <p style={{ margin: "8px 0 0", fontSize: 22, color: "var(--pale)" }}>
              {endedWords(won, run, road)} {burnedWords(road)}
            </p>
          </div>
          <div style={{ display: "grid", justifyItems: "end", gap: 6, fontSize: 18 }}>
            <EndLine />
            <LastRuns />
          </div>
        </header>
        <Way way={road.way} won={won} wide={wide - 128} />
        <Deck deck={run.deck} wide={wide - 128} />
        <footer style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {run.relics.map(r => <Relic key={r.relic} relic={r} />)}
          <span style={{ flex: 1 }} />
          <Quiet name="Title" control="to-title" moveOn="title" onClick={() => props.send({ kind: "title" })} />
          <ChooseButton<Shape> send={props.send} className="road-quiet" />
          <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={props.send} className="road-main" />
        </footer>
      </div>
    </Place>
  );
}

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

function Deck(props: { readonly deck: readonly CardView[]; readonly wide: number }) {
  const same = new Map<string, CardView[]>();
  for (const c of props.deck) same.set(`${c.card}:${c.tier}`, [...(same.get(`${c.card}:${c.tier}`) ?? []), c]);
  const order = [...same.values()].sort(([a], [b]) => RANK.indexOf(b!.rarity) - RANK.indexOf(a!.rarity) || a!.name.localeCompare(b!.name));
  const w = 128, h = 180, step = Math.min(w + 12, (props.wide - w) / Math.max(1, order.length - 1));
  return (
    <div data-region="deck" style={{ position: "relative", height: h }}>
      {order.map((cards, i) => (
        <span key={cards[0]!.uid} className="road-fan" style={{ position: "absolute", left: i * step, top: 0 }}>
          <Card face={faceOf(cards[0]!)} w={w} h={h} zone="ending" tips />
          {cards.length > 1 && <span className="display" style={{ position: "absolute", left: 8, bottom: 8, padding: "1px 8px", borderRadius: 6, background: night(0.9), color: "var(--pale)", fontSize: 18 }}>x{cards.length}</span>}
        </span>
      ))}
    </div>
  );
}
const RANK = ["special", "starter", "common", "uncommon", "rare"];

function Relic(props: { readonly relic: RunView["relics"][number] }) {
  const tip = useTip({ title: props.relic.name, line: props.relic.text });
  return <span {...tip} role="img" aria-label={props.relic.name} ><RelicPicture relic={props.relic.relic} size={54} /></span>;
}
