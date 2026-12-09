#!/bin/sh
# Run a heavy job on a shared box inside a memory budget (2026-12-09). Seven model processes on a shared server took 10-14 GB
# with no limit, the box swapped for 2.5 hours, and another project's Colab runtimes were lost because their launchers
# could not check in. Here every heavy job runs in one user slice (gw-heavy.slice) whose total is capped (HEAVY_BUDGET,
# default 8G; swap 0): a job that outgrows the budget is killed on its own, the box and everyone else's work carry on.
#   heavy.sh [--mem 2G] command args...      (--mem: a cap for this one job as well)
# The budget is set at runtime only (gone after a reboot); `systemctl --user show gw-heavy.slice -p MemoryCurrent` shows use.
set -u
MEM=""
[ "${1:-}" = "--mem" ] && { MEM="$2"; shift 2; }
systemctl --user set-property --runtime gw-heavy.slice MemoryMax="${HEAVY_BUDGET:-8G}" MemorySwapMax=0 || { echo "heavy.sh: no user systemd here; refusing to run without a budget" >&2; exit 3; }
if [ -n "$MEM" ]; then
  exec systemd-run --user --scope --slice=gw-heavy.slice -p MemoryMax="$MEM" -p MemorySwapMax=0 --quiet "$@"
fi
exec systemd-run --user --scope --slice=gw-heavy.slice --quiet "$@"
