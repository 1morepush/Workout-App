# TRAIN — Workout Tracker PWA

A mobile-first progressive web app for tracking gym workouts, meals, and training history — with an AI coach and cross-device sync via GitHub Gist. Built as a single HTML file with no backend, no build step, no dependencies.

**[Launch App →](https://1morepush.github.io/Workout-App/)**

<p align="center">
  <img src="docs/train.png" width="32%" alt="Train tab on a blue push day: bench press with two of four sets done and one-tap rep buttons">
  <img src="docs/pull-day.png" width="32%" alt="Train tab on a yellow pull day, with every set done and a Workout complete banner">
  <img src="docs/leg-day.png" width="32%" alt="Train tab on a green leg day, with every set done">
</p>

<p align="center"><sub>Blue for push, yellow for pull, green for legs. The bar loads up as you finish each lift. All screenshots use made-up data.</sub></p>

---

## What It Does

Five tabs, all stored in `localStorage` and optionally synced to a GitHub Gist:

### 🏋️ Train
- **Day-based workout plan** — each day has its own exercises (built around a RECOMP 18-month plan)
- **Set tracker** — tap to log sets and reps as you complete them; visual progress bar shows completed vs. planned
- **Weekly sets check** — counts the sets your plan gives each muscle against the 10 a week, over two or more days, that the American College of Sports Medicine recommends, and offers extra leg work when it falls short
- **How this plan works** — the training rules in plain words, linked to the research
- **Plan targets, with the reason** — each lift shows this week's target from the 12-week plan and why: your start weight, the phase, the steps added, or what a deload is 65% of. Tap **Use** to take it
- **Reps in one tap** — logging a set opens a row of number buttons (your rep range, with last time's reps for that set shown); one tap logs it. `#` opens the keyboard for anything else
- **Undo** — clearing sets, resetting a day, deleting an exercise or a History session shows Undo for a few seconds; it brings the sets back with their reps and weights
- **When to add weight** — each lift reads last session's reps (double progression): add weight once every set hit the top of the range, otherwise stay and add reps. Tap **Use** to take a new weight
- **Rest timer** — starts automatically after logging a set; beeps and says so when rest is over
- **Add / reset exercises** — buttons under your last lift add a custom exercise or reset the day
- **Workout complete banner** — shows when all exercises are done

<p align="center">
  <img src="docs/weekly-sets.png" width="32%" alt="Weekly sets card: upper body meets 10 sets a week, leg muscles fall short, with a button to add leg work">
</p>

### 🥗 Meal
- **Daily meal plan** — pre-defined meals with kcal and protein per food (USDA FoodData Central) and totals added up from them
- **Toggle views** — switch between the meal plan and a weekly grocery list you can tick off
- **Gap to your target** — once your targets come from your body, shows how the menu compares and how to close the gap

<p align="center">
  <img src="docs/meal.png" width="32%" alt="Meal tab: daily totals, the gap to your target, and calories and protein for each food">
</p>

### 🍽️ Intake
- **Scan a nutrition label** — snap a photo; the app reads the per-serving values and you set how many servings you had
- **Describe a meal** — type "double cheeseburger and large fries" and it estimates each food
- **Manual entry** — type the numbers yourself; works without an API key
- **Review before saving** — every AI result opens in an editable sheet, marked Label or Estimate
- **Too much today** — flags any limit you've passed (sodium, added sugar, saturated fat, calories, carbs, fat), worst first, with the foods that put you over
- **Eat less of / avoid** — flags foods carrying 20%+ of a daily limit in one serving (the FDA's threshold for "high") and anything with trans fat
- **Targets from your body** — enter your weight (and body fat % if you know it) and calories and macros are set to reach a body-fat goal (15% by default): goal weight, a steady deficit, protein at 1 g per lb of goal weight. Each target says how it was worked out
- **Weigh-ins** — log your weight any day; the card shows your trend and roughly how many weeks to goal
- **Calibration** — after two weeks of weigh-ins, checks your calorie target against how fast you're really losing (using logged meals when you've logged most days) and suggests a better number; tap **Use** to take it
- **Tape-measure body fat** — no body-fat number? Estimate it from waist and neck (and hips for women), US Navy method
- **Targets** — before a weight is entered they come from your meal plan; any number you set yourself wins
- **Back-log** — step to previous days to add something you forgot

<p align="center">
  <img src="docs/intake.png" width="32%" alt="Intake tab: calories left today, weight trend, scan, describe and manual buttons, and high-sodium food flagged">
</p>

### 📊 History
- **Workout log** — every session, with reps per set; edit sets, weights and reps for past sessions
- **Strength charts** — weight over time for your key lifts
- **Muscle volume** — a body map of what you've trained most
- **Gist sync status** — shows last sync time and lets you trigger a manual sync
- **What's new** — release notes for every version; a dot on the History tab means there's something you haven't seen

<p align="center">
  <img src="docs/history.png" width="32%" alt="History tab: muscle map, strength chart and workout log">
</p>

### 🤖 Coach
- **AI personal trainer** — powered by Groq API (free tier)
- **Explains your plan, doesn't override it** — it's given each lift's plan target and reason, and explains those rather than inventing its own numbers
- **Knows your workout** — system prompt includes your current plan, so the coach can give contextual advice
- **Knows your food** — your body goal, today's targets and what you've eaten (label vs. estimate), so it can say what to eat next
- **Persistent chat** — conversation history saved in `localStorage`
- **Setup flow** — paste your Groq API key once; stored locally, never sent anywhere except Groq

<p align="center">
  <img src="docs/coach.png" width="32%" alt="Coach tab: a question about bench weight, answered from the plan">
</p>

<p align="center"><sub>Example reply, written for this screenshot.</sub></p>

---

## Where Your Data Lives

**On your phone.** Everything — workouts, sets, History, meals, the Intake log, weigh-ins, body stats, Coach chats, your Groq key and your GitHub token — is stored in the browser's `localStorage` on your device. There is no account and no server of our own. No analytics or trackers.

**It leaves your phone only when you use a feature that needs it:**

| When you… | What's sent | To |
|---|---|---|
| Send a Coach message | Your message and the conversation, plus your plan, recent sessions, today's targets and food, and body stats (weight, body fat, goal) | Groq |
| Scan a label | The photo, shrunk to 1600px | Groq |
| Describe a meal | What you typed | Groq |
| Turn on GitHub backup | Everything the app syncs — workouts, History, intake, weigh-ins, body stats, Coach chats. **Not** your Groq key or GitHub token | Your own GitHub Gist |

**Groq** — per [Groq's data policy](https://console.groq.com/docs/your-data) (checked September 2026): by default it doesn't keep your prompts or replies; it may log them for up to 30 days to troubleshoot errors or investigate abuse, and you can switch that off with **Zero Data Retention** in Groq's Data Controls. It always keeps usage metadata, which doesn't include content.

**GitHub Gist** — the backup is a *secret* gist. On GitHub that means unlisted, not private: it doesn't appear on your profile or in search, but anyone who has its URL can read it. Don't share the link.

**Also contacted:** Google Fonts, for the app's typefaces (it sees the request, none of your data), and GitHub Pages, which serves the app itself.

---

## Quick Start

**Option A — Hosted (no setup needed):**

Open [https://1morepush.github.io/Workout-App/](https://1morepush.github.io/Workout-App/) in your phone's browser and tap "Add to Home Screen."

**Option B — Run locally:**

```bash
git clone https://github.com/1morepush/Workout-App.git
cd Workout-App
open index.html        # macOS
# or: start index.html # Windows
# or: xdg-open index.html # Linux
```

**Option C — One-click launcher (serves via Python HTTP):**

```bash
chmod +x start.sh && ./start.sh
```

---

## Install as a PWA (Recommended)

**iOS (Safari):** Share → "Add to Home Screen" → Add

**Android (Chrome):** Three-dot menu → "Add to Home Screen" / "Install App"

Once installed, runs full-screen with no browser UI. Works offline after the first load: with signal it always opens the newest version, and with none (a basement gym) it opens the last one it loaded. Your data never needed signal — it's on the phone.

---

## GitHub Gist Sync (Optional)

Sync your workout history across devices without a backend.

1. Go to [github.com/settings/tokens](https://github.com/settings/tokens) → **Generate new token (classic)**
2. Grant only the `gist` scope
3. In the app → History tab → paste your token and a Gist ID (or create a new one)
4. Your data syncs automatically every session. If another phone changed the backup since this one last synced, the app asks before replacing it

Your token is stored in `localStorage` and only ever sent to `api.github.com`.

---

## AI Coach Setup (Optional)

1. Get a free API key at [console.groq.com](https://console.groq.com)
2. In the app → Coach tab → paste your key and tap **Start the Coach**
3. The key is saved in `localStorage` — never leaves your device except when calling Groq

The same key powers label scanning and meal estimates in the Intake tab. Models used: `openai/gpt-oss-20b` (Coach) and `qwen/qwen3.8-27b` (Intake, reads images). Groq retires models regularly — if a tab starts erroring, check [console.groq.com/docs/deprecations](https://console.groq.com/docs/deprecations) and update `COACH_MODEL` / `INTAKE_MODEL` in `index.html`. A weekly check (GitHub Actions, Mondays) watches Groq's deprecation page and opens an issue here if either model is listed for shutdown.

---

## Customizing Workouts

The workout plan and meal plan are defined as data arrays inline in `index.html`. Edit them to change movements, sets, reps, meals, and macros. Workout changes there only reach new installs: once the app has run, your phone keeps its own copy of the plan, which you edit in the app.

---

## Running the Tests

Browser tests cover every tab: set logging and dates across timezones, plan targets for every lift and week, the rest timer, the Intake tab's scanning and flags, the Coach, and release notes. They run automatically on GitHub for every pull request. To run them yourself:

```bash
cd tests
npm ci
npx playwright install chromium   # first time only
npx playwright test
```

The AI is never called for real — tests fake Groq's responses — so no API key is needed.

To retake the screenshots in this README after changing how the app looks:

```bash
README_SHOTS=1 npx playwright test readme-shots
```

---

## Tech Stack

| What | How |
|------|-----|
| Architecture | Single HTML file — zero build step, zero dependencies |
| Styling | CSS custom properties; bumper-plate colours on graphite (blue push, yellow pull, green legs) |
| Typography | Barlow Condensed (headings and big numbers) + Barlow (everything else) |
| PWA | `sw.js` service worker (network-first, falls back to the saved copy offline), `manifest.json` + icons |
| Storage | `localStorage` for all data persistence |
| Sync | GitHub Gist API (optional, requires personal access token) |
| AI | Groq API — `openai/v1/chat/completions` compatible (optional, free tier) |
| Deployment | GitHub Pages (auto-deploys on push to `main`) |

---

## File Structure

```
Workout-App/
├── index.html    # The app — HTML, CSS and JS
├── sw.js         # Service worker: keeps the app working with no signal
├── manifest.json # For installing it (Add to Home Screen); with icon-192.png, icon-512.png, apple-touch-icon.png
├── CLAUDE.md     # How to work on this repo with Claude Code: the core rule, versioning, known pitfalls
├── start.sh      # Launches a local HTTP server (needed for service worker)
├── docs/         # Screenshots for this README
├── tests/        # Browser tests (Playwright) — dev-only, the app has no dependencies
├── .github/workflows/tests.yml        # Runs the tests on every pull request
├── .github/workflows/groq-models.yml  # Weekly: opens an issue if Groq is retiring a model the app uses
└── .github/scripts/check-groq-models.js
```
