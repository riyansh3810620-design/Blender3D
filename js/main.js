/* ==========================================================================
   RIYANS — Interactive Script
   Smooth animated section scrolling, scroll-spy, text animations, Web3Forms, WhatsApp
   ========================================================================== */

(function () {
  "use strict";

  const CFG = window.RIYANS_CONFIG || {
    web3formsAccessKey: "YOUR_WEB3FORMS_ACCESS_KEY",
    whatsappNumber: "918920653189",
    studioName: "Riyans 3D Studio"
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Header Scroll State & Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const header = document.querySelector(".site-header");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileDrawerClose = document.getElementById("mobile-drawer-close");

  function syncHeaderScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 18);
  }

  window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  function setDrawerOpen(open) {
    if (!mobileDrawer) return;
    mobileDrawer.classList.toggle("open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener("click", () => setDrawerOpen(true));
  }
  if (mobileDrawerClose) {
    mobileDrawerClose.addEventListener("click", () => setDrawerOpen(false));
  }
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
      closeWorkModal();
    }
  });

  /* ------------------------------------------------------------------------
     2. Smooth Animated Auto-Scroll & Navbar Scroll-Spy
     ------------------------------------------------------------------------ */
  let activeScrollAnim = null;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function smoothScrollToElement(targetEl, duration = 820) {
    if (!targetEl) return;

    const headerOffset = header ? header.offsetHeight + 10 : 84;
    const startY = window.scrollY;
    const rawTargetY = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.min(Math.max(0, rawTargetY), maxScroll);
    const distance = targetY - startY;

    if (prefersReducedMotion || Math.abs(distance) < 2) {
      window.scrollTo(0, targetY);
      return;
    }

    if (activeScrollAnim) {
      cancelAnimationFrame(activeScrollAnim);
    }

    const startTime = performance.now();
    // Scale duration subtly with scroll distance so short & long jumps both feel fluid
    const computedDuration = Math.min(1050, Math.max(520, Math.abs(distance) * 0.42, duration * 0.65));

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / computedDuration, 1);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        activeScrollAnim = requestAnimationFrame(step);
      } else {
        activeScrollAnim = null;
      }
    }

    activeScrollAnim = requestAnimationFrame(step);
  }

  function setActiveNavHash(hash) {
    const allNavLinks = document.querySelectorAll(".nav-links a[href^='#'], .mobile-nav-list a[href^='#']");
    allNavLinks.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === hash);
    });
  }

  function applyContactPrefill({ service, plan, ref }) {
    const budgetSelect = document.getElementById("budget");
    const messageField = document.getElementById("message");

    if (budgetSelect && plan) {
      const lowerPlan = plan.toLowerCase();
      const match = Array.from(budgetSelect.options).find(
        (opt) =>
          (lowerPlan.includes("basic") && opt.value.toLowerCase().includes("basic")) ||
          (lowerPlan.includes("standard") && opt.value.toLowerCase().includes("standard")) ||
          (lowerPlan.includes("premium") && opt.value.toLowerCase().includes("premium"))
      );
      if (match) budgetSelect.value = match.value;
    }

    if (messageField && (plan || ref || service)) {
      const parts = [];
      if (plan) parts.push(`Interested in the "${plan}" package.`);
      if (ref) parts.push(`Inspired by portfolio piece: "${ref}".`);
      if (service && !plan && !ref) parts.push(`Inquiry for ${service}.`);
      if (parts.length) {
        messageField.value = parts.join(" ") + "\n\nProject details: ";
      }
    }
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"], button[data-scroll-target]').forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        if (trigger.hasAttribute("data-whatsapp-link")) return;

        const href = trigger.getAttribute("href") || trigger.getAttribute("data-scroll-target");
        if (!href || href === "#") return;

        const targetEl = document.querySelector(href);
        if (!targetEl) return;

        e.preventDefault();
        setDrawerOpen(false);

        const service = trigger.getAttribute("data-select-service");
        const plan = trigger.getAttribute("data-select-plan");
        const ref = trigger.getAttribute("data-select-ref");
        if (service || plan || ref) {
          applyContactPrefill({ service, plan, ref });
        }

        if (href.startsWith("#")) {
          setActiveNavHash(href);
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", href);
          }
        }

        smoothScrollToElement(targetEl);
      });
    });
  }

  function initScrollSpy() {
    const sectionIds = ["#home", "#services", "#pricing", "#contact"];
    const sections = sectionIds.map((id) => document.querySelector(id)).filter(Boolean);
    if (!sections.length) return;

    function updateSpy() {
      const scrollPos = window.scrollY + (header ? header.offsetHeight + 120 : 180);
      let currentId = sectionIds[0];

      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) {
          currentId = `#${sec.id}`;
        }
      });

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        currentId = `#${sections[sections.length - 1].id}`;
      }

      setActiveNavHash(currentId);
    }

    window.addEventListener("scroll", updateSpy, { passive: true });
    updateSpy();
  }

  /* ------------------------------------------------------------------------
     3. Kinetic Scroll Text Animations & Reveal Observer
     ------------------------------------------------------------------------ */
  function splitTextNodesIntoWords(element) {
    let wordCounter = 0;

    function walk(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        if (!text || !text.trim()) return;

        const fragment = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);
        tokens.forEach((token) => {
          if (/^\s+$/.test(token)) {
            fragment.appendChild(document.createTextNode(token));
          } else if (token.length > 0) {
            const wrap = document.createElement("span");
            wrap.className = "word-wrap";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.style.setProperty("--word-idx", String(wordCounter++));
            inner.textContent = token;
            wrap.appendChild(inner);
            fragment.appendChild(wrap);
          }
        });
        node.parentNode.replaceChild(fragment, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        Array.from(node.childNodes).forEach(walk);
      }
    }

    walk(element);
  }

  function initScrollAnimations() {
    const textEls = document.querySelectorAll(".reveal-text");
    const revealEls = document.querySelectorAll(".reveal-up, .reveal-line, .reveal-text");

    if (!prefersReducedMotion) {
      textEls.forEach((el) => splitTextNodesIntoWords(el));
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay");
            if (delay) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px"
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Animated Number Counters
     ------------------------------------------------------------------------ */
  function animateCounter(el) {
    const target = parseFloat(el.getAttribute("data-target") || "0");
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    const duration = 1350;
    const startTime = performance.now();

    const formatNum = (val) => (target >= 1000 ? val.toLocaleString("en-IN") : String(val));

    function frame(now) {
      const elapsed = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = Math.round(target * eased);
      el.textContent = `${prefix}${formatNum(current)}${suffix}`;
      if (elapsed < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = `${prefix}${formatNum(target)}${suffix}`;
      }
    }

    if (prefersReducedMotion) {
      el.textContent = `${prefix}${formatNum(target)}${suffix}`;
    } else {
      requestAnimationFrame(frame);
    }
  }

  function initCounters() {
    const counters = document.querySelectorAll(".count-up");
    if (!counters.length) return;

    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
      counters.forEach((c) => animateCounter(c));
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ------------------------------------------------------------------------
     5. WhatsApp Link Hydration
     ------------------------------------------------------------------------ */
  function buildWhatsAppUrl(message) {
    const cleanNum = String(CFG.whatsappNumber || "").replace(/[^\d]/g, "");
    const encoded = encodeURIComponent(
      message || "Hi Riyans Studio! I'd like to discuss a Blender 3D project."
    );
    return `https://wa.me/${cleanNum}?text=${encoded}`;
  }

  function initWhatsAppLinks() {
    document.querySelectorAll("[data-whatsapp-link]").forEach((anchor) => {
      const customText = anchor.getAttribute("data-whatsapp-text");
      anchor.setAttribute("href", buildWhatsAppUrl(customText));
      anchor.setAttribute("target", "_blank");
      anchor.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ------------------------------------------------------------------------
     6. Portfolio Category Filter & Quick-View Modal
     ------------------------------------------------------------------------ */
  function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll("[data-filter-btn]");
    const workCards = document.querySelectorAll(".work-card[data-category]");
    if (!filterButtons.length || !workCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter-btn");
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        workCards.forEach((card) => {
          const cardCat = card.getAttribute("data-category");
          const show = category === "all" || cardCat === category;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  const workModal = document.getElementById("work-modal");
  function openWorkModal(card) {
    if (!workModal) return;
    const img = card.querySelector("img");
    const title = card.getAttribute("data-title") || "3D Case Study";
    const category = card.getAttribute("data-category-label") || "Blender Cycles";
    const desc = card.getAttribute("data-desc") || "";
    const specs = card.getAttribute("data-specs") || "";

    const modalImg = workModal.querySelector("[data-modal-img]");
    const modalTitle = workModal.querySelector("[data-modal-title]");
    const modalCat = workModal.querySelector("[data-modal-category]");
    const modalDesc = workModal.querySelector("[data-modal-desc]");
    const modalSpecs = workModal.querySelector("[data-modal-specs]");
    const modalWa = workModal.querySelector("[data-modal-whatsapp]");
    const modalQuote = workModal.querySelector("[data-modal-quote]");

    if (modalImg && img) {
      modalImg.src = img.src;
      modalImg.alt = title;
    }
    if (modalTitle) modalTitle.textContent = title;
    if (modalCat) modalCat.textContent = category;
    if (modalDesc) modalDesc.textContent = desc;
    if (modalSpecs) modalSpecs.textContent = specs;
    if (modalWa) {
      modalWa.href = buildWhatsAppUrl(
        `Hi Riyans Studio! I saw "${title}" (${category}) in your portfolio and want to discuss a similar 3D project.`
      );
    }
    if (modalQuote) {
      modalQuote.setAttribute("data-select-service", category);
      modalQuote.setAttribute("data-select-ref", title);
    }

    workModal.classList.add("open");
    workModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeWorkModal() {
    if (!workModal || !workModal.classList.contains("open")) return;
    workModal.classList.remove("open");
    workModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initWorkModal() {
    if (!workModal) return;
    document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        const card = trigger.closest(".work-card");
        if (card) openWorkModal(card);
      });
    });

    const modalQuoteBtn = workModal.querySelector("[data-modal-quote]");
    if (modalQuoteBtn) {
      modalQuoteBtn.addEventListener("click", (e) => {
        const contactSection = document.getElementById("contact");
        if (contactSection) {
          e.preventDefault();
          const service = modalQuoteBtn.getAttribute("data-select-service");
          const ref = modalQuoteBtn.getAttribute("data-select-ref");
          closeWorkModal();
          applyContactPrefill({ service, ref });
          smoothScrollToElement(contactSection);
        }
      });
    }

    workModal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeWorkModal);
    });

    workModal.addEventListener("click", (e) => {
      if (e.target === workModal) closeWorkModal();
    });
  }

  /* ------------------------------------------------------------------------
     7. Pricing Billing Toggle (Per Project vs Monthly Retainer)
     ------------------------------------------------------------------------ */
  function initPricingToggle() {
    const toggleBtns = document.querySelectorAll("[data-billing-mode]");
    const priceEls = document.querySelectorAll("[data-project-price]");
    if (!toggleBtns.length || !priceEls.length) return;

    toggleBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-billing-mode");
        toggleBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        priceEls.forEach((el) => {
          const val =
            mode === "retainer"
              ? el.getAttribute("data-retainer-price")
              : el.getAttribute("data-project-price");
          const unit =
            mode === "retainer"
              ? el.getAttribute("data-retainer-unit")
              : el.getAttribute("data-project-unit");

          const amountSpan = el.querySelector(".price-value");
          const unitSpan = el.querySelector(".price-unit");
          if (amountSpan && val !== null) amountSpan.textContent = val;
          if (unitSpan && unit !== null) unitSpan.textContent = unit;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    const items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      const panel = item.querySelector(".faq-panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        items.forEach((other) => {
          other.classList.remove("open");
          const otherTrigger = other.querySelector(".faq-trigger");
          const otherPanel = other.querySelector(".faq-panel");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.style.maxHeight = null;
        });

        if (!isOpen) {
          item.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
          panel.style.maxHeight = `${panel.scrollHeight}px`;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Contact Page Prefill & Web3Forms Email Submission
     ------------------------------------------------------------------------ */
  function prefillContactFromQuery() {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    const plan = params.get("plan");
    const ref = params.get("ref");
    if (service || plan || ref) {
      applyContactPrefill({ service, plan, ref });
    }
  }

  function resolveWeb3FormsKey(form) {
    const keyInput = form.querySelector('input[name="access_key"]');
    const inputKey = keyInput ? keyInput.value.trim() : "";
    if (inputKey && inputKey !== "YOUR_WEB3FORMS_ACCESS_KEY") {
      return inputKey;
    }
    return CFG.web3formsAccessKey;
  }

  function showFormStatus(statusEl, type, htmlMessage) {
    if (!statusEl) return;
    statusEl.className = `form-status ${type}`;
    statusEl.innerHTML = htmlMessage;
  }

  function triggerThankYouAnimation(thankYouEl) {
    if (!thankYouEl) return;
    thankYouEl.hidden = false;
    thankYouEl.classList.remove("is-animated");
    void thankYouEl.offsetWidth;
    thankYouEl.classList.add("is-animated");
  }

  function showContactThankYou(form, statusEl) {
    const thankYouEl = document.getElementById("contact-thank-you");
    if (!thankYouEl) {
      showFormStatus(statusEl, "success", "THANK YOU! We will contact you in 24 hours.");
      return;
    }
    if (statusEl) {
      statusEl.className = "form-status";
      statusEl.textContent = "";
    }
    form.hidden = true;
    triggerThankYouAnimation(thankYouEl);
  }

  function resetContactThankYou() {
    const form = document.getElementById("riyans-contact-form");
    const thankYouEl = document.getElementById("contact-thank-you");
    if (thankYouEl) {
      thankYouEl.hidden = true;
      thankYouEl.classList.remove("is-animated");
    }
    if (form) {
      form.hidden = false;
    }
  }

  async function submitWeb3FormsPayload(payload) {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });
    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }
    return { ok: res.ok && Boolean(data.success), data };
  }

  function attachWeb3FormsHandler(formId, statusId) {
    const form = document.getElementById(formId);
    const statusEl = document.getElementById(statusId);
    if (!form) return;

    if (formId === "riyans-contact-form") {
      const sendAnotherBtn = document.getElementById("contact-send-another");
      if (sendAnotherBtn) {
        sendAnotherBtn.addEventListener("click", () => {
          resetContactThankYou();
          const nameInput = form.querySelector('[name="name"]');
          if (nameInput) nameInput.focus();
        });
      }
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const botcheck = form.querySelector('[name="botcheck"]');
      if (botcheck && botcheck.checked) {
        return;
      }

      const nameField = form.querySelector('[name="name"]');
      const emailField = form.querySelector('[name="email"]');
      const messageField = form.querySelector('[name="message"]');
      const nameVal = (nameField?.value || "").trim();
      const emailVal = (emailField?.value || "").trim();
      const msgVal = (messageField?.value || "").trim();

      if (!nameVal || !emailVal || !msgVal) {
        showFormStatus(statusEl, "error", "Please fill in your Name, Email, and Project Details.");
        if (!nameVal && nameField) nameField.focus();
        else if (!emailVal && emailField) emailField.focus();
        else if (messageField) messageField.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      const accessKey = resolveWeb3FormsKey(form);

      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        const budgetVal = (form.querySelector('[name="budget"]')?.value || "Flexible").trim();
        const waFallback = buildWhatsAppUrl(
          `Hi Riyans Studio! Name: ${nameVal} | Email: ${emailVal} | Budget: ${budgetVal} | Brief: ${msgVal}`
        );

        showFormStatus(
          statusEl,
          "error",
          `Web3Forms API key is not configured yet. Add your key in <code>js/config.js</code> (or the hidden <code>access_key</code> field) to receive emails directly — or <a href="${waFallback}" target="_blank" rel="noopener" style="text-decoration:underline;">send this brief via WhatsApp right now</a>.`
        );
        return;
      }

      const formData = new FormData(form);
      formData.set("access_key", accessKey);
      formData.set("name", nameVal);
      formData.set("email", emailVal);
      formData.set("message", msgVal);
      const payload = Object.fromEntries(formData.entries());
      payload.replyto = emailVal;
      payload.subject = `New Blender 3D Project Inquiry — ${nameVal}`;
      delete payload.botcheck;

      if (statusEl) {
        statusEl.className = "form-status";
        statusEl.textContent = "";
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const { ok, data } = await submitWeb3FormsPayload(payload);

        if (ok) {
          const customOpt = document.getElementById("budget-custom-opt");
          if (customOpt) customOpt.remove();
          form.reset();
          if (formId === "riyans-contact-form") {
            showContactThankYou(form, statusEl);
          } else {
            showFormStatus(
              statusEl,
              "success",
              "THANK YOU! We will contact you in 24 hours."
            );
          }
        } else {
          showFormStatus(
            statusEl,
            "error",
            data.message || "Unable to send your message right now. Please try WhatsApp below."
          );
        }
      } catch (err) {
        showFormStatus(
          statusEl,
          "error",
          "Network error while reaching Web3Forms. Please check your connection or message us on WhatsApp."
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
  }

  function initSendViaWhatsAppButton() {
    const waSubmitBtn = document.getElementById("send-via-whatsapp-btn");
    const form = document.getElementById("riyans-contact-form");
    if (!waSubmitBtn || !form) return;

    waSubmitBtn.addEventListener("click", () => {
      const name = (form.querySelector('[name="name"]')?.value || "Not provided").trim();
      const email = (form.querySelector('[name="email"]')?.value || "Not provided").trim();
      const phone = (form.querySelector('[name="phone"]')?.value || "Not provided").trim();
      const budget = (form.querySelector('[name="budget"]')?.value || "Flexible").trim();
      const message = (form.querySelector('[name="message"]')?.value || "").trim();

      const text = [
        `*New Blender 3D Project Inquiry — Riyans Studio*`,
        `• Name: ${name}`,
        `• Email: ${email}`,
        `• Phone: ${phone}`,
        `• Budget: ${budget}`,
        `• Brief: ${message || "Let's discuss scope and references."}`
      ].join("\n");

      window.open(buildWhatsAppUrl(text), "_blank", "noopener,noreferrer");
    });
  }

  /* ------------------------------------------------------------------------
     9. Customize Renders & 360° Video Configurator
     ------------------------------------------------------------------------ */
  function initCustomizeStudio() {
    const section = document.getElementById("customize");
    if (!section) return;

    const catCards = section.querySelectorAll("[data-cust-cat]");
    const packBtns = section.querySelectorAll("[data-cust-pack]");
    const lightingBtns = section.querySelectorAll("[data-cust-lighting]");
    const bgBtns = section.querySelectorAll("[data-cust-bg]");
    const resBtns = section.querySelectorAll("[data-cust-res]");
    const videoBtns = section.querySelectorAll("[data-cust-video]");
    const angleDec = document.getElementById("cust-angle-dec");
    const angleInc = document.getElementById("cust-angle-inc");
    const angleValEl = document.getElementById("cust-angle-val");

    const sumIcon = document.getElementById("cust-sum-icon");
    const sumCat = document.getElementById("cust-sum-cat");
    const sumLighting = document.getElementById("cust-sum-lighting");
    const sumBg = document.getElementById("cust-sum-bg");
    const sumRes = document.getElementById("cust-sum-res");
    const sumVideoRow = document.getElementById("cust-video-meta-row");
    const sumVideo = document.getElementById("cust-sum-video");
    const breakdownList = document.getElementById("cust-breakdown-list");
    const totalEl = document.getElementById("cust-total-amount");
    const advanceEl = document.getElementById("cust-advance-text");
    const calcBtn = document.getElementById("cust-calculate-btn");
    const quoteModal = document.getElementById("cust-quote-modal");
    const modalCloseBtn = document.getElementById("cust-modal-close");
    const quoteBody = document.getElementById("cust-quote-body");
    const quoteStatus = document.getElementById("cust-quote-status");
    const quoteThankYou = document.getElementById("cust-thank-you");
    const quoteThankYouDone = document.getElementById("cust-thank-you-done");
    const bookBtn = document.getElementById("cust-book-btn");
    const waBtn = document.getElementById("cust-wa-btn");

    function resetQuoteModalView() {
      if (quoteBody) quoteBody.hidden = false;
      if (quoteThankYou) {
        quoteThankYou.hidden = true;
        quoteThankYou.classList.remove("is-animated");
      }
      if (quoteStatus) {
        quoteStatus.className = "form-status";
        quoteStatus.textContent = "";
      }
    }

    function openQuoteModal() {
      if (!quoteModal) return;
      resetQuoteModalView();
      renderSummary();
      quoteModal.classList.add("open");
      quoteModal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeQuoteModal() {
      if (!quoteModal || !quoteModal.classList.contains("open")) return;
      quoteModal.classList.remove("open");
      quoteModal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    const state = {
      catIcon: "🧴",
      catName: "Cosmetics & Skincare",
      modelingFee: 0,
      packLabel: "Basic Studio",
      baseAngles: 2,
      extraAngles: 0,
      bundleSavings: 15,
      propsFee: 0,
      propsLabel: "",
      lightingName: "Pure White Studio",
      lightingFee: 0,
      bgName: "Auto-Match",
      bgFee: 0,
      resName: "2K HD",
      resFee: 0,
      videoName: "Stills Only",
      videoFee: 0
    };

    const shortenLabel = (raw) =>
      String(raw || "")
        .replace(/\s*\(Included\)/i, "")
        .replace("Auto-Match Mood BG", "Auto-Match")
        .replace("Transparent Alpha PNG", "Transparent PNG")
        .replace("Custom Lifestyle Scene", "Lifestyle Scene")
        .replace("2K Standard HD (2048×2048)", "2K HD")
        .replace("4K Ultra HD (4096×4096)", "4K UHD")
        .replace("8K Print Master (8192×8192)", "8K Print")
        .replace("Soft Editorial Daylight", "Soft Daylight")
        .replace("Dramatic Dark / Rim Studio", "Dark Rim Studio")
        .replace("360° Turntable Loop (10s • 4K)", "360° Loop (10s)")
        .replace("360° Pro Product Reveal (15s • 4K)", "360° Reveal (15s)")
        .replace("None (Stills Only)", "Stills Only")
        .trim();

    const formatUSD = (num) => {
      const abs = Math.abs(num);
      const formatted = abs.toLocaleString("en-US");
      return num < 0 ? `–$${formatted}` : `$${formatted}`;
    };

    function bindRadioGroup(btns, onSelect) {
      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          btns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          onSelect(btn);
          renderSummary();
        });
      });
    }

    function renderSummary() {
      if (sumIcon) sumIcon.textContent = state.catIcon;
      if (sumCat) sumCat.textContent = state.catName;
      if (sumLighting) sumLighting.textContent = state.lightingName;
      if (sumBg) sumBg.textContent = state.bgName;
      if (sumRes) sumRes.textContent = state.resName;
      if (angleValEl) angleValEl.textContent = String(state.extraAngles);

      if (sumVideoRow && sumVideo) {
        sumVideoRow.style.display = state.videoFee > 0 ? "flex" : "none";
        sumVideo.textContent = state.videoName;
      }

      const heroPrice = 65;
      const totalAngles = state.baseAngles + state.extraAngles;
      const anglesPrice = totalAngles * 25;

      const rows = [
        { label: "1× Hero Render", amount: heroPrice, cls: "" },
        { label: `${totalAngles}× Extra Angles`, amount: anglesPrice, cls: "" }
      ];

      if (state.propsFee > 0) {
        rows.push({
          label: state.propsLabel || "Custom Props & Scenes",
          amount: state.propsFee,
          cls: ""
        });
      }

      rows.push({ label: "Bundle Savings", amount: -state.bundleSavings, cls: "savings" });

      if (state.modelingFee > 0) {
        rows.push({ label: "Hardware Modeling", amount: state.modelingFee, cls: "addon", prefix: "+" });
      }
      if (state.lightingFee > 0) {
        rows.push({ label: state.lightingName, amount: state.lightingFee, cls: "addon", prefix: "+" });
      }
      if (state.bgFee > 0) {
        rows.push({ label: state.bgName, amount: state.bgFee, cls: "addon", prefix: "+" });
      }
      if (state.resFee > 0) {
        rows.push({ label: state.resName, amount: state.resFee, cls: "addon", prefix: "+" });
      }
      if (state.videoFee > 0) {
        rows.push({ label: state.videoName, amount: state.videoFee, cls: "addon", prefix: "+" });
      }

      const total = rows.reduce((acc, r) => acc + r.amount, 0);
      const advance = Math.round(total * 0.5);

      if (breakdownList) {
        breakdownList.innerHTML = rows
          .map((r) => {
            const valText = r.prefix ? `${r.prefix}${formatUSD(r.amount)}` : formatUSD(r.amount);
            return `<div class="cust-bd-row ${r.cls}"><span>${r.label}</span><strong>${valText}</strong></div>`;
          })
          .join("");
      }

      if (totalEl) totalEl.textContent = formatUSD(total);
      if (advanceEl) advanceEl.textContent = `50% Advance: ${formatUSD(advance)}`;

      const breakdownLines = rows.map((r) => {
        const valText = r.prefix ? `${r.prefix}${formatUSD(r.amount)}` : formatUSD(r.amount);
        return `  - ${r.label}: ${valText}`;
      });

      const summaryText = [
        `Custom 3D Quote — ${state.catName}`,
        `• Pack: ${state.packLabel} (${1 + totalAngles} Renders)`,
        `• Lighting: ${state.lightingName}`,
        `• Background: ${state.bgName}`,
        `• Resolution: ${state.resName}`,
        `• 360° Video: ${state.videoName}`,
        `• Breakdown:`,
        ...breakdownLines,
        `• Total: ${formatUSD(total)} (50% Advance: ${formatUSD(advance)})`
      ].join("\n");

      if (waBtn) {
        waBtn.href = buildWhatsAppUrl(`Hi Riyans Studio! Here is my custom quote:\n${summaryText}`);
      }
      section.dataset.customSummary = summaryText;
      section.dataset.customBudgetLabel = `Custom Quote — ${formatUSD(total)} (${1 + totalAngles} Renders • ${state.catName})`;
      section.dataset.customTotal = String(total);
    }

    bindRadioGroup(catCards, (btn) => {
      state.catIcon = btn.getAttribute("data-cat-icon") || "🧴";
      state.catName = btn.getAttribute("data-cat-name") || "Cosmetics & Skincare";
      state.modelingFee = parseInt(btn.getAttribute("data-modeling-fee") || "0", 10);
    });

    bindRadioGroup(packBtns, (btn) => {
      state.packLabel = btn.getAttribute("data-pack-label") || "Basic Studio Pack";
      state.baseAngles = parseInt(btn.getAttribute("data-angles") || "2", 10);
      state.bundleSavings = parseInt(btn.getAttribute("data-savings") || "15", 10);
      state.propsFee = parseInt(btn.getAttribute("data-props") || "0", 10);
      state.propsLabel = btn.getAttribute("data-props-label") || "";
    });

    bindRadioGroup(lightingBtns, (btn) => {
      state.lightingName = shortenLabel(btn.getAttribute("data-cust-lighting") || "Pure White Studio");
      state.lightingFee = parseInt(btn.getAttribute("data-fee") || "0", 10);
    });

    bindRadioGroup(bgBtns, (btn) => {
      state.bgName = shortenLabel(btn.getAttribute("data-cust-bg") || "Auto-Match");
      state.bgFee = parseInt(btn.getAttribute("data-fee") || "0", 10);
    });

    bindRadioGroup(resBtns, (btn) => {
      state.resName = shortenLabel(btn.getAttribute("data-cust-res") || "2K HD");
      state.resFee = parseInt(btn.getAttribute("data-fee") || "0", 10);
    });

    bindRadioGroup(videoBtns, (btn) => {
      state.videoName = shortenLabel(btn.getAttribute("data-cust-video") || "Stills Only");
      state.videoFee = parseInt(btn.getAttribute("data-fee") || "0", 10);
    });

    if (angleDec) {
      angleDec.addEventListener("click", () => {
        if (state.extraAngles > 0) {
          state.extraAngles -= 1;
          renderSummary();
        }
      });
    }

    if (angleInc) {
      angleInc.addEventListener("click", () => {
        if (state.extraAngles < 12) {
          state.extraAngles += 1;
          renderSummary();
        }
      });
    }

    if (calcBtn) {
      calcBtn.addEventListener("click", openQuoteModal);
    }
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeQuoteModal);
    }
    if (quoteModal) {
      quoteModal.addEventListener("click", (e) => {
        if (e.target === quoteModal) closeQuoteModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeQuoteModal();
    });

    if (quoteThankYouDone) {
      quoteThankYouDone.addEventListener("click", resetQuoteModalView);
    }

    if (bookBtn) {
      bookBtn.addEventListener("click", async () => {
        renderSummary();

        const contactForm = document.getElementById("riyans-contact-form");
        const accessKey =
          (contactForm && resolveWeb3FormsKey(contactForm)) || CFG.web3formsAccessKey;
        if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
          showFormStatus(
            quoteStatus,
            "error",
            "Web3Forms API key is not configured yet. Please use WhatsApp Quote below."
          );
          return;
        }

        const totalAngles = state.baseAngles + state.extraAngles;
        const totalStr = section.dataset.customTotal ? formatUSD(Number(section.dataset.customTotal)) : "$100";
        const advanceStr = section.dataset.customTotal
          ? formatUSD(Math.round(Number(section.dataset.customTotal) * 0.5))
          : "$50";
        const contactName = (contactForm?.querySelector('[name="name"]')?.value || "").trim();
        const contactEmail = (contactForm?.querySelector('[name="email"]')?.value || "").trim();
        const contactPhone = (contactForm?.querySelector('[name="phone"]')?.value || "").trim();

        const payload = {
          access_key: accessKey,
          subject: `New Custom 3D Quote — ${state.catName} (${totalStr})`,
          from_name: "Riyans 3D Portfolio",
          name: contactName || "Custom Quote Visitor",
          email: contactEmail || CFG.studioEmail || "riyansh3810620@gmail.com",
          phone: contactPhone || "Not provided",
          category: state.catName,
          pack: `${state.packLabel} (${1 + totalAngles} Renders)`,
          extra_angles: String(state.extraAngles),
          lighting: state.lightingName,
          background: state.bgName,
          resolution: state.resName,
          video_360: state.videoName,
          estimated_total: totalStr,
          advance_50_percent: advanceStr,
          message: section.dataset.customSummary || ""
        };
        if (contactEmail) {
          payload.replyto = contactEmail;
        }

        if (quoteStatus) {
          quoteStatus.className = "form-status";
          quoteStatus.textContent = "";
        }

        const originalBtnHtml = bookBtn.innerHTML;
        bookBtn.disabled = true;
        bookBtn.textContent = "Sending...";

        try {
          const { ok, data } = await submitWeb3FormsPayload(payload);
          if (ok) {
            if (quoteBody) quoteBody.hidden = true;
            triggerThankYouAnimation(quoteThankYou);
          } else {
            showFormStatus(
              quoteStatus,
              "error",
              data.message || "Unable to send your quote right now. Please try WhatsApp Quote below."
            );
          }
        } catch (err) {
          showFormStatus(
            quoteStatus,
            "error",
            "Network error while reaching Web3Forms. Please check your connection or use WhatsApp Quote below."
          );
        } finally {
          bookBtn.disabled = false;
          bookBtn.innerHTML = originalBtnHtml;
        }
      });
    }

    renderSummary();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initScrollAnimations();
    initCounters();
    initCustomizeStudio();
    initWhatsAppLinks();
    initSmoothAnchors();
    initScrollSpy();
    initPortfolioFilters();
    initWorkModal();
    initPricingToggle();
    initFaqAccordion();
    prefillContactFromQuery();
    attachWeb3FormsHandler("riyans-contact-form", "contact-form-status");
    attachWeb3FormsHandler("newsletter-form", "newsletter-status");
    initSendViaWhatsAppButton();
  });
})();
