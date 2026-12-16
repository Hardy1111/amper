const { test, expect } = require('@playwright/test');
const { audit } = require('./audit');

const screen = (page) => page.locator('[data-screen]');
const button = (page, name) => page.getByRole('button', { name, exact: true });
const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name });
const isOn = (page, name) => expect(screen(page)).toHaveAttribute('data-screen', name);

let problems;
test.beforeEach(async ({ page }) => {
  problems = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(e.message));
});
test.afterEach(() => expect(problems, 'console errors').toEqual([]));

async function join(page) {
  await page.goto('/');
  await button(page, 'Join').click();
  await isOn(page, 'home');
}
async function payWithWallet(page) {
  await tab(page, 'Bill').click();
  await button(page, 'Pay 45,000 IQD').click();
  await button(page, 'Confirm payment').click();
  await isOn(page, 'receipt');
}

test('Join: loading, phone error, then a valid join', async ({ page }) => {
  await page.goto('/');
  await isOn(page, 'loading');
  await isOn(page, 'join');
  await expect(page.getByLabel('Phone number')).toHaveValue('750 123 4567');
  await expect(page.getByRole('radio', { name: /Aram/ })).toBeChecked();
  await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0);
  await expect(page.getByRole('navigation')).toBeHidden();
  await audit(page, 'Join');

  for (const wrong of ['750 123', '0750 123 4567', '']) {
    await page.getByLabel('Phone number').fill(wrong);
    await button(page, 'Join').click();
    await expect(page.getByRole('alert')).toHaveText('Enter your 10-digit phone number, e.g. 750 123 4567');
    await expect(page.getByRole('alert').locator('svg')).toBeVisible();
    await expect(page.locator('.field')).toHaveCSS('border-top-color', 'rgb(217, 45, 32)');
  }
  await audit(page, 'Join error');

  await page.getByLabel('Phone number').pressSequentially('7');
  await expect(page.getByRole('alert')).toBeEmpty();
  await page.getByLabel('Phone number').fill('750 123 4567');
  await button(page, 'Join').click();
  await expect(page.getByText('Joining…')).toBeVisible();
  await expect(page.locator('.spinner')).toBeVisible();
  await isOn(page, 'home');
});

test('Home: one consistent time, no Back, opens Schedule and Bill', async ({ page }) => {
  await join(page);
  await expect(page.locator('#clock')).toHaveText('11:50');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Good morning, Shilan/);
  await expect(page.getByText('Updated 11:50')).toBeVisible();
  await expect(page.getByText('Grid back at 14:00 · in 2 h 10 min')).toBeVisible();
  await expect(page.getByText('45,000 IQD · Due 20 Nov')).toBeVisible();
  await expect(page.getByText('in 7 days')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0);
  await audit(page, 'Home');
  await page.getByRole('button', { name: /November bill/ }).click();
  await isOn(page, 'bill');
  await button(page, 'Back').click();
  await page.getByRole('button', { name: /Reminders/ }).click();
  await isOn(page, 'schedule');
});

test('Task 1: check today’s power and set a reminder', async ({ page }) => {
  await join(page);
  await button(page, 'See today’s schedule').click();
  await isOn(page, 'schedule');
  await expect(page.getByRole('radio', { name: /14:00 – 18:00/ })).toBeChecked();
  await expect(page.getByText('Now · 2 h 10 min left')).toBeVisible();
  await audit(page, 'Schedule');

  // the button follows the selected row
  await page.getByRole('radio', { name: /18:00 – 22:00/ }).click();
  await expect(button(page, 'Remind me at 18:00')).toBeEnabled();
  await audit(page, 'Schedule, 18:00 selected');
  await page.getByRole('radio', { name: /06:00 – 10:00/ }).click();
  await expect(button(page, 'Already finished')).toBeDisabled();
  await page.getByRole('radio', { name: /14:00 – 18:00/ }).click();
  await button(page, 'Remind me at 14:00').click();
  await expect(page.getByText('Saving…')).toBeVisible();

  const banner = page.locator('.toast');
  await expect(banner).toContainText('Reminder set for 14:00');
  await expect(banner).toContainText('We’ll notify you at 13:50, before grid power comes back.');
  await expect(page.locator('[data-slot="14:00"]')).toContainText('Reminder on · 13:50');
  await expect(button(page, 'Reminder on')).toBeDisabled();
  await expect(button(page, 'Reminder on')).toHaveCSS('cursor', 'not-allowed');
  await audit(page, 'Reminder set');

  // fix 3: the banner is above the day switch and does not touch the button
  const box = (locator) => locator.boundingBox();
  const [b, s, r] = [await box(banner), await box(page.locator('.switch-day')), await box(button(page, 'Reminder on'))];
  expect(b.y + b.height).toBeLessThanOrEqual(s.y);
  expect(b.y + b.height).toBeLessThan(r.y);

  await button(page, 'Cancel reminder').click();
  await expect(banner).toHaveCount(0);
  await expect(button(page, 'Remind me at 14:00')).toBeEnabled();
  await expect(page.getByText('Reminder on')).toHaveCount(0);
});

test('Tomorrow: empty state and back to today', async ({ page }) => {
  await join(page);
  await tab(page, 'Schedule').click();
  await button(page, 'Tomorrow').click();
  await expect(page.getByRole('heading', { name: 'No schedule yet' })).toBeVisible();
  await expect(page.getByText('Aram usually shares tomorrow’s schedule after 22:00. We’ll let you know.')).toBeVisible();
  await audit(page, 'Tomorrow');
  await button(page, 'Back to today').click();
  await expect(page.getByText('Morning')).toBeVisible();
});

test('Task 2: pay the bill with the mobile wallet', async ({ page }) => {
  await join(page);
  await tab(page, 'Bill').click();
  await expect(page.getByText('Due in 7 days')).toBeVisible();
  await audit(page, 'Bill');
  await button(page, 'Pay 45,000 IQD').click();
  await isOn(page, 'pay');
  await expect(page.getByRole('radio', { name: /Mobile wallet/ })).toBeChecked();
  await audit(page, 'Pay');
  await button(page, 'Confirm payment').click();
  await isOn(page, 'paying');
  await expect(page.getByText('Paying 45,000 IQD…')).toBeVisible();
  await expect(page.getByRole('navigation')).toBeHidden();
  await expect(page.getByRole('button')).toHaveCount(0);
  await audit(page, 'Paying', { mainButtons: 0 });

  await isOn(page, 'receipt');
  await expect(page.getByText('Payment done!')).toBeVisible();
  await expect(page.locator('.toast')).toContainText('Aram’s generator has been notified.');
  await expect(page.getByText('13 Nov · 11:58')).toBeVisible();
  await expect(page.locator('#clock')).toHaveText('11:58');
  await expect(page.getByText('AMP-1113-0412')).toBeVisible();
  await audit(page, 'Receipt');
  await button(page, 'Back to Home').click();
  await isOn(page, 'home');
  await expect(page.getByText('45,000 IQD · Paid 13 Nov')).toBeVisible();
  await expect(page.getByText('Updated 11:58')).toBeVisible();
  await audit(page, 'Home, paid');

  await tab(page, 'Bill').click();
  await expect(button(page, 'Paid')).toBeDisabled();
  await expect(page.locator('.hero')).toContainText('Paid');
  await expect(page.locator('.pay-row').first()).toContainText('November');
  await expect(page.locator('.pay-row')).toHaveCount(3);
  await audit(page, 'Bill, paid');
});

test('Task 2: card declined, then pay with the wallet', async ({ page }) => {
  await join(page);
  await tab(page, 'Bill').click();
  await button(page, 'Pay 45,000 IQD').click();
  await page.getByRole('radio', { name: /Debit card/ }).click();
  await button(page, 'Confirm payment').click();
  await isOn(page, 'paying');
  await isOn(page, 'pay');
  await expect(page.getByRole('alert')).toContainText('Card declined');
  await expect(page.getByRole('alert')).toContainText('Your bank said no. Use your mobile wallet or try another card.');
  await expect(page.locator('.option.is-declined')).toContainText('Debit card');
  await expect(page.locator('.option.is-declined')).toHaveCSS('border-top-color', 'rgb(217, 45, 32)');
  await audit(page, 'Card declined');
  await button(page, 'Pay with mobile wallet').click();
  await isOn(page, 'receipt');
  await expect(page.locator('.receipt')).toContainText('Mobile wallet');
});

test('Back works on every screen that has it', async ({ page }) => {
  await join(page);
  await button(page, 'See today’s schedule').click();
  await button(page, 'Back').click();
  await isOn(page, 'home');
  await tab(page, 'Bill').click();
  await button(page, 'Pay 45,000 IQD').click();
  await button(page, 'Back').click();
  await isOn(page, 'bill');
  await tab(page, 'Profile').click();
  await button(page, 'Back').click();
  await isOn(page, 'bill');
  await button(page, 'Back').click();
  await isOn(page, 'home');

  await payWithWallet(page);
  await button(page, 'Back').click();
  await isOn(page, 'home');
  // the phone's own Back button must not reach Pay or Paying again
  for (let i = 0; i < 3; i++) {
    await page.goBack();
    await page.waitForTimeout(100);
    expect(await screen(page).getAttribute('data-screen')).not.toMatch(/pay|receipt|join/);
    if (await page.evaluate(() => history.state?.depth === 0)) break;
  }
});

test('Leaving the Paying screen cancels the payment', async ({ page }) => {
  await join(page);
  await tab(page, 'Bill').click();
  await button(page, 'Pay 45,000 IQD').click();
  await button(page, 'Confirm payment').click();
  await isOn(page, 'paying');
  await page.goBack();
  await isOn(page, 'bill');
  await page.waitForTimeout(2200);
  await isOn(page, 'bill');
  await expect(button(page, 'Pay 45,000 IQD')).toBeEnabled();
});

test('All four tabs', async ({ page }) => {
  await join(page);
  for (const name of ['Schedule', 'Bill', 'Profile', 'Home']) {
    await tab(page, name).click();
    await isOn(page, name.toLowerCase());
    await expect(tab(page, name)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[aria-current]')).toHaveCount(1);
  }
});

test('Profile: reminder switch matches the Schedule, reset clears everything', async ({ page }) => {
  await join(page);
  await tab(page, 'Profile').click();
  await audit(page, 'Profile', { mainButtons: 0 });
  await page.getByRole('switch').click();
  await tab(page, 'Schedule').click();
  await expect(button(page, 'Reminder on')).toBeDisabled();
  await tab(page, 'Profile').click();
  await expect(page.getByRole('switch')).toBeChecked();
  await button(page, 'Reset demo data').click();
  await isOn(page, 'join');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('A reload keeps everything', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: /Sherwan/ }).click();
  await button(page, 'Join').click();
  await button(page, 'See today’s schedule').click();
  await button(page, 'Remind me at 14:00').click();
  await expect(page.locator('.toast')).toBeVisible();
  await payWithWallet(page);
  await button(page, 'Back to Home').click();

  await page.reload();
  await isOn(page, 'home');
  await expect(page.getByText('Sherwan’s generator')).toBeVisible();
  await audit(page, 'Home, Sherwan');
  await tab(page, 'Schedule').click();
  await expect(page.locator('[data-slot="14:00"]')).toContainText('Reminder on · 13:50');
  await tab(page, 'Bill').click();
  await page.reload();
  await isOn(page, 'bill');
  await expect(button(page, 'Paid')).toBeDisabled();
});

test('Keyboard only: choose an option and join', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Phone number').focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /Sherwan/ })).toBeChecked();
  await expect(page.locator('.option.is-selected')).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await isOn(page, 'home');
});

for (const [width, height] of [[360, 640], [375, 667], [430, 932]]) {
  test(`Other phone sizes: ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await isOn(page, 'join');
    await audit(page, 'Join');
    await button(page, 'Join').click();
    await isOn(page, 'home');
    await audit(page, 'Home');
    await tab(page, 'Schedule').click();
    await page.getByRole('radio', { name: /18:00 – 22:00/ }).click();
    await audit(page, 'Schedule');
    await button(page, 'Remind me at 18:00').click();
    await expect(page.locator('.toast')).toBeInViewport();
    await audit(page, 'Reminder set');
    await payWithWallet(page);
    await audit(page, 'Receipt');
    await button(page, 'Back to Home').click();
    await audit(page, 'Home, paid');
    await tab(page, 'Bill').click();
    await audit(page, 'Bill, paid');
    await tab(page, 'Profile').click();
    await audit(page, 'Profile', { mainButtons: 0 });
  });
}

test('Laptop: a 390 × 844 phone in the middle', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await join(page);
  const view = await page.evaluate(() => {
    const el = document.querySelector('.phone');
    const r = el.getBoundingClientRect();
    return { w: el.clientWidth, h: el.clientHeight, left: r.left, right: innerWidth - r.right };
  });
  expect(view.w).toBe(390);
  expect(view.h).toBe(844);
  expect(Math.abs(view.left - view.right)).toBeLessThanOrEqual(1);
});
