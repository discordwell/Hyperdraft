cd ~/lab/fin7; . ~/venv/bin/activate
for s in ${SIZES:-phone small side desk}; do DPR=2 ~/bin/heavy timeout 170 node still.mjs $s 8971 $1-$s "scene:212;shot:212;tap:Groundhog;tap:Magpie;wait:500;shot:212b;tap:.t-end;wait:900;shot:212c;scene:214;shot:214;scene:216;shot:216;scene:202;shot:202;scene:204;shot:204;scene:206;shot:206"; done
echo done
