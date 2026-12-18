# Proofmark evaluation

## Time-saved report

Task boundary — start with short, already transcribed quotes. Finish with a reviewed account list, a cited quote, an action and a reason per account. Exclude conducting interviews, transcription and contacting anyone.

The following is a **planning estimate**, not measured founder behavior. Both paths require people to read the notes and make decisions.

| Work for 20 accounts with 5 quotes each | Manually | With Proofmark |
|---|---:|---:|
| Match repeated accounts and locate signal and counterevidence | 45 s per account | Automated during intake |
| Read selected quotes, decide and record rationale | 45 s per account | 45 s per account |
| Set up and format the final report | 5 min | 2 min including input and export |
| Total | 35 min | 17 min |

Estimated saving = 18 minutes, about 51%. The 45 seconds of manual sorting assumes roughly nine seconds per quote to locate a row, assign a category and copy a reference. If proofreading and corrections raise assisted review to 75 seconds per account, the estimate falls to eight minutes saved. At 99 seconds per account, the two scenarios break even. Time spent converting unstructured interviews into the input format can erase the benefit.

To measure actual impact, time two comparable, de-identified 100-quote batches. Alternate which workflow each founder uses first. Include corrections and input preparation. Compare median elapsed time, missed blockers and incorrect citations. Do not claim a benefit if quality deteriorates.

## Reproducible checks

Run `node test.js` from this directory. These examples were created alongside the model. They are regression checks, not independent validation or a general accuracy estimate.

- 30/30 straightforward synthetic examples matched expected labels. The questions all include punctuation, which simplifies the task.
- A separate set of 12 difficult examples initially matched 4/12. After using the probes to improve negation and conditional guards, 10/12 matched. The two remaining errors concern an idiom about high cost and a mistaken invoice. The app labeled those as a question and unclear, respectively, instead of pain. This suite is now development data.
- Assertions cover missing input, malformed rows, batch limits, duplicate removal, traceability to source lines, tentative commitments, incomplete decisions, invalid actions, changes of mind and mandatory citations.
- A local Node v25.8.1 run on macOS arm64 took 0.29 ms median and 0.42 ms at the 95th percentile for grouping and classifying 100 short spans across 20 accounts. The script runs 20 warmups and 200 timed repetitions with the model already loaded. Hardware and wording affect this. This is machine processing time only.
- The offline interface was exercised in Chrome at widths of 390, 1024, 1280 and 1440 CSS pixels. The sample yields eight distinct quotes from six lines, with exactly one override in the demonstration. Verify both local exports, the lock after edits and the absence of network requests in a fresh tab.

## Failure tests for reviewers

1. Try a blank line with no account name followed by a bar and text. The batch must fail with a line number.
2. Paste the same quote twice under one account. It should remain a single piece of evidence with both original notes inspectable.
3. Try a sarcastic remark or “No further action needed”. Check the original instead of relying on the label.
4. Click a cited quote without choosing an action. Save must stay disabled. Try a short reason of fewer than eight characters.
5. After completing the review, change a selection and inspect the lock. The previous export cannot be regenerated until the change is saved.
