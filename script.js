/* ==========================================================================
   SHREYAS SWAIN — PORTFOLIO SCRIPT
   ========================================================================== */
(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const body = document.body;

  /* ------------------------------------------------------------------
     MODE TOGGLE — Engineer <-> Strategist
     ------------------------------------------------------------------ */
  const modeToggle = document.getElementById("modeToggle");
  const modeFlash = document.getElementById("modeFlash");
  const swapEls = document.querySelectorAll(".swap-text");

  function applySwapText(mode) {
    swapEls.forEach((el) => {
      const val = mode === "engineer" ? el.dataset.engineer : el.dataset.strategist;
      if (val) el.textContent = val;
    });
  }

  function setMode(mode, animate) {
    body.setAttribute("data-mode", mode);
    document.documentElement.setAttribute("data-mode", mode);
    modeToggle.setAttribute("aria-checked", mode === "strategist" ? "true" : "false");
    applySwapText(mode);

    if (animate && !prefersReducedMotion) {
      modeFlash.classList.remove("is-active");
      // restart animation
      void modeFlash.offsetWidth;
      modeFlash.classList.add("is-active");
    }
  }

  modeToggle.addEventListener("click", () => {
    const current = body.getAttribute("data-mode");
    const next = current === "engineer" ? "strategist" : "engineer";
    setMode(next, true);
  });

  // initialise text on load
  applySwapText(body.getAttribute("data-mode") || "engineer");

  /* ------------------------------------------------------------------
     TYPED ROTATING WORD IN HERO
     ------------------------------------------------------------------ */
  const typedWordEl = document.getElementById("typedWord");
  const phrases = [
    "build products.",
    "solve business problems.",
    "ship code.",
    "think in frameworks.",
    "bridge tech & strategy."
  ];

  if (typedWordEl) {
    if (prefersReducedMotion) {
      typedWordEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = phrases[0].length;
      let deleting = false;

      function tick() {
        const current = phrases[phraseIndex];

        if (!deleting) {
          charIndex++;
          if (charIndex > current.length) {
            deleting = true;
            window.setTimeout(tick, 1600);
            return;
          }
        } else {
          charIndex--;
          if (charIndex < 1) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            charIndex = 0;
          }
        }

        typedWordEl.textContent = phrases[phraseIndex].slice(0, charIndex);
        window.setTimeout(tick, deleting ? 35 : 55);
      }
      // start mid-cycle: show full first phrase, then begin loop
      window.setTimeout(() => {
        deleting = true;
        tick();
      }, 2000);
    }
  }

  /* ------------------------------------------------------------------
     SCROLL REVEAL
     ------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`;
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
     LANGUAGE BARS — fill on reveal
     ------------------------------------------------------------------ */
  const barFills = document.querySelectorAll(".bar-fill");
  if (barFills.length) {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.width = `${entry.target.dataset.width}%`;
            barObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    barFills.forEach((el) => barObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     STAT COUNT-UP
     ------------------------------------------------------------------ */
  const statNums = document.querySelectorAll(".stat-num");
  function animateCount(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    if (prefersReducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const duration = 1100;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = value.toFixed(decimals);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (statNums.length) {
    const statObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    statNums.forEach((el) => statObserver.observe(el));
  }

  /* ------------------------------------------------------------------
     TIMELINE SCROLL PROGRESS
     ------------------------------------------------------------------ */
  const timeline = document.getElementById("timeline");
  const timelineProgress = document.getElementById("timelineProgress");

  function updateTimelineProgress() {
    if (!timeline || !timelineProgress) return;
    const rect = timeline.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const total = rect.height;
    let visible = viewportH * 0.6 - rect.top;
    visible = Math.max(0, Math.min(visible, total));
    const pct = total > 0 ? (visible / total) * 100 : 0;
    timelineProgress.style.height = `${pct}%`;
  }

  let scrollTicking = false;
  function onScroll() {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        updateTimelineProgress();
        updateActiveNav();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateTimelineProgress);
  updateTimelineProgress();

  /* ------------------------------------------------------------------
     ACTIVE NAV LINK ON SCROLL
     ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateActiveNav() {
    let currentId = null;
    const triggerLine = window.innerHeight * 0.35;
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerLine && rect.bottom > triggerLine) {
        currentId = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  /* ------------------------------------------------------------------
     MOBILE MENU
     ------------------------------------------------------------------ */
  const menuBtn = document.getElementById("menuBtn");
  const primaryNav = document.getElementById("primaryNav");

  if (menuBtn && primaryNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = primaryNav.classList.toggle("is-open");
      menuBtn.classList.toggle("is-open", isOpen);
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        primaryNav.classList.remove("is-open");
        menuBtn.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------
     SCROLL CUE BUTTON
     ------------------------------------------------------------------ */
  const scrollCue = document.getElementById("scrollCue");
  if (scrollCue) {
    scrollCue.addEventListener("click", () => {
      const about = document.getElementById("about");
      if (about) about.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
})();
