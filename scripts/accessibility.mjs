import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const browser = await chromium.launch();
let failures = 0;
try {
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    baseURL: process.env.BASE_URL || 'http://localhost:5173',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const [path, ready] of [
    ['/', 'Start today’s lesson'],
    ['/progress', 'Your little win history'],
    ['/about', 'Your rewards are clear'],
  ]) {
    await page.goto(path);
    await page.getByRole(path === '/' ? 'link' : 'heading', { name: ready }).waitFor();
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    failures += violations.length;
    console.log(
      JSON.stringify({
        path,
        violations: violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        })),
      }),
    );
  }
  await page.goto('/learn');
  await page.getByRole('button', { name: 'Let’s try it' }).waitFor();
  const intro = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  failures += intro.violations.length;
  console.log(
    JSON.stringify({
      path: '/learn (intro)',
      violations: intro.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    }),
  );
  await page.getByRole('button', { name: 'Let’s try it' }).click();
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  failures += violations.length;
  console.log(
    JSON.stringify({
      path: '/learn (question)',
      violations: violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    }),
  );
  for (let i = 0; i < 3; i++) {
    await page.getByRole('radio').first().check();
    await page
      .getByRole('button', { name: i < 2 ? 'Next question' : 'Finish & earn 10 points' })
      .click();
  }
  await page.getByRole('heading', { name: 'A little wiser. A little win.' }).waitFor();
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  failures += result.violations.length;
  console.log(
    JSON.stringify({
      path: '/result',
      violations: result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    }),
  );
} finally {
  await browser.close();
}
if (failures) process.exitCode = 1;
