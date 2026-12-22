cd ~/wt/kin; export DECKS=dawn,storm; mkdir -p shots
A="node /tmp/kin3/web/act.mjs"
$A desk 900030 mid shot=1 hover='Emberchick' shot=2 hover='place:form_helmbeak' shot=3 'drag=Emberchick>place:front' shot=4 &
$A desk 900032 after shot=1 &
$A phone 900030 pmid shot=1 'drag=Emberchick>place:front' shot=2 &
$A phone 900034 pvast shot=1 &
wait
$A desk 900034 vast shot=1 &
$A desk 900036 way hover='Emberchick' shot=1 to='place:form_helmbeak' shot=2 wait=600 shot=3 &
wait
