// The lamp comes up on what stands there: the dark over it goes as light and takes no press. A place he comes to is lit;
// it is never cut to.

import { useState } from "react";
import { usePace } from "../app/pace.ts";

/** `from`: how dark it is as it begins (theme/css.ts `.lamp-up`), where all of black is too much. */
export function LampUp(props: { readonly from?: number }) {
  const pace = usePace();
  const [up, setUp] = useState(false);
  return pace === 0 || up ? null : <div className="lamp-up dark" aria-hidden="true" style={props.from === undefined ? undefined : { ["--from" as string]: props.from }} onAnimationEnd={() => setUp(true)} />;
}
