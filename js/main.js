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

  function setSelectedPlan(plan) {
    const planInput = document.getElementById("contact-selected-plan");
    const planPill = document.getElementById("contact-selected-plan-pill");
    const planLabel = document.getElementById("contact-selected-plan-label");
    const value = (plan || "").trim();

    if (planInput) planInput.value = value;
    if (planLabel) planLabel.textContent = value;
    if (planPill) planPill.hidden = !value;

    document.querySelectorAll(".pricing-card.pricing-selectable").forEach((card) => {
      const matches = Boolean(value) && card.getAttribute("data-select-plan") === value;
      card.classList.toggle("is-selected", matches);
      card.setAttribute("aria-pressed", String(matches));
    });
  }

  function applyContactPrefill({ service, plan, ref }) {
    const messageField = document.getElementById("message");
    if (plan) {
      setSelectedPlan(plan);
    }

    if (messageField && (plan || ref || service)) {
      const parts = [];
      if (plan) parts.push(`Selected Plan: ${plan}.`);
      if (ref) parts.push(`Inspired by portfolio piece: "${ref}".`);
      if (service && !plan && !ref) parts.push(`Inquiry for ${service}.`);
      if (parts.length && (!messageField.value.trim() || messageField.dataset.autofilled === "true")) {
        messageField.value = parts.join(" ") + "\n\nProject details: ";
        messageField.dataset.autofilled = "true";
      }
    }
  }

  function initSelectablePricingPlans() {
    const cards = document.querySelectorAll(".pricing-card.pricing-selectable[data-select-plan]");
    const contactSection = document.getElementById("contact");
    const contactForm = document.getElementById("riyans-contact-form");
    const clearBtn = document.getElementById("contact-clear-plan");
    const messageField = document.getElementById("message");
    if (!cards.length) return;

    if (messageField) {
      messageField.addEventListener("input", () => {
        if (!messageField.value.trim() || messageField.dataset.autofilled === "true") {
          delete messageField.dataset.autofilled;
        }
      });
    }

    function handleSelectCard(card) {
      const plan = card.getAttribute("data-select-plan");
      if (!plan) return;

      if (contactForm) {
        resetFormThankYou(contactForm);
      }
      applyContactPrefill({ plan });

      if (contactSection) {
        smoothScrollToElement(contactSection);
      }
      const nameInput = document.getElementById("name");
      if (nameInput) {
        nameInput.focus({ preventScroll: true });
      }
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => handleSelectCard(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleSelectCard(card);
        }
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        setSelectedPlan("");
        if (messageField && messageField.dataset.autofilled === "true") {
          messageField.value = "";
          delete messageField.dataset.autofilled;
        }
      });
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
    const sectionIds = ["#home", "#pricing", "#contact"];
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

  function getThankYouElements(form) {
    const card = form?.closest(".form-card, .custom-pricing-card");
    return {
      thankYouEl: card ? card.querySelector(".form-thank-you") : null,
      resetBtn: card ? card.querySelector(".thank-you-reset") : null
    };
  }

  function showFormThankYou(form, statusEl) {
    const { thankYouEl } = getThankYouElements(form);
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

  function resetFormThankYou(form) {
    const { thankYouEl } = getThankYouElements(form);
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

    const { thankYouEl, resetBtn } = getThankYouElements(form);
    if (thankYouEl && resetBtn) {
      resetBtn.addEventListener("click", () => {
        resetFormThankYou(form);
        const nameInput = form.querySelector('[name="name"]');
        if (nameInput) nameInput.focus();
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const botcheck = form.querySelector('[name="botcheck"]');
      if (botcheck && botcheck.checked) {
        return;
      }

      if (formId === "custom-pricing-form") {
        form.dispatchEvent(new CustomEvent("custom-pricing:sync"));
      }

      const nameField = form.querySelector('[name="name"]');
      const emailField = form.querySelector('[name="email"]');
      const messageField = form.querySelector('[name="message"]');
      const priceField = form.querySelector('[name="custom_price"]');
      const nameVal = (nameField?.value || "").trim();
      const emailVal = (emailField?.value || "").trim();
      const msgVal = (messageField?.value || "").trim();
      const priceVal = (priceField?.value || "").trim();

      if (!nameVal || !emailVal || !msgVal || (priceField && !priceVal)) {
        showFormStatus(
          statusEl,
          "error",
          priceField
            ? "Please fill in Your Price, at least one Feature, Name, and Email."
            : "Please fill in your Name, Email, and Project Details."
        );
        if (priceField && !priceVal) priceField.focus();
        else if (priceField && !msgVal) {
          const firstFeature = form.querySelector(".custom-card-feature-input");
          if (firstFeature) firstFeature.focus();
        } else if (!nameVal && nameField) nameField.focus();
        else if (!emailVal && emailField) emailField.focus();
        else if (messageField) messageField.focus();
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      const accessKey = resolveWeb3FormsKey(form);

      if (!accessKey || accessKey === "YOUR_WEB3FORMS_ACCESS_KEY") {
        const extraInfo = priceVal ? ` | Price: $${priceVal.replace(/^\$/, "")}` : "";
        const waFallback = buildWhatsAppUrl(
          `Hi Riyans Studio! Name: ${nameVal} | Email: ${emailVal}${extraInfo} | Brief: ${msgVal}`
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
      const formattedPrice = priceVal ? `$${priceVal.replace(/^\$/, "")}` : "";
      if (priceField) {
        formData.set("custom_price", formattedPrice);
      }
      const selectedPlanVal = (form.querySelector('[name="selected_plan"]')?.value || "").trim();
      const payload = Object.fromEntries(formData.entries());
      payload.replyto = emailVal;
      payload.subject =
        formId === "custom-pricing-form"
          ? `Custom Pricing Plan (${formattedPrice}) — ${nameVal}`
          : selectedPlanVal
            ? `New Plan Inquiry (${selectedPlanVal}) — ${nameVal}`
            : `New Blender 3D Project Inquiry — ${nameVal}`;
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
          form.reset();
          if (formId === "riyans-contact-form") {
            setSelectedPlan("");
            if (messageField) delete messageField.dataset.autofilled;
          }
          if (thankYouEl) {
            showFormThankYou(form, statusEl);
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

  function bindWhatsAppFormButton(buttonId, formId, buildMessage) {
    const btn = document.getElementById(buttonId);
    const form = document.getElementById(formId);
    if (!btn || !form) return;

    btn.addEventListener("click", () => {
      const readField = (name, fallback) =>
        (form.querySelector(`[name="${name}"]`)?.value || fallback).trim();
      window.open(buildWhatsAppUrl(buildMessage(readField)), "_blank", "noopener,noreferrer");
    });
  }

  function initCustomPricingCard() {
    const form = document.getElementById("custom-pricing-form");
    const featuresList = document.getElementById("custom-features-list");
    const addBtn = document.getElementById("custom-add-feature-btn");
    const hiddenMessage = document.getElementById("custom-message-hidden");
    const titleInput = document.getElementById("custom-title");
    const priceInput = document.getElementById("custom-price");
    if (!form || !featuresList || !hiddenMessage) return;

    function syncCustomPlanMessage() {
      const features = Array.from(featuresList.querySelectorAll(".custom-card-feature-input"))
        .map((input) => input.value.trim())
        .filter(Boolean);

      if (!features.length) {
        hiddenMessage.value = "";
        return;
      }

      const planTitle = titleInput?.value.trim() || "Your Custom Plan";
      const rawPrice = priceInput?.value.trim() || "";
      const displayPrice = rawPrice ? `$${rawPrice.replace(/^\$/, "")}` : "Not specified";

      hiddenMessage.value = [
        `Custom Plan: ${planTitle}`,
        `Price: ${displayPrice}`,
        `Features:`,
        ...features.map((f) => `- ${f}`)
      ].join("\n");
    }

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const count = featuresList.querySelectorAll("li").length + 1;
        const li = document.createElement("li");

        const dot = document.createElement("span");
        dot.className = "check-dot";
        dot.textContent = "✓";

        const input = document.createElement("input");
        input.type = "text";
        input.className = "custom-card-feature-input";
        input.placeholder = `Write feature ${count}`;
        input.setAttribute("aria-label", `Custom feature ${count}`);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "custom-card-feature-remove";
        removeBtn.setAttribute("aria-label", `Delete feature ${count}`);
        removeBtn.textContent = "×";

        li.append(dot, input, removeBtn);
        featuresList.appendChild(li);
        input.focus();
      });
    }

    featuresList.addEventListener("click", (e) => {
      const removeBtn = e.target.closest(".custom-card-feature-remove");
      if (!removeBtn) return;
      if (featuresList.querySelectorAll("li").length <= 1) return;
      const row = removeBtn.closest("li");
      if (row) {
        row.remove();
        syncCustomPlanMessage();
      }
    });

    form.addEventListener("custom-pricing:sync", syncCustomPlanMessage);
    form.addEventListener("input", syncCustomPlanMessage);
  }

  function initSendViaWhatsAppButton() {
    bindWhatsAppFormButton("send-via-whatsapp-btn", "riyans-contact-form", (get) => {
      const selectedPlan = get("selected_plan", "");
      return [
        `*New Blender 3D Project Inquiry — Riyans Studio*`,
        ...(selectedPlan ? [`• Selected Plan: ${selectedPlan}`] : []),
        `• Name: ${get("name", "Not provided")}`,
        `• Email: ${get("email", "Not provided")}`,
        `• Phone: ${get("phone", "Not provided")}`,
        `• Brief: ${get("message", "") || "Let's discuss scope and references."}`
      ].join("\n");
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initScrollAnimations();
    initCounters();
    initWhatsAppLinks();
    initSmoothAnchors();
    initScrollSpy();
    initPortfolioFilters();
    initWorkModal();
    initPricingToggle();
    initFaqAccordion();
    prefillContactFromQuery();
    initSelectablePricingPlans();
    initCustomPricingCard();
    attachWeb3FormsHandler("riyans-contact-form", "contact-form-status");
    attachWeb3FormsHandler("custom-pricing-form", "custom-form-status");
    attachWeb3FormsHandler("newsletter-form", "newsletter-status");
    initSendViaWhatsAppButton();
  });
})();
