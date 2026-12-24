(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const setTheme = (theme) => {
    root.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch (_) {}
    const next = theme === "dark" ? "light" : "dark";
    themeButton?.setAttribute("aria-label", `Switch to ${next} mode`);
    themeButton?.setAttribute("title", `Switch to ${next} mode`);
    if (themeButton)
      themeButton.innerHTML =
        theme === "dark"
          ? '<span aria-hidden="true">&#9728;</span>'
          : '<span aria-hidden="true">&#9790;</span>';
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0b1120" : "#f8fafc");
  };
  setTheme(root.dataset.theme || "dark");
  themeButton?.addEventListener("click", () =>
    setTheme(root.dataset.theme === "dark" ? "light" : "dark"),
  );

  const localClock = document.querySelector("#local-clock");
  if (localClock) {
    const localDate = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const localTime = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const dateOutput = localClock.querySelector("#local-date");
    const timeOutput = localClock.querySelector("#local-time");
    const updateClock = () => {
      const now = new Date();
      if (dateOutput) dateOutput.textContent = localDate.format(now);
      if (timeOutput) timeOutput.textContent = localTime.format(now);
      localClock.dateTime = now.toISOString();
    };
    updateClock();
    window.setInterval(updateClock, 30_000);
  }

  const menuButton = document.querySelector(".menu-toggle");
  const navPanel = document.querySelector(".nav-panel");
  const closeMenu = () => {
    navPanel?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
  };
  menuButton?.addEventListener("click", () => {
    const open = navPanel?.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(Boolean(open)));
    menuButton.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
  });
  navPanel
    ?.querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  const sectionLinks = [
    ...document.querySelectorAll('.nav-links a[href^="#"]'),
  ];
  const syncActiveNav = () => {
    const marker =
      (document.querySelector(".site-header")?.offsetHeight || 0) + 80;
    let activeLink = sectionLinks[0];
    sectionLinks.forEach((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      if (section && section.getBoundingClientRect().top <= marker)
        activeLink = link;
    });
    if (
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2
    ) {
      activeLink = sectionLinks[sectionLinks.length - 1];
    }
    sectionLinks.forEach((link) => {
      if (link === activeLink) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  let navUpdateQueued = false;
  const queueNavUpdate = () => {
    if (navUpdateQueued) return;
    navUpdateQueued = true;
    window.requestAnimationFrame(() => {
      syncActiveNav();
      navUpdateQueued = false;
    });
  };
  window.addEventListener("scroll", queueNavUpdate, { passive: true });
  window.addEventListener("resize", queueNavUpdate);
  window.addEventListener("hashchange", queueNavUpdate);
  syncActiveNav();

  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".section-top, .section-heading-row, .about-copy, .highlights, .skill-card, .experience-card, .project-card, .services-grid article, .education-item, .learning-list, .contact-form",
    );
    document.documentElement.classList.add("has-reveal");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    revealTargets.forEach((target) => revealObserver.observe(target));
  }

  document
    .querySelector("#contact-form")
    ?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const submitButton = form.querySelector('button[type="submit"]');
      const note = document.querySelector("#form-note");
      if (!(form instanceof HTMLFormElement) || !submitButton || !note) return;

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      note.textContent = "Sending your message securely...";
      try {
        const response = await fetch(form.action, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
        });
        const result = await response.json();
        const submitted = result?.success === "true" || result?.success === true;
        if (!response.ok || !submitted) {
          throw new Error(
            result?.message || "The contact service could not send your message.",
          );
        }
        form.reset();
        note.textContent = "Thanks—your message has been sent.";
      } catch (error) {
        console.error("Contact form submission failed.", error);
        note.textContent =
          "Your message could not be sent. Please email bade5pukar@gmail.com directly.";
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
      }
    });
})();
