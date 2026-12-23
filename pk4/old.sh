cd /tmp/pk4old/frontend || exit 1; [ -e node_modules ] || ln -s ~/Hyperdraft/frontend/node_modules node_modules
export VITE_BACKEND_TARGET=http://127.0.0.1:8743; setsid nohup npx vite --host 127.0.0.1 --port 8744 --strictPort > /tmp/pk4/vite-old.log 2>&1 < /dev/null &
sleep 6; tail -3 /tmp/pk4/vite-old.log
