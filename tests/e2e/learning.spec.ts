import { expect, test } from '@playwright/test';

test('learn, resume a draft, recover a lost response, and keep one reward', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Start today’s lesson' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('link', { name: 'Start today’s lesson' }).click();
  await page.getByRole('button', { name: 'Let’s try it' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.reload();
  await expect(page.getByText('QUESTION 2 OF 3', { exact: true })).toBeVisible();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'Next question' }).click();
  await page.getByRole('radio').first().check();
  // Let the server save the reward, then lose the response on the way back.
  await page.route(
    '**/api/completions',
    async (route) => {
      await route.fetch();
      await route.abort('failed');
    },
    { times: 1 },
  );
  await page.getByRole('button', { name: 'Finish & earn 10 points' }).click();
  await expect(page.getByRole('alert')).toContainText('could not connect');
  await page.getByRole('button', { name: 'Finish & earn 10 points' }).click();
  await expect(page.getByRole('heading', { name: 'A little wiser. A little win.' })).toBeVisible();
  await expect(page.getByText('+10', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'See my progress' }).click();
  await expect(page.getByRole('heading', { name: 'First little win', exact: true })).toBeVisible();
  const response = await page.request.get('/api/progress');
  const progress = await response.json();
  expect(progress.totalPoints).toBe(10);
  expect(progress.history).toHaveLength(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your little win history' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect(errors).toEqual([]);
});

test('navigation, empty progress, and about work on a fresh guest', async ({ page }) => {
  await page.goto('/progress');
  await expect(page.getByRole('heading', { name: 'Your little win history' })).toBeVisible();
  await expect(
    page.getByText('Your first entry is waiting for you.', { exact: false }),
  ).toBeVisible();
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'Your rewards are clear' })).toBeVisible();
  await expect(
    page.getByText('Demo points have no cash value and cannot be withdrawn.', { exact: false }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
