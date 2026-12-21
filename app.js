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

const OLD_DOMINION_TOLL_FREE_VIA = [{ lat: 38.9200, lon: -77.1590 }];
const US_50_NUTLEY_TOLL_FREE_VIA = [{ lat: 38.8560, lon: -77.2590 }];
const DULLES_TOLL_FREE_VIA = [
  ...US_50_NUTLEY_TOLL_FREE_VIA,
  { lat: 38.9000, lon: -77.4300 }
];
const TOLL_ROAD_PATTERN = /\b(?:Dulles Toll Road|Express Lanes|Custis Memorial Parkway)\b/i;

// Drive destinations are a device-only setting (never committed): entries of
// "Name|lat|lon|via" separated by ";" or new lines. via is optional and names
// one of these public toll-free waypoint sets.
const TOLL_FREE_VIA_BY_KEY = Object.freeze({
  oldDominion: OLD_DOMINION_TOLL_FREE_VIA,
  us50: US_50_NUTLEY_TOLL_FREE_VIA,
  dulles: DULLES_TOLL_FREE_VIA
});

function driveDestinations() {
  return String(settings.destinations || "")
    .split(/[;\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [name, lat, lon, via] = entry.split("|").map((part) => part.trim());
      const destination = { name, lat: Number(lat), lon: Number(lon) };
      if (!name || !Number.isFinite(destination.lat) || !Number.isFinite(destination.lon)) return null;
      if (via && TOLL_FREE_VIA_BY_KEY[via]) destination.tollFreeVia = TOLL_FREE_VIA_BY_KEY[via];
      return destination;
    })
    .filter(Boolean);
}

const CLARENDON_STATION_CODE = "K02";
const RESTAURANT_RADIUS_MILES = 1.5;
const RESTAURANT_RADIUS_METERS = Math.round(RESTAURANT_RADIUS_MILES * 1609.344);
const STORAGE_KEY = "custom-display-settings-v1";
const LIVE_CACHE_KEY = "custom-display-live-cache-v1";
const BUILD_VERSION = "89";
const LEGACY_KEY_PREFIX = ["hea", "rth-dashboard-"].join("");
const LEGACY_STORAGE_KEYS = Object.freeze({
  settings: `${LEGACY_KEY_PREFIX}settings-v2`,
  liveCache: `${LEGACY_KEY_PREFIX}live-cache-v1`
});
const MIN_REFRESH_MINUTES = 5;
const OSRM_REQUEST_SPACING_MS = 1100;
const WMATA_GUEST_API_KEY = "e13626d03d8e4c03ac07f95541b3091b";
const METRO_REFERENCE_CACHE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const OVERPASS_API_URL = "https://overpass-api.de/api/interpreter";
const BIRD_ARLINGTON_SCOOTERS_URL = "https://mds.bird.co/gbfs/arlingtonco/free_bike_status.json";
const UPDATE_CHECK_INTERVAL_MS = 60 * 1000;
const ROUTE_DETAILS_AUTO_CLOSE_MS = 60 * 1000;
const HERO_PHOTO_CYCLE_MS = 5 * 60 * 1000;
const VDOT_TRAFFIC_TOKEN_URL = "https://511.vdot.virginia.gov/services/511/map/inrix/token";
const VDOT_TRAFFIC_LAYER_URL = "https://511.vdot.virginia.gov/services/511/map/layers/road";
const MAP_TRAFFIC_REFRESH_INTERVAL_MS = 2 * 60 * 1000;
const MAP_TRAFFIC_TILE_ZOOM = 14;
const MAP_TRAFFIC_CACHE_KEY = "custom-display-map-traffic-v1";
const MAP_INVERSION_KEY = "custom-display-map-inverted-v1";
const MAP_CAR_RESERVATION_DISTANCE = 120;
const MAP_CAR_COLLISION_DISTANCE = 50;
const MAP_CAR_SAME_ROUTE_DISTANCE = 90;
const MAP_CAR_EMERGENCY_DISTANCE = 60;
const MAP_CAR_FRAME_FALLBACK_MS = 80;
const MAP_TRAFFIC_MAX_CARS = 28;
const SCENE_PHOTOS = Object.freeze({
  fog: "./scenes/fog_daniel.png",
  fogDawn: "./scenes/fog_dawn_daniel.png",
  fogNight: "./scenes/fog_night_daniel.png",
  snow: "./scenes/snow_daniel.png",
  snowDawn: "./scenes/snow_dawn_daniel.png",
  snowDusk: "./scenes/snow_dusk_daniel.png",
  snowNight: "./scenes/snow_night_daniel.png",
  rain: "./scenes/rainy_daniel.png",
  rainDawn: "./scenes/rain_dawn_daniel.png",
  rainDusk: "./scenes/rain_dusk_daniel.png",
  rainNight: "./scenes/rain_night_daniel.png",
  stormDay: "./scenes/storm_day_daniel.png",
  stormDusk: "./scenes/storm_dusk_daniel.png",
  stormNight: "./scenes/storm_night_daniel.png",
  freezingRain: "./scenes/freezing_rain_daniel.png",
  postStorm: "./scenes/post_storm_daniel.png",
  firstFrost: "./scenes/first_frost_daniel.png",
  aqiHaze: "./scenes/aqi_haze_daniel.png",
  cloudy: "./scenes/cloudy_daniel.png",
  cloudyDawn: "./scenes/cloudy_dawn_daniel.png",
  cloudyDusk: "./scenes/cloudy_dusk_daniel.png",
  cloudyNight: "./scenes/cloudy_night_daniel.png",
  night: "./scenes/night_daniel.png",
  morning: "./scenes/dawn_daniel.png",
  sunset: "./scenes/dusk_daniel.png",
  noon: "./scenes/day_daniel.png",
  spring: "./scenes/spring_daniel.png",
  summer: "./scenes/summer_haze_daniel.png",
  fall: "./scenes/fall_daniel.png",
  winter: "./scenes/winter_bare_daniel.png",
  nightVision: "./scenes/nv_daniel.png",
  thermal: "./scenes/thermal_daniel.png",
  electro: "./scenes/electro_daniel.png",
  threeD: "./scenes/3d_daniel.png",
  radar: "./scenes/radar_daniel.png",
  lidar: "./scenes/lidar_daniel.png",
  blueprint: "./scenes/blueprint_daniel.png",
  miniature: "./scenes/miniature_daniel.png",
  noir: "./scenes/noir_daniel.png",
  infrared: "./scenes/infrared_daniel.png",
  vhs: "./scenes/vhs_daniel.png",
  watercolor: "./scenes/watercolor_daniel.png",
  holidayLights: "./scenes/holiday_lights_daniel.png",
  halloween: "./scenes/halloween_daniel.png",
  julyFourth: "./scenes/july_fourth_daniel.png"
});
const WEATHER_SCENE_BY_VISUAL_AND_TIME = Object.freeze({
  foggy: Object.freeze({ morning: "fogDawn", night: "fogNight", default: "fog" }),
  rainy: Object.freeze({ morning: "rainDawn", sunset: "rainDusk", night: "rainNight", default: "rain" }),
  storm: Object.freeze({ sunset: "stormDusk", night: "stormNight", default: "stormDay" }),
  snowy: Object.freeze({ morning: "snowDawn", sunset: "snowDusk", night: "snowNight", default: "snow" }),
  icy: Object.freeze({ default: "freezingRain" }),
  cloudy: Object.freeze({
    morning: "cloudyDawn",
    noon: "cloudy",
    sunset: "cloudyDusk",
    night: "cloudyNight"
  })
});
const OVERNIGHT_SCENE_POOL = Object.freeze([
  "nightVision", "thermal", "electro", "threeD", "radar", "lidar",
  "blueprint", "miniature", "noir", "infrared", "vhs", "watercolor"
]);
const MORNING_BEFORE_SUNRISE_MINUTES = 45;
const MORNING_AFTER_SUNRISE_MINUTES = 180;
const SUNSET_BEFORE_MINUTES = 90;
const SUNSET_AFTER_MINUTES = 120;

const METRO_LINE_NAMES = {
  RD: "Red",
  OR: "Orange",
  YL: "Yellow",
  GR: "Green",
  BL: "Blue",
  SV: "Silver"
};

const DEFAULT_PHOTO_URL = SCENE_PHOTOS.noon;
const HERO_PHOTO_SEQUENCE = Object.values(SCENE_PHOTOS);

const DEFAULT_SETTINGS = {
  locationLabel: "Current Location",
  themeMode: "auto",
  mapTheme: "auto",
  refreshMinutes: 5,
  mobilityRadiusMiles: 2,
  wmataKey: "",
  fallbackLat: "",
  fallbackLon: "",
  photoUrl: "",
  mapCenter: "",
  destinations: ""
};

migrateLegacyLocalStorage();
let settings = loadSettings();
applySettingsFromUrl();
let liveCache = loadLiveCache();
let currentLocation = null;
let refreshTimer = null;
let themeTransitionTimer = null;
let map = null;
let layers = {};
let activeTheme = "dark";
let wakeLock = null;
let driveRoutes = new Map();
let routeDetailsAutoCloseTimer = null;
let metroReference = null;
let metroReferencePromise = null;
let lastDailyData = null;
let lastWeatherVisual = "clear";
let lastSceneContext = {};
let userMarker = null;
let lastUserLatLon = null;
let mapCenteredOnce = false;
let heroPhotoCycleIndex = -1;
let heroPhotoCycleUntil = 0;
let heroPhotoCycleTimer = null;
let lastAutoHeroPhotoUrl = DEFAULT_PHOTO_URL;
let trafficRefreshTimer = null;
let trafficLayerConfig = null;
let trafficToken = null;
let lastTrafficUpdateAt = 0;
let mapTrafficAnimationFrame = null;
let mapTrafficAnimationTimer = null;
let mapTrafficAnimationStates = [];
let mapTrafficTargetCount = 13;
let mapTrafficSpeedFactor = 1;
let mapTrafficRouteSpeeds = new Map();
const mapTrafficRouteHistory = new Map();
let mapTrafficIntersections = [];

const $ = (id) => document.getElementById(id);

function migrateLegacyLocalStorage() {
  moveLocalStorageValue(LEGACY_STORAGE_KEYS.settings, STORAGE_KEY);
  moveLocalStorageValue(LEGACY_STORAGE_KEYS.liveCache, LIVE_CACHE_KEY);
}

function moveLocalStorageValue(fromKey, toKey) {
  try {
    const existing = localStorage.getItem(toKey);
    const legacy = localStorage.getItem(fromKey);
    if (existing == null && legacy != null) localStorage.setItem(toKey, legacy);
    if (legacy != null) localStorage.removeItem(fromKey);
  } catch {
    /* Local storage can be blocked; continue with in-memory defaults. */
  }
}

function loadSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...DEFAULT_SETTINGS, ...stored };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(nextSettings) {
  settings = { ...DEFAULT_SETTINGS, ...nextSettings };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function loadLiveCache() {
  try {
    return JSON.parse(localStorage.getItem(LIVE_CACHE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveLiveCache() {
  try {
    localStorage.setItem(LIVE_CACHE_KEY, JSON.stringify(liveCache));
  } catch {
    /* Best effort only; the live screen should keep running even if storage is full. */
  }
}

function saveLiveCacheEntry(key, value) {
  liveCache[key] = { ...value, savedAt: Date.now() };
  saveLiveCache();
}

function liveCacheEntry(key) {
  return liveCache?.[key] || null;
}

function effectiveRefreshMinutes() {
  return Math.max(MIN_REFRESH_MINUTES, Number(settings.refreshMinutes) || MIN_REFRESH_MINUTES);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function applySettingsFromUrl() {
  // Prefer the #fragment: browsers never send it to the server, so private
  // values like coordinates stay out of the host's request logs.
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const queryParams = new URLSearchParams(window.location.search);
  const fromHash = hashParams.get("saveLocalSettings") === "1";
  const params = fromHash ? hashParams : queryParams;
  if (params.get("saveLocalSettings") !== "1") return;

  const nextSettings = { ...settings };
  const allowedKeys = [
    "locationLabel",
    "themeMode",
    "refreshMinutes",
    "mobilityRadiusMiles",
    "fallbackLat",
    "fallbackLon",
    "wmataKey",
    "photoUrl",
    "mapCenter",
    "destinations"
  ];

  allowedKeys.forEach((key) => {
    if (params.has(key)) nextSettings[key] = params.get(key).trim();
  });

  saveSettings(nextSettings);
  params.delete("saveLocalSettings");
  allowedKeys.forEach((key) => params.delete(key));

  const cleanQuery = queryParams.toString();
  const cleanHash = fromHash ? hashParams.toString() : window.location.hash.replace(/^#/, "");
  const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}${cleanHash ? `#${cleanHash}` : ""}`;
  window.history.replaceState(null, "", cleanUrl);
}

function setText(id, text) {
  const element = $(id);
  if (element) element.textContent = text;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

/* Apple SF-Symbol-inspired icons (rounded, hairline strokes) */
function iconSvg(name) {
  const icons = {
    bike: '<svg viewBox="0 0 24 24"><circle cx="6" cy="17.5" r="3"/><circle cx="18" cy="17.5" r="3"/><path d="m9.5 17.5 3-7h3l3 7M12.5 10.5l-2.5 7M11 7h3M14.5 7l1 3"/></svg>',
    calendar: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3.5v3M16 3.5v3"/></svg>',
    car: '<svg viewBox="0 0 24 24"><path d="M5 14.5h14a1 1 0 0 0 1-1l-1.4-3.7a3 3 0 0 0-2.8-1.9H8.2a3 3 0 0 0-2.8 1.9L4 13.5a1 1 0 0 0 1 1Z"/><rect x="3.5" y="14.5" width="17" height="4" rx="1.5"/><circle cx="8" cy="17.5" r="1.2"/><circle cx="16" cy="17.5" r="1.2"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/></svg>',
    coffee: '<svg viewBox="0 0 24 24"><path d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8ZM16 10h2.5a2.5 2.5 0 0 1 0 5H16M9 4v2M12 3v3"/></svg>',
    food: '<svg viewBox="0 0 24 24"><path d="M7 3v9M5 3v6a2 2 0 0 0 4 0V3M7 12v9M16 3c-1.6 0-3 2-3 4.5S14.4 12 16 12s3-2 3-4.5S17.6 3 16 3ZM16 12v9"/></svg>',
    drink: '<svg viewBox="0 0 24 24"><path d="M6 4h12l-1.4 9a4 4 0 0 1-4 3.5h-1.2a4 4 0 0 1-4-3.5L6 4ZM9.5 20.5h5M12 16.5v4"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="m3.5 11 8.5-7 8.5 7M5.5 10v9.5h13V10M10 19.5v-5h4v5"/></svg>',
    map: '<svg viewBox="0 0 24 24"><path d="m9 18-5 2V6l5-2 6 2 5-2v14l-5 2-6-2ZM9 4v14M15 6v14"/></svg>',
    pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12.2A7 7 0 0 0 5 8.8C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    sandwich: '<svg viewBox="0 0 24 24"><path d="m4 12 8-6 8 6v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5ZM4 12h16M8 15h2M13 15h3"/></svg>',
    scooter: '<svg viewBox="0 0 24 24"><path d="M7 17.5h7.5a3.5 3.5 0 0 0 3.5-3.5V4M12 7h6.5M5.5 17.5l4.5-9h3"/><circle cx="5.5" cy="17.5" r="2.5"/><circle cx="18.5" cy="17.5" r="2.5"/></svg>',
    train: '<svg viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="14.5" rx="3.5"/><path d="M5 10.5h14M9 21l2.5-3M15 21l-2.5-3"/><circle cx="9" cy="14" r="0.9" fill="currentColor"/><circle cx="15" cy="14" r="0.9" fill="currentColor"/></svg>',
    grocery: '<svg viewBox="0 0 24 24"><path d="M3 4h2.5l2 11.5a2 2 0 0 0 2 1.5h7.5a2 2 0 0 0 2-1.5L21 8H7"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>',
    locate: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><circle cx="12" cy="12" r="9"/><path d="M12 1.5v3M12 19.5v3M22.5 12h-3M4.5 12h-3"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 14.6a1.5 1.5 0 0 0 .3 1.6l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.5 1.5 0 0 0-1.6-.3 1.5 1.5 0 0 0-.9 1.4V20a2 2 0 1 1-4 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.6.3l-.1.1A2 2 0 1 1 4.9 16l.1-.1a1.5 1.5 0 0 0 .3-1.6 1.5 1.5 0 0 0-1.4-.9H4a2 2 0 1 1 0-4h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.6L4.9 6.7A2 2 0 1 1 7.7 4l.1.1a1.5 1.5 0 0 0 1.6.3h.1a1.5 1.5 0 0 0 .9-1.4V3a2 2 0 1 1 4 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.6-.3l.1-.1A2 2 0 1 1 19.7 7l-.1.1a1.5 1.5 0 0 0-.3 1.6v.1a1.5 1.5 0 0 0 1.4.9H21a2 2 0 1 1 0 4h-.1a1.5 1.5 0 0 0-1.4.9Z"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M20.5 14.5A8 8 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.5 4.5l2.1 2.1M17.4 17.4l2.1 2.1M4.5 19.5l2.1-2.1M17.4 6.6l2.1-2.1"/></svg>',
    auto: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12a9 9 0 0 0 9 9V3a9 9 0 0 0-9 9Z" fill="currentColor"/></svg>',
    refresh: '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5"/></svg>'
  };
  return icons[name] || icons.pin;
}

function hydrateStaticIcons() {
  document.querySelectorAll(".section-icon[data-icon]").forEach((element) => {
    element.innerHTML = iconSvg(element.dataset.icon);
  });
}

function automaticHeroPhotoUrl(sceneUrl = DEFAULT_PHOTO_URL) {
  return (settings.photoUrl || sceneUrl || DEFAULT_PHOTO_URL).trim();
}

function setHeroPhoto(url) {
  const img = $("heroPhoto");
  if (!img) return;
  if (img.getAttribute("src") !== url) img.setAttribute("src", url);
}

function isHeroPhotoCycling() {
  return heroPhotoCycleUntil > Date.now();
}

function clearHeroPhotoCycle() {
  if (heroPhotoCycleTimer) clearTimeout(heroPhotoCycleTimer);
  heroPhotoCycleTimer = null;
  heroPhotoCycleUntil = 0;
}

function scheduleHeroPhotoRevert() {
  if (heroPhotoCycleTimer) clearTimeout(heroPhotoCycleTimer);
  const delay = Math.max(1000, heroPhotoCycleUntil - Date.now());
  heroPhotoCycleTimer = setTimeout(() => {
    clearHeroPhotoCycle();
    updateHeroScene(new Date());
  }, delay);
}

function applyHeroPhoto(sceneUrl = DEFAULT_PHOTO_URL) {
  lastAutoHeroPhotoUrl = automaticHeroPhotoUrl(sceneUrl);
  if (isHeroPhotoCycling()) return;
  setHeroPhoto(lastAutoHeroPhotoUrl);
}

function cycleHeroPhoto() {
  const img = $("heroPhoto");
  if (!img || !HERO_PHOTO_SEQUENCE.length) return;

  const currentUrl = img.getAttribute("src") || lastAutoHeroPhotoUrl;
  const currentIndex = HERO_PHOTO_SEQUENCE.indexOf(currentUrl);
  const autoIndex = HERO_PHOTO_SEQUENCE.indexOf(lastAutoHeroPhotoUrl);
  const baseIndex = currentIndex >= 0 ? currentIndex : autoIndex >= 0 ? autoIndex : heroPhotoCycleIndex;

  heroPhotoCycleIndex = (baseIndex + 1 + HERO_PHOTO_SEQUENCE.length) % HERO_PHOTO_SEQUENCE.length;
  heroPhotoCycleUntil = Date.now() + HERO_PHOTO_CYCLE_MS;
  setHeroPhoto(HERO_PHOTO_SEQUENCE[heroPhotoCycleIndex]);
  preloadScenePhotos(HERO_PHOTO_SEQUENCE[(heroPhotoCycleIndex + 1) % HERO_PHOTO_SEQUENCE.length]);
  scheduleHeroPhotoRevert();
}

function wireHeroPhotoCycle() {
  const frame = document.querySelector(".hero-photo");
  if (!frame) return;

  frame.setAttribute("role", "button");
  frame.setAttribute("tabindex", "0");
  frame.setAttribute("aria-label", "Cycle scene photo");
  frame.title = "Cycle scene photo";
  frame.addEventListener("click", cycleHeroPhoto);
  frame.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    cycleHeroPhoto();
  });
}

function preloadScenePhotos(url = DEFAULT_PHOTO_URL) {
  const img = new Image();
  img.src = url;
}

function formatTimeWithSeconds(date) {
  return new Intl.DateTimeFormat([], {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).format(date);
}

function formatTime(date) {
  return new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).format(date);
}

function formatDate(date) {
  return new Intl.DateTimeFormat([], {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(date);
}

function round(value) {
  return Number.isFinite(value) ? Math.round(value) : "--";
}

function miles(meters) {
  return meters / 1609.344;
}

function formatMiles(value) {
  return `${value.toFixed(value < 1 ? 2 : 1)} mi`;
}

function formatDuration(seconds) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  return formatMinutes(minutes);
}

function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`;
}

function formatRainTime(time) {
  const target = new Date(time);
  const diffMs = target.getTime() - Date.now();
  if (!Number.isFinite(diffMs) || diffMs < 0) return "now";
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 90) return `in ${Math.max(1, minutes)} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `in ${hours} hr`;
  const days = Math.floor(hours / 24);
  return `in ${days} day${days === 1 ? "" : "s"} at ${formatTime(target)}`;
}

function distanceMeters(a, b) {
  const radius = 6371000;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function weatherInfo(code) {
  return WEATHER_CODES[code] || ["Conditions", "cloudy"];
}

function keepWeatherCardOnRefreshFailure() {
  if (restoreCachedWeather()) return;

  const currentTemp = $("currentTemp")?.textContent.trim();
  const summary = $("weatherSummary");
  if (summary && (!currentTemp || currentTemp === "--")) {
    summary.textContent = "Weather";
  }
}

function weatherGlyphVisual(visual, time, daily = lastDailyData) {
  if (visual === "icy") return "rainy";
  if (visual !== "clear") return visual;
  return solarTimeBucket(daily, new Date(time)) === "night" ? "clear-night" : visual;
}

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
  })).filter(({ sunrise, sunset }) => (
    sunset &&
    !Number.isNaN(sunrise.getTime()) &&
    !Number.isNaN(sunset.getTime())
  ));

  if (!candidates.length) {
    return fallbackTimeBucket(now);
  }

  const candidate = candidates.find(({ sunset }) => (
    now < addMinutes(sunset, SUNSET_AFTER_MINUTES)
  )) || candidates[candidates.length - 1];
  const { sunrise, sunset } = candidate;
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

  return {
    timeBucket,
    photoKey,
    photoUrl: SCENE_PHOTOS[photoKey] || DEFAULT_PHOTO_URL
  };
}

function updateHeroScene(now = new Date()) {
  const scene = selectScenePhoto(lastWeatherVisual, lastDailyData, now, lastSceneContext);
  applyHeroPhoto(scene.photoUrl);

  const skyScene = $("skyScene");
  const skyVisual = lastWeatherVisual === "icy" ? "rainy" : lastWeatherVisual;
  if (skyScene) skyScene.className = `sky-scene ${scene.timeBucket} ${skyVisual}`;
}

function applyTheme(theme) {
  activeTheme = theme === "light" ? "light" : "dark";
  document.body.dataset.theme = activeTheme;
  document.documentElement.style.colorScheme = activeTheme;
  setMapStyle();
  updateThemeButton();
}

function updateThemeButton() {
  const button = $("themeButton");
  if (!button) return;
  const mode = settings.themeMode || "auto";
  const iconName = mode === "light" ? "sun" : mode === "dark" ? "moon" : "auto";
  const icon = button.querySelector(".section-icon");
  if (icon) icon.innerHTML = iconSvg(iconName);
  button.setAttribute("aria-label", `Theme: ${mode}`);
  button.title = `Theme: ${mode}`;
}

function cycleTheme() {
  const order = ["auto", "light", "dark"];
  const current = settings.themeMode || "auto";
  const next = order[(order.indexOf(current) + 1) % order.length];
  saveSettings({ ...settings, themeMode: next });
  if (next === "light" || next === "dark") {
    clearThemeTransitionTimer();
    applyTheme(next);
  } else {
    applyThemeFromSun(lastDailyData);
  }
  updateThemeButton();
}

function fallbackThemeForTime(now = new Date()) {
  const hour = now.getHours();
  return hour >= 7 && hour < 19 ? "light" : "dark";
}

function sunThemeEvents(daily) {
  const events = [];
  (daily?.sunrise || []).forEach((sunriseValue, index) => {
    const sunrise = new Date(sunriseValue);
    if (!Number.isNaN(sunrise.getTime())) events.push({ at: sunrise, theme: "light" });

    const sunsetValue = daily?.sunset?.[index];
    const sunset = sunsetValue ? new Date(sunsetValue) : null;
    if (sunset && !Number.isNaN(sunset.getTime())) events.push({ at: sunset, theme: "dark" });
  });
  return events.sort((a, b) => a.at - b.at);
}

function themeForSun(daily, now = new Date()) {
  const events = sunThemeEvents(daily);
  if (!events.length) return fallbackThemeForTime(now);

  let latest = null;
  for (const event of events) {
    if (event.at > now) break;
    latest = event;
  }

  if (latest) return latest.theme;
  return events[0]?.theme === "light" ? "dark" : fallbackThemeForTime(now);
}

function nextSunThemeEvent(daily, now = new Date()) {
  return sunThemeEvents(daily).find((event) => event.at > now) || null;
}

function clearThemeTransitionTimer() {
  if (themeTransitionTimer) clearTimeout(themeTransitionTimer);
  themeTransitionTimer = null;
}

function scheduleSunThemeTransition(daily = lastDailyData) {
  clearThemeTransitionTimer();
  if (settings.themeMode === "light" || settings.themeMode === "dark") return;

  const nextEvent = nextSunThemeEvent(daily);
  if (!nextEvent) return;

  const delay = Math.max(1000, nextEvent.at.getTime() - Date.now() + 1000);
  themeTransitionTimer = setTimeout(() => {
    if (settings.themeMode !== "light" && settings.themeMode !== "dark") {
      applyTheme(nextEvent.theme);
      updateHeroScene(new Date());
      scheduleSunThemeTransition(lastDailyData);
    }
  }, Math.min(delay, 2147483647));
}

function applyThemeFromSun(daily, now = new Date()) {
  if (settings.themeMode === "light" || settings.themeMode === "dark") {
    clearThemeTransitionTimer();
    applyTheme(settings.themeMode);
    return;
  }

  applyTheme(themeForSun(daily, now));
  scheduleSunThemeTransition(daily);
}

function updateClock() {
  const now = new Date();
  let hour = now.getHours() % 12;
  if (hour === 0) hour = 12;
  const min = String(now.getMinutes()).padStart(2, "0");
  const sec = String(now.getSeconds()).padStart(2, "0");

  const clockEl = $("clock");
  if (clockEl) {
    clockEl.textContent = `${hour}:${min}:${sec}`;
  }

  setText("dateLine", formatDate(now));
  updateTrashReminder(now);
  updateHeroScene(now);
}

/* Trash reminder: visible Wednesdays (trash day tomorrow on Thursday). */
function updateTrashReminder(now) {
  const pill = $("trashPill");
  if (!pill) return;
  pill.hidden = now.getDay() !== 3;
}

/* Network status pill ------------------------------------------------ */
function updateNetworkStatus() {
  const pill = $("networkPill");
  const dot = $("networkDot");
  const label = $("networkLabel");
  if (!pill || !dot || !label) return;

  if (!navigator.onLine) {
    dot.className = "pill-dot offline";
    label.textContent = "Offline";
    pill.hidden = false;
  } else {
    pill.hidden = true;
  }
}

function showNotice(message) {
  const notice = $("locationNotice");
  if (!notice) return;
  notice.textContent = message;
  notice.hidden = false;
}

function hideNotice() {
  const notice = $("locationNotice");
  if (notice) notice.hidden = true;
}

function setEmpty(containerId, message) {
  const container = $(containerId);
  if (container) container.innerHTML = `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function setLocationRequiredState() {
  setText("weatherSummary", "Location required");
  setEmpty("driveList", "Location required for drive estimates.");
  setEmpty("mobilityList", "Location required for nearby bikes and scooters.");
  setEmpty("restaurantList", "Location required for open restaurants.");
}

function dataRow(title, meta, value, leadingHtml = "") {
  return `
    <div class="data-row">
      ${leadingHtml}
      <span>
        <strong>${escapeHtml(title)}</strong>
        <span class="meta">${escapeHtml(meta)}</span>
      </span>
      <span class="primary-value">${escapeHtml(value)}</span>
    </div>
  `;
}

function createDataButton(title, meta, value, iconName, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "data-row";
  button.innerHTML = `
    <span class="row-icon" aria-hidden="true">${iconSvg(iconName)}</span>
    <span>
      <strong>${escapeHtml(title)}</strong>
      <span class="meta">${escapeHtml(meta)}</span>
    </span>
    <span class="primary-value">${escapeHtml(value)}</span>
  `;
  button.addEventListener("click", onClick);
  return button;
}

function metroLineCircle(code) {
  const safe = ["RD", "OR", "YL", "GR", "BL", "SV"].includes(code) ? code : "NA";
  return `<span class="line-circle line-${safe}" aria-label="${METRO_LINE_NAMES[safe] || "Line"}">${escapeHtml(safe === "NA" ? "—" : safe)}</span>`;
}

function safeMetroLineCode(code) {
  const upper = String(code || "").toUpperCase();
  return ["RD", "OR", "YL", "GR", "BL", "SV"].includes(upper) ? upper : "NA";
}

function wmataApiUrl(path, params = {}) {
  const url = new URL(path.replace(/^\//, ""), "https://api.wmata.com/");
  Object.entries(params).forEach(([key, value]) => {
    if (value != null && value !== "") url.searchParams.set(key, value);
  });
  url.searchParams.set("api_key", String(settings.wmataKey || "").trim() || WMATA_GUEST_API_KEY);
  return url.toString();
}

async function fetchWmataJson(path, params = {}) {
  const response = await fetch(wmataApiUrl(path, params), { cache: "no-store" });
  if (!response.ok) throw new Error(`WMATA ${response.status}`);
  return response.json();
}

/* Static map panel --------------------------------------------------- */
function initMap() {
  map = null;
  layers = {};
  setMapStyle();
}

function setMapInverted(inverted) {
  const panel = $("map");
  if (!panel) return;
  panel.dataset.mapInverted = inverted ? "true" : "false";
  panel.setAttribute("aria-pressed", inverted ? "true" : "false");
  try {
    localStorage.setItem(MAP_INVERSION_KEY, JSON.stringify(Boolean(inverted)));
  } catch {
    /* Storage may be unavailable in kiosk privacy modes. */
  }
}

function toggleMapInversion() {
  const panel = $("map");
  if (!panel) return;
  setMapInverted(panel.dataset.mapInverted !== "true");
}

function wireMapInversion() {
  const panel = $("map");
  if (!panel) return;
  let inverted = false;
  try {
    inverted = JSON.parse(localStorage.getItem(MAP_INVERSION_KEY)) === true;
  } catch {
    inverted = false;
  }
  setMapInverted(inverted);
  panel.addEventListener("click", toggleMapInversion);
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleMapInversion();
  });
}

// The bundled map's center is a device-only setting ("lat,lon"), never committed.
function mapTrafficCenter() {
  const text = String(settings.mapCenter || "").trim();
  if (!text) return null;
  const [lat, lon] = text.split(",").map((part) => Number(part.trim()));
  return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
}

function mapTrafficBounds() {
  const center = mapTrafficCenter();
  if (!center) throw new Error("Map center is not configured on this display.");
  return {
    south: center.lat - 0.0032,
    north: center.lat + 0.0032,
    west: center.lon - 0.0105,
    east: center.lon + 0.0105
  };
}

function mapCenterTrafficTile() {
  const center = mapTrafficCenter();
  if (!center) throw new Error("Map center is not configured on this display.");
  return mapTrafficTile(center.lat, center.lon, MAP_TRAFFIC_TILE_ZOOM);
}

function mapTrafficTile(lat, lon, zoom) {
  const scale = 2 ** zoom;
  const xFloat = ((lon + 180) / 360) * scale;
  const latitudeRadians = lat * Math.PI / 180;
  const yFloat = (1 - Math.asinh(Math.tan(latitudeRadians)) / Math.PI) / 2 * scale;
  const x = Math.floor(xFloat);
  const y = Math.floor(yFloat);
  let quadKey = "";
  for (let level = zoom; level > 0; level -= 1) {
    let digit = 0;
    const mask = 1 << (level - 1);
    if ((x & mask) !== 0) digit += 1;
    if ((y & mask) !== 0) digit += 2;
    quadKey += digit;
  }

  const world = 20037508.342789244;
  const tileSize = (world * 2) / scale;
  const minX = -world + x * tileSize;
  const maxX = minX + tileSize;
  const maxY = world - y * tileSize;
  const minY = maxY - tileSize;
  return {
    x,
    y,
    quadKey,
    bbox: [minX, minY, maxX, maxY].join(","),
    pixelX: (xFloat - x) * 256,
    pixelY: (yFloat - y) * 256
  };
}

function loadCachedMapTraffic() {
  try {
    const value = JSON.parse(localStorage.getItem(MAP_TRAFFIC_CACHE_KEY));
    if (!value || Date.now() - Number(value.sampledAt) > 12 * 60 * 60 * 1000) return null;
    if (!Number.isFinite(value.count) || !Number.isFinite(value.speedFactor)) return null;
    return value;
  } catch {
    return null;
  }
}

function saveCachedMapTraffic(value) {
  try {
    localStorage.setItem(MAP_TRAFFIC_CACHE_KEY, JSON.stringify(value));
  } catch {
    /* Storage may be unavailable in kiosk privacy modes. */
  }
}

async function getVdotTrafficLayerConfig() {
  if (trafficLayerConfig) return trafficLayerConfig;
  const response = await fetch(VDOT_TRAFFIC_LAYER_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`VDOT traffic layer ${response.status}`);
  const payload = await response.json();
  const layer = payload?.data?.find((candidate) => candidate.identifier === "trfc");
  if (!layer?.data_path || !layer?.parameters) throw new Error("VDOT traffic layer unavailable");
  trafficLayerConfig = {
    dataPath: layer.data_path,
    parameters: String(layer.parameters).trim().replace(/^\?/, "")
  };
  return trafficLayerConfig;
}

async function getVdotTrafficToken() {
  if (trafficToken && trafficToken.expiresAt - Date.now() > 5 * 60 * 1000) return trafficToken.value;
  const response = await fetch(VDOT_TRAFFIC_TOKEN_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`VDOT traffic token ${response.status}`);
  const payload = await response.json();
  const value = payload?.response?.token;
  const expiresAt = Date.parse(payload?.response?.expiry || "");
  if (!value) throw new Error("VDOT traffic token unavailable");
  trafficToken = { value, expiresAt: Number.isFinite(expiresAt) ? expiresAt : Date.now() + 30 * 60 * 1000 };
  return value;
}

async function trafficTileUrl(tile = mapCenterTrafficTile()) {
  const [config, token] = await Promise.all([getVdotTrafficLayerConfig(), getVdotTrafficToken()]);
  const url = new URL(tile.quadKey, config.dataPath);
  const parameters = new URLSearchParams(config.parameters);
  parameters.set("FORMAT", "image/png");
  parameters.set("BBOX", tile.bbox);
  parameters.set("WIDTH", "256");
  parameters.set("HEIGHT", "256");
  parameters.set("FRCLevel", "1,2,3");
  parameters.set("ACCESSTOKEN", token);
  url.search = parameters.toString();
  return url.toString();
}

async function trafficTilePixels(tile = mapCenterTrafficTile()) {
  const response = await fetch(await trafficTileUrl(tile), { cache: "no-store" });
  if (!response.ok) throw new Error(`VDOT traffic tile ${response.status}`);
  const blob = await response.blob();
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Traffic canvas unavailable");

  if ("createImageBitmap" in window) {
    const bitmap = await createImageBitmap(blob);
    context.drawImage(bitmap, 0, 0, 256, 256);
    bitmap.close?.();
  } else {
    const objectUrl = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      context.drawImage(image, 0, 0, 256, 256);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }
  return context.getImageData(0, 0, 256, 256).data;
}

function trafficPixelKind(red, green, blue, alpha) {
  if (alpha < 80) return null;
  if (red > 150 && red > green * 1.24 && red > blue * 1.24) return "red";
  if (red > 155 && green > 85 && green < 220 && blue < 125) return "amber";
  if (green > 80 && green > red * 1.12 && green > blue * 1.12) return "green";
  return null;
}

function trafficDemandScore(date = new Date()) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const weekday = date.getDay() >= 1 && date.getDay() <= 5;
  if (weekday) {
    if ((hour >= 6.5 && hour < 9.5) || (hour >= 15.5 && hour < 19)) return 0.98;
    if (hour >= 9.5 && hour < 15.5) return 0.68;
    if ((hour >= 5 && hour < 6.5) || (hour >= 19 && hour < 22)) return 0.5;
    return 0.2;
  }
  if (hour >= 10 && hour < 20) return 0.58;
  if ((hour >= 7 && hour < 10) || (hour >= 20 && hour < 23)) return 0.38;
  return 0.16;
}

function trafficDemandCount(date = new Date()) {
  return Math.max(10, Math.min(MAP_TRAFFIC_MAX_CARS, Math.round(10 + trafficDemandScore(date) * 18)));
}

function analyzeTrafficPixels(pixels) {
  let trafficPixels = 0;
  let congestionWeight = 0;
  for (let offset = 0; offset < pixels.length; offset += 4) {
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    const alpha = pixels[offset + 3];
    const kind = trafficPixelKind(red, green, blue, alpha);
    if (!kind) continue;
    trafficPixels += 1;
    if (kind === "red") congestionWeight += 1;
    else if (kind === "amber") congestionWeight += 0.55;
    else congestionWeight += 0.06;
  }
  if (trafficPixels < 40) throw new Error("No traffic speeds in tile");

  const congestion = congestionWeight / trafficPixels;
  const level = congestion < 0.18 ? "light" : congestion < 0.42 ? "moderate" : "heavy";
  return {
    count: trafficDemandCount(),
    density: Number(trafficDemandScore().toFixed(2)),
    speedFactor: Math.max(0.9, Math.min(2.4, 0.82 + congestion * 1.8)),
    level,
    congestion: Number(congestion.toFixed(3)),
    sampledAt: Date.now()
  };
}

function mapPointTrafficTile(x, y) {
  const bounds = mapTrafficBounds();
  const longitude = bounds.west + (x / 2400) * (bounds.east - bounds.west);
  const latitude = bounds.north - (y / 800) * (bounds.north - bounds.south);
  return mapTrafficTile(latitude, longitude, MAP_TRAFFIC_TILE_ZOOM);
}

function trafficCountsNearPixel(pixels, centerX, centerY, radius = 8) {
  const counts = { red: 0, amber: 0, green: 0 };
  const minX = Math.max(0, Math.floor(centerX - radius));
  const maxX = Math.min(255, Math.ceil(centerX + radius));
  const minY = Math.max(0, Math.floor(centerY - radius));
  const maxY = Math.min(255, Math.ceil(centerY + radius));
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const offset = (y * 256 + x) * 4;
      const kind = trafficPixelKind(pixels[offset], pixels[offset + 1], pixels[offset + 2], pixels[offset + 3]);
      if (kind) counts[kind] += 1;
    }
  }
  return counts;
}

async function currentTrafficRouteStates() {
  const svg = $("mapTrafficLayer")?.querySelector("svg");
  if (!svg) return { yellowRoutes: [], redRoutes: [] };
  const routeSamples = [];
  const tiles = new Map();
  const paths = [...svg.querySelectorAll('path[id^="car-route-"]')];
  paths.forEach((path) => {
    const route = Number(path.id.replace("car-route-", ""));
    const length = path.getTotalLength();
    const samples = [];
    for (let index = 1; index < 30; index += 1) {
      const point = path.getPointAtLength(length * index / 30);
      if (point.x < 0 || point.x > 2400 || point.y < 0 || point.y > 800) continue;
      const tile = mapPointTrafficTile(point.x, point.y);
      const key = `${tile.x}:${tile.y}`;
      tiles.set(key, tile);
      samples.push({ key, pixelX: tile.pixelX, pixelY: tile.pixelY });
    }
    routeSamples.push({ route, samples });
  });

  const tilePixels = new Map(await Promise.all([...tiles.entries()].map(async ([key, tile]) => [key, await trafficTilePixels(tile)])));
  const redRoutes = [];
  const yellowRoutes = [];
  const routeStates = {};
  routeSamples.forEach(({ route, samples }) => {
    const total = { red: 0, amber: 0, green: 0 };
    samples.forEach((sample) => {
      const counts = trafficCountsNearPixel(tilePixels.get(sample.key), sample.pixelX, sample.pixelY);
      total.red += counts.red;
      total.amber += counts.amber;
      total.green += counts.green;
    });
    const colored = total.red + total.amber + total.green;
    let color = "blue";
    if (total.red >= 6 && colored > 0 && total.red / colored >= 0.12) {
      color = "red";
      redRoutes.push(route);
    } else if (total.amber >= 6 && colored > 0 && total.amber / colored >= 0.12) {
      color = "yellow";
      yellowRoutes.push(route);
    }
    const congestion = colored
      ? (total.red + total.amber * 0.55 + total.green * 0.06) / colored
      : 0.06;
    routeStates[route] = {
      color,
      congestion: Number(congestion.toFixed(3)),
      speedFactor: color === "red" ? 2.5 : color === "yellow" ? 1.55 : 1
    };
  });
  return { yellowRoutes, redRoutes, routeStates };
}

function stabilizeTrafficRouteStates(routeStates = {}) {
  const stabilized = {};
  Object.entries(routeStates).forEach(([route, next]) => {
    const previous = mapTrafficRouteHistory.get(route);
    if (!previous) {
      mapTrafficRouteHistory.set(route, { stable: next.color, candidate: next.color, samples: 1 });
      stabilized[route] = next;
      return;
    }
    if (next.color === previous.stable) {
      previous.candidate = next.color;
      previous.samples = 0;
    } else if (next.color === previous.candidate) {
      previous.samples += 1;
      if (previous.samples >= 2) {
        previous.stable = next.color;
        previous.samples = 0;
      }
    } else {
      previous.candidate = next.color;
      previous.samples = 1;
    }
    const stableColor = previous.stable;
    stabilized[route] = {
      ...next,
      color: stableColor,
      speedFactor: stableColor === "red" ? 2.5 : stableColor === "yellow" ? 1.55 : 1
    };
  });
  return stabilized;
}

function applyMapRouteStates(routeStates = {}) {
  mapTrafficRouteSpeeds = new Map();
  $("mapTrafficLayer")?.querySelectorAll(".map-car").forEach((car) => {
    const route = Number(car.dataset.route);
    const state = routeStates[route] || { color: "blue", speedFactor: 1 };
    const color = state.color === "red" ? "#FF2D2D" : state.color === "yellow" ? "#FFD60A" : "#0A84FF";
    car.querySelectorAll("[fill]").forEach((shape) => {
      shape.style.transition = "fill 600ms ease";
      shape.setAttribute("fill", color);
    });
    car.setAttribute("filter", `url(#car-shadow-${state.color})`);
    car.dataset.trafficColor = state.color;
    mapTrafficRouteSpeeds.set(route, Number(state.speedFactor) || 1);
  });
}

function applyMapRouteColors(redRoutes = [], yellowRoutes = []) {
  const states = {};
  $("mapTrafficLayer")?.querySelectorAll(".map-car").forEach((car) => {
    const route = Number(car.dataset.route);
    states[route] = {
      color: redRoutes.map(Number).includes(route) ? "red" : yellowRoutes.map(Number).includes(route) ? "yellow" : "blue",
      speedFactor: redRoutes.map(Number).includes(route) ? 2.5 : yellowRoutes.map(Number).includes(route) ? 1.55 : 1
    };
  });
  applyMapRouteStates(states);
}

function applyMapTrafficState(state, source) {
  const panel = $("map");
  const host = $("mapTrafficLayer");
  if (!panel || !host) return;
  const count = Math.max(1, Math.round(Number(state.count) || 13));
  const speedFactor = Math.max(0.5, Number(state.speedFactor) || 1);
  const cars = [...host.querySelectorAll(".map-car")];
  mapTrafficTargetCount = Math.min(count, cars.length || count);
  mapTrafficSpeedFactor = speedFactor;
  cars.forEach((car, index) => {
    const rank = Number(car.dataset.trafficRank) || index + 1;
    car.dataset.wantsActive = rank <= mapTrafficTargetCount ? "true" : "false";
    if (!mapTrafficAnimationStates.length) car.style.display = rank <= mapTrafficTargetCount ? "" : "none";
  });
  mapTrafficAnimationStates.forEach((carState) => {
    carState.wantsActive = carState.rank <= mapTrafficTargetCount;
  });
  if (source === "cached" && state.routeStates) {
    Object.entries(state.routeStates).forEach(([route, value]) => {
      mapTrafficRouteHistory.set(route, { stable: value.color, candidate: value.color, samples: 0 });
    });
  }
  if (state.routeStates) applyMapRouteStates(state.routeStates);
  else applyMapRouteColors(state.redRoutes || [], state.yellowRoutes || []);
  const level = String(state.level || "updating");
  panel.dataset.trafficSource = source;
  panel.dataset.trafficLevel = level;
  panel.dataset.trafficDensity = String(state.density ?? trafficDemandScore().toFixed(2));
  const activeCount = mapTrafficAnimationStates.length
    ? mapTrafficAnimationStates.filter((carState) => carState.active).length
    : Math.min(count, cars.length || count);
  panel.dataset.trafficCars = String(activeCount);
  panel.setAttribute("aria-label", `Neighborhood map with ${level} live traffic; activate to invert black and white`);
}

function buildMapIntersectionControls(carStates) {
  const routes = new Map();
  carStates.forEach((state) => {
    if (!routes.has(state.route)) routes.set(state.route, state);
  });
  const sampledRoutes = [...routes.values()].map((state) => {
    const step = 22;
    const samples = [];
    for (let distance = 0; distance <= state.length; distance += step) {
      const point = state.path.getPointAtLength(Math.min(distance, state.length));
      const neighbor = state.path.getPointAtLength(Math.min(distance + 6, state.length));
      samples.push({
        distance,
        x: point.x,
        y: point.y,
        angle: Math.atan2(neighbor.y - point.y, neighbor.x - point.x)
      });
    }
    return { state, samples };
  });
  const controls = [];
  for (let first = 0; first < sampledRoutes.length; first += 1) {
    for (let second = first + 1; second < sampledRoutes.length; second += 1) {
      const a = sampledRoutes[first];
      const b = sampledRoutes[second];
      const matches = [];
      a.samples.forEach((sampleA) => {
        b.samples.forEach((sampleB) => {
          const rawAngleDifference = Math.abs(sampleA.angle - sampleB.angle) % Math.PI;
          const crossingAngle = Math.min(rawAngleDifference, Math.PI - rawAngleDifference);
          if (Math.hypot(sampleA.x - sampleB.x, sampleA.y - sampleB.y) <= 18 && crossingAngle >= Math.PI / 12) {
            matches.push({
              aDistance: sampleA.distance,
              bDistance: sampleB.distance,
              x: (sampleA.x + sampleB.x) / 2,
              y: (sampleA.y + sampleB.y) / 2
            });
          }
        });
      });
      matches.sort((left, right) => left.aDistance - right.aDistance);
      const clustered = [];
      matches.forEach((match) => {
        if (clustered.some((existing) => Math.hypot(match.x - existing.x, match.y - existing.y) < 90)) return;
        clustered.push(match);
      });
      clustered.slice(0, 2).forEach((match) => {
        controls.push({
          id: controls.length,
          aRoute: a.state.route,
          bRoute: b.state.route,
          aDistance: Math.min(match.aDistance, a.state.length),
          bDistance: Math.min(match.bDistance, b.state.length),
          aPriority: a.state.roadPriority,
          bPriority: b.state.roadPriority,
          x: match.x,
          y: match.y
        });
      });
    }
  }
  return controls;
}

function startMapCarAnimation() {
  const host = $("mapTrafficLayer");
  if (!host) return;
  cancelAnimationFrame(mapTrafficAnimationFrame);
  clearTimeout(mapTrafficAnimationTimer);
  const svg = host.querySelector("svg");
  if (!svg) return;
  mapTrafficAnimationStates = [...svg.querySelectorAll(".map-car")].map((car, index) => {
    const route = Number(car.dataset.route);
    const path = svg.querySelector(`#car-route-${route}`);
    const length = path?.getTotalLength() || 1;
    const rank = Number(car.dataset.trafficRank) || index + 1;
    const active = rank <= mapTrafficTargetCount;
    car.style.display = active ? "" : "none";
    car.style.visibility = "visible";
    return {
      car,
      path,
      length,
      route,
      rank,
      roadPriority: Number(car.dataset.roadPriority) || 8,
      laneOffset: Number(car.dataset.laneOffset) || 0,
      baseDuration: Number(car.dataset.baseDuration) || 18,
      distance: (Number(car.dataset.phase) || 0) * length,
      active,
      wantsActive: active
    };
  }).filter((state) => state.path);
  const intersectionConflicts = buildMapIntersectionControls(mapTrafficAnimationStates);
  mapTrafficIntersections = intersectionConflicts
    .filter((control) => control.x >= 0 && control.x <= 2400 && control.y >= 0 && control.y <= 800)
    .sort((left, right) =>
      (left.aPriority + left.bPriority) - (right.aPriority + right.bPriority)
      || Math.hypot(left.x - 1200, left.y - 400) - Math.hypot(right.x - 1200, right.y - 400))
    .slice(0, 2)
    .map((control, id) => ({ ...control, id }));
  const collisionConflictsByPair = new Map();
  intersectionConflicts.forEach((control) => {
    const key = [control.aRoute, control.bRoute].sort((a, b) => a - b).join(":");
    if (!collisionConflictsByPair.has(key)) collisionConflictsByPair.set(key, []);
    collisionConflictsByPair.get(key).push(control);
  });
  $("map")?.setAttribute("data-intersection-controls", String(mapTrafficIntersections.length));

  const routePoint = (state, distance) => {
    const pathDistance = distance % state.length;
    const point = state.path.getPointAtLength(pathDistance);
    const neighborDistance = Math.min(state.length, pathDistance + 2);
    const neighbor = state.path.getPointAtLength(neighborDistance);
    const dx = neighbor.x - point.x;
    const dy = neighbor.y - point.y;
    const tangentLength = Math.hypot(dx, dy) || 1;
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    return {
      x: point.x - dy / tangentLength * state.laneOffset,
      y: point.y + dx / tangentLength * state.laneOffset,
      rawX: point.x,
      rawY: point.y,
      angle
    };
  };
  const occupiedStarts = [];
  mapTrafficAnimationStates.filter((state) => state.active).forEach((state) => {
    let point = routePoint(state, state.distance);
    for (let attempt = 0; attempt < 32; attempt += 1) {
      if (occupiedStarts.every((other) => Math.hypot(point.x - other.x, point.y - other.y) >= MAP_CAR_RESERVATION_DISTANCE)) break;
      state.distance = (state.distance + state.length * 0.137) % state.length;
      point = routePoint(state, state.distance);
    }
    occupiedStarts.push(point);
    state.car.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${point.angle.toFixed(2)})`);
  });
  let previousTime = performance.now();

  const scheduleFrame = () => {
    let completed = false;
    const run = (time) => {
      if (completed) return;
      completed = true;
      cancelAnimationFrame(mapTrafficAnimationFrame);
      clearTimeout(mapTrafficAnimationTimer);
      animate(Number.isFinite(time) ? time : performance.now());
    };
    mapTrafficAnimationFrame = requestAnimationFrame(run);
    mapTrafficAnimationTimer = setTimeout(() => run(performance.now()), MAP_CAR_FRAME_FALLBACK_MS);
  };

  const animate = (time) => {
    const elapsed = Math.min(0.05, Math.max(0, (time - previousTime) / 1000));
    previousTime = time;
    mapTrafficAnimationStates.forEach((state) => {
      if (!state.active && state.wantsActive) {
        const entranceClear = mapTrafficAnimationStates
          .filter((other) => other.active && other.route === state.route)
          .every((other) => {
            const distanceFromStart = other.distance % other.length;
            return distanceFromStart >= MAP_CAR_RESERVATION_DISTANCE;
          });
        if (!entranceClear) return;
        state.distance = 0;
        state.active = true;
        state.car.style.display = "";
      }
    });

    const moving = mapTrafficAnimationStates.filter((state) => state.active);
    const proposals = moving.map((state) => {
      const routeSpeedFactor = mapTrafficRouteSpeeds.get(state.route) || mapTrafficSpeedFactor;
      const speed = state.length / (state.baseDuration * routeSpeedFactor);
      const distance = (state.distance + speed * elapsed) % state.length;
      return { state, distance, point: routePoint(state, distance) };
    });
    const blocked = new Set();
    const controllerPhase = Math.floor(time / 3000);
    $("map")?.setAttribute("data-signal-phase", String(controllerPhase % 6));
    const statesByRoute = new Map();
    moving.forEach((state) => {
      if (!statesByRoute.has(state.route)) statesByRoute.set(state.route, []);
      statesByRoute.get(state.route).push(state);
    });
    mapTrafficIntersections.forEach((control) => {
      const phase = (controllerPhase + control.id) % 3;
      const prioritiesDiffer = Math.abs(control.aPriority - control.bPriority) >= 2;
      const majorRoute = control.aPriority <= control.bPriority ? control.aRoute : control.bRoute;
      const minorRoute = majorRoute === control.aRoute ? control.bRoute : control.aRoute;
      const greenRoute = prioritiesDiffer
        ? (phase === 2 ? minorRoute : majorRoute)
        : (phase % 2 === 0 ? control.aRoute : control.bRoute);
      const stopRoute = greenRoute === control.aRoute ? control.bRoute : control.aRoute;
      const stopDistance = stopRoute === control.aRoute ? control.aDistance : control.bDistance;
      (statesByRoute.get(stopRoute) || []).forEach((state) => {
        const distanceAhead = (stopDistance - state.distance + state.length) % state.length;
        if (distanceAhead > 0 && distanceAhead < 55) blocked.add(state);
      });
    });

    for (let first = 0; first < proposals.length; first += 1) {
      for (let second = first + 1; second < proposals.length; second += 1) {
        const a = proposals[first];
        const b = proposals[second];
        if (a.state.route === b.state.route) {
          const aGap = (b.state.distance - a.state.distance + a.state.length) % a.state.length;
          const bGap = (a.state.distance - b.state.distance + b.state.length) % b.state.length;
          if (aGap > 0 && aGap < MAP_CAR_SAME_ROUTE_DISTANCE) {
            blocked.add(a.state);
            continue;
          }
          if (bGap > 0 && bGap < MAP_CAR_SAME_ROUTE_DISTANCE) {
            blocked.add(b.state);
            continue;
          }
          const aBlocked = blocked.has(a.state);
          const bBlocked = blocked.has(b.state);
          const aPoint = aBlocked ? routePoint(a.state, a.state.distance) : a.point;
          const bPoint = bBlocked ? routePoint(b.state, b.state.distance) : b.point;
          if (Math.hypot(aPoint.x - bPoint.x, aPoint.y - bPoint.y) >= MAP_CAR_RESERVATION_DISTANCE) continue;
          const winner = a.state.rank <= b.state.rank ? a.state : b.state;
          const loser = winner === a.state ? b.state : a.state;
          if (aBlocked && bBlocked) blocked.delete(winner);
          else blocked.add(loser);
          continue;
        }
        const routePair = [a.state.route, b.state.route].sort((left, right) => left - right).join(":");
        const pairConflicts = collisionConflictsByPair.get(routePair) || [];
        const nearSharedConflict = pairConflicts.some((control) => {
          const aConflictDistance = control.aRoute === a.state.route ? control.aDistance : control.bDistance;
          const bConflictDistance = control.aRoute === b.state.route ? control.aDistance : control.bDistance;
          const aDelta = Math.abs(a.state.distance - aConflictDistance);
          const bDelta = Math.abs(b.state.distance - bConflictDistance);
          const aNear = Math.min(aDelta, a.state.length - aDelta) < 130;
          const bNear = Math.min(bDelta, b.state.length - bDelta) < 130;
          return aNear && bNear;
        });
        const aBlocked = blocked.has(a.state);
        const bBlocked = blocked.has(b.state);
        const aPoint = aBlocked ? routePoint(a.state, a.state.distance) : a.point;
        const bPoint = bBlocked ? routePoint(b.state, b.state.distance) : b.point;
        const separation = Math.hypot(aPoint.x - bPoint.x, aPoint.y - bPoint.y);
        const aOrder = a.state.roadPriority * 100 + a.state.rank;
        const bOrder = b.state.roadPriority * 100 + b.state.rank;
        const winner = aOrder <= bOrder ? a.state : b.state;
        const loser = winner === a.state ? b.state : a.state;
        if (nearSharedConflict) {
          blocked.add(loser);
          blocked.delete(winner);
          continue;
        }
        if (separation >= MAP_CAR_EMERGENCY_DISTANCE) continue;
        if (aBlocked !== bBlocked) {
          blocked.add(aBlocked ? b.state : a.state);
          continue;
        }
        if (aBlocked && bBlocked) {
          blocked.delete(winner);
          continue;
        }
        blocked.add(loser);
      }
    }

    proposals.forEach(({ state, distance }) => {
      if (!blocked.has(state)) state.distance = distance;
      const point = routePoint(state, state.distance);
      state.car.setAttribute("transform", `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${point.angle.toFixed(2)})`);
      const offscreen = point.rawX <= -20 || point.rawX >= 2420 || point.rawY <= -20 || point.rawY >= 820;
      if (!state.wantsActive && offscreen) {
        state.active = false;
        state.car.style.display = "none";
      }
    });
    scheduleFrame();
  };
  scheduleFrame();
}

async function updateMapTraffic() {
  // Without a configured center the cars keep running on the demand model alone.
  if (!mapTrafficCenter()) return;
  try {
    const state = analyzeTrafficPixels(await trafficTilePixels());
    const routeData = await currentTrafficRouteStates();
    state.routeStates = stabilizeTrafficRouteStates(routeData.routeStates);
    state.redRoutes = Object.entries(state.routeStates).filter(([, value]) => value.color === "red").map(([route]) => Number(route));
    state.yellowRoutes = Object.entries(state.routeStates).filter(([, value]) => value.color === "yellow").map(([route]) => Number(route));
    applyMapTrafficState(state, "live");
    saveCachedMapTraffic(state);
    lastTrafficUpdateAt = Date.now();
  } catch (error) {
    console.debug("Live map traffic refresh skipped", error);
  }
}

async function initializeMapTraffic() {
  const host = $("mapTrafficLayer");
  if (!host) return;
  try {
    const response = await fetch(`./map-cars.svg?v=${BUILD_VERSION}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Map traffic overlay ${response.status}`);
    host.innerHTML = await response.text();
  } catch (error) {
    console.debug("Map traffic overlay unavailable", error);
    return;
  }

  const cached = loadCachedMapTraffic();
  applyMapTrafficState(
    cached || { count: trafficDemandCount(), density: trafficDemandScore(), speedFactor: 1, level: "updating", routeStates: {} },
    cached ? "cached" : "fallback"
  );
  startMapCarAnimation();
  updateMapTraffic();
  clearInterval(trafficRefreshTimer);
  trafficRefreshTimer = setInterval(updateMapTraffic, MAP_TRAFFIC_REFRESH_INTERVAL_MS);
}

function resolvedMapTheme() {
  const setting = settings.mapTheme;
  if (setting === "light" || setting === "dark") return setting;
  /* auto: show the opposite of the dashboard theme */
  return activeTheme === "dark" ? "light" : "dark";
}

function setMapStyle() {
  const key = resolvedMapTheme();
  const panel = $("map");
  if (panel) panel.dataset.mapTheme = key;
  updateMapThemeButton();
}

function updateMapThemeButton() {
  const button = $("mapThemeButton");
  if (!button) return;
  const mode = settings.mapTheme || "auto";
  const iconName = mode === "light" ? "sun" : mode === "dark" ? "moon" : "auto";
  const icon = button.querySelector(".section-icon");
  if (icon) icon.innerHTML = iconSvg(iconName);
  button.setAttribute("aria-label", `Map theme: ${mode}`);
  button.title = `Map theme: ${mode}`;
}

function cycleMapTheme() {
  const order = ["auto", "light", "dark"];
  const current = settings.mapTheme || "auto";
  const next = order[(order.indexOf(current) + 1) % order.length];
  saveSettings({ ...settings, mapTheme: next });
  setMapStyle();
}

function markerIcon(type) {
  const size = type === "user" || type === "home" ? 36 : 32;
  return L.divIcon({
    html: `<div class="map-marker marker-${escapeHtml(type)}">${iconSvg(type)}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

function metroCarIcon(train) {
  const size = 30;
  const code = safeMetroLineCode(train.lineCode);
  return L.divIcon({
    html: `<div class="map-marker marker-train marker-metro-${code}">${iconSvg("train")}</div>`,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2]
  });
}

function updateUserMarker(location) {
  if (!map) return;
  const latLon = [location.lat, location.lon];

  if (userMarker) {
    if (lastUserLatLon &&
        lastUserLatLon[0] === latLon[0] &&
        lastUserLatLon[1] === latLon[1]) {
      return;
    }
    userMarker.setLatLng(latLon);
  } else {
    userMarker = L.marker(latLon, { icon: markerIcon("user") }).addTo(layers.user);
  }
  lastUserLatLon = latLon;

  if (!mapCenteredOnce && $("routeDetails")?.hidden !== false) {
    map.setView(latLon, 15);
    mapCenteredOnce = true;
  }
}

function getFallbackLocation() {
  if (String(settings.fallbackLat).trim() === "" || String(settings.fallbackLon).trim() === "") return null;
  const lat = Number(settings.fallbackLat);
  const lon = Number(settings.fallbackLon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon, accuracy: 0, source: "fallback" };
}

function useFallbackLocation(reason = "Using saved location.", silent = false) {
  const fallback = getFallbackLocation();
  if (!fallback) return false;
  currentLocation = fallback;
  if (silent) hideNotice();
  else showNotice(reason);
  if (!map) initMap();
  updateUserMarker(currentLocation);
  refreshAll();
  return true;
}

function requestLocation(options = {}) {
  const forceBrowser = options.forceBrowser === true;
  if (!forceBrowser && useFallbackLocation("Using saved location.", true)) return;

  if (!navigator.geolocation) {
    if (useFallbackLocation("Using saved location.", true)) return;
    hideNotice();
    setLocationRequiredState();
    return;
  }

  showNotice("Requesting location.");
  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
        accuracy: position.coords.accuracy || 0,
        source: "browser"
      };
      hideNotice();
      if (!map) initMap();
      updateUserMarker(currentLocation);
      refreshAll();
    },
    () => {
      if (useFallbackLocation("Using saved location.", true)) return;
      hideNotice();
      setLocationRequiredState();
    },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 120000 }
  );
}

function initializeLocation() {
  if (useFallbackLocation("Using saved location.", true)) return;
  requestLocation({ forceBrowser: true });
}

/* Weather ----------------------------------------------------------- */
async function updateWeather(location) {
  setText("locationLabel", settings.locationLabel || "Current Location");

  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    timezone: "auto",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "inch",
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "weather_code",
      "wind_speed_10m",
      "cloud_cover"
    ].join(","),
    hourly: "temperature_2m,weather_code,precipitation_probability,precipitation",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset"
  });

  const [forecastResponse, airResponse] = await Promise.allSettled([
    fetch(`https://api.open-meteo.com/v1/forecast?${params}`),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${location.lon}&current=us_aqi&timezone=auto`)
  ]);

  if (forecastResponse.status !== "fulfilled" || !forecastResponse.value.ok) {
    throw new Error("Weather refresh skipped");
  }

  const data = await forecastResponse.value.json();
  let airAqi = null;

  if (airResponse.status === "fulfilled" && airResponse.value.ok) {
    try {
      const air = await airResponse.value.json();
      airAqi = air.current?.us_aqi ?? null;
    } catch {
      airAqi = null;
    }
  }

  saveLiveCacheEntry("weather", { data, airAqi });
  renderWeatherData(data, airAqi, Date.now());
}

function renderWeatherData(data, airAqi = null, savedAt = Date.now()) {
  const current = data.current || {};
  const [summary, visual] = weatherInfo(current.weather_code);
  const daily = data.daily || {};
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
  setText("cloudCover", `${round(current.cloud_cover)}%`);
  setText("updatedLine", `Updated ${formatTime(new Date(savedAt))}`);

  /* Sun times: today's sunrise/sunset; if past sunset, next day's sunrise */
  const now = new Date();
  const sunriseToday = daily.sunrise?.[0] ? new Date(daily.sunrise[0]) : null;
  const sunsetToday = daily.sunset?.[0] ? new Date(daily.sunset[0]) : null;
  const sunriseTomorrow = daily.sunrise?.[1] ? new Date(daily.sunrise[1]) : null;

  const nextSunrise = sunriseToday && now < sunriseToday ? sunriseToday : sunriseTomorrow;
  setText("sunriseTime", nextSunrise ? formatTime(nextSunrise) : "--");
  setText("sunsetTime", sunsetToday ? formatTime(sunsetToday) : "--");

  setText("airQuality", formatAqi(airAqi));

  applyThemeFromSun(daily);
  updateHeroScene(now);
  renderHourly(data.hourly || {});
  renderDaily(daily);
}

function restoreCachedWeather() {
  const cached = liveCacheEntry("weather");
  if (!cached?.data) return false;
  renderWeatherData(cached.data, cached.airAqi, cached.savedAt);
  return true;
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

function findNextRain(hourly) {
  const times = hourly.time || [];
  const probabilities = hourly.precipitation_probability || [];
  const amounts = hourly.precipitation || [];
  const now = Date.now();
  const startIndex = Math.max(0, times.findIndex((time) => new Date(time).getTime() >= now - 30 * 60000));

  for (let index = startIndex; index < times.length; index += 1) {
    const probability = Number(probabilities[index] || 0);
    const amount = Number(amounts[index] || 0);
    if (probability > 0 || amount > 0) {
      const label = probability > 0 ? `${probability}%` : "trace";
      return `${label} ${formatRainTime(times[index])}`;
    }
  }

  return "No rain in 7 days";
}

function renderHourly(hourly) {
  const container = $("hourlyStrip");
  container.innerHTML = "";

  const now = Date.now();
  const times = hourly.time || [];
  const startIndex = Math.max(0, times.findIndex((time) => new Date(time).getTime() > now));
  const nextHours = times.slice(startIndex, startIndex + 6);

  if (!nextHours.length) {
    container.innerHTML = `<div class="empty-state">No hourly forecast.</div>`;
    return;
  }

  nextHours.forEach((time, offset) => {
    const index = startIndex + offset;
    const [, visual] = weatherInfo(hourly.weather_code?.[index]);
    const glyphVisual = weatherGlyphVisual(visual, time);
    const article = document.createElement("article");
    article.className = "hour-card";
    article.innerHTML = `
      <p>${new Intl.DateTimeFormat([], { hour: "numeric" }).format(new Date(time))}</p>
      <span class="hour-glyph ${glyphVisual}" aria-hidden="true"></span>
      <strong>${round(hourly.temperature_2m?.[index])}°</strong>
    `;
    container.append(article);
  });
}

function renderDaily(daily) {
  const container = $("dailyList");
  container.innerHTML = "";

  (daily.time || []).slice(0, 5).forEach((time, index) => {
    const [summary, visual] = weatherInfo(daily.weather_code?.[index]);
    const article = document.createElement("article");
    article.className = "daily-item";
    article.innerHTML = `
      <strong>${new Intl.DateTimeFormat([], { weekday: "short" }).format(new Date(`${time}T12:00:00`))}</strong>
      <span class="hour-glyph ${visual}" aria-hidden="true"></span>
      <p class="muted">${escapeHtml(summary)}</p>
      <span class="daily-temp">${round(daily.temperature_2m_max?.[index])}° / ${round(daily.temperature_2m_min?.[index])}°</span>
    `;
    container.append(article);
  });
}

/* Driving ----------------------------------------------------------- */
function osrmPoint(point) {
  return `${point.lon},${point.lat}`;
}

function tollFreeRoutePoints(location, destination) {
  return [location, ...(destination.tollFreeVia || []), destination];
}

function osrmRouteUrl(points) {
  const params = new URLSearchParams({
    overview: "full",
    geometries: "geojson",
    steps: "true"
  });
  if (points.length > 2) params.set("waypoints", `0;${points.length - 1}`);
  return `https://router.project-osrm.org/route/v1/driving/${points.map(osrmPoint).join(";")}?${params.toString()}`;
}

function routeStepText(route) {
  return (route.legs || [])
    .flatMap((leg) => leg.steps || [])
    .map((step) => `${step.ref || ""} ${step.name || ""}`)
    .join(" ");
}

function routeUsesKnownTolls(route) {
  return TOLL_ROAD_PATTERN.test(routeStepText(route));
}

async function fetchTollFreeRoute(location, destination) {
  const response = await fetch(osrmRouteUrl(tollFreeRoutePoints(location, destination)));
  if (!response.ok) throw new Error(`${destination.name}: ${response.status}`);
  const data = await response.json();
  if (data.code !== "Ok" || !data.routes?.[0]) throw new Error(`${destination.name}: ${data.message || data.code}`);

  const route = data.routes[0];
  if (routeUsesKnownTolls(route)) {
    throw new Error(`${destination.name}: toll route detected`);
  }
  return route;
}

async function updateDriveTimes(location) {
  const destinations = driveDestinations();
  if (!destinations.length) {
    setEmpty("driveList", "Add drive destinations in device settings.");
    return;
  }
  const rows = [];
  for (const destination of destinations) {
    if (rows.length) await sleep(OSRM_REQUEST_SPACING_MS);
    const route = await fetchTollFreeRoute(location, destination);
    rows.push({
      name: destination.name,
      destination,
      minutes: Math.round(route.duration / 60),
      miles: miles(route.distance),
      route,
      steps: (route.legs || []).flatMap((leg) => leg.steps || [])
    });
  }

  rows.sort((a, b) => a.minutes - b.minutes);
  saveLiveCacheEntry("drive", { rows });
  renderDriveRows(rows);
}

function renderDriveRows(rows = []) {
  const container = $("driveList");
  container.innerHTML = "";
  driveRoutes = new Map();

  rows.forEach((row) => {
    driveRoutes.set(row.name, row);
    container.append(createDataButton(
      row.name,
      `Toll-free · ${formatMiles(row.miles)}`,
      formatMinutes(row.minutes),
      "car",
      () => showRoute(row.name)
    ));
  });
}

function restoreCachedDriveTimes() {
  const cached = liveCacheEntry("drive");
  if (!cached?.rows?.length) return false;
  renderDriveRows(cached.rows);
  return true;
}

function showRoute(name) {
  const row = driveRoutes.get(name);
  if (!row) return;

  $("routeDetails").hidden = false;
  $("routeTitle").textContent = row.name;
  $("routeSummary").textContent = `Toll-free · ${formatDuration(row.route.duration)} · ${formatMiles(miles(row.route.distance))}`;
  renderRouteSteps(row.steps);
  scheduleRouteDetailsAutoClose();

}

function clearRoute(options = {}) {
  clearRouteDetailsAutoClose();
  if (layers.route) layers.route.clearLayers();
  $("routeDetails").hidden = true;
  if (currentLocation && options.recenter !== false) {
    updateUserMarker(currentLocation);
    fitMapToOpenRestaurants(currentRestaurantCache()?.open || [], { force: true });
  }
}

function scheduleRouteDetailsAutoClose() {
  clearRouteDetailsAutoClose();
  routeDetailsAutoCloseTimer = setTimeout(() => {
    routeDetailsAutoCloseTimer = null;
    if (routeDetailsOpen()) clearRoute();
  }, ROUTE_DETAILS_AUTO_CLOSE_MS);
}

function clearRouteDetailsAutoClose() {
  if (routeDetailsAutoCloseTimer) clearTimeout(routeDetailsAutoCloseTimer);
  routeDetailsAutoCloseTimer = null;
}

function handleRouteOutsidePointerDown(event) {
  if (!routeDetailsOpen() || event.target?.closest?.("#routeDetails")) return;
  clearRoute();
}

function renderRouteSteps(steps) {
  const container = $("routeSteps");
  container.innerHTML = "";
  if (!steps.length) {
    container.innerHTML = "<li>No turn details.</li>";
    return;
  }

  steps.forEach((step, index) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <span class="step-index">${index + 1}</span>
      <span>
        <strong>${escapeHtml(routeInstruction(step))}</strong>
        <span class="meta">${formatDuration(step.duration || 0)} · ${formatMiles(miles(step.distance || 0))}</span>
      </span>
    `;
    container.append(item);
  });
}

function routeInstruction(step) {
  const maneuver = step.maneuver || {};
  const type = String(maneuver.type || "continue").replace(/_/g, " ");
  const modifier = maneuver.modifier ? ` ${maneuver.modifier}` : "";
  const road = step.name ? ` on ${step.name}` : "";

  if (type === "depart") return `Start${road || " route"}`;
  if (type === "arrive") return "Arrive at destination";
  if (type === "turn") return `Turn${modifier}${road}`;
  if (type === "new name") return `Continue${road}`;
  if (type === "roundabout" || type === "rotary") return `Enter ${type}${road}`;
  if (type === "merge") return `Merge${modifier}${road}`;
  if (type === "on ramp") return `Take ramp${modifier}${road}`;
  if (type === "off ramp") return `Take exit${modifier}${road}`;
  return `${type.charAt(0).toUpperCase()}${type.slice(1)}${modifier}${road}`;
}

/* Metro -------------------------------------------------------------- */
async function updateMetro() {
  const usesGuestKey = !String(settings.wmataKey || "").trim();
  const arrivals = await fetchWmataJson(`StationPrediction.svc/json/GetPrediction/${CLARENDON_STATION_CODE}`);
  const trains = (arrivals.Trains || []).slice(0, 6);
  saveLiveCacheEntry("metro", { trains, metroCars: [], usesGuestKey });
  renderMetroTrains(trains, Date.now(), [], usesGuestKey);
}

function renderMetroTrains(trains = [], savedAt = Date.now(), metroCars = [], usesGuestKey = false) {
  const container = $("metroList");
  container.innerHTML = "";
  const mapped = metroCars.length ? ` · ${metroCars.length} trains mapped` : "";
  const source = usesGuestKey ? " · shared feed" : "";

  if (!trains.length) {
    setEmpty("metroList", "No train predictions right now.");
    setText("metroStatus", `Clarendon${source}${mapped} · updated ${formatTime(new Date(savedAt))}`);
    return;
  }

  trains.forEach((train) => {
    const code = String(train.Line || "").toUpperCase();
    const lineName = METRO_LINE_NAMES[code] || "";
    const destination = train.DestinationName || train.Destination || "Train";
    const minutes = train.Min === "ARR" ? "Arriving" : train.Min === "BRD" ? "Boarding" : `${train.Min} min`;
    container.insertAdjacentHTML(
      "beforeend",
      dataRow(destination, lineName ? `${lineName} Line` : "Rail", minutes, metroLineCircle(code))
    );
  });

  setText("metroStatus", `Clarendon${source}${mapped} · updated ${formatTime(new Date(savedAt))}`);
}

function restoreCachedMetro() {
  const cached = liveCacheEntry("metro");
  if (!cached?.trains) return false;
  renderMetroTrains(cached.trains, cached.savedAt, cached.metroCars || [], cached.usesGuestKey === true);
  renderMetroCars(cached.metroCars || []);
  return true;
}

async function fetchMetroCarPositions() {
  const [positionData, reference] = await Promise.all([
    fetchWmataJson("TrainPositions/TrainPositions", { contentType: "json" }),
    metroReferenceData()
  ]);

  return (positionData.TrainPositions || [])
    .map((train) => normalizeMetroCar(train, reference))
    .filter(Boolean);
}

async function metroReferenceData() {
  if (metroReference) return metroReference;

  const cached = liveCacheEntry("metroReference");
  if (cached?.stations && cached?.circuitPositions &&
      Date.now() - Number(cached.savedAt || 0) < METRO_REFERENCE_CACHE_MAX_AGE_MS) {
    metroReference = buildMetroReferenceIndex(cached.stations, cached.circuitPositions);
    return metroReference;
  }

  if (!metroReferencePromise) {
    metroReferencePromise = fetchMetroReferenceData().finally(() => {
      metroReferencePromise = null;
    });
  }
  return metroReferencePromise;
}

async function fetchMetroReferenceData() {
  const [stationsData, routesData] = await Promise.all([
    fetchWmataJson("Rail.svc/json/jStations"),
    fetchWmataJson("TrainPositions/StandardRoutes", { contentType: "json" })
  ]);
  const stations = (stationsData.Stations || [])
    .filter((station) => station.Code && Number.isFinite(Number(station.Lat)) && Number.isFinite(Number(station.Lon)))
    .map((station) => ({
      Code: station.Code,
      Name: station.Name,
      Lat: Number(station.Lat),
      Lon: Number(station.Lon)
    }));
  const stationByCode = new Map(stations.map((station) => [station.Code, station]));
  const circuitPositions = buildMetroCircuitPositions(routesData.StandardRoutes || [], stationByCode);

  saveLiveCacheEntry("metroReference", { stations, circuitPositions });
  metroReference = buildMetroReferenceIndex(stations, circuitPositions);
  return metroReference;
}

function buildMetroReferenceIndex(stations, circuitPositions) {
  const stationByCode = new Map((stations || []).map((station) => [station.Code, station]));
  const circuitByLine = new Map();
  (circuitPositions || []).forEach((position) => {
    const lineKey = `${safeMetroLineCode(position.lineCode)}|${position.circuitId}`;
    if (!circuitByLine.has(lineKey)) circuitByLine.set(lineKey, position);
    const anyLineKey = `*|${position.circuitId}`;
    if (!circuitByLine.has(anyLineKey)) circuitByLine.set(anyLineKey, position);
  });
  return { stationByCode, circuitByLine };
}

function buildMetroCircuitPositions(routes, stationByCode) {
  const positions = [];
  (routes || []).forEach((route) => {
    const lineCode = safeMetroLineCode(route.LineCode);
    const trackNum = Number(route.TrackNum || 0);
    const circuits = (route.TrackCircuits || [])
      .slice()
      .sort((a, b) => Number(a.SeqNum || 0) - Number(b.SeqNum || 0));
    const stationStops = circuits
      .map((circuit, index) => ({
        index,
        circuit,
        station: stationByCode.get(circuit.StationCode)
      }))
      .filter((stop) => stop.station);

    stationStops.forEach((stop, index) => {
      addMetroCircuitPosition(positions, stop.circuit, {
        lineCode,
        trackNum,
        lat: stop.station.Lat,
        lon: stop.station.Lon,
        fromStation: stop.station.Name,
        toStation: stop.station.Name
      });

      const next = stationStops[index + 1];
      if (!next) return;
      const span = next.index - stop.index;
      if (span <= 0) return;
      for (let circuitIndex = stop.index + 1; circuitIndex < next.index; circuitIndex += 1) {
        const t = (circuitIndex - stop.index) / span;
        addMetroCircuitPosition(positions, circuits[circuitIndex], {
          lineCode,
          trackNum,
          lat: stop.station.Lat + ((next.station.Lat - stop.station.Lat) * t),
          lon: stop.station.Lon + ((next.station.Lon - stop.station.Lon) * t),
          fromStation: stop.station.Name,
          toStation: next.station.Name
        });
      }
    });
  });
  return positions;
}

function addMetroCircuitPosition(positions, circuit, position) {
  const circuitId = Number(circuit?.CircuitId);
  if (!Number.isFinite(circuitId)) return;
  positions.push({
    ...position,
    circuitId,
    seqNum: Number(circuit.SeqNum || 0)
  });
}

function normalizeMetroCar(train, reference) {
  const circuitId = Number(train.CircuitId);
  if (!Number.isFinite(circuitId)) return null;

  const lineCode = safeMetroLineCode(train.LineCode);
  const position = reference.circuitByLine.get(`${lineCode}|${circuitId}`) ||
    reference.circuitByLine.get(`*|${circuitId}`);
  if (!position) return null;

  const destination = reference.stationByCode.get(train.DestinationStationCode)?.Name || "Unknown destination";
  const lineName = METRO_LINE_NAMES[lineCode] || "Metro";
  const trainNumber = train.TrainNumber || train.TrainId || "";
  return {
    type: "train",
    name: `${lineName} train${trainNumber ? ` ${trainNumber}` : ""}`,
    lat: position.lat,
    lon: position.lon,
    lineCode,
    destination,
    trainId: train.TrainId || "",
    trainNumber,
    carCount: Number(train.CarCount || 0),
    directionNum: Number(train.DirectionNum || 0),
    secondsAtLocation: Number(train.SecondsAtLocation || 0),
    serviceType: train.ServiceType || "Normal",
    fromStation: position.fromStation || "",
    toStation: position.toStation || ""
  };
}

function renderMetroCars(cars = []) {
  if (!layers.metroCars) return;
  layers.metroCars.clearLayers();

  cars.forEach((car) => {
    const marker = L.marker([car.lat, car.lon], {
      icon: metroCarIcon(car),
      title: metroCarTitle(car)
    });
    marker.bindPopup(metroCarPopup(car), { closeButton: false, className: "metro-car-popup" });
    marker.addTo(layers.metroCars);
  });
}

function metroCarTitle(car) {
  const cars = car.carCount ? `${car.carCount}-car` : "Metro";
  return `${car.name} · ${cars} · to ${car.destination}`;
}

function metroCarPopup(car) {
  const between = car.fromStation && car.toStation && car.fromStation !== car.toStation
    ? `${car.fromStation} to ${car.toStation}`
    : car.fromStation || "Track circuit";
  const dwell = car.secondsAtLocation ? `${Math.round(car.secondsAtLocation)} sec here` : "Live position";
  return `
    <strong>${escapeHtml(car.name)}</strong><br>
    ${escapeHtml(car.carCount ? `${car.carCount}-car train` : "Train")} to ${escapeHtml(car.destination)}<br>
    ${escapeHtml(between)} · ${escapeHtml(dwell)}
  `;
}

/* Mobility ---------------------------------------------------------- */
async function updateMobility(location) {
  const [bikeStations, scooters] = await Promise.allSettled([
    fetchBikes(location),
    fetchScooters(location)
  ]);
  if (bikeStations.status === "rejected" && scooters.status === "rejected") {
    throw new Error("Mobility refresh skipped");
  }

  const bikes = bikeStations.status === "fulfilled" ? bikeStations.value : [];
  const scooterList = scooters.status === "fulfilled" ? scooters.value : [];
  saveLiveCacheEntry("mobility", { bikes, scooters: scooterList });
  renderMobilityData(bikes, scooterList);
}

function renderMobilityData(bikes = [], scooterList = []) {
  const container = $("mobilityList");
  container.innerHTML = "";
  if (layers.bikes) layers.bikes.clearLayers();
  if (layers.scooters) layers.scooters.clearLayers();

  const totalBikes = bikes.reduce((sum, station) => sum + station.free_bikes, 0);
  const totalEbikes = bikes.reduce((sum, station) => sum + (station.ebikes || 0), 0);
  setText(
    "mobilityStatus",
    `${totalBikes} bikes (${totalEbikes} e-bikes) · ${scooterList.length} scooters within ${settings.mobilityRadiusMiles} mi`
  );

  if (!bikes.length && !scooterList.length) {
    setEmpty("mobilityList", "No nearby bikes or scooters.");
    return;
  }

  bikes.slice(0, 4).forEach((station) => {
    container.append(createDataButton(
      station.name,
      `Capital Bikeshare · ${formatMiles(station.distanceMiles)}`,
      `${station.free_bikes} bikes`,
      "bike",
      () => showLocationDetail(station, "bike")
    ));
    if (layers.bikes) {
      L.marker([station.lat, station.lon], { icon: markerIcon("bike") })
        .on("click", () => showLocationDetail(station, "bike"))
        .addTo(layers.bikes);
    }
  });

  scooterList.slice(0, 4).forEach((scooter) => {
    const value = scooter.rangeMiles == null ? "Available" : `${formatMiles(scooter.rangeMiles)} range`;
    container.append(createDataButton(
      scooter.name,
      `${formatMiles(scooter.distanceMiles)} away`,
      value,
      "scooter",
      () => showLocationDetail(scooter, "scooter")
    ));
    if (layers.scooters) {
      L.marker([scooter.lat, scooter.lon], { icon: markerIcon("scooter") })
        .on("click", () => showLocationDetail(scooter, "scooter"))
        .addTo(layers.scooters);
    }
  });
}

function restoreCachedMobility() {
  const cached = liveCacheEntry("mobility");
  if (!cached) return false;
  renderMobilityData(cached.bikes || [], cached.scooters || []);
  return true;
}

async function fetchBikes(location) {
  const response = await fetch("https://api.citybik.es/v2/networks/capital-bikeshare", { cache: "no-store" });
  if (!response.ok) throw new Error(`CityBikes ${response.status}`);
  const data = await response.json();
  const radius = settings.mobilityRadiusMiles;
  return (data.network?.stations || [])
    .map((station) => ({
      type: "bike",
      name: station.name,
      lat: station.latitude,
      lon: station.longitude,
      free_bikes: Number(station.free_bikes || 0),
      ebikes: Number(station.extra?.ebikes || 0),
      empty_slots: Number(station.empty_slots || 0),
      distanceMiles: miles(distanceMeters(location, { lat: station.latitude, lon: station.longitude }))
    }))
    .filter((station) => station.free_bikes > 0 && station.distanceMiles <= radius)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}

async function fetchScooters(location) {
  const response = await fetch(BIRD_ARLINGTON_SCOOTERS_URL, { cache: "no-store" });
  if (!response.ok) throw new Error(`Bird ${response.status}`);
  const data = await response.json();
  const radius = settings.mobilityRadiusMiles;
  return (data.data?.bikes || [])
    .filter((vehicle) => !Number(vehicle.is_disabled) && !Number(vehicle.is_reserved))
    .map((vehicle) => ({
      type: "scooter",
      name: "Bird scooter",
      provider: "Bird scooter",
      lat: vehicle.lat,
      lon: vehicle.lon,
      battery: null,
      rangeMiles: null,
      distanceMiles: miles(distanceMeters(location, { lat: vehicle.lat, lon: vehicle.lon }))
    }))
    .filter((vehicle) => vehicle.distanceMiles <= radius)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}

/* Restaurants -------------------------------------------------------- */
async function updateRestaurants(location) {
  if (!window.opening_hours) {
    throw new Error("Restaurant refresh skipped");
  }

  const amenityFilter = `["amenity"~"restaurant|cafe|fast_food|bar|pub"]["opening_hours"]`;
  const shopFilter = `["shop"~"supermarket|grocery|convenience|greengrocer"]["opening_hours"]`;
  const around = `(around:${RESTAURANT_RADIUS_METERS},${location.lat},${location.lon})`;
  const query = `
    [out:json][timeout:25];
    (
      node${amenityFilter}${around};
      way${amenityFilter}${around};
      relation${amenityFilter}${around};
      node${shopFilter}${around};
      way${shopFilter}${around};
      relation${shopFilter}${around};
    );
    out center tags;
  `;

  const data = await fetchOverpassJson(query);
  const open = (data.elements || [])
    .map((element) => normalizeRestaurant(element, location))
    .filter(Boolean)
    .filter((place) => place.distanceMiles <= RESTAURANT_RADIUS_MILES)
    .filter((place) => place.openNow)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);

  saveLiveCacheEntry("restaurants", {
    open,
    radiusMiles: RESTAURANT_RADIUS_MILES
  });
  renderRestaurantsData(open);
}

async function fetchOverpassJson(query) {
  const response = await fetch(OVERPASS_API_URL, {
    method: "POST",
    body: new URLSearchParams({ data: query }),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Overpass ${response.status}`);
  return response.json();
}

function routeDetailsOpen() {
  return $("routeDetails")?.hidden === false;
}

function nearbyRestaurantBoundsPoints() {
  if (!currentLocation) return [];
  const radiusLat = RESTAURANT_RADIUS_MILES / 69;
  const radiusLon = RESTAURANT_RADIUS_MILES / (69 * Math.max(0.2, Math.cos(currentLocation.lat * Math.PI / 180)));
  return [
    [currentLocation.lat, currentLocation.lon],
    [currentLocation.lat + radiusLat, currentLocation.lon],
    [currentLocation.lat - radiusLat, currentLocation.lon],
    [currentLocation.lat, currentLocation.lon + radiusLon],
    [currentLocation.lat, currentLocation.lon - radiusLon]
  ];
}

function fitMapToOpenRestaurants(open = [], options = {}) {
  if (!map || !window.L || (!options.force && routeDetailsOpen())) return;

  const restaurantPoints = open
    .filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lon))
    .map((place) => [place.lat, place.lon]);
  const points = [...nearbyRestaurantBoundsPoints(), ...restaurantPoints];
  if (!points.length) return;

  const delay = options.delay ?? 150;
  setTimeout(() => {
    if (!map || (!options.force && routeDetailsOpen())) return;
    if (points.length === 1) {
      map.setView(points[0], 15);
    } else {
      map.fitBounds(L.latLngBounds(points), { padding: [60, 60] });
    }
  }, delay);
}

function renderRestaurantsData(open = []) {
  const container = $("restaurantList");
  container.innerHTML = "";
  if (layers.restaurants) layers.restaurants.clearLayers();
  setText("restaurantStatus", `${open.length} verified open within ${RESTAURANT_RADIUS_MILES} mi`);

  if (!open.length) {
    setEmpty("restaurantList", "No verified-open places nearby.");
    fitMapToOpenRestaurants(open);
    return;
  }

  open.forEach((place) => {
    const iconName = placeIcon(place);
    container.append(createDataButton(
      place.name,
      `${place.kind}${place.cuisine ? ` · ${place.cuisine}` : ""} · ${formatMiles(place.distanceMiles)}`,
      "Open",
      iconName,
      () => showLocationDetail(place, "restaurant")
    ));
    if (layers.restaurants) {
      L.marker([place.lat, place.lon], { icon: markerIcon(iconName) })
        .on("click", () => showLocationDetail(place, "restaurant"))
        .addTo(layers.restaurants);
    }
  });
  fitMapToOpenRestaurants(open);
}

function restoreCachedRestaurants() {
  const cached = currentRestaurantCache();
  if (!cached) return false;
  renderRestaurantsData(cached.open || []);
  return true;
}

function currentRestaurantCache() {
  const cached = liveCacheEntry("restaurants");
  if (!cached || cached.radiusMiles !== RESTAURANT_RADIUS_MILES || !Array.isArray(cached.open)) return null;
  return cached;
}

function normalizeRestaurant(element, location) {
  const tags = element.tags || {};
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;
  if (!tags.name || !tags.opening_hours || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;

  try {
    const parser = new window.opening_hours(tags.opening_hours, {
      lat,
      lon,
      address: { country_code: "us" }
    });
    const now = new Date();
    if (typeof parser.getUnknown === "function" && parser.getUnknown(now)) return null;
    return {
      type: "restaurant",
      name: tags.name,
      kind: tags.amenity || tags.shop || "place",
      cuisine: tags.cuisine || "",
      openingHours: tags.opening_hours || "",
      phone: tags.phone || tags["contact:phone"] || "",
      website: tags.website || tags["contact:website"] || "",
      address: formatOsmAddress(tags),
      lat,
      lon,
      openNow: parser.getState(now),
      distanceMiles: miles(distanceMeters(location, { lat, lon }))
    };
  } catch {
    return null;
  }
}

function placeIcon(place) {
  if (place.kind === "cafe") return "coffee";
  if (place.kind === "bar" || place.kind === "pub") return "drink";
  if (place.kind === "fast_food") return "sandwich";
  if (["supermarket", "grocery", "convenience", "greengrocer"].includes(place.kind)) return "grocery";
  return "food";
}

function formatOsmAddress(tags) {
  const parts = [
    [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" "),
    tags["addr:city"],
    tags["addr:postcode"]
  ].filter(Boolean);
  return parts.join(", ");
}

function showLocationDetail(item, type) {
  clearRoute({ recenter: false });

  const title = item.name || (type === "scooter" ? "Scooter" : "Map item");
  const iconName = type === "restaurant" ? placeIcon(item) : type;

  $("detailType").textContent = type === "restaurant" ? "Open nearby" : type === "bike" ? "Bike station" : "Scooter";
  $("detailTitle").textContent = title;
  $("detailBody").innerHTML = detailRows(item, type, iconName);
  const dialog = $("detailDialog");
  if (!dialog.open) dialog.showModal();
}

function detailRows(item, type, iconName) {
  const rows = [
    ["Type", type === "restaurant" ? `${item.kind}${item.cuisine ? `, ${item.cuisine}` : ""}` : type === "bike" ? "Capital Bikeshare" : item.provider || "Scooter"],
    ["Distance", item.distanceMiles != null ? formatMiles(item.distanceMiles) : ""],
    ["Location", `${Number(item.lat).toFixed(5)}, ${Number(item.lon).toFixed(5)}`]
  ];

  if (type === "restaurant") {
    rows.push(["Status", item.openNow ? "Open now" : "Not verified open"]);
    rows.push(["Hours", item.openingHours || "Not listed"]);
    rows.push(["Phone", item.phone || "Not listed"]);
    rows.push(["Address", item.address || "Not listed"]);
    rows.push(["Website", item.website || "Not listed"]);
  } else if (type === "bike") {
    rows.push(["Available bikes", String(item.free_bikes)]);
    rows.push(["E-bikes", String(item.ebikes || 0)]);
    rows.push(["Open docks", String(item.empty_slots || 0)]);
  } else {
    rows.push(["Battery", item.battery == null ? "Unknown" : `${item.battery}%`]);
    rows.push(["Range", item.rangeMiles == null ? "Unknown" : formatMiles(item.rangeMiles)]);
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.lat},${item.lon}`)}`;
  return `
    <div class="detail-hero">
      <span class="row-icon large" aria-hidden="true">${iconSvg(iconName)}</span>
      <a class="detail-map-link" href="${mapsUrl}" target="_blank" rel="noopener">Open in Maps</a>
    </div>
    ${rows.filter(([, value]) => value !== "").map(([label, value]) => `
      <div class="detail-row">
        <span>${escapeHtml(label)}</span>
        <strong>${escapeHtml(value)}</strong>
      </div>
    `).join("")}
  `;
}

/* Permissions -------------------------------------------------------- */
async function permissionState(name) {
  if (!navigator.permissions?.query) return "unknown";
  try {
    const status = await navigator.permissions.query({ name });
    return status.state;
  } catch {
    return "unsupported";
  }
}

async function updatePermissionStatus(extraLines = []) {
  const checks = await Promise.all([
    permissionState("geolocation"),
    permissionState("camera"),
    permissionState("microphone"),
    permissionState("notifications")
  ]);
  const labels = ["Location", "Camera", "Mic", "Notifications"];
  const summary = checks.map((state, index) => `${labels[index]}: ${state}`).join(" · ");
  setText("permissionStatus", [summary, ...extraLines].filter(Boolean).join(" · "));
}

async function requestPagePermissions() {
  const results = [];

  if (navigator.geolocation) {
    await new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          currentLocation = {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            accuracy: position.coords.accuracy || 0,
            source: "browser"
          };
          if (!map) initMap();
          updateUserMarker(currentLocation);
          refreshAll();
          results.push("Location requested");
          resolve();
        },
        (error) => { results.push(`Location ${error.message}`); resolve(); },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 120000 }
      );
    });
  }

  if (navigator.mediaDevices?.getUserMedia) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      stream.getTracks().forEach((track) => track.stop());
      results.push("Camera/mic requested");
    } catch (error) { results.push(`Camera/mic ${error.message}`); }
  }

  if ("Notification" in window && Notification.permission === "default") {
    try {
      const state = await Notification.requestPermission();
      results.push(`Notifications ${state}`);
    } catch (error) { results.push(`Notifications ${error.message}`); }
  }

  if (navigator.storage?.persist) {
    try {
      results.push((await navigator.storage.persist()) ? "Persistent storage allowed" : "Persistent storage not granted");
    } catch (error) { results.push(`Storage ${error.message}`); }
  }

  if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
    try {
      await document.documentElement.requestFullscreen();
      results.push("Fullscreen allowed");
    } catch (error) { results.push(`Fullscreen ${error.message}`); }
  }

  if (navigator.wakeLock?.request) {
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      results.push("Wake lock active");
    } catch (error) { results.push(`Wake lock ${error.message}`); }
  }

  updatePermissionStatus(results);
}

/* Refresh ------------------------------------------------------------ */
function appVersionFromDocument(documentRoot = document) {
  const build = documentRoot.querySelector('meta[name="custom-display-build"]')?.getAttribute("content");
  if (build) return build;

  const script = documentRoot.querySelector('script[src*="app.js"]');
  if (!script) return "";
  const src = script.getAttribute("src") || "";
  try {
    const url = new URL(src, window.location.href);
    return url.searchParams.get("v") || url.pathname;
  } catch {
    return src;
  }
}

async function deployedAppVersion() {
  const url = new URL(window.location.href);
  url.searchParams.set("customDisplayUpdateCheck", String(Date.now()));
  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) return "";
  const html = await response.text();
  const nextDocument = new DOMParser().parseFromString(html, "text/html");
  return appVersionFromDocument(nextDocument);
}

async function checkForDashboardUpdate() {
  if (!navigator.onLine) return;
  const currentVersion = appVersionFromDocument();
  const nextVersion = await deployedAppVersion();
  if (!currentVersion || !nextVersion || currentVersion === nextVersion) return;

  const url = new URL(window.location.href);
  url.searchParams.set("customDisplayReload", String(Date.now()));
  window.location.replace(url.toString());
}

function scheduleUpdateChecks() {
  setTimeout(() => {
    checkForDashboardUpdate().catch(() => {});
  }, 15 * 1000);

  setInterval(() => {
    checkForDashboardUpdate().catch(() => {});
  }, UPDATE_CHECK_INTERVAL_MS);
}

async function refreshAll() {
  updateClock();

  if (!currentLocation) {
    setEmpty("driveList", "Waiting for location.");
    setEmpty("mobilityList", "Waiting for location.");
    return;
  }

  const tasks = [
    updateWeather(currentLocation).catch(() => {
      keepWeatherCardOnRefreshFailure();
    }),
    updateDriveTimes(currentLocation).catch(() => {
      if (!restoreCachedDriveTimes()) setEmpty("driveList", "Updating drive times.");
    }),
    updateMobility(currentLocation).catch(() => {
      if (!restoreCachedMobility()) setEmpty("mobilityList", "Updating bikes and scooters.");
    })
  ];

  await Promise.all(tasks);
}

function fillSettingsForm() {
  $("settingLocation").value = settings.locationLabel;
  $("settingThemeMode").value = settings.themeMode || "auto";
  $("settingRefresh").value = effectiveRefreshMinutes();
  $("settingMobilityRadius").value = settings.mobilityRadiusMiles;
  $("settingFallbackLat").value = settings.fallbackLat || "";
  $("settingFallbackLon").value = settings.fallbackLon || "";
  $("settingWmataKey").value = settings.wmataKey || "";
  $("settingPhotoUrl").value = settings.photoUrl || "";
}

function wireSettings() {
  $("settingsButton").addEventListener("click", () => {
    fillSettingsForm();
    updatePermissionStatus();
    $("settingsDialog").showModal();
  });

  $("permissionsButton").addEventListener("click", () => {
    fillSettingsForm();
    updatePermissionStatus();
    $("settingsDialog").showModal();
  });

  $("requestPermissions").addEventListener("click", requestPagePermissions);
  $("clearRouteButton").addEventListener("click", clearRoute);
  document.addEventListener("pointerdown", handleRouteOutsidePointerDown, true);
  $("locateButton").addEventListener("click", () => requestLocation({ forceBrowser: true }));
  $("themeButton").addEventListener("click", cycleTheme);
  $("mapThemeButton").addEventListener("click", cycleMapTheme);
  $("refreshButton").addEventListener("click", () => window.location.reload());

  $("resetSettings").addEventListener("click", () => {
    saveSettings({ ...DEFAULT_SETTINGS });
    applyTheme("dark");
    fillSettingsForm();
    scheduleRefresh();
    initializeLocation();
  });

  $("settingsForm").addEventListener("submit", (event) => {
    if (event.submitter?.value !== "save") return;
    event.preventDefault();
    saveSettings({
      ...settings,
      locationLabel: $("settingLocation").value.trim() || "Current Location",
      themeMode: $("settingThemeMode").value || "auto",
      refreshMinutes: Math.max(MIN_REFRESH_MINUTES, Number($("settingRefresh").value) || MIN_REFRESH_MINUTES),
      mobilityRadiusMiles: Math.max(0.1, Number($("settingMobilityRadius").value) || 1),
      fallbackLat: $("settingFallbackLat").value.trim(),
      fallbackLon: $("settingFallbackLon").value.trim(),
      wmataKey: $("settingWmataKey").value.trim(),
      photoUrl: $("settingPhotoUrl").value.trim()
    });
    $("settingsDialog").close();
    scheduleRefresh();
    clearHeroPhotoCycle();
    applyHeroPhoto();
    if (settings.themeMode === "light" || settings.themeMode === "dark") {
      applyTheme(settings.themeMode);
      clearThemeTransitionTimer();
    } else {
      applyThemeFromSun(lastDailyData);
    }
    initializeLocation();
  });
}

function scheduleRefresh() {
  clearInterval(refreshTimer);
  refreshTimer = setInterval(() => {
    if (currentLocation?.source === "browser") {
      requestLocation({ forceBrowser: true });
    } else {
      refreshAll();
    }
  }, effectiveRefreshMinutes() * 60 * 1000);

}

function isMapInteractionTarget(target) {
  return Boolean(target?.closest?.("#map"));
}

function wirePageZoomGuards() {
  const blockOutsideMap = (event) => {
    if (event.cancelable && !isMapInteractionTarget(event.target)) event.preventDefault();
  };

  ["gesturestart", "gesturechange", "gestureend"].forEach((type) => {
    document.addEventListener(type, blockOutsideMap, { passive: false });
  });

  document.addEventListener("wheel", (event) => {
    if (event.cancelable && event.ctrlKey && !isMapInteractionTarget(event.target)) {
      event.preventDefault();
    }
  }, { passive: false });

  let lastTouchEnd = 0;
  document.addEventListener("touchend", (event) => {
    const now = Date.now();
    if (event.cancelable && now - lastTouchEnd < 350 && !isMapInteractionTarget(event.target)) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });

  document.addEventListener("keydown", (event) => {
    const zoomKey = ["+", "=", "-", "_", "0"].includes(event.key);
    if ((event.ctrlKey || event.metaKey) && zoomKey && !isMapInteractionTarget(document.activeElement)) {
      event.preventDefault();
    }
  });
}

window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
if (navigator.connection?.addEventListener) {
  navigator.connection.addEventListener("change", updateNetworkStatus);
}

/* Keep the screen awake. Wake locks are auto-released on visibility loss,
   so re-acquire whenever the page becomes visible again. */
async function acquireWakeLock() {
  if (!navigator.wakeLock?.request) return;
  try {
    if (wakeLock && !wakeLock.released) return;
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener?.("release", () => {
      if (document.visibilityState === "visible") acquireWakeLock();
    });
  } catch {
    /* permission denied or unsupported — ignore */
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    acquireWakeLock();
    applyThemeFromSun(lastDailyData);
    if (Date.now() - lastTrafficUpdateAt >= MAP_TRAFFIC_REFRESH_INTERVAL_MS) updateMapTraffic();
  }
});
window.addEventListener("online", updateMapTraffic);
acquireWakeLock();

wirePageZoomGuards();
hydrateStaticIcons();
preloadScenePhotos();
applyHeroPhoto();
wireHeroPhotoCycle();
applyTheme(settings.themeMode === "light" ? "light" : "dark");
wireSettings();
updateClock();
updateNetworkStatus();
setInterval(updateClock, 1000);
setInterval(updateNetworkStatus, 30 * 1000);
wireMapInversion();
initMap();
initializeMapTraffic();
scheduleRefresh();
scheduleUpdateChecks();
refreshAll();
initializeLocation();
