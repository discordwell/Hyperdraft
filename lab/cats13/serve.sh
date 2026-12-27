#!/bin/bash
# serve.sh <port> : on the rented machine, a page of ~/wt/cats that follows every change (vite dev), for the films; no server behind it, the films answer for it
cd ~/wt/cats/frontend; exec npx vite --port $1 --strictPort --host 127.0.0.1
