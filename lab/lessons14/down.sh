for p in server vite; do kill $(cat /tmp/l14-$p.pid) 2>/dev/null; done
