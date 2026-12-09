(function(root){
 'use strict';
 const S=root.JastrowSearch||(typeof require==='function'?require('./search.js'):null);
 const clean=text=>String(text).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');
 const displayCorrections=new Map([
  ['C00635::rearing','rearing (of children)'],
  // Jastrow's reader phrase omits the object outside italics; restore it from the original source gloss.
  ['C00367::to roll up','to roll up a scroll of the Law'],
  // The Tosefta explanation gives the full court-of-burial-place sense beyond Jastrow's italicized short gloss.
  ['C01430::a marked-off space','the court of a burying place (the marked space into which the caverns open)'],
  // Jastrow's source identifies the place name and location outside the italicized headword phrase.
  ['C00155::gad yavan','Gad Javan (Greek Fortune) a town near Jerusalem'],
  ["Q01943::to uncover one's self","to uncover oneself"],
  // Normalize the reflexive spelling variants for the independently reviewed Ithpalp/Ithpeel sense.
  ["KRU15603::to roll onself","to roll oneself"],
  ["Q01116::to roll one's self","to roll oneself"],
  ['Q01339::to distribute','to distribute with the shovel'],
  ['T00986::a worm','grain worm'],
  ['KRU18709::rock','smooth rock'],
  ['Q00076::the decrease of the moon','waning of the moon'],
  ['KRU15002::the waning of the moon','waning of the moon'],
  ['P01052::to engage, keep interested, entertain','to entertain, keep engaged'],
  ['KRU14686::to keep engaged','to entertain, keep engaged'],
  ['V00426::twins','twins of plants (two grown together)'],
  ['KRU19765::twins (of plants)','twins of plants (two grown together)'],
  // Jastrow brackets the omitted words "[fur of]" and identifies the animal as ermine.
  ['C00854::the weasel imported by the axeinoi','fur of the weasel (ermine) imported by the Axeinoi'],
  // Krupnik explicitly glosses the same Gen. R. s. 20 fur as ermine.
  ['KRU04242::fur of) ermine imported by the axeinoi','fur of the weasel (ermine) imported by the Axeinoi'],
  ['C00799::peat','turf or peat'],
  ['C00469::to gnaw','to gnaw (of mice)'],
  ['C00690::to low','to low (of oxen)'],
  ['B01372::mortal','mortal man'],
  ['C00954::shaping','shaping (of writing), impress, poetry'],
  ['KRU04329::shaping (of writing), impress','shaping (of writing), impress, poetry'],
  ['KRU05585::farther off (of space)','farther off, far (of space)'],
  ['E00016::farther off, far','farther off, far (of space)'],
  ['KRU12418::to conduct o. s','to conduct oneself'],
  ["N00250::to conduct one's self","to conduct oneself"],
  ['KRU08370::desparing of recovering a lost object','despairing of recovering a lost object'],
  ['KRU15837::to declare ownerless','declare a property ownerless'],
  ["P00680::'erub, a symbolical act by which the legal fiction of community",'a symbolical act by which the legal fiction of community or continuity is established'],
  ["KRU09880::to work with zeal",'to adapt one’s self, to work with zeal and conscientiousness'],
  ['R00053::to raise one or more fingers','to raise the fingers as a signal'],
  ['KRU14845::trough for kneading etc','trough, tub, kneading trough'],
  ['E00517::marking out the road','marking out the road to the city of refuge'],
  ['D00689::pricking pain','pricking pain in the eye'],
  ['D00765::an elevated spot','an elevated spot on the hearth'],
  ['KRU01971::long bedside','long board, longside of bedstead, bedside'],
  ['KRU01236::diagonal','diagonal line, diameter'],
  ['KRU02095::in accident','accident, occurrence'],
  ['KRU07529::to squeeze','to squeeze into'],
  ['KRU09370::in what manner? how?','how?, in what manner?, in what respect?'],
  ['KRU06183::relinquishment, addition to exact measure','the retailer’s customary addition to exact measure'],
  ['KRU04289::a superior sort of olives','a superior sort of olives already pressed when appearing in the market'],
  ['U00198::to appoint a sabbath camp','to appoint a Sabbath camp as the center for Sabbath movement'],
  ['KRU09504::like','like that which'],
  ['B01081::engines of siege','engines of siege or defence'],
  ['KRU09073::of priestly descent','one proving priestly descent, belonging to the priestly caste'],
  ['S00787::to cover with ashes','to cover embers with ashes'],
  ['I00688::additional, second layer','additional, second layer of a clay dam'],
  ['KRU08204::second layer of a clay dam','additional, second layer of a clay dam'],
  ['KRU15393::setting a price','setting a price on fruits before they are harvested'],
  ['KRU15393::spreading, straddling','spreading the feet'],
  ['L00537::juice of a plant','juice of a plant used for dyeing'],
  ['D00175::a species of figs or sycamore','a species of sycamore'],
  ['KRU11938::an upper garment','the upper garment with the girdle, walking cloak'],
  ['KRU04375::a branch used for caprification','branches used for caprification'],
  ['KRU04462::removal of sacred object','removal of sacred objects'],
  ['D01107::a marmelade of quinces and roses','a marmalade of quinces and roses'],
  ['E00033::superintendence, watching owner-less objects','superintendence, watching ownerless objects'],
  ['KRU05597::watching ownerless objects','superintendence, watching ownerless objects'],
  ['H00665::that which is sqeezed in to fill a gap, repair, insertion','stopper, insertion (to fill a gap)'],
  ['KRU04552::to let the olives shrivel','to let the olive shrivel'],
  ['KRU14380::separation. deed of partiton','separation, deed of partition'],
  ['M03073::to speak mataphorically, recite a mashal','to speak metaphorically, recite a mashal'],
  ['KRU19298::hypotecary obligation','hypothecary obligation'],
  ['KRU18143::sleeping accomodation','sleeping accommodation'],
  ['KRU16989::stomach of birds','the thick muscular stomach of birds, craw'],
  ['T00015::appearance in the temple, pilgrimage','appearance in the Temple (on the three festivals)'],
  ['B00794::to be early, produce first fruits','to be first in ripening'],
  ['I00811::an animal afflicted with a','an animal afflicted with an organic disease'],
  ['KRU14617::fecal mass','the fecal mass in the rectum'],
  ['KRU14617::stalk','the central stalk of onions'],
  ['S00873::of the new moon, seasons','proclamation of the New Moon or the New Year'],
  ['KRU14773::a bale containing the olives to be pressed','a bale of loose texture containing the olive pulp to be pressed'],
  ['KRU12105::to become bitter','to become sticky and bitter'],
  ['H00931::tenant','tenant on a fixed rent payable in kind'],
  ['KRU07111::rent','the fixed annual rent in kind'],
  ['R00617::a piece as large as can be taken up with a hook','a piece as large as can be taken up with a fork'],
  ["KRU17632::a ceremony of severing family connections with a man who married beneath his social rank","ḳ’tsatsah, a ceremony attending the sale of an heirloom to an outsider, and the marriage of a man beneath his social rank"],
  ["E00092::cutting the animal's throat in a slanting direction","cutting the animal’s throat in a slanting direction (letting the knife slide beyond the space ritually designated for cutting)"],
  ['H00556::claim based on undisturbed possession','claim based on undisturbed possession during a legally fixed period'],
  ['KRU16649::artificial foot','a piece of wood hollowed out for the stump of a leg, a sort of artificial foot'],
  ['S02038::covered with a crust','covered with a crust of sediments'],
  ['KRU17738::formation of a crust','formation of a light crust'],
  ['KRU01645::van-guard','forerunner, the commander’s van-guard'],
  ['A02164::antiochian, native of antiochia, resident of a','of Antiochia'],
  ['KRU16409::with lang dependent ears','a goat with long hair lumps and long, dependent ears'],
  ["Q02074::the plain heir's right, single share","single share of the heir, opp. to the double share of the first-born son"],
  ['KRU07518::a pap made of fruits and spices with wine (used as sauce on the passover-night)','a pap made of fruits and spices with wine or vinegar'],
  ['KRU09233::a dish consisting of sour milk, bread and salt','a preserve consisting of sour milk, bread-crusts and salt'],
]);
 const displayGloss=(ref,value)=>displayCorrections.get(ref+'::'+clean(value))||value;
 const stem=label=>{
  let value=String(label||'').trim();
  // Krupnik often prefixes/suffixes grammatical labels with sense numbers;
  // Jastrow generally records the grammatical label without that numbering.
  value=value.replace(/^[—\s]*\d+[).]?\s*/,'').replace(/\s+\d+[).]?\s*$/,'');
  return clean(value);
 };
 const grammaticalStem=label=>{
  const value=String(label||'').normalize('NFKC').toLowerCase();
  // Normalize equivalent English and Hebrew stem labels. The dictionaries
  // often name the same stem differently (e.g. "Hif." vs "הפ׳"), while the
  // inflected Hebrew form following the label naturally differs by headword.
  if(/\b(?:base|qal|peal)\b/.test(value))return 'base';
  if(/\b(?:hif|hifil|hiph|hiphil)\b|הפ׳|הפעיל|הִפ׳/.test(value))return 'hifil';
  if(/\b(?:af|afel)\b|אפ׳|אפעיל/.test(value))return 'afel';
  if(/\b(?:nif|nifal)\b|נפ׳|נפעל/.test(value))return 'nifal';
  if(/\b(?:hof|hofal|hophal)\b|הופעל|הופ׳/.test(value))return 'hofal';
  if(/\b(?:hit|hithpa|hitpael)\b|התפעל|התפ׳/.test(value))return 'hitpael';
  if(/\bithpeel\b|\bithpalp\b|אתפעל|אתפ׳/.test(value))return 'ithpeel';
  if(/\bithpaal\b/.test(value))return 'ithpaal';
  if(/\b(?:pi|piel)\b|פיעל|פִּעֵל|פ׳/.test(value))return 'piel';
  if(/\b(?:pu|pual)\b|פועל|פֻּעַל/.test(value))return 'pual';
  if(/\b(?:pa|pael)\b|פַּעֵל/.test(value))return 'pael';
  return clean(value);
 };
 const krupnikMorphologyMarker=/(?:\b(?:Ithpe|Ithpa|Ithpal|Ithpo|Af|Pa|Pe|Hif|Hithpa|Nif|Pi|Pu|Hof|Pilp|Pol)\.(?=\s|[א-ת])|נפ׳|הפ׳|הופ׳|התפ׳|אפ׳|פיעל|פִּעֵל|פועל|פֻּעַל|הופעל|הפעיל|התפעל|נפעל)/gi;
 const krupnikMeanings=entry=>{
  const glosses=Array.isArray(entry?.glosses)?entry.glosses:[];
  const source=String(entry?.html||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
  if(!source)return glosses.map(gloss=>({...gloss,sourceLabelResolved:true,sourceForm:''}));
  const lower=source.toLowerCase();
  krupnikMorphologyMarker.lastIndex=0;
  const hasMarkers=krupnikMorphologyMarker.test(source);
  krupnikMorphologyMarker.lastIndex=0;
  let cursor=0,currentLabel='';
  return glosses.map(gloss=>{
   const needle=String(gloss.text||'').replace(/\s+/g,' ').trim();
   const at=needle?lower.indexOf(needle.toLowerCase(),cursor):-1;
   if(at>=0){
    const prefix=source.slice(cursor,at),markers=prefix.match(krupnikMorphologyMarker)||[];
    if(markers.length)currentLabel=markers[markers.length-1];
    cursor=at+needle.length;
    const explicitForm=!!gloss.label&&grammaticalStem(stem(gloss.label))!==clean(stem(gloss.label));
    const label=explicitForm?gloss.label:[gloss.label,currentLabel].filter(Boolean).join(' ');
    const sourceForm=grammaticalStem(stem(label))||(hasMarkers&&!currentLabel?'base':'');
    return {...gloss,label,sourceForm,sourceLabelResolved:true};
   }
   const explicitForm=!!gloss.label&&grammaticalStem(stem(gloss.label))!==clean(stem(gloss.label));
   return {...gloss,label:gloss.label||'',sourceForm:explicitForm?grammaticalStem(stem(gloss.label)):'',sourceLabelResolved:explicitForm||!hasMarkers};
  });
 };
 const sameGrammaticalForm=(a,b)=>grammaticalStem(stem(a))===grammaticalStem(stem(b));
 const compatibleGrammaticalForms=(a,b)=>compatibleForm(stem(a),stem(b));
 const needsKrupnikFormReview=(jLabel,kLabel,sourceLabelResolved=true,kSourceForm='')=>{const kForm=kSourceForm||grammaticalStem(stem(kLabel)),jForm=grammaticalStem(stem(jLabel));return sourceLabelResolved===false||!!kForm&&!jForm&&kForm!=='base'||kForm==='base'&&!!jForm&&jForm!=='base';};
 const glossAlternatives=text=>{
  const out=[];let current='',depth=0;
  for(const ch of String(text||'')){
   if(ch==='(')depth++;
   else if(ch===')')depth=Math.max(0,depth-1);
   if((ch===','||ch===';')&&depth===0){if(clean(current))out.push(current.trim());current='';}
   else current+=ch;
  }
  if(clean(current))out.push(current.trim());
  return out;
 };
 const parts=text=>glossAlternatives(text).map(clean).filter(Boolean);
 const alternativeKey=text=>clean(text).replace(/[()[\]{}]/g,' ').replace(/\s+/g,' ').trim().replace(/[.,;:!?]+\s*$/,'').trim().replace(/\bone's self\b/g,'oneself').replace(/^(?:a|an|the)\s+/,'').replace(/^to\s+/,''); 
 // Restore an infinitive marker omitted from later comma-separated alternatives,
 // while keeping active, passive, and unmarked readings distinct.
 const contextualAlternative=(value,segment)=>{
  const first=clean(glossAlternatives(segment)[0]||'');
  const marker=/^to\s+be\s+/.test(first)?'to be ':/^to\s+/.test(first)?'to ':'';
  const item=clean(value);
  return marker&&!/^to\s+/.test(item)?(marker==='to be '&&/^be\s+/.test(item)?'to '+item:marker+item):item;
 };
 const alternativeVoice=value=>/^to\s+be\s+/.test(clean(value))?'passive':/^to\s+/.test(clean(value))?'active':'unmarked';
 const alternativeMatchKey=(value,segment)=>{
  const contextual=contextualAlternative(value,segment);
  return {key:alternativeKey(contextual),voice:alternativeVoice(contextual)};
 };
 // Canonicalize formatting variants of a complete gloss list. Alternatives
 // may be reordered; word order within each alternative remains significant.
 // Parenthetical explanations stay attached to their phrase. The first "to"
 // marks a verb list; later coordinated items may repeat or omit that marker.
 const canonicalGlossKey=text=>{
  const value=String(text||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-');
  const alternatives=[];let current='',depth=0;
  for(const ch of value){
   if(ch==='(')depth++;
   else if(ch===')')depth=Math.max(0,depth-1);
   if((ch===','||ch===';')&&depth===0){alternatives.push(current);current='';}
   else current+=ch;
  }
  alternatives.push(current);
  const first=clean(alternatives[0]||'');
  const voice=/^to\s+be\s+/.test(first)?'passive':/^to\s+/.test(first)?'active':'nonverb';
  const normalized=alternatives.map(part=>{
   let item=clean(part).replace(/\bto\s+to\b/g,'to').replace(/^(?:a|an|the)\s+/,'');
   if(voice==='passive')item=item.replace(/^to\s+be\s+/,'');
   else if(voice==='active')item=item.replace(/^to\s+/,'');
   return item.replace(/[.,;:!?(){}]+/g,' ').replace(/\s+/g,' ').trim();
  }).filter(Boolean);
  return voice+':'+[...new Set(normalized)].sort().join(' | ');
 };
 // Small exact synonym groups; no token-overlap or stemming heuristics.
 // Curated from explicit synonym lists in the original Jastrow/Krupnik
 // records. These groups are applied only within the same headword and only
 // when every alternative on both sides belongs to one group.
 const synonymGroups=[
  ['sometimes','at times','from time to time','occasionally'],
  ['happen','to happen','occur','to occur','take place','to take place'],
  // KRU03599 / C00144; KRU04953 / D00363
  ['heap','pile','mound'],
  ['present','gift'],
  // KRU04950 / D00357; KRU04994 / D00411
  ['sediment','lees','dregs'],
  ['to frighten','to scare'],
  // KRU04941 / D00341; KRU09989 / L00061
  ['to dwell','to reside'],
  ['edge','rim'],
  // KRU11169 / M01058; KRU01598 / A02444
  ['capital','metropolis'],
  ['gathering','assembly'],
  // KRU01183 / A01787; KRU01222 / A01866
  ['deity','divinity'],
  ['strength','force'],
  // KRU04747 / D00073; KRU09881 / K01325
  ['to glue','to paste'],
  ['glue','paste'],
  ['to grow better','to improve'],
  // KRU08802 / J00557
  ['to set on fire','to burn'],
  // KRU18419 / T01148: "to tremble, shake"
  ['to tremble','to shake'],
  // KRU18409 / T01130: "indulgence, clemency"
  ['indulgence','clemency'],
  // KRU15738 / Q01337: "caterer, purveyor"
  ['caterer','purveyor'],
  // KRU15729 / Q01325: "to be disqualified, made unfit, declared unfit"
  ['to be disqualified','to be made unfit','to be declared unfit'],
  // KRU15744 / Q01350: "to apportion, assign"
  ['to apportion','to assign'],
  // KRU15744 / Q01350: "to recite a verse"
  ['to recite a Bible verse','to recite a verse'],
  // KRU18405 / T01122: "to bubble, boil"
  ['to bubble','to boil']
 ];
 const synonymKey=text=>{
  const value=clean(text);
  const group=synonymGroups.find(group=>group.some(item=>clean(item)===value));
  return group?clean(group[0]):value;
 };
 // Match curated synonyms at the individual-gloss level as well as when the
 // whole gloss is a synonym. This lets "to happen" match the "occur" item in
 // "to occur, to take place" without treating arbitrary shared words as equal.
 const synonymGroupKey=text=>{
  const value=clean(text);
  const group=synonymGroups.find(group=>group.some(item=>clean(item)===value));
  return group?clean(group[0]):null;
 };
 // A whole gloss may merge through a curated synonym group only when every
 // alternative on both sides belongs to that same group. One shared synonym
 // must not drag an unrelated extra sense into the consolidated result.
 const synonymParts=text=>{
  const values=parts(text),first=values[0]||'';
  const coordinatedPrefix=/^to\s+be\s+/.test(first)?'to be ':/^to\s+/.test(first)?'to ':'';
  // Coordinated lists may omit a repeated active "to" or passive "to be".
  // Restore only the marker established by the first alternative.
  return values.map(value=>coordinatedPrefix&&!/^to\s+/.test(value)?coordinatedPrefix+value:value);
 };
 const sharesReviewedSynonym=(a,b)=>{
  const left=synonymParts(a).map(synonymGroupKey),right=synonymParts(b).map(synonymGroupKey);
  return left.length>0&&right.length>0&&left.every(Boolean)&&right.every(Boolean)&&
   new Set([...left,...right]).size===1;
 };
 // Manually reviewed cross-dictionary gloss equivalents. Each pair is scoped
 // to the same Hebrew headword, so an English phrase cannot merge unrelated
 // entries elsewhere in the dictionary. Keep this list conservative.
 const reviewedGlossPairs=new Set([
  ['land, ground','land, earth, ground, field'],
  ['outlet','outlet, opening'],
  ['father, my father','my father'],
  ['of noble descent','noble descent'],
  ['to commit suicide','to commit suicide wilfully'],
  ['city-gate-guards','city-gate-guards, police'],
  ['to be attached','to be attached to, cling to'],
  ['to harden','to strengthen, harden'],
  ['half-done (meat)','half-done meat'],
  ['thorn-bush','thorn, thorn-bush'],
  ['staying under the same roof','staying under the same roof with an unclean object'],
  ['a species of dates','a species of late and inferior dates'],
  ['of aaronic (priestly) parentage','of priestly parentage, aaronide'],
  ['pure gold','pure gold, unalloyed'],
  ['the same','this, the same'],
  ['there is','there is, there are'],
  ['but for','unless, but for'],
  ['human being','human being, person'],
  ['to be consumed','to be eaten, consumed'],
  ['to protect','to protect, surround'],
  ['huge, bulky, large','bulky, huge, large'],
  ['to glut','to swallow large quantities at a time, to glut'],
  ['military camp','military camp, fort'],
  ['rebellious conduct','sulky, rebellious conduct, howling'],
  ["to roll one's self","to roll one's self, wallow"],
  ['to low, to roar','to burst forth, to roar, low'],
  ['to remove impurity of vessels by means of hot water','to remove impurity by means of hot water, to cleanse'],
  ['to rebuke','to shout, to rebuke'],
  ['arm, shoulder','arms, shoulders'],
  ['to make airtight, to paste with gypsum','to make air-tight, to paste with gypsum, clay'],
  ['to be darkened through the process of sulphuring','to be darkened through sulphur fumes'],
  ['peat','a pressed hard mass, peat, turf'],
  ['convert to judaism','a proselyte, convert to judaism'],
  ['well for irrigating fields','wheel-work, well for irrigating fields'],
  ['garden-rocket (eruca)','garden-rocket, eruca'],
  ['to ripen into full berries','to grow berries, to ripen into full berries'],
  ['of many colors','of many colours']
 ].map(pair=>pair.map(clean).sort().join(' | ')));
 const reviewedGlossEquivalent=(a,b)=>{
  if(!compatibleEntries(a.entry,b.entry))return false;
  return reviewedGlossPairs.has([clean(a.meaning.text),clean((b.sourceMeaning||b.meaning).text)].sort().join(' | '));
 };
 const homonymNumber=value=>{
  const text=String(value||'').trim();
  const superscript=text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/);
  if(superscript)return Number([...superscript[0]].map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)).join(''));
  const roman=text.match(/(?:^|\s)(I{1,3}|IV|V|VI|VII|VIII|IX|X)$/i);
  if(roman){
   const values={I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10};
   return values[roman[1].toUpperCase()]||null;
  }
  const arabic=text.match(/(?:^|\s)(\d+)$/);
  return arabic?Number(arabic[1]):null;
 };
 function compatible(a,b,word){
  // Explicit homonym numbering is lexical evidence, not decoration. If both
  // sources distinguish different numbered homonyms, never merge them.
  const leftNumber=homonymNumber(a),rightNumber=homonymNumber(b);
  if(leftNumber!==null&&rightNumber!==null&&leftNumber!==rightNumber)return false;
  // Consonantal identity is required for every lookup. Only enforce vowel
  // agreement when the user's query supplied vowels; unpointed lookup should
  // still combine the same consonantal headword across source vocalizations.
  if(S.normalize(a)!==S.normalize(b))return false;
  if(!S.hasVowels(word))return true;
  const aa=S.markedLetters(a),bb=S.markedLetters(b);
  return aa.every((x,i)=>!x.marks.length||!bb[i].marks.length||x.marks.join('')===bb[i].marks.join(''));
 }
 // A dictionary record can use a different primary headword while listing the
 // other dictionary's spelling as an attested alternate form. Compare all
 // source-attested forms, but retain explicit primary-homonym safeguards.
 function compatibleEntries(a,b,word){
  if(!a||!b)return false;
  const an=homonymNumber(a.h),bn=homonymNumber(b.h);
  if(an!==null&&bn!==null&&an!==bn)return false;
  const left=[a.h,...(a.alt||[])].filter(Boolean),right=[b.h,...(b.alt||[])].filter(Boolean);
  return left.some(x=>right.some(y=>compatible(x,y,word)));
 }
 const reviewedSourceGlossPairs=new Set([
  ['KRU08370','J00009','desparing of recovering a lost object','despairing of recovering a lost object, resignation'],
  ['KRU15837','Q01517','to declare ownerless','to declare free, to renounce ownership, declare a property ownerless'],
  ['KRU14478','P00680','a symbolical act by which the legal fiction of community or continuity is established','‘Erub, a symbolical act by which the legal fiction of community'],
  ['KRU09880','K01324','to work with zeal','to adapt one’s self, to work with zeal and conscientiousness'],
  ['KRU16236','R00053','to raise the fingers as a signal','to raise one or more fingers'],
  ['KRU14845','P01349','trough for kneading etc.','trough, tub, kneading trough'],
  ['KRU05871','E00517','marking out the road to the city of refuge','marking out the road'],
  ['KRU05204','D00689','pricking pain in the eye','pricking pain'],
  ['KRU05265','D00765','an elevated spot on the hearth','an elevated spot'],
  ['KRU01971','A03028','long bedside','long board, longside of bedstead, bedside'],
  ['KRU01236','A01891','diagonal','diagonal line, diameter'],
  ['KRU02095','A03220','in accident','accident, occurrence'],
  ['KRU07529','H01646','to squeeze','to squeeze into'],
  ['KRU09370','K00616','in what manner? how?','how?, in what manner?, in what respect?'],
  ['KRU16649','S00025','artificial foot','a piece of wood hollowed out for the stump of a leg, a sort of artificial foot'],
  ['KRU17729','S02038','covered with a crust of sediments','covered with a crust'],
  ['KRU17738','S02061','formation of a crust','formation of a light crust'],
  ['KRU01645','A02519','van-guard','forerunner, the commander’s van-guard'],
  ['KRU01430','A02164','of Antiochia','Antiochian, native of Antiochia, resident of A'],
  ['KRU16409','R00377','with lang dependent ears','a goat with long hair lumps and long, dependent ears'],
  ['KRU16142','Q02074','single share of the heir, opp. to the double share of the first-born son','the plain heir’s right, single share'],
  ['KRU07518','H01630','a pap made of fruits and spices with wine (used as sauce on the Passover-night)','a pap made of fruits and spices with wine or vinegar'],
  ['KRU09233','K00422','a dish consisting of sour milk, bread and salt','a preserve consisting of sour milk, bread-crusts and salt'],
  ['KRU18341','T00991','to bore through','to bore'],
  ['KRU18343','T00995','to press, to crush','to press, crush'],
  ['KRU18343','T00995','to be squeezed','to be squeezed, crushed'],
  ['KRU18344','T00995','to join','to join closely, to place in rows; to pave with blocks'],
  ['KRU18356','T01039','to shape','to form the limbs of an embryo, shape'],
  ['KRU18361','T01057','bank','alluvial ground, bank'],
  ['KRU18367','T01065','having power, entitled to','having power, empowered, entitled to, permitted'],
  ['KRU18387','T01083','to have power','to have power, be permitted, dare'],
  ['KRU18387','T01083','to lend; to claim a debt','to claim power over, to claim a debt; to lend'],
  ['KRU18388','T01084','creditor','money-lender, pressing creditor'],
  ['KRU18392','T01089','to weaken','to weaken, break the force of'],
  ['KRU18392','T01089','to be weakened','to be relaxed, weakened'],
  ['KRU18392','T01090','to weaken','to loosen, weaken'],
  ['KRU18392','T01090','to be weakened','to be lax, weakened'],
  ['KRU18393','T01091','to be marked, to be engraven','to be marked, engraven'],
  ['KRU18394','T01091','to mark, to draw','to mark, draw'],
  ['KRU18396','T01102','wickedness','wickedness, guilt'],
  ['KRU18399','T01111','to be crushed','to be stamped upon, be crushed'],
  ['KRU18405','T01122','to bubble, to boil','to bubble, boil, be hot'],
  ['KRU18407','T01126','irascible','hot-tempered, irascible'],
  ['KRU18409','T01130','clemency','indulgence, clemency'],
  ['KRU18410','T01132','effervescence','effervescence, scum, foam'],
  ['KRU18413','T01138','to weld','to join, weld, rivet'],
  ['KRU18416','T01144','to tremble','to tremble, be startled'],
  ['KRU18417','T01145','to store, to cellar','to store'],
  ['KRU18418','T01146','to strike, to knock (at the door)','to knock'],
  ['KRU18419','T01148','to tremble','to tremble, shake'],
  ['KRU18420','T01149','to be frightened','to shake, be frightened, afraid'],
  ['KRU18424','U00003','to absorb, to imbibe','to draw water; to attract, absorb, imbibe'],
  ['KRU18424','U00003','to draw','to draw water; to attract, absorb, imbibe'],
  ['KRU18428','U00008','teak-tree','teak'],
  ['KRU15729','Q01325','to be sculptured','to be hewn, sculptured'],
  ['KRU15729','Q01325','to be made unfit','to be disqualified, made unfit, declared unfit'],
  ['KRU15730','Q01325','to chip, to trim','to cut, chip, hew, trim'],
  ['KRU15730','Q01325','to cut off dry twigs','to cut off dry twigs, to trim.'],
  ['KRU15733','Q01328','lath','chip, lath'],
  ['KRU15734','Q01330','disqualification','condition of unfitness, disqualification'],
  ['KRU15738','Q01337','caterer','caterer, purveyor'],
  ['KRU15744','Q01350','to divide','to divide, split, interrupt'],
  ['KRU15744','Q01350','to recite a Bible verse','to recite a verse'],
  ['KRU15744','Q01350','to assign','to apportion, assign; to provide; to promise, agree'],
  ['KRU15744','Q01350','to cease','to be cut off; to cease, be stopped'],
  ['KRU15744','Q01350','to interrupt','to interrupt; to cause to cease; to leave off; to pause'],
  ['KRU15746','Q01350','to cut to pieces','to cut down, ruin; to cut to pieces'],
  ['KRU15746','Q01350','to form a partition','to separate, sever connection; to form a partition'],
  ['KRU15746','Q01350','to pause','to interrupt; to cause to cease; to leave off; to pause'],
  ['KRU15747','Q01351','to decide','to decide, adjudge'],
  ['KRU15748','Q01352','piece, remainder','detached piece, remainder.'],
  ['KRU15750','Q01353','part','detached part.—Pl.'],
  ['KRU15750','Q01353','decision','decision, decree'],
  ['KRU15753','Q01360','parties','divisions, parties'],
  ['KRU15758','Q01379','to cry','to cry, bleat, low'],
  ['KRU15759','Q01380','cry','cry, exclamation, proclamation'],
  ['KRU15761','Q01382','noisy woman','noisy, quarrelsome woman'],
  ['KRU15768','Q01393','to crumble','to crush, crumble'],
  ['KRU15768','Q01393','to pierce, to penetrate','to spread; to pierce, penetrate'],
  ['KRU15778','Q01412','papyrus','papyrus, linen made of papyrus'],
  ['KRU15785','Q01424','unwalled place','open, unwalled place.'],
  ['KRU15786','Q01425','joy','breaking forth, joy'],
  ['KRU15788','Q01426','to save','to rescue, save'],
  ['KRU15791','Q01430','bright','bright, sparkling'],
  ['KRU15793','Q01432','lath, board','board'],
  ['KRU15795','Q01435','splitting','splitting, cracking'],
  ['KRU15796','Q01436','to split, to divide','to split, divide'],
  ['KRU15796','Q01436','to branch off','to split, divide, branch off; to peel, lay bare'],
  ['KRU15797','Q01436','to divide','to split, divide, branch off; to peel, lay bare'],
  ['KRU15798','Q01439','to split, to crack','to split, crack'],
  ['KRU15798','Q01439','to be crushed','to be split, squeezed open, crushed; to be wounded'],
  ['KRU15800','Q01444','burst fruits','burst fruits, fruits that fell off in an unripe state and were placed in the sun to ripen'],
  ['KRU15801','Q01449','to give in charge, to deposit','to give in charge, entrust, deposit'],
  ['KRU15801','Q01449','to be remembered','to be visited, remembered, decreed upon'],
  ['KRU15801','Q01449','to be commanded','to be commanded, commissioned'],
  ['KRU15802','Q01449','to command','to command, order'],
  ['KRU15804','Q01453','last will','order, last will'],
  ['KRU15810','Q01474','to open','to break through, open'],
  ['KRU15810','Q01474','to watch, to care','to guard, watch, care'],
  ['KRU15818','Q01493','to peel','to split, peel'],
  ['KRU15825','Q01502','to burst','to split; to burst; to break forth, escape'],
  ['KRU15826','Q01502','to split','to split, break open'],
  ['KRU15826','Q01502','to ravel out, to strip','to strip, pluck, ravel out'],
  ['KRU15826','Q01502','to raise the market-prices arbitrarily','to break up, unsettle the market, to raise prices arbitrarily, create a panic'],
  ['KRU15827','Q01502','to burst','to split; to burst; to break forth, escape'],
  ['KRU15828','Q01503','to make known','to let go forth, issue, make known'],
  ['KRU15830','Q01507','coil, clue of thread','coil, clue of thread, of rope'],
  ['KRU15831','Q01508','idleness','hindrance, enforced idleness'],
  ['KRU15832','Q01511','to loosen','to drive a wedge in; to loosen, shake'],
  ['KRU13037','N01308','the office of the Nasi','the office of the Nasi, the house of the Nasi'],
  ['KRU13041','N01312','biting','biting, bite'],
  ['KRU13043','N01313','falling off','falling off, chopping off; dropping'],
  ['KRU13053','N01328','to fall off','to slip off, fall off'],
  ['KRU13053','N01328','to let fall, to drop','to let fall, drop'],
  ['KRU13054','N01331','to rest','to take breath, to rest'],
  ['KRU13054','N01331','to recover','to recover, get well'],
  ['KRU13056','N01333','respiration','breath, respiration'],
  ['KRU13057','N01336','to blow','to blow, breathe'],
  ['KRU13058','N01341','to touch closely','to touch closely; to kiss'],
  ['KRU13058','N01342','to seal, to close','close'],
  ['KRU13060','N01345','to drop, to fall off','to drop, fall off.'],
  ['KRU13061','N01345','to let fall','to let fall, drop'],
  ['KRU13070','N01364','to distrain','to distrain, take by force'],
  ['KRU13074','N01377','breaking up','cutting out, breaking up'],
  ['KRU13080','N01387','to secrete','to cause oozing, to secrete'],
  ['KRU13081','N01387','to protest','to remonstrate, protest'],
  ['KRU13084','N01394','to fall off, to drop','to fall off, drop; to fall apart, decay; to become wearied, faint'],
  ['KRU13087','O00003','to become (filthy), unfit','to become filthy, repulsive, unfit for sacrifice.'],
  ['KRU13091','O00009','uncleanness','unclean object; uncleanness'],
  ['KRU13095','O00026','old','grey, old; elder; ancestor; scholar'],
  ['KRU13113','O00063','to be entangled','to be caught, entangled'],
  ['KRU13117','O00071','to carry, to endure','to carry'],
  ['KRU13120','O00077','cloth','a cloth'],
  ['KRU13122','O00079','Sebaste (Samaria) in Palestine','Sebaste'],
  ['KRU13123','O00080','princes','members of the imperial family, princes'],
  ['KRU13127','O00084','to think','to look for, be hopeful; to think, imagine. Part. pass'],
  ['KRU13127','O00084','to make clear','to brighten, illustrate, make clear'],
  ['KRU13128','O00085','to understand','to conclude, argue, understand; to have an idea'],
  ['KRU13128','O00085','to hope','to look for, hope; to plan, intend'],
  ['KRU13130','O00085','to trust','to look for, hope, trust'],
  ['KRU13130','O00085','to explain','to illustrate, explain'],
  ['KRU13130','O00085','to be understood, to be intelligible','to be understood, be intelligible, evident'],
  ['KRU13131','O00089','sense','understanding, plain sense'],
  ['KRU13141','O00102','idol','idol-worship;'],
  ['KRU13144','O00110','cluster of grapes','cluster'],
  ['KRU13145','O00111','property','acquisition, property'],
  ['KRU13149','O00120','to increase','to swell, rise, grow, spread, increase, thrive'],
  ['KRU13149','O00120','to enlarge','to enlarge, increase, make great; to have much, do much'],
  ['KRU13149','O00120','to be multiplied','to be multiplied; to increase'],
  ['KRU13151','O00123','great, numerous','numerous, large, great'],
  ['KRU13161','O00140','multitude','greatness, multitude'],
  ['KRU13165','O00147','to save, to treasure','to lay by, save; to treasure'],
  ['KRU13173','O00163','to plague, to afflict','to plague, afflict'],
  ['KRU13173','O00163','to suffer','to feel privation; to suffer'],
  ['KRU13174','O00166','to be locked up','to be locked up, closed'],
  ['KRU13185','O00182','head-side','the head-board of a couch, head-side'],
  ['KRU13190','O00193','to be split','to be split, cut into'],
  ['KRU11534','M01655','pestilence','pestilence, death'],
  ['KRU11535','M01656','twisted yarn','twisted yarn, cord'],
  ['KRU11576','M01727','usage','conduct, manner, usage'],
  ['KRU11579','M01730','leader','leader, director'],
  ['KRU11584','M01735','manager of the house','manager of the house, executor'],
  ['KRU11590','M01747','food','the ordinary daily food'],
  ['KRU11593','M01758','rest','rest, relief'],
  ['KRU11596','M01764','meal offering','offering; meal offering'],
  ['KRU11599','M01772','to be appointed','to be appointed, designated as deputy, to be ordained'],
  ['KRU11599','M01773','to appoint, to ordain','to appoint, ordain'],
  ['KRU11599','M01773','to designate for a share','to register, enter, designate for a share'],
  // The real reader extractor emits this complete source phrase as one meaning.
  ['KRU11599','M01773','to be counted','to be numbered, counted; to vote'],
  ['KRU11617','M01800','to withhold','to withhold, refuse, refrain'],
  ['KRU11617','M01800','to shrink from','to restrain one’s self; to shrink.'],
  ['KRU11617','M01801','to withhold','to diminish; to withhold'],
  ['KRU11617','M01801','to cease, to omit','to be diminished; to cease, omit'],
  ['KRU11617','M01801','to shrink from','to restrain one’s self; to refuse, shrink'],
  ['KRU11626','M01817','candlestick, lamp','lamp'],
  ['KRU11631','M01828','unclean','repulsive; unclean'],
  ['KRU11646','M01862','marks','low border-marks'],
  ['KRU11661','M01876','space between two columns','intercolumniation, space between two columns'],
  ['KRU11673','M01894','balance','balance, pair of scales'],
  ['KRU11685','M01917','losing courage','melting, losing courage'],
  ['KRU11693','M01934','delivery, handing','handing, delivery'],
  ['KRU11696','M01951','to make poor','to make poor, reduce'],
  ['KRU11697','M01955','Talmudic treatise','construction, Talmudic treatise'],
  ['KRU11704','M01969','nail, pin','a pointed object, nail, pin'],
  ['KRU11710','M01977','basket','sieve, basket'],
  ['KRU11716','M01991','dilemma','strait, dilemma; difficulty'],
  ['KRU11721','M02003','height','ascent, height, steps'],
  ['KRU11721','M02003','final result','final result, upshot'],
  ['KRU11722','M02005','going up','going up, procession'],
  ['KRU11723','M02006','to hand over','to hand over; to deliver, transmit.'],
  ['KRU11725','M02007','to be surrendered','to be surrendered, transmitted; to surrender one’s self'],
  ['KRU11732','M02021','melissa','Melissophyllon, melissa'],
  ['KRU07868','I00257','milt','spleen, milt'],
  ['KRU07876','I00268','grist','grist, meal'],
  ['KRU07887','I00282','to molest','to molest, provoke'],
  ['KRU07888','I00283','four-cornered','four-cornered, in a quadrangle, in a square'],
  ['KRU07901','I00303','navel','navel, umbilicus'],
  ['KRU07920','I00321','walking','walking, going errands'],
  ['KRU07926','I00330','Titus, the Roman emperor','Titus'],
  ['KRU07932','I00337','buildings with four gates','buildings with four gates, prominent mansions'],
  ['KRU07934','I00338','improvement','improvement, industrious tilling'],
  ['KRU07938','I00346','bird of prey','a bird swooping for prey, bird of prey'],
  ['KRU07948','I00359','fastening','fastening with rings'],
  ['KRU07954','I00365','rag','patch, rag;'],
  ['KRU07976','I00394','filth','filth, impurity, defilement'],
  ['KRU07977','I00396','refuse','worthless admixture in grain, refuse'],
  ['KRU07979','I00399','rock','rock, flint'],
  ['KRU07982','I00404','pearl-barley','barley-groats, pearl-barley.'],
  ['KRU07987','I00413','clapping of hands','clapping'],
  ['KRU07997','I00423','arrangement','arrangement, measurement, proportions'],
  ['KRU08007','I00438','usurpation','sovereignty, absolute rule, usurpation'],
  ['KRU08008','I00439','confusion','confusion, distraction; trouble'],
  ['KRU08008','I00439','banishment','ejection, banishment'],
  ['KRU08010','I00442','the shaking movement (of the mill)','the shaking movement'],
  ['KRU08021','I00462','to press','to press, squeeze, fit on'],
  ['KRU08023','I00462','to harness','to fasten, to harness and load'],
  ['KRU08043','I00486','moving','moving, handling'],
  ['KRU08043','I00486','migration','migration, exile'],
  ['KRU08044','I00488','homeless','an exile, homeless man'],
  ['KRU08045','I00490','to carry','to move, carry, handle'],
  ['KRU08045','I00490','to be handled','to be moved, handled; to be made restless'],
  ['KRU08046','I00491','to move','to move, shake'],
  ['KRU08046','I00491','to be exiled','to be exiled, to wander'],
  ['KRU08046','I00491','to be unsteady','to be unsteady, to be moved, to be movable'],
  ['KRU08049','I00495','young','tender, young; young man, servant'],
  ['KRU08052','I00499','pleasure','pleasure, enjoyment'],
  ['KRU08056','I00504','cloak, sheet','cover, sheet, cloak'],
  ['KRU08057','I00506','girl','young; girl'],
  ['KRU08058','I00508','to roof, to cover','to cover'],
  ['KRU08075','I00525','to be thrown','to be thrown, to be cast away'],
  ['KRU08083','I00537','sun-set','sinking, sun-set'],
  ['KRU08084','I00538','hiding place','hiding place, refuge'],
  ['KRU08095','I00554','to fill up','to fill up, stop'],
  ['KRU08098','I00559','to be mixed up','to be hidden, sunk, to be mixed up beyond recognition'],
  ['KRU08099','I00559','to be sunk','to be hidden, sunk, to be mixed up beyond recognition'],
  ['KRU08099','I00560','to sink','to sink, be covered up'],
  ['KRU08100','I00560','to bury','to cover up, bury'],
  ['KRU08102','I00561','to hide','to hide, preserve, guard'],
  ['KRU08103','I00562','to immerse','to dip, immerse'],
  ['KRU08103','I00562','to be dipped','to be dipped, to sink'],
  ['KRU08115','I00577','to be moistened','to be moistened and softened'],
  ['KRU08118','I00578','to be jealous','to be jealous, zealous, agitated'],
  ['KRU08121','I00581','to be soiled','to be soiled, defiled'],
  ['KRU08123','I00585','plate','foil, plate'],
  ['KRU05674','E00231','to oppose, to argue','dwell upon, to discuss, argue, oppose'],
  ['KRU05681','E00192','anchor','anchor, ballast'],
  ['KRU05687','E00203','admission','confession, admission'],
  ['KRU05697','E00232','existence','existence, status, condition, stability'],
  ['KRU05699','E00234','evidence','evidence, precedent, rule'],
  ['KRU05702','E00240','union','concord, union'],
  ['KRU05712','E00258','appearance','the appearance'],
  ['KRU05716','E00266','sprouting','bringing forth, sprouting'],
  ['KRU05716','E00266','expenditure, outlay','expenditure, outlay, cost; marketing'],
  ['KRU05720','E00269','hanging','making an abomination, exposure; hanging'],
  ['KRU05723','E00273','letting down','leading down, letting down; descent'],
  ['KRU05724','E00274','Herod, the king','Herod'],
  ['KRU05730','E00285','reaching over','reaching over, handing over'],
  ['KRU05738','E00298','notice','giving a debtor notice'],
  ['KRU05741','E00302','designation, preparation','preparation, designation'],
  ['KRU05747','E00310','preparing','preparing, trimming'],
  ['KRU05753','E00317','being inclined, i.e. giving a verdict according to the majority','being inclined'],
  ['KRU05757','E00322','prophetic speech','flow of words, prophetic speech'],
  ['KRU05770','E00345','paying respect','paying respect; honoring, adorning'],
  ['KRU05770','E00345','adorning','paying respect; honoring, adorning'],
  ['KRU05775','E00354','damage','injury, damage, loss; danger'],
  ['KRU05776','E00358','reeds','calamus, reeds'],
  ['KRU05779','E00362','quickly','quickly, rapidly'],
  ['KRU05809','E00410','pile','stack of grain, pile of fruits in the field'],
  ['KRU05820','E00432','trust, confidence','trust, confidence, faith'],
  ['KRU05825','E00446','half-baked','quick-baked, half-baked'],
  ['KRU05831','E00458','setting down','setting down, temporary deposit'],
  ['KRU05833','E00460','those','those, exactly those'],
  ['KRU05847','E00484','circumference','circumference, surface'],
  ['KRU05855','E00499','here','here, hither; in this case, now'],
  ['KRU05860','E00504','contradiction, incongruity of details of legal evidence','contradiction, incongruity in details of legal evidence'],
  ['KRU05862','E00506','so, thus','so, in this manner, thus'],
  ['KRU05871','E00516','preparing, designation','preparing, designation for use on the Sabbath or Holy Day'],
  ['KRU05872','E00518','putting in','carrying in, putting in'],
  ['KRU05872','E00518','coming home','entering, coming home'],
  ['KRU05883','E00536','that one there','that one there, this one;'],
  ['KRU05896','E00565','hither','hither, thither'],
  ['KRU05905','E00575','to fit','to be attached, fit closely'],
  ['KRU05908','E00580','murmuring','murmuring, rebellion'],
  ['KRU05926','E00622','to sweep','to stir up, sweep'],
  ['KRU05941','E00645','conducting (water)','conducting water through a channel'],
  ['KRU05957','E00670','driving an animal','driving'],
  ['KRU05985','E00712','divine anger','hiding of face, divine anger, refusal to answer prayer'],
  ['KRU05988','E00715','surplus','surplus; addition, increase'],
  ['KRU05996','E00723','going home','going home in the evening from labor'],
  ['KRU05999','E00726','legal evasion','trickery, legal evasion, improper means to avoid a religious duty'],
  ['KRU06002','E00730','farewell-address','farewell-address, toast on parting'],
  ['KRU06009','E00748','distinction','distinction, peculiarity, use of the word'],
  ['KRU06010','E00749','interval','separation, interruption, interval'],
  ['KRU06016','E00758','cancellation','cancellation, release from debt.'],
  ['KRU06018','E00762','invalidation','invalidation, declaring void;'],
  ['KRU06021','E00765','province','lieutenancy, provincial government, province'],
  ['KRU06026','E00772','warming','making tepid, warming'],
  ['KRU06040','E00790','letting blood','letting blood, opening a vein'],
  ['KRU06052','E00807','clapping','clapping, knocking together'],
  ['KRU06054','E00813','murderer','murderer, highway-man'],
  ['KRU06065','E00840','to meditate','to conceive in mind, to think, meditate, plan'],
  ['KRU06067','E00844','comfort','plenty, liberal provision; comfort'],
  ['KRU06071','E00854','distance, precautionary measure','distance'],
  ['KRU06078','E00865','shouting for joy','shouting'],
  ['KRU06099','E00905','authorization','authorization, authority, power of attorney'],
  ['KRU06113','E00924','Divine punishment','stretching forth of hand, Divine punishment'],
  ['KRU06116','E00928','extermination','extermination, use of the verb'],
  ['KRU06117','E00929','kind attention','putting an eye upon, paying kind attention to'],
  ['KRU06119','E00932','rubbing','smoothing, rubbing, finishing by rubbing'],
  ['KRU06125','E00938','looking','the looking down, the use of the verb'],
  ['KRU06128','E00941','prostration for prayer','prostration'],
  ['KRU02828','B00795','to produce, to mature','to produce, mature'],
  ['KRU02828','B00795','to be dedicated as first-born','to be dedicated as the first-born'],
  ['KRU02842','B00810','rags, fragments','fragments, rags'],
  ['KRU02846','B00814','to disarrange, to mix up','to mix up; to disarrange, upset, disturb'],
  ['KRU02846','B00815','to be disturbed','to be disturbed, mixed up'],
  ['KRU02870','B00843','curl, plait of hair','plait'],
  ['KRU02872','B00845','search','search, examination'],
  ['KRU02881','B00854','to be worn out, to perish','to be crumbled; to be worn out, to fail, decay, perish'],
  ['KRU02883','B00859','an amulet','phylactery, amulet'],
  ['KRU02896','B00879','rag','rag, shred'],
  ['KRU02900','B00885','bathing master','bathing master, bathing attendant'],
  ['KRU02906','B00892','to mix with all sorts of things','to mix with all sorts of things, to mix indiscriminately.'],
  ['KRU02908','B00894','balsam','balsam, aromatic gum'],
  ['KRU02912','B00900','absorption, leakage','absorption, natural loss, leakage'],
  ['KRU02914','B00901','glutton','swallower, glutton'],
  ['KRU02922','B00917','to search, to examine','to search, examine'],
  ['KRU02924','B00919','investigator','detective, investigator, searching tax-commissioner, constable'],
  ['KRU02925','B00921','reconnoitring troop','reconnoitring troop, quartermaster’s division, marauders'],
  ['KRU02979','B00946','mitigating circumstances','favorable side, mitigating circumstances'],
  ['KRU02984','B00953','building, erection','building, structure; erection'],
  ['KRU02984','B00953','skeleton','human frame, skeleton.'],
  ['KRU02986','B00955','sour, angry','sour; angry, sad.'],
  ['KRU02989','B00958','the commander’s attendants','the commander’s attendants, orderlies'],
  ['KRU02994','B00963','anger','anger, ill-humor'],
  ['KRU03017','B00976','delicacy','sweet-meat, delicacy.'],
  ['KRU03025','B00990','sour, fermenting','fermenting, sour'],
  ['KRU03026','B00991','wine turned into vinegar','fermenting wine, wine turned into vinegar'],
  ['KRU03031','B00997','base, footstool, stand','anything to tread upon; footstool, stand, base'],
  ['KRU03033','B01000','contemptible','contemned, contemptible'],
  ['KRU03049','B01018','jug, pitcher','jug, pitcher;'],
  ['KRU03057','B01022','casting bubbles','casting bubbles, bulging, bulge.'],
  ['KRU03058','B01023','to cast bubbles','to cast bubbles, to form protuberances, to bulge'],
  ['KRU03058','B01023','to swim','to struggle in the water, swim'],
  ['KRU03059','B01024','to knock at the door','to ask entrance, knock at the door'],
  ['KRU00026','A00023','displeasure','offence, displeasure'],
  ['KRU00027','A00027','of noble descent','noble descent'],
  ['KRU00051','A00071','city-gate-guards','city-gate-guards, police'],
  ['KRU00115','A00180','understanding','understanding, speculation'],
  ['KRU00120','A00190','to twist','to entangle, twist, twine'],
  ['KRU00120','A00190','to be attached','to be attached to, cling to'],
  ['KRU00125','A00200','to harden','to strengthen, harden'],
  ['KRU00138','A00226','half-done (meat)','half-done meat'],
  ['KRU00149','A00244','tie','tie, knot'],
  ['KRU00149','A00244','bundle, bunch','bunch'],
  ['KRU00155','A00254','thorn-bush','thorn, thorn-bush'],
  ['KRU00156','A00255','inside','inside, amid'],
  ['KRU00163','A00262','nut tree','nut-tree'],
  ['KRU00186','A00301','gate','outside-door, city-gate'],
  ['KRU00189','A00305','engraving','engraving, setting'],
  ['KRU00197','A00324','protection','protection, guard'],
  ['KRU00199','A00325','pear','pear, pear-tree'],
  ['KRU00201','A00332','wing','wing, pinion.'],
  ['KRU00211','A00344','of superior quality','fit for storage, of superior quality'],
  ['KRU00242','A00393','to throw','to swing, throw, pitch'],
  ['KRU00249','A00400','red','red, full of sap, fresh'],
  ['KRU00283','A00456','glory','glory, distinction'],
  ['KRU00317','A00493','staying under the same roof with an unclean object','staying under the same roof'],
  ['KRU00319','A00498','a species of dates','a species of late and inferior dates'],
  ['KRU00349','A00533','pure gold','pure gold, unalloyed'],
  ['KRU00357','A00544','rim','border of a vessel, rim'],
  ['KRU00360','A00548','heap','heap of stones, stone-hill'],
  ['KRU00376','A00572','pestle','a crushing tool, pestle, pounding club'],
  ['KRU00402','A00604','fringes','knots, fringes'],
  ['KRU00411','A00617','the last','last, outmost'],
  ['KRU00420','A00637','knapsack, portmanteau','knapsack'],
  ['KRU00448','A00685','substance','substance, bulk,'],
  ['KRU00449','A00686','leaven','the leaven, flour used for leaven'],
  ['KRU00454','A00693','receipt','receipt, discharge'],
  ['KRU00457','A00701','artisan','skilled, artist, artisan, professional cook, architect'],
  ['KRU00462','A00708','handicraft','skill, handicraft, trade.'],
  ['KRU00515','A00801','opium','poppy-juice, opium'],
  ['KRU00541','A00849','nettle','brier, nettle'],
  ['KRU00549','A00858','a disease of the tongue','a disease of the tongue, rana'],
  ['KRU00551','A00866','rose-wine','vin-aux-roses, rose-wine'],
  ['KRU00584','A00913','evening','evening, night'],
  ['KRU00590','A00924','shoemaker','worker in leather, saddler, shoemaker'],
  ['KRU00594','A00931','inn','night’s lodging, inn.'],
  ['KRU00599','A00942','sitting','sitting down, sitting'],
  ['KRU00602','A00944','owl','night-bird, owl'],
  ['KRU11703','E00635','softening','melting, softening'],
  ['KRU03578','C00617','hump, height','hump'],
  ['KRU03629','C00640','blasphemy','blasphemy, reviling'],
  ['KRU03783','C00540','cut wool','wool-shearing'],
  ['KRU03931','C00509','wheat flour of the second course','wheat flour of the second course, dark flour'],
  ['KRU03950','C00532','circumciser','circumciser, surgeon.'],
  ['KRU03955','C00537','to be cut, to be shorn, to be trimmed','to be cut, trimmed, shorn.'],
  ['KRU03956','C00537','to cut, to shear','to cut, shear'],
  ['KRU03956','C00538','to cross, to pass','to cross, pass'],
  ['KRU03958','C00541','to go out of one’s way','to pass, go out of one’s way'],
  ['KRU03985','C00568','to cut branches off, to tap','to cut branches off'],
  ['KRU03989','C00573','to be decreed','to be decreed, ordained'],
  ['KRU03990','C00574','to cut, to split','to cut, split'],
  ['KRU03994','C00578','sheep in folds, flock','sheep in folds, fold, flock'],
  ['KRU04003','C00590','to laugh, to jest','to laugh, jest'],
  ['KRU04022','C00610','top, back','back, top'],
  ['KRU04040','C00629','a bitter herb, worm-wood','worm-wood, bitter herb'],
  ['KRU04043','C00631','full of incisions','full of incisions, wrinkled'],
  ['KRU04048','C00638','ravines','valleys, ravines'],
  ['KRU04055','C00645','one whose hand or fingers are cut off or stumped','one whose hand or fingers are cut off'],
  ['KRU04058','C00648','flame','flame, light'],
  ['KRU04059','C00649','pond','cavity, pond'],
  ['KRU04061','C00652','flame-red','flame-colored'],
  ['KRU04067','C00659','inhabitants of Coptos (Upper Egypt)','inhabitants of Coptos'],
  ['KRU04080','C00673','haughty, proud','haughty, proud man'],
  ['KRU04082','C00675','pride','pride, haughtiness'],
  ['KRU04088','C00682','tapping','cutting, tapping'],
  ['KRU04099','C00690','to attack, to fight','to attack, fight'],
  ['KRU04108','C00700','to manifest power, to treat with vigor','to manifest power, treat with rigor'],
  ['KRU04117','C00714','adultery','adultery, whoredom'],
  ['KRU04119','C00717','clapper of a bell','ball, clapper of a bell'],
  ['KRU04132','C00726','the glowing horizon','flashes, the glowing horizon'],
  ['KRU04145','C00741','the use of letters for their numerical value (in homiletic interpretation)','the use of letters for their numerical value; homiletic interpretation based on the numerical value of letters'],
  ['KRU04150','C00746','to cover, to protect','to cover, surround with; to protect'],
  ['KRU04173','C00777','side, neighbourhood','neighborhood, side'],
  ['KRU04174','C00778','agony of death','agony of death, dying stage'],
  ['KRU04175','C00779','a large vessel which turned out defective','a large vessel which turned out defective or unwieldy'],
  ['KRU04185','C00791','embracing','embracing, hugging'],
  ['KRU04186','C00792','rim, railing','railing, rim'],
  ['KRU04199','C00803','for, as a consequence','as a consequence, for'],
  ['KRU04200','C00805','lime','lime, plaster.'],
  ['KRU04201','C00806','arrow','projectile, arrow'],
  ['KRU04203','C00806','projectile','projectile, arrow'],
  ['KRU04212','C00820','provocation, stirring up','instigation, provocation, stirring up'],
  ['KRU05829','E00659','calculation of proportions','mark; calculation of proportions'],
  ['KRU05838','E00695','banqueting (around the table)','placing the divans around the table;'],
  ['KRU05894','E00559','these, those','these, those, these things'],
  ['KRU05911','E00586','doing late','doing late, procrastination'],
  ['KRU05919','E00607','belt, girdle','belt'],
  ['KRU05921','E00611','melancholic, confused in mind','confused in mind, delirious'],
  ['KRU05927','E00625','sweepings','sweepings, refuse'],
  ['KRU05944','E00653','objection','intervention, objection'],
  ['KRU05944','E00678','pleasure, benefit','enjoyment, pleasure, benefit'],
  ['KRU05954','E00675','to enjoy, to profit','to be pleased, to enjoy, to profit'],
  ['KRU05955','E00675','to benefit, to cause to share','to benefit, to entertain, to cause to share'],
  ['KRU05959','E00673','putting down','putting down, depositing, laying down'],
  ['KRU05984','E00711','enticement','seduction, enticement'],
  ['KRU05987','E00714','testimony','testimony, deposition'],
  ['KRU05991','E00716','wrapping, throwing over one’s shoulders','throwing over one’s shoulders, wrapping'],
  ['KRU05993','E00719','placing, appearance','placing, being placed, appearance'],
  ['KRU05994','E00724','first stage of sexual connection','sexual contact, the first stage of sexual connection'],
  ['KRU06004','E00736','displacing','upturning, displacing'],
  ['KRU06007','E00741','to turn','to turn, change'],
  ['KRU06014','E00755','interruption, ceasing','ceasing, interruption, interval'],
  ['KRU06019','E00763','governor','governor, lieutenant'],
  ['KRU06024','E00769','flaying','stripping, flaying'],
  ['KRU06033','E00786','laying out of mattresses, carpets','making a couch, laying out of mattresses, carpets'],
  ['KRU06041','E00791','burning on the altar','letting rise in smoke, burning on the altar'],
  ['KRU06049','E00800','going round','surrounding, going round'],
  ['KRU06055','E00814','execution by decapitation','execution by decapitation with a sword'],
  ['KRU06056','E00817','habit, fluency','habit;'],
  ['KRU06056','E00817','leading to','leading to, occasion for'],
  ['KRU06070','E00853','washing','washing, bathing'],
  ['KRU06074','E00858','here is, behold','behold, here is'],
  ['KRU06080','E00867','grits','grits, polenta'],
  ['KRU06085','E00876','removal','lifting, removal'],
  ['KRU06097','E00899','lecture, discourse','discourse'],
  ['KRU06101','E00909','giving back','restoring, giving back'],
  ['KRU06107','E00916','getting up early','getting up early; early work, study'],
  ['KRU06112','E00923','early rising','early rising, early morning hour'],
  ['KRU06121','E00934','plenty','plenty, liberality'],
  ['KRU06130','E00946','cutting off','knocking off, cutting off'],
  ['KRU06138','E00957','untying','untying, loosening'],
  ['KRU06178','F00041','curtain','door-curtain, curtain'],
  ['KRU06185','F00055','debility','senility, debility'],
  ['KRU06186','F00056','remnant','rest, remnant'],
  ['KRU06190','F00071','meeting','meeting, appointment'],
  ['KRU06206','F00109','a certain pastry','certain pastry, tart'],
  ['KRU06207','F00115','to forgive','to be indulgent, forgive'],
  ['KRU06769','H00348','something sweet','something sweet, sweetness'],
  ['KRU06797','H00397','one of the five books of Moses','Ḥomesh, one of the five books of Moses'],
  ['KRU06813','H00418','to cleanse, to rub','to rub, cleanse'],
  ['KRU06827','H00443','to make clear, to make evident','to make clear, evident'],
  ['KRU06847','H00487','to be affected','to feel pain, be affected'],
  ['KRU06867','H00525','to see','to discern, see'],
  ['KRU06883','H00550','to nip off','to cut off, nip off'],
  ['KRU06886','H00553','to be presumed, to be known for','to be presumed, be held for, be known for'],
  ['KRU06886','H00554','to take possession','to take possession, to claim possession'],
  ['KRU06890','H00561','to go around','to surround, go around'],
  ['KRU06918','H00608','to dig, to hollow out','to dig, hollow out'],
  ['KRU06930','H00631','sin, misconduct','sin, misconduct, failing'],
  ['KRU06936','H00639','to be snatched','to be snatched, hurried'],
  ['KRU06939','H00644','to strike','to whip, strike'],
  ['KRU06945','H00653','loved object','love; loved object'],
  ['KRU06962','H00673','lying-in-woman','lying-in woman, woman in confinement.'],
  ['KRU07008','H00765','redemption of sacred objects','redemption of sacred objects, secularization'],
  ['KRU07009','H00766','outsider, stranger, non-priest','outsider, stranger, non-priest, non-Israelite'],
  ['KRU07034','H00803','fermentation, becoming sour','becoming sour, fermentation, leavening'],
  ['KRU07097','H00902','concluding formula of a benediction in the prayer','the formula with which a prayer closes, concluding benediction'],
  ['KRU07101','H00915','to fish with the angle','to insert a hook, to fish with the angle, to fasten'],
  ['KRU07578','H01733','potter’s clay','potter’s clay, clay-ground.'],
  ['KRU07583','H01740','to revile','to blaspheme, revile'],
  ['KRU07583','H01740','to be quick','to be quick, be early'],
  ['KRU07586','H01749','to cut a trench','to dig a cavity, to cut a trench'],
  ['KRU07589','H01758','kernel, stone of a fruit','stones of a fruit'],
  ['KRU07591','H01760','to gnash the teeth','to gnash, grind the teeth'],
  ['KRU07593','H01767','to set free','to be set free'],
  ['KRU07596','H01778','to make deaf','to deafen, make deaf'],
  ['KRU07597','H01779','to be entangled','to be entangled, confounded'],
  ['KRU07607','H01804','stillness, secret','whispering, stillness, secret'],
  ['KRU07621','H01826','to be silent','be silent, quiet'],
  ['KRU07621','H01827','to feel','to feel, suffer'],
  ['KRU07631','H01847','to be dark','to become dark'],
  ['KRU07632','H01847','to darken','to darken, obscure'],
  ['KRU07633','H01846','to spare, withold','to spare, withhold'],
  ['KRU07645','H01865','to bandage, to saddle','to bandage, saddle, harness'],
  ['KRU07649','H01868','to take into consideration','to apprehend, take into consideration'],
  ['KRU07649','H01868','to feel pain','to feel heavy, feel pain'],
  ['KRU07660','H01881','to put down','to put down, rest'],
  ['KRU01321','A02010','because of','on account of, for the sake of'],
  ['KRU01323','A02014','balance','balances, scales'],
  ['KRU04930','D00329','conclusion','evidence by conclusion, exact meaning'],
  ['KRU04949','D00356','suite','a suite of graded officers'],
  ['KRU06145','F00013','certainty','certainties'],
  ['KRU06236','G00051','the place in the field where manure is piled up','the place in the field where foliage is piled up'],
  ['KRU07873','I00263','to squeeze','to squeeze into, fasten to'],
  ['KRU07988','I00414','care-taking','nursing, attendance, care'],
  // First conservative tranche from the same-headword candidate review.
  ["KRU00026","A00023","displeasure","offence, displeasure"],
  ["KRU00086","A00133","mourning","mourning time, mourning ceremonies"],
  ["KRU00115","A00180","understanding","understanding, speculation"],
  ["KRU00120","A00190","to twist","to entangle, twist, twine"],
  ["KRU00156","A00255","inside","inside, amid"],
  ["KRU00178","A00288","cataract, waterfall","cataract, cascade"],
  ["KRU00189","A00305","engraving","engraving, setting"],
  ["KRU00197","A00324","protection","protection, guard"],
  ["KRU00201","A00332","wing","wing, pinion"],
  ["KRU00242","A00393","to throw","to swing, throw, pitch"],
  ["KRU00319","A00498","a species of dates","a species of late and inferior dates"],
  ["KRU00333","A00513","of aaronic (priestly) parentage","of priestly parentage, aaronide"],
  ["KRU00357","A00544","rim","border of a vessel, rim"],
  ["KRU00358","A00545","basin","something rounded basin, disk"],
  ["KRU00360","A00548","heap","heap of stones, stone-hill"],
  ["KRU00363","A00552","a notchy knife","a knife having notches"],
  ["KRU00393","A00914","to make noise","to blow vehemently, make noise, shout"],
  ["KRU00407","A00610","wasps","a species of bees, wasps"],
  ["KRU00411","A00617","the last","last, outmost"],
  ["KRU00448","A00685","substance","substance, bulk,"],
  ["KRU00462","A00708","handicraft","skill, handicraft, trade."],
  ["KRU00463","A00712","a piece of raw meat","a thick piece of meat, a piece which can be eaten raw after pressing"],
  ["KRU00470","A00721","lobe","lobe of the lungs"],
  ["KRU00471","A00722","overreaching","imposition, overreaching, fraudulent representation"],
  ["KRU00472","A00725","oppression","oppression, tyranny"],
  ["KRU00478","A00733","really","really! verily!"],
  ["KRU00481","A00738","of the town Oni","of Oni"],
  ["KRU00484","A00746","oppression","oppression, wrong"],
  ["KRU00489","A00753","compulsion","compulsion, force; unavoidable interference, accident"],
  ["KRU00541","A00849","nettle","brier, nettle"],
  ["KRU00549","A00858","a disease of the tongue","a disease of the tongue, rana"],
  ["KRU00550","A00904","time-piece","horologe, time-piece"],
  ["KRU00584","A00913","evening","evening, night"],
  ["KRU00590","A00924","shoemaker","worker in leather, saddler, shoemaker"],
  ["KRU00599","A00942","sitting","sitting down, sitting"],
  ["KRU00606","A00962","prohibition, warning","forewarning, prohibition"],
  ["KRU00610","A00972","God’s name","the Divine Name, Tetragrammaton"],
  ["KRU00629","A00993","uncle","father’s brother, uncle"],
  ["KRU00636","A01023","to join","to join; to sew together"],
  ["KRU00638","A01001","possession","possession, property"],
  ["KRU00651","A01030","resurrection","reanimation, resurrection"],
  ["KRU00668","A01055","the other","another, the other, later, last"],
  ["KRU00670","A01059","another","another, something besides"],
  ["KRU00675","A01068","clasp","ring, hook, clasp"],
  ["KRU00711","A01134","indeed","indeed, to be sure"],
  ["KRU00761","A01204","seam","the act of stitching together seam"],
  ["KRU00762","A01205","delay","delay, detention"],
  ["KRU00774","A01221","dam","obstruction, dam"],
  ["KRU00783","A01232","through","by the way of, through"],
  ["KRU00796","A01248","where?","where now?"],
  ["KRU00797","A01249","there is","there is, there are"],
  ["KRU00802","A01253","combustion","consumption, combustion"],
  ["KRU00818","A01277","verdict","record, bill of indictment, sentence stating the crime, verdict"],
  // Additional high-confidence full-corpus candidates reviewed against exact source senses.
  ["KRU04251","C00864","an oath by implication (the rule permitting the court to insert in an oath an affirmation to which the person concerned could not have been compelled directly)","the rule permitting the court to insert in an oath an affirmation to which the person concerned could not have been compelled directly; an oath by implication"],
  ["KRU04661","C01413","sounder, one carrying the sounding pole in advance of the ship","one carrying the sounding pole in advance of the ship, sounder."],
  ["KRU03651","C00210","rope, chain, fringe, plat of hair","rope, chain, plat of hair, fringe"],
  ["KRU03758","C00313","heap, the difference between stricken and heaped measure","the heap, the difference between stricken and heaped measure"],
  ["KRU04613","C01346","pulling, dragging (moving an object without lifting)","dragging, pulling, moving an object without lifting"],
  ["KRU05869","E00514","hiding (the appointment of witnesses to lie in wait)","hiding, the appointment of witnesses to lie in wait"],
  ["KRU02864","B00834","poles for carrying burdens to market","poles for carrying burdens to market;"],
  ["KRU03297","B01207","clear, bright, certain, firm,","clear, bright; certain, firm"],
  ["KRU03690","C00252","to heap, to put up stacks of grain","to heap up, to put up stacks of grain"],
  ["KRU04611","C01340","scraping, removal of coal and ashes","removal of coal and ashes, scraping"],
  ["KRU05213","D00700","shoe made of twisted reeds","a shoe made of twisted reeds"],
  ["KRU11047","M00858","to wipe off, to blot out","to wipe off, blot out"],
  ["KRU12275","M03066","cast metal, molten image","cast metal; molten image"],
  ["KRU13221","O00234","calf (the fleshy part of the leg)","the fleshy part of the leg, calf."],
  ["KRU16527","R00585","to observe closely, to define exactly","to observe closely; to define exactly"],
  ["KRU17416","S01426","to make thin, to weaken, to plane","to plane, make thin, weaken"],
  ["KRU17612","S01806","to be set aside, to be made unavailable","to be set aside, be made unavailable"],
  ["KRU18656","U00372","to cause to swim, to teach swimming","to cause to swim, teach swimming"],
  ["KRU03260","B01160","foreign, external, not belonging to","external, foreign, not belonging to"],
  ["KRU03320","B01236","to hollow out, to perforate","to hollow out, perforate"],
  ["KRU03441","B01372","flesh, meat, body","body, flesh, meat"],
  ["KRU03524","C00050","to be high, to grow proud","to be high; to grow proud"],
  ["KRU03607","C00156","luck, genius, godhead","luck; genius, godhead"],
  ["KRU03613","C00166","to cut off, to level","to cut off, level"],
  ["KRU03661","C00225","to plait, to dress the hair","to plait, dress the hair."],
  ["KRU03670","C00231","to lop off, to stump","to lop off, stump"],
  ["KRU03777","C00335","surface, color, resemblance","surface, color; resemblance"],
  ["KRU03886","C00457","person, body, self","body, person, self"],
  ["KRU03932","C00510","a Goth, servant, body-guard","a Goth; servant, body-guard."],
  ["KRU04029","C00619","strong, hero, giant","strong; hero; giant"],
  ["KRU04049","C00639","that which grows out of a stump","that which grows out of a stump;"],
  ["KRU04085","C00679","shearing, wool cut or to be cut","shearing; wool cut"],
  ["KRU04138","C00730","bright polished surface","bright, polished surface"],
  ["KRU04255","C00869","to bring about, to cause","to bring about, cause"],
  ["KRU04366","C01002","to contract, to shrink, to be tight","to contract, shrink, be tight"],
  ["KRU04505","C01196","the long portion of the) wing","the long portion of the wing"],
  ["KRU04564","C01268","to scrape, to scratch, to comb","to scratch, scrape, comb"],
  ["KRU04602","C01321","to incite, to let loose","to incite, let loose"],
  ["KRU04625","C01359","arm, elbow. cubit","arm, elbow, cubit"],
  ["KRU04638","C01380","to shave, to cut the hair","to shave, cut the hair"],
  ["KRU04644","C01392","to drag, to move without lifting","to drag, to move without lifting;"],
  ["KRU04644","C01392","to cause, to affect, to carry with it","to carry with it, to cause; to affect"],
  ["KRU04816","D00233","to groan, to feel pain","to feel pain, groan"],
  ["KRU06051","E00804","drawing nigh (for attack)","drawing nigh for attack"],
  ["KRU06085","E00876","separating (the priest’s gift)","separating the priest’s gift"],
  ["KRU06293","G00161","to shrink, to appear small","to shrink; to appear small"],
  ["KRU07322","H01264","supplied with an application of Henna","supplied with an application of Henna;"],
  ["KRU09532","K00816","worthy, able, adequate","adequate, able, worthy"],
  ["KRU10153","L00343","a stake fastened in the ground","leḥi, a stake fastened in the ground"],
  ["KRU10162","L00358","moisture, juice, vitality","moisture, juice; vitality"],
  // Third reviewed tranche: high-confidence source gloss pairs from the corpus queue.
  ["KRU04644","C01392","to saw, to split","to saw, split"],
  ["KRU04750","D00076","to lead, to drive","to lead, drive"],
  ["KRU04820","D00170","to flow, to drip","to flow, drip"],
  ["KRU04858","D00222","menstruating woman","a menstruating woman"],
  ["KRU04948","D00355","haughty leader","a haughty leader"],
  ["KRU05002","D00431","pressure, squeezing","squeezing, pressure"],
  ["KRU05194","D00676","double price","a double price"],
  ["KRU05287","D00828","to draw, to raise","to draw, raise"],
  ["KRU05527","D01098","threshing time","threshing, threshing time"],
  ["KRU05596","E00029","to singe, to parch","to singe, parch"],
  ["KRU05753","E00317","perversion (of justice)","perversion of justice"],
  ["KRU05807","E00406","brine (for pickling)","brine for pickling"],
  ["KRU06451","G00477","to drip, to flow","to drip, flow"],
  ["KRU06496","G00544","song, music","music, song"],
  ["KRU06691","H00202","eleven, the eleventh","eleven, eleventh"],
  ["KRU07200","H01075","to wash, to rinse","to wash, rinse"],
  ["KRU07216","H01098","to change, to exchange","to change, exchange"],
  ["KRU07216","H01098","to be exchanged, to be mixed up","to be exchanged, mixed up"],
  ["KRU07229","H01116","field, lot","lot, field"],
  ["KRU08184","I00660","to paste, to line","to paste, line."],
  ["KRU08586","J00278","young shoot","a young shoot"],
  ["KRU08997","K00082","to withhold, to detain","to withhold, detain"],
  ["KRU08993","K00081","to press, to squeeze","to press, squeeze."],
  ["KRU09099","K00206","window, aperture","aperture, window"],
  // Additional individually checked gloss pairs from the same headword review queue.
  ["KRU04384","C01035","entire destruction","entire destruction, extermination"],
  ["KRU04405","C01063","to decide, to determine","to conclude, determine, decide."],
  ["KRU04644","C01392","to scratch, to scrape","to scratch, scrape, shave"],
  ["KRU03779","C00339","to carry across, to bring on","to carry across"],
  ["KRU03779","C00339","to cross","to cross, pass"],
  ["KRU03512","C00074","to be fined","to be taxed, fined"],
  ["KRU04407","C01064","to finish","to finish; to consume"],
  ["KRU04542","C01242","to be excited","to be excited, impatient"],
  ["KRU07216","H01098","to reverse","to change; to reverse"],
  ["KRU04644","C01392","to drag, to move without lifting","to drag"],
  ["KRU08993","K00081","to pave","to pave, grade a road"],
  ["KRU04405","C01063","to finish, to complete","to complete, end"],
  ["KRU04308","C00927","to go into exile, to diasppear","to go into exile, go away, disappear"],
  ["KRU07216","H01098","to change, to exchange","to exchange, barter"],
  ["KRU04644","C01392","to be dragged, to be pulled","to be dragged, pulled"],
  // Fourth review tranche: 51 exact/near-exact gloss alignments from the real-reader inventory.
  ["KRU12464","N00336","to twist, to twine, to weave","to twist, twine; to weave"],
  ["KRU15801","Q01449","to give in charge, to deposit","to give in charge, deposit"],
  ["KRU16736","S00192","to prepare the the water of lustration","to prepare the water of lustration"],
  ["KRU16785","S00277","lord of the world (cosmocrator)","lord of the world, cosmocrator"],
  ["KRU17536","S01690","to exterminate, to stamp out","to stamp out, exterminate"],
  ["KRU18025","T00329","room, open space","open space, room"],
  ["KRU18252","T00809","to object, to show an incongruity,","to show an incongruity; to object."],
  ["KRU19643","V00212","subspecies, secondary act","secondary act, subspecies"],
  ["KRU03437","B01367","to search, to discover","to search, discover"],
  ["KRU04944","D00344","a stuffed bag","stuffed bag"],
  ["KRU12546","N00473","relief, rest","rest, relief"],
  ["KRU01540","A02343","remedy, cure","cure, remedy"],
  ["KRU06023","A02838","crossing the Ocean","crossing the Ocean;"],
  ["KRU02897","B00881","to restrain, to muzzle","to muzzle, restrain"],
  ["KRU02923","B00918","searcher, constable","searcher; constable"],
  ["KRU03179","B01088","diminished small, less","diminished, small;"],
  ["KRU03229","B01146","thoughtlessness, levity","levity, thoughtlessness"],
  ["KRU03269","B01170","inhabitant of Barbaria","an inhabitant of Barbaria"],
  ["KRU03304","B01215","outside, rejected","outside, rejected;"],
  ["KRU03306","B01217","bung, bung-hole","bung-hole, bung"],
  ["KRU03333","B01254","stream, channel","channel, stream"],
  ["KRU02440","B01289","knee-shaped pole","a knee-shaped pole"],
  ["KRU03481","B01393","the last, the latest","the last, latest"],
  ["KRU03502","C00020","loftiness, excellence","loftiness, excellence;"],
  ["KRU03512","C00074","to collect, to tax","to collect, tax"],
  ["KRU03513","C00081","office of collectorship","collectorship, office of"],
  ["KRU03566","C00103","to knead, to stamp","to to knead, stamp"],
  ["KRU03613","C00166","to cut, to cut off","to cut, cut off."],
  ["KRU03624","C00180","great, distinguished","great, distinguished;"],
  ["KRU03646","C00204","twist table-cloth","twist, table-cloth"],
  ["KRU03658","C00219","pile, mound","pile; mound"],
  ["KRU03673","C00236","to be cut, to be mutilated","to be cut, mutilated"],
  ["KRU03674","C00237","to cut, to scrape","to cut, scrape"],
  ["KRU03705","C00263","belly, innermost","belly; innermost"],
  ["KRU03772","C00328","stem, trunk","trunk, stem"],
  ["KRU03779","C00339","to cut, to cut off","to cut, cut off"],
  ["KRU03993","C00577","piece, club","piece; club"],
  ["KRU04056","C00646","trunk, twig","trunk; twig."],
  ["KRU04308","C00927","to reveal, to uncover","to reveal, uncover"],
  ["KRU04334","C00960","to roll, to unfold","to roll, unfold"],
  ["KRU04333","C00959","to be rolled up, to be folded","to be rolled, folded"],
  ["KRU04384","C01035","concluded decision","concluded, decision"],
  ["KRU04407","C01064","to consume, to destroy","to consume, destroy"],
  ["KRU04407","C01064","to conclude, to derive","to conclude, derive"],
  ["KRU04405","C01063","to be finished, to be completed","to be finished, completed"],
  ["KRU04445","C01118","disgrace, blame","blame, disgrace"],
  ["KRU04538","C01238","to knead, to roll","to knead, roll"],
  ["KRU04542","C01242","to incite, to stir up","to incite, stir up"],
  ["KRU04613","C01346","involving, carrying with","carrying with, involving"],
  ["KRU04676","C01426","to touch, to feel","to feel, touch"],
  ["KRU04677","C01427","touch, feeling","feeling, touch"],
  ["KRU13714","O01078","to make blind","to blind, make blind"],
  ["KRU13938","O01471","execution by stoning","stoning, execution by stoning"],
  ["KRU16734","S00188","cedar wood","of cedar, cedar wood"],
  ["KRU00510","A00796","too","too, also"],
  ["KRU00821","A01281","but for","were it not, but for"],
  ["KRU01252","A01910","wherefore","why?, wherefore?"],
  ["KRU06172","F00031","woe, oh!","woe;"],
  ["KRU11752","M02059","the hollow rim of the capsule of the T’fillin through which the thong is slipped","the hollow rim of the capsule of the T’fillin of the arm through which the thong is slipped"],
  ["KRU17105","S00873","washing hands and feet prior to a priestly function in the Temple","washing hands and feet prior to a priestly function"],
  ["KRU04364","C00998","to stammer, to hesitate (to speak with an expression of uncertainty or of scruple)","to hesitate, stammer, to speak with an expression of uncertainty"],
  ["KRU03201","B01112","to search, to investigate, to find out","to search, investigate, examine, find out"],
  ["KRU05603","E00046","payment for a thing included in the bargain (and not mentioned)","payment for a thing included in the bargain"],
  ["KRU12171","M02870","the Messiah, the future redeemer of Israel","the Messiah, the future redeemer of Israel from captivity"],
  ["KRU14469","P00666","essence, main object, chief","essence, reality, main object, chief"],
  ["KRU17681","S01948","the skin-like, scaly envelope of reed","the skin-like, scaly envelope of reed, haulm"],
  ["KRU03599","C00144","heap, pile, mound","heap of stones, pile, mound"],
  ["KRU04328","C00953","stillness of wind and wave","calm, stillness of wind and wave"],
  ["KRU04621","C01352","indirect production of an effect","cause, indirect production of an effect"],
  ["KRU07667","H01893","opening made by digging","breach, opening made by digging"],
  ["KRU08296","I00812","Tripolitans, residents of Tripolis in Phenicia","Tripolitans, residents of Tripolis"],
  ["KRU11056","M00873","divided off space","divided off space, compartment"],
  ["KRU11447","M01511","place for drawing water","place for drawing water, well"],
  ["KRU12549","N00480","the smooth side of skin","the polished, smooth side of skin"],
  ["KRU12958","N01179","people gathered from different places","gathered from different places"],
  ["KRU13313","O00393","metal spike of the spear","metal spike at the butt-end of the spear"],
  ["KRU15157","Q00363","large baking oven","a stationary, large baking oven"],
  ["KRU15686","Q01241","unfit, defective, disqualified","defective, blemished, unfit, disqualified"],
  ["KRU19917","V00683","pillars of the framework of a lantern","the pillars supporting the framework of a lantern"],
  ["KRU08159","I00630","knocker, one who by rapping at the wall discovers the hidden treasure","knocker, one who by rapping at the wall discovers hidden treasures"],
  ["KRU19309","U01649","the seven letters which require crownlets in the Pentateuch scrolls","the seven letters which require crownlets"],
  ["KRU03864","C00435","spiral form, writing in spiral form","spiral form"],
  ["KRU09831","K01231","a row of vines","a row of vines in a vineyard"],
  ["KRU00419","A00635","air, space","empty space, air"],
  ["KRU01195","A01811","born in month of Elul","born in Elul."],
  ["KRU01468","A02237","of cast metal","made of cast metal"],
  ["KRU01580","A02415","military commander","military commander, general"],
  ["KRU01594","A02437","uncoined metal","uncoined metal, bulion"],
  ["KRU02386","B00269","ravenous hunger","ravenous hunger, bulimy"],
  ["KRU02510","B00579","useless talk","vain, useless talk"],
  ["KRU03035","B01003","to be sweet, pleasant","to be sweet, pleasant, pleasing"],
  ["KRU05269","D00770","levitical cleanness","purity, levitical cleanness"],
  ["KRU05472","D01078","to winnow, to scatter","to scatter, strew; to winnow"],
  ["KRU06437","G00452","privilege, benefit","advantage, privilege, benefit"],
  ["KRU06543","G00649","to be accounted, to be converted into a loan","to be converted into a loan"],
  ["KRU06557","G00671","coat of mail","coat of mail, armour"],
  ["KRU06650","H00125","to be the cause of prohibition","to be the cause of prohibition as Kilayim"],
  ["KRU06756","H00319","to come in turn","to come in turn, to occur"],
  ["KRU06828","H00444","to make evident","to make evident, to prove"],
  ["KRU07210","H01091","yolk of an egg","yolk, yellow of an egg"],
  ["KRU07397","H01406","fragment of a vessel","fragment of a vessel, potsherd"],
  ["KRU07455","H01516","to pick the teeth","to pick one’s teeth"],
  ["KRU07517","H01625","charred meat","burned, charred meat"],
  ["KRU07731","I00078","to mention explicitly","to specify, mention explicitly"],
  ["KRU07751","I00103","real surface","the pure, real surface"],
  ["KRU07798","I00156","roasted meat","roast, roasted meat."],
  ["KRU07816","I00183","secret place","secret, hiding place"],
  ["KRU08187","I00662","of secondary import","attachment, of secondary import"],
  ["KRU08257","I00759","a head cover","t’ratin, a head cover."],
  ["KRU08366","J00013","nice, right","fitting, right, nice"],
  ["KRU10459","L00715","moistening the grain before grinding","moistening the grain"],
  ["KRU10811","M00483","to make a hem","to make an edge, to hem"],
  ["KRU10826","M00517","mime, actor","mimic actor, mime"],
  ["KRU10883","M00594","a sort of state garments","state garments"],
  ["KRU11082","M00929","to blot out","to rub out, blot out"],
  ["KRU11135","M01002","place of banishment","exile, place of banishment"],
  ["KRU11137","M01006","movable goods","movable goods, chattel"],
  ["KRU11151","M01026","hidden place","hiding place, hidden place"],
  ["KRU11420","M01459","easily crushed","brittle, easily crushed"],
  ["KRU11808","M02168","Palestine (in the west of Babylonia)","the West, Palestine"],
  ["KRU11834","M02200","throwing seed","dropping, throwing seed"],
  ["KRU11959","M02452","Biblical verse","Biblical verse, text"],
  ["KRU11990","M02522","pearl; jewel","gem, jewel, pearl"],
  ["KRU11996","M02540","baker’s shovel","baker’s shovel, peel"],
  ["KRU12059","M02677","a tool for crushing bones","a tool for crushing"],
  ["KRU14281","P00361","fine rain","fine rain, drizzle"],
  ["KRU14434","P00611","chorus of lamentation","chorus of lamentation, dirge"],
  ["KRU14464","P00660","tearing loose","uprooting, tearing loose"],
  ["KRU14480","P00683","pouring from vessel to vessel","pouring from vessel to vessel, emptying"],
  ["KRU14728","P01119","an earthen vessel","a common earthen vessel"],
  ["KRU14811","P01287","mixed multitude","mixed multitude, rabble"],
  ["KRU14874","P01388","the condition of one not circumcised","uncircumcision, the condition of one not circumcised"],
  ["KRU14915","P01456","protest, claim","protest, objection, claim"],
  ["KRU15098","Q00258","money-bag, belt","money-bag, hollow belt."],
  ["KRU15198","Q00426","rash, overhasty","rash, overhasty, impetuous"],
  ["KRU15353","Q00676","public show","display, public show"],
  ["KRU15393","Q00751","separation, interruption","separation, interruption, pause"],
  ["KRU15468","Q00879","stretching forth","spreading, stretching forth"],
  ["KRU15536","Q00997","to tear off","to tear off, detach"],
  ["KRU15559","Q01045","sheet, blanket","sheet, blanket; mantle"],
  ["KRU04627","C01364","German, white man","German, one of the Caucasian race, white man"],
  ["KRU07008","H00765","the loss of priestly status","the loss of priestly status, becoming a ḥalal"],
  ["KRU08240","I00733","one deciding on defects of animals for ritual purposes","those deciding on defects of animals"],
  ["KRU10359","L00599","speaking a foreign tongue, esp. Greek","speaking a foreign tongue"],
  ["KRU12375","N00166","addressing, drawing near","drawing near, addressing, use of the root"],
  ["KRU12636","N00616","playing on a musical instrument","playing on a musical instrument; use of the root"],
  ["KRU13013","N01284","to give away in marriage","to give away in marriage; to cause to marry"],
  ["KRU13255","O00286","a woman suspected of faithlessness","faithless wife, a woman suspected of faithlessness"],
  ["KRU16320","R00203","a person with shapeless auricles","a person whose auricles are a shapeless mass"],
  ["KRU20109","V01011","to separate the priestly gift","to separate the priestly gift, to make T’rumah"],
  ["KRU10369","L00611","putting food into an animals mouth","putting food into an animal’s mouth"],
  ["KRU11655","M01872","a shoe conisting of a mere sole","a shoe consisting of a mere sole"],
  ["KRU06650","H00125","to plant one species too near another species","to narrow in, to plant one species too near another species, to produce Kilayim"],
  ["KRU03829","C00396","the stone placed on the top of a burial place","the stone placed on top of a burial cave, top-stone"],
  ["KRU10789","M00457","the flat end of the stylus, used for erasing","the flat end of the writing instrument, used for erasing"],
  ["KRU07071","H00860","strange act","a strange act, unnatural deed"],
  ["KRU07179","H01041","final decision","the priest’s final decision on leprosy"],
  ["KRU07415","H01446","a small bag","a small leather bag, valise"],
  ["KRU07440","H01492","pitcher, jug","stone pitcher, earthen jug."],
  ["KRU07533","H01654","burnt crust","burnt part of a loaf, burnt crust"],
  ["KRU07820","I00189","to cause to fly","to cause to fly, to bring on by flight"],
  ["KRU08563","J00249","former condition","former condition, original usage"],
  ["KRU08746","J00482","to take counsel","to take counsel, to deliberate, plan."],
  ["KRU08837","J00603","low, common","low, common, of little value"],
  ["KRU08892","J00683","leaving unused","allowing to dry up, leaving unused"],
  ["KRU09229","K00418","the pointed end of the writing instrument","the pointed end"],
  ["KRU09441","K00704","that is to say, this means","as though one said, that is to say, this means"],
  ["KRU10243","L00489","staying over night","night-rest, staying over night, lodging"],
  ["KRU10267","L00517","scoffing habits","scoffing habits, sneering, irony"],
  ["KRU10458","L00714","fate, luck","that which clings to a person, fate, luck"],
  ["KRU16295","R00161","to hunt, to catch","to lie in wait, hunt, catch"],
  ["KRU16680","S00078","unconditional surety","assumption of an obligation, unconditional surety"],
  ["KRU16721","S00148","neck, back","hindpart of the head with neck, neck, back"],
  ["KRU16783","S00272","pieces, clods","cut pieces, clods of earth"],
  ["KRU17288","S01206","the sound of clapping","clapping, the sound ḳish-ḳish"],
  ["KRU17342","S01291","thin skin","peel, husk; thin skin"],
  ["KRU17431","S01463","fold, wrinkle","fold, crease, wrinkle, crumple"],
  ["KRU17650","S01877","a Biblical scholar","a Biblical scholar, Bible teacher"],
  ["KRU17709","S01996","to cut into pieces","to break, cut into small pieces"],
  ["KRU17802","S02199","to become solid","to become solid, congeal, contract"],
  ["KRU17898","T00078","something remarkable","a great thing, something remarkable"],
  ["KRU18252","T00809","to tear away","to tear away, remove with force"],
  ["KRU18508","U00138","observing the Sabbath","observing the Sabbath, abstention from labor"],
  ["KRU18765","U00581","south wind","shutha, a severe south wind;"],
  ["KRU12507","N00402","pinion","feathers, pinion"],
  ["KRU13821","O01274","a species of cedar","cedar"],
  ["KRU14383","P00545","fringe","tassel, fringe"],
  ["KRU15523","Q00976","down-pillow","down, down-pillow"],
  ["KRU16209","Q02215","to seduce","to persuade, seduce"],
  ["KRU16624","R00806","loop","knot, loop"],
  ["KRU00290","A00466","of the town Adria","Adria"],
  ["KRU00425","A00644","an eye-disease","an eye-disease, itching"],
  ["KRU00425","A00645","a dry measure","measure"],
  ["KRU00580","A00911","hornet","wasp, hornet"],
  ["KRU00692","A01103","Tripolis in Syria","Tripolis"],
  ["KRU00736","A01172","chamber","an enclosure, chamber"],
  ["KRU00783","A01232","because","because, since as"],
  ["KRU00829","A01293","but for","unless, but for;"],
  ["KRU01289","A01320","mother, mamma","mother"],
  ["KRU01920","A02936","curling","curling the hair"],
  ["KRU01968","A03016","web","web, matting"],
  ["KRU01989","A03063","guest","traveler, guest"],
  ["KRU02011","A03101","long","long, prolonged"],
  ["KRU02012","A03102","length","prolongation, length;"],
  ["KRU02021","A03117","meal","morning meal"],
  ["KRU02063","A03173","rising","raising, rising"],
  ["KRU02121","A03253","chariot","chariot, vehicle"],
  ["KRU02171","A03345","sale","transaction, sale"],
  ["KRU02190","A03382","to be known","to be recognized, known"],
  ["KRU02191","A03384","preferment","partiality, preferment"],
  ["KRU02207","A03408","stove","fire-place, stove"],
  ["KRU02213","A03418","casting","smelting, casting"],
  ["KRU02220","A03426","lowliness","humiliation, lowliness"],
  ["KRU02226","A03437","forgetfulness","oblivion, forgetfulness"],
  ["KRU02796","B00777","to weep, to lament","to lament"],
  ["KRU02820","B00789","first-ripening","early, first-ripening"],
  ["KRU02867","B00837","vortex","vortex, gulf"],
  ["KRU03075","B01030","torch","torch, fire"],
  ["KRU03078","B01032","to bulge","to swell, bulge."],
  ["KRU03083","B01037","to be searched for","to be searched for, to be wanted"],
  ["KRU03083","B01037","to be hurried","to be urged, hurried"],
  ["KRU03133","B01063","to dispose of","to remove; to dispose of"],
  ["KRU03167","B01072","to search","to search, ransack"],
  ["KRU02663","B01073","swamp","swamp, pond"],
  ["KRU03195","B01107","to diminish","to diminish, lessen"],
  ["KRU03211","B01123","crossing","crossing, passing over"],
  ["KRU03216","B01128","to break through","to break through the ground"],
  ["KRU03223","B01137","to examine","to search, examine"],
  ["KRU03223","B01137","to glean","to clear, glean"],
  ["KRU04232","C00846","flock","herd, flock"],
  ["KRU04238","C00849","excrements","excrements, ordure"],
  ["KRU04243","C00855","to shave","to scrape, shave"],
  ["KRU04274","C00889","litter","litter, sedan-chair"],
  ["KRU04270","C00926","to be revealed","to be revealed; to be exposed"],
  ["KRU04326","C00951","cloak","wrapper, cloak"],
  ["KRU04349","C00979","engraving","engraving, setting"],
  ["KRU04368","C01007","reduced","contracted, reduced"],
  ["KRU04373","C01014","Gimzo, in Judea","Gimzo"],
  ["KRU04376","C01021","reed-grass","bulrushes, reed-grass"],
  ["KRU04383","C01035","perfect","finished, perfect"],
  ["KRU04390","C01043","Gamala in Galilee","Gamala"],
  ["KRU04391","C01047","large-sized (bean)","large-sized"],
  ["KRU04415","C01071","to bend","to contract, bend"],
  ["KRU04452","C01129","to rumble","to groan, rumble"],
  ["KRU05170","D00636","quarrel","contest, quarrel"],
  ["KRU05174","D00646","power","power, ability"],
  ["KRU05213","D00701","kettle","seething kettle"],
  ["KRU05234","D00725","crown","crown, rim"],
  ["KRU05119","D00737","threshing","treading, threshing"],
  ["KRU05283","D00793","male","male, man"],
  ["KRU05290","D00807","to weaken","to reduce, weaken"],
  ["KRU05308","D00828","to raise","to draw, raise"],
  ["KRU05317","D00836","fire","fire, conflagration"],
  ["KRU05298","D00843","defect","diminution, defect"],
  ["KRU05388","D00926","to shine","to shine, be bright"],
  ["KRU05393","D00933","to sigh","to sigh, sob"],
  ["KRU05412","D00946","to quench","to extinguish, quench"],
  ["KRU05417","D00952","plank","board, plank;"],
  ["KRU05469","D01026","generation","period, generation"],
  ["KRU06435","G00441","righteous","righteous, innocent"],
  ["KRU06435","G00440","not guilty","acquitted, not guilty"],
  ["KRU06436","G00455","to be acquitted","to be acquitted, be right"],
  ["KRU06473","G00507","muzzle","muzzle, bit"],
  ["KRU06485","G00523","pruning","pruning the vine"],
  ["KRU06497","G00549","music","song, music"],
  ["KRU06511","G00588","shock","shock, fright"],
  ["KRU06518","G00597","to reduce","to reduce, do little"],
  ["KRU06533","G00636","putting up","putting up, erection"],
  ["KRU06545","G00651","raising","raising, lifting up"],
  ["KRU06576","G00711","sowing","sowing, seed"],
  ["KRU06579","G00718","shower","shower, storm"],
  ["KRU06584","G00729","descendants","descendants, family"],
  ["KRU06601","H00030","company","company, party"],
  ["KRU06610","H00047","to hide","to cover, hide."],
  ["KRU07010","H00770","reverse","opposite, reverse"],
  ["KRU07010","H00770","substitute","exchange, substitute"],
  ["KRU07031","H00799","lust","desire, lust"],
  ["KRU07033","H00801","oppression","violence, oppression"],
  ["KRU07035","H00804","blush, shame","shame"],
  ["KRU07040","H00811","anger","anger, passion"],
  ["KRU07051","H00827","mercy","protection, mercy"],
  ["KRU07063","H00849","scabs","scabs, scurf"],
  ["KRU07070","H00859","partition","partition, screen"],
  ["KRU07081","H00879","contest","heated contest"],
  ["KRU07086","H00887","freedom","freedom, emancipation"],
  ["KRU07159","H01009","division","division, partition"],
  ["KRU07182","H01047","rounded","rounded, going all around"],
  ["KRU07188","H01057","substitution","replacement, substitution"],
  ["KRU07668","H01896","to decide","to decide, sentence"],
  ["KRU07673","H01900","to sign","to seal, sign"],
  ["KRU07673","H01900","to be sealed","to be sealed, stamped"],
  ["KRU07671","H01899","to close, to end","to close"],
  ["KRU07686","I00013","Tanis in Egypt","Tanis"],
  ["KRU07690","I00018","to be good","to be good, well"],
  ["KRU07691","I00019","worth","worth, valued"],
  ["KRU07709","I00050","gazelle","deer, gazelle"],
  ["KRU07731","I00076","to drown","to sink, drown"],
  ["KRU07757","I00108","to do good","to do good, to favor"],
  ["KRU07788","I00141","to plaster","to plaster, smear"],
  ["KRU07788","I00142","to squeeze","to press, squeeze"],
  ["KRU07801","I00164","shade","shade, shadow"],
  ["KRU07810","I00177","record","document, record"],
  ["KRU07820","I00189","to fly","to fly swiftly"],
  ["KRU08589","J00284","single","only, single, individual"],
  ["KRU08593","J00288","single, lonely","lonely; only one"],
  ["KRU08695","J00416","day-light","day-time, day-light"],
  ["KRU08712","J00442","twig","branch, twig"],
  ["KRU08536","J00447","suckling","suckling, child"],
  ["KRU08718","J00449","youth","childhood, youth"],
  ["KRU08752","J00500","worth","worth, valued"],
  ["KRU08756","J00505","beauty","beauty, excellence"],
  ["KRU08762","J00511","to lift up","to lift up, raise"],
  ["KRU08783","J00536","casting (metal)","casting"],
  ["KRU08785","J00538","creation","formation, creation"],
  ["KRU08791","J00546","trouble","care, trouble"],
  ["KRU08801","J00556","to burn","to burn; to be on fire"],
  ["KRU08807","J00567","fire, burning","burning"],
  ["KRU08809","J00575","honored","honored, worthy"],
  ["KRU09484","K00758","to include","to include, imply."],
  ["KRU09527","K00808","to hide","to hide, cover"],
  ["KRU09539","K00822","to wither","to wrinkle, wither"],
  ["KRU09336","K00845","assembly","crowd, assembly"],
  ["KRU09561","K00854","assembly","gathering, assembly"],
  ["KRU09565","K00857","gathering; assembly","gathering"],
  ["KRU09585","K00881","to gather in","to gather, collect; to gather in"],
  ["KRU09587","K00882","people","gathering, people"],
  ["KRU09615","K00936","to chew","to chew, gnaw"],
  ["KRU09618","K00946","to chastise","to rebuke, chastise"],
  ["KRU09349","K00947","mud","mud, mire"],
  ["KRU09635","K00964","ugliness","ugliness, repulsiveness"],
  ["KRU09646","K00981","bundle","bundle, sheaf"],
  ["KRU09668","K01024","binding","binding, collar-band"],
  ["KRU09671","K01027","to be folded up","to be folded up, doubled"],
  ["KRU10324","L00569","naught","naught, vanity"],
  ["KRU10376","L00623","to chew","to chew, masticate"],
  ["KRU10421","L00685","acquisition","purchase, acquisition"],
  ["KRU10430","L00691","bottle","bottle, flask"],
  ["KRU10138","L00692","flask","a little flask"],
  ["KRU10426","L00694","late","slow, late"],
  ["KRU10513","M00048","garment","garment, dress"],
  ["KRU10514","M00051","rejection","rejection, contempt"],
  ["KRU10520","M00060","lord, master","lord"],
  ["KRU10588","M00156","pass","ford, pass"],
  ["KRU10602","M00175","kitchen","cook-shop, kitchen"],
  ["KRU10618","M00202","shouting","threatening, shouting"],
  ["KRU10659","M00266","seat","a mortar-shaped seat"],
  ["KRU10682","M00300","cleansing","cleansing, house-cleaning"],
  ["KRU10684","M00303","property","belonging, property"],
  ["KRU11386","M01376","cushion","bolster, cushion"],
  ["KRU11387","M01377","lowliness","lowliness, humility"],
  ["KRU11388","M01379","measure","measure of capacity"],
  ["KRU11392","M01386","to bend","to bend, lower"],
  ["KRU11395","M01390","adulteration","fraud, adulteration"],
  ["KRU11411","M01430","chastisement","chastisement, rebuke"],
  ["KRU11474","M01568","rampart","mound, rampart"],
  ["KRU11481","M01580","rulership","kingdom, rulership"],
  ["KRU11486","M01590","to hem","to hem, edge"],
  ["KRU11486","M01591","to crush","to crush, squeeze"],
  ["KRU11489","M01596","word","word, speech"],
  ["KRU11683","M01840","staircase","winding staircase."],
  ["KRU11701","M01962","to dissolve","to melt, dissolve"],
  ["KRU11737","M02028","comb","comb, strigil."],
  ["KRU11745","M02045","belly","belly, womb"],
  ["KRU12317","N00040","twig","shoot, twig"],
  ["KRU12351","N00118","to lash","to lash, punish"],
  ["KRU12383","N00185","to be prolonged","to be prolonged, continue"],
  ["KRU12405","N00224","to throw","to throw, pitch"],
  ["KRU12414","N00237","to spread (of odours)","to spread"],
  ["KRU12418","N00250","to lead","to lead, conduct"],
  ["KRU12449","N00308","to shake (the head)","to shake"],
  ["KRU12454","N00315","handsome","becoming, handsome"],
  ["KRU12490","N00366","to sleep, to slumber","to slumber"],
  ["KRU12500","N00387","to wave","to swing, wave"],
  ["KRU12523","N00427","to chide","to chide, rebuke"],
  ["KRU12526","N00436","chiding","chiding, railing"],
  ["KRU12535","N00452","nazariteship, abstinence","abstinence"],
  ["KRU18204","T00698","formation of an embryo in an egg","formation of an embryo"],
  ["KRU18250","T00803","hint, intimation","gesture, hint, intimation."],
  ["KRU18267","T00839","in the evening; last night","last night"],
  ["KRU18317","T00952","to be trodden upon","to be trodden, stamped upon"],
  ["KRU18322","T00959","lattice work","loose lattice work"],
  ["KRU18328","T00973","to lie in wait","to lie in wait, watch"],
  ["KRU18487","U00096","to grow in value","to improve, grow in value"],
  ["KRU18716","U00498","cap of the hip-bone","protuberance, cap of the hip-bone"],
  ["KRU18768","U00593","to wash, to rinse","to cleanse, wash, rinse"],
  ["KRU18770","U00600","thread, cord","twisted thread, cord"],
  ["KRU18779","U00617","with a dislocated hip","an animal with a dislocated hip"],
  ["KRU18780","U00618","metal shavings","metal shavings, filings"],
  ["KRU18804","U00677","to light a fire","to heat, light a fire"],
  ["KRU18826","U00720","to set free","to set free, emancipate"],
  ["KRU18839","U00749","spread, mat","spread, rug, mat"],
  ["KRU08934", "J00748", "a person having an additional limb", "additional, a person having an additional limb"],
  ["KRU09509", "K00789", "how! how many! how much!", "how much?, how many?"],
  ["KRU09509", "K00789", "how! how many! how much!", "how!, how many!, how much!"],
  ["KRU14410", "P00548", "the letter Ayin", "the letter ʿAyin"],
  ["KRU09193", "K00352", "of Cyprus", "Cyprus"],
  ["KRU11185", "M01077", "a woman’s protest against a marriage contracted during her minority", "a woman’s protest against a marriage contracted during her minority, annulment of marriage"],
  ["KRU04347", "C00977", "to dig out, to engrave, to shape", "to dig out, engrave; to shape, form"],
  ["KRU09167", "K00309", "the lower part of the winnowing shovel", "receiver, the lower part of the winnowing shovel"],
  ["KRU03211", "B01123", "cleaving, cleft, log", "cleaving, cleft; that which is cloven, a log."],
  ["KRU03320", "B01236", "to recover, to get strong", "to get well, recover; to be strong"],
  ["KRU03732", "C00283", "border of the field, ridge", "border of the field, balk, ridge."],
  ["KRU13305", "O00377", "a garment made of goat-skin", "a garment made of goat-skin with the hair on"],
  ["KRU15271", "Q00547", "to give leave, to let go", "to dismiss, give leave, let go"],
  ["KRU15536", "Q00997", "to vomit, to give out", "to discharge, vomit, give out"],
  ["KRU19376", "U01786", "to discharge, to pour out", "to pour out, run, discharge"],
  ["KRU03647", "C00205", "heaped (measure)", "liberal, heaped measure"],
  ["KRU16876", "S00439", "powdered lime", "powdered lime, plaster"],
  ["KRU01348", "A02054", "Roman Emperor", "commander, Roman Emperor"],
  ["KRU02106", "A03232", "A perforated vessel, clepsydra", "a perforated vessel"],
  ["KRU03082", "B01035", "habitual kicker", "habitual kicker, butting"],
  ["KRU03083", "B01037", "to pray, to ask for mercy", "to ask, pray"],
  ["KRU03641", "C00198", "incision in the flesh", "incision in the flesh, wounding"],
  ["KRU03852", "C00423", "glowing coal", "burning, glowing coal"],
  ["KRU03882", "C00455", "to bung, to cork", "to squeeze, cork, bung"],
  ["KRU04381", "C01022", "full draught", "quaffing, full draught"],
  ["KRU09492", "K00771", "fine cloaks for women", "fine cloaks"],
  ["KRU12540", "N00459", "to damage, to injure", "to hurt, injure, damage"],
  ["KRU12623", "N00596", "illicit intercourse", "lewdness, illicit intercourse"],
  ["KRU12780", "N00871", "loss of courage", "melting, loss of courage"],
  ["KRU12821", "N00934", "test, temptation", "trial, test; temptation"],
  ["KRU12884", "N01064", "to squirt into the mouth", "to blow, squirt into the mouth"],
  ["KRU12915", "N01105", "uninterrupted flow of a liquid", "uninterrupted flow"],
  ["KRU13057", "N01338", "to move, to slip", "to slip, glide, move"],
  ["KRU13299", "O00364", "evil habit, practice", "evil habit"],
  ["KRU13379", "O00502", "to strike, to slap", "to strike sideways, slap"],
  ["KRU13445", "O00604", "signet ring", "seal, signet ring"],
  ["KRU13467", "O00642", "hope, prospect", "what is looked for, prospect, hope"],
  ["KRU13573", "O00831", "drawing lines", "drawing lines, ruling"],
  ["KRU13868", "O01349", "to scrape together", "to scrape together, collect"],
  ["KRU13969", "O01531", "to draw lines", "to rule, draw lines"],
  ["KRU14026", "O01659", "Seraphim, angels", "Seraphim, ministering angels"],
  ["KRU14046", "O01698", "closure, cover", "closing, closure, cover"],
  ["KRU14204", "P00204", "greater importance", "greater importance, gravity"],
  ["KRU14478", "P00680", "mixture, conjunction", "interweaving, mixture, conjunction"],
  ["KRU14726", "P01114", "to be hard, sapless", "to be hard, dry; sapless"],
  ["KRU15229", "Q00486", "to hollow out", "to hollow out, dig"],
  ["KRU15253", "Q00517", "stout, fattened", "fat, fattened, stout"],
  ["KRU15821", "Q01496", "to open forcibly", "to tear open, open forcibly"],
  ["KRU15988", "Q01801", "flying off", "flight, flying off"],
  ["KRU15994", "Q01810", "rending of garments", "tearing, rending of garments"],
  ["KRU16113", "Q02021", "to be kept away", "to be separated, kept away"],
  ["KRU16117", "Q02033", "branching off", "separation, branching off"],
  ["KRU16426", "R00403", "flake of wool", "flake of wool, hatchelled wool"],
  ["KRU16621", "R00800", "refining pot", "refining pot, crucible"],
  ["KRU16084", "Q01976", "face, visage", "face, visage, front"],
  ["KRU20038", "V00892", "to remove obstacles", "to remove obstacles, clear"],
  ["KRU20048", "V00912", "joists, ceiling", "roofing, ceiling, joists"],
  ["KRU20107", "V01008", "fall, ruin", "sinking, fall, ruin"],
  ["KRU03924", "C00503", "lump, clod, ball", "something substantial, lump, clod, ball"],
  ["KRU04563", "C01266", "a certain reddish clay (also used as medicine)", "a certain reddish clay"],
  ["KRU08853", "J00633", "going down, fall", "going down, fall, decline, degradation."],
  ["KRU13401", "O00535", "common meal, picnic", "sending provisions for a common meal, picnic"],
  ["KRU16140", "Q02072", "plain, a matter of course", "plain, self-evident truth; is it not a matter of course?"],
  ["KRU17675", "S01941", "persons called up to read from the Torah", "persons called up to read from the Scriptures"],
  ["KRU10850", "M00548", "Musaf, additional offering and prayer on Sabbath and festive days", "Musaf, additional offering, additional prayer"],
  ["KRU15903", "Q01646", "a declaration that the law of limitation by the entrance of the Sabbatical year shall not apply to the loans to be transacted", "prosbul, a declaration made in court, before the execution of a loan, to the effect that the law of limitation by the entrance of the Sabbatical year shall not apply to the loan to be transacted"],
  ["KRU03757", "C00312", "thumb, great toe Daumen, grosse Zehe", "thumb, great toe"],
  ["KRU03767", "C00322", "a subterranean thunder, earthquake", "an abrupt sound, a subterranean thunder, earthquake, rumbling"],
  ["KRU11781", "M02117", "a paste made of flour", "a paste made of flour on which boiling water is poured"],
  ["KRU14332", "P00470", "to put on an upper garment", "to wrap one’s self up, to put on an upper garment"],
  ["KRU02353", "B00211", "mat", "a mat of reeds"],
  ["KRU02511", "B00495", "receptacles", "column-like receptacles"],
  ["KRU03264", "B01166", "intimate", "intimate, familiar"],
  ["KRU03295", "B01205", "cover", "wrapper, cover"],
  ["KRU03562", "C00096", "the camel's hump", "hump."],
  ["KRU03915", "C00491", "a trap or cage", "a trap"],
  ["KRU04005", "C00594", "imper. burn them", "burn them"],
  ["KRU04624", "C01357", "document", "bond, document"],
  ["KRU04631", "C01369", "gramma, scrupulum", "gramma"],
  ["KRU04905", "D00293", "measure", "keg, measure"],
  ["KRU06732", "H00275", "a species of thistles", "thistles"],
  ["KRU07817", "I00186", "shade", "shade, shadow"],
  ["KRU08197", "I00678", "a heated tile", "tile;"],
  ["KRU08270", "I00772", "inflammation", "an eruption, inflammation"],
  ["KRU08896", "J00690", "ballast-stones", "anchor, ballast-stones"],
  ["KRU09221", "K00405", "embroidery", "embroidery, design"],
  ["KRU09873", "K01304", "to prosper", "to do well, prosper"],
  ["KRU10755", "M00400", "pivot", "pivot, hinge"],
  ["KRU11876", "M02288", "wrangler", "wrangler, hair-plucker"],
  ["KRU15129", "Q00313", "quarry", "stone-breaking, quarry"],
  ["KRU16363", "R00276", "thirsty", "parched, thirsty."],
  ["KRU19559", "V00045", "Thebaic", "Thebaic cubit"],
  ["KRU00082", "A00120", "want", "want, distress"],
  ["KRU00538", "A00842", "evening", "twilight, evening"],
  ["KRU00835", "A01302", "the land Elam", "Elam"],
  ["KRU00787", "A01316", "hind", "hind, roe"],
  ["KRU00863", "A01342", "day", "day time"],
  ["KRU00875", "A01364", "yes", "yes, indeed"],
  ["KRU00900", "A01406", "prohibition", "prohibition, interdict;"],
  ["KRU01183", "A01787", "deity", "Deity, divinity"],
  ["KRU01222", "A01866", "strength", "strength, force"],
  ["KRU01201", "A01923", "in Greek", "Hellenic, in Greek"],
  ["KRU01286", "A01961", "womb", "womb, mouth of the womb"],
  ["KRU01352", "A02058", "middle", "central, middle"],
  ["KRU01408", "A02139", "lighting", "lighting, illumination"],
  ["KRU01527", "A02316", "wife", "woman, wife"],
  ["KRU01542", "A02346", "station", "resting station"],
  ["KRU01551", "A02376", "garment", "robe, garment"],
  ["KRU01588", "A02428", "physician", "physician, surgeon;"],
  ["KRU01590", "A02432", "recovery", "cure, recovery"],
  ["KRU01598", "A02444", "gathering", "gathering, assembly"],
  ["KRU01607", "A02457", "consent", "consent, agreement"],
  ["KRU01608", "A02458", "croup", "choking, croup"],
  ["KRU01614", "A02466", "support", "support, reliance"],
  ["KRU01617", "A02468", "granary", "store-house, granary."],
  ["KRU01618", "A02469", "thorn-bush", "thorn-bush, bramble"],
  ["KRU01664", "A02555", "officer", "Roman officer"],
  ["KRU01666", "A02558", "road, way", "road"],
  ["KRU01702", "A02620", "Apulia in Italy", "Apulia"],
  ["KRU01748", "A02687", "even, even if", "even if, although, even"],
  ["KRU01780", "A02728", "to turn, reverse", "to turn"],
  ["KRU01889", "A02883", "prosperity", "success, prosperity"],
  ["KRU00554", "A03057", "hammock", "cradle, hammock"],
  ["KRU02160", "A03321", "setting", "fitting, setting"],
  ["KRU04566", "C01270", "fringe", "that which is combed, fringe"],
  ["KRU04578", "C01320", "to incite, to stir up", "to incite"],
  ["KRU04694", "D00017", "to flow", "to flow"],
  ["KRU04712", "D00027", "a species of doves", "doves"],
  ["KRU04721", "D00037", "to overflow", "to drip, overflow"],
  ["KRU04733", "D00052", "bee-hive", "bee-swarm, bee-hive"],
  ["KRU04747", "D00073", "to glue", "to paste, glue"],
  ["KRU04747", "D00073", "to be attached to", "to be attached, join"],
  ["KRU04748", "D00074", "glue", "glue, paste"],
  ["KRU04755", "D00082", "field", "pasture, field"],
  ["KRU04815", "D00164", "two", "two, double"],
  ["KRU04818", "D00168", "mail-carrier", "mail-carrier, despatch-bearer"],
  ["KRU05023", "D00170", "to flow", "to flow, drip"],
  ["KRU04830", "D00184", "to be troubled", "to be anxious, troubled"],
  ["KRU04835", "D00190", "simile", "simile, illustration"],
  ["KRU05061", "D00236", "grief", "grief, affliction"],
  ["KRU04867", "D00235", "sad", "sad, depressed"],
  ["KRU04927", "D00326", "exactness", "exactness, minuteness"],
  ["KRU04941", "D00341", "to dwell", "to reside, dwell"],
  ["KRU04945", "D00350", "load", "burden, load"],
  ["KRU04987", "D00408", "suspension", "postponement, suspension"],
  ["KRU04994", "D00411", "to frighten", "to frighten, scare"],
  ["KRU04999", "D00426", "God-fearing", "God-fearing, conscientious"],
  ["KRU05016", "D00450", "edict", "edict, ordinance"],
  ["KRU05024", "D00462", "gonorrhoea", "flux, gonorrhoea"],
  ["KRU16068", "Q01943", "to collect payment", "to collect payment from"],
  ["KRU17577", "S01744", "mimic intimation", "mimic intimation of"],
  ["KRU07227", "H01112", "to be divided", "to be divided up"],
  ["KRU09272", "K00475", "as, like", "like"],
  ["KRU09272", "K00475", "so, thus", "thus"],
  ["KRU12833", "N00958", "to be offered", "to be offered up"],
  ["KRU14105", "P00071", "In Hebrew", "Hebrew"],
  ["KRU14624", "P00882", "standing", "standing, standing up"],
  ["KRU18252", "T00809", "to lift", "to lift up"],
  ["KRU19228", "U01473", "one eighth", "eighth; one eighth"],
  ["KRU04364", "C00998", "to stammer, to hesitate (to speak with an expression of uncertainty or of scruple)", "to hesitate, stammer, to speak with an expression of uncertainty"],
  ["KRU16736", "S00192", "to wash hands and feet to a sacred act", "to wash hands and feet prior to a sacred act"],
  ["KRU03201", "B01112", "to search, to investigate, to find out", "to search, investigate, examine, find out"],
  ["KRU08263", "I00762", "to cut out edges", "to cut out edges, to pink."],
  ["KRU03599", "C00144", "heap, pile, mound", "heap of stones, pile, mound"],
  ["KRU03657", "C00220", "leader of a blind man", "staff, leader of a blind man"],
  ["KRU03920", "C00498", "circle, meeting court", "circle, meeting, court-room, court"],
  ["KRU04328", "C00953", "stillness of wind and wave", "calm, stillness of wind and wave"],
  ["KRU05603", "E00046", "payment for a thing included in the bargain (and not mentioned)", "payment for a thing included in the bargain"],
  ["KRU11056", "M00873", "divided off space", "divided off space, compartment"],
  ["KRU11447", "M01511", "place for drawing water", "place for drawing water, well"],
  ["KRU13313", "O00393", "metal spike of the spear", "metal spike at the butt-end of the spear"],
  ["KRU15157", "Q00363", "large baking oven", "a stationary, large baking oven"],
  ["KRU19917", "V00683", "pillars of the framework of a lantern", "the pillars supporting the framework of a lantern"],
  ["KRU08356", "I00909", "a sale on time at a price higher than the seller would take if he sold for cash", "deaf or silent usury, tarsha, a sale on time at a price higher than the seller would take if he sold for cash"],
  ["KRU19309", "U01649", "the seven letters which require crownlets in the Pentateuch scrolls", "the seven letters which require crownlets"],
  ["KRU03864", "C00435", "spiral form, writing in spiral form", "spiral form"],
  ["KRU09831", "K01231", "a row of vines", "a row of vines in a vineyard"],
  ["KRU17752", "S02086", "a covered vehicle", "a covered arched vehicle"],
  ["KRU00419", "A00635", "air, space", "empty space, air"],
  ["KRU01195", "A01811", "born in month of Elul", "born in Elul."],
  ["KRU01468", "A02237", "of cast metal", "made of cast metal"],
  ["KRU01580", "A02415", "military commander", "military commander, general"],
  ["KRU01594", "A02437", "uncoined metal", "uncoined metal, bulion"],
  ["KRU02386", "B00269", "ravenous hunger", "ravenous hunger, bulimy"],
  ["KRU03035", "B01003", "to be sweet, pleasant", "to be sweet, pleasant, pleasing"],
  ["KRU03035", "B01003", "to grow better", "to grow better, improve"],
  ["KRU03331", "B01252", "rebellion, defiance", "rebellion, defiance of the law"],
  ["KRU03376", "B01317", "euph: white cataract", "white cataract"],
  ["KRU03416", "B01349", "delicate food", "delicate food, dainty."],
  ["KRU03526", "C00053", "high, exalted", "high, exalted, elevated"],
  ["KRU03656", "C00217", "heaped (measure)", "heaped, liberal measure"],
  ["KRU03670", "C00231", "to be cut off", "to be cut off, lopped"],
  ["KRU03830", "C00398", "a shapeless mass", "a rolled up, shapeless mass"],
  ["KRU04203", "C00807", "direct consequence of an act", "direct consequence"],
  ["KRU04312", "C00931", "country of the Gauls", "Gaul, country of the Gauls"],
  ["KRU04336", "C00962", "untrimmed stone", "untrimmed stone, cobble"],
  ["KRU04342", "C00970", "euphem. a menstruous woman", "a menstruous woman"],
  ["KRU04377", "C01022", "full draught", "quaffing, full draught"],
  ["KRU04875", "D00246", "dux, chief, commander", "dux, commander"],
  ["KRU04874", "D00250", "teacher’s platform", "teacher’s platform, pulpit"],
  ["KRU04950", "D00357", "sediment, lees", "sediment, lees, dregs"],
  ["KRU05181", "D00656", "letter, document", "official document, letter"],
  ["KRU05472", "D01078", "to winnow, to scatter", "to scatter, strew; to winnow"],
  ["KRU06437", "G00452", "privilege, benefit", "advantage, privilege, benefit"],
  ["KRU06543", "G00649", "to be accounted, to be converted into a loan", "to be converted into a loan"],
  ["KRU06557", "G00671", "coat of mail", "coat of mail, armour"],
  ["KRU06828", "H00444", "to make evident, to prove", "to make evident"],
  ["KRU07362", "H01336", "to be put to shame", "to be reviled, put to shame"],
  ["KRU07455", "H01516", "to pick one’s teeth", "to pick the teeth"],
  ["KRU07731", "I00078", "to mention explicitly", "to specify, mention explicitly"],
  ["KRU07798", "I00156", "roasted meat", "roast, roasted meat."],
  ["KRU07816", "I00183", "secret place", "secret, hiding place"],
  ["KRU08187", "I00662", "of secondary import", "attachment, of secondary import"],
  ["KRU08257", "I00759", "a head cover", "t’ratin, a head cover."],
  ["KRU08366", "J00013", "nice, right", "fitting, right, nice"],
  ["KRU08802", "J00557", "to set on fire", "to set on fire, burn"],
  ["KRU09184", "K00337", "a small stove", "a small stove, brazier"],
  ["KRU09242", "K00438", "a vessel for pressing of olives", "a vessel for olives"],
  ["KRU09347", "K00583", "shame, putting to shame", "putting to shame; disgrace, shame"],
  ["KRU09488", "K00760", "rule, principle", "general rule, principle"],
  ["KRU04498", "C01187", "roaring, crying", "roaring, crying in agony"],
  ["KRU04774", "D00108", "to put up a flag", "to put up a flag, to signalize"],
  ["KRU04953", "D00363", "present, gift", "present, honorary gift"],
  ["KRU05244", "D00741", "removal of ashes", "removal of ashes, cleaning"],
  ["KRU05314", "D00833", "sparsely planted", "thin, sparsely planted"],
  ["KRU05517", "D01078", "to scatter, to winnow", "to scatter, strew; to winnow"],
  ["KRU06195", "F00083", "rose-colored wool", "rose-colored, red wool"],
  ["KRU06284", "G00145", "to remove, to shake", "to move, shake; to remove."],
  ["KRU08318", "I00849", "worker in copper", "worker in copper, bronze"],
  ["KRU08375", "J00013", "right, nice", "fitting, right, nice"],
  ["KRU08593", "J00287", "single, lonely", "singular, single, lonely"],
  ["KRU08889", "J00681", "inhabited land", "settlement, inhabited land"],
  ["KRU09098", "K00243", "to scald, to cauterize", "to sear, cauterize; to scald"],
  ["KRU09573", "K00860", "to grow smaller", "to grow smaller, to contract"],
  ["KRU09573", "K00860", "to form a recess in a wall", "to form a recess"],
  ["KRU09602", "K00906", "with a deformed hip", "an animal with a deformed hip"],
  ["KRU09762", "K01117", "priestly division", "band, priestly division"],
  ["KRU09827", "K01227", "a fenced in plantation", "a plantation fenced in from all sides"],
  ["KRU09881", "K01325", "to grow better", "to grow better, improve"],
  ["KRU09896", "K01347", "Biblical verse", "Biblical verse, passage"],
  ["KRU09989", "L00061", "edge, rim", "vertical rim, edge"],
  ["KRU09985", "L00411", "fanning a flame", "blowing, fanning a flame"],
  ["KRU10294", "L00548", "to mix, to beat", "to mix thoroughly, to beat"],
  ["KRU10423", "L00690", "harvesting, picking", "picking, collecting, harvesting."],
  ["KRU10429", "L00696", "a small coin", "a very small copper coin"],
  ["KRU10473", "M00015", "opening, window", "light-hole, opening, window."],
  ["KRU10565", "M00113", "to dissolve, to steep", "to soften, dissolve, steep"],
  ["KRU10781", "M00442", "leaves of onions", "leaves of onions, leek"],
  ["KRU10791", "M00461", "the right conduct", "the better, the right conduct"],
  ["KRU10822", "M00505", "stuffed meat", "stuffing, stuffed meat"],
  ["KRU10875", "M00582", "hot spring", "the hot spring of Tiberias"],
  ["KRU11058", "M00877", "blotting out", "rubbing, blotting out"],
  ["KRU11169", "M01058", "capital, metropolis", "metropolis, capital; city"],
  ["KRU11240", "M01149", "reduction to poverty", "decline, reduction to poverty"],
  ["KRU11800", "M02148", "handle of the plough", "handle of the plough; coulter"],
  ["KRU12296", "M03105", "firm solution", "a firm, decided solution"],
  ["KRU12324", "N00056", "mean person", "mean person, scamp."],
  ["KRU12403", "N00219", "dowry, a bride’s outfit", "a bride’s outfit"],
  ["KRU12425", "N00261", "granted, admitted", "let it be, granted, admitted"],
  ["KRU12466", "N00341", "to be laid down", "to be laid down, placed"],
  // T00094 / KRU17905: both source entries describe the same flour-and-oil preparation;
  // their shared Menachot 89a citation supports the source-specific match.
  ["KRU17905", "T00094", "pulp of flour mixed with hot oil", "a pulp of flour mixed with hot water and oil"],
  // V00886 / KRU20035: this maps only the Musaf prayer sense (Krupnik sense 2);
  // the separate "New Year's day" sense remains independent.
  ["KRU20035", "V00886", "a section of the Musaf of the New Year’s Day", "the prayers on the New Year interspersed with blowing the Shofar, the Musaf of the New Year’s Day"],
  // B00536 sense 3 and KRU02534 sense 1 share the same "son of" reading and cited passage.
  ["KRU02534", "B00536", "son", "son of;"],
  // Same definitions and source passages, with one dictionary giving a fuller gloss.
  ["KRU04223", "C01376", "acquired learning, tradition, study by heart", "acquired learning, study of tradition"],
  ["KRU04725", "D00045", "dripping grapes", "lumps of dripping grapes"],
  ["KRU04974", "D00392", "fat, fat ground", "fat pasture ground"],
  ["KRU05975", "E00697", "the transfer of property", "the transfer of landed property from one tribe to another"],
  ["KRU06140", "E00959", "sounding the alarm", "sounding the alarm on public fast-days"],
  ["KRU06285", "G00147", "a silver coin (one fourth of a Shekel)", "a silver coin"],
  ["KRU17350", "S01302", "to rise in a column (fire)", "to rise in a column"],
  ["KRU19505", "U02081", "one that is silent when reproached with spurious decent", "silenced, one that is silent when reproached with spurious descent"],
  ["KRU19720", "V00350", "a shoot for inoculation", "a shoot used for inoculation."],
  // Both sources cite the same Tosefta Avodah Zarah passage about opening wine barrels.
  ["KRU19531", "U02126", "skilled in boring", "one known to be skilled in boring"],
  // Both sources cite Pesikta Rabbati s. 43, end, for making her rebellious.
  ["KRU20125", "V01040", "to make rebellious", "to make discontented, rebellious"],
  // Both entries cite the same Mekhilta B'shallach passage describing the hard sea floor.
  ["KRU14926", "P01470", "hard ground", "hard and level ground"],
  // Both entries cite Bava Kamma 2b for the legal category of animal lying down.
  ["KRU17914", "T00110", "lying down of animals", "lying down"],
  // Both entries cite Targum Yonatan Exodus 24:10 for the same Ithpael form.
  ["KRU02531", "B00534", "to be stamped", "to be stamped in, mixed up"],
  // Both sources cite Hullin 9a for the same slanting slaughter cut.
  ["KRU05633","E00092","cutting the animal’s throat in a slanting direction (letting the knife slide beyond the space ritually designated for cutting)","cutting the animal’s throat in a slanting direction"],
  // Both sources cite Nedarim 32b for the retailer's customary extra measure.
  ["KRU06183","F00050","relinquishment, addition to exact measure","the retailer’s customary addition to exact measure"],
  // Both sources cite Avodah Zarah 39b for this olive preparation.
  ["KRU04289","C00907","a superior sort of olives","a superior sort of olives already pressed when appearing in the market"],
  // Both sources cite Pesachim III:7 for appointing a Sabbath camp.
  ["KRU18541","U00198","to appoint a Sabbath camp as the center for Sabbath movement","to appoint a Sabbath camp"],
  // The first prepositional sense is "like that which"; the interrogative sense stays separate.
  ["KRU09504","K00786","like","like that which"],
  // Both entries cite Pesikta HaChodesh p. 47a for siege engines.
  ["KRU03174","B01081","engines of siege or defence","engines of siege"],
  // Both entries cite Kiddushin IV:1 for priestly descent.
  ["KRU09073","K00168","of priestly descent","one proving priestly descent, belonging to the priestly caste"],
  // The fuller definition identifies the covered embers; Jastrow cites Shabbat 37a as well.
  ["KRU17059","S00787","to cover embers with ashes","to cover with ashes"],
  // Both entries cite Bava Metzia 103b for the second clay layer.
  ["KRU08204","I00688","second layer of a clay dam","additional, second layer"],
  // Both entries cite Yerushalmi Bava Metzia V:10c for fixing the price before harvest.
  ["KRU15393","Q00751","setting a price","setting a price on fruits before they are harvested"],
  // Both entries define the act of spreading the feet, with the same Ketubot 39b citation.
  ["KRU15393","Q00751","spreading, straddling","spreading the feet"],
  // Both entries cite Hullin 28a for the dye-producing plant juice.
  ["KRU10283","L00537","juice of a plant used for dyeing","juice of a plant"],
  // Both entries cite Berakhot 40b for the same sycamore species; the unripe-fig sense stays separate.
  ["KRU04824","D00175","a species of sycamore","a species of figs or sycamore"],
  // Both entries cite Yerushalmi Bava Metzia II:8b for the same upper garment.
  ["KRU11938","M02411","an upper garment","the upper garment with the girdle, walking cloak"],
  // Both sources cite Pesachim IV:8 for the branch used in caprification.
  ["KRU04375","C01017","a branch used for caprification","branches used for caprification"],
  // Both sources cite Shabbat XVI:1 for the removal of sacred objects.
  ["KRU04462","C01140","removal of sacred object","removal of sacred objects"],
  // Both sources cite Yerushalmi Sheviit II:37b for the quince-and-rose marmalade.
  ["KRU05533","D01107","a marmalade of quinces and roses","a marmelade of quinces and roses"],
  // Both sources cite Bava Metzia 118a for watching ownerless property.
  ["KRU05597","E00033","watching ownerless objects","superintendence, watching owner-less objects"],
  // Both sources cite Hullin 57b for the stopper inserted to repair a gap.
  ["KRU06956","H00665","stopper, insertion (to fill a gap)","that which is sqeezed in to fill a gap, repair, insertion"],
  // Both sources cite Menachot VIII:4 for letting olives shrivel.
  ["KRU04552","C01255","to let the olives shrivel","to let the olive shrivel"],
  // Match the bird-craw sense only; the human-stomach sense remains separate.
  ["KRU16989","S00640","stomach of birds","the thick muscular stomach of birds, craw"],
  // Both entries define the Temple-appearance obligation on the festivals.
  ["KRU17864","T00015","appearance in the Temple (on the three festivals)","appearance in the Temple, pilgrimage"],
  // This maps only the first-ripening sense; the animal-birth and first-fruits senses stay distinct.
  ["KRU02827","B00794","to be first in ripening","to be early, produce first fruits"],
  // The Jastrow reader phrase is abbreviated; the original entry supplies "organic disease".
  ["KRU08294","I00811","an animal afflicted with an organic disease","an animal afflicted with a"],
  // The stalk is a separate sense of עַמּוּד, distinct from its scroll-handle and bodily meanings.
  ["KRU14617","P00866","stalk","the central stalk of onions"],
  // Both sources cite Tosefta Sanhedrin II:1 for New-Moon proclamation.
  ["KRU17105","S00873","proclamation of the New Moon or the New Year","of the New Moon, seasons"],
  // The two sources describe the same woven olive-press bale.
  ["KRU14773","P01192","a bale containing the olives to be pressed","a bale of loose texture containing the olive pulp to be pressed"],
  // The Hithpael myrrh-handling sense is the same; the active "to make bitter" sense stays separate.
  ["KRU12105","M02773","to become bitter","to become sticky and bitter"],
  // The tenant and rent are separate senses and map to separate Krupnik records.
  ["KRU07111","H00931","tenant on a fixed rent payable in kind","tenant"],
  ["KRU07111","H00931","rent","the fixed annual rent in kind"],
  // Jastrow itself notes "fork" as the alternative to "hook".
  ["KRU16546","R00617","a piece as large as can be taken up with a fork","a piece as large as can be taken up with a hook"],
  // Both entries cite Sifré Deut. 323 for the Hithpael sense of conducting oneself.
  ["KRU12418","N00250","to conduct o. s.","to conduct one’s self"],
  // Both entries cite Targum Jonathan Genesis 32:25 for the spatial sense.
  // The following additions are likewise source-checked and limited to one sense each.
  ["KRU05585","E00016","farther off (of space)","farther off, far"],
  // Both entries cite Sanhedrin 19b for the rearing of children.
  // Keep the same entries' growth and elevation senses separate.
  ["KRU04045","C00635","rearing (of children)","rearing"],
  // Both entries cite Jerusalem Shabbat IV:6d for the same peat/turf material.
  ["KRU04194","C00799","turf or peat","peat"],
  // Both entries cite Horayot 13a for gnawing by mice.
  ["KRU03897","C00469","to gnaw (of mice)","to gnaw"],
  // Both entries cite Targum Job 6:5 for the lowing of oxen.
  ["KRU04099","C00690","to low (of oxen)","to low"],
  // Both entries cite Targum Jeremiah 17:5 for a mortal human being.
  ["KRU03441","B01372","mortal man","mortal"],
  // Both sources describe shaping of writing and impress; Jastrow also preserves "poetry".
  ["KRU04329","C00954","shaping (of writing), impress","shaping"],
  ["KRU04044","C00632","earth embankment, steep banks","a steep"],
  ["KRU14780","P01211","to cut (fruits) by the stalks","to cut fruit by the stalks."],
  ["KRU15901","Q01641","resident of an open place","one residing in an open place"],
  ["KRU02398","B00982","negligence","indifference, willful negligence"],
  ["KRU01212","A01838","according to","according to the opinion, in the sense of"],
  ["KRU01341","A02041","faith, trust","faith in Providence"],
  ["KRU01578","A02408","road, way","paved way, public road"],
  ["KRU03401","B01342","cypress or pine-tree","cypress"]
,
  ["KRU07984","I00408","a stand for a stove","receptacle of overflow, a stand for a portable stove"],
  ["KRU19457","U01938","dry soil","hot and dry soil"],
  ["KRU03526","C00053","an abnormally tall person","an abnormally tall and slim person with shaking gait"],
  ["KRU03298","B00711","exact account","exact account of wine measures"],
  ["KRU03519","C00044","small stubble used as fuel","rakings, small stubble, straw"],
  ["KRU05768","E00343","upturning, scratching (of chickens)","damage done by scratching chickens"],
  ["KRU14213","P00224","shrunk reed","shrunk"],
  ["KRU01926","A02946","a species of fish","fish"],
  ["KRU01200","A01818","linen sheet","wrapping cloth, sheet, bathing clothes"],
  ["KRU02266","B00055","image, shadow","reflected image"],
  ["KRU02652","B00656","hair","thread, a single hair"]
,
  ["KRU02633","B00615","mixture","thorough mixture, even distribution of mixed objects"],
  ["KRU03814","C00377","Roman) shoes, which leave the toes uncovered","shoes"],
  ["KRU04215","C00824","deduction from the price","deduction"],
  ["KRU04594","C01305","grist-maker or dealer","grist-maker"],
  ["KRU04675","C01425","to wrestle","to wrestle, fight"],
  ["KRU04973","D00390","to tread","to tread upon, trample"]
,
  ["KRU03320","B01237","to recover, to get strong","to become strong"],
  ["KRU03518","C00041","rakings heap","rakings"],
  ["KRU04203","C00806","shoot (of a plant)","shoot"],
  ["KRU04556","C01259","wheel-works of a well","wheel-works"],
  ["KRU18037","T00354","soft date","soft, green date"],
  ["KRU09533","K00817","to lay a net","to lay a trap, net"],
  ["KRU09533","K00817","to lay a net","to lay a trap"],
  ["KRU05539","D01113","to stamp","to tread, stamp"],
  ["KRU05539","D01113","to press (the knife)","to press"],
  ["KRU05539","D01113","to stuff","to stuff food into the camel’s mouth"]
,
  ["KRU03800","C00362","creature","inner body, creature"],
  ["KRU06435","G00440","entitled","entitled to possession"],
  ["KRU02813","B00781","a species of pears","pears"],
  ["KRU06628","H00082","a sort of cakes","cakes"],
  ["KRU06642","H00112","Parsee priest","Parsee"],
  ["KRU06720","H00248","cheese","soft cheese"],
  ["KRU06775","H00358","knife","slaughtering knife"],
  ["KRU07276","H01186","leavened (bread)","leavened"]
,
  ["KRU03500","C00016","to grow","to grow high"],
  ["KRU03500","C00016","to be elated, to be exalted","to be exalted; to be proud"],
  ["KRU03320","B01237","to recover, to get strong","to get well, strong"]
,
  ["KRU02166","A03336","skin","dressed skin"]
,
  ["KRU04385","C01038","to do one good or evil","to do one good"],
  ["KRU04979","D00406","to remove","to remove hurriedly"]
,
  ["KRU09387","K00643","beating (of flax)","beating"],
  ["KRU09415","K00673","guard-house","guard-house at the gate"],
  ["KRU09459","K00723","calyx of flowers","calyx"],
  ["KRU09473","K00741","a mantle","a fine mantle"],
  ["KRU17797","K01225","bell","the shepherd’s bell"],
  ["KRU10160","L00353","hissing (of the serpent)","hissing"],
  ["KRU10695","M00327","whip","chastising whip"],
  ["KRU10985","M00759","channel","irrigating channel"],
  ["KRU11012","M00857","to protest","to protest against"],
  ["KRU11063","M00885","to remit (a debt)","to remit"],
  ["KRU11381","M01370","a kind of boat","boat"],
  ["KRU11815","M02185","cave","burial cave"],
  ["KRU11881","M02294","mouthpiece","overlaid mouthpiece"],
  ["KRU11886","M02309","to wring out","to wring"],
  ["KRU11964","M02459","teacher","primary teacher"]
,
  ["KRU12686","N00704","libation","the act of libation"],
  ["KRU12707","N00737","the constellation of Orion","Orion"],
  ["KRU12741","N00795","marriage","taking in marriage"],
  ["KRU12768","N00854","wooden) lid","lid"],
  ["KRU12837","N00969","tank of the press","tank"],
  ["KRU13548","O00788","clapping of the hands","clapping"],
  ["KRU14428","P00605","clapper","clapper of a bell."],
  ["KRU14762","P01174","tying the sacrifice","tying"],
  ["KRU15143","Q00341","the festival of Purim","Purim"],
  ["KRU15254","Q00520","jar","wine jar"],
  ["KRU15525","Q00979","chest, box","money chest, jewelry box"]
,
  ["KRU16416","R00391","bundle","tight bundle"],
  ["KRU16742","S00205","bluntness","bluntness of teeth"],
  ["KRU16888","S00457","cup","a rough-edged cup."],
  ["KRU16913","S00506","handle","the handle of a hoe"],
  ["KRU16985","S00631","a kind of cups","cups"],
  ["KRU16991","S00645","croaking (raven)","croaking"],
  ["KRU17095","S00855","cluster of dates","cluster"],
  ["KRU17103","S00870","bowing","bowing to the ground"],
  ["KRU17187","S01017","song","rhythmic song."]
  ,["KRU03803","C00364","rough untrimmed stone, cobble","a rolling stone, rough untrimmed stone, cobble"]
  ,["KRU03169","B01075","to bubble forth, to burst forth","to break through, bubble forth, burst forth"]
  ,["KRU17489","S01587","symbolical form of making an agreement binding","affirmation, making sure; symbolical form of making an agreement binding"]
  ,["KRU11696","M01949","to make poor","to make poor, make contemptible"]
  ,["KRU09446","K00711","a species of figs","figs"]
  ,["KRU09772","K01132","a species of bats","bats"]
  ,["KRU09776","K01139","a species of locusts","locusts"]
  ,["KRU09842","K01255","a species of locusts","locusts"]
  ,["KRU10810","M00481","a species of figs","figs"]
  ,["KRU10897","M00621","a species of locusts","locusts"]
  ,["KRU13428","O00579","ration","the daily ration"]
  ,["KRU13489","O00677","chip","kindling chip"]
  ,["KRU15100","Q00260","a coin (Dupondium)","Dupondium"]
  ,["KRU15358","Q00688","Pelusium in Egypt","Pelusium"]
  ,["KRU15604","Q01117","grain of pepper","pepper"]
  ,["KRU16245","R00074","tongs","a pair of tongs"]
  ,["KRU18411","T01140","chariot","chariot with horses"]
  ,["KRU18746","U00553","a sort of shoe","shoe"]
  ,["KRU18760","U00571","a cloak","a coarse cloak"]
  ,["KRU18840","U00755","rinsing with water","rinsing"]
  ,["KRU19665","V00260","a sort of pastry","pastry"]
  ,["KRU09644","K00981","spoon","pan, spoon"]
  ,["KRU09775","K01137","a species of locusts","locusts"]
  ,["KRU19564","V00058","shawl fastened on the shoulder","cloaks or shawls fastened on the shoulder"]
  ,["KRU09110","K00226","pitcher","wine pitcher, jug"]
  ,["KRU09554","K00842","brazier","stand, a portable brazier"]
  ,["KRU13751","O01132","a jewel","red jewel, carnelian"]
  ,["KRU15513","Q00957","a cloak","Brundisian cloak, travelling cloak"]
  ,["KRU16327","R00213","dish","banqueting dish, plate."]
  ,["KRU16979","S00624","hammer","mallet; smith’s hammer"]
  ,["KRU18521","U00170","shoot","isolated, single shoot."]
  ,["KRU05047","D00493","guards","relays, guards at stations"]
  ,["KRU13534","O00760","basket","basket made of twigs."]
  ,["KRU14185","P00174","ramification","the full ramification of a tree"]
  ,["KRU14197","P00191","cavity dug around a tree","cavity"]
  ,["KRU14770","P01185","cutting","cutting fruit by the stalk"]
  ,["KRU14857","P01358","arrangement of the speech or of prayer","arrangement"]
  ,["KRU15093","Q00250","seam","the seam between a garment and its border"]
  ,["KRU15386","Q00743","lump","lump of brittle stone"]
  ,["KRU15821","Q01497","to paint","to paint the face with rouge"]
  ,["KRU15821","Q01497","to curl","to make small curls pasted on the forehead"]
  ,["KRU09798","K01181","divorce","divorce by means of a deed"]
  ,["KRU04680","C01432","woman engaged in the wine-press","woman engaged in the wine press, wine treader"]
  ,["KRU13073","N01375","the status of the N’thinim (Josh. IX. 27)","the legal status of the Nathin; the class of N’thinim"]
  ,["KRU05607","E00048","destruction","removal, destruction"]
  ,["KRU08552","J00234","weight, heaviness","weight"]
  ,["KRU08816","J00581","to be dear","to be dear, precious"]
  ,["KRU08816","J00581","to be heavy","to be heavy"]
  ,["KRU13241","O00258","to plaster with lime","to plaster, whitewash"]
  ,["KRU06499","G00560","voluptuous man","adulterer; voluptuous"]
  ,["KRU06852","H00496","wrapper, envelope","wrapper of reed-matting"]
  ,["KRU07458","H01522","adze, pick-axe","carpenter’s adze"]
  ,["KRU07512","H01611","carob-tree and–pod","carob-pod; carob-tree"]
  ,["KRU08782","J00533","wing of a building","extension, wing"]
  ,["KRU02911","B00899","to recieve blows","to receive blows"]
  ,["KRU18262","T00833","to set (jewels)","to set, enchase"]
  ,["KRU18742","U00547","permitted (thing)","permission; it is permitted"]
  ,["KRU07872","I00261","sufferer from hemorrhoids","sufferer from piles"]
  ,["KRU11045","M00855","embroidered cover","embroidered horse-covers"]
  ,["KRU03356","B01289","a kneeshaped pole","a knee-shaped pole"]
  ,["KRU03574","C00109","a roll of dough","a lump of dough"]
  ,["KRU04825","D00176","one afflicted with gonorrhoea","one afflicted with gonorrhœa"]
  ,["KRU05535","D01109","Damascene plum","Damascene plums"]
  ,["KRU05707","E00251","inhabitant of Hagra","inhabitants of Hagra"]
  ,["KRU06049","E00800","debt for merchandise","debts for merchandise"]
  ,["KRU07416","H01448","cleaning the head","cleansing the head"]
  ,["KRU09259","K00463","to paint the eye-lids","to paint the eyelids"]
  ,["KRU09616","K00934","leather thong","leather thongs"]
  ,["KRU09849","K01262","a kind of beans","white beans"]
  ,["KRU10895","M00614","watering time","watering times"]
  ,["KRU10895","M00614","layer of stones","layers, piles of hewn stones"]
  ,["KRU10907","M00641","threshing sledge","threshing ledge"]
  ,["KRU11008","M00804","woman in childbed","travailing woman"]
  ,["KRU12738","N00791","a Neronian coin","aNeronian coin"]
  ,["KRU12869","N01035","dealer in naphta","dealer in naphtha"]
  ,["KRU13480","O00666","silk-weavers trade","silk-weaver’s trade"]
  ,["KRU13990","O01573","to make stink","to make offensive"]
  ,["KRU14047","O01700","an unnamed Tannai","an unnamed authority"],
  // 86th semantic-review tranche: source-confirmed same-sense matches.
  ['KRU05038','D00483','storing up','storing of grain, piling up'],
  ['KRU05179','D00666','tenancy','a binding relation, the relation of a serf or peasant, a sort of tenancy'],
  ['KRU05187','D00666','tenancy','a binding relation, the relation of a serf or peasant, a sort of tenancy'],
  // Hullin 140b: both glosses describe the junction of neighboring tree branches.
  ["KRU18006","T00299","interlaced branches","the interlaced branches of two neighboring trees."],
  // Nedarim VI:4: both glosses identify the same preserved small-fish preparation.
  ["KRU16365","R00278","a preparation of small fish","small fish preserved in brine"],
  // C01408 explicitly cites both Shabbat 50a and Yerushalmi Beitzah IV:62c;
  // the two Krupnik records document the same chalk used to clean silverware.
  ["KRU04655","C01408","chalk","chalk, white earth"],
  ["KRU17713","C01408","chalk","chalk, white earth"],
  // KRU05683 cites Kelim XXV:6, the same source cited by A00544.
  // E00194 explicitly cross-refers to A00544 and repeats its border/rim gloss.
  ["KRU05683","A00544","rim","border of a vessel, rim"],
  ["KRU05683","E00194","rim","border, rim"],
  // Both entries cite Berakhot 58a for royal appointment/permission.
  ["KRU06087","E00881","permission, appointment","appointment to office, authority, royal patent"],
  // The three numbered Qal senses of בעי align one-to-one across both dictionaries.
  ["KRU03083","B01037","to inquire, to ask","to search, inquire, ask, examine"],
  ["KRU03083","B01037","to pray, to ask for mercy","to ask, pray"],
  ["KRU03083","B01037","to desire, to require, to want","to ask, want, desire; to require"],
  // Both entries cite Targum Canticles II:11 and Job IX:11 for the base-form "pass by" sense.
  ["KRU07217","H01099","to pass by","to pass by, be gone"],
  // Both entries cite Numbers Rabbah 4 for Moses' attendant suite.
  ['KRU05479','D00356','staff, suite','a suite of graded officers'],
 ].filter(pair=>Array.isArray(pair)&&pair.length===4).map(pair=>{const [a,b,x,y]=pair;return [a,b].sort().join('|')+'::'+[clean(x),clean(y)].sort().join(' | ');}));
 // Alternative-level matches are narrower than whole-gloss matches:
 // one shared sense can consolidate without absorbing neighboring meanings.
 // Explicitly reviewed non-equivalences and deferred decisions. These never
 // affect runtime merging; they keep the discovery queue from repeatedly
 // proposing known false positives or unresolved cases.
 const sourceGlossDecisionKey=(a,b,x,y)=>[a,b].sort().join('|')+'::'+[clean(x),clean(y)].sort().join(' | ');
 const rejectedSourceGlossPairs=new Map([
  ["KRU19742","V00402","crowfoot","root of crowfoot","Rejected: Jastrow defines the cited item specifically as the root of crowfoot, while Krupnik identifies the plant itself as crowfoot. A plant part and the whole plant are related but not synonymous; keep the source distinction."],
  ["KRU06997","H00736","necessaries of life","life, support; health","Rejected: Krupnik's entry is the compound expression חיי נפש ('necessaries of life'), not the general headword meaning 'life'. Jastrow cites חיי נפש as a phrase/example under the broader headword but does not define the headword itself as 'necessaries of life'."],
  ["KRU06827","H00443","to make clear, to make evident","to perforate; to be transparent, white, clear","Rejected: Jastrow's base-form phrase describes perforating/being transparent or clear; Krupnik's candidate is Piel causative ('to make clear, to make evident'). Jastrow separately records a Piel 'to make clear, evident' sense, which is the corresponding derived form."],
  ["KRU03873","C00445","to embolden one's heart, to become bold","to swell, be bold","Rejected: Jastrow's base-form sense is 'to swell, be bold'; Krupnik's candidate is the derived Hifil phrase 'to embolden one's heart, to become bold'. The matching Hifil alternative is separately source-mapped."],
  ["KRU03873","C00445","to become bold","to swell, be bold","Rejected: Jastrow's base-form sense 'to swell, be bold' must not be paired with Krupnik's derived Atpael 'to become bold'. The base-form Qal meaning is separately available in Krupnik."],
  ["KRU07309","H01239","to make angry","to get hot, angry","Rejected: Jastrow's base-form sense is intransitive ('to get hot, angry'); Krupnik's candidate is Af. causative ('to make angry'). Jastrow separately records the Af. form with the matching causative meaning, so the base-form sense must remain distinct."],
  ["KRU07530","H01647","to sting","to cause to sting, to prickle","Rejected: Jastrow's Af. form is causative ('to cause to sting, to prickle'); Krupnik sense 2 is the simple intransitive ('to sting'). Jastrow's separate base-form sting sense is the relevant counterpart."],
  ["KRU07820","I00189","to fly","to cause to fly, to bring on by flight","Rejected: Jastrow's Hifil phrase is causative ('to cause to fly'); Krupnik's candidate is the base intransitive ('to fly'). Preserve the distinct Hifil and base-form senses."],
  ["KRU07820","I00189","to cause to fly","to fly swiftly","Rejected: Jastrow's base-form phrase is intransitive ('to fly swiftly'); Krupnik's candidate is the Hifil causative ('to cause to fly'). The two source forms must not cross-match."],
  ["KRU07878","I00270","to cause to grind","to mill, grind","Rejected: Jastrow's base-form phrase is intransitive ('to mill, grind'); Krupnik's candidate is Hifil causative ('to cause to grind'). The separate Hifil source form must not be collapsed into the base verb."],
  ["KRU08143","I00609","to give to taste","to examine, to taste, test, try, experience","Rejected: Jastrow's base-form verb is intransitive ('to taste, test, try'); Krupnik's candidate is Hifil causative ('to give to taste'). Jastrow separately records the Hifil giving-a-taste sense."],
  ["KRU03193","B01105","to be cut","to be cut off, diminished","Rejected: both records distinguish numbered Nifal senses. Jastrow's candidate is Nifal sense 2 ('to be cut off, diminished'); Krupnik's candidate is Nifal sense 1 ('to be cut'). The same Jastrow entry has a separate Nifal sense 1 ('to be cut'), so this cross-numbered pairing must not be accepted."],
  ["KRU04686","D00005","to cause to languish","to melt, pine away, languish","Rejected: Jastrow's Qal sense is intransitive ('to melt, pine away, languish'); Krupnik's candidate is explicitly Hifil and causative ('to cause to languish'). Jastrow separately records a Hifil phrase that corresponds to Krupnik, so the Qal sense must stay separate."],
  ["KRU02796","B00776","to weep, to lament","to cause to weep, make cry","Rejected: Jastrow's Pi. sense 1 is causative ('to cause to weep, make cry'); Krupnik's base-form sense is intransitive ('to weep, to lament'). Jastrow separately records the intransitive Pi. mourning sense, so the causative phrase must not be attached to Krupnik's base verb."],
  ["KRU06547","G00654","dealer in leather bags","maker of and dealer in leather bags","Different occupational scope: Jastrow includes making as well as dealing; Krupnik only says dealer."],
  ["KRU10278","L00533","there is","there is (was) not","The negative particle changes the meaning."],
  ["KRU03526","C00053","The Most High","high, exalted, elevated","Divine title versus ordinary adjective; shared 'high' is not semantic equivalence."],
  ["KRU02827","B00794","to bear first fruits","to bear for the first time","Different senses: first-fruits production versus first birth; retain the separate first-ripening match."],
  ["KRU03023","B00986","royal seat, palace","of the palace","Rejected: Jastrow's phrase is the genitive 'of the palace' (or 'of the royal affairs'), while Krupnik's numbered sense is the palace itself, 'royal seat, palace'. Shared wording does not make these equivalent."],
  ["KRU03220","B01135","valley","Valley of","Rejected: Jastrow's reader phrase 'Valley of' is a construct/proper-name expression requiring a complement; Krupnik's 'valley' is the standalone noun. The grammatical relation is different."],
  ["KRU05415","D00950","with the knowledge of, with the consent of","knowledge, mind; temperament, physical disposition, constitution","Rejected: Jastrow defines the noun 'knowledge/mind' and temperament, while Krupnik's phrase is the idiom 'with the knowledge/consent of'. The shared token is not the same sense."],
  ["KRU17926","T00128","to lie","to lie with, copulate with, cover","Rejected: Jastrow's phrase explicitly means sexual intercourse ('to lie with'); Krupnik's candidate phrase 'to lie' is the separate generic sense of lying/being placed. The related sexual sense in the Krupnik entry is separately numbered."],
  ["KRU18302","T00918","to be broken in","to be broken","Rejected: the reader-extracted Jastrow phrase is only 'to be broken'; Krupnik's gloss adds the distinct intransitive/figurative sense 'to be broken in'. The longer source note is not a separately extracted reader phrase and cannot justify widening the match."],
  ["KRU20168","V01113","from below","below","Rejected: 'from below' specifies a source/direction of movement; Jastrow's 'below' is a location. The added preposition changes the meaning."],
  ["KRU16710","S00123","holiness","his holiness","Rejected: Jastrow's numbered sense is the honorific title 'his holiness' for a person; Krupnik's numbered sense is the abstract noun 'holiness/sanctity'. The title and abstract concept must remain distinct."],
  ["KRU12418","N00250","to conduct o. s.","to lead, conduct","Rejected: Jastrow's Hif. sense is active 'to lead, conduct'; Krupnik's candidate is reflexive 'to conduct oneself'. The entry's separate Hithpael sense is the relevant reflexive form and must not be collapsed into the Hif."],
  ["KRU15603","Q01116","to roll onself","to roll in, cover with","Rejected: Jastrow's base-form phrase 'to roll in, cover with' and Krupnik's reflexive 'to roll oneself' are different constructions. The separate Jastrow/Krupnik reflexive phrase is handled independently."],
  ["KRU18682","U00438","in the name of","name","Rejected: Jastrow's 'name' is a noun; Krupnik's phrase 'in the name of' is a prepositional idiom. Shared headword letters do not make the glosses equivalent."],
  ["KRU18682","U00437","in the name of","name, title;","Rejected: Jastrow's 'name, title' is a noun sense; Krupnik's 'in the name of' is a prepositional idiom. The distinct syntactic function must remain separate."],
  ["KRU20035","V00886","the New Year’s day","the prayers on the New Year interspersed with blowing the Shofar, the Musaf of the New Year’s Day","Rejected: Jastrow defines the New Year prayer service (Musaf), whereas Krupnik sense 1 defines the calendar day itself. Krupnik's separate sense 2 is the prayer-service meaning."],
  ["KRU03682","C00244","to cut, esp: to harvest dates","to cut into","Rejected: Jastrow's Pi. sense is 'to cut into'; Krupnik's primary sense is the Qal 'to cut, especially to harvest dates'. The exact base-form 'to cut' match is already handled separately; this derived sense is not equivalent."],
  ["KRU03956","C00538","to cut, to shear","to cut into, interrupt","Rejected: Jastrow's Pa. gloss refers to interrupting a study (Lam. R. I, 3); Krupnik's gloss refers to cutting/shearing (e.g. myrtle). Shared 'cut' is not the same action."],
  ["KRU04094","C00577","cut, wound","what is to be cut","Rejected: Jastrow's numbered sense is the legal category 'what is to be cut' (foreskin); Krupnik's gloss is 'cut, wound'. These are different meanings and grammatical uses."],








  ["KRU04694","D00017","to flow out","to flow","Rejected: Krupnik explicitly separates 'to flow' (sense 1) from 'to flow out' (sense 2). Jastrow's phrase 'to flow' matches the first sense, not the more specific second sense."],
  ["KRU08294","I00811","an animal afflicted with an organic disease","organic disease","Rejected: the reader emits “organic disease” as a separate Jastrow sense, not as a complete gloss for the animal-disease definition. The complete animal-disease phrase is already mapped independently; this standalone sense must remain separate."],
  ["KRU04454","C01132","to lie down","to cause to lie down","Rejected: Krupnik's unlabelled Qal sense is intransitive ('to lie down'); Jastrow's candidate is explicitly Af. ('to cause to lie down'). The shared root and words do not erase the causative distinction."],
  ["KRU06892","H00561","to turn back","to cause to turn back","Rejected: Krupnik sense 2 is the simple return/turn-back form, while Jastrow's candidate is explicitly Af. and means to cause someone or something to turn back. Jastrow cites Targum Psalms 44:11 for the causative sense; Krupnik cites Psalms 114:3 for the intransitive sense."],
  ["KRU19040","U01115","to cause to lie down","to lie down","Rejected: Krupnik's Aphel is causative ('to cause to lie down'); Jastrow's Qal phrase is intransitive ('to lie down'). The adjacent forms in the same dictionary entry remain distinct."],
  ["KRU20018","V00843","to seize, to take hold on","to cause to be seized, cause to take hold","Rejected: Jastrow's Hifil is causative, while Krupnik's unlabelled base-form gloss is active Qal. Shared 'take hold' wording does not make the grammatical senses equivalent."],
  ["KRU03506","C00027","to make swallow","to swallow","Rejected: Krupnik's candidate is causative ('to make swallow'), while Jastrow's gloss is the simple act 'to swallow'. The causative relation changes the meaning."],
  ["KRU02796","B00776","to weep, to lament","to cause to weep","Rejected: Jastrow explicitly labels the candidate Pi. and defines it causatively ('to cause to weep'); Krupnik gives the simple intransitive 'to weep, to lament'."],
  ["KRU02911","B00898","to make absorb, to sell in a lump","to absorb","Rejected: Jastrow's candidate is the Qal 'to absorb'; Krupnik's matched phrase is the Hifil 'to make absorb'. The causative and intransitive forms must not be consolidated."],
  ["KRU02911","B00898","to absorb, to swallow","to cause swallowing, to make absorb","Rejected: Jastrow's Hifil is causative ('to make absorb'); Krupnik's numbered base-form sense is Qal ('to absorb, to swallow'). The reversed voice distinction is not a synonym match."],
  ["KRU02200","A03397","to come","to bring, carry, cause to come","Rejected: Krupnik's base-form gloss is 'to come'; Jastrow's Af. candidate means 'to bring/cause to come'. The intransitive and causative meanings remain separate." ],
  ["KRU05021","D00458","testament, will","I disposed by will","Rejected: Krupnik defines the noun 'testament/will'; Jastrow's phrase is a finite Greek verb meaning 'I disposed by will'. Shared reference to a will does not make the grammatical meanings equivalent."],
  ["KRU00105","A00172","precious stone","stone","Rejected: 'stone' is the general material/object sense; Krupnik's gloss is specifically 'precious stone'. Jastrow's separate jewel gloss is the relevant narrower sense, so the generic stone phrase must not be absorbed."],
  ["KRU00900","A01406","prohibition","a coincidental prohibition","Rejected: Jastrow's numbered sense is the technical category of two prohibitions taking effect simultaneously; Krupnik's sense is the general prohibition. A subtype is not interchangeable with the generic category."],
  ["KRU00900","A01406","prohibition","a heavier prohibition","Rejected: Jastrow's numbered sense is a technically stronger prohibition imposing wider restrictions; Krupnik's gloss is the generic prohibition. The specific legal category must remain distinct."],
  ["KRU01358","A02071","night","last night","Rejected: Jastrow's phrase is the adverbial time reference 'last night'; Krupnik's gloss is the general noun 'night'. The specific temporal expression is not a synonym for the broader period."],
  ["KRU02375","B00250","first fruits","the first","Rejected: Jastrow explicitly explains 'the first' as the lowest layer in a clay dam; Krupnik sense 2 means first fruits. Krupnik's separate sense 3 'lowest layer' is the matching sense and must remain distinct from first fruits."],
  ["KRU07673","H01900","to close up","to close a benediction","Rejected: Krupnik sense 1 is the physical act of closing an opening (Berakhot 6a); Jastrow sense 3 is the liturgical act of closing a benediction (Megillah 22b). The shared verb does not erase the numbered-sense and citation distinction."],
  ["KRU08552","J00234","weight, heaviness","feeling of heaviness","Rejected: Jastrow sense 3 is a feeling of heaviness (asthma) cited at Shabbat 140a; Krupnik's weight/heaviness sense is physical weight at Menahot 94b. Jastrow's separate sense 2 'weight' is already the matching sense."],
  ["KRU11621","M01807","a trader enjoying a monopoly","a trading mart enjoying a monopoly.","Rejected: Jastrow describes the market/place enjoying monopoly privileges; Krupnik describes the individual trader. The shared monopoly wording does not make the referents identical."],
  ["KRU06892","H00561","to turn back","to cause to turn back, to cause to flee","Rejected: Krupnik gives the intransitive act of turning back; Jastrow's Af. phrase is causative, making someone turn back or flee. Preserve the voice distinction."],
  ["KRU01358","A02071","night","this evening, last night","Rejected: Krupnik's gloss is the general noun 'night'; Jastrow's phrase is an adverbial time expression ('this evening/last night'). The specific temporal expression is not interchangeable with the noun."],
  ["KRU07673","H01900","to close, to end","to close up","Rejected: Krupnik sense 3 means to finish/close a benediction (Megillah 22b), while Jastrow sense 1 means physically closing an opening (Berakhot 6a). The shared verb is not the same numbered or contextual sense."],
   ["KRU04454","C01132","to recline (for meals), to lie down, to sleep","to cause to lie down","Rejected: Jastrow's candidate is explicitly the Af. causative 'to cause to lie down'; Krupnik's cited entry gives the base/reflexive actions 'to recline, lie down, sleep'. The causative and non-causative forms must remain separate."],
  ["KRU19040","U01115","to cause to lie down","to lie down; to die; to lie with","Rejected: Krupnik's candidate is the Af. causative 'to cause to lie down', while Jastrow's base-form gloss describes lying down, dying, or lying with. The change in verbal stem and valency is substantive."],
  ["KRU03359","B01292","a benediction of consolation","benediction, prayer to be recited on certain occasions","Rejected: Krupnik's phrase is a particular benediction of consolation; Jastrow's phrase is the general category of a benediction/prayer. A specific subtype is not interchangeable with the broader category."],
  ["KRU03589","C00131","a certain man, euphem: I, thou","man","Rejected: Jastrow's 'man' is the ordinary noun, while Krupnik records a euphemistic pronominal use ('I, thou'). The shared lexical gloss does not establish the same grammatical use."],
  ["KRU04798","D00142","gold coin","gold","Rejected: Jastrow's gloss denotes gold as a substance/material; Krupnik's numbered gloss denotes a gold coin. The material and the object made from it are distinct senses."],
  ["KRU04826","D00178","with one’s back to","back","Rejected: Jastrow's gloss is the noun 'back'; Krupnik's phrase is the relational idiom 'with one's back to'. The shared word does not make the noun and phrase equivalent."],
  ["KRU04855","D00335","careful, accurate","calculating, accurate scholar","Rejected: Jastrow describes a person (an accurate/calculating scholar), while Krupnik's phrase describes the quality 'careful, accurate'. Person and attribute are different grammatical meanings."],
  ["KRU04934","D00335","accurate","calculating, accurate scholar","Rejected: Jastrow describes a person (an accurate/calculating scholar), while Krupnik's phrase describes the quality 'accurate'. Person and attribute are different grammatical meanings."],
  ["KRU04983","D00407","to push","to push aside, drive off","Rejected: Jastrow's candidate is the Af. 'to push aside/drive off'; Krupnik sense 1 is the base 'to push'. Krupnik's separate sense 2 'to set aside' is the appropriate related sense, so this pair would attach the Af. meaning to the wrong numbered sense."],
  ["KRU04994","D00411","to fear","to frighten, to cause fear","Rejected: Jastrow's Pa. is causative 'to frighten/cause fear'; Krupnik's candidate is the intransitive 'to fear'. The change in valency is substantive."],
  ["KRU05030","D00470","Divine Speech","utterance, speech, dictate","Rejected: the Jastrow phrase is the general noun 'utterance/speech'; Krupnik's candidate is the technical, hypostasized Divine Speech. Jastrow separately identifies that technical sense, so the general gloss must not be merged into it."],
  ["KRU04069","C00663","Emperor Caius Caligula","Caius, Gaius","Rejected: the Jastrow sense 'Caius, Gaius' is a general gentile-name form used with Lucius; Krupnik's numbered sense is the specific Roman emperor Caligula. Both entries separately contain the Emperor Caius Caligula sense, so this cross-numbered pairing is false."],
  ["KRU04069","C00663","Caius, Gaius","Emperor Caius Caligula","Rejected: Krupnik's 'Caius, Gaius' is the general gentile-name form, while Jastrow's numbered sense is the specific Emperor Caius Caligula. The exact emperor sense is separately represented in both entries."],
  ["KRU16515","R00567","swelling, morbid growth","growth, sprout, plant","Rejected: Jastrow's candidate is the ordinary growth of a plant or sprout; Krupnik's numbered sense is a pathological swelling/morbid growth. Jastrow separately lists morbid growths and ulcers as a distinct transferred sense, so the general plant-growth phrase must not be paired with it."],
  ["KRU19456","U01960","to rest, to dwell","to cause to rest","Rejected: Jastrow's Hifil sense 1 is causative ('to cause to rest') and cites Shabbat 139a, Sanhedrin 7a, and Genesis Rabbah 7. Krupnik's candidate is the separate base-form 'to rest, to dwell' sense, cited at Sanhedrin 11a. Krupnik's own Hifil 'to cause to rest' is the corresponding derived sense."],
  ["KRU17591","S01764","to cause to leap","to leap; to skip","Rejected: Jastrow's Piel sense 1 means to leap/skip (an intransitive action); Krupnik's Hifil means to cause someone or something to leap. The stems, valency, and cited examples differ; Jastrow's separate Piel causative sense is not this candidate."],
  ["KRU12265","M03050","college, academy","the proceedings at college, subject of discussions","Rejected: Jastrow's numbered sense is the proceedings or subject discussed at a college; Krupnik's numbered sense is the college/academy institution itself. The same entries contain separate institution and discussion senses, so this cross-numbered pairing is not equivalent."],
  ["KRU13570","O00825","the possessor of confiscated property","property confiscated by the Roman government","Rejected: Jastrow's gloss names the confiscated property, while Krupnik's numbered sense names the person possessing it. Object and possessor are different referents."],
  ["KRU13570","O00825","the law concerning the purchase of confiscated property","property confiscated by the Roman government","Rejected: Jastrow's gloss names the confiscated property itself; Krupnik's numbered sense names the legal rule governing its purchase. The legal rule and the property are distinct meanings."],
  ["KRU05424","D00964","to force","to hammer, force into a groove","Rejected: Jastrow's candidate is the base-form action of hammering/fitting into a groove; Krupnik's numbered sense is the derived Pi. 'to force/enforce'. Jastrow's separate Pi. sense is the matching legal-enforcement meaning."],
  ["KRU05591","E00024","bringing about","carrying, bringing","Rejected: Jastrow sense 1 is physical carrying/bringing; Krupnik sense 2 is 'bringing about/making'. The sources explicitly distinguish the physical action from causing a result."],
  ["KRU05663","E00156","one afflicted with dropsy","dropsy;","Rejected: Jastrow's gloss names the disease; Krupnik's numbered sense names a person afflicted with it. Disease and patient are not synonymous."],
  ["KRU05691","E00230","to dispose of oneself","to change one’s legal status, to dispose of","Rejected: Krupnik's reflexive phrase 'to dispose of oneself' differs from Jastrow's Pi. sense 'to dispose of/change one's legal status'. The grammatical direction and valency differ."],
  ["KRU05879","E00526","cause of fitness","preparation; fitness","Rejected: Jastrow's gloss names preparation/fitness as a state or quality; Krupnik's numbered gloss is the cause that produces fitness. Cause and resulting state are distinct."],
  ["KRU06074","E00858","here is, behold","here is a case of one, if","Rejected: these are different discourse constructions: Krupnik's deictic 'here is/behold' versus Jastrow's conditional/legal formula 'here is a case of one, if'. Shared opening words are insufficient."],
  ["KRU06199","F00094","a disease of the eye","in the eye","Rejected: Jastrow's phrase locates something 'in the eye'; Krupnik names an eye disease. Location and disease are different meanings."],
  ["KRU06334","G00246","to let run","to flow, run","Rejected: Krupnik's candidate is causative 'to let run'; Jastrow's phrase is intransitive 'to flow/run'. The separate Krupnik 'to flow' sense is the appropriate match."],
  ["KRU06377","G00345","forged","forgery, a forged document","Rejected: Krupnik's adjective 'forged' describes an object; Jastrow's noun phrase names forgery/a forged document. The grammatical category and referent differ."],
  ["KRU06432","G00433","beer","Egyptian beer","Rejected: Jastrow's phrase identifies a specific regional beer; Krupnik's gloss is the broader beverage category. A subtype is not interchangeable with the generic term."],
  ["KRU06463","G00489","sprinkling","sprinkling fluid, perfume","Rejected: Krupnik's gloss names a liquid/substance used for sprinkling; Jastrow's gloss names the action or substance as a broad phrase. The source definitions do not establish the same individual sense."],
  ["KRU06568","G00695","to make shine","to shine, sparkle, rise","Rejected: Krupnik's Hif. is causative 'to make shine'; Jastrow's candidate is the base intransitive 'to shine/sparkle/rise'. The separate derived form must remain distinct."],
  ["KRU06605","H00040","to fall with force","to force, to knock open","Rejected: Krupnik's Nif. is passive/intransitive 'to fall with force'; Jastrow's candidate is active 'to force/knock open'. The voice and direction of the action differ."],
  ["KRU06867","H00526","to see","to show, let see, reveal; to lay before a teacher for examination","Rejected: Krupnik's base form means 'to see'; Jastrow's candidate is Af. causative 'to show/let see'. The source entry separately lists the base-form seeing sense."],
  ["KRU06922","H00615","to sin","to cause to sin","Rejected: Krupnik's base verb 'to sin' is intransitive; Jastrow's Hif. is causative 'to cause to sin'. These are different verbal stems and valencies."],
  ["KRU02359","B00227","bright","bright spot","Rejected: Jastrow's gloss is a noun phrase describing a bright spot in a cloud; Krupnik's gloss is the adjective 'bright'. The grammatical meaning and referent differ."],
  ["KRU10778","M00434","Persian festivals","a Persian","Rejected: Jastrow's reader phrase 'a Persian' denotes a person, while Krupnik's gloss denotes a Persian festive season. Jastrow separately describes the seasonal meaning in its source record; the person phrase must not be paired with it."],
  ["KRU04257","C00871","the wheel of) fortune","wheel","Rejected: Krupnik's numbered sense is the figurative wheel of fortune/changes of fortune, while Jastrow's phrase is the physical wheel or wheel-work. These are distinct senses under the same headword."],
  ["KRU06229","G00040","purchase","purchase money","Rejected: Krupnik's 'purchase' denotes the act or transaction of buying; Jastrow's numbered sense is the money paid for a purchase. The transaction and its payment are not synonyms."],
  ["KRU09417","K00677","a mad dog","dog","Rejected: Krupnik defines the specific condition 'mad dog'; Jastrow's candidate is the general animal term 'dog'. A narrower subtype is not interchangeable with the general meaning."],






  ["KRU09583","K00873","lap of the lungs","border, lap","Rejected: Jastrow's complete gloss means a border or lap; Krupnik's sense is the anatomical lap/lobe of the lungs. The referents differ."],
  ["KRU11129","M00995","to reach, to arrive","to cause to reach; to fetch, bring, offer","Rejected: Krupnik's Qal 'to reach/arrive' is intransitive; Jastrow's Afel phrase is causative. Krupnik lists the causative 'to bring' separately."],
  ["KRU11476","M01571","to take counsel","to counsel, persuade","Rejected: Krupnik's Ithpael means to take counsel/consult; Jastrow's Afel phrase means to counsel or persuade another. The direction of the action differs."],
  ["KRU12062","M02683","bitter","bitterness, bitter disposition, grief","Rejected: Krupnik's adjective 'bitter' describes a quality; Jastrow's complete noun gloss denotes bitterness, disposition, or grief."],
  ["KRU13714","O01078","to get blind","to blind, make blind","Rejected: Krupnik's reflexive/ingressive form means 'to get blind'; Jastrow's Piel is transitive/causative 'to blind'. The grammatical voice and direction differ."],
  ["KRU14945","P01516","bar, ball","crystal, glass ball","Rejected: Jastrow describes a glass/crystal ball or lantern glass; Krupnik's numbered sense is a metal bar/ingot. The shared word 'ball' is not the same referent."],
  ["KRU16832","S00375","to stand, to exist","to cause to stand","Rejected: Krupnik's Qal means to stand/exist; Jastrow's causative phrase means to cause something to stand. The valency differs."],
  ["KRU17591","S01764","to cause to leap","to leap","Rejected: Krupnik's Hifil is causative 'to cause to leap'; Jastrow's Piel candidate is the intransitive 'to leap'. The verbal stem and valency differ."],
  ["KRU17802","S02199","to congeal","to cause to congeal","Rejected: Krupnik's base verb means 'to congeal'; Jastrow's Hifil is causative 'to cause to congeal'. The direction of action differs."],
  ["KRU18104","T00536","to cause to trust","to trust","Rejected: Krupnik's base form means 'to trust'; Jastrow's Afel is causative 'to cause to trust'. The stem and valency differ."],
  ["KRU18104","T00536","to trust","to cause to trust","Rejected: Jastrow's base form means 'to trust'; Krupnik's Afel is causative 'to cause to trust'. The stem and valency differ."],
  ["KRU18552","U00221","to reel","to cause to reel","Rejected: Krupnik's Qal means 'to reel'; Jastrow's Hifil means 'to cause to reel'. The valency is different."],
  ["KRU18559","U00233","to run","to make run, to send","Rejected: Krupnik's base verb means 'to run'; Jastrow's Piel candidate is causative 'to make run/send'. The stem and direction differ."],
  ["KRU18580","U00267","to cast, to throw","to cast the spindle, to spin","Rejected: Krupnik's 'to cast' means throw; Jastrow's spindle phrase means to spin. The same English token masks different actions."],
  ["KRU18580","U00373","to cause to swim, to teach swimming","to roam, fly, swim, row","Rejected: Krupnik's Hifil is causative 'to cause to swim'; Jastrow's Qal phrase is intransitive 'to swim/roam'. The stems and valency differ."],
  ["KRU18580","U00372","to cause to swim, to teach swimming","to roam, fly, float, swim","Rejected: Krupnik's Hifil is causative; Jastrow's Qal is intransitive. The source entries distinguish the two forms."],
  ["KRU18580","U00372","to swim","to cause to swim","Rejected: Jastrow's Hifil is causative 'to cause to swim'; Krupnik's base form means 'to swim'. The direction of action differs."],
  ["KRU19057","U01145","lying (down)","lying with, carnal connection","Rejected: Krupnik's sense is a reclining/lying position; Jastrow's phrase denotes sexual intercourse. These are distinct meanings."],
  ["KRU19122","U01293","to err","to cause to err, let go astray","Rejected: Krupnik's Qal is intransitive 'to err'; Jastrow's Afel is causative 'to cause to err'."],
  ["KRU19122","U01293","to cause to err","to let one's self go, err, forget","Rejected: Krupnik's Afel is causative, while Jastrow's Ithpeel is reflexive/intransitive; the stems and direction differ."],
  ["KRU19244","U01512","to hear","to cause to hear, cause to be heard, announce, proclaim","Rejected: Krupnik's Qal means 'to hear'; Jastrow's Afel means to cause something to be heard/announce."],
  ["KRU19244","U01512","to understand","to give to understand; to teach, prove","Rejected: Krupnik's base verb means 'to understand'; Jastrow's Afel is causative 'to give to understand/teach'."],
  ["KRU09839","K01245","issue of the womb","womb","Rejected: Krupnik's numbered sense means offspring/fruit of the womb; Jastrow's gloss denotes the womb itself. The organ and its issue are distinct referents."],
  ["KRU08552","J00234","weight, heaviness","feeling of heaviness;","Rejected: Jastrow's candidate is its separate sense 3, the feeling of heaviness/asthma (Sabbath 140a), while Krupnik's gloss is physical weight/heaviness (Menachot 94b). The shared headword record contains both senses, but the citations belong to different numbered meanings."],
  ["KRU08692","J00409","to cause to swear","to swear","Rejected: Jastrow and Krupnik both distinguish the Qal sense 'to swear' from the Afel sense 'to cause to swear'. This cross-pair reverses the numbered/derived senses and their citations."],
  ["KRU08692","J00409","to swear","to cause to swear","Rejected: Jastrow and Krupnik both distinguish the Qal sense 'to swear' from the Afel sense 'to cause to swear'. This cross-pair reverses the numbered/derived senses and their citations."],
  ["KRU11076","M00913","product of the mine","mine","Rejected: both dictionaries explicitly number 'mine' as sense 1 and 'product of the mine' as sense 2. This candidate pairs the two opposite senses; retain only the corresponding numbered matches."],
  ["KRU11076","M00913","mine","product of the mine","Rejected: both dictionaries explicitly number 'mine' as sense 1 and 'product of the mine' as sense 2. This candidate pairs the two opposite senses; retain only the corresponding numbered matches."],
  ["KRU09280","K00005","to ache, to pain","to cause pain, wound, grieve","Rejected: Jastrow's Pael is causative/transitive ('to cause pain, wound, grieve'); Krupnik's Qal is intransitive ('to ache, to pain'). Different stems and valencies."],
  ["KRU09019","K00103","to be proved false","to be false","Rejected: Jastrow's base-form sense 'to be false' differs from Krupnik's Ithpael/passive 'to be proved false'. The derived stem and meaning are distinct."],
  ["KRU09621","K00950","to give to chew","to cut, chew","Rejected: Krupnik's Afel is causative ('to give to chew'), while Jastrow's base-form gloss is 'to cut, chew'. The agent/action distinction must remain."],
  ["KRU12604","N00572","to move","to cause to move, to pass","Rejected: Jastrow's Hifil is causative ('to cause to move'); Krupnik's Qal is intransitive ('to move'). Do not merge the derived and base stems."],
  ["KRU13084","N01394","to fall off, to drop","to crumble, fall in","Rejected: Jastrow's Pael sense describes a pit crumbling/falling in; Krupnik's gloss describes something falling off or dropping. The cited examples and direction of motion differ."],
  ["KRU07231","H01123","to cast in","to cast a lot; to assign","Rejected: Krupnik's gloss means casting/depositing money into a treasury; Jastrow's numbered sense is casting lots and assigning by lot. The shared verb 'cast' is not a shared meaning."],
  ["KRU08746","J00482","to take counsel","to counsel","Rejected: Jastrow's base-form 'to counsel' is transitive, while Krupnik's Ithpael 'to take counsel' is reflexive/reciprocal. The stems and valencies differ."],
  ["KRU08746","J00482","to counsel","to take counsel, to deliberate, plan.","Rejected: Jastrow's Ithpael 'to take counsel' is reflexive/reciprocal, while Krupnik's base-form 'to counsel' is transitive. The stems and valencies differ."],
  ["KRU08801","J00556","to set on fire","to burn; to be on fire","Rejected: Jastrow's Qal is intransitive 'to burn/be on fire'; Krupnik's Hifil is causative 'to set on fire'. Different voice and valency."],
  ["KRU09509","J00789","how! how many! how much!","how many, many","Rejected: Jastrow's 'many' is its third numbered sense, while Krupnik's candidate is the interrogative 'how many' sense. The shared words cross numbered senses."],
  ["KRU09880","K01324","to be proper, to be fit","to be made fit; to be pronounced fit; to be prepared; to be fitted for levitical uncleanness","Rejected: Jastrow's candidate is Hifil causative/ritual qualification; Krupnik's gloss is the base Qal 'to be fit'. Different stems and valencies."],
  ["KRU09469","K00734","coronation","coronation tax","Rejected: Krupnik's gloss is the tax/levy associated with coronation; Jastrow's gloss is the coronation itself. The event and its tax are distinct."],
  ["KRU09927","K01392","to be afflicted with leprosy","to be smitten, afflicted","Rejected: Krupnik's Ithpael is the specific condition of being afflicted with leprosy; Jastrow's Qal sense is to touch/strike/afflict more generally. Different stems and meanings."],
  ["KRU10800","M00471","to let sink","to decline, sink","Rejected: Jastrow's Qal is intransitive 'to decline/sink'; Krupnik's gloss is causative 'to let sink'. Different valencies."],
  ["KRU10904","M00637","bald-headed","bald-headed person","Rejected: Jastrow's gloss is an adjective describing a state; Krupnik's gloss is a noun denoting a person. Different grammatical categories."],
  ["KRU11090","M00938","burn (wound)","singe, burn","Rejected: Krupnik's gloss names a burn/wound (noun), while Jastrow's candidate is the action 'singe/burn'. The shared word does not establish the same part of speech or sense."],
  ["KRU12112","M02786","blow with the fist","fist","Rejected: Jastrow's gloss names the body part/fist, while Krupnik's gloss names a blow delivered with it. Object and action are distinct."],
  ["KRU12112","M02786","fist","a blow with the fist","Rejected: Jastrow's gloss names the action, while Krupnik's gloss names the body part. Object and action are distinct."],
  ["KRU11379","M01366","hammer","striking with the hammer","Rejected: Krupnik's gloss names the instrument (hammer); Jastrow's gloss names the action of striking with it."],
  ["KRU11593","M01759","afternoon prayer","afternoon","Rejected: the time of day and the prayer performed at that time are related but distinct meanings."],
  ["KRU12052","M02669","haughty","a haughty man","Rejected: Krupnik's adjective describes a quality, while Jastrow's phrase is a noun denoting a person."],
  ["KRU12466","N00340","to rest","to set at rest; to set down, place","Rejected: Jastrow's phrase is causative/transitive 'to set at rest, place'; Krupnik's candidate is intransitive 'to rest'. Different valency."],
  ["KRU12466","N00340","to rest","to wish rest","Rejected: Jastrow's 'to wish rest' is not the same lexical action as Krupnik's intransitive 'to rest'."],
  ["KRU12466","N00341","to rest","to give rest, to assuage","Rejected: Jastrow's phrase is causative 'to give rest'; Krupnik's candidate is intransitive 'to rest'. Different valency."],
  ["KRU12574","N00534","to go down","to put down","Rejected: Jastrow's gloss is transitive 'to put down'; Krupnik's gloss is intransitive 'to go down'. Different direction and valency."],
  ["KRU12574","N00534","to go down","to put down, rest; to let come down","Rejected: Jastrow's compound gloss includes transitive putting/letting down; Krupnik's candidate is intransitive going down."],
  ["KRU12604","N00572","to move","to cause to move","Rejected: Jastrow's causative phrase 'to cause to move' differs from Krupnik's intransitive 'to move'."],
  ["KRU13714","O01078","to get blind","to blind","Rejected: Jastrow's gloss is causative 'to blind'; Krupnik's gloss is inchoative 'to get blind'. Different direction of action."],
  ["KRU13498","O00698","red, reddish","red meat","Rejected: Jastrow's gloss is the color red; Krupnik's gloss is red meat. Color and substance are distinct meanings."],
  ["KRU14003","O01598","putrid substance","putrid","Rejected: Jastrow's gloss is an adjective describing a state; Krupnik's gloss is a noun denoting a substance."],
  ["KRU13028","N01300","to cause to forget","to forget","Rejected: Jastrow's base form 'to forget' differs from Krupnik's causative 'to cause to forget'."],
  ["KRU13028","N01301","to cause to forget","to forget","Rejected: Krupnik's causative form 'to cause to forget' differs from Jastrow's base 'to forget'."],
  ["KRU13065","N01356","to cause to blow","to blow","Rejected: Jastrow's causative form 'to cause to blow' differs from Krupnik's base 'to blow'."],
  ["KRU14050","O01705","to stop speaking","to stop up, close, shut","Rejected: Jastrow's gloss means to stop up/close an object; Krupnik's gloss means to stop speaking. The shared verb 'stop' is not a shared sense."],
  ["KRU14118","P00089","to circle","to draw a circle","Rejected: Jastrow's Pi'el is the causative action of drawing a circle; Krupnik's Qal is to circle/be circular. Different stems and actions."],
  ["KRU14686","P01052","to keep engaged","to work at, be engaged in","Rejected: Jastrow's Qal is to work/be engaged in; Krupnik's Hifil is causative 'to keep engaged'. Different stems and valencies."],
  ["KRU14662","P00972","to fast","to cause privation; to cause to fast","Rejected: Jastrow's causative is to make someone fast; Krupnik's gloss is the intransitive act of fasting."],
  ["KRU14634","P00903","to be made dim","to be dim","Rejected: Jastrow's Qal is intransitive 'to be dim'; Krupnik's Hifil is causative 'to make dim'. Different valencies."],
  ["KRU14634","P00904","to be made dim","to be dim","Rejected: Jastrow's Qal is intransitive 'to be dim'; Krupnik's Hifil is causative 'to make dim'. Different valencies."],
  ["KRU14842","P01338","to denude oneself","to strip, denude","Rejected: Jastrow's gloss is transitive stripping/denuding; Krupnik's reflexive gloss is to denude oneself. Different valencies."],
  ["KRU15002","Q00076","deterioration","indemnity for deterioration","Rejected: Jastrow's gloss is compensation/indemnity for deterioration; Krupnik's gloss is the deterioration itself."],
  ["KRU15169","Q00380","purple purple cloak","purple","Rejected: Jastrow's phrase denotes a purple cloak/garment; Krupnik's gloss is the color purple. Object and color are distinct."],
  ["KRU15533","Q00991","to work","to make work, to subject, rule","Rejected: Jastrow's gloss is causative 'to make work/subject'; Krupnik's gloss is the base 'to work'."],
  ["KRU15769","Q01943","to uncover oneself","to uncover","Rejected: Krupnik's Nifal is reflexive 'to uncover oneself'; Jastrow's candidate is the transitive action 'to uncover'. Different valency."],
  ["KRU15958","Q01754","to fly","to cause to fly; to chase","Rejected: Jastrow's causative 'to cause to fly' differs from Krupnik's intransitive 'to fly'."],
  ["KRU16009","Q01836","wonderful","wonderful deed, wonder.","Rejected: Jastrow's gloss is a noun denoting a deed/wonder; Krupnik's gloss is an adjective 'wonderful'."],
  ["KRU16054","Q01915","Persian","Persian mile.","Rejected: Jastrow's gloss denotes a Persian mile (a measure); Krupnik's gloss is the adjective/ethnonym Persian."],
  ["KRU16113","Q02021","to separate oneself","to separate","Rejected: Jastrow's Qal is the transitive/base action 'to separate'; Krupnik's Nifal is reflexive 'to separate oneself'. Different valency."],
  ["KRU16113","Q02021","to separate oneself","to separate, keep off","Rejected: Jastrow's Qal 'to separate/keep off' is transitive; Krupnik's Nifal is reflexive 'to separate oneself'."],
  ["KRU16113","Q02021","to separate oneself","to separate; to set aside, dedicate","Rejected: Jastrow's base-form separation/dedication differs from Krupnik's reflexive 'to separate oneself'."],
  ["KRU16515","R00565","to grow","to cause to grow, produce","Rejected: Jastrow's causative 'to cause to grow/produce' differs from Krupnik's intransitive 'to grow'."],
  ["KRU16626","R00808","to distress","to cause distress","Rejected: Jastrow's causative 'to cause distress' differs from Krupnik's base 'to distress'."],
  ["KRU16615","R00787","to have a human need","to need, want","Rejected: Jastrow's Qal is general need/want; Krupnik's euphemistic Nifal means to relieve oneself. Different sense and stem."],
  ["KRU16832","S00375","to stand","to cause to stand","Rejected: Jastrow's causative form 'to cause to stand' differs from Krupnik's intransitive 'to stand'."],
  ["KRU17319","S01318","to consume oneself","to consume, burn; to roast, parch","Rejected: Krupnik's reflexive form means to consume oneself; Jastrow's candidate is the transitive act of consuming/burning."],
  ["KRU17591","S01764","to cause to leap","to leap","Rejected: Krupnik's causative form 'to cause to leap' differs from Jastrow's intransitive 'to leap'."],
  ["KRU16731","S00174","the content of a pot, dish","pot.","Rejected: Jastrow's gloss names the vessel (pot); Krupnik's gloss names its contents. Container and content are distinct."],
  ["KRU17802","S02199","to cause to congeal","to become solid, congeal, contract","Rejected: Jastrow's gloss is intransitive 'to become solid/congeal'; Krupnik's gloss is causative 'to cause to congeal'."],
  ["KRU18011","T00306","young","youth, young man","Rejected: Jastrow's gloss is an adjective 'young'; Krupnik's gloss is a noun denoting a young man."],
  ["KRU12805","N00917","to take","to cause to take","Rejected: Jastrow's causative 'to cause to take' is transitive; Krupnik's base gloss is 'to take'. The stems/valencies differ."],
  ["KRU12967","N01191","to hold","to cause to hold, to give, hand","Rejected: Jastrow's causative 'to cause to hold/give' differs from Krupnik's base 'to hold'."],
  ["KRU13282","O00335","to grow blind","to blind","Rejected: Jastrow's Pael is causative 'to blind'; Krupnik's gloss is inchoative 'to grow blind'. Different direction of action."],
  ["KRU03339","B01267","bending the knee","knee, young shoot.","Rejected: Jastrow's 'knee, young shoot' is its separately numbered young-shoot sense; Krupnik's candidate is sense 1, bending the knee. The same headword does not make these senses equivalent."],
  ["KRU08594","J00294","to be warm, hot","to be in hot passion","Rejected: Jastrow describes ordinary warmth/heat and heating a flock; Krupnik's reflexive stem is specifically to become heated with passion. The shared root and word 'hot' do not establish the same verbal sense."],
  ["KRU04257","C00872","wheel","the wheel of) fortune","Rejected: Jastrow's candidate is the physical wheel, while Krupnik's numbered sense is the figurative wheel of fortune. They are distinct senses under the same headword."],
  ["KRU04361","C00995","the shape of a Gamma","Gamma, the third letter of the Greek alphabet","Rejected: Jastrow's sense is an object shaped like the Greek letter Gamma; Krupnik defines the letter itself. Shape and letter are related but not synonymous."],
  ["KRU04383","C01035","entirely burnt","entirely","Rejected: Jastrow's phrase is an adjectival/passive description 'entirely burnt'; Krupnik's gloss is the adverb 'entirely'. The shared word is not the same lexical meaning."],
  ["KRU05283","D00793","the male of the flock, ram","male offspring","Rejected: Jastrow's phrase is specifically a ram (male sheep); Krupnik's numbered sense is male offspring/issue. These are different referents and numbered senses."],
  ["KRU05607","E00048","fire","the kindling of fire","Rejected: Jastrow's sense 3 denotes fire/fuel for an altar, while Krupnik's sense 1 denotes the act/law of kindling fire on Shabbat. Substance and action must remain distinct."],
  ["KRU06229","G00040","purchase","object of purchase, goods","Rejected: Krupnik's gloss is the act/transaction of purchasing; Jastrow's phrase names the goods or object acquired. Transaction and object are distinct."],
  ["KRU06639","H00106","ankle","loop of ribands on the shoe, ankle loop","Rejected: Jastrow defines a decorative loop on a shoe; Krupnik's gloss is the body part ankle. The shared word is part of the compound description, not the lexical meaning."],
  ["KRU06922","H00616","to sin","to cause to sin","Rejected: Jastrow's causative phrase means to make another person sin; Krupnik's base verb is intransitive. Preserve the causative/base-form distinction."],
  ["KRU07105","H00919","scholar","one pretending to be a scholar","Rejected: Jastrow defines an impostor/pretender, while Krupnik's gloss is an actual scholar. The referents are opposites, not synonyms."],
  ["KRU07217","H01099","to pass by","to pass repeatedly, promenade","Rejected: Jastrow's phrase describes repeated passing/promenading; Krupnik's phrase is passing by. The manner and sense are not equivalent."],
  ["KRU07820","I00190","to fly","to cause to fly","Rejected: Jastrow's phrase is causative; Krupnik's is the intransitive base verb. Preserve the stem distinction."],
  ["KRU08207","I00692","leprosy","white spot, indication of leprosy","Rejected: Jastrow's phrase is a visible sign/indication of leprosy; Krupnik's gloss names the disease itself."],
  ["KRU08228","I00721","troublesome","a troublesome person, bore","Rejected: Jastrow names a person who is troublesome; Krupnik's adjective describes a quality. The person and attribute are not the same lexical meaning."],
  ["KRU06639","H00106","saddle","a band with which the saddle or housing of an animal is fastened around its belly;","Rejected: Jastrow's sense 3 is the strap/band that fastens the saddle, while Krupnik's sense 3 is the saddle itself. The fastening band and the saddle are related but distinct objects."],

  ["KRU08535","J00206","Greek (language)","Grecian, Greek","Rejected: Krupnik's candidate is specifically the Greek language, while Jastrow's reader phrase describes a Grecian/Greek person or adjective. Jastrow's examples separately name Greek language and Greek culture; do not turn the adjective into a language sense."],
  ["KRU08593","J00288","single, lonely","single authority, opinion of one","Rejected: Krupnik describes an individual/solitary state, while Jastrow's phrase means a single authority or the opinion of one person. The shared word 'single' does not make the institutional/opinion sense equivalent."],
  ["KRU06924","H00617","sin","unexpiated sin, consequence of sin","Rejected: Jastrow's phrase specifies unexpiated sin or its consequence, while Krupnik gives the general category 'sin'. The source glosses do not establish the same individual sense."],


  ["KRU08919","J00720","an orphan Amen, the responder not having heard the benediction to which the Amen refers","fatherless, orphan, public charge","Rejected: Krupnik's phrase denotes an 'orphan Amen' (a response said without hearing the benediction), not an orphaned child or person supported by the community. The shared word 'orphan' is incidental."],
  ["KRU09356","K00599","precious stone","rock, stone, ball","Rejected: Krupnik's numbered sense is specifically a precious stone, while the candidate Jastrow phrase is the general rock/stone/ball sense. Jastrow's separate jewel/pearl example is not the same reader-extracted gloss."],
  // Keep the market-place sense separate from the market-retailer sense in the same source records.
  ["KRU13430","O00584","retailer in the market, huckster","market-stand, provision market","Rejected: these are different numbered senses in the same records. Jastrow's market-stand/provision-market sense names the place or stall; Krupnik's retailer/huckster sense names the seller. The shared word 'market' does not make the place and vendor synonymous."],
  ["KRU07111","H00931","tenant on a fixed rent payable in kind","the fixed annual rent in kind","Rejected: the Jastrow phrase is explicitly numbered sense 2 (the rent itself), while the Krupnik phrase is sense 1 (the tenant). The same Krupnik entry has a separate sense 2 for rent; do not pair Jastrow rent with the tenant sense."],
  ["KRU13508","O00718","agreement","an implicit condition the non-fulfillment of which annuls the agreement","Rejected: Krupnik's first numbered sense is the agreement/contract itself; Jastrow's third numbered sense is the implicit condition that may annul that agreement. The shared word 'agreement' names the object of the condition, not the same meaning. Keep the numbered senses separate."],

  // Cross-numbered sense and binyan lookalikes are not synonym pairs.
  ["KRU09509","K00789","how! how many! how much!","how many, many","Rejected: Krupnik sense 1 is the interrogative 'how/how many/how much'; Jastrow sense 3 is the indefinite quantity 'many'. The shared words 'how many' occur in other Jastrow senses, not this numbered sense."],
  ["KRU02342","B00184","to shine","to shine with a pale light, be white, glisten","Rejected: Krupnik is Hifil 'to shine', while the candidate Jastrow gloss is the separate Qal sense. Jastrow has its own Hifil 'to shine, be bright' sense; do not pair across binyanim."],
  ["KRU15744","Q01350","to cease","to interrupt; to cause to cease; to leave off; to pause","Rejected: the candidate inventory row is Jastrow's complete Hifil gloss 'to interrupt; to cause to cease; to leave off; to pause' paired with Krupnik's Qal/neuter 'to cease'. Jastrow separately has a Qal 'to cease' sense citing Sotah IX:9, which is the matching source sense. Preserve the binyan/valency distinction."],
  ["KRU16051","Q01911","half a Maneh","part, half","Rejected: Krupnik's numbered sense is the specific measure 'half a Maneh'; Jastrow's candidate is the separate general sense 'part, half'. Jastrow has a distinct half-a-Maneh sense, so this candidate crosses numbered meanings."],
  ["KRU16051","Q01911","half a Maneh","P’ras, half the length of a furrow","Rejected: Krupnik's numbered sense is 'half a Maneh'; Jastrow's candidate is 'half the length of a furrow', a different measure and numbered sense. Do not conflate the weight measure with the furrow-length measure."],
  ["KRU08170","I00637","to strike","to strike, forge","Rejected: Krupnik cites Targum Jonah IV:8 for the sun beating down, which Jastrow places in its separate Pa. sense 'to slap, strike with hand, stamp with foot'. Jastrow's candidate here is sense 4 'to strike, forge', supported by Targum Psalms CXLI:5 and Isaiah XLI:7. The shared verb does not erase the different numbered senses and citations."],
  ["KRU13028","N01300","to cause to forget","to discard, forget","Rejected: Jastrow's candidate is the base-form 'to discard, forget'; Krupnik's gloss is the causative 'to cause to forget'. The shared root does not erase the Qal/Hifil valency distinction."],
  ["KRU16514","R00565","to grow","to cause to grow, produce","Rejected: Krupnik's candidate is the intransitive 'to grow'; Jastrow's gloss is causative 'to cause to grow/produce'. The two verbal senses are not interchangeable."],
  ["KRU18224","T00745","to cause to ride, to put on","to ride","Rejected: Jastrow's candidate is the base action 'to ride'; Krupnik's gloss is causative 'to cause to ride/to put on'. Preserve the different stem and valency."],
  ["KRU19370","U01772","to go down","to carry down, carry along","Rejected: Krupnik's candidate is the intransitive 'to go down'; Jastrow's phrase is transitive/carrying something down or along. The direction and valency differ."],
  ["KRU19421","U01871","to take","to cause to take, to give","Rejected: Krupnik's candidate is 'to take'; Jastrow's phrase is causative 'to cause to take/to give'. The causative and base-form actions must remain distinct."],
  ["KRU19018","U01060","silk garment","silk.","Rejected: Jastrow names the material 'silk'; Krupnik names a garment made of silk. Material and finished object are different referents."],
  ["KRU17591","S01764","to cause to leap","to leap (with joined feet), jump; to be excited","Rejected: Krupnik's Hifil is causative 'to cause to leap'; Jastrow's candidate is the Qal sense 'to leap/jump'. Jastrow separately records its own Hifil sense, so this candidate crosses verbal stems."],
  ["KRU18104","T00536","to cause to trust","to lean on; to trust; to be safe","Rejected: Krupnik's candidate is causative 'to cause to trust'; Jastrow's candidate is the base-form 'to lean on/to trust/to be safe'. The source records distinguish the valency."],
  ["KRU18656","U00373","to cause to swim, to teach swimming","to roam, fly, swim, row","Rejected: Krupnik's Hifil means 'to cause to swim/teach swimming'; Jastrow's candidate is Qal 'to roam/fly/swim/row'. Causative and intransitive senses differ."],
  ["KRU18656","U00372","to cause to swim, to teach swimming","to roam, fly, float, swim","Rejected: Krupnik's Hifil means 'to cause to swim/teach swimming'; Jastrow's candidate is Qal 'to roam/fly/float/swim'. Causative and intransitive senses differ."],
  ["KRU18656","U00372","to swim","to cause to swim, teach swimming","Rejected: Jastrow's candidate is Hifil 'to cause to swim/teach swimming'; Krupnik's candidate is Qal 'to swim'. The two directions of action must remain separate."],
  ["KRU08415","J00058","husband’s brother, who in the case of his brother dying without issue marries his wife","husband’s brother, brother-in-law","Rejected as a separate candidate: the Krupnik clause after “husband’s brother” is the legal qualification of that same levirate relationship, not an independent second sense. The source-scoped alternative mapping already consolidates the shared reader phrase with the full Krupnik definition; do not re-queue the explanatory clause as a weak brother-only semantic match."],
  ["KRU00677","A01073","because of","is it because? do you mean to say?","Rejected: this is a cross-numbered false match. Jastrow's question expressing surprise/indignation is sense 2, while Krupnik's 'because of' is its separate causal sense 2; the matching Jastrow causal sense 1 is already source-mapped. Shared wording around 'because' must not bridge the two numbered meanings."],
  ["KRU13403","O00538","grey colour","grey color, grey hair","Rejected: this is a cross-sense overlap. Jastrow's 'grey hair' alternative is supported by its separate Yerushalmi Berakhot IV:7d example, while Krupnik's 'grey colour' cites Tosefta Negaim I:4 and matches Jastrow's already-mapped 'grey color' alternative. The full source gloss must not be re-queued as if its grey-hair alternative matched the grey-colour sense."],
  ["KRU08173","I00642","to grow dim","to grow faint, to die out, be extinguished","Queue-only suppression: this exact source pair is already consolidated by the reviewed intransitive lamp-dimming mapping. The candidate builder re-queues the broader coordinated Jastrow gloss as a weak overlap, but the shared Yerushalmi Shabbat I:3 example establishes the same Qal sense."],
  ["KRU11537","M01662","descendant of a bastard","descendant of a mamzer, belonging to the mamzer class","Queue-only suppression: this exact source pair is already consolidated by the reviewed Kiddushin IV:1 mapping; the candidate builder's residual descendant/mamzer overlap is not an independent unresolved sense."],
  ["KRU12279","M03073","to speak metaphorically","to speak mataphorically, recite a mashal","Queue-only suppression: this exact source pair is already consolidated by the reviewed Targum Ezekiel 12:23 mapping. The candidate builder re-queues the typo-bearing first clause; the display correction fixes the spelling without changing the source meaning."],
  ["KRU15200","Q00429","to turn one's head","to turn, twist","Queue-only suppression: this exact source pair is already consolidated by the reviewed mapping. The candidate builder splits Jastrow's coordinated 'to turn, twist' gloss and re-queues its 'to turn' fragment against the full Krupnik gloss; that fragment is not a new unresolved sense."],
  ["KRU12825","N00944","marching das Fortziehen","moving, marching","Queue-only suppression: this exact source pair is already consolidated by the reviewed mapping. The candidate builder re-queues the coordinated 'moving, marching' wording as a weak overlap even though both entries cite Menachot 95a for the same נסיעה phrase."],
  ["KRU14380","P00539","separation. deed of partiton","separation, deed of partition","Queue-only suppression: this exact source pair is already consolidated by the reviewed mapping. The remaining candidate is only the same deed-of-partition definition, with the original Krupnik typo corrected in the unified display."],
  ["KRU09128","K00249","the planet Mercury","planet","Rejected: Jastrow gives the general celestial category 'planet', while Krupnik identifies the specific planet Mercury. A species is narrower than the general class and should remain distinct."],
  ["KRU17490","S01590","drinking tubes","drinking tubes, a cup with tubes for several persons to drink from","Rejected: the residual overlap pairs Krupnik's tubes with Jastrow's complete coordinated gloss. Jastrow's 'drinking tubes' alternative is already mapped; the remaining cup-with-tubes alternative names the container, not the tubes themselves."],
  ["KRU15977","Q01785","profit, usufruct","fruit, produce; fruition, usufruct; profit, interest","Rejected: Jastrow's usufruct is the legal right to enjoy property income (for example, Gittin 47b and Ketubot 9:1), while Krupnik's cited Peah I:1 example uses fruit/profit figuratively for the reward of good deeds in this world. The shared English gloss does not establish the same sense."],
  ["KRU03321","B01239","sound, firm","sound, sure, evident","Rejected: Jastrow's sense 2 uses 'sound' to mean certain/evident, while Krupnik's sense 1 means physically firm or unbroken. Jastrow's sense 3, 'sound, firm', is the corresponding physical meaning."],
  ["KRU08025","I00466","order, arrangement","order, array, order of battle; arrangement","Rejected: the residual candidate pairs Jastrow's specific military 'order of battle' alternative with Krupnik's general order/arrangement sense. Only the separate order and arrangement alternatives were mapped."],
].map(([kr,jr,kg,jg,reason])=>[sourceGlossDecisionKey(kr,jr,kg,jg),reason]));
 const deferredSourceGlossPairs=new Map([
  ["KRU04957","D01098","threshing","threshing","Deferred: KRU04957 and KRU05527 both contain a threshing gloss with overlapping source evidence. The current pairwise grouping yields separate result groups if both are linked to the same Jastrow record. Keep KRU04957 unmapped for Phase 2; map the fuller KRU05527 entry and preserve its separate threshing-time sense."],
  ["KRU03337","B01242","creation, formation natural condition","creation, formation","Deferred: the actual Jastrow phrase is the combined 'creation, formation'; Krupnik appends 'natural condition'. No standalone 'creation' phrase is emitted, and the fuller scope differs."],
  ["KRU04017","C00005","lofty, proud","lofty; ruler, lord; proud, haughty","Deferred: Jastrow combines adjective and noun senses in one reader gloss, while Krupnik gives a shorter adjective gloss. Preserve the source's separate sense structure until Phase 2."],
  ["KRU03496","C00009","redemption","redemption, delivery","Deferred: Krupnik separates redemption and delivery into numbered senses, while Jastrow combines them in one numbered gloss. Mapping either alternative risks collapsing sense boundaries."],
  ["KRU03496","C00009","delivery","redemption, delivery","Deferred: same source pair; Krupnik's numbered delivery sense should remain distinct from redemption rather than merge into Jastrow's combined gloss."],
  ["KRU02199","A03394","sign","sign, type; letter","Deferred: Krupnik separates sign and letter into numbered senses, while Jastrow presents a combined gloss. Preserve the numbered sense boundary."],
  ["KRU02199","A03394","letter","sign, type; letter","Deferred: same source pair; the letter sense is distinct from the sign/type sense in Krupnik's numbered structure."],
  ["KRU02911","B00899","to be absorbed, to disappear","to be swallowed up, to disappear","Deferred: the definitions overlap, but Jastrow labels the form Ithpeel while Krupnik gives Nifal. Preserve the grammatical-form distinction pending closer source review."],
  ["KRU03025","B00990","sweet, pleasant, ripe, boild","boiled, ripe","Deferred: Jastrow's initial 'boiled, ripe' descriptor and Krupnik's numbered sweet/pleasant/ripe/boiled sense overlap, but Jastrow separately numbers its sweet/pleasant sense; do not collapse without source-sense review."],
  ["KRU03025","B00990","sweet, pleasant, ripe, boild","sweet, pleasant, well-seasoned","Deferred: Jastrow's numbered sweet/pleasant sense and Krupnik's broader combined list overlap, but the latter includes ripe/boiled as well; preserve the source boundary."],
  ["KRU03319","B01237","to perforate","to permeate, perforate","Deferred: JastrowReadingView emits the complete reader phrase 'to permeate, perforate'; it does not emit 'to perforate' as a standalone phrase. Krupnik's narrower 'to perforate' is related but not a safe exact phrase mapping; revisit the sense boundary in Phase 2."],
  ["KRU05897","E00566","rule, tradional law","traditional law, tradition, custom.","Deferred: Krupnik sense 1 combines 'rule' and 'traditional law', while Jastrow separates 'practice/adopted opinion/rule' (sense 1) from 'traditional law/tradition/custom' (sense 2). The exact 'rule' alternative is already handled; mapping the second Jastrow sense to the same Krupnik numbered sense could collapse distinct Jastrow senses, so retain for later source review."],
  ["KRU05981","E00709","mourning, lamentation, funeral address","funeral ceremonies, manifestations of mourning, funeral address, eulogy","Deferred: both entries contain overlapping but non-identical lists of funeral-related meanings. The exact 'funeral address' alternative is already handled; the remaining cross-overlaps ('manifestations of mourning'/'mourning' and 'funeral ceremonies'/'funeral address') are not sufficiently one-to-one to merge the entire source senses."],
  ["KRU06494","G00538","at times","times","Deferred: the Krupnik entry explicitly distinguishes 'time' from 'times'; this phrase pair is not one-to-one."],
  ["KRU06494","G00538","at other times","times","Deferred: the Krupnik entry explicitly distinguishes 'time' from 'times'; this phrase pair is not one-to-one."],
  ["KRU19531","U02126","skilled in boring","one known to be skilled in boring","Deferred: source-citation verification was not completed."],
  ["KRU12466","N00341","to put down","to rest, put down; to leave alone","Deferred: the Jastrow Af. gloss spans multiple meanings, while Krupnik separates the matching wording across distinct forms/sense segments. A record-level alternative mapping cannot safely isolate the active 'put down' sense from the other 'rest' sense."],
  ["KRU12466","N00341","to rest","to rest, put down; to leave alone","Deferred: the Jastrow Af. gloss spans multiple meanings, while Krupnik separates the matching wording across distinct forms/sense segments. A record-level alternative mapping cannot safely isolate the active 'rest' sense from the other 'put down' sense."],
  ["KRU13990","O01573","to smell badly","to evaporate, be decomposed; to decay; to smell badly","Deferred: the exact phrase 'to smell badly' occurs in Jastrow's base-form entry and again in its separately labeled Hif. sense. The same Krupnik gloss cannot be attached to both without collapsing distinct grammatical forms."],
  ["KRU13990","O01573","to smell badly","to become vapid, putrid; to smell badly","Deferred: the exact phrase 'to smell badly' occurs in Jastrow's base-form entry and again in its separately labeled Hif. sense. The same Krupnik gloss cannot be attached to both without collapsing distinct grammatical forms."],
  ["KRU16803","S00315","light matter), lenient practice","light matter.","Deferred: Jastrow explicitly separates 'light matter' and 'lenient practice' into numbered senses, while Krupnik combines both in one gloss. Mapping the shared record-level phrase would bridge two distinct senses."],
  ["KRU16803","S00315","light matter), lenient practice","lenient practice","Deferred: Jastrow explicitly separates 'light matter' and 'lenient practice' into numbered senses, while Krupnik combines both in one gloss. Mapping the shared record-level phrase would bridge two distinct senses."],
  ["KRU01042","A01574","pressure","squeezing, pressure","Deferred: Jastrow groups 'squeezing, pressure' in one gloss, but this Krupnik candidate uses the attested alternate איצצא; the companion 'squeezing' candidate uses איצצתא. Do not merge the two Krupnik records through the Jastrow entry unless their own primary/alternate forms are mutually compatible."],
  ["KRU01043","A01574","squeezing","squeezing, pressure","Deferred: Jastrow groups 'squeezing, pressure' in one gloss, but this Krupnik candidate uses the attested alternate איצצתא; the companion 'pressure' candidate uses איצצא. Do not merge the two Krupnik records through the Jastrow entry unless their own primary/alternate forms are mutually compatible."],
  ["KRU01145","A01737","stranger","stranger, guest, lodger;","Deferred: Jastrow bundles 'stranger, guest, lodger' in one phrase, while Krupnik divides 'stranger' and 'guest' into separate numbered senses. The current mapping granularity cannot preserve that one-to-many distinction safely."],
  ["KRU01145","A01737","guest","stranger, guest, lodger;","Deferred: Jastrow bundles 'stranger, guest, lodger' in one phrase, while Krupnik divides 'stranger' and 'guest' into separate numbered senses. The current mapping granularity cannot preserve that one-to-many distinction safely."],
  ["KRU01172","A01772","rather, but","if not, except, but, only","Deferred: Jastrow uses the exact alternative 'but' in its first numbered sense and again in a separate logical-inference sense; Krupnik's 'rather, but' is one numbered sense. A record-level mapping would merge both Jastrow senses."],
  ["KRU01172","A01772","rather, but","but","Deferred: Jastrow uses the exact alternative 'but' in its first numbered sense and again in a separate logical-inference sense; Krupnik's 'rather, but' is one numbered sense. A record-level mapping would merge both Jastrow senses."],
  ["KRU15729","Q01325","to disqualify, to declare unfit, to reject","to disqualify, to be the cause of disqualification of; to declare unfit","Deferred: the candidate is flagged as one Krupnik sense matching multiple Jastrow senses in an entry that also distinguishes active disqualification from passive being made unfit. The exact phrase-level overlap needs a finer sense boundary before it can be approved."],
  ["KRU01114","A01696","to be burnt","to be consumed, burnt up, digested","Deferred: Jastrow's one Hithpael/Nithpael gloss combines consumption, burning, and digestion, while Krupnik separates 'to be burnt' from 'to be consumed' (money spent). A record-level mapping could bridge distinct numbered Krupnik senses."],
  ["KRU06564","G00686","to arm o. s.","to tie around, gird, arm; to harness, saddle","Deferred: Jastrow's reader phrase is a transitive/general gloss, while Krupnik's phrase is explicitly reflexive ('to arm oneself'). The forms and semantic scope need a more precise sub-sense boundary."],
  ["KRU09659","K01007","to bend","to bend over, invert, turn upside down","Deferred: Jastrow specifies inversion/turning upside down, while Krupnik gives the broader 'to bend'. The source examples do not yet establish a one-to-one equivalence."],
  ["KRU11079","M00922","half to half; at an equal distance from each","division, half.","Deferred: Jastrow's noun gloss ('division, half') and Krupnik's relational/adverbial gloss ('half to half; at an equal distance from each') are related but not demonstrably the same sense."],
  ["KRU12418","N00250","to apply, to be wont to","to lead, conduct; to demean one’s self; to be guided by, be wont to; to apply, be practiced","Deferred: one Krupnik gloss matches two separate semicolon-delimited Jastrow senses ('be wont to' and 'apply'). The current mapping granularity cannot isolate which Jastrow sense Krupnik intends without bridging them."],
  ["KRU12418","N00250","to conduct o. s.","to lead, conduct; to demean one’s self; to be guided by, be wont to; to apply, be practiced","Deferred: the Jastrow record contains several senses and forms, including a separate Hithpael 'to conduct oneself'; this broad root gloss cannot safely be mapped to Krupnik's reflexive form at record level."],
  ["KRU15633","Q01188","to turn","to turn around, go away","Deferred: the Jastrow gloss is a specific motion ('turn around, go away'), while Krupnik's extracted gloss is broader ('to turn') and the source examples differ. Do not infer equivalence from the shared verb alone."],
  ["KRU15633","Q01188","to turn","to turn aside, go out","Deferred: Jastrow's 'turn aside, go out' is one numbered sense, while Krupnik's 'to turn' is another extracted sense. The source entry contains several numbered forms and meanings; this needs sense-scoped review."],
  ["KRU15633","Q01188","to ease nature","to ease one’s self","Deferred: the KRU source record contains both a base-form phrase and a separate Nif. sense with this wording; Jastrow likewise distinguishes base and Nif. forms. The current KRU extraction does not expose the exact sub-sense boundary needed for a safe mapping."],
  ["KRU15633","Q01188","to be removed","to be removed, to die","Deferred: Krupnik's single extracted phrase overlaps Jastrow's separately numbered Nif. sense; the same KRU gloss also overlaps another Jastrow derived form. Preserve the grammatical distinction until it can be isolated."],
  ["KRU15633","Q01188","to be removed","to be vacated, cleared, removed","Deferred: the same Krupnik 'to be removed' gloss overlaps Jastrow's distinct Hithpael sense as well as its Nif. sense. A record-level mapping would bridge different grammatical forms."],
  ["KRU17819","S02236","to be hard","to be hard on, press heavily","Deferred: Jastrow explicitly labels an Af. form and adds 'on/press heavily'; Krupnik's extracted gloss is the broader 'to be hard'. The source records do not establish the same specific sense."],
  ["KRU19012","U01042","covering","sinking, covering up","Deferred: Jastrow combines 'sinking' and 'covering up' in one reader phrase, while Krupnik separates 'submergence' and 'covering' into numbered senses. A source-scoped mapping could bridge two distinct KRU senses without a finer Jastrow boundary."],
  ["KRU14780","P01211","to sting","to sting, prick","Deferred: Jastrow's single reader-visible sense 'to sting, prick' matches both Krupnik sense 2 'to sting' and sense 3 'to prick, to taunt'. The current source phrase boundary cannot safely choose one without merging distinct Krupnik senses."],
  ["KRU14780","P01211","to prick, to taunt","to sting, prick","Deferred: same one-to-many ambiguity; do not map the Jastrow combined phrase to Krupnik's separate figurative 'to prick, to taunt' sense."],
  ["KRU03808","C00369","clapper of a bell","clapper","Deferred: Jastrow's entry is only a cross-reference to גִּיל I and has no independent citation in this record. It likely names the same object, but confirm the referenced Jastrow entry before consolidating."]
,
  ["KRU06441","G00462","claim","possession, taking possession, claim","Deferred: Jastrow's single gloss combines possession, taking possession, and claim, while Krupnik splits claim into a separate numbered sense. The exact Jastrow phrase cannot safely be assigned to this KRU sense alone."],
  ["KRU06441","G00462","taking possession","possession, taking possession, claim","Deferred: same one-to-many issue; Krupnik separates claim and taking possession, while Jastrow combines both in one gloss."],
  ["KRU19048","U01132","apartment","dwelling, tent; apartment.","Deferred: Jastrow's phrase combines tent dwelling and apartment, while Krupnik separates them into numbered senses. Do not map the combined Jastrow phrase to one KRU sense."],
  ["KRU19048","U01132","tent dwelling","dwelling, tent; apartment.","Deferred: same one-to-many ambiguity between the combined Jastrow phrase and Krupnik's distinct tent-dwelling/apartment senses."],
  ["KRU03320","B01237","to hollow out, to perforate","to permeate, perforate","Deferred: both glosses contain 'perforate', but the source examples differ substantially (Targ Job 26:13 versus Yalkut Shimoni Exodus 182). Verify whether these are the same action before merging."]
,
  ["KRU07233","H01124","to be fine","to be smooth and fine","Deferred: the Jastrow source describes cutting with a sharp, smooth edge, while Krupnik describes an edge being fine. The grammatical direction and semantic focus may differ; verify the exact source sense before merging."]
,
  ["KRU03613","C00166","to cut off, to level","to cut, cut off.","Deferred: the Jastrow and Krupnik candidates refer to different verbal stems/senses (simple cutting versus intensive/leveling). Shared cut/cut-off vocabulary is insufficient to merge them."],
  ["KRU03613","C00166","to cut, to cut off","to cut off, level","Deferred: this candidate reverses the stem/sense pairing in the same entry; keep the two numbered verbal senses separate until source morphology is reconciled."],
  ["KRU18284","T00889","to lead to pasture","to lead, pasture, feed","Deferred: Jastrow's combined Peal gloss is being compared with Krupnik's Hifil sense; source morphology and two KRU records need to be reconciled before merging."],
  ["KRU18292","T00889","to lead to pasture","to lead, pasture, feed","Deferred: same combined Jastrow gloss is associated with a second KRU record; do not map one Jastrow phrase to multiple KRU records without confirming the form and sense."],
  ["KRU15318","Q00616","compounding ingredients","compounding, manufacturing; ingredients","Deferred: Jastrow's gloss combines the activity of compounding with the ingredients themselves; verify which sub-sense the Krupnik phrase denotes before merging."]
,
  ["KRU06406","G00388","trembling","trembling commotion","Deferred: Jastrow's phrase describes a trembling commotion in Targum Isaiah/Psalms, while Krupnik's example is fear and trembling in Genesis. The lexical overlap is plausible but the source contexts differ; keep separate pending confirmation."]
,
  ["KRU09361","K00605","extremely tall","an extremely tall and unshapely person","Deferred: Krupnik gives an adjective ('extremely tall'), while Jastrow describes a person ('an extremely tall and unshapely person'); the examples differ and the grammatical focus is not yet secure."],
  ["KRU04979","D00406","to push, to hurry","to push away, thrust","Deferred: the two sources use different contextual senses (pushing/hurrying versus thrusting away); do not merge on the shared root alone."]
,
  ["KRU10160","L00353","whisper","whisper; spell, charm","Deferred: Jastrow's combined gloss covers whispering and spell/charm, while Krupnik separates ordinary whispering from charm-whispering. One Jastrow phrase cannot safely be assigned to the ordinary-whisper sense alone."],
  ["KRU10170","L00372","to whisper","to whisper, hiss","Deferred: Jastrow's Pi. gloss combines whispering and hissing; Krupnik separates ordinary whispering, charm-whispering, and other senses."],
  ["KRU10170","L00372","to whisper a charm","to whisper","Deferred: the KRU gloss is a specific charm-whispering sense, while the Jastrow phrase is a broader verb gloss; preserve until the original form/context is reconciled."],
  ["KRU10170","L00372","to whisper a charm","to whisper, hiss","Deferred: the Jastrow gloss spans more than one action; do not merge the combined phrase with the specific KRU charm sense."],
  ["KRU11063","M00885","to be forgiven, to be pardoned","to be cancelled; to be forgiven, pardoned","Deferred: the Jastrow Nifal gloss combines forgiveness and cancellation, while Krupnik splits these into distinct numbered meanings."],
  ["KRU11063","M00885","to be cancelled","to be cancelled; to be forgiven, pardoned","Deferred: same combined-Jastrow/numbered-Krupnik ambiguity; preserve both separate Nifal senses."],
  ["KRU11886","M02309","to suck","to give suck","Deferred: Krupnik's 'to suck' and Jastrow's Pa. 'to give suck' differ in grammatical direction/valency; do not merge without stronger source evidence."]
,
  ["KRU12863","N01026","to blow (fire)","to blow","Deferred: the Krupnik gloss is Afal 'to blow fire', while the Jastrow phrase is the simple 'to blow'; preserve the distinct verbal stem and sense."],
  ["KRU14001","O01596","to smell badly, to be spoiled","to decay, be spoiled; to smell offensively","Deferred: the Jastrow gloss combines decay/spoilage and offensive smell; Krupnik splits the meanings and uses distinct source examples."],
  ["KRU14001","O01596","to corrupt","to make offensive, unsavory; to corrupt","Deferred: the combined Jastrow gloss spans corruption and making unsavory; do not assign it to one KRU sense alone."],
  ["KRU14001","O01596","to make unsavory","to make offensive, unsavory; to corrupt","Deferred: same one-to-many ambiguity between the combined Jastrow gloss and separate Krupnik senses."]
,
  ["KRU17477","S01557","court","large court","Deferred: Jastrow's 'large court' is explained as centenaria/large weights or a large court in different contexts, while Krupnik's entry is a courtyard. The source examples and semantic focus do not establish equivalence."],
  ["KRU04579","C01287","seed of St. John’s bread","the seed of St.","Deferred: the Jastrow source markup splits “the seed of St. John’s bread” across adjacent italic spans. The actual reader extractor emits the incomplete fragment “the seed of St.” rather than the complete phrase, so it must not be matched to Krupnik’s full definition. Defer until the reader can surface the complete source phrase."],
  ["KRU04579","C01287","seed of St. John’s bread","John’s bread","Deferred: the Jastrow source markup splits “the seed of St. John’s bread” across adjacent italic spans. The reader extractor emits “John’s bread” as a detached fragment without “seed of St.”; this fragment is not a complete dictionary meaning and must not be matched to Krupnik’s full definition. Defer until the reader can surface the complete source phrase."],
  ["KRU15991","Q01805","carriers of the litter","carriers of the","Deferred: Jastrow's source markup splits “carriers of the (bridal) litter” across separate italic spans. The reader extractor emits the incomplete fragment “carriers of the” rather than the complete phrase, so it must not be matched to Krupnik's full definition."],
  ["KRU03037","B01005","dealer in spices","dealer in","Deferred: Jastrow's source markup gives “dealer in” and “manufacturer of, spices, perfumes” as separate italic fragments. The complete phrase “dealer in spices” is not emitted by the reader extractor, so the incomplete fragment must not be matched to Krupnik's complete definition."],
  ["KRU10644","M00245","belonging to the desert) pasture animals","belonging to the desert","Deferred: Krupnik's English gloss combines the adjective 'belonging to the desert' with the separate plural sense 'pasture animals'. Jastrow treats those as distinct meanings with different citations; the combined Krupnik string cannot be safely paired with only the adjective fragment."],
  ["KRU16081","Q01967","first course (minor dish); desert","a minor dish, salad, hash","Deferred: the proposed overlap is embedded in Krupnik's parenthetical 'minor dish', while Jastrow's entry defines a broader category used before, during, and after a meal. The reader does not expose a one-to-one alternative match; keep the course and dessert distinctions intact."],
  ["KRU03790","C00535","circumciser or of Gezer","of Gezer","Deferred: Krupnik's gloss contains an 'or' alternative that the current phrase splitter does not isolate. Do not merge the complete combined gloss with the detached 'of Gezer' fragment until the reader can expose the alternative independently."],
  ["KRU00290","A00466","subject of Hadrian","Hadrian","Deferred: Jastrow's source markup italicizes only 'Hadrian' and places the possessive suffix outside the italic span; the complete source meaning is 'Hadrian's (followers)'. The reader fragment 'Hadrian' is incomplete and must not be paired with 'subject of Hadrian'."],
  ["KRU01589","A02430","Asia Minor","Asia","Deferred: Jastrow's entry has an unnumbered general 'Asia' gloss and a separately numbered 'Asia Minor' sense. The candidate inventory's headword-level fragment does not establish which displayed Jastrow sense is being matched; preserve the explicit sense boundary."],
  ["KRU01486","A02261","violent","a violent man","Deferred: Jastrow glosses a person ('a violent man') and cites Bava Batra 45a, while Krupnik uses the adjective 'violent' and cites Sanhedrin 45a. The related wording may be equivalent in context, but the source citations and grammatical form need reconciliation before mapping."],
  ["KRU03025","B00991","sour, fermenting","fermenting wine","Deferred: Jastrow defines fermenting wine/wine turned to vinegar, while Krupnik gives the adjective 'sour, fermenting'. The shared root and source theme are suggestive, but the noun/product versus adjectival-quality distinction needs a source-level one-to-one check."],
  ["KRU09202","K00216","fish","fish in the cauf","Deferred: the real Jastrow reader phrase extractor emits only 'fish in the cauf'; the generic 'fish' wording is present in source HTML but is not exposed as a reader phrase, so a one-to-one mapping is not reader-grounded."],
  ["KRU17632","S01839","a ceremony of severing family connections with a man who married beneath his social rank","cutting off, severing family connections; ḳ’tsatsah, a ceremony attending the sale of an heirloom to an outsider, and the marriage of a man beneath his social rank","Deferred: both sources describe the Ketzatzah ceremony and cite Kethubot 28b, but the reader splits Jastrow's long phrase into several comma/semicolon alternatives. A trial partial mapping attached the Krupnik ceremony to the general 'severing family connections' alternative rather than the specific ceremony clause, so no merge is made until the phrase can be isolated precisely."],
   ["KRU06023","A02838","setting apart, offering","separation, setting apart for a sacred purpose","Deferred: Jastrow's source entry also has a separate 'thing set apart, offering, gift' explanation, while Krupnik divides isolation for sacred purposes from setting-apart/offering senses. The candidate phrase alone does not identify the correct numbered segment safely."],
  ["KRU03378","B01318","hair, thread","something white, white thread","Deferred: both sources cite the same Gittin 69a and Shabbat 67a examples for a white hair/thread, strongly suggesting a shared referent. However, Jastrow's source segment also says 'something white' and Krupnik combines 'hair, thread'; defer until the reader's alternative boundaries can isolate 'white thread' without absorbing the broader gloss."],
  ["KRU03472","B01384","symptom of virginity","virginity, token","Deferred: the glosses overlap, but Jastrow includes both virginity and its token/symptom, while Krupnik gives only the symptom. The sources cite different passages; retain the narrower distinction pending closer source review."],
  ["KRU03800","C00362","membrum virile","membrum","Deferred: 'membrum' may be an abbreviated euphemism for the male organ, but the current source excerpts do not establish that the generic-looking Jastrow gloss is exactly equivalent to Krupnik's explicit anatomical gloss."],
  ["KRU03801","C00362","body, cadaver","inner body, creature","Deferred: the source glosses may overlap at 'body', but Jastrow's 'inner body/creature' and Krupnik's 'body/cadaver' have different semantic focus. Keep separate until citations establish a shared individual sense."],
  ["KRU15955","Q01747","barley beer","the second run of barley beer","Deferred: Jastrow gives the specific second run of barley beer, while Krupnik gives the broader 'barley beer' gloss and cites a different passage. The narrower preparation may be related, but the sources do not establish an identical individual sense."],
  ["KRU05448","D01002","twenty","twenty beams","Deferred: both cite the same Yerushalmi Maaser Sheni passage, but it is not yet clear whether 'beams' is part of the lexical meaning or only the contextual object being counted. Preserve the full source distinction pending verification."],
  ["KRU09493","K00279","papaver","Papaver Spinosum","Deferred: Jastrow identifies a particular species (Papaver Spinosum) while Krupnik gives the broader 'papaver'. The shared Pesachim 35a passage suggests a related plant, but does not yet establish exact species equivalence."],
  ["KRU09231","K00420","dry date","date","Deferred: Jastrow identifies a date of a particular species used as a measure, while Krupnik says 'dry date'. The processing/species distinction is not resolved by the shared headword."],
  ["KRU09061","K00156","to dim","to make dim","Deferred: both glosses are causative, but the source records use different derived stems (Krupnik Afel, Jastrow Hifil). Keep separate until the stem and usage equivalence is verified from the cited passages."],




  ["KRU12188","M02905","to be seized as a pledge","to be seized","Deferred: both involve seizure, but Krupnik specifies seizure as a pledge and the sources cite different contexts; do not broaden the specific legal sense."],
  ["KRU09880","K01324","to be fit","to be made fit; to be pronounced fit; to be prepared; to be fitted for levitical uncleanness","Deferred: the complete Jastrow record bundles Hofal passive/causative forms and several senses, while Krupnik's base gloss 'to be fit' is broader; do not isolate one phrase from the whole reader gloss."],
  ["KRU10096","L00247","to join","to join, be connected","Deferred: this source pair has multiple related Jastrow senses and one Krupnik sense; the exact Qal/Nithpael boundaries require review before a record-level decision."],
  ["KRU10096","L00247","to join","to join the company of, to associate","Deferred: Jastrow's Nithpael phrase specifies joining a company, while Krupnik's unlabelled entry cites the Qal form; retain until the verbal stem and valency are reconciled."],
  ["KRU10096","L00248","to join","to join, cling to","Deferred: the Jastrow record has multiple related senses under one headword; the broad Krupnik gloss may bridge them."],
  ["KRU10096","L00248","to join","to join a caravan, travel with","Deferred: Jastrow's phrase means travelling with a caravan, while Krupnik's general 'to join' is supported by a different citation; the shared headword is insufficient."],
  ["KRU11267","M01196","fine wool","lock of wool, wool, down","Deferred: Jastrow includes wool/down and an anatomical lining; Krupnik's gloss specifies fine wool. The quality distinction is not established as identical."],
  ["KRU11886","M02308","to wring out","to squeeze, wring, esp. to wring out the blood of the bird sacrifice","Deferred: the sources overlap in the sacrificial squeezing/draining context, but Jastrow's complete gloss bundles several actions and does not isolate the exact Krupnik phrase."],
  ["KRU11886","M02308","to wring out","to pour out to the last drop, to drain","Deferred: both involve draining in a sacrificial context, but the precise action and citation need further review."],
  ["KRU13680","O01015","a weight and a coin","Sela, a weight","Deferred: Jastrow's gloss isolates the weight unit, while Krupnik combines weight and coin in one numbered sense; the coin component needs to remain visible."],
  ["KRU14906","P00363","the hollow of the knee","knee","Deferred: the hollow behind/under the knee may be a narrower anatomical location than the knee itself; preserve the distinction pending source-level identification."],
  ["KRU14593","P00839","to change off, to take turns","to turn, change","Deferred: Krupnik's Hitpael reciprocal sense means taking turns; Jastrow's base gloss 'to turn/change' is broader and uses a different stem."],
  ["KRU14977","Q00029","bran","coarse bran","Deferred: Jastrow specifies coarse bran while Krupnik gives the broader category; related but not proven interchangeable."],
  ["KRU15540","Q01010","street","wide street, highway; open place","Deferred: Jastrow's gloss includes highway/open-place meanings beyond the generic 'street'; preserve the broader semantic range."],
  ["KRU17907","T00098","square (block)","square","Deferred: Krupnik specifies a square block while Jastrow's sense is the general geometric form; the shared term is not enough to collapse the object distinction."],
  ["KRU18039","T00357","grumbling woman","grumbling, discontent","Deferred: Krupnik defines a grumbling woman, while Jastrow's gloss includes the abstract state of grumbling/discontent; grammatical category and referent need isolation."],
  ["KRU17629","S01836","to be cut","to be cut off, excluded","Deferred: the Jastrow phrase includes exclusion as well as being cut; Krupnik's Nifal gloss is narrower and the numbered senses require further comparison."],
  ["KRU17819","S02235","to be hard","to be found hard, distasteful","Deferred: Jastrow's Hofal is 'to be found hard/difficult', while Krupnik's Qal is 'to be hard'; the grammatical form and contextual meaning are not yet aligned."],
  ["KRU18471","U00081","a useless oath","oath","Deferred: Krupnik specifies an oath of expression/a useless oath while Jastrow gives the broader oath category; preserve the narrower legal subtype."],
  ["KRU18601","U00299","to pause during the slaughtering","to stand still, pause; to dwell, tarry","Deferred: Krupnik's gloss is a specialized pause during slaughtering; Jastrow's full gloss bundles general pausing, dwelling, and tarrying."],
  ["KRU18663","U00395","worth","worth its money, cheap","Deferred: Jastrow's entry separately numbers 'valued/worth' and 'cheap'; mapping the complete phrase to Krupnik's worth sense would cross numbered meanings."],
  ["KRU19021","U01068","Temple service","service","Deferred: Jastrow gives the broad category 'service' with Temple service as a specific application; the general gloss should not be collapsed into the narrower category."],
  ["KRU19271","U01585","to study; to teach","to study the Mishnah","Deferred: Jastrow's specific Mishnah-study phrase is narrower than Krupnik's combined 'study/teach' entry and its other senses."],
  ["KRU19298","U01631","hypotecary obligation","pledge, obligation","Deferred: Krupnik specifies a hypotecary lien while Jastrow's numbered sense is broader; preserve the legal specificity."],
  ["KRU19325","U01677","to smooth","to make smooth, flatter","Deferred: the entries use related but distinct glosses and citations; Jastrow also separates smooth/bright senses, so avoid collapsing them."],
  ["KRU19243","U01505","fat, fatty substance","fatty, oily substance","Deferred: the actual reader extractor emits Jastrow's full phrase 'fatty, oily substance' as one phrase, while the Krupnik wording does not expose a separately emitted 'fatty substance' alternative. Do not split either original gloss to force a match."],
  ["KRU12197","M02922","thief","a sneak thief","Deferred: Jastrow identifies a particular kind of thief, while Krupnik gives the general category; the subtype relation is not enough to establish synonymy."],
  ["KRU09798","K01181","cutting","cutting of genitals, mutilation","Deferred: Jastrow's complete reader phrase bundles 'cutting of genitals' with 'mutilation'. Mapping only the first alternative would merge the whole source phrase and incorrectly absorb the distinct mutilation sense."],
  ["KRU05685","E00196","camel","young camel,","Deferred: Jastrow specifies a young camel/dromedary while Krupnik gives the general animal category. The age/species distinction needs source-level reconciliation before merging."],
  ["KRU11429","M01482","square frame; square","press, frame, mould","Deferred: the shared Peah III:1 citation belongs to Jastrow's separate numbered sense 2, 'a small garden-bed, a plot'. The candidate Jastrow phrase 'frame' comes from sense 1, which describes brick, window, bedstead, and other frames. Mapping the record-level glosses would collapse distinct numbered senses; keep them separate."],
  ["KRU13282","O00334","to grow blind","to blind; to be blind","Deferred: Krupnik's gloss is supported by the shared Ta'anit 21a citation for Jastrow's separate Nif. sense 'to be blinded'; the candidate phrase comes from Jastrow's base-form sense 'to blind; to be blind'. Keep the derived-stem boundary until the reader can isolate the matching Nif. phrase."],
  ["KRU12994","N01234","to knock against","to strike, knock, push down","Deferred: Krupnik's Ithpael 'to knock against' aligns with a separate derived sense in Jastrow, while the candidate phrase is the broader base-form gloss. Do not merge the record-level glosses until the reader can isolate the matching derived sense."],
  ["KRU04973","D00389","to tread","to tread, trample, thresh","Deferred: Jastrow combines tread/trample/thresh in one comma-delimited source sense, while Krupnik separates tread and thresh into numbered senses. Current grouping would bridge both numbered targets; preserve them until the reader can isolate alternatives safely."],
  ["KRU04973","D00389","to thresh","to tread, trample, thresh","Deferred: same combined-Jastrow/separate-Krupnik ambiguity; do not map this alternative independently while the reader groups the complete comma-delimited Jastrow sense."],
  ["KRU05647","E00117","untrained man, commoner, ignorant","private man","Deferred: Jastrow's single reader phrase 'private man' is supported in both commoner/private and untrained/ignorant contexts, while Krupnik separates those into numbered senses 1 and 2. The accepted mapping assigns it only to sense 1; do not also attach it to sense 2 without a finer reader phrase boundary."],
  ["KRU05113","D00542","lodger","inhabitant, lodger, tenant","Deferred: this Krupnik entry uses a different headword spelling (דַּיָּיר) from Jastrow's דַּיּוֹר and the exact-form Krupnik entry KRU05087. Do not consolidate the variant spelling until the source form relationship is verified."],
  ["KRU13079","N01382","to give","to give answer, teach","Deferred: Krupnik gives the broad verb 'to give'; Jastrow gives the more specific idiomatic senses 'to give answer, teach'. The shared Targum citation does not establish that the broad gloss and the specific idiom are interchangeable."],
  ["KRU05337","D00864","a frameless door","door, lid","Deferred: Krupnik defines a particular frameless/sliding door construction, while Jastrow's full gloss is the general door/lid. The special subtype should not be merged into the broad sense without checking the source object's construction."],
  ["KRU05677","E00183","a species of thorn","desolation, waste; desert plants, thorn","Deferred: Jastrow's full gloss combines desolation/waste with several desert-plant meanings; Krupnik identifies a particular thorn species from Job 30:4. The species-level equivalence is not established."],
  ["KRU04632","C01373","to grind into grits","grind","Deferred: Jastrow's verb includes crushing/splitting/grinding generally; Krupnik specifies grinding into grits. The narrower result may be a subtype of the broader action, but should not be merged without confirming the source usage."],
  ["KRU03025","B00991","sour, fermenting","fermenting wine, wine turned into vinegar","Deferred: the wine-specific Jastrow gloss and Krupnik's broader sour/fermenting gloss may be related, but the source citations do not establish an identical sense."],
  ["KRU04983","D00406","to push","to push away, thrust","Deferred: Jastrow specifies a directional pushing-away/thrusting sense, while Krupnik gives the general verb. The source context needs review before treating them as identical."],
  ["KRU05897","E00566","rule, tradional law","law","Deferred: Jastrow's broad 'law' gloss and Krupnik's rule/traditional-law gloss overlap, but the numbered Jastrow senses distinguish practice/adopted opinion from traditional law; do not collapse them."],
  ["KRU05938","E00642","change of religion, apostasy","change","Deferred: Krupnik specifies religious conversion/apostasy, while Jastrow gives the broader change; the narrower sense is not automatically interchangeable."],
  ["KRU07570","H01717","oppressor","confiscator, official oppressor","Deferred: Jastrow specifies a confiscator/official oppressor in legal contexts, while Krupnik's gloss is broader; source equivalence is not established."],
  ["KRU03083","B01037","to inquire, to ask","to ask, pray","Deferred: Jastrow's numbered sense 2 is prayer, and it is already source-mapped to Krupnik sense 2. The shared word 'ask' must not cross-link it to Krupnik's inquiry sense 1."],
  ["KRU03083","B01037","to inquire, to ask","to ask, want, desire; to require","Deferred: Jastrow's numbered sense 3 is desire/require, and it is already source-mapped to Krupnik sense 3. The shared word 'ask' must not cross-link it to Krupnik's inquiry sense 1."],
  ["KRU03083","B01037","to pray, to ask for mercy","to search, inquire, ask, examine","Deferred: Jastrow's numbered sense 1 is inquiry/search, and it is already source-mapped to Krupnik sense 1. The shared word 'ask' must not cross-link it to Krupnik's prayer sense 2."],
  ["KRU03083","B01037","to pray, to ask for mercy","to ask, want, desire; to require","Deferred: Jastrow's numbered sense 3 is desire/require, and it is already source-mapped to Krupnik sense 3. The shared word 'ask' must not cross-link it to Krupnik's prayer sense 2."],
  ["KRU19845","V00552","band","band of oppressors, band of demons","Deferred: the exact alternative 'band of demons' is already mapped from the shared Berakhot 51a passage. The remaining 'band of oppressors' wording is broader and is not independently supported by the cited passage; do not let it create a second, broader match."],
  ["KRU04383","C01035","entirely","holocaust, entirely burnt","Deferred: Jastrow's numbered sense is the noun/adjectival phrase 'holocaust, entirely burnt', while Krupnik's numbered gloss is the adverb 'entirely'. The shared Targum passage is relevant, but the grammatical and semantic boundary needs source-level review."],
  ["KRU05283","D00793","male offspring","male, man","Deferred: Krupnik's fifth numbered sense is 'male offspring'; Jastrow's candidate is its broader first sense 'male, man'. The example phrase in Jastrow does not prove the dictionary senses are identical."],
  ["KRU05283","D00793","male","the male of the flock, ram","Deferred: Krupnik's first sense 'male' and Jastrow's contextual phrase 'male of the flock, ram' are not a safe one-to-one match; Krupnik separately lists 'ram' as sense 2."],
  ["KRU05607","E00048","the kindling of fire","heating, fire","Deferred: Jastrow's entry contains several numbered senses, including the Sabbath law and destruction; its broad 'heating, fire' phrase should not be collapsed into Krupnik's specific 'kindling of fire' sense without isolating the exact numbered meaning."],
  ["KRU06546","G00652","to be dependent","to be made dependent on, to obligate one’s self, to be obliged to regard","Deferred: Krupnik's candidate is a Nifal/reflexive 'to be dependent' sense; Jastrow's participle-passive phrase includes causative/obligatory meanings. The shared dependent wording does not establish matching voice and valency."],
  ["KRU06892","H00561","to turn back","to turn around, twist","Deferred: the exact phrase 'to turn' is mapped to 'to turn back' only for the shared Targum Psalms 114:3 passage. The broader 'turn around, twist' phrase also covers other senses and must not be linked wholesale."],
  ["KRU04857","D00220","course","ordinary course, habit","Deferred: Jastrow combines 'ordinary course' and 'habit' in one reader phrase, while Krupnik separates course (sense 2) and habit (sense 3). The current grouping would merge both Jastrow alternatives with course; preserve the distinction until a finer reader boundary exists."],
  ["KRU07644","H01864","to press together","to press, tie, surround","Deferred: Jastrow combines 'to press, tie, surround' in one reader phrase, while Krupnik's sense is only pressing together. The current grouping would absorb the other Jastrow alternatives into that narrower sense."],

  ["KRU07429","H01472","a kind of peas","of peas.","Deferred: both identify a kind of legume, but the cited Ḥullin passages differ and the exact species equivalence is not established from the source records."],
  ["KRU07497","H01583","eruption","dry eruption","Deferred: Jastrow identifies a dry eruption while Krupnik's gloss is the broader eruption; the subtype relation should not be collapsed without confirming the source usage."],
  ["KRU07668","H01896","to be cut","to be cut off, severed; to be cut into","Deferred: the Jastrow phrase combines active cutting and passive/severed meanings, while Krupnik's candidate is a specific Niphal passive form. Preserve the voice and sense boundary."],
  ["KRU08326","I00860","to knock","to throw, strike, knock down","Deferred: Jastrow's broad phrase covers throwing and knocking down, while Krupnik's candidate is the specific knock sense; the matching headword alone does not isolate the same usage."],
  ["KRU08840","J00609","a species of fish","fish","Deferred: Krupnik identifies a specific fish species, while the Jastrow entry is primarily the color term ירוק; the source contexts do not yet establish that the reader's 'fish' phrase is the same lexical sense."],
  ["KRU08937","J00751","cord","strong cord","Deferred: Jastrow's entry includes several cord-related senses (bowstring, rope, and anatomical structure); Krupnik's cord gloss cites a different passage. Preserve the source distinctions pending a narrower match."],
  ["KRU08993","K00081","to press, to squeeze","to press the face","Deferred: Jastrow's phrase is the idiom of pressing one's face to the ground/hiding in fear or shame; Krupnik's sense is ordinary physical pressing/squeezing."],
  ["KRU08993","K00081","to press, to squeeze","to press down, make even, grade","Deferred: Jastrow's Pi'el sense of grading/leveling is distinct from Krupnik's Qal pressing/squeezing sense."],
  ["KRU08318","I00849","weaver","weaver of metallic thread, artistic weaver","Deferred: Jastrow combines metallic-thread and artistic weaving in one reader phrase; Krupnik's broad 'weaver' sense is not narrow enough to merge that entire phrase without isolating the shared artistic-weaver alternative."],
  ["KRU09646","K00981","branch","top branch","Deferred: Jastrow specifies a top branch while Krupnik gives a broader branch sense; the cited passages do not yet establish an identical referent."],
  ["KRU09914","K01372","stain","dark-red stain","Deferred: Jastrow's entry defines the technical menstrual stain (ketem), while Krupnik's source gloss is a general stain; preserve the narrower legal sense until the usage is verified."],
  ["KRU09825","K01224","rectum","large intestines, great-gut and rectum","Deferred: Jastrow combines the large intestine and rectum in one phrase; Krupnik identifies only the rectum. The broader combined phrase should not be merged wholesale."],
  ["KRU10029","L00133","a small vessel","bottle, a vessel","Deferred: Jastrow's gloss may describe a bottle while Krupnik gives the broader small-vessel category; the source citations do not yet establish exact equivalence."],
  ["KRU10109","L00271","branch of the palm-tree","palm-branch, palm-tree","Deferred: Jastrow combines palm-branch and palm-tree usages, while Krupnik's entry is specifically the branch used for the lulav; do not merge the whole combined gloss without isolating the exact branch sense."],
  ["KRU10378","L00627","pap of figs","pap","Deferred: Krupnik specifies fig pap while Jastrow gives the broader pap gloss; the narrower food subtype needs a source-level match before consolidation."],
  ["KRU10950","M00713","to mix","to mix drugs","Deferred: Jastrow's drug-mixing citations differ from Krupnik's Bava Metzia wine-mixing passage. The shared verb does not yet establish the same usage."],
  ["KRU11047","M00857","to protest","to protest against","Deferred: the glosses are close, but the source citations differ and Jastrow's entry has multiple senses. Preserve until a matching cited use is identified."],
  ["KRU11116","M00982","burden, load","burden of prophecy","Deferred: Jastrow's candidate is the specific prophetic-burden sense, while Krupnik's entry defines general burden/load. The same headword does not establish the same numbered sense."],
  ["KRU11421","M01463","a full month, of thirty days","full.","Deferred: Jastrow's phrase is a specific thirty-day month; Krupnik's gloss is the broader adjective 'full'. The source usage needs narrower sense isolation."],
  ["KRU12042","M02645","garment","a garment made of","Deferred: Jastrow's entry names a garment made of an unspecified material; Krupnik's gloss is a generic garment. The shared noun does not establish the same specific referent."],
  ["KRU12299","M03110","contempt","subject for self-elevation, object of contempt","Deferred: Jastrow combines two interpretive glosses in one reader phrase, while Krupnik's gloss is simply contempt. The source supports the contempt alternative but does not safely isolate the other interpretation."],
  ["KRU12818","N00926","to test","to put up a sign; to ask for a test","Deferred: Jastrow combines the sign/test interpretation with the general act of trying/testing; Krupnik's entry's test sense cites a different usage. The shared word test does not isolate the same sense."],
  ["KRU13281","O00330","a fish","a small fish","Deferred: Jastrow specifies a small fish species while Krupnik gives the generic fish gloss. The shared Hullin context is relevant but does not establish exact species equivalence."],
  ["KRU12710","N00746","song of glory","glory; use of the stem","Deferred: Jastrow's phrase combines glory and a song/use of the stem; Krupnik's gloss is the song of glory. The compound meaning needs a narrower source segment."],
  ["KRU12841","N00985","ditch","a wedge-like ditch","Deferred: Jastrow specifies a wedge-like ditch while Krupnik gives a general ditch; the cited source usage does not establish the same exact referent."],
  ["KRU13013","N01284","to pass (a knife)","to move, remove, pass","Deferred: Krupnik's phrase is the specific passing of a knife, while Jastrow combines moving, removing, and passing; preserve the broader list until the exact usage is isolated."],
  ["KRU13319","O00403","teacher","school teacher, primary teacher","Deferred: Jastrow specifies a school/primary teacher while Krupnik gives the broader teacher category; no exact cited passage yet establishes identity."],
  ["KRU13421","O00567","sign, ensign, banner","sign in the heavens, constellation; v.","Deferred: Jastrow's phrase is a celestial sign/constellation, while Krupnik's gloss includes sign/ensign/banner. The celestial and ordinary-sign senses need separate source review."],
  ["KRU13539","O00771","company","travelling company, escort","Deferred: Jastrow's phrase is a travelling company/escort while Krupnik's gloss is the broader company; the subtype relation is not an exact synonym."],
  ["KRU13680","O01015","a weight and a coin","a weight","Deferred: Jastrow's entry defines a Sela as a weight, while Krupnik's gloss adds a coin value; the metrological and monetary senses need separate review."],
  ["KRU13729","O01097","to lean against","to lean, to rely","Deferred: Jastrow's entry has several senses (pack, support, rely); Krupnik's Hithpael is 'to lean against'. The exact stem/sense match is not established."],
  ["KRU13841","O01294","to visit","to visit upon","Deferred: Jastrow's phrase is 'visit upon' while Krupnik gives 'visit'; the source citations differ and the object/valency nuance remains unresolved."],
  ["KRU14085","P00046","basket","a large basket","Deferred: Jastrow specifies a large grape-carrying basket while Krupnik gives the broader basket category; no exact source passage yet confirms the same object."],
  ["KRU14246","P00279","standing","standing at meetings, attendance while standing","Deferred: Jastrow's gloss is attendance/standing at assemblies; Krupnik's gloss is general standing. The narrower institutional sense needs source review."],
  ["KRU14289","P00380","old wine","old","Deferred: Jastrow's entry may denote old wine specifically, while Krupnik's gloss is the general adjective old; preserve the substance/context distinction."],
  ["KRU14444","P00629","dough","started dough","Deferred: Jastrow specifies dough that has started fermenting, while Krupnik gives the general dough term; the fermentation stage is not yet resolved."],
  ["KRU14593","P00867","jet of urine","continuous flow, jet","Deferred: Jastrow's entry covers continuous flow/jet generally; Krupnik's phrase specifies urine. The bodily-fluid subtype needs separate confirmation."],
  ["KRU14772","P01188","undoing of a prohibition","uprooting, undoing","Deferred: Jastrow's gloss combines uprooting and undoing, while Krupnik's phrase is the technical undoing of a prohibition. The legal sense is narrower."],
  ["KRU14103","P00071","the Hebrew language","Hebrew","Deferred: Jastrow's entry includes Hebrew language, Hebrew character/type, and Hebrew person; the reader's short 'Hebrew' phrase is ambiguous without isolating the exact source sense."],
  ["KRU14196","P00079","to draw a circle","to draw","Deferred: Krupnik's phrase specifies drawing a circle, while Jastrow's candidate is the broader 'to draw'; no exact shared passage has been established."],
  ["KRU14118","P00089","to circle","to draw a circle","Deferred: the two glosses are related but belong to different stems (Qal circle vs Pi'el draw a circle); preserve the grammatical distinction."],
  ["KRU14289","P00380","old wine","old","Deferred: Jastrow's phrase may denote old wine specifically while Krupnik gives the general adjective old."],
  ["KRU14945","P01515","bar, ball","glass ball, crystal, reflector, lantern","Deferred: the candidate overlaps only on 'ball'; Jastrow's glass/crystal/lantern senses and Krupnik's bar/ball sense need homonym-level review."],

  ["KRU15005","Q00079","to cry","to entreat, cry for help","Deferred: Jastrow's phrase adds the purposive 'for help' nuance; Krupnik gives the general act of crying and the source contexts differ."],
  ["KRU15194","Q00419","bread","a piece of bread","Deferred: Jastrow specifies a piece/portion of bread while Krupnik gives the general bread category; the part/whole distinction needs source review."],
  ["KRU15426","Q00796","spinner's coil","coil","Deferred: Jastrow's entry contains several numbered senses (cartilage, fruit protuberance, spinner's coil, whorl, stopper); the reader's short 'coil' gloss is ambiguous and the candidate source sense is not yet isolated."],

  ["KRU15739","Q01339","to distribute with the shovel","to distribute, spread","Deferred: Krupnik specifies distribution with a shovel while Jastrow gives the broader distribute/spread gloss; the tool-specific action needs a source-level match."],
  ["KRU15889","Q01613","sheep","flock of sheep","Deferred: Jastrow gives a collective flock of sheep while Krupnik gives the animal category; the collective-versus-individual distinction needs review."],
  ["KRU15917","Q01672","first class","first","Deferred: Jastrow gives the ordinal 'first' while Krupnik specifies 'first class'; the class/rank nuance is not established by the source."],
  ["KRU15955","Q01747","barley beer","beer","Deferred: Krupnik specifies barley beer while Jastrow gives beer more generally; the beverage subtype should not be merged without source confirmation."],
  ["KRU16068","Q01943","to pay","to pay a debt","Deferred: the meanings are close, but Jastrow's source gloss is specifically payment of a debt and Krupnik's entry also includes punishment/collection senses; preserve the numbered distinction."],
  ["KRU16068","Q01943","to uncover oneself","to uncover","Deferred: Jastrow's record contains several Qal/Piel/Hifil 'to uncover' senses and a separate Nifal 'to uncover one’s self' sense. Krupnik's 'to uncover oneself' is its Nifal reflexive sense. The exact Nifal match is mapped separately; this broader candidate cannot be assigned safely to the reflexive sense at record level."],
  ["KRU16383","R00317","shining","becoming shining","Deferred: Jastrow describes the process of becoming bright while Krupnik gives the resulting shining appearance; the Sifra paragraph references differ and the aspectual distinction needs review."],
  ["KRU16515","R00567","morbid growth","growth, sprout, plant","Deferred: Jastrow gives the general growth/sprout sense while Krupnik specifies a pathological growth; preserve the medical subtype."],
  ["KRU16527","R00585","to press","to press against, hide behind","Deferred: Jastrow's phrase combines pressing against and hiding behind; Krupnik's gloss is the narrower press sense and the source passages differ."],
  ["KRU16725","S00159","morning","early morning","Deferred: Jastrow specifies early morning while Krupnik gives the broader morning; the temporal boundary is not isolated by the source phrase."],
  ["KRU16725","S00159","the first time","first, in front","Deferred: Jastrow's gloss may mean first/in front, while Krupnik's phrase is the first time; the ordinal and temporal readings need separate source review."],
  ["KRU16728","S00168","to cut out","to cut through","Deferred: the glosses overlap in cutting but differ in direction/result; no exact shared cited usage has been identified."],
  ["KRU16728","S00168","to cut out","to cut through; to penetrate","Deferred: Jastrow's combined phrase includes penetration as well as cutting through; Krupnik's gloss is the narrower cut-out sense."],
  ["KRU16882","S00450","wife","dear wife","Deferred: Jastrow adds the evaluative 'dear' while Krupnik gives wife; the cited source contexts differ."],
  ["KRU17088","S00833","commander","commander of a century","Deferred: Jastrow specifies a centurion/commander of a hundred while Krupnik gives the broader commander title; exact rank equivalence is not yet established."],
  ["KRU17367","S01332","asylum","receiving, offering an asylum","Deferred: Jastrow's gloss is the act of receiving/offering asylum while Krupnik's is the asylum/place itself; process and institution should remain distinct."],
  ["KRU17767","S02125","to bite, to trim","to nibble, bite off","Deferred: Krupnik combines the bite and trim senses in one gloss; Jastrow's candidate is the insect-nibbling sense. Mapping the whole Krupnik phrase would absorb the separate tree-trimming sense."],
  ["KRU17864","T00015","attack of pollution, menstruation","feeling, affection, attack","Deferred: Jastrow combines feeling/affection with the technical 'attack' sense in one phrase; Krupnik's gloss is the specific menstruation/pollution attack. Preserve the separate alternatives."],
  ["KRU17967","T00217","to move (from place to place)","to move, swing; to balance","Deferred: Jastrow's phrase contains move/swing/balance senses, while Krupnik's Pi'el is movement from place to place. The stem and sense boundary are not isolated."],
  ["KRU18039","T00357","grumbling woman","grumbling, discontented","Deferred: Krupnik's gloss is a feminine noun ('grumbling woman'), while Jastrow's gloss is adjectival ('grumbling, discontented'). The shared Num. Rabbah context is relevant but the grammatical usage differs."],
  ["KRU17690","S01959","an insect","biting insect.","Deferred: Jastrow specifies a biting insect while Krupnik gives the general insect category; the source usage does not yet establish the same species."],
  ["KRU17719","S02025","pollution","nocturnal pollution","Deferred: Jastrow specifies nocturnal pollution while Krupnik gives the broader pollution sense; preserve the time-specific subtype pending source review."],

  ["KRU08816","J00581","to make a present","to offer, present","Deferred: Jastrow's Pael phrase 'to offer, present' and Krupnik's Afel 'to make a present' are close but use different derived stems and cite different passages. Preserve the form distinction until the cited examples establish equivalence."],
  ["KRU07166","H01018","to penetrate","to penetrate into cavities; to perforate","Deferred: Jastrow specifies penetration into cavities/perforation, while Krupnik's phrase is broader. Their cited passages differ, so the shared verb alone is insufficient to establish a one-to-one sense."],

  ["KRU11593","M01758","rest","going to rest, decline","Deferred: Jastrow's phrase is a specific verbal/temporal sense ('going to rest, decline'), while Krupnik's gloss is the noun 'rest' and cites a different passage. Keep separate pending source-level sense verification."],
  ["KRU11594","M01759","afternoon prayer","afternoon","Deferred: Jastrow's phrase denotes the time of afternoon and may also name the Minḥah prayer by extension; Krupnik defines the liturgical afternoon prayer specifically. The citations differ, so the relation is not yet a demonstrated one-to-one equivalence."],

  ["KRU09223","K00407","sexual fitness","fitness, legitimacy, being","Deferred: Jastrow's gloss is broad ('fitness, legitimacy, being') and the source entry also uses 'fitness' in a sexual context, while Krupnik explicitly separates 'sexual fitness' as numbered sense 2 from general fitness sense 1. Do not bridge those numbered senses without a finer Jastrow phrase boundary."],
  ["KRU08937","J00751","cord","the cord of the bow","Deferred: Jastrow's phrase specifies a bowstring, while Krupnik's 'cord' sense is illustrated by catapult cords in Moed Katan 26a; the same entry has other rope senses, so this candidate is not yet a one-to-one source match."],
  ["KRU11553","M01684","something real","substance; substantial, real","Deferred: Jastrow combines a noun sense ('substance') with adjectival wording ('substantial, real'), while Krupnik distinguishes 'something real' from separate numbered senses of substance and substantial contents. The shared concept needs a narrower reader phrase before mapping."],
  ["KRU06226","G00034","slaughtering","slaughtering ceremony","Deferred: Jastrow emphasizes the ritual intention/ceremony while Krupnik gives the act of sacrificial slaughter; retain both until the precise semantic boundary is reviewed."],
  ["KRU09105","K00216","fish","fish in the cauf","Deferred: Jastrow says the term means fish generally but the reader-emitted phrase is the narrower fish-in-a-cauf wording; do not map that specific phrase to Krupnik’s generic fish gloss."],
  ["KRU08873","J00666","a bird","unclean bird","Deferred: Krupnik gives the broad category of bird while Jastrow specifies an unclean bird; this may be a subtype rather than an equivalent definition."],
  ["KRU15945","Q01730","the festival of the midwinter solstice","the day of the midwinter solstice","Deferred: the sources identify the same solstice observance but differ between the festival and the day; preserve the distinction for Phase 2."],
  ["KRU09443","K00708","beam, pole","beam of the loom","Deferred: Jastrow distinguishes a loom-beam from the broader beam/pole sense; the shared object class does not establish a one-to-one equivalence."],
  ["KRU19586","V00089","merchant","travelling merchant, vendor","Deferred: Jastrow specifies a travelling merchant/vendor while Krupnik gives the broader merchant category; retain the scope distinction pending source review."],

  // Kept separate for Phase 2 because of stem, breadth, or bundled-sense differences.
  ["KRU18405","T01122","to bubble, to boil","to heat, boil","Deferred: the candidate crosses the base-form Qal bubble/boil gloss with Jastrow's separate derived Pi. heat/boil phrase; preserve the grammatical-form distinction."],
  ["KRU18405","T01122","to grow hot","to bubble, boil, be hot","Deferred: Jastrow's broad base-form Qal gloss includes bubbling/boiling and being hot, while Krupnik's candidate is a separate Hifil 'to grow hot' sense with different source examples. The close change-of-state wording is not enough to assign the same numbered sense safely."],
  ["KRU19013","U01047","a vessel","earthen vessel","Deferred: Krupnik gives a broad vessel category while Jastrow identifies a specific earthen vessel; the shared passage does not prove one-to-one equivalence."],
  ["KRU16042","Q01901","provision support","provision, maintenance, outfit","Deferred: Jastrow bundles provision, maintenance, and outfit, while Krupnik's support gloss does not isolate which alternative is intended."],
  ["KRU18315","T00944","to loosen","to loosen, let go","Deferred: the candidate glosses arise from different source-form/sense segments and examples; preserve until the stem and phrase boundaries are checked."],
  ["KRU19167","U01380","to boil","to boil thoroughly, boil to a pulp, seethe","Deferred: Jastrow's more intensive seething wording is narrower than Krupnik's generic boil; the entry also distinguishes multiple derived forms."],

  // Broader/narrower or context-specific alternatives held for Phase 2.
  ["KRU18181","T00655","eye-lid","eye-lid with eye-lashes","Deferred: Krupnik gives the general eyelid while Jastrow specifies the eyelid with eyelashes; preserve the anatomical detail pending source-sense review."],
  ["KRU18469","U00078","the week of circumcision","a period of seven days, week","Deferred: the week of circumcision is a specific ritual week, while Jastrow gives the general seven-day period."],
  ["KRU18185","T00660","crumb, piece","piece of a garment","Deferred: the generic crumb/piece gloss and the garment-specific piece may be related but are not proven equivalent by the different citations."],

  // Nested Kiddush sub-senses require Phase 2 reader-context review.
  ["KRU17105","S00873","the Kiddusch, (proclamation of the sanctity of Sabbath or Holy Day)","proclamation of sanctity; a","Deferred: Jastrow's entry divides official proclamation of the New Moon/seasons from the separate Kiddush prayer for Sabbath/Holy Day. Verify the precise reader-emitted sub-sense before linking."],
  ["KRU17105","S00873","proclamation of the New Moon or the New Year","proclamation of sanctity; a","Deferred: the Jastrow gloss is a heading with nested sub-senses ('of the New Moon, seasons' and day-Kiddush); confirm the exact reader phrase and sub-sense boundary before mapping."],
  ["KRU08170","I00637","to strike","to slap, strike with hand, stamp with foot","Deferred: both records cite Targum Jonah IV:8 for the sun beating down, but Jastrow's gloss includes the more specific 'strike with hand' while Krupnik says only 'to strike'. The source context is shared, but the gloss boundary needs Phase 2 review."],
  ["KRU07997","I00424","arrangement","banner, arrangement of troops, standard, division belonging to one standard","Deferred: the meanings overlap, but the source citations are not the same passages (Jastrow cites Targum Numbers II:2–3 and Song of Songs VI:4; Krupnik cites Targum Yerushalmi Numbers I:13 and Song of Songs II:4). Keep the broad/specific relation for Phase 2."],
  ["KRU12532","N00448","a nazarite for life","Nazarite","Deferred: 'a Nazarite for life' is a specific lifelong category, while Jastrow's candidate is the broader 'Nazarite'; the source citations differ. Do not treat a subtype as automatically interchangeable with the general category."],
  ["KRU18725","U00511","the best","best portion","Deferred: Jastrow's phrase is the noun 'best portion'; Krupnik's gloss is the superlative 'the best'. They may overlap in context, but the grammatical/referential distinction needs Phase 2 review."],
  ["KRU18656","U00373","to swim","to roam, fly, swim, row","Deferred: both glosses contain 'swim', but Jastrow's citations for this Qal sense concern floating/roaming and flying, while Krupnik's Qal gloss cites the Beitzah swimming-on-water passage that matches Jastrow's separate U00372 entry. Keep this cross-record candidate for Phase 2."],
].map(([kr,jr,kg,jg,reason])=>[sourceGlossDecisionKey(kr,jr,kg,jg),reason]));
 const reviewedSourceAlternativePairRecords=[
  // Jastrow groups two alternatives; Krupnik splits them into numbered senses with matching source passages.
  // Sanhedrin 95b supports ripening; Hullin 115b supports cooking. Keep the two senses separate.
  ["KRU02710","B01347","ripening","ripening"],
  ["KRU02710","B01347","cooking","cooking"],
  // Both dictionaries use Moed Katan for the same wall leaning over the public road.
  // Jastrow splits the description into alternatives; keep them in one shared wall-overhang sense.
  ["KRU03695","C00255","to bulge","bulge","wall-overhang sense","wall-overhang sense"],
  ["KRU03695","C00255","to hang over","to hang over","wall-overhang sense","wall-overhang sense"],
  ["KRU04451","C01128","to sigh heavily under an attack of angina pectoris","to sigh heavily under an attack of angina pectoris"],
  ["KRU17170","S00988","cloth made of Cilician goat’s hair","cloth made of Cilician goat’s hair"],
  ["KRU17489","S01587","symbolical form of making an agreement binding","symbolical form of making an agreement binding"],
  ["KRU03653","C00213","precaution against trespassing the law","precaution against trespassing the law"],
  ["KRU03653","C00213","fence","fence"],
  ["KRU08407","J00050","to cut off dry twigs","to cut off dry twigs"],
  ["KRU15958","Q01754","to place beyond due limits","to place beyond due limits"],
  ["KRU17193","S01027","warning given to the suspected wife","warning given to the suspected wife"],
  ["KRU03135","B01064","to open the mouth wide","to open the mouth wide"],
  ["KRU08235","I00727","looking out for business","looking out for business"],
  // These two alternatives belong to the same numbered rough-stone sense on both sides.
  ["KRU03803","C00364","rough untrimmed stone","rough untrimmed stone","rough-stone-sense","rough-stone-sense"],
  ["KRU03803","C00364","cobble","cobble","rough-stone-sense","rough-stone-sense"],
  ["KRU03873","C00445","to embolden one's heart","to embolden one’s heart"],
  ["KRU04589","C01299","broken pieces of iron","broken pieces of iron"],
  ["KRU04589","C01299","trumpery","trumpery"],
  ["KRU04738","D00059","cake of pressed figs","cake of pressed figs"],
  ["KRU05183","D00659","bag with two pouches","bag with two pouches"],
  ["KRU05908","E00579","undue delay over night","undue delay over night"],
  ["KRU06426","G00421","cutting shoots off","cutting shoots off"],
  ["KRU06426","G00421","trimming","trimming"],
  ["KRU06562","G00684","the legal status of the non-priest","the legal status of the non-priest"],
  ["KRU06756","H00319","to rest upon one as a duty","to rest upon one as a duty"],
  // Both entries cite Moed Katan 24a for turning the mourner's garment inside.
  ["KRU06895","H00565","turning","turning inside"],
  // Both entries cite Nedarim 41b for the same thorn; preserve Jastrow's fuller descriptor.
  ["KRU06980","H00701","thorn","knotty thorn."],
  // Both entries use the word for a writing tablet; this maps only that precise alternative.
  ["KRU07725","I00069","tablet","tablet for writing"],
  // Both cite Sotah I:5 for the priest loosening the woman's hair.
  ["KRU14052","O01713","to loosen the hair","to loosen"],
  // Both cite Sifra Bechukotai III for the rope of a yoke.
  ["KRU13718","O01084","rope of a yoke","rope"],
  // Both cite Bava Metzia V:7 for the grape basket carried on the back.
  ["KRU14085","P00046","basket","a large basket"],
  // Both cite Tosefta Kelim Bava Metzia II:6 for the oil-holding lantern.
  ["KRU15132","Q00319","lantern","Punic lantern"],
  // Both cite Moed Katan 18b for the agreement specifying payments/dowry.
  ["KRU15727","Q01319","agreement","agreement to pay"],
  // Both cite Genesis Rabbah 32 for the same wife/citizenship expression.
  ["KRU16882","S00450","wife","dear wife"],
  // Both cite Megillah 12b for the weaver in the Esther story.
  ["KRU17697","S01975","weaver","common weaver"],
  // Both cite Sotah 3b for the worm in poppy.
  ["KRU17721","S02027","worm","a worm in poppy"],
  // Both cite Targum II Esther I:2 for the same figure/shape.
  ["KRU17619","S01820","waist (figure)","figure"],
  // Both cite Targum Psalms 139:3 for the act of lying down.
  ["KRU17928","T00133","lying","lying down"],
  // Both cite Targum Esther II:18 for the tax remission.
  ["KRU18479","U00084","remission(of taxes)","remission"],
  // Both cite Targum Onkelos Genesis 19:11 for the sudden blindness.
  ["KRU18531","U00184","blindness","temporary blindness"],
  // Both cite Targum Jeremiah 22:19 for being thrown/cast.
  ["KRU18580","U00267","to be cast","to be cast about"],
  // Both cite Gittin 31b for the destructive east wind.
  ["KRU18581","U00269","east-wind","destructive east-wind"],
  // Both cite Lamentations Rabbah I:1 for the bedstead posts.
  ["KRU18678","U00427","posts of the bedstead","posts"],
  // Both cite Bava Metzia 29b for shaking a garment; map only this phrase.
  ["KRU12697","N00722","shaking of a garment","shaking"],
  // Both cite Avodah Zarah 30b for the wine's early fermentation/bubbling.
  ["KRU19967","V00764","fermentation","beginning fermentation"],
  // Both identify the turnip-headed person in Bekhorot VII:1 (43b).
  ["KRU10399","L00655","one whose head is turnipshaped","one whose head is turnip-shaped","turnip-shaped head","turnip-shaped head"],
  // Both identify the mallet-headed person in Bekhorot VI:1.
  ["KRU11916","M02378","one whose head is malletshaped","one whose head is mallet-shaped","mallet-shaped head","mallet-shaped head"],
  // Both cite Bava Kama 85a for pathological growths; keep the two matched
  // alternatives in separate buckets so ulcers/eruptions do not get absorbed.
  // Both gloss the same person in Targum Proverbs XXII:10 as quarrelsome.
  ["KRU19588","V00100","quarrelsome","quarrelsome man","quarrelsome person","quarrelsome person"],
  // Both cite Avodah Zarah 69b for the stopper-hole in the wine vessel.
  ["KRU19036","U01107","hole","boring a hole"],
  // Both identify the irrigation ditch of a field.
  ["KRU19102","U01243","ditch for irrigation","ditch"],
  // Both cite Maaserot IV:1 for boiling vegetables/produce.
  ["KRU19167","U01380","to boil","to boil thoroughly"],
  // Both cite Yerushalmi Pesachim II:29c for fatty residue/substance.

  // Both cite Bava Batra 73a for telling a story.
  ["KRU19310","U01653","to tell","to tell a story"],
  ["KRU07294","H01218","to pass a restrictive law","to pass a restrictive law"],
  ["KRU07811","I00178","one whose sex is unknown","one whose sex is unknown"],
  ["KRU08096","I00556","to hide one’s self","to hide one’s self"],
  ["KRU08360","I00915","to hide one’s self","to hide one’s self"],
  ["KRU08363","I00915","to hide one’s self","to hide one’s self"],
  // Jastrow and Krupnik cite the same Kiddushin 32b phrase for the young-person sense.
  ["KRU08712","J00442","young man","young"],
  // Both cite Sifra, Vayikra, Parashah 8 for the witness's statement/testimony.
  ["KRU08747","J00483","statement","statement of facts"],
  // Jastrow and Krupnik cite the same Mekhilta Bo 16 phrase for "forsaken".
  ["KRU08919","J00720","forsaken","forsaken"],
  // Both entries cite Moed Katan 25b for hail-stones.
  ["KRU09356","K00599","stone","stone"],
  ["KRU09482","K00755","to raise a crown of hair","to raise a crown of hair"],
  ["KRU10756","M00401","spices put on coals","spices put on coals"],
  ["KRU11222","M01119","vessel for heating water","vessel for heating water"],
  ["KRU11930","M02399","a tool for whetting millstones","a tool for whetting millstones."],
  ["KRU12574","N00534","to let come down","to let come down"],
  ["KRU12884","N01064","to blow air into the lungs","to blow air into the lungs"],
  ["KRU14617","P00866","cylinder around which a scroll is rolled","cylinder around which a scroll is rolled"],
  ["KRU14779","P01209","to seek occasion against","to seek occasion against"],
  ["KRU03379","B01319","a kind of piazza","a kind of piazza"],
  ["KRU03747","C00301","leather bag","leather bag"],
  ["KRU04370","C01010","coupling song","coupling song"],
  ["KRU04859","D00221","medicine for the appetite","medicine for the appetite"],
  ["KRU02133","A01619","exact time","exact time"],
  ["KRU01308","A01993","servitude of a maid","servitude of a maid"],
  ["KRU01571","A02373","virgin oil","virgin oil"],
  ["KRU02420","B00332","uncultured person","an uncultured person"],
  ["KRU02905","B00891","bathing utensils","bathing utensils"],
  ["KRU02911","B00898","to make absorb","to make absorb"],
  ["KRU02392","B00921","reconnoitring troop","reconnoitring troop"],
  ["KRU03008","B00981","to trample upon","to trample upon"],
  ["KRU03035","B01003","to feel the wine","to feel the wine"],
  ["KRU03219","B01133","piece of wood","piece of wood"],
  ["KRU03219","B01133","chip","chip"],
  ["KRU03228","B01144","stock of cattle","stock of cattle"],
  ["KRU03228","B01144","cattle-yard","cattle-yard"],
  ["KRU03233","B01150","short cut","short cut"],
  ["KRU03233","B01150","valley","valley"],
  ["KRU03319","B01237","to get well","to get well"],
  ["KRU03339","B01267","young shoot","young shoot."],
  ["KRU03360","B01294","the brick-layer’s cushion","the brick-layer’s cushion"],
  ["KRU03390","B01335","to make clear","to make clear"],
  ["KRU03397","B01339","young tree","young tree"],
  ["KRU03397","B01339","daughter","daughter"],
  ["KRU03540","C00067","tall and slim","tall and slim"],
  ["KRU03576","C00113","District of Gablan","District of Gablan"],
  ["KRU03613","C00166","to cut off","to cut off"],
  ["KRU03667","C00228","elevation to dignity","elevation to dignity"],
  ["KRU03803","C00364","a roll of parchment","a roll of parchment"],
  ["KRU03824","C00391","common soldier","common soldier"],
  ["KRU03853","C00424","a local skin-disease","a local skin-disease"],
  ["KRU03873","C00446","to become bold","to become bold"],
  ["KRU03884","C00456","to commit adultery with","to commit adultery with"],
  ["KRU03920","C00498","threshing floor","threshing floor"],
  ["KRU03920","C00498","harvesting season","harvesting season"],
  ["KRU03954","C00536","feast of circumcision","feast of circumcision","circumcision, feast of circumcision","circumcision, feast of circumcision"],
  ["KRU03954","C00536","circumcision","circumcision","circumcision, feast of circumcision","circumcision, feast of circumcision"],
  ["KRU03954","C00536","the circumcised membrum","the circumcised membrum"],
  ["KRU04009","C00598","a legal document","a legal document"],
  ["KRU04060","C00651","calendering clothes","calendering clothes"],
  ["KRU04099","C00690","to break forth","to break forth"],
  ["KRU04121","C00719","something rounded","something rounded"],
  ["KRU04220","C00830","descendant of proselytes","descendant of proselytes"],
  ["KRU04257","C00871","celestial sphere","celestial sphere"],
  ["KRU04320","C00941","margin of scrolls","margin of scrolls."],
  ["KRU04382","C01033","nuptial feast","nuptial feast"],
  ["KRU04389","C01042","teaming arrangement","teaming arrangement"],
  ["KRU04389","C01042","a small bridge","a small bridge"],
  ["KRU04410","C01065","last touch","last touch"],
  ["KRU04410","C01065","finishing","finishing"],
  ["KRU04586","C01296","broken ware","broken ware."],
  ["KRU04586","C01296","frippery","frippery"],
  ["KRU04602","C01321","to let off","to let off"],
  ["KRU04604","C01325","arid land","arid land"],
  ["KRU04223","C01376","acquired learning","acquired learning"],
  ["KRU04637","C01381","to form globules","to form globules"],
  ["KRU04646","C01393","to whet the appetite","to whet the appetite"],
  ["KRU04756","D00080","way of moving","way of moving"],
  ["KRU04800","D00144","price in gold","price in gold"],
  ["KRU05063","D00509","succession in government","succession in government"],
  ["KRU05288","D00803","drawer of water","drawer of water"],
  ["KRU05331","D00857","to kindle a light","to kindle a light"],
  ["KRU05332","D00858","burning material","burning material"],
  ["KRU05455","D01006","act of digging","act of digging"],
  ["KRU05539","D01113","to be trodden down","to be trodden down"],
  ["KRU05579","E00009","close attention","close attention"],
  ["KRU05614","E00057","setting bounds","setting bounds"],
  ["KRU05634","E00093","drawing near","drawing near"],
  ["KRU05877","E00525","verdict by a majority of one","verdict by a majority of one"],
  ["KRU05981","E00709","funeral address","funeral address"],
  ["KRU06071","E00854","precautionary measure","a precautionary measure"],
  ["KRU02786","B00752","to pass the night","pass the night."],
  // Both alternatives belong to one source sense describing bubbling/bursting forth.
  ["KRU03169","B01075","to bubble forth","bubble forth","bubble-burst-sense","bubble-burst-sense"],
  ["KRU03169","B01075","to burst forth","burst forth","bubble-burst-sense","bubble-burst-sense"],
  ["KRU03223","B01137","to leave unclaimed","leave unclaimed"],
  ["KRU04602","C01321","to thrust","thrust"],
  ["KRU05484","D01043","to remove ashes","remove ashes"],
  ["KRU06073","E00857","characteristic points","characteristic points"],
  ["KRU06093","E00892","sounding the trumpet","sounding the trumpet"],
  ["KRU06097","E00899","gracious reception","gracious reception"],
  ["KRU06173","F00034","confession of sin","confession of sin"],
  ["KRU06198","F00093","jugular vein","jugular vein"],
  ["KRU06364","G00311","putting on armour","putting on armour"],
  ["KRU06441","G00462","taking possession","taking possession"],
  ["KRU06447","G00471","male genitals","male genitals"],
  ["KRU06447","G00471","male sex","male sex"],
  ["KRU06539","G00643","to make old","to make old"],
  ["KRU06581","G00720","leather bag","leather bag"],
  ["KRU06622","H00074","a dish of flour","a dish of flour"],
  // Corrected after comparing the source citations: this Krupnik sense matches H00428 sense 3, not H00429 sense 2.
  ["KRU07168","H01021","to put in vinegar","put in vinegar"],
  ["KRU07191","H01060","putting off","putting off"],
  ["KRU07191","H01060","taking out","taking out"],
  ["KRU07202","H01078","empty space","empty space"],
  ["KRU07285","H01208","a violent man","violent man"],
  ["KRU07374","H01360","shady place","shady place"],
  ["KRU07464","H01534","to cut off","to cut off"],
  ["KRU07464","H01534","to divide","divide"],
  ["KRU07485","H01563","to hollow out","to hollow out"],
  ["KRU07522","H01635","dazzling the eye","dazzling the eye"],
  ["KRU07554","H01688","early manhood","early manhood"],
  ["KRU07776","I00130","shooting distance","shooting distance"],
  ["KRU07825","I00195","to come to the surface","to come to the surface"],
  ["KRU08066","I00516","night demons","night demons"],
  ["KRU08176","I00648","muddy soil","muddy soil"],
  ["KRU08246","I00743","to take pains","to take pains"],
  ["KRU08295","I00810","being cast ashore","being cast ashore"],
  ["KRU08324","I00859","to strike against","strike against"],
  ["KRU08324","I00859","to knock","knock"],
  ["KRU08324","I00859","to become t’refah","to become t’refah"],
  // Both entries define the same levirate brother; group only their shared core phrase.
  ["KRU08415","J00058","husband’s brother","husband’s brother"],
  ["KRU08428","J00074","dry fruits","dry fruits"],
  ["KRU08546","J00225","loving to go out","loving to go out"],
  ["KRU08776","J00527","going out","going out"],
  ["KRU08997","K00082","to make a path","make a path"],
  ["KRU08999","K00084","landing bridge","landing bridge."],
  ["KRU09132","K00252","the planet Venus","the planet Venus"],
  ["KRU09317","K00532","curtained bed","curtained bed"],
  ["KRU09534","K00818","to keep warm","keep warm"],
  ["KRU09606","K00913","to cut down","to cut down"],
  ["KRU09624","K00952","to feel ashamed","to feel ashamed"],
  ["KRU09809","K01191","to round off","to round off"],
  ["KRU09812","K01198","troop of siege","troop of siege"],
  ["KRU07721","I00064","to make obligatory the setting aside of tithes","to make obligatory the setting aside of tithes&c"],
  ["KRU03613","C00166","to cut off","cut off."],
  ["KRU10059","L00182","white matter","white matter"],
  ["KRU10087","L00229","to talk about","to talk about"],
  ["KRU10087","L00229","to talk disrespectfully","talk disrespectfully"],
  ["KRU10173","L00376","to loll the tongue","to loll the tongue"],
  ["KRU10213","L00438","evil talk","evil talk"],
  // Both individually reviewed verb alternatives belong to the same source sense.
  ["KRU10334","L00577","to talk against","to talk against","talk-verb-sense","talk-verb-sense"],
  ["KRU10334","L00577","to murmur","murmur","talk-verb-sense","talk-verb-sense"],
  ["KRU10364","L00604","foreign tongue","foreign tongue"],
  ["KRU10364","L00604","evil talk","evil talk"],
  ["KRU10363","L00603","to talk against","to talk against"],
  ["KRU10924","M00669","coarse bran","coarse bran"],
  ["KRU10955","M00716","mixed wine","mixed wine"],
  ["KRU10977","M00750","offering drink","offering drink"],
  ["KRU11255","M01174","drawing water","drawing water."],
  ["KRU11414","M01442","preparatory means","preparatory means"],
  ["KRU11442","M01501","funeral escort","funeral escort"],
  ["KRU11696","M01949","to make poor","to make poor"],
  ["KRU11865","M02272","untanned hide","untanned hide."],
  ["KRU11968","M02465","real estate","real estate"],
  ["KRU11983","M02508","resting place","resting place"],
  ["KRU12131","M02811","a faulty version","a faulty version"],
  ["KRU12160","M02847","to be rubbed with oil","to be rubbed with oil"],
  ["KRU12188","M02905","to take a pledge","to take a pledge"],
  ["KRU12273","M03063","sweet taste","sweet taste"],
  ["KRU12300","M03112","sustained version","sustained version"],
  ["KRU12316","N00039","to come to the surface","come to the surface"],
  ["KRU12358","N00127","to get dark","to get dark"],
  ["KRU12377","N00174","to bite off","to bite off."],
  ["KRU12413","N00235","moving about","moving about"],
  ["KRU12501","N00390","boughs of a tree","boughs of a tree"],
  ["KRU12839","N00979","wearing shoes","wearing shoes."],
  ["KRU12449","N00308","to shake (the head)","to shake the head"],
  ["KRU12852","N01011","camel’s cry","camel’s cry"],
  ["KRU12984","N01216","underground passage","underground passage"],
  ["KRU13000","N01251","to strike against","to strike against"],
  ["KRU13204","O00208","systematic scholar","systematic scholar"],
  // Both verb alternatives are one source sense; preserve their common sense identity.
  ["KRU13347","O00452","to press out","to press out","press-wring-sense","press-wring-sense"],
  ["KRU13347","O00452","to wring","wring","press-wring-sense","press-wring-sense"],
  // Jastrow's single combined gloss maps to two Krupnik records but one shared sense.
  ["KRU13399","O00530","old age","old age","old-greyhead-sense","old-greyhead-sense"],
  ["KRU13404","O00530","gray head","gray head","old-greyhead-sense","old-greyhead-sense"],
  ["KRU13453","O00619","lime-burner","lime-burner"],
  ["KRU13453","O00619","worker in lime","worker in lime"],
  ["KRU13548","O00789","adequate power","adequate power"],
  ["KRU13620","O00906","ceiling (of twigs)","ceiling of twigs"],
  ["KRU13692","O01042","to cut chips","to cut chips"],
  ["KRU13714","O01078","to make blind","to make blind"],
  ["KRU13841","O01294","to be inflicted upon","to be inflicted upon"],
  ["KRU13853","O01319","speaker at funerals","speaker at funerals"],
  ["KRU13868","O01349","to give to eat","give to eat"],
  ["KRU13949","O01497","to paint red","to paint red"],
  ["KRU14015","O01635","to hold fast","hold fast"],
  ["KRU14052","O01713","to tear down","tear down"],
  ["KRU14077","P00029","thick with leaves","thick with leaves"],
  ["KRU14321","P00450","upper garment","upper garment"],
  ["KRU14344","P00490","dressing hides","dressing hides"],
  ["KRU14354","P00500","disability to remarry","disability to remarry"],
  ["KRU14375","P00532","covering (the head)","covering the head"],
  ["KRU14403","P00582","upper chamber","upper chamber"],
  ["KRU14408","P00592","using as a slave","using as a slave"],
  ["KRU14485","P00687","exciting to lamentation","exciting to lamentation"],
  ["KRU14534","P00749","to make turbid","make turbid"],
  ["KRU14686","P01052","to do one thing while intending to do another thing","to do one thing while intending to do another thing"],
  ["KRU14772","P01188","removal from place","removal from place"],
  ["KRU14890","P01417","to excite to lamentation","excite to lamentation"],
  ["KRU14890","P01418","to lay bare","to lay bare"],
  ["KRU14959","P01545","to be worn out","worn out"],
  ["KRU14959","P01545","to remain long","to remain long"],
  ["KRU15181","Q00398","to grow larger","grow larger"],
  ["KRU15276","Q00555","a puny lamb","a puny lamb"],
  ["KRU15457","Q00860","spasmodic movement","spasmodic movement"],
  ["KRU15590","Q01099","to pick to pieces","pick to pieces"],
  ["KRU15630","Q01158","the shepherd’s pipe","the shepherd’s pipe"],
  ["KRU15689","Q01247","worthless matter","worthless matter"],
  ["KRU15875","Q01593","a chest in the wall","a chest in the wall"],
  ["KRU15912","Q01665","flying hair","flying hair"],
  // Both alternatives are components of one numerical sense in each source.
  ["KRU15920","Q01677","odd sum","odd sum","numerical-sense","numerical-sense"],
  ["KRU15920","Q01677","detail number","detail number","numerical-sense","numerical-sense"],
  ["KRU15965","Q01763","to change money","to change money"],
  ["KRU15983","Q01791","single pigeon","single pigeon"],
  ["KRU15983","Q01791","a single berry","a single berry"],
  // Reviewed from the regenerated semantic queue: fuller wording and its concise counterpart describe the same sense.
  ["KRU13933","O01464","leather apron","also leather apron."],
  ["KRU19454","U01930","easily enticed","one easily enticed"],
  ["KRU19540","U02141","to lay the foundation","to lay the foundation of"],
  ["KRU19659","V00245","one who writes plene","who writes plene"],
  ["KRU01153","A01744","in the lump","in a lump"],
  ["KRU04213","C00821","customary addition to weight or measure","customary addition to weight"],
  ["KRU04374","C01015","a fig ripened through caprification","a fig or carob ripened through caprification"],
  ["KRU05017","D00453","cut glass vessels","cut or engraved glass vessels"],
  ["KRU10126","L00307","one having thick eye-brows","one having thick and connected eye-brows"],
  ["KRU14250","P00294","a period of twelve hours","a period of twelve astronomical hours"],
  ["KRU12583","N00545","an animal in whose body an organ is found to be absent or destroyed","the case of an animal in whose body an organ is found to be absent"],
  ["KRU19830","V00526","the body of an animal stuffed with its loose pieces and roasted","the body of an animal stuffed with its loose pieces"],
  ["KRU18096","T00517","to have pity","pity"],
  ["KRU10885","M00596","an animal set aside for a sacrifice","an animal set aside"],
  ["KRU10422","L00689","bass-relief","in bass-relief"],
  ["KRU08326","I00860","to knock","to knock at"],
  ["KRU08390","J00028","it corresponds to","corresponds to"],
  ["KRU12467","N00343","good","it is good"],
  ["KRU04637","C01379","to deduct from","deduct"],
  ["KRU05163","D00634","to have a law-suit","have a law-suit with"],
  ["KRU11129","M00995","to arrive","to arrive at"],
  ["KRU07227","H01112","to differ with","to differ."],
  ["KRU19569","V00067","to ask for","to ask"],
  ["KRU12418","N00250","to conduct o. s.","to demean one’s self"],
  ["KRU11796","M02143","in the presence of","presence"],
  ["KRU06638","H00104","to embrace one another","to embrace"],
  ["KRU05268","D00769","like","the like of"],
  // Map only the Niphal "to be cut into" sense; the separate cut-off sense stays apart.
  ["KRU07668","H01896","to be cut","to be cut into"],
  // A second sense in the same Muktzeh entry: the dedicated tool for cutting figs.
  ["KRU10885","M00596","a tool specially intended for cutting figs","the tool specially intended"],
  // Match only the possession-claim segment; "taking possession" stays a separate sense.
  ["KRU06888","H00556","claim based on undisturbed possession during a legally fixed period","claim based on undisturbed possession"],
  // Match only the fecal-mass segment; the separate jet-of-urine sense remains independent.
  ["KRU14617","P00866","fecal mass","the fecal mass in the rectum"],
  // Match only the ceremony segment; the general severing gloss and Krupnik's timber sense remain separate.
  ["KRU17632","S01839","a ceremony of severing family connections with a man who married beneath his social rank","a ceremony attending the sale of an heirloom to an outsider"],
  // The two sources cite the same Toh. X, 7 passage for emptying the pit; keep "to sprinkle" separate.
  ["KRU06469","G00500","to empty","empty over"],
  ["KRU02534","B00536","house","house of"],
  ["KRU02534","B00536","place","place of"],
  ["KRU15603","Q01116","to roll","to roll in"]
,
  ["KRU04385","C01038","to be bestowed","to be bestowed"],
  ["KRU04979","D00406","to be suspended","to be pushed aside"],
  ["KRU04979","D00406","to be suspended","suspended"],
  ["KRU06334","G00246","to let run","to let collected water run into a channel."],
  ["KRU12677","N00685","detachment of troops","a detachment of troops sent to take hostages"],
  ["KRU02031","A03131","the uppermost layer","the uppermost layer of a clay dam around a field"],
  ["KRU18006","T00299","pavement","mosaic pavement"],
  ["KRU03996","C00581","esp. a rabbinical enactment issued as a preventive measure","a rabbinical enactment issued as a guard"],
  ["KRU06660","H00148","the festive offering","the festive offering of the visitors of the Temple on the festivals"],
  ["KRU17472","S01547","branch sinews","branch sinews of the nervus ischiadicus"],
  ["KRU03583","C00124","calyx or capsule of plants","calyx"],
  ["KRU17047","A02909","Ctesiphon on the bank of Tigris","Ctesiphon"],
  ["KRU08091","I00550","a place for keeping dishes warm","a place for chafing dishes"],
  // 87th review tranche: isolate the liquid-measure sense from the cup sense.
  ["KRU01367","A02088","a liquid measure","a measure"],
  // 88th review tranche: isolate the Pi. transfer/assignment sense.
  ["KRU06436","G00455","to transfer a privilege","to transfer"],
  // Same Pesachim 68a substance: Jastrow's “glair” is explained by the entrails passage.
  ["KRU19092","U01085","viscous substance of the entrails","viscous substance"],
  // 90th review tranche: the same Bava Metzia passage defines angaria as public service.
  ["KRU01384","A02108","public service","service"],
  // The same Targum Jonathan Deut. 11:6 phrase denotes the property in their possession.
  ["KRU08283","I00793","moveable property","property"],
  // Jastrow explicitly identifies Africa here with the Roman province of Northern Africa.
  ["KRU01833","A02823","Northern Africa","Africa"],
  // Both dictionaries cite Megillah 24b for a native/inhabitant of Beshan.
  ["KRU02713","B00747","inhabitant of Beshan","inhabitant"],
  // Same Hallah II:2 ship-touching-ground passage in both source dictionaries.
  ["KRU04675","C01425","to touch","to touch a substance"],
  // Both sources cite Yevamot I:2a and Yerushalmi Shabbat VII:9d for legal permission.
  ["KRU05853","E00495","permission","legal permission"],
  // Same Sanhedrin IV:1 source passage for witness examination/cross-examination.
  ["KRU05521","D01093","examination","examination of witnesses"],
  // Same Pesikta Rabbati XVI offering passage in both source dictionaries.
  ["KRU05991","E00716","offering","offering on the altar"],
  // Same Bekhorot 20b description of animals secreting milk.
  ["KRU07129","H00968","to milk","to milk"],
  ["KRU07129","H00968","to secrete milk","to yield milk"],
  // Same Sanhedrin X:5 caravan-of-asses passage in both dictionaries.
  ["KRU07302","H01230","caravan of asses","caravan"],
  // Same Avodah Zarah 9a calculation and wording for the accumulated sum.
  ["KRU06793","H00394","sum","accumulated sum"],
  // Same Hullin 111b idiom expressing “far from him / God forbid”.
  ["KRU07360","H01329","far from …","far from him!"],
  // Both dictionaries cite Shabbat I:10 for the cake baked on coals.
  ["KRU07595","H01775","cake","a thick cake"],
  // Both dictionaries cite Bekhorot III:1 for the clot of blood.
  ["KRU07595","H01775","clot","a clot of blood"],
  // Megillah 22b: closing the benediction is the liturgical close/end sense.
  ["KRU07673","H01900","to close","to close a benediction"],
  // Tosefta Bava Kamma IX:31: the scroll/roll held in one's hand.
  ["KRU07810","I00177","roll of papers","roll"],
  // Physical close-up is a separate numbered sense from closing a benediction.
  ["KRU07673","H01900","to close up","to close up"],
  // Jastrow's heat and anger are semicolon-separated senses; only anger matches Krupnik.
  ["KRU18406","T01125","anger","anger"],
  // Same Targum Y. Genesis XLI:45 city: Tanis/Zoan in Lower Egypt.
  ["KRU08114","I00013","Tanis in Egypt","Tanis"],
  // Both glosses describe the garment's border/bosom.
  ["KRU07437","H01483","border of a garment","border"],
  // Genesis Rabbah 36 explicitly identifies this as the cloak worn by the prayer leader.
  // Targum Y. Genesis XV:17: the sun sets.
  ["KRU08099","I00560","to set (of the sun)","to set"],
  // Jastrow's annual fair and Krupnik's fair are the same market institution.
  ["KRU08852","J00631","fair","annual fair"],
  // Sanhedrin 43a and Avodah Zarah 17a identify the same person.
  ["KRU08888","J00680","Jesus of Nazareth","Jesus"],
  // Berakhot 58a: the same causative sense of putting out someone's eyes.
  ["KRU09260","K00464","to blind","to blind the eyes"],
  // The reader exposes the shared alternative “cloak”; the prayer-cloak context is cited in both sources.
  ["KRU08056","I00504","the prayer cloak","cloak"],
  // Pesachim 28a: the spoon/trowel is the same utensil in both entries.
  ["KRU09646","K00981","spoon trowel","spoon"],
  // Sukkah 32a: the branch of the palm-tree is the palm-branch.
  ["KRU10109","L00271","branch of the palm-tree","palm-branch"],
  // Hagigah II:7: the technical impurity is contact by treading.
  ["KRU10697","M00334","contact by treading","treading"],
  // Both numbered senses explicitly define the interrogative use of כלום;
  // Krupnik's parenthetical is explanatory, not a separate dictionary sense.
  ["KRU09440","K00703","is there any? has any? etc. (introducing a question)","is there any? has any?"],
  ["KRU01417","A02156","board","board"],
  ["KRU01919","A02935","rashness","rashness"],
  ["KRU02600","B00561","plunder","plunder"],
  ["KRU02608","B00561","spoil","spoil."],

  ["KRU03575","C00112","a Giblean) balcony","Giblean"],

  ["KRU08143","I00609","to give to taste","to give to taste"],
  ["KRU07427","H01468","cutaneous eruption","eruption"],
  ["KRU08302","I00819","a sort of wasps","wasps"],
  ["KRU00763","A01207","sinning","one in the habit of sinning"],
  ["KRU07803","I00167","loaf of bread","loaf"],
  ["KRU05399","D00656","document","official document"],
  ["KRU08324","I00859","to cast","to cast with force"],
  // Both entries cite the same Tosefta passage for the same fish name; retain Jastrow species detail.
  ["KRU09329","K00554","a fish","small fish"],
  // Jastrow defines the term as a private/common man; Krupnik's same lemma gives "common, popular, private".
  ["KRU05647","E00117","private","private man"],
  // The exact Afel sense is supported by the same Sukkah 37b passage; do not map the separate base-form Jastrow sense.
  ["KRU17612","S01806","to set aside","to set aside"],
  // Both entries cite Ex. R. 38 for the fulfillment of the divine promise; keep this separate from assurance and faith.
  ["KRU05598","E00035","assurance","assurance","assurance, confidence","assurance, divine promise, faith"],
  ["KRU05598","E00035","faith","faith","faith","assurance, divine promise, faith"],
  ["KRU05598","E00035","promise","divine promise","promise","assurance, divine promise, faith"],
  // Both dictionaries cite the same Berakhot 51a phrase about a band of destructive angels.
  ["KRU19845","V00552","band","band of demons"],
  // Jastrow's "carry away" and Krupnik's "carry" describe the same transitive action; keep other senses apart.
  ["KRU05472","D01079","to carry","to carry away"],
  // Both definitions cite the same Sanhedrin 45a statement about a violent person.
  ["KRU01486","A02261","violent","a violent man"],
  // Jastrow's Qal senses 2 and 3 align with Krupnik's numbered Qal senses 1 and 2.
  ["KRU06436","G00455","to be worthy","to be found worthy of"],
  ["KRU06436","G00455","to be entitled, to take possession","to take possession"],
  // Both Krupnik spellings mean lodger; Jastrow cites the same commoner/dweller usage.
  ["KRU05087","D00542","lodger","lodger"],
  // The same Targum Psalm 114:3 passage defines the turn-back sense in both dictionaries.
  ["KRU06892","H00561","to turn back","to turn"],
  // Both entries cite Targum Leviticus 11:33 for the same clay-vessel material.
  ["KRU07397","H01406","clay","rough clay"],
  // Both entries cite Mishnah Avodah Zarah I:5 for the same date species.
  ["KRU07441","H01493","a species of dates","dates"],
  // Both entries cite the same Yerushalmi Ta'anit IV:68c passage for the sin of the golden calf.
  ["KRU06924","H00617","sin","unexpiated sin"],
  // Both cite Numbers Rabbah XIV for the same destroyer/demon figure.
  ["KRU11006","M00801","destroyer (demon)","destroyer"],
  // Both cite Yerushalmi Berakhot VIII:12a for washing the hands.
  ["KRU12604","N00572","to wash","to wash the hands"],
  // Both cite Yerushalmi Moed Katan I:80b for conducting spring water into a channel.
  ["KRU12184","M02891","to conduct water","to conduct"],
  // Both entries cite Yerushalmi Avodah Zarah I:39d for the same species of dates.
  ["KRU07445","H01493","a species of dates","dates"],
  // Jastrow's alternate חֲצָד entry and Krupnik cite the same Yerushalmi passage and identify the same date species.
  ["KRU07445","H01497","a species of dates","dates"],
  // Both cite Kelim IX:8 for the joint/collar of reeds and stalks.
  ["KRU11321","M01273","joint of plants","the joint"],
  // Both cite Targum Isaiah XVII:1 for debris of a ruined place.
  ["KRU11070","M00902","debris","a pile of debris"],
  // Both cite Pesikta Aḥăré p. 168a for the mechanism of Solomon's throne.
  ["KRU11570","M01711","contrivance","mechanic contrivance"],
  // Both cite Hullin 67a for the same gnat/insect.
  ["KRU08401","J00041","a sort of gnat","gnat"],
  // Both cite Hullin III:3 for the bird being cast/knocked against the wall.
  ["KRU08324","I00859","to cast","to cast about"],
  // Both cite Bava Kamma VI:1 for bringing the flock into the stall.
  ["KRU09573","K00860","to bring in","bring home"],
  // Both cite Shabbat 110b for the rooster's crest.
  ["KRU09746","K01086","the crest of the cock","crest"],
  // Jastrow's Roman legion and Krupnik's legion are the same military unit.
  ["KRU10025","L00127","legion","Roman legion"],
  // Both cite Yerushalmi Chagigah II:77b for flames lapping.
  ["KRU10157","L00349","lapping (of flames)","lapping"],
  // Both cite Yalkut Isaiah 258 for diluting the wine.
  ["KRU10733","M00368","to dilute the wine","dilute"],
  // Both cite Targum Onkelos Leviticus 13:3 for the color white.
  ["KRU11029","M00833","white colour","white"],
  // Both cite Sanhedrin 100b for the false-treasure expression.
  ["KRU11147","M01022","treasure","treasure in charge"],
  // Both cite Tanhuma B'reshit 2 for a course served at dinner.
  ["KRU11303","M01243","course at dinner","course"],
  // Both cite Genesis Rabbah 71 for the invited guests at Boaz's wedding.
  ["KRU11643","M01858","guest","invited guest"],
  // Both cite Exodus Rabbah 15 for a slap in the face.
  ["KRU11680","M01906","slap","slap in the face"],
  // Both cite Rosh Hashanah II:2 for the fire signals announcing the new moon.
  ["KRU12135","M02817","fire signal","signal"],
  // Both cite Lamentations Rabbah I:7 for the wedding feast.
  ["KRU12230","M02992","wedding) feast","feast"],
  // Both cite Sanhedrin 43a for a person from Nazareth.
  ["KRU12508","N00403","of Nazareth (in Galilaea)","of Nazareth"],
  // Both cite Tosefta Challah I:7 for the professional baker.
  ["KRU12578","N00536","baker","professional baker"],
  // Both cite Gittin 19b for the violet-colored liquid used to test writing.
  ["KRU13004","N01256","violet colour","violet"],
  // Both cite Sanhedrin 6a for the general practice.
  ["KRU13236","O00251","the general practice","practice"],
  // Both cite Ta'anit 21a for becoming blind.
  ["KRU13282","O00334","to grow blind","to be blind"],
  // Both cite Shabbat 110a for putting a basket over the head.
  ["KRU13354","O00463","to cover","to put on as a cover"],
  // Both cite Zevachim I:4 and its Tosefta parallel for drying after immersion.
  ["KRU13544","O00783","drying after a bath","drying"],
  // Both cite Leviticus Rabbah 34 for looking/observing.
  ["KRU13614","O00893","to look","to look out"],
  // Both cite Megillah 22a for reading from a Biblical book.
  ["KRU13911","O01426","book","Biblical book"],
  // Both cite Bekhorot IX:7 for marking the tenth lamb with red.
  ["KRU13949","O01497","to paint red","to paint"],
  // Both cite Targum Isaiah X:32 for the Temple court.
  ["KRU14313","P00432","Temple court","court"],
  // Both cite Genesis Rabbah 20 for the cardoon/thistle.
  ["KRU14506","P00717","a species of thistles","thistles"],
  // Both cite Beitzah 15a for felt-soled footwear.
  ["KRU14820","P01299","felt-soles","felt-soles with heels"],
  // Both cite Sheviit V:4 for dyer's madder (Rubia tinctorum).
  ["KRU15038","Q00151","madder","dyer's madder"],
  // Both cite Targum Yerushalmi II Numbers 19:15 for the close-fitting lid.
  ["KRU15146","Q00352","lid","lid with rims"],
  // Both cite Targum Yerushalmi I Numbers 7:13 for the bowl.
  ["KRU15342","Q00649","bowl","flat bowl"],
  // Both cite Shabbat 44a for the plain candlestick.
  ["KRU15616","Q01136","a candlestick","a plain candlestick"],
  // Both cite Yerushalmi Beitzah I:60d for the inferior bean species.
  ["KRU15715","Q01292","a species of beans","beans"],
  // Both cite Targum Esther VI:1 for a written column/page.
  ["KRU15794","Q01433","column (of writing)","column"],
  // Both cite Bava Batra 55a for an idle man exempt from taxes.
  ["KRU15872","Q01587","idle man","idle"],
  // Both cite Yerushalmi Avodah Zarah III:42d for a hen's young chicken.
  ["KRU15959","Q01756","chicken","young chicken."],
  // Both cite Targum Joel I:4 for the same locust species.
  ["KRU15961","Q01757","a species of locusts","locusts"],
  // Both cite Numbers Rabbah 12 for a curtained litter.
  ["KRU15986","Q01795","litter","a curtained litter"],
  // Both cite Yoma 22b for the leader of a community.
  ["KRU16041","Q01898","leader","leader of a community"],
  // Both cite Sanhedrin 37b for a slain person struggling in agony.
  ["KRU16079","Q01963","to struggle (in agony)","struggle"],
  // Both cite Shabbat I:1 for stretching the hand forth.
  ["KRU16134","Q02063","to stretch forth","to stretch"],
  // Both cite Kelim XXVI:2 for becoming straightened/level.
  ["KRU16134","Q02063","to be straightened out","to be straightened"],
  // Both cite Song of Songs I:2 for a lecture's introduction.
  ["KRU16183","Q02162","introduction","introduction to a lecture"],
  // Both cite Shabbat VI:6 for a callosity on the foot.
  ["KRU16422","R00396","callosity on the foot","callosity"],
  // Both cite Song of Songs VI:8 for a person from Sepphoris.
  ["KRU16432","R00415","of Sepphoris in Galilee","of Sepphoris"],
  // Both cite Targum Exodus XXVIII:36 for the high priest's gold plate.
  ["KRU16448","R00434","plate","gold plate"],
  // Both cite Yerushalmi Succah V:55c for a clear ringing sound.
  ["KRU16506","R00543","to ring","to have a clear ring"],
  // Both cite Canticles Rabbah I:10 for a pearl-borer/stringer.
  ["KRU16704","S00115","borer of pearls","borer"],
  // Both cite Targum Yerushalmi Genesis I:7 for the arched room/store-room.
  ["KRU16768","S00241","room","arched room"],
  // Both cite Hullin 63a for the same owl species.
  ["KRU17231","S01102","a species of owls","owls"],
  // Both cite Gittin 56a for the light-weight sense.
  ["KRU17369","S01336","light","light of weight"],
  // Both cite Hullin 102b for the ḳallanitha bird.
  ["KRU17392","S01374","a bird","a very lean bird"],
  // Both cite Yerushalmi Nazir IX:57d for a compressed/doubled body.
  ["KRU17447","S01490","compressed","compressed condition"],
  // Both cite Nedarim 48a for a quarrelsome person.
  ["KRU17481","S01565","quarrelsome","a quarrelsome person"],
  // Both cite Shabbat 31a for Shammai's impatience/sudden anger.
  ["KRU17543","S01703","sudden anger","anger"],
  // Both cite Numbers Rabbah 12 for shooting through the air like an arrow.
  ["KRU17814","S02229","to shoot","to shoot forth"],
  // Both cite Sifra Vayikra N'dab IV:4 for piling pieces of flesh on the altar.
  ["KRU17890","T00054","to pile up","to pile up promiscuously"],
  // The two original citations align exactly: Prov. 14:13 is laughter; Ps. 79:4 is sneer.
  // Reviewed comma alternatives are now isolated into separate reader buckets.
  ["KRU03793","C00356","laughter","laughter","laughter","laughter, sneer"],
  ["KRU03793","C00356","sneer","sneer","sneer","laughter, sneer"],
  // Jastrow's combined gloss maps to Krupnik's numbered search and examine senses separately.
  ["KRU02321","B00154","to search","to search","to search","to search, examine, investigate, try"],
  ["KRU02321","B00154","to examine","examine","to examine","to search, examine, investigate, try"],
  // Jastrow's combined vanity/idleness gloss maps to the corresponding Krupnik senses separately.
  ["KRU02523","B00518","vanity","vanity","vanity","vanity, idleness"],
  ["KRU02523","B00518","idleness","idleness","idleness","vanity, idleness"],
  // Both cite Bava Kamma 15a and Bava Metzia 98b; group only Jastrow’s reader-emitted “related belonging to” phrase.
  ["KRU18930","U00900","belonging to","related belonging to"],
  // Jastrow’s reader-emitted “locusts” phrase and Krupnik’s species gloss identify שושיבא in Avodah Zarah 37a.
  ["KRU18757","U00568","a species of locusts","locusts"],
  // Yerushalmi Shabbat VIII:11a is the shared source for the small-dealer/market-retailer wording.
  ["KRU13430","O00584","retailer in the market","retailer"],
   // Both entries describe the same Babylonian festive observance under this headword.
  ["KRU09555","K00843","a Babylonian festive time","Babylonian festive season"],
  // Both sources identify the same forbidden abdominal fat; Jastrow's source context specifies chelev.
  ["KRU20054","V00923","forbidden) fat","fat"],
  // Both cite Tosefta Kilayim I:11 for the same species of beet.
  ["KRU20069","V00947","a species of beet","beet"],
  // Both cite Shabbat 31a and define the same leather travelling bag.
  ["KRU20111","V01015","leather bag","bag"],
  // Both give Hifil sense 2 and cite the same Yerushalmi Yevamot debate.
  ["KRU20117","V01026","to debate","wrestle in debate"],

  // Second conservative phase-one batch; source-scoped only.
  ["KRU18333","T00984","murder","case of murder","capital-murder-sense","capital-murder-sense"],
  ["KRU18333","T00984","execution","capital execution","capital-murder-sense","capital-murder-sense"],
  ["KRU18414","T01139","band (of men)","band"],
  ["KRU18995","U01014","a sort of cakes","cakes"],
  ["KRU12543","N00465","to vow to be a Nazarite","to vow"],

  // Third conservative phase-one batch; exact alternatives only.
  ["KRU09496","K00775","towards","directed towards"],
  ["KRU18989","U01002","board","planed board"],
  // Both entries cite Yerushalmi Berakhot V:9 for refusing/declining an office.
  ["KRU13575","O00835","declining","declining an office"],
  // Both entries cite Tosefta Mikvaot III:4 for clear water.
  ["KRU13653","O00964","clear","clear water"],
  // Both entries cite Ketubot 57b for the same conditional defect/annulment rule.
  ["KRU13508","O00718","a condition the now-fulfillment of which annuls the agreement","an implicit condition the non-fulfillment of which annuls the agreement"],

  // Fifth superficial tranche: clear source-specific phrase equivalences.
  ["KRU06792","H00390","restriction","ritual restriction"],
  ["KRU12286","M03089","sprinkling the blood on the altar","sprinkling or smearing the blood"],
  ["KRU06023","A02838","isolation (for a sacred purpose)","setting apart for a sacred purpose"],
  ["KRU04338","C00964","to cheat (by fixing an arbitrary price)","fix an arbitrary price"],
  ["KRU06445","G00468","the pointed side of an object","pointed side of a double tool"],
  ["KRU07775","I00129","picnic","picnic of young men"],
  ["KRU02219","A03423","strange!","strange! it sounds curious"],
  ["KRU03509","C00031","the exterior part of a thing","the exterior"],
  ["KRU03514","C00084","collector of taxes or charities","collector"],
  // Same Abodah Zarah 9a / Chullin 42b senses; only the shared alternatives are joined.
  ["KRU03195","B01107","to be small","to be small"],
  ["KRU03195","B01107","to want","to want"],
  // Both Af senses in Jastrow are separately numbered and match Krupnik Af 1/2.
  ["KRU03319","B01237","to strengthen","to strengthen"],
  // Tosefta Kilayim I:9 cites the same creature sense in both dictionaries.
  ["KRU02689","B01246","creature","creature"],
  // Both cite Chullin 115b for the same ripening/cooking category.
  ["KRU03413","B01347","ripening","ripening"],
  ["KRU03413","B01347","cooking","cooking"],
  // Both cite Arakhin 1:1 for the legal distinction between certain and distinct.
  ["KRU06146","F00014","certain","certain"],
  ["KRU06146","F00014","distinct","distinct"],
  // Both cite Sanhedrin 43b for the informer/sycophant meaning.
  ["KRU05140","D00602","sycophant","sycophant"],
  // Both cite Shabbat 32a for the sheep-fold meaning; keep KRU's staff/place senses separate.
  ["KRU06746","H00304","fold","fold"],
  ["KRU06746","H00304","enclosure","enclosure"],
  // Both cite Shabbat 95a for sprinkling floors.
  ["KRU06389","G00490","sprinkling","sprinkling"],
  // Both cite Targum Psalms 42:8 for the gurgling of gutters.
  ["KRU06464","G00490","gurgling","gurgling"],
  // Both cite Targum Onkelos Genesis 28:17 for fear/fearfulness.
  ["KRU04989","D00414","fear","fear"],
  // Both cite Yevamot 103a for pressing the foot firmly on the ground.
  ["KRU05001","D00430","to press","to press"],
  // Both cite Pesachim 27b for the sense 'to conclude'.
  ["KRU05161","D00633","to conclude","conclude"],
  // Both source citations match for the distinct lecturer and lawyer alternatives.
  ["KRU05554","D01133","lecturer","lecturer"],
  ["KRU05554","D01133","lawyer","lawyer"],
  // Both cite Targum Esther 3:11 for buyer, and Yerushalmi Kilayim II for merchant.
  ["KRU06220","G00025","buyer","buyer"],
  ["KRU06220","G00025","merchant","merchant"],
  // KRU04957 is a duplicate threshing entry; KRU05527 preserves the separate threshing-time sense.
  ["KRU05527","D01098","threshing","threshing"],
  ["KRU05527","D01098","threshing time","threshing time"],
  // Both original sources cite Targum I Kings 12:10 and Targum Ecclesiastes 10:17.
  ["KRU07236","H01129","weakness","weakness"],
  ["KRU07236","H01129","laxity","laxity"],
  // Both cite Shevuot VI:1 for the legal claim.
  ["KRU08151","I00620","claim","claim"],
  // Both cite Targum Yerushalmi Genesis 18:3 for gathering guests.
  ["KRU09574","K00861","to gather","to gather"],
  // Both cite Avot IV:11 for a gathering united for a sacred purpose.
  ["KRU09575","K00864","union","union"],
  // Both cite Yoma 38a for embracing/clinging to the door.
  ["KRU09800","K01185","to embrace","embrace"],
  // Both original sources cite Targum I Kings 12:10 and Targum Ecclesiastes 10:17.


  // Both cite Shevuot VI:1 for the legal claim.

  // Both cite Targum Yerushalmi Genesis 18:3 for gathering guests.

  // Both cite Avot IV:11 for a gathering united for a sacred purpose.

  // Both cite Yoma 38a for embracing/clinging to the door.

  // Both cite Sanhedrin VII:6 for the same reflexive Peor-worship action; Jastrow explicitly glosses "to uncover (one's self)".
  ["KRU15769","Q01396","to uncover oneself","to uncover"],
  // Both cite Bava Batra 174a for paying a creditor; map only this numbered sense.
  ["KRU16003","Q01821","paying","paying a debt."],
  // Both entries cite the same Avodah Zarah III:8 passage (48b) for the foliage falling from the Asherah tree.
  ["KRU12333","N00086","leaves","leaves and flowers."],
  // Both entries cite Targum Exodus XIV:21 for the sea becoming dry land.
  ["KRU12368","N00151","dry","dry land"],
  // Both entries cite Shabbat 50b for the same plant used after meals in place of spices.
  ["KRU13665","O00994","a plant","a fragrant plant"],
  // Both cite the same Mishnah Moed Katan 24a phrase about turning the rent in a mourner's garment; this is the alternative 'turning backward' gloss alongside the already mapped 'turning inside' gloss.
  ["KRU06895","H00565","turning","turning backward"],
  // Both cite Targum Psalms XLII:8 (the gurgling of gutters); the Krupnik 'jet of water' and Jastrow 'jet' are the same water-flow sense, alongside the already mapped 'gurgling' alternative.
  ["KRU06464","G00490","jet of water","jet"],
  // Both cite Peah VII:1 and Yerushalmi Peah 20a for the same oil-rich species of olive.
  ["KRU19367","U01768","a species of olives","rich olive"],
  // Both cite Yerushalmi Ketubot VII:31c for the same 'open road' phrase; Jastrow gives the broader 'road' gloss.
  ["KRU18736","U00537","open road","road"],
  ["KRU18656","U00372","to swim","swim"],
  // Both entries cite Gittin 53b for the phrase קנסו שוגג אטו מזיד.
  // Map only Jastrow sense 1's "because of" alternative to Krupnik sense 2.
  ["KRU00677","A01073","because of","because of"],
  // Both cite Yerushalmi Megillah IV:75b for rolling the Torah scroll; map only this reader alternative.
  ["KRU03807","C00367","to roll up a scroll of the Law","to roll up"],
  // Both cite Tosefta Oholot XV:7 for the court of a burying place; map only this numbered sense.
  ["KRU04679","C01430","the court of a burying place (the marked space into which the caverns open)","a marked-off space"],
  // Both entries cite Zevachim I:5 for Gad Yavan/Javan near Siloah.
  ["KRU03606","C00155","Gad Javan (Greek Fortune) a town near Jerusalem","Gad Yavan"],
  // Both entries cite Gen. R. s. 20 for the same Black Sea ermine/weasel fur.
  ["KRU04242","C00854","fur of) ermine imported by the Axeinoi","the weasel imported by the Axeinoi"],
  // Both Nifal senses cite Berakhot 62a for uncovering oneself only after sitting.
  ["KRU16068","Q01943","to uncover oneself","to uncover one’s self"],
  // Both dictionaries cite Tosefta Uktzin I:5 for distributing grain with a shovel.
  ["KRU15739","Q01339","to distribute with the shovel","to distribute"],
  // Both entries cite Bava Batra 91b for the grain worm.
  ["KRU18334","T00986","grain worm","a worm"],
  // Both dictionaries cite Targum Proverbs 30:19 for this same smooth rock.
  ["KRU18709","U00479","rock","smooth rock"],
  // Both entries cite Succah 36a for the same joined-together plant twins.
  ["KRU19765","V00426","twins (of plants)","twins"],
  // Both entries cite Pesiqta Rabbati 15 for the waning/decrease of the moon.
  ["KRU15002","Q00076","the waning of the moon","the decrease of the moon"],
  // Both Hifil senses cite Yoma I:7 for keeping the officiating Kohen engaged/awake.
  ["KRU14686","P01052","to keep engaged","to engage, keep interested, entertain."],
  // Both entries cite Yevamot III:9 for the levirate brother-in-law; Krupnik supplies the legal qualification of the same role.
  ["KRU08415","J00058","husband’s brother, who in the case of his brother dying without issue marries his wife","husband’s brother"],

  // Both entries cite Pesikta Rabbati 10 for the keeper of the royal wardrobe; Jastrow's italics split the gloss around the parenthetical adjective.
  ["KRU03048","B01017","the keeper of the royal wardrobe","the keeper of the"],
  // Both entries cite Avodah Zarah 39b for the Roman bakers of wheat flour; Jastrow italicizes only the occupational noun.
  ["KRU13687","O01030","bakers of wheat flour","bakers"],

  // Both entries cite Pesikta Rabbati 14 for turning the head; Jastrow's object is outside the italicized verb gloss.
  ["KRU15200","Q00429","to turn one's head","to turn, twist"],

  // Both entries cite Sifra B'har I for trimming the olive tree; Jastrow splits the parenthetical object across italics.
  ["KRU02671","B00692","trimming the (olive) tree","trimming the"],
  // Both entries cite Genesis Rabbah 14 for the Greek letter Zeta; Jastrow italicizes only the letter's name.
  ["KRU06371","G00328","the Greek letter Zeta","Zeta"],
  // Both entries cite Avodah Zarah 24b for an anonymous/titleless psalm; Jastrow splits the phrase across italics.
  ["KRU08931","J00744","an anonymous or titleless psalm","anonymous"],

  // Both entries cite Menachot 95a for נסיעה as marching/moving from place to place.
  ["KRU12825","N00944","marching das Fortziehen","moving, marching"],
  // Both entries cite the Targum to Genesis 10:10 for Ctesiphon on the Tigris.
  ["KRU17047","S00760","Ctesiphon on the bank of Tigris","Ctesiphon"],
  // Both entries cite the coals-dimming expression גחלים עממות for becoming dim.
  ["KRU14633","A02037","to become dim","to grow dim"],
  // Both entries cite Bava Batra 29b for a deed of partition; correct Krupnik's obvious source typo in display.
  ["KRU14380","P00539","separation. deed of partiton","separation, deed of partition"],

  // Both entries cite Shabbat I:3 for the lamp growing dim; the broader Jastrow gloss describes the same intransitive sense.
  ["KRU08173","I00642","to grow dim","to grow faint, to die out, be extinguished"],
  // Both entries cite Kiddushin IV:1 for a descendant of a mamzer/bastard.
  ["KRU11537","M01662","descendant of a bastard","descendant of a mamzer, belonging to the mamzer class"],
  // Both entries cite Targum Ezekiel 12:23 for speaking metaphorically; Jastrow's gloss contains a typographical error.
  ["KRU12279","M03073","to speak metaphorically","to speak mataphorically, recite a mashal"],

  // Both entries cite Tosefta Negaim I:4 for the same grey-color appearance; Jastrow's separate grey-hair example remains distinct.
  ["KRU13403","O00538","grey colour","grey color"],
  // Both entries cite Bava Metzia 4b for the hypothecary obligation; normalize Krupnik's spelling in display.
  ["KRU19298","U01630","hypotecary obligation","hypothecary obligation"],
  // Both entries cite Tosefta Kelim Bava Batra IV:1 for the compartment of tefillin.
  ["KRU17616","S01816","a compartment of the phylacteries","a compartment of the T’fillin"],
  // Both entries cite Kelim XVIII:8 for the capsule of tefillin.
  ["KRU17620","S01821","capsule of the phylacteries","the capsule of the T’fillin"],
  // Both entries cite Yerushalmi Shabbat XX:17 for sleeping accommodation; correct Krupnik's spelling in display.
  ["KRU18143","T00595","sleeping accomodation","sleeping accommodation"],
  // Both entries cite Yerushalmi Avodah Zarah I for the same Greek apotropaic expression.
  ["KRU00116","A00182","unbewitched","unbewitched! may no harm befall you!"],
  // Both entries cite Eruvin V:1 for the semicircular turret in a city wall.
  ["KRU14990","Q00046","semi-circular turret","semicircular turret"],
  // Both entries cite Exodus Rabbah 37 for the royal life-guard.
  ["KRU15919","Q01676","royal lifeguard","one of the royal life-guard"],
  // Both entries cite Tosefta Yevamot XIV:7 for Sidon in Phoenicia.
  ["KRU16381","R00311","Sidon in Phoenicia","Sidon (Zaidan)"],
  // Both entries cite Yerushalmi Terumot II:1 for shrivelled fruit.
  ["KRU16530","R00590","shrivelled fruits","shrivelled fruit"],

  // Both entries cite Leviticus Rabbah 5 for the same virgin-oil product.
  ["KRU01571","A02373","virgin oil","oil that runs off without pressing, virgin oil"],
  // Both entries cite Chullin 88b for the eye-lid pigment stibium.
  ["KRU09256","K00238","a paint for the eye-lids","a powder used for painting the eye-lids"],
  // Both entries cite Bava Batra II:6 for the legal category of a young bird found near its nest.
  ["KRU12700","N00729","young bird","young birds found near their nests"],
  // Both entries cite Yerushalmi Terumot X:47a for a vessel used to pickle fish.
  ["KRU16656","S00032","a vessel for pickling","a vessel containing pressed or pickled substances, pressing pot"],
  // Both entries cite Megillah 30b for the Haftarah read after the Pentateuch.
  ["KRU06002","E00730","prophetic lessons read in Synagogue after the reading from the Pentateuch","Haftarah, prophetic lesson"],

  // Both entries cite Yerushalmi Peah III:17c for selecting tender onions/greens in the field.
  ["KRU11329","M01293","selecting the greens","selecting the green and tender onions in the bed"],

  // Both entries cite Chullin 65b for the edible locust genus אשכף.
  ["KRU02152","A03308","genus of locust","a genus of edible locusts"],
  // Both entries cite Yerushalmi Niddah III:50d for the embryo as a shapeless mass.
  ["KRU03830","C00398","a shapeless mass","lump, a shapeless or lifeless substance"],
  // Both entries cite Sanhedrin 22b for an unfinished vessel (גולם).
  ["KRU03830","C00398","unfinished vessel","unfinished matter, a vessel wanting finishing"],
  // Both entries cite Targum Esther IV:1 for the Ithpalp/Ithpeel reflexive 'roll oneself' form.
  ["KRU15603","Q01116","to roll onself","to roll one’s self"],
  // Both entries cite Shabbat 55a for Tav as the final letter of the alphabet.
  ["KRU19762","V00423","the last letter of the alphabet","the letter Tav"],
  // Jastrow combines the Hifil reach/overtake alternatives; Krupnik numbers them separately.
  // Preserve the two source senses as separate unified results.
  ["KRU04747","D00073","to reach","to reach"],
  ["KRU04747","D00073","to overtake","overtake"],
  // Jastrow sense 1 combines trench/incision; Krupnik distinguishes the two numbered senses.
  ["KRU07556","H01690","trench","trench"],
  ["KRU07556","H01690","incision","incision"],
  // Jastrow sense 1 combines pole/gallows; Krupnik distinguishes the physical pole from the execution gallows.
  ["KRU06532","G00634","pole","pole"],
  ["KRU06532","G00634","gallows","gallows"],
  // Both Krupnik records cite the same Proverbs false-witness gloss; group as one false/deceitful sense.
  ["KRU04776","D00111","false","false","false/deceitful sense","false/deceitful sense"],
  ["KRU05037","D00111","false","false","false/deceitful sense","false/deceitful sense"],
  // Two Krupnik source records give the same technical suspension/removal sense.
  // Both Krupnik records give the same lame/limping sense under the same Jastrow entry.
  ["KRU06667","H00160","lame","lame","lame-sense","lame-sense"],
  ["KRU06952","H00160","lame","lame","lame-sense","lame-sense"],
  // Both Krupnik records cite Kiddushin 7b for the same consecrated-object suspension/removal.
  // Map both alternatives to one sense; leave Jastrow's separate disability sense untouched.
  ["KRU04981","D00547","suspension","suspension","consecrated-removal-sense","consecrated-removal-sense"],
  ["KRU04981","D00547","removal","removal of a consecrated object from its purpose","consecrated-removal-sense","consecrated-removal-sense"],
  ["KRU05092","D00547","suspension","suspension","consecrated-removal-sense","consecrated-removal-sense"],
  ["KRU05092","D00547","removal","removal of a consecrated object from its purpose","consecrated-removal-sense","consecrated-removal-sense"],
  // Both cite Targum Psalms 136:13 for the same plural form meaning "parts".
  ["KRU16400","R00356","part","part.—Pl."],
  // Both cite Yoma 28b for the same rising-column phenomenon (timmur of moon/sun).
  ["KRU19783","V00459","rising","rising column"],
  // Both Krupnik records give the same camel-hump sense; one shares Jastrow's Hullin citation.
  ["KRU06912","H00598","hump","hump","camel-hump-sense","camel-hump-sense"],
  ["KRU06941","H00598","hump","hump","camel-hump-sense","camel-hump-sense"],
  // Both Krupnik records gloss חטפא as robbery, with citations also represented in Jastrow.
  ["KRU06937","H00641","robbery","robbery","robbery-sense","robbery-sense"],
  ["KRU06986","H00641","robbery","robbery","robbery-sense","robbery-sense"],
  // The action sense cites Kelim VIII:9 in both sources; keep the separate location sense distinct.
  ["KRU19365","U01763","placing over the fire","placing over"],
  // Both entries cite Shabbat III:1 for the same stove; Jastrow supplies the fuller description.
  ["KRU09374","K00621","stove","a portable stove on feet"],
  // Both entries cite Avodah Zarah 73a for the jet from a small bottle.
  ["KRU14619","P00867","jet","continuous flow, jet"],
  // Both entries cite Gittin 86a for the slave-sale formula excluding claims of liberation.
  ["KRU07524","H01638","liberation","claims of liberation from slavery"],
  // Both entries cite Yerushalmi Bava Kamma II:2d for legal warning (העדאה).
  ["KRU05987","E00714","warning","warning given to the owner of a mischievous animal"],

  // Both cite Midrash Tehillim to Psalm 15:1 for the same pounded-wheat delicacy.
  ["KRU09910","K01365","pounded wheat","bread or pastry made of pounded wheat"],
  // Both cite Bekhorot 45b for a dwarf as small as a finger.
  ["KRU01861","A02854","dwarf","dwarf of the smallest size"],
  // Both cite Targum Psalms 136:13 for the divisions/parts of the sea.
  ["KRU16400","R00356","part","part.—Pl."],
  // Both cite Yerushalmi Taanit III:66d for flax damaged by sprouting.
  ["KRU15856","Q01558","bad crop (through sprouting)","sprouting"],
  // Both describe the Temple's shofar-shaped donation boxes (Tosefta Shekalim III:2 / Shekalim VI).
  ["KRU18723","U00509","box","horn-shaped box"],
  // Both cite Yerushalmi Berakhot I:2c / Genesis Rabbah 4 for solidifying water.
  ["KRU04262","C00877","to congeal","to congeal"],
  ["KRU04262","C00877","to become solid","become solid"],
  // Both cite Sanhedrin 77a for the inverted vessel; limit this to the vessel sense.
  ["KRU04033","C00622","huge vessel","a huge vessel"],
  // Both cite Chullin 55b for the flat part of the spleen.
  ["KRU16829","S00371","the flat part","flat part"],
  // Both cite Leviticus Rabbah 12 for חיזור as apple and apple-tree.
  ["KRU06977","H00517","apple","apple"],
  ["KRU06977","H00517","apple-tree","apple-tree"],
  // Both cite Moed Katan 7a / 13a for a wall bulging toward the public domain.
  ["KRU03695","C00255","to bulge","bulge"],
  // Both cite Bava Batra 52a for explaining a person's declaration.
  ["KRU15449","Q00847","explanation","explanation"],
  ["KRU15449","Q00847","commentary","commentary"],
  // Both cite Genesis Rabbah 94 for a split/crack in timber or bone.
  ["KRU15829","Q01504","split","split"],
  ["KRU15829","Q01504","crack","crack"],
  // Both cite Targum Psalms 8:2 (Hebrew numbering: 8:10) for the exalted sense.
  ["KRU19870","V00590","exalted","exalted"],
  // Both cite Bava Batra 165b for a legal session of three judges.
  ["KRU10936","M00695","session","session"],
  // Both cite Bava Metzia 42a for money invested in merchandise/business.
  ["KRU15861","Q01569","ware","ware"],
  ["KRU15861","Q01569","goods","goods"],
  // Both cite Sanhedrin 95b for the season when fruit ripens.
  ["KRU02710","B01347","ripening","ripening"],
  // Both cite Yerushalmi Pesachim II:29b for what is certain/evident.
  ["KRU03321","B01239","sure","sure"],
  ["KRU03321","B01239","evident","evident"],
  // Both cite Exodus Rabbah 8 for bringing the plagues in the stated order.
  ["KRU08025","I00466","order","order"],
  ["KRU08025","I00466","arrangement","arrangement"],
  // Both cite Avodah Zarah 10a for the scribe/copyist phrase.
  ["KRU13912","O01423","scribe","scribe"],
  ["KRU13912","O01423","copyist","copyist"],
  // Both cite Chullin 44a for a grasp of the hand.
  ["KRU20002","V00821","grasp","grasp"],
  // Both cite the weighing-overweight sense in Avot II (different numbering by edition).
  ["KRU09844","K01257","to overbalance","to overbalance"],
  ["KRU09844","K01257","to outweigh","to outweigh"],
  // Both cite Shevuot II:3 for staying/tarrying through the prostration interval.
  ["KRU18601","U00299","to tarry","tarry"],
  // Both entries identify the same basic plastering action; their cited examples remain in the source records.
  ["KRU07788","I00140","to plaster","to plaster"],
  // Both cite Targum Ruth 4:8 for loosening/removing the shoe.
  ["KRU08069","I00520","to untie","untie"],
  // Both cite Leviticus Rabbah for the Law described as an heirloom.
  ["KRU08847","J00621","heirloom","heirloom"],
  // Both cite Kiddushin 72b for presumed legitimate descent.
  ["KRU09884","K01329","legitimacy","legitimacy"],
  // Both cite Lamentations Rabbah (R. Abba 2) for returning to the right conduct.
  ["KRU10791","M00461","the right conduct","the right conduct"],
  // Both cite Targum Deuteronomy 13:15 for the sense true/correct.
  ["KRU09295","K00506","true","true"],
  // Both identify collection of a debt in the Kethubot 9:9 / 90a passage.
  ["KRU03522","C00073","to collect","to collect"],
  // Both list the collectible/collected sense; Jastrow's adjacent taxed sense remains separately mapped.
  ["KRU03522","C00073","to be collected","to be collected"],
  ["KRU03522","C00073","to be collectible","to be collectible"],
  // Both cite Pesikta Rabbati 10 for the Nifal sense 'to be taxed'.
  ["KRU03522","C00073","to be taxed","be taxed"],
  // Both cite Shabbat 30b for suppressing Ecclesiastes.
  ["KRU04446","C01120","to suppress","to suppress"],
  // Both cite Targum II Kings 5:17 for the sacrifice offering; duplicate Krupnik records remain unlinked.
  ["KRU04735","D00055","sacrifice","sacrifice"],
  // Both cite Nedarim I:1 for hesitation; the distinct Pi'el 'hawk' meaning is not mapped.
  ["KRU07114","H00936","to hesitate","to hesitate"],
  // Both cite Yerushalmi Hallah III:59a for the obligation to give Hallah.
  ["KRU06965","H00676","obligation","obligation"],
  // Both cite Pesachim 69a for טלטולי בעלמא, a mere moving/handling.
  ["KRU08046","I00491","to move","to move"],
  // Both cite Yerushalmi Hagigah II:77d for the sin committed by the pious man.
  ["KRU06713","H00235","sin","sin"],
  // Both Krupnik variants cite Targum Proverbs 19:28 for the false-witness phrase.
  ["KRU04776","D00111","false","false"],
  ["KRU05037","D00111","false","false"],
  // Both Krupnik citations (Ezekiel 45:9 and Isaiah 60:18) occur in Jastrow's same robbery/violence entry.
  ["KRU06937","H00641","robbery","robbery"],
  ["KRU06986","H00641","robbery","robbery"],
  // Both cite Targum Exodus 21:24 for the law of like-for-like substitution.
  ["KRU06776","H01103","instead","instead"],
  // Both cite Shabbat 129b for life in place of life (bloodletting).
  ["KRU07221","H01103","instead","instead"],
  // Both cite Psalms 69:10 and Job 5:2 for jealousy/zeal; the envy alternative is left separate.
  ["KRU08119","I00579","jealousy","jealousy"],
  ["KRU08119","I00579","zeal","zeal"],
  // Both cite Sabbath 62b for drinking through these tubes.
  ["KRU17490","S01590","drinking tubes","drinking tubes"],
  // Both number leather thong as sense 2 and cite Kelim XVI:4.
  ["KRU17119","S00889","leather thong","leather thong"],
  // Both cite Kelim VIII:8-9 for placing a pot over the fire.
  ["KRU19365","U01763","placing over the fire","placing over"],
  // Both cite Targum Yerushalmi Deuteronomy 29:17 for deep-rooted idolatry.
  ["KRU19470","U01990","deep-rooted idolatry","deep-rooted"],
  // Both cite Yoma 28b for the rising column of the sun/moon.
  ["KRU19783","V00459","rising","rising column"],

  // Phase 1: source-checked alternatives. Each link is scoped to the cited numbered sense.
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
  ["KRU15410","Q00774","uncovering oneself","uncovering one’s self"],
  // Phase 2: numbered senses checked against the original Jastrow and Krupnik entries.
  // Shared source passages confirm the matches; distinct numbered meanings remain separate.
  ["KRU01692","A02598","face","face"],
  ["KRU01853","A02846","tuber","tuber"],
  ["KRU02245","B00016","owl","owl"],
  ["KRU02245","B00016","mole","mole"],
  ["KRU02296","B00105","liar","liar"],
  ["KRU02416","B00321","pitcher.","pitcher"],
  ["KRU02505","B00488","pot-ladle","pot-ladle"],
  ["KRU02672","B00693","examination","examination"],
  ["KRU03186","B01100","compromise","to compromise"],
  ["KRU03393","B01337","pureness","pureness"],
  ["KRU03684","C00245","to fence in","to fence in"],
  ["KRU03752","C00303","wall","wall"],
  ["KRU03813","C00381","head","head"],
  ["KRU03891","C00461","vine","vine"],
  ["KRU03962","C00545","piece","piece"],
  ["KRU04087","C00681","shearing","shearing"],
  ["KRU04436","C01102","fallacy","fallacy"],
  ["KRU04857","D00220","treading","treading"],
  ["KRU04927","D00326","exactly","exactly"],
  ["KRU04987","D00408","thrusting","thrusting"],
  ["KRU05170","D00636","law","law","law-decision-sense","law-decision-sense"],
  ["KRU05170","D00636","decision","decision","law-decision-sense","law-decision-sense"],
  ["KRU05586","E00017","confirmation","confirmation"],
  ["KRU05615","E00058","telling","telling","telling-evidence-sense","telling-evidence-sense"],
  ["KRU05615","E00058","evidence","evidence","telling-evidence-sense","telling-evidence-sense"],
  ["KRU06138","E00957","permission","permission"],
  ["KRU06195","F00083","rose","rose"],
  ["KRU06265","G00106","moon","moon"],
  ["KRU06282","G00132","provision","provision"],
  ["KRU06423","G00416","wreath","wreath","wreath-rim-sense","wreath-rim-sense"],
  ["KRU06423","G00416","rim","rim","wreath-rim-sense","wreath-rim-sense"],
  ["KRU06443","G00464","remembrance","remembrance"],
  ["KRU06448","G00472","source","source"],
  ["KRU06743","H00300","embroidery","embroidery"],
  ["KRU06815","H00422","coating","coating"],
  ["KRU06841","H00473","venomous","venomous"],
  ["KRU06957","H00666","renovation","renovation"],
  ["KRU07011","H00772","specification","specification"],
  ["KRU07032","H00800","warming","warming"],
  ["KRU07032","H00800","excitement","excitement"],
  // Phase 3: additional numbered senses verified against the original source entries.
  // Each mapping is restricted to the cited meaning; paired senses remain distinct.
  ["KRU09020","K00105","story-teller","story-teller"],
  ["KRU09287","K00486","conquest","conquest"],
  ["KRU09287","K00486","ascent","ascent"],
  ["KRU09346","K00582","cloak","cloak"],
  ["KRU09374","K00620","sale","sale"],
  ["KRU09421","K00681","tongs","tongs"],
  ["KRU09469","K00734","wreath","wreath","wreath-crown-sense","wreath-crown-sense"],
  ["KRU09469","K00734","crown","crown","wreath-crown-sense","wreath-crown-sense"],
  ["KRU09486","K00759","combine","to combine"],
  ["KRU09565","K00857","synagogue","synagogue"],
  ["KRU09585","K00881","to sweep","to sweep"],
  ["KRU09802","K01186","to surround","to surround"],
  ["KRU09877","K01310","shake","to shake"],
  ["KRU10027","L00131","quaffing","quaffing"],
  ["KRU10850","M00548","attachment","attachment"],
  ["KRU10859","M00564","concealed","concealed"],
  ["KRU10937","M00697","chair","chair"],
  ["KRU11098","M00950","stroke","stroke"],
  ["KRU11210","M01105","seated","seated"],
  ["KRU11752","M02059","ford","ford"],
  ["KRU11793","M02139","entrance","entrance"],
  ["KRU11850","M02241","excrement","excrement"],
  ["KRU11850","M02241","expense","expense"],
  ["KRU11888","M02312","finding","finding"],
  // Phase 4: source-checked numbered senses; multi-phrase groups are explicit and local.
  // Separate numbered meanings (e.g. depth/cunning and bar/lantern) are never collapsed.
  ["KRU13581","O00841","castration","castration"],
  ["KRU13581","O00841","irregularity","irregularity"],
  ["KRU13725","O01091","proximity","proximity"],
  ["KRU13847","O01313","absorb","to absorb"],
  ["KRU13961","O01520","declining","declining"],
  ["KRU14011","O01624","empty","empty"],
  ["KRU14236","P00255","young","young"],
  ["KRU14248","P00284","depth","depth"],
  ["KRU14248","P00284","cunning","cunning"],
  ["KRU14571","P00806","doing","doing"],
  ["KRU14726","P01114","to oppress","to oppress"],
  ["KRU14745","P01143","to trace","to trace"],
  ["KRU14882","P01404","scales","scales"],
  ["KRU14903","P01445","strap","strap"],
  ["KRU14945","P01515","bar","bar","iron-bar-sense","iron-bar-sense"],
  ["KRU14945","P01515","ball","ball","iron-bar-sense","iron-bar-sense"],
  ["KRU14945","P01515","lantern","lantern"],
  ["KRU14990","Q00047","defective","defective"],
  ["KRU15629","Q00103","blow","blow"],
  ["KRU15257","Q00523","pure","pure"],
  ["KRU15471","Q00887","solution","solution"],
  ["KRU15471","Q00887","cud","cud"],
  ["KRU15473","Q00892","persuasion","persuasion"],
  ["KRU15688","Q01244","dross","dross"],
  ["KRU15689","Q01247","chips","chips"],
  ["KRU15722","Q01312","part","part"],
  ["KRU15722","Q01312","collection","collection"],
  ["KRU15815","Q01488","a strap","strap"],
  ["KRU15815","Q01488","bundle","bundle"],
  ["KRU16003","Q01821","uncovering","uncovering"],
  ["KRU16011","Q01839","parting","parting"],
  ["KRU16085","Q01979","kernel","kernel"],
  ["KRU16131","Q02054","flat","flat","flat-level-sense","flat-level-sense"],
  ["KRU16131","Q02054","level","level","flat-level-sense","flat-level-sense"],
  ["KRU16369","R00283","to clarify","to clarify"],
  ["KRU16305","R00171","to call","to call","call-name-sense","call-name-sense"],
  ["KRU16305","R00171","name","to name","call-name-sense","call-name-sense"],
  // Phase 5: additional source-verified numbered senses.
  // Same-sense alternatives are grouped explicitly; distinct numbered senses remain distinct.
  ["KRU18108","T00542","reptile","reptile"],
  ["KRU18108","T00542","emotion","emotion"],
  ["KRU18133","T00586","plenty","plenty"],
  ["KRU18160","T00620","distance","distance"],
  ["KRU18330","T00977","strap","strap"],
  ["KRU18867","U00105","staff","staff"],
  ["KRU18508","U00138","resting","resting"],
  ["KRU18552","U00222","to reel","to reel"],
  ["KRU18552","U00222","to err","to err"],
  ["KRU18561","U00234","flow","to flow"],
  ["KRU18661","U00386","branch","branch"],
  ["KRU18684","U00440","compromise","compromise"],
  ["KRU18725","U00511","beauty","beauty"],
  ["KRU18902","U00844","refuge","refuge"],
  ["KRU18999","U01019","slanting","slanting"],
  ["KRU19107","U01250","rivulet","rivulet"],
  ["KRU19209","U01442","report","report"],
  ["KRU19219","U01454","detach","to detach"],
  ["KRU19259","U01553","ban","ban"],
  ["KRU19318","U01667","idiot","idiot"],
  ["KRU19353","U01735","to crush","to crush"],
  ["KRU19560","V00047","fracture","fracture"],
  ["KRU19560","V00047","misfortune","misfortune"],
  ["KRU19572","V00072","fracture","fracture"],
  ["KRU19577","V00076","refutation","refutation"],
  ["KRU19660","V00246","addition","addition"],
  ["KRU19766","V00428","twin-sister","twin-sister"],
  ["KRU19781","V00456","wonder","wonder","wonder-sign-sense","wonder-sign-sense"],
  ["KRU19781","V00456","sign","sign","wonder-sign-sense","wonder-sign-sense"],
  ["KRU19869","V00589","hanging","hanging"],
  ["KRU19909","V00669","integrity","integrity"],
  ["KRU19910","V00671","tray","tray"],
  // Phase 6: remaining clear numbered-sense matches confirmed in both original entries.
  // Existing meanings on multi-sense headwords remain separate.
  ["KRU18183","T00658","crushed matter","crushed matter"],
  ["KRU18504","U00132","spontaneous growth","spontaneous growth"],
  ["KRU19107","U01250","deposit after inundation","deposit after inundation"],
  ["KRU19085","U01290","to draw out","to draw out"],
  ["KRU19201","U01430","long and thin","long and thin"],
  ["KRU19319","U01669","a dull-minded woman","a dull-minded woman"],
  ["KRU19329","U01686","market price","market price"],
  ["KRU19913","V00679","completeness","completeness"],
  ["KRU19913","V00679","frankness","frankness"],
  ["KRU19954","V00743","to repeat","to repeat"],
  ["KRU19961","V00753","stench","stench"],
  ["KRU19968","V00765","ferment","to ferment"],
  ["KRU20002","V00821","seizing","seizing"],
  ["KRU20032","V00882","firm","firm"],
  ["KRU20121","V01031","gate","gate"],
  ["KRU20159","V01097","use","use"],
  ["KRU20172","V01117","reply","reply"],
  // Phase 7: remaining clear matches confirmed against the original source citations.
  // Each phrase is tied to the exact numbered sense; separate meanings remain separate.
  ["KRU02435","B00359","health","health"],
  ["KRU05687","E00203","thanksgiving","thanksgiving"],
  ["KRU05155","D00620","state-tax","state-tax"],
  ["KRU06879","H00545","return","return"],
  ["KRU06892","H00561","to surround","to surround"],
  ["KRU07145","H00990","rust","rust"],
  ["KRU07173","H01029","sweet","to be sweet"],
  ["KRU07399","H01409","scab","scab"],
  ["KRU07567","H01712","breaking in","breaking in"],
  ["KRU07618","H01820","dark","dark"],
  ["KRU07817","I00185","load","load"],
  ["KRU08239","I00439","confusion","confusion"],
  ["KRU19913","V00679","completeness","completeness"],
  ["KRU19913","V00679","frankness","frankness"],
  ["KRU19954","V00743","to repeat","to repeat"],
  ["KRU19961","V00753","stench","stench"],
  ["KRU19968","V00765","ferment","to ferment"],
  ["KRU20002","V00821","seizing","seizing"],
  ["KRU20032","V00882","firm","firm"],
  ["KRU20121","V01031","gate","gate"],
  ["KRU20159","V01097","use","use"],
  ["KRU20172","V01117","reply","reply"],
  // Phase 8: individual glosses verified against shared source passages.
  ["KRU17670","S01927","leader in prayer","leader in prayer"],
  ["KRU18526","U00181","market price","market price"],
  ["KRU18897","U00838","nether world","nether world"],
  ["KRU19045","U01124","sexual connection","sexual connection"],
  ["KRU19057","U01145","lying (down)","lying down"],
  ["KRU19248","U01520","traditional law","traditional law"],
  ["KRU20121","V01031","market price","market price"],
];
 const alternativePairsByRef=new Map();
 for(const [kr,jr,kg,jg,kMeaning=kg,jMeaning=jg] of reviewedSourceAlternativePairRecords){
  const key=[kr,jr].sort().join('|')+'::'+[clean(kg),clean(jg)].sort().join(' | ');
  for(const [ref,own,targetGroup] of [[kr,kg,jMeaning],[jr,jg,kMeaning]]){
   if(!alternativePairsByRef.has(ref))alternativePairsByRef.set(ref,[ ]);
   alternativePairsByRef.get(ref).push({key,own,targetGroup});
  }
 }
 const reviewedSourceAlternativePairs=new Set(reviewedSourceAlternativePairRecords.map(([kr,jr,kg,jg])=>
  [kr,jr].sort().join('|')+'::'+[clean(kg),clean(jg)].sort().join(' | ')
 ));
 // A narrowly scoped whole-gloss link may bind multiple displayed phrases
 // only when the original entries define one shared source sense.
 const reviewedWholeGlossPairRecords=[
  ["KRU03695","C00255","to bulge, to hang over","to swell, bulge; to hang over"],
  // The extractor emits this numbered judgment sense as one complete phrase;
  // preserve the three coordinated Jastrow readings as one source gloss.
  ["KRU19860","V00586","to hold in suspense, to leave in doubt","to hold in suspense, leave undecided, leave in doubt; to be suspended"]
 ];
 const reviewedWholeGlossPairsByRef=new Map();
 for(const [kr,jr,kg,jg] of reviewedWholeGlossPairRecords){
  const key=[kr,jr].sort().join('|')+'::'+[clean(kg),clean(jg)].sort().join(' | ');
  for(const [ref,own] of [[kr,kg],[jr,jg]]){
   if(!reviewedWholeGlossPairsByRef.has(ref))reviewedWholeGlossPairsByRef.set(ref,[]);
   reviewedWholeGlossPairsByRef.get(ref).push({key,own});
  }
 }
 const senseSegments=text=>{
  const out=[];let current='',depth=0;
  for(const ch of String(text||'')){
   if(ch==='(')depth++;else if(ch===')')depth=Math.max(0,depth-1);
   if(ch===';'&&depth===0){if(clean(current))out.push(current.trim());current='';}
   else current+=ch;
  }
  if(clean(current))out.push(current.trim());
  return out;
 };
 function meaningBuckets(ref,meaning,dynamicPairsByRef){
  const wholeGlossMatches=(reviewedWholeGlossPairsByRef.get(ref)||[]).filter(mapping=>clean(meaning.text)===clean(mapping.own));
  if(wholeGlossMatches.length)return [{text:meaning.text,bucketKeys:wholeGlossMatches.map(mapping=>mapping.key),bucketId:'reviewed-whole-gloss:'+ref+':'+clean(meaning.label)}];
  const segments=senseSegments(meaning.text),reviewedMappings=alternativePairsByRef.get(ref)||[],dynamicMappings=dynamicPairsByRef?.get(ref)||[],mappings=[...reviewedMappings,...dynamicMappings],buckets=[];
  // An explicitly reviewed complete source phrase may itself contain a semicolon.
  // Honor that source-scoped decision before treating semicolons as sense boundaries.
  const fullMeaningMatches=reviewedMappings.filter(mapping=>mapping.exact?clean(meaning.text)===clean(mapping.own):alternativeKey(meaning.text)===alternativeKey(mapping.own));
  if(fullMeaningMatches.length){
   return [{text:meaning.text,bucketKeys:[...new Set(fullMeaningMatches.map(mapping=>mapping.key))],bucketId:'reviewed-whole-meaning:'+ref+':'+clean(meaning.label)}];
  }
  for(let index=0;index<segments.length;index++){
   const segment=segments[index],alternatives=glossAlternatives(segment);
   const fullSegmentMatches=reviewedMappings.filter(mapping=>mapping.exact?clean(segment)===clean(mapping.own):alternativeKey(segment)===alternativeKey(mapping.own));
   if(fullSegmentMatches.length){
    const bucketKeys=[...new Set(fullSegmentMatches.map(mapping=>mapping.key))];
    buckets.push({text:segment,bucketKeys,bucketId:'reviewed-whole-segment:'+ref+':'+clean(meaning.label)+':'+index});
    continue;
   }
   const hasReviewedMatch=alternatives.some(value=>reviewedMappings.some(mapping=>mapping.exact?clean(value)===clean(mapping.own):alternativeKey(value)===alternativeKey(mapping.own)));
   if(!hasReviewedMatch){
    const bucketKeys=[...new Set(dynamicMappings.filter(mapping=>alternatives.some(value=>mapping.exact?clean(value)===clean(mapping.own):alternativeKey(value)===alternativeKey(mapping.own))).map(mapping=>mapping.key))];
    buckets.push({text:segment,bucketKeys,bucketId:bucketKeys.length?'dynamic-alternative-segment':'unmatched-segment:'+ref+':'+clean(meaning.label)+':'+index});
    continue;
   }
   const classified=alternatives.map((value,alternativeIndex)=>{
    const matches=mapping=>mapping.exact?clean(value)===clean(mapping.own):alternativeKey(value)===alternativeKey(mapping.own);
    const reviewedMatches=reviewedMappings.filter(matches),dynamicMatches=dynamicMappings.filter(matches),allMatches=[...reviewedMatches,...dynamicMatches];
    const bucketKeys=[...new Set(allMatches.map(mapping=>mapping.key))];
    const groupKey=reviewedMatches.length?[...new Set(reviewedMatches.map(mapping=>mapping.targetGroup||mapping.key))].sort().join('||'):[...new Set(dynamicMatches.map(mapping=>mapping.key))].sort().join('||');
    return {text:contextualAlternative(value,segment),bucketKeys,groupKey,alternativeIndex};
   });
   // Alternatives that point to the same reviewed source pair stay together;
   // alternatives pointing to different numbered senses get separate buckets.
   const matchedGroups=new Map();
   for(const item of classified.filter(item=>item.bucketKeys.length)){
    const key=item.groupKey;
    if(!matchedGroups.has(key))matchedGroups.set(key,{keys:[],texts:[],indices:[]});
    const group=matchedGroups.get(key);group.keys.push(...item.bucketKeys);group.texts.push(item.text);group.indices.push(item.alternativeIndex);
   }
   const unmatched=classified.filter(item=>!item.bucketKeys.length);
   if(unmatched.length&&matchedGroups.size===1){
    const group=[...matchedGroups.values()][0];
    for(const item of unmatched){group.texts.push(item.text);group.indices.push(item.alternativeIndex);}
   }
   for(const [key,group] of matchedGroups){
    const text=group.texts.map((value,i)=>({value,index:group.indices[i]})).sort((a,b)=>a.index-b.index).map(item=>item.value).join(', ');
    buckets.push({text,bucketKeys:[...new Set(group.keys)],bucketId:'reviewed-alternative-segment:'+ref+':'+clean(meaning.label)+':'+index+':'+key});
   }
   if(unmatched.length&&matchedGroups.size!==1){
    buckets.push({text:unmatched.map(item=>item.text).join(', '),bucketKeys:[],bucketId:'unmatched-alternatives:'+ref+':'+clean(meaning.label)+':'+index});
   }
  }
  return buckets.length?buckets:[{text:meaning.text,bucketKeys:[],bucketId:null}];
 }
 function reviewedEquivalent(source,item){
  if(!compatibleEntries(source.entry,item.entry))return false;
  const otherMeaning=item.sourceMeaning||item.meaning;
  const ids=[source.entry.r,item.entry.r].sort().join('|');
  const glosses=[clean(source.meaning.text),clean(otherMeaning.text)].sort().join(' | ');
  return reviewedSourceGlossPairs.has(ids+'::'+glosses);
 }
 function compatibleForm(a,b){
  // A missing source label is unknown, not evidence of a different grammatical sense.
  // Compare grammatical stem classes rather than the full inflected labels:
  // Jastrow "Hif. הִטְעִים" and Krupnik "הִטְעִים הפ׳" are both Hifil.
  const first=grammaticalStem(a),second=grammaticalStem(b);
  return !first||!second||first===second;
 }
 function sameMeaning(group,item,word,ambiguousJastrowForm=false,blockedExactPairs=new Set()){
  const itemForm=stem(item.meaning.label);
  if(!compatibleForm(group.form,itemForm))return false;
  // An explicitly reviewed source-pair mapping is authoritative for these exact
  // dictionary records and glosses, even when transliteration variants of the
  // headwords are not otherwise considered compatible.
  if(group.bucketKeys?.some(key=>item.bucketKeys?.includes(key)))return true;
  if(!group.sources.every(s=>compatibleEntries(s.entry,item.entry,word)))return false;
  const crossSource=group.sources.some(source=>source.entry.source!==item.entry.source);
  const sourceReviewed=group.sources.some(source=>reviewedEquivalent(source,item)||reviewedGlossEquivalent(source,item));
  const krupnikMeanings=group.sources.filter(source=>source.entry.source==='krupnik').map(source=>source.meaning);
  const jastrowMeanings=group.sources.filter(source=>source.entry.source!=='krupnik').map(source=>source.meaning);
  if(item.entry.source==='krupnik')krupnikMeanings.push(item.sourceMeaning||item.meaning);
  else jastrowMeanings.push(item.sourceMeaning||item.meaning);
  if(crossSource&&!sourceReviewed&&group.sources.some(source=>hasBlockedExactPair(source,item,blockedExactPairs)))return false;
  if(crossSource&&!sourceReviewed&&krupnikMeanings.some(km=>jastrowMeanings.some(jm=>
   needsKrupnikFormReview(jm.label,km.label,km.sourceLabelResolved,km.sourceForm))))return false;
  if(ambiguousJastrowForm&&crossSource&&!sourceReviewed)return false;
  return canonicalGlossKey(group.text)===canonicalGlossKey(item.meaning.text)||
   synonymKey(group.text)===synonymKey(item.meaning.text)||
   sharesReviewedSynonym(group.text,item.meaning.text)||sourceReviewed;
 }
 function exactAlternativeMappings(records,word){
  const pairs=new Map(),blockedPairs=new Set();
  const prepared=(records||[]).filter(record=>record.entry&&Array.isArray(record.meanings)).map(record=>{
   const lookupWord=record.lookupWord||word;
   return {...record,spelling:S.displayHeadword(record.entry,lookupWord)};
  });
  for(let i=0;i<prepared.length;i++)for(let j=i+1;j<prepared.length;j++){
   const first=prepared[i],second=prepared[j];
   const firstIsK=first.entry.source==='krupnik',secondIsK=second.entry.source==='krupnik';
   if(firstIsK===secondIsK)continue;
   const k=firstIsK?first:second,jastrow=firstIsK?second:first;
   // If multiple Jastrow records have compatible display forms, an automatic
   // exact alternative match cannot decide which source entry is intended.
   // Only an explicitly reviewed source-scoped mapping may bridge that form.
   const stripHomonym=value=>String(value||'').replace(/\s+(?:\d+|[IVXLCDM]+)$/i,'');
   const lookupBase=S.normalize(stripHomonym(word));
   const hasLookupForm=entry=>[entry.h,...(entry.alt||[])].filter(Boolean).some(form=>S.normalize(stripHomonym(form))===lookupBase);
   if(prepared.some(record=>record.entry.source!=='krupnik'&&record.entry.r!==jastrow.entry.r&&hasLookupForm(record.entry)))continue;
   if(!compatibleEntries(k.entry,jastrow.entry,word))continue;
   for(const jm of jastrow.meanings)for(const km of k.meanings){
    if(!compatibleForm(stem(jm.label),stem(km.label))||needsKrupnikFormReview(jm.label,km.label,km.sourceLabelResolved,km.sourceForm))continue;
    const jSegments=senseSegments(jm.text),kSegments=senseSegments(km.text);
    for(let ji=0;ji<jSegments.length;ji++)for(let ki=0;ki<kSegments.length;ki++){
     const jSegment=jSegments[ji],kSegment=kSegments[ki];
     const jSourceSense=Number.isInteger(jm.senseIndex)?'sense:'+jm.senseIndex:'gloss:'+clean(jm.text);
     const jSegmentId=[jastrow.entry.r,jSourceSense,stem(jm.label),clean(jm.section),ji].join('::');
     const kSegmentId=[k.entry.r,clean(km.text),stem(km.label),ki,clean(kSegment)].join('::');
     for(const ja of glossAlternatives(jSegment))for(const ka of glossAlternatives(kSegment)){
      const jMatch=alternativeMatchKey(ja,jSegment),kMatch=alternativeMatchKey(ka,kSegment);
      if(!jMatch.key||jMatch.key!==kMatch.key||jMatch.voice!==kMatch.voice)continue;
      const jAlt=clean(ja),kAlt=clean(ka);
      const key=[jastrow.entry.r,k.entry.r].sort().join('|')+'::'+[jAlt,kAlt].sort().join(' | ');
      if(!pairs.has(key))pairs.set(key,{key,jastrow:new Map(),krupnik:new Map(),matches:[]});
      const pair=pairs.get(key);
      pair.jastrow.set(jSegmentId,{id:jSegmentId,label:stem(jm.label)});
      pair.krupnik.set(kSegmentId,{id:kSegmentId,label:stem(km.label)});
      pair.matches.push({jSegmentId,kSegmentId,jRef:jastrow.entry.r,kRef:k.entry.r,jAlt:ja,kAlt:ka});
     }
    }
   }
  }
  const jTargets=new Map(),kTargets=new Map();
  for(const pair of pairs.values())for(const match of pair.matches){
   if(!jTargets.has(match.jSegmentId))jTargets.set(match.jSegmentId,new Set());
   if(!kTargets.has(match.kSegmentId))kTargets.set(match.kSegmentId,new Set());
   jTargets.get(match.jSegmentId).add(match.kSegmentId);
   kTargets.get(match.kSegmentId).add(match.jSegmentId);
  }
  const byRef=new Map();
  for(const pair of pairs.values()){
   // English Jastrow and Hebrew Krupnik labels can name the same stem differently
   // (for example, "Hif." and "הפ׳"). Compare normalized grammatical classes.
   const labels=[...pair.jastrow.values(),...pair.krupnik.values()].map(item=>grammaticalStem(stem(item.label))).filter(Boolean);
   const ambiguous=pair.jastrow.size!==1||pair.krupnik.size!==1||new Set(labels).size>1||
    pair.matches.some(match=>jTargets.get(match.jSegmentId)?.size>1||kTargets.get(match.kSegmentId)?.size>1);
   if(ambiguous){blockedPairs.add(pair.key);continue;}
   for(const match of pair.matches)for(const [ref,own] of [[match.jRef,match.jAlt],[match.kRef,match.kAlt]]){
    if(!byRef.has(ref))byRef.set(ref,[]);
    byRef.get(ref).push({key:pair.key,own,exact:true});
   }
  }
  return {byRef,blockedPairs};
 }
 function hasBlockedExactPair(source,item,blockedPairs){
  if(source.entry.source===item.entry.source)return false;
  const sourceMeaning=source.meaning,itemMeaning=item.sourceMeaning||item.meaning;
  const k=source.entry.source==='krupnik'?{...source,meaning:sourceMeaning}:{...item,meaning:itemMeaning};
  const j=source.entry.source==='krupnik'?{...item,meaning:itemMeaning}:{...source,meaning:sourceMeaning};
  if(k.entry.source!=='krupnik'||j.entry.source==='krupnik')return false;
  for(const ja of glossAlternatives(j.meaning.text))for(const ka of glossAlternatives(k.meaning.text)){
   const jm=alternativeMatchKey(ja,j.meaning.text),km=alternativeMatchKey(ka,k.meaning.text);
   if(!jm.key||jm.key!==km.key||jm.voice!==km.voice)continue;
   const key=[j.entry.r,k.entry.r].sort().join('|')+'::'+[clean(ja),clean(ka)].sort().join(' | ');
   if(blockedPairs.has(key))return true;
  }
  return false;
 }
 function merge(records,word){
  records=(records||[]).map(record=>record.entry?.source==='krupnik'?{...record,meanings:krupnikMeanings({...record.entry,glosses:record.meanings})}:record);
  const groups=[],mappingResult=exactAlternativeMappings(records,word),dynamicPairsByRef=mappingResult.byRef,blockedExactPairs=mappingResult.blockedPairs;
  const stripHomonym=value=>String(value||'').replace(/\s+(?:\d+|[IVXLCDM]+)$/i,'');
  const lookupBase=S.normalize(stripHomonym(word));
  const matchingJastrowRefs=new Set(records.filter(record=>record.entry?.source!=='krupnik'&&[record.entry.h,...(record.entry.alt||[])].filter(Boolean).some(form=>S.normalize(stripHomonym(form))===lookupBase)).map(record=>record.entry.r));
  const ambiguousJastrowForm=matchingJastrowRefs.size>1;
  for(const {id,entry,meanings,lookupWord} of records)for(const meaning of meanings){
   if(!meaning.text?.trim())continue;
   const matchingWord=lookupWord||word,spelling=S.displayHeadword(entry,matchingWord),sourceItem={id,entry,meaning,spelling};
   for(const bucket of meaningBuckets(entry.r,meaning,dynamicPairsByRef)){
    const item={...sourceItem,sourceMeaning:meaning,meaning:{...meaning,text:bucket.text},bucketKeys:bucket.bucketKeys||[]};
    const matchingGroups=groups.filter(g=>sameMeaning(g,item,word,ambiguousJastrowForm,blockedExactPairs));
    let group=matchingGroups[0];
    if(!group){group={text:bucket.text,form:stem(meaning.label),spelling,sources:[],displayAlternatives:[],bucketKeys:bucket.bucketKeys||[],rank:S.vowelRank(entry,matchingWord)};groups.push(group);}
    else if((item.bucketKeys||[]).length>1&&matchingGroups.length>1){
     // A single reviewed source sense may list multiple alternatives that map
     // one-to-one to separate records in the other dictionary. Join those
     // groups only when each is reached by a different reviewed key and all
     // explicit grammatical labels/headword forms remain compatible.
     const bridged=matchingGroups.filter(g=>g.bucketKeys?.some(key=>item.bucketKeys.includes(key)));
     const matchingKeys=bridged.map(g=>g.bucketKeys.find(key=>item.bucketKeys.includes(key)));
     const keyCounts=new Map();for(const key of matchingKeys)keyCounts.set(key,(keyCounts.get(key)||0)+1);
     const labels=new Set(bridged.map(g=>g.form).filter(Boolean));
     const sourceFormsCompatible=bridged.every((g,i)=>bridged.slice(0,i).every(other=>
      other.sources.every(a=>g.sources.every(b=>compatibleEntries(a.entry,b.entry,S.hasVowels(a.spelling)?a.spelling:(S.hasVowels(b.spelling)?b.spelling:word))))));
     if(bridged.length>1&&new Set(matchingKeys).size===bridged.length&&[...keyCounts.values()].every(count=>count===1)&&labels.size<=1&&sourceFormsCompatible){
      for(const extra of bridged.slice(1)){
       for(const source of extra.sources)if(!group.sources.some(s=>s.id===source.id&&s.meaning.text===source.meaning.text&&stem(s.meaning.label)===stem(source.meaning.label)))group.sources.push(source);
       for(const alternative of extra.displayAlternatives){
        const key=alternativeKey(alternative);
        if(!group.displayAlternatives.some(value=>alternativeKey(value)===key))group.displayAlternatives.push(alternative);
       }
       for(const key of extra.bucketKeys||[])if(!group.bucketKeys.includes(key))group.bucketKeys.push(key);
       if(extra.rank<group.rank){group.rank=extra.rank;group.spelling=extra.spelling;}
       if(!group.form)group.form=extra.form;
       groups.splice(groups.indexOf(extra),1);
      }
      group.text=group.displayAlternatives.join(', ');
     }
    }
    if(!group.form)group.form=stem(meaning.label);
    const rank=S.vowelRank(entry,matchingWord);if(rank<group.rank)group.spelling=spelling;group.rank=Math.min(group.rank,rank);
    if(!group.sources.some(s=>s.id===id&&s.meaning.text===meaning.text&&stem(s.meaning.label)===stem(meaning.label)))group.sources.push(sourceItem);
    for(const alternative of glossAlternatives(displayGloss(entry.r||id,bucket.text))){
     const scoped=group.bucketKeys.length>0;
     const key=scoped?alternativeKey(alternative):clean(alternative).replace(/^(?:a|an|the)\s+/,'');
     const index=group.displayAlternatives.findIndex(value=>(scoped?alternativeKey(value):clean(value).replace(/^(?:a|an|the)\s+/,''))===key);
     if(index<0)group.displayAlternatives.push(alternative);
     else if(scoped&&/^to\s+/.test(alternative)&&!/^to\s+/.test(group.displayAlternatives[index]))group.displayAlternatives[index]=alternative;
    }
    for(const key of bucket.bucketKeys||[])if(!group.bucketKeys.includes(key))group.bucketKeys.push(key);
    group.text=group.displayAlternatives.join(', ');
   }
  }
  if(S.hasVowels(word))groups.sort((a,b)=>a.rank-b.rank);
  return groups;
 }
 let nextId=0;
 function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
 function sourceBlock(source,index){
  const section=element('section',undefined,'meaning-source');section.id='meaning-source-'+(++nextId);
  const name=source.entry.source==='krupnik'?'Krupnik & Silbermann':'Jastrow';
  section.append(element('h4','['+(index+1)+'] '+name),element('p',source.entry.h,'source-headword'));
  if(source.meaning.label)section.append(element('p',source.meaning.label,'entry-meta'));
  section.append(element('blockquote',source.meaning.text,'source-gloss'));
  const body=element('div',undefined,'definition');body.dir=source.entry.source==='krupnik'?'auto':'ltr';body.innerHTML=source.entry.html;
  if(source.entry.source==='krupnik')body.style.whiteSpace='pre-line';
  const citedWordExamples=source.entry.source==='krupnik'?null:root.JastrowReadingView?.renderPassages?.(body,source.lookupWord||source.spelling);
  section.append(body);if(citedWordExamples)section.append(citedWordExamples);return section;
 }
 function card(group,number,notes,meaningIndex){
  const li=element('li',undefined,'meaning-card');li.dataset.vowelRank=group.rank;li.dataset.meaningIndex=String(meaningIndex);
  const badge=element('span',String(number),'meaning-number');badge.setAttribute('aria-hidden','true');
  const content=element('div',undefined,'meaning-content'),spelling=element('div',group.spelling,'meaning-spelling');spelling.dir='rtl';
  content.append(spelling);
  if(group.form)content.append(element('div',group.form,'meaning-form'));
  content.append(element('p',group.text,'meaning-text'));
  const refs=element('span',undefined,'meaning-references');refs.setAttribute('aria-label','Source references');
  const details=element('details',undefined,'scholarly-entry');
  const sourceCount=new Set(group.sources.map(s=>s.id)).size;
  details.append(element('summary','More detail'+(sourceCount>1?' · '+sourceCount+' sources':'')));
  group.sources.forEach((source,i)=>{
   const section=sourceBlock(source,i),ref=element('a','['+(i+1)+']');ref.href='#'+section.id;ref.setAttribute('aria-label','Open source '+(i+1));
   ref.onclick=e=>{e.preventDefault();details.open=true;section.scrollIntoView({block:'nearest'});};
   refs.append(ref);if(notes?.[source.id])section.append(element('p',notes[source.id],'entry-meta'));details.append(section);
  });
  content.append(refs,details);li.append(badge,content);return li;
 }
 function render(records,word,notes={}){
  const groups=merge(records,word),section=element('section',undefined,'quick-meanings unified-meanings');
  const list=element('ol'),otherList=element('ol');let number=0;
  const hasExact=S.hasVowels(word)&&groups.some(g=>g.rank===0);
  groups.forEach((group,index)=>{const item=card(group,++number,notes,index);(hasExact&&group.rank>0?otherList:list).append(item);});
  section.append(list);
  if(otherList.children.length){const alternatives=element('details',undefined,'other-readings');alternatives.append(element('summary','Other possible vowel readings'),otherList);section.append(alternatives);}
  const withoutMeanings=records.filter(r=>!r.meanings.length);
  if(withoutMeanings.length){const details=element('details',undefined,'scholarly-entry original-only');details.append(element('summary','Additional dictionary references'));withoutMeanings.forEach((r,i)=>details.append(sourceBlock({...r,meaning:{text:'',label:''}},i)));section.append(details);}
  return section;
 }
 const api={merge,render,compatible,synonymKey,sharesReviewedSynonym,canonicalGlossKey,alternativeMatchKey,krupnikMeanings,sameGrammaticalForm,compatibleGrammaticalForms,needsKrupnikFormReview,reviewedGlossPairs,reviewedSourceGlossPairs,reviewedSourceAlternativePairs,reviewedWholeGlossPairCount:reviewedWholeGlossPairRecords.length,rejectedSourceGlossPairs,deferredSourceGlossPairs,reviewedSourceGlossPairCount:reviewedSourceGlossPairs.size};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.DictionaryMeanings=api;
})(typeof window!=='undefined'?window:globalThis);
