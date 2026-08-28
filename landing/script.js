(function () {
  "use strict";

  var header = document.getElementById("header");
  var hamburger = document.getElementById("hamburger");
  var gnbMobile = document.getElementById("gnb-mobile");
  var topBtn = document.getElementById("topBtn");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header scroll state ---------- */
  function onScroll() {
    var scrolled = window.scrollY > 80;
    header.classList.toggle("is-scrolled", scrolled);
    if (topBtn) topBtn.hidden = window.scrollY < 400;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile hamburger menu ---------- */
  if (hamburger && gnbMobile) {
    hamburger.addEventListener("click", function () {
      var open = gnbMobile.classList.toggle("is-open");
      hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    gnbMobile.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        gnbMobile.classList.remove("is-open");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Mobile fixed CTA bar (inject) ---------- */
  function setupMobileCtaBar() {
    var isMobile = window.matchMedia("(max-width: 1023px)").matches;
    var existing = document.querySelector(".mobile-cta-bar");
    if (isMobile && !existing) {
      var bar = document.createElement("div");
      bar.className = "mobile-cta-bar";
      bar.innerHTML = '<a href="#contact" class="btn btn--primary">업무 진단 신청</a>';
      document.body.appendChild(bar);
      document.body.classList.add("has-mobile-bar");
    } else if (!isMobile && existing) {
      existing.remove();
      document.body.classList.remove("has-mobile-bar");
    }
  }
  setupMobileCtaBar();
  window.addEventListener("resize", setupMobileCtaBar);

  /* ---------- Anchor scroll offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var id = link.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var headerH = header.classList.contains("is-scrolled") ? 64 : 88;
      var top = target.getBoundingClientRect().top + window.scrollY - headerH;
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      history.pushState(null, "", id);
    });
  });

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            setTimeout(function () {
              entry.target.classList.add("is-visible");
            }, reduceMotion ? 0 : (i % 4) * 80);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal").forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- S4 Features scrollytelling ---------- */
  var s4Steps = document.querySelectorAll(".s4-step");
  var s4Mockups = document.querySelectorAll(".s4-mockup");
  var s4Dots = document.querySelectorAll(".s4-dot");
  var s4Markers = document.querySelectorAll(".s4-marker");

  function setActiveStep(index) {
    s4Steps.forEach(function (el) {
      el.classList.toggle("is-active", Number(el.dataset.step) === index);
    });
    s4Mockups.forEach(function (el) {
      el.classList.toggle("is-active", Number(el.dataset.step) === index);
    });
    s4Dots.forEach(function (el) {
      el.classList.toggle("is-active", Number(el.dataset.goto) === index);
    });
  }
  setActiveStep(0);

  if (s4Markers.length && "IntersectionObserver" in window) {
    var s4Observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveStep(Number(entry.target.dataset.step));
          }
        });
      },
      { threshold: 0, rootMargin: "-50% 0px -50% 0px" }
    );
    s4Markers.forEach(function (el) { s4Observer.observe(el); });
  }

  s4Dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      var step = Number(dot.dataset.goto);
      var marker = document.querySelector('.s4-marker[data-step="' + step + '"]');
      if (marker) {
        var headerH = header.classList.contains("is-scrolled") ? 64 : 88;
        var top = marker.getBoundingClientRect().top + window.scrollY - headerH - 40;
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  });

  /* ---------- Terms modal ---------- */
  var termsModal = document.getElementById("termsModal");
  var termsLink = document.getElementById("termsLink");
  if (termsModal && termsLink) {
    termsLink.addEventListener("click", function (e) {
      e.preventDefault();
      termsModal.hidden = false;
    });
    termsModal.querySelectorAll("[data-close-modal]").forEach(function (el) {
      el.addEventListener("click", function () { termsModal.hidden = true; });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !termsModal.hidden) termsModal.hidden = true;
    });
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contactForm");
  var formError = document.getElementById("formError");
  var formSuccess = document.getElementById("formSuccess");
  var messageField = document.getElementById("message");
  var charCount = document.getElementById("charCount");

  if (messageField && charCount) {
    messageField.addEventListener("input", function () {
      charCount.textContent = String(messageField.value.length);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      formError.textContent = "";
      formSuccess.hidden = true;

      // honeypot: silently drop
      var honeypot = form.querySelector('[name="website"]');
      if (honeypot && honeypot.value) {
        return;
      }

      var required = form.querySelectorAll("[required]");
      var missing = [];
      required.forEach(function (field) {
        if (field.type === "checkbox" ? !field.checked : !field.value.trim()) {
          missing.push(field);
        }
      });

      var emailField = document.getElementById("email");
      var emailValid = emailField.value.trim() === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim());

      if (missing.length > 0 || !emailValid) {
        formError.textContent = !emailValid
          ? "이메일 형식을 확인해주세요."
          : "필수 항목을 모두 입력해주세요.";
        missing[0] && missing[0].focus({ preventScroll: true });
        return;
      }

      // NOTE: 실제 배포 시 이 부분을 메일 발송 API 또는
      // Google Apps Script / Slack Webhook 호출로 교체해야 합니다.
      var payload = Object.fromEntries(new FormData(form).entries());
      console.log("[지구링크 문의 접수 - 시뮬레이션]", payload);

      formSuccess.hidden = false;
      form.reset();
      if (charCount) charCount.textContent = "0";
    });
  }
})();
