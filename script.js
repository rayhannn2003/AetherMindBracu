// all data here is sample data for the round 1 mockup

var upazilas = [
  { id: "tar", name: "Taraganj", bn: "তারাগঞ্জ", col: 1, row: 0, risk: 1, supply: 410, harvest: "Nov 20 - Dec 5", health: 88, sellers: 62 },
  { id: "bad", name: "Badarganj", bn: "বদরগঞ্জ", col: 2, row: 0, risk: 1, supply: 520, harvest: "Nov 25 - Dec 10", health: 85, sellers: 74 },
  { id: "gan", name: "Gangachara", bn: "গঙ্গাচড়া", col: 0, row: 1, risk: 2, supply: 360, harvest: "Nov 28 - Dec 12", health: 76, sellers: 41 },
  { id: "sad", name: "Rangpur Sadar", bn: "রংপুর সদর", col: 1, row: 1, risk: 2, supply: 300, harvest: "Nov 22 - Dec 8", health: 79, sellers: 38 },
  { id: "kau", name: "Kaunia", bn: "কাউনিয়া", col: 2, row: 1, risk: 3, supply: 280, harvest: "Dec 1 - Dec 15", health: 61, sellers: 29 },
  { id: "mit", name: "Mithapukur", bn: "মিঠাপুকুর", col: 0, row: 2, risk: 1, supply: 640, harvest: "Nov 18 - Dec 3", health: 90, sellers: 96 },
  { id: "pga", name: "Pirgachha", bn: "পীরগাছা", col: 1, row: 2, risk: 3, supply: 330, harvest: "Dec 3 - Dec 18", health: 58, sellers: 33 },
  { id: "pgn", name: "Pirganj", bn: "পীরগঞ্জ", col: 0, row: 3, risk: 1, supply: 580, harvest: "Nov 24 - Dec 9", health: 87, sellers: 81 }
];

// disease reports as [x, y] offsets inside a hex, around the outbreak
var reports = [
  ["kau", 8, -6], ["kau", -10, 4], ["kau", 2, 12], ["kau", -14, -10], ["kau", 16, 8],
  ["pga", -6, -8], ["pga", 10, 2], ["pga", -12, 10], ["pga", 4, -16],
  ["sad", 16, -4], ["sad", 10, 12], ["gan", 18, 4]
];

var riskFill = { 1: "#dff3e4", 2: "#fdecc8", 3: "#f9dcd5" };
var riskText = { 1: "Low", 2: "Watch", 3: "High" };
var riskTextBn = { 1: "কম", 2: "নজরে রাখুন", 3: "বেশি" };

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

function findUpazila(id) {
  for (var i = 0; i < upazilas.length; i++) {
    if (upazilas[i].id == id) return upazilas[i];
  }
  return null;
}

// draws the hex map into an svg. mode is "farmer" or "buyer"
function drawMap(svgId, mode) {
  var svg = document.getElementById(svgId);
  if (!svg) return;
  var r = 44;
  var html = "";
  for (var i = 0; i < upazilas.length; i++) {
    var u = upazilas[i];
    var c = hexCenter(u, r);
    var fill = riskFill[u.risk];
    if (mode == "buyer") {
      // darker green = more supply
      var t = (u.supply - 250) / 420;
      var shades = ["#e3f2e7", "#bfe2ca", "#8fcda6", "#5bb37f", "#2f8f5c"];
      fill = shades[Math.min(4, Math.max(0, Math.floor(t * 5)))];
    }
    html += '<g class="hex" data-id="' + u.id + '">';
    html += '<polygon points="' + hexPoints(c[0], c[1], r - 1.5) + '" fill="' + fill + '" stroke="#fff" stroke-width="3"/>';
    var label = mode == "buyer" ? u.name : u.bn;
    var dark = mode == "buyer" && u.supply > 500;
    html += '<text x="' + c[0] + '" y="' + (c[1] + (mode == "buyer" ? -4 : 30)) + '" text-anchor="middle" font-size="' + (mode == "buyer" ? 10 : 11) + '" fill="' + (dark ? "#fff" : "#10231b") + '" font-weight="600">' + label + '</text>';
    if (mode == "buyer") {
      html += '<text x="' + c[0] + '" y="' + (c[1] + 12) + '" text-anchor="middle" font-size="11" fill="' + (dark ? "#fff" : "#10231b") + '">' + u.supply + ' t</text>';
    }
    html += "</g>";
  }

  if (mode == "farmer") {
    // outbreak glow and the reports
    var k = hexCenter(findUpazila("kau"), r);
    html += '<circle cx="' + k[0] + '" cy="' + k[1] + '" r="40" fill="#d9482f" class="pulse"/>';
    html += '<path d="M' + (k[0] - 20) + ' ' + (k[1] + 4) + ' Q ' + (k[0] - 60) + ' ' + (k[1] - 10) + ' ' + (k[0] - 96) + ' ' + (k[1] + 2) + '" stroke="#d9482f" stroke-width="2" stroke-dasharray="5 4" fill="none" marker-end="url(#arr)"/>';
    for (var j = 0; j < reports.length; j++) {
      var p = hexCenter(findUpazila(reports[j][0]), r);
      html += '<circle cx="' + (p[0] + reports[j][1]) + '" cy="' + (p[1] + reports[j][2] - 6) + '" r="4.5" fill="#d9482f" stroke="#fff" stroke-width="1.5"/>';
    }
    // my field
    var g = hexCenter(findUpazila("gan"), r);
    html += '<circle cx="' + (g[0] - 4) + '" cy="' + (g[1] + 4) + '" r="7" fill="#0e4a35" stroke="#fff" stroke-width="2.5"/>';
    html += '<text x="' + (g[0] - 4) + '" y="' + (g[1] - 9) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#0e4a35">আপনার জমি</text>';
    html = '<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#d9482f"/></marker></defs>' + html;
  }
  svg.innerHTML = html;
}

// leaf pictures for the scan screen
function leafSvg(kind) {
  var s = '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">';
  s += '<path d="M20 185 C 70 120, 120 60, 185 12 C 150 70, 100 135, 32 190 Z" fill="#4caf50"/>';
  s += '<path d="M24 186 C 80 128, 130 66, 183 14" stroke="#2e7d32" stroke-width="2" fill="none"/>';
  if (kind == "blast") {
    var spots = [[60, 140], [95, 105], [125, 72], [80, 125], [140, 55]];
    for (var i = 0; i < spots.length; i++) {
      var x = spots[i][0], y = spots[i][1];
      s += '<ellipse cx="' + x + '" cy="' + y + '" rx="13" ry="5" transform="rotate(-45 ' + x + ' ' + y + ')" fill="#d8d2bf" stroke="#7b4a24" stroke-width="2.5"/>';
    }
  } else if (kind == "blight") {
    s += '<path d="M185 12 C 165 40, 150 62, 130 82 C 140 66, 150 50, 168 22 Z" fill="#e8d27a"/>';
    s += '<path d="M185 12 C 158 44, 132 72, 112 96 C 118 84, 128 70, 140 56 C 150 44, 168 26, 185 12 Z" fill="#f0e3a0" opacity="0.8"/>';
    s += '<path d="M150 50 C 160 40, 170 30, 178 20" stroke="#c9a640" stroke-width="3" fill="none"/>';
  } else if (kind == "brown") {
    var dots = [[50, 150], [70, 132], [92, 112], [110, 96], [128, 78], [64, 150], [100, 120], [142, 62], [84, 128]];
    for (var j = 0; j < dots.length; j++) {
      s += '<ellipse cx="' + dots[j][0] + '" cy="' + dots[j][1] + '" rx="4.5" ry="3.5" fill="#8a4b20" stroke="#c98a3c" stroke-width="1.5"/>';
    }
  }
  s += "</svg>";
  return s;
}

var diseases = {
  blast: {
    name: "ধানের ব্লাস্ট রোগ", en: "Rice blast (Magnaporthe oryzae)", conf: 92, sev: 2, sevText: "মাঝারি",
    advice: [
      "এখন ইউরিয়া সার দেওয়া বন্ধ রাখুন",
      "জমিতে ২-৩ ইঞ্চি পানি ধরে রাখুন",
      "কৃষি কর্মকর্তার পরামর্শে অনুমোদিত ছত্রাকনাশক একবার স্প্রে করুন",
      "৫ দিন পর আবার ছবি তুলে চেক করুন"
    ],
    note: "যাচাই: মডেলের আস্থা বেশি, তাই সাথে সাথে ফলাফল দেখানো হলো"
  },
  blight: {
    name: "ব্যাকটেরিয়াল লিফ ব্লাইট", en: "Bacterial leaf blight (Xanthomonas oryzae)", conf: 71, sev: 2, sevText: "মাঝারি",
    advice: [
      "এটি ব্যাকটেরিয়ার রোগ — ছত্রাকনাশক স্প্রে করে লাভ নেই",
      "জমির পানি কয়েক দিন শুকিয়ে নিন",
      "অতিরিক্ত ইউরিয়া দেবেন না, পটাশ সার দিন",
      "আক্রান্ত জমির পানি পাশের জমিতে যেতে দেবেন না"
    ],
    note: "আস্থা কম (৭১%) — ছবিটি কৃষি কর্মকর্তার কাছে যাচাইয়ের জন্য পাঠানো হয়েছে"
  },
  brown: {
    name: "বাদামি দাগ রোগ", en: "Brown spot (Bipolaris oryzae)", conf: 88, sev: 1, sevText: "কম",
    advice: [
      "এখনই কোনো স্প্রে লাগবে না",
      "মাটিতে পটাশ ও দস্তার ঘাটতি থাকলে এই রোগ বাড়ে — সুষম সার দিন",
      "পরের মৌসুমে শোধন করা বীজ ব্যবহার করুন"
    ],
    note: "যাচাই: মডেলের আস্থা বেশি, তাই সাথে সাথে ফলাফল দেখানো হলো"
  }
};

var chosenLeaf = "blast";

function pickLeaf(kind) {
  chosenLeaf = kind;
  var btns = document.querySelectorAll(".leafs button");
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.toggle("on", btns[i].getAttribute("data-k") == kind);
  }
  document.getElementById("camImg").innerHTML = leafSvg(kind);
  document.getElementById("result").classList.remove("on");
}

function runScan() {
  var cam = document.getElementById("camera");
  var btn = document.getElementById("scanBtn");
  cam.classList.add("busy");
  btn.textContent = "বিশ্লেষণ হচ্ছে...";
  btn.disabled = true;
  document.getElementById("result").classList.remove("on");
  setTimeout(function () {
    cam.classList.remove("busy");
    btn.textContent = "আবার চেক করুন";
    btn.disabled = false;
    showResult(diseases[chosenLeaf]);
  }, 1800);
}

function showResult(d) {
  document.getElementById("rName").textContent = d.name;
  document.getElementById("rEn").textContent = d.en;
  document.getElementById("rConf").textContent = d.conf + "%";
  document.getElementById("rConfBar").style.width = d.conf + "%";
  document.getElementById("rSev").textContent = d.sevText;
  var sev = "";
  for (var i = 1; i <= 4; i++) {
    var cls = "";
    if (i <= d.sev) cls = d.sev >= 3 ? "f2" : "f1";
    sev += '<i class="' + cls + '"></i>';
  }
  document.getElementById("rSevBar").innerHTML = sev;
  var list = "";
  for (var j = 0; j < d.advice.length; j++) list += "<li>" + d.advice[j] + "</li>";
  document.getElementById("rAdvice").innerHTML = list;
  document.getElementById("rNote").textContent = d.note;
  document.getElementById("result").classList.add("on");
  var t = document.getElementById("toast");
  t.classList.add("on");
  setTimeout(function () { t.classList.remove("on"); }, 3200);
}

function showView(name) {
  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].classList.toggle("on", views[i].id == "v-" + name);
  var tabs = document.querySelectorAll(".tabs button");
  for (var j = 0; j < tabs.length; j++) tabs[j].classList.toggle("on", tabs[j].getAttribute("data-v") == name);
}

// dashboard

var weekly = [
  { w: "Nov 17", t: 120 }, { w: "Nov 24", t: 480 }, { w: "Dec 1", t: 910 },
  { w: "Dec 8", t: 1060 }, { w: "Dec 15", t: 640 }, { w: "Dec 22", t: 210 }
];

function drawBars() {
  var svg = document.getElementById("bars");
  if (!svg) return;
  var W = 520, H = 230, left = 44, bottom = 28, top = 10;
  var max = 1200;
  var bw = (W - left) / weekly.length;
  var html = "";
  for (var g = 0; g <= 4; g++) {
    var v = g * 300;
    var y = H - bottom - (v / max) * (H - bottom - top);
    html += '<line x1="' + left + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#ebe9e1"/>';
    html += '<text x="' + (left - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#4a5a52">' + v + '</text>';
  }
  for (var i = 0; i < weekly.length; i++) {
    var h = (weekly[i].t / max) * (H - bottom - top);
    var x = left + i * bw + bw * 0.22;
    var w = bw * 0.56;
    var y0 = H - bottom;
    // rounded top, flat bottom
    var rr = 4;
    var d = "M" + x + "," + y0 + " L" + x + "," + (y0 - h + rr) + " Q" + x + "," + (y0 - h) + " " + (x + rr) + "," + (y0 - h) +
      " L" + (x + w - rr) + "," + (y0 - h) + " Q" + (x + w) + "," + (y0 - h) + " " + (x + w) + "," + (y0 - h + rr) + " L" + (x + w) + "," + y0 + " Z";
    html += '<path d="' + d + '" fill="' + (i == 3 ? "#0e4a35" : "#1e9e5a") + '"/>';
    html += '<rect class="hit" data-i="' + i + '" x="' + (left + i * bw) + '" y="' + top + '" width="' + bw + '" height="' + (H - bottom - top) + '" fill="transparent"/>';
    html += '<text x="' + (x + w / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#4a5a52">' + weekly[i].w + '</text>';
  }
  var peak = weekly[3];
  var py = H - bottom - (peak.t / max) * (H - bottom - top);
  html += '<text x="' + (left + 3 * bw + bw / 2) + '" y="' + (py - 8) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#10231b">peak ' + peak.t + ' t</text>';
  html += '<line x1="' + left + '" x2="' + W + '" y1="' + (H - bottom) + '" y2="' + (H - bottom) + '" stroke="#b9b6aa"/>';
  svg.innerHTML = html;

  var tip = document.getElementById("barTip");
  var hits = svg.querySelectorAll(".hit");
  for (var k = 0; k < hits.length; k++) {
    hits[k].addEventListener("mousemove", function (e) {
      var row = weekly[this.getAttribute("data-i")];
      var box = svg.parentNode.getBoundingClientRect();
      tip.innerHTML = "Week of " + row.w + "<br><b>" + row.t + " t</b> expected harvest";
      tip.style.display = "block";
      tip.style.left = (e.clientX - box.left + 12) + "px";
      tip.style.top = (e.clientY - box.top - 40) + "px";
    });
    hits[k].addEventListener("mouseleave", function () { tip.style.display = "none"; });
  }
}

function fillSupplyTable() {
  var body = document.getElementById("supplyRows");
  if (!body) return;
  var rows = upazilas.slice().sort(function (a, b) { return b.supply - a.supply; });
  var html = "";
  for (var i = 0; i < rows.length; i++) {
    var u = rows[i];
    var tag = u.risk == 3 ? "bad" : (u.risk == 2 ? "warn" : "");
    var icon = u.risk == 3 ? "▲ " : (u.risk == 2 ? "● " : "✓ ");
    html += '<tr class="pick" data-id="' + u.id + '"><td><b>' + u.name + '</b></td><td>' + u.harvest + '</td>' +
      '<td class="r">' + u.supply + ' t</td><td class="r">' + u.health + '</td>' +
      '<td><span class="tag ' + tag + '">' + icon + riskText[u.risk] + '</span></td><td class="r">' + u.sellers + '</td></tr>';
  }
  body.innerHTML = html;
  var trs = body.querySelectorAll("tr");
  for (var j = 0; j < trs.length; j++) {
    trs[j].addEventListener("click", function () { selectRegion(this.getAttribute("data-id")); });
  }
}

function selectRegion(id) {
  var trs = document.querySelectorAll("#supplyRows tr");
  for (var i = 0; i < trs.length; i++) trs[i].classList.toggle("on", trs[i].getAttribute("data-id") == id);
  var hexes = document.querySelectorAll("#buyerMap .hex polygon");
  for (var j = 0; j < hexes.length; j++) {
    var on = hexes[j].parentNode.getAttribute("data-id") == id;
    hexes[j].setAttribute("stroke", on ? "#10231b" : "#fff");
  }
  var u = findUpazila(id);
  var box = document.getElementById("regionNote");
  var advice = u.risk == 3
    ? "Outbreak reported nearby. Expect lower volume and quality; confirm with sellers before booking."
    : (u.risk == 2 ? "Some disease reports. Book part of the volume and watch the radar." : "Healthy crop and many sellers. Good place to book early.");
  box.innerHTML = "<b>" + u.name + "</b> · harvest " + u.harvest + " · " + u.sellers + " farmers open to sell<br>" + advice;
}

var farmers = [
  {
    id: 1, name: "Abdul Karim", place: "Mithapukur", land: "1.6 acre", crop: "Aman rice (BRRI dhan87)", season: "Jul - Nov 2026",
    want: "৳ 60,000 for Boro inputs", buyer: "Yes, rice mill (sample)", health: [62, 68, 74, 80, 84, 86, 88, 89],
    events: [
      { t: "Jul 14", s: "Planting recorded with GPS photo", w: false },
      { t: "Sep 02", s: "Brown spot found, mild. No spray advised", w: true },
      { t: "Sep 20", s: "Follow-up photo: recovered", w: false },
      { t: "Nov 18", s: "Expected harvest 2.9 - 3.3 t", w: false }
    ],
    plan: "3 parts after Boro harvest: May, Jun, Jul 2027"
  },
  {
    id: 2, name: "Rokeya Begum", place: "Pirganj", land: "0.8 acre", crop: "Aman rice (BRRI dhan75)", season: "Jul - Nov 2026",
    want: "৳ 35,000 for potato seed", buyer: "Not yet", health: [58, 63, 70, 74, 79, 82, 84, 85],
    events: [
      { t: "Jul 20", s: "Planting recorded with GPS photo", w: false },
      { t: "Oct 05", s: "Neighbour outbreak alert received, field checked", w: true },
      { t: "Nov 22", s: "Expected harvest 1.4 - 1.7 t", w: false }
    ],
    plan: "2 parts after potato harvest: Mar, Apr 2027"
  },
  {
    id: 3, name: "Mofizul Islam", place: "Pirgachha", land: "2.1 acre", crop: "Aman rice (BRRI dhan49)", season: "Jul - Dec 2026",
    want: "৳ 80,000 for Boro inputs", buyer: "Yes, wholesaler (sample)", health: [64, 70, 73, 69, 64, 61, 59, 57],
    events: [
      { t: "Jul 10", s: "Planting recorded with GPS photo", w: false },
      { t: "Oct 28", s: "Rice blast, medium. Agronomist confirmed", w: true },
      { t: "Nov 06", s: "Treated, spread slowed", w: false },
      { t: "Dec 03", s: "Expected harvest 3.2 - 4.0 t (lowered)", w: true }
    ],
    plan: "Smaller first part, larger after Boro: Jun, Jul 2027"
  }
];

function fillFarmers() {
  var body = document.getElementById("farmerRows");
  if (!body) return;
  var html = "";
  for (var i = 0; i < farmers.length; i++) {
    var f = farmers[i];
    var last = f.health[f.health.length - 1];
    var trend = last >= f.health[f.health.length - 3] ? "rising" : "falling";
    html += '<tr class="pick" data-id="' + f.id + '"><td><b>' + f.name + '</b><br><small style="color:#4a5a52">' + f.place + '</small></td>' +
      '<td>' + f.crop.split(" (")[0] + '</td><td class="r">' + last + '</td><td>' + (trend == "rising" ? "✓ rising" : "▼ falling") + '</td>' +
      '<td><span class="tag">✓ shared</span></td></tr>';
  }
  body.innerHTML = html;
  var trs = body.querySelectorAll("tr");
  for (var j = 0; j < trs.length; j++) {
    trs[j].addEventListener("click", function () { showFarmer(this.getAttribute("data-id")); });
  }
}

function showFarmer(id) {
  var f = null;
  for (var i = 0; i < farmers.length; i++) if (farmers[i].id == id) f = farmers[i];
  var trs = document.querySelectorAll("#farmerRows tr");
  for (var j = 0; j < trs.length; j++) trs[j].classList.toggle("on", trs[j].getAttribute("data-id") == id);
  document.getElementById("fName").textContent = f.name;
  document.getElementById("fProfile").innerHTML =
    "<span>Location</span><b>" + f.place + "</b><span>Land</span><b>" + f.land + "</b>" +
    "<span>Crop</span><b>" + f.crop + "</b><span>Season</span><b>" + f.season + "</b>" +
    "<span>Asking for</span><b>" + f.want + "</b><span>Buyer agreement</span><b>" + f.buyer + "</b>";
  var ev = "";
  for (var k = 0; k < f.events.length; k++) {
    ev += '<div class="' + (f.events[k].w ? "w" : "") + '"><small>' + f.events[k].t + "</small>" + f.events[k].s + "</div>";
  }
  document.getElementById("fEvents").innerHTML = ev;
  document.getElementById("fPlan").textContent = f.plan;
  drawLine(f.health);
}

function drawLine(vals) {
  var svg = document.getElementById("healthLine");
  var W = 460, H = 150, left = 34, bottom = 22, top = 10;
  var min = 40, max = 100;
  var step = (W - left - 10) / (vals.length - 1);
  var html = "";
  for (var g = 40; g <= 100; g += 20) {
    var y = H - bottom - (g - min) / (max - min) * (H - bottom - top);
    html += '<line x1="' + left + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#ebe9e1"/>';
    html += '<text x="' + (left - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#4a5a52">' + g + '</text>';
  }
  var pts = [];
  for (var i = 0; i < vals.length; i++) {
    var x = left + i * step;
    var yy = H - bottom - (vals[i] - min) / (max - min) * (H - bottom - top);
    pts.push([x, yy]);
    html += '<text x="' + x + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="#4a5a52">W' + (i + 1) + '</text>';
  }
  var d = "";
  for (var j = 0; j < pts.length; j++) d += (j == 0 ? "M" : " L") + pts[j][0].toFixed(1) + "," + pts[j][1].toFixed(1);
  html += '<path d="' + d + '" stroke="#1e9e5a" stroke-width="2" fill="none" stroke-linejoin="round"/>';
  var lp = pts[pts.length - 1];
  html += '<circle cx="' + lp[0] + '" cy="' + lp[1] + '" r="4.5" fill="#1e9e5a" stroke="#fff" stroke-width="2"/>';
  html += '<text x="' + (lp[0] - 8) + '" y="' + (lp[1] - 10) + '" text-anchor="end" font-size="12" font-weight="700" fill="#10231b">' + vals[vals.length - 1] + '</text>';
  for (var k = 0; k < pts.length; k++) {
    html += '<rect class="hit" data-i="' + k + '" x="' + (pts[k][0] - step / 2) + '" y="0" width="' + step + '" height="' + H + '" fill="transparent"/>';
  }
  svg.innerHTML = html;

  var tip = document.getElementById("lineTip");
  var hits = svg.querySelectorAll(".hit");
  for (var h = 0; h < hits.length; h++) {
    hits[h].addEventListener("mousemove", function (e) {
      var i2 = this.getAttribute("data-i");
      var box = svg.parentNode.getBoundingClientRect();
      tip.innerHTML = "Week " + (Number(i2) + 1) + "<br><b>Crop health " + vals[i2] + "</b>";
      tip.style.display = "block";
      tip.style.left = (e.clientX - box.left + 12) + "px";
      tip.style.top = (e.clientY - box.top - 40) + "px";
    });
    hits[h].addEventListener("mouseleave", function () { tip.style.display = "none"; });
  }
}

function showPanel(name) {
  var panels = document.querySelectorAll(".panel");
  for (var i = 0; i < panels.length; i++) panels[i].classList.toggle("on", panels[i].id == "p-" + name);
  var btns = document.querySelectorAll(".dtabs button");
  for (var j = 0; j < btns.length; j++) btns[j].classList.toggle("on", btns[j].getAttribute("data-p") == name);
  location.hash = name;
}

window.addEventListener("load", function () {
  drawMap("farmerMap", "farmer");
  drawMap("heroMap", "farmer");
  drawMap("buyerMap", "buyer");
  if (document.getElementById("camImg")) {
    var btns = document.querySelectorAll(".leafs button");
    for (var i = 0; i < btns.length; i++) {
      btns[i].querySelector(".lf").innerHTML = leafSvg(btns[i].getAttribute("data-k"));
    }
    pickLeaf("blast");
  }
  drawBars();
  fillSupplyTable();
  fillFarmers();
  if (document.getElementById("farmerRows")) {
    showFarmer(1);
    selectRegion("mit");
    if (location.hash == "#lender") showPanel("lender");
  }
});
