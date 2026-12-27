// "Take them aboard?" in the new look (asked for so, 2026-12-23): each of them is seen in their own picture, large, and nobody holds it. What they were, do and cost stands beside it on the black.
// The red button takes them aboard, and so does a press on their picture, a finger's second one where there are several; or it is pulled to her ribs, and they go in there, and their face goes up into the bar. She gives way to them.

import type { CSSProperties, MouseEvent as Clicked, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { nameOf } from "../client/engine.ts";
import { linesOf } from "../client/face.ts";
import type { Spot } from "../client/fight/arms-types.ts";
import { bear, her } from "../client/her-layer.tsx";
import { Figure, seen } from "../client/marks.tsx";
import type { AskOf, Props } from "../client/parts.tsx";
import { Choice, Page, barOf } from "../client/parts.tsx";
import { does as did } from "../client/move/did.ts";
import { pace } from "../client/move/pace.ts";
import { point } from "../client/point.ts";
import { wasOf } from "../client/say.ts";
import { Said } from "../client/steps/said.tsx";
import { ABOARD } from "../client/words.ts";
import type { One } from "./aboard-lay.ts";
import { layOf } from "./aboard-lay.ts";
import { url } from "./art.ts";
import { useCarry } from "./carry.tsx";
import { shotOf } from "./people.ts";
import { Lit } from "./lit.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import type { Goes } from "./scene.tsx";
import { Scene, cutAt } from "./scene.tsx";
import { Painting, broad, over } from "./somebody.tsx";
import { useThere } from "./there.ts";

/** Into her, or left behind. */
type Goal = "side" | "gone";
const GOALS = ["side", "gone"] as const satisfies readonly Goal[];

/** Whoever comes in over a side of the page stands at that side. */
const inOrder = (who: readonly string[]): readonly string[] => { const at = (id: string): number => { const shot = shotOf(id); return shot === null || broad(shot) ? 1 : over(shot, "left") ? 0 : over(shot, "right") ? 2 : 1; }; return [...who].sort((a, b) => at(a) - at(b)); };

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
  return who.map((id) => { const shot = shotOf(id), { gives, asks } = linesOf(id); return { shot, says: asks === null ? [gives] : [gives, asks], aspect: shot === null ? (known[id] ?? 0.74) : shot.size[0] / shot.size[1] }; });
}

/** Whether she stands there, and can be told something. */
function useStands(): boolean {
  const [there, set] = useState(false);
  useEffect(() => { if (there) return; const look = setInterval(() => { if (onHer() !== null) set(true); }, 120); return () => clearInterval(look); }, [there]);
  return there;
}

export function AskedPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "aboard" ? (obs.page as AskOf<"aboard">) : null;
  return page === null || obs === null ? null : /* whoever asks after them is another page: on the same one nobody could be taken in any more */ <Asked key={page.who.join()} {...props} page={page} />;
}
function Asked(props: Props & { readonly page: AskOf<"aboard"> }): ReactNode {
  const { box, model, send, page: { who: all, from } } = props, who = inOrder(all), k = box.scale, { w, h } = box.size, refuse = model.legal.has("nobody" as ActionKey), under = ABOARD.under(from, who.length, refuse);
  const ones = useOnes(who), { laid, stand, foot, edge, narrow, back } = layOf(box, ones, barOf(box), refuse, under), [near, nears] = useState<string | null>(null), took = useRef<string | null>(null), soon = useRef<ReturnType<typeof setTimeout>>(undefined), [taken, takes] = useState<string | null>(null);
  const onScreen = (t: Sized): Sized => ({ x: t.x * k + box.offset.x, y: t.y * k + box.offset.y, w: t.w * k, h: t.h * k });
  /** On the screen: her side, or what is seen of her back, and below her the words that nobody comes. */
  const where = (): Readonly<Record<Goal, Sized>> | null => { const on = onHer(); return on === null ? null : { side: back !== null ? onScreen(back) : { ...on.side, /* however small she is, there is room for a finger */ w: Math.max(on.side.w, 200 * k), h: Math.max(on.side.h, 90 * k) }, gone: onScreen({ x: foot.x + (foot.stacks ? 0 : box.form === "phone" ? 96 : 130), y: h * 0.94 - foot.up, w: w * 0.3, h: h * 0.07 }) }; };
  /** They go into her, and then the page does what they came for (asked for so, 2026-12-23). */
  const comes = (id: string): void => { if (took.current !== null) return; if (model.obs !== null) did("yes:" + id, model.obs); const goes = (): void => send({ kind: "act", key: `yes:${id}` as ActionKey }); took.current = id; if (pace() === 0) return goes(); takes(id); soon.current = setTimeout(goes, INTO * pace()); };
  useEffect(() => () => clearTimeout(soon.current), []);
  const { carried, at, root, thing: lifts, place, page: pressed } = useCarry<Goal>({
    busy: model.shell.busy || taken !== null,
    over: (_, p) => { const all = where(); return all === null ? null : meets(all.side, p) ? "side" : refuse && p.y > all.gone.y - 0.72 * all.gone.h && p.y < all.gone.y + all.gone.h ? "gone" : null; },
    // Over her, small, clear of the words.
    lifts: (id) => onScreen({ x: back === null ? stand.x : (laid[who.indexOf(id)] ?? laid[0]!).thing.x, y: back === null ? stand.y - h * 0.18 : h * 0.6, w: 0, h: 0 }),
    roof: box.offset.y,
    held: (goal) => where()?.[goal] ?? null,
    put: (id, goal) => { if (goal === "side") return comes(id); took.current = "nobody"; send({ kind: "act", key: "nobody" as ActionKey }); },
  });
  const now = taken ?? (carried !== null && who.includes(carried.id) ? carried.id : null), looked = now ?? (near !== null && who.includes(near) ? near : null), goal = taken !== null ? "side" : now === null ? null : (carried?.goal ?? null);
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
  // Nobody is held out here, and her arms do not lie on her back before a picture.
  useEffect(() => { bear({ hang: false }); return () => bear({ hang: true }); }, []);
  const srcOf = (id: string, i: number): string | null => { const { shot } = ones[i]!; return shot === null ? seen(id).src : url(shot.file); }, srcs = who.flatMap((id, i) => srcOf(id, i) ?? []), there = useThere(srcs);
  const goesOf = (id: string): Goes => (id === taken ? { into: onHer()?.berth ?? { x: innerWidth / 2, y: innerHeight * 0.7 } } : id === now ? (goal === "gone" ? "dark" : "up") : looked !== null && looked !== id ? "quiet" : "stands");
  /** Lifted they are so small, and smaller where they go in. */
  const small = ({ thing: t }: (typeof laid)[number]): number => Math.min(1, (0.26 * w) / t.w, (0.34 * h) / t.h) * (goal === "side" ? 0.74 : 1);
  /** A press on somebody is one on their button. Of several a finger picks one first, and on the words of one it only reads (asked for so, 2026-12-23). */
  const presses = (id: string) => (e: Clicked<HTMLElement>): void => { e.stopPropagation(); if (model.shell.busy) return; if (near === id || e.detail === 0 || (who.length === 1 && e.target instanceof Element && e.target.closest(".hf-hold-find") !== null)) comes(id); else nears(id); };
  /** What takes them aboard is said on a button, as red as the one that ends a turn; their picture is pressed as well (asked for so, 2026-12-23). */
  const answer = (id: string): ReactNode => <span onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={(e) => { if (e.pointerType !== "touch") nears(null); }} {...(looked !== null && looked !== id ? { "data-dim": "" } : {})}><Choice k={`yes:${id}`} className="hf-go" control={`comes-${id}`}>{ABOARD.yes(calledOf(id))}</Choice></span>;
  return (
    <Page {...props} at="aboard" stand={stand} rest={h * 0.42} without="touch">
      {who.map((id, i) => { const { shot } = ones[i]!, src = srcOf(id, i); return src !== null && !there([src]) ? null : <Scene key={id} thing={laid[i]!.thing} box={box} goes={goesOf(id)} at={at} small={small(laid[i]!)} stays={() => took.current === id}>{shot === null ? <Figure id={id} w="100%" h="100%" /> : <Painting id={id} shot={shot} style={cutAt(laid[i]!.middle)} />}</Scene>; })}
      <div ref={root} className="hf-hold hf-asks" data-n={who.length} {...(edge === null ? {} : { "data-edge": edge })} {...(narrow ? { "data-narrow": "" } : {})} {...(now === null ? {} : { "data-lifted": "" })} {...(taken === null ? {} : { "data-taken": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClick={() => { pressed.onClick(); nears(null); }} {...(looked === null ? {} : { "data-picks": "" })} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (e.isPropagationStopped() || key === undefined) return; if (key === "nobody") took.current = key; else { e.preventDefault(); e.stopPropagation(); comes(key.slice("yes:".length)); } }}>
        {who.map((id, i) => {
          const { thing: t, words } = laid[i]!, [does, costs] = ones[i]!.says, held = now === id;
          return (
            <button key={id} type="button" className="hf-one" data-control={`lift-${id}`} data-solid="" {...(held ? { "data-up": "" } : looked !== null && looked !== id ? { "data-off": "" } : {})} {...lifts(id)} onClick={presses(id)} onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={(e) => { if (e.pointerType !== "touch") nears(null); }} onFocus={(e) => { if (e.target.matches(":focus-visible")) nears(id); }} onBlur={(e) => { if (e.relatedTarget !== null) nears(null); }} onDragStart={(e) => e.preventDefault()}>
              <span className="hf-hold-find" data-find={id} data-card={`q${id}`} style={{ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h }} />
              <span className="hf-one-says" style={words}>
                <b>{nameOf(id)}</b>
                <small>{wasOf(id)}</small>
                <span className="hf-does"><i>{ABOARD.does}</i><span><Said text={does!} /></span></span>
                {/* What costs nothing says nothing of it (asked for so, 2026-12-23). */}
                {costs !== undefined && <span className="hf-costs"><i>{ABOARD.costs}</i><span><Said text={costs} /></span></span>}
              </span>
            </button>
          );
        })}
        {/* Where whoever is up can go: into her, or away again (asked for so, 2026-12-24). */}
        {now !== null && taken === null && <Lit up box={box} all={(refuse ? GOALS : GOALS.slice(0, 1)).map((g) => ({ key: g, at: () => { const at = where()?.[g] ?? null; return at === null || g === "side" ? at : /* as far as it is let go of there */ { ...at, y: at.y + 0.14 * at.h, h: 1.72 * at.h }; }, hot: goal === g }))} />}
        <Places all={refuse ? GOALS : GOALS.slice(0, 1)} where={where} box={box} lifted={now !== null} goal={goal} shows={(g) => (g === "side" ? looked !== null && goal !== "gone" : now !== null)} says={{ side: null, gone: null }}>
          {(g) => <span {...place(g)}>{(g === "side" ? who : [""]).map((id) => <ActionButton key={id} actionKey={g === "side" ? `yes:${id}` : "nobody"} className="hf-put" control={g === "side" ? "yes" : "sinks"} tip={null} attrs={now !== null && (g === "gone" || id === now) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Places>
        {who.map((id, i) => { const at = laid[i]!.answer; return at !== undefined && <span key={id} className="hf-comes" style={at}>{answer(id)}</span>; })}
        <div className="hf-nobody" style={{ left: foot.x, "--up": `${foot.up}px` } as CSSProperties} {...(foot.stacks ? { "data-stacks": "" } : {})} {...(goal === "gone" ? { "data-hot": "" } : {})}>
          {(who.length === 1 || refuse) && <span className="hf-answers">{who.length === 1 && answer(who[0]!)}{refuse && <Choice k="nobody" className="hf-plain" control="nobody">{ABOARD.nobody.act}</Choice>}</span>}
          <p style={{ width: "max-content", maxWidth: foot.wide }}>{under}</p>
        </div>
      </div>
    </Page>
  );
}
