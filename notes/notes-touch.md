# touch: Pelagic's interface is heard
06:41 begun. ~/wt/touch, branch pelagic/touch, trunk cd4dc20993 merged (has GameAudio.touch, f43a145cac).
Found: the trunk's new ceiling (shell audio/player.ts evenGain, ceiling.ts) breaks audio/mix.ts truePeak -26 (make-up gone: ~15 dB softer, bent flat at -26). To mend with the landing.
07:00 built, not yet landed: audio/touch.ts (rules), HANDS in cues.ts, HAND in patches.ts, mix.ts (truePeak -11.2, master -0.5, giveWay 0: same curve as before within 0.1 dB, measured in Chromium), touch.test.ts, client/test/heard.browser.ts (walk by mouse, prints what is heard, --tape). Live server: port 5743 (pid in /tmp/touch-live.pid). Scratch: /tmp/touch-x.
Left: extended walk (fish, shop, rest, deck, Rules), latency of a press, land, tape to ~/play/sound/.
Wanted from the shell: a game's own drag (a fish) marked so that it is lift/back too; `press` said before the page draws the step.
