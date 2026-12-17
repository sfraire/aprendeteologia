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

  // One URL per class. Unlisted classes use default. Add a class name here to give it its own form.
  const REGISTRATION_FORMS = {
    default: "https://app.simplifiedpractice.com/lead-forms/eyJ0ZW5hbnRJZCI6MSwiZm9ybUlkIjo3LCJwdWJsaWNLZXkiOiIxMmE5MTBmMi04NDUxLTRlMDktOGFjMC0yMzRkODFmZDYxMTIifQ~pp6DP4Vx05QnJDtntTe6Q3CYT-Vf2trTIdYND_4Wodo",
    "Hermenéutica": "https://app.simplifiedpractice.com/lead-forms/eyJ0ZW5hbnRJZCI6MSwiZm9ybUlkIjo3LCJwdWJsaWNLZXkiOiIxMmE5MTBmMi04NDUxLTRlMDktOGFjMC0yMzRkODFmZDYxMTIifQ~pp6DP4Vx05QnJDtntTe6Q3CYT-Vf2trTIdYND_4Wodo",
  };

  const classPicker = document.getElementById("clases");
  const classOpener = document.querySelector('.enroll-card a[href="#clases"]');
  const registrationFrame = classPicker?.querySelector(".class-form iframe");
  const registrationLabel = document.getElementById("class-form-label");

  function registrationForm(className) {
    return REGISTRATION_FORMS[className] || REGISTRATION_FORMS.default;
  }

  function showClassList() {
    classPicker.classList.remove("is-form");
    classPicker.setAttribute("aria-labelledby", "clases-title");
    registrationLabel.textContent = "";
    registrationFrame.removeAttribute("src");
  }

  function showRegistrationForm(className) {
    const url = registrationForm(className);
    registrationLabel.textContent = className;
    registrationFrame.title = `Formulario de inscripción: ${className}`;
    if (registrationFrame.getAttribute("src") !== url) registrationFrame.src = url;
    classPicker.classList.add("is-form");
    classPicker.setAttribute("aria-labelledby", "class-form-label");
    classPicker.querySelector(".class-form-back").focus();
  }

  window.addEventListener("message", (event) => {
    if (!registrationFrame || event.source !== registrationFrame.contentWindow) return;
    if (event.origin !== "https://app.simplifiedpractice.com") return;
    const data = event.data;
    if (!data || data.type !== "sp-lead-form-resize" || typeof data.height !== "number") return;
    if (data.height >= 400 && data.height <= 1600) {
      registrationFrame.style.height = `${Math.ceil(data.height)}px`;
    }
  });

  if (classPicker && classOpener && registrationFrame && typeof classPicker.showModal === "function") {
    registrationFrame.removeAttribute("src");

    function openClassPicker() {
      if (siteNav.classList.contains("is-open")) setMenu(false);
      if (!classPicker.open) classPicker.showModal();
      if (!classPicker.classList.contains("is-form")) {
        classPicker.querySelector(".class-picker-dismiss button").focus();
      }
    }

    classOpener.addEventListener("click", (event) => {
      if (!isPlainActivation(event)) return;
      event.preventDefault();
      showClassList();
      openClassPicker();
    });

    classPicker.addEventListener("click", (event) => {
      const choice = event.target.closest("[data-class]");
      if (choice && isPlainActivation(event)) {
        event.preventDefault();
        if (!classPicker.open) openClassPicker();
        showRegistrationForm(choice.dataset.class);
        return;
      }
      if (event.target.closest(".class-form-back") && isPlainActivation(event)) {
        event.preventDefault();
        showClassList();
        if (window.location.hash === "#inscripcion-form") history.replaceState(null, "", "#clases");
        classPicker.querySelector(".class-picker-dismiss button").focus();
      }
    });

    classPicker.addEventListener("close", () => {
      showClassList();
      if (window.location.hash === "#clases" || window.location.hash === "#inscripcion-form") {
        history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      }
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
