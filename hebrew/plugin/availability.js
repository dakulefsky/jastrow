(function(root){
 'use strict';
 const host=root.Otzaria;
 if(!host||typeof host.on!=='function'||typeof host.call!=='function')return;
 const MAX_MENU_MEANINGS=4;
 let revision=0,pending=null,running=false,queue=Promise.resolve(),latestPayload={};
 const compact=(value,max)=>{
  const text=String(value||'').replace(/\\s+/g,' ').trim();
  return text.length<=max?text:text.slice(0,Math.max(1,max-1)).replace(/[\\s,;:.—-]+$/,'')+'…';
 };
 function childTitle(item){
  const selected=String(item.selectedWord||'').trim();
  const spelling=String(item.entry?.word||'').trim();
  const head=selected&&spelling&&root.HebrewLookup.normalize(selected)!==root.HebrewLookup.normalize(spelling)
   ?selected+' · '+spelling:(spelling||selected);
  const label=(item.recommended?'★ מומלץ · ':'')+(head?head+' — ':'')+compact(item.text,44);
  return label.length<=100?label:label.slice(0,99).trimEnd()+'…';
 }
 function removeLegacyVotes(){
  return Promise.all([
   host.call('reader.removeContextMenuItem',{id:'aramaic-hebrew-community-votes'}).catch(()=>{}),
   ...[0,1,2].map(i=>host.call('reader.removeContextMenuItem',{id:'aramaic-hebrew-community-vote-'+i}).catch(()=>{}))
  ]);
 }
 function registerFallback(payload,expected){
  const word=root.HebrewLookup.selectionText(payload||'');
  const task=async()=>{
   if(expected!==revision)return;
   if(!word)return host.call('reader.removeContextMenuItem',{id:'aramaic-hebrew-lookup'}).catch(()=>{});
   return host.call('reader.addContextMenuItem',{
    id:'aramaic-hebrew-lookup',type:'submenu',title:'ארמית לעברית',
    icon:'book_24_regular',contexts:['reader-selection','reader-page-shape-selection'],
    children:[{id:'aramaic-hebrew-full',title:'פתיחת המילון המלא',openPlugin:true,param:{dictionaryWord:word,showAll:true}}]
   }).catch(()=>{});
  };
  const next=queue.then(task,task);queue=next.catch(()=>{});return next;
 }
 async function build(job){
  const payload=job.payload||{},eventText=root.HebrewLookup.selectionText(payload);
  if(!eventText||eventText.length>100||!root.HebrewLookup.valid(eventText)){
   await host.call('reader.removeContextMenuItem',{id:'aramaic-hebrew-lookup'}).catch(()=>{});return;
  }
  await removeLegacyVotes();
  let selection=payload,text=eventText;
  try{
   const current=await host.call('reader.getSelection');
   const currentText=root.HebrewLookup.selectionText(current?.data);
   if(job.revision!==revision)return;
   if(current?.success&&currentText&&root.HebrewLookup.normalize(currentText)===root.HebrewLookup.normalize(eventText)){
    selection=current.data||selection;
    if(!/[\\u0591-\\u05c7]/.test(text)&&/[\\u0591-\\u05c7]/.test(currentText))text=currentText;
   }
  }catch{}
  if(job.revision!==revision)return;
  const context=await root.DictionaryQuick.captureReaderContext(selection);
  const items=await root.DictionaryQuick.meanings(text);
  if(job.revision!==revision)return;
  const available=items.filter(item=>item.text&&item.entry&&typeof item.entry.rid==='string');
  if(!available.length){await host.call('reader.removeContextMenuItem',{id:'aramaic-hebrew-lookup'}).catch(()=>{});return;}
  const hasMore=available.length>MAX_MENU_MEANINGS;
  const choices=available.slice(0,hasMore?MAX_MENU_MEANINGS-1:MAX_MENU_MEANINGS);
  const variants=[...new Set([root.HebrewLookup.selectionText(selection),eventText,text,root.HebrewLookup.normalize(text)])].filter(value=>value&&value.length<=100);
  const title='ארמית לעברית — '+compact(text,72);
  const menuArgs={
   id:'aramaic-hebrew-lookup',type:'submenu',title:title.length>100?title.slice(0,99).trimEnd()+'…':title,
   icon:'book_24_regular',contexts:['reader-selection','reader-page-shape-selection'],
   showWhen:{selectionContainsAny:variants},
   children:choices.map((item,i)=>({
    id:'aramaic-hebrew-meaning-'+i,title:childTitle(item),openPlugin:true,
    param:{dictionaryWord:text,meaningText:item.text}
   }))
  };
  if(hasMore)menuArgs.children.push({id:'aramaic-hebrew-more',title:'פתיחת המילון המלא למשמעויות נוספות',openPlugin:true,param:{dictionaryWord:text,showAll:true}});
  await host.call('reader.addContextMenuItem',menuArgs);
  if(job.revision!==revision)return;
  await removeLegacyVotes();
  try{
   await root.DictionaryQuick.applyOfflineRecommendation(text,available,context,undefined,undefined,()=>job.revision===revision);
   if(job.revision!==revision)return;
   if(available.some(item=>item.translationMatch===true)){
    menuArgs.children=available.slice(0,hasMore?MAX_MENU_MEANINGS-1:MAX_MENU_MEANINGS).map((item,i)=>({
     id:'aramaic-hebrew-meaning-'+i,title:childTitle(item),openPlugin:true,
     param:{dictionaryWord:text,meaningText:item.text}
    }));
    if(hasMore)menuArgs.children.push({id:'aramaic-hebrew-more',title:'פתיחת המילון המלא למשמעויות נוספות',openPlugin:true,param:{dictionaryWord:text,showAll:true}});
    await host.call('reader.addContextMenuItem',menuArgs);
   }
  }catch(error){console.warn('Offline Hebrew recommendation refresh skipped',error);}
 }
 async function update(){
  if(running)return;running=true;
  try{
   while(pending){
    const job=pending;pending=null;
    if(job.revision!==revision)continue;
    await build(job);
   }
  }finally{running=false;if(pending)update().catch(()=>console.warn('Hebrew dictionary menu unavailable'));}
 }
 function offer(payload){
  latestPayload=payload||{};const current=++revision;
  pending={payload:latestPayload,revision:current};
  registerFallback(latestPayload,current).then(()=>update()).catch(()=>console.warn('Hebrew dictionary menu unavailable'));
 }
 async function refreshPreparedSelection(){
  try{
   const response=await host.call('reader.getSelection');
   if(!response?.success||!response.data||!root.HebrewLookup.selectionText(response.data))return false;
   offer(response.data);return true;
  }catch{return false;}
 }
 root.HebrewRefreshMenu=refreshPreparedSelection;
 host.on('reader.selection_changed',offer);
 host.on('plugin.boot',async()=>{
  const before=revision;
  await removeLegacyVotes();
  try{const response=await host.call('reader.getSelection');if(before===revision&&response?.success)offer(response.data||{});}catch{}
 });
})(typeof window==='undefined'?globalThis:window);
