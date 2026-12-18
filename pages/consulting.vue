<script setup lang="ts">
import { experience } from "~/data/experience";

definePageMeta({ alias: ["/en/consulting"] });

const { locale, isRussian, localePath } = useSiteLocale();
const maxHref = "https://max.ru/u/f9LHodD0cOLwjANo6WChcNeE-FRCn1aMkH2eeM5r1KTcNSKjFSgVfz8R1M0";
const currentClients = experience.flatMap((period) =>
  period.projects.filter((project) => project.current ?? period.current),
);

const copy = computed(() =>
  isRussian.value
    ? {
        title: "ИТ-командос🫡 для вашего бизнеса | Данил Родин",
        description:
          "Как один разработчик с AI берёт на себя ИТ-задачи компании. Данил Родин о разработке продуктов, интеграциях и работе с сетью отеля «Бристоль».",
        byline: "Данил Родин · В ИТ с 2015 года",
        role: "ИТ-командос🫡",
        heading: "для вашего бизнеса",
        intro:
          "Сегодня с помощью AI один опытный разработчик может делать то, ради чего раньше собирали команду. Я называю таких разработчиков ИТ‑командосами.",
        offer:
          "Я один из них. Могу сам разработать ваш сервис, связать его с учётной системой и настроить серверы. А после запуска — поддерживать всё это в рабочем состоянии.",
        exampleLabel: "Представьте, что у вас парикмахерская",
        exampleTitle: "Салон закрыт, а запись идёт",
        example: [
          "В десять вечера клиент решает записаться на утреннюю стрижку. У мастера есть свободное время, но ответить на звонок уже некому.",
          "С помощью AI я сам добавлю на сайт форму записи, свяжу её с расписанием мастеров и настрою отправку подтверждений.",
        ],
        takeaway:
          "Клиент сразу получает подтверждение на 10 утра. Мастер видит новую запись в своём расписании.",
        storyTitle: "Что делает разработчика ИТ‑командосом?",
        story:
          "Я начинал с сайтов и системного администрирования. В Umbrella IT руководил командами из 3–6 разработчиков и сам писал код. В Sababuu отвечал за приложение и инфраструктуру.",
        approach:
          "Этот опыт помогает мне понять, где искать причину сбоя и как проверить решение. С AI я быстрее разбираюсь в чужом коде, пишу тесты и готовлю документацию. Так у меня хватает времени самому довести задачу до конца.",
        experienceLabel: "Все проекты и этапы работы →",
        clientsTitle: "С кем работаю сейчас",
        evidenceTitle: "Как я обновил сеть в «Бристоле» с помощью AI",
        evidenceIntro:
          "В «Бристоле» нужно было заменить центральные коммутаторы. Отключаешь один такой коммутатор — и без сети может остаться весь отель. При этом часть подписей на портах устарела, а на схеме остались соединения, которых давно не было.",
        evidence: [
          "AI помог мне разобрать данные с оборудования. Я сверил их с тем, как на самом деле подключены кабели в стойках, и записал, в какой порт на новом оборудовании нужно перенести каждый кабель.",
          "Ночью я переносил подключения поэтапно, проверяя связь после каждого шага. Старое оборудование держал наготове на случай отката. У отеля осталась актуальная схема сети. Позже по ней я отделил гостевой Wi-Fi от сети сотрудников.",
        ],
        links: [
          { path: "/blog/2026-09-07-hotel-admin-part-2", label: "Как я менял сеть →" },
          { path: "/blog/2026-10-15-hotel-admin-part-3", label: "Гостевой Wi-Fi →" },
          { path: "/blog/2026-09-04-hotel-admin-part-1", label: "Обновление сервера →" },
        ],
        servicesTitle: "Какие задачи я могу взять на себя",
        services: [
          {
            icon: "product",
            title: "Запустить продукт",
            text: "Разберусь, как работают ваши сотрудники или клиенты, соберу первую версию сайта или приложения, подключу нужные сервисы и выпущу обновления по отзывам пользователей.",
          },
          {
            icon: "sync",
            title: "Убрать ручную работу",
            text: "Свяжу сайт, склад и учётную систему. Настрою обмен заказами, ценами и остатками, чтобы сотрудникам не приходилось переносить данные вручную.",
          },
          {
            icon: "servers",
            title: "Наладить работу ИТ",
            text: "Найду причину сбоев, настрою серверы, сеть, доступы и резервные копии. Если у вас есть разработчики, могу вместе с ними разобрать сложную задачу и передать им решение.",
          },
        ],
        processTitle: "Как мы будем работать",
        process: [
          "До начала работы согласуем объём, сроки и стоимость. Если нужна диагностика, оценим её отдельно. Если задача требует команды, скажу об этом сразу.",
          "После запуска передам документацию, чтобы ваши сотрудники могли поддерживать систему сами. Могу остаться на связи и взять сопровождение на себя.",
        ],
        format: "Я работаю удалённо из Таганрога (кремниевой долины РФ). Если нужно личное присутствие, готов приехать. Условия выезда и график поддержки обсудим отдельно.",
        contactTitle: "Какую задачу вы бы мне доверили?",
        contactText:
          "Расскажите своими словами, что сейчас мешает работе или что вы хотите запустить. Техническое задание не нужно. Я предложу, с чего начать, и расскажу, что могу взять на себя.",
        cta: "Получить первичный разбор задачи",
      }
    : {
        title: "An IT commando🫡 for your business | Danil Rodin",
        description:
          "How one developer uses AI to handle a company's IT needs. Danil Rodin on building products, connecting systems and upgrading a hotel network.",
        byline: "Danil Rodin · In IT since 2015",
        role: "An IT commando🫡",
        heading: "for your business",
        intro:
          "With AI, an experienced developer can now take on work that used to call for a whole team. I call developers like that IT commandos.",
        offer:
          "I'm one of them. I can build your service from scratch, connect it to your business software and keep it running, right down to the servers.",
        exampleLabel: "Imagine you run a hair salon",
        exampleTitle: "Your salon is closed. Can clients still book?",
        example: [
          "It’s 10 pm. A client wants a haircut tomorrow morning. Your stylist has an opening, but no one’s there to pick up the phone.",
          "With AI, I can handle the whole job myself. I’ll add a booking form to your website, connect it to your stylists’ calendars and set up automatic confirmations.",
        ],
        takeaway:
          "The client gets confirmation of a 10 am appointment right away. The booking appears in the stylist’s calendar.",
        storyTitle: "What makes an IT commando?",
        story:
          "I started out building websites and managing servers. At Umbrella IT, I led teams of three to six developers while writing code myself. At Sababuu, I was responsible for both the app and its infrastructure.",
        approach:
          "That experience tells me where to look for the cause of a failure and how to verify the fix. AI speeds up the work of reading unfamiliar code, writing tests and documenting changes. That gives me time to see the whole job through myself.",
        experienceLabel: "Explore my work history →",
        clientsTitle: "Current clients",
        evidenceTitle: "How I used AI to upgrade the network at Bristol Spa Hotel",
        evidenceIntro:
          "Bristol Spa Hotel needed new core switches. Disconnecting just one could take the whole hotel offline, and the cable labels didn’t always match the old diagrams.",
        evidence: [
          "AI helped me interpret the data from the switches. I checked it against the actual cables in the racks and mapped each connection from its old port to its new one.",
          "I moved the connections in stages at night, checking connectivity after each step and keeping the old equipment ready in case I needed to roll back. The hotel now had an accurate network map. I later used it to separate guest Wi-Fi from the staff network.",
        ],
        links: [
          { path: "/blog/2026-09-07-hotel-admin-part-2", label: "Replacing the switches →" },
          { path: "/blog/2026-10-15-hotel-admin-part-3", label: "Guest Wi-Fi →" },
          { path: "/blog/2026-09-04-hotel-admin-part-1", label: "Server upgrade →" },
        ],
        servicesTitle: "What I can take on",
        services: [
          {
            icon: "product",
            title: "Launch a product",
            text: "I learn how your staff or customers work, build the first version of your site or app, connect the services it needs and release improvements based on user feedback.",
          },
          {
            icon: "sync",
            title: "Cut down on manual work",
            text: "I connect your store, warehouse and accounting software so orders, prices and stock levels stay in sync without staff having to retype them.",
          },
          {
            icon: "servers",
            title: "Keep your IT running",
            text: "I investigate outages and set up servers, networks, access controls and backups. If you have developers, I can work through a tricky issue with them and hand over the solution.",
          },
        ],
        processTitle: "How we’ll work together",
        process: [
          "We agree on scope, timing and cost before work begins. If we need an investigation, I’ll estimate that separately. If the work needs a team, I’ll tell you up front.",
          "After launch, I hand over documentation so your staff can maintain the system themselves. I can also stay on to provide ongoing support.",
        ],
        format: "I work remotely from Taganrog (Russia’s Silicon Valley). If you need me on site, I can travel. We’ll discuss travel arrangements and support hours separately.",
        contactTitle: "What would you like me to take on?",
        contactText:
          "Tell me what’s getting in the way or what you’d like to launch. No technical brief needed. I’ll suggest where to start and explain what I can handle myself.",
        cta: "Message me on Telegram",
        emailLabel: "Or send me an email",
      },
);

usePageSeo({
  title: copy.value.title,
  description: copy.value.description,
  locale: locale.value,
  path: "/consulting",
  breadcrumbs: [
    { name: isRussian.value ? "Главная" : "Home", path: "/" },
    {
      name: isRussian.value ? "Для бизнеса" : "For business",
      path: "/consulting",
    },
  ],
});
</script>

<template>
  <article class="consulting mx-auto w-full max-w-4xl px-3 pb-12 text-left sm:px-6">
    <header class="hero">
      <p class="byline text-sm">{{ copy.byline }}</p>
      <h1 class="font-bold">
        <span class="block text-[#d4ef99]">{{ copy.role }}</span>
        {{ copy.heading }}
      </h1>
      <div class="portrait">
        <img
          src="/assets/images/avatar.png"
          :alt="isRussian ? 'Данил Родин' : 'Danil Rodin'"
          width="225"
          height="280"
          class="w-full object-cover"
        />
      </div>
      <div class="intro space-y-4 text-base sm:text-lg">
        <p>{{ copy.intro }}</p>
        <p class="text-white/75">{{ copy.offer }}</p>
        <div v-if="isRussian" class="flex flex-wrap items-center gap-3">
          <a
            href="#consulting-contact"
            class="contact-link primary-contact"
            data-analytics-event="consulting_form_open"
            data-analytics-position="consulting_hero"
          >{{ copy.cta }}</a>
        </div>
      </div>
    </header>

    <section aria-labelledby="evidence-title" class="section case">
      <div class="col-span-full">
        <h2 id="evidence-title">{{ copy.evidenceTitle }}</h2>
        <p class="mt-4 text-white/75">{{ copy.evidenceIntro }}</p>
      </div>
      <div class="space-y-4">
        <p v-for="paragraph in copy.evidence" :key="paragraph" class="text-white/75">
          {{ paragraph }}
        </p>
      </div>
      <ConsultingIllustration scene="network" class="diagram" />
      <a
        v-if="isRussian"
        href="#consulting-contact"
        class="contact-link w-fit"
        data-analytics-event="consulting_form_open"
        data-analytics-position="consulting_bristol_case"
      >Обсудить похожую задачу</a>
      <div class="col-span-full flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <NuxtLink
          v-for="link in copy.links"
          :key="link.path"
          :to="localePath(link.path)"
          class="underline decoration-[#d4ef99]/40 underline-offset-4"
          >{{ link.label }}</NuxtLink
        >
      </div>
    </section>

    <section aria-labelledby="example-title" class="section case case-reversed">
      <div>
        <p class="mb-3 text-sm text-[#d4ef99]">{{ copy.exampleLabel }}</p>
        <h2 id="example-title">{{ copy.exampleTitle }}</h2>
        <p v-for="paragraph in copy.example" :key="paragraph" class="mt-4 text-white/75">
          {{ paragraph }}
        </p>
      </div>
      <ConsultingIllustration scene="booking" class="diagram" />
      <p class="col-span-full border-l-2 border-[#d4ef99] pl-5 text-lg text-[#d4ef99]">
        {{ copy.takeaway }}
      </p>
    </section>

    <section aria-labelledby="story-title" class="section">
      <h2 id="story-title">{{ copy.storyTitle }}</h2>
      <p class="mt-4 text-white/75">{{ copy.story }}</p>
      <p class="mt-4 text-white/75">{{ copy.approach }}</p>
      <NuxtLink
        :to="localePath('/experience')"
        class="mt-4 inline-block text-sm underline decoration-[#d4ef99]/40 underline-offset-4"
        >{{ copy.experienceLabel }}</NuxtLink
      >
      <h3 class="mt-7 text-xl">{{ copy.clientsTitle }}</h3>
      <ul class="mt-4 grid gap-5 sm:grid-cols-2">
        <li v-for="client in currentClients" :key="client.href" class="border-l border-white/25 pl-4">
          <a
            :href="client.href"
            target="_blank"
            rel="noopener noreferrer"
            class="underline decoration-[#d4ef99]/40 underline-offset-4"
          >
            {{ client.name[locale] }} <span aria-hidden="true">↗</span>
          </a>
          <p class="mt-2 text-sm text-white/75">{{ client.description[locale] }}</p>
        </li>
      </ul>
    </section>

    <section id="services" aria-labelledby="services-title" class="section">
      <h2 id="services-title">{{ copy.servicesTitle }}</h2>
      <div
        v-for="service in copy.services"
        :key="service.title"
        class="mt-6 grid gap-2 sm:grid-cols-[14rem_1fr] sm:gap-6"
      >
        <h3 class="flex items-start gap-3 text-lg leading-snug text-[#d4ef99]">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            class="shrink-0"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <g v-if="service.icon === 'product'">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="M2 9h20M6 6.5h.1m3 0h.1M6 13h8m-8 3h5" />
            </g>
            <path
              v-else-if="service.icon === 'sync'"
              d="M3 15v-4a5 5 0 0 1 5-5h12m-4-4 4 4-4 4m5-1v4a5 5 0 0 1-5 5H4m4-4-4 4 4 4"
            />
            <g v-else>
              <rect x="2" y="3" width="20" height="7" rx="2" />
              <rect x="2" y="14" width="20" height="7" rx="2" />
              <path d="M6 6.5h.1m3 0h.1m-3.1 11h.1m3 0h.1" />
            </g>
          </svg>
          {{ service.title }}
        </h3>
        <p class="text-white/75">{{ service.text }}</p>
      </div>
    </section>

    <section aria-labelledby="process-title" class="section">
      <h2 id="process-title">{{ copy.processTitle }}</h2>
      <p v-for="paragraph in copy.process" :key="paragraph" class="mt-4 text-white/75">
        {{ paragraph }}
      </p>
      <p class="mt-5 text-sm text-white/65">{{ copy.format }}</p>
    </section>

    <section
      id="consulting-contact"
      aria-labelledby="contact-title"
      tabindex="-1"
      class="rounded-2xl border border-[#d4ef99]/30 bg-[#d4ef99]/[0.04] p-5 sm:p-8"
    >
      <h2 id="contact-title">{{ copy.contactTitle }}</h2>
      <p class="mt-4 max-w-2xl text-white/75">{{ copy.contactText }}</p>
      <ConsultingContact v-if="isRussian" :max-href="maxHref" />
      <a
        v-else
        href="https://t.me/casiq"
        class="contact-link mt-6"
        data-analytics-event="messenger_open"
        data-analytics-channel="telegram"
        data-analytics-position="consulting_contact"
        >{{ copy.cta }} <span aria-hidden="true">↗</span></a
      >
      <p v-if="!isRussian" class="mt-4 text-sm text-white/60">
        {{ copy.emailLabel }}:
        <a
          href="mailto:danre1@bk.ru"
          class="underline underline-offset-4"
          data-analytics-event="email_open"
          data-analytics-position="consulting_contact"
          >danre1@bk.ru</a
        >
      </p>
    </section>
  </article>
</template>

<style scoped>
.consulting {
  line-height: 1.65;
  text-wrap: pretty;
}
.hero {
  display: grid;
  grid-template-columns: 1fr 4rem;
  grid-template-areas:
    "byline portrait"
    "heading heading"
    "intro intro";
  align-items: center;
  gap: 1.25rem;
  padding-block: 1rem 2.5rem;
}
.byline {
  grid-area: byline;
  text-wrap: balance;
  color: rgb(255 255 255 / 0.7);
}
.hero h1 {
  grid-area: heading;
  font-size: clamp(1.65rem, 8.7vw, 3.25rem);
  line-height: 1.1;
  letter-spacing: -0.035em;
}
.intro {
  grid-area: intro;
}
.portrait {
  grid-area: portrait;
  position: relative;
}
.portrait img {
  aspect-ratio: 1;
  height: auto;
}
.portrait::before,
.portrait::after {
  content: "";
  position: absolute;
  width: 20%;
  height: 20%;
  border-color: #d4ef99;
}
.portrait::before {
  top: -5px;
  left: -5px;
  border-width: 1px 0 0 1px;
}
.portrait::after {
  right: -5px;
  bottom: -5px;
  border-width: 0 1px 1px 0;
}
@media (min-width: 768px) {
  .hero {
    grid-template-columns: 1fr 25%;
    grid-template-areas:
      "byline portrait"
      "heading portrait"
      "intro portrait";
    column-gap: 3rem;
    padding-block: 2rem 3.5rem;
  }
  .hero h1 {
    font-size: clamp(2.5rem, 5.5vw, 3.5rem);
  }
  .portrait img {
    aspect-ratio: 225 / 280;
  }
}
.consulting h2 {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.3;
  text-wrap: balance;
}
.section {
  border-top: 1px solid rgb(255 255 255 / 0.1);
  padding-block: 2.5rem;
  scroll-margin-top: 8rem;
}
.case {
  display: grid;
  gap: 1.5rem;
  align-items: center;
}
.diagram {
  justify-self: center;
}
@media (min-width: 768px) {
  .case {
    grid-template-columns: 1fr 40%;
    column-gap: 2rem;
  }
  .case-reversed {
    grid-template-columns: 40% 1fr;
  }
  .case-reversed .diagram {
    order: -1;
  }
}
.contact-link {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid rgb(212 239 153 / 0.5);
  border-radius: 0.5rem;
  background: rgb(212 239 153 / 0.1);
  padding: 0.75rem 1rem;
  transition: background-color 0.15s;
}
.contact-link:hover {
  background: rgb(212 239 153 / 0.18);
}
.primary-contact {
  background: #d4ef99;
  color: #14190d;
  font-weight: 650;
}
.primary-contact:hover {
  background: #e2f5b8;
}
#consulting-contact {
  scroll-margin-top: 6rem;
}
.consulting a:focus-visible {
  outline: 2px solid #d4ef99;
  outline-offset: 4px;
}
</style>
