/* bakememo.cn 访问统计：只发「哪一页、从哪个网站来、是否点了 App Store」到开发者自己的统计接口。
   不用 Cookie、不存 IP、不跨站追踪；浏览器开了「请勿追踪 / GPC」就不发。 */
(function () {
  if (!/(^|\.)bakememo\.cn$/.test(location.hostname) || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  var E = 'https://stats.bakememo.cn/api/hit';
  function send(k) {
    try {
      var u = new URLSearchParams(location.search).get('utm_source') || '';
      var b = JSON.stringify({ k: k, p: location.pathname, r: document.referrer ? new URL(document.referrer).origin : '', u: /^[a-z0-9._-]{1,64}$/i.test(u) ? u : '' });
      // The existing page view can refine the desktop store link. Never wait on a click.
      if (k === 'v' && window.fetch && document.querySelector('a[href^="https://apps.apple.com/app/id6792324050?"]')) {
        fetch(E, { method: 'POST', body: b, keepalive: true, mode: 'cors', credentials: 'omit' })
          .then(function (r) {
            if (!r.ok) return;
            var hint = r.headers.get('X-BakeMemo-Store');
            if (hint === 'cn')
              document.dispatchEvent(new CustomEvent('bm-store', { detail: hint }));
          }).catch(function () {});
      } else if (navigator.sendBeacon) navigator.sendBeacon(E, new Blob([b], { type: 'text/plain' }));
      else fetch(E, { method: 'POST', body: b, keepalive: true, mode: 'cors' });
    } catch (e) {}
  }
  send('v');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="apps.apple.com"]');
    if (a) send('s');
  }, true);
})();
