while pgrep -x L >/dev/null; do sleep 1; done
cd ~/lab/strong-scp; ./L side T 160 "4000,2%n3.net!fix:1" "0,4!judge:j1.txt!fix:1!guest:2!gt1:3000!gt2:8000!read:read2.txt!inner:1" seed=77
