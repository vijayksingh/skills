# The check-in (colab-gpu-runs, rule 5): run every few minutes from the launcher,
#   colab exec -s NAME -f kit/checkin.py --env WORK=/content/w --env STREAM=0 --timeout 90
# Prints "alive job-running" or "alive job-stopped", the job's stages file and its last log line. With STREAM=N it
# keeps printing for N seconds (every 30 s), so the kernel stays active for most of the interval.
import os
import time

work = os.environ.get("WORK", "/content/w")
stream = int(os.environ.get("STREAM", "0"))


def report():
    pid = int(open(f"{work}/job.pid").read()) if os.path.exists(f"{work}/job.pid") else 0
    running = bool(pid) and os.path.exists(f"/proc/{pid}")
    print("alive", "job-running" if running else "job-stopped", flush=True)
    if os.path.exists(f"{work}/stages.log"):
        print(open(f"{work}/stages.log").read().strip(), flush=True)
    if os.path.exists(f"{work}/job.log"):
        lines = open(f"{work}/job.log", errors="replace").read().splitlines()
        if lines:
            print("# last:", lines[-1][-200:], flush=True)
    return running


end = time.time() + stream
while report() and time.time() < end:
    time.sleep(30)
