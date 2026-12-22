<script setup lang="ts">
import { analyticsConsentKey, type AnalyticsConsent } from "~/composables/useAnalyticsConsent";
const { isRussian, localePath } = useSiteLocale();
const consent = useAnalyticsConsent();
const ready = ref(false);
const open = ref(false);

onMounted(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(analyticsConsentKey) || "null");
    if (saved && Date.now() - saved.at < 180 * 86400000 && (saved.choice === "accepted" || saved.choice === "declined")) consent.value = saved.choice;
    else localStorage.removeItem(analyticsConsentKey);
    localStorage.removeItem("site-analytics-consent-v1");
  } catch {
    // The site remains usable when browser storage is unavailable.
  }
  open.value = consent.value === null;
  ready.value = true;
});

function choose(value: AnalyticsConsent) {
  const revoke = consent.value === "accepted" && value === "declined";
  try {
    localStorage.setItem(analyticsConsentKey, JSON.stringify({ choice: value, at: Date.now() }));
  } catch {
    // The choice can still be applied to this visit.
  }
  consent.value = value;
  open.value = false;
  // Already-loaded third-party scripts cannot reliably be unloaded in place.
  if (revoke) window.location.reload();
}
</script>

<template>
  <div v-if="ready" class="mx-auto mt-4 w-full max-w-4xl text-right">
    <button
      v-if="!open"
      type="button"
      class="rounded px-2 py-1 text-xs text-white/60 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#d4ef99]"
      @click="open = true"
    >{{ isRussian ? "Настройки cookies" : "Cookie settings" }}</button>
    <Teleport to="body">
      <section
        v-if="open"
        aria-labelledby="cookie-notice-title"
        class="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-lg border border-[#d4ef99]/35 bg-[#171717] p-4 text-left font-['Anonymous_Pro','Fira_Mono',monospace] text-sm leading-relaxed text-white shadow-xl"
      >
        <h2 id="cookie-notice-title" class="mb-1 font-bold text-[#d4ef99]">
          {{ isRussian ? "Cookies и аналитика" : "Cookies and analytics" }}
        </h2>
        <p>{{ isRussian
          ? "Разрешить необязательные cookies и сбор статистики посещений Яндекс.Метрикой?"
          : "Allow optional cookies and visit statistics using Yandex Metrica?"
        }}</p>
        <p class="mt-1 text-xs text-white/70">
          <NuxtLink :to="localePath('/privacy')" class="text-[#d4ef99] underline">{{ isRussian ? "Политика обработки данных" : "Personal data policy" }}</NuxtLink> ·
          <a href="https://yandex.ru/legal/confidential/ru/" class="text-[#d4ef99] underline" target="_blank" rel="noopener noreferrer">{{ isRussian ? "Яндекс" : "Yandex" }}</a>
          · {{ isRussian ? "Выбор можно изменить внизу сайта." : "Change your choice in the footer." }}
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <button type="button" class="cookie-choice" @click="choose('declined')">{{ isRussian ? "Отказаться" : "Decline" }}</button>
          <button type="button" class="cookie-choice" @click="choose('accepted')">{{ isRussian ? "Принять" : "Accept" }}</button>
        </div>
      </section>
    </Teleport>
  </div>
</template>

<style scoped>
.cookie-choice {
  flex: 1;
  border: 1px solid rgb(212 239 153 / 0.55);
  border-radius: 0.375rem;
  padding: 0.5rem 0.75rem;
  color: #d4ef99;
}
.cookie-choice:hover {
  background: rgb(212 239 153 / 0.12);
}
.cookie-choice:focus-visible {
  outline: 2px solid #d4ef99;
  outline-offset: 3px;
}
</style>
