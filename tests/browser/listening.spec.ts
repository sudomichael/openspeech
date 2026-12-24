import { test, expect } from '@playwright/test';
test('listening review hides names, requires complete scores and safely retries submission', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const submissions: Record<string, unknown>[] = [];
  await page.route('**/api/listening-review', async route => {
    submissions.push(route.request().postDataJSON());
    await route.fulfill({ status: submissions.length === 1 ? 503 : 200, contentType: 'application/json', body: JSON.stringify(submissions.length === 1 ? { error: 'Temporary test failure. Retry safely.' } : { ok: true }) });
  });
  await page.goto('/benchmarks/listen');
  await page.getByRole('button', { name: 'Start listening' }).click();
  await expect(page.getByRole('heading', { name: 'Clip 1', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit review and reveal models' })).toBeDisabled();
  // Simulate playback completion in this UI test; all submissions are intercepted and never stored.
  await page.locator('audio').evaluateAll(nodes => nodes.forEach(node => node.dispatchEvent(new Event('ended'))));
  for (let i = 1; i <= 6; i++) {
    await page.getByLabel(`Clip ${i} naturalness`, { exact: true }).selectOption('4');
    await page.getByLabel(`Clip ${i} pronunciation`, { exact: true }).selectOption('3');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Submit review and reveal models' }).click();
  await expect(page.locator('main [role=alert]')).toHaveText('Temporary test failure. Retry safely.');
  await page.getByRole('button', { name: 'Submit review and reveal models' }).click();
  await expect(page.getByRole('button', { name: 'Review saved' })).toBeDisabled();
  await expect(page.getByRole('heading', { name: /Clip 1 ·/ })).toBeVisible();
  expect(submissions).toHaveLength(2); expect(submissions[0]).toEqual(submissions[1]);
  expect(new Set((submissions[0].ratings as {engine:string}[]).map(r=>r.engine)).size).toBe(6);
});
test('review endpoint rejects cross-origin and invalid requests before storage', async ({ request, baseURL }) => {
  const cross = await request.post('/api/listening-review', { headers: { origin: 'https://unrelated.example' }, data: {} });
  expect(cross.status()).toBe(403);
  const invalid = await request.post('/api/listening-review', { headers: { origin: baseURL! }, data: {} });
  expect(invalid.status()).toBe(400);
});
