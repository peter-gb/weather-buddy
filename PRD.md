# Weather Buddy: Product Requirements

## Problem
Weather apps show a lot of numbers, but what most people actually want to know when getting dressed is simple: *what should I wear today?* Turning "12°C, 70% humidity, 20 km/h wind" into "wear a jacket" takes a moment of thinking that the app could do instead.

## Who it's for
Anyone getting ready to go out, especially people who check the weather quickly in the morning, travellers looking at another city, and anyone who doesn't want to read a full forecast.

## What it does in one sentence
You type a city, and Weather Buddy shows the weather there and tells you what to wear.

## Features

**Version 1 (smallest useful app)**
- **F1. City search:** a box to type a city name and a button (or the Enter key) to look it up.
- **F2. Current weather:** shows the city name, temperature, "feels like" temperature, a short description with an emoji (e.g. "Light rain 🌧️"), humidity, wind speed and chance of rain today.
- **F3. Outfit advice:** one or two friendly sentences on what to wear, based on the feels-like temperature, rain chance and wind (e.g. "Chilly and wet. Wear a warm coat and take an umbrella ☂️").
- **F4. Friendly error messages:** clear, kind messages when the city isn't found, the box is empty, there's no internet, or the weather service doesn't respond.

**Version 2**
- **F5. 7-day forecast:** a row of seven days, each showing the day name, emoji, low and high.
- **F6. °C / °F switch:** a toggle that changes every temperature on screen. The app remembers the choice.
- **F7. Recent cities:** the last 5 cities searched appear as buttons you can click. They're still there after closing and reopening the app.

**Version 2.1 (small improvements)**
- **F2 update, feels like as prominent as the temperature:** the actual temperature and the "feels like" temperature are shown side by side, at the same large size. Feels like drives the clothing choice, while the actual temperature is what people use to understand the weather, so both matter equally.
- **F6 update, easier switch:** clicking anywhere on the °C/°F switch, on either side, flips to the other unit.

**Version 2.2 (style options)**
- **F11. Style switcher:** a row of small coloured dots near the bottom of the page, one for each style. Clicking a dot changes the whole look of the app straight away, and the name of the current style is shown next to the dots. The app remembers the choice. The styles are:
  - **Teal** (the default): the teal-and-green look described under "Look and feel".
  - **Dark:** deep teal-charcoal background, dark cards and light text, like iPhone dark mode.
  - **Pastel:** light mint-to-peach background, white cards and gentle shadows.
  - **Sunset:** plum-to-coral-to-orange background with cream cards.
  - **Mono:** plain light grey and white, black text, flat cards with thin borders.
  - **Crazy:** very bright, cartoon-style colours with thick black outlines and chunky shadows, just for fun. It still uses the system font (no cartoon fonts).
- Every style keeps the same layout, keeps the outfit advice as the star, and keeps good text contrast.

**Version 3 (nice to have)**
- **F8. Use my location:** a button that shows the weather where you are (with your permission).
- **F9. Outfit tips for each day** of the 7-day forecast.
- **F10. Background colour that changes** with the weather (sunny, rainy, snowy, night).

## Data
- All weather data comes from **Open-Meteo**, which is free and needs no account or key.
- Two lookups: first, the **Open-Meteo geocoding service** turns the city name into a location (latitude and longitude); then, the **Open-Meteo forecast service** returns current conditions and the daily forecast for that location.
- Open-Meteo describes the weather with a number code; the app turns each code into a short description and an emoji.
- If a search matches several places with the same name, use the first (most likely) result and show its country so the user can tell.
- Saved on the user's own computer only (browser storage): recent cities, the °C/°F choice and the chosen style. Nothing is sent anywhere else.

## Look and feel
This describes the default **Teal** style. The other styles from F11 change the colours and some details (shadows, borders, corner roundness), but keep the same layout, font and spirit.

- **Feel:** modern and warm, a bit like a native iPhone app. Clean, friendly, uncluttered, one screen, centred on the page.
- **Colours:** teal and green as the main colours (e.g. a soft teal-to-green background, deeper teal for buttons and highlights), with warm off-white cards. Keep it calm, not neon.
- **iPhone-style details:** rounded cards with soft shadows, generous spacing, a rounded search bar, and a pill-shaped °C/°F switch like an iPhone toggle.
- **Font:** clear and easy to read. Use the device's own system font (San Francisco on Apple devices), with large, bold numbers for temperatures. No italics and no cursive or decorative fonts.
- The outfit advice is the star: big and easy to spot. Weather details sit underneath.
- Emoji used for weather and outfit to keep it light and quick to read.
- Easy to read on a phone as well as a laptop, with good text contrast.
- A small "Loading…" message while weather is being fetched.

## Tech rules
- Plain **HTML, CSS and JavaScript** only: no frameworks, no build tools, no installs.
- Three files: `index.html`, `style.css`, `app.js`.
- Opens by **double-clicking `index.html`**: no server needed.
- Works in a current version of Chrome, Safari, Firefox and Edge.
- Code kept simple and commented so a beginner can follow it.

## Out of scope
- User accounts, logins or anything stored online.
- Weather alerts, radar maps, hourly charts, pollen or air quality.
- Notifications, or installing it as a phone app.
- Shopping links or clothing brands.
- Languages other than English.

## Done when
Version 1 is done when all of these pass by hand:
1. Double-click `index.html`: the page opens with a search box and no errors.
2. Type "London" and press Enter: city name, temperature, feels like, emoji description, humidity, wind and rain chance appear within a few seconds.
3. Outfit advice appears and makes sense: try a hot city (e.g. "Dubai") and a cold one (e.g. "Oslo" in winter) and check they get different advice.
4. Type a made-up city like "Xyzabc": a friendly "couldn't find that city" message appears and the page doesn't break.
5. Click search with an empty box: a friendly prompt to type a city appears.
6. Turn off Wi-Fi and search: a friendly "check your internet connection" message appears.
7. Open it on a phone-sized window: everything is readable without zooming or scrolling sideways.

For Version 2, also check: the 7-day forecast shows seven days with lows and highs; the °C/°F switch changes every temperature and is remembered after reopening; recent cities appear, are clickable, and survive reopening the app.

For Version 2.2, also check: there are six style dots; clicking each one changes the look straight away, and the style name updates; every style is easy to read (including error messages and the 7-day forecast) on a phone-sized window; the chosen style is still there after closing and reopening the app; with nothing saved yet, the app opens in Teal.
