# CLAUDE.md: Weather Buddy

Weather Buddy is a small web app: type a city, see the weather, and get advice on what to wear. **[PRD.md](PRD.md) is the source of truth** for features, look and feel, and when a version is done. Read it before starting any work.

## About the user
- This is the user's first web app. Explain what you did and why in plain English, without jargon.
- Before building a feature, say in a sentence or two what you're about to do.
- After each change, tell the user exactly how to check it by hand (which file to open, what to type, what they should see).

## How to work
- Build **one version at a time** (V1, then V2, then V3), in the feature order in the PRD (F1, F2, …). Don't add features from a later version, or anything listed under "Out of scope", unless the user asks.
- Keep changes small. Finish and check one feature before starting the next.
- If the PRD is unclear or something in it needs to change, ask the user. Don't decide on your own. When the user agrees to a change, update PRD.md too.
- A version is only done when every "Done when" test in the PRD passes.

## Tech rules (do not break)
- Plain **HTML, CSS and JavaScript** only. No frameworks, libraries, npm, build tools, CDNs or TypeScript.
- Exactly three files: `index.html`, `style.css`, `app.js`, all in the project folder.
- The app must work by **double-clicking `index.html`** (opened as a `file://` page, with no server). That means:
  - load `app.js` with an ordinary `<script src="app.js" defer>` tag, not `type="module"`
  - use only relative paths such as `style.css`, never paths that start with `/`
- It must work in current versions of Chrome, Safari, Firefox and Edge.
- No API keys, accounts or secrets anywhere.

## Code style
- Keep the code beginner-friendly: short functions with clear names and a one-line comment above each one saying what it does.
- Use modern but simple JavaScript: `const`/`let`, `async`/`await` with `fetch`, and template strings. Avoid clever one-liners.
- Group `app.js` into clearly commented sections, for example: settings, fetching data, turning data into text and emoji, outfit advice, showing things on the page, saved data, start-up.
- Wrap every `fetch` in `try`/`catch`. Every failure shows a friendly message on the page (F4), never a blank screen or a raw error.
- Save data in the browser with `localStorage`, using keys that start with `weatherBuddy.` (e.g. `weatherBuddy.recentCities`, `weatherBuddy.unit`). Code that reads saved data must cope with it being missing or broken.

## Weather data (Open-Meteo, free, no key)
1. **Find the city:** `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=en&format=json`. Encode the city name with `encodeURIComponent`. If no `results` come back, the city wasn't found.
2. **Get the weather** for that latitude and longitude: `https://api.open-meteo.com/v1/forecast` with
   - `current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code`
   - `daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max`
   - `timezone=auto` and `forecast_days=7`
   - Always fetch in °C (the default). The app converts to °F on the page, so the °C/°F switch is instant and the outfit advice can always work in °C.
- "Chance of rain today" is the first value of `daily.precipitation_probability_max`.
- `weather_code` is a WMO weather code. Keep one lookup table in `app.js` that maps each code to a short description and an emoji.
- Show the city name together with its country from the search result.

## Look and feel (summary; full details in the PRD)
- Modern, warm, iPhone-like design. The default style is **teal and green** (other switchable styles are listed under F11 in the PRD), with warm off-white cards, rounded corners, soft shadows and generous spacing.
- Font: the system font stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`). **No italics, no cursive or decorative fonts.**
- The outfit advice is the most prominent thing on the screen.
- Mobile-first: test at phone width, with no sideways scrolling. Keep text contrast high.
- Keep colours in CSS variables at the top of `style.css` so they're easy to tweak. Each F11 style only changes those variables (plus a few extras for Crazy mode).

## Testing
- There are no automated tests. Check each change by hand using the PRD's "Done when" list.
- When you finish a feature, tell the user which tests to run.
