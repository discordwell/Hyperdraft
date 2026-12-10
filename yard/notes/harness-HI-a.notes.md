# Harness unit HI-A: notes

Progress, appended as I go. Continue from here if this file exists.

- 2026-12-09 start: branch yard-hi-a at 8ebb1e85b. Reading HH report, HH check, hh-check notes, HG report, asks, T7 journal.
- read: HH report, HH check, hh-check notes; live asks (7 open to harness: mine is T7-cold-read-seat; narrate-felled,
  undo-start, shield-digits, fall-cut, unread-name, knock-edge are packages/shell+protocol = builder B's).
- journal: T7 r3 opened by r2's 6 items (art.screens band item among them), r5 by r4's 3 items (cold read waits;
  art.screens band item + last foe's walk). Live T7: r5 running, loop look 2, band 0.
- design for 1+2: open items carry `ask` (ids, [] when none) and `band` (a check id, "" when none), both required
  by the OPEN schema in common.js; found stays lenient. parseResult never reads `what` for ids. afterGate: an ask
  not filed, a band not failing (or not a band) at this gate, or both on one item -> fix round. Band items leave the
  look defects; the band round's why carries their words once. Legacy results (no field) read as the lane's own.
