<script setup lang="ts">
import { experience } from "~/data/experience";

definePageMeta({ alias: ["/en/experience"] });

const { locale, isRussian } = useSiteLocale();
const heading = isRussian.value ? "Проекты" : "Projects";
const timelineYears = new Set([2026, 2025, 2020, 2015]);

// Keep alternation continuous across all projects.
const periods = computed(() => {
  let projectIndex = 0;
  return experience.map((period) => ({
    ...period,
    projects: period.projects.map((project) => ({
      ...project,
      period: project.period ?? period.period,
      current: project.current ?? period.current,
      side: projectIndex++ % 2 === 0 ? "left" : "right",
    })),
  }));
});

usePageSeo({
  title: `${heading} | ${isRussian.value ? "Данил Родин" : "Danil Rodin"}`,
  description: isRussian.value
    ? "Проекты Данила Родина в разработке продуктов, руководстве командами и системном администрировании. От первых сайтов до Sababuu и работы с текущими клиентами."
    : "Danil Rodin's projects across product development, team leadership and system administration. From early websites to Sababuu and current client work.",
  locale: locale.value,
  path: "/experience",
  breadcrumbs: [
    { name: isRussian.value ? "Главная" : "Home", path: "/" },
    { name: heading, path: "/experience" },
  ],
});
</script>

<template>
  <article class="experience mx-auto w-full max-w-5xl px-3 pb-16 text-left sm:px-6">
    <header class="mx-auto max-w-2xl pb-10 pt-5 text-center sm:pb-14 sm:pt-8">
      <p class="text-sm text-[#d4ef99]">{{ isRussian ? "Данил Родин / Профессиональный путь" : "Danil Rodin / Career journey" }}</p>
      <h1 class="mt-3 text-4xl sm:text-5xl">{{ heading }}</h1>
      <p class="mt-5 text-base leading-relaxed text-white/65 sm:text-lg">
        {{ isRussian
          ? "От первых сайтов и серверов до продуктов и команд. Проекты, над которыми я работал, и то, что помог им сделать."
          : "From early websites and servers to products and teams. The projects I worked on and what I helped them achieve." }}
      </p>
      <div class="mt-7 flex flex-wrap justify-center gap-3">
        <a href="/resume/danil-rodin-cv-ru.pdf" download class="resume-link">
          {{ isRussian ? "Скачать резюме на русском" : "Download CV in Russian" }} <span aria-hidden="true">↓</span>
        </a>
        <a href="/resume/danil-rodin-cv-en.pdf" download class="resume-link">
          {{ isRussian ? "Скачать резюме на английском" : "Download CV in English" }} <span aria-hidden="true">↓</span>
        </a>
      </div>
    </header>

    <ol class="timeline" :aria-label="isRussian ? 'Проекты от новых к старым' : 'Projects, newest first'">
      <li v-for="period in periods" :key="period.year" class="timeline-period">
        <div v-if="period.current" class="timeline-marker timeline-marker-start">
          <span class="marker-label marker-current">{{ isRussian ? "Сейчас" : "Now" }}</span>
        </div>
        <ol class="project-list">
          <li
            v-for="(project, index) in period.projects"
            :key="`${period.year}-${index}`"
            class="timeline-row"
            :class="[`timeline-row-${project.side}`, { 'timeline-row-current': project.current }]"
          >
            <span class="timeline-dot" aria-hidden="true" />
            <article class="project-card">
              <p class="text-xs leading-relaxed text-white/60 sm:text-sm">
                {{ project.period[locale] }}
              </p>
              <h2 class="mt-3 flex items-center gap-3 text-xl leading-tight sm:text-2xl">
                <span v-if="project.mark" class="project-mark" aria-hidden="true">
                  <img
                    :src="`/assets/images/projects/${project.mark.image}`"
                    alt=""
                    width="48"
                    height="32"
                    loading="lazy"
                    decoding="async"
                  />
                </span>
                <a v-if="project.href" :href="project.href" target="_blank" rel="noopener noreferrer" class="project-link">
                  {{ project.name[locale] }} <span aria-hidden="true">↗</span>
                </a>
                <span v-else>{{ project.name[locale] }}</span>
              </h2>
              <p class="mt-2 text-sm leading-relaxed text-[#d4ef99]/80">{{ period.role[locale] }}</p>
              <p class="mt-4 text-base leading-relaxed text-white/75">{{ project.description[locale] }}</p>
            </article>
          </li>
        </ol>

        <div v-if="timelineYears.has(period.year)" class="timeline-marker">
          <time class="marker-label" :class="{ 'marker-current': period.current }" :datetime="String(period.year)">
            {{ period.year }}
          </time>
        </div>
      </li>
    </ol>
  </article>
</template>

<style scoped>
.resume-link {
  border: 1px solid rgb(212 239 153 / 0.4);
  border-radius: 999px;
  padding: 0.65rem 1rem;
  color: #d4ef99;
  font-size: 0.875rem;
  transition: background-color 0.2s ease;
}
.resume-link:hover {
  background: rgb(212 239 153 / 0.1);
}
.resume-link:focus-visible {
  outline: 2px solid #d4ef99;
  outline-offset: 3px;
}
.timeline {
  --axis: 0.625rem;
  position: relative;
  isolation: isolate;
}
.timeline::before {
  position: absolute;
  z-index: -1;
  top: 1.5rem;
  bottom: 1.25rem;
  left: var(--axis);
  width: 1px;
  background: linear-gradient(to bottom, #d4ef99, rgb(212 239 153 / 0.25) 18%, rgb(255 255 255 / 0.15) 92%, transparent);
  content: "";
}
.timeline-marker {
  padding: 0.5rem 0 2rem;
}
.timeline-marker-start {
  padding: 0 0 1.75rem;
}
.timeline-period:last-child .timeline-marker {
  padding-bottom: 0;
}
.marker-label {
  display: inline-block;
  border: 1px solid rgb(255 255 255 / 0.2);
  border-radius: 999px;
  background: #0f0f0f;
  padding: 0.4rem 1rem;
  color: #d4ef99;
  font-size: 1.25rem;
  line-height: 1.4;
}
.marker-current {
  border-color: rgb(212 239 153 / 0.5);
}
.timeline-row {
  position: relative;
  padding-left: 2.25rem;
  padding-bottom: 1.5rem;
}
.timeline-dot {
  position: absolute;
  top: 1.75rem;
  left: var(--axis);
  width: 0.625rem;
  height: 0.625rem;
  transform: translateX(-50%);
  border: 1px solid #d4ef99;
  border-radius: 50%;
  background: #0f0f0f;
  box-shadow: 0 0 0 5px #0f0f0f;
}
.timeline-row-current .timeline-dot {
  background: #d4ef99;
}
.project-card {
  position: relative;
  min-width: 0;
  border: 1px solid rgb(255 255 255 / 0.12);
  border-radius: 1rem;
  background: #151613;
  padding: 1.25rem;
  overflow-wrap: anywhere;
}
.project-card::before {
  position: absolute;
  top: 2rem;
  right: 100%;
  width: 1rem;
  height: 1px;
  background: rgb(212 239 153 / 0.3);
  content: "";
}
.timeline-row-current .project-card {
  border-color: rgb(212 239 153 / 0.25);
}
.project-mark {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 2rem;
}
.project-mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.project-link:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.project-link:focus-visible {
  border-radius: 0.125rem;
  outline: 2px solid #d4ef99;
  outline-offset: 4px;
}
@media (min-width: 768px) {
  .timeline {
    --axis: 50%;
  }
  .timeline-marker {
    text-align: center;
  }
  .timeline-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 4rem minmax(0, 1fr);
    padding-left: 0;
    padding-bottom: 1rem;
  }
  .timeline-row-left .project-card {
    grid-column: 1;
  }
  .timeline-row-right .project-card {
    grid-column: 3;
  }
  .project-card {
    padding: 1.5rem;
  }
  .project-card::before {
    width: 2rem;
  }
  .timeline-row-left .project-card::before {
    right: auto;
    left: 100%;
  }
}
</style>
