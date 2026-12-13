(() => {
  const form = document.querySelector('[data-tool]');
  const format = new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:3});
  function number(s) {
    const value = s.trim().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[๐-๙]/g,c=>c.charCodeAt(0)-3664).replace(/[,٫]/g,'.');
    return /^-?(?:\d+\.?\d*|\.\d+)$/.test(value) ? Number(value) : NaN;
  }
  function update() {
    const fields = [...form.querySelectorAll('input')];
    const values = fields.map(e=>{
      const n=number(e.value);
      const ok=Number.isFinite(n) && n>=Number(e.dataset.min) && n<=1e8 && (!e.hasAttribute('data-int')||Number.isInteger(n));
      e.setAttribute('aria-invalid',String(!ok));
      return ok?n:NaN;
    });
    const [a,b,c,d]=values;
    const ratio=b/a, parts=a+b+c;
    const results={
      scale:()=>[ratio,...values.slice(2).map(x=>x*ratio)],
      pan:()=>[ratio**2,c*ratio**2],
      temp:()=>[3*a-b-c-d],
      starter:()=>[parts, ...values.slice(0,3).map(x=>x*d/parts)],
      cost:()=>{let total=0;for(let i=1;i<values.length;i+=3)total+=values[i]*values[i+1]/values[i+2];return [total,total/a]}
    }[form.dataset.tool]();
    form.querySelectorAll('dd').forEach((out,i)=>{
      out.textContent=values.every(Number.isFinite)&&Number.isFinite(results[i])?format.format(results[i])+out.dataset.unit:'—';
    });
  }
  if(form){
    form.addEventListener('input',update);
    form.querySelector('[data-add]')?.addEventListener('click',()=>{
      const row=form.querySelector('fieldset').cloneNode(true);
      row.querySelectorAll('input').forEach((e,i)=>e.value=i===2?'1000':'0');
      row.querySelector('legend').textContent='#'+(form.querySelectorAll('fieldset').length+1);
      form.querySelector('fieldset:last-of-type').after(row);update();row.querySelector('input').focus();
    });
    update();
  }
  document.querySelectorAll('.bm-actions button').forEach(btn=>btn.addEventListener('click',async()=>{
    const status=btn.parentElement.querySelector('output');
    const url=location.origin+location.pathname;
    const result=[...document.querySelectorAll('#calc .calc-sum div')].map(el=>el.innerText).join('\n');
    const text=btn.dataset.action==='copy'?document.title+'\n'+result+'\n'+url:url;
    try{
      if(btn.dataset.action==='print')return window.print();
      if(btn.dataset.action==='share' && navigator.share)await navigator.share({title:document.title,url});
      else await navigator.clipboard.writeText(text);
      status.textContent='✓';
    }catch(e){if(e.name!=='AbortError')status.textContent=text}
  }));
})();
