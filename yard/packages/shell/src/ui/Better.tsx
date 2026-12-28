// Which card got better. The page that a card is made better on closes with the press, and two games' players could not say which
// card it had been (a player of Make Them Work! and one of Last Train, 2026-12-28). So the card stands in the middle of the page
// for a moment as it was, turns over, is the new one with its new words marked, and goes to the deck.
//
// Nobody waits for it: it takes no press, the page under it is live from its first frame, and the next press or key sends it off.
// With motion off, or a game's speed at instant, the new card stands there and is gone. A step taken back shows none, nor does a
// fight's: there the deck is not what one looks at. A game with a film of its own says so (`GameClient.better`).

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDesignBox, useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { CORNER_CONTROL } from "../app/corner.ts";
import type { CardFace, Committed, GameClient, GameShape, ModelOf, Size } from "../game.ts";
import { byNumber, drawnAs } from "../kept/tale.ts";
import { lookOf, tierOf } from "../kept/run-look.ts";
import { levelOf } from "../stage/level.ts";
import { Many } from "./CardLine.tsx";
import { LISTED, LISTED_WORDS } from "./CardList.tsx";
import { Card } from "./card/Card.tsx";

/** A card that got better: as it was, as it is, and how many just like it did. */
export type Better = { readonly was: CardFace; readonly now: CardFace; readonly n: number };

/** The cards of the deck that a step outside a fight made better, equal ones once. */
export function betterOf<G extends GameShape>(game: Pick<GameClient<G>, "better" | "sort" | "wiki" | "upgradesOf" | "kept">, step: Pick<Committed<G>, "before" | "after" | "ended">, model: () => ModelOf<G>): readonly Better[] {
  if (game.better === "own" || step.ended !== null) return [];
  const a = lookOf(game, step.before), b = lookOf(game, step.after);
  if (a === null || b === null || a.fight !== undefined || b.fight !== undefined) return [];
  const had = new Map(byNumber(a.deck)), has = byNumber(b.deck), all = new Map<string, Better>();
  for (const [n, now] of has) {
    // A card with no number of its own that was made better is another one now: it stands for one of its kind that went.
    const from = now.uid !== undefined ? n : had.has(n) ? n : [...had].find(([m, c]) => c.uid === undefined && !has.has(m) && c.card === now.card && tierOf(c) < tierOf(now))?.[0], was = from === undefined ? undefined : had.get(from);
    if (from === undefined || was === undefined || was.card !== now.card || tierOf(now) <= tierOf(was)) continue;
    had.delete(from);
    const key = `${now.card} ${tierOf(was)} ${tierOf(now)}`, same = all.get(key);
    if (same !== undefined) all.set(key, { ...same, n: same.n + 1 });
    else {
      const [old, better] = [drawnAs(game, was, step.before, model), drawnAs(game, now, step.after, model)];
      // None may pass for a card of the page beneath, whose numbers begin at 0.
      const uid = -1 - all.size;
      if (old !== null && better !== null) all.set(key, { n: 1, was: { ...old, uid }, now: { ...better, uid, was: { text: old.text, cost: old.cost, ...better.was } } });
    }
  }
  return [...all.values()];
}

/** How many stand there at once, and what lies between two, design px. */
const MOST = 5, GAP = 14;
/** In ms at Normal: how long the old card stands, how long half its turn takes, when the new one goes, how long it goes, and how long it takes to give way to a press. */
const MS = { stands: 330, turns: 120, leaves: 1500, goes: 260, givesWay: 110 } as const;

/** What stands there now, over the page and under a panel; nothing else is ever drawn. */
export function BetterLayer() {
  const store = useStore(), snap = useSnap(), step = snap.shell.back === true ? null : store.lastStep();
  // What was done before this page stood is not shown on it.
  const [over, setOver] = useState<object | null>(() => store.lastStep());
  const ids = useRef(0), box = useDesignBox();
  const { id, cards } = useMemo(() => ({ id: ++ids.current, cards: step === null || step === over ? [] : betterOf(store.game, step, () => store.getSnapshot().model) }), [step]);
  return step === null || step === over || cards.length === 0 || box === null ? null : <Turning key={id} box={box.size} cards={cards} onOver={() => setOver(step)} />;
}

function Turning({ box, cards, onOver }: { readonly box: Size; readonly cards: readonly Better[]; readonly onOver: () => void }) {
  const { settings } = useSnap().shell, still = levelOf(settings.motion) === "off" || settings.speed === "instant", pace = settings.speed === "fast" ? 0.7 : 1;
  const phone = useForm() === "phone", at = useRef<HTMLDivElement>(null), [tall, setTall] = useState<number>(LISTED.tall);
  const shown = cards.slice(0, MOST), more = cards.length - shown.length;
  const w = Math.max(80, Math.min(phone ? 190 : LISTED.large.most, Math.floor((box.h * 0.72) / tall), Math.floor((box.w * 0.9 - GAP * (shown.length - 1)) / shown.length)));
  useLayoutEffect(() => {
    const el = at.current;
    if (el === null) return;
    // All of it is timed by the page's own movements, which stand while the page turns, or lies under a menu, and go on then. Seen as
    // this was built: by the browser's time it was over before the page that came had been drawn.
    const each = (of: string, frames: Keyframe[], o: KeyframeAnimationOptions): readonly Animation[] => [...el.querySelectorAll<HTMLElement>(of)].map((x) => x.animate(frames, { fill: "both", ...o }));
    let on = true, going = false;
    const leave = (ms: number, frames: Keyframe[]): void => {
      if (going) return;
      going = true;
      if (still) onOver();
      else void each("[data-better-card]", frames, { duration: ms, easing: "ease-in" })[0]?.finished.then(() => on && onOver(), () => {});
    };
    if (!still) {
      each('[data-better="was"]', [{ transform: "none" }, { transform: "scaleX(0)" }], { delay: MS.stands * pace, duration: MS.turns * pace, easing: "ease-in" });
      each('[data-better="now"]', [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { delay: (MS.stands + MS.turns) * pace, duration: MS.turns * pace, easing: "ease-out" });
    }
    const stands = el.animate([{ opacity: 1 }, { opacity: 1 }], MS.leaves * pace);
    // To the deck's sign where the page has one, else out where they stand.
    void stands.finished.then(() => {
      if (!on) return;
      const deck = el.closest('[data-region="app"]')?.querySelector(`[data-control="${CORNER_CONTROL.deck}"]`)?.getBoundingClientRect(), from = el.getBoundingClientRect(), by = from.width / Math.max(1, el.offsetWidth);
      const to = deck === undefined || deck.width === 0 ? "scale(.94)" : `translate(${(deck.x + deck.width / 2 - from.x - from.width / 2) / by}px, ${(deck.y + deck.height / 2 - from.y - from.height / 2) / by}px) scale(.08)`;
      leave(MS.goes * pace, [{ opacity: 1, transform: "none" }, { opacity: deck === undefined ? 0 : 0.4, transform: to }]);
    }, () => {});
    const press = (e: Event): void => void (!(e instanceof KeyboardEvent && e.repeat) && leave(MS.givesWay, [{ opacity: 1 }, { opacity: 0 }]));
    for (const by of ["pointerdown", "keydown"] as const) window.addEventListener(by, press, true);
    return () => {
      on = false;
      stands.cancel();
      for (const by of ["pointerdown", "keydown"] as const) window.removeEventListener(by, press, true);
    };
  }, []);
  const face = (f: CardFace, is: "was" | "now") => {
    // Grown whole from the size it is read at in a list, as the large one beside a list is.
    const by = Math.max(1, w / LISTED.listed.least), cw = Math.round(w / by), ch = Math.round((w * tall) / by);
    return (
      <span data-better={is} style={{ position: "absolute", inset: 0 }}>
        <span style={{ display: "block", width: cw, height: ch, transformOrigin: "0 0", transform: `scale(${w / cw})` }}>
          <Card face={f} w={cw} h={ch} zone="better" read textLeast={LISTED_WORDS} wordsFirst onCut={() => setTall((now) => (now === tall && tall < 1.9 ? tall + 0.15 : now))} />
        </span>
      </span>
    );
  };
  return (
    <div aria-hidden="true" data-region="better" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      <div ref={at} style={{ display: "flex", alignItems: "center", gap: GAP, viewTransitionName: "yard-better" }}>
        {shown.map((c) => (
          <span key={c.now.uid} data-better-card="" style={{ position: "relative", flex: "none", width: w, height: Math.round(w * tall) }}>
            {!still && face(c.was, "was")}
            {face(c.now, "now")}
            {c.n > 1 && <span className="display" style={{ position: "absolute", right: 6, bottom: -12, padding: "0 8px", borderRadius: 8, background: "var(--ground)", color: "var(--ink)" }}><Many n={c.n} /></span>}
          </span>
        ))}
        {more > 0 && <span className="display" style={{ padding: "2px 10px", borderRadius: 8, background: "var(--ground)", color: "var(--ink)" }}>+{more}</span>}
      </div>
    </div>
  );
}
