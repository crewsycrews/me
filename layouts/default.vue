<script setup lang="ts">
const route = useRoute();
const { isRussian, localePath, switchLocalePath } = useSiteLocale();

const navLinks = computed(() => [
  { label: isRussian.value ? "Для бизнеса" : "For business", to: localePath("/consulting") },
  { label: isRussian.value ? "Проекты" : "Projects", to: localePath("/experience") },
  { label: isRussian.value ? "Хобби" : "Hobbies", to: localePath("/projects") },
  { label: isRussian.value ? "Блог" : "Blog", to: localePath("/blog") },
  { label: isRussian.value ? "Обо мне" : "About", to: localePath("/about") },
]);

const isLinkActive = (linkPath: string) => {
  const currentPath = route.path.replace(/\/+$/, "") || "/";
  const targetPath = linkPath.replace(/\/+$/, "") || "/";

  if (targetPath === "/" || targetPath === "/en") {
    return currentPath === targetPath;
  }

  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
};
</script>

<template>
  <div
    class="mx-auto flex min-h-screen w-full flex-col bg-[#0f0f0f] p-3 text-center text-white [text-shadow:0_0.05rem_0.1rem_rgba(0,0,0,0.5)] [&_a]:text-[#d4ef99]"
  >
    <header class="sticky top-0 z-10 mb-6 border-b border-white/10 bg-[#0f0f0f]/95 py-3 backdrop-blur">
      <div class="mx-auto flex max-w-4xl items-center justify-center gap-3 sm:gap-6">
        <NuxtLink
          :to="localePath('/')"
          :aria-label="isRussian ? 'Данил Родин — на главную' : 'Danil Rodin — home'"
          class="shrink-0 rounded p-1 transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d4ef99]"
        >
          <img src="/main-logo.svg" alt="" width="35" height="39" class="h-10 w-auto" />
        </NuxtLink>
        <nav
          :aria-label="isRussian ? 'Основная навигация' : 'Main navigation'"
          class="flex min-w-0 flex-wrap items-center justify-center gap-2 font-['Anonymous_Pro','Fira_Mono',monospace] sm:gap-4"
        >
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="rounded px-2 py-1 text-sm transition-colors sm:text-base"
            :class="
              isLinkActive(link.to)
                ? 'bg-[#d4ef99]/15 text-[#d4ef99]'
                : 'opacity-80 hover:bg-white/10 hover:opacity-100'
            "
          >
            {{ link.label }}
          </NuxtLink>
          <span class="opacity-30" aria-hidden="true">|</span>
          <a
            :href="switchLocalePath"
            class="rounded border border-white/15 px-2 py-1 text-sm uppercase opacity-80 transition-colors hover:border-[#d4ef99]/40 hover:bg-white/10 hover:opacity-100 sm:text-base"
            :hreflang="isRussian ? 'en' : 'ru'"
            :lang="isRussian ? 'en' : 'ru'"
            :title="isRussian ? 'Switch to English' : 'Переключиться на русский'"
          >
            {{ isRussian ? "EN" : "RU" }}
          </a>
        </nav>
      </div>
    </header>

    <main
      role="main"
      class="flex flex-1 flex-col bg-[#0f0f0f] font-['Anonymous_Pro','Fira_Mono',monospace] text-[whitesmoke] [perspective:100%] [perspective-origin:50%_400px]"
    >
      <div class="flex flex-1 flex-col [transform-style:preserve-3d]">
        <slot />
      </div>
    </main>
    <footer class="mx-auto mt-8 w-full max-w-4xl border-t border-white/10 py-3 text-xs leading-relaxed text-white/65">
      <p>{{ isRussian ? "ИП Родин Данил Владимирович" : "Individual entrepreneur Danil Vladimirovich Rodin" }} · {{ isRussian ? "ИНН" : "Tax ID" }} 143410863614 · {{ isRussian ? "ОГРНИП" : "Registration No." }} 325619600015494</p>
      <p class="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1">
        <NuxtLink :to="localePath('/privacy')">{{ isRussian ? "Политика обработки персональных данных" : "Personal data policy" }}</NuxtLink>
        <a href="mailto:danre1@bk.ru">danre1@bk.ru</a>
      </p>
    </footer>
    <CookieNotice />
  </div>
</template>
