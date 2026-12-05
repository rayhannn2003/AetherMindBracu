// shared code for all pages
// all data here is sample data for the round 1 mockup

var weeks = ["Nov 17", "Nov 24", "Dec 1", "Dec 8", "Dec 15", "Dec 22"];

// w = expected rice harvest in tonnes for each of the 6 weeks
var upazilas = [
  { id: "tar", name: "Taraganj", bn: "তারাগঞ্জ", col: 1, row: 0, health: 88, sellers: 62, w: [30, 110, 140, 90, 40, 0] },
  { id: "bad", name: "Badarganj", bn: "বদরগঞ্জ", col: 2, row: 0, health: 85, sellers: 74, w: [0, 60, 150, 180, 100, 30] },
  { id: "gan", name: "Gangachara", bn: "গঙ্গাচড়া", col: 0, row: 1, health: 76, sellers: 41, w: [0, 40, 90, 120, 80, 30] },
  { id: "sad", name: "Rangpur Sadar", bn: "রংপুর সদর", col: 1, row: 1, health: 79, sellers: 38, w: [20, 70, 90, 70, 40, 10] },
  { id: "kau", name: "Kaunia", bn: "কাউনিয়া", col: 2, row: 1, health: 61, sellers: 29, w: [0, 0, 60, 100, 80, 40] },
  { id: "mit", name: "Mithapukur", bn: "মিঠাপুকুর", col: 0, row: 2, health: 90, sellers: 96, w: [70, 160, 200, 140, 60, 10] },
  { id: "pga", name: "Pirgachha", bn: "পীরগাছা", col: 1, row: 2, health: 58, sellers: 33, w: [0, 0, 50, 110, 110, 60] },
  { id: "pgn", name: "Pirganj", bn: "পীরগঞ্জ", col: 0, row: 3, health: 87, sellers: 81, w: [0, 40, 130, 250, 130, 30] }
];

// disease reports: which upazila, where inside the hex, and on which day it came in
var reports = [
  { u: "kau", dx: 8, dy: -6, day: 1 }, { u: "kau", dx: -10, dy: 4, day: 1 },
  { u: "kau", dx: 2, dy: 12, day: 2 }, { u: "kau", dx: -14, dy: -10, day: 2 },
  { u: "kau", dx: 16, dy: 8, day: 3 }, { u: "pga", dx: -6, dy: -8, day: 3 },
  { u: "pga", dx: 10, dy: 2, day: 4 }, { u: "pga", dx: -12, dy: 10, day: 4 },
  { u: "pga", dx: 4, dy: -16, day: 5 }, { u: "sad", dx: 16, dy: -4, day: 5 },
  { u: "sad", dx: 10, dy: 12, day: 6 }, { u: "gan", dx: 18, dy: 4, day: 7 }
];

var riskFill = { 1: "#dff3e4", 2: "#fdecc8", 3: "#f9dcd5" };
var riskText = { 1: "Low", 2: "Watch", 3: "High" };
var riskTextBn = { 1: "কম", 2: "নজরে রাখুন", 3: "বেশি" };

function sum(arr) {
  var t = 0;
  for (var i = 0; i < arr.length; i++) t += arr[i];
  return t;
}

function findUpazila(id) {
  for (var i = 0; i < upazilas.length; i++) {
    if (upazilas[i].id == id) return upazilas[i];
  }
  return null;
}

// how many reports an upazila has up to a day
function reportCount(id, day) {
  var n = 0;
  for (var i = 0; i < reports.length; i++) {
    if (reports[i].u == id && reports[i].day <= day) n++;
  }
  return n;
}

function countAll(day) {
  var n = 0;
  for (var i = 0; i < reports.length; i++) {
    if (reports[i].day <= day) n++;
  }
  return n;
}

// 3 or more reports = high, at least one = watch
function riskOn(id, day) {
  var n = reportCount(id, day);
  if (n >= 3) return 3;
  if (n >= 1) return 2;
  return 1;
}

// totals used by the dashboard
for (var u0 = 0; u0 < upazilas.length; u0++) {
  upazilas[u0].supply = sum(upazilas[u0].w);
  upazilas[u0].risk = riskOn(upazilas[u0].id, 7);
}

function hexCenter(u, r) {
  var w = Math.sqrt(3) * r;
  var x = 70 + u.col * w + (u.row % 2) * w / 2;
  var y = 52 + u.row * 1.5 * r;
  return [x, y];
}

function hexPoints(cx, cy, r) {
  var pts = [];
  for (var i = 0; i < 6; i++) {
    var a = Math.PI / 180 * (60 * i - 30);
    pts.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1));
  }
  return pts.join(" ");
}

// draws the hex map into an svg
// mode: "farmer" (bangla names), "hero" (english names) or "buyer" (shaded by supply)
// day: 1 to 7, values: supply per upazila id for the buyer map
function drawMap(svgId, mode, day, values) {
  var svg = document.getElementById(svgId);
  if (!svg) return;
  if (!day) day = 7;
  var r = 44;
  var html = "";
  var i, c, u;

  var min = 1000000, max = 0;
  if (mode == "buyer") {
    for (i = 0; i < upazilas.length; i++) {
      var val = values ? values[upazilas[i].id] : upazilas[i].supply;
      if (val < min) min = val;
      if (val > max) max = val;
    }
  }

  for (i = 0; i < upazilas.length; i++) {
    u = upazilas[i];
    c = hexCenter(u, r);
    var fill = riskFill[riskOn(u.id, day)];
    var dark = false;
    if (mode == "buyer") {
      // darker green = more supply
      var v = values ? values[u.id] : u.supply;
      var t = max > min ? (v - min) / (max - min) : 0;
      var shades = ["#e3f2e7", "#bfe2ca", "#8fcda6", "#5bb37f", "#2f8f5c"];
      var k = Math.min(4, Math.floor(t * 5));
      fill = shades[k];
      dark = k >= 3;
    }
    var ink = dark ? "#fff" : "#10231b";
    html += '<g class="hex" data-id="' + u.id + '">';
    html += '<polygon points="' + hexPoints(c[0], c[1], r - 1.5) + '" fill="' + fill + '" stroke="#fff" stroke-width="3"/>';
    if (mode == "buyer") {
      var shown = values ? values[u.id] : u.supply;
      html += '<text x="' + c[0] + '" y="' + (c[1] - 4) + '" text-anchor="middle" font-size="10" fill="' + ink + '" font-weight="600">' + u.name + '</text>';
      html += '<text x="' + c[0] + '" y="' + (c[1] + 12) + '" text-anchor="middle" font-size="11" fill="' + ink + '">' + shown + ' t</text>';
    } else {
      var label = mode == "hero" ? u.name : u.bn;
      html += '<text x="' + c[0] + '" y="' + (c[1] + 30) + '" text-anchor="middle" font-size="' + (mode == "hero" ? 9.5 : 11) + '" fill="#10231b" font-weight="600">' + label + '</text>';
    }
    html += "</g>";
  }

  if (mode != "buyer") {
    // dots and arrows sit on top, so clicks must pass through them to the area below
    html += '<g pointer-events="none">';
    var k0 = hexCenter(findUpazila("kau"), r);
    // glow on the first hotspot once it is high risk
    if (riskOn("kau", day) == 3) {
      html += '<circle cx="' + k0[0] + '" cy="' + k0[1] + '" r="40" fill="#d9482f" opacity="0.3" class="pulse"/>';
    }
    // arrow showing the direction once it starts moving west
    if (day >= 5) {
      html += '<path d="M' + (k0[0] - 20) + ' ' + (k0[1] + 4) + ' Q ' + (k0[0] - 60) + ' ' + (k0[1] - 10) + ' ' + (k0[0] - 96) + ' ' + (k0[1] + 2) + '" stroke="#d9482f" stroke-width="2" stroke-dasharray="5 4" fill="none" marker-end="url(#arr' + svgId + ')"/>';
    }
    for (i = 0; i < reports.length; i++) {
      if (reports[i].day > day) continue;
      var p = hexCenter(findUpazila(reports[i].u), r);
      var cls = reports[i].day == day ? ' class="newdot"' : "";
      html += '<circle cx="' + (p[0] + reports[i].dx) + '" cy="' + (p[1] + reports[i].dy - 6) + '" r="4.5" fill="#d9482f" stroke="#fff" stroke-width="1.5"' + cls + '/>';
    }
    // the farmer's own field
    var g = hexCenter(findUpazila("gan"), r);
    if (window.myReportSent) {
      html += '<circle cx="' + (g[0] + 6) + '" cy="' + (g[1] + 12) + '" r="5.5" fill="#d9482f" stroke="#10231b" stroke-width="2" class="newdot"/>';
    }
    html += '<circle cx="' + (g[0] - 4) + '" cy="' + (g[1] + 4) + '" r="7" fill="#0e4a35" stroke="#fff" stroke-width="2.5"/>';
    if (mode == "farmer") {
      html += '<text x="' + (g[0] - 4) + '" y="' + (g[1] - 9) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0e4a35">আপনার জমি</text>';
    }
    html += "</g>";
    html = '<defs><marker id="arr' + svgId + '" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#d9482f"/></marker></defs>' + html;
  }
  svg.innerHTML = html;
}

// small line icons, used with <span data-icon="name"></span>
var icons = {
  nouser: '<circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2"/><path d="M17 8l5 5M22 8l-5 5"/>',
  drop: '<path d="M12 2.7l5.7 5.6a8 8 0 1 1-11.3 0z"/>',
  spread: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  eyeoff: '<path d="M17.9 17.9A10 10 0 0 1 12 20C5 20 1 12 1 12a18 18 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18 18 0 0 1-2.2 3.2"/><path d="M1 1l22 22"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  bank: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7L12 12l8.7-5M12 22V12"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  home: '<path d="M3 10l9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="M12 12l6-6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  pause: '<path d="M7 4v16M17 4v16"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  leaf: '<path d="M4 20c0-9 6-15 16-16 0 10-6 16-16 16z"/><path d="M4 20c4-6 8-9 12-11"/>'
};

function iconSvg(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + "</svg>";
}

function fillIcons() {
  var els = document.querySelectorAll("[data-icon]");
  for (var i = 0; i < els.length; i++) {
    els[i].innerHTML = iconSvg(els[i].getAttribute("data-icon"));
  }
}

// small message that slides in and goes away
var toastTimer = null;
function toast(msg) {
  var t = document.getElementById("toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("on"); }, 3400);
}

// sections with class "reveal" fade in when they come on screen
function setupReveal() {
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    for (var i = 0; i < els.length; i++) els[i].classList.add("in");
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    for (var j = 0; j < entries.length; j++) {
      if (entries[j].isIntersecting) {
        entries[j].target.classList.add("in");
        io.unobserve(entries[j].target);
      }
    }
  }, { threshold: 0.12 });
  for (var k = 0; k < els.length; k++) io.observe(els[k]);
}

function setupMenu() {
  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("mainNav");
  if (!btn || !nav) return;
  btn.addEventListener("click", function () { nav.classList.toggle("open"); });
  var links = nav.querySelectorAll("a");
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function () { nav.classList.remove("open"); });
  }
}

window.addEventListener("load", function () {
  fillIcons();
  setupMenu();
  setupReveal();
});
