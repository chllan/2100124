'use strict';
(() => {
  const base=typeof FLOWER_PUBLIC_CORRECTIONS_URL==='string' && /^https:\/\//.test(FLOWER_PUBLIC_CORRECTIONS_URL)
    ? FLOWER_PUBLIC_CORRECTIONS_URL.replace(/\/+$/,'') : '';
  const endpoint=base+'/collection';
  const MAX=100;
  const search=$('report-search'),selected=new Set();
  const status=$('report-status'),submit=$('report-submit');
  let submitting=false;
  const picker=createAccountPicker('report-account',()=>refreshSelection(),8);
  const missingFor=(name,accounts)=>accounts.some(account=>!flowers.get(name)?.owners.has(account));
  function renderQuickFlowers(accounts){
    const lists=reportQuickFlowerLists(),valid=accounts.length>0;
    const allCount=lists.featured.length+lists.recent.length;
    let shown=0;
    for(const group of ['featured','new']){
      const names=(group==='featured'?lists.featured:lists.recent)
        .filter(name=>!valid||missingFor(name,accounts));
      const box=$('report-quick-'+group),list=$('report-quick-'+group+'-list');
      box.hidden=!names.length;shown+=names.length;
      list.replaceChildren(...names.map(name=>{
        const chosen=selected.has(name);
        const missing=valid?accounts.filter(account=>!flowers.get(name).owners.has(account)).length:0;
        const button=make('button',(chosen?'✓ ':'')+name+(accounts.length>1?'（'+missing+'）':''),'report-quick-choice');
        button.type='button';button.setAttribute('aria-pressed',String(chosen));
        button.disabled=!valid||submitting||(!chosen&&selected.size>=MAX);
        button.onclick=()=>{
          if(button.disabled)return;
          if(chosen)selected.delete(name);else if(selected.size<MAX)selected.add(name);
          refreshSelection();
        };
        return button;
      }));
    }
    $('report-quick').hidden=!allCount;
    $('report-quick-status').textContent=!allCount?'':!valid?'選好遊戲帳號即可勾選。':!shown?'已選帳號皆擁有這些近期花種。':'點選花名即可加入本次更新。';
  }
  function refreshSelection() {
    const accounts=picker.names(),valid=Boolean(accounts.length);
    if(!valid&&!submitting)selected.clear();
    for(const name of selected)if(!flowers.has(name)||(valid&&!missingFor(name,accounts)))selected.delete(name);
    renderQuickFlowers(accounts);
    const term=key(search.value);
    const candidates=valid && term ? [...flowers.keys()].filter(name=>flowerMatches(name,term)&&
      missingFor(name,accounts)&&!selected.has(name)).slice(0,18) : [];
    const list=$('report-search-results');list.replaceChildren();
    if(valid && term && !candidates.length)list.append(make('p','沒有符合且尚有帳號未擁有的花種。','friend-update-help'));
    for(const name of candidates){
      const missing=accounts.filter(account=>!flowers.get(name).owners.has(account)).length;
      const button=make('button',name+(accounts.length>1?'（'+missing+' 個帳號）':''),'report-flower-choice');button.type='button';button.disabled=selected.size>=MAX||submitting;
      button.onclick=()=>{if(!button.disabled&&selected.size<MAX){selected.add(name);refreshSelection();}};list.append(button);
    }
    $('report-selected-count').textContent=selected.size+' / '+MAX;
    $('report-selected').replaceChildren();
    for(const name of selected){
      const chip=make('button',name+' ×');chip.type='button';chip.disabled=submitting;
      chip.setAttribute('aria-label','移除 '+name);
      chip.onclick=()=>{selected.delete(name);refreshSelection();};$('report-selected').append(chip);
    }
    if(!selected.size)$('report-selected').append(make('p','尚未選擇花種。','friend-update-help'));
    submit.disabled=!base||!valid||!selected.size||submitting||accounts.length*selected.size>800;
    $('report-paste').disabled=!valid||submitting;
    $('report-paste-add').disabled=!valid||submitting;
    submit.textContent=accounts.length>1?'送出 '+accounts.length+' 個帳號：發布更新':'發布更新';
    search.disabled=!valid||submitting;
    $('report-search-clear').disabled=!search.value||submitting;
  }
  search.oninput=refreshSelection;
  $('report-search-clear').onclick=()=>{
    if(submitting)return;
    search.value='';
    refreshSelection();
    if(!search.disabled)search.focus();
  };
  $('report-open').onclick=()=>{show('report');picker.render();refreshSelection();if(!base)status.textContent='直接更新服務尚未設定，請聯絡管理員。';else refreshShared();window.scrollTo({top:0,behavior:'smooth'});};

  $('report-paste-add').onclick=()=>{
    const input=$('report-paste');
    const accounts=picker.names();
    if(!accounts.length||submitting)return;
    const tokens=[...new Set(split(input.value))];
    const unknown=[],remaining=[];
    let added=0,owned=0;
    for(const token of tokens){
      const name=canonical(token);
      if(!flowers.has(name)){unknown.push(token);continue;}
      if(!missingFor(name,accounts)||selected.has(name)){owned++;continue;}
      if(selected.size>=MAX|| (selected.size+1)*accounts.length>800){remaining.push(token);continue;}
      selected.add(name);added++;
    }
    input.value=[...unknown,...remaining].join('\n');
    $('report-paste-status').textContent='已加入 '+added+' 種'+(owned?'；'+owned+' 種已擁有或已選':'')+
      (unknown.length?'；'+unknown.length+' 種未辨識，請確認花名':'')+(remaining.length?'；'+remaining.length+' 種超出本次上限，已保留':'')+'。';
    refreshSelection();
  };
  submit.onclick=async()=>{
    if(submit.disabled)return;
    const accounts=picker.names(),names=[...selected];
    if(!confirm('確定將 '+names.length+' 種花新增至 '+accounts.length+' 個帳號？送出後將直接公開同步。'))return;
    submitting=true;picker.setDisabled(true);refreshSelection();
    status.textContent='正在發布更新…';
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
        body:JSON.stringify({version:1,accounts,flowers:names}),signal:AbortSignal.timeout(45000)});
      let data;try{data=await response.json();}catch{throw Error('服務尚未回應，請稍後再試。');}
      if(!response.ok)throw Error(data.error||'更新服務暫時無法使用。');
      if(data.version!==1||!Number.isSafeInteger(data.added)||data.added<0||!Number.isSafeInteger(data.owned)||!data.shared)throw Error('無法確認更新結果，請稍後重試。');
      applyPublicShared(data.shared);
      selected.clear();search.value='';$('report-paste-status').textContent='';
      status.textContent='已發布！新增 '+data.added+' 筆持有紀錄'+(data.owned?'，略過 '+data.owned+' 筆已擁有紀錄':'')+'。所有好友都能看到。';
    }catch(error){status.textContent=(error.message||'發布失敗，請稍後再試。')+' 如果網路中斷，可重新送出；不會重複新增。';}
    finally{submitting=false;picker.setDisabled(false);refreshSelection();refreshShared();}
  };
  document.addEventListener('flower-collection-updated',refreshSelection);
  $('copy-report-link').onclick=async()=>{
    const url=new URL(location.href);url.searchParams.delete('report');url.searchParams.set('update','1');url.hash='';
    try{await navigator.clipboard.writeText(url.href);$('report-link-status').textContent='已複製好友更新連結。';}
    catch{$('report-link-status').textContent='好友更新網址：'+url.href;}
  };
  picker.render();refreshSelection();
  const params=new URLSearchParams(location.search);
  if(params.get('update')==='1'||params.get('report')==='1')$('report-open').click();
})();
