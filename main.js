(function () {
  "use strict";

  var B = window.__BRAND__;
  if (!B) return;

  function safe(fn, name) {
    try { fn(); }
    catch (e) { console.warn("[" + name + "]", e); }
  }

  /* ── NAV ── */
  function initNav() {
    var nav = document.querySelector(".nav");
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (!nav) return;

    var scrolled = false;
    function checkScroll() {
      var s = window.scrollY > 40;
      if (s !== scrolled) {
        scrolled = s;
        nav.classList.toggle("is-scrolled", s);
      }
    }
    window.addEventListener("scroll", checkScroll, { passive: true });
    checkScroll();

    if (toggle && links) {
      toggle.addEventListener("click", function () {
        toggle.classList.toggle("is-open");
        links.classList.toggle("is-open");
      });
      links.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () {
          toggle.classList.remove("is-open");
          links.classList.remove("is-open");
        });
      });
    }
  }

  /* ── SMOOTH SCROLL ── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (!id || id === "#") return;
        var el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        var top = el.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: top, behavior: "smooth" });
      });
    });
  }

  /* ── REVEALS ── */
  function initReveals() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01 });

    els.forEach(function (el) { observer.observe(el); });

    setTimeout(function () {
      els.forEach(function (el) {
        if (!el.classList.contains("is-visible")) {
          el.classList.add("is-visible");
        }
      });
    }, 6000);
  }

  /* ── TESTIMONIALS ── */
  function mountTestimonials() {
    var grid = document.querySelector(".testimonials-grid");
    if (!grid || grid.children.length > 0) return;
    if (!B.testimonials || !B.testimonials.length) return;

    var starSVG = '<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';

    B.testimonials.forEach(function (t) {
      var card = document.createElement("div");
      card.className = "testimonial-card reveal";

      var stars = "";
      for (var i = 0; i < (t.stars || 5); i++) stars += starSVG;

      card.innerHTML =
        '<div class="testimonial-stars">' + stars + '</div>' +
        '<p class="testimonial-text">"' + t.text + '"</p>' +
        '<div class="testimonial-author"><strong>' + t.name + '</strong><span>' + t.treatment + '</span></div>';

      grid.appendChild(card);
    });
  }

  /* ── FAQ ── */
  function mountFAQ() {
    var list = document.querySelector(".faq-list");
    if (!list || list.children.length > 0) return;
    if (!B.faqs || !B.faqs.length) return;

    B.faqs.forEach(function (f) {
      var item = document.createElement("div");
      item.className = "faq-item";
      item.innerHTML =
        '<button class="faq-q" aria-expanded="false">' +
          '<span>' + f.q + '</span>' +
          '<span class="faq-q-icon"></span>' +
        '</button>' +
        '<div class="faq-a" aria-hidden="true"><div class="faq-a-inner">' + f.a + '</div></div>';
      list.appendChild(item);
    });
  }

  function initFAQ() {
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var btn = item.querySelector(".faq-q");
      var answer = item.querySelector(".faq-a");
      if (!btn || !answer) return;

      btn.addEventListener("click", function () {
        var open = item.classList.contains("is-open");

        document.querySelectorAll(".faq-item.is-open").forEach(function (other) {
          other.classList.remove("is-open");
          var a = other.querySelector(".faq-a");
          if (a) a.style.maxHeight = "0";
          var b = other.querySelector(".faq-q");
          if (b) b.setAttribute("aria-expanded", "false");
          var aa = other.querySelector(".faq-a");
          if (aa) aa.setAttribute("aria-hidden", "true");
        });

        if (!open) {
          item.classList.add("is-open");
          answer.style.maxHeight = answer.scrollHeight + "px";
          btn.setAttribute("aria-expanded", "true");
          answer.setAttribute("aria-hidden", "false");
        }
      });
    });
  }

  /* ── BOOKING CALENDAR ── */
  function initBooking() {
    var widget = document.querySelector(".booking-widget");
    if (!widget) return;

    var monthLabel = widget.querySelector("#booking-month-label");
    var prevBtn = widget.querySelector("#booking-prev");
    var nextBtn = widget.querySelector("#booking-next");
    var daysGrid = widget.querySelector("#booking-days");
    var slotsWrap = widget.querySelector("#booking-slots");
    var formWrap = widget.querySelector("#booking-form-wrap");
    var form = widget.querySelector("#booking-form");
    var successWrap = widget.querySelector("#booking-success");

    if (!monthLabel || !daysGrid) return;

    var MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
                  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    var now = new Date();
    var viewMonth = now.getMonth();
    var viewYear = now.getFullYear();
    var selectedDay = null;

    function renderCalendar() {
      daysGrid.innerHTML = "";
      monthLabel.textContent = MONTHS[viewMonth] + " " + viewYear;

      if (prevBtn) {
        prevBtn.disabled = (viewMonth === now.getMonth() && viewYear === now.getFullYear());
      }

      var first = new Date(viewYear, viewMonth, 1);
      var startDay = (first.getDay() + 6) % 7;
      var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (var i = 0; i < startDay; i++) {
        var empty = document.createElement("button");
        empty.disabled = true;
        daysGrid.appendChild(empty);
      }

      for (var d = 1; d <= daysInMonth; d++) {
        var btn = document.createElement("button");
        btn.textContent = d;

        var date = new Date(viewYear, viewMonth, d);
        var dayOfWeek = date.getDay();
        var isPast = date < new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var isToday = (d === now.getDate() && viewMonth === now.getMonth() && viewYear === now.getFullYear());

        if (isPast || dayOfWeek === 0 || dayOfWeek === 6) {
          btn.disabled = true;
        } else {
          (function (day, dayBtn) {
            dayBtn.addEventListener("click", function () {
              var prevSelected = daysGrid.querySelector(".is-selected");
              if (prevSelected) prevSelected.classList.remove("is-selected");
              dayBtn.classList.add("is-selected");
              selectedDay = day;

              if (formWrap) formWrap.hidden = true;
              var prevSlot = widget.querySelector(".slot.is-selected");
              if (prevSlot) prevSlot.classList.remove("is-selected");
              if (slotsWrap) slotsWrap.hidden = false;
            });
          })(d, btn);
        }

        if (isToday) btn.classList.add("is-today");
        daysGrid.appendChild(btn);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        viewMonth--;
        if (viewMonth < 0) { viewMonth = 11; viewYear--; }
        selectedDay = null;
        if (slotsWrap) slotsWrap.hidden = true;
        if (formWrap) formWrap.hidden = true;
        renderCalendar();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        viewMonth++;
        if (viewMonth > 11) { viewMonth = 0; viewYear++; }
        selectedDay = null;
        if (slotsWrap) slotsWrap.hidden = true;
        if (formWrap) formWrap.hidden = true;
        renderCalendar();
      });
    }

    widget.querySelectorAll(".slot:not(.slot--busy)").forEach(function (slot) {
      slot.addEventListener("click", function () {
        widget.querySelectorAll(".slot").forEach(function (s) { s.classList.remove("is-selected"); });
        slot.classList.add("is-selected");
        if (formWrap) formWrap.hidden = false;
      });
    });

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        var inputs = form.querySelectorAll(".booking-input");
        var name = inputs[0] ? inputs[0].value.trim() : "";
        var phone = inputs[1] ? inputs[1].value.trim() : "";
        var selectedSlot = widget.querySelector(".slot.is-selected");
        var time = selectedSlot ? selectedSlot.getAttribute("data-time") : "";
        var day = selectedDay || "";
        var month = MONTHS[viewMonth] || "";

        if (successWrap) {
          if (slotsWrap) slotsWrap.hidden = true;
          if (formWrap) formWrap.hidden = true;
          successWrap.hidden = false;
        }

        var msg = "Hola! Quiero agendar una consulta con el Dr. Pascual Medina.\n" +
                  "Mi nombre es: " + name + "\n" +
                  "Telefono: " + phone + "\n" +
                  "Fecha: " + day + " de " + month + "\n" +
                  "Hora: " + time;

        var url = "https://wa.me/" + B.whatsapp + "?text=" + encodeURIComponent(msg);
        window.open(url, "_blank");
      });
    }

    renderCalendar();
  }

  /* ── STAGGERED REVEALS ── */
  function initStaggeredReveals() {
    var groups = [
      { selector: ".treatment-card", stagger: 90 },
      { selector: ".why-card", stagger: 100 },
      { selector: ".result-card", stagger: 80 }
    ];

    groups.forEach(function (g) {
      var cards = document.querySelectorAll(g.selector);
      if (!cards.length) return;

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var card = entry.target;
          var idx = parseInt(card.getAttribute("data-stagger-idx") || "0", 10);
          setTimeout(function () {
            card.classList.add("is-visible");
          }, idx * g.stagger);
          observer.unobserve(card);
        });
      }, { threshold: 0.01 });

      cards.forEach(function (card, i) {
        card.setAttribute("data-stagger-idx", i);
        card.classList.add("reveal");
        observer.observe(card);
      });
    });
  }

  /* ── HERO ENTRANCE ── */
  function initHeroEntrance() {
    var text = document.querySelector(".hero-text");
    var img = document.querySelector(".hero-img-card");

    requestAnimationFrame(function () {
      if (text) text.classList.add("hero-animate-in");
      setTimeout(function () {
        if (img) img.classList.add("hero-animate-in");
      }, 200);
    });
  }

  /* ── BEFORE/AFTER SLIDER ── */
  function initBA() {
    document.querySelectorAll(".ba-slider").forEach(function (slider) {
      var before = slider.querySelector(".ba-before");
      var handle = slider.querySelector(".ba-handle");
      if (!before || !handle) return;

      var dragging = false;

      function move(x) {
        var rect = slider.getBoundingClientRect();
        var pct = Math.max(0, Math.min(1, (x - rect.left) / rect.width));
        before.style.clipPath = "inset(0 " + ((1 - pct) * 100) + "% 0 0)";
        handle.style.left = (pct * 100) + "%";
      }

      slider.addEventListener("mousedown", function (e) {
        dragging = true;
        move(e.clientX);
      });
      window.addEventListener("mousemove", function (e) {
        if (dragging) move(e.clientX);
      });
      window.addEventListener("mouseup", function () { dragging = false; });

      slider.addEventListener("touchstart", function (e) {
        dragging = true;
        move(e.touches[0].clientX);
      }, { passive: true });
      window.addEventListener("touchmove", function (e) {
        if (dragging) move(e.touches[0].clientX);
      }, { passive: true });
      window.addEventListener("touchend", function () { dragging = false; });
    });
  }

  /* ── BOOT ── */
  function boot() {
    safe(initNav, "nav");
    safe(initSmoothScroll, "smooth-scroll");
    safe(mountTestimonials, "mount-testimonials");
    safe(mountFAQ, "mount-faq");
    safe(initReveals, "reveals");
    safe(initFAQ, "faq");
    safe(initBA, "ba-slider");
    safe(initBooking, "booking");
    safe(initStaggeredReveals, "staggered-reveals");
    safe(initHeroEntrance, "hero-entrance");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
