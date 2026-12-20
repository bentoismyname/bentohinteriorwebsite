// Only public production pages include this script. Keep previews and local tests out of GA4.
(() => {
  'use strict';
  if (location.origin !== 'https://www.benjamintoh.com') return;

  const measurementId = 'G-MHRJ9VQRT9';
  const preferenceKey = 'bt.analytics.v1';
  const disableFlag = 'ga-disable-' + measurementId;
  const settings = document.querySelector('.ft__cookies');
  const page = new URL(document.querySelector('link[rel="canonical"]').href);
  const sourceKey = 'bt.formSource.v1';
  const sourceLifetime = 30 * 60 * 1000;
  let formSource;
  let started = false;

  function gtag() { window.dataLayer.push(arguments); }

  // Carry just the canonical path across one same-tab trip to a form. Capture
  // before the site's shutter transition intercepts internal navigation.
  document.addEventListener('click', event => {
    if (!started || window[disableFlag] || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href]');
    if (!link || link.origin !== page.origin || link.target === '_blank' || link.hasAttribute('download')) return;
    const contact = link.pathname === '/contact';
    const ebook = link.pathname === '/' &&
      (link.hash === '#ebook' || new URL(link.href).searchParams.get('ebooks') === 'signup');
    if ((!contact && !ebook) || link.pathname === page.pathname) return;
    try {
      sessionStorage.setItem(sourceKey, JSON.stringify({
        path: page.pathname, destination: link.pathname, time: Date.now()
      }));
    } catch { /* The form page still gets credit if storage is unavailable. */ }
  }, true);

  function takeSource() {
    try {
      const raw = sessionStorage.getItem(sourceKey);
      sessionStorage.removeItem(sourceKey);
      if (!raw || !document.referrer) return;
      const source = JSON.parse(raw);
      const previous = new URL(document.referrer);
      if (source.destination === page.pathname && previous.origin === page.origin &&
          previous.pathname === source.path) return source;
    } catch { /* Ignore blocked storage or invalid navigation data. */ }
  }

  function record(name, source) {
    if (!started || window[disableFlag]) return;
    const age = source ? Date.now() - source.time : Infinity;
    // Preserve GA4's true page location and landing page. Never send form values or link URLs.
    try {
      gtag('event', name, {
        send_to: measurementId,
        conversion_source_page: age >= 0 && age < sourceLifetime ? source.path : page.pathname
      });
    } catch { /* Tracking must never interfere with enquiries or downloads. */ }
  }

  // Forms capture the callback at submission. Check consent again when it succeeds.
  const conversions = Object.freeze({
    contactSubmitted: () => record('contact_form_submit', formSource),
    ebookSignup: () => record('ebook_signup', formSource)
  });

  function trackWhatsApp(event) {
    if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
    const link = event.target.closest('a[href]');
    if (link && link.hostname === 'wa.me') record('whatsapp_click');
  }
  document.addEventListener('click', trackWhatsApp);
  document.addEventListener('auxclick', trackWhatsApp);

  function readChoice() {
    try { return localStorage.getItem(preferenceKey); }
    catch { return null; }
  }

  function startAnalytics() {
    window[disableFlag] = false;
    window.btConversions = conversions;
    if (started) return;
    started = true;
    formSource = takeSource();
    window.dataLayer = window.dataLayer || [];

    // Only load the Google tag after opt-in. No advertising permissions.
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    gtag('set', {
      cookie_domain: 'none',
      cookie_flags: 'SameSite=Lax;Secure',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      // Exclude query strings, fragments and referring paths from page data.
      page_location: page.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin + '/' : ''
    });
    gtag('js', new Date());
    gtag('config', measurementId);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(tag);
  }

  function stopAnalytics() {
    window[disableFlag] = true;
    window.btConversions = null;
    formSource = undefined;
    try { sessionStorage.removeItem(sourceKey); } catch { /* Storage is optional. */ }
    for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    }
  }

  const notice = document.createElement('aside');
  notice.id = 'analytics-choice';
  notice.setAttribute('aria-labelledby', 'analytics-heading');
  notice.innerHTML = `
    <h2 id="analytics-heading">Analytics cookies</h2>
    <p>May we use Google Analytics to measure visits, WhatsApp clicks, enquiries and ebook signups?
    Change your choice in the footer. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p>
    <div><button type="button" value="no">Decline</button><button type="button" value="yes">Allow</button></div>`;
  notice.hidden = true;
  document.body.append(notice);
  settings.hidden = false;
  settings.setAttribute('aria-controls', notice.id);

  function showNotice(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
  }

  function apply(choice) {
    if (choice === 'yes') startAnalytics();
    else stopAnalytics();
    settings.textContent = choice === 'yes' ? 'Analytics cookies on' : 'Analytics cookies off';
    showNotice(choice !== 'yes' && choice !== 'no');
  }

  settings.addEventListener('click', () => {
    showNotice(true);
    notice.querySelector('button').focus({preventScroll: true});
  });
  notice.addEventListener('click', event => {
    if (event.target.tagName !== 'BUTTON') return;
    const choice = event.target.value;
    try { localStorage.setItem(preferenceKey, choice); }
    catch { /* With storage blocked, this choice only lasts for this page. */ }
    apply(choice);
  });
  notice.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      showNotice(false);
      settings.focus({preventScroll: true});
    }
  });
  window.addEventListener('storage', event => {
    if (event.key === preferenceKey || event.key === null) apply(readChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(readChoice());
  });
  apply(readChoice());
})();
