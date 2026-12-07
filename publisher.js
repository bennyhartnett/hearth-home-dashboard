
(() => {
  const url = "https://bennyhartnett.github.io/tysons-times-content/index.json";
  const eastern = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" });
  const label = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  let rows, fetched = 0, running = null;
  function dayKey(d) {
    const parts = Object.fromEntries(eastern.formatToParts(d).map(({type, value}) => [type, value]));
    return parts.year + "-" + parts.month + "-" + parts.day;
  }
  function series(data, now = new Date()) {
    const today = dayKey(now);
    const midnight = +new Date(today + "T00:00:00Z");
    const days = Array.from({length: 6}, (_, offset) => {
      const date = new Date(midnight - offset * 86400000);
      return {key: date.toISOString().slice(0, 10), label: label.format(date), count: data ? 0 : null};
    });
    if (!data) return days;
    const map = new Map(days.map((d) => [d.key, d]));
    for (const row of data) {
      const day = map.get(row.date);
      if (day) day.count++;
    }
    return days;
  }
  function weeklySeries(data, now = new Date()) {
    const today = dayKey(now);
    const date = new Date(today + "T00:00:00Z");
    const dayMs = 86400000;
    const monday = +date - ((date.getUTCDay() + 6) % 7) * dayMs;
    return Array.from({length: 4}, (_, offset) => {
      const start = new Date(monday - offset * 7 * dayMs);
      const end = new Date(+start + 6 * dayMs);
      const key = start.toISOString().slice(0, 10);
      const endKey = offset === 0 ? today : end.toISOString().slice(0, 10);
      return {key, label: label.format(start) + " – " + label.format(end),
        count: data ? data.filter(row => row.date >= key && row.date <= endKey).length : null};
    });
  }
  function parse(data) {
    if (!Array.isArray(data) || !data.length) throw new Error("Invalid public article index");
    const ids = new Map();
    for (const {id, date, title} of data) {
      if (typeof id !== "string" || !id.trim() || typeof date !== "string" || !/^\d{4}-\d\d-\d\d$/.test(date) ||
            !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date || typeof title !== "string" || !title.trim()) {
        throw new Error("Invalid public article row");
      }
      if (ids.has(id) && ids.get(id).date !== date) throw new Error("Conflicting public dates");
      if (!ids.has(id)) ids.set(id, {date, title});
    }
    return [...ids.values()];
  }
  function latest(views) {
    return views.filter(Boolean).map((status) => status.ai_usage?.publisher || status.publisher)
      .filter((value) => {
        const age = Date.now() - Date.parse(value?.checked_at);
        return age >= -60000 && age < 20 * 60000;
      }).sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at))[0];
  }
  async function get() {
    if (rows && Date.now() - fetched < 5 * 60000) return rows;
    if (!running) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      running = fetch(url, {credentials: "omit", cache: "no-store", signal: controller.signal}).then((r) => {
        if (!r.ok) throw new Error("Public index unavailable");
        return r.json();
      }).then((data) => {
        rows = parse(data);
        fetched = Date.now();
        return rows;
      }).catch(() => null).finally(() => {
        clearTimeout(timer);
        running = null;
      });
    }
    return running;
  }
  const renderSequence = new WeakMap();
  async function render(root, options = {}) {
    const sequence = (renderSequence.get(root) || 0) + 1;
    renderSequence.set(root, sequence);
    const data = await get();
    if (renderSequence.get(root) !== sequence) return;
    const weekly = options.period === "weekly";
    if (options.period) root.dataset.period = options.period;
    if (options.totalTarget) options.totalTarget.textContent = data
      ? data.length.toLocaleString("en-US") + " total" : "Total unavailable";
    const caption = document.createElement("span");
    caption.className = "publisher-count-caption";
    caption.textContent = "Articles by publication date (ET)" + (!data ? " · Feed unavailable" : "");
    if (options.period) caption.textContent = (weekly ? "Weekly" : "Daily") +
      " · Published articles (ET)" + (data ? "" : " · Feed unavailable");
    const days = weekly ? weeklySeries(data) : series(data);
    const today = days[0].key;
    if (options.chronological) days.reverse();
    const cells = days.map((day) => {
      const isToday = day.key === today;
      const item = document.createElement("span");
      item.className = "publisher-count-day" + (isToday ? " is-today" : "");
      const date = document.createElement("time");
      date.dateTime = day.key;
      date.textContent = day.label;
      if (isToday) date.setAttribute("aria-label", (weekly ? "This week, " : "Today, ") + day.label);
      const count = document.createElement("strong");
      count.textContent = day.count === null ? "—" : day.count;
      if (options.todayMarker) {
        if (isToday) {
          const marker = document.createElement("small");
          marker.className = "publisher-today-marker";
          marker.textContent = weekly ? "This week" : "Today";
          item.append(marker);
        }
        item.append(count, date);
      } else item.append(date, count);
      return item;
    });
    while (root.firstChild) root.removeChild(root.firstChild);
    root.append(caption, ...cells);
  }
  window.TysonsStatus = {latest, render, parse, series, weeklySeries};
})();

