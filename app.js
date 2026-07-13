/* ==========================================================================
   ATELIER LUMÉ — landing interactions (vanilla JS, no deps)
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  function initPreloader() {
    var pre = document.getElementById("preloader");
    var count = document.getElementById("preCount");
    var hero = document.getElementById("hero");
    if (!pre) return;

    var n = 0;
    var timer = setInterval(function () {
      n += Math.floor(Math.random() * 8) + 3;
      if (n >= 100) { n = 100; clearInterval(timer); }
      if (count) count.textContent = (n < 10 ? "0" : "") + n;
    }, 90);

    function finish() {
      pre.classList.add("done");
      if (hero) hero.classList.add("reveal");
      setTimeout(function () { pre.style.display = "none"; }, 900);
    }
    // finish after load + min display time
    var minTime = reduceMotion ? 200 : 1700;
    var start = Date.now();
    window.addEventListener("load", function () {
      var wait = Math.max(0, minTime - (Date.now() - start));
      setTimeout(finish, wait);
    });
    // safety fallback
    setTimeout(finish, 3600);
  }

  /* ---------- Custom cursor ---------- */
  function initCursor() {
    if (window.matchMedia("(hover: none)").matches) return;
    var dot = document.querySelector(".cursor-dot");
    var ring = document.querySelector(".cursor-ring");
    if (!dot || !ring) return;

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;

    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
    });

    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();

    document.querySelectorAll("[data-cursor], a, button").forEach(function (el) {
      el.addEventListener("mouseenter", function () { ring.classList.add("grow"); });
      el.addEventListener("mouseleave", function () { ring.classList.remove("grow"); });
    });

    document.addEventListener("mouseleave", function () { dot.style.opacity = "0"; ring.style.opacity = "0"; });
    document.addEventListener("mouseenter", function () { dot.style.opacity = "1"; ring.style.opacity = "1"; });
  }

  /* ---------- Nav scroll state ---------- */
  function initNav() {
    var nav = document.getElementById("nav");
    if (!nav) return;
    function upd() { nav.classList.toggle("scrolled", window.scrollY > 40); }
    upd();
    window.addEventListener("scroll", upd, { passive: true });
  }

  /* ---------- Mobile drawer ---------- */
  function initDrawer() {
    var burger = document.getElementById("burger");
    var drawer = document.getElementById("drawer");
    if (!burger || !drawer) return;
    function toggle(open) {
      var isOpen = open !== undefined ? open : !drawer.classList.contains("open");
      drawer.classList.toggle("open", isOpen);
      burger.classList.toggle("open", isOpen);
      document.body.classList.toggle("no-scroll", isOpen);
    }
    burger.addEventListener("click", function () { toggle(); });
    drawer.querySelectorAll("[data-drawer-link]").forEach(function (a) {
      a.addEventListener("click", function () { toggle(false); });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".rv");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;

    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      if (reduceMotion) { el.textContent = target; return; }
      var dur = 1800, t0 = null;
      function frame(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(frame); else el.textContent = target;
      }
      requestAnimationFrame(frame);
    }

    if (!("IntersectionObserver" in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Parallax ---------- */
  function initParallax() {
    if (reduceMotion) return;
    var heroImg = document.querySelector("[data-parallax]");
    var softs = document.querySelectorAll("[data-parallax-soft]");

    function onScroll() {
      var y = window.scrollY;
      if (heroImg) heroImg.style.transform = "translateY(" + y * 0.18 + "px) scale(1.05)";
      softs.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var offset = (rect.top - window.innerHeight / 2) * -0.06;
        el.style.transform = "translateY(" + offset + "px) scale(1.08)";
      });
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (window.matchMedia("(hover: none)").matches || reduceMotion) return;
    document.querySelectorAll(".btn").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + x * 0.18 + "px," + y * 0.28 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- Broken image guard ---------- */
  function initImgGuard() {
    document.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        var host = img.closest(".proj, .img-a, .img-b, .hero-bg, .cta-bg");
        if (host) host.style.background = "linear-gradient(135deg,#221c15,#12100d)";
        img.style.opacity = "0";
      });
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Init ---------- */
  initPreloader();
  document.addEventListener("DOMContentLoaded", function () {
    initCursor();
    initNav();
    initDrawer();
    initReveal();
    initCounters();
    initParallax();
    initMagnetic();
    initImgGuard();
    initYear();
  });
})();
