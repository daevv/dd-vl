(function () {
  var config = window.SITE_CONFIG || {};

  // Можно вставить полную ссылку или короткий путь: nick/30min
  var calLink = String(config.calLink || "")
    .trim()
    .replace(/^https?:\/\/(?:www\.)?cal\.com\//i, "")
    .replace(/^\/+|\/+$/g, "");

  var telegramUrl = String(config.telegramUrl || "https://t.me/daevvv").trim();
  var bookingUrl = calLink ? "https://cal.com/" + calLink : telegramUrl;

  document.querySelectorAll("[data-booking]").forEach(function (link) {
    link.href = bookingUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    if (calLink) {
      link.setAttribute("data-cal-link", calLink);
      link.setAttribute("data-cal-config", '{"layout":"month_view"}');
    }
  });

  // Cal.com embed: кнопки открывают запись в попапе, но href остаётся
  // рабочей ссылкой — если скрипт не загрузится, откроется сайт Cal.com.
  if (calLink) {
    (function (C, A, L) {
      var p = function (a, ar) {
        a.q.push(ar);
      };
      var d = C.document;
      C.Cal =
        C.Cal ||
        function () {
          var cal = C.Cal;
          var ar = arguments;

          if (!cal.loaded) {
            cal.ns = {};
            cal.q = cal.q || [];
            d.head.appendChild(d.createElement("script")).src = A;
            cal.loaded = true;
          }

          if (ar[0] === L) {
            var api = function () {
              p(api, arguments);
            };
            var namespace = ar[1];
            api.q = api.q || [];

            if (typeof namespace === "string") {
              cal.ns[namespace] = cal.ns[namespace] || api;
              p(cal.ns[namespace], ar);
              p(cal, ["initNamespace", namespace]);
            } else {
              p(cal, ar);
            }
            return;
          }

          p(cal, ar);
        };
    })(window, "https://app.cal.com/embed/embed.js", "init");

    Cal("init", { origin: "https://cal.com" });
    Cal("ui", {
      theme: "light",
      styles: {
        branding: {
          brandColor: "#1f4d45"
        }
      },
      hideEventTypeDetails: false,
      layout: "month_view"
    });
  }

  // Reviews slider (quotes): shows one excerpt at a time, keeps all visible without JS.
  var sliders = document.querySelectorAll("[data-quote-slider]");
  sliders.forEach(function (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".quote-slide"));
    if (!slides.length) return;

    var prev = slider.querySelector("[data-quote-prev]");
    var next = slider.querySelector("[data-quote-next]");
    var current = slider.querySelector("[data-quote-current]") || document.querySelector("[data-quote-current]");
    var total = slider.querySelector("[data-quote-total]") || document.querySelector("[data-quote-total]");
    var index = slides.findIndex(function (s) { return s.classList.contains("is-active"); });
    if (index < 0) index = 0;

    function pad(n) {
      return String(n).padStart(2, "0");
    }

    function render() {
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      if (current) current.textContent = pad(index + 1);
      if (total) total.textContent = pad(slides.length);
      if (prev) prev.disabled = index === 0;
      if (next) next.disabled = index === slides.length - 1;
    }

    function go(delta) {
      var nextIndex = Math.min(slides.length - 1, Math.max(0, index + delta));
      if (nextIndex === index) return;
      index = nextIndex;
      render();
    }

    var counterEl = slider.querySelector("[data-quote-counter]") || document.querySelector("[data-quote-counter]");
    if (counterEl) counterEl.hidden = false;
    var counterEl = slider.querySelector("[data-quote-counter]") || document.querySelector("[data-quote-counter]");
    if (counterEl) counterEl.hidden = false;
    slider.classList.add("is-ready");
    slider.setAttribute("tabindex", "0");
    render();

    if (prev) prev.addEventListener("click", function () { go(-1); });
    if (next) next.addEventListener("click", function () { go(1); });

    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    });

    // Simple swipe for touch/trackpad pointers.
    var startX = 0;
    var startY = 0;
    var down = false;
    slider.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("button,a")) return;
      down = true;
      startX = e.clientX;
      startY = e.clientY;
    });
    slider.addEventListener("pointerup", function (e) {
      if (!down) return;
      down = false;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      go(dx < 0 ? 1 : -1);
    });
    slider.addEventListener("pointercancel", function () { down = false; });
  });
})();
