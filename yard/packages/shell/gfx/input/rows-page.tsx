// A list of rows with the arrow under it (src/ui/ScrollMore.tsx): rows.touch.spec.ts bundles it into a blank page. The rows are
// no cards, and each stands in a box within a box, as a game lays them; `row` px high, `gap` px apart.

import { useRef } from "react";
import { createRoot } from "react-dom/client";
import { installTouchPage } from "../../src/theme/touch.ts";
import { ScrollMore } from "../../src/ui/ScrollMore.tsx";

/** `round`: so much of the page over the list and beside it is empty, and holds a card a press would drag. */
function List(props: { readonly rows: number; readonly row: number; readonly gap: number; readonly whole: boolean; readonly round?: number }) {
  const list = useRef<HTMLDivElement>(null), { round = 0 } = props;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", padding: `${round}px ${round}px 0 0` }}>
      {round > 0 && <i data-drags="" style={{ position: "absolute", right: 0, bottom: 0, width: round, height: round, touchAction: "none" }} />}
      <div ref={list} data-list="" style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
        <h2 style={{ margin: 0, height: 40 }}>Things</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: props.gap }}>
          {Array.from({ length: props.rows * 2 }, (_, i) => (
            <div key={i} data-row={i >> 1} style={{ height: props.row }}>
              <button type="button">Thing {i + 1}</button> <button type="button">9</button>
            </div>
          ))}
        </div>
      </div>
      <ScrollMore list={list} name="things" {...(props.whole ? { whole: "[data-row]" } : {})} />
    </div>
  );
}

export const draw = (props: Parameters<typeof List>[0]): void => {
  installTouchPage();
  createRoot(document.body.appendChild(document.createElement("div"))).render(<List {...props} />);
};
