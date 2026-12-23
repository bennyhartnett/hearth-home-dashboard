/* Active 3D print, reported by a computer's status agent. Shared by the wall display and the TV. */
(() => {
  "use strict";
  const FRESH_MS = 2 * 60 * 1000;
  const n = (v) => typeof v === "number" && Number.isFinite(v);

  // sources: [{ status, url }], url being that agent's own address. Null unless a print is running now.
  // An agent that misses one poll keeps its last reading until that goes stale, so the card doesn't flicker.
  const seen = {};
  function latest(sources) {
    const live = sources.map(({ status, url }) => {
      if (status) seen[url] = status.printer;
      return { printer: seen[url], url };
    }).filter(({ printer }) => {
      const age = Date.now() - Date.parse(printer?.checked_at);
      return printer?.active === true && age >= -60000 && age < FRESH_MS;
    }).sort((x, y) => Date.parse(y.printer.checked_at) - Date.parse(x.printer.checked_at))[0];
    return live ? { ...live.printer, photoUrl: live.printer.photo ? new URL("api/printer.jpg", live.url).href : "" } : null;
  }

  function duration(seconds) {
    const minutes = Math.max(0, Math.round(seconds / 60));
    if (minutes < 1) return "Under 1 min";
    return minutes < 60 ? minutes + " min" : Math.floor(minutes / 60) + "h " + String(minutes % 60).padStart(2, "0") + "m";
  }

  function heat(reading) {
    if (!n(reading?.actual)) return "—";
    const heating = n(reading.target) && reading.target > 0 && reading.actual < reading.target - 3;
    return Math.round(reading.actual) + (heating ? " → " + Math.round(reading.target) : "") + " °C";
  }

  function title(print) {
    return String(print.file || "3D print").replace(/\.(gcode|gco|g)$/i, "").replace(/[-_]+/g, " ");
  }

  function facts(print) {
    // "Paused" has no honest finish time, so only a running print gets one.
    const running = !/paus/i.test(print.state || "");
    const end = Date.parse(print.checked_at) + print.seconds_left * 1000;
    const timed = n(print.seconds_left);
    return [
      ["Time left", !timed ? "Estimating" : duration(running ? (end - Date.now()) / 1000 : print.seconds_left)],
      ["Done at", timed && running ? new Date(end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—"],
      ["Layer", n(print.layers) ? (n(print.layer) ? print.layer : 0) + " / " + print.layers : "—"],
      ["Elapsed", n(print.seconds_elapsed) ? duration(print.seconds_elapsed) : "—"],
      ["Nozzle", heat(print.nozzle)],
      ["Bed", heat(print.bed)]
    ];
  }

  function percent(print) {
    return n(print.percent) ? Math.max(0, Math.min(100, Math.floor(print.percent))) : 0;
  }

  // Loads the next webcam frame off screen and swaps it in, so the picture never blinks.
  function photo(host, print) {
    host.hidden = !print?.photoUrl;
    if (host.hidden) {
      while (host.firstChild) host.removeChild(host.firstChild);
      return;
    }
    const next = new Image();
    next.alt = "Webcam view of the 3D printer";
    next.onload = () => {
      while (host.firstChild) host.removeChild(host.firstChild);
      host.appendChild(next);
    };
    next.src = print.photoUrl + "?t=" + Date.now();
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // Fills a card in place. The card stays hidden whenever nothing is printing.
  function render(card, print) {
    card.hidden = !print;
    if (!card.firstChild) {
      const main = el("div", "print-main");
      const head = el("header", "print-head");
      const name = el("div", "print-name");
      name.append(el("h3", "", "3D Print"), el("p", "print-file"));
      head.append(name, el("strong", "print-percent"));
      const meter = el("span", "print-meter");
      meter.append(el("span"));
      main.append(head, meter, el("div", "print-facts"));
      const picture = el("button", "print-photo");
      picture.type = "button";
      picture.setAttribute("aria-label", "Enlarge the printer webcam picture");
      card.append(picture, main);
    }
    const picture = card.querySelector(".print-photo");
    photo(picture, print);
    if (!print) return;
    card.classList.toggle("no-photo", picture.hidden);
    const state = print.state && print.state !== "Printing" ? print.state + " · " : "";
    card.querySelector(".print-file").textContent = state + title(print);
    card.querySelector(".print-percent").textContent = percent(print) + "%";
    card.querySelector(".print-meter span").style.width = percent(print) + "%";
    const list = card.querySelector(".print-facts");
    while (list.firstChild) list.removeChild(list.firstChild);
    facts(print).forEach(([label, value]) => {
      const fact = el("div", "print-fact");
      fact.append(el("span", "", label), el("strong", "", value));
      list.append(fact);
    });
  }

  window.PrinterStatus = { latest, render, photo, facts, title, percent };
})();
