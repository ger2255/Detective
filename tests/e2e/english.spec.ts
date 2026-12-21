import { expect, test } from '@playwright/test';
import { SCENARIO_EDITIONS } from '../../src/scenarios';
import { maxScore } from '../../src/scoring/score';
import { newPlayer, noHorizontalOverflow, openModule, playCase, setTestLang, solveTask } from './helpers';

const CREDIT_HE = 'נוצר ע"י גרשון רביד באמצעות Claude Code.';
const CREDIT_EN = 'Created by Gershon Ravid using Claude Code.';

test.describe('language toggle', () => {
  test.beforeEach(() => setTestLang('he'));

  test('switches the title screen between Hebrew and English and remembers the choice @layout', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('dir', 'rtl');
    await expect(page.getByRole('heading', { name: 'בלש דיגיטלי' })).toBeVisible();
    await expect(page.getByText(CREDIT_HE)).toBeVisible();
    await expect(page.getByRole('button', { name: 'עברית', exact: true })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'English', exact: true }).click();
    await expect(html).toHaveAttribute('dir', 'ltr');
    await expect(html).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'DIGITAL DETECTIVE' })).toBeVisible();
    await expect(page.getByRole('button', { name: /start new game/i })).toBeVisible();
    await expect(page.getByText(CREDIT_EN)).toBeVisible();
    await noHorizontalOverflow(page, 'title (en)');

    await page.reload();
    await expect(page.getByRole('heading', { name: 'DIGITAL DETECTIVE' })).toBeVisible();
    await expect(html).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'עברית', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'הגדרות', exact: true })).toBeVisible();
    await expect(html).toHaveAttribute('dir', 'rtl');
    await page.getByRole('button', { name: 'חזרה' }).click();
    await expect(page.getByText(CREDIT_HE)).toBeVisible();
  });

  test('switching language keeps progress and an open case @layout', async ({ page }) => {
    await newPlayer(page);
    const s = SCENARIO_EDITIONS.he[0];
    await page.locator('.ev-item', { hasText: s.title }).click();
    await page.getByRole('button', { name: /תחילת החקירה/ }).click();
    const first = s.tasks[0];
    await openModule(page, first.module);
    await solveTask(page, first);
    // Leave the case, switch the interface to English and resume it.
    await page.getByRole('button', { name: 'יציאה ללוח הבקרה' }).click();
    await page.goto('/');
    await page.getByRole('button', { name: 'English', exact: true }).click();
    await page.getByRole('button', { name: /continue investigation/i }).click();
    await expect(page.getByRole('heading', { name: SCENARIO_EDITIONS.en[0].title })).toBeVisible();
    setTestLang('en');
    await openModule(page, first.module);
    await expect(page.locator(`#task-${first.id}`).getByText(/^Solved\./)).toBeVisible();
    await noHorizontalOverflow(page, 'workstation (en)');
  });
});

test.describe('English edition', () => {
  test.beforeEach(() => setTestLang('en'));

  for (const s of SCENARIO_EDITIONS.en) {
    test(`${s.caseNumber} ${s.title} can be solved perfectly for Gold in English`, async ({ page }) => {
      await newPlayer(page);
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await page.getByRole('button', { name: /choose a mission/i }).click();
      await playCase(page, s);
      await expect(page.locator('.score-big')).toHaveText(String(maxScore(s)));
      await expect(page.getByText(/· 100%/)).toBeVisible();
      await expect(page.getByText('Conclusion confirmed.')).toBeVisible();
      await noHorizontalOverflow(page, `results ${s.id} (en)`);
    });
  }
});
