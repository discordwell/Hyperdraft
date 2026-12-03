// The end of the guided wine cellar (SPEC §11.1): it grants nothing and does
// not count as a run, so once the case is over it offers START A RUN.

import { useStore } from "../../shared/app/context.tsx";

export function GuidedEnd() {
  const store = useStore();
  return (
    <div data-region="guided-end" className="col" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center", gap: 12 }}>
      <h2>THE CELLAR IS CLOSED</h2>
      <button type="button" data-control="start-run" onClick={() => store.openNewRun()}>
        START A RUN
      </button>
      <button type="button" onClick={() => store.toTitle()}>
        TITLE
      </button>
    </div>
  );
}
