(function () {
  'use strict';

  function track(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var anchor = event.target.closest && event.target.closest('a[data-analytics-event]');
    if (!anchor) return;

    var goal = anchor.getAttribute('data-analytics-event');
    if (typeof window.ym !== "function" || !["consulting_open", "consulting_form_open", "messenger_open", "email_open"].includes(goal)) return;
    window.ym(112425727, "reachGoal", goal, {
      contact_channel: anchor.getAttribute('data-analytics-channel') || undefined,
      link_position: anchor.getAttribute('data-analytics-position'),
      page_path: window.location.pathname
    });
  }

  document.addEventListener('click', track);
  document.addEventListener('auxclick', track);
}());
