(() => {
  const mobile = window.matchMedia("(max-width: 760px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".site-header");
  const menu = header.querySelector(".menu-btn");
  const siteNav = document.getElementById("site-nav");
  const programMenu = header.querySelector(".program-menu");
  const programToggle = programMenu.querySelector("summary");
  const footerYear = document.getElementById("y");
  footerYear.textContent = String(new Date().getFullYear());

  function setMenu(open, returnFocus = false) {
    siteNav.classList.toggle("is-open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (!open) programMenu.open = false;
    if (returnFocus) menu.focus();
  }

  header.classList.add("nav-enhanced");
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  mobile.addEventListener("change", () => setMenu(false));

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (siteNav.classList.contains("is-open")) {
      setMenu(false, true);
    } else if (programMenu.open) {
      programMenu.open = false;
      if (programMenu.contains(document.activeElement)) programToggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (header.contains(event.target)) return;
    if (siteNav.classList.contains("is-open")) {
      setMenu(false, siteNav.contains(document.activeElement));
    } else {
      programMenu.open = false;
    }
  });

  function highlightNavigation(hash) {
    const groups = [
      { control: header.querySelector(".nav-home"), matches: ["", "#top", "#contenido", "#primera-clase"] },
      { control: programToggle, matches: ["#vision", "#objetivos", "#plan", "#formato", "#requisitos", "#inscripcion"] },
      { control: header.querySelector('[href="#beca-completa"]'), matches: ["#beca-completa", "#beca"] },
      { control: header.querySelector('[href="#paola"]'), matches: ["#paola"] },
      { control: header.querySelector('[href="#predicas"]'), matches: ["#predicas", "#libro"] },
      { control: header.querySelector('[href="#contacto"]'), matches: ["#contacto", "#visitanos"] },
    ];
    for (const { control, matches } of groups) {
      if (matches.includes(hash) || control === programToggle && /^#ano-[1-4]$/.test(hash)) {
        control.setAttribute("aria-current", "location");
      } else {
        control.removeAttribute("aria-current");
      }
    }
  }

  function isPlainActivation(event) {
    return !event.defaultPrevented && event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
  }

  siteNav.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !isPlainActivation(event)) return;
    const focusWasInMenu = mobile.matches || programMenu.contains(link);
    setMenu(false);
    // A hidden link cannot retain focus after the menu closes.
    if (focusWasInMenu) {
      const target = document.getElementById(link.hash.slice(1));
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }
  });

  const yearNav = document.querySelector(".year-nav");
  const tabs = Array.from(yearNav.querySelectorAll("a"));
  const panels = tabs.map((tab) => document.getElementById(tab.hash.slice(1)));
  yearNav.setAttribute("role", "tablist");

  for (const [index, tab] of tabs.entries()) {
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panels[index].id);
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
  }

  function showYear(selectedIndex) {
    for (const [index, tab] of tabs.entries()) {
      const selected = index === selectedIndex;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    }
  }

  function selectYear(index, historyMethod) {
    showYear(index);
    const { hash } = tabs[index];
    if (window.location.hash !== hash) history[historyMethod](null, "", hash);
    highlightNavigation(hash);
  }

  yearNav.addEventListener("click", (event) => {
    const index = tabs.indexOf(event.target.closest('[role="tab"]'));
    if (index < 0 || !isPlainActivation(event)) return;
    event.preventDefault();
    selectYear(index, "pushState");
  });

  yearNav.addEventListener("keydown", (event) => {
    const selected = tabs.indexOf(event.target);
    if (selected < 0 || event.altKey || event.ctrlKey || event.metaKey) return;
    const destinations = {
      ArrowRight: (selected + 1) % tabs.length,
      ArrowLeft: (selected + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
      " ": selected,
    };
    const next = destinations[event.key];
    if (!Number.isInteger(next)) return;
    event.preventDefault();
    selectYear(next, "replaceState");
    tabs[next].focus({ preventScroll: true });
  });

  function showAnchorDetails(hash) {
    if (hash === "#requisitos" || hash === "#objetivos") {
      document.getElementById(hash.slice(1)).open = true;
    }
  }

  let skipEntrances = Boolean(window.location.hash) || window.scrollY > 0;
  function applyHash(initial = false) {
    const { hash } = window.location;
    const year = tabs.findIndex((tab) => tab.hash === hash);
    if (year >= 0 || !hash || hash === "#plan" || initial) showYear(Math.max(0, year));
    showAnchorDetails(hash);
    highlightNavigation(hash);
    if (initial && year >= 0) {
      requestAnimationFrame(() => panels[year].scrollIntoView({ behavior: "instant" }));
    }
  }

  applyHash(true);
  window.addEventListener("hashchange", () => {
    skipEntrances = true;
    applyHash();
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !isPlainActivation(event)) return;
    showAnchorDetails(link.hash);
    skipEntrances = true;
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted || window.scrollY > 0) skipEntrances = true;
  });

  const dialog = document.getElementById("clase-gratis");
  if (typeof dialog.showModal === "function") {
    const frame = dialog.querySelector(".video-frame");
    const dismiss = dialog.querySelector("button");
    let opener;

    for (const link of document.querySelectorAll("[data-class-video]")) {
      link.addEventListener("click", (event) => {
        if (!isPlainActivation(event)) return;
        event.preventDefault();
        opener = link;
        const player = document.createElement("iframe");
        player.title = "Hermenéutica con Paola Fraire, clase 1, parte 1";
        player.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        player.allowFullscreen = true;
        player.referrerPolicy = "strict-origin-when-cross-origin";
        player.src = "https://www.youtube-nocookie.com/embed/kuRaVdU2LW0?autoplay=1&hl=es";
        frame.replaceChildren(player);
        dialog.showModal();
        dismiss.focus();
      });
    }

    dialog.addEventListener("close", () => {
      frame.replaceChildren();
      opener?.focus({ preventScroll: true });
    });
  }

  // Swap this line when the registration form exists. The class name is the only argument.
  const REGISTRATION_URL = (className) => `mailto:contacto@aprendeteologia.com?subject=${encodeURIComponent(`Inscripción: ${className}`)}`;
  for (const link of document.querySelectorAll("[data-class]")) {
    link.href = REGISTRATION_URL(link.dataset.class);
  }

  const classPicker = document.getElementById("clases");
  const classOpener = document.querySelector('.enroll-card a[href="#clases"]');
  if (classPicker && classOpener && typeof classPicker.showModal === "function") {
    function openClassPicker() {
      if (siteNav.classList.contains("is-open")) setMenu(false);
      classPicker.showModal();
      classPicker.querySelector(".class-picker-dismiss button").focus();
    }

    classOpener.addEventListener("click", (event) => {
      if (!isPlainActivation(event)) return;
      event.preventDefault();
      openClassPicker();
    });

    classPicker.addEventListener("close", () => {
      if (window.location.hash === "#clases") history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      classOpener.focus({ preventScroll: true });
    });

    if (window.location.hash === "#clases") openClassPicker();
  }

  const steps = Array.from(document.querySelectorAll(".journey-steps li"));
  steps[0].classList.add("is-reached");

  if (!("IntersectionObserver" in window)) return;

  function reveal(element, delay = 0) {
    if (element.dataset.revealed) return;
    element.dataset.revealed = "true";
    if (skipEntrances || reducedMotion.matches || element.contains(document.activeElement)) return;
    element.style.animationDelay = `${delay}ms`;
    element.classList.add("is-entering");
    element.addEventListener("animationend", () => {
      element.classList.remove("is-entering");
      element.style.removeProperty("animation-delay");
    }, { once: true });
  }

  const entranceObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (target.matches(".enroll-cards")) {
        target.querySelectorAll("[data-reveal]").forEach((image) => reveal(image));
      } else {
        const index = Array.from(target.parentElement.children).indexOf(target);
        const delay = !mobile.matches && target.dataset.reveal === "panel" ? index * 70 : 0;
        reveal(target, delay);
      }
    }
  }, { threshold: .12 });

  const enrollment = document.querySelector(".enroll-cards");
  if (!mobile.matches) entranceObserver.observe(enrollment);
  for (const element of document.querySelectorAll("[data-reveal]")) {
    if (mobile.matches || !enrollment.contains(element)) entranceObserver.observe(element);
  }

  const stepObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (reducedMotion.matches) continue;
      const visibleIndex = steps.indexOf(target);
      for (let index = 0; index <= visibleIndex; index += 1) {
        steps[index].classList.add("is-reached");
        if (index < visibleIndex) steps[index].classList.add("is-connected");
      }
    }
  }, { rootMargin: "0px 0px -12%", threshold: .34 });

  steps.forEach((step) => stepObserver.observe(step));
})();
