"""Is any test line's ink in a handwriting reader's training data? An example of the experiments skill's known-answer rule.

Each test line is resampled exactly as training does (line_export.run_points) and its float16 points hashed; the hash is
looked up among the training lines the trainer really trains on: the train split, minus held-out-font rows (rows[:, 4]
== 1), which the trainer skips. Counting those rows as training raised a false alarm once.

Adapt `run_points` and the row layout to your own trainer: the point is to preprocess test items exactly as training
does, and to count only what the trainer really trains on.

Before it reports, it tests itself on known answers (the experiments skill's first rule): 20 lines taken from the
training set must all be found, and the same lines nudged by a hundredth of a unit must not be. If either fails, it
stops instead of reporting.

    python3 leak_audit.py lines.npz tests.jsonl      tests: {"text", "kind", "strokes": [{"pts"}]} per line
"""
import collections
import hashlib
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'doodles'))
from line_export import run_points  # noqa: E402


def key(p):
    return hashlib.sha1(np.ascontiguousarray(np.asarray(p, np.float32).astype(np.float16)).tobytes()).hexdigest()


def main():
    npz, tests = sys.argv[1], sys.argv[2]
    z = np.load(npz, allow_pickle=True)
    pts, rows = z['points'], z['rows']
    meta = json.loads(str(z['meta']))
    tr = meta['splits'].index('train')
    trained = [i for i in range(len(rows)) if rows[i, 2] == tr and not (rows.shape[1] > 4 and rows[i, 4] == 1)]
    train = {key(pts[rows[i, 0]:rows[i, 1]]) for i in trained}
    # known answers: lines from training must be found; the same lines nudged must not be
    rng = np.random.default_rng(0)
    sample = rng.choice(trained, 20, replace=False)
    found = sum(key(pts[rows[i, 0]:rows[i, 1]]) in train for i in sample)
    nudged = sum(key(pts[rows[i, 0]:rows[i, 1]].astype(np.float32) + [0.01, 0.0, 0.0]) in train for i in sample)
    if found != 20 or nudged != 0:
        sys.exit(f'self-test failed: found {found} of 20 training lines, {nudged} of 20 nudged ones; not reporting')
    print(f'self-test passed (20 of 20 training lines found, 0 of 20 nudged); {len(train)} trained inks', flush=True)
    hit, tot, ex = collections.Counter(), collections.Counter(), []
    for l in open(tests):
        x = json.loads(l)
        ss = [np.asarray(s['pts'], float)[:, :2] for s in x['strokes'] if len(s['pts']) >= 2]
        if not ss:
            continue
        tot[x.get('kind', '?')] += 1
        if key(run_points(ss)) in train:
            hit[x.get('kind', '?')] += 1
            if len(ex) < 10:
                ex.append((x.get('kind'), x.get('text')))
    for kd in sorted(tot):
        print(f'{kd:20s} {hit[kd]} of {tot[kd]} test inks are in training')
    for e in ex:
        print('  ', e)
    sys.exit(1 if sum(hit.values()) else 0)


if __name__ == '__main__':
    main()
