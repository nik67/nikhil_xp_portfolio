(function () {
  const isFileProtocol = window.location.protocol === 'file:';
  const isLocalHost =
    ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname) ||
    window.location.hostname.endsWith('.local');

  let cleanUrlsSupportedPromise = null;

  function checkCleanUrlsSupported() {
    if (isFileProtocol) return Promise.resolve(false);
    if (!isLocalHost) return Promise.resolve(true);

    if (!cleanUrlsSupportedPromise) {
      cleanUrlsSupportedPromise = fetch('login', { method: 'HEAD' })
        .then((res) => res.ok)
        .catch(() => false);
    }
    return cleanUrlsSupportedPromise;
  }

  function formatTarget(page, useCleanUrls) {
    if (!page || page === './' || page === '/') {
      return useCleanUrls ? './' : 'index.html';
    }
    const clean = page.replace(/\.html$/i, '').replace(/^\/+/, '');
    return useCleanUrls ? clean : clean + '.html';
  }

  window.goToXpPage = async function (page) {
    const useCleanUrls = await checkCleanUrlsSupported();
    window.location.href = formatTarget(page, useCleanUrls);
  };

  async function syncXpLinks() {
    const links = document.querySelectorAll('a[data-xp-page]');
    if (!links.length) return;
    const useCleanUrls = await checkCleanUrlsSupported();
    links.forEach((link) => {
      const page = link.getAttribute('data-xp-page');
      link.setAttribute('href', formatTarget(page, useCleanUrls));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncXpLinks);
  } else {
    syncXpLinks();
  }
})();
