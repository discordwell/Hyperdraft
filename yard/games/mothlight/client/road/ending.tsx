// The last page: the light met or put out, the way that led there as a line of lamps over the water, and the next run a
// press away. The cards are a press away too.

import type { CSSProperties } from "react";
import type { RunView } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Send } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { AgainButton, ChooseButton, useEndingOffer } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RunDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import { useArrival } from "./arrive.ts";
import { standsOver } from "./figure.ts";
import { FerryIn } from "./ferry.tsx";
import { DealMarks } from "./offered.tsx";
import { Place, Quiet, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { night, roadStyle, shadowText } from "./skin/look.ts";
import { wayStyle } from "./skin/way-line.ts";
import type { RoadView } from "./view.ts";
import { WayLine } from "./way-line.tsx";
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
  const comes = useArrival();
  // What was carried stands left of the ways on, as large as leaves them their room.
  const relic = Math.min(54, (wide - 128 - (offer ? 1180 : run.tuning !== undefined ? 1170 : 830)) / Math.max(1, run.relics.length) - 14);
  return (
    <Place box={props.box} bare region="ending" over={won && <FerryIn wide={props.box.size.w} high={props.box.size.h} />} picture={pictureOf(won ? "won" : lostTo(foe), run.act)} shade={`linear-gradient(180deg, transparent 48%, ${night(0.55)} 66%, ${night(0.9)} 88%)`}>
      <style>{roadStyle + wayStyle}</style>
      <div data-late="">
        {beaten !== null ? <BeatBy size={stands ? 0 : 190} style={over} /> : !won && road.lostTo !== null && (
          <span className="display" style={over}>
            {!stands && <span style={{ display: "flex", gap: 14 }}>{road.lostTo.foes.map(foe => <FoePicture key={foe} foe={foe} px={150} />)}</span>}
            {list(road.lostTo.names)}
          </span>
        )}
      </div>
      <div ref={comes} className="road-moving">
        <WayLine way={road.way} won={won} wide={wide} style={{ position: "absolute", left: 0, top: LINE_TOP }} />
        <div style={{ position: "absolute", left: 64, right: 64, bottom: 34, display: "grid", gap: 22 }}>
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
          <footer style={{ display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap" }}>
            <DeckPack cards={run.deck.length} send={props.send} className="road-quiet" />
            <span style={{ flex: 1, display: "flex", gap: 14 }}>{run.relics.map(r => <Relic key={r.relic} relic={r} size={relic} />)}</span>
            <Quiet name="Title" control="to-title" moveOn="title" onClick={() => props.send({ kind: "title" })} />
            <ChooseButton<Shape> send={props.send} deals={!offer} className="road-quiet" />
            {offer && <DealMarks send={props.send} />}
            <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={props.send} noDeal={offer} className="road-main" />
          </footer>
        </div>
      </div>
    </Place>
  );
}

/** The last page's picture of a run that was lost: with the foe that ended it over Pip, where it is drawn. */
export const lostTo = (foe: string | null): string => (standsOver(foe) ? `lost:${foe}` : "lost");

/** Where the line of lamps hangs: in front of the water, under the beacons, the ferry and whoever ended the run. */
const LINE_TOP = 446;

/** Every card the run had, a press away: the page itself is the way that was gone. */
export function DeckPack(props: { readonly cards: number; readonly send: Send<Shape>; readonly className: string }) {
  return (
    <TipButton words={{ title: `Your deck, ${props.cards} cards`, line: "Every card you owned." }} data-control="deck" className={props.className} onClick={() => props.send({ kind: "drawer", open: "deck" })}>
      <span className="last-pack"><i aria-hidden="true" />{props.cards} cards</span>
    </TipButton>
  );
}

/** What put the light out, over the water: the foe that struck last, or everyone in the fight when it was no foe's blow. */
const ABOVE: CSSProperties = { position: "absolute", right: 64, top: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: 28, textShadow: shadowText };

function Relic(props: { readonly relic: RunView["relics"][number]; readonly size: number }) {
  const tip = useTip({ title: props.relic.name, line: props.relic.text }, { page: `r:${props.relic.relic}` });
  return <span {...tip} role="img" aria-label={props.relic.name} ><RelicPicture relic={props.relic.relic} size={props.size} /></span>;
}
