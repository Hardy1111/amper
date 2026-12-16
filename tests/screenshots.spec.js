// Saves every screen and state into screenshots/. Run: npm run screenshots
const { test, expect } = require('@playwright/test');
const { settle } = require('./audit');

const button = (page, name) => page.getByRole('button', { name, exact: true });
const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name });
const isOn = (page, name) => expect(page.locator('[data-screen]')).toHaveAttribute('data-screen', name);

async function save(page, ...names) {
  await page.mouse.move(0, 0);
  await settle(page);
  const shot = await page.screenshot();
  for (const name of names) require('fs').writeFileSync(`screenshots/${name}.png`, shot);
}

test.beforeAll(() => require('fs').mkdirSync('screenshots', { recursive: true }));

test('all screenshots', async ({ page }) => {
  test.setTimeout(90000);

  // Join
  await page.goto('/');
  await page.waitForTimeout(350);
  const loading = await page.screenshot();
  require('fs').writeFileSync('screenshots/State · Loading (first open).png', loading);
  await isOn(page, 'join');
  await save(page, 'T1 · 01 Join');
  await page.getByLabel('Phone number').fill('750 123');
  await button(page, 'Join').click();
  await save(page, 'T1 · 01 Join (phone error)', 'State · Error (Join phone number)');
  await page.getByLabel('Phone number').fill('750 123 4567');
  await button(page, 'Join').click();

  // Task 1
  await isOn(page, 'home');
  await save(page, 'T1 · 02 Home', 'After fix 1 · Home times', 'After fix 2 · Home no back');
  await button(page, 'See today’s schedule').click();
  await save(page, 'T1 · 03 Schedule');
  await button(page, 'Remind me at 14:00').click();
  await page.waitForTimeout(150);
  require('fs').writeFileSync('screenshots/State · Loading (saving in button).png', await page.screenshot());
  await expect(page.locator('.toast')).toBeVisible();
  await save(page, 'T1 · 03b Reminder set', 'After fix 3 · Reminder banner', 'State · Success (Reminder set)',
    'Heuristic 3 · User control and freedom (Cancel reminder)', 'Heuristic 8 · Aesthetic and minimalist design (Reminder banner)');
  await button(page, 'Tomorrow').click();
  await save(page, 'T1 · Tomorrow', 'State · Empty (Tomorrow)');

  // Task 2
  await tab(page, 'Bill').click();
  await save(page, 'T2 · 04 Bill', 'Heuristic 4 · Consistency and standards (Bill)');
  await button(page, 'Pay 45,000 IQD').click();
  await save(page, 'T2 · 05 Pay', 'Heuristic 6 · Recognition rather than recall (Pay)');
  await page.getByRole('radio', { name: /Debit card/ }).click();
  await button(page, 'Confirm payment').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await save(page, 'T2 · 05c Card declined', 'State · Error (Card declined)', 'Heuristic 9 · Help users recover from errors (Card declined)');
  await button(page, 'Pay with mobile wallet').click();
  await isOn(page, 'paying');
  await save(page, 'T2 · 05b Paying', 'State · Loading (Paying)', 'Heuristic 1 · Visibility of system status (Paying)');
  await isOn(page, 'receipt');
  await expect(page.locator('.toast')).toBeVisible();
  await save(page, 'T2 · 06 Receipt', 'State · Success (Receipt)');
  await button(page, 'Back to Home').click();
  await save(page, 'T1 · 02 Home (bill paid)');
  await tab(page, 'Bill').click();
  await save(page, 'T2 · 04 Bill (paid)', 'Heuristic 5 · Error prevention (cannot pay twice)');
  await tab(page, 'Profile').click();
  await save(page, 'Profile');
});

test('laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await button(page, 'Join').click();
  await isOn(page, 'home');
  await save(page, 'Laptop · phone frame');
});
