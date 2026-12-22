<script setup lang="ts">
import type { FetchError } from "ofetch";

type Comment = { id: number; name: string; body: string; createdAt: number };
type CommentPage = { comments: Comment[]; next: number | null };
type Challenge = { id: string; question: string };

const props = defineProps<{ slug: string }>();
const { isRussian, dateLocale, localePath } = useSiteLocale();
const api = useRuntimeConfig().public.blogCommentsApi;

const copy = computed(() => isRussian.value ? {
  heading: "Комментарии",
  empty: "Комментариев пока нет.",
  more: "Показать ещё",
  open: "Оставить комментарий",
  consent: "Я даю отдельное согласие на обработку комментария.",
  privacy: "Политика обработки данных",
  warning: "Комментарий будет опубликован анонимно после модерации. Не указывайте имена, телефоны, email и другие идентифицирующие данные.",
  identifying: "Удалите контактные и идентифицирующие данные.",
  body: "Комментарий",
  check: "Проверочный вопрос",
  refresh: "Получить новый вопрос",
  send: "Отправить на модерацию",
  accepted: "Комментарий отправлен. Он появится после одобрения.",
  loading: "Загрузка…",
  retry: "Повторить",
  listError: "Не удалось загрузить комментарии.",
  sendError: "Не удалось отправить комментарий. Попробуйте ещё раз.",
  captchaError: "Не удалось загрузить проверочный вопрос.",
  wrong: "Ответ неверный или вопрос устарел. Ответьте на новый вопрос.",
  rate: "Слишком много запросов. Попробуйте через минуту.",
} : {
  heading: "Comments",
  empty: "No comments yet.",
  more: "Show more",
  open: "Leave a comment",
  consent: "I give separate consent to processing my comment.",
  privacy: "Personal data policy",
  warning: "Your comment will be published anonymously after moderation. Do not include names, phone numbers, emails or other identifying details.",
  identifying: "Remove contact and identifying information.",
  body: "Comment",
  check: "Verification question",
  refresh: "Get a new question",
  send: "Submit for moderation",
  accepted: "Comment submitted. It will appear once approved.",
  loading: "Loading…",
  retry: "Try again",
  listError: "Could not load comments.",
  sendError: "Could not submit the comment. Please try again.",
  captchaError: "Could not load the verification question.",
  wrong: "That answer was incorrect or the question expired. Try the new question.",
  rate: "Too many requests. Try again in a minute.",
});

const available = ref(false);
const comments = ref<Comment[]>([]);
const next = ref<number | null>(null);
const loading = ref(false);
const listError = ref(false);
const formOpen = ref(false);
const consent = ref(false);
const consentVersion = "2026-12-22";
const body = ref("");
const answer = ref("");
const challenge = ref<Challenge>();
const loadingChallenge = ref(false);
const sending = ref(false);
const accepted = ref(false);
const formError = ref<"sendError" | "captchaError" | "wrong" | "rate" | "identifying">();

const loadComments = async (before?: number) => {
  loading.value = true;
  listError.value = false;
  try {
    const page = await $fetch<CommentPage>("/blog/comments", {
      baseURL: api,
      query: { slug: props.slug, before },
      timeout: 8000,
      retry: 0,
    });
    available.value = true;
    comments.value = before ? [...comments.value, ...page.comments] : page.comments;
    next.value = page.next;
  } catch (error) {
    const failure = error as FetchError;
    listError.value = failure.statusCode !== 404;
  } finally {
    loading.value = false;
  }
};

const loadChallenge = async () => {
  challenge.value = undefined;
  answer.value = "";
  loadingChallenge.value = true;
  try {
    challenge.value = await $fetch<Challenge>("/blog/comments/captcha", {
      baseURL: api,
      query: { slug: props.slug },
      timeout: 8000,
      retry: 0,
    });
  } catch (error) {
    formError.value = (error as FetchError).statusCode === 429 ? "rate" : "captchaError";
  } finally {
    loadingChallenge.value = false;
  }
};

const openForm = () => {
  formOpen.value = true;
  accepted.value = false;
  if (!challenge.value && !loadingChallenge.value) void loadChallenge();
};

const refreshChallenge = () => {
  formError.value = undefined;
  void loadChallenge();
};

const submit = async () => {
  if (!challenge.value || sending.value || !consent.value) return;
  sending.value = true;
  formError.value = undefined;
  try {
    await $fetch("/blog/comments", {
      baseURL: api,
      query: { slug: props.slug },
      method: "POST",
      body: { body: body.value, captchaId: challenge.value.id, answer: answer.value.trim(), consent: true, consentVersion },
      timeout: 8000,
      retry: 0,
    });
    accepted.value = true;
    formOpen.value = false;
    body.value = "";
    consent.value = false;
    answer.value = "";
    challenge.value = undefined;
  } catch (error) {
    const status = (error as FetchError).statusCode;
    if (status === 422) {
      formError.value = "wrong";
      await loadChallenge();
    } else {
      formError.value = (error as FetchError).data?.error === "identifying" ? "identifying" : status === 429 ? "rate" : "sendError";
    }
  } finally {
    sending.value = false;
  }
};

const formatDate = (time: number) => new Date(time).toLocaleDateString(dateLocale.value);
const inputClass = "block w-full rounded-md border border-white/30 bg-transparent px-3 py-2";
const buttonClass = "rounded-md border border-white/30 px-4 py-2 hover:bg-white/10 disabled:opacity-50";

onMounted(() => { void loadComments(); });
</script>

<template>
  <section v-if="available || listError" aria-labelledby="comments-heading" class="mt-10 border-t border-white/20 pt-6">
    <h2 id="comments-heading" class="text-xl font-bold">{{ copy.heading }}</h2>
    <p v-if="available && !comments.length && !listError" class="mt-3 opacity-75">{{ copy.empty }}</p>
    <ul v-if="comments.length" class="mt-3 divide-y divide-white/15">
      <li v-for="comment in comments" :key="comment.id" class="py-4">
        <div class="flex flex-wrap items-baseline gap-x-3">
          <strong class="break-all">{{ isRussian ? "Гость" : "Guest" }}</strong>
          <time :datetime="new Date(comment.createdAt).toISOString()" class="text-sm opacity-75">
            {{ formatDate(comment.createdAt) }}
          </time>
        </div>
        <p class="mt-2 whitespace-pre-wrap break-words">{{ comment.body }}</p>
      </li>
    </ul>
    <p v-if="listError" role="status" class="mt-3">{{ copy.listError }}</p>
    <button
      v-if="next || listError"
      type="button"
      :class="buttonClass"
      class="mt-3"
      :disabled="loading"
      @click="loadComments(next ?? undefined)"
    >
      {{ loading ? copy.loading : listError ? copy.retry : copy.more }}
    </button>

    <p v-if="accepted" role="status" class="mt-5">{{ copy.accepted }}</p>
    <button v-if="available && !formOpen" type="button" :class="buttonClass" class="mt-5 block" @click="openForm">
      {{ copy.open }}
    </button>
    <form v-if="formOpen" class="ym-hide-content mt-6 max-w-xl" @submit.prevent="submit">
      <fieldset :disabled="sending" class="space-y-4">
        <p class="text-sm text-white/70">{{ copy.warning }}</p>
        <label class="block">
          <span class="mb-1 block">{{ copy.body }}</span>
          <textarea v-model.trim="body" name="comment" required maxlength="2000" rows="4" :class="inputClass" />
        </label>
        <p v-if="loadingChallenge" role="status">{{ copy.loading }}</p>
        <label v-else-if="challenge" class="block">
          <span class="mb-1 block">{{ copy.check }} · {{ challenge.question }}</span>
          <input
            v-model="answer"
            name="answer"
            required
            inputmode="numeric"
            autocomplete="off"
            pattern="[0-9]{1,2}"
            maxlength="2"
            :class="inputClass"
            class="max-w-24"
          />
        </label>
        <p v-if="formError" role="alert">{{ copy[formError] }}</p>
        <label class="flex items-start gap-2 text-sm"><input v-model="consent" type="checkbox" required class="mt-1 shrink-0" /><span><NuxtLink :to="localePath('/consent') + '#comments'" target="_blank" class="underline">{{ copy.consent }}</NuxtLink> <NuxtLink :to="localePath('/privacy')" target="_blank" class="underline">{{ copy.privacy }}</NuxtLink>.</span></label>
        <div class="flex flex-wrap gap-3">
          <button type="submit" :class="buttonClass" :disabled="!challenge || sending || !consent">{{ copy.send }}</button>
          <button type="button" :class="buttonClass" :disabled="loadingChallenge" @click="refreshChallenge">
            {{ copy.refresh }}
          </button>
        </div>
      </fieldset>
    </form>
  </section>
</template>
