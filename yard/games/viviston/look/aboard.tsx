// "Take them aboard?" in the new look (asked for so, 2026-12-23): each of them stands in her open hand, large, held out to us from behind her back. Whoever is pulled to her ribs is
// inside, and their face goes up into the bar; and if nobody comes the hand goes down behind her with them. What they were, do and cost stands beside them on nothing.

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { nameOf } from "../client/engine.ts";
import { linesOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { her } from "../client/her-layer.tsx";
import { Figure, seen } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Choice, Page, barOf } from "../client/parts.tsx";
import { pace } from "../client/move/pace.ts";
import { point } from "../client/point.ts";
import { wasOf } from "../client/say.ts";
import { Said } from "../client/steps/said.tsx";
import { ABOARD } from "../client/words.ts";
import type { One, Scene } from "./aboard-lay.ts";
import { comesFrom, layOf } from "./aboard-lay.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import { shotOf } from "./people.ts";
import { PALM, SHUT } from "./holds.ts";
import { url } from "./art.ts";
import { Painting, faded, light, over } from "./somebody.tsx";
import { useThere } from "./there.ts";

/** Into her, or left behind. */
type Goal = "side" | "gone";
const GOALS = ["side", "gone"] as const satisfies readonly Goal[];

/** Whoever comes in over a side of the page stands at that side. */
const inOrder = (who: readonly string[]): readonly string[] => { const at = (id: string): number => ({ left: 0, right: 2 } as Readonly<Record<string, number>>)[comesFrom(shotOf(id)) ?? ""] ?? 1; return [...who].sort((a, b) => at(a) - at(b)); };

/** How we call them: by their first name, but whoever has none by all of it. */
const calledOf = (id: string): string => { const name = nameOf(id); return /^(The|Little|Miss|Mrs\.|Doctor|Great-Aunt|Keep|Low|Fourth) /.test(name) ? name : (name.split(" ")[0] ?? name); };
/** So long somebody is on the way into her, in milliseconds. */
const INTO = 420;
/** How broad each picture is for its height: the old ones differ, and say so once they are there. */
function useOnes(who: readonly string[]): readonly One[] {
  const [known, learn] = useState<Readonly<Record<string, number>>>({});
  useEffect(() => {
    for (const id of who) { const { src } = seen(id); if (src === null || shotOf(id) !== null) continue; const im = new Image(); im.onload = () => learn((had) => ({ ...had, [id]: im.naturalWidth / im.naturalHeight })); im.src = src; }
  }, [who.join()]);
  return who.map((id, i) => { const shot = shotOf(id), from = comesFrom(shot); return { shot, from: (from === "left" && i > 0) || (from === "right" && i < who.length - 1) ? null : from, says: [linesOf(id).gives, linesOf(id).asks ?? ABOARD.nothing], aspect: shot === null ? (known[id] ?? 0.74) : shot.size[0] / shot.size[1] }; });
}

/** For a moment, once, when they have stood there for two seconds and nothing was pointed at. */
function useNod(touched: boolean): boolean {
  const [is, set] = useState<"waits" | "nods" | "done">("waits");
  useEffect(() => {
    if (is === "done" || pace() === 0) return;
    if (touched) return set("done");
    const wait = setTimeout(() => set(is === "waits" ? "nods" : "done"), is === "waits" ? 2000 : 420);
    return () => clearTimeout(wait);
  }, [is, touched]);
  return is === "nods";
}
/** Whether she stands there, and can be told something. */
function useStands(): boolean {
  const [there, set] = useState(false);
  useEffect(() => { if (there) return; const look = setInterval(() => { if (onHer() !== null) set(true); }, 120); return () => clearInterval(look); }, [there]);
  return there;
}

/** Whoever floats holds on to her hand, and whoever hangs or leans in reaches down before it. Who goes over their lower edge stands behind her palm; and of a painting with a place she holds the lower edge with her fingertips (asked for so, 2026-12-23). */
const holdsOn = (one: One): boolean => one.shot?.is === "free" && (one.from !== null || one.shot.holds === true);
function Whoever({ id, one: { shot, from }, scene, up, stays }: { readonly id: string; readonly one: One; readonly scene: Scene | undefined; readonly up: boolean; /** They are left behind: a scene is whole again then, and goes dark. */ readonly stays: boolean }) {
  if (shot === null) return <Figure id={id} w="100%" h="100%" />;
  return <span className="lk-who" {...(scene === undefined ? {} : { "data-scene": up && stays ? "dark" : "" })} {...(from === comesFrom(shot) ? {} : { "data-cut": "" })} {...(shot.is === "place" ? { "data-place": "" } : over(shot, "below") ? { "data-stands": "" } : {})} style={{ "--round": faded(shot), "--alone": faded(shot, true), "--middle": scene === undefined ? undefined : `${100 * scene.middle}%`, "--rests": scene?.fades ?? (over(shot, "below") && !light(shot) ? "linear-gradient(to top, transparent, #000 16%)" : undefined) } as CSSProperties}><Painting id={id} shot={shot} /></span>;
}

export function AskedPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "aboard" ? (obs.page as AskOf<"aboard">) : null;
  return page === null || obs === null ? null : <Asked {...props} page={page} />;
}
function Asked(props: Props & { readonly page: AskOf<"aboard"> }): ReactNode {
  const { box, model, send, page: { who: all, from } } = props, who = inOrder(all), k = box.scale, { w, h } = box.size, refuse = model.legal.has("nobody" as ActionKey);
  const ones = useOnes(who), { laid, stand, foot } = layOf(box, ones, barOf(box)), [near, nears] = useState<string | null>(null), took = useRef<string | null>(null), soon = useRef<ReturnType<typeof setTimeout>>(undefined), [taken, takes] = useState<string | null>(null);
  /** On the screen: her side, and below her the words that nobody comes. */
  const where = (): Readonly<Record<Goal, Sized>> | null => { const on = onHer(); return on === null ? null : { side: { ...on.side, /* however small she is, there is room for a finger */ w: Math.max(on.side.w, 200 * k), h: Math.max(on.side.h, 90 * k) }, gone: { x: box.offset.x + (foot.x + (foot.stacks ? 0 : box.form === "phone" ? 96 : 130)) * k, y: box.offset.y + (h * 0.94 - foot.up) * k, w: w * 0.3 * k, h: h * 0.07 * k } }; };
  /** Her hand closes and they go into her, and then the page does what they came for (asked for so, 2026-12-23). */
  const comes = (id: string): void => { if (took.current !== null) return; const goes = (): void => send({ kind: "act", key: `yes:${id}` as ActionKey }); took.current = id; if (pace() === 0) return goes(); takes(id); soon.current = setTimeout(goes, INTO * pace()); };
  useEffect(() => () => clearTimeout(soon.current), []);
  const { carried, at, root, thing: lifts, place, page: pressed } = useCarry<Goal>({
    busy: model.shell.busy || taken !== null,
    over: (_, p) => { const all = where(); return all === null ? null : meets(all.side, p) ? "side" : refuse && p.y > all.gone.y - 0.72 * all.gone.h ? "gone" : null; },
    lifts: (id) => { const { thing: { x, y }, scene } = laid[who.indexOf(id)] ?? laid[0]!, at = scene?.at ?? { x, y: y + 14 }; return { x: at.x * k + box.offset.x, y: at.y * k + box.offset.y }; },
    // A scene has no words over it: whoever is pulled out of it goes along anywhere.
    ...(laid[0]?.scene === undefined ? {} : { roof: box.offset.y }),
    held: (goal) => where()?.[goal] ?? null,
    put: (id, goal) => { if (goal === "side") return comes(id); took.current = "nobody"; send({ kind: "act", key: "nobody" as ActionKey }); },
  });
  const now = taken ?? (carried !== null && who.includes(carried.id) ? carried.id : null), looked = now ?? (near !== null && who.includes(near) ? near : null), nods = useNod(looked !== null), goal = taken !== null ? "side" : now === null ? null : (carried?.goal ?? null);
  useEffect(() => {
    if (looked === null) return;
    if (goal !== "gone") point.at({ maybe: { is: "person", id: looked } });
    return () => point.leave();
  }, [looked, goal]);
  // One rib glows a little and says where they can go, without a word; more for whoever is pointed at, and all her side for whoever is held to it (asked for so, 2026-12-23).
  const lit = goal === "side" ? 1 : goal === "gone" ? 0 : looked === null ? 0.34 : 0.62, stands = useStands();
  useEffect(() => { const on = onHer(); if (on !== null) void her()?.tell({ gapes: 0, lamps: taken !== null ? /* what light they bring stays where they went in */ [{ x: on.side.x, on: 1 }, { x: on.ribs.x, on: 0.4 }] : [{ x: on.ribs.x, on: lit }, { x: on.racks.x, on: goal === "side" ? 1 : 0 }] }); }, [lit, stands, taken]);
  // The rib keeps the light of whoever came for as long as they are on their way into it.
  useEffect(() => () => { setTimeout(() => { void her()?.tell({ gapes: 0, lamps: [] }); }, took.current !== null && took.current !== "nobody" ? 520 * pace() : 0); }, []);
  // The others go down with the hands that have them.
  const leaves = (id: string): { readonly to: Spot | null } | null => (took.current === null || (took.current === id && pace() !== 0) ? null : { to: null });
  // Where nobody comes the hand that has them goes down behind her, and before that it leans over to that rib, once (asked for so, 2026-12-23).
  const moved = (id: string, { thing: t, scene }: (typeof laid)[number]): Sized => (scene !== undefined ? t : goal === "gone" && id === now ? { ...t, y: t.y + h * 0.1 } : nods ? { ...t, x: t.x + Math.max(-16, Math.min(16, w * 0.6 - t.x)), y: t.y + 9 } : t);
  // A hand comes up with whoever is in it, never before them.
  const pictureOf = (id: string, i: number): readonly string[] => { const { shot } = ones[i]!, src = shot === null ? seen(id).src : url(shot.file); return [PALM.src, SHUT.src, ...(src === null ? [] : [src])]; }, there = useThere(who.flatMap(pictureOf));
  const things = who.map((id, i): InHand => ({ id, thing: moved(id, laid[i]!), arm: laid[i]!.scene !== undefined && (id !== now || goal !== "side") ? null : i, whole: null, palm: true, size: laid[i]!.hand, before: holdsOn(ones[i]!), find: null, looks: <Whoever id={id} one={ones[i]!} scene={laid[i]!.scene} up={id === now} stays={goal === "gone"} />, ...(id === taken ? { shuts: where()?.side ?? { x: innerWidth / 2, y: innerHeight * 0.7 } } : {}), ...(ones[i]!.shot?.is === "place" ? { grasps: true as const, grows: id !== now || (goal === "gone" && laid[i]!.scene !== undefined) ? 1 : (goal === "side" ? 0.74 : 1) * (laid[i]!.scene?.grows ?? 0.84) } : {}), ...(laid[i]!.scene === undefined ? {} : { scene: true as const }) })).filter(({ id }) => there(pictureOf(id, who.indexOf(id))));
  /** What takes them aboard is said on a button, as red as the one that ends a turn; their picture is pressed as well (asked for so, 2026-12-23). */
  const answer = (id: string): ReactNode => <span onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={() => nears(null)}><Choice k={`yes:${id}`} className="hf-go" control={`comes-${id}`}>{ABOARD.yes(calledOf(id))}</Choice></span>;
  return (
    <Page {...props} at="aboard" stand={stand} rest={h * 0.42} without="touch">
      <Hands things={things} arms={who.length} box={box} root={root} near={who.length > 1 && looked !== null ? looked : null} lifted={goal === "gone" ? null : now} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold hf-asks" data-n={who.length} data-scene={laid[0]?.scene?.is} {...(now === null ? {} : { "data-lifted": "" })} {...(taken === null ? {} : { "data-taken": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (e.isPropagationStopped() || key === undefined) return; if (key === "nobody") took.current = key; else { e.preventDefault(); e.stopPropagation(); comes(key.slice("yes:".length)); } }}>
        {who.map((id, i) => {
          const { thing, words, scene } = laid[i]!, t = scene?.press ?? thing, [does, costs] = ones[i]!.says, held = now === id;
          return (
            <button key={id} type="button" className="hf-one" data-control={`lift-${id}`} data-solid="" {...(held ? { "data-up": "" } : now !== null ? { "data-off": "" } : {})} {...lifts(id)} onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={() => nears(null)} onFocus={(e) => { if (e.target.matches(":focus-visible")) nears(id); }} onBlur={() => nears(null)} onDragStart={(e) => e.preventDefault()}>
              <span className="hf-hold-find" data-find={id} data-card={`q${id}`} style={{ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h }} />
              <span className="hf-one-says" style={words}>
                <b>{nameOf(id)}</b>
                <small>{wasOf(id)}</small>
                <span className="hf-does"><i>{ABOARD.does}</i><span><Said text={does} /></span></span>
                <span className="hf-costs"><i>{ABOARD.costs}</i><span><Said text={costs} /></span></span>
              </span>
            </button>
          );
        })}
        <Places all={refuse ? GOALS : GOALS.slice(0, 1)} where={where} box={box} lifted={now !== null} goal={goal} shows={(g) => (g === "side" ? looked !== null && goal !== "gone" : now !== null)} says={{ side: null, gone: null }}>
          {(g) => <span {...place(g)}>{(g === "side" ? who : [""]).map((id) => <ActionButton key={id} actionKey={g === "side" ? `yes:${id}` : "nobody"} className="hf-put" control={g === "side" ? "yes" : "sinks"} tip={null} attrs={now !== null && (g === "gone" || id === now) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Places>
        {who.length > 1 && who.map((id, i) => <span key={id} className="hf-comes" style={{ left: laid[i]!.foot }}>{answer(id)}</span>)}
        <div className="hf-nobody" style={{ left: foot.x, "--up": `${foot.up}px` } as CSSProperties} {...(foot.stacks ? { "data-stacks": "" } : {})} {...(goal === "gone" ? { "data-hot": "" } : {})}>
          {(who.length === 1 || refuse) && <span className="hf-answers">{who.length === 1 && answer(who[0]!)}{refuse && <Choice k="nobody" className="hf-plain" control="nobody">{ABOARD.nobody.act}</Choice>}</span>}
          <p>{ABOARD.under(from, who.length, refuse)}</p>
        </div>
      </div>
    </Page>
  );
}
