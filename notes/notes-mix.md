# mix: all the sounds of Pelagic measured together
10:18 begun. ~/wt/mix, pelagic/mix from bd127832d6.
Tools in ~/play/mix/lab: capture.ts (page's own held clock, what it asks its audio for, scenes/*.json; list all.txt), render.ts (every take), meas.py (table), solo.py (LUFS 125 ms alone), mixdown.ts (the page's own chain offline, STEMS=1), place.py (in place), sheet.py (picture). Before: ~/play/mix/before (table before.txt).
10:33 found, alone (LUFS over 125 ms at the limiter): wind-ups louder than the blows they bring (hunt.comes -11.6 over maren.light -13.6; works.boil -9.8, jet -10 over hit -15); strike.light -16.7 is under a card drawn (-15), lay (-11.5), eat (-8 to -12), join.big (-7); blow's patches begin 20 to 41 ms before their contact, so contact is late; boss's shape going by (-6.6) louder than its coming (-9 to -13); fight.won -7.9 as loud as a heavy blow.
Plan: targets by class -> levels; contact at 0 ms in every blow; Maren's blow as SoundAsk by n with small changes (blow.ts); ease 2 to 5 kHz rings; longer tails; ringOn; then test of the order.
## 11:06 UTC
- LANDED facbc1380d (loudness by class, contact at 0, tails, heardOnHer, order.test.ts), 8d64145173 (music ends with the last blow and with her fall, quiet before a boss, drips, murmurs, vent). Whole client suite 605/605 on w3 at facbc1380d.
- Captures: ~/play/mix/cap-before, cap-now (oncam.sh LIST DIST OUT WORKER, from a built page: /tmp/mix-dist/before|now|now2). mixdown.ts runs in Node now; ENDS=1 for the music's end. Sheets: ~/play/mix/sheets.
- ringOn NOT taken: what is laid behind a cue (SoundAsk.after) would then come after a press has gone past it. Wish for the shell: on a skip let what has begun ring out, and drop what has not.
- Left: other bosses' ways in, card up/let go, lesson right/wrong, bed under growing danger, final loudness (rec.ts), sheets for each changed sound, final list.
## 11:20 UTC
- LANDED 31aabf9b61. audit.py over 23 scenes: 68 blows, 44 breaks of the order before, 1 now (a hit of 4 beside the hiss of a harder one in the same moment). Sims 0.9 LU quieter, record of three turns 1.0 louder.
- capture lists need 'wait 50' after each roll, or the next load hangs on the held clock.
- 11:47 landed: guard.heavy, heardOnGuard (client/blow.ts heardOn), strikesIn().hard. Sheet guards.png, boss-3.png. The whole client suite runs on w3 (/tmp/mix-client4.log). Left: read that, stop my servers (/tmp/mix-*.pid), last message.
- 12:13 landed ce7104eaee: the critic's three (ADDENDUM-173): master 8 / truePeak -3.5; looms: SINKS 0.25, SHOWS 0.06, big 1180, boss.nears from 0; ui.teeth + ui.refused. Session recorder: ~/play/mix/lab/session.sh DIST NAME SECONDS WORKER (tape in ~/play/mix/sessions). Whole client suite: /tmp/mix-client5.log (w2). Films of the shadow: ~/play/mix/cap-nowB/boss-*.jpg.
- 12:40 done: on pelagic/screen e3387fcb0d. Sessions: s-1, s-2 at master 8 (-19.2, -19.9), s-3 at 7.5 (-20.9, peak -4.0). Table of all 169 sounds: ~/play/mix/table.tsv (as with the old master 9.5, so before and now compare). Films: ~/play/mix/film/boss-1.mp4, boss-2b.mp4. Left: the bed does not change with danger; a press that hurries cuts what sounds.
