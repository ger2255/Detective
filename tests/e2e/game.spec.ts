import { expect, test } from '@playwright/test';
import { SCENARIOS } from '../../src/scenarios';
import { maxScore } from '../../src/scoring/score';
import { newPlayer, noHorizontalOverflow, openModule, playCase, solveTask } from './helpers';

test.describe('navigation', () => {
  test('title screen buttons all lead somewhere @layout', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'DIGITAL DETECTIVE' })).toBeVisible();
    await expect(page.getByText('Observe. Analyze. Connect the Evidence. Solve the Mystery.')).toBeVisible();
    await expect(page.getByRole('button', { name: /continue investigation/i })).toBeDisabled();
    await noHorizontalOverflow(page, 'title');
    for (const [btn, heading] of [
      [/achievements/i, 'Achievements'],
      [/game instructions/i, 'Game instructions'],
      [/settings/i, 'Settings'],
    ] as const) {
      await page.getByRole('button', { name: btn }).click();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await noHorizontalOverflow(page, heading);
      await page.getByRole('button', { name: 'Back' }).click();
    }
    await page.getByRole('button', { name: /select mission/i }).click();
    await expect(page.getByText('Bureau registration')).toBeVisible();
  });

  test('dashboard tiles and screens render without overflow @layout', async ({ page }) => {
    await newPlayer(page);
    await noHorizontalOverflow(page, 'dashboard');
    for (const [tile, heading] of [
      ['Missions', 'Select mission'],
      ['World Explorer', 'World Explorer'],
      ['Achievements', 'Achievements'],
      ['Statistics', 'Investigation statistics'],
      ['Instructions', 'Game instructions'],
      ['Settings', 'Settings'],
    ]) {
      await page.locator('.tile', { hasText: tile }).click();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await noHorizontalOverflow(page, heading);
      await page.getByRole('button', { name: 'Dashboard' }).click();
    }
  });

  test('workstation modules render without overflow @layout', async ({ page }) => {
    await newPlayer(page);
    for (const s of SCENARIOS) {
      await page.locator('.ev-item', { hasText: s.title }).click();
      await page.getByRole('button', { name: /begin investigation|continue investigation/i }).first().click();
      for (const m of ['case', 'evidence', 'analysis', 'map', 'timeline', 'board', 'report']) {
        await openModule(page, m);
        await page.waitForTimeout(150);
        await noHorizontalOverflow(page, `${s.id}/${m}`);
      }
      await page.getByRole('button', { name: 'Exit to dashboard' }).click();
    }
  });
});

test.describe('scenarios', () => {
  for (const s of SCENARIOS) {
    test(`${s.caseNumber} ${s.title} can be solved perfectly for Gold`, async ({ page }) => {
      await newPlayer(page);
      await page.getByRole('button', { name: /choose a mission/i }).click();
      await playCase(page, s);
      await expect(page.locator('.score-big')).toHaveText(String(maxScore(s)));
      await expect(page.getByText(/· 100%/)).toBeVisible();
      await expect(page.getByLabel('Grade gold')).toBeVisible();
      await expect(page.getByText('Conclusion confirmed.')).toBeVisible();
    });
  }
});

test('mistakes, hints and reveals reduce the score', async ({ page }) => {
  const s = SCENARIOS[0];
  await newPlayer(page);
  await page.getByRole('button', { name: /choose a mission/i }).click();
  await page.getByRole('button', { name: /open case file/i }).first().click();
  await page.getByRole('button', { name: /begin investigation/i }).click();
  await openModule(page, 'analysis');
  const card = page.locator('#task-building');
  // Wrong answer twice, then reveal.
  await card.getByRole('button', { name: /Meiji Jingu/ }).click();
  await card.getByRole('button', { name: /check answer/i }).click();
  await expect(card.getByText('Not quite.')).toBeVisible();
  await card.getByRole('button', { name: /Kiyomizu/ }).click();
  await card.getByRole('button', { name: /check answer/i }).click();
  await card.getByRole('button', { name: /reveal answer/i }).click();
  await page.getByRole('button', { name: 'Reveal', exact: true }).click();
  await expect(card.getByText(/^Answer revealed\./)).toBeVisible();
  // Use a hint on the next task, then solve it.
  const flags = page.locator('#task-exifflags');
  await flags.getByRole('button', { name: /hint/i }).click();
  await expect(flags.getByText(/Hint 1:/)).toBeVisible();
  await solveTask(page, s.tasks.find((t) => t.id === 'exifflags')!);
  await expect(flags.getByText('+35 pts')).toBeVisible();
});

test('progress is saved, restored after reload, and reset clears it', async ({ page }) => {
  await newPlayer(page, 'Persist');
  await page.getByRole('button', { name: /choose a mission/i }).click();
  await playCase(page, SCENARIOS[1]);
  await page.reload();
  await page.getByRole('button', { name: /continue investigation/i }).click();
  await expect(page.getByRole('heading', { name: 'Persist' })).toBeVisible();
  await expect(page.locator('.ev-item', { hasText: SCENARIOS[1].title }).getByText('GOLD')).toBeVisible();
  await expect(page.getByText('Bronze Detective').first()).toBeVisible();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: /reset game/i }).click();
  await page.getByRole('button', { name: /reset everything/i }).click();
  await expect(page.getByRole('button', { name: /continue investigation/i })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('button', { name: /continue investigation/i })).toBeDisabled();
});

test('an in-progress case resumes with its answers @mobile', async ({ page }) => {
  const s = SCENARIOS[0];
  await newPlayer(page);
  await page.getByRole('button', { name: /choose a mission/i }).click();
  await page.getByRole('button', { name: /open case file/i }).first().click();
  await page.getByRole('button', { name: /begin investigation/i }).click();
  await openModule(page, 'analysis');
  await solveTask(page, s.tasks.find((t) => t.id === 'building')!);
  await page.reload();
  await page.getByRole('button', { name: /continue investigation/i }).click();
  await openModule(page, 'analysis');
  await expect(page.locator('#task-building').getByText(/^Solved\./)).toBeVisible();
  await noHorizontalOverflow(page, 'resumed workstation');
});

test('World Explorer mission can be completed @mobile', async ({ page }) => {
  await newPlayer(page);
  await page.locator('.tile', { hasText: 'World Explorer' }).click();
  await page.getByRole('button', { name: /start mission/i }).first().click();
  for (let i = 0; i < 6; i++) {
    const card = page.locator('.task');
    await card.getByRole('button', { name: /hint/i }).click();
    // Try candidate answers until solved, or until the reveal option appears.
    for (let k = 0; k < 6; k++) {
      if (await card.getByText(/^Solved\./).count()) break;
      const reveal = card.getByRole('button', { name: /reveal answer/i });
      if (await reveal.count()) {
        await reveal.click();
        await page.getByRole('button', { name: 'Reveal', exact: true }).click();
        break;
      }
      if (await card.locator('.option').count()) {
        await card.locator('.option').nth(k % (await card.locator('.option').count())).click();
      } else if (await card.getByLabel('Latitude').count()) {
        await card.getByLabel('Latitude').fill(String(k * 7));
        await card.getByLabel('Longitude').fill(String(k * 11));
        await card.getByRole('button', { name: /place pin/i }).click();
      } else {
        const path = card.locator('path[data-id]').nth(k * 13);
        await path.dispatchEvent('pointerdown', { pointerId: 3, bubbles: true });
        await path.dispatchEvent('pointerup', { pointerId: 3, bubbles: true });
      }
      await card.getByRole('button', { name: /check answer/i }).click();
    }
    await expect(card.getByText(/^(Solved|Answer revealed)\./)).toBeVisible();
    await page.getByRole('button', { name: /next question|finish mission/i }).click();
  }
  await expect(page.getByText(/mission complete/i)).toBeVisible();
  await noHorizontalOverflow(page, 'explorer result');
});

test('mobile: a full case can be solved on a phone @mobile', async ({ page }) => {
  await newPlayer(page);
  await page.getByRole('button', { name: /choose a mission/i }).click();
  await playCase(page, SCENARIOS[4]);
  await expect(page.getByText('Conclusion confirmed.')).toBeVisible();
  await noHorizontalOverflow(page, 'results');
});
