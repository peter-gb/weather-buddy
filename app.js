/* =========================================================
   Weather Buddy: Version 2.2
   Type a city, see the weather, get outfit advice,
   plus a 7-day forecast, a °C/°F switch, recent cities
   and a choice of styles.
   ========================================================= */


/* ---------- Settings ---------- */

// Open-Meteo web addresses (free, no key needed)
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// Names used to save things in the browser
const STORAGE_KEYS = {
  unit: "weatherBuddy.unit",
  recentCities: "weatherBuddy.recentCities",
  style: "weatherBuddy.style",
};

// The style options (F11): the code name used in style.css, and the name shown on the page
const STYLES = {
  teal: "Teal",
  dark: "Dark",
  pastel: "Pastel",
  sunset: "Sunset",
  mono: "Mono",
  crazy: "Crazy",
};

// The style used when nothing has been saved yet
const DEFAULT_STYLE = "teal";

// How many recent cities to remember
const MAX_RECENT_CITIES = 5;

// Friendly messages for when things go wrong (F4)
const MESSAGES = {
  empty: "Type a city name first, then press Search. 🙂",
  offline: "We can't connect right now. Check your internet connection and try again. 📶",
  serviceDown: "The weather service isn't answering right now. Please try again in a minute. ⛅",
  unknown: "Something went wrong on our side. Please try again. 🙏",
  loading: "Checking the sky… ⏳",
};


/* ---------- What the app remembers while it's open ---------- */

const state = {
  unit: "C",          // "C" or "F"
  isBusy: false,      // true while we're waiting for the weather
  lastPlace: null,    // the place currently on screen
  lastWeather: null,  // the weather currently on screen (always in °C)
};


/* ---------- Page elements ---------- */

// Grab every part of the page we need to change, once, at the start
const page = {
  form: document.getElementById("search-form"),
  input: document.getElementById("city-input"),
  button: document.getElementById("search-button"),
  unitSwitch: document.getElementById("unit-switch"),
  unitOptions: document.querySelectorAll(".unit-option"),
  recent: document.getElementById("recent"),
  recentList: document.getElementById("recent-list"),
  status: document.getElementById("status"),
  results: document.getElementById("results"),
  outfitEmoji: document.getElementById("outfit-emoji"),
  outfitAdvice: document.getElementById("outfit-advice"),
  placeName: document.getElementById("place-name"),
  placeRegion: document.getElementById("place-region"),
  weatherEmoji: document.getElementById("weather-emoji"),
  temperature: document.getElementById("temperature"),
  description: document.getElementById("description"),
  feelsLike: document.getElementById("feels-like"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  rainChance: document.getElementById("rain-chance"),
  forecastList: document.getElementById("forecast-list"),
  styleDots: document.querySelectorAll(".style-dot"),
  styleName: document.getElementById("style-name"),
};


/* ---------- Weather codes: number → words and emoji ---------- */

// Open-Meteo describes the weather with a number (a "WMO code")
const WEATHER_CODES = {
  0: { text: "Clear sky", emoji: "☀️" },
  1: { text: "Mainly clear", emoji: "🌤️" },
  2: { text: "Partly cloudy", emoji: "⛅" },
  3: { text: "Overcast", emoji: "☁️" },
  45: { text: "Foggy", emoji: "🌫️" },
  48: { text: "Freezing fog", emoji: "🌫️" },
  51: { text: "Light drizzle", emoji: "🌦️" },
  53: { text: "Drizzle", emoji: "🌦️" },
  55: { text: "Heavy drizzle", emoji: "🌧️" },
  56: { text: "Freezing drizzle", emoji: "🌧️" },
  57: { text: "Heavy freezing drizzle", emoji: "🌧️" },
  61: { text: "Light rain", emoji: "🌧️" },
  63: { text: "Rain", emoji: "🌧️" },
  65: { text: "Heavy rain", emoji: "🌧️" },
  66: { text: "Freezing rain", emoji: "🌧️" },
  67: { text: "Heavy freezing rain", emoji: "🌧️" },
  71: { text: "Light snow", emoji: "🌨️" },
  73: { text: "Snow", emoji: "❄️" },
  75: { text: "Heavy snow", emoji: "❄️" },
  77: { text: "Snow grains", emoji: "🌨️" },
  80: { text: "Light showers", emoji: "🌦️" },
  81: { text: "Showers", emoji: "🌧️" },
  82: { text: "Heavy showers", emoji: "⛈️" },
  85: { text: "Snow showers", emoji: "🌨️" },
  86: { text: "Heavy snow showers", emoji: "🌨️" },
  95: { text: "Thunderstorm", emoji: "⛈️" },
  96: { text: "Thunderstorm with hail", emoji: "⛈️" },
  99: { text: "Thunderstorm with heavy hail", emoji: "⛈️" },
};

// Weather codes that mean snow
const SNOW_CODES = [71, 73, 75, 77, 85, 86];

// Turn a weather code into words and an emoji (with a moon at night)
function describeWeather(code, isDay) {
  const info = WEATHER_CODES[code] || { text: "Unknown weather", emoji: "🌡️" };
  if (!isDay && code === 0) return { text: "Clear night", emoji: "🌙" };
  if (!isDay && code === 1) return { text: "Mainly clear", emoji: "🌙" };
  return info;
}


/* ---------- Temperatures (F6) ---------- */

// Turn a °C temperature into a rounded number in the chosen unit
function convertTemp(celsius) {
  const value = state.unit === "F" ? celsius * 9 / 5 + 32 : celsius;
  return Math.round(value);
}

// "6°C" or "43°F" for the big temperature
function formatTempWithUnit(celsius) {
  return `${convertTemp(celsius)}°${state.unit}`;
}

// "6°" for smaller places like the forecast
function formatTemp(celsius) {
  return `${convertTemp(celsius)}°`;
}


/* ---------- Fetching data ---------- */

// Make an error whose message is safe and friendly to show on the page
function friendlyError(message) {
  const error = new Error(message);
  error.friendly = true;
  return error;
}

// Download data from a web address and turn it into a JavaScript object
async function getJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch (networkProblem) {
    // fetch only fails like this when it can't connect at all
    throw friendlyError(MESSAGES.offline);
  }

  if (!response.ok) {
    throw friendlyError(MESSAGES.serviceDown);
  }

  try {
    return await response.json();
  } catch (badData) {
    throw friendlyError(MESSAGES.serviceDown);
  }
}

// Step 1: turn a city name into a place with latitude and longitude
async function findCity(cityName) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
  const data = await getJson(url);

  if (!data.results || data.results.length === 0) {
    throw friendlyError(`Hmm, we couldn't find "${cityName}". Check the spelling and try again. 🔍`);
  }
  return data.results[0];
}

// Step 2: get current weather and the 7-day forecast for a place.
// We always ask for °C and convert on the page, so the switch is instant.
async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const data = await getJson(`${FORECAST_URL}?${params}`);

  if (!data.current || !data.daily) {
    throw friendlyError(MESSAGES.serviceDown);
  }
  return data;
}


/* ---------- Outfit advice (F3) ---------- */

// Pick clothes based on how warm it feels (in °C),
// then add a tip for rain, snow or wind
function getOutfitAdvice(feelsLike, rainChance, windSpeed, weatherCode) {
  let outfit;

  if (feelsLike >= 28) {
    outfit = { emoji: "😎", text: "It's hot! Shorts, a T-shirt and sunglasses." };
  } else if (feelsLike >= 20) {
    outfit = { emoji: "👕", text: "T-shirt weather. Shorts or light trousers are fine." };
  } else if (feelsLike >= 14) {
    outfit = { emoji: "👖", text: "Mild. Jeans and a long-sleeve top or a light jumper." };
  } else if (feelsLike >= 7) {
    outfit = { emoji: "🧥", text: "A bit chilly. Wear a jumper and a light jacket." };
  } else if (feelsLike >= 0) {
    outfit = { emoji: "🧣", text: "Cold. Wear a warm coat, and maybe a scarf." };
  } else {
    outfit = { emoji: "🧤", text: "Freezing! Heavy coat, hat, gloves and a scarf." };
  }

  // Add one extra tip, most important first
  let tip = "";
  if (SNOW_CODES.includes(weatherCode)) {
    tip = "Snowy out there, so waterproof boots are a good idea. 🥾";
  } else if (rainChance >= 50) {
    tip = "Take an umbrella, rain is likely. ☂️";
  } else if (rainChance >= 30) {
    tip = "Pack a small umbrella, just in case. 🌂";
  } else if (windSpeed >= 30) {
    tip = "It's windy, so pick something windproof. 💨";
  }

  return {
    emoji: outfit.emoji,
    text: tip ? `${outfit.text} ${tip}` : outfit.text,
  };
}


/* ---------- Saved data (F6, F7) ---------- */

// Read something saved in the browser. Returns the fallback if it's missing or broken.
function loadSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch (problem) {
    return fallback;
  }
}

// Save something in the browser (quietly skip if the browser won't allow it)
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (problem) {
    // Saving isn't essential, so the app keeps working without it
  }
}

// Get the list of recent cities, keeping only entries that look right
function getRecentCities() {
  const saved = loadSaved(STORAGE_KEYS.recentCities, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(function (place) {
    return place && typeof place.name === "string" &&
      typeof place.latitude === "number" && typeof place.longitude === "number";
  });
}

// Put a place at the front of the recent list (no duplicates, max 5)
function addRecentCity(place) {
  const entry = {
    name: place.name,
    admin1: place.admin1 || "",
    country: place.country || "",
    latitude: place.latitude,
    longitude: place.longitude,
  };
  const others = getRecentCities().filter(function (city) {
    return !(city.latitude === entry.latitude && city.longitude === entry.longitude);
  });
  const updated = [entry, ...others].slice(0, MAX_RECENT_CITIES);
  save(STORAGE_KEYS.recentCities, updated);
  showRecentCities();
}


/* ---------- Showing things on the page ---------- */

// Show a message in the status box (loading or error)
function showStatus(message, isError) {
  page.status.textContent = message;
  page.status.classList.toggle("is-error", isError);
  page.status.hidden = false;
}

// Show a friendly error and hide old results
function showError(message) {
  page.results.hidden = true;
  state.lastPlace = null;
  state.lastWeather = null;
  showStatus(message, true);
}

// Disable the button while we're waiting, so people can't search twice
function setBusy(isBusy) {
  state.isBusy = isBusy;
  page.button.disabled = isBusy;
  page.button.textContent = isBusy ? "Searching…" : "Search";
}

// Build the "England, United Kingdom" line under the city name
function describeRegion(place) {
  const parts = [];
  if (place.admin1 && place.admin1 !== place.name) parts.push(place.admin1);
  if (place.country) parts.push(place.country);
  return parts.join(", ");
}

// "Today" for the first day, then short day names like "Wed"
function dayName(dateText, index) {
  if (index === 0) return "Today";
  const date = new Date(`${dateText}T12:00:00`);
  return date.toLocaleDateString("en-GB", { weekday: "short" });
}

// Put the weather and outfit advice on the page
function showWeather(place, weather) {
  const now = weather.current;
  const feelsLike = now.apparent_temperature;
  const windSpeed = Math.round(now.wind_speed_10m);

  // Rain chance can sometimes be missing; treat that as "no data"
  const rainValues = weather.daily.precipitation_probability_max || [];
  const rainChance = rainValues[0] != null ? rainValues[0] : null;

  const sky = describeWeather(now.weather_code, now.is_day === 1);
  const outfit = getOutfitAdvice(Math.round(feelsLike), rainChance || 0, windSpeed, now.weather_code);

  // textContent (not innerHTML) keeps the page safe from odd city names
  page.outfitEmoji.textContent = outfit.emoji;
  page.outfitAdvice.textContent = outfit.text;

  page.placeName.textContent = place.name;
  page.placeRegion.textContent = describeRegion(place);
  page.weatherEmoji.textContent = sky.emoji;
  page.temperature.textContent = formatTempWithUnit(now.temperature_2m);
  page.description.textContent = sky.text;
  page.feelsLike.textContent = formatTempWithUnit(feelsLike);
  page.humidity.textContent = `${Math.round(now.relative_humidity_2m)}%`;
  page.wind.textContent = `${windSpeed} km/h`;
  page.rainChance.textContent = rainChance === null ? "–" : `${rainChance}%`;

  showForecast(weather.daily);

  page.status.hidden = true;
  page.results.hidden = false;
}

// Fill in the 7-day forecast (F5): one row per day
function showForecast(daily) {
  const lows = daily.temperature_2m_min;
  const highs = daily.temperature_2m_max;

  // The coldest and warmest temperatures of the week, for the range bars
  const weekLow = Math.min(...lows);
  const weekHigh = Math.max(...highs);
  const weekRange = weekHigh - weekLow || 1;

  page.forecastList.textContent = ""; // clear old rows

  daily.time.forEach(function (dateText, i) {
    const sky = describeWeather(daily.weather_code[i], true);
    const rain = daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : null;

    const row = document.createElement("li");
    row.className = "forecast-day";

    const name = document.createElement("span");
    name.className = "forecast-name";
    name.textContent = dayName(dateText, i);

    // Emoji, with the rain chance underneath when rain is worth mentioning
    const skyBox = document.createElement("span");
    skyBox.className = "forecast-sky";
    skyBox.title = sky.text;
    const emoji = document.createElement("span");
    emoji.className = "forecast-emoji";
    emoji.textContent = sky.emoji;
    emoji.setAttribute("aria-label", sky.text);
    skyBox.append(emoji);
    if (rain != null && rain >= 20) {
      const rainText = document.createElement("span");
      rainText.className = "forecast-rain";
      rainText.textContent = `${rain}%`;
      skyBox.append(rainText);
    }

    const low = document.createElement("span");
    low.className = "forecast-low";
    low.textContent = formatTemp(lows[i]);
    low.setAttribute("aria-label", `Low ${formatTemp(lows[i])}`);

    // Bar showing where today's low-to-high sits within the whole week
    const bar = document.createElement("span");
    bar.className = "forecast-bar";
    bar.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    fill.className = "forecast-bar-fill";
    fill.style.left = `${((lows[i] - weekLow) / weekRange) * 100}%`;
    fill.style.width = `${((highs[i] - lows[i]) / weekRange) * 100}%`;
    bar.append(fill);

    const high = document.createElement("span");
    high.className = "forecast-high";
    high.textContent = formatTemp(highs[i]);
    high.setAttribute("aria-label", `High ${formatTemp(highs[i])}`);

    row.append(name, skyBox, low, bar, high);
    page.forecastList.append(row);
  });
}

// Show the recent city buttons (F7), or hide the row if there are none
function showRecentCities() {
  const cities = getRecentCities();
  page.recentList.textContent = "";

  cities.forEach(function (place) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-city";
    button.textContent = place.name;
    button.title = describeRegion(place);
    button.addEventListener("click", function () {
      page.input.value = place.name;
      lookUpWeather(place.name, place);
    });
    page.recentList.append(button);
  });

  page.recent.hidden = cities.length === 0;
}

// Highlight the chosen unit on the °C / °F switch
function showUnit() {
  page.unitOptions.forEach(function (option) {
    option.classList.toggle("is-active", option.dataset.unit === state.unit);
  });
  // For screen readers: the switch is "on" when showing °F
  page.unitSwitch.setAttribute("aria-checked", String(state.unit === "F"));
}

// Switch the whole page to a style (F11) and mark its dot as chosen
function showStyle(styleName) {
  // style.css looks at this to pick the colours, e.g. <html data-style="dark">
  document.documentElement.dataset.style = styleName;
  page.styleName.textContent = STYLES[styleName];

  page.styleDots.forEach(function (dot) {
    dot.setAttribute("aria-pressed", String(dot.dataset.style === styleName));
  });
}


/* ---------- Actions ---------- */

// Find the weather for a city and show it.
// If we already know the place (from the recent list), skip the city search.
async function lookUpWeather(cityName, knownPlace) {
  if (state.isBusy) return; // already searching

  setBusy(true);
  showStatus(MESSAGES.loading, false);

  try {
    const place = knownPlace || await findCity(cityName);
    const weather = await getWeather(place.latitude, place.longitude);
    state.lastPlace = place;
    state.lastWeather = weather;
    showWeather(place, weather);
    addRecentCity(place);
  } catch (error) {
    console.error(error);
    showError(error.friendly ? error.message : MESSAGES.unknown);
  } finally {
    setBusy(false);
  }
}

// Runs when the user presses Enter or clicks Search (F1)
function handleSearch(event) {
  event.preventDefault(); // stop the page from reloading

  const cityName = page.input.value.trim();
  if (!cityName) {
    showError(MESSAGES.empty);
    page.input.focus();
    return;
  }
  lookUpWeather(cityName, null);
}

// Runs when the user taps anywhere on the °C / °F switch (F6): flip the unit
function handleUnitClick() {
  state.unit = state.unit === "C" ? "F" : "C";
  save(STORAGE_KEYS.unit, state.unit);
  showUnit();

  // Redraw what's on screen in the new unit (no need to fetch again)
  if (state.lastPlace && state.lastWeather) {
    showWeather(state.lastPlace, state.lastWeather);
  }
}

// Runs when the user clicks one of the style dots (F11): switch and remember it
function handleStyleClick(event) {
  const styleName = event.currentTarget.dataset.style;
  save(STORAGE_KEYS.style, styleName);
  showStyle(styleName);
}

// Get the saved style, or the default if it's missing or not one we know
function getSavedStyle() {
  const saved = loadSaved(STORAGE_KEYS.style, DEFAULT_STYLE);
  if (Object.hasOwn(STYLES, saved)) {
    return saved;
  }
  return DEFAULT_STYLE;
}


/* ---------- Start-up ---------- */

// Load the saved style, unit (default °C) and recent cities, then listen for clicks
showStyle(getSavedStyle());
state.unit = loadSaved(STORAGE_KEYS.unit, "C") === "F" ? "F" : "C";
showUnit();
showRecentCities();

page.form.addEventListener("submit", handleSearch);
page.unitSwitch.addEventListener("click", handleUnitClick);
page.styleDots.forEach(function (dot) {
  dot.addEventListener("click", handleStyleClick);
});
