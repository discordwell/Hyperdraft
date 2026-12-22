for f in "" "light_every=0" "s_income=2" "one_move=False" "dive_cost=0" "path=False" ; do timeout 400 python sim.py "$f" 4 3; done
