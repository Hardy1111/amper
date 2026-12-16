# Contrast check

Every text and component colour pair used in Amper, calculated with the WCAG 2.2 formula:
`(L1 + 0.05) / (L2 + 0.05)`, where L is the relative luminance of the lighter and the darker colour.
Ratios are rounded to two decimals; PASS or FAIL is decided on the exact value. This file is made by `npm run contrast` from the colours in `styles.css`.

**Result: 52 of 52 pairs PASS.**

## Text (needs at least 4.5:1)

| Foreground | Background | Used for | Ratio | Result |
|---|---|---|---|---|
| `#141824` --ink | `#F4F5F9` --bg | Headings, app bar titles, amount on Pay, status bar | 16.25:1 | PASS |
| `#141824` --ink | `#FFFFFF` --surface | Card titles, sums, phone input, active tab label | 17.71:1 | PASS |
| `#5E6475` --muted | `#F4F5F9` --bg | Intro text, section labels, finished schedule row, secure note | 5.42:1 | PASS |
| `#5E6475` --muted | `#FFFFFF` --surface | Card details, inactive tab labels, inactive day | 5.91:1 | PASS |
| `#5E6475` --muted | `#E6E8EF` --line | "Off" pill, disabled button label | 4.82:1 | PASS |
| `#5E6475` --muted | `#E3F7EC` --grid-soft | Success banner message | 5.28:1 | PASS |
| `#5E6475` --muted | `#FEF3F2` --danger-soft | "Card declined" message | 5.43:1 | PASS |
| `#141824` --ink | `#E3F7EC` --grid-soft | Success banner title | 15.84:1 | PASS |
| `#141824` --ink | `#FFB21A` --brand | Primary buttons, "Due in 7 days" pill | 9.81:1 | PASS |
| `#141824` --ink | `#FFAA05` brand-hover | Primary button, mouse over | 9.28:1 | PASS |
| `#141824` --ink | `#F0A000` --brand-pressed | Primary button, pressed | 8.21:1 | PASS |
| `#8A5300` --brand-deep | `#FFF4DB` --brand-soft | "in 7 days" pill, avatar letter | 5.79:1 | PASS |
| `#8A5300` --brand-deep | `#F4F5F9` --bg | "Cancel reminder" and "Reset demo data" links | 5.81:1 | PASS |
| `#FFFFFF` --surface | `#161E3F` --navy | Hero cards, active day | 16.26:1 | PASS |
| `#FFB21A` --brand | `#161E3F` --navy | "POWER NOW", "NOVEMBER 2026", "Now" | 9.01:1 | PASS |
| `#0F7A48` --grid-text | `#E3F7EC` --grid-soft | "Grid" and "Paid" pills | 4.82:1 | PASS |
| `#9A5A00` --gen-text | `#FFEFD6` --gen-soft | "Generator" pill | 4.84:1 | PASS |
| `#B42318` --danger-text | `#F4F5F9` --bg | Phone number error text | 6.03:1 | PASS |
| `#B42318` --danger-text | `#FEF3F2` --danger-soft | "Card declined" title | 6.05:1 | PASS |

Large text only needs 3:1, but every text pair here reaches 4.5:1 anyway.

## Components: icons, borders and status colours (needs at least 3:1)

| Foreground | Background | Used for | Ratio | Result |
|---|---|---|---|---|
| `#B07800` --brand-edge | `#F4F5F9` --bg | Border of primary buttons and selected cards | 3.48:1 | PASS |
| `#B07800` --brand-edge | `#FFFFFF` --surface | Border of the selected radio and the reminder dot | 3.80:1 | PASS |
| `#B07800` --brand-edge | `#FFF4DB` --brand-soft | Border of the loader dots | 3.47:1 | PASS |
| `#868C9E` --control | `#F4F5F9` --bg | Phone input, Back and bell borders, outside edge | 3.08:1 | PASS |
| `#868C9E` --control | `#FFFFFF` --surface | Phone input, radio, Back and bell borders, inside edge | 3.36:1 | PASS |
| `#141824` --ink | `#FFFFFF` --surface | Back, bell and option icons | 17.71:1 | PASS |
| `#141824` --ink | `#F4F5F9` --bg | Icons in grey tiles | 16.25:1 | PASS |
| `#141824` --ink | `#FFF4DB` --brand-soft | Active tab icon, icons in amber tiles | 16.20:1 | PASS |
| `#141824` --ink | `#FFB21A` --brand | Check in the selected radio, button spinner | 9.81:1 | PASS |
| `#161E3F` --navy | `#FFB21A` --brand | Bolt icon in the logo and amber circle | 9.01:1 | PASS |
| `#FFB21A` --brand | `#161E3F` --navy | Amber circle and live dot on hero cards | 9.01:1 | PASS |
| `#FFFFFF` --surface | `#161E3F` --navy | Pin icon on the bill card, switch knob (on) | 16.26:1 | PASS |
| `#161E3F` --navy | `#F4F5F9` --bg | Focus outline | 14.92:1 | PASS |
| `#161E3F` --navy | `#FFFFFF` --surface | Active day, switch (on) | 16.26:1 | PASS |
| `#5E6475` --muted | `#FFFFFF` --surface | Inactive tab icons, chevron, switch and its knob (off) | 5.91:1 | PASS |
| `#5E6475` --muted | `#F4F5F9` --bg | Lock icon, disabled button border (outside edge) | 5.42:1 | PASS |
| `#5E6475` --muted | `#E6E8EF` --line | Disabled button check and border (inside edge) | 4.82:1 | PASS |
| `#8A5300` --brand-deep | `#FFFFFF` --surface | Bell in a schedule row | 6.33:1 | PASS |
| `#8A5300` --brand-deep | `#FFF4DB` --brand-soft | Calendar icon (Tomorrow) | 5.79:1 | PASS |
| `#17B26A` --grid | `#161E3F` --navy | Timeline: grid | 5.89:1 | PASS |
| `#17855C` --grid-past | `#161E3F` --navy | Timeline: finished grid (faded) | 3.52:1 | PASS |
| `#F08C00` --gen | `#161E3F` --navy | Timeline: generator | 6.55:1 | PASS |
| `#A3A9B8` --off | `#161E3F` --navy | Timeline: off | 6.91:1 | PASS |
| `#0F7A48` --grid-text | `#FFFFFF` --surface | Edge of the green schedule bar | 5.39:1 | PASS |
| `#0F7A48` --grid-text | `#F4F5F9` --bg | Receipt check circle, success banner border, edge of the finished row bar | 4.95:1 | PASS |
| `#0F7A48` --grid-text | `#E3F7EC` --grid-soft | Edge of the green dot, past payment check, banner tick | 4.82:1 | PASS |
| `#FFFFFF` --surface | `#0F7A48` --grid-text | White check on the green circle | 5.39:1 | PASS |
| `#9A5A00` --gen-text | `#FFFFFF` --surface | Edge of the orange schedule bar | 5.47:1 | PASS |
| `#9A5A00` --gen-text | `#FFEFD6` --gen-soft | Edge of the orange dot | 4.84:1 | PASS |
| `#5E6475` --muted | `#E6E8EF` --line | Edge of the grey dot in the "Off" pill | 4.82:1 | PASS |
| `#D92D20` --danger | `#F4F5F9` --bg | Phone input error border and its focus outline, declined card border, outside edge | 4.43:1 | PASS |
| `#D92D20` --danger | `#FFFFFF` --surface | Same borders, inside edge, and the alert icon in the input | 4.83:1 | PASS |
| `#D92D20` --danger | `#FEF3F2` --danger-soft | Alert icon and border of the "Card declined" banner | 4.44:1 | PASS |

## Not counted: decoration

WCAG 1.4.11 only covers graphics that are needed to understand or use the screen. These are not, because text, an icon or a border that passes sits next to them:

- `--line` outlines around white cards, unselected option cards and schedule rows, and divider lines (`--navy-soft` on the bill card).
- The amber, green and orange fills on light backgrounds. The fill alone is below 3:1 (amber on the background is 1.66:1), so each one has a darker edge that passes: `--brand-edge`, `--grid-text` or `--gen-text`.
- Soft circles and tiles behind icons, the loading skeleton, the confetti, and the battery outline in the status bar.

## Figma colours that were replaced

| Figma | Ratio | Now | Ratio |
|---|---|---|---|
| `#6B7183` text on `#F4F5F9` | 4.47:1 | `#5E6475` --muted | 5.42:1 |
| `#B26F00` text on `#FFF4DB` | 3.72:1 | `#8A5300` --brand-deep | 5.79:1 |
| `#17B26A` text on `#E3F7EC` | 2.47:1 | `#0F7A48` --grid-text | 4.82:1 |
| `#F08C00` text on `#FFEFD6` | 2.20:1 | `#9A5A00` --gen-text | 4.84:1 |
| White check on `#17B26A` | 2.76:1 | White on `#0F7A48` | 5.39:1 |
| `#E6E8EF` input border on white | 1.22:1 | `#868C9E` --control | 3.36:1 |
