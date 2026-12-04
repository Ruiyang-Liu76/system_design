/* Reusable estimation drill: checks numeric answers within a tolerance ratio.
   Usage: <div class="drill" data-tol="2"> <div class="row" data-answer="38.6" data-label="Avg write QPS" data-unit="req/s"></div> ... <details class="work">...</details></div>
   Inputs accept 3.9e3, 3900, 3.9k, 9TB style suffixes (k,M,G,T,P = 1e3..1e15). */
(function(){
  const SUF={k:1e3,K:1e3,M:1e6,G:1e9,T:1e12,P:1e15};
  function parse(s){s=String(s).trim().replace(/,/g,'').replace(/\s*(B|bytes|req\/s|qps)$/i,'');
    const m=s.match(/^([-+]?\d*\.?\d+(?:e[-+]?\d+)?)\s*([kKMGTP]?)$/); if(!m) return NaN; return parseFloat(m[1])*(SUF[m[2]]||1);}
  function fmt(x){const a=Math.abs(x); for(const [s,v] of [['P',1e15],['T',1e12],['G',1e9],['M',1e6],['k',1e3]]) if(a>=v) return +(x/v).toPrecision(3)+s; return +x.toPrecision(3)+'';}
  document.querySelectorAll('.drill').forEach(d=>{
    const tol=parseFloat(d.dataset.tol||'2'); const rows=[...d.querySelectorAll('.row')];
    rows.forEach(r=>{r.innerHTML=`<label>${r.dataset.label}</label><input placeholder="e.g. 4k"><span class="unit">${r.dataset.unit||''}</span><div class="verdict" style="grid-column:1/-1"></div>`;});
    const btn=document.createElement('button'); btn.textContent='Check'; d.insertBefore(btn, d.querySelector('details.work'));
    const work=d.querySelector('details.work'); if(work) work.style.display='none';
    btn.onclick=()=>{
      rows.forEach(r=>{const v=parse(r.querySelector('input').value), a=parseFloat(r.dataset.answer), out=r.querySelector('.verdict');
        if(isNaN(v)){out.className='verdict bad';out.textContent='Could not read that number.';return;}
        const ratio=Math.max(v/a,a/v);
        out.className='verdict '+(ratio<=tol?'ok':'bad');
        out.textContent=(ratio<=tol?`✓ Within ${tol}× of ${fmt(a)}.`:`✗ Off by ${ratio.toFixed(1)}×. Expected ≈ ${fmt(a)}. Check units and which factors you multiplied in.`);});
      if(work) work.style.display='';
    };
  });
})();
