// The IN PLAY rail (SPEC §4.2 `habits`): each Habit as a compact card under a
// double rule, as its face prints the type, its name at rest and its text its
// tooltip (screen look 5, defect 8, 2026-12-05: The Fix Is In printed its whole
// 16-word sentence at rest and a hand of ten reached 53 words); 4 show, then
// "+N MORE" opens the deck drawer. A Habit flashes here when it triggers.

import type { CardFaceView } from "@yard/core";
import { useStore } from "../shared/app/context.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { usePeek, withPeek } from "../shared/ui/Peek.tsx";
import { RarityCorner, rarityCornerRoom, rarityFrame, rarityOf } from "../shared/ui/card/rarity.tsx";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";

export function InPlayRail(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const { pv, layout, faceOf } = props.m;
  if (pv.habits.length === 0) return <div data-region="in-play" style={at({ ...layout.inPlay, h: 1 }, { pointerEvents: "none" })} />;
  return (
    <div data-region="in-play" style={at(layout.inPlay, { display: "flex", flexDirection: "column", gap: 4, zIndex: "var(--z-live)", height: "auto", maxHeight: layout.inPlay.h, overflow: "hidden" })}>
      <div className="enc-line enc-panel" style={{ alignSelf: "flex-start", padding: "0 4px", boxShadow: "none" }}>
        IN PLAY
      </div>
      {pv.habits.slice(0, 4).map((uid) => (
        <Habit key={uid} uid={uid} face={faceOf(uid)} />
      ))}
      {pv.habits.length > 4 && (
        <button type="button" onClick={() => store.openDrawer("deck")} style={{ minHeight: 28 }}>
          +{pv.habits.length - 4} MORE
        </button>
      )}
    </div>
  );
}

/** A rare's corner on a plaque, a line high (an uncommon's in proportion). */
const PLAQUE_CORNER = 20;

/**
 * One Habit in play: its name, its words a tooltip; a right click peeks at the card (shared/ui/Peek.tsx). It carries its
 * rarity as a face does, its sides in the rarity's frame ink and the printed corner on its top right (the tidy look,
 * 2026-12-06: 13 of the 20 rares are Habits, and in play they showed as plain name plaques; the owner, BRIEF 5.14:
 * "Also card rarity should have a visual indication").
 */
function Habit(props: { readonly uid: number; readonly face: CardFaceView | null }) {
  const content = useStore().game.content;
  const f = props.face;
  const name = `${f?.name ?? ""}${f?.upgraded === true ? "+" : ""}`;
  const tip = useTip({ title: name, line: f?.text ?? "" });
  // The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version"; a long-press
  // too (peek look, defect 4: a Habit's long-press opened only its tooltip).
  const peek = usePeek(f);
  const rarity = f === null ? "special" : rarityOf(content, f.card);
  const frame = rarityFrame(rarity);
  return (
    <div
      {...withPeek(tip, peek)}
      data-card-uid={props.uid}
      data-card={f?.card}
      data-habit-plaque="true"
      data-rarity={rarity}
      className="paper display"
      aria-label={`${name}. ${f?.text ?? ""}`}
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
      }}
    >
      <RarityCorner rarity={rarity} w={0} radius={0} fit={PLAQUE_CORNER} />
      {name}
    </div>
  );
}
