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
import { Choice, Page } from "../client/parts.tsx";
import { pace } from "../client/move/pace.ts";
import { point } from "../client/point.ts";
import { wasOf } from "../client/say.ts";
import { Said } from "../client/steps/said.tsx";
import { ABOARD } from "../client/words.ts";
import { useCarry } from "./carry.tsx";
import type { InHand } from "./hands.tsx";
import { Hands } from "./hands.tsx";
import { Places, meets, onHer } from "./places.tsx";
import type { Sized } from "./row.ts";
import { standsOf } from "./stand.ts";

/** Into her, or left behind. */
type Goal = "side" | "gone";
const GOALS = ["side", "gone"] as const satisfies readonly Goal[];

/** Where each of `n` stands, how large, and where the words are: beside one alone, over each of several. `aspects`: how broad their pictures are for their height. */
function layOf({ size: { w, h }, form }: Pick<Props["box"], "size" | "form">, aspects: readonly number[]): readonly { readonly thing: Sized; readonly words: CSSProperties }[] {
  const n = aspects.length, phone = form === "phone";
  if (n === 1) {
    const high = h * 0.42, wide = Math.min(w * 0.33, high * (aspects[0] as number)), left = w * (phone ? 0.53 : 0.6);
    return [{ thing: { x: w * 0.375, y: h * 0.505 - wide / (aspects[0] as number) / 2, w: wide, h: wide / (aspects[0] as number) }, words: { left, top: h * 0.14, width: w - left - (phone ? 24 : 90) } }];
  }
  // On a phone there is no room over them: the words stand beside each, clear of the hand, which is 1.2 times as broad as they are high and reaches further to the side its arm comes from.
  if (phone) {
    const gap = 10, col = Math.min(330, (w - 20 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2, high = Math.min(h * 0.33, col * 0.345), hand = high * 1.26;
    return aspects.map((aspect, i) => {
      const from = left + i * (col + gap), wide = high * Math.min(1, aspect), x = from + high * (from + hand / 2 > w * 0.55 ? 0.5 : 0.72);
      return { thing: { x, y: h * 0.52 - wide / aspect / 2, w: wide, h: wide / aspect }, words: { left: from + hand, top: 46, width: col - hand } };
    });
  }
  const gap = 36, col = Math.min(520, (w - 120 - gap * (n - 1)) / n), left = (w - col * n - gap * (n - 1)) / 2;
  return aspects.map((aspect, i) => {
    const x = left + col / 2 + i * (col + gap), wide = Math.min(col * 0.72, h * 0.24 * aspect), high = wide / aspect;
    return { thing: { x, y: h * 0.527 - high / 2, w: wide, h: high }, words: { left: x - col / 2, top: 66, width: col } };
  });
}

/** How broad each picture is for its height, once it is there; those of the old look differ. */
function useAspects(who: readonly string[]): readonly number[] {
  const [known, learn] = useState<Readonly<Record<string, number>>>({});
  useEffect(() => {
    for (const id of who) { const { src } = seen(id); if (src === null) continue; const im = new Image(); im.onload = () => learn((had) => ({ ...had, [id]: im.naturalWidth / im.naturalHeight })); im.src = src; }
  }, [who.join()]);
  return who.map((id) => known[id] ?? 0.74);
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
function useThere(): boolean {
  const [there, set] = useState(false);
  useEffect(() => { if (there) return; const look = setInterval(() => { if (onHer() !== null) set(true); }, 120); return () => clearInterval(look); }, [there]);
  return there;
}

export function AskedPage(props: Props) {
  const { obs } = props.model, page = obs?.page !== undefined && "ask" in obs.page && obs.page.ask === "aboard" ? (obs.page as AskOf<"aboard">) : null;
  return page === null || obs === null ? null : <Asked {...props} page={page} />;
}
function Asked(props: Props & { readonly page: AskOf<"aboard"> }): ReactNode {
  const { box, model, send, page: { who, from } } = props, k = box.scale, { w, h } = box.size, refuse = model.legal.has("nobody" as ActionKey);
  const laid = layOf(box, useAspects(who)), [near, nears] = useState<string | null>(null), took = useRef<string | null>(null);
  /** On the screen: her side, and below her the words that nobody comes. */
  const where = (): Readonly<Record<Goal, Sized>> | null => { const on = onHer(); return on === null ? null : { side: on.side, gone: { x: box.offset.x + w * 0.5 * k, y: box.offset.y + h * 0.94 * k, w: w * 0.3 * k, h: h * 0.07 * k } }; };
  const { carried, at, root, thing, place, page: pressed } = useCarry<Goal>({
    busy: model.shell.busy,
    over: (_, p) => { const all = where(); return all === null ? null : meets(all.side, p) ? "side" : refuse && p.y > all.gone.y - 0.72 * all.gone.h ? "gone" : null; },
    lifts: (id) => { const { x, y } = (laid[who.indexOf(id)] ?? laid[0] as (typeof laid)[number]).thing; return { x: x * k + box.offset.x, y: (y + 14) * k + box.offset.y }; },
    held: (goal) => where()?.[goal] ?? null,
    put: (id, goal) => { const key = goal === "side" ? `yes:${id}` : "nobody"; took.current = key; send({ kind: "act", key: key as ActionKey }); },
  });
  const now = carried !== null && who.includes(carried.id) ? carried.id : null, looked = now ?? (near !== null && who.includes(near) ? near : null), nods = useNod(looked !== null), goal = now === null ? null : (carried?.goal ?? null);
  useEffect(() => {
    if (looked === null) return;
    if (goal !== "gone") point.at({ maybe: { is: "person", id: looked } });
    return () => point.leave();
  }, [looked, goal]);
  // One rib glows a little and says where they can go, without a word; more for whoever is pointed at, and all her side for whoever is held to it (asked for so, 2026-12-23).
  const lit = goal === "side" ? 1 : goal === "gone" ? 0 : looked === null ? 0.34 : 0.62, there = useThere();
  useEffect(() => { const on = onHer(); if (on !== null) void her()?.tell({ gapes: 0, lamps: [{ x: on.ribs.x, on: lit }, { x: on.racks.x, on: goal === "side" ? 1 : 0 }] }); }, [lit, there]);
  useEffect(() => () => { void her()?.tell({ gapes: 0, lamps: [] }); }, []);
  const leaves = (id: string): { readonly to: Spot | null } | null => (took.current === null ? null : { to: took.current === `yes:${id}` ? (where()?.side ?? null) : null });
  // Where nobody comes the hand that has them goes down behind her, and before that it leans over to that rib, once (asked for so, 2026-12-23).
  const moved = (id: string, t: Sized): Sized => (goal === "gone" && id === now ? { ...t, y: t.y + h * 0.1 } : nods ? { ...t, x: t.x + Math.max(-16, Math.min(16, w * 0.6 - t.x)), y: t.y + 9 } : t);
  const things = who.map((id, i): InHand => ({ id, thing: moved(id, laid[i]!.thing), arm: i, whole: null, palm: true, find: null, looks: <Figure id={id} w="100%" h="100%" /> }));
  return (
    <Page {...props} at="aboard" stand={standsOf(box)} rest={h * 0.42} without="touch">
      <Hands things={things} arms={who.length} box={box} root={root} near={who.length > 1 && looked !== null ? looked : null} lifted={goal === "gone" ? null : now} at={at} leaves={leaves} />
      <div ref={root} className="hf-hold hf-asks" data-n={who.length} {...(now === null ? {} : { "data-lifted": "" })} {...(now !== null && carried?.by === "pull" ? { "data-pulled": "" } : {})} {...pressed} onClickCapture={(e) => { pressed.onClickCapture(e); const key = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-action-key]")?.dataset["actionKey"] : undefined; if (key !== undefined) took.current = key; }}>
        {who.map((id, i) => {
          const { thing: t, words } = laid[i]!, { gives, asks } = linesOf(id), held = now === id;
          return (
            <button key={id} type="button" className="hf-one" data-control={`lift-${id}`} data-solid="" {...(held ? { "data-up": "" } : now !== null ? { "data-off": "" } : {})} {...thing(id)} onPointerEnter={(e) => { if (e.pointerType !== "touch") nears(id); }} onPointerLeave={() => nears(null)} onFocus={(e) => { if (e.target.matches(":focus-visible")) nears(id); }} onBlur={() => nears(null)} onDragStart={(e) => e.preventDefault()}>
              <span className="hf-hold-find" data-find={id} data-card={`q${id}`} style={{ left: t.x - t.w / 2, top: t.y - t.h / 2, width: t.w, height: t.h }} />
              <span className="hf-one-says" style={words}>
                <b>{nameOf(id)}</b>
                <small>{wasOf(id)}</small>
                <span className="hf-does"><i>{ABOARD.does}</i><span><Said text={gives} /></span></span>
                <span className="hf-costs"><i>{ABOARD.costs}</i><span><Said text={asks ?? ABOARD.nothing} /></span></span>
              </span>
            </button>
          );
        })}
        <Places all={refuse ? GOALS : GOALS.slice(0, 1)} where={where} box={box} lifted={now !== null} goal={goal} shows={(g) => (g === "side" ? looked !== null && goal !== "gone" : now !== null)} says={{ side: looked === null ? null : nameOf(looked), gone: null }}>
          {(g) => <span {...place(g)}>{(g === "side" ? who : [""]).map((id) => <ActionButton key={id} actionKey={g === "side" ? `yes:${id}` : "nobody"} className="hf-put" control={g === "side" ? "yes" : "sinks"} tip={null} attrs={now !== null && (g === "gone" || id === now) ? { "data-on": "" } : {}}>{null}</ActionButton>)}</span>}
        </Places>
        <div className="hf-nobody" {...(goal === "gone" ? { "data-hot": "" } : {})}>
          {refuse && <Choice k="nobody" className="hf-word" control="nobody">{ABOARD.nobody.act}</Choice>}
          <p>{ABOARD.under(from, who.length, refuse)}</p>
        </div>
      </div>
    </Page>
  );
}
