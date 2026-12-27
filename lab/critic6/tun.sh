#!/bin/bash
exec ssh -F $WORKERS -N -o ExitOnForwardFailure=yes -L 8878:127.0.0.1:8878 worker1
