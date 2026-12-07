/* Hearth TV screensaver.
 * Same approach as the Hearth wall display: static page on GitHub Pages, live data straight from
 * public APIs, device-only settings saved through a one-time ?saveLocalSettings=1 URL, last good
 * data cached locally (no sample values), and an automatic reload when the build marker changes.
 */
const BUILD_VERSION = "3";
const STORAGE_KEY = "hearth-tv-settings-v1";
const LIVE_CACHE_KEY = "hearth-tv-live-cache-v1";
const MIN_REFRESH_MINUTES = 5;
const UPDATE_CHECK_INTERVAL_MS = 60 * 1000;
const HOMELAB_REFRESH_MS = 30 * 1000;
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
  56: ["Freezing drizzle", "rainy"],
  57: ["Freezing drizzle", "rainy"],
  61: ["Light rain", "rainy"],
  63: ["Rain", "rainy"],
  65: ["Heavy rain", "rainy"],
  66: ["Freezing rain", "rainy"],
  67: ["Freezing rain", "rainy"],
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
  fog: "../scenes/fog_daniel.png",
  snow: "../scenes/snow_daniel.png",
  rain: "../scenes/rainy_daniel.png",
  cloudy: "../scenes/cloudy_daniel.png",
  night: "../scenes/night_daniel.png",
  morning: "../scenes/dawn_daniel.png",
  sunset: "../scenes/dusk_daniel.png",
  noon: "../scenes/day_daniel.png",
  nightVision: "../scenes/nv_daniel.png",
  thermal: "../scenes/thermal_daniel.png",
  electro: "../scenes/electro_daniel.png",
  threeD: "../scenes/3d_daniel.png",
  radar: "../scenes/radar_daniel.png"
});
const WEATHER_SCENE_BY_VISUAL = Object.freeze({ foggy: "fog", rainy: "rain", storm: "rain", snowy: "snow" });
const OVERNIGHT_SCENE_BY_HOUR = Object.freeze({ 0: "nightVision", 1: "thermal", 2: "electro", 3: "threeD", 4: "radar" });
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
  // Optional local home-lab feed (firetv-mcp dashboard server via adb reverse). Empty hides the pill.
  homelabUrl: ""
};

const $ = (id) => document.getElementById(id);

let settings = loadSettings();
applySettingsFromUrl();
let liveCache = loadLiveCache();
let lastDailyData = null;
let lastWeatherVisual = "clear";
let currentSceneUrl = "";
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
  return new Intl.DateTimeFormat([], { weekday: "short" }).format(date);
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

function selectScenePhoto(visual, daily, now = new Date()) {
  const timeBucket = solarTimeBucket(daily, now);
  let photoKey = OVERNIGHT_SCENE_BY_HOUR[now.getHours()] || WEATHER_SCENE_BY_VISUAL[visual];
  if (!photoKey) photoKey = visual === "cloudy" && timeBucket === "noon" ? "cloudy" : timeBucket;
  return { timeBucket, photoUrl: settings.photoUrl || SCENE_PHOTOS[photoKey] || SCENE_PHOTOS.noon };
}

function weatherGlyphVisual(visual, time) {
  if (visual !== "clear") return visual;
  return solarTimeBucket(lastDailyData, new Date(time)) === "night" ? "clear-night" : visual;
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
  const scene = selectScenePhoto(lastWeatherVisual, lastDailyData, now);
  showScene(scene.photoUrl);
  $("skyScene").className = `sky-scene ${scene.timeBucket} ${lastWeatherVisual}`;
}

/* Clock and pills ---------------------------------------------------- */
function updateClock() {
  const now = new Date();
  const hour = now.getHours() % 12 || 12;
  const min = String(now.getMinutes()).padStart(2, "0");
  const sec = String(now.getSeconds()).padStart(2, "0");
  const clock = $("clock");
  clock.querySelector(".clock-main").textContent = `${hour}:${min}`;
  clock.querySelector(".clock-tail").textContent = `${sec} ${now.getHours() >= 12 ? "PM" : "AM"}`;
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
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset"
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
  lastDailyData = daily;
  lastWeatherVisual = visual;

  setText("currentTemp", round(current.temperature_2m));
  setText("weatherSummary", summary);
  setText("feelsLike", `Feels like ${round(current.apparent_temperature)}°`);
  setText("humidity", `${round(current.relative_humidity_2m)}%`);
  setText("wind", `${round(current.wind_speed_10m)} mph`);
  setText("highTemp", `${round(daily.temperature_2m_max?.[0])}°`);
  setText("lowTemp", `${round(daily.temperature_2m_min?.[0])}°`);
  setText("rainSoon", findNextRain(data.hourly || {}));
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
    card.innerHTML = `<p></p><span class="hour-glyph ${weatherGlyphVisual(visual, time)}" aria-hidden="true"></span><strong></strong>`;
    card.querySelector("p").textContent = new Intl.DateTimeFormat([], { hour: "numeric" }).format(new Date(time));
    card.querySelector("strong").textContent = `${round(hourly.temperature_2m?.[i])}°`;
    container.append(card);
  });
}

function renderDaily(daily) {
  const container = $("dailyList");
  container.innerHTML = "";
  (daily.time || []).slice(0, 5).forEach((time, i) => {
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
    container.append(item);
  });
}

/* Optional home-lab pill --------------------------------------------- */
async function updateHomelab() {
  const pill = $("homelabPill");
  if (!settings.homelabUrl) {
    pill.hidden = true;
    return;
  }
  try {
    const response = await fetch(new URL("api/status", settings.homelabUrl), { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const status = await response.json();
    saveLiveCacheEntry("homelab", { status });
    renderHomelab(status, true);
  } catch {
    const cached = liveCache.homelab;
    if (cached?.status && Date.now() - cached.savedAt < 10 * 60 * 1000) renderHomelab(cached.status, false);
    else pill.hidden = true;
  }
}

function formatUptime(seconds) {
  if (!Number.isFinite(seconds)) return "";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  return days ? `Up ${days}d ${hours}h` : `Up ${hours || 1}h`;
}

function renderHomelab(status, live) {
  // Prefer the headless lab laptop; fall back to the machine serving the feed.
  const lab = status.lab;
  const host = lab || status.host || {};
  const name = lab ? lab.name || "Home lab" : host.hostname;
  let parts;
  let state = "";
  if (lab && !lab.online) {
    const seen = lab.last_seen ? ` · last seen ${formatTime(new Date(lab.last_seen))}` : "";
    parts = [name, `Offline${seen}`];
    state = " down";
  } else {
    const battery = host.battery;
    const onBattery = battery && !battery.plugged_in;
    parts = [
      name,
      `CPU ${Math.round(host.cpu_percent ?? 0)}%`,
      `RAM ${Math.round(host.memory_percent ?? 0)}%`,
      lab ? formatUptime(host.uptime_seconds) : "",
      onBattery ? `On battery ${Math.round(battery.percent)}%` : ""
    ];
    if (!lab) {
      const nodes = status.tailscale || [];
      if (nodes.length) parts.push(`Tailscale ${nodes.filter((n) => n.online).length}/${nodes.length}`);
    }
    const hot = (host.cpu_percent ?? 0) >= 90 || (host.memory_percent ?? 0) >= 90 || (host.disk_percent ?? 0) >= 95;
    const servicesDown = lab && Object.values(lab.services || {}).some((s) => s && s !== "Running");
    if (hot || onBattery || servicesDown) state = " warn";
  }
  $("homelabDot").className = `pill-dot${!live ? " down" : state}`;
  setText("homelabLabel", parts.filter(Boolean).join(" · "));
  $("homelabPill").hidden = false;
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
updateHomelab();
scheduleRefresh();
setInterval(updateClock, 1000);
setInterval(updateHomelab, HOMELAB_REFRESH_MS);
setInterval(drift, DRIFT_INTERVAL_MS);
setTimeout(() => checkForUpdate().catch(() => {}), 15 * 1000);
setInterval(() => checkForUpdate().catch(() => {}), UPDATE_CHECK_INTERVAL_MS);
