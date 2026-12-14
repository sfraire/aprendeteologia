(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var yearNode = document.getElementById("y");
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  var header = document.querySelector(".nav");
  var progress = document.querySelector(".progress");
  function onScroll() {
    if (header) header.classList.toggle("is-solid", window.scrollY > 24);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      progress.style.setProperty("--p", String(p));
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  var main = document.getElementById("contenido");
  var footer = document.querySelector(".footer");
  var desktop = window.matchMedia("(min-width: 1000px)");

  function setOpen(open) {
    if (!btn || !nav) return;
    nav.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = open && !desktop.matches ? "hidden" : "";
    if (main) main.inert = open && !desktop.matches;
    if (footer) footer.inert = open && !desktop.matches;
  }
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = !nav.classList.contains("open");
      setOpen(open);
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setOpen(false);
        btn.focus();
      }
      if (event.key !== "Tab" || !nav.classList.contains("open") || desktop.matches) return;
      var items = [btn].concat(Array.prototype.slice.call(nav.querySelectorAll("a")));
      var first = items[0];
      var last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    desktop.addEventListener("change", function () { setOpen(false); });
  }

  var hero = document.querySelector(".hero");
  if (hero && !reduce && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      var x = ((event.clientX - rect.left) / rect.width) * 100;
      var y = ((event.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty("--mx", x.toFixed(1) + "%");
      hero.style.setProperty("--my", y.toFixed(1) + "%");
    });
  }

  var dialog = document.getElementById("course-dialog");
  var lessons = Array.prototype.slice.call(document.querySelectorAll(".lesson"));
  var lastFocus = null;

  function fillDialog(lesson) {
    var button = lesson.querySelector(".lesson-btn");
    var more = lesson.querySelector(".lesson-more");
    dialog.className = lesson.className.replace("lesson", "").trim();
    dialog.querySelector(".track").textContent = button.querySelector(".lesson-track").textContent;
    dialog.querySelector("h3").textContent = button.querySelector(".lesson-name").textContent;
    dialog.querySelector(".ctag").textContent = button.querySelector(".lesson-tag").textContent;
    var body = dialog.querySelector("#dialog-body");
    body.replaceChildren();
    Array.prototype.forEach.call(more.childNodes, function (node) {
      body.appendChild(node.cloneNode(true));
    });
  }

  function openLesson(lesson) {
    if (!dialog || !lesson) return;
    lastFocus = document.activeElement;
    fillDialog(lesson);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  lessons.forEach(function (lesson, index) {
    var button = lesson.querySelector(".lesson-btn");
    if (!button) return;
    lesson.querySelector(".lesson-more").setAttribute("aria-hidden", "true");
    button.addEventListener("click", function () { openLesson(lesson); });
    button.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowDown") next = index + 1;
      else if (event.key === "ArrowUp") next = index - 1;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = lessons.length - 1;
      else return;
      if (next < 0 || next >= lessons.length) return;
      event.preventDefault();
      lessons[next].querySelector(".lesson-btn").focus();
    });
  });

  if (dialog) {
    dialog.addEventListener("close", function () {
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
    var closeBtn = dialog.querySelector(".dialog-close");
    if (closeBtn) closeBtn.addEventListener("click", function () { dialog.close(); });
  }

  var rail = document.querySelectorAll(".rail a");
  var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapter"));
  if (chapters.length && "IntersectionObserver" in window) {
    var chapterWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        rail.forEach(function (link) {
          if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-40% 0px -45% 0px", threshold: 0.01 });
    chapters.forEach(function (chapter) { chapterWatch.observe(chapter); });
  }

  function runCount(el) {
    var target = Number(el.getAttribute("data-count"));
    if (!target || reduce) return;
    var start = performance.now();
    var dur = 1100;
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(frame);
      else el.textContent = String(target);
    }
    requestAnimationFrame(frame);
  }
  var counts = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var countWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countWatch.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { countWatch.observe(el); });
  }

  function enhance() {
    if (reduce || !window.gsap || !window.ScrollTrigger) return;
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    document.querySelectorAll(".chapter-photo img, .track-panel .bg img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6,
        ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true }
      });
    });
    gsap.utils.toArray(".reveal").forEach(function (el) {
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" }
      });
    });
  }

  if (document.readyState === "complete") enhance();
  else window.addEventListener("load", enhance);
})();
