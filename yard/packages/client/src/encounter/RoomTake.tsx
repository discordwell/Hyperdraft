// The room as a target: a card with no one to pick is played by a press on the card, then one anywhere in the room.

import { useSnap, useStore } from "../shared/app/context.tsx";
import { useInputKind } from "../shared/app/input.ts";
import type { EncounterModel } from "./model.ts";
import { at } from "./place.ts";
import { raisedPlay } from "./targeting.ts";

/**
 * The room while a card with no one to pick is raised: a press anywhere in it plays the card, as a press on an enemy plays
 * the others. It says so in the middle of the room, but not on a phone, where the raised card and its own PLAY stand there.
 */
export function RoomTake(props: { readonly m: EncounterModel }) {
  const store = useStore();
  const key = raisedPlay(props.m, useSnap())?.find((o) => o.target === null)?.key;
  const touch = useInputKind() === "touch";
  if (key === undefined) return null;
  return (
    <div data-room-take={key} aria-hidden="true" onClick={() => store.press(key)} style={at(props.m.layout.stage, { zIndex: 1, cursor: "pointer" })}>
      {props.m.layout.phone !== true && <span className="display" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", padding: "6px 14px", whiteSpace: "nowrap", background: "var(--plate)", color: "var(--on-plate)", border: "var(--stroke) dashed var(--spot)" }}>
        {touch ? "TAP TO PLAY" : "CLICK TO PLAY"}
      </span>}
    </div>
  );
}
