/**
 * Portfolio site — interactions: theme, typing, scroll, form, filters
 */

(function () {
  "use strict";

  var THEME_KEY = "portfolio-theme";
  var root = document.documentElement;
  var body = document.body;

  /* ---------- Loading overlay ---------- */
  function initLoader() {
    var loader = document.getElementById("page-loader");
    if (!loader) return;

    window.addEventListener("load", function () {
      loader.classList.add("hidden");
      setTimeout(function () {
        loader.setAttribute("aria-hidden", "true");
      }, 600);
    });
  }

  /* ---------- Theme (localStorage) ---------- */
  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* ignore */
    }
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function initTheme() {
    var toggle = document.getElementById("theme-toggle");
    var stored = getStoredTheme();
    var prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

    if (stored === "dark" || stored === "light") {
      applyTheme(stored);
    } else if (prefersDark) {
      applyTheme("dark");
    }

    if (!toggle) return;

    toggle.addEventListener("click", function () {
      var isDark = root.getAttribute("data-theme") === "dark";
      var next = isDark ? "light" : "dark";
      applyTheme(next);
      setStoredTheme(next);
    });
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var toggle = document.getElementById("nav-toggle");
    var links = document.getElementById("nav-links");
    var backdrop = document.getElementById("nav-backdrop");
    if (!toggle || !links) return;

    function setDrawerOpen(open) {
      if (open && window.innerWidth <= 768) {
        document.body.classList.add("nav-drawer-open");
        if (backdrop) {
          backdrop.classList.add("is-active");
          backdrop.setAttribute("aria-hidden", "false");
        }
      } else {
        document.body.classList.remove("nav-drawer-open");
        if (backdrop) {
          backdrop.classList.remove("is-active");
          backdrop.setAttribute("aria-hidden", "true");
        }
      }
    }

    function closeMenu() {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      links.classList.remove("is-open");
      setDrawerOpen(false);
    }

    function openMenu() {
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close menu");
      links.classList.add("is-open");
      setDrawerOpen(true);
    }

    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      if (open) closeMenu();
      else openMenu();
    });

    if (backdrop) {
      backdrop.addEventListener("click", function () {
        closeMenu();
      });
    }

    links.querySelectorAll(".nav-link").forEach(function (a) {
      a.addEventListener("click", function () {
        closeMenu();
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) closeMenu();
    });

    /* Phone: closing the menu when the user scrolls the page */
    window.addEventListener(
      "scroll",
      function () {
        if (window.innerWidth > 768) return;
        if (toggle.getAttribute("aria-expanded") !== "true") return;
        closeMenu();
      },
      { passive: true }
    );
  }

  /* ---------- Mobile: transparent header + white text only over #hero ---------- */
  function initMobileHeaderHero() {
    var header = document.querySelector(".site-header");
    var hero = document.getElementById("hero");
    if (!header || !hero) return;

    var mq = window.matchMedia("(max-width: 768px)");

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!mq.matches) {
            header.classList.remove("header-over-hero");
            return;
          }
          if (entry.isIntersecting) header.classList.add("header-over-hero");
          else header.classList.remove("header-over-hero");
        });
      },
      { root: null, threshold: 0, rootMargin: "0px 0px -10% 0px" }
    );

    io.observe(hero);

    window.addEventListener("resize", function () {
      if (!mq.matches) header.classList.remove("header-over-hero");
    });
  }

  /* ---------- Smooth scroll with header offset ---------- */
  function initSmoothScroll() {
    var header = document.querySelector(".site-header");

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        var id = anchor.getAttribute("href");
        if (!id || id === "#") return;

        var target = document.querySelector(id);
        if (!target) return;

        e.preventDefault();
        /* Mobile header scrolls with the page (not sticky); only small top padding. */
        var pad =
          window.innerWidth <= 768
            ? 12
            : (header ? header.offsetHeight : 0) + 8;
        var top = target.getBoundingClientRect().top + window.scrollY - pad;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
  }

  /* ---------- Typing effect ---------- */
  function initTyping() {
    var el = document.getElementById("typed-text");
    if (!el) return;

    var phrases = [
      "Front-End Developer",
      "UI Engineer",
      "React Specialist",
      "Design Systems Nerd",
    ];

    var phraseIndex = 0;
    var charIndex = 0;
    var deleting = false;
    var typeSpeed = 42;
    var deleteSpeed = 28;
    var pauseEnd = 1200;
    var pauseStart = 180;

    function tick() {
      var phrase = phrases[phraseIndex];

      if (!deleting) {
        el.textContent = phrase.slice(0, charIndex + 1);
        charIndex++;
        if (charIndex === phrase.length) {
          deleting = true;
          return setTimeout(tick, pauseEnd);
        }
        return setTimeout(tick, typeSpeed);
      }

      el.textContent = phrase.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        return setTimeout(tick, pauseStart);
      }
      return setTimeout(tick, deleteSpeed);
    }

    tick();
  }

  /* ---------- Scroll reveal + skill bars ---------- */
  function initReveal() {
    var reveals = document.querySelectorAll("[data-reveal]");
    if (!reveals.length) return;

    var reduceMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
      document.querySelectorAll(".skill-bar").forEach(function (bar) {
        var w = bar.getAttribute("data-width");
        bar.style.setProperty("--target-width", (w || 80) + "%");
        bar.classList.add("is-animated");
      });
      return;
    }

    var skillObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var bar = entry.target;
          var w = bar.getAttribute("data-width");
          bar.style.setProperty("--target-width", (w || 80) + "%");
          bar.classList.add("is-animated");
          skillObserver.unobserve(bar);
        });
      },
      { threshold: 0.25 }
    );

    document.querySelectorAll(".skill-bar").forEach(function (bar) {
      skillObserver.observe(bar);
    });

    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Project filtering ---------- */
  function initProjectFilter() {
    var buttons = document.querySelectorAll(".filter-btn");
    var cards = document.querySelectorAll(".project-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter") || "all";

        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });

        cards.forEach(function (card) {
          var cat = card.getAttribute("data-category");
          var show = filter === "all" || cat === filter;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* ---------- Contact form → inbox (FormSubmit.co native POST) ---------- */
  function initContactForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;

    var nameInput = document.getElementById("name");
    var emailInput = document.getElementById("email");
    var messageInput = document.getElementById("message");
    var nameErr = document.getElementById("name-error");
    var emailErr = document.getElementById("email-error");
    var messageErr = document.getElementById("message-error");
    var success = document.getElementById("form-success");
    var submitBtn = document.getElementById("contact-submit");
    var honey = document.getElementById("form-honey");
    var replyTo = form.querySelector('input[name="_replyto"]');

    function clearErrors() {
      [nameErr, emailErr, messageErr].forEach(function (el) {
        if (el) el.textContent = "";
      });
      [nameInput, emailInput, messageInput].forEach(function (input) {
        if (input) input.classList.remove("invalid");
      });
    }

    function showSuccess(text) {
      if (!success) return;
      success.classList.remove("is-error");
      success.textContent = text;
      success.hidden = false;
    }

    function validateName(value) {
      var v = (value || "").trim();
      if (!v) return "Please enter your name.";
      if (v.length < 2) return "Name must be at least 2 characters.";
      return "";
    }

    function validateEmail(value) {
      var v = (value || "").trim();
      if (!v) return "Please enter your email.";
      var re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!re.test(v)) return "Please enter a valid email address.";
      return "";
    }

    function validateMessage(value) {
      var v = (value || "").trim();
      if (!v) return "Please enter a message.";
      if (v.length < 10) return "Message should be at least 10 characters.";
      return "";
    }

    /* After FormSubmit redirects back with ?sent=1 */
    try {
      var params = new URLSearchParams(window.location.search);
      if (params.get("sent") === "1") {
        showSuccess("Message sent successfully. Thank you! I’ll get back to you soon.");
        if (window.history && window.history.replaceState) {
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname + window.location.hash
          );
        }
      }
    } catch (err) {}

    form.addEventListener("submit", function (e) {
      clearErrors();
      if (success) {
        success.hidden = true;
        success.textContent = "";
        success.classList.remove("is-error");
      }

      var nErr = validateName(nameInput && nameInput.value);
      var eErr = validateEmail(emailInput && emailInput.value);
      var mErr = validateMessage(messageInput && messageInput.value);

      if (nErr && nameErr) nameErr.textContent = nErr;
      if (eErr && emailErr) emailErr.textContent = eErr;
      if (mErr && messageErr) messageErr.textContent = mErr;

      if (nErr && nameInput) nameInput.classList.add("invalid");
      if (eErr && emailInput) emailInput.classList.add("invalid");
      if (mErr && messageInput) messageInput.classList.add("invalid");

      if (nErr || eErr || mErr) {
        e.preventDefault();
        return;
      }

      /* Honeypot filled → fake success, do not submit */
      if (honey && honey.value && String(honey.value).trim() !== "") {
        e.preventDefault();
        showSuccess("Message sent successfully. Thank you!");
        form.reset();
        return;
      }

      if (replyTo && emailInput) {
        replyTo.value = emailInput.value.trim();
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
      }
      /* Valid → allow native POST to FormSubmit (more reliable than AJAX) */
    });

    ["input", "blur"].forEach(function (evt) {
      if (nameInput) {
        nameInput.addEventListener(evt, function () {
          if (nameErr) nameErr.textContent = "";
          nameInput.classList.remove("invalid");
        });
      }
      if (emailInput) {
        emailInput.addEventListener(evt, function () {
          if (emailErr) emailErr.textContent = "";
          emailInput.classList.remove("invalid");
        });
      }
      if (messageInput) {
        messageInput.addEventListener(evt, function () {
          if (messageErr) messageErr.textContent = "";
          messageInput.classList.remove("invalid");
        });
      }
    });
  }

  /* ---------- Back to top ---------- */
  function initBackToTop() {
    var btn = document.getElementById("back-to-top");
    if (!btn) return;

    function toggle() {
      if (window.scrollY > 480) btn.classList.add("is-visible");
      else btn.classList.remove("is-visible");
    }

    window.addEventListener("scroll", toggle, { passive: true });
    toggle();

    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Footer year ---------- */
  function initYear() {
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  }

  /* ---------- Boot ---------- */
  function init() {
    initLoader();
    initTheme();
    initNav();
    initMobileHeaderHero();
    initSmoothScroll();
    initTyping();
    initReveal();
    initProjectFilter();
    initContactForm();
    initBackToTop();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
