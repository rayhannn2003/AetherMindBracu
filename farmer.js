// farmer app: scan, radar and plan screens

var chosenLeaf = "blast";
var radarDay = 7;
var radarTimer = null;
var bellCount = 2;
var scanTimers = [];

// sample distance from the farmer's field in km
var dist = { kau: 6, sad: 3, pga: 5, gan: 0, tar: 4, bad: 7, mit: 6, pgn: 9 };

// turns 12 into ১২
function bn(n) {
  var d = "০১২৩৪৫৬৭৮৯";
  var s = String(n), out = "";
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    out += (ch >= "0" && ch <= "9") ? d.charAt(Number(ch)) : ch;
  }
  return out;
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

// real leaf photos (credits in README)
function leafImg(kind) {
  return '<img src="img/leaf_' + kind + '.jpg" alt="ধানের পাতার নমুনা">';
}

function showView(name) {
  var views = document.querySelectorAll(".view");
  for (var i = 0; i < views.length; i++) views[i].classList.toggle("on", views[i].id == "v-" + name);
  var tabs = document.querySelectorAll(".tabs button");
  for (var j = 0; j < tabs.length; j++) tabs[j].classList.toggle("on", tabs[j].getAttribute("data-v") == name);
}

function pickLeaf(kind) {
  chosenLeaf = kind;
  var btns = document.querySelectorAll(".leafs button");
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.toggle("on", btns[i].getAttribute("data-k") == kind);
  }
  document.getElementById("camImg").innerHTML = leafImg(kind);
  document.getElementById("result").classList.remove("on");
  document.getElementById("scanBtn").textContent = "রোগ চেক করুন";
}

// shows the three steps one after another, then the result
function runScan() {
  var cam = document.getElementById("camera");
  var btn = document.getElementById("scanBtn");
  var stages = document.getElementById("stages");
  var items = stages.querySelectorAll("li");
  var i;
  for (i = 0; i < scanTimers.length; i++) clearTimeout(scanTimers[i]);
  scanTimers = [];
  cam.classList.add("busy");
  btn.textContent = "বিশ্লেষণ হচ্ছে...";
  btn.disabled = true;
  document.getElementById("result").classList.remove("on");
  stages.classList.add("on");
  for (i = 0; i < items.length; i++) items[i].className = "";
  items[0].className = "now";
  scanTimers.push(setTimeout(function () { items[0].className = "done"; items[1].className = "now"; }, 600));
  scanTimers.push(setTimeout(function () { items[1].className = "done"; items[2].className = "now"; }, 1200));
  scanTimers.push(setTimeout(function () {
    items[2].className = "done";
    cam.classList.remove("busy");
    stages.classList.remove("on");
    btn.textContent = "আবার চেক করুন";
    btn.disabled = false;
    showResult(diseases[chosenLeaf]);
  }, 1800));
}

function showResult(d) {
  document.getElementById("rName").textContent = d.name;
  document.getElementById("rEn").textContent = d.en;
  document.getElementById("rConf").textContent = bn(d.conf) + "%";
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

  // unsure results wait for the agronomist before going on the radar
  var send = document.getElementById("sendBtn");
  if (d.conf < 80) {
    send.textContent = "কৃষি কর্মকর্তা যাচাই করলে রাডারে যোগ হবে";
    send.disabled = true;
  } else if (window.myReportSent) {
    send.textContent = "✓ রিপোর্ট পাঠানো হয়েছে";
    send.disabled = true;
  } else {
    send.textContent = "রাডারে রিপোর্ট পাঠান";
    send.disabled = false;
  }
  document.getElementById("result").classList.add("on");
}

function addAlert(title, text) {
  var list = document.getElementById("notiList");
  list.innerHTML = '<div class="noti new"><b>' + title + "</b>" + text + "<br><small>এইমাত্র</small></div>" + list.innerHTML;
  bellCount++;
  var badge = document.getElementById("bellBadge");
  badge.textContent = bn(bellCount);
  badge.style.display = "flex";
}

function sendReport() {
  window.myReportSent = true;
  var send = document.getElementById("sendBtn");
  send.textContent = "✓ রিপোর্ট পাঠানো হয়েছে";
  send.disabled = true;
  showRadarDay(7);
  document.getElementById("homeCount").textContent = bn(13);
  toast("✓ আপনার রিপোর্ট রাডারে যোগ হয়েছে · আশেপাশের ৪২ জন কৃষককে সতর্ক করা হয়েছে");
  addAlert("আপনার রিপোর্ট রাডারে যোগ হয়েছে", "আশেপাশের ৪২ জন কৃষক সতর্কবার্তা পেয়েছেন।");
}

function openSheet(id) {
  document.getElementById(id).classList.add("on");
  if (id == "sheetNoti") {
    bellCount = 0;
    document.getElementById("bellBadge").style.display = "none";
  }
}

function closeSheet(id) {
  document.getElementById(id).classList.remove("on");
}

function showRadarDay(d) {
  radarDay = d;
  drawMap("farmerMap", "farmer", d);
  document.getElementById("rDay").value = d;
  document.getElementById("rDayLabel").textContent = d == 7 ? "আজ" : "দিন " + bn(d);
  var n = countAll(d);
  if (d == 7 && window.myReportSent) n++;
  document.getElementById("rCount").textContent = bn(n) + "টি";
  document.getElementById("rDir").textContent = d >= 5 ? "পশ্চিমে, আপনার দিকে" : "এখনো বোঝা যাচ্ছে না";
}

function stopRadar() {
  clearInterval(radarTimer);
  radarTimer = null;
  document.getElementById("rPlay").innerHTML = iconSvg("play");
}

function playRadar() {
  if (radarTimer) { stopRadar(); return; }
  showRadarDay(1);
  document.getElementById("rPlay").innerHTML = iconSvg("pause");
  radarTimer = setInterval(function () {
    if (radarDay >= 7) { stopRadar(); return; }
    showRadarDay(radarDay + 1);
  }, 900);
}

function showHex(id) {
  var u = findUpazila(id);
  var n = reportCount(id, radarDay);
  if (id == "gan" && radarDay == 7 && window.myReportSent) n++;
  var where = id == "gan" ? "আপনার এলাকা" : "আপনার জমি থেকে প্রায় " + bn(dist[id]) + " কিমি";
  document.getElementById("hexInfo").innerHTML = "<b>" + u.bn + "</b> · " + bn(n) + "টি রিপোর্ট · ঝুঁকি: " + riskTextBn[riskOn(id, radarDay)] + "<br>" + where;
}

function askBuyer(btn) {
  btn.textContent = "✓ আগ্রহ জানানো হয়েছে";
  btn.disabled = true;
  toast("ক্রেতাকে জানানো হয়েছে। তারা ফোনে যোগাযোগ করবে। (নমুনা)");
}

function applyLoan() {
  if (!document.getElementById("consent").checked) {
    toast("আগে রেকর্ড শেয়ার করার অনুমতি দিন।");
    return;
  }
  var btn = document.getElementById("loanBtn");
  btn.textContent = "✓ আবেদন জমা হয়েছে";
  btn.disabled = true;
  toast("ঋণের আবেদন জমা হয়েছে। ঋণদাতা আপনার ফসলের রেকর্ড দেখতে পাবে। (নমুনা)");
}

window.addEventListener("load", function () {
  var btns = document.querySelectorAll(".leafs button");
  for (var i = 0; i < btns.length; i++) {
    btns[i].querySelector(".lf").innerHTML = leafImg(btns[i].getAttribute("data-k"));
  }
  pickLeaf("blast");
  showRadarDay(7);
  document.getElementById("rPlay").innerHTML = iconSvg("play");
  document.getElementById("rDay").addEventListener("input", function () {
    if (radarTimer) stopRadar();
    showRadarDay(Number(this.value));
  });
  document.getElementById("farmerMap").addEventListener("click", function (e) {
    var g = e.target.closest ? e.target.closest(".hex") : null;
    if (g) showHex(g.getAttribute("data-id"));
  });
  // tapping the dark area closes a sheet
  var sheets = document.querySelectorAll(".sheet");
  for (var k = 0; k < sheets.length; k++) {
    sheets[k].addEventListener("click", function (e) {
      if (e.target == this) this.classList.remove("on");
    });
  }
});
