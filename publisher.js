
(() => {
  const periods = ["daily", "weekly", "monthly"];
  function nextPeriod(current) {
    return periods[(periods.indexOf(current) + 1) % periods.length];
  }
  let archive = null;
  const knownSizes = {daily: 6, weekly: 4, monthly: 6};
  const et = new Intl.DateTimeFormat("en-US", {timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"});
  function ingest(report) {
    const snapshot = report?.archive;
    const age = Date.now() - Date.parse(snapshot?.checked_at);
    if (!snapshot || !(age >= -60000 && age < 12 * 3600000) || !Number.isSafeInteger(snapshot.total) || snapshot.total <= 0) return;
    if (archive && Date.parse(archive.checked_at) > Date.parse(snapshot.checked_at)) return;
    for (const period of periods) {
      const group = snapshot.counts?.[period];
      if (!Array.isArray(group) || group.length !== knownSizes[period] || !group.every((item, i) =>
        typeof item?.label === "string" && /^\d{4}-\d\d-\d\d$/.test(item.key) && Number.isSafeInteger(item.count) && item.count >= 0 &&
        (i === 0 || item.key > group[i - 1].key))) return;
    }
    archive = snapshot;
  }
  function activeArchive(now = new Date()) {
    return archive && +now - Date.parse(archive.checked_at) < 12 * 3600000 ? archive : null;
  }
  function latest(views) {
    return views.filter(Boolean).map((status) => status.ai_usage?.publisher || status.publisher)
      .filter((value) => {
        const age = Date.now() - Date.parse(value?.checked_at);
        return age >= -60000 && age < 20 * 60000;
      }).sort((a, b) => Date.parse(b.checked_at) - Date.parse(a.checked_at))[0];
  }
  function render(root, options = {}) {
    const data = activeArchive();
    const period = periods.includes(options.period) ? options.period : "daily";
    const weekly = period === "weekly";
    const monthly = period === "monthly";
    root.dataset.period = period;
    if (options.totalTarget) options.totalTarget.textContent = data
      ? data.total.toLocaleString("en-US") + " total" : "Total unavailable";
    const caption = document.createElement("span");
    caption.className = "publisher-count-caption";
    const periodName = monthly ? "Monthly" : weekly ? "Weekly" : "Daily";
    const age = data ? Date.now() - Date.parse(data.checked_at) : 0;
    caption.textContent = periodName + " · " + (monthly ? "Archive dates (ET)" : "Published articles (ET)") +
      (!data ? " · Unavailable" : age >= 30 * 60000 ? " · As of " + et.format(new Date(data.checked_at)) : "");
    const days = data ? data.counts[period] : [];
    const today = days[days.length - 1]?.key;
    const cells = days.map((day) => {
      const isToday = day.key === today;
      const item = document.createElement("span");
      item.className = "publisher-count-day" + (isToday ? " is-today" : "");
      const date = document.createElement("time");
      date.dateTime = day.key;
      date.textContent = day.label;
      if (isToday) date.setAttribute("aria-label", (monthly ? "Month to date, " : weekly ? "This week, " : "Today, ") + day.label);
      const count = document.createElement("strong");
      count.textContent = day.count === null ? "—" : day.count;
      if (options.todayMarker) {
        if (isToday) {
          const marker = document.createElement("small");
          marker.className = "publisher-today-marker";
          marker.textContent = monthly ? "Month to date" : weekly ? "This week" : "Today";
          item.append(marker);
        }
        item.append(count, date);
      } else item.append(date, count);
      return item;
    });
    while (root.firstChild) root.removeChild(root.firstChild);
    root.append(caption, ...cells);
  }
  window.TysonsStatus = {latest, ingest, render, nextPeriod};
})();

