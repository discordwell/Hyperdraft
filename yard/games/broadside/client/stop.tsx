// A stop at the roadside: the scene itself behind the page, what somebody there says, and what can be done about it. Each
// choice is a tag with two halves, what it costs and what it gives: a picture and a number.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CARDS } from "../content/cards.ts";
import { tongue } from "../content/game.ts";
import { EVENT_NAMES } from "../content/names.ts";
import { VOICE_NAMES } from "../content/voices.ts";
import { BEGIN_WORDS, BUTTONS, EVENT_WORDS, TAG_WORDS } from "../content/words.ts";
import type { Page as RunPage } from "../../../packages/run/src/observe.ts";
import type { Begin, Use } from "../../../packages/run/src/types.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useThing } from "../../../packages/shell/src/ui/Tip.tsx";
import { Badge, Named, namedIn, picturesOf } from "./card.tsx";
import { cardName } from "./engine.ts";
import { Face } from "./people.tsx";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { Go, Page, type Props, barOf, isPhone } from "./parts.tsx";
import type { Facts, Free, SceneAt } from "./stops/stage.js";
import { mountScene } from "./stops/stage.js";
import { roadOf, under } from "./place.tsx";

type EventPage = Extract<RunPage, { readonly at: "event" }>;
type Choice = EventPage["choices"][number];
/** For a harness that looks at one picture at a time. */
export const still = (): boolean => new URLSearchParams(location.search).has("still");

// ---------------------------------------------------------------------------
// The scene, in the window's own layer.

/** Fills the whole window behind the page, in the light of a road: the page itself stands in a box of fixed shape. */
export const Behind = (props: { readonly act: number; readonly children?: ReactNode }) => createPortal(<div className="st-under" data-road={roadOf(props.act)}>{props.children}</div>, under());

/** A scene that fills the window, standing in the middle of `free`; tells where its speaker is once it is drawn. */
export function Scene(props: { readonly id: string; readonly act: number; readonly phone: boolean; readonly free: Free | null; readonly facts?: Facts; readonly at?: (scene: SceneAt) => void; readonly onDrawn: (scene: SceneAt) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<SceneAt | null>(null);
  const [drawn, setDrawn] = useState(false);
  const newest = useRef(props);
  newest.current = props;
  useEffect(() => {
    if (canvas.current === null) return;
    // After the page has been painted: what can be chosen is there first.
    const timer = setTimeout(() => {
      if (canvas.current === null) return;
      const it = mountScene(canvas.current, { id: props.id, phone: props.phone, still: still(), act: roadOf(props.act), facts: props.facts ?? {}, drawn: () => { setDrawn(true); newest.current.onDrawn(it); } });
      scene.current = it;
      if (newest.current.free !== null) it.layout(innerWidth, innerHeight, newest.current.free);
    }, 30);
    return () => { clearTimeout(timer); scene.current?.dispose(); scene.current = null; };
  }, [props.id, props.phone]);
  const f = props.free;
  useLayoutEffect(() => {
    if (f === null || scene.current === null) return;
    scene.current.layout(innerWidth, innerHeight, f);
    newest.current.onDrawn(scene.current);
  }, [f?.x, f?.y, f?.w, f?.h]);
  return <Behind act={props.act}><canvas ref={canvas} key={`${props.id}${props.phone}`} data-scene={props.id} data-drawn={drawn} /></Behind>;
}

/** The part of the window between the bar and a thing at the foot of the page, for a scene to stand in. */
export function useFree(box: DesignBox, of: string): readonly [Free | null, React.RefObject<HTMLDivElement | null>] {
  const foot = useRef<HTMLDivElement>(null);
  const [free, setFree] = useState<Free | null>(null);
  useLayoutEffect(() => {
    if (foot.current === null) return;
    const top = box.offset.y + barOf(box) * box.scale;
    setFree({ x: 0, y: top, w: innerWidth, h: foot.current.getBoundingClientRect().top - top });
  }, [box, of]);
  return [free, foot];
}

/** One of the cast, by the name they are known by. */
const castOf = (who: string): string | undefined => Object.entries(VOICE_NAMES).find(([, name]) => name === who)?.[0];

/** What somebody in the scene says, beside them, with a tail to their mouth. */
export function Says(props: { readonly box: DesignBox; readonly scene: SceneAt | null; readonly who: string; readonly says: string; /** Which of several people in the scene. */ readonly of?: string; /** Where the bubble must stay above. */ readonly foot: number }) {
  const { box, scene, who, says } = props;
  const at = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ readonly x: number; readonly y: number; readonly tail: string } | null>(null);
  useLayoutEffect(() => {
    if (scene === null || at.current === null) return;
    const mouth = scene.mouth(props.of), m = { x: (mouth.x - box.offset.x) / box.scale, y: (mouth.y - box.offset.y) / box.scale };
    const w = at.current.offsetWidth, h = at.current.offsetHeight, top = barOf(box) + (isPhone(box) ? 8 : 18), gap = isPhone(box) ? 16 : 30, edge = isPhone(box) ? 10 : 32;
    const above = mouth.side === "up" && m.y - h - gap >= top;
    const right = mouth.side !== "left" ? m.x + gap + w <= box.size.w - edge : m.x - gap - w < edge;
    const x = above ? Math.min(Math.max(m.x - w * 0.32, edge), box.size.w - w - edge) : right ? m.x + gap : Math.max(edge, m.x - gap - w);
    const y = above ? m.y - h - gap : Math.max(top, Math.min(m.y - h * 0.62, props.foot - h - 8));
    // The tail leaves the side that faces the mouth.
    const foot = above ? [[Math.min(Math.max(m.x, x + 26), x + w - 26) - 11, y + h - 4], [Math.min(Math.max(m.x, x + 26), x + w - 26) + 11, y + h - 4]] : [[right ? x + 4 : x + w - 4, y + h * 0.5 - 10], [right ? x + 4 : x + w - 4, y + h * 0.5 + 10]];
    const mid = [((foot[0]?.[0] ?? 0) + (foot[1]?.[0] ?? 0)) / 2, ((foot[0]?.[1] ?? 0) + (foot[1]?.[1] ?? 0)) / 2] as const, away = Math.hypot(m.x - mid[0], m.y - mid[1]) || 1, short = Math.max(0, 1 - 9 / away);
    setPlace({ x, y, tail: `M${foot[0]?.join(" ")}L${mid[0] + (m.x - mid[0]) * short} ${mid[1] + (m.y - mid[1]) * short}L${foot[1]?.join(" ")}` });
  }, [scene, box, says, props.foot]);
  const face = castOf(who);
  return (
    <div className="st-says" data-ready={place !== null}>
      {place !== null && <svg width={box.size.w} height={box.size.h} aria-hidden="true"><path d={place.tail} /></svg>}
      <div ref={at} style={{ left: place?.x ?? 0, top: place?.y ?? 0 }}>
        {face !== undefined && <Face who={face} size={isPhone(box) ? 34 : 52} />}
        <p><b>{who}</b><span>{says}</span></p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The price tags.

const line = (d: string, w = 4): ReactNode => <path d={d} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const solid = (d: string): ReactNode => <path d={d} fill="currentColor" />;
/** How the next fight begins, and the mirror a promise is seen again in; drawn in a box of 48 like the other pictures. */
const SIGNS: Readonly<Record<Begin | "mirror", ReactNode>> = {
  tailed: <>{solid("M25 15H44L46 20V31H25ZM2 19H15L20 24V31H2Z")}<circle cx={30} cy={33} r={4} fill="currentColor" /><circle cx={41} cy={33} r={4} fill="currentColor" /><circle cx={6} cy={33} r={3.6} fill="currentColor" /><circle cx={15} cy={33} r={3.6} fill="currentColor" />{line("M4 10H16M9 4L16 10L9 16", 3)}</>,
  wrongWay: <>{line("M14 44V20A9 9 0 0 1 32 20V38M23 30L32 40L41 30", 5.4)}</>,
  cold: <>{line("M24 3V45M6 13.5L42 34.5M42 13.5L6 34.5M18 6L24 12L30 6M18 42L24 36L30 42", 3.6)}</>,
  noBrakes: <>{solid("M12 6H30L36 30H18Z")}<path d="M19 13H28M21 19H30M22 25H31" fill="none" stroke="var(--cut, #fff)" strokeWidth={2.6} />{line("M30 30L38 44M5 43L43 5", 4.6)}</>,
  seen: <>{solid("M2 24C10 10 38 10 46 24C38 38 10 38 2 24Z")}<circle cx={24} cy={24} r={8.5} fill="var(--cut, #fff)" /><circle cx={24} cy={24} r={4.5} fill="currentColor" /></>,
  deaf: <>{line("M15 20C15 6 37 6 37 20C37 28 29 28 29 36C29 43 21 45 18 39M21 21C21 13 31 13 31 20", 4.4)}{line("M4 14L9 17M3 25H9M4 36L9 32", 3.4)}</>,
  late: <><circle cx={24} cy={26} r={17} fill="none" stroke="currentColor" strokeWidth={4.4} />{line("M24 15V26L31 31M8 7L14 3M40 7L34 3", 4)}</>,
  mirror: <>{solid("M4 14C4 9 8 7 12 7H36C40 7 44 9 44 14V24C44 30 40 32 34 32H14C8 32 4 30 4 24Z")}<path d="M9 14C9 12 11 11 13 11H35C37 11 39 12 39 14V23C39 26 37 28 33 28H15C11 28 9 26 9 23Z" fill="var(--cut, #fff)" />{line("M24 32V44", 5)}{solid("M17 24V18H31V24ZM19 18L21 14H27L29 18Z")}</>,
};
const Sign = ({ name }: { readonly name: keyof typeof SIGNS }) => <svg viewBox="0 0 48 48" aria-hidden="true">{SIGNS[name]}</svg>;

type Tag = { readonly picture: ReactNode; readonly big: string; readonly small?: string; readonly tone: "hull" | "gold" | "bad" | "good" | "card" | "thing" };
const pic = (name: PictureName): ReactNode => <Picture name={name} size="100%" />;
const nameOf = (u: Use): string => cardName(String(u["id"]), Number(u["up"] ?? 0));
const n = (u: Use): number => Number(u["n"] ?? 0);

/** One verb of a price or a gain as a picture, a number and a few words. */
const TAGS: Readonly<Record<string, (u: Use, pays: boolean) => Tag>> = {
  pay: (u) => ({ picture: pic("gold"), big: `−${n(u)}`, tone: "gold" }),
  gold: (u) => ({ picture: pic("gold"), big: `+${n(u)}`, tone: "gold" }),
  hurt: (u) => ({ picture: pic("hull"), big: `−${n(u)}`, small: TAG_WORDS.hull, tone: "bad" }),
  heal: (u) => ({ picture: pic("hammer"), big: `+${n(u)}`, small: TAG_WORDS.hull, tone: "good" }),
  repair: () => ({ picture: pic("hammer"), big: TAG_WORDS.all, small: TAG_WORDS.allOf, tone: "good" }),
  hullMax: (u) => ({ picture: pic("hull"), big: `−${-n(u)}`, small: TAG_WORDS.hullMax, tone: "bad" }),
  card: (u, pays) => pays
    ? { picture: pic("ticket"), big: nameOf(u), small: TAG_WORDS.deck, tone: "bad" }
    : { picture: pic(picturesOf(tongue.face(String(u["id"]), Number(u["up"] ?? 0)).does)[0] ?? "deck"), big: nameOf(u), small: tongue.card(String(u["id"]), Number(u["up"] ?? 0)).text, tone: "card" },
  gain: (u) => ({ picture: <Badge id={String(u["id"])} size={0} />, big: tongue.name(String(u["id"])), small: tongue.artifactWords(String(u["id"])), tone: "thing" }),
  lose: (u) => ({ picture: pic("remove"), big: nameOf(u), small: TAG_WORDS.leaves, tone: "good" }),
  stays: (u) => ({ picture: pic("ticket"), big: nameOf(u), small: TAG_WORDS.stays, tone: "bad" }),
  fight: () => ({ picture: pic("fight"), big: TAG_WORDS.fight, small: TAG_WORDS.fightOf, tone: "bad" }),
  next: (u, pays) => { const how = u["how"] as Begin; return { picture: <Sign name={how} />, big: BEGIN_WORDS[how].title, small: BEGIN_WORDS[how].tag, tone: pays ? "bad" : "good" }; },
  promise: (u) => ({ picture: <Sign name="mirror" />, big: TAG_WORDS.later, small: TAG_WORDS.promise(String(u["id"])), tone: "thing" }),
  draft: (u) => ({ picture: pic("draw"), big: TAG_WORDS.oneOf, small: TAG_WORDS.cards(typeof u["rarity"] === "string" ? u["rarity"] : null), tone: "card" }),
  salvage: () => ({ picture: pic("draw"), big: TAG_WORDS.oneOf, small: TAG_WORDS.salvage, tone: "card" }),
  remove: (u) => ({ picture: pic("remove"), big: TAG_WORDS.some(n(u)), small: TAG_WORDS.out, tone: "good" }),
  upgrade: (u) => ({ picture: pic("upgrade"), big: TAG_WORDS.some(n(u)), small: TAG_WORDS.tuned, tone: "good" }),
};
const tagOf = (u: Use, pays: boolean): Tag => TAGS[u.v]?.(u, pays) ?? { picture: pic("unknown"), big: tongue.words([u]), tone: pays ? "bad" : "good" };

function Half({ uses, pays }: { readonly uses: readonly Use[]; readonly pays: boolean }) {
  const tags = uses.map((u) => tagOf(u, pays));
  return (
    <span className="st-half" data-pays={pays} data-many={tags.length > 1}>
      {tags.map((t, i) => <span key={i} className="st-tag" data-tone={t.tone}><i>{t.picture}</i><span><b>{t.big}</b>{t.small !== undefined && <small>{t.small}</small>}</span></span>)}
    </span>
  );
}

/** One thing to do: its name over what it costs and what it gives. Pointing at it says both in full, with the card it names. */
function Deal({ choice, title }: { readonly choice: Choice; readonly title: string }) {
  const [id] = namedIn([...choice.gives, ...choice.pays]);
  const card = id !== undefined && id in CARDS;
  const tip = useThing(id === undefined ? null : `${card ? "c" : "r"}:${id}`, { title, line: `${choice.price} ${choice.gain}`, ...(card ? { extra: { key: `named-${id}`, node: <Named ids={[id]} /> } } : {}) });
  return (
    <ActionButton actionKey={`choose:${choice.id}`} className="st-deal" control="deal" tip={tip}>
      <span className="st-do">{title}</span>
      <span className="st-halves"><Half uses={choice.pays} pays /><Picture name="right" size={22} className="st-to" /><Half uses={choice.gives} pays={false} /></span>
    </ActionButton>
  );
}

export function StopPage(props: Props) {
  const { box, model } = props;
  const page = model.obs?.page;
  const id = page !== undefined && "at" in page && page.at === "event" ? page.id : "";
  const [free, foot] = useFree(box, id);
  const [scene, setScene] = useState<{ readonly of: SceneAt; readonly n: number } | null>(null);
  if (model.obs === null || page === undefined || !("at" in page) || page.at !== "event") return null;
  const words = EVENT_WORDS[id as keyof typeof EVENT_WORDS];
  const top = free === null ? box.size.h : (free.y + free.h - box.offset.y) / box.scale;
  return (
    <Page {...props} at="stop" corner={<Go actionKey="leave" quiet>{BUTTONS.leave}</Go>} behind={<Scene id={id} act={model.obs.act} phone={isPhone(box)} free={free} facts={{ chosen: model.obs.chosen, who: castOf(words.who) }} onDrawn={(of) => setScene((was) => ({ of, n: (was?.n ?? 0) + 1 }))} />}>
      <h1 className="st-name">{(EVENT_NAMES as Readonly<Record<string, string>>)[id]}</h1>
      <Says key={`${id}${scene?.n ?? 0}`} box={box} scene={scene?.of ?? null} who={words.who} says={words.says} foot={top} />
      <div ref={foot} className="st-deals" style={{ "--n": page.choices.length } as CSSProperties}>
        {page.choices.map((c) => <Deal key={c.id} choice={c} title={(words.choices as Readonly<Record<string, string>>)[c.id] ?? c.id} />)}
      </div>
    </Page>
  );
}

export const STOP_CSS = `
.st-under { position: absolute; inset: 0; background: linear-gradient(#f3dbea, #a99be0); }
.st-under[data-road="noon"] { background: linear-gradient(#cfe8ff, #5f97e8); }
.st-under[data-road="sunset"] { background: linear-gradient(#f3b9b4, #b98ad0); }
.st-under canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity .35s; }
.st-under canvas[data-drawn="true"] { opacity: 1; }
.bs[data-page="stop"] .bs-main { position: static; pointer-events: none; }
.bs[data-page="stop"] .bs-main button { pointer-events: auto; }
.bs[data-page="stop"] .bs-corner { flex-direction: column; width: 176px; }
.bs[data-page="stop"] .bs-corner button { min-height: 62px; }
.bs[data-page="stop"] .bv-crew { bottom: 226px; }
.bs h1.st-name { position: absolute; left: 32px; top: calc(var(--bar) + 18px); font-size: 21px; padding: 8px 13px 9px; border-radius: 8px; background: #fffdf4; color: #22104a; box-shadow: 0 0 0 2.5px #22104a; }
.st-says { position: absolute; inset: 0; z-index: 2; color: #22104a; opacity: 0; filter: drop-shadow(0 4px 0 #1a0c3a55); }
.st-says[data-ready="true"] { opacity: 1; animation: st-says .28s .15s cubic-bezier(.2, 1.4, .5, 1) backwards; }
@keyframes st-says { from { opacity: 0; translate: 0 14px; } }
.st-says > svg { position: absolute; inset: 0; overflow: visible; }
.st-says > svg path { fill: #fffdf4; stroke: #22104a; stroke-width: 2.5; stroke-linejoin: round; }
.st-says > div { position: absolute; display: flex; align-items: center; gap: 13px; width: max-content; max-width: 470px; padding: 10px 20px 12px 12px; background: #fffdf4; border-radius: 16px; box-shadow: 0 0 0 2.5px #22104a; }
.st-says > div::after { content: ""; position: absolute; inset: 0; border-radius: 16px; background: #fffdf4; z-index: -1; }
.st-says .bv-face { animation: none; box-shadow: 0 0 0 2px #22104a; }
.st-says p { display: grid; gap: 2px; font-size: 22px; line-height: 1.2; text-wrap: balance; padding-left: 6px; }
.st-says b { font: 700 16px/1.1 var(--font-display); color: #6a4fb0; }
.st-deals { position: absolute; left: 32px; right: 228px; bottom: 24px; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 14px; }
.bs button.st-deal { display: grid; grid-template-rows: auto 1fr; padding: 0; border: none; border-radius: 12px; overflow: hidden; text-align: left; background: #fffdf4; color: #22104a; box-shadow: 0 0 0 3px #22104a, 0 5px 0 3px #1a0c3a55; transition: translate .12s, box-shadow .12s; }
.bs button.st-deal:not(:disabled):hover, .bs button.st-deal:focus-visible { translate: 0 -5px; box-shadow: 0 0 0 3px #22104a, 0 0 0 7px var(--game-mint), 0 12px 14px 4px #1a0c3a55; }
.bs button.st-deal:not(:disabled):active { translate: 0 2px; }
.bs button.st-deal:disabled { filter: grayscale(.8) brightness(.86); }
.st-do { display: flex; align-items: center; min-height: 50px; padding: 5px 16px 7px; background: #22104a; color: #fffdf4; font: 700 22px/1.08 var(--font-display); text-wrap: balance; }
.st-halves { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.18fr); min-height: 112px; }
.st-half { display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 10px 14px 11px 16px; background: #ffe3e0; }
.st-half[data-pays="false"] { background: #dff7ea; padding-left: 24px; }
.bs .st-to { position: absolute; left: calc(100% / 2.18); top: 50%; margin: -17px 0 0 -17px; width: 34px; height: 34px; padding: 6px; border-radius: 50%; background: #fffdf4; color: #22104a; box-shadow: 0 0 0 2.5px #22104a; }
.st-tag { display: flex; align-items: center; gap: 10px; min-width: 0; --cut: #ffe3e0; }
.st-half[data-pays="false"] .st-tag { --cut: #dff7ea; }
.st-tag > i { flex: none; width: 40px; height: 40px; color: var(--t); }
.st-tag > i > *, .st-tag > i svg { width: 100% !important; height: 100% !important; display: block; }
.st-tag > span { display: grid; gap: 2px; min-width: 0; }
.st-tag b { font: 700 22px/1.02 var(--font-display); }
.st-tag[data-tone="gold"] b, .st-tag[data-tone="bad"] b:first-child, .st-tag[data-tone="good"] b { font-size: 26px; }
.bs .st-tag small { font: 500 14px/1.2 var(--font-body); color: #4b3d6e; }
.st-half[data-many="true"] .st-tag > i { width: 28px; height: 28px; }
.st-tag[data-tone="gold"] { --t: #c98a00; } .st-tag[data-tone="bad"] { --t: #d3204a; } .st-tag[data-tone="good"] { --t: #0a8a55; } .st-tag[data-tone="card"] { --t: #2563c9; } .st-tag[data-tone="thing"] { --t: #6a4fb0; }
.bs[data-form="phone"][data-page="stop"] .bs-corner { width: 122px; }
.bs[data-form="phone"][data-page="stop"] .bs-corner button { min-height: 44px; }
.bs[data-form="phone"][data-page="stop"] .bv-crew { bottom: 124px; }
.bs[data-form="phone"] h1.st-name { left: 10px; top: calc(var(--bar) + 7px); font-size: 14px; padding: 4px 8px 5px; border-radius: 6px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .st-says > div { max-width: 300px; padding: 5px 12px 7px 8px; gap: 7px; border-radius: 11px; box-shadow: 0 0 0 2px #22104a; }
.bs[data-form="phone"] .st-says p { font-size: 14.5px; line-height: 1.16; gap: 0; }
.bs[data-form="phone"] .st-says b { font-size: 11.5px; }
.bs[data-form="phone"] .st-deals { left: 10px; right: 142px; bottom: 9px; gap: 8px; }
.bs[data-form="phone"] button.st-deal { border-radius: 9px; box-shadow: 0 0 0 2px #22104a, 0 3px 0 2px #1a0c3a55; }
.bs[data-form="phone"] .st-do { min-height: 26px; padding: 3px 8px 4px; font-size: 14px; }
.bs[data-form="phone"] .st-halves { min-height: 66px; }
.bs[data-form="phone"] .st-half { padding: 4px 6px 5px 7px; gap: 2px; }
.bs[data-form="phone"] .st-half[data-pays="false"] { padding-left: 13px; }
.bs[data-form="phone"] .st-to { width: 20px; height: 20px; margin: -10px 0 0 -10px; padding: 3px; box-shadow: 0 0 0 1.5px #22104a; }
.bs[data-form="phone"] .st-tag { gap: 5px; }
.bs[data-form="phone"] .st-tag > i { width: 21px; height: 21px; }
.bs[data-form="phone"] .st-half[data-many="true"] .st-tag > i { width: 16px; height: 16px; }
.bs[data-form="phone"] .st-tag b { font-size: 14px; }
.bs[data-form="phone"] .st-tag[data-tone="gold"] b, .bs[data-form="phone"] .st-tag[data-tone="bad"] b:first-child, .bs[data-form="phone"] .st-tag[data-tone="good"] b { font-size: 16px; }
.bs[data-form="phone"] .st-tag small { font-size: 10.5px; line-height: 1.12; }
@media (prefers-reduced-motion: reduce) { .st-says { animation: none !important; } }
`;
