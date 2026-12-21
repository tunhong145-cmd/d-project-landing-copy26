(() => {
  'use strict';
  const $ = q => document.querySelector(q);
  const all = q => Array.from(document.querySelectorAll(q));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const move = (el, frames, ms, delay = 0) => {
    if (reduced.matches || !el.animate) return;
    el.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
    el.animate(frames, { duration: ms, delay, easing:'cubic-bezier(.18,.73,.28,1)',fill:'backwards' });
  };
  const range = $('#amount');
  // K app.js updates the quote first. Only decorate those values and their transitions.
  const previous = new WeakMap();
  function roll(el) {
    const value=el.textContent.replace(/^NT\$\s*/, '');
    const before=previous.get(el);
    previous.set(el,value);
    if (!before || before===value || reduced.matches) {
      el.textContent=value;
      return;
    }
    const direction=Number(value.replace(/,/g,'')) > Number(before.replace(/,/g,'')) ? 1 : -1;
    // Only the changing digits move. The readout itself always matches the slider.
    el.replaceChildren(...Array.from(value, (char, i) => {
      const digit = document.createElement('span');
      digit.textContent = char;
      if(before[before.length+i-value.length] !== char) {
        move(digit,[{opacity:.52,transform:'translateY('+direction*22+'%)'},{opacity:1,transform:'none'}],
          230, (value.length-1-i)*12);
      }
      return digit;
    }));
  }

  function decorateQuote(kind) {
    const level=(range.valueAsNumber-Number(range.min))/(Number(range.max)-Number(range.min));
    $('.track').style.setProperty('--fraction',level);
    range.setAttribute('aria-valuetext',$('#amount-value').textContent);
    $('#principal').textContent=$('#amount-value').textContent;
    $('#months').textContent=$('[data-term][aria-pressed="true"]').dataset.term+' 期';
    roll($('#amount-value'));
    roll($('#payment'));
    if(kind) pulse(kind);
  }
  const pulse = kind => window.dispatchEvent(new CustomEvent('jade-pulse',{
    detail:{kind,level:(range.valueAsNumber - 50000)/2950000}
  }));

  decorateQuote();
  range.addEventListener('input',()=>decorateQuote('amount'));
  range.onchange = () => move($('.bead'),[{transform:'scale(1.28)'},{transform:'scale(.9)'},{transform:'none'}],330);

  for(const button of all('[data-term]')) button.addEventListener('click',()=>{
    decorateQuote('term');
    move(button,[{transform:'translateY(2px) scale(.92)'},{transform:'scale(1.06)'},{transform:'none'}],330);
    move($('#rate'),[{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],350);
    move($('.plaque'),[{filter:'brightness(1.17)'},{filter:'none'}],600);
  });
  $('#purpose').onclick = () => $('#uses').showModal();
  $('#detail').onclick = () => $('#costs').showModal();
  const uses = all('.purposes button');
  for(const option of uses) option.onclick = () => {
    $('#purpose-value').textContent=option.textContent;
    $('#uses').close();
    move($('#purpose-value'),[{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],280);
  };
  for(const dialog of all('dialog')){
    dialog.querySelector('.close').onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const b=dialog.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
    };
  }

  $('#apply').addEventListener('click',()=>{
    all('#lead-form > *').forEach((el,i)=>move(el,[{opacity:.5,transform:'translateY(12px)'},{opacity:1,transform:'none'}],340,i*32));
  });

  // All five fields are rendered together. K's app.js owns validation and submission.
  const form=$('#lead-form'), submit=$('#next');
  const selectedWarning=()=>form.querySelector('[name="warning_account"]:checked');
  $('.warning-fieldset').addEventListener('change',()=>{
   if(selectedWarning()) $('[data-error-for="warning_account"]').textContent='';
  });
  form.addEventListener('submit',()=>{
   if(!selectedWarning() && !form.querySelector('input.invalid')) {
    form.querySelector('[name="warning_account"]').focus();
   }
  });
  new MutationObserver(()=>{
   const pending=submit.disabled && selectedWarning()?.value!=='警示戶';
   form.inert=pending;
   form.setAttribute('aria-busy',String(pending));
   $('#back').disabled=pending;
  }).observe(submit,{attributes:true,attributeFilter:['disabled']});

  if (location.protocol==='file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
    $('.preview-tip').hidden=false;
    $('#result-label').textContent='本機預覽・尚未實際送出';
    $('.privacy').textContent='本機預覽，請使用測試資料，資料不會送出。';
    const lineInfo=$('#copy-line-name-status');
    lineInfo.textContent='本機預覽不會複製資料或開啟 LINE。';
    $('#line-add-button').addEventListener('click', e=>{
      e.preventDefault();
      e.stopImmediatePropagation();
      move(lineInfo,[{opacity:.3},{opacity:1}],300);
    },true);
    $('#restart').hidden=false;
    $('#restart').onclick=()=>{
      form.reset();
      $('#line-name-to-send').textContent='';
      $('#success').hidden=true;
      $('#calculator').hidden=false;
      window.scrollTo(0,0);
      range.dispatchEvent(new Event('input'));
    };
  }
  const art=$('.hero-art');
  art.onclick=()=>{
    pulse('tap');
    move(art,[{scale:'1'},{scale:'1.028',offset:.33},{scale:'1'}],830);
  };
  art.onpointermove=ev=>{
    if(reduced.matches||ev.pointerType!=='mouse')return;
    const {left,top,width,height}=$('.hero').getBoundingClientRect();
    art.style.setProperty('--dx',((ev.clientX-left)/width-.5)*3.4+'px');
    art.style.setProperty('--dy',((ev.clientY-top)/height-.5)*3+'px');
  };
  art.onpointerleave=()=>{art.style.removeProperty('--dx');art.style.removeProperty('--dy')};

  // Two independent engraved silk ridges and a fine gilded rim.
  function engrave() {
    const svg=$('#ridges');
    const add=(parent,name,attrs)=>{
      const node=document.createElementNS(svg.namespaceURI,name);
      for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
      parent.append(node);
      return node;
    };
    const gold=add(svg,'linearGradient',{id:'foil',x1:0,x2:1,y1:0,y2:0});
    ['#96ecbb00','#c4ffc5a1','#ffe898','#edfff5','#e3b85b'].forEach((color,i)=>{
      add(gold,'stop',{offset:i/4,'stop-color':color});
    });
    for(let wave=0;wave<2;wave++){
      const g=add(svg,'g',{fill:'none'});
      for(let i=0;i<39;i++){
        const d=wave
          ? 'M-20 135 C100 153 152 '+(141+i*1.4)+' 226 '+(102+i*.56)+' S352 '+(96+i*.85)+' 420 24'
          : 'M-5 '+(157+i)+' C145 '+(123+i*.9)+' 157 '+(83+i)+' 225 '+(94+i*1.2)+' S327 '+(86+i*2.2)+' 388 -20';
        add(g,'path',{d,stroke:i===0?'url(#foil)':wave?'#b5ffcc':'#d8fbbb',
          opacity:i===0 ? .94 : wave ? .35 : .21,'stroke-width':i===0?1:.48});
      }
    }
  }
  for(const el of all('.cta,.plaque,.choice')){
    const texture=document.createElement('i');
    texture.className='strata';
    texture.setAttribute('aria-hidden','true');
    el.prepend(texture);
  }
  engrave();
})();
