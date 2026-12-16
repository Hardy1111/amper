# Amper

Amper shows whether the power at home comes from the grid or the neighbourhood generator, shows today's schedule, and lets a family pay the monthly generator bill from their phone.

HCI course project (CSE304). Plain HTML, CSS and JavaScript: no build step, no framework, no backend. The schedule, the bill and the payment are sample data. No real money moves and no real notifications are sent.

| File | What it is |
|---|---|
| `index.html` | The page, the status bar and the loading skeleton |
| `styles.css` | Design tokens and all styles |
| `app.js` | Screens, navigation and saved data |
| `contrast-check.md` | Contrast ratio of every colour pair |
| `screenshots/` | Every screen and state |
| `tests/` | Playwright tests (not needed to run the app) |

## Open it on your computer

Double-click `index.html`. It opens in your browser. You need internet the first time, for the font.

To start again from the Join screen: **Profile → Reset demo data**.

## Put it online with GitHub Pages

1. Sign in at [github.com](https://github.com) and click **+ → New repository**.
2. Name it `amper`, choose **Public**, and click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Open the `amper` folder on your computer, select everything **inside** it and drag it into the browser. `index.html` must be at the top level of the repository, not inside another folder. If there is a `node_modules` folder, leave it out.
5. Click **Commit changes**.
6. Go to **Settings → Pages**. Under **Build and deployment** choose **Deploy from a branch**, then branch **main** and folder **/ (root)**, and click **Save**.
7. Wait one or two minutes and reload that page. Your link is:

   **https://USERNAME.github.io/amper/** (with your own GitHub username)

Open the link on your phone and on a laptop to check it. If you see a 404 page, wait a minute and check step 4 again.

## Run the tests (optional)

You need [Node.js](https://nodejs.org). In the `amper` folder:

```
npm install
npx playwright install chromium
npm test
```

- `npm test` runs both tasks, all states, Back, the tabs and reload at 390 × 844. On every screen it also checks text contrast, 44 px tap targets, one main button, and that nothing covers a button.
- `npm run screenshots` saves all screenshots again.
- `npm run contrast` works out `contrast-check.md` again from `styles.css`.

## Credits

Font: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (OFL). Icons: [Lucide](https://lucide.dev) (ISC).


