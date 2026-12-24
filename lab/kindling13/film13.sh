#!/bin/bash
# film13.sh <out folder> "<page> desk|phone [back]"...   from here: the server must be up on machine 1 (BUILD=1 builds and serves first)
cd ~/wt/kin; F="$HOME/coordinator/bin/far -w 1"; P=9313
[ -n "$BUILD" ] && { $F bash -c "cd frontend && npx vite build 2>&1 | grep -iE 'error|built in'; pkill -f '[p]ort $P'; true"; $F -k serve $P | tail -2; ssh -F $WORKERS worker1 "for i in \$(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:$P/api/table/games && exit 0; sleep 1; done; echo no server"; }
o=$1; $F -s ~/lab/kindling13 -b ~/lab/kindling13/$o env PORT=$P K=$K FROM=$FROM TO=$TO bash ~/lab/kindling13/batch13.sh "$@"
