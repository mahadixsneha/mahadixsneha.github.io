/* MrDevilEx portfolio v2 — vanilla JS + optional GSAP enhancement.
   Everything degrades gracefully: no JS / no CDN = content still visible. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- preloader ---------- */
  var pre = document.getElementById("preloader");
  function hidePre() { if (pre) pre.classList.add("done"); }
  if (reduced) hidePre();
  else {
    window.addEventListener("load", function () { setTimeout(hidePre, 650); });
    setTimeout(hidePre, 2200); /* never trap the visitor */
    if (pre) pre.addEventListener("click", hidePre);
  }

  /* duplicate marquee content for a seamless loop */
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- typing / rotating roles ---------- */
  var roleEl = document.getElementById("roleText");
  var roles = [
    "Android app developer",
    "Automation & bot builder",
    "Kotlin · Python · TypeScript",
    "Creator of Nexora",
    "MultiWA Agent — live SaaS",
    "I ship fast. Then I polish."
  ];
  if (roleEl && !reduced) {
    var ri = 0, ci = roles[0].length, deleting = false;
    (function type() {
      var word = roles[ri];
      roleEl.textContent = word.slice(0, ci);
      var delay = deleting ? 34 : 68;
      if (!deleting && ci === word.length) { delay = 1750; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 380; }
      else ci += deleting ? -1 : 1;
      setTimeout(type, delay);
    })();
  }

  /* ---------- scramble effect on DEVIL ---------- */
  var scr = document.getElementById("scramble");
  if (scr && !reduced) {
    var target = scr.getAttribute("data-text") || scr.textContent;
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#/@%&";
    var frame = 0;
    var scrTimer = setInterval(function () {
      frame++;
      var out = "";
      for (var i = 0; i < target.length; i++) {
        out += i < frame / 2.2 ? target[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
      }
      scr.textContent = out;
      if (frame / 2.2 >= target.length) { scr.textContent = target; clearInterval(scrTimer); }
    }, 46);
    scr.addEventListener("pointerenter", function () {
      if (frame / 2.2 < target.length) return;
      frame = 0;
      scrTimer = setInterval(function () {
        frame++;
        var out = "";
        for (var i = 0; i < target.length; i++) {
          out += i < frame / 2.2 ? target[i] : glyphs[Math.floor(Math.random() * glyphs.length)];
        }
        scr.textContent = out;
        if (frame / 2.2 >= target.length) { scr.textContent = target; clearInterval(scrTimer); }
      }, 46);
    });
  }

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
        hue: 14 + Math.random() * 26,
        a: Math.random() * 0.55 + 0.15,
        flick: Math.random() * Math.PI * 2
      };
    }
    for (var i = 0; i < COUNT; i++) parts.push(spawn(true));
    (function tick() {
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
    })();
  }

  /* ---------- spotlight follows mouse ---------- */
  var spot = document.getElementById("spotlight");
  if (spot && finePointer && !reduced) {
    var sx = -999, sy = -999, stx = -999, sty = -999;
    window.addEventListener("pointermove", function (e) {
      stx = e.clientX; sty = e.clientY; spot.classList.add("on");
    });
    (function spotTick() {
      sx += (stx - sx) * 0.08; sy += (sty - sy) * 0.08;
      spot.style.left = sx + "px"; spot.style.top = sy + "px";
      requestAnimationFrame(spotTick);
    })();
  }

  /* ---------- nav hide/show, progress, back-to-top ---------- */
  var nav = document.querySelector(".nav");
  var bar = document.getElementById("progress");
  var toTop = document.getElementById("toTop");
  var lastY = window.scrollY;
  function onScroll() {
    var h = document.documentElement;
    var y = h.scrollTop;
    var max = h.scrollHeight - h.clientHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    if (nav) {
      nav.classList.toggle("scrolled", y > 40);
      if (!reduced) nav.classList.toggle("hidden", y > 340 && y > lastY + 4);
      if (y < lastY - 4 || y <= 340) nav.classList.remove("hidden");
    }
    if (toTop) toTop.classList.toggle("show", y > 700);
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* ---------- active nav section ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  if ("IntersectionObserver" in window && navLinks.length) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("data-nav") === en.target.id);
          });
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    ["about", "services", "work", "stack", "contact"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) secIO.observe(el);
    });
  }

  /* ---------- reveal on scroll (staggered) ---------- */
  var revealEls = document.querySelectorAll(".reveal, .lang-bars, .stats");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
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
    var start = null, dur = 1600;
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

  /* ---------- desktop pointer effects ---------- */
  if (finePointer && !reduced) {
    /* magnetic buttons */
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.22 + "px," + y * 0.3 + "px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });

    /* custom cursor */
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
    document.querySelectorAll("a, .row, .service, button").forEach(function (el) {
      el.addEventListener("pointerenter", function () { cursor.classList.add("big"); });
      el.addEventListener("pointerleave", function () { cursor.classList.remove("big"); });
    });

    /* 3D tilt + mouse glow position */
    function addTilt(el, strength) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", px * 100 + "%");
        el.style.setProperty("--my", py * 100 + "%");
        el.style.transform = "perspective(950px) rotateX(" + (0.5 - py) * strength +
          "deg) rotateY(" + (px - 0.5) * strength + "deg) translateY(-4px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    }
    document.querySelectorAll(".tilt").forEach(function (el) { addTilt(el, 9); });
    document.querySelectorAll(".tilt-soft").forEach(function (el) { addTilt(el, 3.2); });

    /* phone tilt */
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

    /* hero parallax layers */
    var hero = document.getElementById("hero");
    var title = document.querySelector(".hero-title");
    var orb = document.querySelector(".hero-orb");
    if (hero && title) {
      hero.addEventListener("pointermove", function (e) {
        var nx = e.clientX / window.innerWidth - 0.5;
        var ny = e.clientY / window.innerHeight - 0.5;
        title.style.transform = "translate(" + nx * 14 + "px," + ny * 10 + "px)";
        if (orb) orb.style.translate = nx * -34 + "px " + ny * -24 + "px";
      });
      hero.addEventListener("pointerleave", function () {
        title.style.transform = ""; if (orb) orb.style.translate = "";
      });
    }
  }

  /* ---------- GSAP enhancement (optional, CDN) ---------- */
  window.addEventListener("load", function () {
    if (reduced || !window.gsap || !window.ScrollTrigger) return;
    try {
      gsap.registerPlugin(ScrollTrigger);
      gsap.to(".hero-title", {
        yPercent: 16, opacity: 0.25, ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
      });
      gsap.to(".phone-wrap", {
        y: -46, ease: "none",
        scrollTrigger: { trigger: ".flagship", start: "top bottom", end: "bottom top", scrub: true }
      });
      gsap.utils.toArray(".section-head h2").forEach(function (h) {
        gsap.fromTo(h, { x: -42 }, {
          x: 0, ease: "none",
          scrollTrigger: { trigger: h, start: "top 96%", end: "top 55%", scrub: true }
        });
      });
      gsap.to(".contact-title", {
        scale: 1.045, transformOrigin: "left center", ease: "none",
        scrollTrigger: { trigger: ".contact", start: "top bottom", end: "top 30%", scrub: true }
      });
    } catch (err) { /* enhancement only — page works without it */ }
  });
})();
