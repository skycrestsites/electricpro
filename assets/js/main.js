/* Elite Pro Painting & Repairs */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Form delivery
     Set FORM_ENDPOINT to a form backend URL (Formspree, Basin, Getform,
     your own API, …) that accepts a POST of form fields and returns 2xx.
     While it is empty, submissions open the visitor's mail app with the
     message pre-filled to elitepropaintingllc@gmail.com instead.
     ------------------------------------------------------------------ */
  var FORM_ENDPOINT = "";
  var FALLBACK_EMAIL = "elitepropaintingllc@gmail.com";
  var PHONE = "(941) 909-4995";

  var root = document.documentElement;
  var body = document.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  /* ---------------- Header: height var + shrink on scroll ---------------- */
  var header = document.getElementById("header");
  function syncHeader() {
    if (!header) return;
    body.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  /* ---------------- Desktop "Services" dropdown (touch + keyboard) ---------------- */
  var folder = document.querySelector(".nav-folder");
  if (folder) {
    var toggle = folder.querySelector(".nav-folder-toggle");
    var setFolder = function (open) {
      folder.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () { setFolder(!folder.classList.contains("is-open")); });
    folder.addEventListener("mouseleave", function () { setFolder(false); });
    document.addEventListener("click", function (e) { if (!folder.contains(e.target)) setFolder(false); });
    folder.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setFolder(false); toggle.focus(); }
    });
  }

  /* ---------------- Mobile menu ---------------- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("mobile-menu");
  var burgerLabel = document.querySelector(".js-burger-label");

  function showPanel(name) {
    menu.querySelectorAll(".mobile-panel").forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== name;
    });
  }
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    if (burgerLabel) burgerLabel.textContent = open ? "Close Menu" : "Open Menu";
    menu.inert = !open;
    if (!open) showPanel("main");
  }
  if (burger && menu) {
    menu.inert = true;
    burger.addEventListener("click", function () { setMenu(!body.classList.contains("menu-open")); });
    menu.querySelectorAll("[data-open]").forEach(function (b) {
      b.addEventListener("click", function () { showPanel(b.getAttribute("data-open")); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* ---------------- Fit-to-width headings ----------------
     Squarespace "scaled text": the heading fills its block's width. */
  var fitEls = Array.prototype.slice.call(document.querySelectorAll(".fit"));
  function textWidth(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().width;
  }
  function fitAll() {
    fitEls.forEach(function (el) {
      var target = el.clientWidth;
      if (!target) return;
      var max = parseFloat(el.getAttribute("data-fit-max")) || 200;
      el.style.whiteSpace = "nowrap";
      el.style.fontSize = "100px";
      var w = textWidth(el);
      if (w > 0) el.style.fontSize = Math.min(max, (100 * target) / w).toFixed(2) + "px";
    });
  }
  if (fitEls.length) {
    var fitTimer;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    fitAll();
    window.addEventListener("resize", function () {
      clearTimeout(fitTimer);
      fitTimer = setTimeout(fitAll, 80);
    });
  }

  /* ---------------- Slideshows (service galleries) ---------------- */
  document.querySelectorAll("[data-slideshow]").forEach(function (show) {
    var track = show.querySelector(".slideshow-track");
    var slides = Array.prototype.slice.call(track.children);
    var counter = show.querySelector("[data-current]");
    var index = 0;
    var timer;

    function go(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle("is-current", n === index); });
      var s = slides[index];
      var offset = s.offsetLeft - (show.clientWidth - s.offsetWidth) / 2;
      track.style.transform = "translateX(" + -offset + "px)";
      if (counter) counter.textContent = String(index + 1);
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { go(index + 1); }, 5000);
    }

    show.querySelectorAll(".slideshow-arrow").forEach(function (btn) {
      btn.addEventListener("click", function () { go(index + Number(btn.getAttribute("data-dir"))); restart(); });
    });

    // swipe
    var startX = null;
    show.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    show.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) { go(index + (dx < 0 ? 1 : -1)); restart(); }
    });
    show.addEventListener("mouseenter", function () { clearInterval(timer); });
    show.addEventListener("mouseleave", restart);

    // Re-centre once images have their real widths
    slides.forEach(function (s) {
      var img = s.querySelector("img");
      if (img && !img.complete) img.addEventListener("load", function () { go(index); }, { once: true });
    });
    window.addEventListener("resize", function () { go(index); });
    window.addEventListener("load", function () { go(index); });
    go(0);
    restart();
  });

  /* ---------------- Lightbox (portfolio + galleries) ---------------- */
  var lb = document.getElementById("lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbCount = lb.querySelector(".lightbox-count");
    var group = [];
    var current = 0;
    var lastFocus = null;

    var show = function (i) {
      current = (i + group.length) % group.length;
      var btn = group[current];
      lbImg.src = btn.getAttribute("data-src");
      var thumb = btn.querySelector("img");
      lbImg.alt = thumb ? thumb.alt : "";
      lbCount.textContent = current + 1 + " / " + group.length;
    };
    var open = function (btn) {
      var name = btn.getAttribute("data-lightbox");
      group = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox="' + name + '"]'));
      lastFocus = btn;
      lb.hidden = false;
      body.classList.add("lightbox-open");
      show(group.indexOf(btn));
      lb.querySelector(".lightbox-close").focus();
    };
    var close = function () {
      lb.hidden = true;
      body.classList.remove("lightbox-open");
      lbImg.removeAttribute("src");
      if (lastFocus) lastFocus.focus();
    };

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-lightbox]");
      if (btn) { e.preventDefault(); open(btn); }
    });
    lb.querySelector(".lightbox-close").addEventListener("click", close);
    lb.querySelectorAll(".lightbox-arrow").forEach(function (a) {
      a.addEventListener("click", function () { show(current + Number(a.getAttribute("data-dir"))); });
    });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "ArrowLeft") show(current - 1);
    });
    var lbStart = null;
    lb.addEventListener("pointerdown", function (e) { lbStart = e.clientX; });
    lb.addEventListener("pointerup", function (e) {
      if (lbStart === null) return;
      var dx = e.clientX - lbStart;
      lbStart = null;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------------- Animated gradient pause ---------------- */
  document.querySelectorAll(".gradient-toggle").forEach(function (btn) {
    var sec = btn.closest(".sec--gradient");
    var set = function (paused) {
      sec.classList.toggle("is-paused", paused);
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Play background animation" : "Pause background animation");
    };
    if (reduceMotion) set(true);
    btn.addEventListener("click", function () { set(!sec.classList.contains("is-paused")); });
  });

  /* ---------------- Reviews carousel ---------------- */
  document.querySelectorAll("[data-carousel]").forEach(function (wrap) {
    var track = wrap.querySelector(".review-track");
    var arrows = wrap.querySelectorAll(".review-arrow");

    // "Read more" only on reviews that are actually clamped
    var checkClamp = function () {
      track.querySelectorAll(".review-card").forEach(function (card) {
        var text = card.querySelector(".review-text p");
        var more = card.querySelector(".review-more");
        if (card.classList.contains("is-open")) return;
        more.hidden = text.scrollHeight <= text.clientHeight + 2;
      });
    };
    track.querySelectorAll(".review-more").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".review-card");
        var open = card.classList.toggle("is-open");
        btn.textContent = open ? "Show less" : "Read more";
        btn.setAttribute("aria-expanded", String(open));
      });
    });

    var update = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      arrows[0].disabled = track.scrollLeft <= 2;
      arrows[1].disabled = track.scrollLeft >= max;
    };
    arrows.forEach(function (a) {
      a.addEventListener("click", function () {
        var card = track.querySelector(".review-card");
        var step = card ? card.getBoundingClientRect().width + 20 : track.clientWidth;
        var per = Math.max(1, Math.floor((track.clientWidth + 20) / step));
        track.scrollBy({ left: Number(a.getAttribute("data-dir")) * step * per, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
    track.addEventListener("scroll", function () { window.requestAnimationFrame(update); }, { passive: true });
    window.addEventListener("resize", function () { checkClamp(); update(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkClamp);
    checkClamp();
    update();
  });

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------- Forms ---------------- */
  var LABELS = {
    first_name: "First Name",
    last_name: "Last Name",
    phone: "Phone",
    email: "Email",
    service: "Service",
    message: "Message"
  };

  function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach(function (n) { n.remove(); });
    form.querySelectorAll(".is-invalid").forEach(function (n) {
      n.classList.remove("is-invalid");
      n.removeAttribute("aria-invalid");
    });
  }
  function showError(input, msg) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    var err = document.createElement("span");
    err.className = "field-error";
    err.textContent = msg;
    (input.closest(".select-wrap") || input).insertAdjacentElement("afterend", err);
  }
  function validate(form) {
    clearErrors(form);
    var firstBad = null;
    form.querySelectorAll("[required]").forEach(function (input) {
      var name = LABELS[input.name] || "This field";
      var val = input.value.trim();
      var msg = "";
      if (!val) msg = name + " is required.";
      else if (input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = "Email is not valid. Email addresses should follow the format user@domain.com.";
      else if (input.type === "tel" && val.replace(/\D/g, "").length < 10) msg = "Please enter a valid phone number.";
      if (msg) { showError(input, msg); firstBad = firstBad || input; }
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  function toMailto(data) {
    var name = [data.first_name, data.last_name].filter(Boolean).join(" ");
    var lines = [];
    Object.keys(LABELS).forEach(function (k) { if (data[k]) lines.push(LABELS[k] + ": " + data[k]); });
    return "mailto:" + FALLBACK_EMAIL +
      "?subject=" + encodeURIComponent("Free quote request" + (name ? " from " + name : "")) +
      "&body=" + encodeURIComponent(lines.join("\n"));
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var btn = form.querySelector("button[type=submit]");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(form)) return;

      var fd = new FormData(form);
      if (fd.get("_gotcha")) return; // bot
      fd.delete("_gotcha");
      fd.append("page", location.pathname);

      var data = {};
      fd.forEach(function (v, k) { data[k] = String(v).trim(); });

      if (!FORM_ENDPOINT) {
        window.location.href = toMailto(data);
        status.textContent = "Your email app should open with your message ready to send.";
        return;
      }

      btn.disabled = true;
      status.textContent = "Sending…";
      fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: fd })
        .then(function (res) {
          if (!res.ok) throw new Error(res.status);
          form.reset();
          form.querySelectorAll(".field, fieldset, button").forEach(function (n) { n.hidden = true; });
          status.classList.add("form-success");
          status.textContent = "Thank you! Your submission has been received. We appreciate your interest in Elite Pro and are excited to help transform your living spaces. One of our team members will be in touch soon to discuss your needs and provide a free quote.";
        })
        .catch(function () {
          btn.disabled = false;
          status.innerHTML = "";
          status.append("Something went wrong. Please email ");
          var a = document.createElement("a");
          a.href = toMailto(data);
          a.textContent = FALLBACK_EMAIL;
          status.append(a, " or call " + PHONE + ".");
        });
    });
  });
})();
