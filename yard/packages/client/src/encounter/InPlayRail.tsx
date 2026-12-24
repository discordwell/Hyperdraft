// The IN PLAY rail (SPEC §4.2 `habits`): each Habit as a compact card under a
// double rule, as its face prints the type, its name at rest and its text its
// tooltip (screen look 5, defect 8, 2026-12-05: The Fix Is In printed its whole
// 16-word sentence at rest and a hand of ten reached 53 words); 4 show, then a
// Habit's card and "+N" opens the deck drawer. A Habit flashes here when it triggers.
//
// How many it names is held to the fight screen's 30 words at rest (railShown): the retune's hands and its Habits'
// longer names took fights to 31 to 41 (the late notes, 2026-12-07, item 3; the owner, BRIEF 5.4: "I want the combat to
// be visual"), so with a long hand fewer are named and the rest fold into the "+N".

import type { CSSProperties } from "react";
import type { CardFaceView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { Drawing } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { cardName, cardWords } from "../shared/ui/card/words.ts";
import { RarityCorner, rarityCornerRoom, rarityFrame, raritySaid } from "../shared/ui/card/rarity.tsx";
import { RAIL } from "../shared/layout/encounter.ts";
import { PHONE, useForm } from "../shared/layout/phone.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { MAX_AT_REST } from "../shared/hooks/words.ts";
import { NameLines } from "../shared/ui/card/Name.tsx";

/** A text's words as the word counter counts them (shared/hooks/words.ts): tokens with a letter in them. */
const wordsIn = (t: string): number => t.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;

/** The fight screen's words at rest besides the hand, the rail's names and the steps' names: ACT, HARD, END TURN, and two for a Scene's label. */
const SCREEN_WORDS = (hard: boolean): number => 1 + (hard ? 1 : 0) + 2 + 2;

/**
 * How many Habits the rail names at rest (at least one, at most four): as many as keep the fight screen's words at rest
 * within MAX_AT_REST, counting every hand card's name (a covered one too, so the count errs toward folding), the open
 * beat's step names and the screen's own words.
 */
export function railShown(habits: readonly string[], hand: readonly string[], steps: readonly string[], hard: boolean): number {
  const room = MAX_AT_REST - SCREEN_WORDS(hard) - hand.reduce((n, x) => n + wordsIn(x), 0) - steps.reduce((n, x) => n + wordsIn(x), 0);
  let shown = Math.min(4, habits.length);
  const cost = (n: number): number => habits.slice(0, n).reduce((w, x) => w + wordsIn(x), 0);
  while (shown > 1 && cost(shown) > room) shown--;
  return shown;
}

export function InPlayRail(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  const { pv, layout, faceOf, enc } = props.m;
  if (pv.habits.length === 0) return <div data-region="in-play" style={at({ ...layout.inPlay, h: 1 }, { pointerEvents: "none" })} />;
  const name = (uid: number): string => {
    const f = faceOf(uid);
    return f === null ? "" : cardName(f);
  };
  const open = enc.beats.find((b) => b.state === "open");
  const named = railShown(pv.habits.map(name), props.m.hand.map((h) => name(h.uid)), open?.steps.map((x) => x.name) ?? [], snap.obs?.run.difficulty === "hard");
  // As many rows as the rail's height holds; on a phone each is a tap tall, and the row of the "+N" is kept when any fold.
  const rows = Math.floor(layout.inPlay.h / (phone ? PHONE.tap + 4 : RAIL.row));
  // On a desk the "+N" stands under a name, never alone at the head of a column.
  const alone = !phone && rows > 1 && named > 1 && pv.habits.length > named && named % rows === 0;
  const shown = !phone ? named - (alone ? 1 : 0) : pv.habits.length <= Math.min(named, rows) ? pv.habits.length : Math.max(0, Math.min(named, rows - 1));
  // On a desk the names that find no room under the first go on in a second column.
  const flow: CSSProperties = phone
    ? { display: "flex", flexDirection: "column", maxHeight: layout.inPlay.h, overflow: "hidden" }
    : { display: "grid", gridAutoFlow: "column", gridTemplateRows: `repeat(${Math.max(1, rows)}, auto)`, gridAutoColumns: layout.inPlay.w, justifyContent: "start", width: "max-content" };
  return (
    <div data-region="in-play" role="group" aria-label="In play" style={at(layout.inPlay, { gap: 4, zIndex: "var(--z-live)", height: "auto", ...flow })}>
      {pv.habits.slice(0, shown).map((uid) => (
        <Habit key={uid} uid={uid} face={faceOf(uid)} twice={enc.habits.some((h) => h.uid === uid && h.twice === true)} />
      ))}
      {pv.habits.length > shown && (
        <More names={pv.habits.slice(shown).map(name)} all={shown === 0} box={!phone ? { minHeight: 28 } : { minHeight: PHONE.tap, ...(shown === 0 ? { width: layout.inPlay.w, padding: 0, whiteSpace: "normal" as const, lineHeight: 1.1 } : {}) }} onOpen={() => store.openDrawer("deck")} />
      )}
    </div>
  );
}

/** A Habit's card, by the double rule it wears: beside it, how many. */
const HABIT = '<rect x="4.6" y="2.8" width="14.8" height="18.4" rx="1.8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M7.8 9h8.4M7.8 12h8.4" fill="none" stroke="currentColor" stroke-width="1.7"/>';

/** The Habits the rail has no room to name, by name in its explanation: they stood in the browser's own title, which a finger never sees. */
function More(props: { readonly names: readonly string[]; readonly all: boolean; readonly box: CSSProperties; readonly onOpen: () => void }) {
  const names = props.names.join(", ");
  const tip = useTip({ page: "t:habit", title: props.all ? "In play" : "Also in play", line: `${names}.` });
  return (
    <button type="button" {...tip} onClick={props.onOpen} aria-label={`${props.names.length}${props.all ? "" : " more"} in play: ${names}`} style={props.box}>
      <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 3 }}>
        <Drawing svg={HABIT} size={17} name="habits-in-play" />
        {props.all ? props.names.length : `+${props.names.length}`}
      </span>
    </button>
  );
}

/** A rare's corner on a plaque, a line high (an uncommon's in proportion). */
const PLAQUE_CORNER = 20;

/**
 * One Habit in play: its name, its words a tooltip; a right click holds it with the card's upgrade (shared/ui/Tip.tsx). It carries its
 * rarity as a face does, its sides in the rarity's frame ink and the printed corner on its top right (the tidy look,
 * 2026-12-06: 13 of the 20 rares are Habits, and in play they showed as plain name plaques; the owner, BRIEF 5.14:
 * "Also card rarity should have a visual indication").
 */
function Habit(props: { readonly uid: number; readonly face: CardFaceView | null; readonly twice: boolean }) {
  const f = props.face;
  const name = f === null ? "" : cardName(f);
  // On a phone the plaque is a tap tall, and its printed corner takes no tap of its own (under a finger it would take
  // a third of the plaque): the plaque's words say the rarity instead (unit hermark-phone, verify r1: the corner was
  // pressed in 16 by 16 and the plaque in 26).
  const phone = useForm() === "phone";
  const rarity = f === null ? "special" : f.rarity;
  const said = phone ? raritySaid(rarity) : "";
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".
  const tip = useTip(f === null ? { title: name, line: "" } : { ...cardWords(f), line: `${props.twice ? "Happens twice. " : ""}${f.text}${said === "" ? "" : ` ${said}`}` });
  const frame = rarityFrame(rarity);
  return (
    <div
      {...tip}
      data-card-uid={props.uid}
      data-card={f?.card}
      data-habit-plaque="true"
      data-rarity={rarity}
      className="paper display"
      aria-label={`${name}${props.twice ? ", twice" : ""}. ${f?.text ?? ""}`}
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "3px 6px",
        paddingRight: 6 + rarityCornerRoom(rarity, 0, PLAQUE_CORNER),
        borderTop: "var(--stroke) double var(--ink)",
        borderBottom: "var(--stroke-hair) solid var(--ink)",
        ...(frame === null ? {} : { borderLeft: `var(--stroke) solid ${frame}`, borderRight: `var(--stroke) solid ${frame}` }),
        fontSize: "var(--fs-sm)",
        lineHeight: 1.2,
        boxShadow: "var(--shadow-hard)",
        ...(phone ? { minHeight: PHONE.tap, display: "flex", alignItems: "center", flex: "none" } : {}),
      }}
    >
      <RarityCorner rarity={rarity} w={0} radius={0} fit={PLAQUE_CORNER} quiet={phone} />
      {f !== null && (
        // One thing in the phone's row: loose there, the last word of a long name stood in a column of its own.
        <span>
          <NameLines face={f} />
          {props.twice && " \u00d72"}
        </span>
      )}
    </div>
  );
}
