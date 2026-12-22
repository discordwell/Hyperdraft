while pgrep -x L >/dev/null; do sleep 1; done
cd ~/lab/strong-scp; H="4000,2%n3.net!fix:1!t_carry:1"; O="0,4!judge:j1.txt!fix:1!guest:2!gt1:3000!gt2:8000!t_carry:1"
TH=2 ./L side G 160 "$H" "$O!t_bias:.6!t_peek:.3!t_risk:4!t_last:1" seed=77; TH=2 ./L side T 160 "$H" "$O!read:read2.txt!inner:1" seed=77
