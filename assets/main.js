(function () {
  "use strict";

  // Header shadow on scroll
  var header = document.querySelector("[data-header]");
  var onScroll = function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    document.body.classList.toggle("show-mobile-cta", window.scrollY > 500);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var toggle = document.querySelector("[data-menu-toggle]");
  var nav = document.querySelector(".desktop-nav");
  var setMenu = function (open) {
    document.body.classList.toggle("menu-open", open);
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  };
  if (toggle) toggle.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  if (nav) nav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Smooth in-page scrolling; service links pre-select the service in the form
  var serviceSelect = document.querySelector('[data-enquiry-form] select[name="service"]');
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      var target = id.length > 1 && document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (a.dataset.service && serviceSelect) serviceSelect.value = a.dataset.service;
    });
  });

  // Reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Gallery lightbox
  var dialog = document.querySelector("[data-lightbox-dialog]");
  var items = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (dialog && typeof dialog.showModal === "function" && items.length) {
    var img = dialog.querySelector("[data-lightbox-img]");
    var cap = dialog.querySelector("[data-lightbox-caption]");
    var index = 0;
    var show = function (i) {
      index = (i + items.length) % items.length;
      var card = items[index];
      var thumb = card.querySelector("img");
      var meta = card.querySelector(".project-meta");
      img.src = card.getAttribute("href");
      img.alt = thumb ? thumb.alt : "";
      cap.textContent = meta ? meta.querySelector("strong").textContent + " — " + meta.querySelector("span").textContent : "";
    };
    items.forEach(function (card, i) {
      card.addEventListener("click", function (e) { e.preventDefault(); show(i); dialog.showModal(); });
    });
    dialog.querySelector("[data-lightbox-close]").addEventListener("click", function () { dialog.close(); });
    dialog.querySelector("[data-lightbox-prev]").addEventListener("click", function () { show(index - 1); });
    dialog.querySelector("[data-lightbox-next]").addEventListener("click", function () { show(index + 1); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  // Enquiry form: send via FormSubmit; fall back to the visitor's email app if that fails
  var form = document.querySelector("[data-enquiry-form]");
  var status = document.querySelector("[data-form-status]");
  if (!form) return;
  var EMAIL = "Landscapingstar@hotmail.com";

  var mailtoFallback = function (data) {
    var body = "Name: " + data.name + "\nPhone: " + data.phone + "\nEmail: " + data.email +
      "\nInterested in: " + data.service + "\nSuburb: " + data.suburb + "\n\n" + data.message;
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Website enquiry from " + data.name) +
      "&body=" + encodeURIComponent(body);
  };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    if ((fd.get("_honey") || "").toString()) return;
    var data = {};
    ["name", "phone", "email", "service", "suburb", "message"].forEach(function (k) { data[k] = (fd.get(k) || "").toString().trim(); });
    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    status.textContent = "Sending…";

    fetch("https://formsubmit.co/ajax/" + EMAIL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: "New website enquiry — " + data.name + " (" + data.suburb + ")",
        _template: "table",
        _replyto: data.email || undefined,
        name: data.name, phone: data.phone, email: data.email,
        service: data.service, suburb: data.suburb, message: data.message
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (String(res.success) !== "true") throw new Error(res.message || "Not sent");
        status.textContent = "Thanks, " + data.name + ". We’ve received your enquiry and will be in touch shortly.";
        form.reset();
      })
      .catch(function () {
        status.textContent = "Opening your email app to send your enquiry — or call us on 0424 465 885.";
        mailtoFallback(data);
      })
      .then(function () { button.disabled = false; });
  });
})();
