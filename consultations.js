(() => {
  'use strict';
  const dialog = document.getElementById('booking');
  if (!dialog.showModal) return; // Service links still open addressed email drafts.

  const choice = document.getElementById('cs-choice');
  const timing = document.getElementById('cs-time');
  const details = document.getElementById('cs-details');
  const estimate = document.getElementById('cs-estimate');
  const chat = document.getElementById('cs-chat');
  const email = document.getElementById('cs-email');
  const chatURL = chat.href;
  // Keep unfinished requests separate when comparing services in this tab.
  const drafts = new Map();

  // Read prices and contact routes from the visible listings.
  for (const service of document.querySelectorAll('.cs-service')) {
    choice.add(new Option(service.querySelector('h3').textContent, service.id));
  }

  function prepareMessage() {
    drafts.set(choice.value, { timing: timing.value, details: details.value });
    const request = [
      'Hi Benjamin, I’d like to enquire about ' + choice.selectedOptions[0].text + '.',
      timing.value.trim() && 'Preferred timing (Singapore time): ' + timing.value.trim(),
      details.value.trim(),
      'Could you confirm the scope, fee and availability?'
    ].filter(Boolean);
    const recipient = document.getElementById(choice.value).querySelector('.cs-enquire');
    chat.href = chatURL + '?text=' + encodeURIComponent(request.join('\n\n'));
    email.href = recipient.href + '&body=' + encodeURIComponent(request.join('\r\n\r\n'));
  }

  function selectService() {
    const service = document.getElementById(choice.value);
    const draft = drafts.get(choice.value);
    details.value = draft?.details || '';
    timing.value = draft?.timing || '';
    details.placeholder = service.dataset.prompt;
    estimate.textContent = service.querySelector('.cs-fee').textContent +
      (service.id === 'ask-benjamin' ? ' · 60 minutes' : '');
    prepareMessage();
  }

  for (const link of document.querySelectorAll('[data-session]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      choice.value = link.dataset.session;
      selectService();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  choice.addEventListener('change', selectService);
  timing.addEventListener('input', prepareMessage);
  details.addEventListener('input', prepareMessage);
  dialog.querySelector('.cs-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
