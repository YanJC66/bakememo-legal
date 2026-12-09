/* bakememo.cn 语言：按系统语言打开对应版本，没有就用英文；爬虫不跳转。
   页脚语言链接带 ?lang=xx，点过之后记住（localStorage "bm-lang"），以后优先用它。 */
(function () {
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
    if (m) localStorage.setItem("bm-lang", m[1].toLowerCase());
    pref = localStorage.getItem("bm-lang");
  } catch (e) {}
  if (m) return;  /* an explicit choice: stay on the page the link opened */
  var key = pick(pref), ls = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
  for (var j = 0; !key && j < ls.length; j++) key = pick(ls[j]);
  var dest = key ? alts[key] : (alts.en || xdef);
  if (dest && dest !== location.pathname) location.replace(dest + location.hash);
})();
