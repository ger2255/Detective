import { expect, type Locator, type Page } from '@playwright/test';
import type { Scenario, Task } from '../../src/game/types';

export async function newPlayer(page: Page, name = 'Tester') {
  await page.goto('/');
  await page.getByRole('button', { name: /start new game/i }).click();
  await page.getByPlaceholder('Detective name').fill(name);
  await page.getByRole('button', { name: /begin career/i }).click();
  await page.getByRole('button', { name: /skip tutorial/i }).click();
  await expect(page.getByText('Investigator profile')).toBeVisible();
}

export async function noHorizontalOverflow(page: Page, where: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `horizontal overflow on ${where}`).toBeLessThanOrEqual(0);
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MODULE_TAB: Record<string, RegExp> = {
  analysis: /analysis/i,
  map: /map/i,
  timeline: /timeline/i,
  board: /board/i,
  report: /report/i,
  evidence: /evidence/i,
  case: /case/i,
};

export async function openModule(page: Page, module: string) {
  await page.getByRole('tab', { name: MODULE_TAB[module] }).locator('visible=true').first().click();
}

async function tapCountry(card: Locator, id: string) {
  const path = card.locator(`path[data-id="${id}"]`);
  await path.dispatchEvent('pointerdown', { pointerId: 7, isPrimary: true, bubbles: true, clientX: 10, clientY: 10, pointerType: 'mouse' });
  await path.dispatchEvent('pointerup', { pointerId: 7, isPrimary: true, bubbles: true, clientX: 10, clientY: 10, pointerType: 'mouse' });
}

/** Answer a task correctly through the real UI. */
export async function solveTask(page: Page, task: Task) {
  const card = page.locator(`#task-${task.id}`);
  await card.scrollIntoViewIfNeeded();
  switch (task.type) {
    case 'choice':
      for (const id of task.correct) {
        const label = task.options.find((o) => o.id === id)!.label;
        await card.getByRole('button', { name: new RegExp('^' + esc(label)) }).click();
      }
      break;
    case 'flag':
      for (const id of task.correct) {
        const idx = task.items.findIndex((i) => i.id === id);
        await card.locator('.option').nth(idx).click();
      }
      break;
    case 'match': {
      const selects = card.locator('select');
      for (let i = 0; i < task.left.length; i++) await selects.nth(i).selectOption(task.pairs[task.left[i].id]);
      break;
    }
    case 'timeline': {
      for (let target = 0; target < task.order.length; target++) {
        const want = task.items.find((i) => i.id === task.order[target])!.label;
        for (;;) {
          const labels = await card.locator('.tl-item .tl-text b').allTextContents();
          const cur = labels.indexOf(want);
          if (cur === target) break;
          await card.getByRole('button', { name: `Move ${want} up`, exact: true }).click();
        }
      }
      break;
    }
    case 'mapCountry':
      for (const id of task.correct) await tapCountry(card, id);
      break;
    case 'mapPin':
      await card.getByLabel('Latitude').fill(String(task.target.lat));
      await card.getByLabel('Longitude').fill(String(task.target.lon));
      await card.getByRole('button', { name: /place pin/i }).click();
      break;
    case 'deduction':
      for (const [a, b] of task.links) {
        await card.getByLabel('First card').selectOption(a);
        await card.getByLabel('Second card').selectOption(b);
        await card.getByRole('button', { name: 'Connect', exact: true }).click();
      }
      break;
    case 'elimination':
      for (const t of task.theories) if (t.id !== task.keep) await card.getByRole('button', { name: new RegExp('^' + esc(t.label)) }).click();
      break;
  }
  await card.getByRole('button', { name: /check answer/i }).click();
  await expect(card.getByText(/^Solved\./)).toBeVisible();
}

/** Play a whole case perfectly and submit the report. */
export async function playCase(page: Page, s: Scenario) {
  await page.locator('.mission', { hasText: s.title }).getByRole('button').click();
  await page.getByRole('button', { name: /begin investigation|replay investigation/i }).click();
  await expect(page.getByRole('heading', { name: s.title })).toBeVisible();
  for (const t of s.tasks) {
    await openModule(page, t.module);
    await solveTask(page, t);
  }
  await openModule(page, 'report');
  await expect(page.getByText(/all investigation tasks are resolved/i)).toBeVisible();
  for (const id of s.report.requiredEvidence) {
    const title = s.evidence.find((e) => e.id === id)!.title;
    await page.getByRole('button', { name: new RegExp('^' + esc(title)) }).locator('visible=true').first().click();
  }
  const conc = s.report.options.find((o) => o.id === s.report.correct)!.label;
  await page.getByRole('button', { name: new RegExp('^' + esc(conc) + '$') }).click();
  await page.getByRole('button', { name: /submit investigation/i }).click();
  await page.getByRole('button', { name: /submit report/i }).click();
  await expect(page.getByText('Investigation report')).toBeVisible();
}
