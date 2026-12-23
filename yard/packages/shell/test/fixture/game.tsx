// The fixture game's client (game.ts `GameClient`): its views drawn from the shell's parts, its slice (a card picked
// up), its cue table, stage table, skin, glyphs, art, facts and frames. What the shell's tests render and drive.

import type { ActionKey, Beat, CardFace, Form, GameClient, IntentChip, Legal, PlateModel, Skin, StageScene, ViewProps } from "../../src/game.ts";
import { defineGame, isBlock, namespaceOf } from "../../src/game.ts";
import { ActionButton } from "../../src/ui/Button.tsx";
import { Card } from "../../src/ui/card/Card.tsx";
import { IntentRow } from "../../src/ui/plate/IntentChips.tsx";
import { Plate } from "../../src/ui/plate/Plate.tsx";
import { valueField } from "../../src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../src/ui/RunBar.tsx";
import { PHONE } from "../../src/theme/css.ts";
import type { TinyEvent, TinyModel, TinyObs, TinyShape, TinyState } from "./engine.ts";
import { engine, legal, newRun, observe, step } from "./engine.ts";

type Props = ViewProps<TinyShape>;

const keyOf = (legal: readonly Legal<TinyShape>[], k: string): string | null => legal.find((l) => l.key === k)?.key ?? null;

export const faceOf = (uid: number, card: "hit" | "guard"): CardFace => ({
  uid,
  title: card === "hit" ? "Hit" : "Guard",
  text: card === "hit" ? "Deal 6 {glyph:hit}." : "Gain 5 Block.",
  kind: card === "hit" ? "attack" : "skill",
  rarity: "starter",
  art: null,
  glyph: card,
  cost: 1,
  upgraded: false,
});

export const plates = (o: TinyObs): { readonly hero: PlateModel; readonly foe: PlateModel | null } => ({
  hero: { figure: "hero", hp: o.hp, maxHp: o.maxHp, block: o.block, owner: "hero", statuses: o.block > 0 ? [{ glyph: "guard", n: o.block, tip: "Block until your next turn." }] : [], intent: null },
  foe:
    o.foe === null
      ? null
      : { figure: "foe", hp: o.foe.hp, maxHp: o.foe.maxHp, block: o.foe.block, owner: "enemy", statuses: [], intent: { chips: [{ glyph: "hit", n: o.foe.hits, times: o.foe.times, tip: "It hits you." } satisfies IntentChip], unread: false } },
});

/**
 * The fight's sizes by the box's form (game.ts `DesignBox.form`; the game lists both in `forms`): on a phone, the run
 * bar at PHONE.bar, the plates at PHONE.u and hand cards that still give their rules text 12 px (theme/css.ts PHONE).
 */
const TABLE = { desk: { bar: 36, u: 1, card: { w: 120, h: 170 } }, phone: { bar: PHONE.bar, u: PHONE.u, card: { w: 96, h: 134 } } } as const;

function Fight(props: Props) {
  const m = props.model;
  const o = m.shown ?? m.obs;
  if (o === null) return null;
  const p = plates(o);
  const t = TABLE[props.box.form ?? "desk"];
  const u = t.u === 1 ? {} : { u: t.u };
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar left={<BarItem glyph="hp" n={o.hp} label={`Health ${o.hp}`} tip={{ title: "Health", line: "At 0 the run ends." }} valueOf={valueField.hp("hero")} />} style={{ height: t.bar }} />
      <Plate plate={p.hero} name="You" {...u} />
      {p.foe !== null && (
        <div data-drop="foe">
          <IntentRow figure="foe" intent={p.foe.intent} u={t.u} />
          <Plate plate={p.foe} name="The foe" {...u} />
        </div>
      )}
      <div data-zone="hand" className="row">
        {o.hand.map((h) => (
          <ActionButton key={h.uid} actionKey={keyOf(m.legal, `play:${h.uid}`)}>
            <Card face={faceOf(h.uid, h.card)} w={t.card.w} h={t.card.h} zone="hand" selected={m.picked === h.uid} />
          </ActionButton>
        ))}
      </div>
      <ActionButton actionKey={keyOf(m.legal, "draw")} control="draw">
        DRAW
      </ActionButton>
      <ActionButton actionKey={keyOf(m.legal, "end")} moveOn="end-turn" control="end-turn">
        END TURN
      </ActionButton>
    </div>
  );
}

function Reward(props: Props) {
  const legal = props.model.legal;
  const card = TABLE[props.box.form ?? "desk"].card;
  return (
    <div data-region="reward" className="row">
      {(["hit", "guard"] as const).map((c, i) => (
        <ActionButton key={c} actionKey={keyOf(legal, `take:${c}`)}>
          <Card face={faceOf(900 + i, c)} w={card.w} h={card.h} zone="reward" />
        </ActionButton>
      ))}
      <ActionButton actionKey={keyOf(legal, "skip")} moveOn="skip">
        SKIP
      </ActionButton>
    </div>
  );
}

function Ending(props: Props) {
  return (
    <div data-region="ending">
      <h1>{props.model.obs?.result === "won" ? "WON" : "LOST"}</h1>
      <button type="button" data-control="to-title" onClick={() => props.send({ kind: "title" })}>
        TITLE
      </button>
    </div>
  );
}

function Deck(props: Props) {
  return (
    <ul>
      {(props.model.obs?.hand ?? []).map((h) => (
        <li key={h.uid}>{h.card}</li>
      ))}
    </ul>
  );
}

const HEX = { ink: "#14161c", paper: "#f2eee4", onPaper: "#14161c", ground: "#262a33", line: "#8a8f99", shadow: "#000000", focus: "#f4c542", red: "#b3332e", sea: "#6fb3a6" } as const;

export const tinySkin: Skin = {
  id: "plain",
  title: "Plain",
  tokens: {
    ink: HEX.ink,
    paper: HEX.paper,
    onPaper: HEX.onPaper,
    ground: HEX.ground,
    line: HEX.line,
    shadow: HEX.shadow,
    focus: HEX.focus,
    hot: { fill: HEX.red, text: HEX.paper },
    button: { fill: HEX.ink, text: HEX.paper, frame: HEX.line },
    tip: { fill: HEX.paper, text: HEX.ink },
    chip: { fill: HEX.ink, text: HEX.paper, frame: HEX.paper },
    plate: { fill: HEX.ink, text: HEX.paper, frame: HEX.line, trough: HEX.ground, back: HEX.ink, health: { hero: HEX.sea, enemy: HEX.red } },
    card: { fill: HEX.paper, text: HEX.ink, frame: HEX.ink, back: { fill: HEX.red, text: HEX.paper }, rarity: { starter: HEX.ink, common: HEX.ink, uncommon: HEX.sea, rare: HEX.focus, special: HEX.ink } },
    stage: { keyline: null, flash: HEX.paper, pool: HEX.focus, dark: HEX.ink, rim: HEX.paper, shade: HEX.ground },
  },
  fonts: { faces: { display: "sans-serif", body: "serif", mono: "monospace" }, load: () => Promise.resolve() },
  game: { "felt": HEX.sea },
};

/** The stage by the box's form: on a phone, under the taller bar, its figures sized to the short box. */
const STAGE = { desk: { top: 40, hero: 220, foe: 240 }, phone: { top: PHONE.bar, hero: 120, foe: 130 } } as const;

const scene = (m: TinyModel, box: { readonly size: { readonly w: number; readonly h: number }; readonly form?: Form | undefined }): StageScene | null => {
  const s = STAGE[box.form ?? "desk"];
  return m.obs?.page !== "fight"
    ? null
    : {
        rect: { x: 0, y: s.top, w: box.size.w, h: box.size.h * 0.55 },
        backdrop: "field",
        figures: [
          { id: "hero", art: "hero", faces: "right", feet: { x: box.size.w * 0.25, y: box.size.h * 0.5 }, height: s.hero, weight: "medium", kind: "fighter", dark: false },
          ...(m.obs.foe === null ? [] : [{ id: "foe", art: "foe", faces: "left" as const, feet: { x: box.size.w * 0.7, y: box.size.h * 0.5 }, height: s.foe, weight: "heavy" as const, kind: "fighter" as const, dark: false }]),
        ],
        acting: null,
        bandTop: box.size.h * 0.7,
      };
};

function beatsOf(e: TinyEvent): readonly Beat[] {
  switch (e.e) {
    case "hit":
      return e.who === "hero" ? [{ beat: "attack", who: "foe", at: ["hero"], hits: 1, swing: "blow", weight: "heavy" }, { beat: "hit", who: "hero", amount: e.amount, blocked: false, by: "heavy" }] : [{ beat: "hit", who: "foe", amount: e.amount, blocked: false, by: "medium" }];
    case "guard":
      return [{ beat: "guard", who: e.who, amount: e.amount }];
    case "played":
      return [{ beat: "pose", who: "hero", pose: "attack", at: ["foe"] }];
    case "drew":
      return [{ beat: "card", uid: e.uid, from: "pile", to: "hand" }];
    case "arrive":
      return [{ beat: "arrive", who: "foe", from: "right" }];
    case "defeat":
      return [{ beat: "defeat", who: e.who, how: "fall", weight: e.who === "foe" ? "heavy" : "medium" }];
    case "page":
      return [{ beat: "cut" }];
    case "ended":
    case "unblock":
      return [];
  }
}

export const GLYPHS = {
  hp: { svg: '<path d="M12 21C5 15 2 11 2 7a5 5 0 0 1 10-1a5 5 0 0 1 10 1c0 4-3 8-10 14Z" fill="currentColor"/>', title: "Health" },
  hit: { svg: '<path d="M4 20L20 4M14 4h6v6" fill="none" stroke="currentColor" stroke-width="2"/>', title: "Hit" },
  guard: { svg: '<path d="M12 2L21 6V12C21 17 17 21 12 22C7 21 3 17 3 12V6Z" fill="currentColor"/>', title: "Block" },
};

/** The state `s` steps to by each key in turn. */
export function stepped(s: TinyState, ...keys: string[]): TinyState {
  let n = s;
  for (const k of keys) {
    const r = step(n, k as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    n = r.state;
  }
  return n;
}

/** Plays greedily from `s` until the page is `page`: a Hit when there is one, else a draw, else the turn's end. */
export function driveTo(s: TinyState, page: TinyState["page"], cap = 200): TinyState {
  let n = s;
  for (let i = 0; i < cap && n.page !== page; i++) {
    const keys = legal(observe(n)).map((l) => l.key as string);
    const hit = n.hand.find((h) => h.card === "hit");
    const k = n.page === "reward" ? "take:hit" : hit !== undefined ? `play:${hit.uid}` : keys.includes("draw") ? "draw" : "end";
    n = stepped(n, k);
  }
  if (n.page !== page) throw new Error(`did not reach ${page}`);
  return n;
}

export const tiny: GameClient<TinyShape> = defineGame<TinyShape>({
  id: "tiny",
  ns: namespaceOf("tiny"),
  words: { title: "Tiny", hook: "A fixture game.", drawers: { deck: "Deck" }, keywords: { Block: "Taken off a hit before health." } },
  // Drawn on a desk and on a phone held landscape: each page reads `box.form` (TABLE, STAGE above).
  forms: ["desk", "phone"],
  engine,
  skin: { skins: [tinySkin], pick: () => tinySkin },
  art: { picture: () => null, figure: () => null, standIn: (key) => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><title>${key}</title></svg>` },
  glyphs: GLYPHS,
  views: {
    run: () => <div data-region="run" />,
    layer: () => ({ passed: [], open: [] }),
    fight: Fight,
    reward: Reward,
    rest: null,
    services: {},
    ending: Ending,
    drawers: { deck: Deck },
    route: (m) => {
      const page = (m.shown ?? m.obs)?.page ?? "fight";
      return { view: page === "over" ? "ending" : page };
    },
    over: () => null,
    stage: scene,
    keys: (e, m, send) => {
      const end = keyOf(m.legal, "end");
      if (e.key === "e" && end !== null) {
        send({ kind: "act", key: end as ActionKey });
        return true;
      }
      return false;
    },
  },
  slice: {
    init: () => ({ picked: null }),
    model: (i) => ({ obs: i.obs, shown: i.shown, view: i.view, legal: i.legal, picked: i.local.picked, shell: i.shell }),
    update: (local, msg) => (msg.t === "pick" ? { picked: msg.uid } : { picked: null }),
    onStep: () => ({ picked: null }),
    kept: { write: (l) => l, read: (raw) => (typeof raw === "object" && raw !== null && "picked" in raw ? (raw as { picked: number | null }) : null) },
    // The local type of store.ts (Slice.cancel): Escape lets go of a picked card.
    ...({ cancel: (l: { readonly picked: number | null }) => (l.picked === null ? null : { picked: null }) } as object),
  },
  cues: { beats: (c) => (c.t === "event" ? beatsOf(c.event) : c.t === "block" && c.edge === "start" && c.block.block === "foeTurn" ? [{ beat: "turn", who: "foe" }] : []), panels: () => [] },
  stage: { poses: () => ["idle", "attack"], looks: () => ({ hit: "flash", defeat: "fade" }), backdrop: () => ({ drawn: (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"/>` }), pool: "rings" },
  gestures: (l) => ({ kind: "click", at: `[data-action-key="${l.key}"]` }),
  frames: {
    scripted: () => [
      { id: "title", tags: [], save: null },
      { id: "fight", tags: [], save: newRun({ seed: 1, difficulty: "regular", variant: null }) },
      { id: "reward", tags: [], save: driveTo(newRun({ seed: 1, difficulty: "regular", variant: null }), "reward") },
    ],
    vocabulary: [],
    place: () => {},
  },
  facts: {
    budgets: { title: 12, newRun: 12, reward: 20, ending: 12 },
    truth: (o) => ({ [valueField.hp("hero")]: o.hp, [valueField.maxHp("hero")]: o.maxHp, [valueField.block("hero")]: o.block, ...(o.foe === null ? {} : { [valueField.hp("foe")]: o.foe.hp, [valueField.maxHp("foe")]: o.foe.maxHp, [valueField.block("foe")]: o.foe.block }) }),
    reach: ["hand"],
    pending: () => null,
  },
  runSaid: (o) => ({ where: `in fight ${o.fights + 1}`, by: o.result === null ? null : { name: "The foe", foe: "foe" } }),
  audio: null,
  hooks: null,
});

/** Whether a log entry is a block: re-exported for tests that walk logs. */
export { isBlock };
