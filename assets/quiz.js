/* Reusable multiple-choice quiz.
   Usage: <div class="quiz" data-quiz='[{"q":"...","options":["a","b","c","d"],"answer":2,"why":"..."}]'></div>
   Keep options equal in word count; vary the answer position. */
(function(){
  function build(root){
    const items = JSON.parse(root.dataset.quiz); let done=0, right=0;
    const score=document.createElement('div'); score.className='score';
    items.forEach((it,i)=>{
      const card=document.createElement('div'); card.className='quiz-q';
      card.innerHTML=`<p class="q">${i+1}. ${it.q}</p>`;
      const fb=document.createElement('div'); fb.className='feedback';
      it.options.forEach((o,j)=>{
        const b=document.createElement('button'); b.className='opt'; b.textContent=o;
        b.onclick=()=>{
          card.querySelectorAll('button').forEach(x=>x.disabled=true);
          card.querySelectorAll('button')[it.answer].classList.add('right');
          if(j!==it.answer) b.classList.add('wrong'); else right++;
          done++; fb.innerHTML=(j===it.answer?'✓ ':'✗ ')+(it.why||'');
          score.textContent = done===items.length ? `Score: ${right} / ${items.length}${right===items.length?' 🎯':' (redo the misses tomorrow)'}` : '';
        };
        card.appendChild(b);
      });
      card.appendChild(fb); root.appendChild(card);
    });
    root.appendChild(score);
  }
  document.querySelectorAll('.quiz').forEach(build);
})();
