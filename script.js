(function initTheme() {
  const themeToggle = document.getElementById("themeButton");

  if (!themeToggle) return;

  const body = document.body;

  function setTheme(theme) {
    const isDark = theme === "dark";

    body.classList.toggle("dark", isDark);

    themeToggle.setAttribute("aria-pressed", String(isDark));

    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode",
    );

    const label = themeToggle.querySelector(".theme-label");

    if (label) {
      label.textContent = isDark ? "Light" : "Dark";
    }

    try {
      localStorage.setItem("dark-theme", theme);
    } catch (error) {}
  }

  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem("dark-theme");
  } catch (error) {
    savedTheme = null;
  }

  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  setTheme(savedTheme || (prefersDark ? "dark" : "light"));

  themeToggle.addEventListener("click", () => {
    const isDark = body.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  });
})();

(function initActiveNavigation() {
  const navLinks = document.querySelectorAll(".nav-links a");
  const sections = document.querySelectorAll("main section[id]");

  if (!navLinks.length || !sections.length) return;

  function setActiveLink(currentSection) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${currentSection}`;

      link.classList.toggle("active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateActiveLink() {
    const activationPoint = window.innerHeight * 0.35;
    let currentSection = "";

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();

      if (rect.top <= activationPoint) {
        currentSection = section.id === "soft-skills" ? "skills" : section.id;
      }
    });

    if (currentSection) {
      setActiveLink(currentSection);
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetSection = link.getAttribute("href").substring(1);
      setActiveLink(targetSection);
    });
  });

  window.addEventListener("scroll", updateActiveLink, {
    passive: true,
  });

  window.addEventListener("resize", updateActiveLink);

  updateActiveLink();
})();

(function initScrollAnimations() {
  const elements = document.querySelectorAll(`
    .about-content,
    .profile,
    .section-heading,
    .technical-card,
    .soft-skill,
    .training-card,
    .project,
    #connect > h2,
    #connect > .section-description,
    .connect-card,
    #contact > h2,
    #contact > .section-description,
    .contact-form
  `);

  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    return;
  }

  const delayCounters = new Map();

  elements.forEach((element) => {
    const parent = element.parentElement;
    const index = delayCounters.get(parent) || 0;

    element.classList.add("reveal-item");
    element.style.setProperty("--reveal-delay", `${index * 100}ms`);

    delayCounters.set(parent, index + 1);
  });

  const observer = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px",
    },
  );

  elements.forEach((element) => {
    observer.observe(element);
  });
})();

if (typeof emailjs !== "undefined") {
  emailjs.init({
    publicKey: "iEYU54Kas0188Bk71",
  });
}

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const submitButton = contactForm.querySelector(
    'button[type="submit"], input[type="submit"]',
  );

  const formStatus = document.getElementById("form-status");

  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (submitButton?.disabled) return;

    const originalText = submitButton
      ? submitButton.tagName === "INPUT"
        ? submitButton.value
        : submitButton.textContent
      : "";

    if (formStatus) {
      formStatus.textContent = "";
      formStatus.className = "";
    }

    if (submitButton) {
      submitButton.disabled = true;
      contactForm.setAttribute("aria-busy", "true");

      if (submitButton.tagName === "INPUT") {
        submitButton.value = "Sending...";
      } else {
        submitButton.textContent = "Sending...";
      }
    }

    try {
      if (typeof emailjs === "undefined") {
        throw new Error("EmailJS is not loaded.");
      }

      await emailjs.sendForm(
        "service_nrhy0xl",
        "template_evqcu5c",
        contactForm,
      );

      if (formStatus) {
        formStatus.textContent = "Your message has been sent successfully!";
        formStatus.className = "form-success";
      }

      contactForm.reset();
    } catch (error) {
      console.error("EmailJS error:", error);

      if (formStatus) {
        formStatus.textContent =
          "Failed to send your message. Please try again.";
        formStatus.className = "form-error";
      }
    } finally {
      contactForm.removeAttribute("aria-busy");
      if (submitButton) {
        submitButton.disabled = false;

        if (submitButton.tagName === "INPUT") {
          submitButton.value = originalText;
        } else {
          submitButton.textContent = originalText;
        }
      }
    }
  });
}
