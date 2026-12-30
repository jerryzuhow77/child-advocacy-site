(()=>{
  'use strict';
  const section=document.getElementById('press-line');
  if(!section)return;
  const copy=section.querySelector('#press-copy'),id=section.querySelector('strong'),state=section.querySelector('[role=status]');
  const labels={
    'zh-Hant':['已複製 LINE ID','已選取 ID，請手動複製'],
    'zh-Hans':['已复制 LINE ID','已选中 ID，请手动复制'],
    en:['LINE ID copied','ID selected. Copy it manually.'],
    ja:['LINE IDをコピーしました','選択したIDをコピーしてください']
  };
  let timer;
  copy.hidden=false;
  copy.addEventListener('click',async()=>{
    const words=labels[document.documentElement.lang]||labels['zh-Hant'];
    clearTimeout(timer);
    try{
      await navigator.clipboard.writeText(id.textContent.trim());
      state.textContent=words[0];
    }catch{
      const range=document.createRange(),sel=getSelection();
      range.selectNodeContents(id);sel.removeAllRanges();sel.addRange(range);state.textContent=words[1];
    }
    timer=setTimeout(()=>{state.textContent=''},3500);
  });
})();
