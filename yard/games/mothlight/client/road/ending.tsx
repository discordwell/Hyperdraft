// The last page: the light met or put out, the way that led there as a line of lamps over the water, and the next run a
// press away. The cards are a press away too.

import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Observation, RunView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import type { DesignBox, Send } from "../../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { KeepRun } from "../../../../packages/shell/src/kept/Keep.tsx";
import { WhyLost } from "../../../../packages/shell/src/lookback/WhyLost.tsx";
import { AgainButton, OtherButton, useEndingOffer } from "../../../../packages/shell/src/ui/Again.tsx";
import { TipButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { RunDeal } from "../../../../packages/shell/src/ui/Deals.tsx";
import { FoePicture } from "../../../../packages/shell/src/ui/Foe.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../../packages/shell/src/ui/Past.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton, undoStands } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { game } from "../../content/index.ts";
import type { Shape, Stood } from "../engine.tsx";
import { useHome, useSea } from "../sea.tsx";
import { lostBy } from "../water.ts";
import { useArrival } from "./arrive.ts";
import { standsOver } from "./figure.ts";
import { FerryIn, HER_LAYERS } from "./ferry.tsx";
import { DealMarks } from "./offered.tsx";
import type { Picture } from "./place.tsx";
import { HIGH, Place, Quiet, paint, pictureOf, RelicPicture, wideOf } from "./place.tsx";
import { night, roadStyle, shadowText } from "./skin/look.ts";
import { wayStyle } from "./skin/way-line.ts";
import type { RoadView } from "./view.ts";
import { WayLine } from "./way-line.tsx";
import { list } from "../../mechanics/road.ts";
import { grows } from "../skin/grows.ts";
import { asText } from "../../../../packages/shell/src/theme/text.ts";

/** What the run came to, in one line: where it ended. */
export const endedWords = (won: boolean, run: RunView): string => (won ? "Three beacons are lit, and the ferry comes in." : `It ended in ${game.content.acts[run.act - 1]!.name}.`);

export function LastPage(props: { /** Who stands on the sea it was lost on. */ readonly stood: Stood | null; readonly box: DesignBox; readonly won: boolean; readonly run: RunView; readonly road: RoadView; readonly send: Send<Shape> }) {
  const { won, run, road } = props;
  const beaten = useStore().ended()?.by?.foe ?? null, foe = won ? null : beaten ?? road.lostTo?.foes[0] ?? null;
  const drawn = useSea(), { home, late, gone } = useHome(), sea = won ? home : drawn && props.stood !== null, stands = sea || standsOver(foe);
  const over = sea && !won ? named(lostBy(props.box, props.stood!, foe), props.box) : stands ? { ...ABOVE, top: 76 } : ABOVE;
  const offer = useEndingOffer(won, run.difficulty);
  const wide = wideOf(props.box);
  const comes = useArrival(), back = undoStands(useSnap());
  // What the ways on leave the relics is measured: a deal, a language or a font moves it.
  const between = useRef<HTMLSpanElement>(null), [room, setRoom] = useState(wide - 128 - (offer ? 1180 : back ? 860 : 700));
  useLayoutEffect(() => { if (between.current !== null && between.current.offsetWidth > 0) setRoom(between.current.offsetWidth); }, [wide, offer, back]);
  const kept = keptAt(room, run.relics.length);
  const relics = run.relics.map(r => <Relic key={r.relic} relic={r} size={kept.size} />);
  return (
    <Place box={props.box} open={sea} region="ending" over={won && <FerryIn wide={props.box.size.w} high={props.box.size.h} />} goes={late ? gone : null} {...(sea && !(won && late) ? {} : { picture: pictureOf(won ? "won" : lostTo(foe), run.act) })} shade={`linear-gradient(180deg, transparent 48%, ${night(0.55)} 66%, ${night(0.9)} 88%)`}>
      <style>{grows(roadStyle + wayStyle)}</style>
      <div data-late="">
        {beaten !== null ? <BeatBy size={stands ? 0 : 190} style={over} /> : !won && road.lostTo !== null && (
          <span className="display" style={over}>
            {!stands && <span style={{ display: "flex", gap: 14 }}>{road.lostTo.foes.map(foe => <FoePicture key={foe} foe={foe} px={150} />)}</span>}
            {list(road.lostTo.names)}
          </span>
        )}
      </div>
      <div ref={comes} className="road-moving">
        <WayLine way={road.way} won={won} wide={wide} style={{ position: "absolute", left: 0, top: sea && !won ? SEA_LINE_TOP : LINE_TOP }} />
        <div style={{ position: "absolute", left: 64, right: 64, bottom: 34, display: "grid", gap: 22 }}>
          <header style={{ display: "flex", alignItems: "flex-end", gap: 30, textShadow: shadowText }}>
            <div style={{ flex: "none" }}>
              <h1 className="display" style={{ margin: 0, fontSize: asText(64), lineHeight: 1.04 }}>{won ? "She sees your light." : "Your light went out."}</h1>
              <p style={{ margin: "8px 0 0", fontSize: asText(22), color: "var(--pale)" }}>
                {endedWords(won, run)}
              </p>
            </div>
            <Why />
            <Keep />
            <span style={{ flex: 1 }} />
            <div style={{ flex: "none", display: "grid", justifyItems: "end", gap: 6, fontSize: asText(18) }}>
              {kept.over && <span style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 12, width: Math.ceil(run.relics.length / 2) * (kept.size + 12) }}>{relics}</span>}
              <RunDeal />
              <EndLine />
              <LastRuns />
            </div>
          </header>
          <footer style={{ display: "flex", alignItems: "center", gap: 18, whiteSpace: "nowrap" }}>
            <DeckPack cards={run.deck.length} send={props.send} className="road-quiet" />
            <span ref={between} style={{ flex: "1 1 0", minWidth: 0, display: "flex", gap: 14 }}>{!kept.over && relics}</span>
            {back && <UndoButton />}
            <Quiet name="Title" control="to-title" moveOn="title" onClick={() => props.send({ kind: "title" })} />
            <OtherButton difficulty={run.difficulty} className="road-quiet" />
            {offer && <DealMarks send={props.send} />}
            <AgainButton<Shape> label="Again" difficulty={run.difficulty} send={props.send} noDeal={offer} className="road-main" />
          </footer>
        </div>
      </div>
    </Place>
  );
}

/** "Why did I lose?" (the owner, 2026-12-24) wears the game's board and not the shell's outline; its lines stand where skin/boards.ts has them. */
const OWN_BOARD: CSSProperties = { background: undefined, border: undefined, color: undefined };
const BARE: CSSProperties = {};
const WHY = { ask: "Why did I lose?", show: "Show me" } as const;
export const Why = () => <WhyLost style={OWN_BOARD} box={BARE} labels={WHY} />;
/** "Keep this run", won or lost (the owner, 2026-12-24: "we should store run histories locally but only on demand"): the same board beside it. */
const KEEP = { keep: "Keep this run", open: "Open this run" } as const;
export const Keep = () => <KeepRun style={OWN_BOARD} box={BARE} labels={KEEP} />;

/**
 * Where the relics of a run stand on its last page: left of the ways on, as large as those leave them room, or, where that
 * is too little, over the ways in two rows. In a window of 1440 by 900 seven were dots of 4 px (2026-12-24).
 */
export const keptAt = (room: number, relics: number): { readonly size: number; readonly over: boolean } => {
  const size = Math.min(54, room / Math.max(1, relics) - 14);
  return size < 40 ? { size: 44, over: true } : { size, over: false };
};

/** The last page's picture of a run that was lost: with the foe that ended it over Pip, where it is drawn. */
export const lostTo = (foe: string | null): string => (standsOver(foe) ? `lost:${foe}` : "lost");

/** Every picture the last page may stand on if the run ends in a fight with `foes`; `last`: it is the run's last fight. */
export const endsOf = (foes: readonly string[], act: number, last: boolean): readonly Picture[] => [...new Set(foes)].map((foe) => pictureOf(lostTo(foe), act)).concat(last ? [pictureOf("won", act), ...HER_LAYERS] : []);

/** Those, painted while the fight goes on (a film of a run's end, 2026-12-23: the page stood empty for four seconds). */
export function EndAhead({ o }: { readonly o: Observation | null }) {
  const at = o?.run.map?.stops.find((s) => s.id === o.run.map!.at)?.kind, act = o?.run.act ?? 1;
  const foes = o?.screen.view === "encounter" ? o.screen.enemies.map((e) => e.enemy).join() : "", last = act === 3 && at === LAST_STOP;
  const sea = useSea();
  useEffect(() => {
    // On the sea itself a run ends on no picture.
    if (foes === "" || sea) return;
    // The chart has painted what they stand in; the foes have come up out of the sea by then.
    const t = setTimeout(() => endsOf(foes.split(","), act, last).forEach((of) => void paint(of).catch(() => {})), 1500);
    return () => clearTimeout(t);
  }, [foes, act, last, sea]);
  return null;
}

/** Where the line of lamps hangs: in front of the water, under the beacons, the ferry and whoever ended the run. */
const LINE_TOP = 446;
/** Over the sea itself: at the feet of who stands there. */
const SEA_LINE_TOP = 504;

/** Over a head, in the page's own px. */
const named = ({ x, head }: { readonly x: number; readonly head: number }, box: DesignBox): CSSProperties => {
  const k = box.size.h / HIGH;
  return { ...ABOVE, right: "auto", left: x / k, top: Math.max(62, head / k - 48), translate: "-50% 0", whiteSpace: "nowrap" };
};

/** Every card the run had, a press away: the page itself is the way that was gone. */
export function DeckPack(props: { readonly cards: number; readonly send: Send<Shape>; readonly className: string }) {
  return (
    <TipButton words={{ title: `Your deck, ${props.cards} cards`, line: "Every card you owned." }} data-control="deck" className={props.className} onClick={() => props.send({ kind: "drawer", open: "deck" })}>
      <span className="last-pack"><i aria-hidden="true" />{props.cards} cards</span>
    </TipButton>
  );
}

/** What put the light out, over the water: the foe that struck last, or everyone in the fight when it was no foe's blow. */
const ABOVE: CSSProperties = { position: "absolute", right: 64, top: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, fontSize: asText(28), textShadow: shadowText };

function Relic(props: { readonly relic: RunView["relics"][number]; readonly size: number }) {
  const tip = useTip({ title: props.relic.name, line: props.relic.text }, { page: `r:${props.relic.relic}` });
  return <span {...tip} role="img" aria-label={props.relic.name} ><RelicPicture relic={props.relic.relic} size={props.size} /></span>;
}
