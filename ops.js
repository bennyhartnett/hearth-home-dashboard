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
  function brand(file) {
    const img = node("img", "ops-brand");
    img.src = "brand/" + file + ".svg" + (file === "dell" ? "?v=16" : "");
    img.alt = "";
    return img;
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
    const details = node("details", "ops-details");
    details.dataset.port = port;
    const head = node("summary", "ops-head");
    const live = data && data.online !== false && age(data.generated_at) >= -60000 && age(data.generated_at) < 180000;
    head.append(brand("dell"), node("strong", "ops-title", labels[port]), node("span", live ? "ops-online" : "ops-offline", live ? "Online" : "Not reporting"));
    details.append(head);
    card.append(details);
    const body = node("div", "ops-more glass");
    if (!live) {
      body.append(node("p", "ops-note", "Waiting for the local status connection."));
      details.append(body);
      return card;
    }
    const stats = node("div", "ops-stats ops-machine-stats");
    pair(stats, "CPU", pct(data.cpu_percent));
    pair(stats, "RAM", pct(data.memory?.percent));
    pair(stats, "Disk free", gb(data.disk?.free_gb));
    pair(stats, "Internet", data.network?.internet ? (n(data.network.latency_ms) ? data.network.latency_ms + " ms" : "Connected") : "Offline");
    card.append(stats);
    const more = node("div", "ops-stats");
    pair(more, "GPU", pct(data.gpu_percent));
    pair(more, "Uptime", elapsed(data.uptime_seconds));
    pair(more, "RAM used", gb(data.memory?.used_gb) + " / " + gb(data.memory?.total_gb));
    if (data.power?.has_battery) pair(more, data.power.plugged_in ? "Plugged in" : "On battery", pct(data.power.battery_percent));
    const restartCount = data.restarts && n(data.restarts.boots_today) ? Math.max(0, data.restarts.boots_today - 1) : null;
    if (restartCount !== null) pair(more, "Restarts today", String(restartCount));
    if (data.updates?.restart_pending === true) pair(more, "Windows", "Restart pending");
    else if (data.updates) pair(more, "Windows", "No restart pending");
    body.append(more);
    details.append(body);
    return card;
  }
  function aiCard(title, data, fallback) {
    const card = node("article", "ops-card ops-ai-card");
    const header = node("h3", "ops-ai-head");
    header.append(brand(title === "Codex" ? "codex" : "claude-code"), node("span", "", title));
    card.append(header);
    const stats = node("div", "ops-stats");
    if (!data || data.error) card.append(node("p", "ops-note", fallback));
    else {
      for (const [label, limit] of [["5-hour", data.five_hour], ["Weekly", data.weekly]]) {
        const reset = timestamp(limit?.resets_at);
        const beforeReset = Date.parse(limit?.resets_at) > Date.now();
        const left = beforeReset && n(limit?.used_percent) ? Math.max(0, Math.min(100, 100 - limit.used_percent)) : null;
        const row = node("div", "ops-quota");
        row.append(node("span", "ops-label", label), node("strong", "", left === null ? "Awaiting reading" : pct(left) + " left"));
        if (reset && beforeReset) row.append(node("small", "ops-reset", "Resets " + reset));
        stats.append(row);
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
  let publisherPeriod = "daily";
  function renderPublisherCounts() {
    TysonsStatus.render(root.querySelector("[data-publisher-counts]"), {
      chronological: true, todayMarker: true, period: publisherPeriod
    });
  }
  // 3D print: the card appears only while a print is active. Tapping its picture opens a larger live view.
  let print = null;
  const printCard = root.querySelector("[data-print-card]");
  const printView = document.getElementById("printView");
  const printViewPhoto = printView.querySelector(".print-view-photo");
  let printViewTimer = null;
  let printViewClose = null;
  function renderPrintView() {
    if (!print || !print.photoUrl) return printView.close();
    PrinterStatus.photo(printViewPhoto, print);
    const [[, left], , [, layer]] = PrinterStatus.facts(print);
    printView.querySelector("p").textContent = [PrinterStatus.title(print), PrinterStatus.percent(print) + "%", left + " left", "Layer " + layer].join(" · ");
  }
  printCard.addEventListener("click", (event) => {
    if (!event.target.closest(".print-photo") || printView.open) return;
    printView.showModal();
    renderPrintView();
    printViewTimer = setInterval(renderPrintView, 5000);
    printViewClose = setTimeout(() => printView.close(), 120000);
  });
  printView.addEventListener("click", () => printView.close());
  printView.addEventListener("close", () => {
    clearInterval(printViewTimer);
    clearTimeout(printViewClose);
    PrinterStatus.photo(printViewPhoto, null);
  });
  let inFlight = false;
  async function refresh() {
    if (inFlight) return;
    inFlight = true;
    try {
      const data = await Promise.all(configured.map(read));
      print = PrinterStatus.latest(configured.map((p, i) => ({ status: data[i], url: "http://127.0.0.1:" + p + "/" })));
      PrinterStatus.render(printCard, print);
      document.body.classList.toggle("printing", !!print);
      const report = TysonsStatus.latest(data);
      TysonsStatus.ingest(report);
      renderPublisherCounts();
      const status = report?.result === "running" ? "Running" : report?.result === "failed" ? "Last run failed" : "";
      const last = report?.last_success_at ? timestamp(report.last_success_at) : "";
      const next = report?.next_run_at ? timestamp(report.next_run_at) : "";
      const onHome = report?.homepage === "visible" && report.headline ? "On homepage: " + report.headline : "";
      root.querySelector("[data-publisher-status]").textContent = [status, last && "Last success " + last, next && "Next " + next, onHome].filter(Boolean).join(" · ") || "Awaiting lab status";
      const expanded = Array.from(machineRegion.querySelectorAll("details[open]"), (d) => d.dataset.port);
      replace(machineRegion, configured.map((p, i) => machine(p, data[i])));
      machineRegion.querySelectorAll("details").forEach((d) => { d.open = expanded.includes(d.dataset.port); });
      const usage = data.map((x) => x?.ai_usage).filter((x) => x && age(x.checked_at) >= -60000 && age(x.checked_at) < 5400000).sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at))[0];
      replace(aiRegion, [aiCard("Codex", usage?.codex, "Waiting for a current usage reading."), aiCard("Claude Code", usage?.claude, "Waiting for a current usage reading.")]);
    } finally { inFlight = false; }
  }
  refresh();
  setInterval(refresh, 30000);
  setInterval(() => {
    publisherPeriod = TysonsStatus.nextPeriod(publisherPeriod);
    renderPublisherCounts();
  }, 10000);
})();
