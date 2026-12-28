// The pages between fights and at the run's end (packages/shell/src/game.ts `Views`): the reward after a fight, the
// drink a station gave, the Cash Cow's shop, the engine shed, the ending won or lost, the deck's drawer, where the model
// says the page is, and the act seam drawn over any page. Every page of a run draws the run bar (health, scrip, the
// deck, the fittings; LN294), and every legal action on a page is one control with its key. Nobody speaks on them but at a
// loss (bible/story.ts `strings`) and where a fight closes with something said (said.ts `closingOf`).

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, EndingPanel } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { BAR_H, RunBody, TrainBar } from "./chart.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape } from "./shape.tsx";
import { ART, ZONE, atStation, cardKind, faceOf, inPictures, keptDeck, pageObs } from "./shape.tsx";
import { art, hasOwnCar } from "./art.tsx";
import { Behind, HowMany } from "./ticket.tsx";
import { berthOfCard, kindsOf } from "./bench.tsx";
import { DRAWER_GAP, drawerFace } from "./faces.ts";
import { BERTH_FOOT, BerthMark, BillOn } from "./marks.tsx";
import { castName } from "./said.ts";
import { startPage } from "./start.tsx";
import type { Staging, Stood } from "./staged.tsx";
import type { StoryPicture } from "./scenes.tsx";
import { WholeScene } from "./scenes.tsx";
import { opensOn, whenHere } from "./arrive.ts";
import { Front, filesIn, painted } from "./staged.tsx";
import { collecting, stopPicture } from "./stop.tsx";
import { stopOf } from "./stopnow.ts";
import { phoneDrawerFace } from "./phone/pages.tsx";

type Props = ViewProps<Shape>;

// ---- shared parts ----------------------------------------------------------------------------------------------------

/** A page's body under the run bar: a column, centred. */
function Body(props: { readonly region: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  return (
    <div data-region={props.region} className="col" style={{ position: "absolute", left: 0, right: 0, top: BAR_H, bottom: 0, alignItems: "center", justifyContent: "center", gap: 16, padding: "12px 16px", ...props.style }}>
      {props.children}
    </div>
  );
}

/** A page of the run: its body and the run bar over it. */
function Page(props: Props & { readonly region: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  return (
    <>
      <Body region={props.region} {...(props.style === undefined ? {} : { style: props.style })}>
        {props.children}
      </Body>
      <TrainBar model={props.model} />
    </>
  );
}

/**
 * What she can't pay for yet: greyed, every word of it still read. Regression (a player's look, 2026-12-22): at under half
 * their ink the wares he would save for were the ones he could not read.
 */
const NOT_YET: CSSProperties = { filter: "saturate(0.3)", opacity: 0.78 };

/** A card offered: the whole card the control that takes it, or drawn dim with no control when it can't be taken. */
export function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly tip?: TipWords; readonly why?: TipWords; readonly kindWord?: boolean; readonly grown?: number }) {
  const tip = useTip(props.tip ?? { title: cardLabel(props.face), line: "" });
  const why = useTip(props.why ?? { title: cardLabel(props.face), line: "" });
  const grown = props.grown ?? 1;
  const face = <Card face={faceOf(props.face, props.uid)} w={props.w} h={props.h} zone={props.zone} tips kindWord={props.kindWord} />;
  const card =
    grown === 1 ? (
      face
    ) : (
      <span style={{ display: "block", width: props.w * grown, height: props.h * grown }}>
        <span style={{ display: "block", width: props.w, height: props.h, transformOrigin: "0 0", transform: `scale(${grown})` }}>{face}</span>
      </span>
    );
  if (props.actionKey === null)
    return (
      <span {...why} role="img" aria-label={props.why?.title ?? cardLabel(props.face)} style={{ display: "block", ...NOT_YET }}>
        {card}
      </span>
    );
  return (
    <ActionButton actionKey={props.actionKey} {...(props.tip === undefined ? {} : { tip })} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
      {card}
    </ActionButton>
  );
}

/** A line said on a page, by who says it: the bible's words, drawn as captions are. */
export function Lines(props: { readonly lines: readonly Said[] }) {
  return <Captions lines={props.lines} words="story" by={{ words: "screen" }} />;
}

// ---- a drink taken ---------------------------------------------------------------------------------------------------

/** A drink just taken at a station, on the chart whose ways go on from it: what it healed stands on the board beside her. */
export function Rest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <RunBody model={props.model} box={props.box} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} />
    </div>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** The last scene (bible/story.ts `a3-end`). */
const LAST_SCENE = story.scenes.find((s) => s.key === "a3-end");
/** Where Ezra stands in the field, on a run he came along on: before the engine, his face to it and to her. */
const EZRA: Stood = { art: "ezra", x: 0.665, feet: 0.955, h: 0.36 };

/**
 * The pictures a won run ends on, before its last page: the bible's last scene, a picture for each line of it and for each
 * that says nothing. Each stands the figures the fights drew in front of a place (staged.tsx). Regression (a player's
 * look, 2026-12-21): a won run went from the last blow to one picture of a roaring firebox, with nobody in it, over the
 * words that the fire was going out.
 */
export function endingPictures(flags: readonly string[] = []): readonly StoryPicture[] {
  const said: Said[][] = [];
  // Ezra stands in the picture he speaks in, which has nobody of the riders (a player, 2026-12-28: he spoke out of the coal).
  let ezra = -1;
  // A line only some runs hear (bible `Line.only`: Ezra's, once she has paid her way) opens the picture of the line after it.
  let first: Said[] = [];
  for (const l of LAST_SCENE?.lines ?? []) {
    const line = l.text === "" ? [] : [{ by: castName(l.by), text: l.text }];
    if (l.only !== undefined) {
      if (flags.includes(l.only)) first = line;
      continue;
    }
    if (first.length > 0) ezra = said.length;
    said.push([...first, ...line]);
    first = [];
  }
  return said.map((lines, i) => ({ ...(i === ezra ? stagedAs({ ...painted(panelKey(`scene/a3-end-${i + 1}`)), stood: [EZRA] }, lines) : picturedOf(`scene/a3-end-${i + 1}`, lines)), alone: true }));
}

/** A panel's picture with its lines. */
export function picturedOf(panel: string, lines: readonly Said[]): StoryPicture {
  const picture = panelKey(panel);
  return picture.startsWith("panel/") ? stagedAs(painted(picture), lines) : { picture, lines };
}

/** The scene in whose last picture the Devil takes the carriages with his bills on. */
const COLLECTS = "scene/a3-open";
/** A picture's lines, each by who says it. */
const saidOn = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }));
const stagedAs = (s: Staging, lines: readonly Said[]): StoryPicture => ({ picture: s.picture, lines, front: <Front s={s} />, files: filesIn(s), ...(s.low === undefined ? {} : { low: s.low }) });

/** How a card's worth stands among the deck's, for the carriages of the last page: the rarest first. */
const RANK: Readonly<Record<string, number>> = { rare: 0, uncommon: 1, common: 2 };

/**
 * The train the run built, a car's art for each carriage: what rode in its last fight where it rode, then the rest of
 * the deck's cards, the rarest first and each kind once, on the carriages that stood empty.
 */
export function trainBuilt(m: Model): readonly string[] {
  const o = pageObs(m);
  if (o === null) return [ART.empty, ART.empty, ART.empty];
  const last = m.before?.fight ?? null;
  const n = Math.max(3, last?.train.flatcars.length ?? o.carriages ?? 3);
  const kindOf = (uid: number): string | null => cardKind(m.before?.inner ?? o.inner, uid) ?? cardKind(o.inner, uid);
  const rode = Array.from({ length: n }, (_, i): string | null => {
    const uid = last?.train.flatcars.find((f) => f.flatcar === i + 1)?.card?.uid ?? m.before?.lays.find((l) => l.flatcar === i + 1)?.card ?? o.berths?.find((b) => b.flatcar === i + 1)?.card;
    const kind = uid === undefined ? null : kindOf(uid);
    return kind !== null && hasOwnCar(kind) ? kind : null;
  });
  const spare = [...new Set(o.inner.run.deck.filter((c) => RANK[c.rarity] !== undefined).sort((a, b) => RANK[a.rarity]! - RANK[b.rarity]!).map((c) => String(c.card)))].filter((k) => hasOwnCar(k) && !rode.includes(k));
  return rode.map((k) => { const kind = k ?? spare.shift() ?? null; return kind === null ? ART.empty : ART.car(kind); });
}

// ---- the deck's drawer -------------------------------------------------------------------------------------------------

/** Every card of the deck, two a row, each large enough to keep its picture beside its words (faces.ts). */
export function DeckDrawer(props: Props) {
  const o = pageObs(props.model);
  const phone = props.box.form === "phone" ? phoneDrawerFace(props.box.size) : null;
  const face = phone ?? drawerFace(props.box);
  const by = phone === null ? { x: 5, y: 8 } : { x: 3, y: 5 };
  const stacks = o === null ? [] : kindsOf(o, keptDeck(o.inner.run.deck).map((c) => c.uid as unknown as number));
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(${phone?.cols ?? 2}, ${face.w}px)`, columnGap: phone === null ? DRAWER_GAP : 6, rowGap: (phone === null ? DRAWER_GAP : 6) + by.y, marginTop: 8 + by.y }}>
      {stacks.map((copies) => {
        const c = o!.inner.run.deck.find((x) => (x.uid as unknown as number) === copies[0])!;
        const berth = berthOfCard(o, copies[0]!);
        return (
          <span key={c.uid} data-stack={copies.length} style={{ position: "relative", display: "block", marginBottom: berth === undefined ? 0 : BERTH_FOOT }}>
            {copies.length > 1 && <Behind w={face.w} h={face.h} by={by} phone={phone !== null} />}
            <HowMany.Provider value={copies.length}>
              <Card face={faceOf(c)} w={face.w} h={face.h} zone={ZONE.deck} kindWord={false} tips />
            </HowMany.Provider>
            {o!.billed?.includes(copies[0]!) === true && <BillOn h={face.h} />}
            {berth !== undefined && <BerthMark flatcar={berth} name={cardLabel(c)} />}
          </span>
        );
      })}
    </div>
  );
}

// ---- where the page is, and the act seam over it -----------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen, a station's while it has something to give, the page after a drink. */
export function route(m: Model): Route {
  const v = pageObs(m)?.inner.screen.view;
  // Past its one fight a start is over, won or lost: the reward the fight would pay a run is not offered.
  if (startPage(m)?.at === "won") return { view: "ending" };
  switch (v) {
    case "encounter":
      return { view: "fight" };
    case "reward":
      return { view: "reward" };
    case "fence":
    case "study":
      return { view: "service", service: v };
    case "over":
      return { view: "ending" };
    default:
      if (atStation(pageObs(m)!)) return { view: "service", service: "station" };
      return m.rest !== null ? { view: "rest" } : stopOf(m) !== null ? { view: "run", part: "stop" } : { view: "run" };
  }
}

/** The painted pictures that go by another name than their scene's: the cab, where the first switch is played, and Act 3's opening. */
const SCENE_PICTURES: Readonly<Record<string, string>> = {
  "a1-switch": "panel/home_cab",
  "a3-open": "panel/act3_open",
};

/**
 * A scene's picture by its panel's key (content/seams.ts names each `scene/<the scene's key>`): its own, the art run's
 * `panel/<id>`, once it is painted; until then the painted picture nearest it. Regression (2026-12-21): the chart's row
 * scenes, the first right after the run's first fight, showed a flat drawing in code while the Devil Rides Up stood
 * painted and unused.
 */
export function panelKey(panel: string): string {
  // A run saved on such a page before 28 December names it with an "@".
  const id = panel.replace(/^(scene|panel)\//, "").replace("@", "_");
  const own = `panel/${id.replace(/-/g, "_")}`;
  if (art.picture(own) !== null) return own;
  const act = /^a([1-9])-/.exec(id);
  return SCENE_PICTURES[id] ?? (act === null ? own : backdropOf(Number(act[1])));
}

/**
 * The pictures the last step played, each with its lines by who says them: its act seam (the engine's `seam`), then the
 * scenes of the row it came to on the act's map (core `MapView.scenes`, shown until the player's next action).
 */
export function seamPictures(o: LtObs | null): readonly StoryPicture[] {
  if (o === null) return [];
  // What a stop says as the train comes to it is on its own page (stop.tsx).
  const here = o.road?.stop?.scenes ?? [];
  const taken = collecting(o);
  const pictures = [
    ...inPictures(o.seam).flatMap((p) => {
      const said = saidOn(p);
      // The last of what is said there is said over the carriages he takes, as they roll away.
      return taken !== null && p.panel === COLLECTS ? [picturedOf(p.panel, said.slice(0, -1)), stagedAs(taken, said.slice(-1))] : [picturedOf(p.panel, said)];
    }),
    ...(o.inner.run.map?.scenes ?? []).filter((x) => !here.includes(x.id)).flatMap((x) => {
      const met = stopPicture(o, x.id);
      return inPictures(x.panels).map((p) => (met === null ? picturedOf(p.panel, saidOn(p)) : stagedAs(met, saidOn(p))));
    }),
  ];
  const won = o.inner.screen.view === "over" && o.inner.screen.result === "won";
  return won ? [...pictures, ...endingPictures(o.inner.run.flags)] : pictures;
}

/**
 * The pictures that stand over the page now: the ones the last step played. While that step plays out over the page as it
 * was, the pictures of the step before are behind the player. Regression (found in a played run, 2026-12-21): the first
 * switch's scene, seen and gone on from over the chart, stood over it whole again as the run travelled on.
 */
export const picturesOver = (m: Model): readonly StoryPicture[] => (m.before !== undefined && pageObs(m) === m.before ? [] : seamPictures(pageObs(m)));

/** Whether the picture that stands over the page now is one of the run's closing ones. */
export function closingOver(m: Model): boolean {
  const pictures = picturesOver(m);
  return pictures[Math.min(m.seamAt, pictures.length - 1)]?.alone === true;
}

/** The seam's picture drawn now, over the page under the bar; CONTINUE goes on once what comes is here (arrive.ts), and after the last the page is the player's. */
export function SeamOver(props: Props) {
  const m = props.model;
  const pictures = picturesOver(m);
  if (pictures.length === 0) return null;
  const n = Math.min(m.seamAt, pictures.length - 1);
  const o = pageObs(m);
  return <WholeScene model={m} box={props.box} pictures={pictures} n={n} onGo={() => whenHere(o === null ? [] : opensOn(o, n + 1), () => props.send({ kind: "local", msg: { t: "seam" } }))} />;
}

/**
 * Over the page: the pictures the last step played while the player has not gone on from each (`scene:<n>`, from 1).
 */
export const over: Views<Shape>["over"] = (m) => {
  // Nothing of the page under a card is played before the card is closed: no pass of the train runs behind it.
  const picture = picturesOver(m)[m.seamAt];
  if (picture !== undefined) return { name: `${SCENE_OVER}:${m.seamAt + 1}`, view: SeamOver, holds: true, says: picture.lines.map((l) => (l.by === null ? l.text : `${l.by}: ${l.text}`)) };
  return null;
};
