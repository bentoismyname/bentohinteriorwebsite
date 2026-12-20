// Only public production pages include this script. Keep previews and local tests out of GA4.
(() => {
  'use strict';
  if (location.origin !== 'https://www.benjamintoh.com') return;

  const measurementId = 'G-MHRJ9VQRT9';
  const preferenceKey = 'bt.analytics.v1';
  const disableFlag = 'ga-disable-' + measurementId;
  const settings = document.querySelector('.ft__cookies');
  let started = false;

  function readChoice() {
    try { return localStorage.getItem(preferenceKey); }
    catch { return null; }
  }

  function startAnalytics() {
    window[disableFlag] = false;
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }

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
      page_location: document.querySelector('link[rel="canonical"]').href,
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
    for (const name of ['_ga', '_ga_' + measurementId.slice(2)]) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
    }
  }

  const notice = document.createElement('aside');
  notice.id = 'analytics-choice';
  notice.setAttribute('aria-labelledby', 'analytics-heading');
  notice.innerHTML = `
    <h2 id="analytics-heading">Analytics cookies</h2>
    <p>May we use Google Analytics to see how visitors find this site and which pages they use?
    You can change your choice in the footer. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a></p>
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
