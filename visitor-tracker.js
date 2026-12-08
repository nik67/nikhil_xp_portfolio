(function () {
  // Skip server tracking when opened directly from disk (file://)
  if (window.location.protocol === 'file:') return;

  const API_URL = '/api/visits';
  const SESSION_KEY = 'ns_portfolio_session_counted';

  function sendEvent(eventName, extra) {
    const body = JSON.stringify({ event: eventName, ...(extra || {}) });

    // Use sendBeacon when navigating away or downloading so requests aren't cancelled
    if (eventName !== 'visit' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(API_URL, blob)) return Promise.resolve(null);
    }

    return fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
  }

  function updateFooterBadge(stats) {
    if (!stats || typeof stats.totalVisits !== 'number') return;
    const badge = document.getElementById('site-visit-badge');
    const countEl = document.getElementById('site-visit-count');
    if (!badge || !countEl) return;

    countEl.textContent = stats.totalVisits.toLocaleString();
    badge.classList.remove('d-none');
  }

  function init() {
    const path = window.location.pathname.toLowerCase();

    if (path === '/' || path.endsWith('/index.html')) {
      let isUnique = false;
      try {
        if (!sessionStorage.getItem(SESSION_KEY)) {
          isUnique = true;
          sessionStorage.setItem(SESSION_KEY, '1');
        }
      } catch (_) {}

      sendEvent('visit', { unique: isUnique }).then(updateFooterBadge);

      // Track Resume PDF views & downloads
      document.querySelectorAll('a[href*="Nikhil.pdf"]').forEach((link) => {
        link.addEventListener('click', () => {
          const isDownload = link.hasAttribute('download');
          sendEvent(isDownload ? 'resume_download' : 'resume_view');
        });
      });

      // Track Windows XP launches
      document.querySelectorAll('a[data-xp-page="boot"]').forEach((link) => {
        link.addEventListener('click', () => {
          sendEvent('xp_boot');
        });
      });
    } else if (path.endsWith('/desktop') || path.endsWith('/desktop.html')) {
      sendEvent('desktop');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
