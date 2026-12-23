import { useEffect } from "react";
import { sound } from "../../audio/door.ts";
import type { DoorName } from "../../audio/door.ts";

/** What calls for him in a picture, a telephone or somebody at the door: heard as it is drawn, and again after each of `again`, ms, for as long as it is there. */
export function Calls(props: { readonly by: DoorName; readonly again?: readonly number[] }) {
  const { by, again } = props, rest = again?.join() ?? "";
  useEffect(() => {
    sound(by);
    let after = 0;
    const timers = rest === "" ? [] : rest.split(",").map((ms) => setTimeout(() => sound(by), (after += Number(ms))));
    return () => timers.forEach(clearTimeout);
  }, [by, rest]);
  return null;
}
