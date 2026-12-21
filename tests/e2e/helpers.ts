import { expect, type Locator, type Page } from '@playwright/test';
import type { Scenario, Task } from '../../src/game/types';

/** The interface language the helpers expect. Tests that play in English call setTestLang('en'). */
let lang: 'he' | 'en' = 'he';
export const setTestLang = (l: 'he' | 'en') => {
  lang = l;
};
export const T = <X,>(he: X, en: X): X => (lang === 'he' ? he : en);

export async function newPlayer(page: Page, name = 'Tester') {
  await page.goto('/');
  if (lang === 'en') await page.getByRole('button', { name: 'English', exact: true }).click();
  await page.getByRole('button', { name: T(/משחק חדש/, /start new game/i) }).click();
  await page.getByPlaceholder(T('שם הבלש', 'Detective name')).fill(name);
  await page.getByRole('button', { name: T(/תחילת הקריירה/, /begin career/i) }).click();
  await page.getByRole('button', { name: T(/דילוג על המדריך/, /skip tutorial/i) }).click();
  await expect(page.getByText(T('פרופיל החוקר', 'Investigator profile'))).toBeVisible();
}

export async function noHorizontalOverflow(page: Page, where: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `horizontal overflow on ${where}`).toBeLessThanOrEqual(0);
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MODULE_TAB_HE: Record<string, RegExp> = {
  analysis: /ניתוח/,
  map: /מפ/,
  timeline: /ציר/,
  board: /לוח/,
  report: /דוח/,
  evidence: /ראיות/,
  case: /תיק/,
};
const MODULE_TAB_EN: Record<string, RegExp> = {
  analysis: /analysis/i,
  map: /map/i,
  timeline: /timeline/i,
  board: /board/i,
  report: /report/i,
  evidence: /evidence/i,
  case: /case/i,
};

export async function openModule(page: Page, module: string) {
  await page.getByRole('tab', { name: T(MODULE_TAB_HE, MODULE_TAB_EN)[module] }).locator('visible=true').first().click();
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
          await card.getByRole('button', { name: T(`הזזת ${want} למעלה`, `Move ${want} up`), exact: true }).click();
        }
      }
      break;
    }
    case 'mapCountry':
      for (const id of task.correct) await tapCountry(card, id);
      break;
    case 'mapPin':
      await card.getByLabel(T('קו רוחב', 'Latitude')).fill(String(task.target.lat));
      await card.getByLabel(T('קו אורך', 'Longitude')).fill(String(task.target.lon));
      await card.getByRole('button', { name: T(/נעיצת סיכה/, /place pin/i) }).click();
      break;
    case 'deduction':
      for (const [a, b] of task.links) {
        await card.getByLabel(T('כרטיס ראשון', 'First card')).selectOption(a);
        await card.getByLabel(T('כרטיס שני', 'Second card')).selectOption(b);
        await card.getByRole('button', { name: T('חיבור', 'Connect'), exact: true }).click();
      }
      break;
    case 'elimination':
      for (const t of task.theories) if (t.id !== task.keep) await card.getByRole('button', { name: new RegExp('^' + esc(t.label)) }).click();
      break;
  }
  await card.getByRole('button', { name: T(/בדיקת התשובה/, /check answer/i) }).click();
  await expect(card.getByText(T(/^נפתר\./, /^Solved\./))).toBeVisible();
}

/** Play a whole case perfectly and submit the report. */
export async function playCase(page: Page, s: Scenario) {
  await page.locator('.mission', { hasText: s.title }).getByRole('button').click();
  await page.getByRole('button', { name: T(/תחילת החקירה|חקירה חוזרת/, /begin investigation|replay investigation/i) }).click();
  await expect(page.getByRole('heading', { name: s.title })).toBeVisible();
  for (const t of s.tasks) {
    await openModule(page, t.module);
    await solveTask(page, t);
  }
  await openModule(page, 'report');
  await expect(page.getByText(T(/כל משימות החקירה נפתרו/, /all investigation tasks are resolved/i))).toBeVisible();
  for (const id of s.report.requiredEvidence) {
    const title = s.evidence.find((e) => e.id === id)!.title;
    await page.getByRole('button', { name: new RegExp('^' + esc(title)) }).locator('visible=true').first().click();
  }
  const conc = s.report.options.find((o) => o.id === s.report.correct)!.label;
  await page.getByRole('button', { name: new RegExp('^' + esc(conc) + '$') }).click();
  await page.getByRole('button', { name: T(/הגשת החקירה/, /submit investigation/i) }).click();
  await page.getByRole('button', { name: T(/הגשת הדוח/, /submit report/i) }).click();
  await expect(page.getByRole('heading', { name: T('דוח החקירה', 'Investigation report'), exact: true })).toBeVisible();
}
