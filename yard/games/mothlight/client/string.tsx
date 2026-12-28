// The slack line of lights over every page of a run, in the place of a bar: each relic a lamp of its own shape with its
// words when pointed at, and Pip's lantern at the lowest point as bright as it is strong. On the quay at its end lie the
// deck, the chart, the book of rules and the burner whose wick is turned for the settings (`Quay`, a layer of its own).
// It hangs still. It stirs as a page
// comes and as a heavy blow lands, a relic that goes off flares, and Pip's lantern swings as it is lit or goes out. What
// is spent lies in the boat under it (boat.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { DeckButton, MapButton } from "../../../packages/shell/src/ui/Corner.tsx";
import { DealInBar } from "../../../packages/shell/src/ui/Deals.tsx";
import { RulesButton, SettingsButton } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { HEARD, SoundButton } from "../../../packages/shell/src/ui/Sound.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { MothObs } from "./engine.tsx";
import { useLanternSaid } from "./lantern.tsx";
import type { Flares, Gust, Hook, Line } from "./line.ts";
import { LAMP_H, QUAY, STIR_MS, drawnAt, hooksOf, lineOf, stirred } from "./line.ts";
import { paceOf } from "./pace.ts";
import { listed } from "./phone/words.tsx";
import { POST, ROPE, THREAD, aboardUrl, installStringCss, lanternUrl, quaySvg, shineOf } from "./skin/string.ts";
import { useLanded } from "./sums.ts";
import { topOf } from "./table.tsx";

installStringCss();

type Relic = MothObs["run"]["relics"][number];

/** What comes as a page does: a breath of wind. */
const BREATH = 0.45;

/** How far apart the places are that a swinging lamp is told, in ms. */
const SWUNG_MS = 40;

/** The rope between its ends with what hangs at `loads` on it, `at` px down from where it hangs in a calm at each point. */
function ropeOf(line: Line, loads: readonly number[], at: (along: number) => number = () => 0): string {
  const { from, to, lamp } = line, n = 40, wide = to.x - from.x;
  const xs = [...Array.from({ length: n + 1 }, (_, i) => from.x + (wide * i) / n), ...loads.flatMap((x) => [x - lamp * 0.6, x, x + lamp * 0.6])].sort((a, b) => a - b);
  return `M${xs.map((x) => `${x.toFixed(1)} ${(drawnAt(line, x, loads) + at((x - from.x) / wide)).toFixed(2)}`).join("L")}`;
}

/** Stirs the line and all that hangs on it: once as it comes, and at every gust after. */
function useStirs(line: Line, loads: readonly number[], gust: Gust | null, pace: number) {
  const { clock } = useStore(), host = useRef<HTMLDivElement>(null), run = useRef(0), swings = useRef<Animation[]>([]), seen = useRef(gust?.n ?? 0), now = useRef({ line, loads });
  now.current = { line, loads };
  const stir = (hard: number): void => {
    const mine = ++run.current, began = clock.now();
    // The lamps are swung by the browser: a style written into the page at every frame has the styles of all of it worked out again.
    for (const a of swings.current) a.cancel();
    swings.current = [...(host.current?.querySelectorAll<HTMLElement>("[data-hangs]") ?? [])].flatMap((lamp, i) => {
      if (typeof lamp.animate !== "function") return [];
      const { from, to } = now.current.line, along = (Number(lamp.dataset["hangs"]) - from.x) / (to.x - from.x), n = Math.ceil(STIR_MS / SWUNG_MS);
      return [lamp.animate(Array.from({ length: n + 1 }, (_, k): Keyframe => { const s = stirred(along, (STIR_MS * k) / n, hard, i); return { translate: `0 ${s.y.toFixed(2)}px`, rotate: `${s.turn.toFixed(2)}deg` }; }), { duration: STIR_MS })];
    });
    const draw = (): boolean => {
      const el = host.current, { line: l, loads: on } = now.current, ms = clock.now() - began;
      if (el === null || mine !== run.current) return false;
      const over = ms >= STIR_MS;
      for (const path of el.querySelectorAll(".string-rope path")) path.setAttribute("d", ropeOf(l, on, over ? undefined : (along) => stirred(along, ms, hard).y));
      return !over;
    };
    clock.loop(draw);
  };
  useEffect(() => { if (pace > 0) stir(BREATH); return () => { run.current++; for (const a of swings.current) a.cancel(); }; }, []);
  useEffect(() => {
    const n = gust?.n ?? 0, came = n > seen.current;
    seen.current = n;
    if (came && pace > 0) stir(gust!.hard);
  }, [gust?.n]);
  return host;
}

/** Plays a lamp's flare each time `n` goes up. */
function useFlares(n: number, pace: number) {
  const el = useRef<HTMLSpanElement>(null), was = useRef(n);
  useEffect(() => {
    const more = n > was.current, [flare, picture, says] = [el.current?.querySelector(".lamp-flare"), el.current?.querySelector(".lamp-picture"), el.current?.querySelector(".lamp-says")];
    was.current = n;
    if (!more || pace === 0 || typeof flare?.animate !== "function" || picture == null) return;
    const all = [
      ...(says == null ? [] : [says.animate([{ opacity: 0, scale: 0.4, translate: "-50% -14px" }, { opacity: 1, scale: 1.35, translate: "-50% 0", offset: 0.14, easing: "ease-out" }, { opacity: 1, scale: 1, translate: "-50% 0", offset: 0.3 }, { opacity: 1, scale: 1, translate: "-50% 0", offset: 0.78 }, { opacity: 0, scale: 0.9, translate: "-50% 4px" }], { duration: 1100 * pace })]),
      flare.animate([{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, offset: 0.16, easing: "ease-out" }, { opacity: 0.75, scale: 0.8, offset: 0.4 }, { opacity: 0, scale: 0.9 }], { duration: 900 * pace }),
      picture.animate([{ scale: 1, rotate: "0deg", filter: "brightness(1)" }, { scale: 1.42, rotate: "-9deg", filter: "brightness(1.5)", offset: 0.16, easing: "ease-out" }, { scale: 1.16, rotate: "7deg", filter: "brightness(1.2)", offset: 0.42 }, { scale: 1, rotate: "-3deg", filter: "brightness(1)", offset: 0.7 }, { scale: 1, rotate: "0deg", filter: "brightness(1)" }], { duration: 1000 * pace }),
    ];
    return () => { for (const a of all) a.cancel(); };
  }, [n]);
  return el;
}

type Lamp = { readonly relic: Relic; readonly at: Hook; readonly size: number; readonly flares: number; /** It is on its way here. */ readonly comes: boolean; readonly pace: number };

/** What a relic does to a card as it does it, said under its lamp for a moment. */
const DOES: Readonly<Record<string, string>> = { moth_candle: "×2" };

const Hung = ({ relic, size, thread }: { readonly relic: Relic; readonly size: number; readonly thread: number }) => (
  <>
    <i className="lamp-light" />
    <i className="lamp-flare" />
    <svg width={size} height={size} aria-hidden="true"><path d={`M${size * 0.2} ${thread + size * 0.5}L${size / 2} ${thread}V${-size * 0.03}V${thread}L${size * 0.8} ${thread + size * 0.5}`} fill="none" stroke={THREAD} strokeWidth={size > 30 ? 1.6 : 1.1} /></svg>
    <span className="lamp-picture" style={{ left: 0, top: thread + size * (LAMP_H - 1), width: size, height: size }}><Art artKey={`relic/${relic.relic}`} w={size} h={size} fit="contain" /></span>
    {DOES[relic.relic] !== undefined && <b className="lamp-says" aria-hidden="true" style={{ top: thread + size * LAMP_H - 4 }}>{DOES[relic.relic]}</b>}
  </>
);

const lampStyle = ({ at, size }: Lamp) => ({ left: at.x - size / 2, top: at.y, width: size, height: size * LAMP_H + at.thread });

/** A relic on its thread, a light behind it. */
function Lamp(props: Lamp) {
  const { relic, at, comes } = props, el = useFlares(props.flares, props.pace);
  const tip = useTip({ title: relic.name, line: relic.text }, { page: `r:${relic.relic}` });
  return <span ref={el} {...tip} role="img" aria-label={relic.name} className="held-relic string-lamp" data-hangs={at.x} data-held={`relic/${relic.relic}`} data-comes={comes ? "" : undefined} style={lampStyle(props)}><Hung relic={relic} size={props.size} thread={at.thread} /></span>;
}

/** The same under a thumb: one press on any of them lists them all (`Relics`). */
function SmallLamp(props: Lamp & { readonly from: number }) {
  const { relic, at, comes } = props, el = useFlares(props.flares, props.pace), { left, ...rest } = lampStyle(props);
  return <span ref={el} className="held-relic string-lamp" data-hangs={at.x} data-held={`relic/${relic.relic}`} data-comes={comes ? "" : undefined} style={{ ...rest, left: left - props.from }}><Hung relic={relic} size={props.size} thread={at.thread} /></span>;
}

function Relics({ o, line, hooks, next, flares, pace, phone }: { readonly o: MothObs; readonly line: Line; readonly hooks: readonly Hook[]; readonly next: Hook; readonly flares: Flares; readonly pace: number; readonly phone: boolean }) {
  const held = o.run.relics, come = useLanded("relics", held.length);
  const tip = useTip(listed(held.length === 1 ? "Your relic" : `Your ${held.length} relics`, "", held.map((r) => ({ art: `relic/${r.relic}`, name: r.name, line: r.text }))));
  const lamps = held.map((relic, i) => ({ relic, at: hooks[i]!, size: line.lamp, flares: flares[relic.relic] ?? 0, comes: i >= come, pace }));
  // What is on its way comes to where its picture will hang, not to the bulb that marks the place.
  const bulb = <><i className="string-bulb" aria-hidden="true" style={{ left: next.x - line.lamp / 2, top: next.y, width: line.lamp, height: line.lamp }} /><i data-hook="next" aria-hidden="true" style={{ position: "absolute", left: next.x - line.lamp / 2, top: next.y + next.thread + line.lamp * (LAMP_H - 1), width: line.lamp, height: line.lamp }} /></>;
  if (held.length === 0) return bulb;
  if (!phone) return <>{bulb}<span data-region="relics" className="string-row">{lamps.map((l) => <Lamp key={l.relic.relic} {...l} />)}</span></>;
  // The press is a thumb's, however few hang there.
  const xs = hooks.map((h) => h.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, wide = Math.max(line.press, Math.max(...xs) - Math.min(...xs) + line.lamp + 8), over = Math.round(mid - wide / 2);
  // A lone relic hangs so near Pip's lantern that a thumb's width round it lay under the lantern (yardkit, 2026-12-23): the press stands clear of it, to the left.
  const from = held.length === 1 ? Math.min(over, Math.floor(line.low.x - line.pip / 2) - 1 - wide) : over;
  return <>{bulb}<span {...tip} data-region="relics" role="img" aria-label={held.map((r) => r.name).join(", ")} className="string-relics" style={{ left: from, width: wide, height: line.press }}>{lamps.map((l) => <SmallLamp key={l.relic.relic} {...l} from={from} />)}</span></>;
}

/** How many lights Pip's lantern was last seen with: what a fight did to it is seen on the page after. */
let stood: number | null = null;
/** How long after a page comes its lantern is lit or goes out, in ms at the plain speed; on a page that stands it does so at once. */
const TURNS_MS = 420;

function PipsLantern({ o, line, pace }: { readonly o: MothObs; readonly line: Line; readonly pace: number }) {
  const { lit } = o.lantern, { title, line: says, flame } = useLanternSaid(o), tip = useTip({ title, line: says });
  const el = useRef<HTMLSpanElement>(null), stands = useRef(false), [seen, setSeen] = useState(pace === 0 ? lit : stood ?? lit), { low, pip } = line;
  useLayoutEffect(() => { stood = lit; }, [lit]);
  useEffect(() => {
    const it = el.current, waits = stands.current ? 0 : TURNS_MS * pace;
    stands.current = true;
    if (seen === lit || it === null) return;
    if (pace === 0 || typeof it.animate !== "function") return setSeen(lit);
    const turns = (): void => {
      setSeen(lit);
      const more = lit > seen;
      it.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${more ? 15 : -11}deg)`, offset: 0.12 }, { transform: `rotate(${more ? -11 : 8}deg)`, offset: 0.32 }, { transform: "rotate(7deg)", offset: 0.52 }, { transform: "rotate(-4deg)", offset: 0.72 }, { transform: "rotate(0deg)" }], { duration: 1500 * pace, easing: "ease-in-out" });
      if (more) it.querySelector(".lamp-flare")?.animate([{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, offset: 0.2, easing: "ease-out" }, { opacity: 0, scale: 1.1 }], { duration: 900 * pace });
    };
    if (waits === 0) return turns();
    const then = setTimeout(turns, waits);
    return () => clearTimeout(then);
  }, [lit, seen]);
  const shine = shineOf(seen);
  return (
    <>
    {seen > 0 && <i className="pip-shine" style={{ left: low.x, top: low.y + pip * 0.6, width: pip * shine.wide, height: pip * shine.wide, opacity: shine.bright }} />}
    <span ref={el} {...tip} role="img" aria-label={`${title}. ${flame} Flame carried`} className="string-pip" data-hangs={low.x} data-lit={seen > 0 ? "" : undefined} style={{ left: low.x - pip / 2, top: drawnAt(line, low.x, [low.x]), width: pip, height: pip }}>
      <i className="lamp-flare" />
      <img src={lanternUrl(seen)} alt="" draggable={false} />
      <span className="unseen" data-value-of="lantern">{flame}</span>
    </span>
    </>
  );
}

/**
 * The corner of every page of a run, which the shell lays over it: the deck, the map, the rules, the sound and the settings, in this
 * order (the owner, 2026-12-24: "You should always have a map button that you can pull up"; the order is every game's).
 * `map`: the page is the map itself, where its sign stands pressed; null where there is none yet. `back`: what was done
 * at this stop can be taken back.
 */
export function Quay({ box, cards, map, back }: { readonly box: DesignBox; readonly cards: number; readonly map: "here" | "away" | null; readonly back: boolean }) {
  const store = useStore(), { press, quay, to } = lineOf(box), high = topOf(box), phone = box.form === "phone", deck = useLanded("deck", cards);
  const top = high - (phone ? 7 : 12), size = phone ? 32 : 42, post = phone ? 7 : 10;
  const at = (i: number): CSSProperties => ({ left: quay - (QUAY - i) * press, width: press, minWidth: press, height: press, padding: 0 });
  const picture = (key: string): ReactNode => <img src={aboardUrl(key)} alt="" draggable={false} width={size} height={size} style={{ top: top - size * 0.93 }} />;
  return (
    <div className="string-quay display" {...(phone ? { "data-tip-through": "" } : {})} style={{ width: quay, height: Math.max(high, press) }}>
      <img src={quaySvg(quay + 12, high - top, 0)} alt="" style={{ left: -12, top }} />
      {/* The post the line is made fast to. */}
      <svg width={24} height={high} style={{ left: -24, top: 0 }} aria-hidden="true">
        <path d={`M${24 - post} ${to.y - 6}H24V${top + 2}H${24 - post}Z`} fill={POST.body} /><path d={`M${24 - post} ${to.y - 6}h${post * 0.34}V${top + 2}h${-post * 0.34}Z`} fill={POST.top} /><path d={`M${22 - post} ${to.y - 8}H26V${to.y - 4}H${22 - post}Z`} fill={POST.dark} />
        <path d={`M${22 - post} ${to.y}Q${24 - post / 2} ${to.y + 3} 26 ${to.y}M${22 - post} ${to.y + 3.4}Q${24 - post / 2} ${to.y + 6.4} 26 ${to.y + 3.4}M${22 - post} ${to.y + 6.8}Q${24 - post / 2} ${to.y + 9.8} 26 ${to.y + 6.8}`} fill="none" stroke={POST.wound} strokeWidth={3.6} /><path d={`M${22 - post} ${to.y}Q${24 - post / 2} ${to.y + 3} 26 ${to.y}M${22 - post} ${to.y + 3.4}Q${24 - post / 2} ${to.y + 6.4} 26 ${to.y + 3.4}M${22 - post} ${to.y + 6.8}Q${24 - post / 2} ${to.y + 9.8} 26 ${to.y + 6.8}`} fill="none" stroke={POST.rope} strokeWidth={2} />
      </svg>
      <DeckButton n={cards} tip={{ title: `Your deck, ${cards} cards`, line: "Every card you own." }} style={at(0)}>{picture("deck")}<span className="quay-n" style={{ bottom: Math.max(0, press - top) }}><span data-value-of="deck">{deck}</span></span></DeckButton>
      {map !== null && <MapButton here={map === "here"} tip={{ title: "The map", line: "Every stop of this coast and the ways between them." }} style={at(1)}>{picture("chart")}</MapButton>}
      {store.game.words.terms !== undefined && <RulesButton style={at(2)}>{picture("book")}</RulesButton>}
      <SoundButton style={at(3)}><Horn size={size} top={top} /></SoundButton>
      <SettingsButton style={at(4)}>{picture("burner")}</SettingsButton>
      {back && <UndoButton style={backAt(box, store.deal() !== null)} />}
    </div>
  );
}

/** The fog horn that all sound is switched by, as it stands on the quay and as it stands off. */
const Horn = ({ size, top }: { readonly size: number; readonly top: number }): ReactNode =>
  (["on", "off"] as const).map((is) => <img key={is} {...HEARD[is]} src={aboardUrl(is === "on" ? "horn" : "horn-off")} alt="" draggable={false} width={size} height={size} style={{ top: top - size * 0.93 }} />);

/** Where that sign hangs: under the quay on the desk; on a phone, whose cards stand right under it, at the line's other end, clear of a deal's mark. */
function backAt(box: DesignBox, deal: boolean): CSSProperties {
  const { quay, press } = lineOf(box);
  return box.form === "phone"
    ? { position: "absolute", top: 0, left: quay - box.size.w + (deal ? press : 0) + 4, width: 62, height: 48, padding: "8px 0 0", fontSize: 13 }
    : { position: "absolute", top: topOf(box) - 6, left: "auto", right: 12, width: 96, height: 76, padding: "22px 0 0", fontSize: 16 };
}

/** The run's deal, or the tuning it plays where that is not the game's own, on the line's far end. */
function Plays({ name, phone }: { readonly name: string | null; readonly phone: boolean }): ReactNode {
  const store = useStore(), deal = store.deal(), v = store.game.engine.variants.find((x) => x.name === name);
  const tip = useTip({ title: v?.title ?? "", line: `A tuning of the game.${store.commit === null ? "" : ` Build ${store.commit}.`}` });
  if (deal !== null) return <span className="string-deal" style={phone ? { left: 2, top: 0 } : { left: 18, top: 18 }}><DealInBar deal={deal} /></span>;
  if (phone || v === undefined || v.isDefault) return null;
  return <span {...tip} className="string-deal display" data-variant={v.name} role="img" aria-label={v.title} style={{ left: 18, top: 20 }}>{v.title}</span>;
}

/** `o`: what the page tells of the run so far. `gust`, `flares`: what a fight's replay tells the line of. */
export function LightString({ box, o, gust = null, flares = {} }: { readonly box: DesignBox; readonly o: MothObs; readonly gust?: Gust | null; readonly flares?: Flares }) {
  const line = lineOf(box), high = topOf(box), phone = box.form === "phone", snap = useSnap(), pace = paceOf(snap), deal = useStore().deal();
  // A deal's mark hangs at the far end.
  const { hooks, next } = hooksOf(line, o.run.relics.length, deal === null ? 0 : phone ? line.press : 230), loads = [line.low.x, ...hooks.map((h) => h.x)];
  const host = useStirs(line, loads, gust, pace), rope = ropeOf(line, loads);
  return (
    <div ref={host} data-region="run-bar" {...(phone ? { "data-tip-through": "" } : {})} className="string display" style={{ height: high }}>
      <i className="string-sky" />
      <svg className="string-rope" width={box.size.w} height={high} aria-hidden="true" fill="none" strokeLinejoin="round">
        {ROPE.map((r) => <path key={r.width} d={rope} stroke={r.stroke} strokeWidth={phone ? r.width * 0.72 : r.width} {...("dash" in r ? { strokeDasharray: r.dash } : {})} />)}
      </svg>
      <PipsLantern o={o} line={line} pace={pace} />
      <Relics o={o} line={line} hooks={hooks} next={next} flares={flares} pace={pace} phone={phone} />
      <Plays name={o.run.tuning?.name ?? null} phone={phone} />
      {snap.shell.saveError !== null && <span className="string-unsaved" role="status" style={{ right: 12, top: high + 6 }}>Not saving: this browser blocked storage.</span>}
    </div>
  );
}
