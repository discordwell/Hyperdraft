// The pages between fights and at the run's end (packages/shell/src/game.ts `Views`): the reward after a fight, the
// water tower's rest, the Cash Cow's shop, the engine shed, the ending won or lost, the deck's drawer, where the model
// says the page is, and the act seam drawn over any page. Every page of a run draws the run bar (health, scrip, the
// deck, the fittings; LN294), and every legal action on a page is one control with its key. Nobody speaks on them but at a
// loss (bible/story.ts `strings`) and where a fight closes with something said (said.ts `closingOf`).

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, EndingPanel, Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Route, ViewProps, Views } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { AgainButton, ChooseButton, QUIET } from "../../../packages/shell/src/ui/Again.tsx";
import { ActionButton, TipButton } from "../../../packages/shell/src/ui/Button.tsx";
import type { Said } from "../../../packages/shell/src/ui/Caption.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import type { ScenePicture } from "../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../packages/shell/src/ui/Frame.tsx";
import { BeatBy, EndLine, LastRuns } from "../../../packages/shell/src/ui/Past.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { BAR_H, RunBody, TrainBar, bible } from "./chart.tsx";
import { backdropOf } from "./scene.tsx";
import type { LtObs, Model, Shape, Won } from "./shape.tsx";
import { ART, CONTROL, ZONE, cardKind, faceOf, inPictures, keptDeck, pageObs } from "./shape.tsx";
import { art, hasOwnCar } from "./art.tsx";
import { berthOfCard } from "./bench.tsx";
import { DRAWER_GAP, drawerFace } from "./faces.ts";
import { BERTH_FOOT, BerthMark, BillOn } from "./marks.tsx";
import { lostDim } from "./land.tsx";
import { AGAIN } from "./ran.ts";
import { castName, closingOf } from "./said.ts";
import { startPage } from "./start.tsx";
import type { Staging } from "./staged.tsx";
import { Front, Moving, atRest, moves, painted, stagingOf } from "./staged.tsx";
import { collecting, stopOf, stopPicture } from "./stop.tsx";
import { phoneDrawerFace, phoneSeamPanel } from "./phone/pages.tsx";
import { PhoneScenePanel } from "./phone/scene.tsx";
import { SilentPicture } from "./silent.tsx";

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
      <TrainBar model={props.model} send={props.send} />
    </>
  );
}

/** A plain control of a page with its words (LEAVE, SKIP, DONE), its tooltip what it does. */
export function Plain(props: { readonly actionKey: ActionKey; readonly tip: TipWords; readonly moveOn: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} moveOn={props.moveOn} {...(props.style === undefined ? {} : { style: props.style })}>
      {props.children}
    </ActionButton>
  );
}

/**
 * What she can't pay for yet: greyed, every word of it still read. Regression (a player's look, 2026-12-22): at under half
 * their ink the wares he would save for were the ones he could not read.
 */
const NOT_YET: CSSProperties = { filter: "saturate(0.3)", opacity: 0.78 };

/** A card offered: the whole card the control that takes it, or drawn dim with no control when it can't be taken. */
export function OfferedCard(props: { readonly face: CardFaceView; readonly uid: number; readonly actionKey: ActionKey | null; readonly zone: string; readonly w: number; readonly h: number; readonly tip?: TipWords; readonly why?: TipWords; readonly kindWord?: boolean; readonly grown?: number }) {
  const tip = useTip(props.tip ?? { title: props.face.name, line: "" });
  const why = useTip(props.why ?? { title: props.face.name, line: "" });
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
      <span {...why} role="img" aria-label={props.why?.title ?? props.face.name} style={{ display: "block", ...NOT_YET }}>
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

/** The page's own ground from `top` down, out to the window's sides; `ends`: and beside the bar over it. */
export function UnderStrip(props: { readonly box: Props["box"]; readonly top: number; readonly ends?: true }) {
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  const ground: CSSProperties = { position: "absolute", bottom: 0, background: "var(--ground)" };
  return (
    <>
      <div aria-hidden="true" style={{ ...ground, left: -left, right: -right, top: props.top }} />
      {props.ends === true && <div aria-hidden="true" style={{ ...ground, left: -left, width: left, top: 0 }} />}
      {props.ends === true && <div aria-hidden="true" style={{ ...ground, right: -right, width: right, top: 0 }} />}
    </>
  );
}

// ---- the water tower ---------------------------------------------------------------------------------------------------

/** A drink just taken at Water, on the chart whose ways go on from it: what it healed stands on the board beside her. */
export function Rest(props: Props) {
  return (
    <div data-region="rest" style={{ position: "absolute", inset: 0 }}>
      <RunBody model={props.model} box={props.box} drink={props.model.rest?.heal ?? 0} />
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}

// ---- the ending --------------------------------------------------------------------------------------------------------

/** The last scene (bible/story.ts `a3-end`). */
const LAST_SCENE = story.scenes.find((s) => s.key === "a3-end");

/**
 * The pictures a won run ends on, before its last page: the bible's last scene, a picture for each line of it and for each
 * that says nothing. Each stands the figures the fights drew in front of a place (staged.tsx). Regression (a player's
 * look, 2026-12-21): a won run went from the last blow to one picture of a roaring firebox, with nobody in it, over the
 * words that the fire was going out.
 */
export function endingPictures(flags: readonly string[] = []): readonly ScenePicture[] {
  const said: Said[][] = [];
  // A line only some runs hear (bible `Line.only`: Ezra's, once she has paid her way) opens the picture of the line after it.
  let first: Said[] = [];
  for (const l of LAST_SCENE?.lines ?? []) {
    const line = l.text === "" ? [] : [{ by: castName(l.by), text: l.text }];
    if (l.only !== undefined) {
      if (flags.includes(l.only)) first = line;
      continue;
    }
    said.push([...first, ...line]);
    first = [];
  }
  return said.map((lines, i) => picturedOf(`scene/a3-end-${i + 1}`, lines));
}

/** A panel's picture with its lines: its own painted picture where it has one, else its place with who speaks stood in it. */
export function picturedOf(panel: string, lines: readonly Said[]): ScenePicture {
  const picture = panelKey(panel);
  const own = picture === `panel/${panel.replace(/^(scene|panel)\//, "").replace(/-/g, "_")}`;
  // A painted scene is laid again whole (staged.tsx `painted`): the window's own drawing of it is cut to the window.
  const s = (own ? null : stagingOf(panel)) ?? (picture.startsWith("panel/") ? painted(picture) : null);
  return s === null ? { picture, lines } : stagedAs(s, lines);
}

/** The scene in whose last picture the Devil takes the carriages with his bills on. */
const COLLECTS = "scene/a3-open";
/** A picture's lines, each by who says it. */
const saidOn = (p: EndingPanel): readonly Said[] => p.lines.map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says }));
const stagedAs = (s: Staging, lines: readonly Said[]): ScenePicture => ({ picture: s.picture, lines, front: <Front s={s} /> });

/** The train at rest in the field, on the last page of a run won. */
export function TrainAtRest(props: { readonly cars: readonly string[]; readonly w: number; readonly h: number }) {
  const s = atRest(props.cars);
  return (
    <span style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Art artKey={s.picture} w={props.w} h={props.h} fit="cover" />
      <Front s={s} />
    </span>
  );
}

/** What an ending's page holds besides its picture, at its most: the heading or what beat her, the lines, the runs, the ways on. */
const ENDING_REST = 472;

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

/** What a run won was, in a line on its last page. Regression (a player's run, 2026-12-23): the page was the same for every run. */
export const wonSaid = (o: Observation): Said => ({ by: null, text: `Won on ${o.run.difficulty === "hard" ? "Hard" : "Regular"} with ${o.run.hp} of ${o.run.maxHp} health, ${o.run.deck.length} cards and ${o.run.relics.length} ${o.run.relics.length === 1 ? "fitting" : "fittings"}.` });

/**
 * The run's end, won or lost, with the run bar still up: what beat her, what the run did to his wins in a row, and one
 * main control that starts the next run on the difficulty just played (2026-12-22); the other difficulty and the title
 * quieter beside it.
 */
export function Ending(props: Props) {
  const lt = pageObs(props.model) ?? null;
  const o = lt?.inner;
  const won = o?.screen.view === "over" && o.screen.result === "won";
  const panel = o?.screen.view === "over" ? o.screen.ending[0] : undefined;
  const lines: readonly Said[] = won
    ? [...(panel?.lines ?? []).map((l) => ({ by: l.narrated === true ? null : l.name, text: l.says })), wonSaid(o)]
    : [
        { by: castName("villain"), text: bible("loss/line") },
        { by: castName("player"), text: bible("loss/answer") },
      ];
  const title = won ? (LAST_SCENE?.title ?? "") : "";
  // The last page waits until its pictures have been gone through: nothing of it shows under them as they come in.
  if (won && props.model.seamAt < picturesOver(props.model).length) return <Page {...props} region="ending">{null}</Page>;
  const { w: W, h: H } = props.box.size;
  const room = H - BAR_H - ENDING_REST;
  const h = Math.round(won ? Math.min(1040 / 1.77, (W - 96) / 1.77, room) : Math.min(360, (W - 96) / 2, room));
  const w = Math.round(1.77 * h);
  return (
    <>
    {/* The line where the run ended, dimmed under the page (early slice, verifier r1 finding 6: a lost run ended on one
        figure on a flat ground). */}
    {!won && o !== undefined && (
      <div data-region="ending-place" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        {props.model.land === undefined && <Art artKey={backdropOf(o.run.act)} w={W} h={H} fit="cover" />}
        <span style={{ position: "absolute", inset: 0, background: "var(--game-band)", opacity: lostDim(props.model) }} />
      </div>
    )}
    <Page {...props} region="ending">
      {won && title !== "" && <h1 style={{ fontSize: "var(--fs-title)" }}>{title}</h1>}
      {won && (
        <span data-region="ending-picture" style={{ width: w, height: h, borderRadius: 8, overflow: "hidden", display: "block" }}>
          {panel === undefined ? <TrainAtRest cars={trainBuilt(props.model)} w={w} h={h} /> : <Art artKey={panelKey(panel.panel)} w={w} h={h} fit="cover" />}
        </span>
      )}
      {/* A run lost: the Devil on foot, back at his desk at the foot of the road, saying her number (story 8.5). */}
      {!won && (
        <span data-region="ending-picture" style={{ width: Math.round(h * 0.7), height: h, display: "block" }}>
          <Art artKey="char/villain/idle" w={Math.round(h * 0.7)} h={h} fit="contain" alt={castName("villain")} />
        </span>
      )}
      <Lines lines={lines} />
      <BeatBy />
      <EndLine style={{ fontSize: "var(--fs-lg)" }} />
      <LastRuns named />
      {o !== undefined && <AgainButton label={AGAIN} difficulty={o.run.difficulty} send={props.send} />}
      <div className="row" style={{ gap: 10 }}>
        <ChooseButton send={props.send} />
        <TipButton words={{ title: "Title", line: won ? "Back to the title. The run is won." : "Back to the title." }} data-control={CONTROL.toTitle} data-move-on="title" style={QUIET} onClick={() => props.send({ kind: "title" })}>
          TITLE
        </TipButton>
      </div>
    </Page>
    </>
  );
}

// ---- the deck's drawer -------------------------------------------------------------------------------------------------

/** Every card of the deck, two a row, each large enough to keep its picture beside its words (faces.ts). */
export function DeckDrawer(props: Props) {
  const o = props.model.obs?.inner;
  const phone = props.box.form === "phone" ? phoneDrawerFace(props.box.size) : null;
  const face = phone ?? drawerFace(props.box);
  return (
    <div data-zone={ZONE.deck} style={{ display: "grid", gridTemplateColumns: `repeat(${phone?.cols ?? 2}, ${face.w}px)`, gap: phone === null ? DRAWER_GAP : 6, marginTop: 8 }}>
      {keptDeck(o?.run.deck ?? []).map((c) => {
        const berth = berthOfCard(pageObs(props.model), c.uid as unknown as number);
        const billed = pageObs(props.model)?.billed?.includes(c.uid as unknown as number) === true;
        const card = <Card key={c.uid} face={faceOf(c)} w={face.w} h={face.h} zone={ZONE.deck} kindWord={false} tips />;
        return berth === undefined && !billed ? card : (
          <span key={c.uid} style={{ position: "relative", display: "block", marginBottom: berth === undefined ? 0 : BERTH_FOOT }}>
            {card}
            {billed && <BillOn h={face.h} />}
            {berth !== undefined && <BerthMark flatcar={berth} name={c.name} />}
          </span>
        );
      })}
    </div>
  );
}

// ---- where the page is, and the act seam over it -----------------------------------------------------------------------

/** Where the model says the page is: the presented observation's screen, the water tower's page after a drink. */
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
  const id = panel.replace(/^(scene|panel)\//, "");
  const own = `panel/${id.replace(/-/g, "_")}`;
  if (art.picture(own) !== null) return own;
  const act = /^a([1-9])-/.exec(id);
  return SCENE_PICTURES[id] ?? (act === null ? own : backdropOf(Number(act[1])));
}

/**
 * The pictures the last step played, each with its lines by who says them: its act seam (the engine's `seam`), then the
 * scenes of the row it came to on the act's map (core `MapView.scenes`, shown until the player's next action).
 */
export function seamPictures(o: LtObs | null): readonly ScenePicture[] {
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
export const picturesOver = (m: Model): readonly ScenePicture[] => (m.before !== undefined && pageObs(m) === m.before ? [] : seamPictures(pageObs(m)));

/** The seam's picture drawn now, over the page under the bar; CONTINUE goes on, and after the last the page is the player's. */
export function SeamOver(props: Props) {
  const m = props.model;
  const pictures = picturesOver(m);
  const n = Math.min(m.seamAt, pictures.length - 1);
  const picture = pictures[n];
  if (picture === undefined) return null;
  const { w, h } = props.box.size;
  const onGo = () => props.send({ kind: "local", msg: { t: "seam" } });
  const phone = props.box.form === "phone";
  const rect = phone ? phoneSeamPanel(props.box.size) : { x: 16, y: BAR_H + 16, w: w - 32, h: h - BAR_H - 32 };
  if (picture.lines.length === 0)
    return (
      <Moving.Provider value={moves(m)}>
        {!phone && <UnderStrip box={props.box} top={BAR_H} ends />}
        <SilentPicture rect={rect} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={onGo} />
      </Moving.Provider>
    );
  // On a phone the game's own panel (phone/scene.tsx): the picture beside words a finger scrolls, CONTINUE under them.
  if (phone)
    return (
      <Moving.Provider value={moves(m)}>
        <PhoneScenePanel rect={rect} pictures={pictures} n={n} level={levelOf(m.shell.settings.motion)} onGo={onGo} />
      </Moving.Provider>
    );
  return (
    <Moving.Provider value={moves(m)}>
      {/* The land goes by to the window's sides: under a picture and its words it is covered, or it runs past them on both. */}
      <UnderStrip box={props.box} top={BAR_H} ends />
      <ScenePanel at={{ rect, radius: 12 }} picture={picture} n={n} of={pictures.length} level={levelOf(m.shell.settings.motion)} onGo={onGo} oneRow />
    </Moving.Provider>
  );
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
