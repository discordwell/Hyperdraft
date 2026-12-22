while pgrep -x L >/dev/null; do sleep 1; done
cd ~/lab/strong-scp; B='300,4!judge:j1.txt!fix:1!t_bias:.6!t_peek:.3'
./L side G 480 '600,2%n3.net!fix:1' "$B" "$B!t_risk:4" "$B!t_bias:.6" "$B!t_peek:.25" "$B!t_unknown:-.6" "300,2!judge:j1.txt!fix:1!t_bias:.6!t_peek:.3" "300,6!judge:j1.txt!fix:1!t_bias:.6!t_peek:.3" seed=8
