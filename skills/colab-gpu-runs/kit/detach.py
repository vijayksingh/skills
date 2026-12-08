# Start a job DETACHED on the Colab runtime and return at once (colab-gpu-runs, rule 5):
#   colab exec -s NAME -f kit/detach.py --env JOB="sh /content/w/job.sh" --env WORK=/content/w --timeout 120
# The job keeps running if the launcher's connection drops. Its pid goes to $WORK/job.pid, its output to $WORK/job.log.
import os
import shlex
import subprocess

work = os.environ.get("WORK", "/content/w")
job = os.environ["JOB"]
os.makedirs(work, exist_ok=True)
p = subprocess.Popen(["nohup"] + shlex.split(job), cwd=work, stdout=open(os.path.join(work, "job.log"), "w"),
                     stderr=subprocess.STDOUT, start_new_session=True)
open(os.path.join(work, "job.pid"), "w").write(str(p.pid))
print(f"job started pid {p.pid}", flush=True)
