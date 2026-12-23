# touch: Pelagic's interface is heard
06:41 begun. ~/wt/touch, branch pelagic/touch, trunk cd4dc20993 merged (has GameAudio.touch, f43a145cac).
Found: the trunk's new ceiling (shell audio/player.ts evenGain, ceiling.ts) breaks audio/mix.ts truePeak -26 (make-up gone: ~15 dB softer, bent flat at -26). To mend with the landing.
07:00 built, not yet landed: audio/touch.ts (rules), HANDS in cues.ts, HAND in patches.ts, mix.ts (truePeak -11.2, master -0.5, giveWay 0: same curve as before within 0.1 dB, measured in Chromium), touch.test.ts, client/test/heard.browser.ts (walk by mouse, prints what is heard, --tape). Live server: port 5743 (pid in /tmp/touch-live.pid). Scratch: /tmp/touch-x.
Left: extended walk (fish, shop, rest, deck, Rules), latency of a press, land, tape to ~/play/sound/.
Wanted from the shell: a game's own drag (a fish) marked so that it is lift/back too; `press` said before the page draws the step.
07:09 LANDED b16277047e (trunk b84db05538 in it). 07:14 walk --more: fish put in its place was silent (heldOf read only the orders the draft names): FIXED with client/test/heard.test.tsx.
07:30 on pelagic/touch, not landed: trunk 4097346390 and pelagic/screen merged; sayTouch wired (fish: board/water.tsx give/grab; pearls: stones.tsx; card out of an arm: ink.tsx; a card that cannot stay: deck.tsx onNo); deck card sent home/back = ui.put; turn.hunt starts 70 ms in. Press now +0..5 ms from the click, before the page's sound. Walks: /tmp/touch-x/walk3.log (first part, tape walk3.m4a, 0:00 is 9.73), walk4.log (--only-more).
Left: read walk4, client tests heard/water/deck, land, tape cut to ~/play/sound/, stop server 5743, report.
07:37 LANDED again: fish order, sayTouch wiring, deck, tape (~/play/sound/touch-walk.m4a + .txt). Last walk on the landed code: /tmp/touch-x/walk5.log. Left: read it, stop server 5743, report.
07:48 walk5 on the landed code: 0 faults. Server 5743 stopped. DONE; report sent.
