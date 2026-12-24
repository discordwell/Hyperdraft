// The way out of the tutorial, in sight from its first moment: in its words, on a phone beside the corner's signs
// (Teach.tsx), and by itself while its fight is still on its way (shared/app/App.tsx). Escape does the same.

import { useStore } from "../../shared/app/context.tsx";
import { leave } from "./course.ts";

export function LeaveTutorial() {
  const store = useStore();
  return (
    <button type="button" className="teach-leave" data-control="lesson-skip" onClick={() => leave(store)}>
      LEAVE
    </button>
  );
}
