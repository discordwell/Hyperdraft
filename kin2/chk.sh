cd ~/wt/kin
MATCH=2e344df0e76044e6 node /tmp/kin2/act.mjs desk 2 g1 wait=3500 shot=end "tap=.kin-story-fall:nth-of-type(3)" wait=900 shot=back &
MATCH=2aee3eb125f84026 node /tmp/kin2/act.mjs phone 2 g2 wait=3500 shot=end &
node /tmp/kin2/act.mjs phone 900018 g3 "tap=Hold Fast@.3,.4" shot=tap &
wait
