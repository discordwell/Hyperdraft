for p in $(pgrep -u "$USER" -f 'uvicorn.*--port 8416'); do kill $p; done
rm -rf /tmp/hd-table-8416 /tmp/pm1 ~/wt/play-minecraft-1; pgrep -af 'port 8416' | head
