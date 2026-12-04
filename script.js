(function () {
  var config = window.SITE_CONFIG || {};

  // Можно вставить полную ссылку или короткий путь: nick/30min
  var calLink = String(config.calLink || "")
    .trim()
    .replace(/^https?:\/\/(?:www\.)?cal\.com\//i, "")
    .replace(/^\/+|\/+$/g, "");

  var telegramUrl = String(config.telegramUrl || "https://t.me/since_daev").trim();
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
          brandColor: "#ff5a36"
        }
      },
      hideEventTypeDetails: false,
      layout: "month_view"
    });
  }
})();
