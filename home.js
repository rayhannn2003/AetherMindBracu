// overview page: outbreak playback, step viewer and menu highlight

var heroDay = 1;
var heroTimer = null;
var stepNow = 1;
var stepTimer = null;

var dayNotes = {
  1: "Two farmers in Kaunia photograph sick rice leaves.",
  2: "More reports nearby. Kaunia turns high risk.",
  3: "The disease reaches Pirgachha.",
  4: "Pirgachha turns high risk too.",
  5: "It is moving west. Farmers in its path get an alert.",
  6: "Rangpur Sadar is on watch. Farmers there were already warned.",
  7: "First case in Gangachara, 2 days after its farmers were warned."
};

function showHeroDay(d) {
  heroDay = d;
  drawMap("heroMap", "hero", d);
  document.getElementById("daySlider").value = d;
  document.getElementById("dayLabel").textContent = "Day " + d;
  document.getElementById("dayCount").textContent = countAll(d) + " reports so far";
  document.getElementById("dayNote").textContent = dayNotes[d];
  document.getElementById("alertChip").style.visibility = d >= 5 ? "visible" : "hidden";
}

function stopHero() {
  clearInterval(heroTimer);
  heroTimer = null;
  document.getElementById("playBtn").innerHTML = iconSvg("play");
}

function playHero() {
  if (heroTimer) { stopHero(); return; }
  if (heroDay >= 7) showHeroDay(1);
  document.getElementById("playBtn").innerHTML = iconSvg("pause");
  heroTimer = setInterval(function () {
    if (heroDay >= 7) { stopHero(); return; }
    showHeroDay(heroDay + 1);
  }, 1400);
}

function setupHero() {
  document.getElementById("playBtn").addEventListener("click", playHero);
  document.getElementById("daySlider").addEventListener("input", function () {
    if (heroTimer) stopHero();
    showHeroDay(Number(this.value));
  });

  // small label when the mouse is over an area
  var svg = document.getElementById("heroMap");
  var tip = document.getElementById("heroTip");
  svg.addEventListener("mousemove", function (e) {
    var g = e.target.closest ? e.target.closest(".hex") : null;
    if (!g) { tip.style.display = "none"; return; }
    var u = findUpazila(g.getAttribute("data-id"));
    var n = reportCount(u.id, heroDay);
    var box = svg.parentNode.getBoundingClientRect();
    tip.innerHTML = "<b>" + u.name + "</b> · " + n + (n == 1 ? " report" : " reports") + " · " + riskText[riskOn(u.id, heroDay)] + " risk";
    tip.style.display = "block";
    tip.style.left = Math.min(box.width - 190, Math.max(0, e.clientX - box.left + 12)) + "px";
    tip.style.top = (e.clientY - box.top - 38) + "px";
  });
  svg.addEventListener("mouseleave", function () { tip.style.display = "none"; });

  var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) {
    showHeroDay(7);
    document.getElementById("playBtn").innerHTML = iconSvg("play");
  } else {
    showHeroDay(1);
    playHero();
  }
}

function showStep(n) {
  stepNow = n;
  var btns = document.querySelectorAll(".stepbtn");
  for (var i = 0; i < btns.length; i++) {
    btns[i].classList.toggle("on", Number(btns[i].getAttribute("data-step")) == n);
  }
  var img = document.getElementById("stepImg");
  img.style.opacity = 0;
  setTimeout(function () {
    img.src = "img/step" + n + ".jpg";
    img.style.opacity = 1;
  }, 200);
  document.getElementById("stepSms").classList.toggle("on", n == 4);
}

function setupSteps() {
  var btns = document.querySelectorAll(".stepbtn");
  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener("click", function () {
      clearInterval(stepTimer);
      showStep(Number(this.getAttribute("data-step")));
    });
  }
  // load the pictures early so switching is smooth
  for (var k = 2; k <= 4; k++) { var pre = new Image(); pre.src = "img/step" + k + ".jpg"; }
  stepTimer = setInterval(function () {
    showStep(stepNow >= 4 ? 1 : stepNow + 1);
  }, 4200);
}

// highlight the menu link of the section on screen
function setupSpy() {
  if (!("IntersectionObserver" in window)) return;
  var links = document.querySelectorAll('#mainNav a[href^="#"]');
  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (!entries[i].isIntersecting) continue;
      for (var j = 0; j < links.length; j++) {
        links[j].classList.toggle("on", links[j].getAttribute("href") == "#" + entries[i].target.id);
      }
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  var secs = document.querySelectorAll("section[id]");
  for (var k = 0; k < secs.length; k++) io.observe(secs[k]);
}

window.addEventListener("load", function () {
  setupHero();
  setupSteps();
  setupSpy();
});
