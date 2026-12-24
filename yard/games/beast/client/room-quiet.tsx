// Tells the room whether a turn is being played (skin/quiet.ts), and draws nothing.

import { useEffect } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { quietBut } from "./skin/quiet.ts";

export function RoomQuiet(): null {
  const store = useStore();
  useEffect(() => quietBut(() => store.replayer.progress() !== null), [store]);
  return null;
}
