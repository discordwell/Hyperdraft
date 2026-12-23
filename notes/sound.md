# sound (branch moth/sound, checkout ~/w/sound), started 2026-12-22 06:05 UTC
Plan: effects drawn in page from patches (yard's way, like beast/delve), beds DRAWN too (GameAudio bed {seconds, draw}) so no files, no loop gap.
Shell changes wanted (small, general): event/beat rule gets `at` (cue, view, obs, before) and may answer {sound, rate, gain, after} or a list; bed() may answer a list; drawn beds: tail folded over head, own rate, kept once drawn, old plays until new is drawn; duck; page() sound.
## Decided 06:25
Shell (general, absent by default): Beat kind "sound" {sound, rate, gain, after, dip} (takes no time; from the cue table, which sees view/obs/before) ; GameAudio.bed may answer a list; drawn beds {seconds, tail, rate, draw}, kept once drawn, old plays till new is drawn, same-length loops join in step; mix.ringOn (a skipped replay's sounds play out); page(from,to) sound; BedAt.part. Harness hear.tsx follows.
Game: client/audio/{index,cues,kit,blows,light,things,voices,sea,music}.ts ; cues wrapped in index.tsx (`heard(cues)`), beats.tsx untouched. wick.ts observe gains `played` (plays this turn) for the climb.
Beds: sea.1/2/3 by act, cove (fire) at rest, theme on title+ending, boss.1/2/3 + .late layer under half health.
Key: D everywhere (minor pentatonic D F G A C for the climbing notes).
Levels: other games' beds -18 LUFS in file, gains music -6 master -3; effects peak -10, ui -16, momentary 12 under.
## State 06:50 (branch moth/sound)
Committed: client/audio/{kit,light,blows,things,voices,sea,music,table,cues,index,render,picture}.ts, wired in index.tsx (heard(cues), audio); wick observe gains played; shell: sound beats, bed lists, drawn loops kept/tail/rate, soon(), page(), ringOn; harness hear.tsx.
Tools: ~/moth-notes/{sound-run.ts,recinit.js,craft.ts,mask.ts,row.ts,zoom.ts,curve.ts,rec.js}. w2: moth-notes/run4 (whole run at normal speed, recorded fight by fight), t15 (15-play turn on act-3 keeper).
Next: read run4's log + recordings, fix what is wrong, merge, report.
## 07:08
w2 run4 done: whole run seed 4 regular, 1725 sounds of 61 kinds, 0 faults, lost to the last keeper; recordings in ~/moth-notes/rec/run4. Queued on w2: boss17, sea17 (17-play turns, end on one). After: read them, merge, StructuredOutput.
## 07:30
Merged mothlight/main; the interim shared sound (Moil, credits page) removed, ours in its place; audio/table.ts feeds audio.report. Browser: win (rec/win) and 17-play turn (rec/sea17b) on 09581cb14, all played, 0 faults. Done; reporting.
## 07:55 second agent: mending the checker's 14 findings (merged origin/mothlight/main 4d48db48b clean)
Plan: shell: beds follow the SHOWN state; first bed of a page = its ground (stays till the next ground is drawn), the others leave at once; layers join only the loop they name; `alone` on a sound (no tune starts before it is over); drawn loops ready before the first press. Game: sea.2 without hymn under a keeper; F# only once a fight is won; climb from 4th play; strays fade; weights by share; bells rest one lead; cove/sea.3 up; blows brighter; END TURN, NEW RUN heard; foes' voices not every turn.
## 08:02 shell changes committed (4098c22fc) + groundUnder; game changes written, 31 client tests pass. Tools in ~/moth-notes/sound/tools (laid.ts prints a step's sounds with times; loops.ts/lp.py/bands.py/takes.py measure; run with ~/sc-venv/bin/python3). New measures in ~/moth-notes/sound/new/out. Next: audio.heard check, browser on w2 (fight + boss + win + leave), clash check of keeper.2, listen by spectrogram, commit, report.
## 08:08 game committed f3dda9803. On w2: ~/ss (my copy of the checker's scenes, driver 47915; ~/ss/check/all.sh leave win lose). leave: right (bells fade at the click, ferry begins when they are gone). win: right (tune goes at the fall, ferry waits for the figure). Loop set-up blocks the page 0.1-0.45 s on the busy worker: making bed draws yield (async draw, Desk.rest).
## 08:20 done: all of the checker's list but the refused card's sound and the 12 soft starts. Final build played on w2 (two act-1 fights, Mother of Bells won, a 19-play turn, last keeper won, lost, leaving to the title): logs in w2:ss, recordings in ~/moth-notes/sound/rec2. Report.
