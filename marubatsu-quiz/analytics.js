(() => {
  "use strict";
  const measurementId = "G-1H794E51YG";
  const key = "marubatsu-quiz.analytics-consent";
  const toggle = document.querySelector("#quizAnalytics");
  const title = document.querySelector("#titleScreen");
  const game = document.querySelector("#gameApp");
  const result = document.querySelector("#resultScreen");
  const disableKey = "ga-disable-" + measurementId;
  const where = location.origin + location.pathname;
  let permitted = false, initialized = false;
  // The downloaded HTML and local previews never send analytics.
  const live = location.protocol === "https:" &&
    location.hostname === "felisdool.github.io" &&
    /^\/Game\/marubatsu-quiz\/(?:index\.html)?$/.test(location.pathname);
  const track = (name) => {
    if (live && permitted && initialized) {
      window.gtag("event", name, { game_id: "marubatsu_quiz", page_location: where });
    }
  };
  function applyPreference(on) {
    permitted = on;
    if (!live) return;
    window[disableKey] = !on;
    if (!on || initialized) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false, page_location: where
    });
    initialized = true;
    track("page_view");
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(tag);
  }
  try { toggle.checked = localStorage.getItem(key) === "yes"; } catch {}
  applyPreference(toggle.checked);
  toggle.addEventListener("change", () => {
    try { localStorage.setItem(key, toggle.checked ? "yes" : "no"); } catch {}
    applyPreference(toggle.checked);
    toggle.closest("details").open = false;
  });
  const screen = () => !title.hidden ? "title" : !result.hidden ? "result" : !game.hidden ? "game" : "";
  let previous = screen();
  // Observe successful screen transitions; repeated taps don't duplicate events.
  const observer = new MutationObserver(() => {
    const current = screen();
    if (current === previous) return;
    if (current === "game" && (previous === "title" || previous === "result")) track("quiz_start");
    if (current === "game" && previous === "result") track("quiz_retry");
    if (current === "result" && previous === "game") track("quiz_complete");
    previous = current;
  });
  for (const element of [title, game, result]) observer.observe(element, { attributes: true, attributeFilter: ["hidden"] });
})();
