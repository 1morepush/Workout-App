# Working in this repository

TRAIN is a personal workout, meal and intake tracker. The app is `index.html`
(HTML, CSS and JS), with no build step and no dependencies. Beside it are the
files a browser only accepts as real files: `sw.js` (offline support),
`manifest.json` and the icons (installing). GitHub Pages deploys `main`
automatically, so merging is shipping.

## The rule the app is built around

**The AI reads and explains. The plan's rules decide.**

A bad weight jump or a skipped deload can hurt someone, and a nutrition number
that is a guess must never look like a fact. So:

- Every suggested weight comes from `planFor()` (section `PLAN RULES`), which
  returns the number *and* the sentence explaining it. Nothing else computes a
  weight. The calculator, the Train cards and the Coach all call it.
- Whether to add weight comes from `progressionFor()` (double progression on the
  last session's logged reps). Reps start as `null`, never a guess, so it can't
  tell you to add weight you didn't earn.
- The Coach is told the plan's targets and reasons and must explain them, not
  invent numbers. It only talks; it has no path to change data.
- Intake targets come from `bodyPlanFor()` (weight, body fat, goal) or, without
  a weight, from `MEAL_PLAN`. Same pattern: every number with its reason, and a
  number the user typed wins until they reset it. `calibrationFor()` only ever
  *suggests* a correction from weigh-ins; it's applied when the user taps Use.
- Intake flags come from fixed thresholds (FDA daily values, 20% = "high"), not
  from the model. The model only reads labels and estimates meals, and every
  result goes through a review sheet before it is saved, tagged Label or Estimate.

If a feature involves a judgement about training or food, it belongs in plain,
testable code — not in a prompt.

## Before finishing any change a user could notice

Add a release to `RELEASES` (top of the `STATE + STORAGE` section). That is the
whole version bump: `APP_VERSION` is read from the top entry. The rules for
which digit moves are in the comment above `RELEASES`, and that comment is the
authority. In short: new capability → minor, repair of shipped behaviour →
patch, nothing noticeable → no entry. A fix that ships with a feature rides in
that feature's release. Write the notes as the person holding the phone would
say them, and give the release a gym-joke name.

Say in your reply which digit moved and why.

## Things that have already gone wrong here

- **Dates.** Never build a date key with `toISOString()` — it is UTC, and
  evening workouts were filed under tomorrow. Use `isoLocal()`. The date shown
  and the date stored for a day must come from the same function
  (`viewDayDate()`). "Today" is read from the clock every time (`todayStr()`,
  `todayIdx()`) — it used to be a constant set at page load, and a workout past
  midnight or a PWA reopened next morning filed sets under the wrong day.
- **Two copies of the same fact.** Logged sets used to be written separately to
  `wt-done` and `wt-history`, so History edits got undone and deleted sessions
  came back. Since v1.9 History (each exercise's per-set `log`) is the only
  record; `wt-done` is derived from it, and `commitHistory()` is the only code
  that writes either. Go through `logSets` / `setReps` / `deleteSession` /
  `commitHistory` — a guard test fails if anything else writes them.
- **New storage keys** must be added to `SYNC_KEYS`, or they are silently left
  out of the Gist backup. Per-device state (e.g. `wt-seen-version`) stays out on
  purpose.
- **Names must match.** Train cards and the calculator refer to exercises by
  name. When they differ, add the card's name to the calculator entry's `also`
  list — don't rename `name`, which keys the user's saved start weights.
- **Groq retires models.** `llama-3.1-8b-instant` was shut down on 2026-08-16
  and the Coach failed silently for weeks. Model IDs live in `COACH_MODEL` and
  `INTAKE_MODEL`; check https://console.groq.com/docs/deprecations before
  changing or relying on them. `gpt-oss` models spend reasoning tokens from the
  completion budget — keep headroom. A weekly GitHub Action
  (`.github/workflows/groq-models.yml`) checks both IDs against Groq's pages and
  opens an issue if one is being retired; it never swaps the model itself.
- **Colours have jobs.** Blue, yellow and green are push, pull and leg days
  (`TYPE_COLOR` on graphite, `TYPE_FIELD` for the header). `--day-color` is only
  for Train; the other tabs pin their own. Red is nobody's day colour, so it can
  always mean "over a limit" or "delete". Never use `--day-color` for a warning.
- **Model output is untrusted.** Render it with `textContent`, never
  `innerHTML`.
- **Feedback loops.** Calibration assumes intake = the current target when meals
  aren't logged. After a calibration it must only use weigh-ins from that date on,
  or each Use lowers the target again (caught before shipping; tested).
- **Offline.** The service worker used to be built inside `index.html` from a
  `blob:` URL, which every browser rejects, so the app never worked offline
  (the error was swallowed). It's `sw.js` now. It is network-first on purpose —
  a cache-first worker would keep serving an old app after a merge — and it
  only stores the app's own files and fonts, never Groq or GitHub traffic. A
  new file the app needs offline goes in its `CORE` list; bump `CACHE` only if
  the caching itself changes. `github.io` is shared with other apps, so never
  clear caches or service workers that aren't this app's.
- **Floating buttons.** Add and Reset used to float and cover the cards. They
  now sit under the last lift; keep controls in the page, not over it.
- **Health claims need a source.** Cards once said a lift was the "#1 APT
  corrective" and that a deload must never be skipped; neither held up. Training
  and food advice shown in the app carries a link (`OVERLOAD_RULES`, the weekly
  sets check, `ADDED_SUGAR_WHY`), and `MEAL_PLAN` values come from USDA
  FoodData Central with totals added up in code.
- **Saved plans don't get new defaults.** `wt-plans` is the user's own copy, so
  changing `defaultData()` only reaches new installs. Built-in wording is
  translated when shown (`OLD_NOTES`, `sentence()`), and plan changes are offered
  with a tap and an Undo, never applied silently.

## Verifying before you push

Browser tests live in `tests/` (Playwright; dev-only — the app itself still has
no dependencies). GitHub runs them on every PR and every push to `main`.

```sh
cd tests && npm ci && npx playwright test
```

In Claude Code on the web, don't run `playwright install`; point at the
preinstalled browser instead (check the build number with `ls /opt/pw-browsers`):

```sh
CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome npx playwright test
```

- Every test opens the app at a fixed moment (Monday 15 June 2026, New York) on
  a 390×844 phone, and fails if the page throws. See `tests/specs/fixtures.js`.
- There is no Groq key in the sandbox or CI. Tests fake `api.groq.com`, assert
  on what the app sends, and script the replies. Say plainly that the live
  model was not exercised.
- `specs/guards.spec.js` turns the list above into checks. When one fails, fix
  the code. Only edit a guard's list (e.g. `DEVICE_ONLY`, `RETIRED`) when the
  code is right and the list is out of date, and write down why.
- No retries: a test that fails once has found something.
- A new feature comes with tests, and a bug fix with a test that fails without
  the fix. Before trusting a new test, break the code it covers and watch it fail.
- Tests change nothing a user can see, so they get no release entry.
- If a visible change dates the README's screenshots, retake them with
  `README_SHOTS=1 npx playwright test readme-shots` (made-up data only) and look
  at each one before committing.
- Still look at screenshots of anything you changed visually. Several layout bugs
  here were only visible that way.

## Workflow

Open PRs as drafts. The owner merges; don't merge without being asked.
