/* Hearth TV screensaver.
 * Same approach as the Hearth wall display: static page on GitHub Pages, live data straight from
 * public APIs, device-only settings saved through a one-time ?saveLocalSettings=1 URL, last good
 * data cached locally (no sample values), and an automatic reload when the build marker changes.
 */
const BUILD_VERSION = "33";
const STORAGE_KEY = "hearth-tv-settings-v1";
const LIVE_CACHE_KEY = "hearth-tv-live-cache-v1";
const MIN_REFRESH_MINUTES = 5;
const UPDATE_CHECK_INTERVAL_MS = 60 * 1000;
const DEVICE_REFRESH_MS = 15 * 1000;
const DEVICE_TIMEOUT_MS = 5 * 1000;
const DRIFT_INTERVAL_MS = 3 * 60 * 1000;

const WEATHER_CODES = {
  0: ["Clear", "clear"],
  1: ["Mostly clear", "clear"],
  2: ["Partly cloudy", "cloudy"],
  3: ["Cloudy", "cloudy"],
  45: ["Fog", "foggy"],
  48: ["Rime fog", "foggy"],
  51: ["Light drizzle", "rainy"],
  53: ["Drizzle", "rainy"],
  55: ["Heavy drizzle", "rainy"],
  56: ["Freezing drizzle", "icy"],
  57: ["Freezing drizzle", "icy"],
  61: ["Light rain", "rainy"],
  63: ["Rain", "rainy"],
  65: ["Heavy rain", "rainy"],
  66: ["Freezing rain", "icy"],
  67: ["Freezing rain", "icy"],
  71: ["Light snow", "snowy"],
  73: ["Snow", "snowy"],
  75: ["Heavy snow", "snowy"],
  77: ["Snow grains", "snowy"],
  80: ["Rain showers", "rainy"],
  81: ["Showers", "rainy"],
  82: ["Heavy showers", "rainy"],
  85: ["Snow showers", "snowy"],
  86: ["Snow showers", "snowy"],
  95: ["Thunderstorm", "storm"],
  96: ["Thunderstorm", "storm"],
  99: ["Thunderstorm", "storm"]
};

const SCENE_PHOTOS = Object.freeze({
  fog: "../scenes/fog_home.png",
  fogDawn: "../scenes/fog_dawn_home.png",
  fogNight: "../scenes/fog_night_home.png",
  snow: "../scenes/snow_home.png",
  snowDawn: "../scenes/snow_dawn_home.png",
  snowDusk: "../scenes/snow_dusk_home.png",
  snowNight: "../scenes/snow_night_home.png",
  rain: "../scenes/rainy_home.png",
  rainDawn: "../scenes/rain_dawn_home.png",
  rainDusk: "../scenes/rain_dusk_home.png",
  rainNight: "../scenes/rain_night_home.png",
  stormDay: "../scenes/storm_day_home.png",
  stormDusk: "../scenes/storm_dusk_home.png",
  stormNight: "../scenes/storm_night_home.png",
  freezingRain: "../scenes/freezing_rain_home.png",
  postStorm: "../scenes/post_storm_home.png",
  firstFrost: "../scenes/first_frost_home.png",
  aqiHaze: "../scenes/aqi_haze_home.png",
  cloudy: "../scenes/cloudy_home.png",
  cloudyDawn: "../scenes/cloudy_dawn_home.png",
  cloudyDusk: "../scenes/cloudy_dusk_home.png",
  cloudyNight: "../scenes/cloudy_night_home.png",
  night: "../scenes/night_home.png",
  morning: "../scenes/dawn_home.png",
  sunset: "../scenes/dusk_home.png",
  noon: "../scenes/day_home.png",
  spring: "../scenes/spring_home.png",
  summer: "../scenes/summer_haze_home.png",
  fall: "../scenes/fall_home.png",
  winter: "../scenes/winter_bare_home.png",
  nightVision: "../scenes/nv_home.png",
  thermal: "../scenes/thermal_home.png",
  electro: "../scenes/electro_home.png",
  threeD: "../scenes/3d_home.png",
  radar: "../scenes/radar_home.png",
  lidar: "../scenes/lidar_home.png",
  blueprint: "../scenes/blueprint_home.png",
  miniature: "../scenes/miniature_home.png",
  noir: "../scenes/noir_home.png",
  infrared: "../scenes/infrared_home.png",
  vhs: "../scenes/vhs_home.png",
  watercolor: "../scenes/watercolor_home.png",
  holidayLights: "../scenes/holiday_lights_home.png",
  halloween: "../scenes/halloween_home.png",
  julyFourth: "../scenes/july_fourth_home.png"
});
const WEATHER_SCENE_BY_VISUAL_AND_TIME = Object.freeze({
  foggy: Object.freeze({ morning: "fogDawn", night: "fogNight", default: "fog" }),
  rainy: Object.freeze({ morning: "rainDawn", sunset: "rainDusk", night: "rainNight", default: "rain" }),
  storm: Object.freeze({ sunset: "stormDusk", night: "stormNight", default: "stormDay" }),
  snowy: Object.freeze({ morning: "snowDawn", sunset: "snowDusk", night: "snowNight", default: "snow" }),
  icy: Object.freeze({ default: "freezingRain" }),
  cloudy: Object.freeze({ morning: "cloudyDawn", noon: "cloudy", sunset: "cloudyDusk", night: "cloudyNight" })
});
const OVERNIGHT_SCENE_POOL = Object.freeze([
  "nightVision", "thermal", "electro", "threeD", "radar", "lidar",
  "blueprint", "miniature", "noir", "infrared", "vhs", "watercolor"
]);
const MORNING_BEFORE_SUNRISE_MINUTES = 45;
const MORNING_AFTER_SUNRISE_MINUTES = 180;
const SUNSET_BEFORE_MINUTES = 90;
const SUNSET_AFTER_MINUTES = 120;

const DEFAULT_SETTINGS = {
  locationLabel: "Home",
  refreshMinutes: 5,
  fallbackLat: "",
  fallbackLon: "",
  photoUrl: "",
  // Optional computer status agents (homelab/status-agent.ps1), comma-separated loopback URLs that each
  // computer maps onto the TV with its own adb reverse. Each one is shown on its own; empty hides them.
  statusUrls: "",
  // The Fire TV health card (Wi-Fi, storage, ADB links) is off by default; "true" turns it back on.
  showTvCard: "false"
};

const $ = (id) => document.getElementById(id);

let settings = loadSettings();
applySettingsFromUrl();
let liveCache = loadLiveCache();
let lastDailyData = null;
let lastWeatherVisual = "clear";
let lastSceneContext = {};
let currentSceneUrl = "";
let lastWeatherData = null;
let lastViews = [];
let refreshTimer = null;

/* Settings and cache (same contract as Hearth) ---------------------- */
function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(next) {
  settings = { ...DEFAULT_SETTINGS, ...next };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function applySettingsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("saveLocalSettings") !== "1") return;
  const allowedKeys = Object.keys(DEFAULT_SETTINGS);
  const next = { ...settings };
  allowedKeys.forEach((key) => {
    if (params.has(key)) next[key] = params.get(key).trim();
  });
  saveSettings(next);
  params.delete("saveLocalSettings");
  allowedKeys.forEach((key) => params.delete(key));
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
}

function loadLiveCache() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_CACHE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLiveCacheEntry(key, value) {
  liveCache[key] = { ...value, savedAt: Date.now() };
  try {
    localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(liveCache));
  } catch {
    /* Best effort; the screen keeps running if storage is full. */
  }
}

function effectiveRefreshMinutes() {
  return Math.max(MIN_REFRESH_MINUTES, Number(settings.refreshMinutes) || MIN_REFRESH_MINUTES);
}

/* Formatting --------------------------------------------------------- */
function setText(id, text) {
  const el = $(id);
  if (el) el.textContent = text;
}

function round(value) {
  return Number.isFinite(Number(value)) && value !== null ? Math.round(Number(value)) : "--";
}

function formatTime(date) {
  return new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(date);
}

function formatDate(date) {
  return new Intl.DateTimeFormat([], { weekday: "long", month: "long", day: "numeric" }).format(date);
}

function formatRainTime(time) {
  const date = new Date(time);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toDateString() === date.toDateString();
  const hour = new Intl.DateTimeFormat([], { hour: "numeric" }).format(date);
  if (sameDay) return hour;
  if (tomorrow) return `tmrw ${hour}`;
  return `${new Intl.DateTimeFormat([], { weekday: "short" }).format(date)} ${formatTime(date)}`;
}

function formatAqi(value) {
  if (!Number.isFinite(value)) return "--";
  const v = Math.round(value);
  let label = "Good";
  if (v > 300) label = "Hazardous";
  else if (v > 200) label = "V. Unhealthy";
  else if (v > 150) label = "Unhealthy";
  else if (v > 100) label = "Sensitive";
  else if (v > 50) label = "Moderate";
  return `${v} ${label}`;
}

function weatherInfo(code) {
  return WEATHER_CODES[code] || ["Conditions", "cloudy"];
}

/* Scene selection (Hearth's sunrise/sunset-aware buckets) ----------- */
function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}

function fallbackTimeBucket(now = new Date()) {
  const hour = now.getHours();
  if (hour >= 5 && hour < 10) return "morning";
  if (hour >= 10 && hour < 17) return "noon";
  if (hour >= 17 && hour < 21) return "sunset";
  return "night";
}

function solarTimeBucket(daily, now = new Date()) {
  const candidates = (daily?.sunrise || []).map((sunriseValue, index) => ({
    sunrise: new Date(sunriseValue),
    sunset: daily?.sunset?.[index] ? new Date(daily.sunset[index]) : null
  })).filter(({ sunrise, sunset }) => sunset && !Number.isNaN(sunrise.getTime()) && !Number.isNaN(sunset.getTime()));
  if (!candidates.length) return fallbackTimeBucket(now);

  const { sunrise, sunset } = candidates.find(({ sunset: s }) => now < addMinutes(s, SUNSET_AFTER_MINUTES)) || candidates[candidates.length - 1];
  const morningStart = addMinutes(sunrise, -MORNING_BEFORE_SUNRISE_MINUTES);
  const morningEnd = addMinutes(sunrise, MORNING_AFTER_SUNRISE_MINUTES);
  const sunsetStart = addMinutes(sunset, -SUNSET_BEFORE_MINUTES);
  const sunsetEnd = addMinutes(sunset, SUNSET_AFTER_MINUTES);
  if (now >= morningStart && now < morningEnd) return "morning";
  if (now >= sunsetStart && now < sunsetEnd) return "sunset";
  if (now >= morningEnd && now < sunsetStart) return "noon";
  return "night";
}

function seasonalNoonSceneKey(now = new Date()) {
  const month = now.getMonth();
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "fall";
  return "winter";
}

function weatherSceneKey(visual, timeBucket) {
  const scenes = WEATHER_SCENE_BY_VISUAL_AND_TIME[visual];
  return scenes?.[timeBucket] || scenes?.default || null;
}

function dayOfYear(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

function overnightSceneKey(now = new Date()) {
  const hour = now.getHours();
  if (hour < 0 || hour > 4) return null;
  return OVERNIGHT_SCENE_POOL[(dayOfYear(now) * 5 + hour) % OVERNIGHT_SCENE_POOL.length];
}

function contextualSceneKey(visual, timeBucket, context = {}, now = new Date()) {
  if (visual !== "clear" && visual !== "cloudy") return null;

  const month = now.getMonth();
  const day = now.getDate();
  const evening = timeBucket === "sunset" || timeBucket === "night";
  if (month === 6 && day === 4 && evening) return "julyFourth";
  if (month === 9 && day === 31 && evening) return "halloween";
  if (month === 11 && evening) return "holidayLights";
  const airAqi = Number(context.airAqi);
  const temperature = Number(context.temperature);
  if (Number.isFinite(airAqi) && airAqi >= 151 && timeBucket !== "night") return "aqiHaze";
  if (context.recentlyWet && timeBucket !== "night") return "postStorm";
  if ((month >= 10 || month <= 2) && context.temperature != null && Number.isFinite(temperature) && temperature <= 37 && timeBucket === "morning") return "firstFrost";
  return null;
}

function recentPrecipitation(hourly = {}, now = new Date(), hours = 3) {
  const times = hourly.time || [];
  const amounts = hourly.precipitation || [];
  const end = now.getTime();
  const start = end - hours * 60 * 60 * 1000;
  return times.reduce((total, time, index) => {
    const timestamp = new Date(time).getTime();
    return timestamp >= start && timestamp <= end ? total + (Number(amounts[index]) || 0) : total;
  }, 0);
}

function sceneContextFromWeather(data = {}, airAqi = null, now = new Date()) {
  return {
    airAqi,
    temperature: data.current?.temperature_2m,
    recentlyWet: recentPrecipitation(data.hourly, now) >= 0.01
  };
}

function selectScenePhoto(visual, daily, now = new Date(), context = {}) {
  const timeBucket = solarTimeBucket(daily, now);
  let photoKey = contextualSceneKey(visual, timeBucket, context, now)
    || weatherSceneKey(visual, timeBucket);
  if (!photoKey) {
    photoKey = overnightSceneKey(now)
      || (timeBucket === "noon" ? seasonalNoonSceneKey(now) : timeBucket);
  }
  return { timeBucket, photoKey, photoUrl: settings.photoUrl || SCENE_PHOTOS[photoKey] || SCENE_PHOTOS.noon };
}

/* Clear-sky icon: a sun between that day's own sunrise and sunset, a moon otherwise. (The scene
   buckets above keep a "sunset" photo for two hours after sunset; the icon should not.) */
function weatherGlyphVisual(visual, time) {
  if (visual === "icy") return "rainy";
  if (visual !== "clear") return visual;
  const date = new Date(time);
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const i = (lastDailyData?.time || []).indexOf(key);
  const sunrise = i >= 0 && lastDailyData.sunrise?.[i] ? new Date(lastDailyData.sunrise[i]) : null;
  const sunset = i >= 0 && lastDailyData.sunset?.[i] ? new Date(lastDailyData.sunset[i]) : null;
  if (!sunrise || !sunset || Number.isNaN(sunrise.getTime()) || Number.isNaN(sunset.getTime())) {
    return solarTimeBucket(lastDailyData, date) === "night" ? "clear-night" : visual;
  }
  return date >= sunrise && date < sunset ? visual : "clear-night";
}

/* Crossfade between two image layers so scene changes never flash. */
function showScene(url) {
  if (!url || url === currentSceneUrl) return;
  currentSceneUrl = url;
  const a = $("sceneA");
  const b = $("sceneB");
  const [front, back] = a.classList.contains("visible") ? [a, b] : [b, a];
  const preload = new Image();
  preload.onload = () => {
    back.src = url;
    back.classList.add("visible");
    front.classList.remove("visible");
  };
  preload.src = url;
}

function updateScene(now = new Date()) {
  const scene = selectScenePhoto(lastWeatherVisual, lastDailyData, now, lastSceneContext);
  if (!manualScene) showScene(scene.photoUrl);
  const skyVisual = lastWeatherVisual === "icy" ? "rainy" : lastWeatherVisual;
  $("skyScene").className = `sky-scene ${scene.timeBucket} ${skyVisual}`;
}

/* Clock and pills ---------------------------------------------------- */
function updateClock() {
  const now = new Date();
  const hour = now.getHours() % 12 || 12;
  const min = String(now.getMinutes()).padStart(2, "0");
  const sec = String(now.getSeconds()).padStart(2, "0");
  const clock = $("clock");
  clock.querySelector(".clock-main").textContent = `${hour}:${min}:${sec}`;
  clock.querySelector(".clock-tail").textContent = now.getHours() >= 12 ? "PM" : "AM";
  setText("dateLine", formatDate(now));
  $("trashPill").hidden = now.getDay() !== 3; // Wednesday: trash day tomorrow (matches Hearth)
  $("networkPill").hidden = navigator.onLine;
  if (now.getSeconds() === 0) updateScene(now);
}

/* Weather (Open-Meteo, same request budget as Hearth) ---------------- */
function currentLocation() {
  const lat = Number.parseFloat(settings.fallbackLat);
  const lon = Number.parseFloat(settings.fallbackLon);
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
}

async function updateWeather() {
  const location = currentLocation();
  setText("locationLabel", settings.locationLabel || "Home");
  if (!location) {
    if (!restoreCachedWeather()) setText("weatherSummary", "Location required");
    return;
  }

  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    timezone: "auto",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "inch",
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,cloud_cover",
    hourly: "temperature_2m,weather_code,precipitation_probability,precipitation",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum"
  });

  const [forecast, air] = await Promise.allSettled([
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}&current=us_aqi&timezone=auto`)
  ]);
  if (forecast.status !== "fulfilled" || !forecast.value.ok) throw new Error("Weather refresh skipped");

  const data = await forecast.value.json();
  let airAqi = null;
  if (air.status === "fulfilled" && air.value.ok) {
    try {
      airAqi = (await air.value.json()).current?.us_aqi ?? null;
    } catch {
      airAqi = null;
    }
  }
  saveLiveCacheEntry("weather", { data, airAqi });
  renderWeather(data, airAqi, Date.now());
}

function restoreCachedWeather() {
  const cached = liveCache.weather;
  if (!cached?.data) return false;
  renderWeather(cached.data, cached.airAqi, cached.savedAt);
  return true;
}

function findNextRain(hourly) {
  const times = hourly.time || [];
  const probabilities = hourly.precipitation_probability || [];
  const amounts = hourly.precipitation || [];
  const now = Date.now();
  const start = Math.max(0, times.findIndex((time) => new Date(time).getTime() >= now - 30 * 60000));
  for (let i = start; i < times.length; i += 1) {
    const probability = Number(probabilities[i] || 0);
    const amount = Number(amounts[i] || 0);
    if (probability > 0 || amount > 0) return `${probability > 0 ? `${probability}%` : "trace"} ${formatRainTime(times[i])}`;
  }
  return "None in 7 days";
}

function renderWeather(data, airAqi, savedAt) {
  const current = data.current || {};
  const daily = data.daily || {};
  const [summary, visual] = weatherInfo(current.weather_code);
  lastWeatherData = data;
  lastDailyData = daily;
  lastWeatherVisual = visual;
  lastSceneContext = sceneContextFromWeather(data, airAqi, new Date());

  setText("currentTemp", round(current.temperature_2m));
  setText("weatherSummary", summary);
  setText("feelsLike", `Feels like ${round(current.apparent_temperature)}°`);
  setText("humidity", `${round(current.relative_humidity_2m)}%`);
  setText("wind", `${round(current.wind_speed_10m)} mph`);
  setText("highTemp", `${round(daily.temperature_2m_max?.[0])}°`);
  setText("lowTemp", `${round(daily.temperature_2m_min?.[0])}°`);
  setText("rainSoon", findNextRain(data.hourly || {}));
  setText("rainToday", formatInches(daily.precipitation_sum?.[0], true));
  const week = (daily.precipitation_sum || []).slice(0, 7).reduce((sum, value) => sum + (Number(value) || 0), 0);
  setText("rainWeek", formatInches(daily.precipitation_sum ? week : null, true));
  setText("airQuality", formatAqi(airAqi));
  setText("updatedLine", `Updated ${formatTime(new Date(savedAt))}`);

  const now = new Date();
  const sunriseToday = daily.sunrise?.[0] ? new Date(daily.sunrise[0]) : null;
  const sunsetToday = daily.sunset?.[0] ? new Date(daily.sunset[0]) : null;
  const sunriseTomorrow = daily.sunrise?.[1] ? new Date(daily.sunrise[1]) : null;
  const nextSunrise = sunriseToday && now < sunriseToday ? sunriseToday : sunriseTomorrow;
  setText("sunriseTime", nextSunrise ? formatTime(nextSunrise) : "--");
  setText("sunsetTime", sunsetToday ? formatTime(sunsetToday) : "--");

  updateScene(now);
  renderHourly(data.hourly || {});
  renderDaily(daily);
  navRefresh();
}

/* Rain in inches (Open-Meteo precipitation_unit=inch). Zero shows as "0 in" in the tiles and nothing on cards. */
function formatInches(value, showZero = false) {
  const inches = Number(value);
  if (value === null || value === undefined || !Number.isFinite(inches)) return showZero ? "--" : "";
  if (inches < 0.005) return showZero ? "0 in" : "";
  return `${inches < 0.1 ? inches.toFixed(2) : inches.toFixed(1)} in`;
}

function precipTag(value) {
  const tag = document.createElement("em");
  tag.className = "precip";
  tag.textContent = formatInches(value) || " ";
  return tag;
}

function renderHourly(hourly) {
  const container = $("hourlyStrip");
  container.innerHTML = "";
  const times = hourly.time || [];
  const now = Date.now();
  const start = Math.max(0, times.findIndex((time) => new Date(time).getTime() > now));
  const next = times.slice(start, start + 6);
  if (!next.length) {
    container.innerHTML = `<div class="empty-state">No hourly forecast.</div>`;
    return;
  }
  next.forEach((time, offset) => {
    const i = start + offset;
    const [, visual] = weatherInfo(hourly.weather_code?.[i]);
    const card = document.createElement("article");
    card.className = "hour-card";
    card.dataset.nav = `hour-${offset}`;
    card.dataset.hour = String(i);
    card.innerHTML = `<p></p><span class="hour-glyph ${weatherGlyphVisual(visual, time)}" aria-hidden="true"></span><strong></strong>`;
    card.querySelector("p").textContent = new Intl.DateTimeFormat([], { hour: "numeric" }).format(new Date(time));
    card.querySelector("strong").textContent = `${round(hourly.temperature_2m?.[i])}°`;
    card.append(precipTag(hourly.precipitation?.[i]));
    container.append(card);
  });
}

function renderDaily(daily) {
  const container = $("dailyList");
  container.innerHTML = "";
  (daily.time || []).slice(0, 5).forEach((time, i) => {
    const item = dayTile(daily, i);
    item.dataset.nav = `day-${i}`;
    container.append(item);
  });
}

function dayTile(daily, i) {
  const time = daily.time[i];
  const [, visual] = weatherInfo(daily.weather_code?.[i]);
  const item = document.createElement("article");
  item.className = "daily-item";
  item.innerHTML = `<p></p><span class="hour-glyph ${visual}" aria-hidden="true"></span><strong></strong>`;
  item.querySelector("p").textContent = i === 0 ? "Today" : new Intl.DateTimeFormat([], { weekday: "short" }).format(new Date(`${time}T12:00:00`));
  const strong = item.querySelector("strong");
  strong.textContent = `${round(daily.temperature_2m_max?.[i])}° `;
  const lo = document.createElement("span");
  lo.className = "lo";
  lo.textContent = `${round(daily.temperature_2m_min?.[i])}°`;
  strong.append(lo);
  item.append(precipTag(daily.precipitation_sum?.[i]));
  return item;
}

/* Computer status cards ------------------------------------------------
   Each URL is one computer's status agent, mapped onto the TV by that computer's own adb reverse,
   so each computer appears only while its own agent is reporting. */
// "Name=http://127.0.0.1:8791/,Home lab=http://127.0.0.1:8792/" (the name is optional; it labels a card
// for a computer that is off and has never reported).
function statusSources() {
  return String(settings.statusUrls || "")
    .split(",")
    .map((entry) => entry.trim())
    .map((entry) => {
      const at = entry.search(/https?:\/\//);
      return at < 0 ? null : { name: entry.slice(0, at).replace(/=\s*$/, "").trim(), url: entry.slice(at) };
    })
    .filter(Boolean);
}

async function fetchDeviceStatus(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEVICE_TIMEOUT_MS);
  try {
    const response = await fetch(new URL("api/status", url), { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error(String(response.status));
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function visibleDeviceEntries(views) {
  return views.flatMap((view, index) => view.live && view.status ? [{ view, index }] : []);
}

async function updateDevices() {
  const sources = statusSources();
  const urls = sources.map((source) => source.url);
  const container = $("devices");
  if (!urls.length) {
    container.hidden = true;
    container.replaceChildren();
    container.classList.remove("single-device");
    $("tvCard").hidden = true;
    $("aiCard").hidden = true;
    renderPublisher([]);
    lastViews = [];
    lastPrint = null;
    PrinterStatus.render($("printCard"), null);
    navRefresh();
    return;
  }
  const cache = liveCache.devices?.status || {};
  const results = await Promise.allSettled(urls.map(fetchDeviceStatus));
  const next = { ...cache };
  const views = urls.map((url, i) => {
    const label = sources[i].name;
    if (results[i].status === "fulfilled") {
      // History is large and only drawn live, so the cache keeps everything else.
      const { history, ...rest } = results[i].value;
      next[url] = { status: rest, seenAt: Date.now() };
      return { status: results[i].value, live: true, label };
    }
    return { status: cache[url]?.status || null, live: false, seenAt: cache[url]?.seenAt || null, label };
  });
  saveLiveCacheEntry("devices", { status: next });
  lastViews = views;
  const isDellRugged = ({ view }) => String(view.label || view.status?.name || "")
    .toLowerCase().replace(/[^a-z]/g, "") === "dellrugged";
  // Preserve source indices for device detail navigation while placing Dell by the publisher.
  const visible = visibleDeviceEntries(views)
    .sort((a, b) => Number(isDellRugged(b)) - Number(isDellRugged(a)));
  container.hidden = visible.length === 0;
  container.classList.toggle("single-device", visible.length === 1);
  container.replaceChildren(...visible.map(({ view, index }) => renderDevice(view, index)));
  renderTv(views);
  renderAi(views);
  renderPublisher(views);
  lastPrint = PrinterStatus.latest(views.map((view, i) => ({ status: view.live ? view.status : null, url: urls[i] })));
  PrinterStatus.render($("printCard"), lastPrint);
  navRefresh();
}

/* Formatting helpers */
function formatUptime(seconds) {
  if (!Number.isFinite(seconds)) return "";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (days) return `Up ${days}d ${hours}h`;
  return hours ? `Up ${hours}h ${minutes}m` : `Up ${minutes}m`;
}

function formatGb(value) {
  return Number.isFinite(value) ? (value >= 10 ? value.toFixed(0) : value.toFixed(1)) : "--";
}

function formatRate(mbps) {
  if (!Number.isFinite(mbps)) return "--";
  return mbps >= 10 ? mbps.toFixed(0) : mbps.toFixed(1);
}

// Negotiated adapter link rate (Wi-Fi PHY rate or Ethernet speed), not a measured internet speed.
function formatLinkSpeed(mbps) {
  if (!Number.isFinite(mbps) || mbps <= 0) return "";
  return mbps >= 1000 ? `${(mbps / 1000).toFixed(mbps % 1000 ? 1 : 0)} Gbps link` : `${Math.round(mbps)} Mbps link`;
}

function formatDuration(minutes) {
  if (!Number.isFinite(minutes)) return "";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

function formatWhen(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const sameDay = date.toDateString() === today.toDateString();
  const yesterday = new Date(today.getTime() - 86400000).toDateString() === date.toDateString();
  if (sameDay) return formatTime(date);
  if (yesterday) return `yesterday ${formatTime(date)}`;
  return new Intl.DateTimeFormat([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

/* 24-hour sparkline as inline SVG. values: numbers or null; max: fixed scale or the data's own max. */
function sparkline(values, { width = 120, height = 28, max = null, className = "" } = {}) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("class", `spark ${className}`.trim());
  svg.setAttribute("aria-hidden", "true");
  const points = values.map((v) => (Number.isFinite(v) ? v : null));
  const real = points.filter((v) => v !== null);
  const top = Math.max(max ?? (real.length ? Math.max(...real) : 0), 0.0001);
  const step = width / Math.max(1, points.length - 1);
  const nsEl = (name, attrs) => {
    const el = document.createElementNS(ns, name);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    return el;
  };
  function drawSegment(segment) {
    if (segment.length === 1) {
      svg.append(nsEl("circle", { cx: segment[0][0], cy: segment[0][1], r: 1.3, class: "spark-sample" }));
      return;
    }
    if (!segment.length) return;
    const coords = segment.map((pair) => pair.join(",")).join(" ");
    svg.append(nsEl("polygon", { points: `${segment[0][0]},${height} ${coords} ${segment[segment.length - 1][0]},${height}`, class: "spark-area" }),
      nsEl("polyline", { points: coords, class: "spark-line" }));
  }
  let segment = [];
  for (let i = 0; i < points.length; i += 1) {
    const value = points[i];
    if (value === null) {
      drawSegment(segment);
      segment = [];
    } else {
      segment.push([(i * step).toFixed(1), (height - 2 - (Math.max(0, Math.min(value, top)) / top) * (height - 4)).toFixed(1)]);
    }
  }
  drawSegment(segment);
  return svg;
}

/* Last 24 h of 5-minute buckets, oldest first, with gaps where the computer was off. */
function historySeries(status, key) {
  const history = status?.history;
  const bucket = history?.bucket_seconds || 300;
  const points = Array.isArray(history?.points) ? history.points : [];
  const slots = Math.round(86400 / bucket);
  const now = Math.floor(Date.now() / 1000);
  const end = now - (now % bucket);
  const byTime = new Map(points.map((p) => [p.t, p[key]]));
  const series = [];
  for (let i = slots - 1; i >= 0; i -= 1) series.push(byTime.get(end - i * bucket) ?? null);
  return series;
}

function deviceStat(label, percent, detail, { warnAt = 90, dangerAt = 101, spark = null } = {}) {
  const cell = document.createElement("div");
  cell.className = "device-stat";
  const value = Number.isFinite(percent) && percent >= 0 && percent <= 100 ? Math.round(percent) : null;
  cell.innerHTML = `<span class="metric-label"></span><strong></strong><span class="meter"><span></span></span><small></small>`;
  cell.querySelector(".metric-label").textContent = label;
  cell.querySelector("strong").textContent = value === null ? "—" : `${value}%`;
  cell.classList.toggle("missing", value === null);
  const bar = cell.querySelector(".meter span");
  bar.style.width = value === null ? "" : `${value}%`;
  if (value !== null && value >= dangerAt) bar.classList.add("danger");
  else if (value !== null && value >= warnAt) bar.classList.add("hot");
  if (spark) cell.querySelector(".meter").replaceWith(spark);
  cell.querySelector("small").textContent = detail || (value === null ? "No data" : "");
  return cell;
}

function deviceLine(label, text, extra = null, tone = "") {
  const line = document.createElement("p");
  line.className = `device-line${tone ? ` ${tone}` : ""}`;
  line.innerHTML = `<span class="metric-label"></span><span class="device-text"></span>`;
  line.querySelector(".metric-label").textContent = label;
  line.querySelector(".device-text").textContent = text;
  if (extra) line.append(extra);
  return line;
}

function deviceOp(label, value, icon, tone = "") {
  const icons = {
    power: '<path d="M9 4v5m6-5v5M7 9h10v2a5 5 0 0 1-5 5v4m0-4a5 5 0 0 1-5-5z"/>',
    restarts: '<path d="M20 11a8 8 0 1 1-2-4l2 2m0-5v5h-5"/>',
    internet: '<path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0m-3 3h.01"/>',
    updates: '<path d="M5 5h14v14H5zM5 9h14m-7 2v5m-2-2 2 2 2-2"/>'
  };
  const cell = document.createElement("div");
  cell.className = "device-op device-op-" + icon + (tone ? " " + tone : "");
  cell.innerHTML = '<span class="metric-label"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + icons[icon] + '</svg><span></span></span><strong></strong>';
  cell.querySelector(".metric-label span").textContent = label;
  cell.querySelector("strong").textContent = value;
  return cell;
}
function renderDevice({ status, live, seenAt, label }, index) {
  const card = document.createElement("article");
  card.className = "device-card glass";
  card.dataset.nav = 'device-' + index;
  const header = document.createElement("header");
  header.innerHTML = '<img class="device-brand" src="../brand/dell.svg?v=16" alt=""><span class="pill-dot"></span><h3></h3><span class="device-uptime"></span>';
  const rawName = label || status?.name || status?.hostname || ('Computer ' + (index + 1));
  const normalizedName = rawName.toLowerCase().replace(/[^a-z]/g, "");
  header.querySelector("h3").textContent = {dellrugged: "Dell Rugged", homelab: "Home Lab"}[normalizedName] || rawName;
  card.append(header);
  const dot = header.querySelector(".pill-dot");
  if (!live || !status) {
    card.classList.add("offline");
    dot.classList.add("unavailable");
    header.querySelector(".device-uptime").textContent = seenAt ? "Offline" : "Unavailable";
    return card;
  }
  dot.classList.add("online");
  header.querySelector(".device-uptime").textContent = formatUptime(status.uptime_seconds);
  const memory = status.memory || {}, disk = status.disk || {};
  const cpuHistory = historySeries(status, "cpu");
  const present = cpuHistory.filter((value) => Number.isFinite(value) && value >= 0 && value <= 100);
  const cpuPeak = present.length >= 2 ? 'Peak ' + Math.round(Math.max(...present)) + '%' : 'No trend';
  const percentOrMissing = (v) => Number.isFinite(v) ? '' : 'No reading';
  const stats = document.createElement("div");
  stats.className = "device-stats";
  stats.append(
    deviceStat("CPU", status.cpu_percent, cpuPeak, { spark: sparkline(cpuHistory, { width: 76, height: 14, max: 100, className: "spark-cpu" }) }),
    deviceStat("GPU", status.gpu_percent, percentOrMissing(status.gpu_percent)),
    deviceStat("RAM", memory.percent, Number.isFinite(memory.used_gb) && Number.isFinite(memory.total_gb) ? formatGb(memory.used_gb) + ' / ' + formatGb(memory.total_gb) + ' GB' : 'Unavailable'),
    deviceStat("Disk", disk.percent, Number.isFinite(disk.free_gb) ? formatGb(disk.free_gb) + ' GB free' : 'No reading', { warnAt: 90, dangerAt: 95 })
  );
  const sampleAge = Date.now() - Date.parse(status.generated_at);
  const power = sampleAge >= -60_000 && sampleAge < 180_000 ? status.power || {} : {};
  const powerState = typeof power.plugged_in !== "boolean" ? "Unavailable"
    : power.plugged_in ? "Plugged in" : power.has_battery ? "On battery" : "Unplugged";
  const labOnBattery = normalizedName === "homelab" && power.has_battery === true && power.plugged_in === false;
  const battery = power.has_battery === true && Number.isFinite(power.battery_percent)
    && power.battery_percent >= 0 && power.battery_percent <= 100 ? Math.round(power.battery_percent) : null;
  const powerLabel = labOnBattery ? "ON BATTERY" : powerState;
  const powerText = battery === null ? powerLabel
    : (powerLabel === "Unavailable" ? "" : powerLabel + " · ") + battery + "%";
  const boots = status.restarts?.boots_today;
  const restartText = Number.isFinite(boots) ? Math.max(0, boots - 1) + " today" : "Unavailable";
  const net = status.network || {};
  const internetText = typeof net.internet !== "boolean" ? "Unavailable" : !net.internet ? "Offline"
    : Number.isFinite(net.latency_ms) ? net.latency_ms + " ms" : "Connected";
  stats.append(deviceOp("Power", powerText, "power", labOnBattery ? "battery-alert" : power.plugged_in === false ? "warn" : ""),
    deviceOp("Restarts", restartText, "restarts", boots > 2 ? "warn" : ""),
    deviceOp("Internet", internetText, "internet", net.internet === false ? "warn" : ""));
  card.append(stats);
  return card;
}
/* Fire TV card: from whichever computer reported most recently; ADB link per computer. */
function wifiQuality(rssi) {
  if (!Number.isFinite(rssi)) return "";
  if (rssi >= -55) return "Excellent";
  if (rssi >= -67) return "Good";
  if (rssi >= -75) return "Fair";
  return "Weak";
}

function renderTv(views) {
  const card = $("tvCard");
  if (String(settings.showTvCard) !== "true") {
    card.hidden = true;
    return;
  }
  const reports = views.filter((v) => v.live && v.status?.tv);
  const info = reports
    .map((v) => v.status.tv)
    .filter((tv) => tv.adb === "device" && Number.isFinite(tv.wifi_rssi))
    .sort((a, b) => String(b.checked_at).localeCompare(String(a.checked_at)))[0];
  card.hidden = false;
  setText("tvUptime", info ? formatUptime(info.uptime_seconds) : "");
  setText("tvWifi", info
    ? [`${info.wifi_rssi} dBm (${wifiQuality(info.wifi_rssi)})`, info.wifi_band, Number.isFinite(info.wifi_link_mbps) ? `${info.wifi_link_mbps} Mbps` : ""].filter(Boolean).join(" · ")
    : "--");
  const free = info?.storage_free_gb;
  const total = info?.storage_total_gb;
  setText("tvStorage", Number.isFinite(free) && Number.isFinite(total) ? `${formatGb(free)} GB free of ${formatGb(total)} GB` : "--");
  const meter = $("tvStorageMeter");
  const used = Number.isFinite(free) && total ? Math.round(100 * (1 - free / total)) : 0;
  meter.style.width = `${used}%`;
  meter.className = used >= 90 ? "danger" : used >= 80 ? "hot" : "";

  const links = $("tvLinks");
  links.replaceChildren(...views.map((v, i) => {
    const name = v.label || v.status?.name || `Computer ${i + 1}`;
    const tv = v.live ? v.status?.tv : null;
    const ok = tv && tv.adb === "device" && tv.reverse;
    const state = !v.live ? "offline" : !tv ? "checking" : tv.adb === "unauthorized" ? "needs approval" : ok ? "" : "no link";
    const chip = document.createElement("span");
    chip.className = `link-chip${ok ? " ok" : " bad"}`;
    chip.textContent = state ? `${name} · ${state}` : name;
    return chip;
  }));
  const allOk = views.every((v) => v.live && v.status?.tv?.adb === "device" && v.status?.tv?.reverse);
  $("tvDot").className = `pill-dot${!info ? " down" : allOk && (info.wifi_rssi ?? -100) >= -75 ? "" : " warn"}`;
}

/* AI plan usage left: Codex and Claude Code limits from whichever computer reports them (the home
   lab's ai-usage.ps1). A cached report is still shown when that computer is off, marked "as of". */
const AI_STALE_MS = 20 * 60 * 1000;

function formatReset(date) {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return formatTime(date);
  if (date - now < 6 * 86400000) return new Intl.DateTimeFormat([], { weekday: "short", hour: "numeric", minute: "2-digit" }).format(date);
  return new Intl.DateTimeFormat([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

function aiWindow(label, window) {
  const resetAt = window?.resets_at ? new Date(window.resets_at) : null;
  const rolledOver = resetAt && resetAt.getTime() <= Date.now(); // the window reset since the last check
  const used = Number(window?.used_percent);
  const left = !rolledOver && window && Number.isFinite(used) ? Math.max(0, Math.round(100 - used)) : null;
  const row = document.createElement("div");
  row.className = "ai-window";
  row.innerHTML = '<span class="metric-label"></span><span class="meter"><span></span></span><strong></strong><small></small>';
  row.querySelector(".metric-label").textContent = label;
  const bar = row.querySelector(".meter span");
  bar.style.width = `${left ?? 0}%`;
  bar.className = left === null ? "" : left <= 10 ? "danger" : left <= 25 ? "hot" : "";
  row.querySelector("strong").textContent = left === null ? "--" : `${left}%`;
  row.querySelector("small").textContent = resetAt && !rolledOver ? `resets ${formatReset(resetAt)}` : "";
  return row;
}

function latestAiUsage(views) {
  return views
    .map((v) => v.status?.ai_usage)
    .filter((u) => u && u.checked_at)
    .sort((a, b) => String(b.checked_at).localeCompare(String(a.checked_at)))[0];
}

function renderAi(views) {
  const card = $("aiCard");
  const usage = latestAiUsage(views);
  card.hidden = !usage;
  if (!usage) return;
  const stale = !(Date.now() - new Date(usage.checked_at).getTime() < AI_STALE_MS);
  setText("aiUpdated", stale ? `as of ${formatWhen(usage.checked_at)}` : "");
  ["codex", "claude"].forEach((service) => {
    const box = card.querySelector(`[data-service="${service}"] .ai-windows`);
    const data = usage[service];
    if (!data || data.error) {
      const note = document.createElement("p");
      note.className = "ai-note";
      note.textContent = data ? String(data.error) : "Not set up on the home lab yet";
      box.replaceChildren(note);
      return;
    }
    box.replaceChildren(aiWindow("5 hr", data.five_hour), aiWindow("Week", data.weekly));
  });
}

let publisherPeriod = "daily";
let showingPublisherPeriod = "";
let showingPublisherPane = 0;
let publisherSwapPending = false;
async function renderPublisherCounts() {
  if (publisherSwapPending) return;
  const period = publisherPeriod;
  const viewport = $("publisherCounts");
  const pane = (n) => $(n === 0 ? "publisherCountsA" : "publisherCountsB");
  const options = { chronological: true, todayMarker: true, period, totalTarget: $("publisherTotal") };
  const initial = !showingPublisherPeriod;
  const switchPane = !initial && showingPublisherPeriod !== period;
  const nextIndex = switchPane ? 1 - showingPublisherPane : showingPublisherPane;
  const next = pane(nextIndex);
  if (!switchPane && !initial) {
    await TysonsStatus.render(next, options);
    return;
  }
  publisherSwapPending = true;
  try {
    await TysonsStatus.render(next, options);
    const old = pane(showingPublisherPane);
    const direction = period === "daily" ? -1 : 1;
    viewport.style.setProperty("--publisher-shift", direction * 18 + "px");
    next.classList.remove("is-front", "is-exiting");
    next.classList.add("is-next");
    next.setAttribute("aria-hidden", "true");
    // Commit the entry pose before promoting the pane. Older Fire TV WebViews
    // reliably honor this layout read even when their frame callback is throttled.
    void next.offsetWidth;
    if (switchPane) {
      old.classList.remove("is-front");
      old.classList.add("is-exiting");
      old.setAttribute("aria-hidden", "true");
    }
    next.classList.remove("is-next");
    next.classList.add("is-front");
    next.setAttribute("aria-hidden", "false");
    showingPublisherPane = nextIndex;
    showingPublisherPeriod = period;
    if (switchPane) setTimeout(() => old.classList.remove("is-exiting"), 650);
  } finally {
    publisherSwapPending = false;
  }
}
function renderPublisher(views) {
  const card = $("publisherCard");
  const report = TysonsStatus.latest(views.filter((v) => v.live).map((v) => v.status));
  card.hidden = false;
  TysonsStatus.ingest(report);
  renderPublisherCounts();
  const time = (value) => {
    const date = new Date(value);
    if (!value || !Number.isFinite(+date)) return "—";
    return date.toLocaleString([], { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";
  };
  const confirmed = (state) => ["visible", "deploying", "issue", "unavailable", "no_submission"].includes(state);
  const state = !report ? "unavailable" : confirmed(report.homepage) ? report.homepage : "not_verified";
  const badge = {
    visible: "Live", deploying: "Deploying", issue: "Publish issue", unavailable: "Status unavailable",
    no_submission: "No submission", not_verified: "Not verified"
  }[state];
  $("publisherHomepage").dataset.state = state;
  setText("publisherHomepage", badge);
  setText("publisherRun", report?.last_success_at ? "Last success " + time(report.last_success_at) : "No verified run");
}

/* Fit the 1920x1080 canvas; Silk shows a smaller visual viewport than it lays out. */
function fit() {
  const vv = window.visualViewport;
  const w = vv ? vv.width : window.innerWidth;
  const h = vv ? vv.height : window.innerHeight;
  const scale = Math.min(w / 1920, h / 1080);
  const canvas = $("canvas");
  canvas.style.transform = `scale(${scale})`;
  canvas.style.left = `${(vv ? vv.offsetLeft : 0) + (w - 1920 * scale) / 2}px`;
  canvas.style.top = `${(vv ? vv.offsetTop : 0) + (h - 1080 * scale) / 2}px`;
}

function drift() {
  const x = Math.round(Math.random() * 24 - 12);
  const y = Math.round(Math.random() * 16 - 8);
  $("stage").style.transform = `translate(${x}px, ${y}px)`;
}

/* Deploy updates (Hearth's build-marker reload) ---------------------- */
function buildFromDocument(root) {
  return root.querySelector('meta[name="custom-display-build"]')?.getAttribute("content") || "";
}

async function checkForUpdate() {
  if (!navigator.onLine) return;
  const url = new URL(window.location.href);
  url.searchParams.set("customDisplayUpdateCheck", String(Date.now()));
  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) return;
  const next = buildFromDocument(new DOMParser().parseFromString(await response.text(), "text/html"));
  if (next && next !== buildFromDocument(document)) {
    const reload = new URL(window.location.href);
    reload.searchParams.set("customDisplayReload", String(Date.now()));
    window.location.replace(reload.toString());
  }
}

function scheduleRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = setInterval(() => updateWeather().catch(() => restoreCachedWeather()), effectiveRefreshMinutes() * 60 * 1000);
}

/* Remote and clicks ----------------------------------------------------
   The Fire TV remote's D-pad arrives as arrow keys and its centre button as Enter. The first press
   shows a highlight; arrows then move it between cards, OK opens that card's detail panel (on the
   clock, it steps through the scene photos) and Back closes the panel. Clicks and taps do the same.
   The highlight hides itself when the remote is idle, so the page still looks like a screensaver. */
const NAV_IDLE_MS = 20 * 1000;
const DETAIL_IDLE_MS = 2 * 60 * 1000;
const MANUAL_SCENE_MS = 5 * 60 * 1000;
const SCENE_KEYS = Object.keys(SCENE_PHOTOS);
const SCENE_LABEL_OVERRIDES = {
  noon: "Day",
  morning: "Dawn",
  sunset: "Dusk",
  summer: "Summer haze",
  threeD: "3D",
  fogDawn: "Fog dawn",
  snowDusk: "Snow dusk",
  rainDawn: "Rain dawn",
  stormDusk: "Storm dusk",
  freezingRain: "Freezing rain",
  postStorm: "Post-storm clearing",
  firstFrost: "First frost",
  aqiHaze: "AQI haze",
  nightVision: "Night vision",
  holidayLights: "December lights",
  julyFourth: "July Fourth"
};
const NAV_DIRECTIONS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };

let navKey = "weather";
let navIdleTimer = null;
let navHintShown = false;
let detailState = null; // { kind: "hours" | "day" | "device" | "ai" | "print", index }
let detailIdleTimer = null;
let manualScene = null;
let manualSceneTimer = null;
let toastTimer = null;

function navTargets() {
  return [...document.querySelectorAll("#stage [data-nav]")].filter((el) => !el.closest("[hidden]") && el.getClientRects().length);
}

function navElement(key = navKey) {
  return document.querySelector(`#stage [data-nav="${key}"]`);
}

/* Re-apply the highlight after a card list is rebuilt, and keep an open panel current. */
function navRefresh() {
  document.querySelectorAll(".nav-focus").forEach((el) => el.classList.remove("nav-focus"));
  let el = navElement();
  if (!el || !navTargets().includes(el)) {
    el = navTargets().find((target) => target.dataset.nav === "weather") || navTargets()[0] || null;
    if (el) navKey = el.dataset.nav;
  }
  el?.classList.add("nav-focus");
  if (detailState) renderDetail();
}

function navWake() {
  const wasActive = document.body.classList.contains("nav-active");
  document.body.classList.add("nav-active");
  clearTimeout(navIdleTimer);
  navIdleTimer = setTimeout(() => document.body.classList.remove("nav-active"), NAV_IDLE_MS);
  if (detailState) armDetailIdle();
  return wasActive;
}

/* Nearest card in the pressed direction: edge gap first, then how well it lines up. */
function navMove(direction) {
  const current = navElement();
  if (!current) return navRefresh();
  const a = current.getBoundingClientRect();
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "right" || direction === "down" ? 1 : -1;
  let best = null;
  let bestScore = Infinity;
  for (const el of navTargets()) {
    if (el === current) continue;
    const b = el.getBoundingClientRect();
    const along = horizontal
      ? sign * ((b.left + b.right) / 2 - (a.left + a.right) / 2)
      : sign * ((b.top + b.bottom) / 2 - (a.top + a.bottom) / 2);
    if (along <= 4) continue;
    const gap = Math.max(0, horizontal ? (sign > 0 ? b.left - a.right : a.left - b.right) : (sign > 0 ? b.top - a.bottom : a.top - b.bottom));
    const overlap = horizontal ? Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) : Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const offset = Math.abs(horizontal ? (b.top + b.bottom - a.top - a.bottom) / 2 : (b.left + b.right - a.left - a.right) / 2);
    const score = gap + (overlap > 0 ? offset * 0.3 : 400 + offset * 2);
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  if (best) {
    navKey = best.dataset.nav;
    navRefresh();
  }
}

function navActivate(el = navElement()) {
  if (!el) return;
  const [kind, index] = el.dataset.nav.split("-");
  if (kind === "clock") nextScene();
  else if (kind === "weather") openDetail("hours", 0);
  else if (kind === "hour") openDetail("hours", Number(el.dataset.hour));
  else if (kind === "day") openDetail("day", Number(index));
  else if (kind === "device") openDetail("device", Number(index));
  else if (kind === "ai") openDetail("ai", 0);
  else if (kind === "print") openDetail("print", 0);
}

function showToast(text, ms = 4000) {
  const toast = $("toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms);
}

/* Scene carousel: OK on the clock shows the next photo; the live weather scene returns after 5 minutes. */
function sceneLabel(key) {
  const words = SCENE_LABEL_OVERRIDES[key] || key.replace(/([A-Z])/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function nextScene() {
  const shown = manualScene ? SCENE_PHOTOS[manualScene] : currentSceneUrl;
  const at = SCENE_KEYS.findIndex((key) => SCENE_PHOTOS[key] === shown);
  manualScene = SCENE_KEYS[(at + 1) % SCENE_KEYS.length];
  showScene(SCENE_PHOTOS[manualScene]);
  clearTimeout(manualSceneTimer);
  manualSceneTimer = setTimeout(() => {
    manualScene = null;
    updateScene();
  }, MANUAL_SCENE_MS);
  showToast(`${sceneLabel(manualScene)} · live scene returns in 5 min`);
}

/* Detail panels ------------------------------------------------------- */
function openDetail(kind, index) {
  detailState = { kind, index };
  $("detail").hidden = false;
  renderDetail();
  armDetailIdle();
}

function closeDetail() {
  detailState = null;
  clearTimeout(detailIdleTimer);
  $("detail").hidden = true;
  $("detailBody").replaceChildren();
  PrinterStatus.photo(printPhoto, null);
}

function armDetailIdle() {
  clearTimeout(detailIdleTimer);
  detailIdleTimer = setTimeout(closeDetail, DETAIL_IDLE_MS);
}

function stepDetail(delta) {
  if (detailState.kind === "device") {
    const visible = visibleDeviceEntries(lastViews);
    const position = visible.findIndex(({ index }) => index === detailState.index);
    if (position < 0) return closeDetail();
    const next = visible[position + delta];
    if (next) {
      detailState.index = next.index;
      renderDetail();
    }
    return;
  }
  const counts = {
    hours: lastWeatherData?.hourly?.time?.length || 0,
    day: lastWeatherData?.daily?.time?.length || 0,
    ai: 1,
    print: 1
  };
  const count = counts[detailState.kind];
  const next = Math.min(count - 1, Math.max(0, detailState.index + delta));
  if (next === detailState.index) return;
  detailState.index = next;
  renderDetail();
}

function renderDetail() {
  const builders = { hours: detailHours, day: detailDay, device: detailDevice, ai: detailAi, print: detailPrint };
  const out = builders[detailState.kind]();
  if (!out) {
    closeDetail();
    return;
  }
  $("detail").dataset.kind = detailState.kind;
  setText("detailTitle", out.title);
  setText("detailSub", out.sub || "");
  setText("detailHint", out.hint);
  $("detailBody").replaceChildren(...out.body);
}

function element(tag, className, text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function fact(label, value) {
  const box = element("div", "detail-fact");
  box.append(element("span", "metric-label", label), element("strong", "", value));
  return box;
}

const weekdayShort = new Intl.DateTimeFormat([], { weekday: "short" });
const hourOnly = new Intl.DateTimeFormat([], { hour: "numeric" });

function hourTile(hourly, i, selected, label = null) {
  const time = hourly.time[i];
  const date = new Date(time);
  const [summary, visual] = weatherInfo(hourly.weather_code?.[i]);
  const tile = element("article", `hour-card detail-hour${selected ? " selected" : ""}`);
  tile.dataset.pick = String(i);
  tile.title = summary;
  tile.innerHTML = `<p></p><span class="hour-glyph ${weatherGlyphVisual(visual, time)}" aria-hidden="true"></span><strong></strong><span class="chance"></span>`;
  tile.querySelector("p").textContent = label || hourOnly.format(date);
  tile.querySelector("strong").textContent = `${round(hourly.temperature_2m?.[i])}°`;
  const chance = Number(hourly.precipitation_probability?.[i]) || 0;
  tile.querySelector(".chance").textContent = chance ? `${chance}%` : "";
  tile.append(precipTag(hourly.precipitation?.[i]));
  return tile;
}

function hourSentence(hourly, i) {
  const date = new Date(hourly.time[i]);
  const [summary] = weatherInfo(hourly.weather_code?.[i]);
  const chance = Number(hourly.precipitation_probability?.[i]) || 0;
  const rain = formatInches(hourly.precipitation?.[i]);
  return [`${weekdayShort.format(date)} ${formatTime(date)}`, summary, `${round(hourly.temperature_2m?.[i])}°`,
    chance ? `${chance}% chance of rain${rain ? `, ${rain}` : ""}` : "No rain expected"].join(" · ");
}

function detailHours() {
  const hourly = lastWeatherData?.hourly;
  const times = hourly?.time || [];
  if (!times.length) return null;
  const now = Date.now();
  const first = Math.max(0, times.findIndex((time) => new Date(time).getTime() + 3600000 > now));
  const index = Math.min(times.length - 1, Math.max(first, detailState.index || first));
  detailState.index = index;
  const start = first + Math.floor((index - first) / 24) * 24;
  const grid = element("div", "detail-hours");
  for (let i = start; i < Math.min(times.length, start + 24); i += 1) {
    const date = new Date(times[i]);
    const label = i === first ? "Now" : date.getHours() === 0 ? weekdayShort.format(date) : null;
    grid.append(hourTile(hourly, i, i === index, label));
  }
  return {
    title: start === first ? "Next 24 hours" : `From ${weekdayShort.format(new Date(times[start]))} ${formatTime(new Date(times[start]))}`,
    sub: hourSentence(hourly, index),
    hint: "◀ ▶ hour by hour   ·   OK or Back to close",
    body: [grid]
  };
}

function detailDay() {
  const daily = lastWeatherData?.daily;
  const hourly = lastWeatherData?.hourly || {};
  const days = daily?.time || [];
  if (!days.length) return null;
  const i = Math.min(days.length - 1, Math.max(0, detailState.index));
  const day = days[i];
  const noon = new Date(`${day}T12:00:00`);
  const [summary] = weatherInfo(daily.weather_code?.[i]);
  const name = i === 0 ? "Today" : i === 1 ? "Tomorrow" : new Intl.DateTimeFormat([], { weekday: "long" }).format(noon);
  const dateText = new Intl.DateTimeFormat([], { month: "long", day: "numeric" }).format(noon);

  const sunrise = daily.sunrise?.[i] ? new Date(daily.sunrise[i]) : null;
  const sunset = daily.sunset?.[i] ? new Date(daily.sunset[i]) : null;
  const hourIdx = (hourly.time || []).map((time, j) => (String(time).startsWith(day) ? j : -1)).filter((j) => j >= 0);
  const peakChance = Math.max(0, ...hourIdx.map((j) => Number(hourly.precipitation_probability?.[j]) || 0));
  const facts = element("div", "detail-facts");
  facts.append(
    fact("Sunrise", sunrise ? formatTime(sunrise) : "--"),
    fact("Sunset", sunset ? formatTime(sunset) : "--"),
    fact("Daylight", sunrise && sunset ? formatDuration(Math.round((sunset - sunrise) / 60000)) : "--"),
    fact("Rain", `${formatInches(daily.precipitation_sum?.[i], true)}${peakChance ? ` · ${peakChance}%` : ""}`)
  );

  const hours = element("div", "detail-day-hours");
  hourIdx.filter((j) => new Date(hourly.time[j]).getHours() % 3 === 0).forEach((j) => {
    const tile = hourTile(hourly, j, false);
    tile.removeAttribute("data-pick");
    hours.append(tile);
  });

  const week = element("div", "detail-week");
  days.forEach((_, j) => {
    const tile = dayTile(daily, j);
    tile.dataset.pick = String(j);
    if (j === i) tile.classList.add("selected");
    week.append(tile);
  });

  return {
    title: `${name}, ${dateText}`,
    sub: `${summary} · High ${round(daily.temperature_2m_max?.[i])}° · Low ${round(daily.temperature_2m_min?.[i])}°`,
    hint: "◀ ▶ day by day   ·   OK or Back to close",
    body: [facts, hours.childElementCount ? hours : element("p", "empty-state", "No hourly forecast for this day."), week]
  };
}

function detailChart(title, values, { max = null, className, summary }) {
  const box = element("div", "detail-chart");
  const head = element("header");
  head.append(element("span", "metric-label", title), element("strong", "", summary));
  const axis = element("div", "chart-axis");
  axis.append(element("span", "", "24 h ago"), element("span", "", "12 h"), element("span", "", "Now"));
  box.append(head, sparkline(values, { width: 840, height: 130, max, className }), axis);
  return box;
}

function seriesStats(values) {
  const real = values.filter(Number.isFinite);
  if (!real.length) return null;
  return { peak: Math.max(...real), avg: real.reduce((sum, v) => sum + v, 0) / real.length };
}

function detailDevice() {
  const view = lastViews[detailState.index];
  if (!view?.live || !view.status) return null;
  const card = renderDevice(view, detailState.index);
  card.removeAttribute("data-nav");
  card.classList.remove("glass");
  card.classList.add("detail-device");
  const title = card.querySelector("header h3").textContent;
  card.querySelector("header h3").remove();

  const charts = element("div", "detail-charts");
  const status = view.live ? view.status : null;
  if (status?.history?.points?.length) {
    const cpu = historySeries(status, "cpu");
    const down = historySeries(status, "down");
    const up = historySeries(status, "up");
    const cpuStats = seriesStats(cpu);
    const downStats = seriesStats(down);
    const upStats = seriesStats(up);
    charts.append(
      detailChart("CPU", cpu, { max: 100, className: "spark-cpu", summary: cpuStats ? `avg ${Math.round(cpuStats.avg)}% · peak ${Math.round(cpuStats.peak)}%` : "" }),
      detailChart("Download", down, { className: "spark-net", summary: downStats ? `avg ${formatRate(downStats.avg)} · peak ${formatRate(downStats.peak)} Mbps` : "" }),
      detailChart("Upload", up, { className: "spark-up", summary: upStats ? `avg ${formatRate(upStats.avg)} · peak ${formatRate(upStats.peak)} Mbps` : "" })
    );
  } else {
    charts.append(element("p", "empty-state", view.live ? "No 24-hour history yet." : "History shows again when this computer reports."));
  }
  const grid = element("div", "detail-device-grid");
  grid.append(card, charts);
  return {
    title,
    sub: view.live ? `Reporting live · ${status?.hostname || ""}`.replace(/ · $/, "") : "Offline",
    hint: visibleDeviceEntries(lastViews).length > 1 ? "◀ ▶ other computers   ·   OK or Back to close" : "OK or Back to close",
    body: [grid]
  };
}

function longReset(window) {
  const resetAt = window?.resets_at ? new Date(window.resets_at) : null;
  if (!resetAt || resetAt.getTime() <= Date.now()) return "";
  const minutes = Math.round((resetAt.getTime() - Date.now()) / 60000);
  const day = resetAt.toDateString() === new Date().toDateString() ? "today" : weekdayShort.format(resetAt);
  const wait = minutes >= 1440 ? `${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h` : formatDuration(minutes);
  return `Resets ${day} at ${formatTime(resetAt)} · in ${wait}`;
}

function detailAi() {
  const usage = latestAiUsage(lastViews);
  if (!usage) return null;
  const grid = element("div", "detail-ai");
  [["codex", "Codex"], ["claude", "Claude Code"]].forEach(([service]) => {
    const box = element("section", "ai-service");
    box.append($("aiCard").querySelector(`[data-service="${service}"] .ai-brand`).cloneNode(true));
    const windows = element("div", "ai-windows");
    const data = usage[service];
    if (!data || data.error) windows.append(element("p", "ai-note", data ? String(data.error) : "Not set up on the home lab yet"));
    else {
      [["5 hours", data.five_hour], ["Week", data.weekly]].forEach(([label, window]) => {
        const row = aiWindow(label, window);
        row.querySelector("small").textContent = longReset(window);
        windows.append(row);
      });
    }
    box.append(windows);
    grid.append(box);
  });
  return {
    title: "AI usage left",
    sub: `Checked ${formatWhen(usage.checked_at)}`,
    hint: "OK or Back to close",
    body: [grid]
  };
}

/* 3D print: large webcam video. The photo holder is kept between refreshes so the picture never blinks. */
let lastPrint = null;
const printPhoto = element("div", "detail-print-photo");
function detailPrint() {
  if (!lastPrint) return null;
  PrinterStatus.photo(printPhoto, lastPrint);
  const facts = element("div", "detail-print-facts");
  facts.append(fact("Done", `${PrinterStatus.percent(lastPrint)}%`), ...PrinterStatus.facts(lastPrint).map(([label, value]) => fact(label, value)));
  const grid = element("div", "detail-print");
  grid.append(printPhoto, facts);
  return { title: "3D Print", sub: `${lastPrint.state} · ${PrinterStatus.title(lastPrint)}`, hint: "OK or Back to close", body: [grid] };
}

/* Input ---------------------------------------------------------------- */
function handleBack() {
  if (!detailState) return false;
  closeDetail();
  return true;
}

// The Android app calls this for the remote's Back button; false means "leave the app".
window.hearthBack = handleBack;

document.addEventListener("keydown", (event) => {
  const direction = NAV_DIRECTIONS[event.key];
  const ok = event.key === "Enter" || event.key === " " || event.key === "Select" || event.keyCode === 23;
  const back = event.key === "Escape" || event.key === "Backspace" || event.key === "GoBack" || event.key === "BrowserBack";
  if (!direction && !ok && !back) return;
  event.preventDefault();
  const wasActive = navWake();
  if (detailState) {
    if (ok || back) closeDetail();
    else if (direction === "left") stepDetail(-1);
    else if (direction === "right") stepDetail(1);
    return;
  }
  if (back) {
    document.body.classList.remove("nav-active");
    return;
  }
  if (!wasActive) {
    // The first press only shows where the highlight is.
    navRefresh();
    if (!navHintShown) {
      navHintShown = true;
      showToast("Arrows to move · OK to open");
    }
    return;
  }
  if (direction) navMove(direction);
  else navActivate();
});

document.addEventListener("click", (event) => {
  navWake();
  if (detailState) {
    const pick = event.target.closest("[data-pick]");
    if (pick) {
      detailState.index = Number(pick.dataset.pick);
      renderDetail();
    } else if (!event.target.closest(".detail-panel")) closeDetail();
    return;
  }
  const el = event.target.closest("#stage [data-nav]");
  if (!el) return;
  navKey = el.dataset.nav;
  navRefresh();
  navActivate(el);
});

/* Boot ---------------------------------------------------------------- */
window.addEventListener("resize", fit);
window.visualViewport?.addEventListener("resize", fit);
window.addEventListener("online", updateClock);
window.addEventListener("offline", updateClock);

fit();
restoreCachedWeather();
updateClock();
updateScene();
drift();
updateWeather().catch(() => restoreCachedWeather());
updateDevices();
scheduleRefresh();
setInterval(updateClock, 1000);
setInterval(updateDevices, DEVICE_REFRESH_MS);
setInterval(() => { if (detailState?.kind === "print" && lastPrint) PrinterStatus.photo(printPhoto, lastPrint); }, 5000);
setInterval(drift, DRIFT_INTERVAL_MS);
setInterval(() => {
  publisherPeriod = TysonsStatus.nextPeriod(publisherPeriod);
  renderPublisherCounts();
}, 9000);
setTimeout(() => checkForUpdate().catch(() => {}), 15 * 1000);
setInterval(() => checkForUpdate().catch(() => {}), UPDATE_CHECK_INTERVAL_MS);
