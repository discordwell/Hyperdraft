// The fight's stage: the painted ground and every figure on one canvas, driven by the replay's cues. Who does what is
// company.ts; how it is painted is paint.ts, or flat.ts where the browser has no WebGL.

import { useLayoutEffect, useRef, useState } from "react";
import type { StageProbe, StageProps, Theatre as ShellTheatre } from "../../../../packages/shell/src/game.ts";
import { askFor, awaited, quiet as pageQuiet, stillOf } from "../../../../packages/shell/src/art/coming.ts";
import { hasSmall } from "../../../../packages/shell/src/art/small.ts";
import { unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import { StageClock } from "../../../../packages/shell/src/stage/driver.ts";
import { frameEnd } from "../../../../packages/shell/src/stage/frame-end.ts";
import { graphicsOf } from "../../../../packages/shell/src/stage/graphics.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { SHARP } from "../../../../packages/shell/src/stage/resolution.ts";
import { fieldOf } from "../book/Leaf.tsx";
import { BORDER, LEAF, sidesOf } from "../book/on.ts";
import { GROUNDS } from "../book/pictures.ts";
import { MOVES, ahead, stays } from "./ahead.ts";
import { imageOf } from "./fetched.ts";
import { JARS } from "./bestiary.ts";
import { ALL, aimed, alone, castNow, climbs, did, dry, fell, laid, lying, meant, named, spoken, wakes, would } from "./castnow.ts";
import { STAND, meantAfter } from "./meant.ts";
import { dirOf } from "./alone.ts";
import { CAST, Company, emptyOf } from "./company.ts";
import { dyeOf } from "./dye.ts";
import { flatPainter } from "./flat.ts";
import { goesWith } from "./hung.ts";
import { keepsUp } from "./keeps.ts";
import { numbersIn } from "./numbers.ts";
import type { Ground, Painter } from "./paint.ts";
import { PICTURES } from "./pictures.ts";
import { began } from "../table.tsx";
import { quiet } from "./quiet.ts";
import { floorOf, wordAt } from "./told.ts";
import { cold, warm } from "./warm.ts";

/** The most pixels one frame is painted in, and the most for one design px: past it nothing in the pictures is finer. */
const PIXELS_MOST = 3_200_000, PER_MOST = 2;
/** Between two pictures of a stage where everybody only breathes. */
const IDLE_MS = 32;
/** The table is shown after so long whatever has not come yet, ms. */
const LAID_MS = 2500;

/** The plate laid over the page: its path under the figures' feet, its foot past the page's. */
export function groundAt(pic: string, w: number, feet: number): Ground {
  const def = PICTURES[pic] ?? { w: 1536, h: 1024 };
  const high = (w * def.h) / def.w;
  return { pic, x: 0, y: feet - high * 0.83, w, h: high, top: w < 1000 ? BORDER * 0.42 : LEAF.top + BORDER, sides: sidesOf(w) };
}

const RULED = 34 + BORDER;

function Stage(props: StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const canvas = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(unavailable);
  const update = useRef<() => void>(() => undefined), placed = useRef<StageProps>(null);
  useLayoutEffect(() => {
    if (over.current === null) return;
    const numbers = numbersIn(over.current);
    const { clock, replay } = latest.current;
    let paint: Painter, surface: HTMLCanvasElement;
    try {
      if (flat) paint = flatPainter((surface = canvas.current!), () => end.ask());
      else {
        const w = warm();
        ({ paint, canvas: surface } = w);
        w.again = () => end.ask();
        room.current!.append(surface);
      }
    } catch (error) {
      console.warn("The stage is painted without WebGL", error);
      setFlat(true);
      return;
    }
    const time = new StageClock(clock, replay), company = new Company();
    const keeps = keepsUp((pic) => paint.has(pic));
    const came = clock.now(), ground = GROUNDS[latest.current.scene.backdrop ?? ""];
    let active = true, stood = Promise.resolve(), failed = false, renders = 0, drawn = -1000, facts: StageProbe | undefined, ids = "", told = Number.NEGATIVE_INFINITY;
    const tell = (now: number): void => {
      const here = company.present(now), key = here.join("|");
      if (key === ids) return;
      ids = key;
      told = clock.now();
      latest.current.onPresent(here);
    };
    // What belongs to one that goes to another place goes along with it: each picture says how far it has still to go, and once more that nobody has.
    let carried = false;
    const carry = (away: ReturnType<Company["away"]>): void => {
      if (away.size > 0 || carried) latest.current.onAway?.(away);
      carried = away.size > 0;
    };
    const draw = (): void => {
      end.drew();
      const p = latest.current, now = time.now();
      const { w, h } = p.scene.rect, head = p.scene.rect.y;
      company.still = levelOf(p.motion()) === "off";
      const dpr = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
      const per = SHARP * Math.min(PER_MOST, dpr * p.scale, Math.sqrt(PIXELS_MOST / (w * (h + head))));
      const feet = floorOf(p.scene.figures) ?? h * 0.8;
      // The leaf's first ruled line, as book/Leaf.tsx lays it.
      paint.size(w, h + head, per, head, feet + RULED);
      company.awaits(paint.has, now);
      if (!laid.get() && ((company.painted(paint.has) && (ground === undefined || stillOf(ground, 0) !== null || hasSmall(ground) || imageOf(ground).complete)) || clock.now() - came > LAID_MS)) laid.set(true);
      const moving = company.moving(now);
      company.would = would.get() ?? 0;
      company.wakes = wakes.get();
      const on = groundAt(p.scene.backdrop, w, feet);
      company.top = on.top;
      const seen = company.at(p.frozen && p.holding?.() !== true && !moving && replay.progress() === null ? 0 : now);
      const { at, over: pointed } = aimed.get(), here = keeps(seen.looks), looks = at.length === 0 ? here : here.map((l) => (at.includes(l.who) ? { ...l, aim: l.who === pointed || pointed === ALL ? 2 as const : 1 as const } : l));
      paint.draw(head === 0 ? { ...seen, looks } : { ...seen, looks, shove: { ...seen.shove, y: seen.shove.y + head } }, on, seen.t);
      goesWith(seen.looks, p.scene.figures);
      numbers.show(seen.numbers, now, company.still);
      // The page goes with the table under it.
      const page = document.querySelector<HTMLElement>('[data-region="fight"]'), { x, y } = seen.shove;
      if (page !== null) page.style.translate = Math.abs(x) + Math.abs(y) < 0.05 ? "" : `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      if (over.current !== null) over.current.style.translate = page?.style.translate ?? "";
      drawn = clock.now();
      facts = {
        t: now, acting: company.acting() === null ? null : [company.acting()!], moving, renders: ++renders,
        figures: seen.looks.filter((l) => p.scene.figures.some((f) => f.id === l.who)).map((l) => {
          const def = PICTURES[l.pic], high = (def?.tall ?? 1) * l.tall, wide = def === undefined ? high : (high * def.w) / def.h;
          return { id: l.who, pose: l.pic, x: l.x, y: l.y, place: l.x, skew: l.s.lean, rotation: l.s.rot, rise: l.s.y * l.tall, flash: l.flash > 0, alpha: 1, box: { x: l.x - wide / 2, y: l.y - high, w: wide, h: high } };
        }),
      } as unknown as StageProbe;
      carry(company.away(now));
      tell(now);
    };
    const safely = (): void => {
      if (!active) return;
      try { draw(); } catch (error) {
        active = false;
        failed = true;
        console.warn("The stage is painted without WebGL", error);
        setFlat(true);
      }
    };
    const end = frameEnd(safely);
    const graphics = flat ? null : graphicsOf(surface, clock, safely);
    replay.setReach(() => 0);
    replay.setGoing((who, how) => company.going(who, how === "flee"));
    replay.setPlaced(() => {
      const now = time.now();
      tell(now);
      return company.placed(now) && (levelOf(latest.current.motion()) === "off" || clock.now() - told >= 260);
    });
    // Only when a number is put: it reads the page.
    company.signs = () => {
      const box = over.current?.getBoundingClientRect(), by = (box?.width ?? 0) / latest.current.scene.rect.w;
      if (box === undefined || by === 0) return [];
      return [...document.querySelectorAll('[data-region="fight"] [data-intent-of]')].map((e) => {
        const r = e.getBoundingClientRect();
        return { x: (r.x + r.width / 2 - box.x) / by, y: (r.y + r.height / 2 - box.y) / by, w: r.width / by, h: r.height / by };
      });
    };
    lying.is = () => company.lie;
    let landed = Number.NEGATIVE_INFINITY;
    const unsubscribe = replay.subscribe((d) => {
      // Said too where the player has gone on before it played: it holds nothing up.
      if (d.beats.some((b) => b.beat === "card" && b.to === "hand")) quiet.falls(false);
      for (const b of d.beats) if (b.beat === "own" && b.move.startsWith("did:")) {
        const [, ev, words] = /^did:([^:]*):(.*)$/s.exec(b.move)!;
        did.tell(b.who, ev!, b.n, words!, d.replay, clock.now());
      }
      if (d.snap) company.snap();
      else if (d.beats.length > 0) {
        const { t, dur } = time.of(d);
        for (const b of d.beats) {
          company.beat(b, t, dur);
          if (b.beat === "own" && b.move.startsWith("says:")) spoken.say({ who: b.who, words: b.move.slice(5) }, clock.now());
          if (b.beat === "own" && (b.move === "hardens" || b.move === "dulls")) dry.set(true);
          meant.set(meantAfter(meant.get(), b, t - landed < 24));
          if (b.beat === "hit") landed = t;
          if (b.beat === "hit" && b.who === CAST) castNow.loses(b.amount);
        }
        alone.set(company.won);
        fell.set(company.lie);
      }
      end.ask();
    });
    const unaimed = aimed.subscribe(() => end.ask()), unshown = would.subscribe(() => end.ask()), slept = wakes.subscribe(() => end.ask());
    update.current = () => {
      const p = (placed.current = latest.current);
      company.still = levelOf(p.motion()) === "off";
      company.gilt = fieldOf(p.scene.backdrop) === "gold";
      paint.dye(dyeOf(wordAt(p.scene.figures.find((f) => f.id === "player")?.mood?.["wears"])));
      const on = groundAt(p.scene.backdrop, p.scene.rect.w, 0);
      company.sides = on.sides;
      const playing = replay.progress() !== null;
      const back = (p.jump ?? null) !== null;
      company.place(p.scene, time.now(), playing, back);
      if (back) { did.put([]); spoken.say(null); }
      if (!company.won) alone.set(false);
      if (!company.lie) fell.set(false);
      if (!playing) { castNow.loses(null); castNow.is(undefined); dry.set(false); climbs.set(null); meant.set(STAND); named.set(null); }
      if (p.frozen && !playing && p.holding?.() !== true) company.snap();
      // Whoever the fight begins with is fetched before the step has brought them on, how they wait before how they strike.
      const arts = [...new Set([...p.scene.figures.map((f) => f.art), ...began(wordAt(p.scene.figures.find((f) => f.id === "player")?.mood?.["fight"]).split(":")[2] ?? "").map((e) => `enemy/${e.enemy}`)])];
      // Perkin Loy is out of a shell and in the next within a second.
      const loy = p.scene.figures.find((f) => f.art.startsWith("enemy/loy_")), coming = loy === undefined ? [] : ["loy_open", "loy", wordAt(loy.mood?.["comes"])].filter((x) => x !== "");
      // So is the Dowager, and what she leaves stands there.
      const climbing = arts.flatMap((art) => { const foe = art.slice(6), left = emptyOf(foe); return left === null ? [] : [left, foe.replace(/\d$/, (n) => `${Number(n) + 1}`)]; });
      const dirs = new Set([...arts.map((art) => (art === "hero" ? "hero" : dirOf(art.slice(6)))), ...[...coming, ...climbing].map(dirOf)]);
      const theirs = [...dirs].flatMap((d) => { const dir = `${d}/`; return Object.keys(PICTURES).filter((pic) => pic.startsWith(dir)); }), stands = (pic: string): boolean => /\/(idle|rest)$/.test(pic);
      // As they stand first, and then her cards, before how anybody strikes: on a slow line forty at once left the leaf empty for half a minute (2026-12-23).
      for (const pic of theirs.filter(stands)) paint.want(pic);
      // A page that comes is put in and laid out in one piece; its first picture waits for the frame (2026-12-23).
      if (facts !== undefined || clock.frozen()) safely();
      const here = askFor("the stage"), moves = theirs.filter((pic) => !stands(pic));
      stood = (async () => {
        await paint.ready();
        here();
        // One pose after another, and none while the page waits for a picture: all of hers at once, 1.9 MB, held the hand's back for five seconds (a first visit at 300 KB a second, 2026-12-24).
        const first = moves.filter((pic) => (MOVES as readonly string[]).includes(pic)), hers = moves.filter((pic) => pic.startsWith("hero/") && !first.includes(pic));
        for (const pic of [...first, ...moves.filter((m) => !m.startsWith("hero/")), ...hers, "cast/stand", "cast/front", "cast/fallen", ...JARS]) {
          if (awaited().length > 0) await pageQuiet();
          if (!active) return;
          paint.want(pic);
          await paint.ready();
        }
      })();
    };
    update.current();
    // Another act's beasts, once the page has what it needs itself.
    void stood.then(() => active && ahead(Number(wordAt(latest.current.scene.figures.find((f) => f.id === "player")?.mood?.["fight"]).split(":")[0]) || 1));
    latest.current.onApi({ ready: () => stood, probe: () => { end.settle(); if (facts === undefined) safely(); return facts!; }, draw: safely });
    clock.loop(() => {
      if (!active) return false;
      if (graphics?.gone() === true) { failed = true; setFlat(true); return false; }
      const p = latest.current;
      spoken.heard(clock.now());
      did.seen(clock.now());
      quiet.plays(replay.progress() !== null);
      if (replay.progress() !== null) { castNow.is(company.castIs(time.now())); climbs.set(company.climbs(time.now())); named.set(company.names(time.now())); }
      if (facts === undefined || company.moving(time.now()) || facts.moving || (!p.frozen && !company.still && clock.now() - drawn >= IDLE_MS)) end.ask();
      return active;
    });
    if (typeof window !== "undefined" && new URLSearchParams(location.search).has("hooks")) (window as unknown as { __moultStage?: unknown }).__moultStage = { work: () => paint.work(), told: () => company.told(), now: () => time.now() };
    return () => {
      active = false;
      alone.set(false);
      fell.set(false);
      laid.set(false);
      spoken.say(null);
      did.put([]);
      graphics?.stop();
      lying.is = () => false;
      unsubscribe();
      unaimed();
      unshown();
      slept();
      dry.set(false);
      meant.set(STAND);
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      update.current = () => undefined;
      if (flat) return paint.destroy();
      if (failed) return cold();
      warm().again = () => undefined;
      surface.remove();
      paint.keeps(stays);
    };
  }, [flat]);
  useLayoutEffect(() => { if (placed.current !== props) update.current(); }, [props.scene, props.scale, props.form]);
  const { rect } = props.scene;
  return (
    <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: 0, width: rect.w, height: rect.h + rect.y, overflow: "hidden" }}>
      {flat ? <canvas ref={canvas} data-stage="flat" style={{ display: "block", width: "100%", height: "100%" }} /> : <div ref={room} style={{ display: "contents" }} />}
      <div ref={over} style={{ position: "absolute", inset: `${rect.y}px 0 0`, pointerEvents: "none" }} />
    </div>
  );
}

export const Theatre: ShellTheatre = Stage;
