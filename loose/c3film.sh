cd ~/wt/server-look-3; export PATH=$LEAD/bin:$PATH; g=$1; shift
git fetch -q; git merge --ff-only origin/cards/main | tail -1; git log -1 --format='%h %cd %s'
far-film -w 3 "door $g desk" "$g desk 16 $1"
