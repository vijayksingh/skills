# Keeps the Colab kernel active while the launcher uploads (2026-12-07: a session was reclaimed after ~20 minutes of
# uploads alone, which are not kernel activity). Prints every 20 s for up to KEEP seconds. It ends early when the file
# STOP (default /content/keepalive.stop) appears: the kernel runs one cell at a time, so any later exec (joining the
# pieces, setup) waits behind this one, and killing the local client does not end the cell on the runtime
# (2026-12-08: a join waited behind it). colab_keep_stop uploads that file, which needs no kernel.
import os, time
end = time.time() + int(os.environ.get("KEEP", "2400"))
stop = os.environ.get("STOP", "/content/keepalive.stop")
beat = os.environ.get("BEAT")   # a file touched every 2 s: a check-in over ssh reads its age to know the cell still runs
if os.path.exists(stop):
    os.remove(stop)
n = 0
while time.time() < end and not os.path.exists(stop):
    if n % 10 == 0:
        print("keepalive", time.strftime("%H:%M:%S"), flush=True)
    n += 1
    if beat:
        open(beat, "w").write(str(time.time()))
    time.sleep(2)
if os.path.exists(stop):
    os.remove(stop)
print("keepalive ended", flush=True)
