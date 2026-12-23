cd ~/lab/fin7; . ~/venv/bin/activate
one() { DPR=2 ~/bin/heavy timeout 90 node still.mjs $1 8971 $2 "$3"; }
one phone v-pump "scene:200;hold:Charging Bull>[data-place=pump];wait:900;shot:p"
one phone v-coin "scene:200;hold:Whale>[data-place=cash];wait:900;shot:p"
one phone v-block "scene:212;tap:Groundhog;tap:Magpie;wait:500;shot:p;tap:.t-undo;wait:500;shot:back"
one small v-block "scene:212;tap:Groundhog;tap:Magpie;wait:500;shot:s"
one desk v-coin "scene:200;hold:Whale>[data-place=cash];wait:900;shot:d"
echo done
