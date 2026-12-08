/* Vanguard Business Solutions — navigation, scroll reveals, testimonial slider, form handling. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     Header state
     --------------------------------------------------------------------- */
  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  function closeMenu() {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    mobileNav.hidden = true;
    document.body.style.overflow = "";
  }

  function openMenu() {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    mobileNav.hidden = false;
    document.body.style.overflow = "hidden";
  }

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      if (toggle.getAttribute("aria-expanded") === "true") closeMenu();
      else openMenu();
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 940) closeMenu();
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveals
     --------------------------------------------------------------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-in");
    });
  } else {
    revealItems.forEach(function (item) {
      var siblings = Array.prototype.slice.call(item.parentElement.children);
      var index = siblings.filter(function (el) {
        return el.classList.contains("reveal");
      }).indexOf(item);
      if (index > 0) item.style.setProperty("--delay", Math.min(index, 4) * 70 + "ms");
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------------------------------------------------------------------
     Testimonial slider
     --------------------------------------------------------------------- */
  var testimonialRoot = document.querySelector("[data-testimonial]");
  if (testimonialRoot) {
    var slides = Array.prototype.slice.call(testimonialRoot.querySelectorAll("[data-slide]"));
    var dots = Array.prototype.slice.call(testimonialRoot.querySelectorAll("[data-t-dot]"));
    var currentLabel = testimonialRoot.querySelector("[data-t-current]");
    var current = 0;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.hidden = i !== current;
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("is-active", i === current);
        dot.setAttribute("aria-selected", i === current ? "true" : "false");
      });
      if (currentLabel) {
        currentLabel.textContent = String(current + 1).padStart(2, "0");
      }
    }

    var prev = testimonialRoot.querySelector("[data-t-prev]");
    var next = testimonialRoot.querySelector("[data-t-next]");

    if (prev) prev.addEventListener("click", function () { showSlide(current - 1); });
    if (next) next.addEventListener("click", function () { showSlide(current + 1); });

    dots.forEach(function (dot, index) {
      dot.addEventListener("click", function () { showSlide(index); });
    });

    testimonialRoot.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") showSlide(current - 1);
      if (event.key === "ArrowRight") showSlide(current + 1);
    });
  }

  /* ---------------------------------------------------------------------
     Forms
     --------------------------------------------------------------------- */
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setStatus(node, message, state) {
    if (!node) return;
    node.textContent = message;
    node.classList.remove("is-error", "is-success");
    if (state) node.classList.add("is-" + state);
  }

  /* GitHub Pages has no form backend, so submissions open the visitor's
     email app addressed to Vanguard instead of posting to Netlify Forms. */
  function postFormData(payload) {
    var to = "vanguardsolutions@inandoutrestorationstl.com";
    var isNewsletter = payload["form-name"] === "newsletter";
    var subject = isNewsletter ? "Vanguard newsletter signup" : "Vanguard website contact";
    var lines = [];
    Object.keys(payload).forEach(function (key) {
      if (key === "form-name") return;
      var value = payload[key];
      if (value !== undefined && value !== null && value !== "") {
        lines.push(key + ": " + value);
      }
    });
    window.location.href =
      "mailto:" + to +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    return Promise.resolve();
  }

  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    var contactStatus = contactForm.querySelector("[data-contact-status]");
    var contactButton = contactForm.querySelector('button[type="submit"]');
    var contactLabel = contactButton ? contactButton.innerHTML : "";

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = contactForm.elements.name.value.trim();
      var email = contactForm.elements.email.value.trim();
      var message = contactForm.elements.message.value.trim();
      var newsletter = contactForm.elements.newsletter.checked;
      var company = contactForm.elements.company ? contactForm.elements.company.value.trim() : "";
      var website = contactForm.elements.website ? contactForm.elements.website.value : "";

      if (name.length < 2) {
        setStatus(contactStatus, "Please add your name so we know who we are replying to.", "error");
        contactForm.elements.name.focus();
        return;
      }
      if (!emailPattern.test(email)) {
        setStatus(contactStatus, "That email address does not look right. Please check it.", "error");
        contactForm.elements.email.focus();
        return;
      }
      if (message.length < 10) {
        setStatus(contactStatus, "Tell us a little more about the process — a sentence is enough.", "error");
        contactForm.elements.message.focus();
        return;
      }

      if (contactButton) {
        contactButton.disabled = true;
        contactButton.textContent = "Sending…";
      }
      setStatus(contactStatus, "", null);

      postFormData({ "form-name": "contact", name: name, email: email, message: message, newsletter: newsletter ? "yes" : undefined, company: company, website: website })
        .then(function () {
          contactForm.reset();
          setStatus(
            contactStatus,
            "Your email app opened with your note addressed to us — press Send there and we will reply within one business day.",
            "success"
          );
        })
        .catch(function (error) {
          setStatus(contactStatus, error.message, "error");
        })
        .finally(function () {
          if (contactButton) {
            contactButton.disabled = false;
            contactButton.innerHTML = contactLabel;
          }
        });
    });
  }

  var newsletterForm = document.querySelector("[data-newsletter-form]");
  if (newsletterForm) {
    var newsletterStatus = newsletterForm.querySelector("[data-newsletter-status]") ||
      document.querySelector("[data-newsletter-status]");
    var newsletterButton = newsletterForm.querySelector('button[type="submit"]');
    var newsletterLabel = newsletterButton ? newsletterButton.innerHTML : "";

    newsletterForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = newsletterForm.elements.email.value.trim();

      if (!emailPattern.test(email)) {
        setStatus(newsletterStatus, "Please enter a valid email address.", "error");
        newsletterForm.elements.email.focus();
        return;
      }

      if (newsletterButton) {
        newsletterButton.disabled = true;
        newsletterButton.textContent = "Subscribing…";
      }
      setStatus(newsletterStatus, "", null);

      postFormData({ "form-name": "newsletter", email: email, source: "website" })
        .then(function () {
          newsletterForm.reset();
          setStatus(newsletterStatus, "Your email app opened with the signup addressed to us — press Send there and you are on the list.", "success");
        })
        .catch(function (error) {
          setStatus(newsletterStatus, error.message, "error");
        })
        .finally(function () {
          if (newsletterButton) {
            newsletterButton.disabled = false;
            newsletterButton.innerHTML = newsletterLabel;
          }
        });
    });
  }

  /* Free checklist download and audit-request auto-population */
  var checklistForm = document.querySelector("[data-checklist-form]");
  if (checklistForm) {
    var checklistStatus = checklistForm.querySelector("[data-checklist-status]");
    checklistForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = checklistForm.elements.name.value.trim();
      var email = checklistForm.elements.email.value.trim();
      var company = checklistForm.elements.company.value.trim();
      var includeAudit = checklistForm.elements.audit.checked;
      if (name.length < 2) {
        setStatus(checklistStatus, "Please enter your name.", "error");
        checklistForm.elements.name.focus();
        return;
      }
      if (!emailPattern.test(email)) {
        setStatus(checklistStatus, "Please enter a valid email address.", "error");
        checklistForm.elements.email.focus();
        return;
      }
      try {
        sessionStorage.setItem("vanguardAuditLead", JSON.stringify({ name: name, email: email, company: company }));
      } catch (ignore) {}
      var contact = document.querySelector("[data-contact-form]");
      if (contact && includeAudit) {
        contact.elements.name.value = name;
        contact.elements.email.value = email;
        if (contact.elements.company) contact.elements.company.value = company;
        contact.elements.message.value = "I completed the 5-Minute Friction Checklist and would like to request the Website & Marketing Audit + 30-Day Action Plan.";
      }
      var download = document.createElement("a");
      download.href = "/downloads/Vanguard-5-Minute-Friction-Checklist.pdf";
      download.download = "Vanguard-5-Minute-Friction-Checklist.pdf";
      document.body.appendChild(download);
      download.click();
      download.remove();
      setStatus(checklistStatus, includeAudit ? "Checklist downloaded. Your audit request is ready below—review it and tap Send it over." : "Checklist downloaded.", "success");
      if (contact && includeAudit) {
        window.setTimeout(function () { contact.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" }); }, 300);
      }
    });
  }

  try {
    var savedLead = JSON.parse(sessionStorage.getItem("vanguardAuditLead") || "null");
    var savedContact = document.querySelector("[data-contact-form]");
    if (savedLead && savedContact) {
      savedContact.elements.name.value = savedContact.elements.name.value || savedLead.name || "";
      savedContact.elements.email.value = savedContact.elements.email.value || savedLead.email || "";
      if (savedContact.elements.company) savedContact.elements.company.value = savedContact.elements.company.value || savedLead.company || "";
    }
  } catch (ignore) {}

  /* AI time-savings estimator */
  var estimateInputs = Array.prototype.slice.call(document.querySelectorAll("[data-estimate]"));
  var estimateTotal = document.querySelector("[data-estimate-total]");
  function updateEstimate() {
    if (!estimateTotal) return;
    var total = estimateInputs.reduce(function (sum, input) {
      return sum + (input.checked ? Number(input.getAttribute("data-estimate")) || 0 : 0);
    }, 0);
    estimateTotal.textContent = String(total);
  }
  estimateInputs.forEach(function (input) { input.addEventListener("change", updateEstimate); });
  updateEstimate();
})();
