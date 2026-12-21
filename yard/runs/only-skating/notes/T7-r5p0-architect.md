# T7 r5 p0 architect notes

- Started. Lane: the graphics lane of only-skating (`pnpm yard stage where T7`). Scratch from `pnpm yard stage scratch`.
- Late notes read at start: 239 rows, last LN669.
- Read: worker.md, the brief, the recipe (yard/notes/harness-X5.md), r1's architect report, T6 r5 revise/confirm, T4 r4 architect/verifier/unit-14-client, packet-vigil.md sections 1-11, open asks to graphics (T2-client-pins, T3-park-bailiffs, T3-page-adds, T4-card-poses).
- Base: lane at b970a9691 (T4 r4 merged; T2 r5, T3 r5, T6 r5 in). Client tsc clean on both projects. RENDERER null; art.tsx still draws hot-rose finals; vigil finals (78, committed) and the Theatre (client/skin/theatre.tsx) unused by the client.
- Shell: terms (hover popout, click wiki) exist for a game that hands GameTerms; no right-click hold, nesting, or upgrade peek (LN528/536/537): asks to harness needed. Act 4 not dealt by core (T2-fourth-act open).
- Pressure Flip no longer takes a foe (cards.ts): LN503's class is the play gesture (click or drag) and targets shown while held.
- Art handoff written first, content as it stands: `run/results/T7/r5/p0/art-handoff.{json,md}`: style vigil, 235 keys, 51 with a final, 184 with nothing, 27 finals no key names.
- Shape decided: 7 units (story, look, fight, pages, phone, words, frames) + integrator. Contract changes go in `client/shape.tsx`: places and plates (vigil keys), the sets' levels (SET, from packet 4), Scuff's art with her gods (heroArt), the forms (desk, phone), phone pages type, the terms' ids (TERM), the upgrade peek types, COMPOSED adds `last` and `offer`.
- Asks to file: T7-held-tips (LN536, LN537), T7-upgrade-peek (LN528, shell-wide), T7-removal-back (LN539, core).
- Late notes re-read: 239 rows, last LN669, unchanged.
- Contract written in the lane: `client/shape.tsx` (PLACES, PLATE, placeOfFight, SET, FEET_DROP, DRAWN_SHARE, heroArt, heroGodsOf, ART.plate by place, COMPOSED + last + offer, FORMS_LAID, PhonePages, TERM, UpgradesOf, PeekHandle, LayoutOf's place); stubs `client/phone/{table.ts,fight.tsx,pages.tsx}`, `client/peek.tsx`, `turn.tsx upgradesOf`; `client/test/shape.test.tsx` 4 new tests (10 pass); game.json lanes.graphics + `wiki/terms.ts`. tsc clean on both client projects.
- Asks filed: T7-held-tips, T7-upgrade-peek, T7-removal-back (all to harness).
- Late notes re-read: 239 rows, last LN669, unchanged. Next: the report.
- Late notes re-read before finishing: 239 rows, last LN669, unchanged. Report written: run/results/T7/r5/p0/architect.md.
