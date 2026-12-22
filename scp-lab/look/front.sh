#!/bin/bash
cd ~/wt/scp; $LEAD/bin/far bash -c "cd frontend && npx vite build 2>&1 | tail -1"
