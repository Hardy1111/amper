// Works out the WCAG 2.2 contrast ratio of every colour pair used in the app and
// writes contrast-check.md. Colours are read from styles.css. Run: npm run contrast
const fs = require('fs');
const path = require('path');

const css = fs.readFileSync(path.join(__dirname, '../styles.css'), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9A-F]{6})/gi)].map((m) => [m[1], m[2].toUpperCase()]));
const HOVER = { 'brand-hover': '#FFAA05', 'surface-hover': '#FBFBFD' };
const hex = (name) => {
  const value = tokens[name] || HOVER[name];
  if (!value) throw new Error(`Unknown colour ${name}`);
  return value;
};

// WCAG: L = 0.2126 R + 0.7152 G + 0.0722 B (linear RGB), ratio = (L1 + 0.05) / (L2 + 0.05)
const luminance = (h) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground, background, where it is used]
const TEXT = [
  ['ink', 'bg', 'Headings, app bar titles, amount on Pay, status bar'],
  ['ink', 'surface', 'Card titles, sums, phone input, active tab label'],
  ['muted', 'bg', 'Intro text, section labels, finished schedule row, secure note'],
  ['muted', 'surface', 'Card details, inactive tab labels, inactive day'],
  ['muted', 'line', '"Off" pill, disabled button label'],
  ['muted', 'grid-soft', 'Success banner message'],
  ['muted', 'danger-soft', '"Card declined" message'],
  ['ink', 'grid-soft', 'Success banner title'],
  ['ink', 'brand', 'Primary buttons, "Due in 7 days" pill'],
  ['ink', 'brand-hover', 'Primary button, mouse over'],
  ['ink', 'brand-pressed', 'Primary button, pressed'],
  ['brand-deep', 'brand-soft', '"in 7 days" pill, avatar letter'],
  ['brand-deep', 'bg', '"Cancel reminder" and "Reset demo data" links'],
  ['surface', 'navy', 'Hero cards, active day'],
  ['brand', 'navy', '"POWER NOW", "NOVEMBER 2026", "Now"'],
  ['grid-text', 'grid-soft', '"Grid" and "Paid" pills'],
  ['gen-text', 'gen-soft', '"Generator" pill'],
  ['danger-text', 'bg', 'Phone number error text'],
  ['danger-text', 'danger-soft', '"Card declined" title'],
];
const PARTS = [
  ['brand-edge', 'bg', 'Border of primary buttons and selected cards'],
  ['brand-edge', 'surface', 'Border of the selected radio and the reminder dot'],
  ['brand-edge', 'brand-soft', 'Border of the loader dots'],
  ['control', 'bg', 'Phone input, Back and bell borders, outside edge'],
  ['control', 'surface', 'Phone input, radio, Back and bell borders, inside edge'],
  ['ink', 'surface', 'Back, bell and option icons'],
  ['ink', 'bg', 'Icons in grey tiles'],
  ['ink', 'brand-soft', 'Active tab icon, icons in amber tiles'],
  ['ink', 'brand', 'Check in the selected radio, button spinner'],
  ['navy', 'brand', 'Bolt icon in the logo and amber circle'],
  ['brand', 'navy', 'Amber circle and live dot on hero cards'],
  ['surface', 'navy', 'Pin icon on the bill card, switch knob (on)'],
  ['navy', 'bg', 'Focus outline'],
  ['navy', 'surface', 'Active day, switch (on)'],
  ['muted', 'surface', 'Inactive tab icons, chevron, switch and its knob (off)'],
  ['muted', 'bg', 'Lock icon, disabled button border (outside edge)'],
  ['muted', 'line', 'Disabled button check and border (inside edge)'],
  ['brand-deep', 'surface', 'Bell in a schedule row'],
  ['brand-deep', 'brand-soft', 'Calendar icon (Tomorrow)'],
  ['grid', 'navy', 'Timeline: grid'],
  ['grid-past', 'navy', 'Timeline: finished grid (faded)'],
  ['gen', 'navy', 'Timeline: generator'],
  ['off', 'navy', 'Timeline: off'],
  ['grid-text', 'surface', 'Edge of the green schedule bar'],
  ['grid-text', 'bg', 'Receipt check circle, success banner border, edge of the finished row bar'],
  ['grid-text', 'grid-soft', 'Edge of the green dot, past payment check, banner tick'],
  ['surface', 'grid-text', 'White check on the green circle'],
  ['gen-text', 'surface', 'Edge of the orange schedule bar'],
  ['gen-text', 'gen-soft', 'Edge of the orange dot'],
  ['muted', 'line', 'Edge of the grey dot in the "Off" pill'],
  ['danger', 'bg', 'Phone input error border and its focus outline, declined card border, outside edge'],
  ['danger', 'surface', 'Same borders, inside edge, and the alert icon in the input'],
  ['danger', 'danger-soft', 'Alert icon and border of the "Card declined" banner'],
];

const rows = (pairs, need) => pairs.map(([f, b, use]) => {
  const r = ratio(hex(f), hex(b));
  return { f, b, use, r, pass: r >= need };
});
const text = rows(TEXT, 4.5);
const parts = rows(PARTS, 3);
// Shown with two decimals; PASS/FAIL is decided on the exact number
const show = (r) => `${r.toFixed(2)}:1`;
const name = (n) => (tokens[n] ? `--${n}` : n);
const table = (list) => ['| Foreground | Background | Used for | Ratio | Result |', '|---|---|---|---|---|',
  ...list.map((x) => `| \`${hex(x.f)}\` ${name(x.f)} | \`${hex(x.b)}\` ${name(x.b)} | ${x.use} | ${show(x.r)} | ${x.pass ? 'PASS' : '**FAIL**'} |`)].join('\n');

module.exports = { textPairs: new Set(TEXT.map(([f, b]) => `${hex(f)} on ${hex(b)}`)), ratio };

if (require.main === module) {
  const failed = [...text, ...parts].filter((x) => !x.pass);
  fs.writeFileSync(path.join(__dirname, '../contrast-check.md'), `# Contrast check

Every text and component colour pair used in Amper, calculated with the WCAG 2.2 formula:
\`(L1 + 0.05) / (L2 + 0.05)\`, where L is the relative luminance of the lighter and the darker colour.
Ratios are rounded to two decimals; PASS or FAIL is decided on the exact value. This file is made by \`npm run contrast\` from the colours in \`styles.css\`.

**Result: ${text.length + parts.length - failed.length} of ${text.length + parts.length} pairs PASS.**

## Text (needs at least 4.5:1)

${table(text)}

Large text only needs 3:1, but every text pair here reaches 4.5:1 anyway.

## Components: icons, borders and status colours (needs at least 3:1)

${table(parts)}

## Not counted: decoration

WCAG 1.4.11 only covers graphics that are needed to understand or use the screen. These are not, because text, an icon or a border that passes sits next to them:

- \`--line\` outlines around white cards, unselected option cards and schedule rows, and divider lines (\`--navy-soft\` on the bill card).
- The amber, green and orange fills on light backgrounds. The fill alone is below 3:1 (amber on the background is ${show(ratio(hex('brand'), hex('bg')))}), so each one has a darker edge that passes: \`--brand-edge\`, \`--grid-text\` or \`--gen-text\`.
- Soft circles and tiles behind icons, the loading skeleton, the confetti, and the battery outline in the status bar.

## Figma colours that were replaced

| Figma | Ratio | Now | Ratio |
|---|---|---|---|
| \`#6B7183\` text on \`${hex('bg')}\` | ${show(ratio('#6B7183', hex('bg')))} | \`${hex('muted')}\` --muted | ${show(ratio(hex('muted'), hex('bg')))} |
| \`#B26F00\` text on \`${hex('brand-soft')}\` | ${show(ratio('#B26F00', hex('brand-soft')))} | \`${hex('brand-deep')}\` --brand-deep | ${show(ratio(hex('brand-deep'), hex('brand-soft')))} |
| \`#17B26A\` text on \`${hex('grid-soft')}\` | ${show(ratio('#17B26A', hex('grid-soft')))} | \`${hex('grid-text')}\` --grid-text | ${show(ratio(hex('grid-text'), hex('grid-soft')))} |
| \`#F08C00\` text on \`${hex('gen-soft')}\` | ${show(ratio('#F08C00', hex('gen-soft')))} | \`${hex('gen-text')}\` --gen-text | ${show(ratio(hex('gen-text'), hex('gen-soft')))} |
| White check on \`#17B26A\` | ${show(ratio('#FFFFFF', '#17B26A'))} | White on \`${hex('grid-text')}\` | ${show(ratio('#FFFFFF', hex('grid-text')))} |
| \`#E6E8EF\` input border on white | ${show(ratio('#E6E8EF', '#FFFFFF'))} | \`${hex('control')}\` --control | ${show(ratio(hex('control'), '#FFFFFF'))} |
`);
  console.log(`${text.length + parts.length} pairs, ${failed.length} failed`);
  failed.forEach((x) => console.log('FAIL', x.f, x.b, show(x.r)));
  process.exitCode = failed.length ? 1 : 0;
}
