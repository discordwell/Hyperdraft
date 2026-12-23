import { useEffect, useRef } from "react";
import { sound } from "../../audio/door.ts";
import type { DoorName } from "../../audio/door.ts";

/**
 * What calls for him in a picture, a telephone or somebody at the door: heard `after` ms from when it is drawn, and again
 * after each of `again`, ms, for as long as it is there; `on` each time, for what is seen of it.
 */
export function Calls(props: { readonly by: DoorName; readonly after?: number; readonly again?: readonly number[]; readonly on?: () => void }) {
  const { by, after = 0 } = props, at = [after, ...(props.again ?? [])].join();
  const seen = useRef(props.on);
  seen.current = props.on;
  useEffect(() => {
    const call = () => {
      sound(by);
      seen.current?.();
    };
    let due = 0;
    const timers = at.split(",").map((ms) => ((due += Number(ms)) === 0 ? void call() : setTimeout(call, due)));
    return () => timers.forEach(clearTimeout);
  }, [by, at]);
  return null;
}
