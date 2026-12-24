// The trophies a bench fight draws in its run bar: none on the bench itself, so it is drawn as it always was;
// games/bench-wiki hands one in (`BenchHeld`), whose words name a term, for the explanation grammar's walk of three
// levels (the kit's GRAMMAR.md rule 3).

import { createContext, useContext } from "react";
import type { Thing } from "../../src/ui/Offer.tsx";
import { ThingHeld } from "../../src/ui/Offer.tsx";

export const BenchHeld = createContext<readonly Thing[]>([]);

/** The trophies held, each its picture in the bar; nothing where none is. */
export function HeldThings(props: { readonly size?: number }) {
  const held = useContext(BenchHeld);
  if (held.length === 0) return null;
  return (
    <span data-region="held" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginLeft: 12 }}>
      {held.map((t) => (
        <ThingHeld key={t.picture} thing={t} {...(props.size === undefined ? {} : { size: props.size })} />
      ))}
    </span>
  );
}
