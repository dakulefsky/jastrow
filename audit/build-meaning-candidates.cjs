// Generate a human-review queue for cross-dictionary synonym candidates.
// Discovery only: this script NEVER merges meanings or edits reviewed mappings.
// Jastrow phrases are taken from the same extractor used by the reading UI.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const path=require('node:path');
const vm=require('node:vm');
const {chromium,executablePath}=require('../browser_support.cjs');
const S=require('../plugin/search.js');
const U=require('../plugin/unified-view.js');
const dataDir=path.join(__dirname,'../plugin/data');
const files=fs.readdirSync(dataDir).filter(n=>/^(?:chunk-\d+|krupnik-\d+)\.js$/.test(n)).sort();
const context={window:{JASTROW_CHUNKS:{}}};
vm.createContext(context);
for(const file of files)vm.runInContext(fs.readFileSync(path.join(dataDir,file),'utf8'),context);
const entries=Object.values(context.window.JASTROW_CHUNKS).flatMap(chunk=>Object.values(chunk)).filter(e=>e.r);
const jastrow=entries.filter(e=>e.source!=='krupnik'&&e.html);
const krupnik=entries.filter(e=>e.source==='krupnik'&&Array.isArray(e.glosses));
const clean=value=>String(value).normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/[‐‑–—]/g,'-').replace(/[.\s]+$/,'').trim().replace(/\s+/g,' ');
const stop=new Set(('a an the to of for in on with from by as and or is be are was were being been it its this that these those one some any all which could not have their them they he she his her we you your our who what where when why how into unto over under without before after during through around between while than then also only very more most less such same other another each every'.split(' ')));
const tokens=value=>[...new Set(clean(value).replace(/[^a-z0-9' -]/g,' ').split(/\s+/).filter(t=>t.length>=3&&!stop.has(t)))];
// Used only for confidence gating: retain meaningful two-letter particles such as "up".
const contentTokens=value=>[...new Set(clean(value).replace(/[^a-z0-9' -]/g,' ').split(/\s+/).filter(t=>t.length>=2&&!stop.has(t)))];
const sourceSenseNumber=value=>{const match=String(value||'').match(/^\s*[—–-]?\s*(\d+)\s*[).]?/);return match?Number(match[1]):null;};
const sameNumberedSourceSense=candidate=>{const j=sourceSenseNumber(candidate.jastrow?.section),k=sourceSenseNumber(candidate.krupnik?.label);return j!==null&&k!==null&&j===k;};
const alternatives=value=>{
 const out=[];let current='',depth=0;
 for(const ch of String(value||'')){
  if(ch==='(')depth++;else if(ch===')')depth=Math.max(0,depth-1);
  if((ch===','||ch===';')&&depth===0){if(clean(current))out.push(current.trim());current='';}
  else current+=ch;
 }
 if(clean(current))out.push(current.trim());
 return out;
};
const partEvidence=(a,b)=>{
 const left=tokens(a),right=tokens(b),shared=left.filter(t=>right.includes(t));
 if(!left.length||!right.length||!shared.length)return null;
 return {jastrow:a,krupnik:b,sharedTerms:shared,
  overlap:Number((shared.length/Math.min(left.length,right.length)).toFixed(3)),
  jaccard:Number((shared.length/new Set([...left,...right]).size).toFixed(3))};
};
const stem=label=>clean(String(label||'').replace(/^[—\s]*\d+[).]?\s*/,'').replace(/\s+\d+[).]?\s*$/,''));
const homonymNumber=value=>{
 const text=String(value||'').trim(),sup=text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/);
 if(sup)return Number([...sup[0]].map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)).join(''));
 const roman=text.match(/(?:^|\s)(I{1,3}|IV|V|VI|VII|VIII|IX|X)$/i);
 if(roman)return ({I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10})[roman[1].toUpperCase()]||null;
 const arabic=text.match(/(?:^|\s)(\d+)$/);
 return arabic?Number(arabic[1]):null;
};
const sameHomonym=(a,b)=>{const x=homonymNumber(a),y=homonymNumber(b);return x===null||y===null||x===y;};

// Recognize explicit Bavli folios in both editions. Unrecognized reference
// formats provide no ranking signal. A folio may contain unrelated passages.
const tractates=[
 ['Bava Metzia','B. Mets.','ב״מ'],['Bava Kamma','B. Kam.','ב״ק'],
 ['Bava Batra','B. Bath.','ב״ב'],['Berakhot','Ber.','בר׳'],
 ['Sotah','Sot.','סוטה'],['Yevamot','Yeb.','יב׳'],
 ['Moed Katan','M. Kat.','מו״ק'],['Sanhedrin','Snh.','סנה׳'],
 ['Kiddushin','Kidd.','קד׳'],['Ketubot','Keth.','כת׳'],
 ['Shabbat','Sabb.','שבת'],['Chullin','Ḥull.','חול׳']
];
const escapeRegex=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const folioLetters='אבגדהוזחטיכלמנסעפצקרשת';
const folioValues=[1,2,3,4,5,6,7,8,9,10,20,30,40,50,60,70,80,90,100,200,300,400];
function sharedFolios(jastrowCitations,krupnikContext){
 const matches=[];
 const hebrew=krupnikContext.replace(/[״“”]/g,'"').replace(/[׳‘’]/g,"'");
 for(const [name,englishAlias,hebrewAlias] of tractates){
  const englishPattern=new RegExp('^'+escapeRegex(englishAlias)+'\\s+(\\d+)([ᵃᵇab])$','i');
  const alias=hebrewAlias.replace(/״/g,'"').replace(/׳/g,"'");
  const hebrewPattern=new RegExp('(?:^|[^א-ת])'+escapeRegex(alias)+
   '\\s+([א-ת"\']+)\\s+ע["\']([אב])(?=$|[^א-ת])','g');
  const right=[...hebrew.matchAll(hebrewPattern)].map(match=>({
   source:match[0].trim().replace(/^[^א-ת]+/,''),
   folio:[...match[1].replace(/["']/g,'')].reduce((sum,letter)=>sum+folioValues[folioLetters.indexOf(letter)],0),
   side:match[2]==='א'?'a':'b'
  }));
  for(const citation of jastrowCitations){
   const left=citation.match(englishPattern);
   if(!left)continue;
   const side=/[ᵃa]/i.test(left[2])?'a':'b';
   for(const match of right)if(match.folio===Number(left[1])&&match.side===side){
    matches.push({folio:name+' '+match.folio+side,jastrow:citation,krupnik:match.source});
   }
  }
 }
 return matches;
}
function krupnikEvidence(lines,gloss){
 // The import writes one source sense per line. Use citations only from an
 // unambiguous source line and only after the complete candidate gloss.
 const matching=lines.filter(line=>line.includes(gloss));
 if(matching.length!==1)return '';
 const line=matching[0],offset=line.indexOf(gloss)+gloss.length;
 if(line.indexOf(gloss,offset)!==-1)return '';
 return line.slice(offset).split(/(?:\s|^)\d+[).]?\s+(?=[א-ת])/u)[0];
}
assert.equal(sharedFolios(['Ber. 4ᵇ'],'  בר׳ ד׳ ע״ב: מקיש שכיבה לקימה')[0]?.folio,'Berakhot 4b');
assert.deepEqual(sharedFolios(['Y. Ber. 4ᵇ'],'  בר׳ ד׳ ע״ב: מקיש שכיבה לקימה'),[]);
assert.deepEqual(sharedFolios(['Ber. 4ᵃ'],'  בר׳ ד׳ ע״ב: מקיש שכיבה לקימה'),[]);
assert.equal(krupnikEvidence(['first 1) אחר second בר׳ ד׳ ע״ב'],'first').trim(),'');

const sharedForms=(a,b)=>{const left=[a.h,...(a.alt||[])],right=[b.h,...(b.alt||[])],forms=[];for(const x of left)for(const y of right)if(S.normalize(x)===S.normalize(y)&&sameHomonym(x,y)&&S.vowelRank({h:x},y)!==2)forms.push(S.normalize(x));return [...new Set(forms)];};
if(sharedForms({h:'בּוּר I'},{h:'בּוּר²'}).length)throw new Error('Candidate inventory must not pair explicitly different homonyms');
if(!sharedForms({h:'בּוּר I'},{h:'בּוּר'}).length)throw new Error('An unnumbered counterpart remains eligible for review');
const voice=value=>/^to\s+be\s+/i.test(clean(value))?'passive':'active';
const samePartOfSpeech=(a,b)=>/^to\s+/i.test(clean(a))===/^to\s+/i.test(clean(b));
const senseSegments=value=>{
 const out=[];let current='',depth=0;
 for(const ch of String(value||'')){
  if(ch==='(')depth++;else if(ch===')')depth=Math.max(0,depth-1);
  if(ch===';'&&depth===0){if(clean(current))out.push(current.trim());current='';}
  else current+=ch;
 }
 if(clean(current))out.push(current.trim());
 return out;
};
const segmentIds=(ref,text,label,section,senseIndex,alternative,side)=>{
 const segments=senseSegments(text),out=[],target=U.alternativeMatchKey(alternative,text);
 for(let i=0;i<segments.length;i++)if(alternatives(segments[i]).some(value=>{
  const match=U.alternativeMatchKey(value,text);
  return match.key===target.key&&match.voice===target.voice;
 })){
  // Jastrow's reader exposes the original .sense block index. Use that
  // structural identity so separate italic phrase fragments from one source
  // sense stay together, while genuinely separate .sense blocks stay apart.
  // Krupnik records retain their own numbered label and source gloss identity.
  out.push(side==='j'?[ref,'sense:'+senseIndex,stem(label),clean(section),i].join('::'):[ref,clean(label),clean(text),i].join('::'));
 }
 return out;
};
const reviewedAlternativeGlossesByPair=new Map();
for(const encoded of U.reviewedSourceAlternativePairs||[]){
 const [ids,glossText]=encoded.split('::'),values=glossText.split(' | ').map(clean);
 if(values.length!==2)continue;
 if(!reviewedAlternativeGlossesByPair.has(ids))reviewedAlternativeGlossesByPair.set(ids,new Set());
 for(const value of values)reviewedAlternativeGlossesByPair.get(ids).add(value);
}
// If both alternatives already have an approved, source-scoped partner for
// this exact pair of records, do not re-queue the off-diagonal cross-pair.
// Otherwise a reviewed one-to-one mapping can create false semantic candidates
// simply because its two glosses share a word (e.g. "circumcision" /
// "feast of circumcision"). A genuine one-to-many mapping remains explicit in
// the reviewed pair set and is therefore preserved.
const filterUnreviewedAlternativeMatches=(ids,matches)=>{
 const mapped=reviewedAlternativeGlossesByPair.get(ids);
 return matches.filter(match=>{
  const j=clean(match.jastrow),k=clean(match.krupnik);
  const key=ids+'::'+[j,k].sort().join(' | ');
  if(U.reviewedSourceAlternativePairs?.has(key))return false;
  return !(mapped?.has(j)&&mapped?.has(k));
 });
};
const annotateExactPairRisks=list=>{
 const pairs=new Map(),candidateFlags=new Map();
 const exactMatches=candidate=>candidate.exactAlternativeMatches|| (candidate.exactAlternativeMatch?[candidate.bestAlternativeMatch]:[]);
 for(const candidate of list)for(const matched of exactMatches(candidate)){
  const key=[candidate.jastrow.ref,candidate.krupnik.ref].sort().join('|')+'::'+[clean(matched.jastrow),clean(matched.krupnik)].sort().join(' | ');
  if(!pairs.has(key))pairs.set(key,{jSegments:new Set(),kSegments:new Set(),jLabels:new Set(),kLabels:new Set(),matches:[]});
  const group=pairs.get(key);
  const jIds=segmentIds(candidate.jastrow.ref,candidate.jastrow.text,candidate.jastrow.label,candidate.jastrow.section,candidate.jastrow.senseIndex,matched.jastrow,'j');
  const kIds=segmentIds(candidate.krupnik.ref,candidate.krupnik.text,candidate.krupnik.label,'',null,matched.krupnik,'k');
  for(const id of jIds)group.jSegments.add(id);
  for(const id of kIds)group.kSegments.add(id);
  if(stem(candidate.jastrow.label))group.jLabels.add(stem(candidate.jastrow.label));
  if(stem(candidate.krupnik.label))group.kLabels.add(stem(candidate.krupnik.label));
  group.matches.push({candidate,jIds,kIds});
 }
 const jTargets=new Map(),kTargets=new Map();
 for(const group of pairs.values())for(const match of group.matches)for(const jId of match.jIds)for(const kId of match.kIds){
  if(!jTargets.has(jId))jTargets.set(jId,new Set());
  if(!kTargets.has(kId))kTargets.set(kId,new Set());
  jTargets.get(jId).add(kId);kTargets.get(kId).add(jId);
 }
 for(const group of pairs.values()){
  const flags=[];
  if(group.jSegments.size>1)flags.push('multiple-jastrow-senses-share-this-exact-alternative');
  if(group.kSegments.size>1)flags.push('multiple-krupnik-senses-share-this-exact-alternative');
  if(group.jLabels.size>1||group.kLabels.size>1)flags.push('conflicting-explicit-grammatical-labels');
  for(const match of group.matches){
   if(match.jIds.some(id=>jTargets.get(id)?.size>1))flags.push('one-jastrow-sense-matches-multiple-krupnik-senses');
   if(match.kIds.some(id=>kTargets.get(id)?.size>1))flags.push('one-krupnik-sense-matches-multiple-jastrow-senses');
   if(match.candidate.krupnik.sourceLabelResolved===false)flags.push('krupnik-source-morphology-unresolved');
   if(!U.compatibleGrammaticalForms(match.candidate.jastrow.label,match.candidate.krupnik.label)||U.needsKrupnikFormReview(match.candidate.jastrow.label,match.candidate.krupnik.label,match.candidate.krupnik.sourceLabelResolved,match.candidate.krupnik.sourceForm))flags.push('conflicting-explicit-grammatical-labels');
  }
  for(const match of group.matches){
   if(!candidateFlags.has(match.candidate))candidateFlags.set(match.candidate,new Set());
   for(const flag of flags)candidateFlags.get(match.candidate).add(flag);
  }
 }
 for(const candidate of list){
  const matches=exactMatches(candidate),flags=[...(candidateFlags.get(candidate)||[])];
  // A one-content-word match is too vulnerable to English polysemy to pass
  // on string identity alone (e.g. "suit" as a legal claim vs accusation).
  // Keep it in source-semantic review even when no structural collision was found.
  const shortExactMatches=matches.filter(match=>contentTokens(match.jastrow).length<2||contentTokens(match.krupnik).length<2);
  // An exact one-word match can enter the fast lane when both original
  // dictionaries independently number it as the same source sense.
  const numberedSenseAligned=shortExactMatches.length>0&&sameNumberedSourceSense(candidate);
  if(shortExactMatches.length&&!numberedSenseAligned)flags.push('single-token-exact-gloss-requires-source-semantic-review');
  candidate.reviewFlags=[...new Set(flags)];
  const structuralFlags=candidate.reviewFlags.filter(flag=>flag!=='single-token-exact-gloss-requires-source-semantic-review');
  candidate.reviewPriority=structuralFlags.length?'manual-ambiguity-review':shortExactMatches.length&&!numberedSenseAligned?'single-token-source-semantic-review':matches.length?(numberedSenseAligned?'exact-numbered-sense-aligned':'exact-multiword-no-detected-ambiguity'):'semantic-review';
  candidate.reviewStatus=candidate.reviewFlags.length||!matches.length?'pending-human-review':'fast-track-eligible';
 }
 return list;
};
const riskFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to smell badly',krupnik:'to smell badly'},exactAlternativeMatches:[{jastrow:'to smell badly',krupnik:'to smell badly'}],jastrow:{ref:'J1',text:'to decay, to smell badly',label:'',section:'verb',senseIndex:0},krupnik:{ref:'K1',text:'to smell badly',label:''}},
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to smell badly',krupnik:'to smell badly'},exactAlternativeMatches:[{jastrow:'to smell badly',krupnik:'to smell badly'}],jastrow:{ref:'J1',text:'to become putrid; to smell badly',label:'Hif.',section:'verb',senseIndex:1},krupnik:{ref:'K1',text:'to smell badly',label:''}},
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to smell badly',krupnik:'to smell badly'},exactAlternativeMatches:[{jastrow:'to smell badly',krupnik:'to smell badly'}],jastrow:{ref:'J1',text:'to smell badly',label:'Pael.',section:'verb',senseIndex:2},krupnik:{ref:'K1',text:'to smell badly',label:''}}
];
annotateExactPairRisks(riskFixture);
assert(riskFixture.every(item=>item.reviewFlags.includes('multiple-jastrow-senses-share-this-exact-alternative')),'repeated exact alternatives across distinct Jastrow senses must be flagged');
assert(riskFixture.every(item=>item.reviewFlags.includes('conflicting-explicit-grammatical-labels')),'conflicting explicit grammatical labels must be flagged');
const singleWordPolysemyFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'suit',krupnik:'suit'},exactAlternativeMatches:[{jastrow:'suit',krupnik:'suit'}],jastrow:{ref:'J-SUIT',text:'plea, suit, claim',label:'',section:'1)',senseIndex:0},krupnik:{ref:'K-SUIT',text:'suit, accusation',label:'2'}}
];
annotateExactPairRisks(singleWordPolysemyFixture);
assert(singleWordPolysemyFixture[0].reviewFlags.includes('single-token-exact-gloss-requires-source-semantic-review'),'single-word exact gloss matches must remain in human review because identical English words can encode distinct senses');
assert.equal(singleWordPolysemyFixture[0].reviewStatus,'pending-human-review','single-word exact gloss matches must not be fast-tracked without source-semantic review');
assert.equal(contentTokens('to put up').length,2,'meaningful short particles should count as part of a multi-word exact phrase');
assert.equal(contentTokens('petition').length,1,'a single lexical gloss must still require source-semantic review');
const numberedSenseFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'bunch',krupnik:'bunch'},exactAlternativeMatches:[{jastrow:'bunch',krupnik:'bunch'}],jastrow:{ref:'J-BUNCH',text:'small bundle, bunch',label:'',section:'—4)',senseIndex:3},krupnik:{ref:'K-BUNCH',text:'bunch',label:'4'}}
];
annotateExactPairRisks(numberedSenseFixture);
assert.equal(numberedSenseFixture[0].reviewStatus,'fast-track-eligible','a single-word exact match with matching original numbered source senses may enter accelerated review');
assert.equal(sameNumberedSourceSense(numberedSenseFixture[0]),true,'the original Jastrow and Krupnik sense numbers must align exactly');


const splitAlternativeFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to say',krupnik:'to say'},exactAlternativeMatches:[{jastrow:'to say',krupnik:'to say'}],jastrow:{ref:'J2',text:'to say, to speak',label:'',section:'verb',senseIndex:0},krupnik:{ref:'K2',text:'to say',label:''}},
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to speak',krupnik:'to speak'},exactAlternativeMatches:[{jastrow:'to speak',krupnik:'to speak'}],jastrow:{ref:'J2',text:'to say, to speak',label:'',section:'verb',senseIndex:0},krupnik:{ref:'K3',text:'to speak',label:''}}
];
annotateExactPairRisks(splitAlternativeFixture);
assert(splitAlternativeFixture.every(item=>item.reviewFlags.includes('one-jastrow-sense-matches-multiple-krupnik-senses')),'one Jastrow source sense must remain flagged when its distinct alternatives point to multiple separate Krupnik senses');
const groupedAlternativeFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'naked',krupnik:'naked'},exactAlternativeMatches:[{jastrow:'naked',krupnik:'naked'}],jastrow:{ref:'J4',text:'naked',label:'',section:'',senseIndex:0},krupnik:{ref:'K5',text:'naked, in ecstacy',label:''}},
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'in ecstacy',krupnik:'in ecstacy'},exactAlternativeMatches:[{jastrow:'in ecstacy',krupnik:'in ecstacy'}],jastrow:{ref:'J4',text:'in ecstacy',label:'',section:'',senseIndex:0},krupnik:{ref:'K5',text:'naked, in ecstacy',label:''}}
];
annotateExactPairRisks(groupedAlternativeFixture);
assert(groupedAlternativeFixture.every(item=>!item.reviewFlags.includes('one-krupnik-sense-matches-multiple-jastrow-senses')),'separate reader phrases from the same unnumbered Jastrow source sense may align to alternatives within one Krupnik source sense');
const repeatedAlternativeFixture=[
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to say',krupnik:'to say'},exactAlternativeMatches:[{jastrow:'to say',krupnik:'to say'}],jastrow:{ref:'J3',text:'to say',label:'',section:'verb',senseIndex:0},krupnik:{ref:'K4',text:'to say',label:''}},
 {exactAlternativeMatch:true,bestAlternativeMatch:{jastrow:'to say',krupnik:'to say'},exactAlternativeMatches:[{jastrow:'to say',krupnik:'to say'}],jastrow:{ref:'J3',text:'to say',label:'Hif.',section:'verb',senseIndex:1},krupnik:{ref:'K4',text:'to say',label:''}}
];
annotateExactPairRisks(repeatedAlternativeFixture);
assert(repeatedAlternativeFixture.every(item=>item.reviewFlags.includes('multiple-jastrow-senses-share-this-exact-alternative')),'the same exact alternative repeated across distinct source senses must remain flagged');

const reviewedCrossAlternatives=filterUnreviewedAlternativeMatches('C00536|KRU03954',[
 {jastrow:'circumcision',krupnik:'feast of circumcision'},
 {jastrow:'feast of circumcision',krupnik:'circumcision'}
]);
assert.equal(reviewedCrossAlternatives.length,0,'off-diagonal overlaps must not re-queue alternatives that already have approved source-scoped partners');
const partiallyReviewedAlternatives=filterUnreviewedAlternativeMatches('C00536|KRU03954',[
 {jastrow:'circumcision',krupnik:'a distinct unmatched gloss'}
]);
assert.equal(partiallyReviewedAlternatives.length,1,'a new alternative without an approved counterpart must remain reviewable');
const alreadyReviewedOfficialDocument=filterUnreviewedAlternativeMatches('D00656|KRU05399',[
 {jastrow:'official document',krupnik:'document'}
]);
assert.equal(alreadyReviewedOfficialDocument.length,0,'the approved official-document/document alternative mapping must not reappear as a pending candidate');
const alreadyReviewedFishName=filterUnreviewedAlternativeMatches('K00554|KRU09329',[
 {jastrow:'small fish',krupnik:'a fish'}
]);
assert.equal(alreadyReviewedFishName.length,0,'the source-reviewed fish-name mapping must not reappear in the semantic review queue');
const alreadyReviewedSemanticMappings=[
 ['H01493|KRU07441','dates','a species of dates'],
 ['H00617|KRU06924','unexpiated sin','sin'],
 ['KRU11006|M00801','destroyer','destroyer (demon)'],
 ['KRU12604|N00572','to wash the hands','to wash'],
 ['KRU12184|M02891','to conduct','to conduct water'],
 ['B00154|KRU02321','to search','to search'],
 ['B00154|KRU02321','examine','to examine'],
 ['B00518|KRU02523','vanity','vanity'],
 ['B00518|KRU02523','idleness','idleness'],
 ['C00356|KRU03793','laughter','laughter'],
 ['C00356|KRU03793','sneer','sneer'],
 ['E00035|KRU05598','assurance','assurance'],
 ['E00035|KRU05598','faith','faith'],
 ['H01497|KRU07445','dates','a species of dates'],
 ['KRU11321|M01273','the joint','joint of plants'],
 ['KRU11070|M00902','a pile of debris','debris'],
 ['KRU11570|M01711','mechanic contrivance','contrivance']
];
for(const [ids,jastrow,krupnik] of alreadyReviewedSemanticMappings){
 assert.equal(filterUnreviewedAlternativeMatches(ids,[{jastrow,krupnik}]).length,0,'source-reviewed semantic mappings must not reappear in the candidate queue: '+ids);
}
const reviewedAfelSetAside=filterUnreviewedAlternativeMatches('KRU17612|S01806',[
 {jastrow:'to set aside',krupnik:'to set aside'}
]);
assert.equal(reviewedAfelSetAside.length,0,'the source-reviewed Afel set-aside mapping must not reappear in the candidate queue');
const unreviewedBaseSetAside=filterUnreviewedAlternativeMatches('KRU17612|S01805',[
 {jastrow:'set aside',krupnik:'to set aside'}
]);
assert.equal(unreviewedBaseSetAside.length,1,'the separate base-form set-aside candidate must remain available for review');

if(samePartOfSpeech('to lament','lament'))throw new Error('Candidate queue must preserve verb/noun distinctions');
if(!samePartOfSpeech('to lament','to mourn'))throw new Error('Same-part-of-speech synonyms should remain reviewable');

// Coordinated verb alternatives may omit a repeated infinitive marker.
// The runtime and review inventory must classify the same pair consistently.
const coordinatedA=U.alternativeMatchKey('form a partition','to wedge in, form a partition');
const coordinatedB=U.alternativeMatchKey('to form a partition','to form a partition');
if(coordinatedA.key!==coordinatedB.key||coordinatedA.voice!==coordinatedB.voice)throw new Error('Coordinated verb alternatives should match the runtime normalization');
const active=U.alternativeMatchKey('to crush','to crush');
const passive=U.alternativeMatchKey('to be crushed','to be crushed');
if(active.key===passive.key&&active.voice===passive.voice)throw new Error('Active and passive alternatives must remain distinct');
(async()=>{
 const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
 const phrasesByRef=new Map(), citationsByRef=new Map();
 try{
  const page=await browser.newPage();
  await page.addScriptTag({path:path.join(__dirname,'../plugin/reading-view.js')});
  const senseFixture=await page.evaluate(()=>{
   const body=document.createElement('div');
   body.innerHTML='<div class="sense"><i>same meaning</i></div><div class="sense"><i>same meaning</i></div>';
   return {
    display:JastrowReadingView.phrases(body),
    audit:JastrowReadingView.phrases(body,{preserveSourceSenses:true})
   };
  });
  assert.equal(senseFixture.display.length,1,'normal reader display should retain its existing duplicate-gloss suppression');
  assert.equal(senseFixture.audit.length,2,'the audit mode must retain identical wording from separate source senses');
  assert.notEqual(senseFixture.audit[0].senseIndex,senseFixture.audit[1].senseIndex,'each audit phrase must retain its source-sense block index');
  for(let start=0;start<jastrow.length;start+=250){
   const batch=jastrow.slice(start,start+250).map(e=>({r:e.r,html:e.html}));
   const extracted=await page.evaluate(batch=>batch.map(entry=>{
    const body=document.createElement('div');body.innerHTML=entry.html;
    const citations=[...body.querySelectorAll('.sense')].map(sense=>
     [...sense.querySelectorAll('.citation')].filter(node=>node.closest('.sense')===sense).map(node=>node.textContent.trim()));
    return {r:entry.r,citations,phrases:JastrowReadingView.phrases(body,{preserveSourceSenses:true}).map(p=>({text:p.text,label:p.label||'',section:p.section||'',senseIndex:p.senseIndex}))};
   }),batch);
   for(const item of extracted){if(item.phrases.some(p=>!Number.isInteger(p.senseIndex)))throw new Error('Jastrow reader phrases must retain their original source-sense index');phrasesByRef.set(item.r,item.phrases);citationsByRef.set(item.r,item.citations);}
  }
 }finally{await browser.close();}
 const byForm=new Map();
 for(const entry of jastrow)for(const form of [entry.h,...(entry.alt||[])].map(S.normalize).filter(Boolean)){
  if(!byForm.has(form))byForm.set(form,[]);
  byForm.get(form).push(entry);
 }
 const candidates=new Map(),matchedRecordPairs=new Set(),rejectedCandidates=new Map(),deferredCandidates=new Map();
 for(const k of krupnik){
  const matches=new Map();
  for(const form of [k.h,...(k.alt||[])].map(S.normalize).filter(Boolean))for(const j of byForm.get(form)||[]){const forms=sharedForms(j,k);if(forms.length)matches.set(j.r,{entry:j,forms});}
  for(const {entry:j,forms} of matches.values()){
   matchedRecordPairs.add(j.r+'|'+k.r);
   const krupnikGlosses=U.krupnikMeanings(k);
   for(const jp of phrasesByRef.get(j.r)||[])for(const kg of krupnikGlosses){
    const jt=tokens(jp.text),kt=tokens(kg.text);
    if(!jt.length||!kt.length||clean(jp.text)===clean(kg.text)||U.canonicalGlossKey(jp.text)===U.canonicalGlossKey(kg.text))continue;
    if(stem(jp.label)&&stem(kg.label)&&stem(jp.label)!==stem(kg.label))continue;
    if(!samePartOfSpeech(jp.text,kg.text))continue;
    if(/^to\s+/i.test(clean(jp.text))&&/^to\s+/i.test(clean(kg.text))&&voice(jp.text)!==voice(kg.text))continue;
    const partPairs=[];
    for(const ja of alternatives(jp.text))for(const ka of alternatives(kg.text)){
     const evidence=partEvidence(ja,ka);
     const left=U.alternativeMatchKey(ja,jp.text),right=U.alternativeMatchKey(ka,kg.text);
     const canonicalEquivalent=!!left.key&&left.key===right.key&&left.voice===right.voice;
     if(evidence&&evidence.overlap>=0.5)partPairs.push({...evidence,canonicalEquivalent});
    }
    partPairs.sort((a,b)=>(Number(b.canonicalEquivalent)-Number(a.canonicalEquivalent))||b.jaccard-a.jaccard||b.overlap-a.overlap||b.sharedTerms.length-a.sharedTerms.length);
    if(!partPairs.length)continue;
    const overlap=jt.filter(t=>kt.includes(t));
    const wholeOverlap=overlap.length/Math.min(jt.length,kt.length);
    const wholeJaccard=overlap.length/new Set([...jt,...kt]).size;
    const ids=[j.r,k.r].sort().join('|');
    const glosses=[clean(jp.text),clean(kg.text)].sort().join(' | ');
    if(U.reviewedSourceGlossPairs.has(ids+'::'+glosses)||U.reviewedGlossPairs.has(glosses))continue;
    const decisionKey=ids+'::'+glosses;
    const rejection=U.rejectedSourceGlossPairs?.get(decisionKey);
    const deferral=U.deferredSourceGlossPairs?.get(decisionKey);
    if(rejection||deferral){
     const record={headword:j.h,jastrow:{ref:j.r,text:jp.text},krupnik:{ref:k.r,text:kg.text},reason:rejection||deferral};
     (rejection?rejectedCandidates:deferredCandidates).set(decisionKey,record);
     continue;
    }
    if(U.synonymKey(jp.text)===U.synonymKey(kg.text)||U.sharesReviewedSynonym(jp.text,kg.text))continue;
    const alternativeMatches=filterUnreviewedAlternativeMatches(ids,partPairs);
    if(!alternativeMatches.length)continue;
    const best=alternativeMatches[0];
    const exactAlternativeMatch=best.canonicalEquivalent;
    const tier=exactAlternativeMatch?'exact-alternative-match':best.jaccard>=0.75?'strong-alternative-overlap':best.jaccard>=0.5?'moderate-alternative-overlap':'weak-alternative-overlap';
    const key=[j.r,k.r,jp.senseIndex,clean(jp.text),clean(kg.text),clean(jp.label),clean(kg.label)].join('::');
    candidates.set(key,{
     headword:j.h,
     sharedForms:forms,
     jastrow:{ref:j.r,headword:j.h,text:jp.text,label:jp.label,section:jp.section,senseIndex:jp.senseIndex},
     krupnik:{ref:k.r,headword:k.h,text:kg.text,label:kg.label||'',sourceLabelResolved:kg.sourceLabelResolved,sourceForm:kg.sourceForm},
     // Preserve original entry context in the review artifact so semantic
     // decisions can be made against citations and neighboring source senses.
     sourceHtml:{jastrow:j.html,krupnik:k.html},
     sharedTerms:best.sharedTerms,
     overlap:best.overlap,
     jaccard:best.jaccard,
     wholeGlossOverlap:Number(wholeOverlap.toFixed(3)),
     wholeGlossJaccard:Number(wholeJaccard.toFixed(3)),
     bestAlternativeMatch:best,
     alternativeMatches:alternativeMatches.slice(0,10),
     exactAlternativeMatches:alternativeMatches.filter(match=>match.canonicalEquivalent),
     alternativePairCount:alternativeMatches.length,
     exactAlternativeMatch,
     candidateTier:tier,
     reviewStatus:'pending-human-review'
    });
   }
  }
 }
 const list=[...candidates.values()];
 // Exact alternative matches with colliding source senses are explicitly flagged.
 annotateExactPairRisks(list);
 // Prioritize candidates with a shared explicit folio after the existing
 // exact-match and ambiguity checks. Folios alone cannot establish equivalence.
 for(const candidate of list){
  const jastrowCitations=citationsByRef.get(candidate.jastrow.ref)?.[candidate.jastrow.senseIndex]||[];
  const krupnikContext=krupnikEvidence(candidate.sourceHtml.krupnik.replace(/^<p>|<\/p>$/g,'').split('\n'),candidate.krupnik.text);
  const folios=sharedFolios(jastrowCitations,krupnikContext);
  const jNumber=sourceSenseNumber(candidate.jastrow.section), kNumber=sourceSenseNumber(candidate.krupnik.label);
  const numberedSenseConflict=jNumber!==null&&kNumber!==null&&jNumber!==kNumber;
  candidate.sourceEvidence={folios,numberedSenseConflict};
  candidate.reviewFirst=candidate.reviewStatus==='fast-track-eligible'&&!numberedSenseConflict&&folios.length>0;
 }
 const automaticFastTrack=list.filter(candidate=>candidate.reviewStatus==='fast-track-eligible');
 const manualReview=list.filter(candidate=>candidate.reviewStatus==='pending-human-review');
 assert(automaticFastTrack.every(candidate=>(candidate.exactAlternativeMatches||[]).length>0&&candidate.reviewFlags.length===0&&
  (sameNumberedSourceSense(candidate)||candidate.exactAlternativeMatches.every(match=>contentTokens(match.jastrow).length>=2&&contentTokens(match.krupnik).length>=2))),
  'fast-track candidates must be unflagged exact matches with multiple content words or aligned numbered senses');
 assert(manualReview.every(candidate=>candidate.reviewFlags.length>0||!(candidate.exactAlternativeMatches||[]).length),
  'ambiguous exact matches and all non-exact semantic candidates must remain in human review');
 list.sort((a,b)=>Number(b.reviewFirst)-Number(a.reviewFirst)||b.jaccard-a.jaccard||b.overlap-a.overlap||b.sharedTerms.length-a.sharedTerms.length||a.headword.localeCompare(b.headword));
 const report={
  generatedBy:'audit/build-meaning-candidates.cjs',
  purpose:'Discovery queue only; no candidate is approved for consolidation by this report.',
  method:{
   headwordMatching:'Jastrow Search.normalize across primary and alternate headword spellings',
   jastrowMeanings:'JastrowReadingView.phrases, the actual reader extractor',
   krupnikMeanings:'Original Krupnik gloss records',
   candidateRule:'Compare comma/semicolon-separated alternatives independently (respecting parenthetical commas); retain a candidate when any individual Jastrow/Krupnik alternative pair shares content terms with overlap coefficient >= 0.5; rank exact alternative matches first, then by best alternative-level Jaccard rather than whole-gloss overlap; exact complete gloss lists and individually reviewed source-alternative pairs are excluded; pointed-headword conflicts, explicit label conflicts, verb/noun mismatches, and active/passive infinitive mismatches are excluded; no fuzzy automatic merging',
   citationPriority:'Unflagged exact alternatives with an explicit shared Bavli folio and no numbered-sense conflict are queued first for passage-level review.',
   limitations:'Lexical overlap is only a review hint. Shared terms can represent distinct senses; grammatical labels and source context require manual review. Exact one-content-word gloss matches require source-semantic review unless the numbered senses align. Citation recognition covers explicit folios from a subset of Bavli tractates.',
   ambiguityFlags:'Exact alternative matches are flagged when the same source pair and exact alternative recur across multiple source senses or explicit grammatical labels. One-content-word exact matches without aligned numbered senses are also held for source-semantic review. Fast-track eligibility is a review priority only, never an approval or merge.'
  },
  totals:{citationPriorityCandidates:list.filter(x=>x.reviewFirst).length,sourceEntries:entries.length,jastrowEntries:jastrow.length,krupnikEntries:krupnik.length,jastrowEntriesWithReaderPhrases:[...phrasesByRef.values()].filter(x=>x.length).length,sharedHeadwordRecordPairs:matchedRecordPairs.size,jastrowHeadwordIndexAssociations:[...byForm.values()].reduce((n,a)=>n+a.length,0),candidates:list.length,exactAlternativeCandidates:list.filter(x=>(x.exactAlternativeMatches||[]).length).length,fastTrackEligibleCandidates:automaticFastTrack.length,manualReviewCandidates:manualReview.length,sourceReviewRequiredExactCandidates:list.filter(x=>(x.exactAlternativeMatches||[]).length&&x.reviewFlags.length).length,nonExactSemanticCandidates:list.filter(x=>!(x.exactAlternativeMatches||[]).length).length,rejectedKnownCandidates:rejectedCandidates.size,deferredKnownCandidates:deferredCandidates.size},
  decisions:{rejected:[...rejectedCandidates.values()],deferred:[...deferredCandidates.values()]},
  candidates:list
 };
 const output=path.join(__dirname,'meaning-consolidation-candidates.json');
 fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
 const summary=[
  '## Cross-dictionary synonym candidate inventory',
  '',
  '- Jastrow entries with reader-extracted meanings: '+report.totals.jastrowEntriesWithReaderPhrases,
  '- Krupnik entries: '+report.totals.krupnikEntries,
  '- Candidate gloss pairs requiring human review: '+manualReview.length,
  '- Review first (unflagged exact alternative and shared folio): '+report.totals.citationPriorityCandidates,
  '- Exact alternatives eligible for accelerated source review: '+automaticFastTrack.length,
  '- Human review queue (single-word exact, ambiguous exact, and non-exact matches): '+manualReview.length,
  '- Exact matches requiring source-semantic/ambiguity review: '+report.totals.sourceReviewRequiredExactCandidates,
  '- Non-exact semantic candidates still requiring human review: '+report.totals.nonExactSemanticCandidates,
  '',
  'This is a discovery queue only. Fast-track eligibility is not approval: no candidate is automatically merged or approved.',
  '',
  'Top candidate examples:',
  ...list.slice(0,15).map(x=>'- '+x.headword+' ('+x.jastrow.ref+' / '+x.krupnik.ref+'): “'+x.jastrow.text+'” ↔ “'+x.krupnik.text+'” ['+(x.sourceEvidence.folios.map(match=>match.folio).join(', ')||x.sharedTerms.join(', '))+']')
 ].join('\n');
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary+'\n');
 console.log(JSON.stringify(report.totals));
 console.log('Wrote '+output);
})().catch(error=>{console.error(error);process.exitCode=1});
