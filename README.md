# Custom Home Dashboard

A static GitHub Pages dashboard for a wall-mounted Android display running Fully Kiosk Browser.

The page is intentionally safe for a public repo:

- No API keys are required for the weather card.
- No device ADB details are stored here.
- No device location, local network URLs, pairing codes, or private tokens are committed.

## What It Shows

- Current weather from Open-Meteo.
- Animated weather/time-of-day scene and automatic photo selection based on dominant weather plus sunrise/sunset-aware time buckets. Cloudy, foggy, rainy, snowy, icy, and stormy conditions receive dedicated time-aware scenes; clear daytime scenes follow the calendar season. The display also reacts to recent rain, first frost, unhealthy air, July Fourth, Halloween, and December evenings.
- Clickable scene photo carousel that reverts to the automatic weather/time image after five minutes.
- Rotating overnight specialty-art pool from midnight through 4:59 AM, including night vision, thermal, radar, LiDAR, blueprint, miniature, noir, infrared, VHS, watercolor, and other treatments.
- A clickable Swiss-modern black-and-white map of the home's neighborhood, rendered from real OpenStreetMap geometry, with connected edge-to-edge routes that honor one-way streets and roundabouts. Traffic density follows a separate weekday/weekend demand model, while per-road speed and blue/yellow/red congestion states follow VDOT 511 and require two consecutive readings before changing. Single-color car silhouettes occupy directional lane offsets, enter or leave only beyond the frame, and use alternating intersection right-of-way phases. Clicking the map inverts its black-and-white base without recoloring the cars or home icon.
- Toll-free route estimates via OSRM, with clickable turn-by-turn route details.
- Nearby Capital Bikeshare stations via CityBikes.
- Nearby Bird scooters via Arlington's public GBFS feed.
- Metro and Open Nearby are hidden while those integrations are out of service.
- Auto light/dark mode that switches at sunrise and sunset, plus manual light/dark settings.
- Page permission prompts for location, camera, microphone, notifications, persistent storage, fullscreen, and screen wake lock.
- A kiosk-friendly portrait layout for a 1080x1920 display.

## Data Notes

This dashboard does not use fallback sample values. If a live source is temporarily offline, rate-limited, lacks CORS support, or requires configuration, the card keeps its last good data when it has one and otherwise shows a calm updating state.

GitHub Pages is served over HTTPS. Browser geolocation must be allowed for true current-location loading. Fully Kiosk Browser requires its PLUS geolocation setting for HTML geolocation; without that, enter fallback coordinates in the custom display settings dialog so the device can still use live data feeds without committing a location to GitHub. The neighborhood map is a bundled image based on OpenStreetMap geometry, so it never requests external map tiles or displays a map-provider API error. Its car layer samples one VDOT 511/INRIX traffic tile every two minutes, caches the last result, and uses that result to vary both car count and animation speed. OpenStreetMap attribution remains available in Settings instead of covering the map. The Arlington scooter feed is read directly from Bird's public HTTPS GBFS endpoint, without a third-party CORS proxy.

## Configure On The Custom Display

Open the dashboard, tap the gear button, and set:

- Location label
- Theme mode
- Refresh interval
- Mobility radius
- Optional fallback latitude and longitude
- Optional photo URL override; leave it empty to use automatic weather/time scenes

Those settings are stored in the display browser's local storage, not in this public repository.

Use the Permissions button to request browser-level kiosk permissions for this page. Android or Fully Kiosk may still require app-level permission settings outside this static page.

For kiosk setup over ADB, the same device-only settings can be saved by opening a one-time URL. Put the settings after `#` rather than `?`: browsers never send the fragment to the server, so private values stay out of the host's request logs (`?` query links still work):

```text
https://YOUR_USER.github.io/YOUR_REPO/#saveLocalSettings=1&locationLabel=Home&fallbackLat=LATITUDE&fallbackLon=LONGITUDE&mapCenter=LATITUDE,LONGITUDE&destinations=DESTINATIONS
```

- `mapCenter` is the center of the bundled map image, used to sample live VDOT traffic. Without it, the cars still animate from the demand model.
- `destinations` lists the drive-time cards as URL-encoded `Name|lat|lon|via` entries separated by `;`. `via` is optional: `oldDominion`, `us50` or `dulles` routes the estimate through public toll-free waypoints.
- `scripts/render_map_options.py` reads the same center from the `HEARTH_MAP_CENTER="lat,lon"` environment variable.

The page saves the allowed settings locally, then strips them from the address bar. Use real coordinates and destinations only on the private display device, never in commits; `scripts/smoke.js` fails if precise coordinates appear in `app.js`. Reset in Settings clears them too.

## Rate-Limit Budget

The dashboard enforces a minimum 5-minute general refresh and keeps provider-specific requests inside published public limits:

- Open-Meteo weather and air quality: 2 calls every 5 minutes, about 576/day, below the free non-commercial limit of 10,000/day, 5,000/hour, and 600/minute.
- OSRM demo routing: 8 route calls every 5 minutes, paced one at a time with a 1.1-second delay, under the 1 request/second demo-server policy.
- CityBikes: 1 Capital Bikeshare request every 5 minutes, about 12/hour, below the 300/hour public API limit.
- Bird GBFS direct from the operator: 1 request every 5 minutes, matching the GBFS expectation that near-realtime vehicle feeds be no more than 5 minutes stale.
- The bundled map image makes no recurring network requests.
- GitHub Pages update check: 1 lightweight HTML check per minute, far below the 100 GB/month soft bandwidth limit for a single private kiosk display.

## TV Screensaver

`tv/` is a landscape (1920x1080) version of the display for a Fire TV screensaver. It uses the same scene photos, weather logic, glass styling, trash-day pill and build-marker auto-reload as the wall display, and the same rules: no keys, no committed location, last good data instead of samples.

It is shown by a small Android screensaver app (in the separate `firetv-mcp` project) that loads `https://YOUR_USER.github.io/YOUR_REPO/tv/`. Device-only settings use the same one-time URL pattern; the app's ADB config receiver applies them without taking over the screen:

```text
https://YOUR_USER.github.io/YOUR_REPO/tv/?saveLocalSettings=1&locationLabel=Home&fallbackLat=LATITUDE&fallbackLon=LONGITUDE&statusUrls=DellRugged=http://127.0.0.1:8791/,Home%20lab=http://127.0.0.1:8792/
```

`statusUrls` is optional. It is a comma-separated list of `Name=URL` entries, one for each computer running a status agent (`homelab/status-agent.ps1`). Each computer serves its status on its own 127.0.0.1 port and maps that port onto the TV with its own `adb reverse`. Offline computers are hidden from the TV, and their cards return as soon as the status agent reports again. The remaining card fills the computer area; if none are online, the whole computer area is hidden. Each card shows CPU (with a 24-hour trend), GPU, RAM (used / total), disk space, internet (latency, connection, link speed, throughput with a 24-hour trend), power, restarts today with the last shutdown cause, and Windows Update status (restart pending, failures this week, last install). A computer on battery turns its card red with Windows' estimate of the time left. An AI usage card beside the clock shows how much of the Codex and Claude Code plan limits is left (5-hour and weekly), as reported by the home lab's `homelab/ai-usage.ps1` task. A Fire TV health card (Wi-Fi, storage, ADB links) is off by default; `showTvCard=true` turns it back on, together with the agent's `-TvStats` switch. CPU temperature is not shown, because Windows exposes no real sensor on these laptops without a third-party driver. Without `statusUrls` the cards stay hidden. The weather card also shows rain in inches for today and the next 7 days, and the forecast cards show rain amounts. Bump the TV page's `custom-display-build`, `tv.css?v=` and `tv.js?v=` together, separately from the wall display's build.

The TV page is clickable. With the Fire TV remote in the Hearth TV app, the first press shows a highlight. The arrows move it between cards, and OK opens a detail panel: the next 24 hours for the weather card or an hour, a full day for a forecast day, 24-hour CPU, download and upload charts for a computer, and exact reset times for AI usage. On the clock, OK steps through the scene photos, and the live scene returns after five minutes. Left and right step through hours, days or computers inside a panel. OK or Back closes it, and it also closes itself after two minutes. The highlight hides after 20 idle seconds. Clicks and taps do the same in a browser. The screensaver itself stays non-interactive, so any key still dismisses it.

## Deploy Notes

After the page has loaded this release once, it checks the deployed dashboard every minute and automatically reloads when the `custom-display-build` marker in `index.html` changes. Bump the `custom-display-build` value plus the `styles.css?v=...` and `app.js?v=...` query strings together for each dashboard deploy so the display picks up the new build without a manual refresh.

Run the smoke checks before deploying:

```text
node scripts/smoke.js
```
