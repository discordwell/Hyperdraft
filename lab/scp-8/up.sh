#!/bin/bash
cd ~/wt/mend2-scp; (setsid $LEAD/bin/serve 8491 > /tmp/scp8-serve.log 2>&1 &)
cd frontend; (VITE_BACKEND_TARGET=http://127.0.0.1:8491 setsid npx vite --port 8492 --strictPort --host 127.0.0.1 > /tmp/scp8-vite.log 2>&1 &)
