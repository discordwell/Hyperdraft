import { useEffect } from "react";
import { sound } from "../../audio/door.ts";
import type { DoorName } from "../../audio/door.ts";
import { useSnap } from "../app/context.tsx";

/**
 * What calls for him in a picture, a telephone or somebody at the door: heard once the picture is seen, and again after
 * each of `again`, ms, for as long as it is there. The office stands behind the pictures between two acts already, and
 * nobody knocks behind those.
 */
export function Calls(props: { readonly by: DoorName; readonly again?: readonly number[] }) {
  const { by, again } = props, rest = again?.join() ?? "", s = useSnap(), behind = s.seam !== null || s.cutscene !== null || s.actCard !== null || s.prologue !== null;
  useEffect(() => {
    if (behind) return;
    sound(by);
    let after = 0;
    const timers = rest === "" ? [] : rest.split(",").map((ms) => setTimeout(() => sound(by), (after += Number(ms))));
    return () => timers.forEach(clearTimeout);
  }, [by, rest, behind]);
  return null;
}
