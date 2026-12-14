(function () {
  var yearNode = document.getElementById("y");
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".nav");
  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  var main = document.getElementById("contenido");
  var footer = document.querySelector(".footer");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var desktop = window.matchMedia("(min-width: 1100px)");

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
    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("open")) return;
      if (nav.contains(event.target) || btn.contains(event.target)) return;
      setOpen(false);
    });
    desktop.addEventListener("change", function () { setOpen(false); });
  }

  var reveal = document.querySelectorAll("[data-reveal]");
  if (reduce || !("IntersectionObserver" in window)) {
    reveal.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    reveal.forEach(function (el) { io.observe(el); });
  }

  var atlas = document.querySelector("[data-atlas]");
  if (!atlas) return;
  var courses = Array.prototype.slice.call(atlas.querySelectorAll(".course"));
  var reader = document.getElementById("reader");
  var photos = atlas.querySelectorAll(".map-stage img");
  var captionTitle = document.getElementById("map-title");
  var captionBlurb = document.getElementById("map-blurb");
  var pathRow = document.getElementById("semester-path");
  var pathButtons = pathRow ? Array.prototype.slice.call(pathRow.querySelectorAll("button")) : [];
  var yearLinks = Array.prototype.slice.call(document.querySelectorAll(".year-jump a"));
  var booted = false;

  function placeReader(course) {
    var slot = document.getElementById("reader-slot");
    var wide = window.matchMedia("(min-width: 1040px)").matches;
    if (wide && slot) {
      if (reader.parentElement !== slot) slot.appendChild(reader);
    } else if (course) {
      course.insertAdjacentElement("afterend", reader);
    }
  }

  function selectCourse(course, fromUser) {
    if (!course || !reader) return;
    courses.forEach(function (item) {
      var on = item === course;
      item.classList.toggle("is-selected", on);
      var button = item.querySelector(".course-btn");
      if (button) button.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var source = course.querySelector(".course-source");
    var button = course.querySelector(".course-btn");
    var copy = document.createElement("div");
    copy.className = "reader-copy";
    var track = document.createElement("p");
    track.className = "track";
    track.textContent = button.querySelector(".track").textContent;
    var title = document.createElement("h3");
    title.id = "reader-title";
    title.textContent = button.querySelector(".cname").textContent;
    copy.appendChild(track);
    copy.appendChild(title);
    Array.prototype.forEach.call(source.childNodes, function (node) {
      copy.appendChild(node.cloneNode(true));
    });
    reader.className = "reader " + (course.getAttribute("data-track") || "");
    reader.replaceChildren(copy);
    reader.setAttribute("aria-labelledby", "reader-title");

    var year = course.getAttribute("data-year");
    var sem = course.getAttribute("data-sem");
    photos.forEach(function (img) {
      var on = img.getAttribute("data-year") === year;
      img.classList.toggle("is-on", on);
      img.setAttribute("aria-hidden", on ? "false" : "true");
    });
    document.querySelectorAll(".year").forEach(function (col) {
      col.classList.toggle("is-current", col.getAttribute("data-year") === year);
    });
    var yearCol = document.getElementById("ano-" + year);
    if (yearCol && captionTitle && captionBlurb) {
      var heading = yearCol.querySelector("h3");
      captionTitle.textContent = heading ? heading.textContent.replace(/\s+/g, " ").trim() : "";
      var blurb = yearCol.querySelector(".year-blurb");
      captionBlurb.textContent = blurb ? blurb.textContent : "";
    }
    if (pathRow) pathRow.style.setProperty("--sem", sem);
    pathButtons.forEach(function (step) {
      var here = step.getAttribute("data-sem") === sem;
      var done = Number(step.getAttribute("data-sem")) < Number(sem);
      step.classList.toggle("is-here", here);
      step.classList.toggle("is-done", done);
      if (here) step.setAttribute("aria-current", "true");
      else step.removeAttribute("aria-current");
    });
    yearLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#ano-" + year;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });

    placeReader(course);
    if (fromUser) {
      if (!reader.hasAttribute("aria-live")) reader.setAttribute("aria-live", "polite");
      if (window.innerWidth < 1040) {
        reader.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
      }
    } else if (!booted) {
      window.setTimeout(function () { reader.setAttribute("aria-live", "polite"); }, 400);
    }
    booted = true;
  }

  courses.forEach(function (course, index) {
    var button = course.querySelector(".course-btn");
    if (!button) return;
    button.addEventListener("click", function () { selectCourse(course, true); });
    button.addEventListener("keydown", function (event) {
      var row = index % 6;
      var next = null;
      if (event.key === "ArrowRight") next = index + 6;
      else if (event.key === "ArrowLeft") next = index - 6;
      else if (event.key === "ArrowDown") next = row < 5 ? index + 1 : null;
      else if (event.key === "ArrowUp") next = row > 0 ? index - 1 : null;
      else if (event.key === "Home") next = Math.floor(index / 6) * 6;
      else if (event.key === "End") next = Math.floor(index / 6) * 6 + 5;
      else return;
      if (next === null || next < 0 || next >= courses.length) return;
      event.preventDefault();
      var target = courses[next].querySelector(".course-btn");
      target.focus();
      selectCourse(courses[next], true);
    });
  });

  pathButtons.forEach(function (step, index) {
    function courseForSemester(sem) {
      for (var i = 0; i < courses.length; i++) {
        if (courses[i].getAttribute("data-sem") === sem) return courses[i];
      }
      return null;
    }
    step.addEventListener("click", function () {
      var match = courseForSemester(step.getAttribute("data-sem"));
      if (match) selectCourse(match, true);
    });
    step.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      var next = event.key === "ArrowRight" ? index + 1 : index - 1;
      if (next < 0 || next >= pathButtons.length) return;
      event.preventDefault();
      pathButtons[next].focus();
      var match = courseForSemester(pathButtons[next].getAttribute("data-sem"));
      if (match) selectCourse(match, true);
    });
  });

  yearLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      var id = (link.getAttribute("href") || "").slice(1);
      var col = document.getElementById(id);
      if (!col) return;
      var first = col.querySelector(".course");
      if (first) selectCourse(first, false);
    });
  });

  document.querySelectorAll(".course-source").forEach(function (source) {
    source.setAttribute("aria-hidden", "true");
  });

  if (courses[0]) selectCourse(courses[0], false);
  atlas.classList.add("is-ready");
  window.addEventListener("resize", function () {
    var current = document.querySelector(".course.is-selected");
    if (current) placeReader(current);
  });
})();
