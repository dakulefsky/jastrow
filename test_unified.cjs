const assert=require('node:assert/strict'),S=require('./plugin/search.js'),U=require('./plugin/unified-view.js'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{}};vm.createContext(c);for(const n of ['index','attested-forms','ranking','krupnik-index','phrases'])vm.runInContext(fs.readFileSync(__dirname+'/plugin/data/'+n+'.js','utf8'),c);
const index=c.window.JASTROW_INDEX;
assert.equal(U.reviewedSourceGlossPairCount,1501,'every reviewed source gloss pair must be loaded; malformed adjacent array entries must not be silently dropped');

const dataDir=__dirname+'/plugin/data';
c.window.JASTROW_CHUNKS={};
for(const file of fs.readdirSync(dataDir).filter(n=>/^(?:chunk-\d+|krupnik-\d+)\.js$/.test(n)).sort()){
 vm.runInContext(fs.readFileSync(dataDir+'/'+file,'utf8'),c);
}
const sourceEntries=Object.values(c.window.JASTROW_CHUNKS).flatMap(chunk=>Object.values(chunk));
const sourceByRef=new Map(sourceEntries.filter(entry=>entry.r).map(entry=>[entry.r,entry]));
const krupnikSelfConduct=U.krupnikMeanings(sourceByRef.get('KRU12418')).find(item=>item.text==='to conduct o. s.');
assert.equal(krupnikSelfConduct?.label,'התפ׳','Krupnik self-conduct gloss must inherit the original Hitpael source marker');
assert.equal(krupnikSelfConduct?.sourceLabelResolved,true,'the self-conduct gloss must be located in the original Krupnik text');
const krupnikBaseSelfConduct=U.krupnikMeanings(sourceByRef.get('KRU12418')).find(item=>item.text==='to apply, to be wont to');
assert.equal(krupnikBaseSelfConduct?.label,'','the inferred base form must not leak into the reader-facing grammatical label');
assert.equal(krupnikBaseSelfConduct?.sourceForm,'base','an unmarked base-form section must be distinguished internally from later marked subentries');
assert.equal(U.needsKrupnikFormReview('',krupnikBaseSelfConduct?.label,krupnikBaseSelfConduct?.sourceLabelResolved,krupnikBaseSelfConduct?.sourceForm),false,'an unmarked base form may still match an unlabelled Jastrow base form');
assert.equal(U.needsKrupnikFormReview('Hif.','',true,krupnikBaseSelfConduct?.sourceForm),true,'a marked Hifil sense must not match the known base-form section');
assert.equal(U.compatibleGrammaticalForms('Hithpa. מִתְנַהֵג',krupnikSelfConduct?.label),true,'Hithpael English and Hebrew markers must normalize to the same stem');
assert.equal(U.needsKrupnikFormReview('Hithpa. מִתְנַהֵג',krupnikSelfConduct?.label,krupnikSelfConduct?.sourceLabelResolved,krupnikSelfConduct?.sourceForm),false,'matching explicit Hithpael labels must not be sent back for review');
const krupnikHalak=sourceByRef.get('KRU07227');
const enrichedHalak=U.krupnikMeanings(krupnikHalak);
assert.equal(enrichedHalak.find(item=>item.text==='to make distinction')?.label,'','the unmarked Krupnik base section must not change the displayed source label');
assert.equal(enrichedHalak.find(item=>item.text==='to make distinction')?.sourceForm,'base','the unmarked Krupnik base section must be identified internally when other binyanim occur in the same entry');
assert.equal(enrichedHalak.find(item=>item.text==='to be smooth')?.label,'הפ׳','Krupnik source morphology must be recovered for the Hifil subentry');
assert.equal(enrichedHalak.find(item=>item.text==='to be smooth')?.sourceLabelResolved,true,'a located gloss must have a resolved source position');
assert.equal(U.sameGrammaticalForm('', 'הפ׳'),false,'an unknown source form must not be treated as an exact match to an explicit Hifil form');
const krupnikGrind=U.krupnikMeanings(sourceByRef.get('KRU07878')).find(item=>item.text==='to cause to grind');
assert.equal(krupnikGrind?.label,'הפ׳','Krupnik Hifil grind gloss must retain its original Hifil marker');
assert.equal(krupnikGrind?.sourceForm,'hifil','Krupnik Hifil grind gloss must normalize to the Hifil stem');
assert.equal(krupnikGrind?.sourceLabelResolved,true,'Krupnik Hifil grind gloss must be located in the source text');
assert.equal(U.needsKrupnikFormReview('Hif. הִטְחִין',krupnikGrind?.label,krupnikGrind?.sourceLabelResolved,krupnikGrind?.sourceForm),false,'matching explicit Hifil source forms must remain eligible');
const halakJastrow=sourceByRef.get('H01112');
const halakMerge=U.merge([
 {id:1,entry:halakJastrow,meanings:[{text:'to be smooth, to be viscous',label:''}]},
 {id:2,entry:krupnikHalak,meanings:krupnikHalak.glosses}
],'חָלַק');
assert.equal(halakMerge.some(group=>group.sources.some(source=>source.entry.r==='H01112')&&group.sources.some(source=>source.entry.r==='KRU07227')),false,'a Jastrow base-form gloss must not auto-merge with a Krupnik Hifil gloss that happens to share the English words');
const baseHalakMerge=U.merge([
 {id:1,entry:{h:'חָלַק',r:'J-BASE-TEST',source:'jastrow'},meanings:[{text:'to make distinction',label:''}]},
 {id:2,entry:krupnikHalak,meanings:krupnikHalak.glosses}
],'חָלַק');
assert.equal(baseHalakMerge.some(group=>group.sources.some(source=>source.entry.r==='J-BASE-TEST')&&group.sources.some(source=>source.entry.r==='KRU07227')),true,'matching unlabelled base-form glosses should still consolidate');
const duplicateJastrowSenseBlocked=U.merge([
 {id:301,entry:{h:'אָמַר',r:'J-DUP-SENSE',source:'jastrow'},meanings:[
  {text:'to say',label:'',senseIndex:0},
  {text:'to say',label:'',senseIndex:1}
 ]},
 {id:302,entry:{h:'אָמַר',r:'K-DUP-SENSE',source:'krupnik',html:'<p>to say</p>',glosses:[{text:'to say',label:''}]},meanings:[{text:'to say',label:''}]}
],'אָמַר');
assert.equal(duplicateJastrowSenseBlocked.some(group=>group.sources.some(source=>source.entry.r==='J-DUP-SENSE')&&group.sources.some(source=>source.entry.r==='K-DUP-SENSE')),false,'an identical gloss repeated in two distinct Jastrow source senses must not auto-merge with one Krupnik sense');
const sameJastrowSenseFragments=U.merge([
 {id:303,entry:{h:'בַּרְשָׁן',r:'J-SAME-SENSE',source:'jastrow'},meanings:[
  {text:'naked',label:'',senseIndex:0},
  {text:'in ecstacy',label:'',senseIndex:0}
 ]},
 {id:304,entry:{h:'בַּרְשָׁן',r:'K-SAME-SENSE',source:'krupnik',html:'<p>naked, in ecstacy</p>',glosses:[{text:'naked, in ecstacy',label:''}]},meanings:[{text:'naked, in ecstacy',label:''}]}
],'ברשן');
assert.equal(sameJastrowSenseFragments.length,1,'separate reader phrase fragments from the same original Jastrow sense should still consolidate together');
assert.equal(sameJastrowSenseFragments[0].sources.length,3,'the source-sense grouping must retain both reader phrase fragments and the Krupnik record');
assert.equal(sameJastrowSenseFragments[0].sources.filter(source=>source.entry.source==='krupnik').length,1,'the grouped source-sense result must retain the Krupnik record once');


assert(U.reviewedSourceAlternativePairs.has('B01347|KRU02710::ripening | ripening'),'the ripening alternative must be source-reviewed');
assert(U.reviewedSourceAlternativePairs.has('B01347|KRU02710::cooking | cooking'),'the cooking alternative must be source-reviewed');
const ripeningCooking=U.merge([
 {id:9101,entry:sourceByRef.get('B01347'),meanings:[{text:'ripening, cooking',label:''}]},
 {id:9102,entry:sourceByRef.get('KRU02710'),meanings:[{text:'ripening',label:'1'},{text:'cooking',label:'2'}]}
],'בישול');
assert.equal(ripeningCooking.length,2,'ripening and cooking must remain two distinct numbered senses');
assert.deepEqual(ripeningCooking.map(group=>group.text).sort(),['cooking','ripening']);
assert(ripeningCooking.every(group=>group.sources.length===2),'each distinct sense must retain both dictionary sources');
assert(U.reviewedSourceAlternativePairs.has('C00255|KRU03695::bulge | to bulge'),'the wall-bulge alternative must be source-reviewed');
assert(U.reviewedSourceAlternativePairs.has('C00255|KRU03695::to hang over | to hang over'),'the wall-overhang alternative must be source-reviewed');

const phaseOneSourceReviewedAlternatives=[
 ["KRU06819","H00428","to form a partition","form a partition"],
 ["KRU16136","Q02065","plain sense","plain sense"],
 ["KRU16448","R00434","a bird of prey","a bird of prey"],
 ["KRU16687","S00088","perfunctory act","perfunctory act"],
 ["KRU16715","S00139","early period","early period"],
 ["KRU16728","S00168","to cut out","cut out"],
 ["KRU16878","S00443","dear wife","dear wife"],
 ["KRU17087","S00830","to bring charges","bring charges"],
 ["KRU17220","S01080","Roman emperor","Roman emperor"],
 ["KRU17601","S01786","definite scope","definite scope"],
 ["KRU17734","S02050","Biblical scholar","Biblical scholar"],
 ["KRU17745","S02075","early morning","early morning"],
 ["KRU17775","S02143","to get up early","to get up early"],
 ["KRU17828","S02252","old age","old age"],
 ["KRU17911","T00106","a musical instrument","a musical instrument"],
 ["KRU18005","T00298","young man","young man"],
 ["KRU18045","T00373","mercantile journeys","mercantile journeys"],
 ["KRU19304","U01638","hollow of the hand","hollow of the hand"],
 ["KRU19304","U01638","hollow of the sole","hollow of the sole"],
 ["KRU19483","U02025","shepherd's pipe","shepherd’s pipe"],
 ["KRU19540","U02140","to flow gently","flow gently"],
 ["KRU19584","V00088","to make profit","to make profit"],


 ["KRU20025","V00865","broken ground","broken ground"],
 ["KRU05627","E00081","shutting up","shutting up"],
 ["KRU06544","G00650","to put up","to put up"],
 ["KRU07294","H01218","to pile up","to pile up"],
 ["KRU08224","I00714","to lock up","lock up"],
 ["KRU11405","M01414","storing up","storing up"],
 ["KRU12597","N00570","giving up","giving up"],
 ["KRU13958","O01516","to wrap up","to wrap up"],
 ["KRU14042","O01686","closing up","closing up"],
 ["KRU14568","P00794","going up","going up"],
 ["KRU14731","P01121","closing up","closing up"],
 ["KRU15225","Q00482","to stir up","stir up"],
 ["KRU15640","Q01174","at all events","at all events"],
 ["KRU17228","S01097","folding up","folding up"],
 ["KRU19370","U01772","to go down","go down"],
 ["KRU11905","M02355","to stretch oneself","to stretch one’s self"],
 ["KRU14321","P00450","wrapping oneself up","wrapping one’s self up"],
 ["KRU15410","Q00774","uncovering oneself","uncovering one’s self"]
];
const normalizeReviewedAlternative=value=>String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');
for(const [kr,jr,kg,jg] of phaseOneSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-one source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-one Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-one Jastrow source record must exist: '+jr);
}
assert.equal(phaseOneSourceReviewedAlternatives.length,40,'the phase-one pass must cover all 42 reviewed alternative links');
assert(!U.reviewedSourceAlternativePairs.has('H00429|KRU06819::to form a partition | to form a partition'),'the partition mapping must not attach to the wrong Jastrow numbered entry');

const wallOverhang=U.merge([
 {id:9103,entry:sourceByRef.get('C00255'),meanings:[{text:'to swell, bulge; to hang over',label:''}]},
 {id:9104,entry:sourceByRef.get('KRU03695'),meanings:[{text:'to bulge, to hang over',label:''}]}
],'גָּהָה');
assert.equal(wallOverhang.length,1,'the two descriptions of the same overhanging wall must consolidate as one sense');
assert.equal(wallOverhang[0].sources.length,2,'the wall-overhang sense must retain both dictionary sources');
const suspendedJudgment=U.merge([
 {id:9201,entry:sourceByRef.get('V00586'),meanings:[{text:'to hold in suspense, leave undecided, leave in doubt; to be suspended',label:'—2)'}]},
 {id:9202,entry:sourceByRef.get('KRU19860'),meanings:[{text:'to hold in suspense, to leave in doubt',label:'2'}]}
],'תלי');
assert.equal(suspendedJudgment.length,1,'the complete suspended-judgment source gloss must consolidate as one sense');
assert.equal(suspendedJudgment[0].sources.length,2,'the suspended-judgment sense must retain both dictionary sources');

const cleanGloss=value=>String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');
const displayCorrectionSource=fs.readFileSync(__dirname+'/plugin/unified-view.js','utf8').match(/const displayCorrections=new Map\(\[([\s\S]*?)\]\);/);
assert(displayCorrectionSource,'display corrections must remain inspectable for normalization checks');
for(const match of displayCorrectionSource[1].matchAll(/^\s*\[(['"])(.*?)\1,/gm)){
 const key=match[2].split('::')[1]||'';
 assert.equal(key,cleanGloss(key),'display-correction keys must already use runtime normalization: '+match[2]);
}
const decodeHtml=value=>value.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));
for(const pair of U.reviewedSourceGlossPairs){
 const [refs,glossText]=pair.split('::'),[firstRef,secondRef]=refs.split('|'),glosses=glossText.split(' | ');
 assert.equal(glosses.length,2,'each reviewed mapping must contain exactly two glosses: '+pair);
 const krupnikRef=[firstRef,secondRef].find(id=>id.startsWith('KRU'));
 const jastrowRef=[firstRef,secondRef].find(id=>!id.startsWith('KRU'));
 const krupnik=sourceByRef.get(krupnikRef),jastrow=sourceByRef.get(jastrowRef);
 assert(krupnik?.source==='krupnik','reviewed Krupnik source record must exist: '+krupnikRef);
 assert(jastrow?.html,'reviewed Jastrow source record must exist: '+jastrowRef);
 const krupnikHeadwords=[krupnik.h,...(krupnik.alt||[])].map(S.normalize).filter(Boolean);
 const jastrowHeadwords=[jastrow.h,...(jastrow.alt||[])].map(S.normalize).filter(Boolean);
 assert(krupnikHeadwords.some(headword=>jastrowHeadwords.includes(headword)),'reviewed source records must share an attested consonantal headword or alias: '+krupnikRef+' / '+jastrowRef);
 const krupnikGloss=glosses.find(gloss=>(krupnik.glosses||[]).some(item=>cleanGloss(item.text)===gloss));
 assert(krupnikGloss,'Krupnik gloss must match source wording for '+krupnikRef+': '+glosses.join(' / '));
 const italicGlosses=[...jastrow.html.matchAll(/<i\b[^>]*>([\s\S]*?)<\/i>/gi)].map(match=>cleanGloss(decodeHtml(match[1].replace(/<[^>]*>/g,' '))));
 const jastrowGloss=glosses.find(gloss=>italicGlosses.includes(gloss));
 assert(jastrowGloss,'Jastrow gloss must occur in an explicit italic source phrase for '+jastrowRef+': '+glosses.join(' / '));
}
assert.deepEqual(S.lookup(index,'אַרְעָא').ids.slice(0,2),[33935,3221]);
assert.deepEqual(S.lookup(index,'אִרְעָא').ids.slice(0,2),[33936,3220]);
assert.equal(S.vowelRank({h:'אֲרַע²',alt:['אַרְעָא']},'אַרְעָא'),0);
assert.equal(S.vowelRank({h:'אִרְעָא'},'אַרְעָא'),2);
assert.equal(S.vowelRank({h:'ארעא'},'אַרְעָא'),1);
assert.equal(S.vowelRank({h:'אַרְעָא'},'אַרעא'),0); // Partial supplied pointing.
assert.equal(U.compatible('בּוּר I','בּוּר²','בור'),false,'explicitly different numbered homonyms must not consolidate');
assert.equal(U.compatible('בּוּר I','בּוּר','בור'),true,'an unnumbered source counterpart may still be reviewed');
assert.equal(U.compatible('גֵּו ²','גַּו','גו'),true,'a single numbered source may match an unnumbered counterpart');

assert.equal(S.vowelRank({h:'אַרְעָא'},'אַרְעָ֑א'),0); // Cantillation is not a vowel.
assert.equal(S.displayHeadword({h:'אִרְעָא',alt:['אַרְעָא']},'אַרְעָא'),'אַרְעָא');
const records=[{id:1,entry:{h:'אֲרַע²',alt:['אַרְעָא'],source:'krupnik'},meanings:[{text:'land, ground',label:''}]},{id:2,entry:{h:'אַרְעָא',alt:[]},meanings:[{text:'land, earth, ground, field',label:''}]},{id:3,entry:{h:'אִרְעָא',alt:[]},meanings:[{text:'accident, occurrence',label:''}]}];
const merged=U.merge(records,'אַרְעָא');assert.equal(merged.length,2);assert.equal(merged[0].sources.length,2);assert.equal(merged[0].text,'land, ground, earth, field');assert.equal(merged[0].rank,0);assert.equal(merged[1].rank,2);
assert.equal(U.merge([{id:1,entry:{h:'אָמַר'},meanings:[{text:'to say',label:'Af.'}]},{id:2,entry:{h:'אָמַר'},meanings:[{text:'to say',label:'Pa.'}]}],'אמר').length,2);
assert.equal(U.merge([{id:1,entry:{h:'אָמַר'},meanings:[{text:'charge, fee',label:''}]},{id:2,entry:{h:'אָמַר'},meanings:[{text:'charge, accusation',label:''}]}],'אמר').length,2);
assert.equal(U.merge([{id:1,entry:{h:'אַרְעָא'},meanings:[{text:'land',label:'1'}]},{id:2,entry:{h:'אַרְעָא'},meanings:[{text:'land.',label:'2)'}]}],'ארעא').length,1);

// Curated synonyms are recognized inside multi-alternative glosses too.
const partSynonym=U.merge([
 {id:201,entry:{h:'קם',r:'KRU-SYN-1',source:'krupnik'},meanings:[{text:'to happen',label:''}]},
 {id:202,entry:{h:'קם',r:'SYN-1',source:'jastrow'},meanings:[{text:'to occur, to take place',label:''}]}
],'קם');
assert.equal(partSynonym.length,1,'a curated synonym inside a comma-separated gloss should consolidate');
assert.equal(partSynonym[0].sources.length,2,'part-level synonym consolidation must preserve both sources');
assert.equal(partSynonym[0].text,'to happen, to occur, to take place','the consolidated display should preserve all reviewed synonym alternatives from both dictionaries');

const mixedSynonymAndDistinctSense=U.merge([
 {id:207,entry:{h:'קם'},meanings:[{text:'to happen',label:''}]},
 {id:208,entry:{h:'קם'},meanings:[{text:'to occur, charge',label:''}]}
],'קם');
assert.equal(mixedSynonymAndDistinctSense.length,2,'a shared curated synonym must not merge a gloss that also contains a distinct sense');
assert.equal(U.sharesReviewedSynonym('to happen','to occur, to take place'),true);
assert.equal(U.sharesReviewedSynonym('to happen','to occur, charge'),false);
const sourceAttestedSynonyms=[
 ['sometimes','at times'],['from time to time','occasionally'],
 ['happen','occur'],['to happen','to take place'],
 ['heap','pile'],['pile','mound'],['present','gift'],['sediment','dregs'],
 ['to frighten','to scare'],['to dwell','to reside'],['edge','rim'],
 ['capital','metropolis'],['gathering','assembly'],['deity','divinity'],
 ['strength','force'],['to glue','to paste'],['glue','paste'],
 ['to grow better','to improve'],['to set on fire','to burn'],
 ['to tremble','to shake'],['indulgence','clemency'],['caterer','purveyor'],
 ['to be disqualified','to be made unfit'],['to be made unfit','to be declared unfit'],
 ['to apportion','to assign'],['to recite a Bible verse','to recite a verse'],
 ['to bubble','to boil']
];
for(const [a,b] of sourceAttestedSynonyms)assert.equal(U.sharesReviewedSynonym(a,b),true,'reviewed synonym group should consolidate: '+a+' / '+b);
assert.equal(U.sharesReviewedSynonym('to frighten','to scare, to threaten'),false,'an unrelated extra sense must prevent synonym-group consolidation');
assert.equal(U.sharesReviewedSynonym('heap','pile, accusation'),false,'a synonym must not absorb an unrelated alternative');
assert.equal(U.sharesReviewedSynonym('to frighten','to frighten, scare'),true,'coordinated infinitives may omit the repeated "to"');
assert.equal(U.sharesReviewedSynonym('to dwell','to dwell, reside'),true,'the omitted infinitive marker should be restored for matching');
assert.equal(U.sharesReviewedSynonym('to set on fire','to set on fire, burn'),true,'a coordinated bare verb should match its infinitive synonym');
assert.equal(U.sharesReviewedSynonym('burn','to burn'),false,'noun and infinitive readings must not be conflated');
assert.equal(U.alternativeMatchKey('to veil one’s self','to veil one’s self').key,U.alternativeMatchKey('to veil oneself','to veil oneself').key,'orthographic reflexive variants should normalize to the same phrase');
const passiveCoordinated=U.alternativeMatchKey('be saturated','to be moist, be saturated, drip');
const passiveFull=U.alternativeMatchKey('to be saturated','to be saturated');
assert.equal(passiveCoordinated.key,passiveFull.key,'a repeated passive marker may be omitted from later alternatives without duplicating "be"');
assert.equal(passiveCoordinated.voice,'passive','coordinated passive alternatives must retain passive voice');

const passiveAlternativeMerge=U.merge([
 {id:415,entry:{h:'רוּי',r:'T00358'},meanings:[{text:'to be moist, be saturated, drip',label:'',section:'verb'}]},
 {id:416,entry:{h:'רוּי',r:'KRU18022',source:'krupnik'},meanings:[{text:'to be saturated',label:''}]}
],'רוי');
assert.equal(passiveAlternativeMerge.length,1,'a repeated passive marker omitted from a later alternative should consolidate the same passive sense');
assert.equal(passiveAlternativeMerge[0].sources.length,2,'passive alternative consolidation must retain both source records');




// Alternative-level review: match the shared phrase while retaining
// comma-listed synonyms in the same sense and Jastrow's semicolon-separated
// second sense separately.

const coordinatedAlternativeMatch=U.merge([
 {id:401,entry:{h:'חוּץ I',r:'H00428'},meanings:[{text:'to wedge in, form a partition; to intervene',label:'',section:'verb'}]},
 {id:402,entry:{h:'חוּץ I',r:'KRU-COORD',source:'krupnik'},meanings:[{text:'to form a partition',label:''}]}
],'חוץ');
assert.equal(coordinatedAlternativeMatch.length,2,'an omitted repeated infinitive marker should allow the matching alternative to consolidate while the extra semicolon sense remains separate');
const coordinatedPartition=coordinatedAlternativeMatch.find(group=>group.sources.some(source=>source.entry.r==='KRU-COORD'));
assert(coordinatedPartition,'the shared partition meaning should be identified');
assert.equal(coordinatedPartition.sources.length,2,'the coordinated alternative match must preserve both dictionary sources');
const separateIntervention=coordinatedAlternativeMatch.find(group=>group.text==='to intervene');
assert(separateIntervention&&separateIntervention.sources.length===1,'the unrelated second Jastrow sense must remain separate');

const activePassiveMismatch=U.merge([
 {id:403,entry:{h:'בדיקה',r:'J-ACT'},meanings:[{text:'to crush',label:'',section:'verb'}]},
 {id:404,entry:{h:'בדיקה',r:'KRU-ACT',source:'krupnik'},meanings:[{text:'to be crushed',label:''}]}
],'בדיקה');
assert.equal(activePassiveMismatch.length,2,'active and passive verbs must never consolidate through alternative normalization');
const nounVerbMismatch=U.merge([
 {id:405,entry:{h:'בדיקה',r:'J-NOUN'},meanings:[{text:'march, procession',label:'',section:'noun'}]},
 {id:406,entry:{h:'בדיקה',r:'KRU-VERB',source:'krupnik'},meanings:[{text:'to march',label:''}]}
],'בדיקה');
assert.equal(nounVerbMismatch.length,2,'a noun and an infinitive must not match merely because the leading "to" is normalized');



const phaseTwoSourceReviewedAlternatives=[["KRU01692","A02598","face","face"],["KRU01853","A02846","tuber","tuber"],["KRU02245","B00016","owl","owl"],["KRU02245","B00016","mole","mole"],["KRU02296","B00105","liar","liar"],["KRU02416","B00321","pitcher.","pitcher"],["KRU02505","B00488","pot-ladle","pot-ladle"],["KRU02672","B00693","examination","examination"],["KRU03186","B01100","compromise","to compromise"],["KRU03393","B01337","pureness","pureness"],["KRU03684","C00245","to fence in","to fence in"],["KRU03752","C00303","wall","wall"],["KRU03813","C00381","head","head"],["KRU03891","C00461","vine","vine"],["KRU03962","C00545","piece","piece"],["KRU04087","C00681","shearing","shearing"],["KRU04436","C01102","fallacy","fallacy"],["KRU04857","D00220","treading","treading"],["KRU04927","D00326","exactly","exactly"],["KRU04987","D00408","thrusting","thrusting"],["KRU05170","D00636","law","law","law-decision-sense","law-decision-sense"],["KRU05170","D00636","decision","decision","law-decision-sense","law-decision-sense"],["KRU05586","E00017","confirmation","confirmation"],["KRU05615","E00058","telling","telling","telling-evidence-sense","telling-evidence-sense"],["KRU05615","E00058","evidence","evidence","telling-evidence-sense","telling-evidence-sense"],["KRU06138","E00957","permission","permission"],["KRU06195","F00083","rose","rose"],["KRU06265","G00106","moon","moon"],["KRU06282","G00132","provision","provision"],["KRU06423","G00416","wreath","wreath","wreath-rim-sense","wreath-rim-sense"],["KRU06423","G00416","rim","rim","wreath-rim-sense","wreath-rim-sense"],["KRU06443","G00464","remembrance","remembrance"],["KRU06448","G00472","source","source"],["KRU06743","H00300","embroidery","embroidery"],["KRU06815","H00422","coating","coating"],["KRU06841","H00473","venomous","venomous"],["KRU06957","H00666","renovation","renovation"],["KRU07011","H00772","specification","specification"],["KRU07032","H00800","warming","warming"],["KRU07032","H00800","excitement","excitement"]];
for(const [kr,jr,kg,jg] of phaseTwoSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-two source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-two Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-two Jastrow source record must exist: '+jr);
}
assert.equal(phaseTwoSourceReviewedAlternatives.length,40,'the phase-two pass must contain 40 source-checked alternatives');

// These alternatives are multiple phrasings of one numbered source sense.
const phaseTwoLawDecision=U.merge([
 {id:93001,entry:sourceByRef.get('D00636'),meanings:[{text:'law, decision',label:'1)'}]},
 {id:93002,entry:sourceByRef.get('KRU05170'),meanings:[{text:'law, decision, court-session',label:'1'}]}
],'דין');
assert.equal(phaseTwoLawDecision.length,1,'law and decision must remain grouped as one numbered sense');
assert.equal(phaseTwoLawDecision[0].sources.length,2,'the law/decision sense must retain both dictionary sources');

const phaseTwoOwlMole=U.merge([
 {id:93003,entry:sourceByRef.get('B00016'),meanings:[{text:'owl',label:'1)'},{text:'mole',label:'—2)'}]},
 {id:93004,entry:sourceByRef.get('KRU02245'),meanings:[{text:'owl',label:'1'},{text:'mole',label:'2'}]}
],'באות');
assert.equal(phaseTwoOwlMole.length,2,'owl and mole must remain separate numbered meanings');
assert(phaseTwoOwlMole.every(group=>group.sources.length===2),'each owl/mole meaning must retain both source entries');


const phaseThreeSourceReviewedAlternatives=[["KRU09020","K00105","story-teller","story-teller"],["KRU09287","K00486","conquest","conquest"],["KRU09287","K00486","ascent","ascent"],["KRU09346","K00582","cloak","cloak"],["KRU09374","K00620","sale","sale"],["KRU09421","K00681","tongs","tongs"],["KRU09469","K00734","wreath","wreath","wreath-crown-sense","wreath-crown-sense"],["KRU09469","K00734","crown","crown","wreath-crown-sense","wreath-crown-sense"],["KRU09486","K00759","combine","to combine"],["KRU09565","K00857","synagogue","synagogue"],["KRU09585","K00881","to sweep","to sweep"],["KRU09802","K01186","to surround","to surround"],["KRU09877","K01310","shake","to shake"],["KRU10027","L00131","quaffing","quaffing"],["KRU10850","M00548","attachment","attachment"],["KRU10859","M00564","concealed","concealed"],["KRU10937","M00697","chair","chair"],["KRU11098","M00950","stroke","stroke"],["KRU11210","M01105","seated","seated"],["KRU11752","M02059","ford","ford"],["KRU11793","M02139","entrance","entrance"],["KRU11850","M02241","excrement","excrement"],["KRU11850","M02241","expense","expense"],["KRU11888","M02312","finding","finding"]];
for(const [kr,jr,kg,jg] of phaseThreeSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-three source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-three Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-three Jastrow source record must exist: '+jr);
}
assert.equal(phaseThreeSourceReviewedAlternatives.length,24,'the phase-three pass must contain 24 source-checked alternatives');

const phaseThreeWreathCrown=U.merge([
 {id:94001,entry:sourceByRef.get('K00734'),meanings:[{text:'wreath, crown',label:'1)'}]},
 {id:94002,entry:sourceByRef.get('KRU09469'),meanings:[{text:'wreath, crown',label:'1'}]}
],'כליל');
assert.equal(phaseThreeWreathCrown.length,1,'wreath and crown must stay grouped in the same numbered sense');
assert.equal(phaseThreeWreathCrown[0].sources.length,2,'the wreath/crown sense must retain both dictionary sources');

const phaseThreeConquestAscent=U.merge([
 {id:94003,entry:sourceByRef.get('K00486'),meanings:[{text:'conquest',label:'1)'},{text:'ascent',label:'—2)'}]},
 {id:94004,entry:sourceByRef.get('KRU09287'),meanings:[{text:'conquest',label:'1'},{text:'ascent',label:'2'}]}
],'כיבוש');
assert.equal(phaseThreeConquestAscent.length,2,'conquest and ascent must remain separate numbered senses');
assert(phaseThreeConquestAscent.every(group=>group.sources.length===2),'each conquest/ascent sense must retain both dictionary sources');


const phaseFourSourceReviewedAlternatives=[["KRU13581","O00841","castration","castration"],["KRU13581","O00841","irregularity","irregularity"],["KRU13725","O01091","proximity","proximity"],["KRU13847","O01313","absorb","to absorb"],["KRU13961","O01520","declining","declining"],["KRU14011","O01624","empty","empty"],["KRU14236","P00255","young","young"],["KRU14248","P00284","depth","depth"],["KRU14248","P00284","cunning","cunning"],["KRU14571","P00806","doing","doing"],["KRU14726","P01114","to oppress","to oppress"],["KRU14745","P01143","to trace","to trace"],["KRU14882","P01404","scales","scales"],["KRU14903","P01445","strap","strap"],["KRU14945","P01515","bar","bar","iron-bar-sense","iron-bar-sense"],["KRU14945","P01515","ball","ball","iron-bar-sense","iron-bar-sense"],["KRU14945","P01515","lantern","lantern"],["KRU14990","Q00047","defective","defective"],["KRU15629","Q00103","blow","blow"],["KRU15257","Q00523","pure","pure"],["KRU15471","Q00887","solution","solution"],["KRU15471","Q00887","cud","cud"],["KRU15473","Q00892","persuasion","persuasion"],["KRU15688","Q01244","dross","dross"],["KRU15689","Q01247","chips","chips"],["KRU15722","Q01312","part","part"],["KRU15722","Q01312","collection","collection"],["KRU15815","Q01488","a strap","strap"],["KRU15815","Q01488","bundle","bundle"],["KRU16003","Q01821","uncovering","uncovering"],["KRU16011","Q01839","parting","parting"],["KRU16085","Q01979","kernel","kernel"],["KRU16131","Q02054","flat","flat","flat-level-sense","flat-level-sense"],["KRU16131","Q02054","level","level","flat-level-sense","flat-level-sense"],["KRU16369","R00283","to clarify","to clarify"],["KRU16305","R00171","to call","to call","call-name-sense","call-name-sense"],["KRU16305","R00171","name","to name","call-name-sense","call-name-sense"]];
for(const [kr,jr,kg,jg] of phaseFourSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-four source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-four Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-four Jastrow source record must exist: '+jr);
}
assert.equal(phaseFourSourceReviewedAlternatives.length,37,'the phase-four pass must contain 37 source-checked alternatives');

const phaseFourIron=U.merge([
 {id:95001,entry:sourceByRef.get('P01515'),meanings:[{text:'bar, ball',label:'1)'},{text:'lantern',label:'2)'}]},
 {id:95002,entry:sourceByRef.get('KRU14945'),meanings:[{text:'bar, ball',label:'1'},{text:'lantern',label:'2'}]}
],'עששית');
assert.equal(phaseFourIron.length,2,'iron bar/ball and lantern must remain separate numbered senses');
assert(phaseFourIron.every(group=>group.sources.length===2),'each iron-object sense must retain both dictionary sources');

const phaseFourDepthCunning=U.merge([
 {id:95003,entry:sourceByRef.get('P00284'),meanings:[{text:'depth',label:'1)'},{text:'cunning',label:'—2)'}]},
 {id:95004,entry:sourceByRef.get('KRU14248'),meanings:[{text:'depth',label:'1'},{text:'cunning',label:'2'}]}
],'עומקא');
assert.equal(phaseFourDepthCunning.length,2,'depth and cunning must remain separate numbered senses');
assert(phaseFourDepthCunning.every(group=>group.sources.length===2),'each depth/cunning sense must retain both dictionary sources');

const phaseFourCallName=U.merge([
 {id:95005,entry:sourceByRef.get('R00171'),meanings:[{text:'to call, name',label:'3)'}]},
 {id:95006,entry:sourceByRef.get('KRU16305'),meanings:[{text:'to call, to name',label:'3'}]}
],'צווח');
assert.equal(phaseFourCallName.length,1,'call/name alternatives must group within the shared third numbered sense');
assert.equal(phaseFourCallName[0].sources.length,2,'the call/name sense must retain both dictionary sources');


const phaseFiveSourceReviewedAlternatives=[["KRU18108","T00542","reptile","reptile"],["KRU18108","T00542","emotion","emotion"],["KRU18133","T00586","plenty","plenty"],["KRU18160","T00620","distance","distance"],["KRU18330","T00977","strap","strap"],["KRU18867","U00105","staff","staff"],["KRU18508","U00138","resting","resting"],["KRU18552","U00222","to reel","to reel"],["KRU18552","U00222","to err","to err"],["KRU18561","U00234","flow","to flow"],["KRU18661","U00386","branch","branch"],["KRU18684","U00440","compromise","compromise"],["KRU18725","U00511","beauty","beauty"],["KRU18902","U00844","refuge","refuge"],["KRU18999","U01019","slanting","slanting"],["KRU19107","U01250","rivulet","rivulet"],["KRU19209","U01442","report","report"],["KRU19219","U01454","detach","to detach"],["KRU19259","U01553","ban","ban"],["KRU19318","U01667","idiot","idiot"],["KRU19353","U01735","to crush","to crush"],["KRU19560","V00047","fracture","fracture"],["KRU19560","V00047","misfortune","misfortune"],["KRU19572","V00072","fracture","fracture"],["KRU19577","V00076","refutation","refutation"],["KRU19660","V00246","addition","addition"],["KRU19766","V00428","twin-sister","twin-sister"],["KRU19781","V00456","wonder","wonder","wonder-sign-sense","wonder-sign-sense"],["KRU19781","V00456","sign","sign","wonder-sign-sense","wonder-sign-sense"],["KRU19869","V00589","hanging","hanging"],["KRU19909","V00669","integrity","integrity"],["KRU19910","V00671","tray","tray"]];
for(const [kr,jr,kg,jg] of phaseFiveSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-five source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-five Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-five Jastrow source record must exist: '+jr);
}
assert.equal(phaseFiveSourceReviewedAlternatives.length,32,'the phase-five pass must contain 32 source-checked alternatives');

const phaseFiveWonderSign=U.merge([
 {id:96001,entry:sourceByRef.get('V00456'),meanings:[{text:'wonder, sign',label:'2)'}]},
 {id:96002,entry:sourceByRef.get('KRU19781'),meanings:[{text:'wonder, sign',label:'2'}]}
],'תימה');
assert.equal(phaseFiveWonderSign.length,1,'wonder and sign must group within the same second numbered sense');
assert.equal(phaseFiveWonderSign[0].sources.length,2,'the wonder/sign sense must retain both dictionary sources');

const phaseFiveFractureMisfortune=U.merge([
 {id:96003,entry:sourceByRef.get('V00047'),meanings:[{text:'fracture',label:'1)'},{text:'misfortune',label:'—2)'}]},
 {id:96004,entry:sourceByRef.get('KRU19560'),meanings:[{text:'fracture',label:'1'},{text:'misfortune',label:'2'}]}
],'תביר');
assert.equal(phaseFiveFractureMisfortune.length,2,'fracture and misfortune must remain separate numbered senses');
assert(phaseFiveFractureMisfortune.every(group=>group.sources.length===2),'each fracture/misfortune sense must retain both dictionary sources');

const phaseFiveReelErr=U.merge([
 {id:96005,entry:sourceByRef.get('U00222'),meanings:[{text:'to reel',label:'1)'},{text:'to err',label:'—2)'}]},
 {id:96006,entry:sourceByRef.get('KRU18552'),meanings:[{text:'to reel',label:'1'},{text:'to err',label:'2'}]}
],'שגי');
assert.equal(phaseFiveReelErr.length,2,'reeling and erring must remain separate numbered senses');


const phaseSixSourceReviewedAlternatives=[["KRU18183","T00658","crushed matter","crushed matter"],["KRU18504","U00132","spontaneous growth","spontaneous growth"],["KRU19107","U01250","deposit after inundation","deposit after inundation"],["KRU19085","U01290","to draw out","to draw out"],["KRU19201","U01430","long and thin","long and thin"],["KRU19319","U01669","a dull-minded woman","a dull-minded woman"],["KRU19329","U01686","market price","market price"],["KRU19913","V00679","completeness","completeness"],["KRU19913","V00679","frankness","frankness"],["KRU19954","V00743","to repeat","to repeat"],["KRU19961","V00753","stench","stench"],["KRU19968","V00765","ferment","to ferment"],["KRU20002","V00821","seizing","seizing"],["KRU20032","V00882","firm","firm"],["KRU20121","V01031","gate","gate"],["KRU20159","V01097","use","use"],["KRU20172","V01117","reply","reply"]];
for(const [kr,jr,kg,jg] of phaseSixSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-six source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-six Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-six Jastrow source record must exist: '+jr);
}
assert.equal(phaseSixSourceReviewedAlternatives.length,17,'the phase-six pass must contain 17 source-checked alternatives');

const phaseSixCompletenessFrankness=U.merge([
 {id:97001,entry:sourceByRef.get('V00679'),meanings:[{text:'completeness',label:'1)'},{text:'frankness',label:'—2)'}]},
 {id:97002,entry:sourceByRef.get('KRU19913'),meanings:[{text:'completeness',label:'1'},{text:'frankness',label:'2'}]}
],'תמימות');
assert.equal(phaseSixCompletenessFrankness.length,2,'completeness and frankness must remain separate numbered senses');
assert(phaseSixCompletenessFrankness.every(group=>group.sources.length===2),'each completeness/frankness sense must retain both dictionary sources');

const phaseSixRivuletDeposit=U.merge([
 {id:97003,entry:sourceByRef.get('U01250'),meanings:[{text:'rivulet',label:'1)'},{text:'deposit after inundation',label:'—2)'}]},
 {id:97004,entry:sourceByRef.get('KRU19107'),meanings:[{text:'rivulet',label:'1'},{text:'deposit after inundation',label:'2'}]}
],'שלולית');
assert.equal(phaseSixRivuletDeposit.length,2,'rivulet and deposit after inundation must remain separate numbered senses');
assert(phaseSixRivuletDeposit.every(group=>group.sources.length===2),'each rivulet/deposit sense must retain both dictionary sources');


const phaseSevenSourceReviewedAlternatives=[["KRU02435","B00359","health","health"],["KRU05687","E00203","thanksgiving","thanksgiving"],["KRU05155","D00620","state-tax","state-tax"],["KRU06879","H00545","return","return"],["KRU06892","H00561","to surround","to surround"],["KRU07145","H00990","rust","rust"],["KRU07173","H01029","sweet","to be sweet"],["KRU07399","H01409","scab","scab"],["KRU07567","H01712","breaking in","breaking in"],["KRU07618","H01820","dark","dark"],["KRU07817","I00185","load","load"],["KRU08239","I00439","confusion","confusion"],["KRU19913","V00679","completeness","completeness"],["KRU19913","V00679","frankness","frankness"],["KRU19954","V00743","to repeat","to repeat"],["KRU19961","V00753","stench","stench"],["KRU19968","V00765","ferment","to ferment"],["KRU20002","V00821","seizing","seizing"],["KRU20032","V00882","firm","firm"],["KRU20121","V01031","gate","gate"],["KRU20159","V01097","use","use"],["KRU20172","V01117","reply","reply"]];
for(const [kr,jr,kg,jg] of phaseSevenSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-seven source-reviewed alternative must be loaded: '+key);
 assert(sourceByRef.get(kr)?.source==='krupnik','phase-seven Krupnik source record must exist: '+kr);
 assert(sourceByRef.get(jr)?.html,'phase-seven Jastrow source record must exist: '+jr);
}
assert.equal(phaseSevenSourceReviewedAlternatives.length,22,'the phase-seven pass must contain 22 source-checked alternatives');

const phaseSevenCompletenessFrankness=U.merge([
 {id:98001,entry:sourceByRef.get('V00679'),meanings:[{text:'completeness',label:'1)'},{text:'frankness',label:'—2)'}]},
 {id:98002,entry:sourceByRef.get('KRU19913'),meanings:[{text:'completeness',label:'1'},{text:'frankness',label:'2'}]}
],'תמימות');
assert.equal(phaseSevenCompletenessFrankness.length,2,'completeness and frankness must remain distinct numbered meanings');
assert(phaseSevenCompletenessFrankness.every(group=>group.sources.length===2),'both completeness/frankness senses must retain both dictionary sources');

const phaseEightSourceReviewedAlternatives=[
  ["KRU17670","S01927","leader in prayer","leader in prayer"],
  ["KRU18526","U00181","market price","market price"],
  ["KRU18897","U00838","nether world","nether world"],
  ["KRU19045","U01124","sexual connection","sexual connection"],
  ["KRU19057","U01145","lying (down)","lying down"],
  ["KRU19248","U01520","traditional law","traditional law"],
  ["KRU20121","V01031","market price","market price"],
];
for(const [kr,jr,kg,jg] of phaseEightSourceReviewedAlternatives){
 const key=[kr,jr].sort().join('|')+'::'+[normalizeReviewedAlternative(kg),normalizeReviewedAlternative(jg)].sort().join(' | ');
 assert(U.reviewedSourceAlternativePairs.has(key),'phase-eight source-reviewed alternative must be loaded: '+key);
}

const phaseEightGateAndPrice=U.merge([
 {id:98101,entry:sourceByRef.get('V01031'),meanings:[{text:'gate',label:'1)'},{text:'market, market price',label:'—2)'}]},
 {id:98102,entry:sourceByRef.get('KRU20121'),meanings:[{text:'gate',label:'1'},{text:'market price',label:'2'}]}
],'תרע');
assert.equal(phaseEightGateAndPrice.length,2,'gate and market price must remain distinct numbered meanings');
assert(phaseEightGateAndPrice.every(group=>group.sources.length===2),'each numbered meaning must retain both sources');

assert.equal(U.reviewedSourceAlternativePairs.size,852,'every source-scoped alternative match must be loaded');
assert.equal(U.reviewedWholeGlossPairCount,2,'the wall-overhang and suspended-judgment whole-gloss mappings must remain separately source-scoped');

// Both entries cite Yevamot III:9 for the same levirate brother-in-law.
// The unified result keeps Krupnik's fuller legal qualification.
const levirateBrotherInLaw=U.merge([
 {id:99011,entry:{h:'יָבָם',r:'J00058'},meanings:[{text:'husband’s brother, brother-in-law',label:''}]},
 {id:99012,entry:{h:'יָבָם',r:'KRU08415',source:'krupnik'},meanings:[{text:'husband’s brother, who in the case of his brother dying without issue marries his wife',label:''}]}
],'יבם');
assert.equal(levirateBrotherInLaw.length,1,'the source-reviewed Yevamot levirate role should consolidate');
assert.equal(levirateBrotherInLaw[0].sources.length,2,'the reviewed levirate match must preserve both dictionary sources');
assert.match(levirateBrotherInLaw[0].text,/husband's brother/,'the unified display must preserve the shared meaning');

// Both dictionaries cite Bava Metzia 29b for shaking a garment. The
// source-scoped mapping joins the shorter Jastrow reader phrase to Krupnik's
// fuller wording, without turning the phrases into a global synonym rule.
const garmentShaking=U.merge([
 {id:99001,entry:{h:'נִיעוּר',r:'N00722'},meanings:[{text:'shaking',label:''}]},
 {id:99002,entry:{h:'נִיעוּר',r:'KRU12697',source:'krupnik'},meanings:[{text:'shaking of a garment',label:''}]},
 {id:99003,entry:{h:'נִיעוּר',r:'KRU-UNREVIEWED',source:'krupnik'},meanings:[{text:'shaking of clothing',label:''}]}
],'ניעור');
const reviewedGarmentShaking=garmentShaking.find(group=>group.sources.some(source=>source.entry.r==='N00722'));
assert(reviewedGarmentShaking&&reviewedGarmentShaking.sources.some(source=>source.entry.r==='KRU12697'),'the Bava Metzia 29b garment-shaking phrase should consolidate');
assert.equal(reviewedGarmentShaking.sources.length,2,'only the reviewed Jastrow/Krupnik source pair should consolidate');
assert(garmentShaking.some(group=>group.sources.length===1&&group.sources[0].entry.r==='KRU-UNREVIEWED'),'an unreviewed lookalike must remain separate');

// The two original entries cite Avodah Zarah 30b for the wine's first
// fermentation/bubbling stage; this is a source-specific phrase match.
const wineFermentation=U.merge([
 {id:99011,entry:{h:'תְּסִיסָה',r:'V00764'},meanings:[{text:'bubbling, beginning fermentation',label:''}]},
 {id:99012,entry:{h:'תְּסִיסָה',r:'KRU19967',source:'krupnik'},meanings:[{text:'fermentation',label:''}]},
 {id:99013,entry:{h:'תְּסִיסָה',r:'KRU-UNREVIEWED',source:'krupnik'},meanings:[{text:'wine fermentation',label:''}]}
],'תסיסה');
const reviewedWineFermentation=wineFermentation.find(group=>group.sources.some(source=>source.entry.r==='V00764'));
assert(reviewedWineFermentation&&reviewedWineFermentation.sources.some(source=>source.entry.r==='KRU19967'),'the Avodah Zarah 30b fermentation phrase should consolidate');
assert.equal(reviewedWineFermentation.sources.length,2,'only the reviewed fermentation source pair should consolidate');
assert(wineFermentation.some(group=>group.sources.length===1&&group.sources[0].entry.r==='KRU-UNREVIEWED'),'an unreviewed fermentation lookalike must remain separate');

// Both dictionaries describe the same turnip-headed person in Bekhorot
// VII:1 (43b); preserve each source's spelling while joining the same sense.
const turnipHead=U.merge([
 {id:99021,entry:{h:'לִפְתָּם',r:'L00655'},meanings:[{text:'one whose head is turnip-shaped',label:''}]},
 {id:99022,entry:{h:'לִפְתָּם',r:'KRU10399',source:'krupnik'},meanings:[{text:'one whose head is turnipshaped',label:'2'}]},
 {id:99023,entry:{h:'לִפְתָּם',r:'KRU-UNREVIEWED',source:'krupnik'},meanings:[{text:'one whose head is turnip-shaped',label:''}]}
],'לפתם');
const reviewedTurnipHead=turnipHead.find(group=>group.sources.some(source=>source.entry.r==='L00655'));
assert(reviewedTurnipHead&&reviewedTurnipHead.sources.some(source=>source.entry.r==='KRU10399'),'the Bekhorot turnip-head sense should consolidate despite source hyphenation');
assert.equal(reviewedTurnipHead.sources.length,2,'only the reviewed turnip-head source pair should consolidate');
assert(turnipHead.some(group=>group.sources.length===1&&group.sources[0].entry.r==='KRU-UNREVIEWED'),'an unreviewed turnip-head lookalike must remain separate');

// Both entries identify the mallet-headed person in Bekhorot VI:1.
const malletHead=U.merge([
 {id:99031,entry:{h:'מַקָּבָן',r:'M02378'},meanings:[{text:'one whose head is mallet-shaped',label:''}]},
 {id:99032,entry:{h:'מַקָּבָן',r:'KRU11916',source:'krupnik'},meanings:[{text:'one whose head is malletshaped',label:''}]}
],'מקבן');
const reviewedMalletHead=malletHead.find(group=>group.sources.some(source=>source.entry.r==='M02378'));
assert(reviewedMalletHead&&reviewedMalletHead.sources.some(source=>source.entry.r==='KRU11916'),'the Bekhorot mallet-head sense should consolidate despite source hyphenation');
assert.equal(reviewedMalletHead.sources.length,2,'the mallet-head mapping should join exactly the reviewed pair');

// Jastrow and Krupnik both cite Bava Kama 85a for pathological growths.
// Match "morbid growths" and "swellings" separately; do not absorb the
// neighboring "ulcers" and "eruptions" alternatives into either result.


// Both original entries describe the same quarrelsome person in Targum
// Proverbs XXII:10; the shorter Krupnik adjective is source-scoped to Jastrow.
const quarrelsomePerson=U.merge([
 {id:99051,entry:{h:'תִּגְרָנָא',r:'V00100'},meanings:[{text:'quarrelsome man',label:''}]},
 {id:99052,entry:{h:'תִּגְרָנָא',r:'KRU19588',source:'krupnik'},meanings:[{text:'quarrelsome',label:''}]},
 {id:99053,entry:{h:'תִּגְרָנָא',r:'KRU-UNREVIEWED',source:'krupnik'},meanings:[{text:'quarrelsome man',label:''}]}
],'תגרנא');
const reviewedQuarrelsome=quarrelsomePerson.find(group=>group.sources.some(source=>source.entry.r==='V00100'));
assert(reviewedQuarrelsome&&reviewedQuarrelsome.sources.some(source=>source.entry.r==='KRU19588'),'the Targum Proverbs quarrelsome-person sense should consolidate');
assert.equal(reviewedQuarrelsome.sources.length,2,'only the reviewed quarrelsome-person source pair should consolidate');
assert(quarrelsomePerson.some(group=>group.sources.length===1&&group.sources[0].entry.r==='KRU-UNREVIEWED'),'an unreviewed lookalike must remain separate');

// One Jastrow gloss contains two semicolon-separated senses, while Krupnik
// numbers those same senses separately. The exact alternatives must pair
// one-to-one without collapsing sign and letter into one result.
const signAndLetter=U.merge([
 {id:4201,entry:{h:'אָת',r:'A03394'},meanings:[{text:'sign, type; letter',label:'',section:''}]},
 {id:4202,entry:{h:'אָת',r:'KRU02199',source:'krupnik'},meanings:[
  {text:'sign',label:'1'},
  {text:'letter',label:'2'}
 ]}
],'אָת');
assert.equal(signAndLetter.length,2,'the two numbered sign/letter meanings must remain separate');
const signSense=signAndLetter.find(group=>group.text.includes('sign'));
const letterSense=signAndLetter.find(group=>group.text.includes('letter'));
assert(signSense&&signSense.sources.some(source=>source.entry.r==='A03394')&&signSense.sources.some(source=>source.entry.r==='KRU02199'&&source.meaning.label==='1'),'the sign alternative should pair only with Krupnik sense 1');
assert(letterSense&&letterSense.sources.some(source=>source.entry.r==='A03394')&&letterSense.sources.some(source=>source.entry.r==='KRU02199'&&source.meaning.label==='2'),'the letter alternative should pair only with Krupnik sense 2');
assert(!signSense.sources.some(source=>source.meaning.label==='2')&&!letterSense.sources.some(source=>source.meaning.label==='1'),'the two numbered Krupnik senses must not cross-merge');


const trayBoard=U.merge([
 {id:5001,entry:{h:'אַנְחוּתָה',alt:['אַנְחוּתָא','נְחוּתָא'],r:'A02156'},meanings:[{text:'tray, board',label:''}]},
 {id:5002,entry:{h:'אַנְחוּתָא',r:'KRU01417',source:'krupnik'},meanings:[{text:'board',label:'2'}]},
],'אַנְחוּתָה');
const boardSense=trayBoard.find(group=>group.text.includes('board'));
const traySense=trayBoard.find(group=>group.text.includes('tray'));
assert(boardSense&&boardSense.sources.some(source=>source.entry.r==='A02156')&&boardSense.sources.some(source=>source.entry.r==='KRU01417'),'the Niddah 7a board sense should consolidate');
assert(!boardSense.sources.some(source=>source.entry.r==='KRU12550'),'the unverified tray candidate must not be merged into the board sense');



const gibleanBalcony=U.merge([
 {id:5010,entry:{h:'גִּבְלִית',r:'C00112'},meanings:[{text:'Giblean',label:''}]},
 {id:5011,entry:{h:'גִּבְלִית',r:'KRU03575',source:'krupnik'},meanings:[{text:'a Giblean) balcony',label:''}]}
],'גִּבְלִית');
assert(gibleanBalcony.some(group=>group.sources.some(source=>source.entry.r==='C00112')&&group.sources.some(source=>source.entry.r==='KRU03575')),'the Giblean balcony definition should consolidate on its shared source citation');

const gzerutCeremonyPairing=U.merge([
 {id:5012,entry:{h:'גְּזוּרְתָּא',r:'C00536'},meanings:[{text:'circumcision, feast of circumcision; the circumcised membrum',label:''}]},
 {id:5013,entry:{h:'גְּזוּרְתָּא',r:'KRU03954',source:'krupnik'},meanings:[{text:'circumcision, feast of circumcision',label:'1'},{text:'the circumcised membrum',label:'2'}]}
],'גְּזוּרְתָּא');
assert.equal(gzerutCeremonyPairing.length,2,'the ceremony and anatomical meanings must remain distinct');
assert(gzerutCeremonyPairing.some(group=>group.sources.some(source=>source.entry.r==='C00536')&&group.sources.some(source=>source.entry.r==='KRU03954'&&source.meaning.label==='1')),'the circumcision ceremony should consolidate');
assert(gzerutCeremonyPairing.some(group=>group.sources.some(source=>source.entry.r==='C00536')&&group.sources.some(source=>source.entry.r==='KRU03954'&&source.meaning.label==='2')),'the anatomical sense should remain separately paired');

// The related Jastrow cross-reference A03396 lists both alternatives in one
// undivided gloss. When it is present alongside A03394, neither Krupnik
// numbered sense may be attached ambiguously to both Jastrow records.
const signLetterCrossReference=U.merge([
 {id:4211,entry:{h:'אָת',r:'A03394'},meanings:[{text:'sign, type; letter',label:'',section:''}]},
 {id:4212,entry:{h:'אָתָא I',r:'A03396'},meanings:[{text:'letter, sign',label:'',section:''}]},
 {id:4213,entry:{h:'אָת',r:'KRU02199',source:'krupnik'},meanings:[
  {text:'sign',label:'1'},
  {text:'letter',label:'2'}
 ]}
],'אָת');
assert(signLetterCrossReference.some(group=>group.sources.some(source=>source.entry.r==='KRU02199')&&group.sources.some(source=>source.entry.r==='A03394')),'the exact one-to-one A03394 alternatives should still consolidate');
assert(!signLetterCrossReference.some(group=>group.sources.some(source=>source.entry.r==='KRU02199')&&group.sources.some(source=>source.entry.r==='A03396')),'the undivided אָתָא cross-reference must not be forced into the numbered אָת senses');
assert.equal(signLetterCrossReference.filter(group=>group.sources.some(source=>source.entry.r==='KRU02199')).length,2,'the two Krupnik numbered senses must remain separately visible');
assert(signLetterCrossReference.some(group=>group.sources.length===1&&group.sources[0].entry.r==='A03396'),'the differently pointed cross-reference should remain independently accessible');

// On the shared alternate form אָתָא, both Jastrow records are eligible.
// The same Krupnik numbered senses then point to multiple Jastrow source
// segments, so the runtime must leave the mapping unresolved rather than
// joining the two numbered senses through an ambiguous cross-reference.
const ambiguousAtaForm=U.merge([
 {id:4221,entry:{h:'אָת',alt:['אָתָא'],r:'A03394'},meanings:[{text:'sign, type; letter',label:'',section:''}]},
 {id:4222,entry:{h:'אָתָא I',r:'A03396'},meanings:[{text:'letter, sign',label:'',section:''}]},
 {id:4223,entry:{h:'אָת',alt:['אָתָא'],r:'KRU02199',source:'krupnik'},meanings:[
  {text:'sign',label:'1'},
  {text:'letter',label:'2'}
 ]}
],'אָתָא');
assert(!ambiguousAtaForm.some(group=>group.sources.some(source=>source.entry.r==='KRU02199')&&group.sources.some(source=>['A03394','A03396'].includes(source.entry.r))),'the shared alternate form must not force an ambiguous cross-dictionary merge');
assert.equal(ambiguousAtaForm.filter(group=>group.sources.some(source=>source.entry.r==='KRU02199')).length,2,'ambiguous alternate-form matching must keep Krupnik sign and letter senses separate');




const steepMeaning=U.merge([
 {id:2401,entry:{h:'גִּידּוּד',r:'KRU04044',source:'krupnik'},meanings:[{text:'earth embankment, steep banks',label:'1'}]},
 {id:2402,entry:{h:'גִּידּוּד',r:'C00632'},meanings:[{text:'a steep',label:'',section:''}]}
],'גִּידּוּד');
assert(steepMeaning.some(group=>group.sources.some(source=>source.entry.r==='KRU04044')&&group.sources.some(source=>source.entry.r==='C00632')),'the shared Eruvin 93b embankment sense should consolidate');

const truncatedLitter=U.merge([
 {id:3073,entry:{h:'*פִּרְיָיפְרִין',r:'Q01805'},meanings:[{text:'carriers of the',label:''}]},
 {id:3074,entry:{h:'פִּרְיָיפְרִין',r:'KRU15991',source:'krupnik'},meanings:[{text:'carriers of the litter',label:''}]}
],'פִּרְיָיפְרִין');
assert.equal(truncatedLitter.length,2,'the incomplete Jastrow litter fragment must not merge with the complete Krupnik gloss');
const truncatedDealer=U.merge([
 {id:3075,entry:{h:'בַּסָּם',r:'B01005'},meanings:[{text:'dealer in',label:''}]},
 {id:3076,entry:{h:'בַּסָּם',r:'KRU03037',source:'krupnik'},meanings:[{text:'dealer in spices',label:''}]}
],'בַּסָּם');
assert.equal(truncatedDealer.length,2,'the incomplete Jastrow dealer-in fragment must not merge with the complete Krupnik gloss');
assert([...U.deferredSourceGlossPairs.values()].some(reason=>reason.includes('carriers of the (bridal) litter')),'the incomplete litter phrase must remain explicitly deferred');
assert([...U.deferredSourceGlossPairs.values()].some(reason=>reason.includes('dealer in spices')),'the incomplete dealer phrase must remain explicitly deferred');

const truncatedStJohnsBread=U.merge([
 {id:3071,entry:{h:'גֵּרָה I',r:'C01287'},meanings:[{text:'the seed of St.',label:'',section:'—2)'}]},
 {id:3072,entry:{h:'גֵּרָה',r:'KRU04579',source:'krupnik'},meanings:[{text:'seed of St. John’s bread',label:'2'}]}
],'גֵּרָה');
assert.equal(truncatedStJohnsBread.length,2,'an incomplete Jastrow fragment must not be merged with the complete Krupnik seed definition');
assert(!truncatedStJohnsBread.some(group=>group.sources.some(source=>source.entry.r==='C01287')&&group.sources.some(source=>source.entry.r==='KRU04579')),'the truncated “the seed of St.” phrase must remain unmerged');
assert([...U.deferredSourceGlossPairs.values()].some(reason=>reason.includes('reader extractor')&&reason.includes('complete phrase')),'the truncated source phrase must remain explicitly deferred');
const detachedStJohnsBread=U.merge([
 {id:3073,entry:{h:'גֵּרָה I',r:'C01287'},meanings:[{text:'John’s bread',label:'',section:'—2)'}]},
 {id:3074,entry:{h:'גֵּרָה',r:'KRU04579',source:'krupnik'},meanings:[{text:'seed of St. John’s bread',label:'2'}]}
],'גֵּרָה');
assert.equal(detachedStJohnsBread.length,2,'the detached “John’s bread” reader fragment must not merge with the complete Krupnik definition');
assert([...U.deferredSourceGlossPairs.values()].some(reason=>reason.includes('detached fragment')&&reason.includes('John’s bread')),'the detached italic fragment must remain explicitly deferred');

const calyx=U.merge([
 {id:3065,entry:{h:'גִּבְעוֹל',r:'C00124'},meanings:[{text:'calyx',label:''}]},
 {id:3066,entry:{h:'גִּבְעוֹל',r:'KRU03583',source:'krupnik'},meanings:[{text:'calyx or capsule of plants',label:''}]}
],'גִּבְעוֹל');
assert(calyx.some(group=>group.sources.some(source=>source.entry.r==='C00124')&&group.sources.some(source=>source.entry.r==='KRU03583')),'the shared plant-calyx sense should consolidate');
const ctesiphon=U.merge([
 {id:3067,entry:{h:'אִקְטִיסְפּוֹן',r:'A02909'},meanings:[{text:'Ctesiphon',label:''}]},
 {id:3068,entry:{h:'אִקְטִיסְפּוֹן',r:'KRU17047',source:'krupnik'},meanings:[{text:'Ctesiphon on the bank of Tigris',label:''}]}
],'אִקְטִיסְפּוֹן');
assert(ctesiphon.some(group=>group.sources.some(source=>source.entry.r==='A02909')&&group.sources.some(source=>source.entry.r==='KRU17047')),'the shared Ctesiphon place-name sense should consolidate');

const angaria=U.merge([
 {id:2108,entry:{h:'אַנְגַּרְיָא',r:'A02108'},meanings:[{text:'forced labor, service',label:''}]},
 {id:1384,entry:{h:'אַנְגַּרְיָא',r:'KRU01384',source:'krupnik'},meanings:[{text:'public service',label:'1'},{text:'force',label:'2'}]}
],'אנגריא');
assert(angaria.some(group=>group.sources.some(source=>source.entry.r==='A02108')&&group.sources.some(source=>source.entry.r==='KRU01384')),'the public-service alternative should consolidate');

assert(angaria.some(group=>group.text==='force'&&group.sources.length===1&&group.sources[0].entry.r==='KRU01384'),'Krupnik force must remain a separate numbered sense');

const movableProperty=U.merge([
 {id:8283,entry:{h:'טַרְיָיתָא',r:'KRU08283',source:'krupnik'},meanings:[{text:'moveable property',label:''}]},
 {id:793,entry:{h:'טַרְיָיתָא',r:'I00793'},meanings:[{text:'guarded things, property',label:''}]}
],'טרייתא');
assert(movableProperty.some(group=>group.sources.some(source=>source.entry.r==='I00793')&&group.sources.some(source=>source.entry.r==='KRU08283')),'the property alternative in the shared Deut. 11:6 citation should consolidate');


const northernAfrica=U.merge([
 {id:1833,entry:{h:'אַפְרִיקִי',r:'KRU01833',source:'krupnik'},meanings:[{text:'Northern Africa',label:''}]},
 {id:2823,entry:{h:'אַפְרִיקִי',r:'A02823'},meanings:[{text:'Africa',label:''}]}
],'אפריקי');
assert(northernAfrica.some(group=>group.sources.some(source=>source.entry.r==='A02823')&&group.sources.some(source=>source.entry.r==='KRU01833')),'the Roman Africa/Northern Africa place-name sense should consolidate');

const beshani=U.merge([
 {id:2713,entry:{h:'בֵּישָׁנִי',r:'KRU02713',source:'krupnik'},meanings:[{text:'inhabitant of Beshan',label:''}]},
 {id:747,entry:{h:'בֵּישָׁנִי',r:'B00747'},meanings:[{text:'inhabitant',label:'1)'}]}
],'בישני');
assert(beshani.some(group=>group.sources.some(source=>source.entry.r==='B00747')&&group.sources.some(source=>source.entry.r==='KRU02713')),'the inhabitant-of-Beshan meaning should consolidate');

const touching=U.merge([
 {id:4675,entry:{h:'גָּשַׁשׁ',r:'KRU04675',source:'krupnik'},meanings:[{text:'to touch',label:''}]},
 {id:1425,entry:{h:'גָּשַׁשׁ',r:'C01425'},meanings:[{text:'to touch a substance, to strike against',label:''}]}
],'גשש');
assert(touching.some(group=>group.sources.some(source=>source.entry.r==='C01425')&&group.sources.some(source=>source.entry.r==='KRU04675')),'the shared ship-touching-ground sense should consolidate');


const legalPermission=U.merge([
 {id:495,entry:{h:'הֶיתֵּר',r:'E00495'},meanings:[{text:'release, legal permission, permitted object, legitimate action',label:''}]},
 {id:5853,entry:{h:'הֶיתֵּר',r:'KRU05853',source:'krupnik'},meanings:[{text:'permission',label:''}]}
],'היתר');
assert(legalPermission.some(group=>group.sources.some(source=>source.entry.r==='E00495')&&group.sources.some(source=>source.entry.r==='KRU05853')),'the legal-permission alternative should consolidate');
assert(legalPermission.some(group=>group.text.includes('release')&&group.text.includes('permitted object')&&group.text.includes('legitimate action')),'the complete Jastrow legal-permission gloss must remain visible');

const witnessExamination=U.merge([
 {id:5521,entry:{h:'דְּרִישָׁה',r:'KRU05521',source:'krupnik'},meanings:[{text:'examination',label:'1'},{text:'interpretation',label:'2'}]},
 {id:1093,entry:{h:'דְּרִישָׁה',r:'D01093'},meanings:[{text:'inquiry',label:'1)'},{text:'examination of witnesses, cross-examination',label:'2)'},{text:'interpretation of the Biblical text',label:'3)'}]}
],'דרישה');
assert(witnessExamination.some(group=>group.sources.some(source=>source.entry.r==='D01093')&&group.sources.some(source=>source.entry.r==='KRU05521')),'the shared Sanhedrin witness-examination sense should consolidate');
assert(witnessExamination.some(group=>group.text==='inquiry'&&group.sources.length===1&&group.sources[0].entry.r==='D01093'),'the separate inquiry sense must remain independent');
assert(witnessExamination.some(group=>group.text==='interpretation'&&group.sources.length===1&&group.sources[0].entry.r==='KRU05521'),'Krupnik interpretation sense must remain independent');

const altarOffering=U.merge([
 {id:5991,entry:{h:'הַעֲלָאָה',r:'KRU05991',source:'krupnik'},meanings:[{text:'offering',label:'2'}]},
 {id:716,entry:{h:'הַעֲלָאָה',r:'E00716'},meanings:[{text:'throwing over one’s shoulders, wrapping',label:'1)'},{text:'bringing up, offering on the altar, placing on the table',label:'2)'},{text:'taking the lot out of the ballot box',label:'3)'}]}
],'העלאה');
assert(altarOffering.some(group=>group.sources.some(source=>source.entry.r==='E00716')&&group.sources.some(source=>source.entry.r==='KRU05991')),'the shared Pesikta Rabbati altar-offering sense should consolidate');
assert(altarOffering.some(group=>group.text.includes('throwing over one’s shoulders')&&group.sources.length===1&&group.sources[0].entry.r==='E00716'),'the separate clothing/wrapping sense must remain independent');

const milkProduction=U.merge([
 {id:968,entry:{h:'חָלַב',r:'H00968'},meanings:[{text:'to milk; to yield milk',label:''}]},
 {id:7129,entry:{h:'חָלַב',r:'KRU07129',source:'krupnik'},meanings:[{text:'to milk',label:'1)'},{text:'to secrete milk',label:'2)'}]}
],'חלב');
assert(milkProduction.some(group=>group.sources.some(source=>source.entry.r==='H00968')&&group.sources.some(source=>source.entry.r==='KRU07129')&&group.text.includes('to yield milk')),'the yield-milk sense should consolidate with secrete-milk');
assert(milkProduction.some(group=>group.sources.some(source=>source.entry.r==='H00968')&&group.sources.some(source=>source.entry.r==='KRU07129')&&group.text==='to milk'),'the separate act of milking should remain correctly paired');

const donkeyCaravan=U.merge([
 {id:1230,entry:{h:'חַמֶּרֶת',r:'H01230'},meanings:[{text:'a company of ass-drivers, caravan',label:''}]},
 {id:7302,entry:{h:'חַמֶּרֶת',r:'KRU07302',source:'krupnik'},meanings:[{text:'caravan of asses',label:''}]}
],'חמרת');
assert(donkeyCaravan.some(group=>group.sources.some(source=>source.entry.r==='H01230')&&group.sources.some(source=>source.entry.r==='KRU07302')),'the Sanhedrin caravan-of-asses sense should consolidate');

const accumulatedSum=U.merge([
 {id:394,entry:{h:'חוּמְרָא III',r:'H00394'},meanings:[{text:'accumulated sum, result of calculation',label:''}]},
 {id:6793,entry:{h:'חוּמְרָא',r:'KRU06793',source:'krupnik'},meanings:[{text:'sum',label:'4'}]}
],'חומרא');
assert(accumulatedSum.some(group=>group.sources.some(source=>source.entry.r==='H00394')&&group.sources.some(source=>source.entry.r==='KRU06793')),'the shared Avodah Zarah calculation-sum sense should consolidate');

const farFromHim=U.merge([
 {id:1329,entry:{h:'חַס II',r:'H01329'},meanings:[{text:'far from him!',label:''}]},
 {id:7360,entry:{h:'חַס',r:'KRU07360',source:'krupnik'},meanings:[{text:'far from …, God forbid!',label:''}]}
],'חס');
assert(farFromHim.some(group=>group.sources.some(source=>source.entry.r==='H01329')&&group.sources.some(source=>source.entry.r==='KRU07360')),'the shared Hullin 111b “far from him / God forbid” idiom should consolidate');

const cakeAndClot=U.merge([
 {id:1775,entry:{h:'חֲרָרָה',r:'H01775'},meanings:[
  {text:'a thick cake',label:''},
  {text:'pile of sheaves, temporary stack',label:''},
  {text:'a clot of blood',label:''},
  {text:'a ball of iron ore',label:''}
 ]},
 {id:7595,entry:{h:'חֲרָרָה',r:'KRU07595',source:'krupnik'},meanings:[
  {text:'cake',label:'1'},
  {text:'clot',label:'2'}
 ]}
],'חררה');
assert(cakeAndClot.some(group=>group.sources.some(source=>source.entry.r==='H01775')&&group.sources.some(source=>source.entry.r==='KRU07595')&&group.text.toLowerCase().includes('cake')),'the cake sense should pair with the cake sense');
assert(cakeAndClot.some(group=>group.sources.some(source=>source.entry.r==='H01775')&&group.sources.some(source=>source.entry.r==='KRU07595')&&group.text.toLowerCase().includes('clot')),'the clot sense should pair with the clot sense');
assert(cakeAndClot.some(group=>group.text==='pile of sheaves, temporary stack'&&group.sources.length===1),'the pile-of-sheaves sense must remain separate');
assert(cakeAndClot.some(group=>group.text==='a ball of iron ore'&&group.sources.length===1),'the iron-ore sense must remain separate');

const benedictionClose=U.merge([
 {id:1900,entry:{h:'חֲתַם',r:'H01900'},meanings:[
  {text:'to close up',label:'1)'},
  {text:'to seal, sign',label:'2)'},
  {text:'to close a benediction',label:'3)'}
 ]},
 {id:7673,entry:{h:'חֲתַם',r:'KRU07673',source:'krupnik'},meanings:[
  {text:'to close up',label:'1)'},
  {text:'to sign',label:'2)'},
  {text:'to close, to end',label:'3)'}
 ]}
],'חתם');
assert(benedictionClose.some(group=>group.sources.some(source=>source.entry.r==='H01900')&&group.sources.some(source=>source.entry.r==='KRU07673')&&group.text.toLowerCase().includes('close')),'the Megillah 22b prayer-closing sense should pair with close/end');
assert(benedictionClose.some(group=>group.text==='to close up'&&group.sources.length===2),'the physical close-up sense should pair independently');

const scrollRoll=U.merge([
 {id:177,entry:{h:'טוֹמוֹס',r:'I00177'},meanings:[
  {text:'scroll, roll, tome',label:'1)'},
  {text:'document, record',label:'2)'},
  {text:'census',label:'3)'}
 ]},
 {id:7810,entry:{h:'טוֹמוֹס',r:'KRU07810',source:'krupnik'},meanings:[
  {text:'roll of papers',label:'1'},
  {text:'record',label:'2'}
 ]}
],'טומוס');
assert(scrollRoll.some(group=>group.sources.some(source=>source.entry.r==='I00177')&&group.sources.some(source=>source.entry.r==='KRU07810')&&group.text.toLowerCase().includes('roll')),'the Tosefta roll-of-papers sense should consolidate');
assert(scrollRoll.some(group=>group.text==='census'&&group.sources.length===1),'the census sense must remain separate');


const viscousSubstance=U.merge([
 {id:19092,entry:{h:'שִׁירְקָא',r:'KRU19092',source:'krupnik'},meanings:[{text:'viscous substance of the entrails',label:''}]},
 {id:1085,entry:{h:'שִׁירְקָא',r:'U01085'},meanings:[{text:'viscous substance, glair',label:''}]}
],'שִׁירְקָא');
assert(viscousSubstance.some(group=>group.sources.some(source=>source.entry.r==='U01085')&&group.sources.some(source=>source.entry.r==='KRU19092')),'the shared viscous-substance sense should consolidate');
assert([...U.reviewedSourceAlternativePairs].some(key=>key.includes('KRU19092|U01085')&&key.includes('viscous substance')),'the viscous-substance mapping must remain source- and alternative-scoped');
assert([...U.rejectedSourceGlossPairs.values()].some(reason=>reason.includes('separate Jastrow sense')&&reason.includes('organic disease')),'the standalone organic-disease sense must remain rejected as a false match');

const chafingPlace=U.merge([
 {id:3069,entry:{h:'טְמִינָה',r:'I00550'},meanings:[{text:'a place for chafing dishes',label:''}]},
 {id:3070,entry:{h:'טְמִינָה',r:'KRU08091',source:'krupnik'},meanings:[{text:'a place for keeping dishes warm',label:''}]}
],'טְמִינָה');
assert(chafingPlace.some(group=>group.sources.some(source=>source.entry.r==='I00550')&&group.sources.some(source=>source.entry.r==='KRU08091')),'the shared place for keeping dishes warm should consolidate');

const branchSinews=U.merge([
 {id:3063,entry:{h:'קְנוֹקְנוֹת',r:'S01547'},meanings:[{text:'branch sinews of the nervus ischiadicus; thin branches of the grape vine',label:''}]},
 {id:3064,entry:{h:'קְנוֹקְנוֹת',r:'KRU17472',source:'krupnik'},meanings:[{text:'rods',label:'1'},{text:'branch sinews',label:'2'}]}
],'קְנוֹקְנוֹת');
assert(branchSinews.some(group=>group.sources.some(source=>source.entry.r==='S01547')&&group.sources.some(source=>source.entry.r==='KRU17472')),'the shared Hullin 92b branch-sinew sense should consolidate');
const grapeBranches=branchSinews.find(group=>group.text==='thin branches of the grape vine');
assert(grapeBranches&&grapeBranches.sources.length===1&&grapeBranches.sources[0].entry.r==='S01547','Jastrow’s separate Hullin 92a grape-vine branch sense must remain distinct');

const festivalOffering=U.merge([
 {id:3061,entry:{h:'חֲגִיגָה',r:'H00148'},meanings:[{text:'the festive offering of the visitors of the Temple on the festivals',label:'',section:'—2)'}]},
 {id:3062,entry:{h:'חֲגִיגָה',r:'KRU06660',source:'krupnik'},meanings:[{text:'the festive offering',label:'2'}]}
],'חֲגִיגָה');
assert(festivalOffering.some(group=>group.sources.some(source=>source.entry.r==='H00148')&&group.sources.some(source=>source.entry.r==='KRU06660')),'the shared festival-offering sense should consolidate');

const preventiveEnactment=U.merge([
 {id:3059,entry:{h:'גְּזֵרָה',r:'C00581'},meanings:[{text:'a rabbinical enactment issued as a guard',label:'',section:'—3)'}]},
 {id:3060,entry:{h:'גְּזֵרָה',r:'KRU03996',source:'krupnik'},meanings:[{text:'in gen. prohibition, esp. a rabbinical enactment issued as a preventive measure',label:'3'}]}
],'גְּזֵרָה');
assert(preventiveEnactment.some(group=>group.sources.some(source=>source.entry.r==='C00581')&&group.sources.some(source=>source.entry.r==='KRU03996')),'the shared rabbinical preventive-enactment sense should consolidate');

const uppermostLayer=U.merge([
 {id:3055,entry:{h:'אַרְכַּבְתָּא',r:'A03131'},meanings:[{text:'the uppermost layer of a clay dam around a field',label:''}]},
 {id:3056,entry:{h:'אַרְכַּבְתָּא',r:'KRU02031',source:'krupnik'},meanings:[{text:'the uppermost layer',label:''}]}
],'אַרְכַּבְתָּא');
assert(uppermostLayer.some(group=>group.sources.some(source=>source.entry.r==='A03131')&&group.sources.some(source=>source.entry.r==='KRU02031')),'the shared Bava Metzia 103b uppermost-layer sense should consolidate');
const templePavement=U.merge([
 {id:3057,entry:{h:'רוֹבֶד',r:'T00299'},meanings:[{text:'mosaic pavement',label:'',section:'1)'}]},
 {id:3058,entry:{h:'רוֹבֶד',r:'KRU18006',source:'krupnik'},meanings:[{text:'pavement, terrace',label:'1'}]}
],'רוֹבֶד');
assert(templePavement.some(group=>group.sources.some(source=>source.entry.r==='T00299')&&group.sources.some(source=>source.entry.r==='KRU18006')),'the shared Yoma IV:3 Temple-pavement sense should consolidate');

const troopDetachment=U.merge([
 {id:3053,entry:{h:'נִימוֹרֶת',r:'N00685'},meanings:[{text:'a detachment of troops sent to take hostages',label:''}]},
 {id:3054,entry:{h:'נִימוֹרֶת',r:'KRU12677',source:'krupnik'},meanings:[{text:'detachment of troops',label:''}]}
],'נִימוֹרֶת');
assert(troopDetachment.some(group=>group.sources.some(source=>source.entry.r==='N00685')&&group.sources.some(source=>source.entry.r==='KRU12677')),'the shared Yerushalmi Pesachim IV:31b troop-detachment sense should consolidate');

const flowingWater=U.merge([
 {id:3051,entry:{h:'זָחַל',r:'G00246'},meanings:[{text:'to let collected water run into a channel.',label:'Hif. הִזְחִיל'}]},
 {id:3052,entry:{h:'זָחַל',r:'KRU06334',source:'krupnik'},meanings:[{text:'to let run',label:''}]}
],'זָחַל');
assert(flowingWater.some(group=>group.sources.some(source=>source.entry.r==='G00246')&&group.sources.some(source=>source.entry.r==='KRU06334')),'the shared Mikvaot V:5 Hifil water-flowing sense should consolidate');

const cutFruit=U.merge([
 {id:2411,entry:{h:'עָקַץ',r:'KRU14780',source:'krupnik'},meanings:[
  {text:'to cut (fruits) by the stalks',label:'1'},
  {text:'to sting',label:'2'},
  {text:'to prick, to taunt',label:'3'}
 ]},
 {id:2412,entry:{h:'עָקַץ',r:'P01211'},meanings:[
  {text:'to cut fruit by the stalks.',label:'',section:'1)'},
  {text:'to sting, prick',label:'',section:'—2)'}
 ]}
],'עָקַץ');
const cutFruitGroup=cutFruit.find(group=>group.sources.some(source=>source.entry.r==='KRU14780')&&group.sources.some(source=>source.entry.r==='P01211'));
assert(cutFruitGroup,'the shared Sanhedrin 41a fruit-cutting sense should consolidate');
assert.equal(cutFruitGroup.sources.length,2,'the original fruit-cutting source records should both remain');
const stingJastrow=cutFruit.find(group=>group.sources.some(source=>source.entry.r==='P01211')&&!group.sources.some(source=>source.entry.r==='KRU14780'));
assert(stingJastrow,'the ambiguous Jastrow sting/prick phrase must remain separate until its two KRU senses can be isolated');

const stoveStand=U.merge([
 {id:2501,entry:{h:'טִיף II',r:'KRU07984',source:'krupnik'},meanings:[
  {text:'a stand for a stove',label:'1'},
  {text:'drop',label:'2'}
 ]},
 {id:2502,entry:{h:'טִיף II',r:'I00408'},meanings:[{text:'receptacle of overflow, a stand for a portable stove',label:'',section:''}]}
],'טִיף II');
assert(stoveStand.some(group=>group.sources.some(source=>source.entry.r==='KRU07984')&&group.sources.some(source=>source.entry.r==='I00408')),'the shared Tosefta Kelim stove-stand sense should consolidate');
const dropSense=stoveStand.find(group=>group.text==='drop');
assert(dropSense&&dropSense.sources.length===1,'KRU07984 sense 2 drop must remain separate');

const tallPerson=U.merge([
 {id:2511,entry:{h:'גָּבוֹהַּ',r:'KRU03526',source:'krupnik'},meanings:[
  {text:'high, exalted',label:'1'},
  {text:'The Most High',label:'2'},
  {text:'an abnormally tall person',label:'3'}
 ]},
 {id:2512,entry:{h:'גָּבוֹהַּ',r:'C00053'},meanings:[{text:'an abnormally tall and slim person with shaking gait',label:'',section:'—2)'}]}
],'גָּבוֹהַּ');
assert(tallPerson.some(group=>group.sources.some(source=>source.entry.r==='KRU03526')&&group.sources.some(source=>source.entry.r==='C00053')),'the shared Bekhorot 45b tall-person sense should consolidate');
const divineTitle=tallPerson.find(group=>group.text==='The Most High');
assert(divineTitle&&divineTitle.sources.length===1,'the separate divine-title sense must not be absorbed into the tall-person mapping');

const hairMeaning=U.merge([
 {id:2521,entry:{h:'בִּינְתָא II',r:'KRU02652',source:'krupnik'},meanings:[
  {text:'kernel',label:'1'},
  {text:'hair',label:'2'}
 ]},
 {id:2522,entry:{h:'בִּינְתָא II',r:'B00656'},meanings:[{text:'thread, a single hair',label:'',section:'2)'}]}
],'בִּינְתָא II');
assert(hairMeaning.some(group=>group.sources.some(source=>source.entry.r==='KRU02652')&&group.sources.some(source=>source.entry.r==='B00656')),'the shared Berakhot 8a hair sense should consolidate');
const kernelSense=hairMeaning.find(group=>group.text==='kernel');
assert(kernelSense&&kernelSense.sources.length===1,'KRU02652 sense 1 kernel must remain separate');

const mixture=U.merge([
 {id:2601,entry:{h:'בִּילָה',r:'KRU02633',source:'krupnik'},meanings:[{text:'mixture',label:''}]},
 {id:2602,entry:{h:'בִּילָה',r:'B00615'},meanings:[{text:'thorough mixture, even distribution of mixed objects'}]}
],'בִּילָה');
assert(mixture.some(group=>group.sources.some(source=>source.entry.r==='KRU02633')&&group.sources.some(source=>source.entry.r==='B00615')),'the shared Rosh Hashanah 13b mixture sense should consolidate');

const romanShoes=U.merge([
 {id:2611,entry:{h:'גולגוקין',r:'KRU03814',source:'krupnik'},meanings:[{text:'Roman) shoes, which leave the toes uncovered'}]},
 {id:2612,entry:{h:'גולגוקין',r:'C00377'},meanings:[{text:'shoes'}]}
],'גולגוקין');
assert(romanShoes.some(group=>group.sources.some(source=>source.entry.r==='KRU03814')&&group.sources.some(source=>source.entry.r==='C00377')),'the shared Yerushalmi Beitzah Roman-shoes sense should consolidate');

const treading=U.merge([
 {id:2621,entry:{h:'דּוּשׁ ²',r:'KRU04973',source:'krupnik'},meanings:[
  {text:'to tread',label:'1'},
  {text:'to thresh',label:'2'}
 ]},
 {id:2622,entry:{h:'דּוּשׁ ²',r:'D00390'},meanings:[
  {text:'to thresh',section:'1)'},
  {text:'to tread upon, trample',section:'—2)'}
 ]}
],'דּוּשׁ ²');
assert(treading.some(group=>group.sources.some(source=>source.entry.r==='KRU04973')&&group.sources.some(source=>source.entry.r==='D00390')),'the shared Bava Kamma 9a treading sense should consolidate');

const wrestling=U.merge([
 {id:2631,entry:{h:'גָּשַׁשׁ',r:'KRU04675',source:'krupnik'},meanings:[
  {text:'to touch',label:'1'},
  {text:'to wrestle',label:'Hithpael'}
 ]},
 {id:2632,entry:{h:'גָּשַׁשׁ',r:'C01425'},meanings:[
  {text:'to touch a substance, to strike against',section:'1)'},
  {text:'to wrestle, fight',label:'Hithpael'}
 ]}
],'גָּשַׁשׁ');
assert(wrestling.some(group=>group.sources.some(source=>source.entry.r==='KRU04675')&&group.sources.some(source=>source.entry.r==='C01425')),'the shared Genesis Rabbah wrestling sense should consolidate');

const netMeaning=U.merge([
 {id:2701,entry:{h:'כָּמַר',r:'KRU09533',source:'krupnik'},meanings:[
  {text:'to store fruits in the ground',label:'1'},
  {text:'to lay a net',label:'2'}
 ]},
 {id:2702,entry:{h:'כָּמַר',r:'K00817'},meanings:[
  {text:'to lay a trap, net',label:'Hifil'},
  {text:'to lay a trap',label:'Hifil'}
 ]}
],'כָּמַר');
assert(netMeaning.some(group=>group.sources.some(source=>source.entry.r==='KRU09533')&&group.sources.some(source=>source.entry.r==='K00817')),'the shared Yevamot net-laying sense should consolidate');

const plantShoot=U.merge([
 {id:2711,entry:{h:'גִּיר III',r:'KRU04203',source:'krupnik'},meanings:[
  {text:'projectile',label:'1'},
  {text:'shoot (of a plant)',label:'2'}
 ]},
 {id:2712,entry:{h:'גִּיר III',r:'C00806'},meanings:[{text:'shoot',section:'—2)'}]}
],'גִּיר III');
assert(plantShoot.some(group=>group.sources.some(source=>source.entry.r==='KRU04203')&&group.sources.some(source=>source.entry.r==='C00806')),'the shared Shabbat 109b plant-shoot sense should consolidate');
const projectile=plantShoot.find(group=>group.text==='projectile');
assert(projectile&&projectile.sources.length===1,'KRU04203 sense 1 projectile must remain separate');

const camelStuff=U.merge([
 {id:2721,entry:{h:'דָּרַס',r:'KRU05539',source:'krupnik'},meanings:[
  {text:'to stamp',label:'1'},
  {text:'to press (the knife)',label:'2'},
  {text:'to throttle',label:'3'},
  {text:'to stuff',label:'4'}
 ]},
 {id:2722,entry:{h:'דָּרַס',r:'D01113'},meanings:[
  {text:'to tread, stamp',section:'1)'},
  {text:'to press',section:'—2)'},
  {text:'to throttle',section:'—3)'},
  {text:'to stuff food into the camel’s mouth',section:'—4)'}
 ]}
],'דָּרַס');
const mappedCamelGroups=camelStuff.filter(group=>group.sources.some(source=>source.entry.r==='KRU05539')&&group.sources.some(source=>source.entry.r==='D01113'));
assert.equal(mappedCamelGroups.length,4,'the three reviewed D01113/KRU05539 senses plus the exact throttle sense should consolidate separately');

const creatureMeaning=U.merge([
 {id:2801,entry:{h:'גְּוִיָּה',r:'KRU03800',source:'krupnik'},meanings:[
  {text:'creature',label:'1'},
  {text:'membrum virile',label:'2'}
 ]},
 {id:2802,entry:{h:'גְּוִיָּה',r:'C00362'},meanings:[
  {text:'inner body, creature',section:'1)'},
  {text:'membrum',section:'—2)'}
 ]}
],'גְּוִיָּה');
assert(creatureMeaning.some(group=>group.sources.some(source=>source.entry.r==='KRU03800')&&group.sources.some(source=>source.entry.r==='C00362')),'the shared Yerushalmi Berakhot creature sense should consolidate');
const membrumGroup=creatureMeaning.find(group=>group.text==='membrum virile');
assert(membrumGroup&&membrumGroup.sources.length===1,'the separate membrum sense must not be absorbed into creature');

const cheeseMeaning=U.merge([
 {id:2811,entry:{h:'חוּבָּץ II',r:'KRU06720',source:'krupnik'},meanings:[
  {text:'cheese',label:'1'},
  {text:'a mash of pressed dates',label:'2'}
 ]},
 {id:2812,entry:{h:'חוּבָּץ II',r:'H00248'},meanings:[{text:'soft cheese',section:'1)'}]}
],'חוּבָּץ II');
assert(cheeseMeaning.some(group=>group.sources.some(source=>source.entry.r==='KRU06720')&&group.sources.some(source=>source.entry.r==='H00248')),'the shared Yerushalmi Pesachim cheese sense should consolidate');
const dateMash=cheeseMeaning.find(group=>group.text==='a mash of pressed dates');
assert(dateMash&&dateMash.sources.length===1,'the separate pressed-date mash sense must remain separate');

const growHigh=U.merge([
 {id:2901,entry:{h:'גְּאִי',r:'KRU03500',source:'krupnik'},meanings:[
  {text:'to grow',label:'1'},
  {text:'to be elated, to be exalted',label:'2'}
 ]},
 {id:2902,entry:{h:'גְּאִי',r:'C00016'},meanings:[
  {text:'to grow high',section:'1)'},
  {text:'to be exalted; to be proud',section:'—2)'}
 ]}
],'גְּאִי');
assert.equal(growHigh.filter(group=>group.sources.some(source=>source.entry.r==='KRU03500')&&group.sources.some(source=>source.entry.r==='C00016')).length,2,'both numbered Targum Job/Exodus growth senses should consolidate separately');

const recoverStrong=U.merge([
 {id:2911,entry:{h:'בְּרִי',r:'KRU03320',source:'krupnik'},meanings:[{text:'to recover, to get strong',label:'2'}]},
 {id:2912,entry:{h:'בְּרִי',r:'B01237'},meanings:[{text:'to get well, strong',section:'—2)'}]}
],'בְּרִי');
assert(recoverStrong.some(group=>group.sources.some(source=>source.entry.r==='KRU03320')&&group.sources.some(source=>source.entry.r==='B01237')),'the shared recovery/health sense should consolidate');

const splitCeremonyAnatomy=U.merge([
 {id:3001,entry:{h:'גְּזוּרְתָּא',r:'KRU03954',source:'krupnik'},meanings:[
  {text:'circumcision, feast of circumcision',label:'1'},
  {text:'the circumcised membrum',label:'2'}
 ]},
 {id:3002,entry:{h:'גְּזוּרְתָּא',r:'C00536'},meanings:[
  {text:'circumcision, feast of circumcision; the circumcised membrum',section:''}
 ]}
],'גְּזוּרְתָּא');
const circumcisionSense1=splitCeremonyAnatomy.find(group=>group.sources.some(source=>source.entry.r==='KRU03954'&&source.meaning.text==='circumcision, feast of circumcision')&&group.sources.some(source=>source.entry.r==='C00536'));
const circumcisionSense2=splitCeremonyAnatomy.find(group=>group.sources.some(source=>source.entry.r==='KRU03954'&&source.meaning.text==='the circumcised membrum')&&group.sources.some(source=>source.entry.r==='C00536'));
assert(circumcisionSense1&&circumcisionSense2&&circumcisionSense1!==circumcisionSense2,'the two circumcision sub-senses must consolidate separately without swallowing each other');

const dressedSkin=U.merge([
 {id:3101,entry:{h:'אַשְׁפָּא',r:'KRU02166',source:'krupnik'},meanings:[{text:'skin'}]},
 {id:3102,entry:{h:'*אַשְׁפָּא',r:'A03336'},meanings:[{text:'dressed skin'}]}
],'אַשְׁפָּא');
assert(dressedSkin.some(group=>group.sources.some(source=>source.entry.r==='KRU02166')&&group.sources.some(source=>source.entry.r==='A03336')),'the shared hide-shavings source phrase should consolidate the dressed-skin sense');

const gemalSenses=U.merge([
 {id:3201,entry:{h:'גְּמַל',r:'KRU04385',source:'krupnik'},meanings:[
  {text:'to do one good or evil'},
  {text:'to be bestowed',label:'Ithpeal'}
 ]},
 {id:3202,entry:{h:'גְּמַל',r:'C01038'},meanings:[
  {text:'to do one good'},
  {text:'to be laden with; to be bestowed',label:'Ithpeal'}
 ]}
],'גְּמַל');
assert.equal(gemalSenses.filter(group=>group.sources.some(source=>source.entry.r==='KRU04385')&&group.sources.some(source=>source.entry.r==='C01038')).length,2,'the good-deed and bestowed senses should consolidate separately');

const dachiSenses=U.merge([
 {id:3211,entry:{h:'דחי',r:'KRU04979',source:'krupnik'},meanings:[
  {text:'to be suspended',label:'Nifal'},
  {text:'to push, to hurry'},
  {text:'to remove',label:'Hifil'}
 ]},
 {id:3212,entry:{h:'דחי',r:'D00406'},meanings:[
  {text:'to be pushed aside, suspended; to give way',label:'Nifal'},
  {text:'to push away, thrust'},
  {text:'to remove hurriedly',label:'Hifil'}
 ]}
],'דחי');
assert(dachiSenses.some(group=>group.sources.some(source=>source.entry.r==='KRU04979')&&group.sources.some(source=>source.entry.r==='D00406')),'the suspended and hurried-removal senses should consolidate with their exact alternatives');

const flaxBeating=U.merge([
 {id:3301,entry:{h:'כִּיתָּא I',r:'KRU09387',source:'krupnik'},meanings:[
  {text:'beating (of flax)',label:'1'},
  {text:'band',label:'2'}
 ]},
 {id:3302,entry:{h:'כִּיתָּא I',r:'K00643'},meanings:[{text:'beating'}]}
],'כִּיתָּא I');
assert(flaxBeating.some(group=>group.sources.some(source=>source.entry.r==='KRU09387')&&group.sources.some(source=>source.entry.r==='K00643')),'the shared Shabbat 140b flax-beating sense should consolidate');
const bandSense=flaxBeating.find(group=>group.text==='band');
assert(bandSense&&bandSense.sources.length===1,'the separate band sense must remain distinct');

const debtRemit=U.merge([
 {id:3311,entry:{h:'מָחַל',r:'KRU11063',source:'krupnik'},meanings:[
  {text:'to forgive, to pardon',label:'1'},
  {text:'to remit (a debt)',label:'2'}
 ]},
 {id:3312,entry:{h:'מָחַל',r:'M00885'},meanings:[{text:'to remit'}]}
],'מָחַל');
assert(debtRemit.some(group=>group.sources.some(source=>source.entry.r==='KRU11063')&&group.sources.some(source=>source.entry.r==='M00885')),'the shared debt-remission sense should consolidate');

const wringAndSuck=U.merge([
 {id:3321,entry:{h:'מְצִי II',r:'KRU11886',source:'krupnik'},meanings:[
  {text:'to wring out',label:'2'},
  {text:'to suck',label:'3'}
 ]},
 {id:3322,entry:{h:'מְצִי II',r:'M02309'},meanings:[
  {text:'to wring'},
  {text:'to give suck',label:'Pa.'}
 ]}
],'מְצִי II');
assert(wringAndSuck.some(group=>group.sources.some(source=>source.entry.r==='KRU11886')&&group.sources.some(source=>source.entry.r==='M02309')),'the shared wringing sense should consolidate');
const giveSuckGroup=wringAndSuck.find(group=>group.sources.some(source=>source.entry.r==='M02309'&&source.meaning.text==='to give suck'));
const suckGroup=wringAndSuck.find(group=>group.sources.some(source=>source.entry.r==='KRU11886'&&source.meaning.text==='to suck'));
assert(giveSuckGroup&&suckGroup&&giveSuckGroup!==suckGroup,'Pa. give-suck and simple suck must remain distinct');

const clapping=U.merge([
 {id:3401,entry:{h:'סִיפּוּק',r:'KRU13548',source:'krupnik'},meanings:[
  {text:'clapping of the hands',label:'1'},
  {text:'adequate power',label:'2'}
 ]},
 {id:3402,entry:{h:'סִיפּוּק',r:'O00788'},meanings:[
  {text:'clapping',section:'1)'},
  {text:'connection, affixed object, attachment',section:'—2)'}
 ]}
],'סִיפּוּק');
assert(clapping.some(group=>group.sources.some(source=>source.entry.r==='KRU13548')&&group.sources.some(source=>source.entry.r==='O00788')),'the shared Yerushalmi Beitzah clapping sense should consolidate');
const adequatePower=clapping.find(group=>group.text==='adequate power');
assert(adequatePower&&adequatePower.sources.length===1,'the separate adequate-power sense must remain distinct');

const bellClapper=U.merge([
 {id:3411,entry:{h:'עִינְבּוֹל',r:'KRU14428',source:'krupnik'},meanings:[{text:'clapper'}]},
 {id:3412,entry:{h:'עִינְבּוֹל',r:'P00605'},meanings:[{text:'clapper of a bell.'}]}
],'עִינְבּוֹל');
assert(bellClapper.some(group=>group.sources.some(source=>source.entry.r==='KRU14428')&&group.sources.some(source=>source.entry.r==='P00605')),'the shared Shabbat 58b bell-clapper sense should consolidate');

const dateCluster=U.merge([
 {id:3501,entry:{h:'קִיבּוּרָא',r:'KRU17095',source:'krupnik'},meanings:[
  {text:'coil',label:'1'},
  {text:'cluster of dates',label:'2'}
 ]},
 {id:3502,entry:{h:'קִיבּוּרָא',r:'S00855'},meanings:[{text:'cluster',section:'—2)'}]}
],'קִיבּוּרָא');
assert(dateCluster.some(group=>group.sources.some(source=>source.entry.r==='KRU17095')&&group.sources.some(source=>source.entry.r==='S00855')),'the shared cluster-of-dates sense should consolidate');
const coilSense=dateCluster.find(group=>group.text==='coil');
assert(coilSense&&coilSense.sources.length===1,'the separate coil sense must remain distinct');

const ravenCroak=U.merge([
 {id:3511,entry:{h:'קּוּרְקוּר',r:'KRU16991',source:'krupnik'},meanings:[{text:'croaking (raven)'}]},
 {id:3512,entry:{h:'קּוּרְקוּר',r:'S00645'},meanings:[{text:'croaking'}]}
],'קּוּרְקוּר');
assert(ravenCroak.some(group=>group.sources.some(source=>source.entry.r==='KRU16991')&&group.sources.some(source=>source.entry.r==='S00645')),'the shared raven-croaking sense should consolidate');













const roughStone=U.merge([
 {id:3803,entry:{h:'גְּוִיל',r:'KRU03803',source:'krupnik'},meanings:[
  {text:'rough untrimmed stone, cobble',label:'1'},
  {text:'a roll of parchment, a certain kind of parchment',label:'2'}
 ]},
 {id:364,entry:{h:'גְּוִיל',r:'C00364'},meanings:[
  {text:'a rolling stone, rough untrimmed stone, cobble',label:'1'},
  {text:'a roll of parchment',label:'—2)'}
 ]}
],'גְּוִיל');
assert.equal(roughStone.length,2,'the rough-stone sense should consolidate without absorbing the separate parchment sense');
assert(roughStone.some(group=>group.sources.length===2&&group.text.includes('rough untrimmed stone')),'both Bava Batra stone definitions should consolidate');
assert(roughStone.some(group=>group.text.includes('parchment')&&group.sources.length===2),'the separate parchment sense should remain independently available');

const bubblingForth=U.merge([
 {id:3169,entry:{h:'בִּצְבֵּץ',r:'KRU03169',source:'krupnik'},meanings:[{text:'to bubble forth, to burst forth'}]},
 {id:1075,entry:{h:'בִּצְבֵּץ',r:'B01075'},meanings:[{text:'to break through, bubble forth, burst forth'}]}
],'בִּצְבֵּץ');
assert.equal(bubblingForth.length,1,'the same bubble/burst-forth verbal sense should consolidate');
assert.equal(bubblingForth[0].sources.length,2,'both sources citing the same verbal usage should remain available');

assert.equal(U.reviewedSourceGlossPairs.size,1501,'all source-specific whole-gloss mappings must be loaded');

const houseAndPlace=U.merge([
 {id:2301,entry:{h:'בֵּי',r:'KRU02534',source:'krupnik'},meanings:[
  {text:'house',label:'2'},
  {text:'place',label:'3'}
 ]},
 {id:2302,entry:{h:'בֵּי',r:'B00536'},meanings:[
  {text:'house of, school of; home, place of',label:'',section:'—4)'}
 ]}
],'בֵּי');
assert.equal(houseAndPlace.length,2,'the house-of and place-of senses must remain separate');
const houseOfGroup=houseAndPlace.find(group=>group.text.toLowerCase().includes('house'));
const placeOfGroup=houseAndPlace.find(group=>group.text.toLowerCase().includes('place'));
assert(houseOfGroup&&houseOfGroup.sources.length===2,'the house-of sense should consolidate with Krupnik sense 2');
assert(placeOfGroup&&placeOfGroup.sources.length===2,'the place-of sense should consolidate with Krupnik sense 3');
assert.notEqual(houseOfGroup,placeOfGroup,'the two numbered senses must not collapse into one');

const rollIn=U.merge([
 {id:2311,entry:{h:'פַּלְפֵּל II',r:'KRU15603',source:'krupnik'},meanings:[{text:'to roll',label:''}]},
 {id:2312,entry:{h:'פַּלְפֵּל II',r:'Q01116'},meanings:[
  {text:'to roll in, cover with',label:'',section:''},
  {text:'to roll oneself',label:'Ithpalp. אִתְפַּלְפֵּל',section:''}
 ]}
],'פַּלְפֵּל II');
const rollInGroup=rollIn.find(group=>group.sources.some(source=>source.entry.r==='KRU15603')&&group.sources.some(source=>source.entry.r==='Q01116'));
assert(rollInGroup,'the shared Targum Job XVI, 15 rolling sense should consolidate');
assert.equal(rollInGroup.sources.length,2,'both original rolling source records must remain available');
const reflexiveRoll=rollIn.find(group=>group.text==='to roll oneself');
assert(reflexiveRoll&&reflexiveRoll.sources.length===1,'the separate reflexive rolling sense must remain independent');


const pourAndEmpty=U.merge([
 {id:2101,entry:{h:'זָלַף',r:'KRU06469',source:'krupnik'},meanings:[{text:'to empty',label:'2'}]},
 {id:2102,entry:{h:'זָלַף',r:'G00500'},meanings:[
  {text:'to pour, empty over',label:'',section:'1)'},
  {text:'to sprinkle',label:'',section:'—2)'}
 ]}
],'זָלַף');
const emptyingGroup=pourAndEmpty.find(group=>group.sources.some(source=>source.entry.r==='KRU06469')&&group.sources.some(source=>source.entry.r==='G00500'));
assert(emptyingGroup,'the shared Toh. X, 7 emptying sense should consolidate');
assert.equal(emptyingGroup.sources.length,2,'both original emptying source records must remain available');
const sprinkleGroup=pourAndEmpty.find(group=>group.text==='to sprinkle');
assert(sprinkleGroup&&sprinkleGroup.sources.length===1,'the separate Jastrow sprinkling sense must remain independent');


const likenessVariant=U.merge([
 {id:1100,entry:{h:'דִּכְוָת',r:'KRU05268',source:'krupnik'},meanings:[{text:'like, as',label:''}]},
 {id:1101,entry:{h:'דִּכְוָת',r:'D00769'},meanings:[{text:'the like of, resemblance, appearance',label:''}]}
],'דִּכְוָת');
assert.equal(likenessVariant.length,1,'the same likeness meaning should consolidate across its prepositional and nominal wording');
assert.equal(likenessVariant[0].sources.length,2,'both source records must remain accessible');


const lastReviewedSemanticFixtures=[
 {word:'נָהַג',kr:'KRU12418',jr:'N00250',k:'to conduct o. s.',j:'to lead, conduct; to demean one’s self; to be guided by, be wont to; to apply, be practiced'},
 {word:'מַעֲמָד',kr:'KRU11796',jr:'M02143',k:'in the presence of',j:'presence'},
 {word:'חָבַק',kr:'KRU06638',jr:'H00104',k:'to embrace one another',j:'to embrace, press, fasten.'}
];
for(const [n,item] of lastReviewedSemanticFixtures.entries()){
 const groups=U.merge([
  {id:1000+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:1001+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed semantic equivalence should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'both dictionary sources must be retained: '+item.jr+' / '+item.kr);
}


const finalReviewedGlossVariants=[
 {word:'דִּין',kr:'KRU05163',jr:'D00634',k:'to have a law-suit',j:'to argue, dispute, have a law-suit with'},
 {word:'מְטֵי',kr:'KRU11129',jr:'M00995',k:'to reach, to arrive',j:'to arrive at; to obtain; to happen to'},
 {word:'חָלַק',kr:'KRU07227',jr:'H01112',k:'to differ with',j:'to differ.'},
 {word:'תָּבַע',kr:'KRU19569',jr:'V00067',k:'to sue, to ask for',j:'to ask, claim, summon'},
];
for(const [n,item] of finalReviewedGlossVariants.entries()){
 const groups=U.merge([
  {id:900+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:901+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed source-level variant should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'the source pair must be retained: '+item.jr+' / '+item.kr);
}


const finalSemanticFixtures=[
 {word:'יֵבָא',kr:'KRU08390',jr:'J00028',k:'it corresponds to',j:'it agrees with, corresponds to'},
 {word:'נוֹחַ II',kr:'KRU12467',jr:'N00343',k:'good, better (for)',j:'it is good'},
 {word:'גָּרַע I',kr:'KRU04637',jr:'C01379',k:'to deduct from',j:'to scrape off, to diminish, deduct'},
 {word:'חֲתַם',kr:'KRU07673',jr:'H01900',k:'to close, to end',j:'to close a benediction'}
];
for(const [n,item] of finalSemanticFixtures.entries()){
 const groups=U.merge([
  {id:800+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:801+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed semantic equivalent should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'both original dictionary sources must be preserved: '+item.jr+' / '+item.kr);
}


const finalReviewedAlternativeFixtures=[
 {word:'רְחֵם',kr:'KRU18096',jr:'T00517',k:'to have pity',j:'to have compassion on, pity'},
 {word:'מוּקְצֶה',kr:'KRU10885',jr:'M00596',k:'an animal set aside for a sacrifice',j:'an animal set aside'},
 {word:'לָקִיט II',kr:'KRU10422',jr:'L00689',k:'bass-relief',j:'pinched out, chiselled, in bass-relief'},
 {word:'טְרַף I',kr:'KRU08326',jr:'I00860',k:'to knock',j:'to knock at, shake, rap'}
];
for(const [n,item] of finalReviewedAlternativeFixtures.entries()){
 const groups=U.merge([
  {id:700+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:701+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed semantic alternative should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'both original sources must be retained: '+item.jr+' / '+item.kr);
}


const additionalReviewedAlternativeFixtures=[
 {word:'גֵּירוּמִים',kr:'KRU04213',jr:'C00821',k:'customary addition to weight or measure',j:'that which goes along, customary addition to weight'},
 {word:'גַּמְזוּז',kr:'KRU04374',jr:'C01015',k:'a fig ripened through caprification',j:'a fig or carob ripened through caprification'},
 {word:'דִּיאַטְרִיטָא',kr:'KRU05017',jr:'D00453',k:'cut glass vessels',j:'cut or engraved glass vessels'},
 {word:'לוֹפְיָן',kr:'KRU10126',jr:'L00307',k:'one having thick eye-brows',j:'one having thick and connected eye-brows'},
 {word:'עוֹנָה I',kr:'KRU14250',jr:'P00294',k:'a period of twelve hours',j:'‘Onah, a period of twelve astronomical hours, one half of the natural day and of the natural night'},
 {word:'נְטוּלָה',kr:'KRU12583',jr:'N00545',k:'an animal in whose body an organ is found to be absent or destroyed',j:'the case of an animal in whose body an organ is found to be absent'},
 {word:'תַּכְבְּרָא',kr:'KRU19830',jr:'V00526',k:'the body of an animal stuffed with its loose pieces and roasted',j:'the body of an animal stuffed with its loose pieces'}
];
for(const [n,item] of additionalReviewedAlternativeFixtures.entries()){
 const groups=U.merge([
  {id:600+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:601+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed expanded alternative should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'both original sources must be retained: '+item.jr+' / '+item.kr);
}
assert.equal(U.alternativeMatchKey('conqueror!','conqueror!').key,U.alternativeMatchKey('conqueror','conqueror').key,'terminal punctuation must not prevent an otherwise identical gloss match');
assert.equal(U.alternativeMatchKey('in ecstacy ?','in ecstacy ?').key,U.alternativeMatchKey('in ecstacy','in ecstacy').key,'whitespace before terminal punctuation must not change the alternative key');

const reviewedAlternativeFixtures=[
 {word:'סְקוֹרְטְיָא',kr:'KRU13933',jr:'O01464',k:'leather apron',j:'leather coat; also leather apron.',extra:'leather coat'},
 {word:'שַׁרְגִּיגָא',kr:'KRU19454',jr:'U01930',k:'easily enticed',j:'one easily enticed, simple'},
 {word:'שָׁתַת II',kr:'KRU19540',jr:'U02141',k:'to lay the foundation',j:'to lay the foundation of, start'},
 {word:'תּוֹסְפָאָה',kr:'KRU19659',jr:'V00245',k:'one who writes plene',j:'one who uses the vowel letters freely, who writes plene'},
 {word:'אַכְסָרָה',kr:'KRU01153',jr:'A01744',k:'in the lump',j:'in a lump, on measuring by sight.'}
];
for(const [n,item] of reviewedAlternativeFixtures.entries()){
 const groups=U.merge([
  {id:500+n*2,entry:{h:item.word,r:item.kr,source:'krupnik'},meanings:[{text:item.k,label:''}]},
  {id:501+n*2,entry:{h:item.word,r:item.jr},meanings:[{text:item.j,label:''}]}
 ],item.word);
 const matched=groups.find(group=>group.sources.some(source=>source.entry.r===item.kr)&&group.sources.some(source=>source.entry.r===item.jr));
 assert(matched,'reviewed source alternative should consolidate: '+item.jr+' / '+item.kr);
 assert.equal(matched.sources.length,2,'both source records must remain attached: '+item.jr+' / '+item.kr);
 if(item.extra)assert(groups.some(group=>group.text===item.extra&&group.sources.length===1),'an unmatched distinct semicolon sense must remain separate: '+item.jr);
}

const alternativeScoped=U.merge([
 {id:301,entry:{h:'גָּנַח',r:'KRU04451',source:'krupnik'},meanings:[{text:'to sigh heavily under an attack of angina pectoris, to expectorate',label:''}]},
 {id:302,entry:{h:'גָּנַח',r:'C01128'},meanings:[
  {text:'to sigh heavily under an attack of angina pectoris',label:''},
  {text:'to cough and spit blood',label:''}
 ]}
],'גָּנַח');
assert.equal(alternativeScoped.length,2,'comma-listed gloss alternatives must stay within their semicolon-delimited sense');
const matchedSigh=alternativeScoped.find(group=>group.text.includes('to sigh heavily under an attack of angina pectoris'));
const jastrowOtherSense=alternativeScoped.find(group=>group.text==='to cough and spit blood');
assert.equal(matchedSigh.sources.length,2,'the matched sense must retain both dictionary sources');
assert(matchedSigh.text.includes('to expectorate'),'the rest of the original comma-listed Krupnik gloss must remain with its sense');
assert.equal(jastrowOtherSense.sources.length,1,'the second Jastrow sense must remain separate');
assert.equal(matchedSigh.sources.find(source=>source.entry.r==='KRU04451').meaning.text,'to sigh heavily under an attack of angina pectoris, to expectorate','More detail must retain the full original Krupnik gloss');

// Semicolons mark distinct senses; comma-listed alternatives within each
// sense stay together and are consolidated against their matching source gloss.
const semicolonSenses=U.merge([
 {id:311,entry:{h:'גְּזוּרְתָּא',r:'KRU03954',source:'krupnik'},meanings:[
  {text:'circumcision, feast of circumcision',label:''},
  {text:'the circumcised membrum',label:''}
 ]},
 {id:312,entry:{h:'גְּזוּרְתָּא',r:'C00536'},meanings:[
  {text:'circumcision, feast of circumcision; the circumcised membrum',label:''}
 ]}
],'גְּזוּרְתָּא');
assert.equal(semicolonSenses.length,2,'semicolon-separated meanings must remain distinct');
assert.equal(semicolonSenses.find(group=>group.text.includes('circumcision')).sources.length,2,'the first comma-listed sense must consolidate');
assert.equal(semicolonSenses.find(group=>group.text==='the circumcised membrum').sources.length,2,'the second semicolon-separated sense must consolidate separately');



// Exact gloss-list equivalence is normalized for punctuation, ordering,
// articles, and coordinated infinitive markers without using word overlap.
const formatOnly=U.merge([
 {id:205,entry:{h:'גדע',r:'KRU-FMT-1'},meanings:[{text:'to cut, chop, lop off',label:''}]},
 {id:206,entry:{h:'גדע',r:'FMT-1'},meanings:[{text:'to cut, to chop, to lop off.',label:''}]}
],'גדע');
assert.equal(formatOnly.length,1,'punctuation and coordinated infinitive formatting must not create duplicate meanings');
assert.equal(formatOnly[0].sources.length,2,'format-only consolidation must preserve both source records');
assert.equal(U.canonicalGlossKey('to cut, chop, lop off'),U.canonicalGlossKey('to cut; to chop; to lop off.'));
assert.equal(U.canonicalGlossKey('bank, alluvial ground'),U.canonicalGlossKey('alluvial ground; bank'));
assert.equal(U.canonicalGlossKey('to plane, make thin, weaken'),U.canonicalGlossKey('to make thin, to weaken, to plane'),'the order of equivalent alternatives and repeated infinitive markers must not create duplicate meanings');
assert.notEqual(U.canonicalGlossKey('to be cut'),U.canonicalGlossKey('to cut'),'passive and active infinitives must remain distinct');
assert.equal(U.canonicalGlossKey('to be rolled up, folded'),U.canonicalGlossKey('to be rolled up, to be folded'),'coordinated passive infinitives may omit the repeated auxiliary');

assert.notEqual(U.canonicalGlossKey('to lament'),U.canonicalGlossKey('lament'),'a single infinitive must remain distinct from a noun/adjective');
assert.notEqual(U.canonicalGlossKey('father’s brother'),U.canonicalGlossKey('brother’s father'),'word order inside a meaning must remain significant');
assert.notEqual(U.canonicalGlossKey('charge, fee'),U.canonicalGlossKey('charge, accusation'),'a shared word must not equate different gloss lists');

// Similar words outside the curated synonym list must not be enough.
const unreviewedPartOverlap=U.merge([
 {id:203,entry:{h:'קם'},meanings:[{text:'charge, fee',label:''}]},
 {id:204,entry:{h:'קם'},meanings:[{text:'charge, accusation',label:''}]}
],'קם');
assert.equal(unreviewedPartOverlap.length,2,'an arbitrary shared word must not merge distinct senses');




// Third manually reviewed tranche: forty equivalent gloss pairs from the regenerated inventory.
const thirdReviewedEquivalences=[["KRU04498","C01187","roaring, crying","roaring, crying in agony"],["KRU04774","D00108","to put up a flag","to put up a flag, to signalize"],["KRU04953","D00363","present, gift","present, honorary gift"],["KRU05244","D00741","removal of ashes","removal of ashes, cleaning"],["KRU05314","D00833","sparsely planted","thin, sparsely planted"],["KRU05517","D01078","to scatter, to winnow","to scatter, strew; to winnow"],["KRU06195","F00083","rose-colored wool","rose-colored, red wool"],["KRU06284","G00145","to remove, to shake","to move, shake; to remove."],["KRU08318","I00849","worker in copper","worker in copper, bronze"],["KRU08375","J00013","right, nice","fitting, right, nice"],["KRU08593","J00287","single, lonely","singular, single, lonely"],["KRU08889","J00681","inhabited land","settlement, inhabited land"],["KRU09098","K00243","to scald, to cauterize","to sear, cauterize; to scald"],["KRU09573","K00860","to grow smaller","to grow smaller, to contract"],["KRU09573","K00860","to form a recess in a wall","to form a recess"],["KRU09602","K00906","with a deformed hip","an animal with a deformed hip"],["KRU09762","K01117","priestly division","band, priestly division"],["KRU09827","K01227","a fenced in plantation","a plantation fenced in from all sides"],["KRU09881","K01325","to grow better","to grow better, improve"],["KRU09896","K01347","Biblical verse","Biblical verse, passage"],["KRU09989","L00061","edge, rim","vertical rim, edge"],["KRU09985","L00411","fanning a flame","blowing, fanning a flame"],["KRU10294","L00548","to mix, to beat","to mix thoroughly, to beat"],["KRU10423","L00690","harvesting, picking","picking, collecting, harvesting."],["KRU10429","L00696","a small coin","a very small copper coin"],["KRU10473","M00015","opening, window","light-hole, opening, window."],["KRU10565","M00113","to dissolve, to steep","to soften, dissolve, steep"],["KRU10781","M00442","leaves of onions","leaves of onions, leek"],["KRU10791","M00461","the right conduct","the better, the right conduct"],["KRU10822","M00505","stuffed meat","stuffing, stuffed meat"],["KRU10875","M00582","hot spring","the hot spring of Tiberias"],["KRU11058","M00877","blotting out","rubbing, blotting out"],["KRU11169","M01058","capital, metropolis","metropolis, capital; city"],["KRU11240","M01149","reduction to poverty","decline, reduction to poverty"],["KRU11800","M02148","handle of the plough","handle of the plough; coulter"],["KRU12296","M03105","firm solution","a firm, decided solution"],["KRU12324","N00056","mean person","mean person, scamp."],["KRU12403","N00219","dowry, a bride’s outfit","a bride’s outfit"],["KRU12425","N00261","granted, admitted","let it be, granted, admitted"],["KRU12466","N00341","to be laid down","to be laid down, placed"]];
for(const [kr,jr,kg,jg] of thirdReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'third-tranche mapping missing: '+jr+' / '+kr);
}








// Tenth reviewed tranche: twenty-five same-sense lexical and grammatical variants.
const tenthReviewedEquivalences=[["KRU04566","C01270","fringe","that which is combed, fringe"],["KRU04578","C01320","to incite, to stir up","to incite"],["KRU04694","D00017","to flow","to flow"],["KRU04712","D00027","a species of doves","doves"],["KRU04721","D00037","to overflow","to drip, overflow"],["KRU04733","D00052","bee-hive","bee-swarm, bee-hive"],["KRU04747","D00073","to glue","to paste, glue"],["KRU04747","D00073","to be attached to","to be attached, join"],["KRU04748","D00074","glue","glue, paste"],["KRU04755","D00082","field","pasture, field"],["KRU04815","D00164","two","two, double"],["KRU04818","D00168","mail-carrier","mail-carrier, despatch-bearer"],["KRU05023","D00170","to flow","to flow, drip"],["KRU04830","D00184","to be troubled","to be anxious, troubled"],["KRU04835","D00190","simile","simile, illustration"],["KRU05061","D00236","grief","grief, affliction"],["KRU04867","D00235","sad","sad, depressed"],["KRU04927","D00326","exactness","exactness, minuteness"],["KRU04941","D00341","to dwell","to reside, dwell"],["KRU04945","D00350","load","burden, load"],["KRU04987","D00408","suspension","postponement, suspension"],["KRU04994","D00411","to frighten","to frighten, scare"],["KRU04999","D00426","God-fearing","God-fearing, conscientious"],["KRU05016","D00450","edict","edict, ordinance"],["KRU05024","D00462","gonorrhoea","flux, gonorrhoea"]];
for(const [kr,jr,kg,jg] of tenthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'tenth-tranche mapping missing: '+jr+' / '+kr);
}

// Ninth reviewed tranche: twenty-five straightforward lexical and explanatory variants.
const ninthReviewedEquivalences=[["KRU01183","A01787","deity","Deity, divinity"],["KRU01222","A01866","strength","strength, force"],["KRU01201","A01923","in Greek","Hellenic, in Greek"],["KRU01286","A01961","womb","womb, mouth of the womb"],["KRU01352","A02058","middle","central, middle"],["KRU01408","A02139","lighting","lighting, illumination"],["KRU01527","A02316","wife","woman, wife"],["KRU01542","A02346","station","resting station"],["KRU01551","A02376","garment","robe, garment"],["KRU01588","A02428","physician","physician, surgeon;"],["KRU01590","A02432","recovery","cure, recovery"],["KRU01598","A02444","gathering","gathering, assembly"],["KRU01607","A02457","consent","consent, agreement"],["KRU01608","A02458","croup","choking, croup"],["KRU01614","A02466","support","support, reliance"],["KRU01617","A02468","granary","store-house, granary."],["KRU01618","A02469","thorn-bush","thorn-bush, bramble"],["KRU01664","A02555","officer","Roman officer"],["KRU01666","A02558","road, way","road"],["KRU01702","A02620","Apulia in Italy","Apulia"],["KRU01748","A02687","even, even if","even if, although, even"],["KRU01780","A02728","to turn, reverse","to turn"],["KRU01889","A02883","prosperity","success, prosperity"],["KRU00554","A03057","hammock","cradle, hammock"],["KRU02160","A03321","setting","fitting, setting"]];
for(const [kr,jr,kg,jg] of ninthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'ninth-tranche mapping missing: '+jr+' / '+kr);
}

// Eighth reviewed tranche: twenty-nine source-scoped equivalents from the next inventory page.
const eighthReviewedEquivalences=[["KRU02353","B00211","mat","a mat of reeds"],["KRU02511","B00495","receptacles","column-like receptacles"],["KRU03264","B01166","intimate","intimate, familiar"],["KRU03295","B01205","cover","wrapper, cover"],["KRU03562","C00096","the camel's hump","hump."],["KRU03915","C00491","a trap or cage","a trap"],["KRU04005","C00594","imper. burn them","burn them"],["KRU04624","C01357","document","bond, document"],["KRU04631","C01369","gramma, scrupulum","gramma"],["KRU04905","D00293","measure","keg, measure"],["KRU06732","H00275","a species of thistles","thistles"],["KRU07817","I00186","shade","shade, shadow"],["KRU08197","I00678","a heated tile","tile;"],["KRU08270","I00772","inflammation","an eruption, inflammation"],["KRU08896","J00690","ballast-stones","anchor, ballast-stones"],["KRU09221","K00405","embroidery","embroidery, design"],["KRU09873","K01304","to prosper","to do well, prosper"],["KRU10755","M00400","pivot","pivot, hinge"],["KRU11876","M02288","wrangler","wrangler, hair-plucker"],["KRU15129","Q00313","quarry","stone-breaking, quarry"],["KRU16363","R00276","thirsty","parched, thirsty."],["KRU19559","V00045","Thebaic","Thebaic cubit"],["KRU00082","A00120","want","want, distress"],["KRU00538","A00842","evening","twilight, evening"],["KRU00835","A01302","the land Elam","Elam"],["KRU00787","A01316","hind","hind, roe"],["KRU00863","A01342","day","day time"],["KRU00875","A01364","yes","yes, indeed"],["KRU00900","A01406","prohibition","prohibition, interdict;"]];
for(const [kr,jr,kg,jg] of eighthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'eighth-tranche mapping missing: '+jr+' / '+kr);
}

// Seventh reviewed tranche: fifteen additional equivalent explanatory gloss variants.
const seventhReviewedEquivalences=[["KRU20038","V00892","to remove obstacles","to remove obstacles, clear"],["KRU20048","V00912","joists, ceiling","roofing, ceiling, joists"],["KRU20107","V01008","fall, ruin","sinking, fall, ruin"],["KRU03924","C00503","lump, clod, ball","something substantial, lump, clod, ball"],["KRU04563","C01266","a certain reddish clay (also used as medicine)","a certain reddish clay"],["KRU08853","J00633","going down, fall","going down, fall, decline, degradation."],["KRU13401","O00535","common meal, picnic","sending provisions for a common meal, picnic"],["KRU16140","Q02072","plain, a matter of course","plain, self-evident truth; is it not a matter of course?"],["KRU17675","S01941","persons called up to read from the Torah","persons called up to read from the Scriptures"],["KRU10850","M00548","Musaf, additional offering and prayer on Sabbath and festive days","Musaf, additional offering, additional prayer"],["KRU15903","Q01646","a declaration that the law of limitation by the entrance of the Sabbatical year shall not apply to the loans to be transacted","prosbul, a declaration made in court, before the execution of a loan, to the effect that the law of limitation by the entrance of the Sabbatical year shall not apply to the loan to be transacted"],["KRU03757","C00312","thumb, great toe Daumen, grosse Zehe","thumb, great toe"],["KRU03767","C00322","a subterranean thunder, earthquake","an abrupt sound, a subterranean thunder, earthquake, rumbling"],["KRU11781","M02117","a paste made of flour","a paste made of flour on which boiling water is poured"],["KRU14332","P00470","to put on an upper garment","to wrap one’s self up, to put on an upper garment"]];
for(const [kr,jr,kg,jg] of seventhReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'seventh-tranche mapping missing: '+jr+' / '+kr);
}

// Sixth reviewed tranche: twenty-nine additional source-verified equivalent glosses.
const sixthReviewedEquivalences=[["KRU12540","N00459","to damage, to injure","to hurt, injure, damage"],["KRU12623","N00596","illicit intercourse","lewdness, illicit intercourse"],["KRU12780","N00871","loss of courage","melting, loss of courage"],["KRU12821","N00934","test, temptation","trial, test; temptation"],["KRU12884","N01064","to squirt into the mouth","to blow, squirt into the mouth"],["KRU12915","N01105","uninterrupted flow of a liquid","uninterrupted flow"],["KRU13057","N01338","to move, to slip","to slip, glide, move"],["KRU13299","O00364","evil habit, practice","evil habit"],["KRU13379","O00502","to strike, to slap","to strike sideways, slap"],["KRU13445","O00604","signet ring","seal, signet ring"],["KRU13467","O00642","hope, prospect","what is looked for, prospect, hope"],["KRU13573","O00831","drawing lines","drawing lines, ruling"],["KRU13868","O01349","to scrape together","to scrape together, collect"],["KRU13969","O01531","to draw lines","to rule, draw lines"],["KRU14026","O01659","Seraphim, angels","Seraphim, ministering angels"],["KRU14046","O01698","closure, cover","closing, closure, cover"],["KRU14204","P00204","greater importance","greater importance, gravity"],["KRU14478","P00680","mixture, conjunction","interweaving, mixture, conjunction"],["KRU14726","P01114","to be hard, sapless","to be hard, dry; sapless"],["KRU15229","Q00486","to hollow out","to hollow out, dig"],["KRU15253","Q00517","stout, fattened","fat, fattened, stout"],["KRU15821","Q01496","to open forcibly","to tear open, open forcibly"],["KRU15988","Q01801","flying off","flight, flying off"],["KRU15994","Q01810","rending of garments","tearing, rending of garments"],["KRU16113","Q02021","to be kept away","to be separated, kept away"],["KRU16117","Q02033","branching off","separation, branching off"],["KRU16426","R00403","flake of wool","flake of wool, hatchelled wool"],["KRU16621","R00800","refining pot","refining pot, crucible"],["KRU16084","Q01976","face, visage","face, visage, front"]];
for(const [kr,jr,kg,jg] of sixthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'sixth-tranche mapping missing: '+jr+' / '+kr);
}

// Fifth reviewed tranche: twenty-two additional conservative equivalences from the refreshed queue.
const fifthReviewedEquivalences=[["KRU09193","K00352","of Cyprus","Cyprus"],["KRU11185","M01077","a woman’s protest against a marriage contracted during her minority","a woman’s protest against a marriage contracted during her minority, annulment of marriage"],["KRU04347","C00977","to dig out, to engrave, to shape","to dig out, engrave; to shape, form"],["KRU09167","K00309","the lower part of the winnowing shovel","receiver, the lower part of the winnowing shovel"],["KRU03211","B01123","cleaving, cleft, log","cleaving, cleft; that which is cloven, a log."],["KRU03320","B01236","to recover, to get strong","to get well, recover; to be strong"],["KRU03732","C00283","border of the field, ridge","border of the field, balk, ridge."],["KRU13305","O00377","a garment made of goat-skin","a garment made of goat-skin with the hair on"],["KRU15271","Q00547","to give leave, to let go","to dismiss, give leave, let go"],["KRU15536","Q00997","to vomit, to give out","to discharge, vomit, give out"],["KRU19376","U01786","to discharge, to pour out","to pour out, run, discharge"],["KRU03647","C00205","heaped (measure)","liberal, heaped measure"],["KRU16876","S00439","powdered lime","powdered lime, plaster"],["KRU01348","A02054","Roman Emperor","commander, Roman Emperor"],["KRU02106","A03232","A perforated vessel, clepsydra","a perforated vessel"],["KRU03082","B01035","habitual kicker","habitual kicker, butting"],["KRU03083","B01037","to pray, to ask for mercy","to ask, pray"],["KRU03641","C00198","incision in the flesh","incision in the flesh, wounding"],["KRU03852","C00423","glowing coal","burning, glowing coal"],["KRU03882","C00455","to bung, to cork","to squeeze, cork, bung"],["KRU04381","C01022","full draught","quaffing, full draught"],["KRU09492","K00771","fine cloaks for women","fine cloaks"]];
for(const [kr,jr,kg,jg] of fifthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'fifth-tranche mapping missing: '+jr+' / '+kr);
}

// Fourth reviewed tranche: the letter name is a spelling/transliteration variant.
const fourthReviewedEquivalences=[["KRU14410","P00548","the letter Ayin","the letter ʿAyin"]];
for(const [kr,jr,kg,jg] of fourthReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'fourth-tranche mapping missing: '+jr+' / '+kr);
}

// Second manually reviewed candidate tranche: equivalent source senses only.
const secondReviewedEquivalences=[["KRU03864","C00435","spiral form, writing in spiral form","spiral form"],["KRU09831","K01231","a row of vines","a row of vines in a vineyard"],["KRU17752","S02086","a covered vehicle","a covered arched vehicle"],["KRU00419","A00635","air, space","empty space, air"],["KRU01195","A01811","born in month of Elul","born in Elul."],["KRU01468","A02237","of cast metal","made of cast metal"],["KRU01580","A02415","military commander","military commander, general"],["KRU01594","A02437","uncoined metal","uncoined metal, bulion"],["KRU02386","B00269","ravenous hunger","ravenous hunger, bulimy"],["KRU03035","B01003","to be sweet, pleasant","to be sweet, pleasant, pleasing"],["KRU03035","B01003","to grow better","to grow better, improve"],["KRU03331","B01252","rebellion, defiance","rebellion, defiance of the law"],["KRU03376","B01317","euph: white cataract","white cataract"],["KRU03416","B01349","delicate food","delicate food, dainty."],["KRU03526","C00053","high, exalted","high, exalted, elevated"],["KRU03656","C00217","heaped (measure)","heaped, liberal measure"],["KRU03670","C00231","to be cut off","to be cut off, lopped"],["KRU03830","C00398","a shapeless mass","a rolled up, shapeless mass"],["KRU04203","C00807","direct consequence of an act","direct consequence"],["KRU04312","C00931","country of the Gauls","Gaul, country of the Gauls"],["KRU04336","C00962","untrimmed stone","untrimmed stone, cobble"],["KRU04342","C00970","euphem. a menstruous woman","a menstruous woman"],["KRU04377","C01022","full draught","quaffing, full draught"],["KRU04875","D00246","dux, chief, commander","dux, commander"],["KRU04874","D00250","teacher’s platform","teacher’s platform, pulpit"],["KRU04950","D00357","sediment, lees","sediment, lees, dregs"],["KRU05181","D00656","letter, document","official document, letter"],["KRU05472","D01078","to winnow, to scatter","to scatter, strew; to winnow"],["KRU06437","G00452","privilege, benefit","advantage, privilege, benefit"],["KRU06543","G00649","to be accounted, to be converted into a loan","to be converted into a loan"],["KRU06557","G00671","coat of mail","coat of mail, armour"],["KRU06828","H00444","to make evident, to prove","to make evident"],["KRU07362","H01336","to be put to shame","to be reviled, put to shame"],["KRU07455","H01516","to pick one’s teeth","to pick the teeth"],["KRU07731","I00078","to mention explicitly","to specify, mention explicitly"],["KRU07798","I00156","roasted meat","roast, roasted meat."],["KRU07816","I00183","secret place","secret, hiding place"],["KRU08187","I00662","of secondary import","attachment, of secondary import"],["KRU08257","I00759","a head cover","t’ratin, a head cover."],["KRU08366","J00013","nice, right","fitting, right, nice"],["KRU08802","J00557","to set on fire","to set on fire, burn"],["KRU09184","K00337","a small stove","a small stove, brazier"],["KRU09242","K00438","a vessel for pressing of olives","a vessel for olives"],["KRU09347","K00583","shame, putting to shame","putting to shame; disgrace, shame"],["KRU09488","K00760","rule, principle","general rule, principle"]];
for(const [kr,jr,kg,jg] of secondReviewedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'second-tranche mapping missing: '+jr+' / '+kr);
}

// 28 additional reviewed source-scoped Jastrow/Krupnik equivalences.
const addedEquivalences=[["KRU08934","J00748","a person having an additional limb","additional, a person having an additional limb"],["KRU09509","K00789","how! how many! how much!","how much?, how many?"],["KRU09509","K00789","how! how many! how much!","how!, how many!, how much!"],["KRU16068","Q01943","to collect payment","to collect payment from"],["KRU17577","S01744","mimic intimation","mimic intimation of"],["KRU07227","H01112","to be divided","to be divided up"],["KRU09272","K00475","as, like","like"],["KRU09272","K00475","so, thus","thus"],["KRU12833","N00958","to be offered","to be offered up"],["KRU14105","P00071","In Hebrew","Hebrew"],["KRU14624","P00882","standing","standing, standing up"],["KRU18252","T00809","to lift","to lift up"],["KRU19228","U01473","one eighth","eighth; one eighth"],["KRU04364","C00998","to stammer, to hesitate (to speak with an expression of uncertainty or of scruple)","to hesitate, stammer, to speak with an expression of uncertainty"],["KRU16736","S00192","to wash hands and feet to a sacred act","to wash hands and feet prior to a sacred act"],["KRU03201","B01112","to search, to investigate, to find out","to search, investigate, examine, find out"],["KRU08263","I00762","to cut out edges","to cut out edges, to pink."],["KRU03599","C00144","heap, pile, mound","heap of stones, pile, mound"],["KRU03657","C00220","leader of a blind man","staff, leader of a blind man"],["KRU03920","C00498","circle, meeting court","circle, meeting, court-room, court"],["KRU04328","C00953","stillness of wind and wave","calm, stillness of wind and wave"],["KRU05603","E00046","payment for a thing included in the bargain (and not mentioned)","payment for a thing included in the bargain"],["KRU11056","M00873","divided off space","divided off space, compartment"],["KRU11447","M01511","place for drawing water","place for drawing water, well"],["KRU13313","O00393","metal spike of the spear","metal spike at the butt-end of the spear"],["KRU15157","Q00363","large baking oven","a stationary, large baking oven"],["KRU19917","V00683","pillars of the framework of a lantern","the pillars supporting the framework of a lantern"],["KRU08356","I00909","a sale on time at a price higher than the seller would take if he sold for cash","deaf or silent usury, tarsha, a sale on time at a price higher than the seller would take if he sold for cash"],["KRU19309","U01649","the seven letters which require crownlets in the Pentateuch scrolls","the seven letters which require crownlets"]];
function normalizeReviewed(value){return String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');}
for(const [kr,jr,kg,jg] of addedEquivalences){
 const ids=[kr,jr].sort().join('|');
 const glosses=[normalizeReviewed(kg),normalizeReviewed(jg)].sort().join(' | ');
 assert(U.reviewedSourceGlossPairs.has(ids+'::'+glosses),'reviewed mapping missing: '+jr+' / '+kr);
}


const consolidatedTalkVerbs=U.merge([
 {id:401,entry:{h:'לִמְלֵם',r:'KRU10334',source:'krupnik'},meanings:[{text:'to murmur, to talk against',label:''}]},
 {id:402,entry:{h:'לִמְלֵם',r:'L00577',source:'jastrow'},meanings:[{text:'to talk against, murmur, sneer',label:''}]}
],'למלם');
assert.equal(consolidatedTalkVerbs.length,1,'both individually reviewed talk-verb alternatives should consolidate as one sense');
assert.equal(consolidatedTalkVerbs[0].sources.length,2,'the consolidated talk-verb sense must retain both dictionary sources');
assert(consolidatedTalkVerbs[0].text.includes('sneer'),'unmatched synonyms from the original comma-listed sense must remain visible');

const twoLaazSenses=U.merge([
 {id:403,entry:{h:'לַעַז',r:'KRU10364',source:'krupnik'},meanings:[{text:'foreign tongue, Greek',label:'1'},{text:'evil talk',label:'2'}]},
 {id:404,entry:{h:'לַעַז',r:'L00604',source:'jastrow'},meanings:[{text:'foreign tongue',label:''},{text:'evil talk, disrepute',label:''}]}
],'לעז');
assert.equal(twoLaazSenses.length,2,'two distinct senses in one headword must remain separate');
assert(twoLaazSenses.every(group=>group.sources.length===2),'each separately consolidated sense must retain both source records');


const movingAndExile=U.merge([
 {id:411,entry:{h:'נִדְנוּד',r:'KRU12413',source:'krupnik'},meanings:[{text:'moving about',label:'1'}]},
 {id:412,entry:{h:'נִדְנוּד',r:'N00235',source:'jastrow'},meanings:[{text:'moving about, exile',label:''}]}
],'נדנוד');
assert.equal(movingAndExile.length,1,'the exact moving-about alternative should consolidate across dictionaries');
assert.equal(movingAndExile[0].sources.length,2,'the consolidated movement sense must retain both source records');
assert(movingAndExile[0].text.includes('exile'),'the unmatched explanatory alternative must remain visible in its original sense');

const pledgeSense=U.merge([
 {id:413,entry:{h:'מִשְׁכֵּן',r:'KRU12188',source:'krupnik'},meanings:[{text:'to take a pledge',label:''}]},
 {id:414,entry:{h:'מִשְׁכֵּן',r:'M02905',source:'jastrow'},meanings:[{text:'to take a pledge; to seize, levy',label:''}]}
],'משכן');
assert.equal(pledgeSense.length,2,'a separately delimited seize/levy sense must not be absorbed by the pledge match');


const parentheticalShake=U.merge([
 {id:421,entry:{h:'נוּד ²',r:'KRU12449',source:'krupnik'},meanings:[{text:'to shake (the head)',label:''}]},
 {id:422,entry:{h:'נוּד ²',r:'N00308',source:'jastrow'},meanings:[{text:'to shake the head, sympathize',label:''}]}
],'נוד');
assert.equal(parentheticalShake.length,1,'parenthetical clarification must not block an otherwise exact reviewed phrase');
assert.equal(parentheticalShake[0].sources.length,2,'parenthetical normalization must preserve both source records');
assert(parentheticalShake[0].text.includes('sympathize'),'the unmatched synonym in the original sense must remain visible');

const parentheticalCeiling=U.merge([
 {id:423,entry:{h:'סְכָךְ',r:'KRU13620',source:'krupnik'},meanings:[{text:'cover, ceiling (of twigs)',label:''}]},
 {id:424,entry:{h:'סְכָךְ',r:'O00906',source:'jastrow'},meanings:[{text:'ceiling of twigs',label:''}]}
],'סכך');
assert.equal(parentheticalCeiling.length,1,'parenthetical wording should normalize for the reviewed ceiling sense');
assert.equal(parentheticalCeiling[0].sources.length,2,'the ceiling sense must retain both source entries');
assert(parentheticalCeiling[0].text.includes('cover'),'the other original gloss alternative must remain visible');

const pressAndWring=U.merge([
 {id:425,entry:{h:'סָחַט',r:'KRU13347',source:'krupnik'},meanings:[{text:'to press out, to wring',label:''}]},
 {id:426,entry:{h:'סָחַט',r:'O00452',source:'jastrow'},meanings:[{text:'to press out, wring, cause to flow',label:''}]}
],'סחט');
assert.equal(pressAndWring.length,1,'two reviewed alternatives from the same source sense should consolidate together');
assert.equal(pressAndWring[0].sources.length,2,'the press/wring result must preserve both source entries');
assert(pressAndWring[0].text.includes('cause to flow'),'unmatched alternatives in the same sense must remain visible');

const oldAgeAndGreyHead=U.merge([
 {id:427,entry:{h:'סֵיבוּ',r:'KRU13399',source:'krupnik'},meanings:[{text:'old age',label:''}]},
 {id:428,entry:{h:'סֵיבוּ',r:'KRU13404',source:'krupnik'},meanings:[{text:'gray head',label:''}]},
 {id:429,entry:{h:'סֵיבוּ',r:'O00530',source:'jastrow'},meanings:[{text:'gray head, old age',label:''}]}
],'סיבו');
assert.equal(oldAgeAndGreyHead.length,1,'the two source-attested alternatives in one Jastrow sense should consolidate together');
assert.equal(oldAgeAndGreyHead[0].sources.length,3,'both Krupnik entries and the Jastrow entry must remain cited');


const parentheticalCovering=U.merge([
 {id:431,entry:{h:'עִיטּוּף',r:'KRU14375',source:'krupnik'},meanings:[{text:'covering (the head)',label:''}]},
 {id:432,entry:{h:'עִיטּוּף',r:'P00532',source:'jastrow'},meanings:[{text:'putting a cloak on, covering the head',label:''}]}
],'עיטוף');
assert.equal(parentheticalCovering.length,1,'parenthetical object clarification should match its unparenthesized form');
assert.equal(parentheticalCovering[0].sources.length,2,'the covering sense should retain both dictionary sources');
assert(parentheticalCovering[0].text.includes('putting a cloak on'),'the additional original gloss alternative should remain visible');

const turbidSenseBoundaries=U.merge([
 {id:433,entry:{h:'עָכַר',r:'KRU14534',source:'krupnik'},meanings:[{text:'to make turbid',label:''}]},
 {id:434,entry:{h:'עָכַר',r:'P00749',source:'jastrow'},meanings:[{text:'to stir up, disturb; to trouble, make turbid; to sadden',label:''}]}
],'עכר');
assert.equal(turbidSenseBoundaries.length,3,'the exact turbid sense must merge without absorbing either semicolon-separated sense');
const turbid=turbidSenseBoundaries.find(group=>group.sources.length===2);
assert(turbid&&turbid.text.includes('to trouble'),'the matched semicolon-delimited sense should retain its other alternative');
assert.equal(turbidSenseBoundaries.filter(group=>group.sources.length===1).length,2,'the other two senses must remain separate');


const twoArarSenses=U.merge([
 {id:441,entry:{h:'עִרְעֵר',r:'KRU14890',source:'krupnik'},meanings:[{text:'to excite to lamentation',label:''},{text:'to lay bare',label:''}]},
 {id:442,entry:{h:'עִרְעֵר',r:'P01417',source:'jastrow'},meanings:[{text:'to stir up, excite to lamentation',label:''}]},
 {id:443,entry:{h:'עִרְעֵר II',r:'P01418',source:'jastrow'},meanings:[{text:'to lay bare, strip, denude; to make lonely',label:''}]}
],'ערער');
assert.equal(twoArarSenses.length,3,'two matched senses and the unmatched semicolon-separated Jastrow sense must remain distinct');
assert.equal(twoArarSenses.filter(group=>group.sources.length===2).length,2,'each matched arar sense should consolidate only with its corresponding source gloss');
assert(twoArarSenses.some(group=>group.sources.length===1&&group.text.includes('to make lonely')),'the unmatched Jastrow sense must remain available separately');

const twoAtakSenses=U.merge([
 {id:444,entry:{h:'עֲתַק',r:'KRU14959',source:'krupnik'},meanings:[{text:'to be worn out',label:''},{text:'to remain long',label:''}]},
 {id:445,entry:{h:'עֲתַק',r:'P01545',source:'jastrow'},meanings:[{text:'to be old, worn out',label:''},{text:'to remain long, be settled permanently',label:'Ithpa. אִתְעַתַּק'}]}
],'עתק');
assert.equal(twoAtakSenses.length,2,'the worn-out and remain-long senses must not collapse into one');
assert(twoAtakSenses.every(group=>group.sources.length===2),'each atak sense should preserve both dictionary sources');

const pigeonAndBerry=U.merge([
 {id:446,entry:{h:'פְּרִידָה',r:'KRU15983',source:'krupnik'},meanings:[{text:'single pigeon',label:'1'},{text:'a single berry',label:'2'}]},
 {id:447,entry:{h:'פְּרִידָה',r:'Q01791',source:'jastrow'},meanings:[{text:'one of a pair of pigeons, single pigeon',label:''},{text:'a single berry; a slice',label:''}]}
],'פרידה');
assert.equal(pigeonAndBerry.length,3,'the pigeon, berry, and separate slice senses must remain distinct');
assert.equal(pigeonAndBerry.filter(group=>group.sources.length===2).length,2,'the pigeon and berry senses should consolidate with their corresponding source records');
assert(pigeonAndBerry.some(group=>group.sources.length===1&&group.text==='a slice'),'the additional semicolon-separated slice sense must remain separate');

const pairedNumericalGloss=U.merge([
 {id:448,entry:{h:'פְּרוֹטְרוֹט',r:'KRU15920',source:'krupnik'},meanings:[{text:'detail number, odd sum',label:''}]},
 {id:449,entry:{h:'פְּרוֹטְרוֹט',r:'Q01677',source:'jastrow'},meanings:[{text:'units, odd sum, detail number',label:''}]}
],'פרוטרוט');
assert.equal(pairedNumericalGloss.length,1,'both exact alternatives from the same numerical sense should consolidate into one result');
assert.equal(pairedNumericalGloss[0].sources.length,2,'the numerical gloss should preserve both source entries');
assert(pairedNumericalGloss[0].text.includes('units'),'the additional Jastrow alternative should remain visible');

console.log('PASS: real alternate-headword vowel matches, partial pointing, cantillation, conservative synonym consolidation, complete source references, and distinct stem/qualified senses.');
assert.equal(U.merge([{id:1,entry:{h:'חוב'},meanings:[{text:'charge',label:''}]},{id:2,entry:{h:'חוב'},meanings:[{text:'charge, accusation',label:''}]}],'חוב').length,2,'a one-word overlap must not erase a distinct qualified sense');
assert.equal(U.merge([{id:1,entry:{h:'אָמַר'},meanings:[{text:'to say',label:''}]},{id:2,entry:{h:'אָמַר'},meanings:[{text:'to say',label:''}]}],'אמר').length,1,'identical glosses should still consolidate');
assert.equal(U.merge([{id:1,entry:{h:'אַרְעָא'},meanings:[{text:'land',label:''}]},{id:2,entry:{h:'אִרְעָא'},meanings:[{text:'land',label:''}]}],'אַרְעָא').length,2,'a pointed lookup must keep conflicting vowel readings separate even when glosses match');
assert.equal(U.merge([{id:1,entry:{h:'אַרְעָא'},meanings:[{text:'land',label:''}]},{id:2,entry:{h:'ארעא'},meanings:[{text:'land',label:''}]}],'ארעא').length,1,'an unpointed source spelling remains compatible with a pointed spelling');


assert.equal(U.merge([{id:33936,entry:{h:'אִרְעָא',r:'KRU02095'},meanings:[{text:'in accident',label:'1'}]},{id:3220,entry:{h:'אִרְעָא',r:'A03220'},meanings:[{text:'accident, occurrence',label:''}]}],'ארעא').length,1);

const despairConsolidation=U.merge([
 {id:8370,entry:{h:'יֵאוּשׁ',r:'KRU08370',source:'krupnik'},meanings:[{text:'desparing of recovering a lost object',label:''}]},
 {id:9009,entry:{h:'יֵאוּשׁ',r:'J00009'},meanings:[{text:'despairing of recovering a lost object, resignation',label:''}]}
],'יאוש');
assert.equal(despairConsolidation.length,1,'the matching Jastrow and Krupnik definitions should consolidate despite Krupnik’s source typo');
assert.equal(despairConsolidation[0].sources.length,2,'the consolidated definition must retain both original dictionary records');
assert.equal(despairConsolidation[0].text,'despairing of recovering a lost object, resignation','the display should correct the obvious source typo without repeating the same definition');

const ownerlessConsolidation=U.merge([
 {id:15837,entry:{h:'פָּקַר',r:'KRU15837',source:'krupnik'},meanings:[{text:'to declare ownerless',label:''}]},
 {id:1517,entry:{h:'פָּקַר',r:'Q01517'},meanings:[{text:'to declare free, to renounce ownership, declare a property ownerless',label:'Hif.'}]}
],'פקר');
assert.equal(ownerlessConsolidation.length,1,'the same ownerless-property sense should consolidate across both dictionaries');
assert.equal(ownerlessConsolidation[0].sources.length,2,'both source records should remain available');
assert.equal(ownerlessConsolidation[0].text,'declare a property ownerless, to declare free, to renounce ownership','the more informative wording should be displayed without repeating the same ownerless definition');

const eruvConsolidation=U.merge([
 {id:14478,entry:{h:'עֵירוּב',r:'KRU14478',source:'krupnik'},meanings:[{text:'a symbolical act by which the legal fiction of community or continuity is established',label:'2'}]},
 {id:680,entry:{h:'עֵירוּב',r:'P00680'},meanings:[
  {text:'‘Erub, a symbolical act by which the legal fiction of community',label:''}
 ]}
],'עירוב');
assert.equal(eruvConsolidation.length,1,'the split reader phrases together describe one Erub sense');
assert.equal(eruvConsolidation[0].sources.length,2,'the consolidated Erub sense must retain the actual reader phrase and the Krupnik source');
assert.equal(eruvConsolidation[0].text,'a symbolical act by which the legal fiction of community or continuity is established','the complete source definition should display once, not as three overlapping fragments');

const zealConsolidation=U.merge([
 {id:9880,entry:{h:'כָּשֵׁר',r:'KRU09880',source:'krupnik'},meanings:[{text:'to work with zeal',label:''}]},
 {id:1324,entry:{h:'כָּשֵׁר I',r:'K01324'},meanings:[{text:'to adapt one’s self, to work with zeal and conscientiousness',label:'Hithpa. הִתְכַּשֵּׁר'}]}
],'כשר');
assert.equal(zealConsolidation.length,1,'the matching Hithpa zeal sense should consolidate');
assert.equal(zealConsolidation[0].sources.length,2,'the zeal sense must retain both source records');
assert.equal(zealConsolidation[0].text,'to adapt one’s self, to work with zeal and conscientiousness','the fuller Hithpa wording should display once');

const fingerConsolidation=U.merge([
 {id:16236,entry:{h:'צָבַע',r:'KRU16236',source:'krupnik'},meanings:[{text:'to raise the fingers as a signal',label:''}]},
 {id:53,entry:{h:'צָבַע I',r:'R00053'},meanings:[{text:'to raise one or more fingers',label:'Hif. הִצְבִּיעַ'}]}
],'צבע');
assert.equal(fingerConsolidation.length,1,'the same finger-raising Hifil sense should consolidate');
assert.equal(fingerConsolidation[0].sources.length,2,'both dictionary sources should remain available');
assert.equal(fingerConsolidation[0].text,'to raise the fingers as a signal','the shared finger-raising definition should display once');

const troughConsolidation=U.merge([
 {id:14845,entry:{h:'עֲרֵיבָה',r:'KRU14845',source:'krupnik'},meanings:[{text:'trough for kneading etc.',label:''}]},
 {id:1349,entry:{h:'עֲרֵיבָה',r:'P01349'},meanings:[
  {text:'trough, tub, kneading trough',label:'1)'},
  {text:'boat, skiff',label:'2)'}
 ]}
],'עריבה');
assert.equal(troughConsolidation.length,2,'the separate boat sense must not merge with the kneading-trough sense');
assert.equal(troughConsolidation.find(g=>g.sources.length===2)?.text,'trough, tub, kneading trough','the shared kneading-trough sense should consolidate');
assert(troughConsolidation.some(g=>g.text==='boat, skiff'&&g.sources.length===1),'the unrelated boat sense must remain separate');

const refugeRoadConsolidation=U.merge([
 {id:5871,entry:{h:'הָכֵן²',r:'KRU05871',alt:['הֲכָנָה'],source:'krupnik'},meanings:[{text:'marking out the road to the city of refuge',label:'2'}]},
 {id:517,entry:{h:'הֲכָנָה',r:'E00517'},meanings:[{text:'marking out the road',label:'—2)'}]}
],'הכנה');
assert.equal(refugeRoadConsolidation.length,1,'the road-preparation sense for the city of refuge should consolidate');
assert.equal(refugeRoadConsolidation[0].sources.length,2,'both dictionary source records should remain available');
assert.equal(refugeRoadConsolidation[0].text,'marking out the road to the city of refuge','the complete legal meaning should display once');

const eyePainConsolidation=U.merge([
 {id:5204,entry:{h:'דִּיצָא II',r:'KRU05204',source:'krupnik'},meanings:[{text:'pricking pain in the eye',label:''}]},
 {id:689,entry:{h:'דִּיצָא II',r:'D00689'},meanings:[{text:'pricking pain',label:''}]}
],'דיצא');
assert.equal(eyePainConsolidation.length,1,'the pricking pain in the eye sense should consolidate');
assert.equal(eyePainConsolidation[0].sources.length,2,'both source entries should remain available');
assert.equal(eyePainConsolidation[0].text,'pricking pain in the eye','the full eye-pain definition should display once');

const hearthConsolidation=U.merge([
 {id:5265,entry:{h:'דָּכוֹן',r:'KRU05265',source:'krupnik'},meanings:[{text:'an elevated spot on the hearth',label:''}]},
 {id:765,entry:{h:'דָּכוֹן',r:'D00765'},meanings:[{text:'an elevated spot',label:''}]}
],'דכון');
assert.equal(hearthConsolidation.length,1,'the elevated hearth-stand sense should consolidate');
assert.equal(hearthConsolidation[0].sources.length,2,'the elevated-spot sources should both remain available');
assert.equal(hearthConsolidation[0].text,'an elevated spot on the hearth','the more specific source definition should display once');

const bedsideConsolidation=U.merge([
 {id:1971,entry:{h:'אֲרוּכָה',r:'KRU01971',source:'krupnik'},meanings:[
  {text:'long bedside',label:'1'},
  {text:'respite',label:'2'}
 ]},
 {id:3028,entry:{h:'אֲרוּכָה I',r:'A03028'},meanings:[{text:'long board, longside of bedstead, bedside',label:'—2)'}]}
],'ארוכה');
assert.equal(bedsideConsolidation.length,2,'the separate respite sense must remain distinct from the bedside sense');
assert.equal(bedsideConsolidation.find(g=>g.sources.length===2)?.text,'long board, longside of bedstead, bedside','the complete bedside definition should display once');
assert(bedsideConsolidation.some(g=>g.text==='respite'&&g.sources.length===1),'the unrelated respite sense must remain separate');

const diagonalConsolidation=U.merge([
 {id:1236,entry:{h:'אֲלַכְסוֹן',r:'KRU01236',source:'krupnik'},meanings:[{text:'diagonal',label:''}]},
 {id:1891,entry:{h:'אֲלַכְסוֹן',r:'A01891'},meanings:[{text:'diagonal line, diameter',label:'—2)'}]}
],'אלכסון');
assert.equal(diagonalConsolidation.length,1,'the geometric diagonal sense should consolidate');
assert.equal(diagonalConsolidation[0].sources.length,2,'the geometric diagonal should retain both sources');
assert.equal(diagonalConsolidation[0].text,'diagonal line, diameter','the fuller geometric definition should display once');

const artificialFootConsolidation=U.merge([
 {id:16649,entry:{h:'קַב',r:'KRU16649',source:'krupnik'},meanings:[{text:'artificial foot',label:''}]},
 {id:25,entry:{h:'קַב',r:'S00025'},meanings:[
  {text:'Kab, a measure of capacity, one sixth of a S’ah',label:'1)'},
  {text:'a piece of wood hollowed out for the stump of a leg, a sort of artificial foot',label:'—2)'}
 ]}
],'קב');
assert.equal(artificialFootConsolidation.length,2,'the Kab measure and artificial-foot senses must remain separate');
assert.equal(artificialFootConsolidation.find(g=>g.sources.length===2)?.text,'a piece of wood hollowed out for the stump of a leg, a sort of artificial foot','the artificial-foot definition should consolidate with the fuller Jastrow description');
assert(artificialFootConsolidation.some(g=>g.text.startsWith('Kab, a measure')&&g.sources.length===1),'the unrelated capacity measure must remain separate');

const sedimentCrustConsolidation=U.merge([
 {id:17729,entry:{h:'קָרִיד',r:'KRU17729',source:'krupnik'},meanings:[{text:'covered with a crust of sediments',label:''}]},
 {id:2038,entry:{h:'קָרִיד',r:'S02038'},meanings:[{text:'covered with a crust',label:''}]}
],'קריד');
assert.equal(sedimentCrustConsolidation.length,1,'the crusted-pot sense should consolidate');
assert.equal(sedimentCrustConsolidation[0].sources.length,2,'both crusted-pot sources should remain available');
assert.equal(sedimentCrustConsolidation[0].text,'covered with a crust of sediments','the specific sediment wording should display once');

const lightCrustConsolidation=U.merge([
 {id:17738,entry:{h:'קְרִימָה',r:'KRU17738',source:'krupnik'},meanings:[{text:'formation of a crust',label:''}]},
 {id:2061,entry:{h:'קְרִימָה',r:'S02061'},meanings:[{text:'formation of a light crust',label:''}]}
],'קרימה');
assert.equal(lightCrustConsolidation.length,1,'the crust-formation sense should consolidate');
assert.equal(lightCrustConsolidation[0].sources.length,2,'both crust-formation sources should remain available');
assert.equal(lightCrustConsolidation[0].text,'formation of a light crust','the fuller baking definition should display once');

const vanguardConsolidation=U.merge([
 {id:1645,entry:{h:'אִסְפַּרְוָוא',r:'KRU01645',source:'krupnik'},meanings:[{text:'van-guard',label:''}]},
 {id:2519,entry:{h:'אִסְפַּרְוָוא',r:'A02519'},meanings:[{text:'forerunner, the commander’s van-guard',label:''}]}
],'אספרווא');
assert.equal(vanguardConsolidation.length,1,'the forerunner/van-guard sense should consolidate');
assert.equal(vanguardConsolidation[0].sources.length,2,'both van-guard sources should remain available');
assert.equal(vanguardConsolidation[0].text,'forerunner, the commander’s van-guard','the fuller military definition should display once');

const antiochianConsolidation=U.merge([
 {id:1430,entry:{h:'אַנְטוּכִי',r:'KRU01430',source:'krupnik'},meanings:[{text:'of Antiochia',label:''}]},
 {id:2164,entry:{h:'אַנְטוּכִי',r:'A02164'},meanings:[{text:'Antiochian, native of Antiochia, resident of A',label:''}]}
],'אנטוכי');
assert.equal(antiochianConsolidation.length,1,'the Antiochian demonym sense should consolidate');
assert.equal(antiochianConsolidation[0].sources.length,2,'both Antiochia source records should remain available');
assert.equal(antiochianConsolidation[0].text,'of Antiochia','the complete city-origin meaning should display without the reader fragment');

const shaggyGoatConsolidation=U.merge([
 {id:16409,entry:{h:'צִימֵּחַ',r:'KRU16409',source:'krupnik'},meanings:[{text:'with lang dependent ears',label:''}]},
 {id:377,entry:{h:'צִימֵּחַ',r:'R00377'},meanings:[{text:'a goat with long hair lumps and long, dependent ears',label:'—2)'}]}
],'צימח');
assert.equal(shaggyGoatConsolidation.length,1,'the shaggy-goat definition should consolidate');
assert.equal(shaggyGoatConsolidation[0].sources.length,2,'both zoological source records should remain available');
assert.equal(shaggyGoatConsolidation[0].text,'a goat with long hair lumps and long, dependent ears','the fuller animal description should display once');

const heirShareConsolidation=U.merge([
 {id:16142,entry:{h:'פְּשִׁיטוּת',r:'KRU16142',source:'krupnik'},meanings:[{text:'single share of the heir, opp. to the double share of the first-born son',label:''}]},
 {id:2074,entry:{h:'פְּשִׁיטוּת',r:'Q02074'},meanings:[{text:'the plain heir’s right, single share',label:''}]}
],'פשיטות');
assert.equal(heirShareConsolidation.length,1,'the plain-heir single-share sense should consolidate');
assert.equal(heirShareConsolidation[0].sources.length,2,'both inheritance-definition sources should remain available');
assert.equal(heirShareConsolidation[0].text,'single share of the heir, opp. to the double share of the first-born son','the complete legal distinction should display once');

const charosetConsolidation=U.merge([
 {id:7518,entry:{h:'חֲרוֹסֶת',r:'KRU07518',source:'krupnik'},meanings:[{text:'a pap made of fruits and spices with wine (used as sauce on the Passover-night)',label:''}]},
 {id:1630,entry:{h:'חֲרוֹסֶת',r:'H01630'},meanings:[{text:'a pap made of fruits and spices with wine or vinegar',label:''}]}
],'חרוסת');
assert.equal(charosetConsolidation.length,1,'the two descriptions of charoset should consolidate');
assert.equal(charosetConsolidation[0].sources.length,2,'both charoset source records should remain available');
assert.equal(charosetConsolidation[0].text,'a pap made of fruits and spices with wine or vinegar','the fuller ingredient definition should display once');

const kutahConsolidation=U.merge([
 {id:9233,entry:{h:'כּוּתָּח',r:'KRU09233',source:'krupnik'},meanings:[{text:'a dish consisting of sour milk, bread and salt',label:''}]},
 {id:422,entry:{h:'כּוּתָּח',r:'K00422'},meanings:[{text:'a preserve consisting of sour milk, bread-crusts and salt',label:''}]}
],'כותח');
assert.equal(kutahConsolidation.length,1,'the two definitions of Kutah should consolidate');
assert.equal(kutahConsolidation[0].sources.length,2,'both Kutah source records should remain available');
assert.equal(kutahConsolidation[0].text,'a preserve consisting of sour milk, bread-crusts and salt','the fuller traditional-food description should display once');










const nifka=U.merge([{id:42393,entry:{h:'נִפְקָא',r:'KRU12894'},meanings:[{text:'excrements',label:'1'},{text:'outlet',label:'2'}]},{id:20165,entry:{h:'נִפִקָא',r:'N01077'},meanings:[{text:'excrements',label:''},{text:'outlet, opening',label:''}]}],'נפקא');
assert.equal(nifka.length,2);assert(nifka.every(g=>g.sources.length===2));
assert.equal(U.merge([{id:1,entry:{h:'אִרְעָא'},meanings:[{text:'land',label:''}]},{id:2,entry:{h:'אַרְעָא'},meanings:[{text:'land',label:''}]}],'אַרְעָא')[0].spelling,'אַרְעָא');

const labelBridge=U.merge([
 {id:10,entry:{h:'אָמַר',r:'A00001',source:'jastrow'},meanings:[{text:'to say',label:'Ithpe.'}]},
 {id:11,entry:{h:'אָמַר',r:'KRU00001',source:'krupnik'},meanings:[{text:'to say',label:'1'}]}
],'אמר');
assert.equal(labelBridge.length,1,'an unlabelled Krupnik sense should not be split from the same explicit Jastrow gloss');
assert.equal(labelBridge[0].sources.length,2,'both source records must remain available');
assert.equal(labelBridge[0].form,'ithpe','retain the normalized explicit grammatical label when the other source omits one');

const exactAlternativeBridge=U.merge([
 {id:110,entry:{h:'בְּרִי I',r:'KRU-EXACT',source:'krupnik'},meanings:[{text:'to get well',label:''}]},
 {id:111,entry:{h:'בְּרִי I',r:'B-EXACT',source:'jastrow'},meanings:[{text:'to get well, recover',label:'Hif.'},{text:'to be strong',label:'Hif.'}]}
],'ברי');
assert.equal(exactAlternativeBridge.length,2,'an unambiguous exact alternative should merge without absorbing a separate semicolon-delimited sense');
const exactAlternativeShared=exactAlternativeBridge.find(group=>group.sources.length===2);
assert(exactAlternativeShared,'the exact shared alternative should consolidate its two source records');
assert.equal(exactAlternativeShared.text,'to get well, recover','the fuller comma-list context should be preserved');
assert(exactAlternativeBridge.some(group=>group.text==='to be strong'&&group.sources.length===1),'an unrelated semicolon-delimited sense must remain separate');

const infinitiveMarkerMustMatch=U.merge([
 {id:116,entry:{h:'אָמַר',r:'KRU00032',source:'krupnik'},meanings:[{text:'speak',label:''}]},
 {id:117,entry:{h:'אָמַר',r:'A00032',source:'jastrow'},meanings:[{text:'to speak',label:''}]}
],'אמר');
assert.equal(infinitiveMarkerMustMatch.length,2,'the runtime exact-alternative rule must not strip infinitive markers or merge a noun-like gloss with a verb');


const ambiguousExactAlternative=U.merge([
 {id:112,entry:{h:'סָרַח III',r:'KRU13990',source:'krupnik'},meanings:[{text:'to smell badly',label:''}]},
 {id:113,entry:{h:'סָרַח III',r:'O01573',source:'jastrow'},meanings:[
  {text:'to decay; to smell badly',label:''},
  {text:'to become putrid; to smell badly',label:'Hif.'}
 ]}
],'סרח');
assert.equal(ambiguousExactAlternative.length,4,'one exact gloss shared by multiple distinct source senses must not bridge those senses');
assert.equal(ambiguousExactAlternative.some(group=>group.sources.some(source=>source.entry.r==='O01573')&&group.sources.some(source=>source.entry.r==='KRU13990')),false,'the ambiguous exact phrase must remain separate from the Krupnik record');

const oneToManyExactAlternatives=U.merge([
 {id:114,entry:{h:'אָמַר',r:'KRU00031',source:'krupnik'},meanings:[
  {text:'to say',label:''},{text:'to speak',label:''}
 ]},
 {id:115,entry:{h:'אָמַר',r:'A00031',source:'jastrow'},meanings:[{text:'to say, to speak',label:''}]}
],'אמר');
assert.equal(oneToManyExactAlternatives.length,3,'a single source sense must not bridge two separately listed counterpart senses');

const labelConflict=U.merge([
 {id:12,entry:{h:'אָמַר',r:'A00002'},meanings:[{text:'to say',label:'Ithpe.'}]},
 {id:13,entry:{h:'אָמַר',r:'KRU00002'},meanings:[{text:'to say',label:'Pa.'}]}
],'אמר');
assert.equal(labelConflict.length,2,'explicitly conflicting grammatical labels must remain separate');

const numberedLabelBridge=U.merge([
 {id:14,entry:{h:'אָמַר',r:'A00003'},meanings:[{text:'to say',label:'Ithpe.'}]},
 {id:15,entry:{h:'אָמַר',r:'KRU00003'},meanings:[{text:'to say',label:'Ithpe 1'}]}
],'אמר');
assert.equal(numberedLabelBridge.length,1,'Krupnik sense numbering must not make an otherwise identical grammatical label look different');
assert.equal(numberedLabelBridge[0].form,'ithpe');

const synonymBridge=U.merge([
 {id:16,entry:{h:'אַבָּא I',r:'A00017',source:'jastrow'},meanings:[{text:'my father',label:''}]},
 {id:17,entry:{h:'אַבָּא',r:'KRU00021',source:'krupnik'},meanings:[{text:'father, my father',label:'1'}]}
],'אבא');
assert.equal(synonymBridge.length,1,'reviewed synonym variants for the same headword should consolidate');
assert.equal(synonymBridge[0].sources.length,2,'synonym consolidation must retain both original dictionary records');
assert.equal(synonymBridge[0].text,'my father, father','the consolidated display should retain distinct synonym alternatives from both sources');

const qualifiedSynonym=U.merge([
 {id:18,entry:{h:'אֲבַק',r:'A00190'},meanings:[{text:'to be attached',label:''}]},
 {id:19,entry:{h:'אֲבַק',r:'KRU00120'},meanings:[{text:'to be attached to, cling to',label:''}]}
],'אבק');
assert.equal(qualifiedSynonym.length,1,'a reviewed multiword synonym should join the fuller gloss');
assert.equal(qualifiedSynonym[0].text,'to be attached, to be attached to, cling to');

const scopedSynonym=U.merge([
 {id:20,entry:{h:'אַבָּא',r:'A00017'},meanings:[{text:'my father',label:''}]},
 {id:21,entry:{h:'אַבָּהוּ',r:'KRU00021'},meanings:[{text:'father, my father',label:''}]}
],'אבא');
assert.equal(scopedSynonym.length,2,'a reviewed gloss pair must not merge different headwords');

const grammarProtectedSynonym=U.merge([
 {id:22,entry:{h:'גָּעַל',r:'A1'},meanings:[{text:'to be attached',label:'Ithpa.'}]},
 {id:23,entry:{h:'גָּעַל',r:'K1'},meanings:[{text:'to be attached to, cling to',label:'Pa.'}]}
],'געל');
assert.equal(grammarProtectedSynonym.length,2,'synonym review must not override conflicting grammatical labels');

const corpusReviewedPair=U.merge([
 {id:24,entry:{h:'גִּבְנָא',r:'KRU03578',source:'krupnik'},meanings:[{text:'hump, height',label:''}]},
 {id:25,entry:{h:'גִּבְנָא',r:'C00617',source:'jastrow'},meanings:[{text:'hump',label:''}]}
],'גבנא');
assert.equal(corpusReviewedPair.length,1,'a reviewed source-record pair from the corpus audit should consolidate');
assert.equal(corpusReviewedPair[0].sources.length,2,'both cited source records must remain visible');
const sourcePairWrongGloss=U.merge([
 {id:26,entry:{h:'גִּבְנָא',r:'KRU03578'},meanings:[{text:'height',label:''}]},
 {id:27,entry:{h:'גִּבְנָא',r:'C00617'},meanings:[{text:'hump',label:''}]}
],'גבנא');
assert.equal(sourcePairWrongGloss.length,2,'a reviewed record pair must not merge unrelated glosses from those records');

const crossHeadwordSourcePair=U.merge([
 {id:24,entry:{h:'דָּבַר',r:'KRU04099'},meanings:[{text:'to attack, to fight',label:''}]},
 {id:25,entry:{h:'אָב',r:'C00690'},meanings:[{text:'to attack, fight',label:''}]}
],'דבר');
assert.equal(crossHeadwordSourcePair.length,2,'source-ID synonym pairs must not merge when headword spellings differ');

const auditedCorpusPair=U.merge([
 {id:26,entry:{h:'מַסְמָסָה',r:'KRU11703'},meanings:[{text:'softening',label:''}]},
 {id:27,entry:{h:'מַסְמָסָה',r:'E00635'},meanings:[{text:'melting, softening',label:''}]}
],'מסמסה');
assert.equal(auditedCorpusPair.length,1,'audited same-headword dictionary synonyms should consolidate');
assert.equal(auditedCorpusPair[0].sources.length,2,'the original sources remain available after consolidation');


// Two different senses in the same source records must be consolidated only
// with their corresponding reviewed gloss, never with each other.
const sameRecordDistinctSenses=U.merge([
 {id:28,entry:{h:'כָּלָא',r:'KRU04200',source:'krupnik'},meanings:[
  {text:'lime',label:''},{text:'froth',label:''}
 ]},
 {id:29,entry:{h:'כָּלָא',r:'C00805',source:'jastrow'},meanings:[
  {text:'lime, plaster.',label:''}
 ]}
],'כלא');
assert.equal(sameRecordDistinctSenses.length,2,'the shared lime meaning should merge without absorbing the distinct froth sense');
assert.equal(sameRecordDistinctSenses[0].sources.length,2,'the shared lime meaning should retain both citations');
assert.equal(sameRecordDistinctSenses[1].sources.length,1,'the distinct froth meaning must remain attached only to its own source');

// A reviewed gloss pair must never override explicit grammatical differences.
// This exact audited pair contrasts active and passive English glosses.
const reviewedPairWithVoiceConflict=U.merge([
 {id:30,entry:{h:'פְּטַר',r:'KRU07593',source:'krupnik'},meanings:[{text:'to set free',label:'Pa.'}]},
 {id:31,entry:{h:'פְּטַר',r:'H01767',source:'jastrow'},meanings:[{text:'to be set free',label:'Ithpe.'}]}
],'פטר');
assert.equal(reviewedPairWithVoiceConflict.length,2,'a reviewed lexical gloss pair must not collapse explicitly different grammatical voices');

const unpointedSameConsonantsDifferentVowels=U.merge([
 {id:34,entry:{h:'נִפְקָא',r:'A00030'},meanings:[{text:'outlet',label:''}]},
 {id:35,entry:{h:'נִפִקָא',r:'KRU00030'},meanings:[{text:'outlet',label:''}]}
],'נפקא');
assert.equal(unpointedSameConsonantsDifferentVowels.length,1,'unpointed lookup may consolidate same consonants across source vowel readings');
const unvowelledDifferentHeadword=U.merge([
 {id:32,entry:{h:'אַבָּא',r:'A00017'},meanings:[{text:'father',label:''}]},
 {id:33,entry:{h:'אַבְּבָא',r:'KRU00021'},meanings:[{text:'father',label:''}]}
],'אבא');
assert.equal(unvowelledDifferentHeadword.length,2,'unvowelled lookup must not merge distinct consonantal headwords even when their glosses are identical');

const newlyReviewedGlosses=U.merge([
 {id:70,entry:{h:'אֲבַק',r:'KRU00120',source:'krupnik'},meanings:[{text:'to twist',label:''},{text:'to be attached',label:''}]},
 {id:71,entry:{h:'אֲבַק',r:'A00190',source:'jastrow'},meanings:[{text:'to entangle, twist, twine',label:''},{text:'to be attached to, cling to',label:''}]}
],'אבק');
assert.equal(newlyReviewedGlosses.length,2,'newly reviewed same-headword synonyms should consolidate sense-by-sense');
assert(newlyReviewedGlosses.every(g=>g.sources.length===2),'newly consolidated meanings must retain both original source records');
const unreviewedRelatedSense=U.merge([
 {id:72,entry:{h:'אוֹנָאָה',r:'KRU00471',source:'krupnik'},meanings:[{text:'overreaching',label:''}]},
 {id:73,entry:{h:'אוֹנָאָה',r:'A00722',source:'jastrow'},meanings:[{text:'redress in case of overreaching',label:''}]}
],'אונאה');
assert.equal(unreviewedRelatedSense.length,2,'a related but distinct legal sense must not merge merely because it shares wording');

const reviewedBinyanAndSensePair=U.merge([
 {id:80,entry:{h:'בִּלְבֵּל',r:'KRU02846',source:'krupnik'},meanings:[{text:'to disarrange, to mix up',label:''},{text:'to be disturbed',label:''}]},
 {id:81,entry:{h:'בִּלְבֵּל',r:'B00814',source:'jastrow'},meanings:[{text:'to mix up; to disarrange, upset, disturb',label:''}]},
 {id:82,entry:{h:'בִּלְבֵּל',r:'B00815',source:'jastrow'},meanings:[{text:'to be disturbed, mixed up',label:''}]}
],'בלבל');
assert.equal(reviewedBinyanAndSensePair.length,2,'active and passive meanings must consolidate only with their corresponding source sense');
assert(reviewedBinyanAndSensePair.every(g=>g.sources.length===2),'both source citations should remain attached to each matching sense');

const multiSenseSourcePair=U.merge([
 {id:90,entry:{h:'הוֹצָאָה',r:'KRU05716',source:'krupnik'},meanings:[
  {text:'carrying out',label:''},{text:'sprouting',label:''},{text:'expenditure, outlay',label:''}
 ]},
 {id:91,entry:{h:'הוֹצָאָה',r:'E00266',source:'jastrow'},meanings:[
  {text:'carrying out',label:''},{text:'bringing forth, sprouting',label:''},{text:'expenditure, outlay, cost; marketing',label:''}
 ]}
],'הוצאה');
assert.equal(multiSenseSourcePair.length,3,'each of three meanings must consolidate only with its own reviewed counterpart');
assert(multiSenseSourcePair.every(g=>g.sources.length===2),'all three consolidated meanings must retain both source citations');

const flourPulp=U.merge([
 {id:301,entry:sourceByRef.get('KRU17905'),meanings:[{text:'pulp of flour mixed with hot oil',label:''}]},
 {id:302,entry:sourceByRef.get('T00094'),meanings:[{text:'a pulp of flour mixed with hot water and oil',label:'',section:'noun'}]}
],'רביכה');
assert.equal(flourPulp.length,1,'the two source-attested flour-pulp definitions should consolidate');
assert.equal(flourPulp[0].sources.length,2,'the flour-pulp consolidation must retain both source records');
assert.match(flourPulp[0].text,/hot oil/,'the original Krupnik wording must remain visible');
assert.match(flourPulp[0].text,/hot water and oil/,'the original Jastrow wording must remain visible');

const sonOf=U.merge([
 {id:305,entry:sourceByRef.get('KRU02534'),meanings:[
  {text:'son',label:'1'},{text:'house',label:'2'},{text:'place',label:'3'},{text:'between',label:'4'}
 ]},
 {id:306,entry:sourceByRef.get('B00536'),meanings:[{text:'son of;',label:'',section:'noun'}]}
],'בי');
assert.equal(sonOf.length,4,'only the matching "son of" sense should merge; house/place/between stay distinct');
assert.equal(sonOf.filter(g=>g.sources.length===2).length,1,'the son sense alone should carry both dictionary sources');

const musafOnly=U.merge([
 {id:303,entry:sourceByRef.get('KRU20035'),meanings:[
  {text:'the New Year’s day',label:'1'},
  {text:'a section of the Musaf of the New Year’s Day',label:'2'}
 ]},
 {id:304,entry:sourceByRef.get('V00886'),meanings:[{text:'the prayers on the New Year interspersed with blowing the Shofar, the Musaf of the New Year’s Day',label:''}]}
],'תקיעתא');
assert.equal(musafOnly.length,2,'the Musaf prayer meaning must consolidate without absorbing the separate New Year’s day sense');
assert.equal(musafOnly.filter(g=>g.sources.length===2).length,1,'only the source-attested Musaf sense should join across dictionaries');

const learningK=sourceByRef.get('KRU04223'),learningJ=sourceByRef.get('C01376');
const learningLookup=S.normalize(learningK.h);
const learningPairKey=['KRU04223','C01376'].sort().join('|')+'::'+[
 'acquired learning, tradition, study by heart','acquired learning, study of tradition'
].map(cleanGloss).sort().join(' | ');
assert(U.reviewedSourceGlossPairs.has(learningPairKey),'the reviewed learning pair must be present in the runtime map: '+learningPairKey);
assert.equal(U.compatible(S.displayHeadword(learningK,learningLookup),S.displayHeadword(learningJ,learningLookup),learningLookup),true,
 'the source headword variants must be compatible for unpointed lookup: '+JSON.stringify({k:S.displayHeadword(learningK,learningLookup),j:S.displayHeadword(learningJ,learningLookup),lookup:learningLookup}));

const reviewedSourcePairs=[
 ['KRU04223','C01376','acquired learning, tradition, study by heart','acquired learning, study of tradition',1,2],
 ['KRU04725','D00045','dripping grapes','lumps of dripping grapes',1,1],
 ['KRU04974','D00392','fat, fat ground','fat pasture ground',1,1],
 ['KRU05975','E00697','the transfer of property','the transfer of landed property from one tribe to another',1,1],
 ['KRU06140','E00959','sounding the alarm','sounding the alarm on public fast-days',1,1],
 ['KRU06285','G00147','a silver coin (one fourth of a Shekel)','a silver coin',2,2],
 ['KRU17350','S01302','to rise in a column (fire)','to rise in a column',1,1],
 ['KRU19505','U02081','one that is silent when reproached with spurious decent','silenced, one that is silent when reproached with spurious descent',1,1],
 ['KRU19720','V00350','a shoot for inoculation','a shoot used for inoculation.',1,1]
];
for(const [kRef,jRef,kGloss,jGloss,kCount,jCount] of reviewedSourcePairs){
 const k=sourceByRef.get(kRef),j=sourceByRef.get(jRef);
 assert(k&&j,'both source entries must exist for '+kRef+'/'+jRef);
 const merged=U.merge([
  {id:401,entry:k,meanings:[{text:kGloss,label:''}]},
  {id:402,entry:j,meanings:[{text:jGloss,label:'',section:'noun'}]}
 ],S.normalize(k.h));
 assert.equal(merged.length,1,'reviewed source pair should consolidate for the shared consonantal lookup: '+kRef+'/'+jRef);
 assert.equal(merged[0].sources.length,2,'both source citations should remain: '+kRef+'/'+jRef);
}
const stampedIn=U.merge([
 {id:419,entry:sourceByRef.get('KRU02531'),meanings:[
  {text:'to kick',label:''},{text:'to be stamped',label:''}
 ]},
 {id:420,entry:sourceByRef.get('B00534'),meanings:[
  {text:'to be stamped in, mixed up',label:'',section:'verb'}
 ]}
 ],'בטש');
assert.equal(stampedIn.length,2,'the stamped sense should consolidate while the separate kicking sense remains');
assert.equal(stampedIn.filter(g=>g.sources.length===2).length,1,'only the Targum Yonatan stamped sense should join across sources');

const hardSeaFloor=U.merge([
 {id:413,entry:sourceByRef.get('KRU14926'),meanings:[{text:'hard ground',label:''}]},
 {id:414,entry:sourceByRef.get('P01470'),meanings:[{text:'hard and level ground',label:'',section:'noun'}]}
 ],S.normalize(sourceByRef.get('KRU14926').h));
assert.equal(hardSeaFloor.length,1,'the Mekhilta hard-ground definition should consolidate');

const heatAndAnger=U.merge([
 {id:1125,entry:{h:'חֵמָה',r:'T01125'},meanings:[{text:'heat; anger, excitement',label:''}]},
 {id:18406,entry:{h:'חֵמָה',r:'KRU18406',source:'krupnik'},meanings:[{text:'anger',label:''}]}
],'חמה');
assert(heatAndAnger.some(group=>group.sources.some(source=>source.entry.r==='T01125')&&group.sources.some(source=>source.entry.r==='KRU18406')&&group.text.includes('anger')),'the anger sense should match independently across a semicolon boundary');
assert(heatAndAnger.some(group=>group.text==='heat'&&group.sources.length===1&&group.sources[0].entry.r==='T01125'),'the separate heat sense must not be absorbed into anger');

const tanis=U.merge([
 {id:13,entry:{h:'טַאֲנֵיס',r:'I00013'},meanings:[{text:'Tanis',label:''}]},
 {id:8114,entry:{h:'טַאֲנֵיס',r:'KRU08114',source:'krupnik'},meanings:[{text:'Tanis in Egypt',label:''}]}
],'טאניס');
assert(tanis.some(group=>group.sources.some(source=>source.entry.r==='I00013')&&group.sources.some(source=>source.entry.r==='KRU08114')),'the two explicit Tanis-in-Egypt definitions should consolidate');

const garmentBorder=U.merge([
 {id:1483,entry:{h:'חֵפֶת',r:'H01483'},meanings:[{text:'border',label:''}]},
 {id:7437,entry:{h:'חֵפֶת',r:'KRU07437',source:'krupnik'},meanings:[{text:'border of a garment',label:''}]}
],'חפת');
assert(garmentBorder.some(group=>group.sources.some(source=>source.entry.r==='H01483')&&group.sources.some(source=>source.entry.r==='KRU07437')),'the garment-border definitions should consolidate');

const sunset=U.merge([
 {id:560,entry:{h:'טְמַע',r:'I00560'},meanings:[{text:'to set',label:'2)'}]},
 {id:8099,entry:{h:'טְמַע',r:'KRU08099',source:'krupnik'},meanings:[{text:'to set (of the sun)',label:'2'}]}
],'טמע');
assert(sunset.some(group=>group.sources.some(source=>source.entry.r==='I00560')&&group.sources.some(source=>source.entry.r==='KRU08099')),'the shared Targum Y. Genesis XV:17 sunset sense should consolidate');

const prayerCloak=U.merge([
 {id:504,entry:{h:'טַלִּית',r:'I00504'},meanings:[{text:'cover, sheet, cloak',label:''}]},
 {id:8056,entry:{h:'טַלִּית',r:'KRU08056',source:'krupnik'},meanings:[{text:'Tallith, the prayer cloak',label:'2'}]}
],'טלית');
assert(prayerCloak.some(group=>group.sources.some(source=>source.entry.r==='I00504')&&group.sources.some(source=>source.entry.r==='KRU08056')),'the emitted cloak alternative should pair with the prayer-cloak sense');


const heavinessCollision=U.merge([
 {id:234,entry:{h:'יוֹקְרָא',r:'J00234'},meanings:[{text:'feeling of heaviness',label:'3)'}]},
 {id:8552,entry:{h:'יוֹקְרָא',r:'KRU08552',source:'krupnik'},meanings:[{text:'weight, heaviness',label:'2'}]}
],'יוקרא');
assert(!heavinessCollision.some(group=>group.sources.some(source=>source.entry.r==='J00234')&&group.sources.some(source=>source.entry.r==='KRU08552')),'the asthma-related feeling of heaviness must not merge with physical weight');

const annualFair=U.merge([
 {id:631,entry:{h:'יָרִיד',r:'J00631'},meanings:[{text:'meeting-place, market, annual fair',label:''}]},
 {id:8852,entry:{h:'יָרִיד',r:'KRU08852',source:'krupnik'},meanings:[{text:'fair',label:''}]}
],'יריד');
assert(annualFair.some(group=>group.sources.some(source=>source.entry.r==='J00631')&&group.sources.some(source=>source.entry.r==='KRU08852')),'the annual-fair sense should consolidate with fair');

const jesusOfNazareth=U.merge([
 {id:680,entry:{h:'יֵשׁוּ',r:'J00680'},meanings:[{text:'Jesus',label:''}]},
 {id:8888,entry:{h:'יֵשׁוּ',r:'KRU08888',source:'krupnik'},meanings:[{text:'Jesus of Nazareth',label:''}]}
],'ישו');
assert(jesusOfNazareth.some(group=>group.sources.some(source=>source.entry.r==='J00680')&&group.sources.some(source=>source.entry.r==='KRU08888')),'the explicit Jesus-of-Nazareth definitions should consolidate');

const branchAndSpoon=U.merge([
 {id:981,entry:{h:'כּוּרָה',r:'K00981'},meanings:[
  {text:'handful, bundle, cluster',label:'1)'},
  {text:'branch, stalk',label:'2)'},
  {text:'bundles, bunches',label:'3)'},
  {text:'top branch',label:'4)'},
  {text:'pan, spoon',label:'5)'}
 ]},
 {id:9646,entry:{h:'כּוּרָה',r:'KRU09646',source:'krupnik'},meanings:[
  {text:'bundle, sheaf',label:'1)'},
  {text:'bunch, cluster',label:'2)'},
  {text:'branch',label:'3)'},
  {text:'spoon trowel',label:'4)'}
 ]}
],'כורה');
assert(branchAndSpoon.some(group=>group.sources.some(source=>source.entry.r==='K00981')&&group.sources.some(source=>source.entry.r==='KRU09646')&&group.text.toLowerCase().includes('branch')),'the ordinary branch sense should pair through the exact alternative rule');
assert(branchAndSpoon.some(group=>group.text==='top branch'&&group.sources.length===1&&group.sources[0].entry.r==='K00981'),'the more specific top-branch sense must remain independent from generic branch');
assert(branchAndSpoon.some(group=>group.sources.some(source=>source.entry.r==='K00981')&&group.sources.some(source=>source.entry.r==='KRU09646')&&group.text.toLowerCase().includes('spoon')),'the Pesachim 28a spoon sense should pair independently');

const palmBranch=U.merge([
 {id:271,entry:{h:'לוּלָב',r:'L00271'},meanings:[{text:'palm-branch, palm-tree',label:''}]},
 {id:10109,entry:{h:'לוּלָב',r:'KRU10109',source:'krupnik'},meanings:[{text:'branch of the palm-tree',label:''}]}
],'לולב');
assert(palmBranch.some(group=>group.sources.some(source=>source.entry.r==='L00271')&&group.sources.some(source=>source.entry.r==='KRU10109')),'the Sukkah 32a palm-branch definitions should consolidate');

const midrasContact=U.merge([
 {id:334,entry:{h:'מִדְרָס',r:'M00334'},meanings:[{text:'treading, place trodden upon',label:''}]},
 {id:10697,entry:{h:'מִדְרָס',r:'KRU10697',source:'krupnik'},meanings:[{text:'contact by treading, leaning against etc.',label:''}]}
],'מדרס');
assert(midrasContact.some(group=>group.sources.some(source=>source.entry.r==='M00334')&&group.sources.some(source=>source.entry.r==='KRU10697')),'the Hagigah II:7 technical treading-contact sense should consolidate');


const blindness=U.merge([
 {id:464,entry:{h:'כְּחַל',r:'K00464'},meanings:[{text:'to blind the eyes',label:'2)'}]},
 {id:9260,entry:{h:'כְּחַל',r:'KRU09260',source:'krupnik'},meanings:[{text:'to blind',label:'2'}]}
],'כחל');
assert(blindness.some(group=>group.sources.some(source=>source.entry.r==='K00464')&&group.sources.some(source=>source.entry.r==='KRU09260')),'the Berakhot 58a blindness sense should consolidate');



assert.equal(hardSeaFloor[0].sources.length,2,'both source records for the hard sea floor should remain');

const animalLyingDown=U.merge([
 {id:415,entry:sourceByRef.get('KRU17914'),meanings:[{text:'lying down of animals',label:''}]},
 {id:416,entry:sourceByRef.get('T00110'),meanings:[{text:'lying down',label:'',section:'noun'}]}
 ],S.normalize(sourceByRef.get('KRU17914').h));
assert.equal(animalLyingDown.length,1,'the Bava Kamma animal-lying-down definition should consolidate');
assert.equal(animalLyingDown[0].sources.length,2,'both dictionary sources should remain attached');

const barrelExpert=U.merge([
 {id:407,entry:sourceByRef.get('KRU19531'),meanings:[{text:'skilled in boring',label:''}]},
 {id:408,entry:sourceByRef.get('U02126'),meanings:[{text:'one known to be skilled in boring',label:'',section:'noun'}]}
],'שתם');
assert.equal(barrelExpert.length,1,'the Tosefta barrel-boring definition should consolidate');
assert.equal(barrelExpert[0].sources.length,2,'both sources for the barrel-boring term must remain attached');

const rebellious=U.merge([
 {id:409,entry:sourceByRef.get('KRU20125'),meanings:[{text:'to make rebellious',label:''}]},
 {id:410,entry:sourceByRef.get('V01040'),meanings:[{text:'to make discontented, rebellious',label:'',section:'verb'}]}
],'תרעם');
assert.equal(rebellious.length,1,'the Pesikta Rabbati meaning should consolidate despite Jastrow giving the fuller gloss');
assert.equal(rebellious[0].sources.length,2,'both source citations should remain on the rebellious meaning');

const learning=U.merge([
 {id:403,entry:sourceByRef.get('KRU04223'),meanings:[{text:'acquired learning, tradition, study by heart',label:''}]},
 {id:404,entry:sourceByRef.get('C01376'),meanings:[
  {text:'acquired learning, study of tradition',label:'1',section:'noun'},
  {text:'version',label:'2',section:'noun'}
 ]}
],'גירסא');
assert.equal(learning.length,2,'the separate editorial sense "version" must remain distinct');
assert.equal(learning.filter(g=>g.sources.length===2).length,1,'only the acquired-learning sense should consolidate');

const coinAndWeight=U.merge([
 {id:405,entry:sourceByRef.get('KRU06285'),meanings:[
  {text:'a silver coin (one fourth of a Shekel)',label:'1'},
  {text:'a weight',label:'2'}
 ]},
 {id:406,entry:sourceByRef.get('G00147'),meanings:[
  {text:'a silver coin',label:'1',section:'noun'},
  {text:'a weight',label:'2',section:'noun'}
 ]}
],'זוז');
assert.equal(coinAndWeight.length,2,'coin and weight must remain separate senses');
assert(coinAndWeight.every(g=>g.sources.length===2),'both matching coin and weight senses should preserve both sources');

const muktzehToolAndSacrifice=U.merge([
 {id:417,entry:sourceByRef.get('KRU10885'),meanings:[
  {text:'a tool specially intended for cutting figs',label:'3'},
  {text:'an animal set aside for a sacrifice',label:'4'},
  {text:'that which is not counted on for use on the Sabbath or Holy Day',label:'5'}
 ]},
 {id:418,entry:sourceByRef.get('M00596'),meanings:[
  {text:'the tool specially intended',label:'3',section:'noun'},
  {text:'an animal set aside',label:'4',section:'noun'}
 ]}
],'מוקצה');
assert.equal(muktzehToolAndSacrifice.length,3,'the two matched Muktzeh senses must consolidate while the Sabbath-use sense stays separate');
assert.equal(muktzehToolAndSacrifice.filter(g=>g.sources.length===2).length,2,'both the fig-cutting tool and sacrifice-animal senses should retain both sources');
assert(muktzehToolAndSacrifice.some(g=>g.sources.length===1&&g.text==='that which is not counted on for use on the Sabbath or Holy Day'),'the unrelated Sabbath-use sense must remain independent');

const cutAndCutInto=U.merge([
 {id:411,entry:sourceByRef.get('KRU07668'),meanings:[
  {text:'to cut',label:''},{text:'to decide',label:''},{text:'to be cut',label:''}
 ]},
 {id:412,entry:sourceByRef.get('H01896'),meanings:[
  {text:'to be cut off, severed; to be cut into',label:'',section:'verb'}
 ]}
],'חתך');
assert.equal(cutAndCutInto.length,4,'the reviewed Niphal sense must merge without absorbing adjacent cut-off, active-cut, or decide senses');
assert.equal(cutAndCutInto.filter(g=>g.sources.length===2).length,1,'only the source-attested "to be cut into" sense should join');
assert(cutAndCutInto.some(g=>g.text==='to be cut off, severed'&&g.sources.length===1),'the distinct cut-off sense must remain independent');

const movementSenses=U.merge([
 {id:100,entry:{h:'טִלְטוּל',r:'KRU08043',source:'krupnik'},meanings:[{text:'moving',label:''},{text:'migration',label:''}]},
 {id:101,entry:{h:'טִלְטוּל',r:'I00486',source:'jastrow'},meanings:[{text:'moving, handling',label:''},{text:'migration, exile',label:''}]}
],'טלטול');
assert.equal(movementSenses.length,2,'separate movement and migration senses should map one-to-one');
assert(movementSenses.every(g=>g.sources.length===2),'each movement sense must retain both dictionary citations');

const countedAndAppointed=U.merge([
 {id:110,entry:{h:'מַנֵּי',r:'KRU11599',source:'krupnik'},meanings:[{text:'to be counted',label:''},{text:'to be appointed',label:''},{text:'to appoint, to ordain',label:''}]},
 {id:111,entry:{h:'מַנֵּי',r:'M01772',source:'jastrow'},meanings:[{text:'to be appointed, designated as deputy, to be ordained',label:''}]},
 {id:112,entry:{h:'מַנֵּי',r:'M01773',source:'jastrow'},meanings:[{text:'to appoint, ordain',label:''},{text:'to be numbered, counted; to vote',label:''}]}
],'מני');
assert.equal(countedAndAppointed.length,3,'counting and appointment senses must remain distinct while the complete reader-emitted counted/voting phrase consolidates');
assert(countedAndAppointed.every(g=>g.sources.length>=2),'each matching source sense should retain its source references');

const afflictionSenses=U.merge([
 {id:120,entry:{h:'סָגַף',r:'KRU13173',source:'krupnik'},meanings:[{text:'to plague, to afflict',label:''},{text:'to suffer',label:''}]},
 {id:121,entry:{h:'סָגַף',r:'O00163',source:'jastrow'},meanings:[{text:'to plague, afflict',label:''},{text:'to feel privation; to suffer',label:''}]}
],'סגף');
assert.equal(afflictionSenses.length,2,'the active afflicting sense and the suffering sense must remain separate');
assert(afflictionSenses.every(g=>g.sources.length===2),'both sources should be preserved on each matched affliction sense');

const decreeAndRemember=U.merge([
 {id:130,entry:{h:'פָּקַד',r:'KRU15801',source:'krupnik'},meanings:[{text:'to give in charge, to deposit',label:''},{text:'to be remembered',label:''},{text:'to be commanded',label:''}]},
 {id:131,entry:{h:'פָּקַד',r:'Q01449',source:'jastrow'},meanings:[{text:'to give in charge, entrust, deposit',label:''},{text:'to be visited, remembered, decreed upon',label:''},{text:'to be commanded, commissioned',label:''}]}
],'פקד');
assert.equal(decreeAndRemember.length,3,'the different senses of the same verb must consolidate one-to-one');
assert(decreeAndRemember.every(g=>g.sources.length===2),'each verb sense must keep both original dictionary references');

const pressedAndSqueezed=U.merge([
 {id:140,entry:{h:'רָצַף',r:'KRU18343',source:'krupnik'},meanings:[{text:'to press, to crush',label:''},{text:'to be squeezed',label:''}]},
 {id:141,entry:{h:'רָצַף',r:'T00995',source:'jastrow'},meanings:[{text:'to press, crush',label:''},{text:'to be squeezed, crushed',label:''}]}
],'רצף');
assert.equal(pressedAndSqueezed.length,2,'the active and passive meanings of the same root must stay distinct');
assert(pressedAndSqueezed.every(g=>g.sources.length===2),'both source records should be preserved for each active/passive sense');

const accidentConsolidation=U.merge([
 {id:2095,entry:sourceByRef.get('KRU02095'),meanings:[
  {text:'in accident',label:'1'},
  {text:'trouble',label:'2'}
 ]},
 {id:3220,entry:sourceByRef.get('A03220'),meanings:[{text:'accident, occurrence',label:''}]}
],S.normalize(sourceByRef.get('KRU02095').h));
assert.equal(accidentConsolidation.length,2,'the accident sense should merge without absorbing the separate trouble sense');
assert.equal(accidentConsolidation.find(g=>g.sources.length===2)?.text,'accident, occurrence','the source-specific accident wording should display once');
assert(accidentConsolidation.some(g=>g.text==='trouble'&&g.sources.length===1),'the separate trouble sense must remain independent');

const squeezeIntoConsolidation=U.merge([
 {id:7529,entry:sourceByRef.get('KRU07529'),meanings:[
  {text:'to string',label:'1'},
  {text:'to squeeze',label:'2'},
  {text:'to explain',label:'3'}
 ]},
 {id:1646,entry:sourceByRef.get('H01646'),meanings:[{text:'to squeeze into',label:''}]}
],S.normalize(sourceByRef.get('KRU07529').h));
assert.equal(squeezeIntoConsolidation.length,3,'the squeeze sense should consolidate without absorbing stringing or explaining');
assert.equal(squeezeIntoConsolidation.find(g=>g.sources.length===2)?.text,'to squeeze into','the more specific squeeze wording should display once');
assert(squeezeIntoConsolidation.some(g=>g.text==='to string'&&g.sources.length===1),'the stringing sense must remain independent');
assert(squeezeIntoConsolidation.some(g=>g.text==='to explain'&&g.sources.length===1),'the explaining sense must remain independent');

const howConsolidation=U.merge([
 {id:9370,entry:sourceByRef.get('KRU09370'),meanings:[{text:'in what manner? how?',label:''}]},
 {id:616,entry:sourceByRef.get('K00616'),meanings:[{text:'how?, in what manner?, in what respect?',label:''}]}
],S.normalize(sourceByRef.get('KRU09370').h));
assert.equal(howConsolidation.length,1,'the equivalent interrogative glosses should consolidate');
assert.equal(howConsolidation[0].sources.length,2,'both interrogative source entries should remain available');
assert.equal(howConsolidation[0].text,'how?, in what manner?, in what respect?','the fuller definition should display once');

const cleanDecision=value=>String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');
const decisionKey=(a,b,x,y)=>[a,b].sort().join('|')+'::'+[cleanDecision(x),cleanDecision(y)].sort().join(' | ');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU00677','A01073','because of','is it because? do you mean to say?')),'the question sense of אטו must remain distinct from its causal sense');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13403','O00538','grey colour','grey color, grey hair')),'Jastrow grey hair must not be re-queued against Krupnik grey colour');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08173','I00642','to grow dim','to grow faint, to die out, be extinguished')),'the accepted lamp-dimming mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU11537','M01662','descendant of a bastard','descendant of a mamzer, belonging to the mamzer class')),'the accepted mamzer-descendant mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12279','M03073','to speak metaphorically','to speak mataphorically, recite a mashal')),'the accepted metaphorical-speaking mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15200','Q00429',"to turn one's head",'to turn, twist')),'the accepted head-turning mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12825','N00944','marching das Fortziehen','moving, marching')),'the accepted travel/marching mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14380','P00539','separation. deed of partiton','separation, deed of partition')),'the accepted deed-of-partition mapping must not reappear as a semantic candidate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08415','J00058','husband’s brother, who in the case of his brother dying without issue marries his wife','husband’s brother, brother-in-law')),'the explanatory levirate clause must not reappear as a separate weak semantic candidate');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02911','B00899',"to recieve blows","to receive blows")),'source-verified mapping should be registered for KRU02911/B00899');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18262','T00833',"to set (jewels)","to set, enchase")),'source-verified mapping should be registered for KRU18262/T00833');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18742','U00547',"permitted (thing)","permission; it is permitted")),'source-verified mapping should be registered for KRU18742/U00547');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07872','I00261',"sufferer from hemorrhoids","sufferer from piles")),'source-verified mapping should be registered for KRU07872/I00261');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11045','M00855',"embroidered cover","embroidered horse-covers")),'source-verified mapping should be registered for KRU11045/M00855');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03356','B01289',"a kneeshaped pole","a knee-shaped pole")),'source-verified mapping should be registered for KRU03356/B01289');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03574','C00109',"a roll of dough","a lump of dough")),'source-verified mapping should be registered for KRU03574/C00109');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04825','D00176',"one afflicted with gonorrhoea","one afflicted with gonorrhœa")),'source-verified mapping should be registered for KRU04825/D00176');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05535','D01109',"Damascene plum","Damascene plums")),'source-verified mapping should be registered for KRU05535/D01109');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05707','E00251',"inhabitant of Hagra","inhabitants of Hagra")),'source-verified mapping should be registered for KRU05707/E00251');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06049','E00800',"debt for merchandise","debts for merchandise")),'source-verified mapping should be registered for KRU06049/E00800');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07416','H01448',"cleaning the head","cleansing the head")),'source-verified mapping should be registered for KRU07416/H01448');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09259','K00463',"to paint the eye-lids","to paint the eyelids")),'source-verified mapping should be registered for KRU09259/K00463');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09616','K00934',"leather thong","leather thongs")),'source-verified mapping should be registered for KRU09616/K00934');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09849','K01262',"a kind of beans","white beans")),'source-verified mapping should be registered for KRU09849/K01262');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10895','M00614',"watering time","watering times")),'source-verified mapping should be registered for KRU10895/M00614');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10895','M00614',"layer of stones","layers, piles of hewn stones")),'source-verified mapping should be registered for KRU10895/M00614');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10907','M00641',"threshing sledge","threshing ledge")),'source-verified mapping should be registered for KRU10907/M00641');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11008','M00804',"woman in childbed","travailing woman")),'source-verified mapping should be registered for KRU11008/M00804');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12738','N00791',"a Neronian coin","aNeronian coin")),'source-verified mapping should be registered for KRU12738/N00791');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12869','N01035',"dealer in naphta","dealer in naphtha")),'source-verified mapping should be registered for KRU12869/N01035');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13480','O00666',"silk-weavers trade","silk-weaver’s trade")),'source-verified mapping should be registered for KRU13480/O00666');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13990','O01573',"to make stink","to make offensive")),'source-verified mapping should be registered for KRU13990/O01573');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14047','O01700',"an unnamed Tannai","an unnamed authority")),'source-verified mapping should be registered for KRU14047/O01700');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04680','C01432',"woman engaged in the wine-press","woman engaged in the wine press, wine treader")),'source-verified mapping should be registered for KRU04680/C01432');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13073','N01375',"the status of the N’thinim (Josh. IX. 27)","the legal status of the Nathin; the class of N’thinim")),'source-verified mapping should be registered for KRU13073/N01375');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05607','E00048',"destruction","removal, destruction")),'source-verified mapping should be registered for KRU05607/E00048');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18006','T00299','interlaced branches','the interlaced branches of two neighboring trees.')),'the Hullin 140b interlaced-branches sense must be source-reviewed');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16365','R00278','a preparation of small fish','small fish preserved in brine')),'the Nedarim VI:4 preserved-fish sense must be source-reviewed');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04655','C01408','chalk','chalk, white earth')),'the Shabbat 50a chalk source must be linked to Jastrow C01408');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17713','C01408','chalk','chalk, white earth')),'the Yerushalmi Beitzah chalk source must be linked to Jastrow C01408');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05683','A00544','rim','border of a vessel, rim')),'the Kelim XXV:6 vessel-rim sense must be linked to Jastrow A00544');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05683','E00194','rim','border, rim')),'the E00194 cross-reference to the same vessel-rim sense must be linked');

for(const [jRef,lookup,jText] of [['A00544','אוגן','border of a vessel, rim'],['E00194','הוגן','border, rim']]){
 const rimGroups=U.merge([
  {id:7011,entry:sourceByRef.get('KRU05683'),meanings:[{text:'rim',label:''}]},
  {id:7012,entry:sourceByRef.get(jRef),meanings:[{text:jText,label:''}]}
 ],lookup);
 assert(rimGroups.some(group=>group.sources.some(source=>source.entry.r==='KRU05683')&&group.sources.some(source=>source.entry.r===jRef)),'the reviewed vessel-rim sense must merge for '+jRef);
}
for(const [krRef,lookup] of [['KRU04655','גרתקון'],['KRU17713','קרטיקון']]){
 const chalkGroups=U.merge([
  {id:7001,entry:sourceByRef.get(krRef),meanings:[{text:'chalk',label:''}]},
  {id:7002,entry:sourceByRef.get('C01408'),meanings:[{text:'chalk, white earth',label:''}]}
 ],lookup);
 assert(chalkGroups.some(group=>group.sources.some(source=>source.entry.r===krRef)&&group.sources.some(source=>source.entry.r==='C01408')),'the source-verified chalk sense must merge at lookup '+lookup+' for '+krRef);
}
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU08552','J00234',"weight, heaviness","weight")),'source-verified mapping should be registered for KRU08552/J00234');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU08816','J00581',"to be dear","to be dear, precious")),'source-verified mapping should be registered for KRU08816/J00581');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU08816','J00581',"to be heavy","to be heavy")),'source-verified mapping should be registered for KRU08816/J00581');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13241','O00258',"to plaster with lime","to plaster, whitewash")),'source-verified mapping should be registered for KRU13241/O00258');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06499','G00560',"voluptuous man","adulterer; voluptuous")),'source-verified mapping should be registered for KRU06499/G00560');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06852','H00496',"wrapper, envelope","wrapper of reed-matting")),'source-verified mapping should be registered for KRU06852/H00496');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07458','H01522',"adze, pick-axe","carpenter’s adze")),'source-verified mapping should be registered for KRU07458/H01522');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07512','H01611',"carob-tree and–pod","carob-pod; carob-tree")),'source-verified mapping should be registered for KRU07512/H01611');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU08782','J00533',"wing of a building","extension, wing")),'source-verified mapping should be registered for KRU08782/J00533');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13534','O00760',"basket","basket made of twigs.")),'source-verified mapping should be registered for KRU13534/O00760');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14185','P00174',"ramification","the full ramification of a tree")),'source-verified mapping should be registered for KRU14185/P00174');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14197','P00191',"cavity dug around a tree","cavity")),'source-verified mapping should be registered for KRU14197/P00191');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14770','P01185',"cutting","cutting fruit by the stalk")),'source-verified mapping should be registered for KRU14770/P01185');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14857','P01358',"arrangement of the speech or of prayer","arrangement")),'source-verified mapping should be registered for KRU14857/P01358');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15093','Q00250',"seam","the seam between a garment and its border")),'source-verified mapping should be registered for KRU15093/Q00250');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15386','Q00743',"lump","lump of brittle stone")),'source-verified mapping should be registered for KRU15386/Q00743');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15821','Q01497',"to paint","to paint the face with rouge")),'source-verified mapping should be registered for KRU15821/Q01497');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15821','Q01497',"to curl","to make small curls pasted on the forehead")),'source-verified mapping should be registered for KRU15821/Q01497');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09798','K01181',"divorce","divorce by means of a deed")),'source-verified mapping should be registered for KRU09798/K01181');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU19564','V00058',"shawl fastened on the shoulder","cloaks or shawls fastened on the shoulder")),'source-verified mapping should be registered for KRU19564/V00058');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09110','K00226',"pitcher","wine pitcher, jug")),'source-verified mapping should be registered for KRU09110/K00226');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09554','K00842',"brazier","stand, a portable brazier")),'source-verified mapping should be registered for KRU09554/K00842');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13751','O01132',"a jewel","red jewel, carnelian")),'source-verified mapping should be registered for KRU13751/O01132');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15513','Q00957',"a cloak","Brundisian cloak, travelling cloak")),'source-verified mapping should be registered for KRU15513/Q00957');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16327','R00213',"dish","banqueting dish, plate.")),'source-verified mapping should be registered for KRU16327/R00213');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16979','S00624',"hammer","mallet; smith’s hammer")),'source-verified mapping should be registered for KRU16979/S00624');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18521','U00170',"shoot","isolated, single shoot.")),'source-verified mapping should be registered for KRU18521/U00170');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05047','D00493',"guards","relays, guards at stations")),'source-verified mapping should be registered for KRU05047/D00493');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16245','R00074',"tongs","a pair of tongs")),'source-verified mapping should be registered for KRU16245/R00074');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18411','T01140',"chariot","chariot with horses")),'source-verified mapping should be registered for KRU18411/T01140');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18746','U00553',"a sort of shoe","shoe")),'source-verified mapping should be registered for KRU18746/U00553');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18760','U00571',"a cloak","a coarse cloak")),'source-verified mapping should be registered for KRU18760/U00571');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18840','U00755',"rinsing with water","rinsing")),'source-verified mapping should be registered for KRU18840/U00755');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU19665','V00260',"a sort of pastry","pastry")),'source-verified mapping should be registered for KRU19665/V00260');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09644','K00981',"spoon","pan, spoon")),'source-verified mapping should be registered for KRU09644/K00981');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09775','K01137',"a species of locusts","locusts")),'source-verified mapping should be registered for KRU09775/K01137');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09772','K01132',"a species of bats","bats")),'source-verified mapping should be registered for KRU09772/K01132');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09776','K01139',"a species of locusts","locusts")),'source-verified mapping should be registered for KRU09776/K01139');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09842','K01255',"a species of locusts","locusts")),'source-verified mapping should be registered for KRU09842/K01255');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10810','M00481',"a species of figs","figs")),'source-verified mapping should be registered for KRU10810/M00481');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10897','M00621',"a species of locusts","locusts")),'source-verified mapping should be registered for KRU10897/M00621');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13428','O00579',"ration","the daily ration")),'source-verified mapping should be registered for KRU13428/O00579');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13489','O00677',"chip","kindling chip")),'source-verified mapping should be registered for KRU13489/O00677');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15100','Q00260',"a coin (Dupondium)","Dupondium")),'source-verified mapping should be registered for KRU15100/Q00260');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15358','Q00688',"Pelusium in Egypt","Pelusium")),'source-verified mapping should be registered for KRU15358/Q00688');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15604','Q01117',"grain of pepper","pepper")),'source-verified mapping should be registered for KRU15604/Q01117');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03803','C00364','rough untrimmed stone, cobble','a rolling stone, rough untrimmed stone, cobble')),'source-verified mapping should be registered for the Bava Batra rough-stone sense');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03169','B01075','to bubble forth, to burst forth','to break through, bubble forth, burst forth')),'source-verified mapping should be registered for the bubble/burst-forth sense');

assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17489','S01587','symbolical form of making an agreement binding','affirmation, making sure; symbolical form of making an agreement binding')),'source-verified mapping should be registered for the legal kinyan sense');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11696','M01949','to make poor','to make poor, make contemptible')),'source-verified mapping should be registered for the active make-poor sense');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09446','K00711','a species of figs','figs')),'source-verified mapping should be registered for the specific fig variety');

const kinyan=U.merge([
 {id:17489,entry:{h:'קִנְיָן',r:'KRU17489',source:'krupnik'},meanings:[{text:'symbolical form of making an agreement binding',label:''}]},
 {id:1587,entry:{h:'קִנְיָן',r:'S01587'},meanings:[{text:'affirmation, making sure; symbolical form of making an agreement binding',label:'—3)'}]}
],'קִנְיָן');
assert.equal(kinyan.length,1,'the Bava Batra agreement-acquisition sense should consolidate');
assert.equal(kinyan[0].sources.length,2,'both legal-source records should remain available');

const makePoor=U.merge([
 {id:11696,entry:{h:'מִסְכֵּן',r:'KRU11696',source:'krupnik'},meanings:[
  {text:'to make poor',label:''},
  {text:'to become poor',label:'Nithpa.'}
 ]},
 {id:1949,entry:{h:'מִסְכֵּן',r:'M01949'},meanings:[
  {text:'to make poor, make contemptible',label:''},
  {text:'to become poor',label:'Nithpa.'}
 ]}
],'מִסְכֵּן');
assert.equal(makePoor.length,2,'the active and intransitive poor-making senses must remain separate');
assert(makePoor.some(group=>group.sources.length===2&&group.text.includes('to make poor')),'the active transitive sense should consolidate');
assert(makePoor.some(group=>group.sources.length===2&&group.text==='to become poor'),'the separate intransitive sense should also remain independently aligned');


const batSpecies=U.merge([
 {id:9772,entry:{h:'כְּרוּשְׁתֵּינָא',r:'KRU09772',source:'krupnik'},meanings:[{text:'a species of bats'}]},
 {id:1132,entry:{h:'כְּרוּשְׁתֵּינָא',r:'K01132'},meanings:[{text:'bats'}]}
],'כְּרוּשְׁתֵּינָא');
assert.equal(batSpecies.length,1,'the same Shabbat bat species should consolidate');
assert.equal(batSpecies[0].sources.length,2,'both Shabbat 78a source records should remain available');

const locustSpeciesA=U.merge([
 {id:9776,entry:{h:'כַּרְזְבָא',r:'KRU09776',source:'krupnik'},meanings:[{text:'a species of locusts'}]},
 {id:1139,entry:{h:'כַּרְזְבָא',r:'K01139'},meanings:[{text:'locusts'}]}
],'כַּרְזְבָא');
assert.equal(locustSpeciesA.length,1,'the Targum locust species should consolidate');
assert.equal(locustSpeciesA[0].sources.length,2,'both Targum citations should remain available');

const locustSpeciesB=U.merge([
 {id:9842,entry:{h:'כַּרְסֶפֶת',r:'KRU09842',source:'krupnik'},meanings:[{text:'a species of locusts'}]},
 {id:1255,entry:{h:'כַּרְסֶפֶת',r:'K01255'},meanings:[{text:'locusts'}]}
],'כַּרְסֶפֶת');
assert.equal(locustSpeciesB.length,1,'the Hullin locust species should consolidate');
assert.equal(locustSpeciesB[0].sources.length,2,'both Hullin 65b source records should remain available');

const figSpecies=U.merge([
 {id:10810,entry:{h:'מוֹכְסָסִים',r:'KRU10810',source:'krupnik'},meanings:[{text:'a species of figs'}]},
 {id:481,entry:{h:'מוֹכְסָסִים',r:'M00481'},meanings:[{text:'figs'}]}
],'מוֹכְסָסִים');
assert.equal(figSpecies.length,1,'the Bekhorot fig variety should consolidate');
assert.equal(figSpecies[0].sources.length,2,'both Bekhorot 8a records should remain available');

const locustSpeciesC=U.merge([
 {id:10897,entry:{h:'מוֹרָד',r:'KRU10897',source:'krupnik'},meanings:[{text:'a species of locusts'}]},
 {id:621,entry:{h:'מוֹרָד',r:'M00621'},meanings:[{text:'locusts'}]}
],'מוֹרָד');
assert.equal(locustSpeciesC.length,1,'the Tosefta locust species should consolidate');
assert.equal(locustSpeciesC[0].sources.length,2,'both Tosefta Hullin III:25 records should remain available');

const dailyRation=U.merge([
 {id:13428,entry:{h:'סִידּוּר',r:'KRU13428',source:'krupnik'},meanings:[{text:'ration',label:'3'}]},
 {id:579,entry:{h:'סִידּוּר',r:'O00579'},meanings:[{text:'the daily ration',label:'—4)'}]}
],'סִידּוּר');
assert.equal(dailyRation.length,1,'the Lev. Rabbah ration sense should consolidate');
assert.equal(dailyRation[0].sources.length,2,'both ration sense records should remain available');

const kindlingChip=U.merge([
 {id:13489,entry:{h:'סִילְתָּא',r:'KRU13489',source:'krupnik'},meanings:[{text:'chip'}]},
 {id:677,entry:{h:'סִילְתָּא',r:'O00677'},meanings:[
  {text:'kindling chip',label:'1'},
  {text:'log',label:'2'}
 ]}
],'סִילְתָּא');
assert.equal(kindlingChip.length,2,'the kindling-chip sense should consolidate without absorbing the separate log sense');
assert(kindlingChip.some(group=>group.sources.length===2&&group.text.includes('chip')),'both Bava Kamma kindling-chip records should consolidate');
assert(kindlingChip.some(group=>group.sources.length===1&&group.text==='log'),'the separate log sense must remain independent');

const dupondium=U.merge([
 {id:15100,entry:{h:'פּוּנְדְּיוֹן',r:'KRU15100',source:'krupnik'},meanings:[{text:'a coin (Dupondium)'}]},
 {id:260,entry:{h:'פּוּנְדְּיוֹן',r:'Q00260'},meanings:[{text:'Dupondium'}]}
],'פּוּנְדְּיוֹן');
assert.equal(dupondium.length,1,'the Roman Dupondium coin definitions should consolidate');
assert.equal(dupondium[0].sources.length,2,'both monetary source records should remain available');

const pelusium=U.merge([
 {id:15358,entry:{h:'פִּילוּסִין',r:'KRU15358',source:'krupnik'},meanings:[
  {text:'Pelusium in Egypt',label:'1'},
  {text:'Pelusian linen',label:'2'}
 ]},
 {id:688,entry:{h:'פִּילוּסִין',r:'Q00688'},meanings:[{text:'Pelusium',label:'1'}]}
],'פִּילוּסִין');
assert.equal(pelusium.length,2,'Pelusium should consolidate without absorbing the separate linen sense');
assert(pelusium.some(group=>group.sources.length===2&&group.text.includes('Pelusium')),'the Targum place-name sense should consolidate');
assert(pelusium.some(group=>group.sources.length===1&&group.text==='Pelusian linen'),'the separate linen sense must remain independent');


const tongs=U.merge([
 {id:16245,entry:{h:'צְבָת',r:'KRU16245',source:'krupnik'},meanings:[{text:'tongs'}]},
 {id:74,entry:{h:'צְבָת',r:'R00074'},meanings:[{text:'a pair of tongs'}]}
],'צְבָת');
assert.equal(tongs.length,1,'the Avot tongs definitions should consolidate');
assert.equal(tongs[0].sources.length,2,'both Avot V:6 source records should remain available');

const chariot=U.merge([
 {id:18411,entry:{h:'רְתִכָּא',r:'KRU18411',source:'krupnik'},meanings:[{text:'chariot'}]},
 {id:1140,entry:{h:'רְתִכָּא',r:'T01140'},meanings:[{text:'chariot with horses'}]}
],'רְתִכָּא');
assert.equal(chariot.length,1,'the Targum chariot definitions should consolidate');
assert.equal(chariot[0].sources.length,2,'both Genesis 41:43 source records should remain available');

const shoe=U.merge([
 {id:18746,entry:{h:'שׁוּרְצִיפָא',r:'KRU18746',source:'krupnik'},meanings:[{text:'a sort of shoe'}]},
 {id:553,entry:{h:'שׁוּרְצִיפָא',r:'U00553'},meanings:[{text:'shoe'}]}
],'שׁוּרְצִיפָא');
assert.equal(shoe.length,1,'the Yerushalmi shoe definitions should consolidate');
assert.equal(shoe[0].sources.length,2,'both Yevamot XII:12 source records should remain available');

const cloak=U.merge([
 {id:18760,entry:{h:'שׁוֹשִׁיפָא',r:'KRU18760',source:'krupnik'},meanings:[{text:'a cloak'}]},
 {id:571,entry:{h:'שׁוֹשִׁיפָא',r:'U00571'},meanings:[{text:'a coarse cloak'}]}
],'שׁוֹשִׁיפָא');
assert.equal(cloak.length,1,'the Targum cloak definitions should consolidate');
assert.equal(cloak[0].sources.length,2,'both Isaiah 3:22 source records should remain available');

const rinsing=U.merge([
 {id:18840,entry:{h:'שְׁטִיפָה',r:'KRU18840',source:'krupnik'},meanings:[{text:'rinsing with water'}]},
 {id:755,entry:{h:'שְׁטִיפָה',r:'U00755'},meanings:[{text:'rinsing'}]}
],'שְׁטִיפָה');
assert.equal(rinsing.length,1,'the cold-water rinsing definitions should consolidate');
assert.equal(rinsing[0].sources.length,2,'both purification source records should remain available');

const pastry=U.merge([
 {id:19665,entry:{h:'תּוּפְנָה',r:'KRU19665',source:'krupnik'},meanings:[{text:'a sort of pastry'}]},
 {id:260,entry:{h:'תּוּפְנָה',r:'V00260'},meanings:[{text:'pastry'}]}
],'תּוּפְנָה');
assert.equal(pastry.length,1,'the pastry definitions should consolidate');
assert.equal(pastry[0].sources.length,2,'both pastry source records should remain available');

const spoon=U.merge([
 {id:9644,entry:{h:'כַּף',r:'KRU09644',source:'krupnik'},meanings:[{text:'spoon',label:'1'}]},
 {id:981,entry:{h:'כַּף',r:'K00981'},meanings:[
  {text:'pan, spoon',label:'—5)'},
  {text:'top branch',label:'—4)'}
 ]}
],'כַּף');
assert.equal(spoon.length,2,'the spoon sense should consolidate without absorbing the separate palm-branch sense');
assert(spoon.some(group=>group.sources.length===2&&group.text.includes('spoon')),'both Kelim spoon definitions should consolidate');
assert(spoon.some(group=>group.sources.length===1&&group.text==='top branch'),'the separate palm-branch sense must remain independent');


const shoulderWrap=U.merge([
 {id:19564,entry:{h:'תבלטירים',r:'KRU19564',source:'krupnik'},meanings:[{text:'shawl fastened on the shoulder'}]},
 {id:58,entry:{h:'תבלטירים',r:'V00058'},meanings:[{text:'cloaks or shawls fastened on the shoulder'}]}
],'תבלטירים');
assert.equal(shoulderWrap.length,1,'the Sifrei shoulder-wrap definitions should consolidate');
assert.equal(shoulderWrap[0].sources.length,2,'both Sifrei Deuteronomy 234 source records should remain available');

const winePitcher=U.merge([
 {id:9110,entry:{h:'כּוּזָא',r:'KRU09110',source:'krupnik'},meanings:[{text:'pitcher'}]},
 {id:226,entry:{h:'כּוּזָא',r:'K00226'},meanings:[{text:'wine pitcher, jug'}]}
],'כּוּזָא');
assert.equal(winePitcher.length,1,'the Shabbat wine-pitcher definitions should consolidate');
assert.equal(winePitcher[0].sources.length,2,'both pitcher source records should remain available');

const brazier=U.merge([
 {id:9554,entry:{h:'כָּנוֹנָא',r:'KRU09554',source:'krupnik'},meanings:[{text:'brazier'}]},
 {id:842,entry:{h:'כָּנוֹנָא',r:'K00842'},meanings:[{text:'stand, a portable brazier'}]}
],'כָּנוֹנָא');
assert.equal(brazier.length,1,'the Beitzah portable-brazier definitions should consolidate');
assert.equal(brazier[0].sources.length,2,'both Beitzah 21b source records should remain available');

const carnelian=U.merge([
 {id:13751,entry:{h:'סָמְקָן',r:'KRU13751',source:'krupnik'},meanings:[{text:'a jewel'}]},
 {id:1132,entry:{h:'סָמְקָן',r:'O01132'},meanings:[{text:'red jewel, carnelian'}]}
],'סָמְקָן');
assert.equal(carnelian.length,1,'the Targum carnelian definitions should consolidate');
assert.equal(carnelian[0].sources.length,2,'both Exodus 28:17 source records should remain available');

const travellingCloak=U.merge([
 {id:15513,entry:{h:'פַּלְדֵּיס',r:'KRU15513',source:'krupnik'},meanings:[{text:'a cloak'}]},
 {id:957,entry:{h:'פַּלְדֵּיס',r:'Q00957'},meanings:[{text:'Brundisian cloak, travelling cloak'}]}
],'פַּלְדֵּיס');
assert.equal(travellingCloak.length,1,'the Tosefta travelling-cloak definitions should consolidate');
assert.equal(travellingCloak[0].sources.length,2,'both Megillah IV:30 source records should remain available');

const banquetDish=U.merge([
 {id:16327,entry:{h:'צוּעָה',r:'KRU16327',source:'krupnik'},meanings:[{text:'dish'}]},
 {id:213,entry:{h:'צוּעָה',r:'R00213'},meanings:[{text:'banqueting dish, plate.'}]}
],'צוּעָה');
assert.equal(banquetDish.length,1,'the Yerushalmi banqueting-dish definitions should consolidate');
assert.equal(banquetDish[0].sources.length,2,'both Ketubot X:33d source records should remain available');

const smithHammer=U.merge([
 {id:16979,entry:{h:'קוּרְנָס',r:'KRU16979',source:'krupnik'},meanings:[{text:'hammer'}]},
 {id:624,entry:{h:'קוּרְנָס',r:'S00624'},meanings:[{text:'mallet; smith’s hammer'}]}
],'קוּרְנָס');
assert.equal(smithHammer.length,1,'the Sabbath mallet/hammer definitions should consolidate');
assert.equal(smithHammer[0].sources.length,2,'both Sabbath hammer source records should remain available');

const vineShoot=U.merge([
 {id:18521,entry:{h:'שִׁבְקָא',r:'KRU18521',source:'krupnik'},meanings:[{text:'shoot'}]},
 {id:170,entry:{h:'שִׁבְקָא',r:'U00170'},meanings:[
  {text:'undressed vine',label:'1'},
  {text:'isolated, single shoot.',label:'—2)'}
 ]}
],'שִׁבְקָא');
assert.equal(vineShoot.length,2,'the single-shoot sense should consolidate without absorbing the separate undressed-vine sense');
assert(vineShoot.some(group=>group.sources.length===2&&group.text.includes('shoot')),'both Ezekiel 17:6 shoot definitions should consolidate');
assert(vineShoot.some(group=>group.sources.length===1&&group.text==='undressed vine'),'the separate undressed-vine sense must remain independent');


const twigBasket=U.merge([
 {id:13534,entry:{h:'סִיסָנָא',r:'KRU13534',source:'krupnik'},meanings:[
  {text:'twig',label:'1'},
  {text:'basket',label:'2'}
 ]},
 {id:760,entry:{h:'סִיסָנָא',r:'O00760'},meanings:[
  {text:'thorn, twig',label:'1'},
  {text:'basket made of twigs.',label:'—2)'}
 ]}
],'סִיסָנָא');
assert.equal(twigBasket.length,2,'the basket sense should consolidate while preserving the separate twig sense');
assert(twigBasket.some(group=>group.sources.length===2&&group.text.includes('basket')),'both Bava Metzia basket definitions should consolidate');
assert(twigBasket.some(group=>group.sources.length===2&&group.text.includes('twig')),'both Gittin twig definitions should remain available');

const ramification=U.merge([
 {id:14185,entry:{h:'עוּבָּא',r:'KRU14185',source:'krupnik'},meanings:[{text:'ramification',label:'2'}]},
 {id:174,entry:{h:'עוּבָּא',r:'P00174'},meanings:[{text:'the full ramification of a tree',label:'—2)'}]}
],'עוּבָּא');
assert.equal(ramification.length,1,'the Job 15:32 tree-ramification definitions should consolidate');
assert.equal(ramification[0].sources.length,2,'both tree-ramification source records should remain available');

const treeCavity=U.merge([
 {id:14197,entry:{h:'עוּגָּא',r:'KRU14197',source:'krupnik'},meanings:[{text:'cavity dug around a tree'}]},
 {id:191,entry:{h:'עוּגָּא',r:'P00191'},meanings:[
  {text:'cake',label:'1'},
  {text:'cavity',label:'—2)'}
 ]}
],'עוּגָּא');
assert.equal(treeCavity.length,2,'the tree-cavity sense should consolidate without absorbing the separate cake sense');
assert(treeCavity.some(group=>group.sources.length===2&&group.text.includes('cavity')),'both tree-cavity records should consolidate');
assert(treeCavity.some(group=>group.sources.length===1&&group.text==='cake'),'the separate cake sense must remain independent');

const fruitCutting=U.merge([
 {id:14770,entry:{h:'עֲקִיצָה',r:'KRU14770',source:'krupnik'},meanings:[
  {text:'sting',label:'1'},
  {text:'cutting',label:'2'}
 ]},
 {id:1185,entry:{h:'עֲקִיצָה',r:'P01185'},meanings:[
  {text:'sting',label:'1'},
  {text:'cutting fruit by the stalk',label:'—2)'}
 ]}
],'עֲקִיצָה');
assert.equal(fruitCutting.length,2,'the fruit-cutting sense should consolidate while sting remains separate');
assert(fruitCutting.some(group=>group.sources.length===2&&group.text.includes('cutting')),'both Maaser Sheni fruit-cutting records should consolidate');
assert(fruitCutting.some(group=>group.sources.length===2&&group.text==='sting'),'the separate sting sense should remain aligned independently');

const prayerArrangement=U.merge([
 {id:14857,entry:{h:'עֲרִיכוּת',r:'KRU14857',source:'krupnik'},meanings:[{text:'arrangement of the speech or of prayer'}]},
 {id:1358,entry:{h:'עֲרִיכוּת',r:'P01358'},meanings:[{text:'arrangement'}]}
],'עֲרִיכוּת');
assert.equal(prayerArrangement.length,1,'the Genesis Rabbah prayer-arrangement definitions should consolidate');
assert.equal(prayerArrangement[0].sources.length,2,'both Genesis Rabbah 49 source records should remain available');

const garmentSeam=U.merge([
 {id:15093,entry:{h:'פּוּמְבְּיָינֵי',r:'KRU15093',source:'krupnik'},meanings:[{text:'seam'}]},
 {id:250,entry:{h:'פּוּמְבְּיָינֵי',r:'Q00250'},meanings:[{text:'the seam between a garment and its border'}]}
],'פּוּמְבְּיָינֵי');
assert.equal(garmentSeam.length,1,'the Kiddushin seam definitions should consolidate');
assert.equal(garmentSeam[0].sources.length,2,'both Kiddushin 32a source records should remain available');

assert(U.reviewedSourceGlossPairs.has('KRU15386|Q00743::lump | lump of brittle stone'),'the stone-lump mapping key must be present');
const stoneLump=U.merge([
 {id:15386,entry:{h:'פִּיסָא',r:'KRU15386',source:'krupnik'},meanings:[
  {text:'lot',label:'1'},
  {text:'lump',label:'2'},
  {text:'bread',label:'3'}
 ]},
 {id:743,entry:{h:'פִּיסָא',r:'Q00743'},meanings:[
  {text:'lump of brittle stone',label:'1'}
 ]}
],'פִּיסָא');
assert.equal(stoneLump.length,3,'the stone-lump sense should consolidate without absorbing the lot or bread senses');
assert(stoneLump.some(group=>group.sources.length===2&&group.text.includes('lump')),'both Sanhedrin 64a lump definitions should consolidate');
assert(stoneLump.some(group=>group.sources.length===1&&group.text==='lot'),'the separate lot sense must remain independent');
assert(stoneLump.some(group=>group.sources.length===1&&group.text==='bread'),'the separate bread sense must remain independent');

const rougeAndCurls=U.merge([
 {id:15821,entry:{h:'פָּקַס',r:'KRU15821',source:'krupnik'},meanings:[
  {text:'open forcibly',label:'1'},
  {text:'to paint',label:'2'},
  {text:'to curl',label:'3'}
 ]},
 {id:1497,entry:{h:'פָּקַס',r:'Q01497'},meanings:[
  {text:'to paint the face with rouge',label:'1'},
  {text:'to make small curls pasted on the forehead',label:'—2)'}
 ]}
],'פָּקַס');
assert.equal(rougeAndCurls.length,3,'the two Shabbat grooming senses should consolidate separately from opening forcibly');
assert(rougeAndCurls.filter(group=>group.sources.length===2).length===2,'rouging and hair-curling should each consolidate as their own sense');
assert(rougeAndCurls.some(group=>group.sources.length===1&&group.text==='open forcibly'),'the separate animal-mouth opening sense must remain independent');


const wineTreader=U.merge([
 {id:4680,entry:{h:'גִּתִּית',r:'KRU04680',source:'krupnik'},meanings:[{text:'woman engaged in the wine-press'}]},
 {id:1432,entry:{h:'גִּתִּית',r:'C01432'},meanings:[{text:'woman engaged in the wine press, wine treader'}]}
],'גִּתִּית');
assert.equal(wineTreader.length,1,'the wine-treader definitions should consolidate');
assert.equal(wineTreader[0].sources.length,2,'both Genesis Rabbah and Esther Rabbah source records should remain available');

const nethinimStatus=U.merge([
 {id:13073,entry:{h:'נְתִינוּת',r:'KRU13073',source:'krupnik'},meanings:[{text:'the status of the N’thinim (Josh. IX. 27)'}]},
 {id:1375,entry:{h:'נְתִינוּת',r:'N01375'},meanings:[{text:'the legal status of the Nathin; the class of N’thinim'}]}
],'נְתִינוּת');
assert.equal(nethinimStatus.length,1,'the legal status of the Nethinim should consolidate');
assert.equal(nethinimStatus[0].sources.length,2,'both Tosefta Kiddushin V:4 records should remain available');

const destructionSense=U.merge([
 {id:5607,entry:{h:'הַבְעָרָה',r:'KRU05607',source:'krupnik'},meanings:[
  {text:'the kindling of fire',label:'1'},
  {text:'destruction',label:'2'}
 ]},
 {id:48,entry:{h:'הַבְעָרָה',r:'E00048'},meanings:[
  {text:'the law forbidding the kindling of fire on the Sabbath',label:'1'},
  {text:'removal, destruction',label:'—2)'},
  {text:'heating, fire',label:'—3)'}
 ]}
],'הַבְעָרָה');
assert.equal(destructionSense.length,4,'the destruction sense should consolidate while the distinct law, kindling, and altar-fire glosses stay separate');
assert(destructionSense.some(group=>group.sources.length===2&&group.text.includes('destruction')),'both Yerushalmi Sanhedrin destruction definitions should consolidate');
assert(destructionSense.some(group=>group.sources.length===1&&group.text.includes('law')),'the separate Sabbath-law sense must remain independent');
assert(destructionSense.some(group=>group.sources.length===1&&group.text.includes('kindling')),'the separate kindling-of-fire sense must remain independent');
assert(destructionSense.some(group=>group.sources.length===1&&group.text==='heating, fire'),'the separate altar-fire sense must remain independent');

const weightSense=U.merge([
 {id:8552,entry:{h:'יוֹקְרָא',r:'KRU08552',source:'krupnik'},meanings:[
  {text:'respect',label:'1'},
  {text:'weight, heaviness',label:'2'}
 ]},
 {id:234,entry:{h:'יוֹקְרָא',r:'J00234'},meanings:[
  {text:'high price',label:'1'},
  {text:'weight',label:'—2)'},
  {text:'feeling of heaviness',label:'—3)'}
 ]}
],'יוֹקְרָא');
assert.equal(weightSense.length,4,'the weight sense should consolidate while respect, high price, and asthma/heaviness stay separate');
assert(weightSense.some(group=>group.sources.length===2&&group.text.includes('weight')),'both Menachot 94b weight definitions should consolidate');
assert(weightSense.some(group=>group.sources.length===1&&group.text==='respect'),'the separate respect sense must remain independent');
assert(weightSense.some(group=>group.sources.length===1&&group.text==='high price'),'the separate high-price sense must remain independent');
assert(weightSense.some(group=>group.sources.length===1&&group.text==='feeling of heaviness'),'the separate asthma/heaviness sense must remain independent');

const dearAndHeavy=U.merge([
 {id:8816,entry:{h:'יְקַר',r:'KRU08816',source:'krupnik'},meanings:[
  {text:'to be heavy',label:'1'},
  {text:'to be dear',label:'2'}
 ]},
 {id:581,entry:{h:'יְקַר',r:'J00581'},meanings:[
  {text:'to be heavy',label:'1'},
  {text:'to be dear, precious',label:'—2)'}
 ]}
],'יְקַר');
assert.equal(dearAndHeavy.length,2,'heavy and dear meanings must consolidate as two separate senses');
assert(dearAndHeavy.every(group=>group.sources.length===2),'both heavy and dear source senses should be represented independently');

const plasterSense=U.merge([
 {id:13241,entry:{h:'סוּד',r:'KRU13241',source:'krupnik'},meanings:[{text:'to plaster with lime',label:'1'}]},
 {id:258,entry:{h:'סוּד',r:'O00258'},meanings:[{text:'to plaster, whitewash',label:'1'}]}
],'סוּד');
assert.equal(plasterSense.length,1,'the explicit plaster/whitewash sense should consolidate');
assert.equal(plasterSense[0].sources.length,2,'both Sotah VII:5 plastering source records should remain available');

const voluptuousMan=U.merge([
 {id:6499,entry:{h:'זַנַּאי',r:'KRU06499',source:'krupnik'},meanings:[{text:'voluptuous man'}]},
 {id:560,entry:{h:'זַנַּאי',r:'G00560'},meanings:[{text:'adulterer; voluptuous'}]}
],'זַנַּאי');
assert.equal(voluptuousMan.length,1,'the Shabbat voluptuous/adulterer definition should consolidate');
assert.equal(voluptuousMan[0].sources.length,2,'both Shabbat 156a source records should remain available');

const reedWrapper=U.merge([
 {id:6852,entry:{h:'חוֹתָל',r:'KRU06852',source:'krupnik'},meanings:[{text:'wrapper, envelope'}]},
 {id:496,entry:{h:'חוֹתָל',r:'H00496'},meanings:[{text:'wrapper of reed-matting'}]}
],'חוֹתָל');
assert.equal(reedWrapper.length,1,'the Kelim wrapper/bale definitions should consolidate');
assert.equal(reedWrapper[0].sources.length,2,'both Kelim XVI:5 source records should remain available');

const carpenterAdze=U.merge([
 {id:7458,entry:{h:'חֲצִינָא',r:'KRU07458',source:'krupnik'},meanings:[{text:'adze, pick-axe'}]},
 {id:1522,entry:{h:'חֲצִינָא',r:'H01522'},meanings:[{text:'carpenter’s adze'}]}
],'חֲצִינָא');
assert.equal(carpenterAdze.length,1,'the carpenter’s adze definitions should consolidate');
assert.equal(carpenterAdze[0].sources.length,2,'both tool source records should remain available');

const carobSense=U.merge([
 {id:7512,entry:{h:'חֲרוּב',r:'KRU07512',source:'krupnik'},meanings:[
  {text:'carob-tree and–pod',label:'1'},
  {text:'name of places in Palestine',label:'2'}
 ]},
 {id:1611,entry:{h:'חֲרוּב',r:'H01611'},meanings:[
  {text:'carob-pod; carob-tree',label:'1'},
  {text:'a variety of beans',label:'—2)'}
 ]}
],'חֲרוּב');
assert.equal(carobSense.length,3,'the carob sense should consolidate without absorbing the separate bean-variety and place-name senses');
assert(carobSense.some(group=>group.sources.length===2&&group.text.includes('carob')),'both carob-tree/pod source senses should consolidate');
assert(carobSense.some(group=>group.sources.length===1&&group.text.includes('beans')),'the separate bean-variety sense must remain independent');
assert(carobSense.some(group=>group.sources.length===1&&group.text.includes('places')),'the separate place-name sense must remain independent');


const receivedBlows=U.merge([
 {id:2911,entry:{h:'בְּלַע',r:'KRU02911',source:'krupnik'},meanings:[
  {text:'to absorb, to swallow',label:'1'},
  {text:'to recieve blows',label:'2'}
 ]},
 {id:899,entry:{h:'בְּלַע',r:'B00899'},meanings:[{text:'to receive blows',label:'transf.'}]}
],'בְּלַע');
assert.equal(receivedBlows.length,2,'the receiving-blows sense should consolidate without absorbing the separate swallow sense');
assert(receivedBlows.some(group=>group.sources.length===2&&group.text.includes('blows')),'both Menachot 7a receiving-blows senses should consolidate');
assert(receivedBlows.some(group=>group.sources.length===1&&group.text.includes('swallow')),'the separate swallowing sense must remain independent');

const jewelSetting=U.merge([
 {id:18262,entry:{h:'רְמַץ',r:'KRU18262',source:'krupnik'},meanings:[{text:'to set (jewels)',label:'2'}]},
 {id:833,entry:{h:'רְמַץ',r:'T00833'},meanings:[
  {text:'to weave in checkers, to variegate',label:'1'},
  {text:'to set, enchase',label:'—2)'}
 ]}
],'רְמַץ');
assert.equal(jewelSetting.length,2,'jewel-setting should consolidate without absorbing the separate weaving/variegating sense');
assert(jewelSetting.some(group=>group.sources.length===2&&group.text.includes('set')),'both Exodus 28:20 jewel-setting definitions should consolidate');
assert(jewelSetting.some(group=>group.sources.length===1&&group.text.includes('weave')),'the separate weaving sense must remain independent');

const permittedUse=U.merge([
 {id:18742,entry:{h:'שׁוּרַיי',r:'KRU18742',source:'krupnik'},meanings:[{text:'permitted (thing)'}]},
 {id:547,entry:{h:'שׁוּרַיי',r:'U00547'},meanings:[{text:'permission; it is permitted'}]}
],'שׁוּרַיי');
assert.equal(permittedUse.length,1,'the Yerushalmi permission definitions should consolidate');
assert.equal(permittedUse[0].sources.length,2,'both Demai II:22c source records should remain available');

const hemorrhoidSufferer=U.merge([
 {id:7872,entry:{h:'טָחוֹר',r:'KRU07872',source:'krupnik'},meanings:[{text:'sufferer from hemorrhoids'}]},
 {id:261,entry:{h:'טָחוֹר',r:'I00261'},meanings:[{text:'sufferer from piles'}]}
],'טָחוֹר');
assert.equal(hemorrhoidSufferer.length,1,'the Midrash Samuel hemorrhoid-sufferer definitions should consolidate');
assert.equal(hemorrhoidSufferer[0].sources.length,2,'both Midrash Samuel X source records should remain available');

const embroideredCover=U.merge([
 {id:11045,entry:{h:'מְחַטְפָא',r:'KRU11045',source:'krupnik'},meanings:[{text:'embroidered cover'}]},
 {id:855,entry:{h:'מְחַטְפָא',r:'M00855'},meanings:[{text:'embroidered horse-covers'}]}
],'מְחַטְפָא');
assert.equal(embroideredCover.length,1,'the Targum Esther embroidered-cover definitions should consolidate');
assert.equal(embroideredCover[0].sources.length,2,'both Esther VI:11 source records should remain available');

const ploughPole=U.merge([
 {id:3356,entry:{h:'בֶּרֶךְ',r:'KRU03356',source:'krupnik'},meanings:[{text:'a kneeshaped pole'}]},
 {id:1289,entry:{h:'בֶּרֶךְ',r:'B01289'},meanings:[
  {text:'knee',label:'1'},
  {text:'a knee-shaped pole',label:'—2)'}
 ]}
],'בֶּרֶךְ');
assert.equal(ploughPole.length,2,'the knee-shaped pole should consolidate while the anatomical knee remains separate');
assert(ploughPole.some(group=>group.sources.length===2&&group.text.includes('pole')),'both Taanit 25b plough-pole definitions should consolidate');
assert(ploughPole.some(group=>group.sources.length===1&&group.text==='knee'),'the anatomical knee sense must remain independent');

const doughRoll=U.merge([
 {id:3574,entry:{h:'גַּבְלוּל',r:'KRU03574',source:'krupnik'},meanings:[{text:'a roll of dough'}]},
 {id:109,entry:{h:'גַּבְלוּל',r:'C00109'},meanings:[{text:'a lump of dough'}]}
],'גַּבְלוּל');
assert.equal(doughRoll.length,1,'the Yerushalmi Challah dough-roll definitions should consolidate');
assert.equal(doughRoll[0].sources.length,2,'both Challah II:59a source records should remain available');

const gonorrhoeaSufferer=U.merge([
 {id:4825,entry:{h:'דּוֹבָנָא',r:'KRU04825',source:'krupnik'},meanings:[{text:'one afflicted with gonorrhoea'}]},
 {id:176,entry:{h:'דּוֹבָנָא',r:'D00176'},meanings:[{text:'one afflicted with gonorrhœa'}]}
],'דּוֹבָנָא');
assert.equal(gonorrhoeaSufferer.length,1,'the Targum Leviticus sufferer definitions should consolidate');
assert.equal(gonorrhoeaSufferer[0].sources.length,2,'both Leviticus XV:4 source records should remain available');

const damascenePlum=U.merge([
 {id:5535,entry:{h:'דַּרְמַסְקִינָא',r:'KRU05535',source:'krupnik'},meanings:[{text:'Damascene plum'}]},
 {id:1109,entry:{h:'דַּרְמַסְקִינָא',r:'D01109'},meanings:[{text:'Damascene plums'}]}
],'דַּרְמַסְקִינָא');
assert.equal(damascenePlum.length,1,'the Damascene-plum definitions should consolidate');
assert.equal(damascenePlum[0].sources.length,2,'both Tosefta Terumot VII:13 source records should remain available');

const hagrite=U.merge([
 {id:5707,entry:{h:'הוּנְגְּרָאָה',r:'KRU05707',source:'krupnik'},meanings:[{text:'inhabitant of Hagra'}]},
 {id:251,entry:{h:'הוּנְגְּרָאָה',r:'E00251'},meanings:[{text:'inhabitants of Hagra'}]}
],'הוּנְגְּרָאָה');
assert.equal(hagrite.length,1,'the Targum Psalms Hagra-inhabitant definitions should consolidate');
assert.equal(hagrite[0].sources.length,2,'both Psalms 83:7 source records should remain available');

const merchandiseDebt=U.merge([
 {id:6049,entry:{h:'הַקָּפָה',r:'KRU06049',source:'krupnik'},meanings:[{text:'debt for merchandise',label:'4'}]},
 {id:800,entry:{h:'הַקָּפָה',r:'E00800'},meanings:[{text:'debts for merchandise',label:'—4)'}]}
],'הַקָּפָה');
assert.equal(merchandiseDebt.length,1,'the Sheviit merchandise-debt definitions should consolidate');
assert.equal(merchandiseDebt[0].sources.length,2,'both Sheviit X:1 source records should remain available');

const headCleansing=U.merge([
 {id:7416,entry:{h:'חֲפִיפָה',r:'KRU07416',source:'krupnik'},meanings:[
  {text:'covering',label:'1'},
  {text:'sacred place',label:'2'},
  {text:'cleaning the head',label:'3'}
 ]},
 {id:1448,entry:{h:'חֲפִיפָה',r:'H01448'},meanings:[{text:'cleansing the head'}]}
],'חֲפִיפָה');
assert.equal(headCleansing.length,3,'head-cleansing should consolidate while covering and sacred-place senses remain separate');
assert(headCleansing.some(group=>group.sources.length===2&&group.text.includes('head')),'both Niddah 66b head-cleansing definitions should consolidate');
assert(headCleansing.some(group=>group.sources.length===1&&group.text==='covering'),'the covering sense must remain independent');
assert(headCleansing.some(group=>group.sources.length===1&&group.text==='sacred place'),'the sacred-place sense must remain independent');

const eyelidPainting=U.merge([
 {id:9259,entry:{h:'כָּחַל',r:'KRU09259',source:'krupnik'},meanings:[{text:'to paint the eye-lids'}]},
 {id:463,entry:{h:'כָּחַל',r:'K00463'},meanings:[{text:'to paint the eyelids'}]}
],'כָּחַל');
assert.equal(eyelidPainting.length,1,'the Shabbat eyelid-painting definitions should consolidate');
assert.equal(eyelidPainting[0].sources.length,2,'both Shabbat VIII:3/X:6 source records should remain available');

const leatherThong=U.merge([
 {id:9616,entry:{h:'כֶּסֶךְ',r:'KRU09616',source:'krupnik'},meanings:[{text:'leather thong'}]},
 {id:934,entry:{h:'כֶּסֶךְ',r:'K00934'},meanings:[{text:'leather thongs'}]}
],'כֶּסֶךְ');
assert.equal(leatherThong.length,1,'the Shabbat leather-thong definitions should consolidate');
assert.equal(leatherThong[0].sources.length,2,'both Shabbat 139b source records should remain available');

const whiteBeans=U.merge([
 {id:9849,entry:{h:'כְּרְפוֹנָה',r:'KRU09849',source:'krupnik'},meanings:[{text:'a kind of beans'}]},
 {id:1262,entry:{h:'כְּרְפוֹנָה',r:'K01262'},meanings:[{text:'white beans'}]}
],'כְּרְפוֹנָה');
assert.equal(whiteBeans.length,1,'the Yerushalmi white-bean definitions should consolidate');
assert.equal(whiteBeans[0].sources.length,2,'both Kilayim I:27a source records should remain available');

const wateringAndStones=U.merge([
 {id:10895,entry:{h:'מוּרְבִּית',r:'KRU10895',source:'krupnik'},meanings:[
  {text:'branch',label:'1'},
  {text:'watering time',label:'2'},
  {text:'layer of stones',label:'3'}
 ]},
 {id:614,entry:{h:'מוּרְבִּית',r:'M00614'},meanings:[
  {text:'watering times',label:'1'},
  {text:'layers, piles of hewn stones',label:'—2)'}
 ]}
],'מוּרְבִּית');
assert.equal(wateringAndStones.length,3,'watering and stone-layer senses should consolidate independently while the branch sense stays separate');
assert(wateringAndStones.filter(group=>group.sources.length===2).length===2,'watering times and stone layers should each consolidate separately');
assert(wateringAndStones.some(group=>group.sources.length===1&&group.text==='branch'),'the separate branch sense must remain independent');

const threshingSledge=U.merge([
 {id:10907,entry:{h:'מוֹרִיגָא',r:'KRU10907',source:'krupnik'},meanings:[
  {text:'threshing sledge',label:'1'},
  {text:'palate',label:'2'}
 ]},
 {id:641,entry:{h:'מוֹרִיגָא',r:'M00641'},meanings:[
  {text:'threshing ledge',label:'1'},
  {text:'palate',label:'—2)'}
 ]}
],'מוֹרִיגָא');
assert.equal(threshingSledge.length,2,'the threshing sledge and palate senses should remain separate');
assert(threshingSledge.every(group=>group.sources.length===2),'both Targum threshing-sledge and palate senses should align independently');

const womanInChildbed=U.merge([
 {id:11008,entry:{h:'מְחַבַּלְתָּא',r:'KRU11008',source:'krupnik'},meanings:[{text:'woman in childbed'}]},
 {id:804,entry:{h:'מְחַבַּלְתָּא',r:'M00804'},meanings:[{text:'travailing woman'}]}
],'מְחַבַּלְתָּא');
assert.equal(womanInChildbed.length,1,'the Genesis Rabbah woman-in-childbed definitions should consolidate');
assert.equal(womanInChildbed[0].sources.length,2,'both Genesis Rabbah 60 source records should remain available');

const neronianCoin=U.merge([
 {id:12738,entry:{h:'נִירוֹנִית',r:'KRU12738',source:'krupnik'},meanings:[{text:'a Neronian coin'}]},
 {id:791,entry:{h:'נִירוֹנִית',r:'N00791'},meanings:[{text:'aNeronian coin'}]}
],'נִירוֹנִית');
assert.equal(neronianCoin.length,1,'the Neronian-coin definitions should consolidate');
assert.equal(neronianCoin[0].sources.length,2,'both Bava Metzia 25b source records should remain available');

const naphthaDealer=U.merge([
 {id:12869,entry:{h:'נַפְטוֹיָא',r:'KRU12869',source:'krupnik'},meanings:[{text:'dealer in naphta'}]},
 {id:1035,entry:{h:'נַפְטוֹיָא',r:'N01035'},meanings:[{text:'dealer in naphtha'}]}
],'נַפְטוֹיָא');
assert.equal(naphthaDealer.length,1,'the Nedarim naphtha-dealer definitions should consolidate');
assert.equal(naphthaDealer[0].sources.length,2,'both Nedarim 91b source records should remain available');

const silkWeaversTrade=U.merge([
 {id:13480,entry:{h:'סִילִיקְרָאוּת',r:'KRU13480',source:'krupnik'},meanings:[{text:'silk-weavers trade'}]},
 {id:666,entry:{h:'סִילִיקְרָאוּת',r:'O00666'},meanings:[{text:'silk-weaver’s trade'}]}
],'סִילִיקְרָאוּת');
assert.equal(silkWeaversTrade.length,1,'the Pesikta silk-weaver-trade definitions should consolidate');
assert.equal(silkWeaversTrade[0].sources.length,2,'both Pesikta Rabbati 25 source records should remain available');

const makeStink=U.merge([
 {id:13990,entry:{h:'סָרַח',r:'KRU13990',source:'krupnik'},meanings:[
  {text:'to smell badly',label:'1'},
  {text:'to make stink',label:'2'}
 ]},
 {id:1573,entry:{h:'סָרַח',r:'O01573'},meanings:[
  {text:'to make offensive',label:'Hif. 1'},
  {text:'to become vapid, putrid; to smell badly',label:'Hif. 2'}
 ]}
],'סָרַח');
assert.equal(makeStink.length,3,'the Hifil make-stink sense should consolidate without absorbing the separate smell-badly senses');
assert(makeStink.some(group=>group.sources.length===2&&group.text.includes('offensive')),'both Hifil make-stink definitions should consolidate');
assert(makeStink.filter(group=>group.sources.length===1).length===1,'the separate intransitive vapid/putrid meaning must remain distinct');
assert(makeStink.some(group=>group.sources.length===1&&group.text.includes('vapid')),'the separate intransitive vapid/putrid sense must remain independent');

const unnamedTannai=U.merge([
 {id:14047,entry:{h:'סְתִימְתָּאָה',r:'KRU14047',source:'krupnik'},meanings:[{text:'an unnamed Tannai'}]},
 {id:1700,entry:{h:'סְתִימְתָּאָה',r:'O01700'},meanings:[{text:'an unnamed authority'}]}
],'סְתִימְתָּאָה');
assert.equal(unnamedTannai.length,1,'the Bekhorot unnamed-Tannai definitions should consolidate');
assert.equal(unnamedTannai[0].sources.length,2,'both Bekhorot 30a source records should remain available');

const buildingWing=U.merge([
 {id:8782,entry:{h:'יָצִיעַ',r:'KRU08782',source:'krupnik'},meanings:[{text:'wing of a building'}]},
 {id:533,entry:{h:'יָצִיעַ',r:'J00533'},meanings:[{text:'extension, wing'}]}
],'יָצִיעַ');
assert.equal(buildingWing.length,1,'the Bava Batra building-wing definitions should consolidate');
assert.equal(buildingWing[0].sources.length,2,'both Bava Batra IV:1 source records should remain available');

const divorceByDocument=U.merge([
 {id:9798,entry:{h:'כְּרִיתָה',r:'KRU09798',source:'krupnik'},meanings:[
  {text:'cutting',label:'1'},
  {text:'divorce',label:'4'}
 ]},
 {id:1181,entry:{h:'כְּרִיתָה',r:'K01181'},meanings:[
  {text:'cutting of genitals, mutilation',label:'1'},
  {text:'divorce by means of a deed',label:'—2)'}
 ]}
],'כְּרִיתָה');
assert(divorceByDocument.some(group=>group.sources.length===2&&group.text.includes('divorce')),'the Gittin 10b divorce sense should consolidate');
assert(divorceByDocument.some(group=>group.sources.length===1&&group.text.includes('cutting of genitals')),'the separate mutilation sense must remain distinct');

const stationGuards=U.merge([
 {id:5047,entry:{h:'דִּידְכֵי',r:'KRU05047',source:'krupnik'},meanings:[
  {text:'guards',label:'1'},
  {text:'messengers',label:'2'}
 ]},
 {id:493,entry:{h:'דִּידְכֵי',r:'D00493'},meanings:[{text:'relays, guards at stations'}]}
],'דִּידְכֵי');
assert.equal(stationGuards.length,2,'the station-guard sense should consolidate without absorbing the separate messenger sense');
assert(stationGuards.some(group=>group.sources.length===2&&group.text.includes('guards')),'both Yoma station-guard definitions should consolidate');
assert(stationGuards.some(group=>group.sources.length===1&&group.text==='messengers'),'the separate messenger sense must remain independent');

const locustSpeciesD=U.merge([
 {id:9775,entry:{h:'כְּרָזָא',r:'KRU09775',source:'krupnik'},meanings:[{text:'a species of locusts'}]},
 {id:1137,entry:{h:'כְּרָזָא',r:'K01137'},meanings:[{text:'locusts'}]}
],'כְּרָזָא');
assert.equal(locustSpeciesD.length,1,'the Hullin 62b locust definitions should consolidate');
assert.equal(locustSpeciesD[0].sources.length,2,'both Hullin 62b source records should remain available');

const pepperGrain=U.merge([
 {id:15604,entry:{h:'פִּלְפָּל',r:'KRU15604',source:'krupnik'},meanings:[{text:'grain of pepper'}]},
 {id:1117,entry:{h:'פִּלְפָּל',r:'Q01117'},meanings:[{text:'pepper'}]}
],'פִּלְפָּל');
assert.equal(pepperGrain.length,1,'the Shabbat grain-of-pepper definitions should consolidate');
assert.equal(pepperGrain[0].sources.length,2,'both Shabbat pepper source records should remain available');

const figVariety=U.merge([
 {id:9446,entry:{h:'כְּלוּפְסִין',r:'KRU09446',source:'krupnik'},meanings:[{text:'a species of figs',label:''}]},
 {id:711,entry:{h:'כְּלוּפְסִין',r:'K00711'},meanings:[
  {text:'figs',label:'1'},
  {text:'a species of table-olives',label:'2'}
 ]}
],'כְּלוּפְסִין');
assert.equal(figVariety.length,2,'the fig variety should consolidate without absorbing the separate table-olive sense');
assert(figVariety.some(group=>group.sources.length===2&&group.text.includes('figs')),'both Nedarim fig-variety records should consolidate');
assert(figVariety.some(group=>group.sources.length===1&&group.text.includes('olives')),'the separate table-olive sense must remain distinct');

assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04044','C00632',"earth embankment, steep banks","a steep")),'source-verified whole-gloss mapping must be registered: C00632 / KRU04044');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14780','P01211',"to cut (fruits) by the stalks","to cut fruit by the stalks.")),'source-verified whole-gloss mapping must be registered: P01211 / KRU14780');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15901','Q01641',"resident of an open place","one residing in an open place")),'source-verified whole-gloss mapping must be registered: Q01641 / KRU15901');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02398','B00982',"negligence","indifference, willful negligence")),'source-verified whole-gloss mapping must be registered: B00982 / KRU02398');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU01212','A01838',"according to","according to the opinion, in the sense of")),'source-verified whole-gloss mapping must be registered: A01838 / KRU01212');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU01341','A02041',"faith, trust","faith in Providence")),'source-verified whole-gloss mapping must be registered: A02041 / KRU01341');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU01578','A02408',"road, way","paved way, public road")),'source-verified whole-gloss mapping must be registered: A02408 / KRU01578');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03401','B01342',"cypress or pine-tree","cypress")),'source-verified whole-gloss mapping must be registered: B01342 / KRU03401');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07984','I00408',"a stand for a stove","receptacle of overflow, a stand for a portable stove")),'source-verified mapping must be registered: I00408 / KRU07984');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU19457','U01938',"dry soil","hot and dry soil")),'source-verified mapping must be registered: U01938 / KRU19457');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03526','C00053',"an abnormally tall person","an abnormally tall and slim person with shaking gait")),'source-verified mapping must be registered: C00053 / KRU03526');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03298','B00711',"exact account","exact account of wine measures")),'source-verified mapping must be registered: B00711 / KRU03298');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03519','C00044',"small stubble used as fuel","rakings, small stubble, straw")),'source-verified mapping must be registered: C00044 / KRU03519');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05768','E00343',"upturning, scratching (of chickens)","damage done by scratching chickens")),'source-verified mapping must be registered: E00343 / KRU05768');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14213','P00224',"shrunk reed","shrunk")),'source-verified mapping must be registered: P00224 / KRU14213');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU01926','A02946',"a species of fish","fish")),'source-verified mapping must be registered: A02946 / KRU01926');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU01200','A01818',"linen sheet","wrapping cloth, sheet, bathing clothes")),'source-verified mapping must be registered: A01818 / KRU01200');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02266','B00055',"image, shadow","reflected image")),'source-verified mapping must be registered: B00055 / KRU02266');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02652','B00656',"hair","thread, a single hair")),'source-verified mapping must be registered: B00656 / KRU02652');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02633','B00615',"mixture","thorough mixture, even distribution of mixed objects")),'source-verified mapping must be registered: B00615 / KRU02633');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03814','C00377',"Roman) shoes, which leave the toes uncovered","shoes")),'source-verified mapping must be registered: C00377 / KRU03814');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04215','C00824',"deduction from the price","deduction")),'source-verified mapping must be registered: C00824 / KRU04215');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04594','C01305',"grist-maker or dealer","grist-maker")),'source-verified mapping must be registered: C01305 / KRU04594');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04675','C01425',"to wrestle","to wrestle, fight")),'source-verified mapping must be registered: C01425 / KRU04675');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04973','D00390',"to tread","to tread upon, trample")),'source-verified mapping must be registered: D00390 / KRU04973');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03320','B01237',"to recover, to get strong","to become strong")),'source-verified mapping must be registered: B01237 / KRU03320');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03518','C00041',"rakings heap","rakings")),'source-verified mapping must be registered: C00041 / KRU03518');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04203','C00806',"shoot (of a plant)","shoot")),'source-verified mapping must be registered: C00806 / KRU04203');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04556','C01259',"wheel-works of a well","wheel-works")),'source-verified mapping must be registered: C01259 / KRU04556');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU18037','T00354',"soft date","soft, green date")),'source-verified mapping must be registered: T00354 / KRU18037');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09533','K00817',"to lay a net","to lay a trap, net")),'source-verified mapping must be registered: K00817 / KRU09533');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09533','K00817',"to lay a net","to lay a trap")),'source-verified mapping must be registered: K00817 / KRU09533');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05539','D01113',"to stamp","to tread, stamp")),'source-verified mapping must be registered: D01113 / KRU05539');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05539','D01113',"to press (the knife)","to press")),'source-verified mapping must be registered: D01113 / KRU05539');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU05539','D01113',"to stuff","to stuff food into the camel’s mouth")),'source-verified mapping must be registered: D01113 / KRU05539');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03800','C00362',"creature","inner body, creature")),'source-verified mapping must be registered: C00362 / KRU03800');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06435','G00440',"entitled","entitled to possession")),'source-verified mapping must be registered: G00440 / KRU06435');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02813','B00781',"a species of pears","pears")),'source-verified mapping must be registered: B00781 / KRU02813');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06628','H00082',"a sort of cakes","cakes")),'source-verified mapping must be registered: H00082 / KRU06628');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06642','H00112',"Parsee priest","Parsee")),'source-verified mapping must be registered: H00112 / KRU06642');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06720','H00248',"cheese","soft cheese")),'source-verified mapping must be registered: H00248 / KRU06720');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06775','H00358',"knife","slaughtering knife")),'source-verified mapping must be registered: H00358 / KRU06775');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07276','H01186',"leavened (bread)","leavened")),'source-verified mapping must be registered: H01186 / KRU07276');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03500','C00016',"to grow","to grow high")),'source-verified mapping must be registered: C00016 / KRU03500');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03500','C00016',"to be elated, to be exalted","to be exalted; to be proud")),'source-verified mapping must be registered: C00016 / KRU03500');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03320','B01237',"to recover, to get strong","to get well, strong")),'source-verified mapping must be registered: B01237 / KRU03320');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU02166','A03336',"skin","dressed skin")),'source-verified mapping must be registered: A03336 / KRU02166');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04385','C01038',"to do one good or evil","to do one good")),'source-verified mapping must be registered: C01038 / KRU04385');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU04979','D00406',"to remove","to remove hurriedly")),'source-verified mapping must be registered: D00406 / KRU04979');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09387','K00643',"beating (of flax)","beating")),'source-verified mapping must be registered: K00643 / KRU09387');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09415','K00673',"guard-house","guard-house at the gate")),'source-verified mapping must be registered: K00673 / KRU09415');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09459','K00723',"calyx of flowers","calyx")),'source-verified mapping must be registered: K00723 / KRU09459');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU09473','K00741',"a mantle","a fine mantle")),'source-verified mapping must be registered: K00741 / KRU09473');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17797','K01225',"bell","the shepherd’s bell")),'source-verified mapping must be registered: K01225 / KRU17797');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10160','L00353',"hissing (of the serpent)","hissing")),'source-verified mapping must be registered: L00353 / KRU10160');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10695','M00327',"whip","chastising whip")),'source-verified mapping must be registered: M00327 / KRU10695');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU10985','M00759',"channel","irrigating channel")),'source-verified mapping must be registered: M00759 / KRU10985');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11012','M00857',"to protest","to protest against")),'source-verified mapping must be registered: M00857 / KRU11012');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11063','M00885',"to remit (a debt)","to remit")),'source-verified mapping must be registered: M00885 / KRU11063');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11381','M01370',"a kind of boat","boat")),'source-verified mapping must be registered: M01370 / KRU11381');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11815','M02185',"cave","burial cave")),'source-verified mapping must be registered: M02185 / KRU11815');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11881','M02294',"mouthpiece","overlaid mouthpiece")),'source-verified mapping must be registered: M02294 / KRU11881');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11886','M02309',"to wring out","to wring")),'source-verified mapping must be registered: M02309 / KRU11886');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU11964','M02459',"teacher","primary teacher")),'source-verified mapping must be registered: M02459 / KRU11964');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12686','N00704',"libation","the act of libation")),'source-verified mapping must be registered: N00704 / KRU12686');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12707','N00737',"the constellation of Orion","Orion")),'source-verified mapping must be registered: N00737 / KRU12707');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12741','N00795',"marriage","taking in marriage")),'source-verified mapping must be registered: N00795 / KRU12741');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12768','N00854',"wooden) lid","lid")),'source-verified mapping must be registered: N00854 / KRU12768');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU12837','N00969',"tank of the press","tank")),'source-verified mapping must be registered: N00969 / KRU12837');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU13548','O00788',"clapping of the hands","clapping")),'source-verified mapping must be registered: O00788 / KRU13548');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14428','P00605',"clapper","clapper of a bell.")),'source-verified mapping must be registered: P00605 / KRU14428');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU14762','P01174',"tying the sacrifice","tying")),'source-verified mapping must be registered: P01174 / KRU14762');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15143','Q00341',"the festival of Purim","Purim")),'source-verified mapping must be registered: Q00341 / KRU15143');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15254','Q00520',"jar","wine jar")),'source-verified mapping must be registered: Q00520 / KRU15254');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU15525','Q00979',"chest, box","money chest, jewelry box")),'source-verified mapping must be registered: Q00979 / KRU15525');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16416','R00391',"bundle","tight bundle")),'source-verified mapping must be registered: R00391 / KRU16416');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16742','S00205',"bluntness","bluntness of teeth")),'source-verified mapping must be registered: S00205 / KRU16742');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16888','S00457',"cup","a rough-edged cup.")),'source-verified mapping must be registered: S00457 / KRU16888');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16913','S00506',"handle","the handle of a hoe")),'source-verified mapping must be registered: S00506 / KRU16913');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16985','S00631',"a kind of cups","cups")),'source-verified mapping must be registered: S00631 / KRU16985');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU16991','S00645',"croaking (raven)","croaking")),'source-verified mapping must be registered: S00645 / KRU16991');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17095','S00855',"cluster of dates","cluster")),'source-verified mapping must be registered: S00855 / KRU17095');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17103','S00870',"bowing","bowing to the ground")),'source-verified mapping must be registered: S00870 / KRU17103');
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU17187','S01017',"song","rhythmic song.")),'source-verified mapping must be registered: S01017 / KRU17187');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU03954','C00536',"circumcision","circumcision")),'source-verified alternative mapping must be registered: C00536 / KRU03954');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU03954','C00536',"feast of circumcision","feast of circumcision")),'source-verified alternative mapping must be registered: C00536 / KRU03954');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU03954','C00536',"the circumcised membrum","the circumcised membrum")),'source-verified alternative mapping must be registered: C00536 / KRU03954');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU04385','C01038',"to be bestowed","to be bestowed")),'source-verified alternative mapping must be registered: C01038 / KRU04385');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU04979','D00406',"to be suspended","to be pushed aside")),'source-verified alternative mapping must be registered: D00406 / KRU04979');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU04979','D00406',"to be suspended","suspended")),'source-verified alternative mapping must be registered: D00406 / KRU04979');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU06547','G00654','dealer in leather bags','maker of and dealer in leather bags')),'known occupational false positives must be recorded as rejected');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU10278','L00533','there is','there is (was) not')),'negative-particle distinctions must be recorded as rejected');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03526','C00053','The Most High','high, exalted, elevated')),'divine titles must not be merged with ordinary adjectives');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU04694','D00017',"to flow out","to flow")),'reviewed decision must remain rejected: D00017 / KRU04694');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03682','C00244',"to cut, esp: to harvest dates","to cut into")),'reviewed false positive must remain rejected: C00244 / KRU03682');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03956','C00538',"to cut, to shear","to cut into, interrupt")),'reviewed false positive must remain rejected: C00538 / KRU03956');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU04094','C00577',"cut, wound","what is to be cut")),'reviewed false positive must remain rejected: C00577 / KRU04094');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12418','N00250',"to conduct o. s.","to lead, conduct")),'reviewed candidate must remain rejected: N00250 / KRU12418');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15603','Q01116',"to roll onself","to roll in, cover with")),'reviewed candidate must remain rejected: Q01116 / KRU15603');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU18682','U00438',"in the name of","name")),'reviewed candidate must remain rejected: U00438 / KRU18682');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU18682','U00437',"in the name of","name, title;")),'reviewed candidate must remain rejected: U00437 / KRU18682');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU20035','V00886',"the New Year’s day","the prayers on the New Year interspersed with blowing the Shofar, the Musaf of the New Year’s Day")),'reviewed candidate must remain rejected: V00886 / KRU20035');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03023','B00986',"royal seat, palace","of the palace")),'reviewed false positive must remain rejected: B00986 / KRU03023');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03220','B01135',"valley","Valley of")),'reviewed false positive must remain rejected: B01135 / KRU03220');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU05415','D00950',"with the knowledge of, with the consent of","knowledge, mind; temperament, physical disposition, constitution")),'reviewed false positive must remain rejected: D00950 / KRU05415');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU17926','T00128',"to lie","to lie with, copulate with, cover")),'reviewed false positive must remain rejected: T00128 / KRU17926');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU18302','T00918',"to be broken in","to be broken")),'reviewed false positive must remain rejected: T00918 / KRU18302');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU20168','V01113',"from below","below")),'reviewed false positive must remain rejected: V01113 / KRU20168');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16710','S00123',"holiness","his holiness")),'reviewed false positive must remain rejected: S00123 / KRU16710');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU11621','M01807','a trader enjoying a monopoly','a trading mart enjoying a monopoly.')),'trader and trading mart must remain distinct');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU19456','U01960','to rest, to dwell','to cause to rest')),'the base-form resting sense must remain distinct from Hifil cause-to-rest');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU17591','S01764','to cause to leap','to leap; to skip')),'Piel leaping/skipping must remain distinct from Hifil cause-to-leap');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12265','M03050','college, academy','the proceedings at college, subject of discussions')),'the college institution must remain distinct from proceedings held there');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13570','O00825','the possessor of confiscated property','property confiscated by the Roman government')),'the possessor must remain distinct from confiscated property');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13570','O00825','the law concerning the purchase of confiscated property','property confiscated by the Roman government')),'the law governing confiscated-property purchases must remain distinct from the property itself');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU06892','H00561','to turn back','to cause to turn back, to cause to flee')),'intransitive and causative turn-back senses must remain distinct');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU01358','A02071','night','this evening, last night')),'the noun night and the adverbial time expression must remain distinct');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07673','H01900','to close, to end','to close up')),'physical closing and liturgical ending must remain distinct senses');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06494','G00538','at times','times')),'ambiguous time/times candidates must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU14780','P01211',"to sting","to sting, prick")),'reviewed decision must remain deferred: P01211 / KRU14780');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU17632','S01839','a ceremony of severing family connections with a man who married beneath his social rank','cutting off, severing family connections; ḳ’tsatsah, a ceremony attending the sale of an heirloom to an outsider, and the marriage of a man beneath his social rank')),'the Ketzatzah partial-sense candidate must remain deferred until its exact clause is isolatable');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU09440','K00703','is there any? has any? etc. (introducing a question)','is there any? has any?')),'the interrogative כלום sense must be reviewed as a source-scoped alternative pair');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU03954','C00536','circumcision','circumcision')),'the circumcision alternative must be reviewed separately');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU03954','C00536','feast of circumcision','feast of circumcision')),'the feast-of-circumcision alternative must be reviewed separately');
const circumcisionSense=U.merge([
 {id:7039,entry:sourceByRef.get('KRU03954'),meanings:[{text:'circumcision, feast of circumcision',label:'1)'}]},
 {id:536,entry:sourceByRef.get('C00536'),meanings:[{text:'circumcision, feast of circumcision; the circumcised membrum',label:''}]}
 ],'גזורתא');
assert.equal(circumcisionSense.length,2,'the ceremony segment should consolidate while the separate bodily sense remains apart');
assert(circumcisionSense.some(group=>group.sources.length===2&&group.text.includes('circumcision')),'the circumcision ceremony should merge across both dictionaries');
assert(circumcisionSense.some(group=>group.sources.length===1&&group.text==='the circumcised membrum'),'the additional Jastrow bodily sense must remain independent');
const interrogativeKolum=U.merge([
 {id:7094,entry:sourceByRef.get('KRU09440'),meanings:[{text:'is there any? has any? etc. (introducing a question)',label:'3)'}]},
 {id:7003,entry:sourceByRef.get('K00703'),meanings:[{text:'is there any? has any?',label:'2)'}]}
 ],'כלום');
assert.equal(interrogativeKolum.length,1,'the shared interrogative sense should consolidate without absorbing the other numbered senses');
assert.equal(interrogativeKolum[0].sources.length,2,'both source records should remain available for the interrogative sense');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU14780','P01211',"to prick, to taunt","to sting, prick")),'reviewed decision must remain deferred: P01211 / KRU14780');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03808','C00369','clapper of a bell','clapper')),'cross-reference-only clapper candidate must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06441','G00462',"claim","possession, taking possession, claim")),'one-to-many or source-uncertain candidate must remain deferred: G00462 / KRU06441');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06441','G00462',"taking possession","possession, taking possession, claim")),'one-to-many or source-uncertain candidate must remain deferred: G00462 / KRU06441');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19048','U01132',"apartment","dwelling, tent; apartment.")),'one-to-many or source-uncertain candidate must remain deferred: U01132 / KRU19048');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19048','U01132',"tent dwelling","dwelling, tent; apartment.")),'one-to-many or source-uncertain candidate must remain deferred: U01132 / KRU19048');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03320','B01237',"to hollow out, to perforate","to permeate, perforate")),'one-to-many or source-uncertain candidate must remain deferred: B01237 / KRU03320');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU07233','H01124','to be fine','to be smooth and fine')),'the potentially different smooth-edge sense must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06406','G00388','trembling','trembling commotion')),'source-context-dependent trembling candidate must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU09361','K00605',"extremely tall","an extremely tall and unshapely person")),'source-uncertain candidate must remain deferred: K00605 / KRU09361');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU04979','D00406',"to push, to hurry","to push away, thrust")),'source-uncertain candidate must remain deferred: D00406 / KRU04979');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU10160','L00353',"whisper","whisper; spell, charm")),'multi-sense or grammatical-direction candidate must remain deferred: L00353 / KRU10160');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU10170','L00372',"to whisper","to whisper, hiss")),'multi-sense or grammatical-direction candidate must remain deferred: L00372 / KRU10170');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU10170','L00372',"to whisper a charm","to whisper")),'multi-sense or grammatical-direction candidate must remain deferred: L00372 / KRU10170');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU10170','L00372',"to whisper a charm","to whisper, hiss")),'multi-sense or grammatical-direction candidate must remain deferred: L00372 / KRU10170');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU11063','M00885',"to be forgiven, to be pardoned","to be cancelled; to be forgiven, pardoned")),'multi-sense or grammatical-direction candidate must remain deferred: M00885 / KRU11063');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU11063','M00885',"to be cancelled","to be cancelled; to be forgiven, pardoned")),'multi-sense or grammatical-direction candidate must remain deferred: M00885 / KRU11063');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU11886','M02309',"to suck","to give suck")),'multi-sense or grammatical-direction candidate must remain deferred: M02309 / KRU11886');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU12863','N01026',"to blow (fire)","to blow")),'stem or combined-sense candidate must remain deferred: N01026 / KRU12863');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU14001','O01596',"to smell badly, to be spoiled","to decay, be spoiled; to smell offensively")),'stem or combined-sense candidate must remain deferred: O01596 / KRU14001');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU14001','O01596',"to corrupt","to make offensive, unsavory; to corrupt")),'stem or combined-sense candidate must remain deferred: O01596 / KRU14001');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU14001','O01596',"to make unsavory","to make offensive, unsavory; to corrupt")),'stem or combined-sense candidate must remain deferred: O01596 / KRU14001');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU17477','S01557','court','large court')),'the large-centenaria/courtyard candidate must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03613','C00166',"to cut off, to level","to cut, cut off.")),'morphology/one-to-many candidate must remain deferred: C00166 / KRU03613');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03613','C00166',"to cut, to cut off","to cut off, level")),'morphology/one-to-many candidate must remain deferred: C00166 / KRU03613');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18284','T00889',"to lead to pasture","to lead, pasture, feed")),'morphology/one-to-many candidate must remain deferred: T00889 / KRU18284');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18292','T00889',"to lead to pasture","to lead, pasture, feed")),'morphology/one-to-many candidate must remain deferred: T00889 / KRU18292');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15318','Q00616',"compounding ingredients","compounding, manufacturing; ingredients")),'morphology/one-to-many candidate must remain deferred: Q00616 / KRU15318');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19012','U01042',"covering","sinking, covering up")),'reviewed ambiguous candidate must remain deferred: U01042 / KRU19012');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01114','A01696',"to be burnt","to be consumed, burnt up, digested")),'reviewed candidate must remain deferred: A01696 / KRU01114');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06564','G00686',"to arm o. s.","to tie around, gird, arm; to harness, saddle")),'reviewed candidate must remain deferred: G00686 / KRU06564');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU09659','K01007',"to bend","to bend over, invert, turn upside down")),'reviewed candidate must remain deferred: K01007 / KRU09659');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU11079','M00922',"half to half; at an equal distance from each","division, half.")),'reviewed candidate must remain deferred: M00922 / KRU11079');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU12418','N00250',"to apply, to be wont to","to lead, conduct; to demean one’s self; to be guided by, be wont to; to apply, be practiced")),'reviewed candidate must remain deferred: N00250 / KRU12418');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU12418','N00250',"to conduct o. s.","to lead, conduct; to demean one’s self; to be guided by, be wont to; to apply, be practiced")),'reviewed candidate must remain deferred: N00250 / KRU12418');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15633','Q01188',"to turn","to turn around, go away")),'reviewed candidate must remain deferred: Q01188 / KRU15633');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15633','Q01188',"to turn","to turn aside, go out")),'reviewed candidate must remain deferred: Q01188 / KRU15633');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15633','Q01188',"to ease nature","to ease one’s self")),'reviewed candidate must remain deferred: Q01188 / KRU15633');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15633','Q01188',"to be removed","to be removed, to die")),'reviewed candidate must remain deferred: Q01188 / KRU15633');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15633','Q01188',"to be removed","to be vacated, cleared, removed")),'reviewed candidate must remain deferred: Q01188 / KRU15633');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU17819','S02236',"to be hard","to be hard on, press heavily")),'reviewed candidate must remain deferred: S02236 / KRU17819');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU12466','N00341',"to put down","to rest, put down; to leave alone")),'reviewed ambiguous candidate must remain deferred: N00341 / KRU12466');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU12466','N00341',"to rest","to rest, put down; to leave alone")),'reviewed ambiguous candidate must remain deferred: N00341 / KRU12466');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU13990','O01573',"to smell badly","to evaporate, be decomposed; to decay; to smell badly")),'reviewed ambiguous candidate must remain deferred: O01573 / KRU13990');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU13990','O01573',"to smell badly","to become vapid, putrid; to smell badly")),'reviewed ambiguous candidate must remain deferred: O01573 / KRU13990');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU16803','S00315',"light matter), lenient practice","light matter.")),'reviewed ambiguous candidate must remain deferred: S00315 / KRU16803');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU16803','S00315',"light matter), lenient practice","lenient practice")),'reviewed ambiguous candidate must remain deferred: S00315 / KRU16803');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01042','A01574',"pressure","squeezing, pressure")),'reviewed ambiguous candidate must remain deferred: A01574 / KRU01042');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01043','A01574',"squeezing","squeezing, pressure")),'reviewed ambiguous candidate must remain deferred: A01574 / KRU01043');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01145','A01737',"stranger","stranger, guest, lodger;")),'reviewed ambiguous candidate must remain deferred: A01737 / KRU01145');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01145','A01737',"guest","stranger, guest, lodger;")),'reviewed ambiguous candidate must remain deferred: A01737 / KRU01145');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01172','A01772',"rather, but","if not, except, but, only")),'reviewed ambiguous candidate must remain deferred: A01772 / KRU01172');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU01172','A01772',"rather, but","but")),'reviewed ambiguous candidate must remain deferred: A01772 / KRU01172');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15729','Q01325',"to disqualify, to declare unfit, to reject","to disqualify, to be the cause of disqualification of; to declare unfit")),'reviewed ambiguous candidate must remain deferred: Q01325 / KRU15729');
const makerAndDealerRemainDistinct=U.merge([
 {id:6547,entry:sourceByRef.get('KRU06547'),meanings:[{text:'dealer in leather bags',label:''}]},
 {id:6546,entry:sourceByRef.get('G00654'),meanings:[{text:'maker of and dealer in leather bags',label:''}]}
],S.normalize(sourceByRef.get('KRU06547').h));
assert.equal(makerAndDealerRemainDistinct.length,2,'maker and dealer are not equivalent occupational definitions and must not merge');

const slantingCutConsolidation=U.merge([
 {id:5633,entry:sourceByRef.get('KRU05633'),meanings:[{text:'cutting the animal’s throat in a slanting direction (letting the knife slide beyond the space ritually designated for cutting)',label:''}]},
 {id:92,entry:sourceByRef.get('E00092'),meanings:[{text:'cutting the animal’s throat in a slanting direction',label:''}]}
],S.normalize(sourceByRef.get('KRU05633').h));
assert.equal(slantingCutConsolidation.length,1,'the two source definitions of the slanting slaughter cut should consolidate');
assert.equal(slantingCutConsolidation[0].sources.length,2,'both legal source records should remain available');
assert.equal(slantingCutConsolidation[0].text,'cutting the animal’s throat in a slanting direction (letting the knife slide beyond the space ritually designated for cutting)','the fuller legal definition should display once');

const legalPossessionSegments=U.merge([
 {id:6888,entry:sourceByRef.get('KRU06888'),meanings:[{text:'claim based on undisturbed possession during a legally fixed period',label:'2'}]},
 {id:556,entry:sourceByRef.get('H00556'),meanings:[{text:'taking possession, possession, usucaption; claim based on undisturbed possession',label:'2'}]}
],S.normalize(sourceByRef.get('KRU06888').h));
assert.equal(legalPossessionSegments.length,2,'only the shared legal-possession claim should merge; taking possession remains a separate sense');
const legalPossessionClaim=legalPossessionSegments.find(group=>group.sources.length===2);
assert(legalPossessionClaim,'the undisturbed-possession claim should consolidate across both sources');
assert.equal(legalPossessionClaim.text,'claim based on undisturbed possession during a legally fixed period','the fuller legal definition should display once');
assert(legalPossessionSegments.some(group=>group.text==='taking possession, possession, usucaption'&&group.sources.length===1),'the separate taking-possession sense must remain independent');

const customaryMeasure=U.merge([
 {id:6183,entry:sourceByRef.get('KRU06183'),meanings:[{text:'relinquishment, addition to exact measure',label:''}]},
 {id:50,entry:sourceByRef.get('F00050'),meanings:[{text:'the retailer’s customary addition to exact measure',label:''}]}
],S.normalize(sourceByRef.get('KRU06183').h));
assert.equal(customaryMeasure.length,1,'the retailer’s customary extra measure should consolidate across both dictionaries');
assert.equal(customaryMeasure[0].sources.length,2,'both Nedarim source records should remain available');
assert.equal(customaryMeasure[0].text,'the retailer’s customary addition to exact measure','the precise commercial meaning should display once');

const breadAndOlives=U.merge([
 {id:4289,entry:sourceByRef.get('KRU04289'),meanings:[
  {text:'a white and delicate bread',label:'1'},
  {text:'a superior sort of olives',label:'2'}
 ]},
 {id:907,entry:sourceByRef.get('C00907'),meanings:[
  {text:'a white and delicate bread',label:''},
  {text:'a superior sort of olives already pressed when appearing in the market',label:''}
 ]}
],S.normalize(sourceByRef.get('KRU04289').h));
assert.equal(breadAndOlives.length,2,'the bread and olive meanings of this headword must remain separate');
assert(breadAndOlives.every(group=>group.sources.length===2),'each independently matching food sense should retain both sources');
assert.equal(breadAndOlives.find(group=>group.text.includes('olives'))?.text,'a superior sort of olives already pressed when appearing in the market','the fuller olive definition should display once');

const sabbathCampSenses=U.merge([
 {id:18541,entry:sourceByRef.get('KRU18541'),meanings:[
  {text:'to stay over the Sabbath',label:'1'},
  {text:'to appoint a Sabbath camp as the center for Sabbath movement',label:'2'}
 ]},
 {id:198,entry:sourceByRef.get('U00198'),meanings:[
  {text:'to stay over the Sabbath',label:'2'},
  {text:'to appoint a Sabbath camp',label:'3'}
 ]}
],S.normalize(sourceByRef.get('KRU18541').h));
assert.equal(sabbathCampSenses.length,2,'staying over the Sabbath and appointing a Sabbath camp are distinct senses');
assert(sabbathCampSenses.every(group=>group.sources.length===2),'each corresponding Sabbath sense should retain both dictionary sources');
assert.equal(sabbathCampSenses.find(group=>group.text.includes('appoint'))?.text,'to appoint a Sabbath camp as the center for Sabbath movement','the fuller legal explanation should display once');

const comparativeLike=U.merge([
 {id:9504,entry:sourceByRef.get('KRU09504'),meanings:[
  {text:'like',label:'1'},
  {text:'how!',label:'2'}
 ]},
 {id:786,entry:sourceByRef.get('K00786'),meanings:[
  {text:'like that which',label:'1'},
  {text:'how! how many!, how much!, how long!',label:'2'}
 ]}
],S.normalize(sourceByRef.get('KRU09504').h));
const likeGroup=comparativeLike.find(group=>group.sources.some(source=>source.entry.r==='KRU09504')&&group.sources.some(source=>source.entry.r==='K00786'));
assert(likeGroup,'the comparative "like that which" sense should consolidate');
assert.equal(likeGroup.text,'like that which','the more precise prepositional definition should display once');
assert(comparativeLike.some(group=>group.text.toLowerCase().includes('how!')),'the separate interrogative sense must remain visible');
assert(comparativeLike.length>=2,'the comparative and interrogative senses must not collapse into one result');

const siegeEngines=U.merge([
 {id:3174,entry:sourceByRef.get('KRU03174'),meanings:[{text:'engines of siege or defence',label:''}]},
 {id:1081,entry:sourceByRef.get('B01081'),meanings:[{text:'engines of siege',label:''}]}
],S.normalize(sourceByRef.get('KRU03174').h));
assert.equal(siegeEngines.length,1,'the two siege-engine definitions should consolidate');
assert.equal(siegeEngines[0].sources.length,2,'both Pesikta source records should remain available');
assert.equal(siegeEngines[0].text,'engines of siege or defence','the fuller definition should display once');

const priestlyDescent=U.merge([
 {id:9073,entry:sourceByRef.get('KRU09073'),meanings:[{text:'of priestly descent',label:''}]},
 {id:168,entry:sourceByRef.get('K00168'),meanings:[{text:'one proving priestly descent, belonging to the priestly caste',label:''}]}
],S.normalize(sourceByRef.get('KRU09073').h));
assert.equal(priestlyDescent.length,1,'the priestly-descent definitions should consolidate');
assert.equal(priestlyDescent[0].sources.length,2,'both Kiddushin source records should remain available');
assert.equal(priestlyDescent[0].text,'one proving priestly descent, belonging to the priestly caste','the fuller definition should display once');

const ashCoveringSenses=U.merge([
 {id:17059,entry:sourceByRef.get('KRU17059'),meanings:[
  {text:'to cut, to clip',label:'1'},
  {text:'to cover embers with ashes',label:'2'},
  {text:'to be broken off',label:'3'}
 ]},
 {id:787,entry:sourceByRef.get('S00787'),meanings:[{text:'to cover with ashes',label:''}]}
],S.normalize(sourceByRef.get('KRU17059').h));
assert.equal(ashCoveringSenses.length,3,'the ash-covering sense should merge without absorbing cutting or breaking off');
assert.equal(ashCoveringSenses.find(group=>group.sources.length===2)?.text,'to cover embers with ashes','the specific Sabbath use should display once');
assert(ashCoveringSenses.some(group=>group.text==='to cut, to clip'&&group.sources.length===1),'the cutting sense must remain separate');
assert(ashCoveringSenses.some(group=>group.text==='to be broken off'&&group.sources.length===1),'the broken-off sense must remain separate');

const clayDamLayer=U.merge([
 {id:8204,entry:sourceByRef.get('KRU08204'),meanings:[{text:'second layer of a clay dam',label:''}]},
 {id:688,entry:sourceByRef.get('I00688'),meanings:[{text:'additional, second layer',label:''}]}
],S.normalize(sourceByRef.get('KRU08204').h));
assert.equal(clayDamLayer.length,1,'the additional clay-dam layer should consolidate');
assert.equal(clayDamLayer[0].sources.length,2,'both Bava Metzia source records should remain available');
assert.equal(clayDamLayer[0].text,'additional, second layer of a clay dam','the combined technical definition should display once');

const priceAndSpreading=U.merge([
 {id:15393,entry:sourceByRef.get('KRU15393'),meanings:[
  {text:'setting a price',label:'2'},
  {text:'spreading, straddling',label:'3'}
 ]},
 {id:751,entry:sourceByRef.get('Q00751'),meanings:[
  {text:'the division of words into clauses in accordance with the sense, punctuation',label:'2'},
  {text:'setting a price on fruits before they are harvested',label:'3'},
  {text:'spreading the feet',label:'4'}
 ]}
],S.normalize(sourceByRef.get('KRU15393').h));
assert.equal(priceAndSpreading.length,3,'price-setting and spreading are separate senses; punctuation remains independent');
assert.equal(priceAndSpreading.filter(group=>group.sources.length===2).length,2,'both source-attested price and spreading senses should consolidate');
assert(priceAndSpreading.some(group=>group.text.includes('setting a price on fruits before they are harvested')&&group.sources.length===2),'the specific fruit-price sense should display once');
assert(priceAndSpreading.some(group=>group.text==='spreading the feet'&&group.sources.length===2),'the physical spreading sense should display once');
assert(priceAndSpreading.some(group=>group.text.includes('punctuation')&&group.sources.length===1),'the punctuation sense must remain independent');

const dyePlantJuice=U.merge([
 {id:10283,entry:sourceByRef.get('KRU10283'),meanings:[{text:'juice of a plant used for dyeing',label:''}]},
 {id:537,entry:sourceByRef.get('L00537'),meanings:[{text:'juice of a plant',label:''}]}
],S.normalize(sourceByRef.get('KRU10283').h));
assert.equal(dyePlantJuice.length,1,'the dye-producing plant juice should consolidate');
assert.equal(dyePlantJuice[0].sources.length,2,'both Hullin source records should remain available');
assert.equal(dyePlantJuice[0].text,'juice of a plant used for dyeing','the full technical definition should display once');

const sycamoreSpecies=U.merge([
 {id:4824,entry:sourceByRef.get('KRU04824'),meanings:[
  {text:'a species of sycamore',label:'1'},
  {text:'unripe fig',label:'2'}
 ]},
 {id:175,entry:sourceByRef.get('D00175'),meanings:[{text:'a species of figs or sycamore',label:''}]}
],S.normalize(sourceByRef.get('KRU04824').h));
assert.equal(sycamoreSpecies.length,2,'the sycamore sense should merge while the unripe-fig sense stays distinct');
assert.equal(sycamoreSpecies.find(group=>group.sources.length===2)?.text,'a species of sycamore','the more specific botanical identification should display once');
assert(sycamoreSpecies.some(group=>group.text==='unripe fig'&&group.sources.length===1),'the separate unripe-fig meaning must remain independent');

const upperGarment=U.merge([
 {id:11938,entry:sourceByRef.get('KRU11938'),meanings:[{text:'an upper garment',label:''}]},
 {id:2411,entry:sourceByRef.get('M02411'),meanings:[{text:'the upper garment with the girdle, walking cloak',label:''}]}
],S.normalize(sourceByRef.get('KRU11938').h));
assert.equal(upperGarment.length,1,'the upper-garment definitions should consolidate');
assert.equal(upperGarment[0].sources.length,2,'both Yerushalmi source records should remain available');
assert.equal(upperGarment[0].text,'the upper garment with the girdle, walking cloak','the more precise garment definition should display once');

const caprificationBranch=U.merge([
 {id:4375,entry:sourceByRef.get('KRU04375'),meanings:[{text:'a branch used for caprification',label:'1'}]},
 {id:1017,entry:sourceByRef.get('C01017'),meanings:[
  {text:'branches used for caprification',label:'1'},
  {text:'fruits ripened through caprification',label:'2'}
 ]}
],S.normalize(sourceByRef.get('KRU04375').h));
assert.equal(caprificationBranch.length,2,'the caprification branch and the fruit produced by caprification are distinct');
assert.equal(caprificationBranch.find(group=>group.sources.length===2)?.text,'branches used for caprification','the branch definition should consolidate once');
assert(caprificationBranch.some(group=>group.text==='fruits ripened through caprification'&&group.sources.length===1),'the separate fruit sense must remain independent');

const sacredObjectRemoval=U.merge([
 {id:4462,entry:sourceByRef.get('KRU04462'),meanings:[{text:'removal of sacred object',label:''}]},
 {id:1140,entry:sourceByRef.get('C01140'),meanings:[{text:'removal of sacred objects',label:''}]}
],S.normalize(sourceByRef.get('KRU04462').h));
assert.equal(sacredObjectRemoval.length,1,'the sacred-object removal definitions should consolidate');
assert.equal(sacredObjectRemoval[0].sources.length,2,'both Shabbat source records should remain available');
assert.equal(sacredObjectRemoval[0].text,'removal of sacred objects','the normalized plural wording should display once');

const quinceRoseMarmalade=U.merge([
 {id:5533,entry:sourceByRef.get('KRU05533'),meanings:[{text:'a marmalade of quinces and roses',label:''}]},
 {id:1107,entry:sourceByRef.get('D01107'),meanings:[{text:'a marmelade of quinces and roses',label:''}]}
],S.normalize(sourceByRef.get('KRU05533').h));
assert.equal(quinceRoseMarmalade.length,1,'the quince-and-rose marmalade definitions should consolidate');
assert.equal(quinceRoseMarmalade[0].sources.length,2,'both Yerushalmi Sheviit source records should remain available');
assert.equal(quinceRoseMarmalade[0].text,'a marmalade of quinces and roses','the corrected spelling should display once');

const ownerlessPropertyWatching=U.merge([
 {id:5597,entry:sourceByRef.get('KRU05597'),meanings:[{text:'watching ownerless objects',label:'2'}]},
 {id:33,entry:sourceByRef.get('E00033'),meanings:[{text:'superintendence, watching owner-less objects',label:'2'}]}
],S.normalize(sourceByRef.get('KRU05597').h));
assert.equal(ownerlessPropertyWatching.length,1,'the legal watching of ownerless property should consolidate');
assert.equal(ownerlessPropertyWatching[0].sources.length,2,'both Bava Metzia source records should remain available');
assert.equal(ownerlessPropertyWatching[0].text,'superintendence, watching ownerless objects','the fuller legal definition should display once');

const gapStopper=U.merge([
 {id:6956,entry:sourceByRef.get('KRU06956'),meanings:[{text:'stopper, insertion (to fill a gap)',label:''}]},
 {id:665,entry:sourceByRef.get('H00665'),meanings:[{text:'that which is sqeezed in to fill a gap, repair, insertion',label:''}]}
],S.normalize(sourceByRef.get('KRU06956').h));
assert.equal(gapStopper.length,1,'the gap-stopper definitions should consolidate');
assert.equal(gapStopper[0].sources.length,2,'both Hullin source records should remain available');
assert.equal(gapStopper[0].text,'stopper, insertion (to fill a gap)','the concise technical definition should display once');

const oliveShrivelling=U.merge([
 {id:4552,entry:sourceByRef.get('KRU04552'),meanings:[{text:'to let the olives shrivel',label:'3'}]},
 {id:1255,entry:sourceByRef.get('C01255'),meanings:[{text:'to let the olive shrivel',label:'3'}]}
],S.normalize(sourceByRef.get('KRU04552').h));
assert.equal(oliveShrivelling.length,1,'the olive-shrivelling definitions should consolidate');
assert.equal(oliveShrivelling[0].sources.length,2,'both Menachot source records should remain available');
assert.equal(oliveShrivelling[0].text,'to let the olive shrivel','the normalized olive-shrivelling wording should display once');

const birdCraw=U.merge([
 {id:16989,entry:sourceByRef.get('KRU16989'),meanings:[
  {text:'stomach of birds',label:'1'},
  {text:'stomach of man',label:'2'}
 ]},
 {id:640,entry:sourceByRef.get('S00640'),meanings:[{text:'the thick muscular stomach of birds, craw',label:''}]}
],S.normalize(sourceByRef.get('KRU16989').h));
assert.equal(birdCraw.length,2,'the bird-craw sense should merge without absorbing the human-stomach sense');
assert.equal(birdCraw.find(group=>group.sources.length===2)?.text,'the thick muscular stomach of birds, craw','the precise bird anatomy definition should display once');
assert(birdCraw.some(group=>group.text==='stomach of man'&&group.sources.length===1),'the human-stomach sense must remain separate');

const templeAppearance=U.merge([
 {id:17864,entry:sourceByRef.get('KRU17864'),meanings:[
  {text:'seeing',label:'1'},
  {text:'attack of pollution, menstruation',label:'2'},
  {text:'appearance in the Temple (on the three festivals)',label:'3'}
 ]},
 {id:15,entry:sourceByRef.get('T00015'),meanings:[{text:'appearance in the Temple, pilgrimage',label:''}]}
],S.normalize(sourceByRef.get('KRU17864').h));
assert.equal(templeAppearance.length,3,'the Temple-appearance sense should merge while unrelated senses remain distinct');
assert.equal(templeAppearance.find(group=>group.sources.length===2)?.text,'appearance in the Temple (on the three festivals)','the festival obligation should display with its precise scope');
assert(templeAppearance.some(group=>group.text==='seeing'&&group.sources.length===1),'the seeing sense must not be absorbed');
assert(templeAppearance.some(group=>group.text==='attack of pollution, menstruation'&&group.sources.length===1),'the separate medical sense must not be absorbed');

const firstRipeningSense=U.merge([
 {id:2827,entry:sourceByRef.get('KRU02827'),meanings:[
  {text:'to bear for the first time',label:'1'},
  {text:'to bear first fruits',label:'2'},
  {text:'to be first in ripening',label:'3'}
 ]},
 {id:794,entry:sourceByRef.get('B00794'),meanings:[
  {text:'to bear for the first time',label:'1'},
  {text:'to be early, produce first fruits',label:'3'}
 ]}
],S.normalize(sourceByRef.get('KRU02827').h));
const firstRipeningGroup=firstRipeningSense.find(group=>group.sources.length===2&&group.text==='to be first in ripening');
assert(firstRipeningGroup,'the first-ripening definitions should consolidate');
assert(firstRipeningSense.some(group=>group.text==='to bear first fruits'&&group.sources.length===1),'the separate first-fruits sense must remain independent');
assert(!firstRipeningSense.some(group=>group.text.includes('to bear first fruits')&&group.sources.length===2),'the first-fruits sense must not be absorbed into the first-ripening match');

const animalAfflictedWithDisease=U.merge([
 {id:8294,entry:sourceByRef.get('KRU08294'),meanings:[{text:'an animal afflicted with an organic disease',label:'1'}]},
 {id:811,entry:sourceByRef.get('I00811'),meanings:[
  {text:'an animal afflicted with a',label:'2'},
  {text:'organic disease',label:'3'}
 ]}
],S.normalize(sourceByRef.get('KRU08294').h));
assert.equal(animalAfflictedWithDisease.length,2,'the animal-disease sense should merge without absorbing the separate disease definition');
assert.equal(animalAfflictedWithDisease.find(group=>group.sources.length===2)?.text,'an animal afflicted with an organic disease','the complete animal-disease definition should display once');
assert(animalAfflictedWithDisease.some(group=>group.text==='organic disease'&&group.sources.length===1),'the separate organic-disease sense must remain independent');

// Shared verb roots do not justify merging Qal/intransitive meanings with
// causative Af./Hif./Pi. forms. Each candidate below is a deliberate false
// positive from the semantic-overlap inventory.
const voiceMismatchCases=[
 ['KRU04454','C01132','to recline (for meals), to lie down, to sleep','to cause to lie down','גְּנֵי'],
 ['KRU06892','H00561','to turn back','to cause to turn back','חֲזַר'],
 ['KRU19040','U01115','to cause to lie down','to lie down','שְׁכֵב'],
 ['KRU20018','V00843','to seize, to take hold on','to cause to be seized, cause to take hold','תָּפַס'],
 ['KRU03506','C00027','to make swallow','to swallow','גְּאַם'],
 ['KRU02796','B00776','to weep, to lament','to cause to weep','בכי'],
 ['KRU02911','B00898','to make absorb, to sell in a lump','to absorb','בָּלַע'],
 ['KRU02911','B00898','to absorb, to swallow','to cause swallowing, to make absorb','בָּלַע'],
 ['KRU02200','A03397','to come','to bring, carry, cause to come','אֲתָא']
];
for(const [krRef,jRef,krMeaning,jMeaning,headword] of voiceMismatchCases){
 const groups=U.merge([
  {id:90000,entry:sourceByRef.get(krRef),meanings:[{text:krMeaning,label:''}]},
  {id:90001,entry:sourceByRef.get(jRef),meanings:[{text:jMeaning,label:''}]}
 ],headword);
 assert.equal(groups.length,2,krRef+'/'+jRef+' must preserve the active/intransitive versus causative voice distinction');
}
assert([...U.rejectedSourceGlossPairs.values()].some(reason=>reason.includes('causative distinction')),'the causative-voice false positives must be explicitly rejected in the review inventory');

function assertNoCrossSourceMerge(krRef,jRef,krMeaning,jMeaning,headword,description){
 const groups=U.merge([
  {id:91000,entry:sourceByRef.get(krRef),meanings:[{text:krMeaning,label:''}]},
  {id:91001,entry:sourceByRef.get(jRef),meanings:[{text:jMeaning,label:''}]}
 ],headword);
 assert(!groups.some(group=>group.sources.some(source=>source.entry.r===krRef)&&group.sources.some(source=>source.entry.r===jRef)),description);
}
assertNoCrossSourceMerge('KRU05021','D00458','testament, will','I disposed by will','*דיאתימון','a finite verb must not merge with the noun testament/will');
assertNoCrossSourceMerge('KRU00105','A00172','precious stone','stone','אֶבֶן','the general stone meaning must not be absorbed into precious stone');
assertNoCrossSourceMerge('KRU00900','A01406','prohibition','a coincidental prohibition','אִיסּוּר II','a coincidental prohibition must remain a specific legal category');
assertNoCrossSourceMerge('KRU00900','A01406','prohibition','a heavier prohibition','אִיסּוּר II','a heavier prohibition must remain a specific legal category');
assertNoCrossSourceMerge('KRU01358','A02071','night','last night','אֶמֶשׁ','last night must not be collapsed into the generic noun night');
assertNoCrossSourceMerge('KRU02375','B00250','first fruits','the first','בּוּכְרָא II','the clay-dam lowest layer must not merge with first fruits');

const fecalMassAndUrine=U.merge([
 {id:14617,entry:sourceByRef.get('KRU14617'),meanings:[{text:'fecal mass; jet of urine',label:'4'}]},
 {id:866,entry:sourceByRef.get('P00866'),meanings:[{text:'the fecal mass in the rectum;',label:''}]}
],S.normalize(sourceByRef.get('KRU14617').h));
assert.equal(fecalMassAndUrine.length,2,'the fecal-mass and urine-jet senses must remain separate');
assert.equal(fecalMassAndUrine.find(group=>group.sources.length===2)?.text,'the fecal mass in the rectum','only the fecal-mass segment should consolidate');
assert(fecalMassAndUrine.some(group=>group.text==='jet of urine'&&group.sources.length===1),'the separate urine-jet sense must remain independent');

const centralOnionStalk=U.merge([
 {id:14617,entry:sourceByRef.get('KRU14617'),meanings:[{text:'stalk',label:'3'}]},
 {id:866,entry:sourceByRef.get('P00866'),meanings:[{text:'the central stalk of onions',label:''}]}
],S.normalize(sourceByRef.get('KRU14617').h));
assert.equal(centralOnionStalk.length,1,'the botanical central-stalk definitions should consolidate');
assert.equal(centralOnionStalk[0].sources.length,2,'both botanical source records should remain available');
assert.equal(centralOnionStalk[0].text,'the central stalk of onions','the precise botanical definition should display once');

const newMoonProclamation=U.merge([
 {id:17105,entry:sourceByRef.get('KRU17105'),meanings:[
  {text:'sanctification',label:'1'},
  {text:'the Kiddusch, (proclamation of the sanctity of Sabbath or Holy Day)',label:'2'},
  {text:'washing hands and feet prior to a priestly function in the Temple',label:'3'},
  {text:'proclamation of the New Moon or the New Year',label:'4'}
 ]},
 {id:873,entry:sourceByRef.get('S00873'),meanings:[{text:'of the New Moon, seasons',label:''}]}
],S.normalize(sourceByRef.get('KRU17105').h));
assert.equal(newMoonProclamation.length,4,'the New-Moon proclamation should merge without absorbing other Kiddush senses');
assert.equal(newMoonProclamation.find(group=>group.sources.length===2)?.text,'proclamation of the New Moon or the New Year','the complete New-Moon definition should display once');
assert.equal(newMoonProclamation.filter(group=>group.sources.length===1).length,3,'sanctification, Kiddush, and priestly washing remain separate');

const olivePressBale=U.merge([
 {id:14773,entry:sourceByRef.get('KRU14773'),meanings:[{text:'a bale containing the olives to be pressed',label:'1'}]},
 {id:1192,entry:sourceByRef.get('P01192'),meanings:[
  {text:'a bale of loose texture containing the olive pulp to be pressed',label:'1'},
  {text:'a mass of iron used for ballast',label:'2'}
 ]}
],S.normalize(sourceByRef.get('KRU14773').h));
assert.equal(olivePressBale.length,2,'the olive-press bale should merge while the iron-ballast sense remains distinct');
assert.equal(olivePressBale.find(group=>group.sources.length===2)?.text,'a bale of loose texture containing the olive pulp to be pressed','the precise olive-press definition should display once');
assert(olivePressBale.some(group=>group.text==='a mass of iron used for ballast'&&group.sources.length===1),'the unrelated ballast sense must remain independent');

const myrrhBecomesBitter=U.merge([
 {id:12105,entry:sourceByRef.get('KRU12105'),meanings:[{text:'to become bitter',label:'Hithpa.'}]},
 {id:2773,entry:sourceByRef.get('M02773'),meanings:[
  {text:'to make bitter',label:'Piel'},
  {text:'to become sticky and bitter',label:'Hithpa.'}
 ]}
],S.normalize(sourceByRef.get('KRU12105').h));
assert.equal(myrrhBecomesBitter.length,2,'the intransitive myrrh sense should merge without absorbing the active causative sense');
assert.equal(myrrhBecomesBitter.find(group=>group.sources.length===2)?.text,'to become sticky and bitter','the fuller myrrh-handling definition should display once');
assert(myrrhBecomesBitter.some(group=>group.text==='to make bitter'&&group.sources.length===1),'the active "to make bitter" sense must remain independent');

const fixedRentAndTenant=U.merge([
 {id:7111,entry:sourceByRef.get('KRU07111'),meanings:[
  {text:'tenant on a fixed rent payable in kind',label:'1'},
  {text:'rent',label:'2'}
 ]},
 {id:931,entry:sourceByRef.get('H00931'),meanings:[
  {text:'tenant',label:'1'},
  {text:'the fixed annual rent in kind',label:'2'}
 ]}
],S.normalize(sourceByRef.get('KRU07111').h));
assert.equal(fixedRentAndTenant.length,2,'tenant and rent must be two separate dictionary senses');
assert.equal(fixedRentAndTenant.filter(group=>group.sources.length===2).length,2,'each tenant/rent sense should match its own Krupnik record');
assert(fixedRentAndTenant.some(group=>group.text==='tenant on a fixed rent payable in kind'&&group.sources.length===2),'the tenant definition should consolidate independently');
assert(fixedRentAndTenant.some(group=>group.text==='the fixed annual rent in kind'&&group.sources.length===2),'the annual-rent definition should consolidate independently');

const rearingOfChildren=U.merge([
 {id:4045,entry:sourceByRef.get('KRU04045'),meanings:[{text:'rearing (of children)',label:''}]},
 {id:635,entry:sourceByRef.get('C00635'),meanings:[
  {text:'rearing',label:''},
  {text:'growth',label:''},
  {text:'raising to dignity, elevation',label:''}
 ]}
],S.normalize(sourceByRef.get('KRU04045').h));
assert.equal(rearingOfChildren.find(group=>group.sources.length===2)?.text,'rearing (of children)','the child-rearing qualifier should display once');
assert(rearingOfChildren.some(group=>group.text==='growth'&&group.sources.length===1),'the separate growth sense remains independent');
assert(rearingOfChildren.some(group=>group.text==='raising to dignity, elevation'&&group.sources.length===1),'the separate elevation sense remains independent');

const peatAndTurf=U.merge([
 {id:4194,entry:sourceByRef.get('KRU04194'),meanings:[{text:'turf or peat',label:''}]},
 {id:799,entry:sourceByRef.get('C00799'),meanings:[{text:'peat',label:''}]}
],S.normalize(sourceByRef.get('KRU04194').h));
assert.equal(peatAndTurf.length,1,'the two definitions of the peat/turf material should consolidate');
assert.equal(peatAndTurf[0].text,'turf or peat','the fuller source wording should display once');

const gnawingByMice=U.merge([
 {id:3897,entry:sourceByRef.get('KRU03897'),meanings:[{text:'to gnaw (of mice)',label:''}]},
 {id:469,entry:sourceByRef.get('C00469'),meanings:[{text:'to gnaw',label:''}]}
],S.normalize(sourceByRef.get('KRU03897').h));
assert.equal(gnawingByMice.length,1,'the definitions of gnawing by mice should consolidate');
assert.equal(gnawingByMice[0].text,'to gnaw (of mice)','the zoological qualifier should be retained');

const lowingOxen=U.merge([
 {id:4099,entry:sourceByRef.get('KRU04099'),meanings:[
  {text:'to break forth',label:''},
  {text:'to low (of oxen)',label:''}
 ]},
 {id:690,entry:sourceByRef.get('C00690'),meanings:[
  {text:'to break forth, stir up',label:''},
  {text:'to low',label:''}
 ]}
],S.normalize(sourceByRef.get('KRU04099').h));
assert(lowingOxen.some(group=>group.sources.length===2&&group.text==='to low (of oxen)'),'both sources should support the lowing sense');
assert(lowingOxen.some(group=>group.sources.length===2&&group.text.includes('to break forth')),'the separate breaking-forth sense should remain independently mapped');

const mortalHuman=U.merge([
 {id:3441,entry:sourceByRef.get('KRU03441'),meanings:[
  {text:'flesh, meat, body',label:'1'},
  {text:'mortal man',label:'2'}
 ]},
 {id:1372,entry:sourceByRef.get('B01372'),meanings:[
  {text:'body, flesh, meat',label:'1'},
  {text:'mortal',label:'2'}
 ]}
],S.normalize(sourceByRef.get('KRU03441').h));
assert(mortalHuman.some(group=>group.sources.length===2&&group.text==='mortal man'),'both sources should support the mortal-human sense');
assert(mortalHuman.some(group=>group.sources.length===2&&['body','flesh','meat'].every(term=>group.text.includes(term))),'the separate body/flesh sense should remain independently mapped');

const shapingOfWriting=U.merge([
 {id:4329,entry:sourceByRef.get('KRU04329'),meanings:[{text:'shaping (of writing), impress',label:''}]},
 {id:954,entry:sourceByRef.get('C00954'),meanings:[{text:'shaping',label:''}]}
],S.normalize(sourceByRef.get('KRU04329').h));
assert.equal(shapingOfWriting.length,1,'the two source descriptions of shaping/impress/poetry belong to one cited sense');
assert.equal(shapingOfWriting[0].sources.length,2,'both Psalms source entries must remain available');
assert.equal(shapingOfWriting[0].text,'shaping (of writing), impress, poetry','the fuller Jastrow alternative list should be retained in the consolidated display');

const spatialFarMeaning=U.merge([
 {id:5585,entry:sourceByRef.get('KRU05585'),meanings:[{text:'farther off (of space)',label:''}]},
 {id:16,entry:sourceByRef.get('E00016'),meanings:[
  {text:'farther off, far',label:''},
  {text:'onward',label:''}
 ]}
],S.normalize(sourceByRef.get('KRU05585').h));
assert.equal(spatialFarMeaning.length,2,'the shared spatial meaning should consolidate while the temporal sense remains separate');
const spatialFarGroup=spatialFarMeaning.find(group=>group.sources.length===2);
assert(spatialFarGroup,'both sources citing Targum Jonathan Genesis 32:25 must remain available');
assert.equal(spatialFarGroup.text,'farther off, far (of space)','the spatial qualifier should be retained without duplicate wording');
assert(spatialFarMeaning.some(group=>group.text==='onward'&&group.sources.length===1),'Jastrow’s separate temporal sense must remain independent');

const selfConductMeaning=U.merge([
 {id:12418,entry:sourceByRef.get('KRU12418'),meanings:[{text:'to conduct o. s.',label:''}]},
 {id:250,entry:sourceByRef.get('N00250'),meanings:[{text:'to conduct one’s self',label:'Hithpa. מִתְנַהֵג'}]}
],S.normalize(sourceByRef.get('KRU12418').h));
assert.equal(selfConductMeaning.length,1,'the two source definitions of the Hithpael self-conduct sense should consolidate');
assert.equal(selfConductMeaning[0].sources.length,2,'both Sifré Deut. 323 source entries should remain available');
assert.equal(selfConductMeaning[0].text,'to conduct oneself','the abbreviated Krupnik wording should display once in a clear normalized form');

const forkfulMeasure=U.merge([
 {id:16546,entry:sourceByRef.get('KRU16546'),meanings:[{text:'a piece as large as can be taken up with a fork',label:''}]},
 {id:617,entry:sourceByRef.get('R00617'),meanings:[{text:'a piece as large as can be taken up with a hook',label:''}]}
],S.normalize(sourceByRef.get('KRU16546').h));
assert.equal(forkfulMeasure.length,1,'the hook/fork measurement definitions should consolidate');
assert.equal(forkfulMeasure[0].sources.length,2,'both Pesikta Rabbati source records should remain available');
assert.equal(forkfulMeasure[0].text,'a piece as large as can be taken up with a fork','the source-confirmed fork wording should display once');

const familySeveringCeremony=U.merge([
 {id:17632,entry:sourceByRef.get('KRU17632'),meanings:[{text:'timber; a ceremony of severing family connections with a man who married beneath his social rank',label:''}]},
 {id:1839,entry:sourceByRef.get('S01839'),meanings:[{text:'cutting off, severing family connections; ḳ’tsatsah, a ceremony attending the sale of an heirloom to an outsider, and the marriage of a man beneath his social rank',label:''}]}
],S.normalize(sourceByRef.get('KRU17632').h));
assert.equal(familySeveringCeremony.length,3,'the ceremony segment should merge while the general severing gloss and timber sense remain separate');
const ceremonyGroup=familySeveringCeremony.find(group=>group.sources.length===2);
assert(ceremonyGroup&&ceremonyGroup.text.includes('ḳ’tsatsah'),'the specific family-severing ceremony should consolidate');
assert(familySeveringCeremony.some(group=>group.text==='timber'&&group.sources.length===1),'the unrelated timber sense must remain independent');
assert(familySeveringCeremony.some(group=>group.text==='cutting off, severing family connections'&&group.sources.length===1),'the general severing gloss must remain independent');



// 86th semantic-review tranche: verify source-grounded meanings consolidate
// while preserving all original dictionary citations.
const grainStorage=U.merge([
 {id:5001,entry:sourceByRef.get('D00483'),meanings:[{text:'storing of grain, piling up',label:''}]},
 {id:5002,entry:sourceByRef.get('KRU05038'),meanings:[{text:'storing up',label:''}]}
],'דִּיגּוּן');
const grainStorageGroup=grainStorage.find(group=>group.sources.some(source=>source.entry.r==='D00483')&&group.sources.some(source=>source.entry.r==='KRU05038'));
assert(grainStorageGroup,'the shared Gittin 47a grain-storage meaning should consolidate');
assert.equal(grainStorageGroup.sources.length,2,'both grain-storage source records should remain available');

const jastrowTenancy={id:5003,entry:sourceByRef.get('D00666'),meanings:[{text:'a binding relation, the relation of a serf or peasant, a sort of tenancy',label:''}]};
const krupnikPluralTenancy={id:5004,entry:sourceByRef.get('KRU05179'),meanings:[{text:'tenancy',label:''}]};
const krupnikSingularTenancy={id:5005,entry:sourceByRef.get('KRU05187'),meanings:[{text:'tenancy',label:''}]};
const pluralTenancy=U.merge([jastrowTenancy,krupnikPluralTenancy],'דיסטורין');
assert(pluralTenancy.some(group=>group.sources.some(source=>source.entry.r==='D00666')&&group.sources.some(source=>source.entry.r==='KRU05179')),'the plural-form Krupnik tenancy record should consolidate with Jastrow when that form is looked up');
const singularTenancy=U.merge([jastrowTenancy,krupnikSingularTenancy],'דיסתורא');
assert(singularTenancy.some(group=>group.sources.some(source=>source.entry.r==='D00666')&&group.sources.some(source=>source.entry.r==='KRU05187')),'the singular-form Krupnik tenancy record should consolidate with Jastrow when that form is looked up');
const combinedTenancy=U.merge([jastrowTenancy,krupnikPluralTenancy,krupnikSingularTenancy],'דיסתורין');
const combinedTenancyGroup=combinedTenancy.find(group=>group.sources.some(source=>source.entry.r==='D00666'));
assert(combinedTenancyGroup,'the Jastrow tenancy meaning should remain available in a combined lookup');
assert.equal(combinedTenancyGroup.sources.length,2,'the unified result should not bridge two incompatible Krupnik headword forms transitively');
assert(combinedTenancy.some(group=>group.sources.length===1&&group.sources.some(source=>source.entry.r==='KRU05179'||source.entry.r==='KRU05187')),'the other independently cited headword form must remain available as its own result');


// 87th semantic-review tranche: match only the measure sense, not the cup.
const cupAndMeasure=U.merge([
 {id:5101,entry:sourceByRef.get('A02088'),meanings:[{text:'a small cup; a measure',label:''}]},
 {id:5102,entry:sourceByRef.get('KRU01367'),meanings:[{text:'a liquid measure',label:''}]}
],'אַנְבַּג');
const liquidMeasure=cupAndMeasure.find(group=>group.sources.some(source=>source.entry.r==='A02088')&&group.sources.some(source=>source.entry.r==='KRU01367'));
assert(liquidMeasure,'the shared Bava Batra 58b liquid-measure sense should consolidate');
assert.equal(liquidMeasure.sources.length,2,'both liquid-measure source records should remain available');
assert(cupAndMeasure.some(group=>group.text==='a small cup'&&group.sources.length===1),'the separate small-cup sense must remain independent');


// 88th semantic-review tranche: match the Pi. transfer sense only.
const privilegeTransfer=U.merge([
 {id:5201,entry:sourceByRef.get('G00455'),meanings:[{text:'to obtain a privilege for, take possession in behalf of; to transfer, make an assignment to',label:'Pi. זִכָּה  זִיכָּ׳',section:'—2)'}]},
 {id:5202,entry:sourceByRef.get('KRU06436'),meanings:[{text:'to transfer a privilege',label:''}]}
],'זכי');
const privilegeTransferGroup=privilegeTransfer.find(group=>group.sources.some(source=>source.entry.r==='G00455')&&group.sources.some(source=>source.entry.r==='KRU06436'));
assert(privilegeTransferGroup,'the shared Bava Batra privilege-transfer sense should consolidate');
assert.equal(privilegeTransferGroup.sources.length,2,'both privilege-transfer source records should remain available');
assert(privilegeTransfer.some(group=>group.sources.length===1&&group.sources.some(source=>source.entry.r==='G00455')&&group.text.includes('to obtain a privilege for')),'the separate acquire/hold-a-privilege sense must remain independent');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU02796','B00776','to weep, to lament','to cause to weep, make cry')),'causative to cause to weep must remain distinct from the intransitive to weep');

const causativeWeeping=U.merge([
 {id:7801,entry:sourceByRef.get('B00776'),meanings:[{text:'to cause to weep, make cry',label:'Pi. בִּכָּה',section:'1)'}]},
 {id:7802,entry:sourceByRef.get('KRU02796'),meanings:[{text:'to weep, to lament',label:''}]}
],'בכי');
assert.equal(causativeWeeping.length,2,'the Pi. causative to make someone weep must remain distinct from the base intransitive verb to weep');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU04686','D00005','to cause to languish','to melt, pine away, languish')),'Qal intransitive languishing must remain distinct from Hifil causative languishing');
const intransitiveLanguish=U.merge([
 {id:7811,entry:sourceByRef.get('D00005'),meanings:[{text:'to melt, pine away, languish',label:''}]},
 {id:7812,entry:sourceByRef.get('KRU04686'),meanings:[{text:'to cause to languish',label:'הפ׳'}]}
],'דאב');
assert.equal(intransitiveLanguish.length,2,'the Qal intransitive verb must not merge with the Hifil causative verb');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03193','B01105','to be cut','to be cut off, diminished')),'Nifal sense 2 must not be paired with the other dictionary’s Nifal sense 1');
const crossNumberedCut=U.merge([
 {id:7821,entry:sourceByRef.get('B01105'),meanings:[{text:'to be cut off, diminished',label:'Nif. נִבְצַר',section:'2)'}]},
 {id:7822,entry:sourceByRef.get('KRU03193'),meanings:[{text:'to be cut',label:'1'}]}
],'בצר');
assert.equal(crossNumberedCut.length,2,'the cut-off/diminished sense must remain distinct from the numbered cut sense');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07309','H01239','to make angry','to get hot, angry')),'base intransitive heat/anger must not pair with the Af. causative form');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07530','H01647','to sting','to cause to sting, to prickle')),'the Af. causative sting form must not pair with the base intransitive sting');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07820','I00189','to fly','to cause to fly, to bring on by flight')),'Hifil cause-to-fly must not pair with the base verb to fly');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07820','I00189','to cause to fly','to fly swiftly')),'the base verb to fly must not pair with the Hifil causative');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07878','I00270','to cause to grind','to mill, grind')),'the base grinding verb must not pair with Hifil cause-to-grind');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08143','I00609','to give to taste','to examine, to taste, test, try, experience')),'the base taste/test verb must not pair with Hifil give-to-taste');

assertNoCrossSourceMerge('KRU07309','H01239','to make angry','to get hot, angry','חמת','the base Qal anger sense must remain separate from the Af. causative');
assertNoCrossSourceMerge('KRU07530','H01647','to sting','to cause to sting, to prickle','חרז','the Af. causative sting sense must remain separate from the simple sting sense');
assertNoCrossSourceMerge('KRU07820','I00189','to fly','to cause to fly, to bring on by flight','טוס','the Hifil flight sense must remain separate from the intransitive verb');
assertNoCrossSourceMerge('KRU07820','I00189','to cause to fly','to fly swiftly','טוס','the intransitive flight sense must remain separate from the Hifil causative');
assertNoCrossSourceMerge('KRU07878','I00270','to cause to grind','to mill, grind','טחן','the Hifil grinding sense must remain separate from the base verb');
assertNoCrossSourceMerge('KRU08143','I00609','to give to taste','to examine, to taste, test, try, experience','טעם','the Hifil give-to-taste sense must remain separate from the base taste/test verb');

const simpleSting=U.merge([
 {id:7831,entry:sourceByRef.get('H01647'),meanings:[{text:'to sting, perforate',label:'',section:'1)'}]},
 {id:7832,entry:sourceByRef.get('KRU07530'),meanings:[{text:'to sting',label:'2'}]}
],'חרז');
assert(simpleSting.some(group=>group.sources.some(source=>source.entry.r==='H01647')&&group.sources.some(source=>source.entry.r==='KRU07530')),'the matching intransitive sting sense must still consolidate');

const hifilFlight=U.merge([
 {id:7833,entry:sourceByRef.get('I00189'),meanings:[{text:'to cause to fly, to bring on by flight',label:'Hif. הֵטִיס'}]},
 {id:7834,entry:sourceByRef.get('KRU07820'),meanings:[{text:'to cause to fly',label:''}]}
],'טוס');
assert(hifilFlight.some(group=>group.sources.some(source=>source.entry.r==='I00189')&&group.sources.some(source=>source.entry.r==='KRU07820')),'the matching Hifil cause-to-fly sense must still consolidate');

const hifilGrind=U.merge([
 {id:7835,entry:sourceByRef.get('I00270'),meanings:[{text:'to cause to grind',label:'Hif. הִטְחִין'}]},
 {id:7836,entry:sourceByRef.get('KRU07878'),meanings:[{text:'to cause to grind',label:''}]}
],'טחן');
assert(hifilGrind.some(group=>group.sources.some(source=>source.entry.r==='I00270')&&group.sources.some(source=>source.entry.r==='KRU07878')),'the matching Hifil cause-to-grind sense must still consolidate');

const hifilTaste=U.merge([
 {id:7837,entry:sourceByRef.get('I00609'),meanings:[{text:'to give to taste',label:'Hif. הִטְעִים',section:'1)'}]},
 {id:7838,entry:sourceByRef.get('KRU08143'),meanings:[{text:'to give to taste',label:'הִטְעִים הפ׳ 1'}]}
],'טעם');
assert(hifilTaste.some(group=>group.sources.some(source=>source.entry.r==='I00609')&&group.sources.some(source=>source.entry.r==='KRU08143')),'the matching Hifil give-to-taste sense must still consolidate');

const afelAnger=U.merge([
 {id:7839,entry:sourceByRef.get('H01239'),meanings:[{text:'to make angry',label:'Af. אַחְמֵית'}]},
 {id:7840,entry:sourceByRef.get('KRU07309'),meanings:[{text:'to make angry',label:'אַחְמֵת אפ׳'}]}
],'חמת');
assert(afelAnger.some(group=>group.sources.some(source=>source.entry.r==='H01239')&&group.sources.some(source=>source.entry.r==='KRU07309')),'English Af. and Hebrew אפ׳ labels must normalize to the same grammatical stem');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08143','I00609','to give to taste','to give to taste')),'the Hifil give-to-taste mapping must remain source- and alternative-scoped');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03873','C00445',"to embolden one's heart, to become bold",'to swell, be bold')),'the Qal boldness sense must not match the Hifil causative');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03873','C00445','to become bold','to swell, be bold')),'the Qal boldness sense must not match the derived Atpael');
assertNoCrossSourceMerge('KRU03873','C00445',"to embolden one's heart, to become bold",'to swell, be bold','גוס','the base-form boldness sense must remain distinct from Hifil emboldening');
assertNoCrossSourceMerge('KRU03873','C00445','to become bold','to swell, be bold','גוס','the base-form boldness sense must remain distinct from Atpael becoming bold');

const baseBoldness=U.merge([
 {id:7841,entry:sourceByRef.get('C00445'),meanings:[{text:'to swell, be bold',label:''}]},
 {id:7842,entry:sourceByRef.get('KRU03873'),meanings:[{text:'to swell, to be bold',label:''}]}
],'גוס');
assert(baseBoldness.some(group=>group.sources.some(source=>source.entry.r==='C00445')&&group.sources.some(source=>source.entry.r==='KRU03873')),'the matching base-form boldness senses must still consolidate');

const hifilBoldness=U.merge([
 {id:7843,entry:sourceByRef.get('C00445'),meanings:[{text:'to embolden one’s heart',label:'Hif. הֵגִיס'}]},
 {id:7844,entry:sourceByRef.get('KRU03873'),meanings:[{text:"to embolden one's heart",label:'הֵגִיס הפ׳'}]}
],'גוס');
assert(hifilBoldness.some(group=>group.sources.some(source=>source.entry.r==='C00445')&&group.sources.some(source=>source.entry.r==='KRU03873')),'the matching Hifil emboldening senses must still consolidate');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU06827','H00443','to make clear, to make evident','to perforate; to be transparent, white, clear')),'the base transparency/perforation phrase must not pair with the Piel make-clear form');
assertNoCrossSourceMerge('KRU06827','H00443','to make clear, to make evident','to perforate; to be transparent, white, clear','חור','the base transparency sense must remain separate from the Piel causative clear-making sense');

const pielClear=U.merge([
 {id:7845,entry:sourceByRef.get('H00443'),meanings:[{text:'to make clear, evident',label:'Pi. חִוֵּור'}]},
 {id:7846,entry:sourceByRef.get('KRU06827'),meanings:[{text:'to make clear, to make evident',label:'חִוֵּר פיעל,'}]}
],'חור');
assert(pielClear.some(group=>group.sources.some(source=>source.entry.r==='H00443')&&group.sources.some(source=>source.entry.r==='KRU06827')),'the matching Piel make-clear senses must still consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU07427','H01468','cutaneous eruption','eruption')),'the source-matched cutaneous eruption alternative must be explicitly mapped');
const cutaneousEruption=U.merge([
 {id:7847,entry:sourceByRef.get('H01468'),meanings:[{text:'sore, eruption',label:''}]},
 {id:7848,entry:sourceByRef.get('KRU07427'),meanings:[{text:'cutaneous eruption',label:''}]}
],'חפפית');
assert(cutaneousEruption.some(group=>group.sources.some(source=>source.entry.r==='H01468')&&group.sources.some(source=>source.entry.r==='KRU07427')),'the shared Shabbat 77b cutaneous-eruption sense must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08302','I00819','a sort of wasps','wasps')),'the same Targum wasp term must have a source-scoped alternative mapping');
const waspMeaning=U.merge([
 {id:7849,entry:sourceByRef.get('I00819'),meanings:[{text:'wasps',label:''}]},
 {id:7850,entry:sourceByRef.get('KRU08302'),meanings:[{text:'a sort of wasps',label:''}]}
],S.normalize(sourceByRef.get('I00819').h));
assert(waspMeaning.some(group=>group.sources.some(source=>source.entry.r==='I00819')&&group.sources.some(source=>source.entry.r==='KRU08302')),'the shared Targum Jonathan Deut. 7:20 wasp sense must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU09329','K00554','a fish','small fish')),'the fish-name variant must be recorded as a source-scoped alternative mapping');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU06980','H00701','thorn','knotty thorn.')),'the Nedarim thorn sense must be source-mapped without dropping Jastrow detail');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU07725','I00069','tablet','tablet for writing')),'the writing-tablet alternative must be mapped without merging the other numbered senses');
for(const [kr,jr,kg,jg] of [
 ['KRU14052','O01713','to loosen the hair','to loosen'],
 ['KRU13718','O01084','rope of a yoke','rope'],
 ['KRU14085','P00046','basket','a large basket'],
 ['KRU15132','Q00319','lantern','Punic lantern'],
 ['KRU15727','Q01319','agreement','agreement to pay'],
 ['KRU16882','S00450','wife','dear wife'],
 ['KRU17697','S01975','weaver','common weaver'],
 ['KRU17721','S02027','worm','a worm in poppy'],
 ['KRU17619','S01820','waist (figure)','figure'],
 ['KRU17928','T00133','lying','lying down'],
 ['KRU18479','U00084','remission(of taxes)','remission'],
 ['KRU18531','U00184','blindness','temporary blindness'],
 ['KRU18580','U00267','to be cast','to be cast about'],
 ['KRU18581','U00269','east-wind','destructive east-wind'],
 ['KRU18678','U00427','posts of the bedstead','posts'],
 ['KRU19036','U01107','hole','boring a hole'],
 ['KRU19102','U01243','ditch for irrigation','ditch'],
 ['KRU19167','U01380','to boil','to boil thoroughly'],

 ['KRU19310','U01653','to tell','to tell a story']
]) assert(U.reviewedSourceAlternativePairs.has(decisionKey(kr,jr,kg,jg)),'source-cited phrase match must be registered: '+kr+'/'+jr);
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU09798','K01181','cutting','cutting of genitals, mutilation')),'the bundled cutting/mutilation phrase must remain deferred rather than absorb a distinct sense');

const turningInside=U.merge([
 {id:96895,entry:{h:'חֲזָרָה',r:'KRU06895',source:'krupnik'},meanings:[{text:'turning',label:'5'}]},
 {id:50565,entry:{h:'חֲזָרָה',r:'H00565',source:'jastrow'},meanings:[{text:'turning backward, turning inside',label:'3)'}]}
],'חזרה');
assert.equal(turningInside.length,1,'the shared Moed Katan 24a turning-inside sense should consolidate');
assert.equal(turningInside[0].sources.length,2,'the turning-inside result must retain both original sources');
assert(turningInside[0].text.includes('turning inside')&&turningInside[0].text.includes('turning backward'),'unmatched Jastrow wording must remain visible');

const youngAndSuckling=U.merge([
 {id:98712,entry:{h:'יַנִּיק',r:'KRU08712',source:'krupnik'},meanings:[{text:'suckling',label:'1'},{text:'young man',label:'2'},{text:'twig',label:'3'}]},
 {id:50442,entry:{h:'יַנִּיק',r:'J00442',source:'jastrow'},meanings:[{text:'suckling, child; young',label:'1)'},{text:'branch, twig',label:'2)'}]}
],'יניק');
assert.equal(youngAndSuckling.length,3,'suckling, young person, and twig must map to their corresponding numbered senses');
assert(youngAndSuckling.every(group=>group.sources.length===2),'each age/plant sense must preserve both dictionary records');
assert(youngAndSuckling.some(group=>group.text.includes('young man')&&group.text.includes('young')),'the Kiddushin 32b young-person gloss should consolidate');

const appointmentAndTestimony=U.merge([
 {id:98747,entry:{h:'יְעִידָה',r:'KRU08747',source:'krupnik'},meanings:[{text:'appointment',label:'3'},{text:'statement',label:'2'}]},
 {id:50483,entry:{h:'יְעִידָה',r:'J00483',source:'jastrow'},meanings:[{text:'appointment, divine call',label:'2)'},{text:'statement of facts, testimony',label:'3)'}]}
],'יעידה');
assert.equal(appointmentAndTestimony.length,2,'appointment and witness-testimony senses must consolidate separately');
assert(appointmentAndTestimony.every(group=>group.sources.length===2),'both source records must be retained for appointment and testimony');
assert(appointmentAndTestimony.some(group=>group.text.includes('testimony')),'the unmatched testimony wording must remain visible');

const forsakenAndOrphan=U.merge([
 {id:98919,entry:{h:'יָתוֹם',r:'KRU08919',source:'krupnik'},meanings:[{text:'forsaken',label:'1'},{text:'an orphan Amen, the responder not having heard the benediction to which the Amen refers',label:'2'}]},
 {id:50720,entry:{h:'יָתוֹם',r:'J00720',source:'jastrow'},meanings:[{text:'single, alone, forsaken',label:'1'},{text:'fatherless, orphan, public charge',label:'2'}]}
],'יתום');
assert(forsakenAndOrphan.some(group=>group.sources.length===2&&group.text.includes('forsaken')),'the shared Mekhilta Bo 16 forsaken sense should consolidate');
assert(forsakenAndOrphan.some(group=>group.sources.length===1&&group.text.includes('orphan Amen')),'the distinct orphan-Amen liturgical expression must remain separate');

const rockAndPreciousStone=U.merge([
 {id:99356,entry:{h:'כֵּיף ²',r:'KRU09356',source:'krupnik'},meanings:[{text:'stone',label:'1'},{text:'precious stone',label:'2'}]},
 {id:50599,entry:{h:'כֵּיף ²',r:'K00599',source:'jastrow'},meanings:[{text:'rock, stone, ball',label:''}]}
],'כיף');
assert(rockAndPreciousStone.some(group=>group.sources.length===2&&group.text.includes('rock')&&group.text.includes('ball')),'the Moed Katan 25b hail-stone sense should consolidate while retaining Jastrow alternatives');
assert(rockAndPreciousStone.some(group=>group.sources.length===1&&group.text==='precious stone'),'the separate precious-stone sense must remain independent');

for(const [kr,jr,kg,jg] of [
 ['KRU08919','J00720','an orphan Amen, the responder not having heard the benediction to which the Amen refers','fatherless, orphan, public charge'],
 ['KRU09356','K00599','precious stone','rock, stone, ball']
]) assert(U.rejectedSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'distinct homonymous senses must remain rejected: '+kr+'/'+jr);

for(const [kr,jr,kg,jg] of [
 ['KRU11593','M01758','rest','going to rest, decline'],
 ['KRU11594','M01759','afternoon prayer','afternoon'],
 ['KRU09223','K00407','sexual fitness','fitness, legitimacy, being'],
 ['KRU08937','J00751','cord','the cord of the bow'],
 ['KRU11553','M01684','something real','substance; substantial, real']
]) assert(U.deferredSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'related but unverified senses must remain deferred: '+kr+'/'+jr);


for(const [kr,jr,kg,jg] of [
 ['KRU08535','J00206','Greek (language)','Grecian, Greek'],
 ['KRU08593','J00288','single, lonely','single authority, opinion of one'],
 ['KRU06924','H00617','sin','unexpiated sin, consequence of sin']
]) assert(U.rejectedSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'distinct semantic candidates must remain rejected: '+kr+'/'+jr);

for(const [kr,jr,kg,jg] of [
 ['KRU08816','J00581','to make a present','to offer, present'],
 ['KRU07166','H01018','to penetrate','to penetrate into cavities; to perforate']
]) assert(U.deferredSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'uncertain semantic candidates must remain deferred: '+kr+'/'+jr);

const smallFishMeaning=U.merge([
 {id:9554,entry:sourceByRef.get('K00554'),meanings:[{text:'small fish',label:''}]},
 {id:9329,entry:sourceByRef.get('KRU09329'),meanings:[{text:'a fish',label:''}]}
],S.normalize(sourceByRef.get('K00554').h));
assert(smallFishMeaning.some(group=>group.sources.some(source=>source.entry.r==='K00554')&&group.sources.some(source=>source.entry.r==='KRU09329')),'the same Tosefta Abodah Zarah IV fish term must consolidate while preserving the source wording');

const reviewedSemanticPairs=[
 ['KRU02321','B00154','to search','to search','the Pesachim search alternative must consolidate separately'],
 ['KRU02321','B00154','to examine','examine','the examination alternative must consolidate separately'],
 ['KRU02523','B00518','vanity','vanity','the vanity alternative must consolidate separately'],
 ['KRU02523','B00518','idleness','idleness','the idleness alternative must consolidate separately'],
 ['KRU03793','C00356','laughter','laughter','the Proverbs laughter sense must consolidate separately'],
 ['KRU03793','C00356','sneer','sneer','the Psalms sneer sense must consolidate separately'],
 ['KRU05598','E00035','assurance','assurance','the assurance sense must consolidate with Krupnik sense 1'],
 ['KRU05598','E00035','faith','faith','the faith sense must consolidate with Krupnik sense 3'],
 ['KRU11006','M00801','destroyer (demon)','destroyer','the Numbers Rabbah XIV destroyer/demon sense must consolidate'],
 ['KRU12604','N00572','to wash','to wash the hands','the shared Yerushalmi Berakhot VIII:12a hand-washing sense must consolidate'],
 ['KRU12184','M02891','to conduct water','to conduct','the shared Yerushalmi Moed Katan I:80b water-channel sense must consolidate'],
 ['KRU07441','H01493','a species of dates','dates','the Mishnah Avodah Zarah I:5 date-species sense must consolidate'],
 ['KRU06924','H00617','sin','unexpiated sin','the shared Yerushalmi Ta\'anit IV:68c sin-of-the-calf sense must consolidate'],

 ['KRU07445','H01497','a species of dates','dates','the alternate חֲצָד entry must join the same Yerushalmi date-species sense'],
 ['KRU11321','M01273','joint of plants','the joint','the Kelim IX:8 plant-joint sense must consolidate'],
 ['KRU11070','M00902','debris','a pile of debris','the Targum Isaiah XVII:1 ruined-place debris sense must consolidate'],
 ['KRU11570','M01711','contrivance','mechanic contrivance','the Pesikta Aḥăré throne-mechanism sense must consolidate']
];
for(const [kr,jr,kg,jg,reason] of reviewedSemanticPairs){
 assert(U.reviewedSourceAlternativePairs.has(decisionKey(kr,jr,kg,jg)),reason+' mapping must be source-scoped');
 const merged=U.merge([
  {id:1,entry:sourceByRef.get(jr),meanings:[{text:jg,label:''}]},
  {id:2,entry:sourceByRef.get(kr),meanings:[{text:kg,label:''}]}
 ],S.normalize(sourceByRef.get(jr).h));
 assert(merged.some(group=>group.sources.some(source=>source.entry.r===jr)&&group.sources.some(source=>source.entry.r===kr)),reason);
}

const searchExamineGroups=U.merge([
 {id:154,entry:sourceByRef.get('B00154'),meanings:[{text:'to search, examine, investigate, try',label:''}]},
 {id:2321,entry:sourceByRef.get('KRU02321'),meanings:[{text:'to search',label:'1'},{text:'to examine',label:'2'}]}
],S.normalize(sourceByRef.get('B00154').h));
const searchSense=searchExamineGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU02321'&&source.meaning.label==='1'));
const examineSense=searchExamineGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU02321'&&source.meaning.label==='2'));
assert(searchSense&&searchSense.sources.some(source=>source.entry.r==='B00154'),'the search alternative must merge with Krupnik sense 1');
assert(examineSense&&examineSense.sources.some(source=>source.entry.r==='B00154'),'the examine alternative must merge with Krupnik sense 2');
assert(searchSense!==examineSense&&!searchSense.text.includes('examine')&&!examineSense.text.includes('search'),'search and examine must not bridge their numbered senses');
assert(searchExamineGroups.some(group=>group.sources.length===1&&group.sources[0].entry.r==='B00154'&&group.text.includes('investigate')&&group.text.includes('try')),'unmatched Jastrow alternatives must remain separate from reviewed senses');

const vanityIdlenessGroups=U.merge([
 {id:518,entry:sourceByRef.get('B00518'),meanings:[{text:'vanity, idleness',label:''}]},
 {id:2523,entry:sourceByRef.get('KRU02523'),meanings:[{text:'vanity',label:'1'},{text:'idleness',label:'2'}]}
],S.normalize(sourceByRef.get('B00518').h));
const vanitySense=vanityIdlenessGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU02523'&&source.meaning.label==='1'));
const idlenessSense=vanityIdlenessGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU02523'&&source.meaning.label==='2'));
assert(vanitySense&&vanitySense.sources.some(source=>source.entry.r==='B00518'),'vanity must map to Krupnik sense 1');
assert(idlenessSense&&idlenessSense.sources.some(source=>source.entry.r==='B00518'),'idleness must map to Krupnik sense 2');
assert(vanitySense!==idlenessSense,'vanity and idleness must remain distinct numbered results');

const laughterSneerGroups=U.merge([
 {id:356,entry:sourceByRef.get('C00356'),meanings:[{text:'laughter, sneer',label:''}]},
 {id:3793,entry:sourceByRef.get('KRU03793'),meanings:[{text:'laughter',label:'1'},{text:'sneer',label:'2'}]}
],S.normalize(sourceByRef.get('C00356').h));
const laughterSense=laughterSneerGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU03793'&&source.meaning.label==='1'));
const sneerSense=laughterSneerGroups.find(group=>group.sources.some(source=>source.entry.r==='KRU03793'&&source.meaning.label==='2'));
assert(laughterSense&&laughterSense.sources.some(source=>source.entry.r==='C00356'),'laughter must map to Krupnik sense 1');
assert(sneerSense&&sneerSense.sources.some(source=>source.entry.r==='C00356'),'sneer must map to Krupnik sense 2');
assert(laughterSense!==sneerSense,'laughter and sneer must remain separate numbered results');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17612','S01806','to set aside','to set aside')),'the matching Afel set-aside sense must be source-scoped');
const akzayMeaning=U.merge([
 {id:1806,entry:sourceByRef.get('S01806'),meanings:[{text:'to set aside, make unavailable for any other purpose',label:'Af. אַקְצֵי'}]},
 {id:1805,entry:sourceByRef.get('S01805'),meanings:[{text:'to separate, set aside',label:''}]},
 {id:17612,entry:sourceByRef.get('KRU17612'),meanings:[{text:'to set aside',label:''}]}
],S.normalize(sourceByRef.get('S01806').h));
assert(akzayMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01806')&&group.sources.some(source=>source.entry.r==='KRU17612')),'Jastrow Afel and Krupnik Afel set-aside senses must consolidate');
assert(akzayMeaning.some(group=>group.sources.length===1&&group.sources[0].entry.r==='S01805'),'the separate base-form Jastrow set-aside sense must remain unmerged');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU05647','E00117','private','private man')),'the private/commoner sense must be recorded as a source-scoped alternative mapping');
const commonerMeaning=U.merge([
 {id:5617,entry:sourceByRef.get('E00117'),meanings:[{text:'private man',label:'',section:''}]},
 {id:5647,entry:sourceByRef.get('KRU05647'),meanings:[{text:'common, popular, private',label:'1'}]}
],S.normalize(sourceByRef.get('E00117').h));
assert(commonerMeaning.some(group=>group.sources.some(source=>source.entry.r==='E00117')&&group.sources.some(source=>source.entry.r==='KRU05647')),'Jastrow private man and Krupnik common/private sense must consolidate without merging unrelated meanings');

for(const [kg,jg] of [['assurance','assurance'],['promise','divine promise'],['faith','faith']])
 assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU05598','E00035',kg,jg)),'each assurance/promise/faith alternative must have its own source-scoped mapping');
const assuranceFaithPromise=U.merge([
 {id:35598,entry:sourceByRef.get('E00035'),meanings:[{text:'assurance, divine promise, faith',label:'',section:''}]},
 {id:5598,entry:sourceByRef.get('KRU05598'),meanings:[
  {text:'assurance, confidence',label:'1'},
  {text:'promise',label:'2'},
  {text:'faith',label:'3'}
 ]}
],S.normalize(sourceByRef.get('E00035').h));
const assuranceSense=assuranceFaithPromise.find(group=>group.sources.some(source=>source.entry.r==='KRU05598'&&source.meaning.label==='1'));
const divinePromise=assuranceFaithPromise.find(group=>group.sources.some(source=>source.entry.r==='KRU05598'&&source.meaning.label==='2'));
const faithSense=assuranceFaithPromise.find(group=>group.sources.some(source=>source.entry.r==='KRU05598'&&source.meaning.label==='3'));
assert(assuranceSense&&assuranceSense.sources.some(source=>source.entry.r==='E00035'),'assurance must consolidate specifically with Krupnik sense 1');
assert(divinePromise&&divinePromise.sources.some(source=>source.entry.r==='E00035'),'divine promise must consolidate specifically with Krupnik sense 2');
assert(faithSense&&faithSense.sources.some(source=>source.entry.r==='E00035'),'faith must consolidate specifically with Krupnik sense 3');
assert(assuranceSense!==divinePromise&&divinePromise!==faithSense&&assuranceSense!==faithSense,'the three meanings must remain in separate result groups');
assert(!divinePromise.text.toLowerCase().includes('assurance')&&!divinePromise.text.toLowerCase().includes('faith'),'assurance and faith must not leak into the promise result');
assert(!assuranceSense.text.toLowerCase().includes('promise')&&!assuranceSense.text.toLowerCase().includes('faith'),'promise and faith must not leak into the assurance result');
assert(!faithSense.text.toLowerCase().includes('promise')&&!faithSense.text.toLowerCase().includes('assurance'),'promise and assurance must not leak into the faith result');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU19845','V00552','band','band of demons')),'the Berakhot 51a band-of-demons sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU06892','H00561','to turn back','to turn')),'the shared Targum Psalm 114:3 turn-back sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU07397','H01406','clay','rough clay')),'the Targum Leviticus 11:33 clay sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU07445','H01493','a species of dates','dates')),'the Yerushalmi Avodah Zarah I:39d date-species sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08401','J00041','a sort of gnat','gnat')),'the Hullin 67a gnat sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08324','I00859','to cast','to cast about')),'the Hullin III:3 cast/knock sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU09573','K00860','to bring in','bring home')),'the Bava Kamma VI:1 bring-in sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU09746','K01086','the crest of the cock','crest')),'the Shabbat 110b cock-crest sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU10025','L00127','legion','Roman legion')),'the Roman legion sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU10157','L00349','lapping (of flames)','lapping')),'the Yerushalmi Chagigah flame-lapping sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU10733','M00368','to dilute the wine','dilute')),'the Yalkut Isaiah wine-diluting sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU11029','M00833','white colour','white')),'the Targum Leviticus white-colour sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU11147','M01022','treasure','treasure in charge')),'the Sanhedrin 100b treasure sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU11303','M01243','course at dinner','course')),'the Tanhuma Bereshit 2 course sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU11643','M01858','guest','invited guest')),'the Genesis Rabbah 71 invited-guest sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU11680','M01906','slap','slap in the face')),'the Exodus Rabbah 15 slap sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU12135','M02817','fire signal','signal')),'the Rosh Hashanah II:2 fire-signal sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU12230','M02992','wedding) feast','feast')),'the Lamentations Rabbah I:7 wedding-feast sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU12508','N00403','of Nazareth (in Galilaea)','of Nazareth')),'the Sanhedrin 43a Nazareth sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU12578','N00536','baker','professional baker')),'the Tosefta Challah I:7 baker sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13004','N01256','violet colour','violet')),'the Gittin 19b violet sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13236','O00251','the general practice','practice')),'the Sanhedrin 6a general-practice sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13282','O00334','to grow blind','to be blind')),'the Ta\'anit 21a passive-blind sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13354','O00463','to cover','to put on as a cover')),'the Shabbat 110a cover sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13544','O00783','drying after a bath','drying')),'the Zevachim drying-after-immersion sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13614','O00893','to look','to look out')),'the Leviticus Rabbah 34 looking sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13911','O01426','book','Biblical book')),'the Megillah 22a Biblical-book sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13949','O01497','to paint red','to paint')),'the Bekhorot IX:7 red-painting sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU14313','P00432','Temple court','court')),'the Targum Isaiah X:32 Temple-court sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU14506','P00717','a species of thistles','thistles')),'the Genesis Rabbah 20 cardoon sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU14820','P01299','felt-soles','felt-soles with heels')),'the Beitzah 15a felt-footwear sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15038','Q00151','madder','dyer\'s madder')),'the Sheviit V:4 madder sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15146','Q00352','lid','lid with rims')),'the Targum Yerushalmi Numbers 19:15 lid sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15342','Q00649','bowl','flat bowl')),'the Targum Yerushalmi Numbers 7:13 bowl sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15616','Q01136','a candlestick','a plain candlestick')),'the Shabbat 44a candlestick sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15715','Q01292','a species of beans','beans')),'the Yerushalmi Beitzah bean-species sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15794','Q01433','column (of writing)','column')),'the Targum Esther VI:1 written-column sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15872','Q01587','idle man','idle')),'the Bava Batra 55a idle-man sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15959','Q01756','chicken','young chicken.')),'the Yerushalmi Avodah Zarah III:42d young-chicken sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15961','Q01757','a species of locusts','locusts')),'the Targum Joel I:4 locust sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU15986','Q01795','litter','a curtained litter')),'the Numbers Rabbah 12 litter sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16041','Q01898','leader','leader of a community')),'the Yoma 22b community-leader sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16079','Q01963','to struggle (in agony)','struggle')),'the Sanhedrin 37b struggle sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16134','Q02063','to stretch forth','to stretch')),'the Shabbat I:1 stretching sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16134','Q02063','to be straightened out','to be straightened')),'the Kelim XXVI:2 straightening sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16183','Q02162','introduction','introduction to a lecture')),'the Song of Songs I:2 introduction sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16422','R00396','callosity on the foot','callosity')),'the Shabbat VI:6 callosity sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16432','R00415','of Sepphoris in Galilee','of Sepphoris')),'the Song of Songs VI:8 Sepphoris sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16448','R00434','plate','gold plate')),'the Targum Exodus XXVIII:36 gold-plate sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16506','R00543','to ring','to have a clear ring')),'the Yerushalmi Succah V:55c clear-ring sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16704','S00115','borer of pearls','borer')),'the Canticles Rabbah I:10 pearl-borer sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU16768','S00241','room','arched room')),'the Targum Yerushalmi Genesis I:7 room sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17231','S01102','a species of owls','owls')),'the Hullin 63a owl species must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17369','S01336','light','light of weight')),'the Gittin 56a light-weight sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17392','S01374','a bird','a very lean bird')),'the Hullin 102b ḳallanitha bird must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17447','S01490','compressed','compressed condition')),'the Yerushalmi Nazir IX:57d compressed-body sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17481','S01565','quarrelsome','a quarrelsome person')),'the Nedarim 48a quarrelsome-person sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17543','S01703','sudden anger','anger')),'the Shabbat 31a sudden-anger sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17814','S02229','to shoot','to shoot forth')),'the Numbers Rabbah 12 shoot-forth sense must be source-scoped');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU17890','T00054','to pile up','to pile up promiscuously')),'the Sifra Vayikra pile-up sense must be source-scoped');

const shootForthMeaning=U.merge([
 {id:2229,entry:sourceByRef.get('S02229'),meanings:[{text:'to go in a straight line, to shoot forth',label:'1'}]},
 {id:17814,entry:sourceByRef.get('KRU17814'),meanings:[{text:'to shoot',label:'1'}]}
],S.normalize(sourceByRef.get('S02229').h));
assert(shootForthMeaning.some(group=>group.sources.some(source=>source.entry.r==='S02229')&&group.sources.some(source=>source.entry.r==='KRU17814')),'the shoot-forth glosses must merge on Numbers Rabbah 12');

const pileUpMeaning=U.merge([
 {id:54,entry:sourceByRef.get('T00054'),meanings:[{text:'to pile up promiscuously',label:''}]},
 {id:17890,entry:sourceByRef.get('KRU17890'),meanings:[{text:'to pile up',label:''}]}
],S.normalize(sourceByRef.get('T00054').h));
assert(pileUpMeaning.some(group=>group.sources.some(source=>source.entry.r==='T00054')&&group.sources.some(source=>source.entry.r==='KRU17890')),'the pile-up glosses must merge on Sifra Vayikra N\'dab IV:4');

const borerMeaning=U.merge([
 {id:115,entry:sourceByRef.get('S00115'),meanings:[{text:'borer',label:''}]},
 {id:16704,entry:sourceByRef.get('KRU16704'),meanings:[{text:'borer of pearls',label:''}]}
],S.normalize(sourceByRef.get('S00115').h));
assert(borerMeaning.some(group=>group.sources.some(source=>source.entry.r==='S00115')&&group.sources.some(source=>source.entry.r==='KRU16704')),'the pearl-borer glosses must merge on Canticles Rabbah I:10');

const archedRoomMeaning=U.merge([
 {id:241,entry:sourceByRef.get('S00241'),meanings:[{text:'arched room, store-room',label:'2'}]},
 {id:16768,entry:sourceByRef.get('KRU16768'),meanings:[{text:'room',label:''}]}
],S.normalize(sourceByRef.get('S00241').h));
assert(archedRoomMeaning.some(group=>group.sources.some(source=>source.entry.r==='S00241')&&group.sources.some(source=>source.entry.r==='KRU16768')),'the arched-room glosses must merge on Targum Yerushalmi Genesis I:7');

const owlMeaning=U.merge([
 {id:1102,entry:sourceByRef.get('S01102'),meanings:[{text:'a species of owls',label:'2'}]},
 {id:17231,entry:sourceByRef.get('KRU17231'),meanings:[{text:'a species of owls',label:'2'}]}
],S.normalize(sourceByRef.get('S01102').h));
assert(owlMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01102')&&group.sources.some(source=>source.entry.r==='KRU17231')),'the owl-species glosses must merge on Hullin 63a');

const lightWeightMeaning=U.merge([
 {id:1336,entry:sourceByRef.get('S01336'),meanings:[{text:'light of weight; quick',label:'1'}]},
 {id:17369,entry:sourceByRef.get('KRU17369'),meanings:[{text:'light',label:'2'}]}
],S.normalize(sourceByRef.get('S01336').h));
assert(lightWeightMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01336')&&group.sources.some(source=>source.entry.r==='KRU17369')),'the light-weight glosses must merge on Gittin 56a');

const leanBirdMeaning=U.merge([
 {id:1374,entry:sourceByRef.get('S01374'),meanings:[{text:'a very lean bird, ḳallanitha',label:''}]},
 {id:17392,entry:sourceByRef.get('KRU17392'),meanings:[{text:'a bird',label:''}]}
],S.normalize(sourceByRef.get('S01374').h));
assert(leanBirdMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01374')&&group.sources.some(source=>source.entry.r==='KRU17392')),'the ḳallanitha bird glosses must merge on Hullin 102b');

const compressedMeaning=U.merge([
 {id:1490,entry:sourceByRef.get('S01490'),meanings:[{text:'compressed condition, bent up, doubled',label:''}]},
 {id:17447,entry:sourceByRef.get('KRU17447'),meanings:[{text:'compressed',label:''}]}
],S.normalize(sourceByRef.get('S01490').h));
assert(compressedMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01490')&&group.sources.some(source=>source.entry.r==='KRU17447')),'the compressed-body glosses must merge on Yerushalmi Nazir IX:57d');

const quarrelsomeMeaning=U.merge([
 {id:1565,entry:sourceByRef.get('S01565'),meanings:[{text:'a quarrelsome person, disputatious',label:''}]},
 {id:17481,entry:sourceByRef.get('KRU17481'),meanings:[{text:'quarrelsome',label:'2'}]}
],S.normalize(sourceByRef.get('S01565').h));
assert(quarrelsomeMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01565')&&group.sources.some(source=>source.entry.r==='KRU17481')),'the quarrelsome-person glosses must merge on Nedarim 48a');

const suddenAngerMeaning=U.merge([
 {id:1703,entry:sourceByRef.get('S01703'),meanings:[{text:'impatience, anger, irritability',label:''}]},
 {id:17543,entry:sourceByRef.get('KRU17543'),meanings:[{text:'sudden anger',label:''}]}
],S.normalize(sourceByRef.get('S01703').h));
assert(suddenAngerMeaning.some(group=>group.sources.some(source=>source.entry.r==='S01703')&&group.sources.some(source=>source.entry.r==='KRU17543')),'the impatience/sudden-anger glosses must merge on Shabbat 31a');

const struggleMeaning=U.merge([
 {id:1963,entry:sourceByRef.get('Q01963'),meanings:[{text:'to move convulsively, struggle',label:''}]},
 {id:16079,entry:sourceByRef.get('KRU16079'),meanings:[{text:'to struggle (in agony)',label:'2'}]}
],S.normalize(sourceByRef.get('Q01963').h));
assert(struggleMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01963')&&group.sources.some(source=>source.entry.r==='KRU16079')),'the struggle-in-agony glosses must merge on Sanhedrin 37b');

const stretchMeaning=U.merge([
 {id:2063,entry:sourceByRef.get('Q02063'),meanings:[{text:'to stretch, straighten',label:'1'}]},
 {id:16134,entry:sourceByRef.get('KRU16134'),meanings:[{text:'to stretch forth',label:'1'}]}
],S.normalize(sourceByRef.get('Q02063').h));
assert(stretchMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q02063')&&group.sources.some(source=>source.entry.r==='KRU16134')),'the stretch-forth glosses must merge on Shabbat I:1');

const straightenedMeaning=U.merge([
 {id:2063,entry:sourceByRef.get('Q02063'),meanings:[{text:'to be straightened, become even; to flatten',label:'Nif.'}]},
 {id:16134,entry:sourceByRef.get('KRU16134'),meanings:[{text:'to be straightened out',label:'Nif.'}]}
],S.normalize(sourceByRef.get('Q02063').h));
assert(straightenedMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q02063')&&group.sources.some(source=>source.entry.r==='KRU16134')),'the passive straightening glosses must merge on Kelim XXVI:2');

const introductionMeaning=U.merge([
 {id:2162,entry:sourceByRef.get('Q02162'),meanings:[{text:'introduction to a lecture, text',label:'2'}]},
 {id:16183,entry:sourceByRef.get('KRU16183'),meanings:[{text:'introduction',label:'2'}]}
],S.normalize(sourceByRef.get('Q02162').h));
assert(introductionMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q02162')&&group.sources.some(source=>source.entry.r==='KRU16183')),'the lecture-introduction glosses must merge on Song of Songs I:2');

const callosityMeaning=U.merge([
 {id:396,entry:sourceByRef.get('R00396'),meanings:[{text:'callosity, callus',label:''}]},
 {id:16422,entry:sourceByRef.get('KRU16422'),meanings:[{text:'callosity on the foot',label:'2'}]}
],S.normalize(sourceByRef.get('R00396').h));
assert(callosityMeaning.some(group=>group.sources.some(source=>source.entry.r==='R00396')&&group.sources.some(source=>source.entry.r==='KRU16422')),'the foot-callosity glosses must merge on Shabbat VI:6');

const sepphorisMeaning=U.merge([
 {id:415,entry:sourceByRef.get('R00415'),meanings:[{text:'Sepphorite, of Sepphoris',label:''}]},
 {id:16432,entry:sourceByRef.get('KRU16432'),meanings:[{text:'of Sepphoris in Galilee',label:''}]}
],S.normalize(sourceByRef.get('R00415').h));
assert(sepphorisMeaning.some(group=>group.sources.some(source=>source.entry.r==='R00415')&&group.sources.some(source=>source.entry.r==='KRU16432')),'the Sepphoris demonym glosses must merge on Song of Songs VI:8');

const goldPlateMeaning=U.merge([
 {id:434,entry:sourceByRef.get('R00434'),meanings:[{text:'gold plate',label:'1'}]},
 {id:16448,entry:sourceByRef.get('KRU16448'),meanings:[{text:'plate',label:'1'}]}
],S.normalize(sourceByRef.get('R00434').h));
assert(goldPlateMeaning.some(group=>group.sources.some(source=>source.entry.r==='R00434')&&group.sources.some(source=>source.entry.r==='KRU16448')),'the high-priest gold-plate glosses must merge on Targum Exodus XXVIII:36');

const clearRingMeaning=U.merge([
 {id:543,entry:sourceByRef.get('R00543'),meanings:[{text:'to vibrate; to have a clear ring',label:'1'}]},
 {id:16506,entry:sourceByRef.get('KRU16506'),meanings:[{text:'to sound, to ring',label:'1'}]}
],S.normalize(sourceByRef.get('R00543').h));
assert(clearRingMeaning.some(group=>group.sources.some(source=>source.entry.r==='R00543')&&group.sources.some(source=>source.entry.r==='KRU16506')),'the clear-ringing glosses must merge on Yerushalmi Succah V:55c');

const columnMeaning=U.merge([
 {id:1433,entry:sourceByRef.get('Q01433'),meanings:[{text:'column, page',label:''}]},
 {id:15794,entry:sourceByRef.get('KRU15794'),meanings:[{text:'column (of writing)',label:'2'}]}
],S.normalize(sourceByRef.get('Q01433').h));
assert(columnMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01433')&&group.sources.some(source=>source.entry.r==='KRU15794')),'the written-column glosses must merge on Targum Esther VI:1');

const idleManMeaning=U.merge([
 {id:1587,entry:sourceByRef.get('Q01587'),meanings:[{text:'idle, man of leisure, one exempt from state taxes',label:''}]},
 {id:15872,entry:sourceByRef.get('KRU15872'),meanings:[{text:'idle man',label:''}]}
],S.normalize(sourceByRef.get('Q01587').h));
assert(idleManMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01587')&&group.sources.some(source=>source.entry.r==='KRU15872')),'the idle-man glosses must merge on Bava Batra 55a');

const youngChickenMeaning=U.merge([
 {id:1756,entry:sourceByRef.get('Q01756'),meanings:[{text:'young chicken.',label:'4'}]},
 {id:15959,entry:sourceByRef.get('KRU15959'),meanings:[{text:'chicken',label:''}]}
],S.normalize(sourceByRef.get('Q01756').h));
assert(youngChickenMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01756')&&group.sources.some(source=>source.entry.r==='KRU15959')),'the young-chicken glosses must merge on Yerushalmi Avodah Zarah III:42d');

const locustMeaning=U.merge([
 {id:1757,entry:sourceByRef.get('Q01757'),meanings:[{text:'locusts',label:'2'}]},
 {id:15961,entry:sourceByRef.get('KRU15961'),meanings:[{text:'a species of locusts',label:'1'}]}
],S.normalize(sourceByRef.get('Q01757').h));
assert(locustMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01757')&&group.sources.some(source=>source.entry.r==='KRU15961')),'the locust glosses must merge on Targum Joel I:4');

const litterMeaning=U.merge([
 {id:1795,entry:sourceByRef.get('Q01795'),meanings:[{text:'a curtained litter',label:''}]},
 {id:15986,entry:sourceByRef.get('KRU15986'),meanings:[{text:'litter',label:''}]}
],S.normalize(sourceByRef.get('Q01795').h));
assert(litterMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01795')&&group.sources.some(source=>source.entry.r==='KRU15986')),'the curtained-litter glosses must merge on Numbers Rabbah 12');

const leaderMeaning=U.merge([
 {id:1898,entry:sourceByRef.get('Q01898'),meanings:[{text:'manager, administrator, leader of a community, chief',label:''}]},
 {id:16041,entry:sourceByRef.get('KRU16041'),meanings:[{text:'leader',label:''}]}
],S.normalize(sourceByRef.get('Q01898').h));
assert(leaderMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01898')&&group.sources.some(source=>source.entry.r==='KRU16041')),'the community-leader glosses must merge on Yoma 22b');

const madderMeaning=U.merge([
 {id:151,entry:sourceByRef.get('Q00151'),meanings:[{text:'dyer\'s madder',label:''}]},
 {id:15038,entry:sourceByRef.get('KRU15038'),meanings:[{text:'madder',label:''}]}
],S.normalize(sourceByRef.get('Q00151').h));
assert(madderMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q00151')&&group.sources.some(source=>source.entry.r==='KRU15038')),'the madder glosses must merge on Sheviit V:4');

const lidMeaning=U.merge([
 {id:352,entry:sourceByRef.get('Q00352'),meanings:[{text:'lid with rims, close-fitting cover',label:''}]},
 {id:15146,entry:sourceByRef.get('KRU15146'),meanings:[{text:'lid',label:'2'}]}
],S.normalize(sourceByRef.get('Q00352').h));
assert(lidMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q00352')&&group.sources.some(source=>source.entry.r==='KRU15146')),'the close-fitting lid glosses must merge on Targum Yerushalmi Numbers 19:15');

const bowlMeaning=U.merge([
 {id:649,entry:sourceByRef.get('Q00649'),meanings:[{text:'a broad, flat bowl',label:''}]},
 {id:15342,entry:sourceByRef.get('KRU15342'),meanings:[{text:'cup, bowl',label:''}]}
],S.normalize(sourceByRef.get('Q00649').h));
assert(bowlMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q00649')&&group.sources.some(source=>source.entry.r==='KRU15342')),'the bowl glosses must merge on Targum Yerushalmi Numbers 7:13');

const candlestickMeaning=U.merge([
 {id:1136,entry:sourceByRef.get('Q01136'),meanings:[{text:'a shaft with a receptacle for a lamp, a plain candlestick',label:''}]},
 {id:15616,entry:sourceByRef.get('KRU15616'),meanings:[{text:'a candlestick',label:''}]}
],S.normalize(sourceByRef.get('Q01136').h));
assert(candlestickMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01136')&&group.sources.some(source=>source.entry.r==='KRU15616')),'the candlestick glosses must merge on Shabbat 44a');

const beanMeaning=U.merge([
 {id:1292,entry:sourceByRef.get('Q01292'),meanings:[{text:'beans',label:''}]},
 {id:15715,entry:sourceByRef.get('KRU15715'),meanings:[{text:'a species of beans',label:''}]}
],S.normalize(sourceByRef.get('Q01292').h));
assert(beanMeaning.some(group=>group.sources.some(source=>source.entry.r==='Q01292')&&group.sources.some(source=>source.entry.r==='KRU15715')),'the inferior-bean glosses must merge on Yerushalmi Beitzah I:60d');

const templeCourtMeaning=U.merge([
 {id:432,entry:sourceByRef.get('P00432'),meanings:[{text:'court',label:''}]},
 {id:14313,entry:sourceByRef.get('KRU14313'),meanings:[{text:'Temple court',label:''}]}
],S.normalize(sourceByRef.get('P00432').h));
assert(templeCourtMeaning.some(group=>group.sources.some(source=>source.entry.r==='P00432')&&group.sources.some(source=>source.entry.r==='KRU14313')),'the Temple-court glosses must merge on Targum Isaiah X:32');

const cardoonMeaning=U.merge([
 {id:717,entry:sourceByRef.get('P00717'),meanings:[{text:'thistles, cardoon',label:''}]},
 {id:14506,entry:sourceByRef.get('KRU14506'),meanings:[{text:'a species of thistles',label:''}]}
],S.normalize(sourceByRef.get('P00717').h));
assert(cardoonMeaning.some(group=>group.sources.some(source=>source.entry.r==='P00717')&&group.sources.some(source=>source.entry.r==='KRU14506')),'the cardoon/thistle glosses must merge on Genesis Rabbah 20');

const feltSolesMeaning=U.merge([
 {id:1299,entry:sourceByRef.get('P01299'),meanings:[{text:'felt-soles with heels',label:''}]},
 {id:14820,entry:sourceByRef.get('KRU14820'),meanings:[{text:'felt-soles',label:''}]}
],S.normalize(sourceByRef.get('P01299').h));
assert(feltSolesMeaning.some(group=>group.sources.some(source=>source.entry.r==='P01299')&&group.sources.some(source=>source.entry.r==='KRU14820')),'the felt-sole glosses must merge on Beitzah 15a');

const coverMeaning=U.merge([
 {id:463,entry:sourceByRef.get('O00463'),meanings:[{text:'to put on as a cover; to tilt over, invert',label:''}]},
 {id:13354,entry:sourceByRef.get('KRU13354'),meanings:[{text:'to cover',label:'1'}]}
],S.normalize(sourceByRef.get('O00463').h));
assert(coverMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00463')&&group.sources.some(source=>source.entry.r==='KRU13354')&&group.text.includes('cover')),'the cover segment must merge on Shabbat 110a');
assert(coverMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00463')&&!group.sources.some(source=>source.entry.r==='KRU13354')&&group.text.includes('invert')),'the separate invert segment must remain independent');

const dryingMeaning=U.merge([
 {id:783,entry:sourceByRef.get('O00783'),meanings:[{text:'absorption, drying',label:''}]},
 {id:13544,entry:sourceByRef.get('KRU13544'),meanings:[{text:'drying after a bath',label:''}]}
],S.normalize(sourceByRef.get('O00783').h));
assert(dryingMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00783')&&group.sources.some(source=>source.entry.r==='KRU13544')),'the drying-after-immersion glosses must merge');

const lookMeaning=U.merge([
 {id:893,entry:sourceByRef.get('O00893'),meanings:[{text:'to look out; to hope',label:''}]},
 {id:13614,entry:sourceByRef.get('KRU13614'),meanings:[{text:'to look',label:'1'}]}
],S.normalize(sourceByRef.get('O00893').h));
assert(lookMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00893')&&group.sources.some(source=>source.entry.r==='KRU13614')&&group.text.includes('look')),'the looking segment must merge on Leviticus Rabbah 34');
assert(lookMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00893')&&!group.sources.some(source=>source.entry.r==='KRU13614')&&group.text.includes('hope')),'the separate hope segment must remain independent');

const biblicalBookMeaning=U.merge([
 {id:1426,entry:sourceByRef.get('O01426'),meanings:[{text:'Biblical book; Pentateuch',label:'1'}]},
 {id:13911,entry:sourceByRef.get('KRU13911'),meanings:[{text:'book',label:'1'}]}
],S.normalize(sourceByRef.get('O01426').h));
assert(biblicalBookMeaning.some(group=>group.sources.some(source=>source.entry.r==='O01426')&&group.sources.some(source=>source.entry.r==='KRU13911')),'the Biblical-book glosses must merge on Megillah 22a');

const redPaintingMeaning=U.merge([
 {id:1497,entry:sourceByRef.get('O01497'),meanings:[{text:'to paint',label:'2'}]},
 {id:13949,entry:sourceByRef.get('KRU13949'),meanings:[{text:'to paint red',label:'2'}]}
],S.normalize(sourceByRef.get('O01497').h));
assert(redPaintingMeaning.some(group=>group.sources.some(source=>source.entry.r==='O01497')&&group.sources.some(source=>source.entry.r==='KRU13949')),'the red-painting glosses must merge on Bekhorot IX:7');

const violetMeaning=U.merge([
 {id:1256,entry:sourceByRef.get('N01256'),meanings:[{text:'violet',label:''}]},
 {id:13004,entry:sourceByRef.get('KRU13004'),meanings:[{text:'violet colour',label:''}]}
],S.normalize(sourceByRef.get('N01256').h));
assert(violetMeaning.some(group=>group.sources.some(source=>source.entry.r==='N01256')&&group.sources.some(source=>source.entry.r==='KRU13004')),'the violet glosses must merge on Gittin 19b');

const practiceMeaning=U.merge([
 {id:251,entry:sourceByRef.get('O00251'),meanings:[{text:'study, lesson, subject; practice, usage',label:'2'}]},
 {id:13236,entry:sourceByRef.get('KRU13236'),meanings:[{text:'the general practice',label:'3'}]}
],S.normalize(sourceByRef.get('O00251').h));
assert(practiceMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00251')&&group.sources.some(source=>source.entry.r==='KRU13236')&&group.text.includes('practice')),'the practice segment must merge on Sanhedrin 6a');
assert(practiceMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00251')&&!group.sources.some(source=>source.entry.r==='KRU13236')&&group.text.includes('study')),'the separate study/lesson segment must remain independent');

const blindMeaning=U.merge([
 {id:334,entry:sourceByRef.get('O00334'),meanings:[{text:'to blind; to be blind',label:''}]},
 {id:13282,entry:sourceByRef.get('KRU13282'),meanings:[{text:'to grow blind',label:'Nif.'}]}
],S.normalize(sourceByRef.get('O00334').h));
assert(blindMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00334')&&group.sources.some(source=>source.entry.r==='KRU13282')&&group.text.includes('blind')),'the passive/inchoative blind sense must merge on Ta\'anit 21a');
assert(blindMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00334')&&!group.sources.some(source=>source.entry.r==='KRU13282')&&group.text==='to blind'),'the separate causative to-blind sense must remain independent');

const weddingFeastMeaning=U.merge([
 {id:2992,entry:sourceByRef.get('M02992'),meanings:[{text:'drinking; feast',label:''}]},
 {id:12230,entry:sourceByRef.get('KRU12230'),meanings:[{text:'wedding) feast',label:''}]}
],S.normalize(sourceByRef.get('M02992').h));
assert(weddingFeastMeaning.some(group=>group.sources.some(source=>source.entry.r==='M02992')&&group.sources.some(source=>source.entry.r==='KRU12230')&&group.text.includes('feast')),'the wedding-feast segment must merge on Lamentations Rabbah I:7');
assert(weddingFeastMeaning.some(group=>group.sources.some(source=>source.entry.r==='M02992')&&!group.sources.some(source=>source.entry.r==='KRU12230')&&group.text.includes('drinking')),'the separate drinking segment must remain independent');

const nazarethMeaning=U.merge([
 {id:403,entry:sourceByRef.get('N00403'),meanings:[{text:'Nazarene, of Nazareth',label:''}]},
 {id:12508,entry:sourceByRef.get('KRU12508'),meanings:[{text:'of Nazareth (in Galilaea)',label:'1'}]}
],S.normalize(sourceByRef.get('N00403').h));
assert(nazarethMeaning.some(group=>group.sources.some(source=>source.entry.r==='N00403')&&group.sources.some(source=>source.entry.r==='KRU12508')),'the Nazareth designation must merge on Sanhedrin 43a');

const bakerMeaning=U.merge([
 {id:536,entry:sourceByRef.get('N00536'),meanings:[{text:'baker of bread in moulds, professional baker',label:''}]},
 {id:12578,entry:sourceByRef.get('KRU12578'),meanings:[{text:'baker',label:''}]}
],S.normalize(sourceByRef.get('N00536').h));
assert(bakerMeaning.some(group=>group.sources.some(source=>source.entry.r==='N00536')&&group.sources.some(source=>source.entry.r==='KRU12578')),'the professional-baker glosses must merge on Tosefta Challah I:7');

const courseDinnerMeaning=U.merge([
 {id:1243,entry:sourceByRef.get('M01243'),meanings:[{text:'course',label:''}]},
 {id:11303,entry:sourceByRef.get('KRU11303'),meanings:[{text:'course at dinner',label:''}]}
],S.normalize(sourceByRef.get('M01243').h));
assert(courseDinnerMeaning.some(group=>group.sources.some(source=>source.entry.r==='M01243')&&group.sources.some(source=>source.entry.r==='KRU11303')),'the dinner-course glosses must merge on Tanhuma Breshit 2');

const invitedGuestMeaning=U.merge([
 {id:1858,entry:sourceByRef.get('M01858'),meanings:[{text:'reclining; invited guest',label:''}]},
 {id:11643,entry:sourceByRef.get('KRU11643'),meanings:[{text:'reclining on the dining couch; guest',label:''}]}
],S.normalize(sourceByRef.get('M01858').h));
assert(invitedGuestMeaning.some(group=>group.sources.some(source=>source.entry.r==='M01858')&&group.sources.some(source=>source.entry.r==='KRU11643')&&group.text.includes('guest')),'the invited-guest segment must merge on Genesis Rabbah 71');
assert(invitedGuestMeaning.some(group=>group.sources.some(source=>source.entry.r==='M01858')&&!group.sources.some(source=>source.entry.r==='KRU11643')&&group.text.includes('reclining')),'the separate reclining segment must remain independent');

const slapMeaning=U.merge([
 {id:1906,entry:sourceByRef.get('M01906'),meanings:[{text:'slap in the face',label:''}]},
 {id:11680,entry:sourceByRef.get('KRU11680'),meanings:[{text:'blow, slap',label:''}]}
],S.normalize(sourceByRef.get('M01906').h));
assert(slapMeaning.some(group=>group.sources.some(source=>source.entry.r==='M01906')&&group.sources.some(source=>source.entry.r==='KRU11680')),'the slap-in-the-face glosses must merge on Exodus Rabbah 15');

const fireSignalMeaning=U.merge([
 {id:2817,entry:sourceByRef.get('M02817'),meanings:[{text:'signal',label:''}]},
 {id:12135,entry:sourceByRef.get('KRU12135'),meanings:[{text:'fire signal',label:''}]}
],S.normalize(sourceByRef.get('M02817').h));
assert(fireSignalMeaning.some(group=>group.sources.some(source=>source.entry.r==='M02817')&&group.sources.some(source=>source.entry.r==='KRU12135')),'the new-moon fire-signal glosses must merge on Rosh Hashanah II:2');

const lappingMeaning=U.merge([
 {id:349,entry:sourceByRef.get('L00349'),meanings:[{text:'licking, lapping',label:''}]},
 {id:10157,entry:sourceByRef.get('KRU10157'),meanings:[{text:'lapping (of flames)',label:''}]}
],S.normalize(sourceByRef.get('L00349').h));
assert(lappingMeaning.some(group=>group.sources.some(source=>source.entry.r==='L00349')&&group.sources.some(source=>source.entry.r==='KRU10157')),'the flame-lapping glosses must merge on Yerushalmi Chagigah II:77b');

const diluteWineMeaning=U.merge([
 {id:368,entry:sourceByRef.get('M00368'),meanings:[{text:'to attenuate, dilute',label:'Af.'}]},
 {id:10733,entry:sourceByRef.get('KRU10733'),meanings:[{text:'to dilute the wine',label:'Af.'}]}
],S.normalize(sourceByRef.get('M00368').h));
assert(diluteWineMeaning.some(group=>group.sources.some(source=>source.entry.r==='M00368')&&group.sources.some(source=>source.entry.r==='KRU10733')),'the wine-diluting glosses must merge on Yalkut Isaiah 258');

const whiteMeaning=U.merge([
 {id:833,entry:sourceByRef.get('M00833'),meanings:[{text:'white, white color',label:''}]},
 {id:11029,entry:sourceByRef.get('KRU11029'),meanings:[{text:'white colour',label:''}]}
],S.normalize(sourceByRef.get('M00833').h));
assert(whiteMeaning.some(group=>group.sources.some(source=>source.entry.r==='M00833')&&group.sources.some(source=>source.entry.r==='KRU11029')),'the white-colour glosses must merge on Targum Onkelos Leviticus 13:3');

const treasureMeaning=U.merge([
 {id:1022,entry:sourceByRef.get('M01022'),meanings:[{text:'treasure in charge',label:''}]},
 {id:11147,entry:sourceByRef.get('KRU11147'),meanings:[{text:'treasure',label:''}]}
],S.normalize(sourceByRef.get('M01022').h));
assert(treasureMeaning.some(group=>group.sources.some(source=>source.entry.r==='M01022')&&group.sources.some(source=>source.entry.r==='KRU11147')),'the false-treasure glosses must merge on Sanhedrin 100b');

const bringInMeaning=U.merge([
 {id:860,entry:sourceByRef.get('K00860'),meanings:[{text:'to collect, gather; to cover, shelter, bring home',label:'1'}]},
 {id:9573,entry:sourceByRef.get('KRU09573'),meanings:[{text:'to bring in, to shelter',label:'1'}]}
],S.normalize(sourceByRef.get('K00860').h));
assert(bringInMeaning.some(group=>group.sources.some(source=>source.entry.r==='K00860')&&group.sources.some(source=>source.entry.r==='KRU09573')),'the bring-home/bring-in sense must merge on Bava Kamma VI:1');

const crestMeaning=U.merge([
 {id:1086,entry:sourceByRef.get('K01086'),meanings:[{text:'crown, crest',label:''}]},
 {id:9746,entry:sourceByRef.get('KRU09746'),meanings:[{text:'the crest of the cock',label:''}]}
],S.normalize(sourceByRef.get('K01086').h));
assert(crestMeaning.some(group=>group.sources.some(source=>source.entry.r==='K01086')&&group.sources.some(source=>source.entry.r==='KRU09746')),'the rooster crest sense must merge on Shabbat 110b');

const legionMeaning=U.merge([
 {id:127,entry:sourceByRef.get('L00127'),meanings:[{text:'Roman legion',label:''}]},
 {id:10025,entry:sourceByRef.get('KRU10025'),meanings:[{text:'legion',label:''}]}
],S.normalize(sourceByRef.get('L00127').h));
assert(legionMeaning.some(group=>group.sources.some(source=>source.entry.r==='L00127')&&group.sources.some(source=>source.entry.r==='KRU10025')),'the Roman legion/legion glosses must consolidate');

const gnatMeaning=U.merge([
 {id:41,entry:sourceByRef.get('J00041'),meanings:[{text:'gnat, a',label:''}]},
 {id:8401,entry:sourceByRef.get('KRU08401'),meanings:[{text:'a sort of gnat',label:''}]}
],S.normalize(sourceByRef.get('J00041').h));
assert(gnatMeaning.some(group=>group.sources.some(source=>source.entry.r==='J00041')&&group.sources.some(source=>source.entry.r==='KRU08401')),'the gnat definition must consolidate on Hullin 67a');

const castAboutMeaning=U.merge([
 {id:859,entry:sourceByRef.get('I00859'),meanings:[{text:'to cast about',label:'2'}]},
 {id:8324,entry:sourceByRef.get('KRU08324'),meanings:[{text:'to cast, to knock, to strike against',label:'4'}]}
],S.normalize(sourceByRef.get('I00859').h));
assert(castAboutMeaning.some(group=>group.sources.some(source=>source.entry.r==='I00859')&&group.sources.some(source=>source.entry.r==='KRU08324')),'the cast/knock phrase must consolidate on the shared Hullin III:3 passage');

const clayMeaning=U.merge([
 {id:1406,entry:sourceByRef.get('H01406'),meanings:[{text:'rough clay',label:'1'}]},
 {id:7397,entry:sourceByRef.get('KRU07397'),meanings:[{text:'clay',label:'2'}]}
],S.normalize(sourceByRef.get('H01406').h));
assert(clayMeaning.some(group=>group.sources.some(source=>source.entry.r==='H01406')&&group.sources.some(source=>source.entry.r==='KRU07397')),'the rough-clay/clay alternative must merge on Targum Leviticus 11:33');

const dateSpeciesMeaning=U.merge([
 {id:1493,entry:sourceByRef.get('H01493'),meanings:[{text:'dates',label:''}]},
 {id:7445,entry:sourceByRef.get('KRU07445'),meanings:[{text:'a species of dates',label:'1'}]}
],S.normalize(sourceByRef.get('H01493').h));
assert(dateSpeciesMeaning.some(group=>group.sources.some(source=>source.entry.r==='H01493')&&group.sources.some(source=>source.entry.r==='KRU07445')),'the date-species alternative must merge on the shared Yerushalmi citation');

const turnBackMeaning=U.merge([
 {id:5561,entry:sourceByRef.get('H00561'),meanings:[{text:'to turn',label:''}]},
 {id:6892,entry:sourceByRef.get('KRU06892'),meanings:[{text:'to turn back',label:'2'}]}
],S.normalize(sourceByRef.get('H00561').h));
assert(turnBackMeaning.some(group=>group.sources.some(source=>source.entry.r==='H00561')&&group.sources.some(source=>source.entry.r==='KRU06892')),'the turn-back alternative must merge on the shared Targum Psalms 114:3 sense');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07231','H01123','to cast in','to cast a lot; to assign')),'casting money into a treasury must remain distinct from casting lots');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08746','J00482','to take counsel','to counsel')),'the reflexive take-counsel form must remain distinct from base-form counsel');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08746','J00482','to counsel','to take counsel, to deliberate, plan.')),'the base-form counsel sense must remain distinct from reflexive take-counsel');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU08801','J00556','to set on fire','to burn; to be on fire')),'the causative set-on-fire form must remain distinct from intransitive burning');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU09509','J00789','how! how many! how much!','how many, many')),'the many/interrogative numbered senses must remain distinct');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU09880','K01324','to be proper, to be fit','to be made fit; to be pronounced fit; to be prepared; to be fitted for levitical uncleanness')),'the Qal fit sense must remain distinct from the Hifil qualification sense');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU09469','K00734','coronation','coronation tax')),'coronation must remain distinct from the coronation tax');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU09927','K01392','to be afflicted with leprosy','to be smitten, afflicted')),'the specific leprosy sense must remain distinct from general affliction');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU10800','M00471','to let sink','to decline, sink')),'causative letting-sink must remain distinct from intransitive sinking');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU10904','M00637','bald-headed','bald-headed person')),'the adjective must remain distinct from the person noun');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU11090','M00938','burn (wound)','singe, burn')),'the burn wound noun must remain distinct from the act of burning');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12112','M02786','blow with the fist','fist')),'the fist object must remain distinct from the blow');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12112','M02786','fist','a blow with the fist')),'the blow must remain distinct from the fist object');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU11379','M01366','hammer','striking with the hammer')),'the hammer instrument must remain distinct from the act of striking');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU11593','M01759','afternoon prayer','afternoon')),'the afternoon prayer must remain distinct from the time of day');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12052','M02669','haughty','a haughty man')),'the adjective must remain distinct from the person noun');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12466','N00340','to rest','to set at rest; to set down, place')),'the transitive setting-at-rest sense must remain distinct from intransitive rest');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12466','N00340','to rest','to wish rest')),'wishing rest must remain distinct from resting');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12466','N00341','to rest','to give rest, to assuage')),'the causative giving-rest sense must remain distinct from intransitive rest');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12574','N00534','to go down','to put down')),'transitive putting down must remain distinct from intransitive going down');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12574','N00534','to go down','to put down, rest; to let come down')),'letting down must remain distinct from going down');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12604','N00572','to move','to cause to move')),'causing movement must remain distinct from moving');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12805','N00917','to take','to cause to take')),'causative take must remain distinct from base take');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU12967','N01191','to hold','to cause to hold, to give, hand')),'causative hold must remain distinct from base hold');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13282','O00335','to grow blind','to blind')),'causative blinding must remain distinct from growing blind');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13714','O01078','to get blind','to blind')),'causative blinding must remain distinct from inchoative blindness');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13498','O00698','red, reddish','red meat')),'the color red must remain distinct from red meat');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14003','O01598','putrid substance','putrid')),'putrid substance must remain distinct from the adjective putrid');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13028','N01300','to cause to forget','to forget')),'causative forgetting must remain distinct from forgetting');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13028','N01301','to cause to forget','to forget')),'causative forgetting must remain distinct from forgetting in the alternate form');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13065','N01356','to cause to blow','to blow')),'causative blowing must remain distinct from blowing');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14050','O01705','to stop speaking','to stop up, close, shut')),'stopping speech must remain distinct from stopping up an object');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14118','P00089','to circle','to draw a circle')),'circling must remain distinct from drawing a circle');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14686','P01052','to keep engaged','to work at, be engaged in')),'causative keeping-engaged must remain distinct from working at');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14662','P00972','to fast','to cause privation; to cause to fast')),'causing a fast must remain distinct from fasting');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14634','P00903','to be made dim','to be dim')),'causative dimming must remain distinct from being dim');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14634','P00904','to be made dim','to be dim')),'causative dimming must remain distinct in the alternate entry');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU14842','P01338','to denude oneself','to strip, denude')),'reflexive denuding must remain distinct from transitive stripping');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15002','Q00076','deterioration','indemnity for deterioration')),'deterioration must remain distinct from indemnity for deterioration');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15169','Q00380','purple purple cloak','purple')),'a purple cloak must remain distinct from the color purple');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15533','Q00991','to work','to make work, to subject, rule')),'causative making-work must remain distinct from working');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15769','Q01943','to uncover oneself','to uncover')),'reflexive uncovering must remain distinct from transitive uncovering');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15958','Q01754','to fly','to cause to fly; to chase')),'causing flight must remain distinct from flying');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16009','Q01836','wonderful','wonderful deed, wonder.')),'the adjective wonderful must remain distinct from a wonderful deed');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16054','Q01915','Persian','Persian mile.')),'Persian identity must remain distinct from a Persian mile');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16113','Q02021','to separate oneself','to separate')),'reflexive separating must remain distinct from transitive separating');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16113','Q02021','to separate oneself','to separate, keep off')),'reflexive separating must remain distinct from keeping off');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16113','Q02021','to separate oneself','to separate; to set aside, dedicate')),'reflexive separating must remain distinct from setting aside');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16515','R00565','to grow','to cause to grow, produce')),'causing growth must remain distinct from growing');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16626','R00808','to distress','to cause distress')),'causing distress must remain distinct from distressing');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16615','R00787','to have a human need','to need, want')),'the euphemistic human need must remain distinct from general need');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16832','S00375','to stand','to cause to stand')),'causing to stand must remain distinct from standing');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU17319','S01318','to consume oneself','to consume, burn; to roast, parch')),'reflexive consuming must remain distinct from consuming');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU17591','S01764','to cause to leap','to leap')),'causing a leap must remain distinct from leaping');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16731','S00174','the content of a pot, dish','pot.')),'the contents of a pot must remain distinct from the pot itself');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU17802','S02199','to cause to congeal','to become solid, congeal, contract')),'causing congealment must remain distinct from congealing');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU18011','T00306','young','youth, young man')),'the adjective young must remain distinct from the young-man noun');
for(const [kr,jr,kg,jg] of [
 ['KRU17767','S02125','to bite, to trim','to nibble, bite off'],
 ['KRU17864','T00015','attack of pollution, menstruation','feeling, affection, attack'],
 ['KRU17967','T00217','to move (from place to place)','to move, swing; to balance'],
 ['KRU18039','T00357','grumbling woman','grumbling, discontented'],
 ['KRU17690','S01959','an insect','biting insect.'],
 ['KRU17719','S02025','pollution','nocturnal pollution'],
 ['KRU16725','S00159','morning','early morning'],
 ['KRU16725','S00159','the first time','first, in front'],
 ['KRU16728','S00168','to cut out','to cut through'],
 ['KRU16728','S00168','to cut out','to cut through; to penetrate'],
 ['KRU16882','S00450','wife','dear wife'],
 ['KRU17088','S00833','commander','commander of a century'],
 ['KRU17367','S01332','asylum','receiving, offering an asylum'],
 ['KRU16383','R00317','shining','becoming shining'],
 ['KRU16515','R00567','morbid growth','growth, sprout, plant'],
 ['KRU16527','R00585','to press','to press against, hide behind'],
 ['KRU15889','Q01613','sheep','flock of sheep'],
 ['KRU15917','Q01672','first class','first'],
 ['KRU15955','Q01747','barley beer','beer'],
 ['KRU16068','Q01943','to pay','to pay a debt'],
 ['KRU16068','Q01943','to uncover oneself','to uncover'],
 ['KRU14103','P00071','the Hebrew language','Hebrew'],
 ['KRU14196','P00079','to draw a circle','to draw'],
 ['KRU14289','P00380','old wine','old'],
 ['KRU14945','P01515','bar, ball','glass ball, crystal, reflector, lantern'],
 ['KRU15005','Q00079','to cry','to entreat, cry for help'],
 ['KRU15194','Q00419','bread','a piece of bread'],
 ['KRU15426','Q00796','spinner\'s coil','coil'],
 ['KRU15739','Q01339','to distribute with the shovel','to distribute, spread'],
 ['KRU14085','P00046','basket','a large basket'],
 ['KRU14246','P00279','standing','standing at meetings, attendance while standing'],
 ['KRU14289','P00380','old wine','old'],
 ['KRU14444','P00629','dough','started dough'],
 ['KRU14593','P00867','jet of urine','continuous flow, jet'],
 ['KRU14772','P01188','undoing of a prohibition','uprooting, undoing'],
 ['KRU12710','N00746','song of glory','glory; use of the stem'],
 ['KRU12841','N00985','ditch','a wedge-like ditch'],
 ['KRU13013','N01284','to pass (a knife)','to move, remove, pass'],
 ['KRU13319','O00403','teacher','school teacher, primary teacher'],
 ['KRU13421','O00567','sign, ensign, banner','sign in the heavens, constellation; v.'],
 ['KRU13539','O00771','company','travelling company, escort'],
 ['KRU13680','O01015','a weight and a coin','a weight'],
 ['KRU13729','O01097','to lean against','to lean, to rely'],
 ['KRU13841','O01294','to visit','to visit upon'],
 ['KRU12818','N00926','to test','to put up a sign; to ask for a test'],
 ['KRU13281','O00330','a fish','a small fish'],
 ['KRU12299','M03110','contempt','subject for self-elevation, object of contempt'],
 ['KRU11421','M01463','a full month, of thirty days','full.'],
 ['KRU12042','M02645','garment','a garment made of'],
 ['KRU10029','L00133','a small vessel','bottle, a vessel'],
 ['KRU10109','L00271','branch of the palm-tree','palm-branch, palm-tree'],
 ['KRU10378','L00627','pap of figs','pap'],
 ['KRU10950','M00713','to mix','to mix drugs'],
 ['KRU11047','M00857','to protest','to protest against'],
 ['KRU11116','M00982','burden, load','burden of prophecy'],
 ['KRU09646','K00981','branch','top branch'],
 ['KRU09914','K01372','stain','dark-red stain'],
 ['KRU09825','K01224','rectum','large intestines, great-gut and rectum'],
 ['KRU08326','I00860','to knock','to throw, strike, knock down'],
 ['KRU08840','J00609','a species of fish','fish'],
 ['KRU08937','J00751','cord','strong cord'],
 ['KRU08993','K00081','to press, to squeeze','to press the face'],
 ['KRU08993','K00081','to press, to squeeze','to press down, make even, grade'],
 ['KRU08318','I00849','weaver','weaver of metallic thread, artistic weaver'],
 ['KRU04857','D00220','course','ordinary course, habit'],
 ['KRU07644','H01864','to press together','to press, tie, surround'],
 ['KRU06892','H00561','to turn back','to turn around, twist'],
 ['KRU07429','H01472','a kind of peas','of peas.'],
 ['KRU07497','H01583','eruption','dry eruption'],
 ['KRU07668','H01896','to be cut','to be cut off, severed; to be cut into'],
 ['KRU04383','C01035','entirely','holocaust, entirely burnt'],
 ['KRU05283','D00793','male offspring','male, man'],
 ['KRU05283','D00793','male','the male of the flock, ram'],
 ['KRU05607','E00048','the kindling of fire','heating, fire'],
 ['KRU06546','G00652','to be dependent','to be made dependent on, to obligate one’s self, to be obliged to regard']
]) assert(U.deferredSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'ambiguous candidate must remain deferred: '+kr+'/'+jr);
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU03339','B01267','bending the knee','knee, young shoot.')),'the young-shoot sense must remain rejected against bending the knee');
const demonBand=U.merge([
 {id:19845,entry:sourceByRef.get('V00552'),meanings:[{text:'band of oppressors, band of demons',label:'',section:''}]},
 {id:5452,entry:sourceByRef.get('KRU19845'),meanings:[{text:'band',label:''}]}
],S.normalize(sourceByRef.get('V00552').h));
assert(demonBand.some(group=>group.sources.some(source=>source.entry.r==='V00552')&&group.sources.some(source=>source.entry.r==='KRU19845')),'the exact band of demons reading from Berakhot 51a must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU05472','D01079','to carry','to carry away')),'the shared transitive carry sense must have a source-scoped mapping');
const carrySense=U.merge([
 {id:5472,entry:sourceByRef.get('KRU05472'),meanings:[{text:'to carry',label:'1'},{text:'to winnow, to scatter',label:'2'}]},
 {id:1079,entry:sourceByRef.get('D01079'),meanings:[{text:'to carry away, to lift, bear, sustain',label:'',section:''}]}
],S.normalize(sourceByRef.get('D01079').h));
const carryGroup=carrySense.find(group=>group.sources.some(source=>source.entry.r==='D01079'));
assert(carryGroup&&carryGroup.sources.some(source=>source.entry.r==='KRU05472'&&source.meaning.label==='1'),'Jastrow carry away must pair specifically with Krupnik sense 1');
assert(!carryGroup.sources.some(source=>source.entry.r==='KRU05472'&&source.meaning.label==='2'),'the carry mapping must not absorb the separate winnow/scatter sense');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU05087','D00542','lodger','lodger')),'the first Krupnik lodger form must map to the Jastrow lodger sense');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU05113','D00542','lodger','inhabitant, lodger, tenant')),'the alternate lodger spelling must stay deferred pending source-form verification');
const lodgerMeaning=U.merge([
 {id:5087,entry:sourceByRef.get('KRU05087'),meanings:[{text:'lodger',label:''}]},
 {id:5113,entry:sourceByRef.get('KRU05113'),meanings:[{text:'lodger',label:''}]},
 {id:542,entry:sourceByRef.get('D00542'),meanings:[{text:'inhabitant, lodger, tenant',label:'',section:''}]}
],S.normalize(sourceByRef.get('D00542').h));
assert.equal(lodgerMeaning.length,2,'the exact-form lodger match may consolidate, but the unverified spelling variant remains separate');
const exactLodger=lodgerMeaning.find(group=>group.sources.some(source=>source.entry.r==='KRU05087'));
const variantLodger=lodgerMeaning.find(group=>group.sources.some(source=>source.entry.r==='KRU05113'));
assert(exactLodger&&exactLodger.sources.some(source=>source.entry.r==='D00542'),'Jastrow and the exact-form Krupnik lodger entry must consolidate');
assert(variantLodger&&!variantLodger.sources.some(source=>source.entry.r==='D00542'),'the unverified alternate spelling must remain a separate result');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU01486','A02261','violent','a violent man')),'the Sanhedrin 45a violent-person sense must be source-scoped');
const violentPerson=U.merge([
 {id:1486,entry:sourceByRef.get('KRU01486'),meanings:[{text:'violent',label:''}]},
 {id:2261,entry:sourceByRef.get('A02261'),meanings:[{text:'one who acts violently, a violent man',label:'',section:''}]}
],S.normalize(sourceByRef.get('A02261').h));
assert(violentPerson.some(group=>group.sources.some(source=>source.entry.r==='A02261')&&group.sources.some(source=>source.entry.r==='KRU01486')),'the shared Sanhedrin 45a violent-person sense must consolidate');


assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU06087','E00881','permission, appointment','appointment to office, authority, royal patent')),'the shared royal appointment/permission gloss must be source-scoped');
const royalPermission=U.merge([
 {id:6087,entry:sourceByRef.get('KRU06087'),meanings:[{text:'permission, appointment',label:''}]},
 {id:881,entry:sourceByRef.get('E00881'),meanings:[{text:'appointment to office, authority, royal patent',label:'',section:''}]}
],S.normalize(sourceByRef.get('E00881').h));
assert(royalPermission.some(group=>group.sources.some(source=>source.entry.r==='E00881')&&group.sources.some(source=>source.entry.r==='KRU06087')),'the Berakhot 58a royal appointment and permission definitions must consolidate');

for(const [kg,jg] of [
 ['to inquire, to ask','to search, inquire, ask, examine'],
 ['to pray, to ask for mercy','to ask, pray'],
 ['to desire, to require, to want','to ask, want, desire; to require']
]) assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU03083','B01037',kg,jg)),'the numbered בעי sense pair must be source-scoped: '+jg);
const inquirySenses=U.merge([
 {id:3083,entry:sourceByRef.get('KRU03083'),meanings:[
  {text:'to inquire, to ask',label:'1'},
  {text:'to pray, to ask for mercy',label:'2'},
  {text:'to desire, to require, to want',label:'3'}
 ]},
 {id:1037,entry:sourceByRef.get('B01037'),meanings:[
  {text:'to search, inquire, ask, examine',label:'1'},
  {text:'to ask, pray',label:'2'},
  {text:'to ask, want, desire; to require',label:'3'}
 ]}
],S.normalize(sourceByRef.get('B01037').h));
for(const [kl,jl] of [['1','1'],['2','2'],['3','3']]){
 const group=inquirySenses.find(g=>g.sources.some(source=>source.entry.r==='KRU03083'&&source.meaning.label===kl));
 assert(group&&group.sources.some(source=>source.entry.r==='B01037'&&source.meaning.label===jl),'the three numbered inquiry senses must pair one-to-one: '+kl+'/'+jl);
 for(const other of ['1','2','3'].filter(x=>x!==jl))assert(!group.sources.some(source=>source.entry.r==='B01037'&&source.meaning.label===other),'the inquiry senses must not cross-merge: '+kl+'/'+other);
}
assert(U.reviewedSourceGlossPairs.has(decisionKey('KRU07217','H01099','to pass by','to pass by, be gone')),'the base-form pass-by sense must be source-scoped');
const basePassBy=U.merge([
 {id:7217,entry:sourceByRef.get('KRU07217'),meanings:[{text:'to pass by',label:''}]},
 {id:1099,entry:sourceByRef.get('H01099'),meanings:[{text:'to pass by, be gone',label:'',section:''}]}
],S.normalize(sourceByRef.get('H01099').h));
assert(basePassBy.some(group=>group.sources.some(source=>source.entry.r==='H01099')&&group.sources.some(source=>source.entry.r==='KRU07217')),'the shared base-form pass-by sense must consolidate');


assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU06436','G00455','to be worthy','to be found worthy of')),'the worthy sense must map to Krupnik Qal sense 1');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU06436','G00455','to be entitled, to take possession','to take possession')),'the possession sense must map to Krupnik Qal sense 2');
const zechaMeanings=U.merge([
 {id:6436,entry:sourceByRef.get('KRU06436'),meanings:[
  {text:'to be worthy',label:'1'},
  {text:'to be entitled, to take possession',label:'2'}
 ]},
 {id:455,entry:sourceByRef.get('G00455'),meanings:[
  {text:'to be found worthy of, to be privileged, to succeed',label:'2',section:'—2)'},
  {text:'to take possession, have authority; to own; to gain, obtain a privilege',label:'3',section:'—3)'}
 ]}
],S.normalize(sourceByRef.get('G00455').h));
const worthyGroup=zechaMeanings.find(group=>group.sources.some(source=>source.entry.r==='KRU06436'&&source.meaning.label==='1'));
const possessionGroup=zechaMeanings.find(group=>group.sources.some(source=>source.entry.r==='KRU06436'&&source.meaning.label==='2'));
assert(worthyGroup&&worthyGroup.sources.some(source=>source.entry.r==='G00455'&&source.meaning.label==='2'),'Jastrow Qal sense 2 must map to Krupnik Qal sense 1');
assert(!worthyGroup.sources.some(source=>source.entry.r==='G00455'&&source.meaning.label==='3'),'the worthy mapping must not absorb Jastrow possession sense 3');
assert(possessionGroup&&possessionGroup.sources.some(source=>source.entry.r==='G00455'&&source.meaning.label==='3'),'Jastrow Qal sense 3 must map to Krupnik Qal sense 2');
assert(!possessionGroup.sources.some(source=>source.entry.r==='G00455'&&source.meaning.label==='2'),'the possession mapping must not absorb Jastrow worthy sense 2');


assert(U.deferredSourceGlossPairs.has(decisionKey('KRU05647','E00117','untrained man, commoner, ignorant','private man')),'the private-man phrase must not also be assigned to Krupnik sense 2');


assert(U.deferredSourceGlossPairs.has(decisionKey('KRU04973','D00389','to tread','to tread, trample, thresh')),'the combined tread/thresh gloss must stay deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU04973','D00389','to thresh','to tread, trample, thresh')),'the combined tread/thresh gloss must not bridge numbered meanings');




assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU06997','H00736','necessaries of life','life, support; health')),'a compound חיי נפש expression must not be equated with the general headword life');
assertNoCrossSourceMerge('KRU06997','H00736','necessaries of life','life, support; health','חיים','the compound necessaries-of-life phrase must remain distinct from the general life sense');

for(const [kr,jr,kg,jg] of [
 ['KRU02359','B00227','bright','bright spot'],
 ['KRU10778','M00434','Persian festivals','a Persian'],
 ['KRU04257','C00871','the wheel of) fortune','wheel'],
 ['KRU06229','G00040','purchase','purchase money'],
 ['KRU09417','K00677','a mad dog','dog'],
 ['KRU08552','J00234','weight, heaviness','feeling of heaviness;'],
 ['KRU08692','J00409','to cause to swear','to swear'],
 ['KRU08692','J00409','to swear','to cause to swear'],
 ['KRU11076','M00913','product of the mine','mine'],
 ['KRU11076','M00913','mine','product of the mine'],
 ['KRU09280','K00005','to ache, to pain','to cause pain, wound, grieve'],
 ['KRU09019','K00103','to be proved false','to be false'],
 ['KRU09621','K00950','to give to chew','to cut, chew'],
 ['KRU12604','N00572','to move','to cause to move, to pass'],
 ['KRU13084','N01394','to fall off, to drop','to crumble, fall in'],
 ['KRU08594','J00294','to be warm, hot','to be in hot passion'],
 ['KRU04257','C00872','wheel','the wheel of) fortune'],
 ['KRU04361','C00995','the shape of a Gamma','Gamma, the third letter of the Greek alphabet'],
 ['KRU04383','C01035','entirely burnt','entirely'],
 ['KRU05283','D00793','the male of the flock, ram','male offspring'],
 ['KRU05607','E00048','fire','the kindling of fire'],
 ['KRU06229','G00040','purchase','object of purchase, goods'],
 ['KRU06639','H00106','ankle','loop of ribands on the shoe, ankle loop'],
 ['KRU06922','H00616','to sin','to cause to sin'],
 ['KRU07105','H00919','scholar','one pretending to be a scholar'],
 ['KRU07217','H01099','to pass by','to pass repeatedly, promenade'],
 ['KRU07820','I00190','to fly','to cause to fly'],
 ['KRU08207','I00692','leprosy','white spot, indication of leprosy'],
 ['KRU08228','I00721','troublesome','a troublesome person, bore'],
 ['KRU06639','H00106','saddle','a band with which the saddle or housing of an animal is fastened around its belly;']
]) assert(U.rejectedSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'known distinct meanings must remain rejected: '+kr+'/'+jr);
for(const [kr,jr,kg,jg] of [
 ['KRU09583','K00873','lap of the lungs','border, lap'],
 ['KRU11129','M00995','to reach, to arrive','to cause to reach; to fetch, bring, offer'],
 ['KRU11476','M01571','to take counsel','to counsel, persuade'],
 ['KRU12062','M02683','bitter','bitterness, bitter disposition, grief'],
 ['KRU13714','O01078','to get blind','to blind, make blind'],
 ['KRU14945','P01516','bar, ball','crystal, glass ball'],
 ['KRU16832','S00375','to stand, to exist','to cause to stand'],
 ['KRU17591','S01764','to cause to leap','to leap'],
 ['KRU17802','S02199','to congeal','to cause to congeal'],
 ['KRU18104','T00536','to cause to trust','to trust'],
 ['KRU18104','T00536','to trust','to cause to trust'],
 ['KRU18552','U00221','to reel','to cause to reel'],
 ['KRU18559','U00233','to run','to make run, to send'],
 ['KRU18580','U00267','to cast, to throw','to cast the spindle, to spin'],
 ['KRU18580','U00373','to cause to swim, to teach swimming','to roam, fly, swim, row'],
 ['KRU18580','U00372','to cause to swim, to teach swimming','to roam, fly, float, swim'],
 ['KRU18580','U00372','to swim','to cause to swim'],
 ['KRU19057','U01145','lying (down)','lying with, carnal connection'],
 ['KRU19122','U01293','to err','to cause to err, let go astray'],
 ['KRU19122','U01293','to cause to err','to let one\'s self go, err, forget'],
 ['KRU19244','U01512','to hear','to cause to hear, cause to be heard, announce, proclaim'],
 ['KRU19244','U01512','to understand','to give to understand; to teach, prove']
]) assert(U.rejectedSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'newly reviewed grammatical/referent mismatch must remain rejected: '+kr+'/'+jr);

for(const [kr,jr,kg,jg] of [
 ['KRU15955','Q01747','barley beer','the second run of barley beer'],
 ['KRU05448','D01002','twenty','twenty beams'],
 ['KRU09493','K00279','papaver','Papaver Spinosum'],
 ['KRU09231','K00420','dry date','date'],
 ['KRU09061','K00156','to dim','to make dim'],
 ['KRU05685','E00196','camel','young camel,'],
 ['KRU11429','M01482','square frame; square','press, frame, mould'],
 ['KRU13282','O00334','to grow blind','to blind; to be blind'],
 ['KRU12994','N01234','to knock against','to strike, knock, push down'],
 ['KRU13079','N01382','to give','to give answer, teach'],
 ['KRU05337','D00864','a frameless door','door, lid'],
 ['KRU05677','E00183','a species of thorn','desolation, waste; desert plants, thorn'],
 ['KRU04632','C01373','to grind into grits','grind'],
 ['KRU03025','B00991','sour, fermenting','fermenting wine, wine turned into vinegar'],
 ['KRU04983','D00406','to push','to push away, thrust'],
 ['KRU05897','E00566','rule, tradional law','law'],
 ['KRU05938','E00642','change of religion, apostasy','change'],
 ['KRU07570','H01717','oppressor','confiscator, official oppressor'],
 ['KRU03083','B01037','to inquire, to ask','to ask, pray'],
 ['KRU03083','B01037','to inquire, to ask','to ask, want, desire; to require'],
 ['KRU03083','B01037','to pray, to ask for mercy','to search, inquire, ask, examine'],
 ['KRU03083','B01037','to pray, to ask for mercy','to ask, want, desire; to require']
]) assert(U.deferredSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'uncertain semantic overlaps must remain deferred: '+kr+'/'+jr);
for(const [kr,jr,kg,jg] of [
 ['KRU09880','K01324','to be fit','to be made fit; to be pronounced fit; to be prepared; to be fitted for levitical uncleanness'],
 ['KRU10096','L00247','to join','to join, be connected'],
 ['KRU10096','L00247','to join','to join the company of, to associate'],
 ['KRU10096','L00248','to join','to join, cling to'],
 ['KRU10096','L00248','to join','to join a caravan, travel with'],
 ['KRU11267','M01196','fine wool','lock of wool, wool, down'],
 ['KRU11886','M02308','to wring out','to squeeze, wring, esp. to wring out the blood of the bird sacrifice'],
 ['KRU11886','M02308','to wring out','to pour out to the last drop, to drain'],
 ['KRU13680','O01015','a weight and a coin','Sela, a weight'],
 ['KRU14906','P00363','the hollow of the knee','knee'],
 ['KRU14593','P00839','to change off, to take turns','to turn, change'],
 ['KRU14977','Q00029','bran','coarse bran'],
 ['KRU15540','Q01010','street','wide street, highway; open place'],
 ['KRU17907','T00098','square (block)','square'],
 ['KRU18039','T00357','grumbling woman','grumbling, discontent'],
 ['KRU17629','S01836','to be cut','to be cut off, excluded'],
 ['KRU17819','S02235','to be hard','to be found hard, distasteful'],
 ['KRU18471','U00081','a useless oath','oath'],
 ['KRU18601','U00299','to pause during the slaughtering','to stand still, pause; to dwell, tarry'],
 ['KRU18663','U00395','worth','worth its money, cheap'],
 ['KRU19021','U01068','Temple service','service'],
 ['KRU19271','U01585','to study; to teach','to study the Mishnah'],
 ['KRU19298','U01631','hypotecary obligation','pledge, obligation'],
 ['KRU19325','U01677','to smooth','to make smooth, flatter'],
 ['KRU19243','U01505','fat, fatty substance','fatty, oily substance']
]) assert(U.deferredSourceGlossPairs.has(decisionKey(kr,jr,kg,jg)),'newly reviewed narrow or unresolved overlap must remain deferred: '+kr+'/'+jr);

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU00763','A01207','sinning','one in the habit of sinning')),'the same Ithpeel sinner phrase must have a source-scoped gloss mapping');
const sinnerMeaning=U.merge([
 {id:7851,entry:sourceByRef.get('A01207'),meanings:[{text:'one in the habit of sinning',label:''}]},
 {id:7852,entry:sourceByRef.get('KRU00763'),meanings:[{text:'sinning',label:''}]}
],S.normalize(sourceByRef.get('A01207').h));
assert(sinnerMeaning.some(group=>group.sources.some(source=>source.entry.r==='A01207')&&group.sources.some(source=>source.entry.r==='KRU00763')),'the shared Y. Taanit foul-mouthed/sinner phrase must consolidate');

assert(U.deferredSourceGlossPairs.has(decisionKey('KRU05897','E00566','rule, tradional law','traditional law, tradition, custom.')),'do not collapse two numbered Jastrow halacha senses into one Krupnik sense without further evidence');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU05981','E00709','mourning, lamentation, funeral address','funeral ceremonies, manifestations of mourning, funeral address, eulogy')),'the broader funeral/mourning gloss lists must remain deferred after the exact funeral-address alternative is handled');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU07803','I00167','loaf of bread','loaf')),'the matching loaf alternative must be source-scoped');
const loafMeaning=U.merge([
 {id:7853,entry:sourceByRef.get('I00167'),meanings:[{text:'cake, loaf',label:''}]},
 {id:7854,entry:sourceByRef.get('KRU07803'),meanings:[{text:'loaf of bread',label:''}]}
],S.normalize(sourceByRef.get('I00167').h));
assert(loafMeaning.some(group=>group.sources.some(source=>source.entry.r==='I00167')&&group.sources.some(source=>source.entry.r==='KRU07803')),'the shared Targum bread-loaf sense must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU05399','D00656','document','official document')),'the Kiddushin 70a official-document sense must be source-scoped');
const officialDocument=U.merge([
 {id:7855,entry:sourceByRef.get('D00656'),meanings:[{text:'official document, letter',label:'',section:'—2)'}]},
 {id:7856,entry:sourceByRef.get('KRU05399'),meanings:[{text:'document',label:''}]}
],S.normalize(sourceByRef.get('D00656').h));
assert(officialDocument.some(group=>group.sources.some(source=>source.entry.r==='D00656')&&group.sources.some(source=>source.entry.r==='KRU05399')),'the shared Kiddushin 70a official-document sense must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08324','I00859','to cast','to cast with force')),'the matching cast-with-force alternative must be source-scoped');
const castAgainstWall=U.merge([
 {id:7857,entry:sourceByRef.get('I00859'),meanings:[{text:'to cast with force, knock, strike against; to throw away, reject, eject',label:'',section:'—2)'}]},
 {id:7858,entry:sourceByRef.get('KRU08324'),meanings:[{text:'to cast, to knock, to strike against',label:'4'}]}
],S.normalize(sourceByRef.get('I00859').h));
assert(castAgainstWall.some(group=>group.sources.some(source=>source.entry.r==='I00859')&&group.sources.some(source=>source.entry.r==='KRU08324')),'the shared Ḥullin III:3 cast-against-the-wall sense must consolidate');
assert(castAgainstWall.some(group=>group.sources.some(source=>source.entry.r==='I00859')&&!group.sources.some(source=>source.entry.r==='KRU08324')),'Jastrow’s separate throw-away/reject/eject sense must remain separate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU08415','J00058','husband’s brother','husband’s brother')),'the matching levirate-brother definition must be source-scoped');
const yavamMeaning=U.merge([
 {id:7861,entry:sourceByRef.get('J00058'),meanings:[{text:'husband’s brother, brother-in-law',label:''}]},
 {id:7862,entry:sourceByRef.get('KRU08415'),meanings:[{text:'husband’s brother, who in the case of his brother dying without issue marries his wife',label:''}]}
],S.normalize(sourceByRef.get('J00058').h));
assert(yavamMeaning.some(group=>group.sources.some(source=>source.entry.r==='J00058')&&group.sources.some(source=>source.entry.r==='KRU08415')),'the shared levirate-brother meaning must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU18930','U00900','belonging to','related belonging to')),'the shared belonging/connection sense must be source-scoped');
const belongingMeaning=U.merge([
 {id:7863,entry:sourceByRef.get('U00900'),meanings:[{text:'connected, attached, related belonging to',label:''}]},
 {id:7864,entry:sourceByRef.get('KRU18930'),meanings:[{text:'belonging to',label:''}]}
],S.normalize(sourceByRef.get('U00900').h));
assert(belongingMeaning.some(group=>group.sources.some(source=>source.entry.r==='U00900')&&group.sources.some(source=>source.entry.r==='KRU18930')),'the shared Bava Kamma/Bava Metzia belonging sense must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU18757','U00568','a species of locusts','locusts')),'the shared locust-species identification must be source-scoped');
const longHeadedLocustMeaning=U.merge([
 {id:7865,entry:sourceByRef.get('U00568'),meanings:[{text:'locusts',label:''}]},
 {id:7866,entry:sourceByRef.get('KRU18757'),meanings:[{text:'a species of locusts',label:''}]}
],S.normalize(sourceByRef.get('U00568').h));
assert(longHeadedLocustMeaning.some(group=>group.sources.some(source=>source.entry.r==='U00568')&&group.sources.some(source=>source.entry.r==='KRU18757')),'the shared Avodah Zarah locust-species meaning must consolidate');

assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU13430','O00584','retailer in the market','retailer')),'the shared small-retailer sense must be source-scoped');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13430','O00584','retailer in the market, huckster','market-stand, provision market')),'the market-place sense must not merge with the market-retailer sense');
const marketRetailerMeaning=U.merge([
 {id:7867,entry:sourceByRef.get('O00584'),meanings:[{text:'small dealer, retailer',label:'',section:'1)'}]},
 {id:7868,entry:sourceByRef.get('KRU13430'),meanings:[{text:'retailer in the market, huckster',label:'1'}]}
],S.normalize(sourceByRef.get('O00584').h));
assert(marketRetailerMeaning.some(group=>group.sources.some(source=>source.entry.r==='O00584')&&group.sources.some(source=>source.entry.r==='KRU13430')),'the shared Yerushalmi Shabbat market-retailer meaning must consolidate');

 
// Phase 1 superficial consolidation: exact source-pair mappings whose original
// reader phrases, headwords, and source contexts were checked against inventory.
const verifyPhaseOneAlternative=(kr,jr,kg,jg)=>{
 assert(U.reviewedSourceAlternativePairs.has(decisionKey(kr,jr,kg,jg)),'Phase 1 source-scoped mapping must be registered: '+kr+'/'+jr);
 const j=sourceByRef.get(jr),k=sourceByRef.get(kr);
 assert(j&&k,'both original source records must exist: '+kr+'/'+jr);
 const mergedPhaseOne=U.merge([
  {id:9901,entry:j,meanings:[{text:jg,label:''}]},
  {id:9902,entry:k,meanings:[{text:kg,label:''}]}
 ],S.normalize(j.h));
 assert.equal(mergedPhaseOne.length,1,'the reviewed source phrases should display as one result: '+kr+'/'+jr);
 assert(mergedPhaseOne[0].sources.some(source=>source.entry.r===jr)&&mergedPhaseOne[0].sources.some(source=>source.entry.r===kr),
  'both original source records must remain attached: '+kr+'/'+jr);
 return mergedPhaseOne[0];
};
// Jastrow's italics split these complete glosses, while the cited source and
// Krupnik wording identify the same specific occupations.
const wardrobeGloss=verifyPhaseOneAlternative('KRU03048','B01017','the keeper of the royal wardrobe','the keeper of the');
assert.match(wardrobeGloss.text,/keeper of the royal wardrobe/i,'the full wardrobe occupation should display');
const bakersGloss=verifyPhaseOneAlternative('KRU13687','O01030','bakers of wheat flour','bakers');
assert.match(bakersGloss.text,/bakers of wheat flour/i,'the complete baker occupation should display');

const headTurningGloss=verifyPhaseOneAlternative('KRU15200','Q00429',"to turn one's head",'to turn, twist');
assert.match(headTurningGloss.text,/turn one's head/i,'the source context should restore the object of the head-turning verb');

const oliveTrimmingGloss=verifyPhaseOneAlternative('KRU02671','B00692','trimming the (olive) tree','trimming the');
assert.match(oliveTrimmingGloss.text,/trimming the \(olive\) tree/i,'the parenthetical olive-tree object should be preserved');
const zetaGloss=verifyPhaseOneAlternative('KRU06371','G00328','the Greek letter Zeta','Zeta');
assert.match(zetaGloss.text,/Greek letter Zeta/i,'the full Greek-letter definition should display');
const anonymousPsalmGloss=verifyPhaseOneAlternative('KRU08931','J00744','an anonymous or titleless psalm','anonymous');
assert.match(anonymousPsalmGloss.text,/anonymous or titleless psalm/i,'the full anonymous-psalm sense should display without absorbing the orphan sense');

const travelGloss=verifyPhaseOneAlternative('KRU12825','N00944','marching das Fortziehen','moving, marching');
assert.match(travelGloss.text,/moving, marching|marching das Fortziehen/i,'the travel/marching gloss should consolidate');
const ctesiphonGloss=verifyPhaseOneAlternative('KRU17047','S00760','Ctesiphon on the bank of Tigris','Ctesiphon');
assert.match(ctesiphonGloss.text,/Ctesiphon/i,'the same Ctesiphon place-name should consolidate');
const dimmingGloss=verifyPhaseOneAlternative('KRU14633','A02037','to become dim','to grow dim');
assert.match(dimmingGloss.text,/to (?:grow|become) dim/i,'the coals-dimming verb should consolidate');
const partitionGloss=verifyPhaseOneAlternative('KRU14380','P00539','separation. deed of partiton','separation, deed of partition');
assert.equal(partitionGloss.text,'separation, deed of partition','correct the obvious partition typo in the unified display');

const dimmingSenseGloss=verifyPhaseOneAlternative('KRU08173','I00642','to grow dim','to grow faint, to die out, be extinguished');
assert.match(dimmingSenseGloss.text,/grow dim|grow faint/i,'the intransitive lamp-dimming sense should consolidate');
const mamzerGloss=verifyPhaseOneAlternative('KRU11537','M01662','descendant of a bastard','descendant of a mamzer, belonging to the mamzer class');
assert.match(mamzerGloss.text,/descendant of (?:a )?(?:mamzer|bastard)/i,'the mamzer/bastard descendant glosses should consolidate');
const metaphorGloss=verifyPhaseOneAlternative('KRU12279','M03073','to speak metaphorically','to speak mataphorically, recite a mashal');
assert.match(metaphorGloss.text,/to speak metaphorically/i,'the metaphorical-speaking gloss should display with corrected spelling');

const greyColourGloss=verifyPhaseOneAlternative('KRU13403','O00538','grey colour','grey color');
assert.match(greyColourGloss.text,/grey colo[u]?r/i,'the grey-colour sense should consolidate without absorbing the separate grey-hair sense');
const hypothecaryGloss=verifyPhaseOneAlternative('KRU19298','U01630','hypotecary obligation','hypothecary obligation');
assert.equal(hypothecaryGloss.text,'hypothecary obligation','correct the source typo in the hypothecary-obligation display');
const tefillinCompartmentGloss=verifyPhaseOneAlternative('KRU17616','S01816','a compartment of the phylacteries','a compartment of the T’fillin');
assert.match(tefillinCompartmentGloss.text,/compartment of the (?:phylacteries|T’fillin)/i,'the compartment sense should consolidate');
const tefillinCapsuleGloss=verifyPhaseOneAlternative('KRU17620','S01821','capsule of the phylacteries','the capsule of the T’fillin');
assert.match(tefillinCapsuleGloss.text,/capsule of the (?:phylacteries|T’fillin)/i,'the capsule sense should consolidate');
const sleepingGloss=verifyPhaseOneAlternative('KRU18143','T00595','sleeping accomodation','sleeping accommodation');
assert.equal(sleepingGloss.text,'sleeping accommodation','correct the sleeping-accommodation spelling in display');
const unbewitchedGloss=verifyPhaseOneAlternative('KRU00116','A00182','unbewitched','unbewitched! may no harm befall you!');
assert.match(unbewitchedGloss.text,/unbewitched/i,'the shared apotropaic expression should consolidate');
const turretGloss=verifyPhaseOneAlternative('KRU14990','Q00046','semi-circular turret','semicircular turret');
assert.match(turretGloss.text,/semi.?circular turret/i,'the semicircular-turret sense should consolidate');
const royalGuardGloss=verifyPhaseOneAlternative('KRU15919','Q01676','royal lifeguard','one of the royal life-guard');
assert.match(royalGuardGloss.text,/royal life.?guard/i,'the royal lifeguard gloss should consolidate');
const sidonGloss=verifyPhaseOneAlternative('KRU16381','R00311','Sidon in Phoenicia','Sidon (Zaidan)');
assert.match(sidonGloss.text,/Sidon/i,'the source-backed Sidon place-name should consolidate');
const shrivelledFruitGloss=verifyPhaseOneAlternative('KRU16530','R00590','shrivelled fruits','shrivelled fruit');
assert.match(shrivelledFruitGloss.text,/shrivelled fruit/i,'the shrivelled-fruit gloss should consolidate');

const virginOilGloss=verifyPhaseOneAlternative('KRU01571','A02373','virgin oil','oil that runs off without pressing, virgin oil');
assert.match(virginOilGloss.text,/virgin oil/i,'the virgin-oil product gloss should consolidate');
const stibiumGloss=verifyPhaseOneAlternative('KRU09256','K00238','a paint for the eye-lids','a powder used for painting the eye-lids');
assert.match(stibiumGloss.text,/eye-lids/i,'the stibium eye-paint gloss should consolidate');
const youngBirdGloss=verifyPhaseOneAlternative('KRU12700','N00729','young bird','young birds found near their nests');
assert.match(youngBirdGloss.text,/young bird/i,'the young-bird legal category should consolidate');
const picklingVesselGloss=verifyPhaseOneAlternative('KRU16656','S00032','a vessel for pickling','a vessel containing pressed or pickled substances, pressing pot');
assert.match(picklingVesselGloss.text,/vessel/i,'the fish-pickling vessel gloss should consolidate');
const haftarahGloss=verifyPhaseOneAlternative('KRU06002','E00730','prophetic lessons read in Synagogue after the reading from the Pentateuch','Haftarah, prophetic lesson');
assert.match(haftarahGloss.text,/prophetic lesson|Haftarah/i,'the Haftarah sense should consolidate without absorbing the farewell-address sense');

const fieldGreensGloss=verifyPhaseOneAlternative('KRU11329','M01293','selecting the greens','selecting the green and tender onions in the bed');
assert.match(fieldGreensGloss.text,/selecting the (?:greens|green)/i,'the Peah field-greens selection sense should consolidate');

const locustGenusGloss=verifyPhaseOneAlternative('KRU02152','A03308','genus of locust','a genus of edible locusts');
assert.match(locustGenusGloss.text,/genus of (?:edible )?locust/i,'the Chullin edible-locust genus should consolidate');
const shapelessMassGloss=verifyPhaseOneAlternative('KRU03830','C00398','a shapeless mass','lump, a shapeless or lifeless substance');
assert.match(shapelessMassGloss.text,/shapeless mass|shapeless or lifeless substance/i,'the Niddah shapeless-mass sense should consolidate');
const unfinishedVesselGloss=verifyPhaseOneAlternative('KRU03830','C00398','unfinished vessel','unfinished matter, a vessel wanting finishing');
assert.match(unfinishedVesselGloss.text,/unfinished vessel|vessel wanting finishing/i,'the Sanhedrin unfinished-vessel sense should consolidate separately');
const rollOneselfGloss=verifyPhaseOneAlternative('KRU15603','Q01116','to roll onself','to roll one’s self');
assert.match(rollOneselfGloss.text,/roll oneself/i,'the reflexive Ithpalp/Ithpeel sense should consolidate');
const tavGloss=verifyPhaseOneAlternative('KRU19762','V00423','the last letter of the alphabet','the letter Tav');
assert.match(tavGloss.text,/letter Tav|last letter of the alphabet/i,'the Tav letter-name sense should consolidate');
const warningGloss=verifyPhaseOneAlternative('KRU05987','E00714','warning','warning given to the owner of a mischievous animal');
assert.match(warningGloss.text,/warning/i,'the Bava Kamma legal-warning sense should consolidate');

verifyPhaseOneAlternative('KRU15769','Q01396','to uncover oneself','to uncover');
verifyPhaseOneAlternative('KRU16003','Q01821','paying','paying a debt.');
verifyPhaseOneAlternative('KRU12333','N00086',"leaves","leaves and flowers.");
verifyPhaseOneAlternative('KRU12368','N00151',"dry","dry land");
verifyPhaseOneAlternative('KRU13665','O00994',"a plant","a fragrant plant");
verifyPhaseOneAlternative('KRU06895','H00565',"turning","turning backward");
verifyPhaseOneAlternative('KRU06464','G00490',"jet of water","jet");
verifyPhaseOneAlternative('KRU19367','U01768',"a species of olives","rich olive");
verifyPhaseOneAlternative('KRU18736','U00537',"open road","road");
verifyPhaseOneAlternative('KRU18656','U00372',"to swim","swim");
verifyPhaseOneAlternative('KRU00677','A01073','because of','because of');
const scrollGloss=verifyPhaseOneAlternative('KRU03807','C00367','to roll up a scroll of the Law','to roll up');
assert.equal(scrollGloss.text,'to roll up a scroll of the Law','the restored object should display once, without a repetitive shorter variant');
const gatGloss=verifyPhaseOneAlternative('KRU04679','C01430','the court of a burying place (the marked space into which the caverns open)','a marked-off space');
assert.equal(gatGloss.text,'the court of a burying place (the marked space into which the caverns open)','the restored Tosefta gloss should display once, without a repetitive shorter variant');
const gadGloss=verifyPhaseOneAlternative('KRU03606','C00155','Gad Javan (Greek Fortune) a town near Jerusalem','Gad Yavan');
assert.equal(gadGloss.text,'Gad Javan (Greek Fortune) a town near Jerusalem','the source-backed place-name gloss should display once in its fuller form');
const ermineGloss=verifyPhaseOneAlternative('KRU04242','C00854','fur of) ermine imported by the Axeinoi','the weasel imported by the Axeinoi');
assert.equal(ermineGloss.text,'fur of the weasel (ermine) imported by the Axeinoi','the shared Gen. R. fur gloss should display once with Jastrow’s omitted bracketed words restored');
const uncoverGloss=verifyPhaseOneAlternative('KRU16068','Q01943','to uncover oneself','to uncover one’s self');
assert.equal(uncoverGloss.text,'to uncover oneself','the shared Nifal Berakhot 62a sense should display once without the alternate apostrophe wording');
const shovelGloss=verifyPhaseOneAlternative('KRU15739','Q01339','to distribute with the shovel','to distribute');
assert.equal(shovelGloss.text,'to distribute with the shovel','the shared Tosefta Uktzin sense should restore the omitted shovel detail and display once');
const grainWormGloss=verifyPhaseOneAlternative('KRU18334','T00986','grain worm','a worm');
assert.equal(grainWormGloss.text,'grain worm','the shared Bava Batra grain-worm sense should display once');
const smoothRockGloss=verifyPhaseOneAlternative('KRU18709','U00479','rock','smooth rock');
assert.equal(smoothRockGloss.text,'smooth rock','the shared Targum Proverbs rock sense should retain Jastrow’s supported specific wording');
const plantTwinsGloss=verifyPhaseOneAlternative('KRU19765','V00426','twins (of plants)','twins');
assert.equal(plantTwinsGloss.text,'twins of plants (two grown together)','the shared Succah 36a plant-twins sense should display once with both source details');
const moonWaningGloss=verifyPhaseOneAlternative('KRU15002','Q00076','the waning of the moon','the decrease of the moon');
assert.equal(moonWaningGloss.text,'waning of the moon','the shared Pesiqta Rabbati lunar sense should display once');
const keepEngagedGloss=verifyPhaseOneAlternative('KRU14686','P01052','to keep engaged','to engage, keep interested, entertain.');
assert.equal(keepEngagedGloss.text,'to entertain, keep engaged','the shared Hifil Yoma I:7 sense should display once with both source details');
verifyPhaseOneAlternative('KRU09555','K00843','a Babylonian festive time','Babylonian festive season');
verifyPhaseOneAlternative('KRU20054','V00923','forbidden) fat','fat');
verifyPhaseOneAlternative('KRU20069','V00947','a species of beet','beet');
verifyPhaseOneAlternative('KRU20111','V01015','leather bag','bag');
verifyPhaseOneAlternative('KRU20117','V01026','to debate','wrestle in debate');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU07111','H00931','tenant on a fixed rent payable in kind','the fixed annual rent in kind')),
 'the tenant/rent cross-numbered false match must remain rejected');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU06226','G00034','slaughtering','slaughtering ceremony')),
 'ritual slaughtering wording must remain deferred for Phase 2');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU09105','K00216','fish','fish in the cauf')),
 'the specific fish-in-cauf phrase must not be merged into the generic fish gloss');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU08873','J00666','a bird','unclean bird')),
 'a broad bird category and an unclean-bird subtype must remain separate');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU15945','Q01730','the festival of the midwinter solstice','the day of the midwinter solstice')),
 'the festival/day distinction must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU09443','K00708','beam, pole','beam of the loom')),
 'the general beam/pole sense must remain distinct from the loom-beam phrase');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19586','V00089','merchant','travelling merchant, vendor')),
 'the general merchant category must remain distinct from travelling merchant');

 
// Second superficial English batch: source-scoped alternatives and safeguards.
verifyPhaseOneAlternative('KRU18333','T00984','murder','case of murder');
verifyPhaseOneAlternative('KRU18333','T00984','execution','capital execution');
verifyPhaseOneAlternative('KRU18414','T01139','band (of men)','band');
verifyPhaseOneAlternative('KRU18995','U01014','a sort of cakes','cakes');
verifyPhaseOneAlternative('KRU12543','N00465','to vow to be a Nazarite','to vow');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18405','T01122','to bubble, to boil','to heat, boil')),
 'base-form boiling and derived heating must remain separate');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19013','U01047','a vessel','earthen vessel')),
 'a generic vessel must not automatically absorb the specific earthen-vessel meaning');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU16042','Q01901','provision support','provision, maintenance, outfit')),
 'the bundled provision/maintenance/outfit gloss must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18315','T00944','to loosen','to loosen, let go')),
 'the different source-form loosening phrases must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU19167','U01380','to boil','to boil thoroughly, boil to a pulp, seethe')),
 'generic boiling and intensive seething must remain distinct pending review');

 
// Third superficial English batch: same reader sense under the same headword.
verifyPhaseOneAlternative('KRU09496','K00775','towards','directed towards');
verifyPhaseOneAlternative('KRU19967','V00764','fermentation','beginning fermentation');
verifyPhaseOneAlternative('KRU18989','U01002','board','planed board');
// Both original records cite Yerushalmi Berakhot V:9 for declining an office.
verifyPhaseOneAlternative('KRU13575','O00835','declining','declining an office');
// Both original records cite Tosefta Mikvaot III:4 for clear water.
verifyPhaseOneAlternative('KRU13653','O00964','clear','clear water');
// Both entries cite Ketubot 57b for the same conditional defect/annulment rule.
verifyPhaseOneAlternative('KRU13508','O00718','a condition the now-fulfillment of which annuls the agreement','an implicit condition the non-fulfillment of which annuls the agreement');
// Seventh conservative batch: exact source alternatives with shared citations.
verifyPhaseOneAlternative('KRU03195','B01107','to be small','to be small');
verifyPhaseOneAlternative('KRU03195','B01107','to want','to want');
verifyPhaseOneAlternative('KRU03319','B01237','to strengthen','to strengthen');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03319','B01237','to perforate','to permeate, perforate')),'the whole reader phrase must remain deferred rather than mapping a non-emitted subphrase');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03337','B01242',"creation, formation natural condition","creation, formation")),'deferred source-sense boundary must remain protected: KRU03337/B01242');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU04017','C00005',"lofty, proud","lofty; ruler, lord; proud, haughty")),'deferred source-sense boundary must remain protected: KRU04017/C00005');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03496','C00009',"redemption","redemption, delivery")),'deferred source-sense boundary must remain protected: KRU03496/C00009');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03496','C00009',"delivery","redemption, delivery")),'deferred source-sense boundary must remain protected: KRU03496/C00009');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU02199','A03394',"sign","sign, type; letter")),'deferred source-sense boundary must remain protected: KRU02199/A03394');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU02199','A03394',"letter","sign, type; letter")),'deferred source-sense boundary must remain protected: KRU02199/A03394');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU02911','B00899',"to be absorbed, to disappear","to be swallowed up, to disappear")),'deferred source-sense boundary must remain protected: KRU02911/B00899');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03025','B00990',"sweet, pleasant, ripe, boild","boiled, ripe")),'deferred source-sense boundary must remain protected: KRU03025/B00990');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU03025','B00990',"sweet, pleasant, ripe, boild","sweet, pleasant, well-seasoned")),'deferred source-sense boundary must remain protected: KRU03025/B00990');
verifyPhaseOneAlternative('KRU02689','B01246','creature','creature');
verifyPhaseOneAlternative('KRU03413','B01347','ripening','ripening');
verifyPhaseOneAlternative('KRU03413','B01347','cooking','cooking');
// Ninth English tranche: exact alternatives confirmed by matching source citations.
verifyPhaseOneAlternative('KRU06146','F00014','certain','certain');
verifyPhaseOneAlternative('KRU06146','F00014','distinct','distinct');
verifyPhaseOneAlternative('KRU05140','D00602','sycophant','sycophant');
verifyPhaseOneAlternative('KRU06746','H00304','fold','fold');
verifyPhaseOneAlternative('KRU06746','H00304','enclosure','enclosure');
verifyPhaseOneAlternative('KRU06389','G00490','sprinkling','sprinkling');
verifyPhaseOneAlternative('KRU06464','G00490','gurgling','gurgling');
// Tenth English tranche: exact alternatives confirmed by identical source citations.
verifyPhaseOneAlternative('KRU04989','D00414','fear','fear');
verifyPhaseOneAlternative('KRU05001','D00430','to press','to press');
verifyPhaseOneAlternative('KRU05161','D00633','to conclude','conclude');
// Eleventh English tranche: exact numbered alternatives and one duplicate source entry.
verifyPhaseOneAlternative('KRU05554','D01133','lecturer','lecturer');
verifyPhaseOneAlternative('KRU05554','D01133','lawyer','lawyer');
verifyPhaseOneAlternative('KRU06220','G00025','buyer','buyer');
verifyPhaseOneAlternative('KRU06220','G00025','merchant','merchant');
verifyPhaseOneAlternative('KRU05527','D01098','threshing','threshing');
verifyPhaseOneAlternative('KRU05527','D01098','threshing time','threshing time');

assert(U.deferredSourceGlossPairs.has(decisionKey('KRU04957','D01098','threshing','threshing')),'the second Krupnik threshing record must remain deferred rather than creating a second result for one Jastrow sense');
// Twelfth English tranche: exact alternatives with matching source citations.
verifyPhaseOneAlternative('KRU07236','H01129','weakness','weakness');
verifyPhaseOneAlternative('KRU07236','H01129','laxity','laxity');
verifyPhaseOneAlternative('KRU08151','I00620','claim','claim');
verifyPhaseOneAlternative('KRU09574','K00861','to gather','to gather');
verifyPhaseOneAlternative('KRU09575','K00864','union','union');
verifyPhaseOneAlternative('KRU09800','K01185','to embrace','embrace');
// Twelfth English tranche: exact alternatives with matching source citations.








assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18181','T00655','eye-lid','eye-lid with eye-lashes')),
 'the eyelid-with-lashes detail must remain deferred');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18469','U00078','the week of circumcision','a period of seven days, week')),
 'the specific circumcision week must remain distinct from the general week');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18185','T00660','crumb, piece','piece of a garment')),
 'the generic piece and garment-specific piece must remain deferred');

 
// Comma-separated source glosses are mapped at the exact matching alternative.
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU19967','V00764','fermentation','beginning fermentation')),
 'only the beginning-fermentation alternative should be the explicit source-pair mapping');
assert(!U.reviewedSourceAlternativePairs.has(decisionKey('KRU19967','V00764','fermentation','bubbling, beginning fermentation')),
 'the full comma-separated fermentation phrase must not be stored as one indivisible mapping');
assert(U.reviewedSourceAlternativePairs.has(decisionKey('KRU20117','V01026','to debate','wrestle in debate')),
 'only the debate-specific alternative should be the explicit source-pair mapping');
assert(!U.reviewedSourceAlternativePairs.has(decisionKey('KRU20117','V01026','to debate','to resist, fight, wrestle in debate')),
 'the full comma-separated action list must not be stored as one indivisible mapping');

// Shared wording across different numbered senses is a false positive.
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU13508','O00718','agreement','an implicit condition the non-fulfillment of which annuls the agreement')),
 'the contract itself must not merge with the condition that may annul it across numbered senses');


// Fifth superficial English tranche: source-specific equivalences.
verifyPhaseOneAlternative("KRU06792","H00390","restriction","ritual restriction");
verifyPhaseOneAlternative("KRU12286","M03089","sprinkling the blood on the altar","sprinkling or smearing the blood");
verifyPhaseOneAlternative("KRU06023","A02838","isolation (for a sacred purpose)","setting apart for a sacred purpose");
verifyPhaseOneAlternative("KRU04338","C00964","to cheat (by fixing an arbitrary price)","fix an arbitrary price");
verifyPhaseOneAlternative("KRU06445","G00468","the pointed side of an object","pointed side of a double tool");
verifyPhaseOneAlternative("KRU07775","I00129","picnic","picnic of young men");
verifyPhaseOneAlternative("KRU02219","A03423","strange!","strange! it sounds curious");
verifyPhaseOneAlternative("KRU03509","C00031","the exterior part of a thing","the exterior");
verifyPhaseOneAlternative("KRU03514","C00084","collector of taxes or charities","collector");

// Preserve numbered senses, binyan distinctions, and nested Kiddush sub-senses.
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU09509","K00789","how! how many! how much!","how many, many")),
 'the numbered-sense or binyan distinction must remain rejected');
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU02342","B00184","to shine","to shine with a pale light, be white, glisten")),
 'the numbered-sense or binyan distinction must remain rejected');
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU17105","S00873","the Kiddusch, (proclamation of the sanctity of Sabbath or Holy Day)","proclamation of sanctity; a")),
 'the nested Kiddush sub-sense must remain deferred for Phase 2');
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU17105","S00873","proclamation of the New Moon or the New Year","proclamation of sanctity; a")),
 'the nested Kiddush sub-sense must remain deferred for Phase 2');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU15744','Q01350','to cease','to interrupt; to cause to cease; to leave off; to pause')),
 'the Qal act of ceasing must remain distinct from the Hifil act of causing something to cease');

assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU16051","Q01911","half a Maneh","part, half")), "Rejected: Krupnik's numbered sense is the specific measure 'half a Maneh'; Jastrow's candidate is the separate general sense 'part, half'. Jastrow has a distinct half-a-Maneh sense, so this candidate crosses numbered meanings.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU16051","Q01911","half a Maneh","P’ras, half the length of a furrow")), "Rejected: Krupnik's numbered sense is 'half a Maneh'; Jastrow's candidate is 'half the length of a furrow', a different measure and numbered sense. Do not conflate the weight measure with the furrow-length measure.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU08170","I00637","to strike","to strike, forge")), "Rejected: Krupnik cites Targum Jonah IV:8 for the sun beating down, which Jastrow places in its separate Pa. sense 'to slap, strike with hand, stamp with foot'. Jastrow's candidate here is sense 4 'to strike, forge', supported by Targum Psalms CXLI:5 and Isaiah XLI:7. The shared verb does not erase the different numbered senses and citations.");
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU08170","I00637","to strike","to slap, strike with hand, stamp with foot")), "Deferred: both records cite Targum Jonah IV:8 for the sun beating down, but Jastrow's gloss includes the more specific 'strike with hand' while Krupnik says only 'to strike'. The source context is shared, but the gloss boundary needs Phase 2 review.");
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU07997","I00424","arrangement","banner, arrangement of troops, standard, division belonging to one standard")), "Deferred: the meanings overlap, but the source citations are not the same passages (Jastrow cites Targum Numbers II:2–3 and Song of Songs VI:4; Krupnik cites Targum Yerushalmi Numbers I:13 and Song of Songs II:4). Keep the broad/specific relation for Phase 2.");
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU12532","N00448","a nazarite for life","Nazarite")), "Deferred: 'a Nazarite for life' is a specific lifelong category, while Jastrow's candidate is the broader 'Nazarite'; the source citations differ. Do not treat a subtype as automatically interchangeable with the general category.");

assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU13028","N01300","to cause to forget","to discard, forget")), "Rejected: Jastrow's candidate is the base-form 'to discard, forget'; Krupnik's gloss is the causative 'to cause to forget'. The shared root does not erase the Qal/Hifil valency distinction.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU16514","R00565","to grow","to cause to grow, produce")), "Rejected: Krupnik's candidate is the intransitive 'to grow'; Jastrow's gloss is causative 'to cause to grow/produce'. The two verbal senses are not interchangeable.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU18224","T00745","to cause to ride, to put on","to ride")), "Rejected: Jastrow's candidate is the base action 'to ride'; Krupnik's gloss is causative 'to cause to ride/to put on'. Preserve the different stem and valency.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU19370","U01772","to go down","to carry down, carry along")), "Rejected: Krupnik's candidate is the intransitive 'to go down'; Jastrow's phrase is transitive/carrying something down or along. The direction and valency differ.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU19421","U01871","to take","to cause to take, to give")), "Rejected: Krupnik's candidate is 'to take'; Jastrow's phrase is causative 'to cause to take/to give'. The causative and base-form actions must remain distinct.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU19018","U01060","silk garment","silk.")), "Rejected: Jastrow names the material 'silk'; Krupnik names a garment made of silk. Material and finished object are different referents.");
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU18725","U00511","the best","best portion")), "Deferred: Jastrow's phrase is the noun 'best portion'; Krupnik's gloss is the superlative 'the best'. They may overlap in context, but the grammatical/referential distinction needs Phase 2 review.");

assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU17591","S01764","to cause to leap","to leap (with joined feet), jump; to be excited")), "Rejected: Krupnik's Hifil is causative 'to cause to leap'; Jastrow's candidate is the Qal sense 'to leap/jump'. Jastrow separately records its own Hifil sense, so this candidate crosses verbal stems.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU18104","T00536","to cause to trust","to lean on; to trust; to be safe")), "Rejected: Krupnik's candidate is causative 'to cause to trust'; Jastrow's candidate is the base-form 'to lean on/to trust/to be safe'. The source records distinguish the valency.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU18656","U00373","to cause to swim, to teach swimming","to roam, fly, swim, row")), "Rejected: Krupnik's Hifil means 'to cause to swim/teach swimming'; Jastrow's candidate is Qal 'to roam/fly/swim/row'. Causative and intransitive senses differ.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU18656","U00372","to cause to swim, to teach swimming","to roam, fly, float, swim")), "Rejected: Krupnik's Hifil means 'to cause to swim/teach swimming'; Jastrow's candidate is Qal 'to roam/fly/float/swim'. Causative and intransitive senses differ.");
assert(U.rejectedSourceGlossPairs.has(decisionKey("KRU18656","U00372","to swim","to cause to swim, teach swimming")), "Rejected: Jastrow's candidate is Hifil 'to cause to swim/teach swimming'; Krupnik's candidate is Qal 'to swim'. The two directions of action must remain separate.");
assert(U.deferredSourceGlossPairs.has(decisionKey("KRU18656","U00373","to swim","to roam, fly, swim, row")), "Deferred: both glosses contain 'swim', but Jastrow's citations for this Qal sense concern floating/roaming and flying, while Krupnik's Qal gloss cites the Beitzah swimming-on-water passage that matches Jastrow's separate U00372 entry. Keep this cross-record candidate for Phase 2.");

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU16515','R00567','swelling, morbid growth','growth, sprout, plant')),'ordinary plant growth must remain distinct from pathological swelling');
assert(U.deferredSourceGlossPairs.has(decisionKey('KRU18405','T01122','to grow hot','to bubble, boil, be hot')),'the Qal boiling/hot sense must remain deferred from the Hifil grow-hot sense');

assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU04069','C00663','Emperor Caius Caligula','Caius, Gaius')),'general Gaius must remain distinct from Emperor Caius Caligula');
assert(U.rejectedSourceGlossPairs.has(decisionKey('KRU04069','C00663','Caius, Gaius','Emperor Caius Caligula')),'Emperor Caius Caligula must remain distinct from the general Gaius name');

 
// Fourteenth Phase 1 tranche: preserve distinct numbered senses when Jastrow
// combines gloss alternatives that Krupnik lists as separate numbered meanings.
verifyPhaseOneAlternative('KRU04747','D00073','to reach','to reach');
verifyPhaseOneAlternative('KRU04747','D00073','to overtake','overtake');
verifyPhaseOneAlternative('KRU07556','H01690','trench','trench');
verifyPhaseOneAlternative('KRU07556','H01690','incision','incision');
verifyPhaseOneAlternative('KRU06532','G00634','pole','pole');
verifyPhaseOneAlternative('KRU06532','G00634','gallows','gallows');
verifyPhaseOneAlternative('KRU04776','D00111','false','false');
verifyPhaseOneAlternative('KRU05037','D00111','false','false');

const verifySeparateSourceSenses=(jRef,kRef,jGloss,kGlosses)=>{
 const j=sourceByRef.get(jRef),k=sourceByRef.get(kRef);
 assert(j&&k,'split-sense source records must exist: '+kRef+'/'+jRef);
 const meanings=U.merge([
  {id:9911,entry:j,meanings:[{text:jGloss,label:''}]},
  {id:9912,entry:k,meanings:kGlosses.map(text=>({text,label:''}))}
 ],S.normalize(j.h));
 const matched=meanings.filter(item=>item.sources.some(source=>source.entry.r===jRef)&&item.sources.some(source=>source.entry.r===kRef));
 assert.equal(matched.length,kGlosses.length,'each separately numbered sense must have its own shared result: '+kRef+'/'+jRef);
 assert.equal(meanings.length,kGlosses.length+1,'unmatched Jastrow alternatives must remain separate rather than being absorbed: '+kRef+'/'+jRef);
};
verifySeparateSourceSenses('D00073','KRU04747','to reach, overtake, attain to, obtain',['to reach','to overtake']);
verifySeparateSourceSenses('H01690','KRU07556','incision, furrow, trench.',['trench','incision']);
verifySeparateSourceSenses('G00634','KRU06532','pole, scaffolding, gallows',['pole','gallows']);


 
// Fifteenth Phase 1 tranche: duplicate source records with one shared lexical sense.
verifyPhaseOneAlternative('KRU06667','H00160','lame','lame');
verifyPhaseOneAlternative('KRU06952','H00160','lame','lame');
verifyPhaseOneAlternative('KRU04981','D00547','suspension','suspension');
verifyPhaseOneAlternative('KRU04981','D00547','removal','removal of a consecrated object from its purpose');
verifyPhaseOneAlternative('KRU05092','D00547','suspension','suspension');
verifyPhaseOneAlternative('KRU05092','D00547','removal','removal of a consecrated object from its purpose');

const verifyDuplicateSourceSenseGroup=(jRef,kRefs,jGloss,kGlosses)=>{
 const j=sourceByRef.get(jRef),ks=kRefs.map(ref=>sourceByRef.get(ref));
 assert(j&&ks.every(Boolean),'duplicate-sense source records must exist: '+kRefs.join('/'));
 const meanings=U.merge([
  {id:9921,entry:j,meanings:[{text:jGloss,label:''}]},
  ...ks.map((entry,index)=>({id:9922+index,entry,meanings:[{text:kGlosses[index],label:''}]}))
 ],S.normalize(j.h));
 assert.equal(meanings.length,1,'duplicate source records must form one shared lexical sense: '+kRefs.join('/'));
 assert(kRefs.every(ref=>meanings[0].sources.some(source=>source.entry.r===ref))&&
  meanings[0].sources.some(source=>source.entry.r===jRef),
  'the single shared result must retain every original source record: '+kRefs.join('/'));
};
verifyDuplicateSourceSenseGroup('H00160',['KRU06667','KRU06952'],'limping, lame',['lame','lame']);
verifyDuplicateSourceSenseGroup('D00547',['KRU04981','KRU05092'],'suspension, removal of a consecrated object from its purpose',['suspension, removal','suspension, removal']);


 
// Additional clear Phase 1 source matches from identical cited passages.
verifyPhaseOneAlternative('KRU16400','R00356','part','part.—Pl.');
verifyPhaseOneAlternative('KRU19783','V00459','rising','rising column');


 
// Additional duplicate-source groups: same dictionary headword and same lexical sense.
verifyPhaseOneAlternative('KRU06912','H00598','hump','hump');
verifyPhaseOneAlternative('KRU06941','H00598','hump','hump');
verifyPhaseOneAlternative('KRU06937','H00641','robbery','robbery');
verifyPhaseOneAlternative('KRU06986','H00641','robbery','robbery');
verifyDuplicateSourceSenseGroup('H00598',['KRU06912','KRU06941'],'hunch, hump',['hump','hump']);
verifyDuplicateSourceSenseGroup('H00641',['KRU06937','KRU06986'],'robbery, violence',['robbery','robbery']);


 
// The action of placing a pot over the fire is source-matched; the place/location sense stays separate.
verifyPhaseOneAlternative('KRU19365','U01763','placing over the fire','placing over');


 
// Additional same-passage Phase 1 matches with source-specific wording.
verifyPhaseOneAlternative('KRU09374','K00621','stove','a portable stove on feet');
verifyPhaseOneAlternative('KRU14619','P00867','jet','continuous flow, jet');
verifyPhaseOneAlternative('KRU07524','H01638','liberation','claims of liberation from slavery');

