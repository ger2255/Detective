import { expect, test } from '@playwright/test';
import { SCENARIO_EDITIONS } from '../../src/scenarios';

const SCENARIOS = SCENARIO_EDITIONS.he;
import { maxScore } from '../../src/scoring/score';
import { newPlayer, noHorizontalOverflow, openModule, playCase, setTestLang, solveTask } from './helpers';

test.beforeEach(() => setTestLang('he'));

test.describe('navigation', () => {
  test('title screen buttons all lead somewhere @layout', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'בלש דיגיטלי' })).toBeVisible();
    await expect(page.getByText('התבוננו. נתחו. חברו את הראיות. פתרו את התעלומה.')).toBeVisible();
    await expect(page.getByRole('button', { name: /המשך חקירה/ })).toBeDisabled();
    await noHorizontalOverflow(page, 'title');
    for (const [btn, heading] of [
      [/הישגים/, 'הישגים'],
      [/הוראות המשחק/, 'הוראות המשחק'],
      [/הגדרות/, 'הגדרות'],
    ] as const) {
      await page.getByRole('button', { name: btn }).click();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await noHorizontalOverflow(page, heading);
      await page.getByRole('button', { name: 'חזרה' }).click();
    }
    await page.getByRole('button', { name: /בחירת משימה/ }).click();
    await expect(page.getByText('רישום ללשכה')).toBeVisible();
  });

  test('dashboard tiles and screens render without overflow @layout', async ({ page }) => {
    await newPlayer(page);
    await noHorizontalOverflow(page, 'dashboard');
    for (const [tile, heading] of [
      ['משימות', 'בחירת משימה'],
      ['סיור עולמי', 'סיור עולמי'],
      ['הישגים', 'הישגים'],
      ['סטטיסטיקה', 'סטטיסטיקת חקירות'],
      ['הוראות', 'הוראות המשחק'],
      ['הגדרות', 'הגדרות'],
    ]) {
      await page.locator('.tile', { hasText: tile }).click();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await noHorizontalOverflow(page, heading);
      await page.getByRole('button', { name: 'לוח הבקרה' }).click();
    }
  });

  test('workstation modules render without overflow @layout', async ({ page }) => {
    await newPlayer(page);
    for (const s of SCENARIOS) {
      await page.locator('.ev-item', { hasText: s.title }).click();
      await page.getByRole('button', { name: /תחילת החקירה|המשך החקירה/ }).first().click();
      for (const m of ['case', 'evidence', 'analysis', 'map', 'timeline', 'board', 'report']) {
        await openModule(page, m);
        await page.waitForTimeout(150);
        await noHorizontalOverflow(page, `${s.id}/${m}`);
      }
      await page.getByRole('button', { name: 'יציאה ללוח הבקרה' }).click();
    }
  });
});

test.describe('scenarios', () => {
  for (const s of SCENARIOS) {
    test(`${s.caseNumber} ${s.title} can be solved perfectly for Gold`, async ({ page }) => {
      await newPlayer(page);
      await page.getByRole('button', { name: /בחירת משימה/ }).click();
      await playCase(page, s);
      await expect(page.locator('.score-big')).toHaveText(String(maxScore(s)));
      await expect(page.getByText(/· 100%/)).toBeVisible();
      await expect(page.getByLabel('ציון: זהב')).toBeVisible();
      await expect(page.getByText('המסקנה אושרה.')).toBeVisible();
    });
  }
});

test('mistakes, hints and reveals reduce the score', async ({ page }) => {
  const s = SCENARIOS[0];
  await newPlayer(page);
  await page.getByRole('button', { name: /בחירת משימה/ }).click();
  await page.getByRole('button', { name: /פתיחת תיק החקירה/ }).first().click();
  await page.getByRole('button', { name: /תחילת החקירה/ }).click();
  await openModule(page, 'analysis');
  const card = page.locator('#task-building');
  // Wrong answer twice, then reveal.
  await card.getByRole('button', { name: /מייג׳י/ }).click();
  await card.getByRole('button', { name: /בדיקת התשובה/ }).click();
  await expect(card.getByText('לא בדיוק.')).toBeVisible();
  await card.getByRole('button', { name: /קיומיזו/ }).click();
  await card.getByRole('button', { name: /בדיקת התשובה/ }).click();
  await card.getByRole('button', { name: /חשיפת התשובה/ }).click();
  await page.getByRole('button', { name: 'חשיפה', exact: true }).click();
  await expect(card.getByText(/^התשובה נחשפה\./)).toBeVisible();
  // Use a hint on the next task, then solve it.
  const flags = page.locator('#task-exifflags');
  await flags.getByRole('button', { name: /רמז/ }).click();
  await expect(flags.getByText(/רמז 1:/)).toBeVisible();
  await solveTask(page, s.tasks.find((t) => t.id === 'exifflags')!);
  await expect(flags.getByText('+35 נק׳')).toBeVisible();
});

test('progress is saved, restored after reload, and reset clears it', async ({ page }) => {
  await newPlayer(page, 'Persist');
  await page.getByRole('button', { name: /בחירת משימה/ }).click();
  await playCase(page, SCENARIOS[1]);
  await page.reload();
  await page.getByRole('button', { name: /המשך חקירה/ }).click();
  await expect(page.getByRole('heading', { name: 'Persist' })).toBeVisible();
  await expect(page.locator('.ev-item', { hasText: SCENARIOS[1].title }).getByText('זהב')).toBeVisible();
  await expect(page.getByText('בלש ארד').first()).toBeVisible();
  await page.getByRole('button', { name: 'הגדרות', exact: true }).click();
  await page.getByRole('button', { name: /איפוס המשחק/ }).click();
  await page.getByRole('button', { name: /איפוס של הכול/ }).click();
  await expect(page.getByRole('button', { name: /המשך חקירה/ })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('button', { name: /המשך חקירה/ })).toBeDisabled();
});

test('an in-progress case resumes with its answers @mobile', async ({ page }) => {
  const s = SCENARIOS[0];
  await newPlayer(page);
  await page.getByRole('button', { name: /בחירת משימה/ }).click();
  await page.getByRole('button', { name: /פתיחת תיק החקירה/ }).first().click();
  await page.getByRole('button', { name: /תחילת החקירה/ }).click();
  await openModule(page, 'analysis');
  await solveTask(page, s.tasks.find((t) => t.id === 'building')!);
  await page.reload();
  await page.getByRole('button', { name: /המשך חקירה/ }).click();
  await openModule(page, 'analysis');
  await expect(page.locator('#task-building').getByText(/^נפתר\./)).toBeVisible();
  await noHorizontalOverflow(page, 'resumed workstation');
});

test('World Explorer mission can be completed @mobile', async ({ page }) => {
  await newPlayer(page);
  await page.locator('.tile', { hasText: 'סיור עולמי' }).click();
  await page.getByRole('button', { name: /התחלת המשימה/ }).first().click();
  for (let i = 0; i < 6; i++) {
    const card = page.locator('.task');
    await card.getByRole('button', { name: /רמז/ }).click();
    // Try candidate answers until solved, or until the reveal option appears.
    for (let k = 0; k < 6; k++) {
      if (await card.getByText(/^נפתר\./).count()) break;
      const reveal = card.getByRole('button', { name: /חשיפת התשובה/ });
      if (await reveal.count()) {
        await reveal.click();
        await page.getByRole('button', { name: 'חשיפה', exact: true }).click();
        break;
      }
      if (await card.locator('.option').count()) {
        await card.locator('.option').nth(k % (await card.locator('.option').count())).click();
      } else if (await card.getByLabel('קו רוחב').count()) {
        await card.getByLabel('קו רוחב').fill(String(k * 7));
        await card.getByLabel('קו אורך').fill(String(k * 11));
        await card.getByRole('button', { name: /נעיצת סיכה/ }).click();
      } else {
        const path = card.locator('path[data-id]').nth(k * 13);
        await path.dispatchEvent('pointerdown', { pointerId: 3, bubbles: true });
        await path.dispatchEvent('pointerup', { pointerId: 3, bubbles: true });
      }
      await card.getByRole('button', { name: /בדיקת התשובה/ }).click();
    }
    await expect(card.getByText(/^(נפתר|התשובה נחשפה)\./)).toBeVisible();
    await page.getByRole('button', { name: /השאלה הבאה|סיום המשימה/ }).click();
  }
  await expect(page.getByText(/המשימה הושלמה/)).toBeVisible();
  await noHorizontalOverflow(page, 'explorer result');
});

test('mobile: a full case can be solved on a phone @mobile', async ({ page }) => {
  await newPlayer(page);
  await page.getByRole('button', { name: /בחירת משימה/ }).click();
  await playCase(page, SCENARIOS[4]);
  await expect(page.getByText('המסקנה אושרה.')).toBeVisible();
  await noHorizontalOverflow(page, 'results');
});
