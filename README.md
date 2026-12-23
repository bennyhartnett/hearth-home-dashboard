# Custom Home Dashboard

A static GitHub Pages dashboard for a wall-mounted Android display running Fully Kiosk Browser.

The page is intentionally safe for a public repo:

- No API keys are required for the weather card.
- No device IP addresses, serials, pairing codes or ADB keys are stored here. The device setup notes below use placeholders.
- No device location, local network URLs, pairing codes, or private tokens are committed.

## What It Shows

- Current weather from Open-Meteo.
- Animated weather/time-of-day scene and automatic photo selection based on dominant weather plus sunrise/sunset-aware time buckets. Cloudy, foggy, rainy, snowy, icy, and stormy conditions receive dedicated time-aware scenes; clear daytime scenes follow the calendar season. The display also reacts to recent rain, first frost, unhealthy air, July Fourth, Halloween, and December evenings.
- Clickable scene photo carousel that reverts to the automatic weather/time image after five minutes.
- Rotating overnight specialty-art pool from midnight through 4:59 AM, including night vision, thermal, radar, LiDAR, blueprint, miniature, noir, infrared, VHS, watercolor, and other treatments.
- A clickable Swiss-modern black-and-white map of the home's neighborhood, rendered from real OpenStreetMap geometry, with connected edge-to-edge routes that honor one-way streets and roundabouts. Traffic density follows a separate weekday/weekend demand model, while per-road speed and blue/yellow/red congestion states follow VDOT 511 and require two consecutive readings before changing. Single-color car silhouettes occupy directional lane offsets, enter or leave only beyond the frame, and use alternating intersection right-of-way phases. Clicking the map inverts its black-and-white base without recoloring the cars or home icon.
- Toll-free route estimates via OSRM, with clickable turn-by-turn route details.
- The active 3D print, only while one is running: percent done, time left, finish time, layer, temperatures and live webcam video that opens larger when tapped. It comes from the same local status agent as the computer cards (`printer` in `/api/status`, plus `/api/printer.mjpg` for video and `/api/printer.jpg` for a still if the video fails), so no printer address, key or picture is stored in this repo or sent through it. The TV shows the same card, which opens with OK on the remote.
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

## The Display Hardware: Getting Past The Hearth Firmware

The wall display is a Hearth Display, a family-calendar panel that ships locked to Hearth's own app. This section records how it was turned into a plain Android kiosk that only shows this dashboard, what fought back, and how to recover it. It covers the work done May 2–6, 2026.

Network details (IP address, ports, device serial, pairing codes) are deliberately left out. `DISPLAY_IP` below means the display's address on the home network.

### What is inside

| Item | Value |
| --- | --- |
| Board | Rockchip RK3566 (`ro.product.model` = `rk3568`, product `rk3566_r`) |
| OS | Android 11, build `RQ3A.211001.001`, `arm64-v8a` |
| Screen | 1080x1920 portrait, density 160 |
| Build type | `userdebug`, `ro.debuggable=1`, SELinux Permissive, verified boot `orange`. `adb root` and `adb remount` work without any exploit. |
| Hearth packages | `com.nativeapp`: the Hearth app (v2.73.1 at the time). `com.hearth.hmf`: Hearth's installer/updater. `com.hearthwifimanagement`: Wi-Fi setup. |
| Lockdown | No device owner and no lock-task mode. The Hearth app just relaunches itself on top. |

### 1. Turn on ADB (no USB needed)

1. On the display: gear icon → Display Settings → Advanced Settings → System → About, then tap **Build number** 7 times.
2. Back in System → **Developer options**, turn on **Wireless debugging**, then tap **Pair device with pairing code**.
3. Install Google's Android platform-tools on the laptop, and pair with the IP:port and one-time code shown on screen. The connect port differs from the pairing port, so use mDNS to find it:

```powershell
adb pair DISPLAY_IP:PAIRING_PORT          # enter the 6-digit code
adb mdns services                          # look for _adb-tls-connect._tcp DISPLAY_IP:CONNECT_PORT
adb connect DISPLAY_IP:CONNECT_PORT
adb devices -l                             # model:rk3568
```

### 2. Get the Hearth app out of the way

- A sideloaded app (F-Droid) opened, then the Hearth app immediately took the screen back.
- `am force-stop com.nativeapp` was not enough: it restarts itself.
- Installing a real launcher ([KISS](https://f-droid.org/packages/fr.neamar.kiss/)) made Android resolve HOME to KISS, but the Hearth app still came back on top.
- What worked: disable the Hearth app for user 0. It is reversible, and nothing is uninstalled:

```powershell
adb shell pm disable-user --user 0 com.nativeapp
adb shell am start -a android.intent.action.MAIN -c android.intent.category.HOME
```

Leave `com.hearthwifimanagement` enabled, or the display can lose its Wi-Fi setup.

### 3. Browser and kiosk app

- **Fully Kiosk Browser** (`de.ozerov.fully`), from the official APK on fully-kiosk.com, shows this dashboard. Start URL: the GitHub Pages URL. Fully cannot act as the HOME app, so KISS stays HOME as a fallback.
- The system WebView that Fully uses is old (**version 83**). **Fennec F-Droid** (`org.mozilla.fennec_fdroid`) was installed as a fallback browser with its own engine. Test any modern web feature on WebView 83 before relying on it.
- The free Fully build blocks HTML geolocation (that is a PLUS feature), even with Android location permission granted. Hence the device-only fallback coordinates in the setup link above. Location app-ops were still granted:

```powershell
adb shell appops set de.ozerov.fully FINE_LOCATION allow
adb shell appops set de.ozerov.fully COARSE_LOCATION allow
```

- Private values such as API keys can be written straight into the page's `localStorage` through the WebView DevTools socket, so they never appear in a URL or a commit. Find the socket with `adb shell cat /proc/net/unix | grep webview_devtools`, then forward it and open `chrome://inspect` (or the forwarded port) on the laptop:

```powershell
adb forward tcp:9223 localabstract:webview_devtools_remote_PID
```

### 4. The Hearth updater brought its app back (May 5)

After several days of working, the display was back on the Hearth screen. The cause was `com.hearth.hmf`, Hearth's updater: it had pushed an update to `com.nativeapp` that afternoon, and the update re-enabled the app. The same event also turned Wireless debugging off. The display still answered ping, but no TCP port was open at all, so getting back in meant re-pairing from the screen.

Fix: disable the updater too, and close every other install path so only ADB from the laptop can install or update anything:

```powershell
adb shell pm disable-user --user 0 com.nativeapp
adb shell pm disable-user --user 0 com.hearth.hmf
adb shell pm disable-user --user 0 org.fdroid.fdroid
adb shell appops set org.fdroid.fdroid REQUEST_INSTALL_PACKAGES ignore
adb shell appops set org.mozilla.fennec_fdroid REQUEST_INSTALL_PACKAGES ignore
adb shell appops set de.ozerov.fully REQUEST_INSTALL_PACKAGES ignore
adb shell settings put global ota_disable_automatic_update 1
adb shell settings put global package_verifier_enable 0
adb shell settings put global stay_on_while_plugged_in 7
```

Check with `adb shell pm list packages -d`: the list should include `com.nativeapp`, `com.hearth.hmf` and `org.fdroid.fdroid`.

### 5. Open the dashboard on boot

Fully's own `launchOnBoot` setting was `false`, which is why reboots landed elsewhere. Fully rewrites its preferences file while it runs, so an edit only sticks if Fully is stopped first. Edit as root, and keep the file's owner:

```powershell
adb root
adb shell am force-stop de.ozerov.fully
adb shell "sed -i '/name=\"launchOnBoot\"/s/value=\"false\"/value=\"true\"/' /data/data/de.ozerov.fully/shared_prefs/de.ozerov.fully_preferences.xml"
```

The same file holds `startURL`, `kioskHomeStartURL` and `loadCurrentPageOnReload`. The boot script below re-applies all of them every 5 minutes.

### 6. Keep ADB open through reboots

Android 11's Wireless debugging is a poor fit for an always-on kiosk: it picks a random port, and it came back off after updates and reboots. These attempts failed:

- `setprop persist.adb.tcp.port 5555` plus `adb tcpip 5555` worked until the next reboot, then nothing listened. This build ignores those properties at boot.
- Leaving the Wireless debugging toggle on (`adb_wifi_enabled=1`) shows an "Allow wireless debugging on this network?" dialog on every boot, on top of the dashboard.

What worked: the firmware already ships a **root boot hook**. `/system/etc/init/myrc.rc` starts `/system/bin/startonboot.sh` as root once `dev.bootcomplete=1`:

```text
service runapp /system/bin/startonboot.sh
        class main
        seclabel u:r:su:s0
        user root
        group root
        oneshot
        disabled

on property:dev.bootcomplete=1
       start runapp
```

Stock, that script only grants location permissions to the Hearth apps. It was replaced with a watchdog that does the following:

- Forces classic ADB-over-TCP on fixed port **5555** and restarts `adbd`. It keeps `adb_wifi_enabled=0`, so the boot dialog never appears.
- Keeps `com.nativeapp`, `com.hearth.hmf` and F-Droid disabled, and keeps OTA auto-update off.
- Re-applies Fully's boot and Start URL preferences.
- Launches Fully to the dashboard after boot.
- After **10 minutes with no touch**, brings the dashboard back if anything else is in front. It checks every 30 seconds, and waits at least 10 minutes between relaunches.
- Logs to `/data/local/tmp/custom-display-watchdog.log`.

Install or update it (`/system` is read-only again after every reboot, so remount each time):

```powershell
adb root
adb remount
adb shell 'cp /system/bin/startonboot.sh /system/bin/startonboot.sh.bak.custom-display-$(date +%Y%m%d%H%M%S)'
adb push startonboot.sh /system/bin/startonboot.sh
adb shell 'chown root:shell /system/bin/startonboot.sh && chmod 755 /system/bin/startonboot.sh && sh -n /system/bin/startonboot.sh'
```

Lessons from testing:

- Idle time has to come from `dumpsys power` (`mLastUserActivityTime`). The input queue ages in `dumpsys input` reset on their own, because the board generates periodic input-like events.
- The relaunch cooldown must not block the first return after boot.
- The watchdog runs as `sh`, so `ps | grep startonboot` will not find it. Check `getprop init.svc.runapp` and the log instead.
- Run ADB commands one at a time. Parallel calls race the ADB server, and `adb root` restarts `adbd`, dropping any other open sessions.

Checked on May 6, 2026 by rebooting several times:

- ADB came back on `DISPLAY_IP:5555` with no pairing.
- Fully opened the dashboard.
- The Hearth packages stayed disabled.
- With Settings left open, the dashboard returned after 10 idle minutes.

The laptop still had trusted ADB access to the display on December 7, 2026.

<details>
<summary>Boot watchdog as installed on the device (<code>/system/bin/startonboot.sh</code>)</summary>

```sh
#!/system/bin/sh

CUSTOM_URL="https://bennyhartnett.github.io/hearth-home-dashboard/"
FULLY_PACKAGE="de.ozerov.fully"
NATIVE_PACKAGE="com.nativeapp"
UPDATER_PACKAGE="com.hearth.hmf"
FDROID_PACKAGE="org.fdroid.fdroid"
IDLE_RETURN_MS=600000
RETURN_COOLDOWN_SECONDS=600
CHECK_SECONDS=30
LOG_FILE="/data/local/tmp/custom-display-watchdog.log"
FULLY_PREFS="/data/data/de.ozerov.fully/shared_prefs/de.ozerov.fully_preferences.xml"

log_line() {
  echo "$(date '+%Y-%m-%d %H:%M:%S') $*" >> "$LOG_FILE"
}

safe_settings_put() {
  settings put "$1" "$2" "$3" >/dev/null 2>&1
}

disable_package() {
  pm disable-user --user 0 "$1" >/dev/null 2>&1
}

ensure_device_policy() {
  safe_settings_put global development_settings_enabled 1
  safe_settings_put global adb_enabled 1
  safe_settings_put global adb_wifi_enabled 0
  safe_settings_put global ota_disable_automatic_update 1
  safe_settings_put global stay_on_while_plugged_in 7
  safe_settings_put secure location_mode 3

  setprop persist.adb.tcp.port 5555
  setprop persist.service.adb.tcp.port 5555
  setprop service.adb.tcp.port 5555

  disable_package "$NATIVE_PACKAGE"
  disable_package "$UPDATER_PACKAGE"
  disable_package "$FDROID_PACKAGE"

  svc wifi enable >/dev/null 2>&1
  am broadcast -a hearth.navbar.hide >/dev/null 2>&1
  content insert --uri content://settings/system --bind name:s:accelerometer_rotation --bind value:i:0 >/dev/null 2>&1
}

ensure_fully_preferences() {
  [ -f "$FULLY_PREFS" ] || return

  sed -i '/name="launchOnBoot"/s/value="false"/value="true"/' "$FULLY_PREFS"
  sed -i '/name="kioskHomeStartURL"/s/value="false"/value="true"/' "$FULLY_PREFS"
  sed -i '/name="loadCurrentPageOnReload"/s/value="true"/value="false"/' "$FULLY_PREFS"
  sed -i '/name="startURL"/c\    <string name="startURL">https://bennyhartnett.github.io/hearth-home-dashboard/</string>' "$FULLY_PREFS"
  chown u0_a74:u0_a74 "$FULLY_PREFS" >/dev/null 2>&1
  chmod 660 "$FULLY_PREFS" >/dev/null 2>&1
}

custom_url_with_stamp() {
  echo "${CUSTOM_URL}?customDisplayLaunch=$(date +%s)"
}

launch_custom_display() {
  am start -a android.intent.action.VIEW -d "$(custom_url_with_stamp)" "$FULLY_PACKAGE" >/dev/null 2>&1
  log_line "launched custom display"
}

top_is_custom_display() {
  dumpsys activity activities 2>/dev/null | grep -m 1 -E 'mResumedActivity|ResumedActivity' | grep -q "${FULLY_PACKAGE}/.FullyActivity"
}

idle_age_ms() {
  local age
  age="$(dumpsys power 2>/dev/null | grep -m 1 'mLastUserActivityTime=' | sed -n 's/.*(\([0-9][0-9]*\) ms ago).*/\1/p')"
  if [ -z "$age" ]; then
    age="$(dumpsys input 2>/dev/null | grep -o 'age=[0-9]*ms' | sed 's/age=//;s/ms//' | sort -n | head -1)"
  fi
  if [ -z "$age" ]; then
    echo 999999999
  else
    echo "$age"
  fi
}

wait_for_boot_complete() {
  while [ "$(getprop sys.boot_completed)" != "1" ] && [ "$(getprop dev.bootcomplete)" != "1" ]; do
    sleep 5
  done
}

wait_for_boot_complete
log_line "boot watchdog started"

ensure_device_policy
setprop ctl.restart adbd
sleep 20

ensure_fully_preferences
launch_custom_display
last_return=0
last_policy_check="$last_return"

while true; do
  now="$(date +%s)"

  if [ $((now - last_policy_check)) -ge 300 ]; then
    ensure_device_policy
    ensure_fully_preferences
    last_policy_check="$now"
  fi

  idle_age="$(idle_age_ms)"
  if [ "$idle_age" -ge "$IDLE_RETURN_MS" ] && [ $((now - last_return)) -ge "$RETURN_COOLDOWN_SECONDS" ] && ! top_is_custom_display; then
    launch_custom_display
    last_return="$now"
  fi

  sleep "$CHECK_SECONDS"
done
```

`u0_a74` is the Fully Kiosk app's user on this device. Check it with `adb shell stat -c %U /data/data/de.ozerov.fully` after a reinstall.

</details>

### Daily use and recovery

```powershell
adb connect DISPLAY_IP:5555
adb shell dumpsys activity activities | findstr ResumedActivity      # should be de.ozerov.fully/.FullyActivity
adb shell screencap -p /sdcard/screen.png; adb pull /sdcard/screen.png
adb install -r SomeApp.apk                                           # the only update path now
```

- **Port 5555 is closed:** on the display, open Developer options → Wireless debugging → Pair device with pairing code, then pair again as in step 1. Then check the watchdog log.
- **Put the Hearth app back:** run `pm enable com.nativeapp` and `pm enable com.hearth.hmf`, then restore the newest `/system/bin/startonboot.sh.bak.custom-display-*` (after `adb root` and `adb remount`).
- **Avoid uninstalling Hearth packages.** Disabling them is reversible; uninstalling them may not be.
- **A factory reset undoes all of this.** If one happens, start over at step 1.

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
