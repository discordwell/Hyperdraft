// A room one hand long on the page (2026-12-22; mechanics/cage/one-hand.ts). What it pays hangs where it is won: how many
// he dares, on the open cage's tag, one sign for each head; which he dares, under the thing asleep on it. A sign is lit
// once it is his as the cage stands, and ringed while the card he holds would make it so. No line of text: each sign's
// words are its hover's.

import type { CSSProperties } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Intent, Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import { numberWord, rungPays } from "../mechanics/cage/words.ts";
import type { CageView, PlayPreview } from "./shape.tsx";
import { VALUE } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

type Room = NonNullable<CageView["oneHand"]>;
type Rung = Room["rungs"][number];

const ASLEEP_LINE = "It's asleep. It hits nobody unless it bursts out of the cage.";
const AWAKE_LINE = "It's awake, and skips its move. It hits nobody unless it bursts out of the cage.";
const ASLEEP: Intent = { chips: [{ glyph: "asleep", n: null, times: 1, tip: ASLEEP_LINE }], unread: false };
const AWAKE: Intent = { chips: [{ glyph: "lost", n: null, times: 1, tip: AWAKE_LINE }], unread: false };
type Stood = Pick<EnemyView, "uid" | "hp">;
/** Whether a thing makes no move here, asleep or awake: loose in a one-hand room, and not one that has just burst out. */
export const idles = (cage: CageView | null, uid: number): boolean => cage?.oneHand?.asleep.includes(uid) === true;
/** Whether it sleeps on. The first Fright on it wakes it (asked for 2026-12-22), on the beat the card lands: its nerve as the replay has it. */
export function sleeps(cage: CageView | null, e: Stood): boolean {
  const uid = e.uid as unknown as number;
  return idles(cage, uid) && e.hp >= (cage?.things.find((x) => x.uid === uid)?.nerve ?? 0);
}
/** Over its head in place of its next move, which it will not make; null for one that moves as in any fight. */
export const idleSign = (cage: CageView | null, e: Stood): Intent | null => (!idles(cage, e.uid as unknown as number) ? null : sleeps(cage, e) ? ASLEEP : AWAKE);

/** A sign's words: what to do for it and what it pays, and each trophy's own. */
export function rungTip(r: Rung, name: string | null): TipWords {
  const pays = rungPays(r);
  const told = (r.trophies ?? []).map((t) => `${t.name}: ${t.text}`).join(" ");
  const line = r.pays === "trophy" ? told : `${pays.charAt(0).toUpperCase()}${pays.slice(1)}.`;
  return { title: `Shut in ${r.heads !== undefined ? (r.heads === 1 ? "one" : numberWord(r.heads)) : (name ?? "it")}`, line };
}

/** The plays of the card he holds: the one it is held over, or every one it has while it is over nothing. */
type Plays = readonly (PlayPreview | null)[];
/** Whether the nth sign is his as the cage stands, or would be by the card he holds, wherever he lets it go. */
const stateOf = (r: Rung, i: number, plays: Plays): "lit" | "held" | "off" => (r.now !== undefined ? "lit" : plays.length > 0 && plays.every((p) => p?.oneHand?.rungs[i]?.now !== undefined) ? "held" : "off");

/** The signs as rows of what a tap on a phone's cage lists, and on a thing: whether it sleeps, and on what. */
export const rungRows = (cage: CageView | null): readonly TipWords[] => (cage?.oneHand?.rungs ?? []).filter((r) => r.heads !== undefined).map((r) => rungTip(r, null));
export function sleepRows(cage: CageView | null, uid: number, e: Stood | null, name: string): readonly TipWords[] {
  const r = cage?.oneHand?.rungs.find((x) => x.on === uid);
  return [...(e === null || !idles(cage, uid) ? [] : [sleeps(cage, e) ? { title: "Asleep", line: ASLEEP_LINE } : { title: "Awake", line: AWAKE_LINE }]), ...(r === undefined ? [] : [rungTip(r, name)])];
}

/** What a sign pays, drawn: its prize money, a card made better, a card taken out, or the trophies themselves. */
function Pays(props: { readonly r: Rung; readonly size: number }) {
  const { r, size } = props;
  if (r.pays === "trophy") return <>{(r.trophies ?? []).map((t) => <Art key={t.relic} artKey={`relic/${t.relic}`} w={size} h={size} fit="contain" />)}</>;
  if (r.pays !== "money") return <Glyph name={r.pays === "page" ? "raised" : "exhausted"} size={size} />;
  return (
    <>
      <Glyph name="prize" size={Math.round(size * 0.8)} />
      <span data-value-of={VALUE.rungPays}>{r.n}</span>
    </>
  );
}

const PAPER: CSSProperties = { display: "inline-flex", alignItems: "center", background: PALETTE.paper, color: PALETTE.ink, border: `2.5px solid ${PALETTE.pink}`, borderRadius: 3, whiteSpace: "nowrap", lineHeight: 1 };
const inkOf = (now: "lit" | "held" | "off"): CSSProperties => ({ borderRadius: 4, border: now === "held" ? `1.5px dashed ${PALETTE.ink}` : "1.5px solid transparent", ...(now === "lit" ? { background: PALETTE.pink } : {}) });

/** One sign of the cage's tag: what it pays over a dot for each head it asks. */
function TagRung(props: { readonly r: Rung; readonly now: "lit" | "held" | "off"; readonly phone: boolean }) {
  const { r, now, phone } = props;
  const tip = useTip(rungTip(r, null), { focusable: false });
  const dot = phone ? 3 : 5;
  return (
    <span {...tip} role="img" aria-label={`${rungTip(r, null).title}: ${rungPays(r)}`} data-rung={r.heads} {...(now === "off" ? {} : { [now === "lit" ? "data-lit" : "data-preview"]: "" })} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: phone ? 1 : 3, padding: phone ? "1px 2px" : "3px 6px", ...inkOf(now) }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}><Pays r={r} size={phone ? 16 : 30} /></span>
      <span aria-hidden="true" style={{ display: "inline-flex", gap: phone ? 1 : 3 }}>
        {Array.from({ length: r.heads ?? 0 }, (_, i) => <span key={i} style={{ width: dot, height: dot, borderRadius: "50%", background: PALETTE.ink }} />)}
      </span>
    </span>
  );
}

/** The open cage's tag in a room that asks how many, in the place a fight's tag hangs (pay.tsx `CagePay`). */
export function RungTag(props: { readonly room: Room; readonly plays: Plays; readonly rect: Rect }) {
  const phone = useForm() === "phone";
  const rungs = props.room.rungs.filter((r) => r.heads !== undefined);
  if (rungs.length === 0) return null;
  const { rect: r } = props;
  return (
    <div data-one-hand="heads" className="display" style={{ ...PAPER, position: "absolute", left: r.x + r.w * 0.5, top: r.y + Math.max(5, r.h * 0.07) + r.h * (phone ? 0.03 : 0.1), transform: "translateX(-50%)", padding: phone ? "1px 2px" : "3px 5px", gap: phone ? 1 : 3, fontSize: phone ? 12 : 20, zIndex: 2 }}>
      {rungs.map((x) => <TagRung key={x.heads} r={x} now={stateOf(x, props.room.rungs.indexOf(x), props.plays)} phone={phone} />)}
    </div>
  );
}

/** What one thing sleeps on, at its feet: he sees whose it is by who lies on it. On a phone, where the things are as small as the sign, it stands beside its feet and hides none. */
function Bed(props: { readonly r: Rung; readonly now: "lit" | "held" | "off"; readonly name: string; readonly at: { readonly x: number; readonly y: number }; readonly phone: boolean }) {
  const { r, now, phone } = props;
  const tip = useTip(rungTip(r, props.name), { focusable: false });
  return (
    <div {...tip} role="img" aria-label={`${rungTip(r, props.name).title}: ${rungPays(r)}`} data-sleeps-on={r.on ?? ""} {...(now === "off" ? {} : { [now === "lit" ? "data-lit" : "data-preview"]: "" })} className="display" style={{ ...PAPER, position: "absolute", left: props.at.x + (phone ? 8 : 0), top: props.at.y, transform: phone ? "translateY(-100%)" : "translate(-50%, -100%)", padding: phone ? 1 : 2, fontSize: phone ? 11 : 24, zIndex: 2 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: phone ? 1 : "2px 6px", ...inkOf(now) }}><Pays r={r} size={phone ? 15 : 54} /></span>
    </div>
  );
}

/** What each thing sleeps on, in a room that asks which. `feetOf`: where a thing stands, null once it is shut away. */
export function Beds(props: { readonly cage: CageView; readonly plays: Plays; readonly feetOf: (uid: number) => { readonly x: number; readonly y: number } | null }) {
  const phone = useForm() === "phone";
  const rungs = props.cage.oneHand?.rungs ?? [];
  return (
    <>
      {rungs.map((r, i) => {
        const at = r.on === undefined || r.on === null ? null : props.feetOf(r.on);
        return at === null ? null : <Bed key={r.on} r={r} now={stateOf(r, i, props.plays)} name={props.cage.things.find((x) => x.uid === r.on)?.name ?? "it"} at={at} phone={phone} />;
      })}
    </>
  );
}
