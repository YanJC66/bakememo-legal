/* bakememo.cn 访问统计：只发「哪一页、从哪个网站来、是否点了 App Store」到开发者自己的统计接口。
   不用 Cookie、不存 IP、不跨站追踪；浏览器开了「请勿追踪 / GPC」就不发。 */
(function () {
  if (!/(^|\.)bakememo\.cn$/.test(location.hostname) || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  var E = 'https://stats.bakememo.cn/api/hit';
  function send(k) {
    try {
      var u = (location.search.match(/[?&]utm_source=([^&]*)/) || [])[1] || '';
      var b = JSON.stringify({ k: k, p: location.pathname, r: document.referrer, u: decodeURIComponent(u) });
      if (navigator.sendBeacon) navigator.sendBeacon(E, new Blob([b], { type: 'text/plain' }));
      else fetch(E, { method: 'POST', body: b, keepalive: true, mode: 'cors' });
    } catch (e) {}
  }
  send('v');
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="apps.apple.com"]');
    if (a) send('s');
  }, true);
})();
