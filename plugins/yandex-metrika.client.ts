type YandexMetrika = {
  (counterId: number, method: "init" | "hit" | "reachGoal", ...args: unknown[]): void;
  a?: unknown[][];
  l?: number;
};

type AnalyticsWindow = Window & {
  ym?: YandexMetrika;
};

function appendScript(src: string) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

export default defineNuxtPlugin((nuxtApp) => {
  const { yandexMetrikaId } = useRuntimeConfig().public;
  const consent = useAnalyticsConsent();
  const analytics = window as AnalyticsWindow;
  let previousUrl = window.location.href;
  let started = false;

  watch(consent, (value) => {
    if (value !== "accepted" || started) return;
    started = true;
    previousUrl = window.location.href;

    // Do not download tags or queue visitor events before consent.


    const ym: YandexMetrika = (...args) => { (ym.a ||= []).push(args); };
    ym.l = Date.now();
    analytics.ym = analytics.ym || ym;
    analytics.ym(yandexMetrikaId, "init", {
      defer: true,
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: false,
    });
    analytics.ym(yandexMetrikaId, "hit", previousUrl);
    appendScript("/analytics-events.js");
    appendScript("https://mc.yandex.ru/metrika/tag.js");
  }, { immediate: true, flush: "sync" });

  nuxtApp.hook("page:finish", () => {
    const currentUrl = window.location.href;
    if (currentUrl === previousUrl) return;

    if (consent.value === "accepted") {
      analytics.ym?.(yandexMetrikaId, "hit", currentUrl, {
        title: document.title,
        referer: previousUrl,
      });
    }
    previousUrl = currentUrl;
  });
});
