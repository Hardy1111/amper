// Checks the screen that is open now: text contrast, tap size, one main button,
// nothing covering a button, and nothing wider than its space.
const { expect } = require('@playwright/test');
const { textPairs, ratio } = require('./contrast');

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.evaluate(() => Promise.all(document.getAnimations()
    .filter((a) => a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
}

async function audit(page, name, { mainButtons = 1 } = {}) {
  await settle(page);
  const found = await page.evaluate(() => {
    const visible = (el) => el.checkVisibility() && !el.closest('.sr-only');
    const toHex = (c) => `#${c.match(/[\d.]+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
    const background = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const c = getComputedStyle(e).backgroundColor;
        if (c !== 'rgba(0, 0, 0, 0)') return toHex(c);
      }
      return '#FFFFFF';
    };
    const text = [];
    const walker = document.createTreeWalker(document.querySelector('.phone'), NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const el = walker.currentNode.parentElement;
      if (!walker.currentNode.data.trim() || !visible(el)) continue;
      const style = getComputedStyle(el);
      text.push({ text: walker.currentNode.data.trim(), fg: toHex(style.color), bg: background(el), size: parseFloat(style.fontSize) });
    }
    const controls = [...document.querySelectorAll('button, input')].filter(visible).map((el) => {
      const r = el.getBoundingClientRect();
      const label = el.getAttribute('aria-label') || el.textContent.trim() || el.labels?.[0]?.textContent.trim();
      return { label, w: r.width, h: r.height, named: !!label, disabled: el.disabled };
    });
    const covered = [...document.querySelectorAll('.actions button')].filter((el) => {
      const r = el.getBoundingClientRect();
      return [[.5, .5], [.1, .15], [.9, .15], [.1, .85], [.9, .85]].some(([x, y]) => {
        const top = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
        return !top || !el.contains(top);
      });
    }).map((el) => el.textContent);
    const edge = document.querySelector('.phone').getBoundingClientRect();
    const spilling = [...document.querySelectorAll('#view *')].filter((el) => visible(el) && !el.closest('svg')
      && (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && getComputedStyle(el).display !== 'inline' && !el.matches('input, .live, .slot > div')
        || el.getBoundingClientRect().right > edge.right + 1)).map((el) => el.className || el.tagName);
    return { text, controls, covered, spilling, main: document.querySelectorAll('.btn--primary').length };
  });

  for (const t of found.text) {
    expect.soft(ratio(t.fg, t.bg), `${name}: "${t.text}" ${t.fg} on ${t.bg}`).toBeGreaterThanOrEqual(4.5);
    expect.soft(textPairs.has(`${t.fg} on ${t.bg}`), `${name}: ${t.fg} on ${t.bg} ("${t.text}") is listed in contrast-check.md`).toBe(true);
    expect.soft(t.size, `${name}: "${t.text}" font size`).toBeGreaterThanOrEqual(12);
  }
  for (const c of found.controls) {
    expect.soft(c.named, `${name}: every control has a name`).toBe(true);
    expect.soft(Math.min(c.w, c.h), `${name}: "${c.label}" tap size`).toBeGreaterThanOrEqual(44);
  }
  expect.soft(found.covered, `${name}: buttons covered by something`).toEqual([]);
  expect.soft(found.spilling, `${name}: content wider than its space`).toEqual([]);
  expect.soft(found.main, `${name}: number of main buttons`).toBe(mainButtons);
}

module.exports = { audit, settle };
