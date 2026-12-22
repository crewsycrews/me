<script setup lang="ts">
defineProps<{ maxHref: string }>();

const api = useRuntimeConfig().public.consultingApi.replace(/\/$/, "");
const phoneEndpoint = import.meta.dev && api === "https://cassey.danilrodin.ru"
  ? "/api/consulting/phone"
  : `${api}/consulting/phone`;
const analyticsConsent = useAnalyticsConsent();
const consent = ref(false);
const consentVersion = "2026-12-22";
const task = ref("");
const replyTo = ref("");
const ready = ref(false);
const sending = ref(false);
const submitted = ref(false);
const formError = ref("");
const loadingPhone = ref(false);
const phoneError = ref("");
let lastSubmission: { task: string; replyTo: string; requestId: string } | undefined;

onMounted(() => { ready.value = true; });

async function submit() {
  if (sending.value) return;
  formError.value = "";
  const taskText = task.value.trim();
  const contact = replyTo.value.trim();
  if (!taskText || !contact) {
    formError.value = "Опишите задачу и укажите, куда вам ответить.";
    return;
  }

  if (!consent.value) { formError.value = "Для отправки подтвердите отдельное согласие."; return; }
  sending.value = true;
  try {
    if (lastSubmission?.task !== taskText || lastSubmission.replyTo !== contact) {
      lastSubmission = { task: taskText, replyTo: contact, requestId: crypto.randomUUID() };
    }
    const result = await $fetch<{ accepted: boolean }>(`${api}/consulting/lead`, {
      method: "POST",
      body: { ...lastSubmission, consent: true, consentVersion },
      timeout: 10000,
    });
    if (result?.accepted !== true) throw new Error("Submission not accepted");
    submitted.value = true;
    task.value = "";
    replyTo.value = "";
    lastSubmission = undefined;
    consent.value = false;
    const analytics = window as Window & { ym?: (...args: unknown[]) => void };
    if (analyticsConsent.value === "accepted") analytics.ym?.(112425727, "reachGoal", "consulting_form_submit", {
      contact_channel: "form",
      link_position: "consulting_contact",
      page_path: window.location.pathname,
    });
  } catch {
    formError.value = "Не удалось отправить заявку. Попробуйте ещё раз или напишите мне в мессенджер или на почту.";
  } finally {
    sending.value = false;
  }
}

async function callPhone() {
  if (loadingPhone.value) return;
  loadingPhone.value = true;
  phoneError.value = "";
  try {
    const result = await $fetch<{ phone: string }>(phoneEndpoint, {
      method: "POST",
      body: {},
      timeout: 10000,
    });
    if (!/^\+7\d{10}$/.test(result?.phone)) throw new Error("Phone unavailable");
    window.location.assign(`tel:${result.phone}`);
  } catch {
    phoneError.value = "Не удалось открыть набор номера. Попробуйте ещё раз или напишите мне.";
  } finally {
    loadingPhone.value = false;
  }
}
</script>

<template>
  <div class="mt-6 max-w-2xl">
    <p v-if="submitted" class="rounded-lg border border-[#d4ef99]/40 p-4 text-[#d4ef99]" role="status">
      Спасибо! Заявка принята. Я отвечу по указанному контакту.
    </p>
    <form v-else class="ym-hide-content grid gap-4" method="post" @submit.prevent="submit">
      <label class="grid gap-1.5">
        Что хотите наладить или запустить?
        <textarea
          v-model="task"
          class="field ym-disable-keys min-h-28 resize-y"
          required
          maxlength="2000"
          placeholder="Например, заказы с сайта приходится вручную переносить в 1С"
          :readonly="sending"
        ></textarea>
      </label>
      <label class="grid gap-1.5">
        Куда вам ответить?
        <input
          v-model="replyTo"
          class="field ym-disable-keys"
          type="text"
          required
          maxlength="180"
          placeholder="Email, телефон или ссылка на профиль"
          :readonly="sending"
        />
      </label>
      <p class="text-xs text-white/70">Указывайте только свои контакты и общую информацию о задаче, без паролей, чужих персональных данных и конфиденциальных документов.</p>
      <label class="flex items-start gap-2 text-sm"><input v-model="consent" type="checkbox" required :disabled="sending" class="mt-1 shrink-0" /><span>Я даю <NuxtLink to="/consent/#consulting" target="_blank" class="underline">согласие на обработку персональных данных для ответа на заявку</NuxtLink>. <NuxtLink to="/privacy/" target="_blank" class="underline">Политика обработки данных</NuxtLink>.</span></label>
      <button class="submit-button w-fit" type="submit" :disabled="!ready || sending || !consent">
        {{ sending ? 'Отправляю…' : 'Отправить задачу' }}
      </button>
      <p v-if="formError" class="text-sm text-red-200" role="alert">{{ formError }}</p>
    </form>

    <section class="mt-5" aria-labelledby="consulting-contact-options">
      <h3 id="consulting-contact-options" class="mb-2">Связаться со мной:</h3>
      <div class="contact-options">
        <a
          :href="maxHref"
          class="contact-icon"
          aria-label="Написать в MAX"
          title="Написать в MAX"
          data-analytics-event="messenger_open"
          data-analytics-channel="max"
          data-analytics-position="consulting_contact"
        ><img src="/assets/images/max-logo.svg" width="26" height="26" alt="" /></a>
        <button
          type="button"
          class="contact-icon"
          aria-label="Позвонить"
          title="Позвонить"
          :disabled="!ready || loadingPhone"
          :aria-busy="loadingPhone"
          @click="callPhone"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 18 18 0 0 1-7.9-2.8 18 18 0 0 1-5.5-5.5 18 18 0 0 1-2.8-8A2 2 0 0 1 5.6 3h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 2.1l-1.3 1.3a14 14 0 0 0 4.9 4.9l1.3-1.3a2 2 0 0 1 2.1-.6l2.8.5a2 2 0 0 1 1.7 2Z" />
          </svg>
        </button>
        <a
          href="mailto:danre1@bk.ru"
          class="contact-icon"
          aria-label="Написать на почту"
          title="Написать на почту"
          data-analytics-event="email_open"
          data-analytics-position="consulting_contact"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m4 7 8 6 8-6" />
          </svg>
        </a>
      </div>
      <p v-if="phoneError" class="mt-2 text-sm text-red-200" role="alert">{{ phoneError }}</p>
    </section>
  </div>
</template>

<style scoped>
.field {
  width: 100%;
  border: 1px solid rgb(255 255 255 / 0.3);
  border-radius: 0.5rem;
  background: #141711;
  padding: 0.65rem 0.75rem;
  color: inherit;
}
.submit-button {
  border-radius: 0.5rem;
  background: #d4ef99;
  color: #14190d;
  padding: 0.65rem 1rem;
  font-weight: 650;
}
.submit-button:hover:not(:disabled) {
  background: #e2f5b8;
}
button:disabled {
  opacity: 0.6;
}
.contact-icon {
  display: inline-grid;
  width: 2.875rem;
  aspect-ratio: 1;
  place-items: center;
  border: 1px solid rgb(212 239 153 / 0.5);
  border-radius: 0.5rem;
  background: rgb(212 239 153 / 0.1);
  color: #d4ef99;
}
.contact-icon:hover:not(:disabled) {
  background: rgb(212 239 153 / 0.18);
}
.contact-options {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}
:is(a, button, .field):focus-visible {
  outline: 2px solid #d4ef99;
  outline-offset: 3px;
}
</style>
