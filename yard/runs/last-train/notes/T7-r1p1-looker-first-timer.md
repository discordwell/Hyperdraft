# T7 r1 p1 looker-first-timer: notes

- Started 2026-12-15. Lane: the graphics lane of last-train. Scratch: the seat's scratch folder (printed by `pnpm yard stage scratch`).
- Late notes at first read: 58 rows, LN209 to LN395 (LN395 added after the brief's launch list).
- Lens: a first-time player who has read nothing.
- Slot waited ~20 min. Serving the lane's build from my own play server (run logs to my scratch); a driver holds one browser.
- Run 1, Regular, 1440x900: title -> 2 intro screens -> Yard Gate (Yard Bull) -> Heelers -> chart -> shop -> Brand Inspector (hard) -> Berth + reward -> Rustlers -> (boss next). Daisy 27/80 before the boss.
- Seen so far (to write up): click on a hand card lights flatcars, a click on them does nothing; Clinker never introduced; Drag tip says "rearmost cars", front car sits out; sitting-out cars drawn at full colour; Cinders count unclear; carriage/car/flatcar; "run" = train pass and whole run; "paints" never shown; "scrip"/"fitting" in chart tips; chart says day 2 "Passed" after the Heelers fight; Rustlers drawn twice on the chart; foes-aboard fights' foes stand in the field; hit intent never says if it lands on a car; two choices on one reward page, reward row unheaded; shop has no Cash Cow pictured; pink mark on chart unexplained; dying foe re-lays the train; text selected by a drag from a gap in the hand; highball absent with no car.
- Late notes re-read: 58 rows, LN209 to LN395, unchanged.
- Run 1 ended: lost the Hangman Express on turn 5 (losing ending seen). Run 2: Hard at 1024x768, Yard Gate won, reward, chart, two turns of the Heelers; deck drawer, settings and one resize checked.
- New at 1024: the Heelers' heads cover flatcars 1-3 and a drop there lays the card (probe by elementFromPoint).
- Click behaviour traced in client/fight.tsx: one-play cards are keyboard-only (PlayButton), multi-play cards are AimButtons; "Passed" traced to chart.tsx passedStop with no follow for an auto-entered fight; "scrip" traced to content money word.
- Browser and my play server closed. Console: no error or warning in either run.
- Report written: run/results/T7/r1/p1/looker-first-timer.md. Late notes at last read: 58 rows, LN209 to LN395, unchanged.
