// v1.11: the weekly sets check, sourced advice, and meal-plan numbers that add up.

const { test, expect } = require('./fixtures');

const week = page => page.evaluate(() => Object.fromEntries(weeklySets(workouts).map(m => [m.label, [m.sets, m.days, m.ok]])));

test.describe('weekly sets', () => {
  test('counts only the lifts that mainly train a muscle, and finds the leg gap', async ({ app, page }) => {
    await app.open();
    const w = await week(page);
    expect(w.Chest[2]).toBe(true);
    expect(w.Quads).toEqual([7, 1, false]);        // goblet squat 4 + split squat 3
    expect(w.Hamstrings).toEqual([7, 1, false]);   // RDL 4 + leg curl 3
    expect(w.Glutes).toEqual([7, 1, false]);       // hip thrust 4 + split squat 3
    expect(w.Calves).toEqual([4, 1, false]);
  });

  test('enough sets crammed into one day still counts as short', async ({ app, page }) => {
    await app.open();
    const r = await page.evaluate(() => weeklySets([{ type: 'legs', exercises: [{ name: 'Goblet Squat', sets: 12 }] }]).find(m => m.label === 'Quads'));
    expect(r).toMatchObject({ sets: 12, days: 1, ok: false });
  });

  test('one tap closes every gap, survives a reload, and Undo takes it back', async ({ app, page }) => {
    await app.open();
    const before = await page.evaluate(() => JSON.stringify(workouts));
    await page.locator('#addLegWork').click();
    expect(Object.values(await week(page)).every(m => m[2])).toBe(true);
    await expect(page.locator('.week-title')).toHaveText('Every muscle gets enough work');
    await expect(page.locator('#addLegWork')).toHaveCount(0);
    expect(await page.evaluate(() => [5, 6].map(d => new Set(workouts[d].exercises.map(e => e.id)).size === workouts[d].exercises.length))).toEqual([true, true]);
    await page.locator('#undoBtn').click();
    expect(await page.evaluate(() => JSON.stringify(workouts))).toBe(before);
    await page.locator('#addLegWork').click();
    await page.reload();
    expect(Object.values(await week(page)).every(m => m[2])).toBe(true);
  });

  test('every added lift is one the plan can set a weight for', async ({ app, page }) => {
    await app.open();
    expect(await page.evaluate(() => LEG_TOPUP.filter(t => !EXERCISE_MUSCLES[t.name] || !ALL_EXERCISES_CALC.some(e => e.name === t.name || (e.also || []).includes(t.name))))).toEqual([]);
  });

  test('the Coach is given the same counts', async ({ app, page }) => {
    await app.open();
    expect(await page.evaluate(() => buildCoachSystemPrompt())).toContain('Quads 7 over 1 (short)');
  });
});

test('a plan saved before v1.11 shows today’s wording, and keeps notes you wrote', async ({ app, page }) => {
  await app.open();
  await page.evaluate(() => {
    workouts[1].label = 'Push Day'; workouts[1].sub = 'CHEST · SHOULDERS · TRICEPS';
    workouts[1].exercises[0].notes = '#1 APT corrective lift'; workouts[1].exercises[1].notes = 'my own cue';
    renderHeader(); renderMain();
  });
  await expect(page.locator('#heroSub')).toHaveText('Chest, shoulders, triceps');
  await expect(page.locator('.card-note').nth(0)).toHaveText('Full lockout, ribs down');
  await expect(page.locator('.card-note').nth(1)).toHaveText('my own cue');
});

test('the title scrolls away; the day buttons and set count stay', async ({ app, page }) => {
  await app.open();
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(page.locator('#heroDayType')).not.toBeInViewport();
  await expect(page.locator('#pillsRow')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#setsCount')).toBeInViewport({ ratio: 1 });
});

test('Add and Reset never cover a card', async ({ app, page }) => {
  await app.open();
  expect(await page.locator('#fabWrap').evaluate(e => getComputedStyle(e).position)).toBe('static');
});

test('meal totals are the sum of their foods, and the energy matches the macros', async ({ app, page }) => {
  await app.open();
  const meals = await page.evaluate(() => MEAL_PLAN);
  for (const m of meals) {
    for (const k of ['kcal', 'protein', 'carbs', 'fat']) expect(m[k], m.name + ' ' + k).toBe(m.items.reduce((a, f) => a + f[k], 0));
    const e = 4 * m.protein + 4 * m.carbs + 9 * m.fat;
    expect(Math.abs(e - m.kcal) / m.kcal, m.name).toBeLessThan(0.12);
  }
  expect(meals[0].items.find(f => f.name === 'Rolled oats')).toMatchObject({ qty: '½ cup dry (40 g)', kcal: 153 });
});

test('foods are flagged by the label’s daily values, whatever your own limits are', async ({ app, page }) => {
  await app.open();
  const flags = await page.evaluate(() => {
    const e = { servings: 1, n: { sodium: 460, addedSugar: 9, satFat: 0 } };
    return [itemFlags(e, { sodium: 5000, addedSugar: 10, satFat: 5 }), itemFlags(e, { sodium: 100, addedSugar: 500, satFat: 5 })].map(f => f.map(x => x.text));
  });
  expect(flags).toEqual([['Sodium 20%'], ['Sodium 20%']]);   // 9 g of added sugar is 18% of 50 g
});

test('advice drawn from research links to it', async ({ app, page }) => {
  await app.open();
  await page.locator('.overload-hdr').click();
  const links = page.locator('.overload-body a');
  expect(await links.count()).toBeGreaterThanOrEqual(4);
  for (const a of await links.all()) await expect(a).toHaveAttribute('href', /^https:\/\/doi\.org\//);
});
