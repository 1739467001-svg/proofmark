# Proofmark
**Which discovery calls deserve a pilot?** Proofmark pairs each founder decision with a customer quote. It flags contradictions, requires a reason for overrides and never contacts anyone.

[Try the live workspace](https://1739467001-svg.github.io/proofmark/) · [Download the source](https://github.com/1739467001-svg/proofmark/archive/refs/heads/main.zip) · [Demo with captions](https://1739467001-svg.github.io/proofmark/demo.mp4) · [Architecture](architecture.svg) · [Evaluation and time estimate](EVALUATION.md)

## Run it in one minute

Download and unzip the project, then open `index.html` with a current browser. No build, API key, server, payment or account is required. It works with the network off. If local files are restricted, serve the project directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000.

1. Click **Analyze notes** to group the six synthetic notes into four accounts. You can also clear the sample and paste short English quotes, one per line. Use aliases and the format shown below.
2. Northline requests a contract on line 1. On line 4 security is pending. Inspect **Original notes & model details**. Click the second quote, choose **Hold for now** instead of the suggested question, and write the reason in your own words. Save.
3. Review each remaining account. One possible outcome is a pilot at Cedar Works, a hold at Fable Labs and a question for Goodwell. These are choices for the reviewer.
4. Download the Markdown brief or the more sensitive audit JSON. Change an earlier decision to check that the export locks again until you save. Clear your work with **New review** or reload the page.

```text
Orchard | Please send the pilot agreement on Monday.
Rainhill | I love the design.
Orchard | We cannot start until procurement approves.
```

![Local workflow, ending in mandatory review and file downloads](architecture.svg)

## How the workflow works

`engine.js` learns an in-memory multinomial Naive Bayes classifier from 120 labeled, invented phrases, 24 per class. Features are unique lowercased English words and adjacent word pairs after a small stop list, with additive smoothing of 0.35 and equal priors. The full training set and transformation are in source. There are no hidden weights or external dependencies.

One pass per distinct span predicts commitment, blocker, pain, praise or question. A top-two log score gap at or below 0.55 or no known features yields an uncertain model decision. The policy layer checks negation, conditions, questions and concrete action verbs. A guard can replace the top class or abstain. Both the raw prediction and the post-policy label are inspectable. The log gap is not a probability.

The account policy prioritizes conflicting evidence, then blockers, then actions, then pain and questions. Weak signals get a hold suggestion. A founder picks the decisive quote, chooses a next step independently and writes a reason. Export validates all three for every account. A hold is a reversible choice. The app has no email, CRM or messaging integration.

## AI disclosure

| Stage | Tool and role | Access and usage |
|---|---|---|
| Review at runtime | Original Proofmark multinomial Naive Bayes model and deterministic JavaScript policy, running in the local browser | Free. Model parameters are fully reproducible from the included data. Zero remote calls, zero billable tokens and no paid inference. The sample classifies eight spans. |
| Development | OpenAI Codex (GPT-6) helped design and write the app, synthetic training and test cases, documentation, tests and recording scripts | AI-assisted development through the developer’s Codex session. No Codex access or credits required to run this app. |
| Demo narration | Kokoro-82M v1.0, open weights by hexgrad, local ONNX quantization through kokoro-js, voice af_heart | 14 offline narration segments. No customer data or runtime connection. |

Playwright and Chrome captured the local workflow. FFmpeg assembled the demonstration with captions and a pointer overlay. Its pacing is edited for clarity. DM Sans, Newsreader and IBM Plex Mono are self-hosted Latin font subsets from Fontsource under the included SIL Open Font Licenses. The UI, illustration, synthetic sample and model were created for this project.

## Responsible use

Use only short, permissioned, de-identified English customer quotes. Do not paste confidential recordings or interviewer dialogue. The app sends no notes, loads no remote models or analytics, and writes no browser storage. A hosting provider can see normal page requests. Browser extensions, device access and downloaded files remain outside the app’s control. The audit file contains all supplied text. Protect it accordingly.

This model is a reading aid. It can miss implied decisions, slang, accents represented in transcripts and domain-specific language. Labels reflect synthetic examples written with AI assistance. It has no independent evidence that anyone will pay. A short phrase can invert the meaning of a sentence. Account aliases can collide. Keep distinct accounts separate, inspect the original words and edit or reject bad suggestions. Use this for internal planning only. The human gate enforces a recorded explanation, not its quality.

## Reproduce

Run `node test.js` with a current Node.js release. See [EVALUATION.md](EVALUATION.md) for a checkable cost model, observed failure cases and a timing protocol. No tool installation is needed to use the app.
