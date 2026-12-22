<script setup lang="ts">
definePageMeta({ alias: ["/en/privacy"] });
const { locale, isRussian, localePath } = useSiteLocale();
usePageSeo({
  title: isRussian.value ? "Политика обработки персональных данных | Данил Родин" : "Personal data policy | Danil Rodin",
  description: isRussian.value ? "Порядок обработки и защиты персональных данных на danilrodin.ru." : "How personal data is processed and protected on danilrodin.ru.",
  locale: locale.value, path: "/privacy",
});
</script>

<template>
  <article class="mx-auto w-full max-w-3xl space-y-4 px-3 py-6 text-left leading-relaxed sm:px-6">
    <template v-if="isRussian">
      <h1 class="text-2xl font-bold text-[#d4ef99]">Политика обработки персональных данных</h1>
      <p class="text-sm text-white/65">Редакция от 22 декабря 2026 года</p>
      <h2 class="text-lg font-bold">1. Оператор и область действия</h2>
      <p>Оператор: индивидуальный предприниматель Родин Данил Владимирович, ИНН 143410863614, ОГРНИП 325619600015494. Контакт по вопросам данных: <a href="mailto:danre1@bk.ru">danre1@bk.ru</a>. Политика применяется к сайту danilrodin.ru, его сервису заявок и комментариев cassey.danilrodin.ru и связанному боту Кассеопея в MAX.</p>
      <h2 class="text-lg font-bold">2. Какие данные и зачем обрабатываются</h2>
      <ul class="list-disc space-y-2 pl-5">
        <li>Заявка на сайте: контакт для ответа (указанный вами email, телефон или профиль), текст задачи, технический идентификатор заявки и подтверждение согласия. Цель: рассмотрение запроса, обратная связь и обсуждение возможной услуги. Основание: ваше <NuxtLink :to="localePath('/consent') + '#consulting'" class="underline">отдельное согласие</NuxtLink>.</li>
        <li>Обращение по email или в мессенджере, включая MAX: контактные данные и предоставленная вами информация; в боте могут обрабатываться имя профиля, идентификатор/имя пользователя MAX, телефон, текст заявки и сведения о переходе (источник, UTM, страница, время). Цель: ответ на обращение и переговоры о договоре по вашей инициативе. Основание: пункт 5 части 1 статьи 6 Федерального закона № 152-ФЗ, когда данные необходимы для заключения договора; обработка в иных целях требует самостоятельного основания.</li>
        <li>Комментарии: текст, технический идентификатор проверки, дата и подтверждение согласия; имена не требуются и не публикуются. Цель: модерация и публикация обезличенного текста. Основание: <NuxtLink :to="localePath('/consent') + '#comments'" class="underline">отдельное согласие</NuxtLink>. Не включайте свои или чужие персональные данные в текст.</li>
        <li>Аналитика: при вашем выборе «Принять» Яндекс.Метрика может получать IP-адрес, идентификаторы cookies и браузера, характеристики устройства, сведения о посещении, источнике и действиях на сайте. Цель: статистика и улучшение сайта; основание — согласие. Вебвизор отключён. Без согласия счётчик не загружается. Сведения из полей заявок и комментариев не передаются в цели аналитики.</li>
        <li>Технические сведения, необходимые для работы и защиты сайта и сервиса, включая сетевые адреса, служебные идентификаторы и сообщения об ошибках. Цель: доступность, предотвращение злоупотреблений и устранение сбоев; основание — законные интересы оператора с учётом прав посетителей.</li>
      </ul>
      <h2 class="text-lg font-bold">3. Обработка и получатели</h2>
      <p>Обработка производится с использованием средств автоматизации и вручную: сбор, запись, хранение, использование для указанной цели, предоставление доступа необходимым получателям, обезличивание, блокирование и уничтожение. Сервис заявок и комментариев сохраняет данные в базе SQLite на сервере оператора у провайдера Timeweb Cloud. Заявки и тексты, ожидающие модерации, передаются оператору через MAX. При добровольном использовании email или мессенджера также действуют правила соответствующего сервиса. При согласии на аналитику данные могут передаваться ООО «Яндекс» согласно <a href="https://yandex.ru/legal/confidential/ru/" class="underline">его политике</a>. Сайт размещается на GitHub Pages; технические сведения о запросах могут обрабатываться инфраструктурой хостинга. Продажа персональных данных не предусмотрена описанными целями. Не следует передавать сведения о третьих лицах, специальные категории данных, пароли или банковские реквизиты.</p>
      <h2 class="text-lg font-bold">4. Сроки и прекращение обработки</h2>
      <p>Сессии и сведения о переходах Кассеопеи очищаются через 30 дней; доставленные записи очереди отправки — через 7 дней. Заявки и комментарии хранятся до достижения цели обработки или отзыва согласия, если нет самостоятельного законного основания для продолжения (например, исполнения договора или установленного законом хранения документов). По достижении цели или при отзыве согласия оператор прекращает обработку и уничтожает или обезличивает данные в порядке и сроки статьи 21 Федерального закона № 152-ФЗ. Автоматическая очистка всех ранее поступивших заявок не предусмотрена; запросы на удаление рассматриваются оператором. У Яндекс.Метрики применяются сроки хранения сервиса; файлы cookies и локальные идентификаторы описаны в <a href="https://yandex.ru/support/metrica/ru/general/cookie-usage.html" class="underline">справке Яндекса</a>. Выбор аналитики сохраняется на устройстве до 180 дней.</p>
      <h2 class="text-lg font-bold">5. Защита и права</h2>
      <p>Для защиты применяются HTTPS, ограничение доступа к серверу и файлам базы, проверка источника и размера запросов, защита от автоматических отправок, модерация и ограничение доступа к получателям заявок. При этом ни одна технология не гарантирует абсолютную безопасность.</p>
      <p>Вы вправе запросить сведения об обработке, уточнение, блокирование или удаление данных, отозвать согласие либо обжаловать действия оператора в Роскомнадзоре или суде. Напишите на <a href="mailto:danre1@bk.ru">danre1@bk.ru</a>, указав суть запроса и сведения, достаточные для идентификации соответствующей записи; не направляйте лишние документы. Аналитику можно отключить через «Настройки cookies» внизу сайта. Согласие на обработку обращений и комментариев отзывается по email.</p>
    </template>
    <template v-else>
      <h1 class="text-2xl font-bold text-[#d4ef99]">Personal data policy</h1>
      <p class="text-sm text-white/65">Version: 22 December 2026</p>
      <h2 class="text-lg font-bold">1. Controller and scope</h2>
      <p>Individual entrepreneur Danil Vladimirovich Rodin, Tax ID 143410863614, Registration No. 325619600015494. Privacy contact: <a href="mailto:danre1@bk.ru">danre1@bk.ru</a>. This policy covers danilrodin.ru, its enquiry and comment service at cassey.danilrodin.ru and the related Cassiopeia bot on MAX.</p>
      <h2 class="text-lg font-bold">2. Data, purposes and legal grounds</h2>
      <ul class="list-disc space-y-2 pl-5">
        <li>Website enquiries: your chosen reply address, phone or profile, task description, request ID and consent record. Purpose: responding and discussing a potential service. Ground: your <NuxtLink :to="localePath('/consent') + '#consulting'" class="underline">separate consent</NuxtLink>.</li>
        <li>Email and messaging enquiries, including MAX: your contact and provided information. The bot may process profile name, MAX ID/username, phone, message and referral details (source, UTM, page and time). Purpose: responding and pre-contractual discussions at your initiative. Ground: Article 6(1)(5) of Russian Federal Law 152-FZ where necessary for a prospective contract; additional purposes require a separate ground.</li>
        <li>Comments: text, verification ID, date and consent record. Names are not required or published. Purpose: moderation and publication of anonymous text. Ground: <NuxtLink :to="localePath('/consent') + '#comments'" class="underline">separate consent</NuxtLink>. Do not include your own or other people's personal data in comments.</li>
        <li>Optional analytics: on acceptance Yandex Metrica may receive IP address, browser and cookie IDs, device details, visits, sources and interactions. Purpose: statistics and site improvement; ground: consent. Session recording is off, and the tracker is not loaded until consent. Form and comment content is not sent as analytics goals.</li>
        <li>Technical information necessary for site operation and security, including network addresses, service IDs and errors. Purpose: availability, abuse prevention and troubleshooting; ground: legitimate interests subject to visitors' rights.</li>
      </ul>
      <h2 class="text-lg font-bold">3. Processing and recipients</h2>
      <p>Processing is automated and manual, including collection, recording, storage, use, access by necessary recipients, anonymisation, blocking and erasure. The enquiry and comment service stores data in a SQLite database on the controller's server hosted by Timeweb Cloud. Enquiries and comments awaiting moderation are sent to the controller via MAX. Voluntary use of email or a messenger is also subject to that service's rules. If analytics is accepted, data may be transmitted to Yandex LLC under its <a href="https://yandex.ru/legal/confidential/ru/" class="underline">privacy policy</a>. GitHub Pages hosts the website; infrastructure may process technical request information. Sale of personal data is not part of the stated purposes. Do not send third-party data, sensitive data, passwords or banking details.</p>
      <h2 class="text-lg font-bold">4. Retention and cessation</h2>
      <p>Cassiopeia sessions and referrals are cleared after 30 days, delivered outbox entries after seven days. Enquiries and comments are retained until their purpose is fulfilled or consent is withdrawn, unless another lawful ground requires continuing processing, such as a contract or statutory recordkeeping. Processing ceases and data is erased or anonymised in accordance with Article 21 of Federal Law 152-FZ. Automatic deletion of all earlier enquiries is not configured; deletion requests are handled by the controller. Yandex Metrica follows its own retention periods; see its <a href="https://yandex.ru/support/metrica/en/general/cookie-usage.html" class="underline">cookie documentation</a>. The analytics preference is stored on the device for up to 180 days.</p>
      <h2 class="text-lg font-bold">5. Security and rights</h2>
      <p>Measures include HTTPS, restricted access to server and database files, request origin and size checks, abuse prevention, moderation and restricted access to enquiry recipients. No technology guarantees absolute security.</p>
      <p>You may request access, correction, blocking or deletion, withdraw consent, or complain to Roskomnadzor or a court. Email <a href="mailto:danre1@bk.ru">danre1@bk.ru</a> with the nature of your request and enough information to identify the relevant record; do not send unnecessary documents. Turn off analytics through Cookie settings in the footer. Withdraw enquiry/comment consent by email.</p>
    </template>
  </article>
</template>
