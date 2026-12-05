// dashboard: buyer, lender and dealer views. all numbers are sample data

var crops = {
  rice: { label: "Aman rice", weeks: weeks, rows: {} },
  potato: {
    label: "Potato", weeks: ["Feb 2", "Feb 9", "Feb 16", "Feb 23", "Mar 2", "Mar 9"],
    rows: {
      tar: { w: [0, 300, 900, 1200, 600, 100], health: 84, sellers: 48, risk: 1 },
      bad: { w: [100, 500, 1100, 900, 300, 0], health: 86, sellers: 57, risk: 1 },
      gan: { w: [0, 200, 700, 1000, 800, 200], health: 80, sellers: 35, risk: 1 },
      sad: { w: [0, 150, 500, 600, 300, 50], health: 82, sellers: 22, risk: 1 },
      kau: { w: [0, 100, 400, 700, 500, 200], health: 78, sellers: 26, risk: 1 },
      mit: { w: [200, 800, 1500, 1300, 500, 100], health: 88, sellers: 83, risk: 1 },
      pga: { w: [0, 200, 600, 900, 700, 300], health: 74, sellers: 31, risk: 2 },
      pgn: { w: [100, 600, 1300, 1500, 800, 200], health: 69, sellers: 64, risk: 2 }
    }
  }
};
for (var c0 = 0; c0 < upazilas.length; c0++) {
  var uu = upazilas[c0];
  crops.rice.rows[uu.id] = { w: uu.w, health: uu.health, sellers: uu.sellers, risk: uu.risk };
}

var crop = "rice";
var win = 6;
var sortKey = "supply";
var sortDir = -1;
var sel = "mit";
var hot = "";
var requested = {};
var lastRows = [];

function fmt(n) { return Number(n).toLocaleString("en-US"); }

// one line per upazila for the chosen crop and time window
function buildRows() {
  var data = crops[crop];
  var rows = [];
  for (var i = 0; i < upazilas.length; i++) {
    var u = upazilas[i], d = data.rows[u.id];
    var supply = 0, first = -1, last = -1;
    for (var k = 0; k < win; k++) {
      supply += d.w[k];
      if (d.w[k] > 0) { if (first < 0) first = k; last = k; }
    }
    rows.push({
      id: u.id, name: u.name, supply: supply, start: first < 0 ? 99 : first,
      harvest: first < 0 ? "after this window" : data.weeks[first] + " to " + data.weeks[last],
      health: d.health, risk: d.risk, sellers: d.sellers
    });
  }
  return rows;
}

function findRow(id) {
  for (var i = 0; i < lastRows.length; i++) if (lastRows[i].id == id) return lastRows[i];
  return null;
}

function renderBuyer() {
  var data = crops[crop];
  var rows = buildRows();
  lastRows = rows;
  var total = 0, sellers = 0, healthy = 0, outs = [], areas = 0, i;
  for (i = 0; i < rows.length; i++) {
    total += rows[i].supply;
    if (rows[i].supply > 0) { sellers += rows[i].sellers; areas++; }
    if (rows[i].health >= 70) healthy += rows[i].supply;
    if (rows[i].risk == 3) outs.push(rows[i].name);
  }
  document.getElementById("kSupplyLab").textContent = "Expected harvest, " + win + " weeks";
  document.getElementById("kSupply").textContent = fmt(total) + " t";
  document.getElementById("kSupplyNote").textContent = "from " + areas + " upazilas";
  document.getElementById("kSellers").textContent = fmt(sellers);
  document.getElementById("kHealthy").textContent = (total > 0 ? Math.round(100 * healthy / total) : 0) + "%";
  var out = document.getElementById("kOut");
  if (outs.length > 0) {
    out.textContent = "▲ " + outs.length;
    out.style.color = "#d9482f";
    document.getElementById("kOutNote").textContent = (crop == "rice" ? "rice blast, " : "") + outs.join(" and ");
  } else {
    out.textContent = "✓ 0";
    out.style.color = "#1e9e5a";
    document.getElementById("kOutNote").textContent = "no high-risk area, 2 on watch";
  }
  document.getElementById("chartTitle").textContent = "Expected " + (crop == "rice" ? "rice" : "potato") + " harvest per week";

  // weekly totals for the chart
  var totals = [];
  for (var w = 0; w < 6; w++) {
    var t = 0;
    for (var id in data.rows) t += data.rows[id].w[w];
    totals.push(t);
  }
  drawBars(totals, data.weeks);

  var values = {};
  for (i = 0; i < rows.length; i++) values[rows[i].id] = rows[i].supply;
  drawMap("buyerMap", "buyer", 7, values);
  markMap();
  fillSupplyTable(rows);
  showNote();
}

// picks a round number for the chart scale
function niceStep(raw) {
  var p = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
  var steps = [1, 2, 2.5, 3, 4, 5, 10];
  for (var i = 0; i < steps.length; i++) if (steps[i] * p >= raw) return steps[i] * p;
  return 10 * p;
}

function drawBars(totals, labels) {
  var svg = document.getElementById("bars");
  var W = 520, H = 230, left = 48, bottom = 28, top = 18;
  var big = 0, peak = 0, i;
  for (i = 0; i < totals.length; i++) if (totals[i] > big) { big = totals[i]; peak = i; }
  var step = niceStep(big / 4);
  var max = step * 4;
  var bw = (W - left) / totals.length;
  var html = "";
  for (var g = 0; g <= 4; g++) {
    var v = g * step;
    var y = H - bottom - (v / max) * (H - bottom - top);
    html += '<line x1="' + left + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#ebe9e1"/>';
    html += '<text x="' + (left - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#4a5a52">' + fmt(v) + '</text>';
  }
  for (i = 0; i < totals.length; i++) {
    var h = (totals[i] / max) * (H - bottom - top);
    var x = left + i * bw + bw * 0.22;
    var bwid = bw * 0.56;
    var y0 = H - bottom;
    var rr = 4;
    // rounded top, flat bottom
    var d = "M" + x + "," + y0 + " L" + x + "," + (y0 - h + rr) + " Q" + x + "," + (y0 - h) + " " + (x + rr) + "," + (y0 - h) +
      " L" + (x + bwid - rr) + "," + (y0 - h) + " Q" + (x + bwid) + "," + (y0 - h) + " " + (x + bwid) + "," + (y0 - h + rr) + " L" + (x + bwid) + "," + y0 + " Z";
    // weeks outside the chosen window are greyed out
    var colour = i >= win ? "#d5dad3" : (i == peak ? "#0e4a35" : "#1e9e5a");
    html += '<path d="' + d + '" fill="' + colour + '"/>';
    html += '<rect class="hit" data-i="' + i + '" x="' + (left + i * bw) + '" y="' + top + '" width="' + bw + '" height="' + (H - bottom - top) + '" fill="transparent"/>';
    html += '<text x="' + (x + bwid / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#4a5a52">' + labels[i] + '</text>';
  }
  var py = H - bottom - (totals[peak] / max) * (H - bottom - top);
  html += '<text x="' + (left + peak * bw + bw / 2) + '" y="' + (py - 7) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#10231b">peak ' + fmt(totals[peak]) + ' t</text>';
  html += '<line x1="' + left + '" x2="' + W + '" y1="' + (H - bottom) + '" y2="' + (H - bottom) + '" stroke="#b9b6aa"/>';
  svg.innerHTML = html;

  var tip = document.getElementById("barTip");
  var hits = svg.querySelectorAll(".hit");
  for (var k = 0; k < hits.length; k++) {
    hits[k].addEventListener("mousemove", function (e) {
      var n = Number(this.getAttribute("data-i"));
      var box = svg.parentNode.getBoundingClientRect();
      tip.innerHTML = "Week of " + labels[n] + "<br><b>" + fmt(totals[n]) + " t</b> expected harvest" + (n >= win ? "<br>outside the chosen window" : "");
      tip.style.display = "block";
      tip.style.left = Math.min(box.width - 180, e.clientX - box.left + 12) + "px";
      tip.style.top = (e.clientY - box.top - 46) + "px";
    });
    hits[k].addEventListener("mouseleave", function () { tip.style.display = "none"; });
  }
}

function fillSupplyTable(rows) {
  rows.sort(function (a, b) {
    var x = a[sortKey], y = b[sortKey];
    if (x < y) return -1 * sortDir;
    if (x > y) return 1 * sortDir;
    return 0;
  });
  var html = "";
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var tag = r.risk == 3 ? "bad" : (r.risk == 2 ? "warn" : "");
    var icon = r.risk == 3 ? "▲ " : (r.risk == 2 ? "● " : "✓ ");
    var req = requested[crop + r.id] ? ' <span class="tag grey">requested ' + requested[crop + r.id] + ' t</span>' : "";
    html += '<tr class="pick' + (r.id == sel ? " on" : "") + '" data-id="' + r.id + '"><td><b>' + r.name + '</b>' + req + '</td><td>' + r.harvest + '</td>' +
      '<td class="r">' + fmt(r.supply) + ' t</td><td class="r">' + r.health + '</td>' +
      '<td><span class="tag ' + tag + '">' + icon + riskText[r.risk] + '</span></td><td class="r">' + r.sellers + '</td></tr>';
  }
  var body = document.getElementById("supplyRows");
  body.innerHTML = html;
  var trs = body.querySelectorAll("tr");
  for (var j = 0; j < trs.length; j++) {
    trs[j].addEventListener("click", function () { selectRegion(this.getAttribute("data-id")); });
    trs[j].addEventListener("mouseenter", function () { hot = this.getAttribute("data-id"); markMap(); });
    trs[j].addEventListener("mouseleave", function () { hot = ""; markMap(); });
  }
  var ths = document.querySelectorAll("th.sort");
  for (var k = 0; k < ths.length; k++) {
    var label = ths[k].getAttribute("data-label");
    if (!label) { label = ths[k].textContent; ths[k].setAttribute("data-label", label); }
    var on = ths[k].getAttribute("data-k") == sortKey;
    ths[k].classList.toggle("on", on);
    ths[k].textContent = label + (on ? (sortDir > 0 ? " ▲" : " ▼") : "");
  }
}

// dark outline on the chosen area, grey on the one under the mouse
function markMap() {
  var hexes = document.querySelectorAll("#buyerMap .hex polygon");
  for (var j = 0; j < hexes.length; j++) {
    var id = hexes[j].parentNode.getAttribute("data-id");
    hexes[j].setAttribute("stroke", id == sel ? "#10231b" : (id == hot ? "#7c877f" : "#fff"));
  }
  var trs = document.querySelectorAll("#supplyRows tr");
  for (var i = 0; i < trs.length; i++) trs[i].classList.toggle("hot", trs[i].getAttribute("data-id") == hot);
}

function showNote() {
  var r = findRow(sel);
  var advice = r.risk == 3
    ? "Outbreak reported here. Expect lower volume and quality; confirm with sellers before booking."
    : (r.risk == 2 ? "Some disease reports. Book part of the volume and watch the radar." : "Healthy crop and many sellers. Good place to book early.");
  if (r.supply == 0) advice = "No harvest expected here inside this window.";
  document.getElementById("regionNote").innerHTML = "<b>" + r.name + "</b> · " + fmt(r.supply) + " t · harvest " + r.harvest + " · " + r.sellers + " farmers open to sell<br>" + advice;
  document.getElementById("reqBtn").disabled = r.supply == 0;
}

function selectRegion(id) {
  sel = id;
  var trs = document.querySelectorAll("#supplyRows tr");
  for (var i = 0; i < trs.length; i++) trs[i].classList.toggle("on", trs[i].getAttribute("data-id") == id);
  markMap();
  showNote();
}

function openReq() {
  var r = findRow(sel);
  document.getElementById("reqTitle").textContent = "Request " + crops[crop].label.toLowerCase() + " from " + r.name;
  document.getElementById("reqInfo").textContent = "Up to " + fmt(r.supply) + " t expected, " + r.sellers + " farmers open to sell. They get your request in the app and by SMS.";
  document.getElementById("reqT").value = Math.min(100, r.supply);
  document.getElementById("reqErr").style.display = "none";
  var opts = "";
  for (var i = 0; i < win; i++) opts += "<option>" + crops[crop].weeks[i] + "</option>";
  document.getElementById("reqWeek").innerHTML = opts;
  document.getElementById("reqWeek").selectedIndex = Math.min(win - 1, r.start == 99 ? 0 : r.start + 1);
  document.getElementById("reqModal").classList.add("on");
  document.getElementById("reqT").focus();
}

function closeReq() {
  document.getElementById("reqModal").classList.remove("on");
}

function sendReq() {
  var r = findRow(sel);
  var t = Number(document.getElementById("reqT").value);
  var err = document.getElementById("reqErr");
  if (!t || t < 1) {
    err.textContent = "Enter how many tonnes you need.";
    err.style.display = "block";
    return;
  }
  if (t > r.supply) {
    err.textContent = "Only " + fmt(r.supply) + " t is expected here in this window.";
    err.style.display = "block";
    return;
  }
  requested[crop + r.id] = t;
  closeReq();
  fillSupplyTable(lastRows);
  markMap();
  toast("Request for " + fmt(t) + " t sent to " + r.sellers + " farmers in " + r.name + " (sample)");
}

// lender view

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
  },
  {
    id: 4, name: "Shahida Khatun", place: "Taraganj", land: "1.1 acre", crop: "Aman rice (BRRI dhan87)", season: "Jul - Nov 2026",
    want: "৳ 45,000 for Boro inputs", buyer: "Not yet", health: [66, 70, 75, 79, 83, 86, 87, 88],
    events: [
      { t: "Jul 16", s: "Planting recorded with GPS photo", w: false },
      { t: "Sep 12", s: "Routine photo check: healthy", w: false },
      { t: "Nov 20", s: "Expected harvest 2.0 - 2.3 t", w: false }
    ],
    plan: "2 parts after Boro harvest: May, Jun 2027"
  },
  {
    id: 5, name: "Jamal Uddin", place: "Kaunia", land: "1.4 acre", crop: "Aman rice (BRRI dhan49)", season: "Jul - Dec 2026",
    want: "৳ 55,000 for Boro inputs", buyer: "Not yet", health: [65, 69, 72, 70, 66, 62, 60, 59],
    events: [
      { t: "Jul 12", s: "Planting recorded with GPS photo", w: false },
      { t: "Nov 29", s: "Rice blast, medium. Model confident", w: true },
      { t: "Dec 01", s: "Area turned high risk on the radar", w: true },
      { t: "Dec 05", s: "Expected harvest 1.9 - 2.4 t (lowered)", w: true }
    ],
    plan: "3 parts after Boro harvest: Jun, Jul, Aug 2027"
  }
];
var farmerSel = 1;
var reviewed = {};

function isFalling(f) {
  return f.health[f.health.length - 1] < f.health[f.health.length - 3];
}

function findFarmer(id) {
  for (var i = 0; i < farmers.length; i++) if (farmers[i].id == id) return farmers[i];
  return null;
}

function fillFarmers() {
  var q = document.getElementById("fSearch").value.toLowerCase();
  var onlyFalling = document.getElementById("fFalling").checked;
  var html = "", shown = [];
  for (var i = 0; i < farmers.length; i++) {
    var f = farmers[i];
    if (q && (f.name + " " + f.place).toLowerCase().indexOf(q) < 0) continue;
    if (onlyFalling && !isFalling(f)) continue;
    shown.push(f.id);
    var last = f.health[f.health.length - 1];
    var status = reviewed[f.id] ? '<span class="tag">✓ reviewed</span>' : '<span class="tag grey">new</span>';
    html += '<tr class="pick" data-id="' + f.id + '"><td><b>' + f.name + '</b><br><small style="color:#4a5a52">' + f.place + '</small></td>' +
      '<td>' + f.crop.split(" (")[0] + '</td><td class="r">' + last + '</td><td>' + (isFalling(f) ? '<span style="color:#b07400">▼ falling</span>' : "✓ rising") + '</td>' +
      '<td>' + status + '</td></tr>';
  }
  if (shown.length == 0) html = '<tr><td colspan="5" style="color:#4a5a52">No farmer matches this filter.</td></tr>';
  var body = document.getElementById("farmerRows");
  body.innerHTML = html;
  var trs = body.querySelectorAll("tr.pick");
  for (var j = 0; j < trs.length; j++) {
    trs[j].addEventListener("click", function () { showFarmer(Number(this.getAttribute("data-id"))); });
  }
  document.getElementById("farmerCard").style.visibility = shown.length == 0 ? "hidden" : "visible";
  if (shown.length > 0) {
    if (shown.indexOf(farmerSel) < 0) farmerSel = shown[0];
    showFarmer(farmerSel);
  }
}

function showFarmer(id) {
  farmerSel = id;
  var f = findFarmer(id);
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
  document.getElementById("reviewBtn").textContent = reviewed[id] ? "✓ Reviewed" : "Mark as reviewed";
  drawLine(f.health);
}

function toggleReview() {
  reviewed[farmerSel] = !reviewed[farmerSel];
  fillFarmers();
  if (reviewed[farmerSel]) toast(findFarmer(farmerSel).name + " marked as reviewed");
}

function drawLine(vals) {
  var svg = document.getElementById("healthLine");
  var W = 460, H = 150, left = 34, bottom = 22, top = 14;
  var min = 40, max = 100;
  var step = (W - left - 14) / (vals.length - 1);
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
      var i2 = Number(this.getAttribute("data-i"));
      var box = svg.parentNode.getBoundingClientRect();
      tip.innerHTML = "Week " + (i2 + 1) + "<br><b>Crop health " + vals[i2] + "</b>";
      tip.style.display = "block";
      tip.style.left = Math.min(box.width - 130, e.clientX - box.left + 12) + "px";
      tip.style.top = (e.clientY - box.top - 40) + "px";
    });
    hits[h].addEventListener("mouseleave", function () { tip.style.display = "none"; });
  }
}

// dealer view

var dealerRows = [
  { when: "14", place: "Kaunia", need: "Approved blast fungicide", n: 310, why: "Outbreak + 5 humid days", level: 3 },
  { when: "14", place: "Pirgachha", need: "Approved blast fungicide", n: 240, why: "Outbreak spreading west", level: 3 },
  { when: "14", place: "Gangachara", need: "Potash fertiliser", n: 180, why: "Bacterial blight: no spray, potash advised", level: 2 },
  { when: "14", place: "Rangpur Sadar", need: "Approved blast fungicide", n: 120, why: "Watch zone, near hotspot", level: 2 },
  { when: "season", place: "Mithapukur", need: "Potato seed", n: 400, why: "Top crop in next-season plans", level: 1 },
  { when: "season", place: "Pirganj", need: "Potato seed", n: 320, why: "Top crop in next-season plans", level: 1 },
  { when: "season", place: "Badarganj", need: "Urea, TSP and potash", n: 260, why: "Boro rice planned on most fields", level: 1 }
];

function fillDealer() {
  var when = document.getElementById("dWin").value;
  document.getElementById("dWinLabel").textContent = when == "14" ? "next 14 days" : "next season";
  var html = "";
  for (var i = 0; i < dealerRows.length; i++) {
    var r = dealerRows[i];
    if (r.when != when) continue;
    var tag = r.level == 3 ? '<span class="tag bad">▲ Stock up</span>' : (r.level == 2 ? '<span class="tag warn">● Keep some</span>' : '<span class="tag">✓ Pre-order</span>');
    html += "<tr><td><b>" + r.place + "</b></td><td>" + r.need + '</td><td class="r">' + r.n + "</td><td>" + r.why + "</td><td>" + tag + "</td></tr>";
  }
  document.getElementById("dealerRows").innerHTML = html;
}

var titles = {
  buyer: ["Buyer view", "Where healthy crop will be, and when"],
  lender: ["Lender view", "Crop records shared with the farmer's consent"],
  dealer: ["Dealer view", "What farmers nearby will need"]
};

function showPanel(name) {
  var panels = document.querySelectorAll(".panel");
  for (var i = 0; i < panels.length; i++) panels[i].classList.toggle("on", panels[i].id == "p-" + name);
  var btns = document.querySelectorAll(".dtabs button");
  for (var j = 0; j < btns.length; j++) btns[j].classList.toggle("on", btns[j].getAttribute("data-p") == name);
  document.getElementById("pageTitle").textContent = titles[name][0];
  document.getElementById("pageSub").textContent = titles[name][1];
  if (history.replaceState) history.replaceState(null, "", "#" + name);
}

window.addEventListener("load", function () {
  renderBuyer();
  fillFarmers();
  fillDealer();

  document.getElementById("fCrop").addEventListener("change", function () { crop = this.value; renderBuyer(); });
  document.getElementById("fWin").addEventListener("change", function () { win = Number(this.value); renderBuyer(); });
  var ths = document.querySelectorAll("th.sort");
  for (var i = 0; i < ths.length; i++) {
    ths[i].addEventListener("click", function () {
      var k = this.getAttribute("data-k");
      if (k == sortKey) sortDir = -sortDir;
      else { sortKey = k; sortDir = (k == "name" || k == "start") ? 1 : -1; }
      fillSupplyTable(lastRows);
      markMap();
    });
  }
  var map = document.getElementById("buyerMap");
  map.addEventListener("click", function (e) {
    var g = e.target.closest ? e.target.closest(".hex") : null;
    if (g) selectRegion(g.getAttribute("data-id"));
  });
  map.addEventListener("mousemove", function (e) {
    var g = e.target.closest ? e.target.closest(".hex") : null;
    var id = g ? g.getAttribute("data-id") : "";
    if (id != hot) { hot = id; markMap(); }
  });
  map.addEventListener("mouseleave", function () { hot = ""; markMap(); });

  document.getElementById("fSearch").addEventListener("input", fillFarmers);
  document.getElementById("fFalling").addEventListener("change", fillFarmers);
  document.getElementById("dWin").addEventListener("change", fillDealer);
  document.getElementById("dNotify").addEventListener("change", function () {
    toast(this.checked ? "You will get an SMS when demand in your area changes (sample)" : "Demand alerts turned off");
  });

  document.getElementById("reqModal").addEventListener("click", function (e) { if (e.target == this) closeReq(); });
  document.addEventListener("keydown", function (e) { if (e.key == "Escape") closeReq(); });

  var start = location.hash.replace("#", "");
  if (titles[start]) showPanel(start);
});
