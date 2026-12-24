// A save this build does not load, said on the title: the player's sentence (`said`, game.ts SAVE_REFUSED), and the
// developer's reason (`why`) kept on the element and the console, never on the page.
import { useEffect } from "react";

export function SaveRefused(props: { readonly save: { readonly why: string; readonly said: string } }) {
  const { why, said } = props.save;
  useEffect(() => {
    console.info(`Save not loaded: ${why}.`);
  }, [why]);
  return (
    <p className="small" data-save-stale="true" data-why={why} style={{ margin: 0 }}>
      {said}
    </p>
  );
}
