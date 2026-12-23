// The lamp comes up on what stands there: the dark over it goes as light and takes no press. A place he comes to is lit;
// it is never cut to.

import { useState } from "react";
import { usePace } from "../app/pace.ts";

export function LampUp() {
  const pace = usePace();
  const [up, setUp] = useState(false);
  return pace === 0 || up ? null : <div className="lamp-up dark" aria-hidden="true" onAnimationEnd={() => setUp(true)} />;
}
