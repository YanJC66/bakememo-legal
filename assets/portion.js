(() => {
  const box = document.querySelector('.portion-box');
  if (!box) return;
  const fields = [...box.querySelectorAll('input')];
  const out = box.querySelector('output');
  const fmt = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 3 });
  function update() {
    const [flour, batch, serving] = fields.map(field => {
      const text = field.value.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632)
        .replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[๐-๙]/g,c=>c.charCodeAt(0)-3664)
        .replace(/[,٫]/g,'.');
      const n = Number(text);
      const ok = /^(?:\d+\.?\d*|\.\d+)$/.test(text) && n > 0 && n <= 1e8;
      field.setAttribute('aria-invalid',String(!!text && !ok));
      return ok ? n : NaN;
    });
    if (serving > batch) {
      fields[2].setAttribute('aria-invalid','true');
      out.textContent = out.dataset.error;
      return;
    }
    const estimate = flour * (serving / batch);
    out.textContent = !Number.isFinite(estimate) ? '—' :
      (estimate < 0.001 ? '< ' + fmt.format(0.001) : '≈ ' + fmt.format(estimate)) + ' g';
  }
  box.addEventListener('input',update);
  box.hidden = false;
  update();
})();

// Keep the fixed store banner clear of the calculation, even after the keyboard closes.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('portion-visible', entry.isIntersecting);
  });
  observer.observe(document.getElementById('flour-per-serving'));
}
