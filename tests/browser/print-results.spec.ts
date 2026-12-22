import { expect, test, type Page } from '@playwright/test';

// Fictional choices on the isolated local build only. Print styles hide
// #printable-results on sensitive routes until the privacy warning is accepted,
// so a print button that skips the warning prints a page without its results.
test.beforeEach(async ({ context, page }) => {
  await context.route('**/*', route => new URL(route.request().url()).hostname === '127.0.0.1'
    ? route.continue() : route.abort());
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const state = window as unknown as { printCalls: number };
    state.printCalls = 0;
    window.print = () => { state.printCalls += 1; };
  });
});

const complete = (answer: string, count: number, role: 'radio' | 'button') => async (page: Page) => {
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Begin Self-Check', exact: true }).click();
  const choices = page.getByRole(role, { name: answer, exact: true });
  await expect(choices).toHaveCount(count);
  for (let index = 0; index < count; index++) await choices.nth(index).click();
  await page.getByRole('button', { name: /^(View|See) My Results/ }).click();
};

const tools: [string, (page: Page) => Promise<void>][] = [
  ['phq-9-depression-test', complete('Not at all', 9, 'radio')],
  ['phq-4-anxiety-depression-screen', complete('Not at all', 4, 'radio')],
  ['pcl-5-ptsd-screening', complete('Not at all (0)', 20, 'button')],
  ['asrs-adhd-screening', complete('Never', 6, 'button')],
  ['work-stress-check', complete('Not at all', 12, 'button')],
  ['big-five-personality-test', async page => {
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Begin Self-Check', exact: true }).click();
    const groups = page.locator('div.grid:has(> button[aria-pressed])');
    await expect(groups).not.toHaveCount(0);
    for (const group of await groups.all()) await group.locator('button').first().click();
    await page.getByRole('button', { name: /^(View|See) My Results/ }).click();
  }],
  ['health-recovery-timeline', async page => {
    await page.getByRole('button', { name: 'Alcohol', exact: true }).click();
    await page.locator('#quit-date').fill('2026-01-01');
    await page.locator('button.btn-primary:enabled').first().click();
  }],
  ['sobriety-calculator', async page => {
    await page.locator('#sober-date').fill('2026-01-01');
    await page.locator('button.btn-primary:enabled').first().click();
  }],
  ['money-saved-recovery-calculator', async page => {
    await page.locator('#amount').fill('10');
    await page.getByLabel('Sobriety start date').fill('2026-01-01');
    await page.locator('button.btn-primary:enabled').first().click();
  }],
  ['bac-calculator', async page => {
    await page.getByRole('button', { name: /female/i }).click();
    await page.locator('#weight').fill('160');
    await page.locator('#drink-count').fill('1');
    await page.locator('#hours').fill('1');
    await page.locator('button.btn-primary:enabled').first().click();
  }],
  ['standard-drinks-calculator', async () => {}],
];

const printCalls = (page: Page) =>
  page.evaluate(() => (window as unknown as { printCalls: number }).printCalls);

for (const [path, reachResults] of tools) {
  test(`${path}: accepting the privacy warning prints the results, declining does not`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto(`/${path}`);
    await expect(page.locator('body')).toHaveAttribute('data-sensitive-route', 'true');
    await reachResults(page);
    const results = page.locator('#printable-results');
    await expect(results).toBeVisible();
    const print = page.getByRole('button', { name: /^Print/ });

    page.once('dialog', dialog => dialog.accept());
    await print.click();
    expect(await printCalls(page)).toBe(1);
    await page.emulateMedia({ media: 'print' });
    await expect(results, 'results must appear on the printed page').toBeVisible({ timeout: 2000 });

    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await expect(results).toBeHidden();

    await page.emulateMedia({ media: 'screen' });
    page.once('dialog', dialog => dialog.dismiss());
    await print.click();
    expect(await printCalls(page), 'declining the warning must not print').toBe(1);
  });
}
