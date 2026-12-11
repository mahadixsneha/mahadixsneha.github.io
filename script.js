/* MrDevilEx portfolio — vanilla JS, no dependencies.
   Ember particles, scroll reveals, counters, magnetic buttons, phone tilt. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* duplicate marquee content for a seamless loop */
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- ember particles ---------- */
  var canvas = document.getElementById("embers");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d");
    var W, H, parts = [], mouse = { x: -9999, y: -9999 };
    function size() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    var COUNT = Math.min(90, Math.floor(window.innerWidth / 14));
    function spawn(anywhere) {
      return {
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 12,
        r: Math.random() * 2.1 + 0.5,
        vy: -(Math.random() * 0.55 + 0.22),
        vx: (Math.random() - 0.5) * 0.28,
        hue: 14 + Math.random() * 26,          /* ember orange → amber */
        a: Math.random() * 0.55 + 0.15,
        flick: Math.random() * Math.PI * 2
      };
    }
    for (var i = 0; i < COUNT; i++) parts.push(spawn(true));
    (function tick(t) {
      ctx.clearRect(0, 0, W, H);
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.flick += 0.045;
        p.x += p.vx + Math.sin(p.flick) * 0.22;
        p.y += p.vy;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 13000) { var f = 26 / (d2 + 40); p.x += dx * f * 0.14; p.y += dy * f * 0.14; }
        if (p.y < -14 || p.x < -14 || p.x > W + 14) parts[j] = p = spawn(false);
        var alpha = p.a * (0.65 + 0.35 * Math.sin(p.flick * 2.2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "hsla(" + p.hue + ",100%,58%," + alpha + ")";
        ctx.shadowColor = "hsla(" + p.hue + ",100%,55%,.9)";
        ctx.shadowBlur = 9;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(tick);
    })(0);
  }

  /* ---------- scroll progress ---------- */
  var bar = document.getElementById("progress");
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal, .lang-bars");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el, idx) {
      el.style.transitionDelay = (idx % 3) * 0.09 + "s";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- animated counters ---------- */
  var counters = document.querySelectorAll(".count");
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    if (reduced) { el.textContent = target; return; }
    var start = null, dur = 1500;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- magnetic buttons + custom cursor + phone tilt (desktop) ---------- */
  if (finePointer && !reduced) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.22 + "px," + y * 0.3 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });

    var cursor = document.getElementById("cursor");
    var cx = -100, cy = -100, tx = -100, ty = -100;
    window.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; cursor.classList.add("on");
    });
    (function follow() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.left = cx + "px"; cursor.style.top = cy + "px";
      requestAnimationFrame(follow);
    })();
    document.querySelectorAll("a, .row").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("big"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("big"); });
    });

    var phone = document.getElementById("phone");
    if (phone) {
      var wrap = phone.parentElement;
      wrap.addEventListener("pointermove", function (e) {
        var r = wrap.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -13;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 17;
        phone.style.transform = "rotate(-3deg) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      });
      wrap.addEventListener("pointerleave", function () { phone.style.transform = ""; });
    }
  }
})();
