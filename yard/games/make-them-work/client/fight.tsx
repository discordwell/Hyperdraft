// The fight's page, a stand-in: he stands on the left as he is by now, the people in the room are beside him
// (../fight/board.tsx), the hand lies under them, and END TURN says what his patience will be before it is pressed.

import { useRef } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TurnEnds } from "../../../packages/shell/src/ui/hand/TurnEnds.tsx";
import { tooDear } from "../../../packages/shell/src/ui/hand/words.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { PARTNER } from "../content/who.ts";
import { GROUP_NAMES } from "../content/words.ts";
import { Board, placesOf, playOf, tried } from "../fight/board.tsx";
import { type Fight, cardOf } from "../fight/door.ts";
import type { Model } from "./engine.ts";
import { FIGHT } from "./engine.ts";
import { Driver, Face, Him, SIGN_OVER } from "./figure/index.tsx";
import type { Props } from "./parts.tsx";
import { type Heard, Talk } from "./talk.tsx";
import { Bar, Behind, PLATE, barOf, faceOf, key, looksOf, uidOf } from "./parts.tsx";
import { placeOfFight } from "./town.ts";

/** Where she and her horn stand on a desk: between what he can count and his hand. */
const HORN = { left: 132, w: 122, h: 188, she: 114 } as const;
const SIZES = { desk: { hand: { h: 186, w: 156, whole: 140 }, side: 260, him: 190, title: 30 }, phone: { hand: { h: 118, w: 100, whole: 92 }, side: 150, him: 90, title: 0 } } as const;

function Counter(props: { readonly glyph: string; readonly n: string; readonly title: string; readonly line: string; readonly small: boolean; readonly open?: () => void; readonly control?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  const look = { display: "inline-flex", alignItems: "center", gap: props.small ? 4 : 8, fontSize: props.small ? 16 : "var(--fs-xl)" } as const;
  const says = <><Glyph name={props.glyph} size={props.small ? 18 : 26} />{props.n}</>;
  return props.open === undefined ? <span {...tip} role="img" aria-label={`${props.title} ${props.n}`} className="display" style={{ ...look, ...PLATE }}>{says}</span> : <button type="button" {...tip} data-control={props.control} aria-label={`${props.title} ${props.n}`} className="display" onClick={props.open} style={{ ...look, padding: props.small ? "0 6px" : "0 10px", minWidth: 0, minHeight: props.small ? 30 : 40 }}>{says}</button>;
}

/** What the stand-in fight tells of itself, for him to speak in it (talk.tsx). The fight that is picked tells the same. */
const heard = (f: Fight): Heard => ({ turn: f.turn, patience: f.you.health, most: f.you.max, handed: f.foes.reduce((n, x) => n + x.max - x.health, 0), signed: f.foes.filter((x) => x.health <= 0).length });
/** About so many fights are in an act: which fight of his run this is, near enough for him not to say the same twice in a row. */
const AN_ACT = 4;
const nth = (o: NonNullable<Model["obs"]>): number => (o.act - 1) * AN_ACT + o.chart.stops.filter((s) => s.been === "taken" && (s.kind === "fight" || s.kind === "hard")).length - 1;
/** On a phone there is no room above his head: his line stands in the bar, between what it counts and its buttons. */
const PHONE_TALK = { left: 340, right: 262, room: 760 } as const;

export function FightPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props, phone = useForm() === "phone", z = SIZES[phone ? "phone" : "desk"];
  const held = useHandNow((n) => (n === null || n.by === "read" ? null : (n.key as string | null)));
  // The act that ends a fight leaves no moment behind it: the last one stands until the next page comes.
  const last = useRef(m.view?.moment ?? null);
  const shown = m.view?.moment ?? last.current, him = looksOf(m);
  last.current = shown;
  // What he does as a moment comes: he hands something over, shrugs it off, or loses patience.
  const doing = useRef<{ readonly of: typeof shown; readonly pose: string; readonly act: string }>({ of: shown, pose: "idle", act: "0" });
  if (shown !== null && doing.current.of !== shown) {
    const before = doing.current.of?.fight.you.health ?? shown.fight.you.health, me = shown.hits.includes("you");
    if (shown.hits.length > 0) doing.current = { of: shown, pose: !me ? "give" : shown.fight.you.health < before ? "fed" : "shrug", act: String(Number(doing.current.act) + 1) };
    else doing.current = { ...doing.current, of: shown };
  }
  // Its room stays, too, until the next page comes.
  const group = useRef("");
  if (shown === null || him === null) return null;
  const f = shown.fight, page = m.obs?.page;
  if (page !== undefined && "at" in page && page.at === "fight") group.current = page.group;
  // While a step plays, the room shows its moments; once the player can act, the turn as it would end now.
  const now = !m.shell.busy && m.legal.size > 0;
  const then = now ? tried(f, held?.slice(FIGHT.length) ?? null) : null, plain = now ? tried(f, null) : null;
  const top = h - z.hand.h - (phone ? 18 : 36);
  const under = barOf(phone), room: Rect = { x: z.him + 24, y: under + z.title + (phone ? 6 : 16), w: w - z.him - 40, h: top - under - z.title - (phone ? 14 : 34) };
  const plays = now ? [...m.legal].flatMap((k) => ((play) => (play === null ? [] : [{ ...play, key: key(k) }]))(playOf(k.slice(FIGHT.length)))) : [];
  const cards = f.hand.map((uid): HandCard => {
    const { id, level } = cardOf(f, uid), face = faceOf(id, level, uidOf(uid)), ways = plays.filter((x) => x.uid === uid);
    return { uid: face.uid, face, ways, waits: !now, why: ways.length > 0 || !now ? undefined : (tooDear(face.cost ?? 0, f.energy) ?? "There is nobody to say it to.") };
  });
  // On a phone her horn is over his head, and he leaves his sign at the door.
  const horn = f.horn !== null, bare = phone && horn, tall = Math.min(phone ? room.h - (horn ? 52 : 40) : 282, z.him * 1.55), sign = bare ? 0 : SIGN_OVER * tall;
  const leaves = (turn: typeof then): number => turn?.end.you.health ?? f.you.health;
  const pile = (glyph: string, n: number, title: string, line: string, drawer: string) => <Counter small={phone} glyph={glyph} n={String(n)} title={title} line={line} control={drawer} open={() => send({ kind: "drawer", open: drawer })} />;
  const shrug = then?.fight.you.shrug ?? f.you.shrug, at = held === null ? null : playOf(held.slice(FIGHT.length))?.at ?? null;
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      {m.obs !== null && <Behind {...props} at={placeOfFight(group.current)} />}
      <Bar {...props} />
      {!phone && <h1 className="display" style={{ position: "absolute", left: room.x, width: room.w, top: under + 6, margin: 0, textAlign: "center", fontSize: "var(--fs-xl)" }}><span style={PLATE}>{GROUP_NAMES[group.current]}</span></h1>}
      <div style={{ position: "absolute", left: 12, top: room.y, width: z.him, height: room.h, display: "grid", placeItems: "end center", background: shown.hits.includes("you") ? "var(--hot)" : undefined }}>
        <Him {...him} signed={(him.signed ?? 0) + heard(f).signed} {...(bare ? { sign: false } : {})} pose={doing.current.pose} act={doing.current.act} h={tall} />
        {shrug > 0 && <span className="display" style={{ position: "absolute", left: 0, bottom: 0, display: "inline-flex", alignItems: "center", gap: 6, background: "var(--ink)", color: "var(--paper)", padding: "3px 10px", fontSize: phone ? 15 : "var(--fs-lg)" }}><Glyph name="shrug" size={phone ? 16 : 22} />{shrug}</span>}
      </div>
      {m.obs !== null && (phone ? w > PHONE_TALK.room : true) && (
        <div style={{ position: "absolute", ...(phone ? { left: PHONE_TALK.left, right: PHONE_TALK.right, top: 0, height: under, display: "grid", alignItems: "center" } : { left: 12, width: z.him + 16, bottom: h - room.y - room.h + tall + sign + 12 }) }}>
          <Talk key={`${m.obs.act}:${m.obs.chart.at}`} nth={nth(m.obs)} act={m.obs.act} last={m.obs.chart.stops.find((x) => x.id === m.obs!.chart.at)?.kind === "boss"} far={him.far} now={heard(f)} phone={phone} />
        </div>
      )}
      {f.horn !== null && (
        <ActionButton actionKey={`${FIGHT}horn`} control="horn" reason={f.horn.now ? "She is leaning on it." : "She has done it once."} style={{ position: "absolute", ...(phone ? { left: 12, top: room.y, width: z.him, minHeight: 40 } : { left: HORN.left, bottom: 24, width: HORN.w, height: HORN.h }), padding: phone ? 4 : 10, display: "flex", flexDirection: phone ? "row" : "column", alignItems: "center", justifyContent: phone ? "center" : "flex-end", gap: phone ? 6 : 8, fontSize: phone ? 14 : 17, whiteSpace: "nowrap" }}>
          {phone && <span style={{ background: "var(--game-glass)" }}><Face who="tess" mood={f.horn.now ? "glad" : "calm"} h={34} dot={1} /></span>}{phone ? "HORN" : `${PARTNER}: HORN`}
        </ActionButton>
      )}
      {/* She stands on her button and not in it, so that she is as bright once it is pressed. */}
      {f.horn !== null && !phone && <Driver horn={f.horn.now} h={HORN.she} dot={1} style={{ position: "absolute", left: HORN.left + HORN.w / 2 - HORN.she / 4, bottom: 60, pointerEvents: "none" }} />}
      <Board shown={shown} then={then} rect={room} over={at} />
      <div className="col" style={{ position: "absolute", left: phone ? 10 : 24, bottom: phone ? 8 : 24, gap: phone ? 2 : 10, alignItems: "flex-start" }}>
        <Counter small={phone} glyph="energy" n={`${f.energy}/${f.rules["energy"]}`} title="Energy" line="Pays for the cards you play this turn." />
        {pile("draw", f.draw.length, "Draw pile", "Cards still to draw.", "draw")}
        {pile("discard", f.gone.length, "Discard pile", "Played and spent cards.", "gone")}
      </div>
      <div className={phone ? "col" : "row"} style={{ position: "absolute", right: phone ? 8 : 20, bottom: phone ? 8 : 24, alignItems: "center", gap: phone ? 6 : 10, flexWrap: "nowrap" }}>
        <UndoButton />
        {/* What the turn leaves, the held card counted, until the pointer or the keys are on the button (TurnEnds.tsx). */}
        <TurnEnds held={leaves(then) !== leaves(plain)}>
          {(counts) => {
            const left = leaves(counts ? then : plain);
            return (
              <ActionButton actionKey={`${FIGHT}end`} moveOn="end-turn" control="end-turn" style={{ minWidth: phone ? 124 : 156, minHeight: phone ? 52 : 72, padding: phone ? 4 : undefined, fontSize: phone ? 16 : "var(--fs-xl)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                <span>END TURN</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: phone ? 14 : "var(--fs-lg)", color: left < f.you.health ? "var(--focus)" : undefined }}><Glyph name="health" size={phone ? 14 : 18} />{left < f.you.health ? `${f.you.health} to ${left}` : f.you.health}</span>
              </ActionButton>
            );
          }}
        </TurnEnds>
      </div>
      <Hand
        cards={cards}
        up={m.local.up}
        onUp={(up) => send({ kind: "local", msg: { up } })}
        row={{ x: z.side, y: top + (phone ? 8 : 18), w: w - 2 * z.side, h: z.hand.h }}
        spots={layHand(cards.length, w - 2 * z.side, z.hand)}
        table={{ rect: room, says: "the room" }}
        places={placesOf(f, room)}
        kindWord={() => false}
      />
    </div>
  );
}
