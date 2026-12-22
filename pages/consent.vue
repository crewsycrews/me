<script setup lang="ts">
definePageMeta({ alias: ["/en/consent"] });
const { locale, isRussian, localePath } = useSiteLocale();
usePageSeo({
  title: isRussian.value ? "Согласия на обработку персональных данных | Данил Родин" : "Personal data consents | Danil Rodin",
  description: isRussian.value ? "Самостоятельные согласия на обработку данных заявок и комментариев." : "Separate consents for processing enquiries and comments.",
  locale: locale.value, path: "/consent",
});
</script>
<template>
  <article class="mx-auto w-full max-w-3xl space-y-6 px-3 py-6 text-left leading-relaxed sm:px-6">
    <h1 class="text-2xl font-bold text-[#d4ef99]">{{ isRussian ? "Отдельные согласия на обработку персональных данных" : "Separate personal data consents" }}</h1>
    <p>{{ isRussian ? "Версия 2026-12-22. Оператор: ИП Родин Данил Владимирович, ИНН 143410863614, ОГРНИП 325619600015494, danre1@bk.ru. Каждое согласие даётся отдельно в соответствующей форме и не означает согласия с другим документом или другой целью." : "Version 2026-12-22. Controller: individual entrepreneur Danil Vladimirovich Rodin, Tax ID 143410863614, Registration No. 325619600015494, danre1@bk.ru. Each consent is given separately in the relevant form and does not mean agreement to another document or purpose." }}</p>
    <section id="consulting" class="space-y-3 scroll-mt-20">
      <h2 class="text-xl font-bold">{{ isRussian ? "Согласие для заявки на консультацию" : "Consulting enquiry consent" }}</h2>
      <p>{{ isRussian ? "Даю оператору свободное, конкретное и информированное согласие на обработку указанных мной контакта для обратной связи, описания задачи, идентификатора заявки и факта согласия для рассмотрения заявки, ответа и обсуждения возможной услуги. Разрешаю сбор, запись, хранение и использование автоматизированным способом и вручную, предоставление данных оператору через MAX, уточнение, блокирование и уничтожение. Не даю согласия на рекламную рассылку или публичное распространение. Согласие действует до достижения цели или отзыва. Отозвать его можно, написав на danre1@bk.ru; обработка прекращается в сроки закона, кроме случаев самостоятельного правового основания." : "I freely and specifically consent to processing of my reply contact, task description, request ID and consent record to consider and respond to my enquiry and discuss a potential service. I permit automated and manual collection, recording, storage, use, provision to the controller via MAX, correction, blocking and erasure. I do not consent to advertising or public disclosure. Consent is valid until its purpose is achieved or withdrawal. Withdraw by emailing danre1@bk.ru; processing ceases in accordance with law unless an independent legal ground applies." }}</p>
    </section>
    <section id="comments" class="space-y-3 scroll-mt-20">
      <h2 class="text-xl font-bold">{{ isRussian ? "Согласие для отправки комментария" : "Comment submission consent" }}</h2>
      <p>{{ isRussian ? "Даю оператору свободное, конкретное и информированное согласие на обработку текста комментария, технического идентификатора проверки, даты и факта согласия для модерации и публикации обезличенного текста. Разрешаю сбор, запись, хранение и использование автоматизированным способом и вручную, предоставление текста оператору через MAX для модерации, обезличивание, блокирование и уничтожение. Понимаю, что публикация персональных данных не разрешается: не указываю имена, контакты и иные идентифицирующие сведения о себе или других лицах. Согласие действует до достижения цели или отзыва по danre1@bk.ru. Обработка прекращается в порядке и сроки закона, кроме случаев самостоятельного основания." : "I freely and specifically consent to processing of the comment text, verification ID, date and consent record for moderation and publication of anonymous text. I permit automated and manual collection, recording, storage, use, provision to the controller via MAX for moderation, anonymisation, blocking and erasure. I understand that publishing personal data is not authorised: I must not include names, contact details or other identifying details about myself or other people. Consent is valid until its purpose is achieved or withdrawal by email to danre1@bk.ru. Processing ceases in accordance with law unless an independent legal ground applies." }}</p>
    </section>
    <NuxtLink :to="localePath('/privacy')" class="underline">{{ isRussian ? "Политика обработки персональных данных" : "Personal data policy" }}</NuxtLink>
  </article>
</template>
