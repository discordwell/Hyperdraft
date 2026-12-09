# T7 r2 p0 looker-first-timer: notes

- Started 2026-12-09 11:58 CST. Late notes read: LN1..LN36. Lane: yard-trunk-lanes/graphics at 8bdc8dd32 (T7 r1 checkpoint + trunk merge).
- Round 1 lookers' and fixer's reports read: this round checks round 1's fixes as a newcomer and looks for what is still unclear or hidden.
- Built the lane head (8bdc8dd32, clean tree) into the session scratchpad (vite --outDir) and served it on a local port; one headless Chromium driven over CDP by mouse (drags, clicks, hovers).
- Played: Hard at 1440x900 (Wolves at the Fold, The Stones Get Up, The Ice Cave), then 1024x768 (Three Wolves, The Woken Bear, The Great Tor, into Act 2's first fight); resize sweep mid-fight (1280, 1920, 800, 1440, 1024); Settings (Names on); Regular at 1024, lost by empty Works ("The night goes on.").
- sim:runlog on the two logs: 2 runs, 97 decisions, 0 refused.
- Found so far:
  - A. Forecast never shows a lost move (Lampstone's shy, Pail's stone). Ice Cave turn 4, replayed in the engine: Lamp after Drive Home -> no shy, wolf tears 4x2; Lamp before -> wolf shies. Screen identical but for the Thaw's tag. Client turn.tsx outcomeOf reads hp/block only.
  - B. 1024: a block's mark row wraps; the wrapped chips (noise "This row wakes something", "Changes nothing", the seam's "4 bluesilver ore") lie under the laid card (elementFromPoint = the card). 1440 is fine.
  - C. A told arrival is drawn at a lone foe's size: 20-HP wolf bigger than the elite Thaw, ~1.7x its Wolves-at-the-Fold size (packOf counts waves, not noise arrivals).
  - D. Act 1 -> Act 2 with nothing on screen (live region only: "ACT TWO: THE SALT").
  - E. Names setting labels only intents and the seam; plate marks and card-face glyphs stay bare; white label on the Salt's pale ground.
  - F. Stand-ins: Woken Bear reads as a horse/dog; Thaw a blob; Tor a plain slab (boss).
  - G. Small: Rubble can be selected and every block lights as a target; "Rise" unexplained on the first intent; lost-move chip twice on a just-arrived wolf with no cause; laid cards drop their painting; rarity tooltips describe the mark ("A large corner and a star", "Rarer than a common").
  - Balance (routed A3): Hard Act 1 cleared; first two fights 0 damage.
- Late notes re-read: LN1..LN36, no new rows.
- Report written: results/T7/r2/p0/looker-first-timer.md (F1..F7). Browser and play server closed. Lane tree untouched.
- Late notes re-read before finishing: LN1..LN36, no new rows.
