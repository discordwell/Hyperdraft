cd ~/lab/fin7; . ~/venv/bin/activate
S="hold:Charging;to:pump:350;wait:1500;pull:-26:120;pull:26:120;wait:500;let;wait:1300;hold:Whale;to:cash:300;wait:1200;pull:20:140;wait:500;let;wait:900"
EVERY=120 COLS=8 WIDE=390 bash here.sh film phone 200 both-phone "$S" | grep heard
EVERY=120 COLS=8 WIDE=1000 bash here.sh film desk 200 both-desk "$S" | grep heard
~/bin/heavy timeout 100 node still.mjs phone 8971 b "go:/draft/finance;tap:First lesson;wait:9000;drag:Bull Calf>90,480;wait:2500;shot:l2;hold:Bull Calf>[data-place=pump];wait:900;shot:l3"
echo done
