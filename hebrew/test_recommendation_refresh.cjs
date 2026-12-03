'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');

(async()=>{
 const events=new Map(),timers=new Map(),calls=[],menus=[];
 let nextTimer=0,prepared=false;
 const selection={selectedText:'נפקא מינה',currentRef:'ברכות, דף ב עמוד א:1',currentBook:'ברכות',currentBookId:'berakhot',sourceRange:{ref:'ברכות, דף ב עמוד א:1'}};
 const current={currentRef:selection.currentRef,currentBook:'ברכות',currentBookId:'berakhot'};
 const host={
  on(name,fn){if(!events.has(name))events.set(name,[]);events.get(name).push(fn);},
  async call(method,args){
   calls.push({method,args});
   if(method==='reader.getCurrentRef')return {success:true,data:{...current}};
   if(method==='reader.getSelection')return {success:true,data:{...selection,sourceRange:{...selection.sourceRange}}};
   if(method==='reader.addContextMenuItem'){menus.push(args);return {success:true};}
   if(method==='reader.removeContextMenuItem')return {success:true};
   if(method==='ui.showMessage')throw Error('The native Hebrew submenu must not send popup notifications');
   return {success:true};
  }
 };
 const root={Otzaria:host,console,setTimeout(fn,delay){const id=++nextTimer;timers.set(id,{fn,delay});return id;},clearTimeout(id){timers.delete(id);}};
 root.window=root;
 root.HebrewLookup={
  selectionText:p=>p?.selection?.selectedText||p?.selectedText||'',
  valid:word=>/[א-ת]/.test(String(word||'')),
  normalize:word=>String(word||'').replace(/\s+/g,' ').trim()
 };
 root.DictionaryQuick={
  captureReaderContext:async p=>p,
  meanings:async()=>[
   {text:'היוצא לנו מזה למעשה',hebrewMeaning:'היוצא לנו מזה למעשה',entry:{rid:'KRU00001'}},
   {text:'הבדל',hebrewMeaning:'הבדל',entry:{rid:'KRU00002'}}
  ],
  async applyOfflineRecommendation(word,items,context,serial,epoch,isCurrent){
   if(!prepared||!isCurrent())return false;
   items[0].recommended=true;items[0].translationMatch=true;items[0].translationMatchType='exact';
   return true;
  }
 };
 root.SefariaOfflineTranslation={
  parseReference:()=>({book:'ברכות',daf:2,side:'a'}),
  async prepareDaf(snapshot,isCurrent){if(!isCurrent())return {ready:false};prepared=true;return {ready:true};}
 };
 root.SefariaEvidence={};
 vm.createContext({window:root,globalThis:root,Otzaria:host,console,Map,Set,Promise});
 const context=vm.createContext({window:root,globalThis:root,Otzaria:host,console,Map,Set,Promise});
 for(const file of ['availability.js','translation-prefetch.js'])vm.runInContext(fs.readFileSync(__dirname+'/plugin/'+file,'utf8'),context);
 const emit=async(name,payload)=>{for(const fn of events.get(name)||[])await fn(payload);};
 const waitFor=async(predicate,label)=>{for(let i=0;i<100;i++){const value=predicate();if(value)return value;await new Promise(resolve=>setImmediate(resolve));}throw Error('Timed out: '+label);};
 await emit('reader.selection_changed',selection);
 const first=await waitFor(()=>menus.find(x=>x.id==='aramaic-hebrew-lookup'&&x.children?.some(c=>c.param?.dictionaryWord==='נפקא מינה')),'initial native menu');
 assert.equal(first.type,'submenu');
 assert(first.children.some(c=>c.title.includes('היוצא לנו מזה למעשה')));
 assert(!first.children.some(c=>c.title.includes('★ מומלץ')),'immediate choices must not be marked recommended');
 assert.equal(calls.filter(c=>c.method==='ui.showMessage').length,0,'right-click must not create the old popup');

 await emit('plugin.boot',{app:{runMode:'background'}});
 assert.equal(timers.size,1,'background should schedule the two-second daf preparation');
 const [timerId,timer]=[...timers.entries()][0];
 assert.equal(timer.delay,2000);
 timers.delete(timerId);
 await timer.fn();
 assert.equal(prepared,true);
 const refreshed=await waitFor(()=>menus.filter(x=>x.id==='aramaic-hebrew-lookup'&&x.children?.some(c=>c.title.includes('★ מומלץ'))).at(-1),'recommended native menu refresh');
 assert(refreshed.children[0].title.startsWith('★ מומלץ'));
 assert.equal(refreshed.children[0].param.meaningText,'היוצא לנו מזה למעשה');
 assert.equal(calls.filter(c=>c.method==='ui.showMessage').length,0);
 console.log('PASS: Hebrew native hover submenu, immediate meanings, delayed evidence-backed star refresh, and no popup.');
})().catch(error=>{console.error(error);process.exit(1);});
