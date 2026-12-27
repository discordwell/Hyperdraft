#!/bin/bash
# here.sh start|stop|restart-api : my own server of ~/wt/mend2-cats, api 8691, page 9695
W=~/wt/mend2-cats; L=~/lab/cats9
api() { cd $W; . ~/venv/bin/activate; HYPERDRAFT_STORAGE=$L/storage nohup uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8691 --log-level warning > $L/serve.log 2>&1 & echo $! > $L/api.pid; }
case $1 in
 start) api; cd $W/frontend; VITE_BACKEND_TARGET=http://127.0.0.1:8691 nohup npx vite --port 9695 --strictPort --host 127.0.0.1 > $L/vite.log 2>&1 & echo $! > $L/vite.pid;;
 api) kill $(cat $L/api.pid); sleep 2; api;;
 stop) kill $(cat $L/api.pid); pkill -f '[p]ort 9695';;
esac
