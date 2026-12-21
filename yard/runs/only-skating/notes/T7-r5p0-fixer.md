# T7 r5 p0 fixer notes

- 2026-12-20 start. Lane: yard-trunk-lanes/only-skating/graphics. Read worker.md, brief, verifier report.
- Late notes read: 239 rows, LN257..LN669 (none new since verifier).
- Baseline: tsc client + client/test clean at 10c0ea97c. Client suite running.
- Finding 4 (plain parties on the 3D stage): Codex turn p1 started (codex exec gpt-6.3-astra xhigh, writes client/skin/ only),
  with a render service in my scratch. Added five bouts (render/theatre.ts) and the twelve portraits (render/page.ts) to the
  render page so it can see them.
- Plan next: phone gates (no-hover-only line hold; press-size UNDO, bar 44x43, debt 44x42, nested Bailiff sign, plates squeezed,
  Skate with her; phone-fits key words cut, act page scroll end, small card rules < 12, card names cut, scene words cut,
  key pictures past bottom, shop price), clipping Handplant, spot/kinds wiki (LN496/LN606), story captions marking terms,
  tests (counter LN615, Grip LN600, phone taps LN503), boss 999, scenes grimdark, cold-read list.
- Codex p1 done (2146 s): twelve rigs (parties.ts, limbs.ts, orders.ts, front.ts, masks.ts, shrine.ts, teeming.ts; cast.ts dispatch;
  pictures.ts heights; theatre.tsx rank fit). Renders opened: each party distinct, armed. Codex: tsc clean, vitest 83/83,
  preservation byte-equal.
- Phone fixes written (uncommitted): INTENT_ROOM = tap+4; hand card least width 106 (names), narrow spines show no name;
  rings stand on the plate's real top (FootStack), Ultimate as a ribbon in the ring; Skate with her beside Scuff; sticker's
  note beside UNDO; line's points are the line's own words (hold opens "Your line"); map key apart under the zine box on a
  phone (MapKey), key kinds anchor their terms with KIND_FOR; stop tips say what each kind is for.
- Harness misreadings found: phone walker scaleOf = rect.width/offsetWidth (integer) reads 12 px rules as 11.8-11.97 (ask to file);
  cutSideways ignores an auto scroller in between (fixed on our side by moving the key).
- Spots and kinds: TERM.spot; bar SpotKinds, line Spot, phone SpotCell anchor the spot term with each kind's KIND_FOR; key kinds
  anchor their terms (MapKey/KeyKind); stop tips say "spin for damage, grind for Block...".
- facts.tsx: the boss feat frames drawn at the run's own health (asDrawn), not 999 (finding 10).
- Phone intent: INTENT_ROOM = tap, TOP_ROOM 0, intent stands on the head; a lead perches only if Scuff stays >= h/14
  (phonePerchOf), else floor (the Receiver at the Last Park on small phones).
- Tests: client/test/fixer-r5.test.tsx (counter LN615, Grip LN600, phone taps LN503, intents, card width, Skate placement,
  line hold, ring ribbon, Receiver floor); mutation-checked: each break caught. phone.test zine geometry with keyApart;
  set-levels test reads phonePerchOf.
- Codex p2 running: the run's fifteen scenes as vigil panels (scene.<key>), keep as finals after review.
- Asks filed (harness): T7-phone-font-scale, T7-phone-scrolled-pictures, T7-title-settings-phone, T7-scene-phone, T7-story-terms.
- Ask filed: T7-plate-chip-phone (a wrapped plate's chip press area over its own bar).
- Codex p2 done (1986 s): fifteen scene panels (a1..a3 home/mid/late, seams a1-close..a4-open); kept as final/vigil/scene.<key>.webp
  (6.8 MB); keep.py skips the twelve parties' portraits (working renders; 2D keeps stand-ins). Render service stopped.
- Phone: rings a tap across with Ultimate ribbon and badge inside; intents lifted over rings (chipped-plate slack 62) and kept
  inside their plate's span; a Bailiff's god said in his Dues chip on a phone; sticker badges inside on a phone. Probes: only the
  shell's plate-chip overlap (T7-plate-chip-phone) left on the fight frames at four phone sizes.
- Gift's DON'T drawn into its picture (standins scrawl). Client suite 369 pass (sweep excluded). Next: pnpm gfx, screens, gate.
- Ask filed: T7-scroller-end. Phone line: the points cell is the line's control (hold at its middle opens Your line).
- Intent chip press box modelled (drawn 21, tap round it): INTENT_ROOM 33, lift by its 12 under; tests mutation-checked incl. receiver floor at 712x300 and tough health. Final gfx next.
- Final gfx (3100 s, load 25-120): typechecks, shell and client tests green; frames 147/163 pictures, 3 failing (the covered
  scene words, T7-covered-words); facts ok (33/33 plants); phone run 11 passed, 4 failed: every one a timeout (page.goto
  5 min; the whole run 20 min) under load.
- Gate on the final facts: phone-no-hover-only now passes; resize sweep run on the build, passes; fails: clipping (name fit),
  phone-fits (pictures in scrollers 91, font scale 48, title settings 4, scroller end 4, scene words 3), phone-press-size
  (rarity 137, plate chip 12, Velvet's Sign here 44.5x43 at 750x340 in last: mine, 1 px under her ring).
- Screens composing on the final build (screens-1.log).
- Phone play alone (chromium, load 66-85): 1 passed, 2 timed out in page.goto. Report written. Late notes re-read: 239 rows, none new.
