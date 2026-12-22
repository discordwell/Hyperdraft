// A plain board for the stand-in fight: seven lanes, the foes at the far end, the ship at the near one. It shows that
// the fight's place works, and goes when the chosen board comes: that one exports a `board` of the same shape.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tongue } from "../content/game.ts";
import { FOE_NAMES } from "../content/names.ts";
import { STAND_IN_WORDS } from "../content/words.ts";
import type { CardInDeck } from "../rules/types.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { CardFace, useCardTip } from "./card.tsx";
import type { BoardProps, FightBoard } from "./fight.tsx";
import type { PictureName } from "./pictures.tsx";
import { Picture } from "./pictures.tsx";
import { raw } from "./theme.ts";

const LANES = 7;
type Foe = { readonly id: string; readonly hull: number; readonly hullMax: number; readonly lane: number; readonly shield: number; readonly mines: number; readonly aims: number; readonly does: string };
type See = {
  readonly turn: number; readonly cards: Readonly<Record<string, CardInDeck>>; readonly hand: readonly string[]; readonly gone: readonly string[]; readonly draw: readonly string[];
  readonly hull: number; readonly lane: number; readonly shield: number; readonly energy: number; readonly steps: number; readonly aim: number; readonly coming: number; readonly foes: readonly Foe[];
};

const cardsOf = (see: See, uids: readonly string[]): CardInDeck[] => uids.flatMap((uid) => see.cards[uid] ?? []);

/** Where things stand, in the page's own pixels. */
function layout(box: BoardProps["box"]) {
  const phone = box.form === "phone";
  const { w, h } = box.size;
  const sea = { left: phone ? 96 : 190, right: w - (phone ? 150 : 210), top: phone ? 54 : 74 };
  const lane = (sea.right - sea.left) / LANES;
  return { phone, x: (n: number) => sea.left + (n + 0.5) * lane, lane, foeY: phone ? 148 : 270, shipY: phone ? h - 156 : h - 320, top: sea.top };
}

/** Where the foes' plates stand: each over its own ship, as far as they leave each other room. */
function platesAt(foes: readonly Foe[], x: (lane: number) => number, wide: number, room: number): ReadonlyMap<Foe, number> {
  const row = foes.filter((f) => f.hull > 0).sort((a, b) => a.lane - b.lane);
  const at = row.map((f) => x(f.lane));
  for (let round = 0; round < 20; round++) {
    for (let i = 1; i < at.length; i++) {
      const near = wide + 6 - ((at[i] ?? 0) - (at[i - 1] ?? 0));
      if (near > 0) [at[i - 1], at[i]] = [(at[i - 1] ?? 0) - near / 2, (at[i] ?? 0) + near / 2];
    }
    at.forEach((v, i) => (at[i] = Math.max(wide / 2 + 4, Math.min(room - wide / 2 - 4, v))));
  }
  return new Map(row.map((f, i) => [f, at[i] ?? 0]));
}

/** Which lanes a foe's shot covers: read from its words, so that the board needs no rule of its own. */
function widthOf(does: string): number {
  if (/everywhere/.test(does)) return LANES;
  const wide = /(\d+) lanes wide/.exec(does);
  return wide === null ? 0 : (Number(wide[1]) - 1) / 2;
}

function draw(g: CanvasRenderingContext2D, props: BoardProps, now: number): void {
  const { box } = props;
  const see = props.see as See;
  const at = layout(box);
  const t = props.clock();
  const ending = t !== null && props.played?.step.kind === "end";
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = raw.deep;
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  const dpr = g.canvas.width / innerWidth;
  g.setTransform(box.scale * dpr, 0, 0, box.scale * dpr, box.offset.x * dpr, box.offset.y * dpr);
  // Swell.
  g.strokeStyle = raw.sea;
  g.lineWidth = 3;
  for (let y = 40; y < box.size.h + 200; y += 46) {
    g.beginPath();
    for (let x = -400; x <= box.size.w + 400; x += 24) g.lineTo(x, y + Math.sin(x / 70 + now / 1400 + y) * 5);
    g.stroke();
  }
  const bottom = at.shipY + (at.phone ? 24 : 56);
  for (let i = 0; i < LANES; i++) {
    g.fillStyle = i % 2 === 0 ? `${raw.shoal}55` : `${raw.shoal}30`;
    g.fillRect(at.x(i) - at.lane / 2, at.top, at.lane, bottom - at.top);
  }
  const foes = see.foes.filter((x) => x.hull > 0);
  for (const x of foes) {
    const wide = widthOf(x.does);
    if (!/^Fires|Fires/.test(x.does)) continue;
    g.fillStyle = `${raw.coral}${ending ? "66" : "38"}`;
    const from = Math.max(0, x.aims - wide);
    const to = Math.min(LANES - 1, x.aims + wide);
    g.fillRect(at.x(from) - at.lane / 2, at.foeY + 20, (to - from + 1) * at.lane, bottom - at.foeY - 20);
  }
  const ship = (x: number, y: number, size: number, color: string, down: boolean): void => {
    g.save();
    g.translate(x, y + Math.sin(now / 600 + x) * 2);
    g.scale(size, down ? -size : size);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, -34); g.bezierCurveTo(14, -20, 13, 8, 10, 30); g.lineTo(-10, 30); g.bezierCurveTo(-13, 8, -14, -20, 0, -34);
    g.fill();
    g.fillStyle = raw.abyss;
    for (const y0 of [-12, 2, 16]) { g.beginPath(); g.arc(0, y0, 5, 0, 7); g.fill(); g.fillRect(-1.5, y0 - 13, 3, 12); }
    g.restore();
  };
  const size = at.phone ? 0.8 : 1.6;
  // Two foes in one lane stand a little apart.
  foes.forEach((x, i) => ship(at.x(x.lane) + 16 * size * (foes.slice(0, i).filter((o) => o.lane === x.lane).length - foes.slice(i + 1).filter((o) => o.lane === x.lane).length), at.foeY, size * (x.hullMax > 100 ? 1.35 : 1), raw.coral, true));
  ship(at.x(see.lane), at.shipY, size, raw.mint, false);
  if (see.shield > 0) { g.strokeStyle = raw.sky; g.lineWidth = 4; g.beginPath(); g.arc(at.x(see.lane), at.shipY, 40 * size, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  if (ending) {
    g.fillStyle = raw.gold;
    foes.forEach((x, i) => {
      const p = (t - i * 120) / 500;
      if (p > 0 && p < 1) { g.beginPath(); g.arc(at.x(x.lane) + (at.x(x.aims) - at.x(x.lane)) * p, at.foeY + (at.shipY - at.foeY) * p, at.phone ? 5 : 9, 0, 7); g.fill(); }
    });
  }
}

function View(props: BoardProps) {
  const see = props.see as See;
  const canvas = useRef<HTMLCanvasElement>(null);
  const newest = useRef(props);
  newest.current = props;
  const [held, hold] = useState<string | null>(null);
  useEffect(() => {
    let frame = 0;
    const paint = (now: number): void => {
      const el = canvas.current;
      const g = el?.getContext("2d");
      if (el && g) {
        const dpr = Math.min(2, devicePixelRatio);
        if (el.width !== Math.round(innerWidth * dpr) || el.height !== Math.round(innerHeight * dpr)) { el.width = Math.round(innerWidth * dpr); el.height = Math.round(innerHeight * dpr); }
        draw(g, newest.current, now);
      }
      frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(frame);
  }, []);

  const at = layout(props.box);
  const { phone } = at;
  // Cards that are the same are one to the fight: either copy is played by the key of the one it lists.
  const keysOf = (uid: string): string[] => {
    const c = see.cards[uid];
    return [...props.legal].filter((k) => { const other = see.cards[k.split(":")[1] ?? ""]; return k.startsWith("play:") && other?.id === c?.id && other?.level === c?.level; });
  };
  const press = (uid: string): void => {
    const keys = keysOf(uid);
    if (keys.length === 1 && keys[0] !== undefined) return hold(null), props.act(keys[0]);
    hold(keys.length > 1 && held !== uid ? uid : null);
  };
  const aimed = held !== null && see.hand.includes(held) ? keysOf(held) : [];
  const plate = phone ? 124 : 210;
  const plates = platesAt(see.foes, at.x, plate, props.box.size.w);
  const w = phone ? 88 : 150;
  const room = props.box.size.w - (phone ? 240 : 400);
  const step = see.hand.length < 2 ? 0 : Math.min(w + 8, (room - w) / (see.hand.length - 1));
  const left = (props.box.size.w - (step * (see.hand.length - 1) + w)) / 2 - (phone ? 26 : 0);
  return (
    <div className="bs-board" data-form={phone ? "phone" : "desk"}>
      {createPortal(<canvas ref={canvas} data-board="" style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh" }} />, props.under())}
      <span className="bs-coming" data-safe={see.coming === 0} style={phone ? { top: 60, left: 8 } : { top: at.shipY + 62, left: at.x(see.lane) }}><small>{STAND_IN_WORDS.turn(see.turn)}</small>{STAND_IN_WORDS.coming(see.coming)}</span>
      {see.foes.map((x, i) => {
        const key = aimed.find((k) => k.endsWith(`:${i}`));
        return x.hull <= 0 ? null : (
          <button key={i} type="button" className="bs-foe" data-foe={i} data-aimed={key !== undefined} style={{ left: plates.get(x), top: at.top + (phone ? -4 : 0), width: plate }} onClick={() => { if (key !== undefined) { hold(null); props.act(key); } }}>
            <b>{(FOE_NAMES as Readonly<Record<string, string>>)[x.id]}</b>
            <i><i style={{ width: `${(x.hull / x.hullMax) * 100}%` }} /></i>
            <span className="bs-foe-n"><Stat name="hull" n={x.hull} />{x.shield > 0 && <Stat name="shield" n={x.shield} />}{x.mines > 0 && <Stat name="mine" n={x.mines} />}</span>
            <span><Words text={x.does} /></span>
          </button>
        );
      })}
      {([-1, 1] as const).map((by) => (
        <button key={by} type="button" className="bs-helm" data-control={`helm${by}`} disabled={!props.legal.has(`helm:${by}`)} style={{ left: at.x(see.lane) + by * (phone ? 52 : 92) - 24, top: at.shipY - 24 }} onClick={() => props.act(`helm:${by}`)} aria-label={STAND_IN_WORDS.steps.title}>
          <Picture name="right" size={26} style={by < 0 ? { transform: "scaleX(-1)" } : {}} />
        </button>
      ))}
      <span className="bs-stats"><Told name="power" n={see.energy} words={STAND_IN_WORDS.energy} /><Told name="helm" n={see.steps} words={STAND_IN_WORDS.steps} />{see.shield > 0 && <Told name="shield" n={see.shield} words={STAND_IN_WORDS.guard} />}{see.aim > 0 && <Told name="aim" n={see.aim} words={STAND_IN_WORDS.aim} />}</span>
      {held !== null && aimed.length > 0 && <span className="bs-choose" style={{ top: at.foeY + (phone ? 24 : 70) }}>{STAND_IN_WORDS.choose}</span>}
      <div className="bs-hand">
        {cardsOf(see, see.hand).map((c, i) => <InHand key={c.uid} card={c} w={w} left={left + i * step} can={keysOf(c.uid).length > 0} held={held === c.uid} press={() => press(c.uid)} />)}
      </div>
    </div>
  );
}

const Stat = (props: { readonly name: PictureName; readonly n: number }) => <em data-stat={props.name}><Picture name={props.name} size={16} />{props.n}</em>;

function Told(props: { readonly name: PictureName; readonly n: number; readonly words: { readonly title: string; readonly line: string } }) {
  return <b data-stat={props.name} {...useTip(props.words)}><Picture name={props.name} size={24} />{props.n}</b>;
}

function InHand(props: { readonly card: CardInDeck; readonly w: number; readonly left: number; readonly can: boolean; readonly held: boolean; readonly press: () => void }) {
  const { id, level, uid } = props.card;
  const tip = useCardTip(id, level);
  return (
    <button type="button" className="bs-hold bs-in-hand" {...tip} data-hand={uid} data-can={props.can} data-held={props.held} style={{ left: props.left }} onClick={props.press} aria-label={tongue.name(id)}>
      <CardFace id={id} level={level} w={props.w} />
    </button>
  );
}

export const board: FightBoard = {
  View,
  ms: (step) => (step.kind === "end" ? 900 : step.over ? 500 : 0),
  piles(see) {
    const s = see as See;
    return { draw: cardsOf(s, s.draw), gone: cardsOf(s, s.gone) };
  },
};
