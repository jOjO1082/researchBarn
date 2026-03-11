/* ==========================================================================
   ResearchData.ng — index.js
   All animations and interactions for the landing page.
   No styles live here — Tailwind classes are added/removed via JS
   to drive transitions that are already declared in the HTML.
   ========================================================================== */
(function () {
  "use strict";

  /* -------------------------------------------------------------------------
     HELPERS
  ------------------------------------------------------------------------- */

  function addClass(el, ...classes) {
    el.classList.add(...classes);
  }

  function removeClass(el, ...classes) {
    el.classList.remove(...classes);
  }

  function toggleClass(el, cls) {
    return el.classList.toggle(cls);
  }

  /* -------------------------------------------------------------------------
     1. NAV — add shadow on scroll
  ------------------------------------------------------------------------- */
  console.log("index.js loaded");

  const navbar = document.getElementById("navbar");

  function handleNavScroll() {
    if (!navbar) return;

    if (window.scrollY > 10) {
      addClass(navbar, "shadow-[0_2px_20px_rgba(15,23,42,0.07)]");
    } else {
      removeClass(navbar, "shadow-[0_2px_20px_rgba(15,23,42,0.07)]");
    }
  }

  if (navbar) {
    window.addEventListener("scroll", handleNavScroll, { passive: true });
  }

  /* -------------------------------------------------------------------------
     2. MOBILE MENU — hamburger toggle
  ------------------------------------------------------------------------- */
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");

  function openMobileMenu() {
    removeClass(mobileMenu, "hidden");
    hamburger.setAttribute("aria-expanded", "true");
  }

  function closeMobileMenu() {
    addClass(mobileMenu, "hidden");
    hamburger.setAttribute("aria-expanded", "false");
  }

  if (hamburger) {
    hamburger.addEventListener("click", () => {
      const isOpen = !mobileMenu.classList.contains("hidden");
      isOpen ? closeMobileMenu() : openMobileMenu();
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });

    document.addEventListener("click", (e) => {
      if (
        !mobileMenu.classList.contains("hidden") &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMobileMenu();
      }
    });
  }

  /* -------------------------------------------------------------------------
     3. PROCESS STEPS — connector line
  ------------------------------------------------------------------------- */
  const processSteps = document.getElementById("processSteps");

  function drawProcessLine() {
    if (!processSteps) return;

    const old = processSteps.querySelector(".process-line");
    if (old) old.remove();

    if (window.innerWidth < 768) return;

    const circles = processSteps.querySelectorAll(
      "[data-animate] > div:first-child",
    );

    if (circles.length < 2) return;

    const firstRect = circles[0].getBoundingClientRect();
    const lastRect = circles[circles.length - 1].getBoundingClientRect();
    const parentRect = processSteps.getBoundingClientRect();

    const line = document.createElement("div");
    line.className = "process-line";

    const top = firstRect.top - parentRect.top + firstRect.height / 2;
    const left = firstRect.left - parentRect.left + firstRect.width / 2;
    const right = parentRect.right - lastRect.right + lastRect.width / 2;

    Object.assign(line.style, {
      position: "absolute",
      zIndex: 0,
      top: top + "px",
      left: left + "px",
      right: right + "px",
      height: "2px",
      background: "linear-gradient(90deg, #4F46E5, #C7D2FE)",
    });

    processSteps.style.position = "relative";
    processSteps.prepend(line);
  }

  window.addEventListener("resize", drawProcessLine);

  /* -------------------------------------------------------------------------
     4. SCROLL ANIMATIONS
  ------------------------------------------------------------------------- */
  const HIDDEN_CLASSES = ["opacity-0", "translate-y-6"];
  const VISIBLE_CLASSES = ["opacity-100", "translate-y-0"];
  // transition helper classes kept in an array to avoid invalid token error
  const TRANSITION_CLASSES = ["transition-all", "duration-500", "ease-out"];

  function initAnimatedEl(el) {
    addClass(el, ...HIDDEN_CLASSES, ...TRANSITION_CLASSES);
  }

  function revealEl(el, delay = 0) {
    setTimeout(() => {
      removeClass(el, ...HIDDEN_CLASSES);
      addClass(el, ...VISIBLE_CLASSES);
    }, delay);
  }

  const animatedEls = document.querySelectorAll("[data-animate]");
  animatedEls.forEach(initAnimatedEl);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const parent = el.parentElement;
        let delay = 0;

        if (parent && parent.hasAttribute("data-stagger")) {
          const siblings = [...parent.querySelectorAll("[data-animate]")];
          const index = siblings.indexOf(el);
          delay = index * 80;
        }

        revealEl(el, delay);
        observer.unobserve(el);
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
  );

  animatedEls.forEach((el) => observer.observe(el));

  /* -------------------------------------------------------------------------
     5. FAQ ACCORDION
  ------------------------------------------------------------------------- */
  // wrap setup inside onload to ensure DOM is ready and log for debugging
  window.addEventListener("load", () => {
    const faqItems = document.querySelectorAll("[data-faq]");
    console.log("faqItems found", faqItems.length);

    // FAQ accordion behaviour: open/close on click
    faqItems.forEach((item, idx) => {
      const btn = item.querySelector("button");
      const body = item.querySelector(".faq-body");
      const icon = item.querySelector(".faq-icon");

      // ensure initial aria-expanded value
      if (btn) btn.setAttribute("aria-expanded", "false");

      if (btn) {
        btn.addEventListener("click", () => {
          console.log("faq click", idx);
          const isOpen = item.classList.toggle("open");
          btn.setAttribute("aria-expanded", isOpen ? "true" : "false");

          // swap plus/minus symbol
          if (icon) icon.textContent = isOpen ? "–" : "+";

          // animate body height and padding if present
          if (body) {
            if (isOpen) {
              const height = body.scrollHeight;
              body.style.maxHeight = height + "px";
              body.style.paddingTop = "0.75rem"; // restore padding when opened

              // clear max-height after transition so it can auto-expand if content changes
              const onEnd = (e) => {
                if (e.propertyName === "max-height") {
                  body.style.maxHeight = "none";
                  body.removeEventListener("transitionend", onEnd);
                }
              };
              body.addEventListener("transitionend", onEnd);
            } else {
              // before collapsing, set explicit height to trigger animation from current size
              const curHeight = body.scrollHeight;
              body.style.maxHeight = curHeight + "px";
              // force reflow so the change is picked up
              void body.offsetHeight;

              body.style.maxHeight = "0";
              body.style.paddingTop = "0";
            }
          }
        });
      }
    });
  });

  /* -------------------------------------------------------------------------
     6. FORM VALIDATION + TOAST
  ------------------------------------------------------------------------- */
  const form = document.getElementById("researchForm");
  const toast = document.getElementById("toast");
  const deadline = document.getElementById("deadline");

  if (deadline) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    deadline.min = tomorrow.toISOString().split("T")[0];
  }

  function markError(field) {
    removeClass(
      field,
      "border-slate-200",
      "focus:border-accent",
      "focus:ring-accent/10",
    );
    addClass(field, "border-red-400", "ring-2", "ring-red-400/20");

    field.addEventListener(
      "input",
      () => {
        removeClass(field, "border-red-400", "ring-2", "ring-red-400/20");
        addClass(
          field,
          "border-slate-200",
          "focus:border-accent",
          "focus:ring-accent/10",
        );
      },
      { once: true },
    );
  }

  function showToast(message, type = "success") {
    if (!toast) return;

    toast.textContent = message;

    removeClass(toast, "bg-green-500", "bg-red-500");
    addClass(toast, type === "success" ? "bg-green-500" : "bg-red-500");

    addClass(toast, "show");
    setTimeout(() => removeClass(toast, "show"), 4500);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const required = form.querySelectorAll("[required]");
      let valid = true;

      required.forEach((field) => {
        if (!field.value.trim()) {
          markError(field);
          valid = false;
        }
      });

      if (!valid) {
        const firstError = form.querySelector(".border-red-400");
        firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
        firstError?.focus();
        showToast("Please fill in all required fields.", "error");
        return;
      }

      // show immediate toast while we submit
      showToast("Sending your request…", "success");

      // send to Formspree
      const data = new FormData(form);
      let response;
      try {
        response = await fetch(form.action, {
          method: form.getAttribute("method") || "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
      } catch (networkErr) {
        console.error("Network error submitting form", networkErr);
        alert("Network error submitting the form. Please try again later.");
        return;
      }

      if (response.ok) {
        alert("Your request has been submitted successfully!");
        form.reset();
      } else {
        let errMsg = `status ${response.status}`;
        try {
          const errData = await response.json();
          console.error("Formspree error response", errData);
          if (errData.error) errMsg = errData.error;
          else if (errData.message) errMsg = errData.message;
        } catch (parseErr) {
          console.error("Failed to parse error response", parseErr);
        }
        alert("There was an error submitting the form: " + errMsg);
      }
    });
  }

  /* -------------------------------------------------------------------------
     7. RUN ON LOAD
  ------------------------------------------------------------------------- */
  window.addEventListener("load", () => {
    drawProcessLine();
    handleNavScroll();
  });
})();

// bottom listener removed; submission is handled above
