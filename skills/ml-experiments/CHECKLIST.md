# Experiment checklist

Every line needs proof: the command and what it printed. A line without proof is unchecked.

## Before data is used

| ✓ | Check | Prove it with |
|---|---|---|
| ☐ | Train and test separated by the unit that matters (writer, font family, page, session) | the split rule in the build script, quoted |
| ☐ | The trainer's own split rule read from its code (which rows it really trains on) | the line in the trainer, quoted |
| ☐ | No test ink in training, by that rule | `kit/leak_audit.py` output, self-test passed |
| ☐ | No test text in training or in synthetic data | a text-overlap count = 0, and the generator's "dropped" count > 0 |
| ☐ | Labels looked at: a random sample drawn beside the ink | the picture, opened |
| ☐ | Test sets frozen with checksums; one fresh set kept unused for the final claim | the checksum list |

## Before a tool's number is believed

| ✓ | Check | Prove it with |
|---|---|---|
| ☐ | The tool passed a known-answer test (planted item found, clean item not; baseline number reproduced; model vs itself = 0) | the test's output |
| ☐ | Every scripted edit landed (anchor asserted, new text grepped) | the grep |
| ☐ | Every binary the scorer uses rebuilt from the current commit (only what's needed, few parallel jobs) | the build line and the commit |

## Before a run

| ✓ | Check | Prove it with |
|---|---|---|
| ☐ | A trainer change passed a tiny CPU run end to end (train a few batches, then score) | its log |
| ☐ | The run's watcher started in the same step as the launch | the watcher's task id |
| ☐ | The colab-gpu-runs checklist for a paid run | that checklist |

## Before a deployed number is believed

| ✓ | Check | Prove it with |
|---|---|---|
| ☐ | Training code and deployed code read the same lines alike (agreement near the old model's, totals within noise) | the comparison |
| ☐ | Disagreeing lines looked at and their rule matched on purpose | the lines, and the fix's comment |
| ☐ | Timed on the device it runs on | the timing |

## Before telling anyone a model is better

| ✓ | Check | Prove it with |
|---|---|---|
| ☐ | Same lines, same scorer, same commit, baseline re-scored | both numbers from one run |
| ☐ | Paired bootstrap per test set; under ~90% called "no evidence" | the table |
| ☐ | The misses looked at by eye, gains and losses both | the sheet |
| ☐ | Any earlier wrong number corrected first, and the correction itself checked | the log entry |

## Mistakes that made this list (two days of handwriting-reader experiments)

| What happened | Why | Now |
|---|---|---|
| Three live test texts were in the composed training maths 167 times | the generator's test filter was added by an edit whose anchor no longer matched, so it never ran | assert every edit; generators report what they dropped |
| A leak alarm: "all 274 writer test lines are in training" | the check counted held-out-font rows the trainer never trains on | read the trainer's rule; the check tests itself on known answers |
| A stale build read a model's on-device path 19.4% wrong, and crashed on the next | only the reader crate was rebuilt; the core linked old code | rebuild every crate the scorer links before scoring |
| Word cuts landed in the wrong places with denser points | a step was still mapped to four points | grep the deployed code for every old assumption |
| Stacked fractions cut short in the Rust decoder | PyTorch scored an unalignable text as 0 (`zero_infinity`), the port as impossible | compare implementations line by line; match edge rules on purpose |
| The census paired labels with the wrong ink | two answer sets numbered their items alike and were keyed by number | key by set and number; assert each pairing |
| A run crashed in 19 minutes and nobody knew for four hours | launched without a watcher | watcher in the same step as the launch |
| A healthy run stopped by its own launcher | one timed-out look read as "the runtime is gone" | a timed-out look is no answer; three looks |
| A full release build took 13 GB of a 16 GB laptop | every example built with 8 jobs | two jobs, only the binaries needed |
