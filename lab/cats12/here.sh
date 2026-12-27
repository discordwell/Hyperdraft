#!/bin/bash
# here.sh start|api|stop : my own server of ~/wt/cats, api 8791, page 8795
W=~/wt/cats; L=~/lab/cats12
api() { cd $W; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures HYPERDRAFT_TABLE_DIR=/tmp/hd-table-8791; setsid nohup python ~/lab/cats12/stage12.py 8791 > $L/serve.log 2>&1 < /dev/null & echo $! > $L/api.pid; }
case $1 in
 start) api; cd $W/frontend; VITE_BACKEND_TARGET=http://127.0.0.1:8791 setsid nohup npx vite --port 8795 --strictPort --host 127.0.0.1 > $L/vite.log 2>&1 < /dev/null & echo $! > $L/vite.pid;;
 api) kill $(cat $L/api.pid); sleep 2; api;;
 stop) kill $(cat $L/api.pid); pkill -f '[p]ort 8795';;
esac
