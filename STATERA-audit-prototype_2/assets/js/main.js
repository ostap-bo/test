/* =========================================================
   STATERA - prototype interactions
   Mobile menu, dropdowns, accordion, custom select/checkbox/radio,
   modals, forms, blog filter, quiz.
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    initMobileMenu();
    initMobileSubmenu();
    initModals();
    initAccordions();
    initCustomSelects();
    initForms();
    initBlogFilter();
    initQuiz();
    initHeaderShadowGuard();
  }

  /* ---------------- Mobile menu ---------------- */
  function initMobileMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".mobile-nav");
    var closeBtn = document.querySelector(".mobile-close");
    if (!toggle || !nav) return;

    function open() {
      nav.classList.add("open");
      toggle.classList.add("active");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    }
    function close() {
      nav.classList.remove("open");
      toggle.classList.remove("active");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    }
    toggle.addEventListener("click", function () {
      nav.classList.contains("open") ? close() : open();
    });
    if (closeBtn) closeBtn.addEventListener("click", close);
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", close);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------------- Mobile submenu (Services accordion in mobile nav) ---------------- */
  function initMobileSubmenu() {
    document.querySelectorAll(".mobile-sub-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sub = btn.parentElement.querySelector(".mobile-sub");
        if (!sub) return;
        var isOpen = sub.classList.contains("open");
        sub.classList.toggle("open", !isOpen);
        btn.classList.toggle("is-open", !isOpen);
      });
    });
  }

  /* ---------------- Modals ---------------- */
  function initModals() {
    var openers = document.querySelectorAll("[data-open-modal]");
    openers.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var id = btn.getAttribute("data-open-modal");
        var modal = document.getElementById(id);
        if (!modal) return;
        document.querySelectorAll(".modal-overlay.open").forEach(function (m) {
          if (m !== modal) closeModal(m);
        });
        openModal(modal);
      });
    });

    document.querySelectorAll(".modal-overlay").forEach(function (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeModal(overlay);
      });
      overlay.querySelectorAll(".modal-close").forEach(function (btn) {
        btn.addEventListener("click", function () {
          closeModal(overlay);
        });
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay.open").forEach(closeModal);
      }
    });
  }

  function openModal(modal) {
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal(modal) {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }

  /* ---------------- Accordion (FAQ) ---------------- */
  function initAccordions() {
    document.querySelectorAll(".accordion-trigger").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var item = trigger.closest(".accordion-item");
        if (!item) return;
        item.classList.toggle("open");
      });
    });
  }

  /* ---------------- Custom select ---------------- */
  function initCustomSelects() {
    var selects = document.querySelectorAll(".select");

    function closeAll(except) {
      selects.forEach(function (s) {
        if (s !== except) s.classList.remove("open");
      });
    }

    selects.forEach(function (sel) {
      var trigger = sel.querySelector(".select-trigger");
      var menu = sel.querySelector(".select-menu");
      var hidden = sel.querySelector("input[type=hidden]");
      var valueEl = sel.querySelector(".value");
      var options = sel.querySelectorAll(".select-option");
      var activeIndex = -1;

      trigger.addEventListener("click", function (e) {
        e.stopPropagation();
        var willOpen = !sel.classList.contains("open");
        closeAll(sel);
        sel.classList.toggle("open", willOpen);
      });

      options.forEach(function (opt, idx) {
        opt.addEventListener("click", function () {
          selectOption(opt, idx);
        });
      });

      function selectOption(opt, idx) {
        options.forEach(function (o) { o.classList.remove("selected"); });
        opt.classList.add("selected");
        valueEl.textContent = opt.textContent.trim();
        valueEl.classList.remove("ph-text");
        if (hidden) {
          hidden.value = opt.getAttribute("data-value") || opt.textContent.trim();
          hidden.dispatchEvent(new Event("input", { bubbles: true }));
        }
        var field = sel.closest(".field");
        if (field) field.classList.remove("invalid");
        activeIndex = idx;
        sel.classList.remove("open");
      }

      trigger.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
          e.preventDefault();
          sel.classList.add("open");
          activeIndex = Math.min(activeIndex + 1, options.length - 1);
          highlight();
        } else if (e.key === "Escape") {
          sel.classList.remove("open");
        }
      });

      sel.addEventListener("keydown", function (e) {
        if (!sel.classList.contains("open")) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          activeIndex = Math.min(activeIndex + 1, options.length - 1);
          highlight();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          activeIndex = Math.max(activeIndex - 1, 0);
          highlight();
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (activeIndex >= 0) selectOption(options[activeIndex], activeIndex);
        } else if (e.key === "Escape") {
          sel.classList.remove("open");
        }
      });

      function highlight() {
        options.forEach(function (o, i) {
          o.classList.toggle("active", i === activeIndex);
        });
      }
    });

    document.addEventListener("click", function () {
      closeAll(null);
    });
  }

  /* ---------------- Forms: validation + demo success state ---------------- */
  function initForms() {
    document.querySelectorAll("form.js-validate").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var valid = validateForm(form);
        if (!valid) return;

        var wrap = form.closest(".form-wrap");
        var body = wrap ? wrap.querySelector(".form-body") : null;
        var success = wrap ? wrap.querySelector(".form-success") : null;

        if (body && success) {
          body.classList.add("hide");
          success.classList.add("show");
          success.setAttribute("tabindex", "-1");
          success.focus({ preventScroll: false });
        } else {
          form.reset();
        }
      });

      form.querySelectorAll("input, textarea").forEach(function (input) {
        input.addEventListener("input", function () {
          var field = input.closest(".field");
          if (field) field.classList.remove("invalid");
        });
      });
    });

    document.querySelectorAll(".js-form-reset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wrap = btn.closest(".form-wrap");
        if (!wrap) return;
        var form = wrap.querySelector("form");
        var body = wrap.querySelector(".form-body");
        var success = wrap.querySelector(".form-success");
        if (form) form.reset();
        wrap.querySelectorAll(".select").forEach(function (sel) {
          sel.querySelectorAll(".select-option").forEach(function (o) { o.classList.remove("selected"); });
          var v = sel.querySelector(".value");
          if (v) { v.textContent = v.getAttribute("data-placeholder") || v.textContent; v.classList.add("ph-text"); }
        });
        if (body) body.classList.remove("hide");
        if (success) success.classList.remove("show");
      });
    });
  }

  function validateForm(form) {
    var valid = true;
    form.querySelectorAll("[required]").forEach(function (input) {
      var field = input.closest(".field");
      var ok = true;
      if (input.type === "checkbox") {
        ok = input.checked;
      } else {
        ok = input.value.trim().length > 0;
      }
      if (ok && input.type === "email") {
        ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      }
      if (!ok) {
        valid = false;
        if (field) field.classList.add("invalid");
      } else if (field) {
        field.classList.remove("invalid");
      }
    });
    if (!valid) {
      var firstInvalid = form.querySelector(".field.invalid input, .field.invalid textarea");
      if (firstInvalid) firstInvalid.focus();
    }
    return valid;
  }

  /* ---------------- Blog category filter ---------------- */
  function initBlogFilter() {
    var chips = document.querySelectorAll(".cat-chip");
    if (!chips.length) return;
    var cards = document.querySelectorAll(".blog-card");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        var filter = chip.getAttribute("data-filter");
        cards.forEach(function (card) {
          var cat = card.getAttribute("data-cat");
          var show = filter === "all" || filter === cat;
          card.classList.toggle("js-hidden", !show);
        });
      });
    });
  }

  /* ---------------- Quiz (inline page section, not a popup) ---------------- */
  function initQuiz() {
    var root = document.getElementById("site-quiz");
    if (!root) return;

    var steps = Array.prototype.slice.call(root.querySelectorAll(".quiz-step"));
    var dots = Array.prototype.slice.call(root.querySelectorAll(".quiz-progress .dot"));
    var progressRow = root.querySelector(".quiz-progress-row");
    var body = root.querySelector(".quiz-body");
    var result = root.querySelector(".quiz-result");
    var backBtn = root.querySelector(".js-quiz-back");
    var nextBtn = root.querySelector(".js-quiz-next");
    var restartBtn = root.querySelector(".js-quiz-restart");
    var currentLabel = root.querySelector(".js-quiz-current");
    var totalSteps = steps.length;
    var current = 0;
    var concernValue = null;

    function render() {
      steps.forEach(function (s, i) { s.classList.toggle("active", i === current); });
      dots.forEach(function (d, i) { d.classList.toggle("done", i <= current); });
      if (currentLabel) currentLabel.textContent = current + 1;
      backBtn.style.visibility = current === 0 ? "hidden" : "visible";
      var isLast = current === totalSteps - 1;
      nextBtn.textContent = nextBtn.getAttribute(isLast ? "data-label-submit" : "data-label-next");
      updateNextState();
    }

    function currentStepValid() {
      var step = steps[current];
      var radios = step.querySelectorAll('input[type="radio"]');
      if (radios.length) {
        return Array.prototype.some.call(radios, function (r) { return r.checked; });
      }
      var requiredInputs = step.querySelectorAll("[required]");
      if (!requiredInputs.length) return true;
      return Array.prototype.every.call(requiredInputs, function (inp) {
        if (inp.type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
        return inp.value.trim().length > 0;
      });
    }

    function updateNextState() {
      nextBtn.disabled = !currentStepValid();
    }

    root.addEventListener("change", updateNextState);
    root.addEventListener("input", updateNextState);

    backBtn.addEventListener("click", function () {
      if (current > 0) { current -= 1; render(); }
    });

    nextBtn.addEventListener("click", function () {
      if (!currentStepValid()) return;
      var step = steps[current];
      var checkedConcern = step.querySelector('input[name="quiz-concern"]:checked');
      if (checkedConcern) concernValue = checkedConcern.value;

      if (current < totalSteps - 1) {
        current += 1;
        render();
      } else {
        body.classList.add("hide");
        if (progressRow) progressRow.classList.add("hide");
        showResult();
      }
    });

    function showResult() {
      result.querySelectorAll("[data-result]").forEach(function (panel) {
        panel.classList.toggle("show", panel.getAttribute("data-result") === concernValue);
      });
      result.classList.add("show");
    }

    function resetQuiz() {
      current = 0;
      concernValue = null;
      root.querySelectorAll('input[type="radio"]').forEach(function (r) { r.checked = false; });
      root.querySelectorAll('input[type="text"], input[type="email"]').forEach(function (i) { i.value = ""; });
      result.classList.remove("show");
      result.querySelectorAll("[data-result]").forEach(function (p) { p.classList.remove("show"); });
      body.classList.remove("hide");
      if (progressRow) progressRow.classList.remove("hide");
      render();
    }

    if (restartBtn) restartBtn.addEventListener("click", resetQuiz);

    render();
  }

  /* ---------------- Header shadow on scroll ---------------- */
  function initHeaderShadowGuard() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      header.style.boxShadow = window.scrollY > 6 ? "0 2px 10px rgba(17,17,16,0.08)" : "none";
    }
    document.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
