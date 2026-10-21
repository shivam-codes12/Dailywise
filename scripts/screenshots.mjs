import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch();
try {
  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 1100 }],
    ['mobile', { width: 360, height: 800 }],
  ]) {
    const context = await browser.newContext({
      viewport,
      baseURL: process.env.BASE_URL || 'http://localhost:5173',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await page.getByRole('link', { name: 'Start today’s lesson' }).waitFor();
    await page.screenshot({
      path: `artifacts/${name}-today.png`,
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('link', { name: 'Start today’s lesson' }).click();
    await page.screenshot({
      path: `artifacts/${name}-learn.png`,
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Let’s try it' }).click();
    for (let i = 0; i < 3; i++) {
      await page.locator('label.answer').first().click();
      if (i === 0)
        await page.screenshot({
          path: `artifacts/${name}-question.png`,
          fullPage: true,
          animations: 'disabled',
        });
      await page
        .getByRole('button', { name: i < 2 ? 'Next question' : 'Finish & earn 10 points' })
        .click();
    }
    await page.getByRole('heading', { name: 'A little wiser. A little win.' }).waitFor();
    await page.screenshot({
      path: `artifacts/${name}-result.png`,
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('link', { name: 'See my progress' }).click();
    await page.screenshot({
      path: `artifacts/${name}-progress.png`,
      fullPage: true,
      animations: 'disabled',
    });
    console.log(
      JSON.stringify({
        viewport: name,
        consoleErrors: errors,
        overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        progress: await (await page.request.get('/api/progress')).json(),
      }),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
