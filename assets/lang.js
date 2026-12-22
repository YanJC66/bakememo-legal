/* bakememo.cn 语言：按系统语言打开对应版本，没有就用英文；爬虫不跳转。
   右上角语言菜单 / 页脚语言链接的 HTML 是干净网址（不让爬虫抓到 ?lang= 副本），访客按下时才补 ?lang=xx；打开后记住（localStorage "bm-lang2"），以后优先用它。
   旧版页头按钮存的 "bm-lang" 一律清掉（2026-12-10：它把中文系统的人锁在英文版）。 */
(function () {
  document.addEventListener("click", function (e) {
    var open = document.querySelectorAll("details.lang-menu[open]");
    for (var k = 0; k < open.length; k++) if (!open[k].contains(e.target)) open[k].removeAttribute("open");
  });
  try { localStorage.removeItem("bm-lang"); } catch (e) {}
  if (/bot|crawl|spider|slurp|mediapartners|google|baidu|bing|yandex|sogou|360spider|bytespider|petalbot|gptbot|claudebot|perplexitybot|oai-searchbot|applebot|duckduck/i.test(navigator.userAgent || "")) return;
  var alts = {}, xdef = null, links = document.querySelectorAll('link[rel="alternate"][hreflang]');
  for (var i = 0; i < links.length; i++) {
    var h = links[i].getAttribute("hreflang").toLowerCase(), p = new URL(links[i].href, location.href).pathname;
    if (h === "x-default") xdef = p; else alts[h] = p;
  }
  if (!xdef && !Object.keys(alts).length) return;
  function pick(code) {
    code = String(code || "").toLowerCase().replace("_", "-");
    if (!code) return null;
    if (code === "zh") return alts["zh-hans"] ? "zh-hans" : null;
    if (/^zh-(hant|tw|hk|mo)/.test(code)) return alts["zh-hant"] ? "zh-hant" : (alts["zh-hans"] ? "zh-hans" : null);
    if (/^zh/.test(code)) return alts["zh-hans"] ? "zh-hans" : null;
    if (alts[code]) return code;
    var p = code.split("-")[0];
    if (p === "no" || p === "nn") p = "nb";
    if (p === "pt") return alts["pt-br"] ? "pt-br" : null;
    return alts[p] ? p : null;
  }
  var m = location.search.match(/[?&]lang=([a-z-]+)/i), pref = null;
  try {
    if (m) localStorage.setItem("bm-lang2", m[1].toLowerCase());
    pref = localStorage.getItem("bm-lang2");
  } catch (e) {}
  /* 2026-12-22：点、长按、右键、键盘聚焦时才把 ?lang=xx 和活动参数补进链接 */
  function mark(e) {
    var a = e.target && e.target.closest && e.target.closest("a[hreflang]");
    if (!a) return;
    var to = new URL(a.href), src = new URLSearchParams(location.search), h = a.getAttribute("hreflang").toLowerCase();
    to.searchParams.set("lang", h === "zh-hans" ? "zh" : h);
    ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){
      if(src.has(k))to.searchParams.set(k,src.get(k));
    });
    a.href = to.href;
  }
  ["pointerdown", "touchstart", "contextmenu", "focusin", "click"].forEach(function (t) {
    document.addEventListener(t, mark, { capture: true, passive: true });
  });
  if (m) return;  /* an explicit choice: stay on the page the link opened */
  var key = pick(pref), ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  for (var j = 0; !key && j < ls.length; j++) key = pick(ls[j]);
  var dest = key ? alts[key] : (alts.en || xdef);
  if (dest && dest !== location.pathname) {
    var to = new URL(dest, location.origin);
    var src = new URLSearchParams(location.search);
    ["utm_source","utm_medium","utm_campaign","utm_content","utm_term"].forEach(function(k){
      if(src.has(k)) to.searchParams.set(k,src.get(k));
    });
    location.replace(to.pathname + to.search + location.hash);
  }
})();
