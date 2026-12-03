// NEW RUN, then REGULAR or HARD (SPEC §7.9). The seed is the client's to pick;
// the test hooks take seeds (§14).

import { useStore } from "../shared/app/context.tsx";
import { skin } from "../shared/theme/skin-a.ts";

export function NewRun() {
  const store = useStore();
  return (
    <div data-region="new-run" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 12 }}>
      <h2>NEW RUN</h2>
      <button type="button" data-control="regular" onClick={() => store.newRun("regular")}>
        REGULAR
      </button>
      <button type="button" data-control="hard" onClick={() => store.newRun("hard")}>
        HARD
      </button>
      <div className="small">
        The rules are on the wiki's <a href={`${skin.wikiHref.replace(/index\.html$/, "")}difficulty.html`}>difficulty page</a>.
      </div>
      <button type="button" onClick={() => store.toTitle()}>
        BACK
      </button>
    </div>
  );
}
