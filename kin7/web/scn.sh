#!/bin/bash
# scn.sh <tag> scene...   films scenes in slow motion, each to a sheet in ./shots
T=$1; shift; cd ~/wt/mend2-kindling; mkdir -p shots; export PORT=${PORT:-8411}; A="node /tmp/kin7/web/act.mjs"; S="$HOME/venv/bin/python /tmp/kin7/web/sheet.py"; K=${K:-5}
DBG='(() => { const r = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round) }; return { t: Math.round(performance.now()), card: [...document.querySelectorAll(".t-announce-card, .t-announce-face, .t-announce-words")].map(r), things: Object.fromEntries([...document.querySelectorAll("[data-thing]")].filter((e) => !e.closest("[data-hand]")).map((e) => [e.dataset.thing, r(e)])) } })()'
for s in "$@"; do case $s in
 blow) $A desk 920002 $T slow=$K drag="Twinblade>Nobody" go=blow,1600 up=0 cut=1; $S shots/$T-blow 60 --cols 6 --w 330;;
 small) $A desk 920004 $T slow=$K drag="Emberchick>Stormchaser" go=small,1600 up=0 cut=1; $S shots/$T-small 60 --cols 6 --w 330;;
 kill) $A desk 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=kill,2600 up=0 cut=1; $S shots/$T-kill 80 --cols 6 --w 330;;
 feed) $A desk 920008 $T slow=$K drag="Petal#2>Gatepaw" go=feed,1500 up=0 cut=1; $S shots/$T-feed 60 --cols 6 --w 330;;
 grow) $A desk 920008 $T hover=Gatepaw tap=.kin-step-in@.5,.12 wait=600 slow=$K go=grow,1800 tap=.kin-step-in@.5,.12 cut=1; $S shots/$T-grow 70 --cols 6 --w 330;;
 candle) $A desk 920010 $T slow=$K drag="Stormchaser>place:front_foe" go=candle,1800 up=0 cut=1; $S shots/$T-candle 60 --cols 6 --w 330;;
 win) $A desk 920012 $T slow=$K drag="Stormchaser>Fenwarden" go=win,9000 up=0 cut=1; $S shots/$T-win 220 --cols 6 --w 330;;
 lose) $A desk 920014 $T slow=$K go=lose,12000 tap=.t-end cut=1; $S shots/$T-lose 300 --cols 6 --w 330;;
 turn) $A desk 920004 $T slow=$K go=turn,6000 tap=.t-end cut=1; $S shots/$T-turn 170 --cols 6 --w 330;;
 pturn) $A phone 920006 $T slow=$K go=pturn,6000 tap=.t-end cut=1; $S shots/$T-pturn 200 --cols 8 --w 200;;
 zero) $A desk 920018 $T slow=$K drag="Windup>Stormchaser" go=zero,1400 up=0 cut=1; $S shots/$T-zero 60 --cols 6 --w 330;;
 temper) $A desk 920018 $T slow=$K drag="Temper>Windup" go=temper,1800 up=0 cut=1; $S shots/$T-temper 70 --cols 6 --w 330;;
 cracker) $A desk 920018 $T slow=$K drag="Firecracker>Stormchaser" go=cracker,2200 up=0 cut=1; $S shots/$T-cracker 80 --cols 6 --w 330;;
 aside) $A desk 920022 $T shot=as0 hover=Sizzle shot=as1 hover=Emberwing drag='Temper>Downy' shot=as2 up=0;;
 paside) $A phone 920022 $T shot=pas0 drag='Temper>Downy' shot=pas2 up=0;;
 theirs) $A desk 920024 $T slow=$K go=theirs,7200 tap=.t-end cut=1; $S shots/$T-theirs 75 --from 4600 --cols 6 --w 330;;
 aim) $A desk 920006 $T drag='Stormchaser>Fenwarden' shot=aim up=0; $A phone 920006 $T drag='Stormchaser>Fenwarden' shot=paim up=0;;
 spit) $A desk 920026 $T slow=$K drag='Temper>Sizzle' go=spit,1600 up=0 cut=1; $S shots/$T-spit 45 --from 200 --cols 6 --w 330;;
 fork) $A desk 920028 $T drag='Skyfork>Musketeer' up=1 slow=$K go=fork,2200 tap=Sizzle cut=1; $S shots/$T-fork 60 --from 200 --cols 6 --w 330;;
 home) $A desk 920030 $T slow=$K go=home,11500 tap=.t-end cut=1; $S shots/$T-home 45 --from 8300 --cols 6 --w 330;;
 take) $A desk 920020 $T drag="The Archive>860,250" slow=$K go=ask,2200 up=0 cut=1 slow=1 wait=800 slow=$K go=take,1200 tap=".kin-take@.5,.5" cut=1; $S shots/$T-ask 90 --cols 6 --w 330; $S shots/$T-take 60 --cols 6 --w 330;;
 ptake) $A phone 920020 $T drag="The Archive>190,330" slow=$K go=pask,2200 up=0 cut=1 slow=1 wait=800 shot=ptook tap=".kin-take@.5,.5" slow=$K go=ptake,1200 tap=".kin-take@.5,.5" cut=1; $S shots/$T-pask 110 --cols 8 --w 200; $S shots/$T-ptake 60 --cols 8 --w 200;;
 pcracker) $A phone 920018 $T slow=$K drag="Firecracker>Stormchaser" go=pcracker,2200 up=0 cut=1; $S shots/$T-pcracker 110 --cols 8 --w 200;;
 fkill) PACE=fast $A desk 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=fkill,2000 up=0 cut=1; $S shots/$T-fkill 60 --cols 6 --w 330;;
 rest) $A desk 920006 $T wait=1500 shot=rest; $A phone 920006 $T wait=1500 shot=prest;;
 open) DECKS=storm,fen $A desk 7 $T slow=$K drag="Bookdrop>place:front" go=open,6000 up=0 cut=1; $S shots/$T-open 170 --cols 6 --w 330;;
 popen) DECKS=storm,fen $A phone 7 $T slow=$K drag="Bookdrop>place:front" go=popen,6000 up=0 cut=1; $S shots/$T-popen 200 --cols 8 --w 200;;
 pour) $A desk 920044 $T slow=$K drag="Monsoon Wyrm>Fenwarden" go=pour,2000 up=0 cut=1; $S shots/$T-pour 60 --from 300 --cols 6 --w 330;;
 ppour) $A phone 920044 $T slow=$K drag="Monsoon Wyrm>Fenwarden" go=ppour,2000 up=0 cut=1; $S shots/$T-ppour 90 --from 300 --cols 8 --w 200;;
 feeds) $A desk 920050 $T slow=$K go=feeds,9000 tap=.t-end cut=1; $S shots/$T-feeds 170 --from 600 --cols 8 --w 300;;
 pfeeds) $A phone 920050 $T slow=$K go=pfeeds,9000 tap=.t-end cut=1; $S shots/$T-pfeeds 220 --from 600 --cols 10 --w 170;;
 wright) $A desk 920052 $T shot=hand hover="Three Halberds" slow=$K go=wright,5000 tap=.t-end cut=1; $S shots/$T-wright 100 --from 400 --cols 6 --w 400;;
 mywright) $A desk 920053 $T slow=$K drag="The Clockwright>Three Halberds" go=mywright,2600 up=0 cut=1; $S shots/$T-mywright 80 --cols 6 --w 400;;
 stirs) $A desk 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=stirs,3300 up=0 cut=1; $S shots/$T-stirs 55 --from 2150 --cols 6 --w 400 --crop .5,.35,1,.85;;
 large) $A desk 920052 $T hover="Gryphon Rider" wait=700 shot=large1 hover="Storm Glass" wait=700 shot=large2;;
 wcheer) $A desk 920054 $T slow=$K drag="The Fen King>Sparkwright" go=wcheer,3600 up=0 cut=1; $S shots/$T-wcheer 110 --cols 6 --w 400;;
 wfall) $A desk 920056 $T slow=$K drag="Stormchaser>The Clockwright" go=wfall,3600 up=0 cut=1; $S shots/$T-wfall 110 --cols 6 --w 400;;
 pwright) $A phone 920052 $T wait=600 shot=phand slow=$K go=pwright,5000 tap=.t-end cut=1; $S shots/$T-pwright 160 --from 400 --cols 10 --w 190;;
 pwfall) $A phone 920056 $T wait=600 shot=pwf slow=$K drag="Stormchaser>The Clockwright" go=pwfall,2400 up=0 cut=1; $S shots/$T-pwfall 100 --cols 10 --w 190;;
 swaps) DECKS=dawn,storm $A desk 920060 $T slow=$K drag="Emberchick>Bookdrop" go=swaps,9000 up=0 cut=1 log=9; $S shots/$T-swaps 150 --from 600 --cols 8 --w 300;;
 pswaps) DECKS=dawn,storm $A phone 920060 $T slow=$K drag="Emberchick>Bookdrop" go=pswaps,9000 up=0 cut=1; $S shots/$T-pswaps 200 --from 600 --cols 10 --w 170;;
 myswap) DECKS=storm,fen $A desk 920062 $T slow=$K drag="Sizzle>Skyfork" go=myswap,2600 up=0 cut=1 log=3; $S shots/$T-myswap 70 --cols 8 --w 300;;
 dbg) for q in 920064 920066; do DECKS=dawn,storm $A desk $q $T slow=4 tap=.t-end wait=3600 eval="$DBG" wait=1200 eval="$DBG" wait=1200 eval="$DBG" log=3; done;;
 temps) DECKS=dawn,storm $A desk 920064 $T slow=$K go=temps,6000 tap=.t-end cut=1 log=6; $S shots/$T-temps 110 --from 500 --cols 8 --w 300;;
 ptemps) DECKS=dawn,storm $A phone 920064 $T slow=$K go=ptemps,6000 tap=.t-end cut=1; $S shots/$T-ptemps 130 --from 500 --cols 10 --w 170;;
 bell) DECKS=dawn,storm $A desk 920066 $T slow=$K go=bell,10000 tap=.t-end cut=1 log=9; $S shots/$T-bell 180 --from 500 --cols 8 --w 300;;
 pbell) DECKS=dawn,storm $A phone 920066 $T slow=$K go=pbell,10000 tap=.t-end cut=1; $S shots/$T-pbell 230 --from 500 --cols 10 --w 170;;
 kb1) DSF=2 $A phone 920070 $T shot=kbare; DSF=2 $A phone 920076 $T shot=kbench; PHONE=360x640 DSF=2 $A phone 920070 $T shot=kbare360; PHONE=360x640 DSF=2 $A phone 920076 $T shot=kbench360; PHONE=844x390 DSF=2 $A phone 920076 $T shot=kbenchside; PHONE=844x390 DSF=2 $A phone 920070 $T shot=kbareside; $A desk 920070 $T shot=kbare1; $A desk 920076 $T shot=kbench1;;
 kb2) DSF=2 $A phone 920078 $T shot=kmarks drag="Monsoon Wyrm>Fenwarden" shot=ksplash up=0; DSF=2 $A phone 920076 $T down=".kin-form[data-who=you]@.5,.35" wait=900 shot=kheld up=1;
   DSF=2 $A phone 920070 $T down=".kin-bare@.5,.5" wait=900 shot=kheldbare up=1 tap=Sizzle shot=ktap1 tap=place:front wait=900 shot=ktap2 board=1; DSF=2 $A phone 920071 $T drag="Stormchaser>place:front_foe" shot=kdrag up=1 wait=1500 board=1; $A desk 920071 $T hover=".kin-bare" eval="document.elementFromPoint(1106,640)?.closest('[title]')?.title" tap=Stormchaser tap=place:front_foe shot=kdesk1 wait=400 tap=place:front_foe wait=1500 board=1;;
 kb3) $A phone 920078 $T shot=kmarks drag="Monsoon Wyrm>Fenwarden" shot=ksplash up=0; PHONE=360x640 $A phone 920078 $T drag="Monsoon Wyrm>Fenwarden" shot=ksplash360 up=0; PHONE=360x640 $A phone 920070 $T shot=kbare360;
   $A phone 920080 $T tap=Stormchaser shot=ktapA tap=place:front_foe shot=ktapB tap=place:front_foe wait=2500 board=1; $A desk 920080 $T hover=".kin-bare" shot=kdesk0 eval="document.elementFromPoint(1106,650)?.closest('[title]')?.title ?? document.elementFromPoint(1106,650)?.className" drag="Stormchaser>place:front_foe" shot=kdesk1 up=1 wait=2500 board=1; PHONE=844x390 $A phone 7 $T wait=1500 shot=kopenside; DECKS=dawn,storm $A phone 7 $T wait=500 eval="document.querySelector('.kin-rings').title" shot=kopenphone;;
 kb4) $A desk 920080 $T drag="Stormchaser>place:front_foe" shot=kd1 up=0; $A desk 920008 $T drag="Gatepaw>800,420" shot=kd2 up=0; $A desk 920008 $T drag="Ghost of Quillkit>700,560" shot=kd3 up=0; $A phone 920080 $T drag="Stormchaser>place:front_foe" shot=kd4 up=0; $A phone 920078 $T drag="Monsoon Wyrm>Fenwarden" shot=ksplash up=0;;
 kb6) $A desk 920070 $T hover=.kin-bare shot=kf1 eval="document.querySelector(\".t-strip,.t-read,.t-inspect\")?.innerText"; PHONE=390x844 $A phone 920070 $T down=.kin-bare wait=900 shot=kf2 up=1 shot=kf3; PHONE=360x640 $A phone 920080 $T down=.kin-bare wait=900 shot=kf4 up=1; PHONE=844x390 $A phone 920070 $T down=.kin-bare wait=900 shot=kf5 up=1;;
 kb8) for z in 390x844 844x390; do PHONE=$z $A phone 920006 $T-$z down=.kin-shade@.35,.3 wait=900 shot=kh1 up=1; done;;
 kb7) DSF=2 DECKS=storm,fen $A phone 7 $T wait=1500 shot=kg1 down=.kin-rings@.5,.4 wait=900 shot=kg2 up=1; DECKS=storm,fen $A desk 7 $T wait=1500 shot=kg3 hover=.kin-rings@.5,.4 shot=kg4; PHONE=390x844 $A phone 920006 $T shot=kg5 down=.kin-shadow wait=900 shot=kg6 up=1;;
 kb5) $A desk 920080 $T drag="Stormchaser>place:front_foe" shot=kd1 up=0; $A desk 920006 $T wait=800 shot=desk; $A desk 920070 $T drag="Sizzle>place:front" shot=kd2 up=1 wait=1500 shot=kd3 board=1; $A phone 920070 $T drag="Sizzle>place:front" shot=kd4 up=1 wait=1500 shot=kd5;;
 kopen) DECKS=storm,fen DSF=2 $A phone 7 $T wait=1500 shot=kopen; DECKS=storm,fen $A desk 7 $T wait=1500 shot=kopen1;;
 dew) $A desk 920072 $T slow=$K go=dew,6000 tap=.t-end cut=1 log=6; $S shots/$T-dew 90 --from 1200 --cols 8 --w 300;;
 pdew) $A phone 920072 $T slow=$K go=pdew,6000 tap=.t-end cut=1; $S shots/$T-pdew 90 --from 1200 --cols 10 --w 190;;
 harvest) $A desk 920082 $T slow=$K go=harvest,6000 tap=.t-end cut=1 log=6; $S shots/$T-harvest 90 --from 1200 --cols 8 --w 300;;
 pharvest) $A phone 920082 $T slow=$K go=pharvest,6000 tap=.t-end cut=1; $S shots/$T-pharvest 90 --from 1200 --cols 10 --w 190;;
 dew1) $A desk 920074 $T slow=$K go=dew1,6000 tap=.t-end cut=1 log=6; $S shots/$T-dew1 90 --from 1200 --cols 8 --w 300;;
 long) node /tmp/kin7/web/start.mjs desk $T 9000; $S shots/$T-start 250 --cols 6 --w 330;;
 hang) $A desk 920032 $T slow=$K drag="The Red Tent>place:place" go=hang,1500 up=0 cut=1; $S shots/$T-hang 50 --cols 6 --w 330;;
 phang) $A phone 920032 $T slow=$K drag="The Red Tent>place:place" go=phang,1500 up=0 cut=1; $S shots/$T-phang 70 --cols 8 --w 200;;
 thang) $A desk 920034 $T slow=$K go=thang,8000 tap=.t-end cut=1; $S shots/$T-thang 200 --cols 6 --w 330;;
 pwin) $A phone 920012 $T slow=$K drag="Stormchaser>Fenwarden" go=pwin,5000 up=0 cut=1; $S shots/$T-pwin 200 --cols 8 --w 200;;
 plose) $A phone 920014 $T slow=$K go=plose,6500 tap=.t-end cut=1; $S shots/$T-plose 250 --cols 8 --w 200;;
 trel) $A desk 920036 $T slow=$K go=trel,6500 tap=.t-end cut=1; $S shots/$T-trel 120 --from 1500 --cols 6 --w 330;;
 lay) $A desk 920016 $T slow=$K drag="Emberchick>place:front" go=lay,1300 up=0 cut=1; $S shots/$T-lay 50 --cols 6 --w 330;;
 bench) $A desk 920004 $T slow=$K drag="Musketeer>place:bench" go=bench,1300 up=0 cut=1; $S shots/$T-bench 50 --cols 6 --w 330;;
 psmall) $A phone 920004 $T slow=$K drag="Emberchick>Stormchaser" go=psmall,1600 up=0 cut=1; $S shots/$T-psmall 80 --cols 8 --w 200;;
 pkill) $A phone 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=pkill,2600 up=0 cut=1; $S shots/$T-pkill 110 --cols 8 --w 200;;
 start) node /tmp/kin7/web/start.mjs desk $T; for x in door:200 deck:80 start:200; do $S shots/$T-${x%:*} ${x#*:} --cols 6 --w 330; done;;
 pstart) node /tmp/kin7/web/start.mjs phone $T; for x in pdoor:200 pdeck:80 pstart:200; do $S shots/$T-${x%:*} ${x#*:} --cols 8 --w 200; done;;
 pgrow) $A phone 920008 $T tap=Gatepaw tap=.kin-step-in@.5,.12 wait=600 slow=$K go=pgrow,1800 tap=.kin-step-in@.5,.12 cut=1; $S shots/$T-pgrow 80 --cols 8 --w 200;;
esac
 case $s in theirs) mkdir -p shots/$T-$s-near; cp shots/$T-$s/*.jpg shots/$T-$s-near/; $S shots/$T-$s-near 25 --from 4700 --to 5150 --crop 0,.15,.5,.75 --cols 5 --w 400; $S shots/$T-$s 40 --from 2700 --to 3600 --crop 0,.1,1,.95 --cols 5 --w 400;; cracker) mkdir -p shots/$T-$s-near; cp shots/$T-$s/*.jpg shots/$T-$s-near/; $S shots/$T-$s-near 30 --from 200 --to 1000 --crop .3,.2,.85,.85 --cols 6 --w 330;; lay|feed) mkdir -p shots/$T-$s-near; cp shots/$T-$s/*.jpg shots/$T-$s-near/; $S shots/$T-$s-near 25 --from 0 --to 620 --crop .02,.2,.5,.95 --cols 6 --w 330;; blow|small|kill|candle) mkdir -p shots/$T-$s-near; cp shots/$T-$s/*.jpg shots/$T-$s-near/; $S shots/$T-$s-near 45 --from 300 --to 1100 --crop .22,.15,.88,.8 --cols 4 --w 500;; esac
done; rm -rf shots/$T-*-near

