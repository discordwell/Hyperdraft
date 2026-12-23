// The last page. Passed: three pictures, then the last jam with the horn in your hand, then your license with this run on
// it. Towed: home behind Sal's truck, and the test paper.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CARDS } from "../content/cards.ts";
import { tongue } from "../content/game.ts";
import { FOE_NAMES } from "../content/names.ts";
import { GUESTS, JAM_LINES, JAM_WORDS, LICENSE_WORDS, PAPER_WORDS, RESTRICTIONS, WON } from "../content/seams.ts";
import { TOWED, TOW_REASONS, VOICE_NAMES } from "../content/voices.ts";
import { BUTTONS } from "../content/words.ts";
import type { Observation as Obs } from "../../../packages/run/src/observe.ts";
import { guestsOf, restrictionsOf } from "../story/ending.ts";
import { newStory } from "../story/state.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { namespaceOf, storageKey } from "../../../packages/shell/src/game.ts";
import { Badge, CardFace, useArtifactTip } from "./card.tsx";
import { actName, groupName } from "./engine.ts";
import { Page, type Props, barOf, isPhone } from "./parts.tsx";
import { Face } from "./people.tsx";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { Panels, useTurns } from "./seam.tsx";
import { honk } from "./sound/index.ts";
import { say } from "./sound/mouth.ts";
import { Behind, Says, Scene, still, useFree } from "./stop.tsx";
import type { Free, SceneAt } from "./stops/stage.js";
import { takePictures } from "./stops/stage.js";
import { Failed } from "./voices.tsx";

type Ended = Props & { readonly obs: Obs };
/** For a harness that opens one part of the ending: `?end=jam`, `jam:kids`, `license` or `back`. */
const [opened = "", openedAt = ""] = (new URLSearchParams(typeof location === "undefined" ? "" : location.search).get("end") ?? "").split(":");

export function EndPage(props: Props) {
  const { obs } = props.model;
  if (obs === null || !("at" in obs.page) || obs.page.at !== "end") return null;
  return obs.page.won ? <Passed {...props} obs={obs} /> : <Towed {...props} obs={obs} />;
}

const deedsOf = (obs: Obs) => (obs.story ?? newStory()).deeds;
const most = (of: Readonly<Record<string, number>>): (readonly [string, number])[] => Object.entries(of).sort((a, b) => b[1] - a[1]);
const sum = (of: Readonly<Record<string, number>>): number => Object.values(of).reduce((a, b) => a + b, 0);

/** Home, or once more from the first street. */
function Ways({ obs, send, again }: Pick<Ended, "obs" | "send"> & { readonly again: string }) {
  return (
    <>
      <button type="button" className="bs-plain" data-control="to-title" onClick={() => send({ kind: "title" })}>{LICENSE_WORDS.home}</button>
      <button type="button" className="bs-go" data-control="again" data-move-on="again" onClick={() => send({ kind: "newRun", difficulty: obs.difficulty, variant: null })}>{again}<Picture name="go" size={22} /></button>
    </>
  );
}

// ---------------------------------------------------------------------------
// Passed.

function Passed(props: Ended) {
  const [jam, setJam] = useState(opened !== "");
  return jam ? <Jam {...props} /> : <Signs {...props} onOn={() => setJam(true)} />;
}

function Signs(props: Ended & { readonly onOn: () => void }) {
  const [drawn, setDrawn] = useState(0);
  const [up, all] = useTurns(WON, drawn);
  return (
    <Page {...props} at="end" behind={<Behind act={3} />} corner={<button type="button" className={all ? "bs-go" : "bs-plain"} data-control="to-jam" data-move-on="on" onClick={props.onOn}>{BUTTONS.on}<Picture name="go" size={22} /></button>}>
      <Panels box={props.box} panels={WON} up={up} onDrawn={setDrawn} />
    </Page>
  );
}

type Line = { readonly who: string; readonly name?: string; readonly says: string; /** Where in the jam. */ readonly at: string };
/** Time for the picture to come to somebody, from near and from the far end, and to read what they say. */
const NEAR = 1700;
const FAR = 2700;
const reading = (says: string): number => 1500 + says.length * 55;
/** The horn, all the way down the coast and back. */
const BLAST = 2600;

function Jam(props: Ended) {
  const { box, obs } = props;
  const phone = isPhone(box);
  const guests = useMemo(() => guestsOf(GUESTS, obs.chosen), []);
  const wrecks = useMemo(() => most(deedsOf(obs).wrecks).map(([kind]) => kind), []);
  const facts = useMemo(() => ({ guests: guests.map((g) => g.id), wrecks }), []);
  const lines = guests.flatMap((g): Line[] => (g.says === undefined ? [] : [{ who: g.who ?? "other", ...(g.name === undefined ? {} : { name: g.name }), says: g.says, at: g.id }]));
  const [free, foot] = useFree(box, "jam");
  const [scene, setScene] = useState<SceneAt | null>(null);
  const [said, setSaid] = useState<Line | null>({ ...JAM_LINES.horn, at: "pell" });
  const [beat, setBeat] = useState<"quiet" | "honked" | "over">("quiet");
  const [card, setCard] = useState(opened === "license" || opened === "back");

  const horn = (): void => {
    if (scene === null || card) return;
    scene.act("horn");
    say(beat === "quiet" ? "honk.everybody" : honk({ size: 5, both: true }));
    if (beat !== "quiet") return wrecks.slice(0, 3).forEach((who, i) => setTimeout(() => say(honk({ who })), 420 + i * 270));
    setSaid(null);
    setBeat("honked");
  };
  const newest = useRef(horn);
  newest.current = horn;
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      if (![" ", "Enter", "h", "H"].includes(e.key) || (e.target as Element).closest("button, input, [role=dialog]") !== null) return;
      e.preventDefault();
      if (!e.repeat) newest.current();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  // After the first horn the picture drifts down the jam and comes back by everybody who has something to say.
  useEffect(() => {
    if (beat !== "honked" || scene === null || still()) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let at = 0;
    const then = (ms: number, run: () => void): void => void timers.push(setTimeout(run, (at += ms)));
    const come = (to: string, from: number, line: Line): void => {
      then(200, () => scene.act("go", to));
      then(from, () => setSaid(line));
      then(reading(line.says), () => setSaid(null));
    };
    then(BLAST, () => scene.act("go", "far"));
    then(FAR + 1300, () => undefined);
    [...lines].sort((a, b) => Number(scene.act("at", b.at)) - Number(scene.act("at", a.at))).forEach((line, i) => come(line.at, i === 0 ? FAR : NEAR, line));
    come("home", lines.length === 0 ? FAR : NEAR, { ...JAM_LINES.asks, at: "gloria" });
    then(150, () => setSaid({ ...JAM_LINES.half, at: "jo" }));
    then(reading(JAM_LINES.half.says), () => setBeat("over"));
    return () => timers.forEach(clearTimeout);
  }, [beat, scene]);
  // They go on behind the license.
  useEffect(() => {
    if (!card || scene === null || still()) return;
    setSaid(null);
    scene.act("go", "home");
    const timer = setInterval(() => scene.act("horn"), 6500);
    return () => clearInterval(timer);
  }, [card, scene]);
  useEffect(() => {
    if (scene === null || openedAt === "") return;
    scene.act("go", openedAt);
    const timer = setTimeout(() => setSaid(lines.find((l) => l.at === openedAt) ?? { ...JAM_LINES.half, at: "jo" }), 900);
    return () => clearTimeout(timer);
  }, [scene]);

  const top = free === null ? box.size.h : (free.y + free.h - box.offset.y) / box.scale;
  return (
    <Page {...props} at="end" behind={<Scene id="lastJam" act={3} phone={phone} free={free} facts={facts} onDrawn={setScene} />}
      corner={card ? <Ways obs={obs} send={props.send} again={LICENSE_WORDS.again} /> : <button type="button" className={beat === "over" ? "bs-go" : "bs-plain"} data-control="license" data-move-on="on" onClick={() => setCard(true)}>{JAM_WORDS.license}<Picture name="go" size={22} /></button>}>
      <div ref={foot} className="en-foot" />
      {!card && scene !== null && said !== null && <Says key={said.says} box={box} scene={scene} of={said.at} who={said.name ?? (VOICE_NAMES as Readonly<Record<string, string>>)[said.who] ?? ""} says={said.says} foot={top} />}
      {!card && scene !== null && <button type="button" className="en-horn" data-control="horn" data-first={beat === "quiet"} onClick={horn}><Picture name="horn" size="100%" /><b>{JAM_WORDS.horn}</b></button>}
      {card && <License box={box} obs={obs} />}
    </Page>
  );
}

// ---------------------------------------------------------------------------
// The license. It turns over when touched.

const NAME = storageKey(namespaceOf("broadside"), "driver");

/** Hers, far too big for the line. The dot is a heart. */
const Signature = () => (
  <svg className="en-hers" viewBox="0 0 470 190" aria-label={PAPER_WORDS.gloria}>
    <path d="M92 40C84 14 46 16 28 52C10 90 24 128 56 122C84 116 100 90 102 68C88 64 72 70 62 80M102 68C106 104 98 150 66 158C42 162 34 142 56 126C88 104 124 98 144 72C164 44 168 14 154 12C138 12 134 62 138 98C142 116 156 112 168 100C174 82 186 72 198 74C180 74 172 100 184 108C200 114 214 88 200 76C206 90 220 88 230 80C234 72 238 68 242 72C246 82 260 74 266 78C256 94 254 110 268 108C280 104 284 90 290 78C284 96 282 112 294 108C308 102 318 78 340 80C322 72 304 96 312 108C324 116 340 92 344 80C338 98 338 112 352 108C384 98 420 58 452 22C420 96 330 130 236 140C170 148 116 158 74 176" />
    <path className="en-heart" d="M298 60C290 52 284 44 290 38C295 34 299 39 300 43C302 39 307 35 311 40C316 47 307 54 298 60Z" />
  </svg>
);

function License({ box, obs }: { readonly box: DesignBox; readonly obs: Obs }) {
  const phone = isPhone(box);
  const [over, setOver] = useState(opened === "back");
  const [name, setName] = useState(() => localStorage.getItem(NAME) ?? "");
  const [taken, setTaken] = useState(false);
  const photo = useRef<HTMLCanvasElement>(null);
  const deeds = deedsOf(obs);
  const W = LICENSE_WORDS;
  useEffect(() => {
    if (photo.current === null) return;
    const snap = obs.story?.worst ?? obs.story?.parked ?? null;
    return takePictures([{ id: "photo", canvas: photo.current, w: photo.current.offsetWidth, h: photo.current.offsetHeight }], { phone, whole: true, facts: { snap }, onTaken: () => setTaken(true) });
  }, [phone]);
  const played = most(deeds.played).filter(([id]) => id in CARDS).slice(0, 3);
  const wrecked = most(deeds.wrecks);
  const tickets = [...new Set(obs.deck.map((c) => c.id).filter((id) => tongue.card(id, 0).rarity === "curse"))];
  const Block = (p: { readonly title: string; readonly of: string; readonly children: ReactNode }) => <section data-of={p.of}><h2>{p.title}</h2>{p.children}</section>;
  return (
    <div className="en-card" data-over={over} onClick={(e) => (e.target as Element).closest("input") === null && setOver(!over)}>
      <i className="en-flash" />
      <div className="en-turns">
        <div className="en-side en-front" aria-hidden={over}>
          <header><h1>{W.title}</h1><b>{W.number}</b></header>
          <canvas ref={photo} data-taken={taken} />
          <div className="en-lines">
            <label><small>{W.name}</small><input value={name} placeholder={W.student} maxLength={18} spellCheck={false} tabIndex={over ? -1 : 0} data-control="name" onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") e.currentTarget.blur(); }} onChange={(e) => { setName(e.target.value); localStorage.setItem(NAME, e.target.value); }} /></label>
            <small>{W.restrictions}</small>
            <ol>{restrictionsOf(deeds, obs.hull / obs.hullMax).map((id) => <li key={id}>{RESTRICTIONS[id as keyof typeof RESTRICTIONS]}</li>)}</ol>
            <div className="en-sign"><small>{W.signed}</small><Signature /></div>
          </div>
          <button type="button" className="en-turn" data-control="turn" tabIndex={over ? -1 : 0}><Picture name="again" size={phone ? 16 : 24} />{W.turn}</button>
        </div>
        <div className="en-side en-back" aria-hidden={!over}>
          <div className="en-half">
            <Block title={W.played} of="played"><div className="en-row">{played.map(([id, n]) => <span key={id} className="en-played"><CardFace id={id} level={0} w={phone ? 78 : 152} /><b>{W.times(n)}</b></span>)}</div></Block>
            <Block title={W.souvenirs} of="souvenirs"><div className="en-row">{obs.artifacts.map((a) => <Hung key={a.id} id={a.id} size={phone ? 29 : 60} />)}</div></Block>
          </div>
          <div className="en-half">
            <Block title={W.wrecked} of="wrecked"><ul>{wrecked.slice(0, 10).map(([kind, n]) => <li key={kind}><b>{n}</b>{(FOE_NAMES as Readonly<Record<string, string>>)[kind] ?? kind}</li>)}</ul></Block>
            {tickets.length > 0 && <Block title={W.tickets} of="tickets"><p>{tickets.map((id) => tongue.name(id)).join(", ")}</p></Block>}
            <Block title={W.failed} of="failed"><Failed /><b className="en-times">{W.times(deeds.fails)}</b></Block>
          </div>
          <button type="button" className="en-turn" data-control="turn" tabIndex={over ? 0 : -1}><Picture name="again" size={phone ? 16 : 24} />{W.turn}</button>
        </div>
      </div>
    </div>
  );
}
function Hung({ id, size }: { readonly id: string; readonly size: number }) {
  return <span {...useArtifactTip(id)}><Badge id={id} size={size} /></span>;
}

// ---------------------------------------------------------------------------
// Towed.

/** The part of the window to the left of a thing, for a scene to stand in. */
function useBeside(box: DesignBox): readonly [Free | null, React.RefObject<HTMLDivElement | null>] {
  const thing = useRef<HTMLDivElement>(null);
  const [free, setFree] = useState<Free | null>(null);
  useLayoutEffect(() => {
    if (thing.current === null) return;
    const top = box.offset.y + barOf(box) * box.scale;
    setFree({ x: 0, y: top, w: thing.current.getBoundingClientRect().left, h: innerHeight - top });
  }, [box]);
  return [free, thing];
}

function Towed(props: Ended) {
  const { box, obs } = props;
  const phone = isPhone(box);
  const [free, paper] = useBeside(box);
  const [scene, setScene] = useState<{ readonly of: SceneAt; readonly n: number } | null>(null);
  const by = obs.tally.sunkBy ?? "";
  const line = TOWED[by] ?? TOWED[obs.act];
  const W = PAPER_WORDS;
  const facts: readonly (readonly [PictureName, number, string])[] = [["chart", sum(obs.tally.stops), W.stops], ["fight", sum(obs.tally.won), W.fights], ["clock", obs.tally.turns, W.turns], ["coin", obs.tally.goldEarned, W.coins]];
  return (
    <Page {...props} at="end" corner={<Ways obs={obs} send={props.send} again={W.again} />} behind={<Scene id="towed" act={1} phone={phone} free={free} facts={{ who: line?.who }} onDrawn={(of) => setScene((was) => ({ of, n: (was?.n ?? 0) + 1 }))} />}>
      {line !== undefined && line.who !== "gloria" && <Says key={scene?.n ?? 0} box={box} scene={scene?.of ?? null} who={VOICE_NAMES[line.who]} says={line.says} foot={box.size.h} />}
      {line?.who === "gloria" && <div className="bv bv-gloria en-loud" data-loud="true"><Face who="gloria" size={64} /><p><b>{VOICE_NAMES.gloria}</b><span>{line.says}</span></p></div>}
      <div ref={paper} className="en-paper">
        <h1>{W.title}</h1>
        <p className="en-where"><b>{actName(obs.act)}</b>{by !== "" && <span>{W.wrecked(groupName(by))}</span>}</p>
        <Failed />
        <small>{W.reason}</small>
        <p className="en-reason">{obs.story?.reason ?? TOW_REASONS[obs.act - 1]}</p>
        <small>{W.examiner}</small>
        <Signature />
        <ul>{facts.map(([picture, n, words]) => <li key={words}><Picture name={picture} size={phone ? 15 : 24} /><b>{n}</b><span>{words}</span></li>)}</ul>
      </div>
    </Page>
  );
}

export const END_CSS = `
.en-foot { position: absolute; left: 0; right: 0; bottom: 44px; height: 1px; }
.bs button.en-horn { position: absolute; left: 62px; bottom: 48px; width: 176px; height: 176px; display: grid; place-content: center; justify-items: center; gap: 0; padding: 0; border: none; border-radius: 50%; background: radial-gradient(circle at 50% 38%, #ffe88a, #ffc31f 70%); color: #22104a; --cut: #ffc31f; box-shadow: inset 0 0 0 5px #fffdf4, 0 0 0 9px #22104a, 0 0 0 13px #fffdf4, 0 0 0 16px #22104a, 0 12px 0 14px #1a0c3a66; transition: scale .08s; }
.bs button.en-horn > svg { width: 74px; height: 74px; }
.bs button.en-horn b { font: 700 30px/1 var(--font-display); margin-top: -4px; }
.bs button.en-horn:hover { filter: brightness(1.07); }
.bs button.en-horn:active { scale: .9; }
.bs button.en-horn[data-first="true"] { animation: en-call .8s ease-in-out infinite alternate; }
@keyframes en-call { to { scale: 1.07; } }
.en-flash { position: fixed; inset: -200vmax; z-index: 9; background: #fff; pointer-events: none; animation: en-flash 1.1s ease-out forwards; }
@keyframes en-flash { 0%, 18% { opacity: 1; } 100% { opacity: 0; visibility: hidden; } }
.en-card { position: absolute; left: 50%; top: calc(var(--bar) + 26px); width: 1120px; height: 712px; margin-left: -560px; perspective: 2600px; cursor: pointer; }
.en-turns { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .5s cubic-bezier(.4, .1, .3, 1); rotate: -1deg; }
.en-card[data-over="true"] .en-turns { transform: rotateY(180deg); }
.en-side { position: absolute; inset: 0; overflow: hidden; border-radius: 34px; backface-visibility: hidden; color: #22104a; background: #ffe3ec; box-shadow: 0 0 0 3px #22104a, 0 14px 0 2px #1a0c3a66; }
.en-back { transform: rotateY(180deg); }
.en-front header { display: flex; align-items: center; justify-content: space-between; height: 100px; padding: 0 42px; background: #e8447a; color: #fffdf4; }
.bs .en-front h1 { font-size: 56px; color: #fffdf4; } .en-front header b { font: 700 38px/1 var(--font-display); }
.en-front canvas { position: absolute; left: 42px; top: 132px; width: 440px; height: 538px; border-radius: 12px; background: #fff; box-shadow: 0 0 0 7px #fffdf4, 0 0 0 9px #22104a; filter: brightness(3) saturate(.2); opacity: .4; transition: filter 1.5s .2s, opacity .5s; }
.en-front canvas[data-taken="true"] { filter: none; opacity: 1; }
.en-lines { position: absolute; left: 532px; right: 40px; top: 122px; display: grid; }
.bs .en-side small, .bs .en-paper small { font: 700 19px/1 var(--font-display); color: #a5295c; }
.en-lines label { display: grid; margin-bottom: 26px; }
.en-lines input { width: 100%; padding: 2px 0 4px; border: none; border-bottom: 3px solid #22104a55; border-radius: 0; background: none; outline: none; color: #22104a; font: 700 48px/1.1 var(--font-display); user-select: text; -webkit-user-select: text; }
.en-lines input:focus { border-color: #e8447a; } .en-lines input::placeholder { color: #22104a; opacity: 1; } .en-lines input:focus::placeholder { opacity: .3; }
.en-lines ol { margin: 9px 0 0; padding: 0; list-style: none; display: grid; gap: 7px; font-size: 26px; line-height: 1.15; }
.en-lines li { padding-left: 24px; position: relative; } .en-lines li::before { content: ""; position: absolute; left: 2px; top: .4em; width: 11px; height: 11px; border-radius: 50%; background: #e8447a; }
.en-sign { position: relative; margin-top: 40px; height: 110px; border-bottom: 3px solid #22104a55; width: 330px; }
.bs .en-sign small { position: absolute; right: 0; bottom: -27px; }
.en-hers { position: absolute; overflow: visible; fill: none; stroke: #d0244c; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; } .en-heart { fill: #d0244c; stroke-width: 2; }
.en-sign .en-hers { left: -190px; top: -34px; width: 700px; rotate: -5deg; }
.bs button.en-turn { position: absolute; right: 26px; bottom: 20px; display: inline-flex; align-items: center; gap: 9px; padding: 9px 18px 10px 14px; border: none; border-radius: 10px; background: #fffdf4; color: #22104a; font-size: 21px; line-height: 1; box-shadow: 0 0 0 2.5px #22104a; }
.en-back { display: grid; grid-template-columns: 540px 1fr; gap: 44px; padding: 36px 42px; }
.en-half { display: flex; flex-direction: column; gap: 30px; min-width: 0; }
.bs .en-back h2 { font: 700 24px/1 var(--font-display); color: #a5295c; margin: 0 0 13px; padding-bottom: 7px; border-bottom: 3px solid #22104a33; }
.en-row { display: flex; flex-wrap: wrap; gap: 20px; }
[data-of="souvenirs"] .en-row { gap: 4px; }
.en-played { display: grid; justify-items: center; gap: 9px; font: 700 23px/1 var(--font-display); }
.en-back ul { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 7px 18px; font-size: 21px; line-height: 1.15; }
.en-back li b { display: inline-block; min-width: 38px; font: 700 27px/1 var(--font-display); }
.en-back p { font-size: 22px; line-height: 1.25; }
[data-of="failed"] { position: relative; } [data-of="failed"] .bv-f { float: left; margin: 2px 20px 0 0; background: none; animation: none; }
.en-times { display: block; padding-top: 22px; font: 700 62px/1 var(--font-display); color: #e0143c; }
.en-paper { position: absolute; right: 46px; top: calc(var(--bar) + 30px); bottom: 112px; width: 540px; padding: 34px 40px; rotate: 1.4deg; background: #fffdf4; color: #22104a; box-shadow: 0 0 0 2.5px #22104a, 0 12px 0 1px #1a0c3a55; }
.bs .en-paper h1 { font-size: 54px; padding-bottom: 16px; border-bottom: 6px solid #22104a; }
.en-where { display: grid; gap: 5px; margin: 20px 0 42px !important; font-size: 25px; line-height: 1.1; } .en-where b { font: 700 38px/1 var(--font-display); }
.en-paper .bv-f { position: absolute; right: -26px; top: 22px; width: 194px; height: 194px; margin: 0; background: none; animation-delay: .5s; animation-fill-mode: backwards; }
.bs .en-paper small { display: block; color: #6a4fb0; }
.en-reason { margin: 8px 0 38px !important; padding-bottom: 12px; border-bottom: 3px solid #22104a33; font: 600 34px/1.14 var(--font-body); color: #d0244c; text-wrap: balance; }
.en-paper .en-hers { position: relative; width: 400px; margin: -8px 0 0 -6px; }
.en-paper ul { position: absolute; left: 40px; right: 40px; bottom: 26px; margin: 0; padding: 18px 0 0; border-top: 3px solid #22104a33; list-style: none; display: flex; justify-content: space-between; }
.en-paper li { display: grid; justify-items: center; gap: 3px; font-size: 17px; line-height: 1; } .en-paper li svg { color: #6a4fb0; } .en-paper li b { font: 700 32px/1 var(--font-display); }
.bs[data-page="end"] .en-loud { left: 60px; right: auto; margin: 0; max-width: 900px; }
.bs[data-form="phone"] .en-foot { bottom: 14px; }
.bs[data-form="phone"] button.en-horn { left: 22px; width: 84px; height: 84px; bottom: 20px; box-shadow: inset 0 0 0 3px #fffdf4, 0 0 0 5px #22104a, 0 0 0 7px #fffdf4, 0 0 0 9px #22104a, 0 6px 0 8px #1a0c3a66; }
.bs[data-form="phone"] button.en-horn > svg { width: 38px; height: 38px; } .bs[data-form="phone"] button.en-horn b { font-size: 17px; margin-top: -3px; }
.bs[data-form="phone"] .en-card { left: 12px; top: calc(var(--bar) + 9px); width: 528px; height: 322px; margin: 0; }
.bs[data-form="phone"] .en-side { border-radius: 16px; box-shadow: 0 0 0 2px #22104a, 0 6px 0 1px #1a0c3a66; }
.bs[data-form="phone"] .en-front header { height: 42px; padding: 0 18px; } .bs[data-form="phone"] .en-front h1 { font-size: 25px; } .bs[data-form="phone"] .en-front header b { font-size: 18px; }
.bs[data-form="phone"] .en-front canvas { left: 16px; top: 57px; width: 198px; height: 248px; border-radius: 6px; box-shadow: 0 0 0 3px #fffdf4, 0 0 0 4.5px #22104a; }
.bs[data-form="phone"] .en-lines { left: 232px; right: 14px; top: 51px; }
.bs[data-form="phone"] .en-side small, .bs[data-form="phone"] .en-paper small { font-size: 12px; }
.bs[data-form="phone"] .en-lines label { margin-bottom: 9px; } .bs[data-form="phone"] .en-lines input { font-size: 24px; padding: 0 0 1px; border-width: 2px; }
.bs[data-form="phone"] .en-lines ol { margin-top: 4px; gap: 3px; font-size: 14.5px; } .bs[data-form="phone"] .en-lines li { padding-left: 13px; } .bs[data-form="phone"] .en-lines li::before { width: 6px; height: 6px; }
.bs[data-form="phone"] .en-sign { margin-top: 14px; height: 58px; width: 150px; border-width: 2px; } .bs[data-form="phone"] .en-sign small { bottom: -17px; } .bs[data-form="phone"] .en-sign .en-hers { left: -92px; top: -14px; width: 330px; }
.bs[data-form="phone"] button.en-turn { right: 10px; bottom: 9px; min-height: 30px; padding: 5px 9px 6px 7px; font-size: 14px; gap: 5px; border-radius: 7px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .en-back { grid-template-columns: 262px 1fr; gap: 18px; padding: 14px 16px; } .bs[data-form="phone"] .en-half { gap: 11px; }
.bs[data-form="phone"] .en-back h2 { font-size: 14px; margin-bottom: 6px; padding-bottom: 3px; border-width: 2px; }
.bs[data-form="phone"] .en-row { gap: 9px; } .bs[data-form="phone"] .en-played { gap: 4px; font-size: 13px; }
.bs[data-form="phone"] .en-back ul { gap: 2px 8px; font-size: 12.5px; } .bs[data-form="phone"] .en-back li b { min-width: 20px; font-size: 15px; } .bs[data-form="phone"] .en-back p { font-size: 13px; }
.bs[data-form="phone"] [data-of="failed"] .bv-f { width: 48px; height: 48px; margin: 0 9px 0 0; } .bs[data-form="phone"] .en-times { padding-top: 10px; font-size: 30px; }
.bs[data-form="phone"] .en-paper { right: 12px; top: calc(var(--bar) + 9px); bottom: 62px; width: 316px; padding: 12px 16px; }
.bs[data-form="phone"] .en-paper h1 { font-size: 24px; padding-bottom: 5px; border-width: 3px; }
.bs[data-form="phone"] .en-where { margin: 7px 0 11px !important; gap: 2px; font-size: 13.5px; } .bs[data-form="phone"] .en-where b { font-size: 19px; }
.bs[data-form="phone"] .en-paper .bv-f { width: 84px; height: 84px; right: -8px; top: 4px; }
.bs[data-form="phone"] .en-reason { margin: 3px 0 7px !important; padding-bottom: 5px; font-size: 16px; border-width: 2px; }
.bs[data-form="phone"] .en-paper .en-hers { position: absolute; width: 130px; left: 78px; margin: -22px 0 0; }
.bs[data-form="phone"] .en-paper ul { left: 16px; right: 16px; bottom: 8px; padding-top: 6px; border-width: 2px; } .bs[data-form="phone"] .en-paper li { font-size: 11.5px; gap: 1px; } .bs[data-form="phone"] .en-paper li b { font-size: 17px; }
.bs[data-form="phone"][data-page="end"] .en-loud { left: 12px; max-width: 480px; }
@media (prefers-reduced-motion: reduce) { .en-turns { transition: none; } .en-flash { display: none; } .bs button.en-horn { animation: none !important; } }
`;
