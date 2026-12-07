(() => {
  "use strict";
  const root = document.getElementById("wallOps");
  if (!root) return;
  const key = "hearth-wall-ops-v1";
  const labels = { 8791: "Dell Rugged", 8792: "HomeLab" };
  function ports(value) {
    return [...new Set(String(value || "").split(",").map((s) => s.trim()).filter((s) => Object.prototype.hasOwnProperty.call(labels, s)))];
  }
  let configured = [];
  const params = new URLSearchParams(location.hash.slice(1));
  const setup = params.get("ops");
  try {
    if (setup !== null) {
      localStorage.setItem(key, ports(setup).join(","));
      history.replaceState(null, "", location.pathname + location.search);
    }
    configured = ports(localStorage.getItem(key));
  } catch (_) {
    if (setup !== null) configured = ports(setup);
  }
  if (!configured.length) return;
  root.hidden = false;
  const machineRegion = root.querySelector("[data-ops-machines]");
  const aiRegion = root.querySelector("[data-ops-ai]");
  const elapsed = (s) => Number.isFinite(s) ? (s >= 86400 ? Math.floor(s / 86400) + "d " : "") + Math.floor(s % 86400 / 3600) + "h " + Math.floor(s % 3600 / 60) + "m" : "—";
  const n = (v) => typeof v === "number" && Number.isFinite(v);
  const pct = (v) => n(v) ? Math.round(v) + "%" : "—";
  const gb = (v) => n(v) ? v.toFixed(v < 10 ? 1 : 0) + " GB" : "—";
  function node(type, cls, value) {
    const el = document.createElement(type);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  }
  function pair(target, label, value) {
    const row = node("div", "ops-row");
    row.append(node("span", "ops-label", label), node("strong", "", value));
    target.append(row);
  }
  function timestamp(value) {
    const date = new Date(value);
    if (!value || !Number.isFinite(+date)) return "";
    const today = new Date().toDateString() === date.toDateString();
    return date.toLocaleString([], { ...(today ? {} : { weekday: "short" }), hour: "numeric", minute: "2-digit" });
  }
  function age(value) {
    return Date.now() - Date.parse(value);
  }
  function machine(port, data) {
    const card = node("article", "ops-card");
    const head = node("header", "ops-head");
    const live = data && data.online !== false && age(data.generated_at) >= -60000 && age(data.generated_at) < 180000;
    head.append(node("h3", "", labels[port]), node("span", live ? "ops-online" : "ops-offline", live ? "Online" : "Not reporting"));
    card.append(head);
    if (!live) {
      card.append(node("p", "ops-note", "Waiting for the local status connection."));
      return card;
    }
    const stats = node("div", "ops-stats");
    pair(stats, "CPU", pct(data.cpu_percent));
    pair(stats, "GPU", pct(data.gpu_percent));
    pair(stats, "RAM used", pct(data.memory?.percent));
    pair(stats, "Disk free", gb(data.disk?.free_gb));
    pair(stats, "Uptime", elapsed(data.uptime_seconds));
    pair(stats, "Internet", data.network?.internet ? (n(data.network.latency_ms) ? data.network.latency_ms + " ms" : "Connected") : "Offline");
    if (data.power?.has_battery) pair(stats, data.power.plugged_in ? "Plugged in" : "On battery", pct(data.power.battery_percent));
    if (data.updates?.restart_pending === true) pair(stats, "Windows", "Restart pending");
    card.append(stats);
    return card;
  }
  function aiCard(title, data, fallback) {
    const card = node("article", "ops-card");
    card.append(node("h3", "", title));
    const stats = node("div", "ops-stats");
    if (!data || data.error) card.append(node("p", "ops-note", fallback));
    else {
      for (const [label, limit] of [["5-hour", data.five_hour], ["Weekly", data.weekly]]) {
        const reset = timestamp(limit?.resets_at);
        const beforeReset = Date.parse(limit?.resets_at) > Date.now();
        const left = beforeReset && n(limit?.used_percent) ? Math.max(0, Math.min(100, 100 - limit.used_percent)) : null;
        const value = left === null ? "Awaiting reading" : pct(left) + " left";
        pair(stats, label, value);
        if (reset && beforeReset) pair(stats, "Resets", reset);
      }
      card.append(stats);
    }
    return card;
  }
  async function read(port) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch("http://127.0.0.1:" + port + "/api/status", { cache: "no-store", credentials: "omit", signal: controller.signal });
      if (!response.ok) return null;
      return await response.json();
    } catch (_) { return null; }
    finally { clearTimeout(timer); }
  }
  function replace(target, children) {
    while (target.firstChild) target.removeChild(target.firstChild);
    for (const child of children) target.appendChild(child);
  }
  let inFlight = false;
  async function refresh() {
    if (inFlight) return;
    inFlight = true;
    try {
      const data = await Promise.all(configured.map(read));
      replace(machineRegion, configured.map((p, i) => machine(p, data[i])));
      const usage = data.map((x) => x?.ai_usage).filter((x) => x && age(x.checked_at) >= -60000 && age(x.checked_at) < 5400000).sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at))[0];
      replace(aiRegion, [aiCard("Codex", usage?.codex, "Waiting for a current usage reading."), aiCard("Claude Code", usage?.claude, "Waiting for a current usage reading.")]);
    } finally { inFlight = false; }
  }
  refresh();
  setInterval(refresh, 30000);
})();
