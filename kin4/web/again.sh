#!/bin/bash
# my own server on 8391, begun again with today's rules
pkill -f '[k]in4/web/app.py 8391'; sleep 1; exec /tmp/kin4/web/serve.sh 8391
