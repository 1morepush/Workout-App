// Retakes the README's screenshots (docs/*.png) with made-up data. Skipped in normal runs:
//   README_SHOTS=1 npx playwright test readme-shots
// Needs the network for Google Fonts.

const path = require('path');
const { test, expect } = require('./fixtures');
const OUT = path.resolve(__dirname, '../../docs');

test.skip(!process.env.README_SHOTS, 'only when retaking the README screenshots');

test('README screenshots', async ({ app, page, groq }) => {
  await page.unroute(/fonts\.(googleapis|gstatic)\.com/);
  await app.open();

  // Four weeks of the default plan, a little heavier each week, ending on the plan's weight.
  const history = await page.evaluate(() => {
    const h = {}, days = [['2026-05-18', 1], ['2026-05-19', 2], ['2026-05-20', 3]];
    for (let wk = 0; wk < 4; wk++) days.forEach(([d, i]) => {
      const date = new Date(d + 'T12:00:00'); date.setDate(date.getDate() + wk * 7);
      const day = workouts[i], key = isoLocal(date);
      const exercises = day.exercises.map(e => {
        const plan = planFor(e.name, 1), start = plan && plan.target, top = parseInt(String(e.reps).split('-').pop(), 10) || 8;
        const lbs = start ? Math.round(start * (0.85 + wk * 0.05) / 2.5) * 2.5 : null;
        if (lbs) e.weight = lbs + ' lbs';
        const log = Array.from({ length: e.sets }, (_, s) => ({ reps: Math.max(1, top - (s > 1 ? 1 : 0)), lbs }));
        return { id: e.id, name: e.name, sets: e.sets, reps: e.reps, weight: lbs ? lbs + ' lbs' : '', done: e.sets, log };
      });
      const sets = exercises.reduce((a, e) => a + e.sets, 0);
      h[key] = { date: key, dayIdx: i, type: day.type, label: day.label, dayName: day.dayName, week: 1, deload: false, totalSets: sets, doneSets: sets, exercises };
    });
    saveAll();
    return h;
  });
  const food = (id, name, src, time, n) => ({ id, name, src, serving: '1 serving', servings: 1, t: '2026-06-15T' + time,
    n: { kcal: 0, protein: 0, carbs: 0, fat: 0, satFat: 0, transFat: 0, sugar: 0, addedSugar: 0, fiber: 0, sodium: 0, cholesterol: 0, ...n } });
  await app.open({ seed: {
    'wt-history': history, 'wt-coach-key': 'example', 'wt-seen-version': await page.evaluate(() => RELEASES[0].version),
    'wt-body': { bodyFat: 22 }, 'wt-weighins': { '2026-06-01': 190, '2026-06-08': 189, '2026-06-15': 188 },
    'wt-intake': { '2026-06-15': [
      food('a', 'Eggs and oats', 'manual', '08:00:00', { kcal: 535, protein: 31, carbs: 55, fat: 22, fiber: 7, sodium: 290, satFat: 6 }),
      food('b', 'Ramen noodle soup', 'label', '12:30:00', { kcal: 380, protein: 8, carbs: 52, fat: 14, satFat: 7, sodium: 1760, fiber: 2 }),
    ] },
  } });
  await page.evaluate(() => document.fonts.ready);
  const shot = async name => { await page.waitForTimeout(500); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  const top = () => page.evaluate(() => window.scrollTo(0, 0));

  const dots = page.locator('[data-card]').first().locator('.dot');
  await dots.nth(0).click(); await page.locator('[data-rep-pick="8"]').click();
  await dots.nth(1).click(); await top(); await shot('train');
  await page.locator('.week-card').evaluate(e => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 140)); await shot('weekly-sets');
  await page.evaluate(() => goDay(2)); await top(); await shot('pull-day');
  await page.evaluate(() => goDay(3)); await top(); await shot('leg-day');

  await app.tab('meal'); await shot('meal');
  await app.tab('intake'); await shot('intake');
  await app.tab('history');
  await page.getByText('Muscle volume').evaluate(e => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 20)); await shot('history');

  // The live model isn't called: this reply is written here, around the plan's own number.
  const plan = await page.evaluate(() => planFor('Barbell Bench Press', calcWeek));
  groq.handler = () => ({ json: { choices: [{ finish_reason: 'stop', message: { role: 'assistant',
    content: `Your plan has bench at ${plan.target} lbs this week. ${plan.why}\n\nStart at the bottom of the 5-8 range and add reps each session. Once all four sets reach 8, add weight.` } }] } });
  await app.tab('coach'); await page.locator('.coach-new-btn').click();
  await page.locator('.coach-inp').fill('Why is my bench at this weight?');
  await page.locator('.coach-send-btn').click();
  await expect(page.locator('.coach-msg.ai')).toContainText('bench at'); await shot('coach');
});
