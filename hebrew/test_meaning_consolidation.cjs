const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const f of ['data.js','lookup.js','meaning-consolidation.js'])vm.runInContext(fs.readFileSync(__dirname+'/plugin/'+f,'utf8'),ctx);
const lookup=ctx.HebrewLookup,merge=ctx.HebrewMeaningConsolidation.merge;
const exact=lookup.lookup('נפקא');
const groups=merge([{word:'נפקא',records:exact}],'נפקא');
assert(groups.length>0);
assert(groups.every(g=>g.items.length>=1));
const same=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9001',parts:[{meaning:'אותה משמעות בדיוק',text:'פירוט א',label:'1'}]},
 {word:'ב',rid:'KRU9002',parts:[{meaning:'אותה משמעות בדיוק',text:'פירוט ב',label:'2'}]}
]}],'בדיקה');
assert.equal(same.length,1,'identical Hebrew meanings with equivalent numbered labels should consolidate');
assert.equal(same[0].items.length,2,'all original source records must be preserved');
assert.equal(same[0].text,'אותה משמעות בדיוק','the original Hebrew display wording should remain unchanged');
const unknownLabel=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9010',parts:[{meaning:'משמעות משותפת',text:'פירוט א',label:'פעל 1'}]},
 {word:'ב',rid:'KRU9011',parts:[{meaning:'משמעות משותפת',text:'פירוט ב',label:''}]}
]}],'בדיקה');
assert.equal(unknownLabel.length,1,'an unknown grammatical label must not block an otherwise exact meaning match');
const distinctLabels=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9003',parts:[{meaning:'אותה משמעות בדיוק',text:'פירוט א',label:'פעל 1'}]},
 {word:'ב',rid:'KRU9004',parts:[{meaning:'אותה משמעות בדיוק',text:'פירוט ב',label:'אפע 2'}]}
]}],'בדיקה');
assert.equal(distinctLabels.length,2,'different explicit grammatical labels must remain separate');
const reorderedHebrew=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9050',parts:[{meaning:'בית, ביתו',text:'פירוט א',label:''}]},
 {word:'ב',rid:'KRU9051',parts:[{meaning:'ביתו; בית',text:'פירוט ב',label:''}]}
]}],'בדיקה');
assert.equal(reorderedHebrew.length,1,'the same exact Hebrew alternatives should consolidate when their order and punctuation differ');
assert.equal(reorderedHebrew[0].items.length,2,'both original Hebrew records must remain available');
assert.equal(reorderedHebrew[0].text,'בית, ביתו','reordered equivalent Hebrew alternatives should display once in a consolidated list');
assert.notEqual(ctx.HebrewMeaningConsolidation.canonicalMeaningKey('אח אב'),ctx.HebrewMeaningConsolidation.canonicalMeaningKey('אב אח'),'word order within a Hebrew meaning must remain significant');
const partialHebrewSense=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9101',parts:[{meaning:'בתנאי',text:'פירוט א',label:''}]},
 {word:'ב',rid:'KRU9102',parts:[{meaning:'בתנאי, בכוונה',text:'פירוט ב',label:''}]}
]}],'בדיקה');
assert.equal(partialHebrewSense.length,2,'an exact shared Hebrew alternative should consolidate without absorbing an extra sense');
const sharedCondition=partialHebrewSense.find(group=>group.text==='בתנאי');
const separateIntention=partialHebrewSense.find(group=>group.text==='בכוונה');
assert(sharedCondition&&separateIntention,'the shared condition and additional intention should remain independently visible');
assert.equal(sharedCondition.items.length,2,'the exact shared alternative should retain both source records');
assert.equal(separateIntention.items.length,1,'the additional intention sense should remain on its own');
assert.equal(separateIntention.items[0].p.meaning,'בתנאי, בכוונה','the original complete Hebrew source wording must remain accessible');
assert.equal(sharedCondition.items.map(item=>item.displayMeaning).join(', '),'בתנאי, בתנאי','the shared condition group should carry only its own display sense into recommendation evidence');
assert.equal(separateIntention.items[0].displayMeaning,'בכוונה','the extra intention group should carry only its separated display sense into recommendation evidence');
assert.deepEqual(Array.from(ctx.HebrewMeaningConsolidation.splitAlternatives('תנאי (כך, וכך), דבר נוסף')),['תנאי (כך, וכך)','דבר נוסף'],'commas inside parenthetical explanations must not split Hebrew alternatives');

const distinctHebrewHomonyms=merge([{word:'ברא',records:[
 {word:'בְּרָא²',rid:'KRU9020',parts:[{meaning:'נקב',text:'נקב',label:''}]},
 {word:'בְּרָא³',rid:'KRU9021',parts:[{meaning:'נקב',text:'נקב',label:''}]}
]}],'ברא');
assert.equal(distinctHebrewHomonyms.length,2,'explicitly different numbered Hebrew homonyms must never consolidate');

const ambiguousUnnumberedHomonym=merge([{word:'ברא',records:[
 {word:'בְּרָא²',rid:'KRU9022',parts:[{meaning:'נקב',text:'נקב',label:''}]},
 {word:'בְּרָא³',rid:'KRU9023',parts:[{meaning:'נקב',text:'נקב',label:''}]},
 {word:'בְּרָא',rid:'KRU9024',parts:[{meaning:'נקב',text:'נקב',label:''}]}
]}],'ברא');
assert.equal(ambiguousUnnumberedHomonym.length,3,'an unnumbered Hebrew record must not be arbitrarily attached when multiple numbered homonyms are present');

const globallyAmbiguousUnnumberedHomonym=merge([{word:'ברא',records:[
 {word:'בְּרָא²',rid:'KRU9027',parts:[{meaning:'נקב',text:'נקב',label:''}]},
 {word:'בְּרָא',rid:'KRU9028',parts:[{meaning:'נקב',text:'נקב',label:''}]}
]}],'ברא');
assert.equal(globallyAmbiguousUnnumberedHomonym.length,2,'an unnumbered counterpart must remain separate when the full dictionary has multiple numbered homonyms, even if only one numbered entry is in this lookup');


const unambiguousUnnumberedHomonym=merge([{word:'בדיקה',records:[
 {word:'בדיקה²',rid:'KRU9025',parts:[{meaning:'משמעות',text:'משמעות',label:''}]},
 {word:'בדיקה',rid:'KRU9026',parts:[{meaning:'משמעות',text:'משמעות',label:''}]}
]}],'בדיקה');
assert.equal(unambiguousUnnumberedHomonym.length,1,'a numbered Hebrew record may consolidate with one unnumbered counterpart when no competing homonym exists');

const distinctMeaning=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9005',parts:[{meaning:'הפסד',text:'הפסד',label:''}]},
 {word:'ב',rid:'KRU9006',parts:[{meaning:'אבידה',text:'אבידה',label:''}]}
]}],'בדיקה');
assert.equal(distinctMeaning.length,2,'similar subject matter is not enough to merge unreviewed Hebrew synonyms');
const reviewedA={e:{rid:'KRU9007'},p:{meaning:'הפסד',text:'הפסד'}};
const reviewedB={e:{rid:'KRU9008'},p:{meaning:'אובדן',text:'אובדן'}};
ctx.HebrewMeaningConsolidation.reviewedSynonymPairs.add(ctx.HebrewMeaningConsolidation.pairKey(reviewedA,reviewedB));
const reviewed=merge([{word:'בדיקה',records:[
 {word:'א',rid:'KRU9007',parts:[reviewedA.p]},
 {word:'ב',rid:'KRU9008',parts:[reviewedB.p]}
]}],'בדיקה');
assert.equal(reviewed.length,1,'only an explicitly reviewed source-scoped Hebrew synonym pair should consolidate');
assert.equal(reviewed[0].items.length,2,'reviewed Hebrew synonym consolidation must preserve both source records');
assert.equal(reviewed[0].text,'הפסד, אובדן','the consolidated Hebrew gloss should visibly preserve both original synonym forms');
ctx.HebrewMeaningConsolidation.reviewedSynonymPairs.delete(ctx.HebrewMeaningConsolidation.pairKey(reviewedA,reviewedB));
function assertRejectedPair(a,b,meaningA,meaningB){
 const key=[a,b].sort().join('|')+'::'+[lookup.normalize(meaningA),lookup.normalize(meaningB)].sort().join(' | ');
 assert(ctx.HebrewMeaningConsolidation.reviewedNonSynonymPairs.has(key),'source-reviewed non-synonym must be excluded from the candidate queue: '+a+' / '+b);
}
function assertDeferredPair(a,b,meaningA,meaningB){
 const key=[a,b].sort().join('|')+'::'+[lookup.normalize(meaningA),lookup.normalize(meaningB)].sort().join(' | ');
 assert(ctx.HebrewMeaningConsolidation.deferredSynonymPairs.has(key),'ambiguous Hebrew pair must remain deferred: '+a+' / '+b);
}
function assertReviewedPair(a,b,word,meaningA,meaningB){
 const records=ctx.HEBREW_DICTIONARY.entries.filter(entry=>entry.rid===a||entry.rid===b);
 assert.equal(records.length,2,'both original Hebrew source records must exist: '+a+' / '+b);
 const groups=merge([{word,records}],word);
 const norm=ctx.HebrewMeaningConsolidation.normalize;
 const matching=groups.filter(group=>
  group.items.some(item=>item.e.rid===a&&norm(item.p.meaning||item.p.text)===norm(meaningA))&&
  group.items.some(item=>item.e.rid===b&&norm(item.p.meaning||item.p.text)===norm(meaningB))
 );
 assert.equal(matching.length,1,'the exact reviewed Hebrew gloss pair should consolidate without collapsing other senses: '+a+' / '+b);
}
assertReviewedPair('KRU03116','KRU15803','בעל פקדון','מי שמפקידין אצלו','נאמן, שומר');
assertReviewedPair('KRU03661','KRU03664','גדל','קלע וסבך חוטים או שערות וכדומה','עשה מעשה גדיל, קלע');
assertReviewedPair('KRU06890','KRU06892','חזר','שנה, עשה שוב','שב ועשה');
assertReviewedPair('KRU07618','KRU07619','חשוך','כהה','תרג׳ עמ׳ ה׳ כ׳ (חושך יום ה׳): חשוך יומא דעתיד למיתי.');
assertReviewedPair('KRU15532','KRU15533','פלח','העריץ ועבד לאלהות','עבד לאלהות');
assertReviewedPair('KRU15825','KRU15827','פקע','נבקע','נפקע');
assertReviewedPair('KRU02835','KRU02882','בליי','השחית','שחק, קילקל');
assertReviewedPair('KRU14546','KRU16290','עלי ועל צוארי','על אחריותי','אני מקבל עלי את האחריות');
assertReviewedPair('KRU15796','KRU15797','פצל','ביקע, הפריד','חילק');
assertReviewedPair('KRU00145','KRU04650','אגב גררא','בהזדמנות','על ידי המשך הדבור, דרך אגב');
assertReviewedPair('KRU02736','KRU02892','בית הבליעה','מקום הבליעה בגרון','פנים הגרון');
assertReviewedPair('KRU09162','KRU09163','כון','עשה ישר ומכוון','1) עשה ישר');
const crossReferencedSenseRecords=ctx.HEBREW_DICTIONARY.entries.filter(entry=>['KRU17474','KRU17475'].includes(entry.rid));
assert.equal(crossReferencedSenseRecords.length,2,'both source records for the קנט cross-reference must exist');
const crossReferencedSenses=merge([{word:'קנט',records:crossReferencedSenseRecords}],'קנט');
const vexGroup=crossReferencedSenses.find(group=>group.items.some(item=>item.e.rid==='KRU17474')&&group.items.some(item=>item.e.rid==='KRU17475'));
assert(vexGroup,'the explicit כנ״ל cross-reference should consolidate with the preceding vex sense');
assert.equal(vexGroup.text,'הִקְנִיט הרגיז','the cross-reference should display the actual Hebrew meaning, not the shorthand כנ״ל');
const loatheGroup=crossReferencedSenses.find(group=>group.items.some(item=>item.e.rid==='KRU17475')&&!group.items.some(item=>item.e.rid==='KRU17474'));
assert(loatheGroup&&ctx.HebrewMeaningConsolidation.normalize(loatheGroup.text).includes(ctx.HebrewMeaningConsolidation.normalize('קצה נפשו')),'the separate loathing sense must remain independent');
assert(loatheGroup.items.some(item=>item.p.meaning.includes('2) קצה נפשו')),'the original complete source part must remain attached');
assert(ctx.HebrewMeaningConsolidation.reviewedSenseSegmentPairRefs.has(['KRU17474','KRU17475'].sort().join('|')),'the partial mapping must be recorded for candidate discovery');

const recliningReferenceRecords=ctx.HEBREW_DICTIONARY.entries.filter(entry=>['KRU04454','KRU04418'].includes(entry.rid));
assert.equal(recliningReferenceRecords.length,2,'both records for the גנא/גני see-reference must exist');
const recliningReferenceGroups=merge([{word:'גנא',records:recliningReferenceRecords}],'גנא');
const recliningReferenceGroup=recliningReferenceGroups.find(group=>group.items.some(item=>item.e.rid==='KRU04454')&&group.items.some(item=>item.e.rid==='KRU04418'));
assert(recliningReferenceGroup,'the explicit ע״י גני cross-reference should consolidate with its cited lexical entry');
assert.equal(recliningReferenceGroup.text,'הסיב לסעודה, שכב, ישן','the cross-reference should display the attested meaning rather than the shorthand');
assert(recliningReferenceGroup.items.some(item=>item.e.rid==='KRU04418'&&String(item.p.text||'').includes('גיט׳ ס״ח ע״א')),'the original Gittin 68a citation must remain attached to the cross-reference');
assert(ctx.HebrewMeaningConsolidation.reviewedSenseSegmentPairRefs.has(['KRU04454','KRU04418'].sort().join('|')),'the cross-reference mapping must be recorded for candidate discovery');

const stumbleRecords=ctx.HEBREW_DICTIONARY.entries.filter(entry=>['KRU20037','KRU20038'].includes(entry.rid));
assert.equal(stumbleRecords.length,2,'both source records for the numbered stumble sense must exist');
const stumbleGroups=merge([{word:'תקל',records:stumbleRecords}],'תקל');
const stumbleGroup=stumbleGroups.find(group=>group.items.some(item=>item.e.rid==='KRU20037')&&group.items.some(item=>item.e.rid==='KRU20038'));
assert(stumbleGroup,'KRU20038 numbered sense 2 נכשל should consolidate with KRU20037');
assert.equal(stumbleGroup.text,'הִתְקִיל נכשל','the partial Hebrew sense should display the attested shared gloss');
assert(stumbleGroup.items.some(item=>item.e.rid==='KRU20038'&&String(item.p.text||'').includes('2) נכשל')),'the complete original numbered source text must remain attached');
const weighGroup=stumbleGroups.find(group=>group.items.some(item=>item.e.rid==='KRU20038')&&!group.items.some(item=>item.e.rid==='KRU20037')&&ctx.HebrewMeaningConsolidation.normalize(group.text).includes(ctx.HebrewMeaningConsolidation.normalize('שקל')));
assert(weighGroup,'KRU20038 sense 1 שקל must remain a separate result');
assert.equal(weighGroup.items.length,1,'the unrelated weighing sense must not be absorbed into the stumble group');
assert(ctx.HebrewMeaningConsolidation.reviewedSenseSegmentPairRefs.has(['KRU20037','KRU20038'].sort().join('|')),'the second-numbered-sense mapping must be recorded for candidate discovery');
assert.equal(ctx.HebrewMeaningConsolidation.reviewedSenseSegmentPairRefs.size,9,'all exact partial-sense and cross-reference mappings must be registered');

const crossReferenceWithoutTarget=merge([{word:'קנט',records:[crossReferencedSenseRecords.find(entry=>entry.rid==='KRU17475')]}],'קנט');
assert(!crossReferenceWithoutTarget.some(group=>group.text==='הִקְנִיט הרגיז'),'the shorthand must not be expanded unless its exact referenced source record is present');
const changedReferenceTarget=crossReferencedSenseRecords.map(entry=>entry.rid==='KRU17474'?{...entry,parts:entry.parts.map(part=>({...part,meaning:'different source wording'}))}:entry);
const changedReferenceGroups=merge([{word:'קנט',records:changedReferenceTarget}],'קנט');
assert(!changedReferenceGroups.some(group=>group.text==='הִקְנִיט הרגיז'),'the cross-reference must not be expanded if the attested source wording changes');


const segments=merge([{word:'נפקא מינה',records:lookup.lookup('נפקא מינה')},{word:'נפקא',records:lookup.lookup('נפקא')}],'נפקא מינה נפקא');
assert(segments.some(g=>g.scope==='נפקא מינה')&&segments.some(g=>g.scope==='נפקא'),'separate words in a multiword selection must never be merged together');
assert.equal(ctx.HebrewMeaningConsolidation.reviewedSynonymPairs.size,12,'only the manually reviewed Hebrew synonym pairs should be active');
assertRejectedPair('KRU02691','KRU02692',"ירוש׳ שבי׳ פ״ו ל״ו ע״ג: ביריי רבתא.","שם אמורא");
assertRejectedPair('KRU18231','KRU18232',"ריכך, עשה רך","כנ״ל. תרג׳ איוב כ״ג ט״ז (הרך לבי): רכך לבבי. אִתְרַכֵּךְ אתפ׳, נעשה רך");
assertRejectedPair('KRU07060','KRU07061',"שם עיר בארץ ישראל","שם אמורא");
assertRejectedPair('KRU02827','KRU02828',"1) ילד בפעם הראשונה","ליקט בכורים");
assertRejectedPair('KRU00180','KRU04150',"פ״י, כתת","אפע׳, שמר, הגין");
assertRejectedPair('KRU00207','KRU00208',"שכר","חולין ק״ד ע״ב: אגרא חמוה דר׳ אבא.");
assertRejectedPair('KRU00372','KRU00373',"אוזן","נאד");
assertRejectedPair('KRU00372','KRU00373',"אוזן","הדום, שרפרף");
assertRejectedPair('KRU00467','KRU00468',"שטר מכירה או מתנה","פקעת");
assertRejectedPair('KRU00585','KRU00586',"יסוד","שם עיר בגליל");
assertRejectedPair('KRU00594','KRU00595',"אכסניא","בעל אכסניא");
assertRejectedPair('KRU00722','KRU00724',"חג של עכו״ם","איזו");
assertRejectedPair('KRU00728','KRU00729',"שם אמורא","מערב");
assertRejectedPair('KRU00751','KRU00752',"שליח","תל, גבעה");
assertRejectedPair('KRU00848','KRU00850',"בר׳ י״ח ע״ב: אימא לה לאימא; ירוש׳ נדה פ״א מ״ט ע״א: אבא טבי ואימה טביתה.","פלך לטויה");
assertRejectedPair('KRU00985','KRU00986',"אגודה, חבילה","שר של מעלה, מלאך");
assertRejectedPair('KRU01073','KRU01074',"נשואין","חפרפרת");
assertRejectedPair('KRU01341','KRU01342',"– אמונה","הר בצפונה של א״י");
assertRejectedPair('KRU01562','KRU01563',"בגד","ציון לדרך וגבול");
assertRejectedPair('KRU01660','KRU01661',"תורן","רפסודה, דוברה");
assertRejectedPair('KRU01687','KRU01690',"– אַף אֵלָהֵין ובפרט, ומה גם","שם מלאך");
assertRejectedPair('KRU01755','KRU01756',"הדום, שרפרף","מרדעת, אוכף");
assertRejectedPair('KRU01989','KRU01991',"דרך","אור");
assertRejectedPair('KRU01989','KRU01991',"אורח","אור");
assertRejectedPair('KRU02026','KRU02027',"נעשה ארוך","תקן, הכין");
assertRejectedPair('KRU02026','KRU02027',"נעשה ארוך","נקה");
assertRejectedPair('KRU02581','KRU02582',"צנור","יחי!");
assertRejectedPair('KRU02788','KRU02789',"אות שניה של אלף בית","בית");
assertRejectedPair('KRU02788','KRU02789',"אות שניה של אלף בית","בת, מדת הלח");
assertRejectedPair('KRU02859','KRU02860',"ציר הדלת","אלון");
assertRejectedPair('KRU02859','KRU02860',"ציר הדלת","פרי האלון");
assertRejectedPair('KRU02859','KRU02860',"שן המפתח","אלון");
assertRejectedPair('KRU02859','KRU02860',"שן המפתח","פרי האלון");
assertRejectedPair('KRU02827','KRU02828',"1) ילד בפעם הראשונה","בשל (הפרי)");
assertRejectedPair('KRU02827','KRU02828',"1) ילד בפעם הראשונה","ביכר");
assertRejectedPair('KRU02827','KRU02828',"1) ילד בפעם הראשונה","כנ״ל. בכור׳ פ״ג מ״ב: המבכירות מניקות.");
assertRejectedPair("KRU02878","KRU02879","הרבה","אלף");
assertRejectedPair("KRU02897","KRU02898","1) עצר, חסם","בעט");
assertRejectedPair("KRU03078","KRU03080","התעקם באמצע ונטה לנפול","הכה ברגל, סרב");
assertRejectedPair("KRU03083","KRU03084","1) פ״י שאל","פיהק");
assertRejectedPair("KRU03092","KRU03093","מצופה או סגור במתכת מרכב מבדיל ועופרת","בעץ (שם מתכת)");
assertRejectedPair("KRU03133","KRU03135","שרף","פער פיו");
assertRejectedPair("KRU03209","KRU03210","ברכה קטנה","בקי");
assertRejectedPair("KRU03228","KRU03229","עדר בקר, רפת הבקר","פחזות, זדון");
assertRejectedPair("KRU03235","KRU03236","1) שדה מחוץ למקום המושב","בן");
assertRejectedPair("KRU03293","KRU03294","שם אבן טובה","אור הבוקר");
assertRejectedPair("KRU03441","KRU03442","בשר, גוף","בשורה");
assertRejectedPair("KRU03530","KRU03531","כל ארץ ישראל חוץ מירושלים והמקדש","שם מקום");
assertRejectedPair("KRU03545","KRU03546","גבוה","שם צמח");
assertRejectedPair("KRU03662","KRU03664","בא בשנים, נהיה גדול","עשה מעשה גדיל, קלע");
assertRejectedPair("KRU03742","KRU03743","שם מקום","צנור, תעלה");
assertRejectedPair("KRU03862","KRU03863","גדוד","כותל");
assertRejectedPair("KRU03936","KRU03937","דבורה","שם עוף טורף");
assertRejectedPair("KRU03993","KRU03994","נתח, חתיכה","עדר צאן");
assertRejectedPair("KRU04029","KRU04030","גבור","אבר הזכרות");
assertRejectedPair("KRU04039","KRU04040","מין גרגר זרעונים","צמח מר וחריף, מין לענה");
assertRejectedPair("KRU04071","KRU04072","זר","נואף");
assertRejectedPair("KRU04118","KRU04119","שנות האדם, תקופת החיים, חבורת אנשים שנולדו בזמן אחד","לשון הפעמון");
assertRejectedPair("KRU04153","KRU04154","מטָעה במגרש העיר","שם נהר");
assertRejectedPair("KRU04171","KRU04172","מקורב, רגיל אצל־","בעל אחות האשה");
assertRejectedPair("KRU04202","KRU04203","מין חולי","חץ");
assertRejectedPair("KRU04312","KRU04313","שם מדינה (באירופא)","התגלות");
assertRejectedPair("KRU04383","KRU04384","שלם","כלייה");
assertRejectedPair("KRU04399","KRU04401","בלע משקה","חפר בור");
assertRejectedPair("KRU04435","KRU04436","זנב","גניבה");
assertRejectedPair("KRU04557","KRU04558","זולל וסובא, להוט אחרי שתיה","בהשאלה: להוט אחרי תשמיש");
assertRejectedPair("KRU04579","KRU04580","חלק הגוף מן הצואר עד החזה","אשה שנתיהדה");
assertRejectedPair("KRU04649","KRU04650","מאכל הלעוס החוזר מן הקיבה אל הפה, גֵרה","על ידי המשך הדבור, דרך אגב");
assertRejectedPair("KRU04653","KRU04654","הוציא, הרחיק, נתן גט לאשה","העלה, משך למעלה");
assertRejectedPair("KRU04870","KRU04871","מנהיג ונשיא","מקום");
assertRejectedPair("KRU04926","KRU04928","מין חולי בעין","מוץ");
assertRejectedPair("KRU05060","KRU05061","האח!","צער");
assertRejectedPair("KRU05113","KRU05114","יושב בדירה","גר");
assertRejectedPair("KRU05145","KRU05146","שמא, אולי","עובדה");
assertRejectedPair("KRU05203","KRU05204","שמחה","כאב דוקר בעין");
assertRejectedPair("KRU05234","KRU05235","זֵר","רפת");
assertRejectedPair("KRU05682","KRU05683","כראוי","אוגן, שפה לכלי");
assertRejectedPair("KRU05714","KRU05715","עלה התמר","שם מקום");
assertRejectedPair("KRU05777","KRU05778","זה, זאת","איזה?");
assertRejectedPair("KRU05954","KRU05955","קבל הנאה ותועלת","פיעל, הֶהֱנָה הפ׳, גרם הנאה");
assertRejectedPair("KRU06019","KRU06020","נציב","אצטדין למרוץ");
assertRejectedPair("KRU14875","KRU14876","עשה ערימה, גדש","התחכם, עשה בערמה");
assertRejectedPair("KRU14875","KRU14876","עשה ערימה, גדש","נעשה חכם");
assertRejectedPair("KRU17544","KRU17546","נקפא ונקרש","עי׳ קִיפָה. ספרא שמיני פרק ג׳ פרשה ד׳: צירן ורוטבן ואת הקפה שלהן.");
assertRejectedPair("KRU04988","KRU04989","נורא","מורא ופחד");
assertRejectedPair("KRU04995","KRU04996","ירא","מורא ופחד");
assertRejectedPair("KRU07107","KRU07108","נחש","כנוי");
assertRejectedPair("KRU07811","KRU07812","אדם שאין להבחין בו אם זכר הוא או נקבה","גוף מתנועע מעצמו");
assertRejectedPair("KRU08011","KRU08012","משמר, מצפה","טריינוס קיסר רומי");
assertRejectedPair("KRU08391","KRU08392","הספיד","תקע והריע");
assertRejectedPair("KRU09012","KRU09013","כאשר","כלי חרס עגול");
assertRejectedPair("KRU09355","KRU09356","כפה בבנין","אבן");
assertRejectedPair("KRU09623","KRU09624","נעשה חוור","התבייש");
assertRejectedPair("KRU10892","KRU10893","מוֹרָא שָׁמַיִם יראת אלהים","שוטה (בל׳ יונית)");
assertRejectedPair("KRU11989","KRU11990","נוהג היה לומר","פנינה, אבן טובה.");
assertRejectedPair("KRU12328","KRU12329","הִבִּיט ·– האיר","צף וצמח");
assertRejectedPair("KRU12489","KRU12490","אמר, דיבר","היה ישן ונרדם");
assertRejectedPair("KRU13083","KRU13084","ניטל ממנו האיסור","נשר ונפל");
assertRejectedPair("KRU13253","KRU13254","הניע והסיע","שטה מדרך הישר");
assertRejectedPair("KRU05469","KRU05471","שורה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.");
assert.equal(ctx.HebrewMeaningConsolidation.reviewedNonSynonymPairs.size,336,'all source-reviewed Hebrew non-synonym decisions must be registered');
assertRejectedPair("KRU00321","KRU00322","אהלות.","מין צמח");
assertRejectedPair("KRU06654","KRU06655","חגיגה.","חג הסוכות");
assertRejectedPair("KRU06654","KRU06655","חגיגה.","קרבן");
assertRejectedPair("KRU02327","KRU02328","ברוך השם; בעזרת השם.","וב״ש ברוך הוא וברוך שמו.");
assertRejectedPair("KRU03144","KRU03145","בעל תשובה; בעלי תריסין.","וב״ל ע״ת בין עשה תשובה ובין לא עשה תשובה.");
assertRejectedPair("KRU07748","KRU07749","טהרות.","נפ׳,·– נִטְהַר נעשה טהור");
assertRejectedPair("KRU07748","KRU07750","טהרות.","היה בהיר");
assertRejectedPair("KRU07748","KRU07750","טהרות.","היה טהור");
assertRejectedPair("KRU07748","KRU07750","טהרות.","פנה והלך");
assertRejectedPair("KRU07748","KRU07751","טהרות.","עצם פני הדבר");
assertRejectedPair("KRU00001","KRU00002","אל ארך אפים.","אין אומרים אל ארך אפים.");
assertRejectedPair("KRU16632","KRU16633","קאמר.","(מלה שלא ניתנה להתרגם, באה בראש הבינוני הארמי)");
assertRejectedPair("KRU14875","KRU14876","עשה ערימה, גדש","כנ״ל. מכות כ״ג ע״ב: ודילמא איערומא מיערמא.");

assertRejectedPair("KRU06415","KRU06416","כנ״ל 1. ירוש׳ בר׳ פ״ט י״ג ע״ג: אין עבר ההן זיקא בכסיל מחריב העולם.","חיבור וקישור");
assertRejectedPair("KRU06415","KRU06416","כנ״ל 1. ירוש׳ בר׳ פ״ט י״ג ע״ג: אין עבר ההן זיקא בכסיל מחריב העולם.","חיוב, התחייבות");
assertRejectedPair("KRU06415","KRU06416","כנ״ל 2. תענ׳ כ״ד ע״א: נשב זיקא.","חיבור וקישור");
assertRejectedPair("KRU06415","KRU06416","כנ״ל 2. תענ׳ כ״ד ע״א: נשב זיקא.","חיוב, התחייבות");


assertRejectedPair("KRU07526","KRU07528","כנ״ל 4. סוכה ע״ב ע״א: כפת תמרים אימא חרותא.","יצאנית");
assertRejectedPair("KRU10281","KRU10282","לכאורה.","הנה והנה, לכאן ולכאן");
assertRejectedPair("KRU10281","KRU10283","לכאורה.","עסיס צמח המשמש לצבע");
assertRejectedPair("KRU13242","KRU13425","פיעל, כנ״ל 1. ע״ז פ״ג מ״ז: סיידה וכיירה וכו׳.","שיד");
assertRejectedPair("KRU13242","KRU13425","פיעל, כנ״ל 1. ע״ז פ״ג מ״ז: סיידה וכיירה וכו׳.","מין סם להשיר את השערות");
assertRejectedPair("KRU18492","KRU18493","׳ שביעית.","לקח בשבי");
assertRejectedPair("KRU00336","KRU00337","אומר, אומרים.","הוא");
assertRejectedPair("KRU00336","KRU00337","אומר, אומרים.","ההוא");
assertRejectedPair("KRU04719","KRU04720","דברים.","זאב");
assertRejectedPair("KRU05575","KRU05576","הוה אמינא.","שם האות החמישית באלף־בית");
assertRejectedPair("KRU05761","KRU05762","השם יתברך.","שם האות החמישית באלפבית");
assertRejectedPair("KRU06755","KRU06756","חולין.","התאים (החג) ליום מסויים");
assertRejectedPair("KRU06755","KRU06756","חולין.","היה שייך, התיחס, הוטל");
assertRejectedPair("KRU06755","KRU06756","חולין.","היה מתוק");
assertRejectedPair("KRU06755","KRU06758","חולין.","ימי המעשה");
assertRejectedPair("KRU08437","KRU08438","ידים.","רגל הקדמית בבע״ח");
assertRejectedPair("KRU08452","KRU08454","יהושע.","מלת קריאה לצער");
assertRejectedPair("KRU08484","KRU08485","יורה דעה.","האות העשירית שבאלפבית");
assertRejectedPair("KRU09013","KRU09016","כלי חרס עגול","כדאמרינן, כדאיתמר.");
assertRejectedPair("KRU09076","KRU09077","כולו.","חלון קטן, אשנב");
assertRejectedPair("KRU09434","KRU09435","כלומר.","כעס");
assertRejectedPair("KRU09888","KRU09889","כתובות.","חבורה");
assertRejectedPair("KRU10317","KRU10318","לית מאן דפליג; למאן דאמר.","שם האות הי״ב באלפבית");
assertRejectedPair("KRU12469","KRU12470","נוטריקון.","החריד");
assertRejectedPair("KRU14131","KRU14138","עדיות.","סמרטוט לבדיקת הנדה");
assertRejectedPair("KRU14183","KRU14184","עובדיה.","שק");
assertRejectedPair("KRU14183","KRU14184","עובדיה.","קמט, כפל");
assertRejectedPair("KRU14788","KRU14789","ערכין.","מין עוף דורס");
assertRejectedPair("KRU19949","KRU19950","תנחומא.","הניח, הקיל, הביא רוחה");
assertRejectedPair("KRU19949","KRU19951","תנחומא.","נאנח");
assertRejectedPair("KRU20061","KRU20062","תרגום.","האכיל אתרוגים");
assertRejectedPair("KRU20061","KRU20063","תרגום.","עשה את הדבר מבהיק");
assertRejectedPair("KRU00537","KRU00538","עי׳ עוּר. ירוש׳ ע״ז פ״ב מ׳ ע״ד: אור דשערין.","אש");
assertRejectedPair("KRU00537","KRU00538","עי׳ עוּר. ירוש׳ ע״ז פ״ב מ׳ ע״ד: אור דשערין.","ערב");
assertRejectedPair("KRU00558","KRU00559","[אוּרֵיה] עי׳ עוּר. ירוש׳ שבי׳ פ״ג ל״ד ע״ד: אנא חמית משך דחיוי עבד אורי וכו׳.","שם אמורא");
assertRejectedPair("KRU00697","KRU00699","איתא.","ירוש׳ עיר׳ פ״ג כ״א ע״ב: אי אידא אי אידא.");
assertRejectedPair("KRU00697","KRU00699","איתא.","לא, אין");
assertRejectedPair("KRU00697","KRU00699","איתא.","מכי׳ מס׳ דפסחא ו׳ ח׳: אי ביום ההוא יכול מבעוד יום.");
assertRejectedPair("KRU00697","KRU00699","איתא.","או");
assertRejectedPair("KRU00697","KRU00700","איתא.","מה״ת, או");
assertRejectedPair("KRU03212","KRU09687","ירוש׳ חגי׳ א׳ ע״ה ע״ד: מעשה בר׳ יוחנן בן ברוקה ור״א חסמא וכו׳ והקבילו ר׳ יהושע בבקיעין ועי׳ פְּקִיעִין.","(נוסף לשמות כמה מקומות בארץ ישראל)");
assertRejectedPair("KRU18803","KRU18805","חימם","1) עי׳ הִשְׁחִין. כת׳ י׳ ע״ב: תמרי משחנן וכו׳. 2) דגר");
assertRejectedPair("KRU19032","KRU19033","יסוד, מסד","ששה");
assertRejectedPair("KRU19306","KRU19307","רבית","מדה וגבול");
assertRejectedPair("KRU19444","KRU19445","הזוקף את השער","מתח והושיט");
assertRejectedPair("KRU19489","KRU19490","נתרגל ונסתגל","1) עי׳ אַשְׁרֵשׁ. תרג׳ תה׳ פ׳ י׳ (ותשרש שרשיה): ושרשתא שורשיהון. 2) עקר מן השורש");
assertRejectedPair("KRU19935","KRU19936","מיץ, עסיס","עיקר, שארית");
assertRejectedPair("KRU19960","KRU19961","שנינו במשנה","עשן");
assertRejectedPair("KRU19960","KRU19961","שנינו במשנה","ריח רע <");
assertDeferredPair("KRU03032","KRU03041","י׳, כנ״ל. כלי׳ פב״ד מ״ו: שלש בססיות הן; במ״ר י׳: יש להם קופליות מלמעלן ובסיסיות מלמטן.","עי׳ בְּסִיסִית. כלי׳ פכ״ד מ״ו: שלש בססיות הן.");
assertDeferredPair("KRU03136","KRU03138","בערב שבת.","ב״ה בערב שבת בין השמשות.");
assertDeferredPair("KRU03979","KRU03980","גזירה לגזירה.","ל״ג גזירה לגזירה לא גזרינן.");
assertDeferredPair("KRU12079","KRU12080","עי׳ מְרַע. תרג׳ דהי״ב י״ח ל״ג (החליתי): אתמרעית.","תרג׳ יב״ע בר׳ י״ח א׳: מרע מכיבא. ועי׳ שְׁכִיב מְרַע.");
assertDeferredPair("KRU13129","KRU13134","עי׳ הִסְבִּיר פָּנִים. תרג׳ איכה ה׳ י״ב (פני זקנים לא נהדרו): אפי סביא לא סברו.","עי׳ סֵבֶר פָּנִים. ויק״ר פ״ה: סבר אפוי דר׳ יודן.");
assertDeferredPair("KRU19026","KRU19092","זיבת ליחה","ליחה האדוקה במעיים");
assertDeferredPair("KRU03025","KRU03026","כתוב׳ ק״ד ע״א: דמדליא ובסים אוירא; ר״ה כ״א ע״א: בסים תבשילא דבבלאי ביומא רבא דמערבא; תרג׳ יב״ע במדבר ל״ג כ״ח: דבסימין.","יין שנחמץ");
assertDeferredPair("KRU06489","KRU06491","עי׳ זָמַם. תרג׳ יב״ע בר׳ י״ג ז׳: הוון זממין בעירהון; שם דב׳ כ״ה כ׳ (לא תחסום שור): לא תזממון פום תורא. אֵזֵּים אפ׳, עי׳ הֵזִים ( זָמַם ). ב״ק ע״ג: דאפכינהו ואזמינהו. אִתְּזַם, אִתְּזוֹם אתפ׳ עי׳ נִזְדַּמֵּם (זָמַּם). שם: אטבוחה דקא מיתזמי איתזום. אִתְזְמִים אתפ׳ נדהם תרג׳ יש׳ כ״ט ט׳ (השתעשעו): אתזמימו.","כנ״ל 2. תרג׳ יש׳ ל״ז כ״ט (ומתגי בשפתיך): וזמם בשפוותך; שבת קי״א ע״ב: קיטרא דזממא.");
assertDeferredPair("KRU17544","KRU17546","עי׳ נִכְפָּה 1. (כפה) ירוש׳ נד׳ פ״ח מ׳ ע״ג: דרגש נזקפת ואינה ניקפת.","עי׳ קִיפָה. ספרא שמיני פרק ג׳ פרשה ד׳: צירן ורוטבן ואת הקפה שלהן.");
assert.equal(ctx.HebrewMeaningConsolidation.deferredSynonymPairs.size,24,'all ambiguous Hebrew source pairs must remain explicitly deferred');
assertDeferredPair('KRU12499','KRU12500',"התרומם","התנופף ברוח");
assertRejectedPair("KRU04583","KRU04584","שם מקום","מה שנגרד מהכלי");
assertRejectedPair("KRU04970","KRU04973","נתרגל","1) דרך ודרס");
assertRejectedPair("KRU05145","KRU05146","שמא, אולי","מכסה");
assertRejectedPair("KRU05228","KRU05229","מגודלים","מוט כפול");
assertRejectedPair("KRU05234","KRU05235","זֵר","דירה");
assertRejectedPair("KRU05469","KRU05470","דור","מין אבן טובה");
assertRejectedPair("KRU05469","KRU05470","שורה","מין אבן טובה");
assertRejectedPair("KRU05469","KRU05470","מדורה","מין אבן טובה");
assertRejectedPair("KRU05469","KRU05471","דור","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.");
assertRejectedPair("KRU05469","KRU05471","דור","פסח׳ כ״ו ע״א: אסא דרא.");
assertRejectedPair("KRU05470","KRU05471","מין אבן טובה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.");
assertRejectedPair("KRU05470","KRU05471","מין אבן טובה","פסח׳ כ״ו ע״א: אסא דרא.");
assertRejectedPair("KRU05870","KRU05871","תרג׳ מש׳ כ״ג ז׳ (כן הוא): הכן הוא.","הזמנה, התכוננות");
assertRejectedPair("KRU05870","KRU05871","תרג׳ מש׳ כ״ג ז׳ (כן הוא): הכן הוא.","ציון הדרכים לערי מקלט");
assertRejectedPair("KRU06294","KRU06295","קטן","שם אמוראים");
assertRejectedPair("KRU06396","KRU06397","שם אמורא","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <");
assertRejectedPair("KRU06396","KRU06397","זמן","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <");
assertRejectedPair("KRU06396","KRU06397","פעם …","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <");
assertRejectedPair("KRU06415","KRU06416","נאד","חיבור וקישור");
assertRejectedPair("KRU06415","KRU06416","נאד","חיוב, התחייבות");
assertRejectedPair("KRU06415","KRU06416","כבל","חיבור וקישור");
assertRejectedPair("KRU06415","KRU06416","כבל","חיוב, התחייבות");
assertRejectedPair("KRU06613","KRU06614","דוד","שמות אמוראים");
assertRejectedPair("KRU06976","KRU06977","מסביב","תפוח");
assertRejectedPair("KRU06976","KRU06977","מסביב","פעמון");
assertRejectedPair("KRU07059","KRU07060","שטף","שם עיר בארץ ישראל");
assertRejectedPair("KRU07060","KRU07061","שם עיר בארץ ישראל","שבת נ״ט ע״א: חיפה דמליח ולא קמיח ולא עפיץ.");
assertRejectedPair("KRU07124","KRU07125","מתוק","חומץ");
assertRejectedPair("KRU07125","KRU07127","חומץ","חול");
assertRejectedPair("KRU07125","KRU07127","חומץ","מין עוף");
assertRejectedPair("KRU07154","KRU07155","תרג׳ ירוש׳ בר׳ ט״ז ז׳ (שור): חלוצא; יב״ע שם שם י״ד (ברד): חלוצה.","אלמנה שהיבם שלה מאן לקחתה וחלצה לו נעלו כדין");
assertRejectedPair("KRU07219","KRU07220","נצר","הפך");
assertRejectedPair("KRU07219","KRU07220","גומא","הפך");
assertRejectedPair("KRU07568","KRU07569","הכריז חרם ונדוי","הקדיש");
assertRejectedPair("KRU07568","KRU07569","פרס רשת","הקדיש");

assertRejectedPair("KRU03133","KRU03135","פנה והסיר","פער פיו");
assertRejectedPair("KRU03293","KRU03294","שם אבן טובה","אבות פ״ד מ״ח: ר׳ יוחנן בן ברוקא אמר כל המחלל; עיר׳ פ״ח מ״ב: ברוקה.");
assertRejectedPair("KRU03441","KRU03442","אדם","בשורה");
assertRejectedPair("KRU03530","KRU03531","זמן קצוב, הנקודה שממנו מתחיל או גומר דבר","שם מקום");
assertRejectedPair("KRU03545","KRU03546","נבחר","שם צמח");
assertRejectedPair("KRU03634","KRU03691","שם איש","צָבור");
assertRejectedPair("KRU03660","KRU03661","בא בשנים","קלע וסבך חוטים או שערות וכדומה");
assertRejectedPair("KRU03862","KRU03863","גדוד","מעפורת, אדרת שמתכסים בה להנצל מאבק");
assertRejectedPair("KRU03887","KRU03888","1) גוף","נחזור לעניננו (בתלמוד: אחרי שהופסק הענין ע״י שקלא וטריא) a talmudical term גוּפא used for taking up a text or subject after an interruption by a discussion: returning to our subject | גוּפא <");
assertRejectedPair("KRU03937","KRU03938","שם עוף טורף","אוצר, גנזך");
assertRejectedPair("KRU04071","KRU04072","גר","נואף");
assertRejectedPair("KRU04120","KRU04121","שנולד בזמן אחד","קנה, סוף, בד נבוב");
assertRejectedPair("KRU04120","KRU04121","שנולד בזמן אחד","שם עצם פרטי");
assertRejectedPair("KRU04172","KRU04173","בעל אחות האשה","צד, שכנות");
assertRejectedPair("KRU04172","KRU04173","בעל אחות האשה","בהשאלה: דרך, אופן");
assertRejectedPair("KRU04185","KRU04186","חיבוק","זר, מסגרת");
assertRejectedPair("KRU04185","KRU04186","סתימה","זר, מסגרת");
assertRejectedPair("KRU04202","KRU04203","מין חולי","שתיל");
assertRejectedPair("KRU04202","KRU04203","מין חולי","תוצאה (מה שיוצא מדבר)");
assertRejectedPair("KRU04312","KRU04313","שם מדינה (בחצי אי אזיא)","התגלות");
assertRejectedPair("KRU04383","KRU04384","שלם","החלט");
assertRejectedPair("KRU04383","KRU04384","כליל","כלייה");
assertRejectedPair("KRU04383","KRU04384","כליל","החלט");
assertRejectedPair("KRU04389","KRU04390","גמל","שם מקום");
assertRejectedPair("KRU04389","KRU04390","גמל","יומא י״ח ע״א: יהושע בן גמלא.");
assertRejectedPair("KRU04389","KRU04390","צמד","שם מקום");
assertRejectedPair("KRU04389","KRU04390","צמד","יומא י״ח ע״א: יהושע בן גמלא.");
assertRejectedPair("KRU04389","KRU04390","גשר צר","שם מקום");
assertRejectedPair("KRU04389","KRU04390","גשר צר","יומא י״ח ע״א: יהושע בן גמלא.");
assertRejectedPair("KRU04435","KRU04436","זנב","מרמה");
assertRejectedPair("KRU04579","KRU04580","גרעין החרוב","אשה שנתיהדה");
assertDeferredPair("KRU03025","KRU03026","חמוץ,","יין שנחמץ");
assertDeferredPair("KRU04460","KRU04461","טמון, שמור","אוצר");
assertRejectedPair("KRU07944","KRU07945","טיפה","שם אמורא");
assertRejectedPair("KRU08328","KRU08329","עלה","דפיקה");
assertRejectedPair("KRU08328","KRU08329","עלה","שם מקום");
assertRejectedPair("KRU08643","KRU08644","יכול אני","אחד מלגיונות הרומאים");
assertRejectedPair("KRU08991","KRU08992","חלת דבש","שם מקום");
assertRejectedPair("KRU09350","KRU09351","שבלים קלויות","בגדי פשתן");
assertRejectedPair("KRU10028","KRU10029","כלי צמר","מין כלי קטן");
assertRejectedPair("KRU10061","KRU10062","מדת הלח","תוס׳ יומא ב׳ ז׳: שמעון בן לוגא (שהש״ר ג׳ ו׳: לוגה).");
assertRejectedPair("KRU10611","KRU10612","חנם","מזיגה, תמיסה");
assertRejectedPair("KRU10727","KRU10728","מהיכן, מנין?","מתנה");
assertRejectedPair("KRU10864","KRU10865","מוץ","מוֹצָאֵי יוֹם טוֹב לילה שאחרי תום החג");
assertRejectedPair("KRU10864","KRU10865","מקום סמוך לירושלים","מוֹצָאֵי יוֹם טוֹב לילה שאחרי תום החג");
assertRejectedPair("KRU11788","KRU11790","ערב יום","טוב ומעולה");
assertRejectedPair("KRU07635","KRU07636","רופף","זמם");
assertRejectedPair("KRU08375","KRU08376","יפה, טוב","יופי");
assertRejectedPair("KRU08722","KRU08736","ביסס ובנה","1) חבש");
assertRejectedPair("KRU09359","KRU09360","השתחויה","1) בנין בצורת קשת, קמרון");
assertRejectedPair("KRU09399","KRU09400","מלתעה","דְאַקְלִידָא שן המפתח");
assertRejectedPair("KRU11779","KRU11780","ממין, מסוג, תמצית","מין פרי");
assertRejectedPair("KRU12454","KRU12455","יפה, נאה","בארץ ישראל");
assertRejectedPair("KRU12461","KRU12462","כסא אורג","פ״מ ס״ז ע״א: את ונוולא אחי.");
assertRejectedPair("KRU12496","KRU12497","האות הי״ד בא״ב","דג");
assertRejectedPair("KRU12831","KRU12833","הבעיר אש בתנור","עלה");
assertRejectedPair("KRU13124","KRU13125","היה שבֵע","צבה, נעשה נפוח");
assertRejectedPair("KRU13106","KRU13613","זקנה","מצפה");
assertRejectedPair("KRU13106","KRU13613","זקנה","צפיה, תקוה");
assertRejectedPair("KRU13667","KRU13668","כסא","שכר");
assertRejectedPair("KRU13830","KRU13835","ארוחה, משתה","עונש");
assertRejectedPair("KRU14885","KRU14887","שפשף את הגרון","הועיד, הזמין");
assertRejectedPair("KRU14958","KRU14959","נטלטל ממקום למקום","בלה מזוקן");
assertRejectedPair("KRU15180","KRU15181","נוח","1) נתרבה");
assertRejectedPair("KRU15437","KRU15439","בור","פרי");
assertRejectedPair("KRU15437","KRU15439","בור","תועלת, הנאה, שימוש");
assertRejectedPair("KRU04995","KRU04996","ירא","אלהות, יראה");
assertRejectedPair("KRU05469","KRU05471","שורה","פסח׳ כ״ו ע״א: אסא דרא.");
assertRejectedPair("KRU05469","KRU05471","מדורה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.");
assertRejectedPair("KRU05469","KRU05471","מדורה","פסח׳ כ״ו ע״א: אסא דרא.");
assertRejectedPair("KRU09355","KRU09356","כפה בבנין","אבן טובה");
assertRejectedPair("KRU09355","KRU09356","כפה בבנין","חוף");
assertRejectedPair("KRU09355","KRU09356","גובה הגל","אבן");
assertRejectedPair("KRU09355","KRU09356","גובה הגל","אבן טובה");
assertRejectedPair("KRU09355","KRU09356","גובה הגל","חוף");
assertDeferredPair("KRU10360","KRU10151","תמיד, בכל אופן","ירוש׳ גיט׳ פ״ד מ״ו ע״ב: לצמיתות – לחולטנית (ובדפוס ויניציא רפ״ג: לחולטנות).");
assertDeferredPair("KRU10360","KRU10151","עדיין, בכל זאת","ירוש׳ גיט׳ פ״ד מ״ו ע״ב: לצמיתות – לחולטנית (ובדפוס ויניציא רפ״ג: לחולטנות).");
assertDeferredPair("KRU04997","KRU04995","עי׳ זַחְלָא. פסיק׳ זכור כ״ו ע״א: דחלא.","ירא");
assertRejectedPair("KRU09069","KRU09070","שמות אמוראים","חול׳ מ״ט ע״א; ישמעאל כהנא מסייע כהני.");
assertRejectedPair("KRU09399","KRU09400","שן בכלל","דְאַקְלִידָא שן המפתח");
assertRejectedPair("KRU09623","KRU09624","ירד מערכו","התבייש");
assertRejectedPair("KRU09623","KRU09624","בייש","התבייש");
assertRejectedPair("KRU13083","KRU13084","ביטל את האיסור, לא נהג איסור","נשר ונפל");
assertRejectedPair("KRU13083","KRU13084","הפקיר","נשר ונפל");
assertRejectedPair("KRU13083","KRU13085","ניטל ממנו האיסור","נתפורר ונפל");
assertRejectedPair("KRU13083","KRU13085","ביטל את האיסור, לא נהג איסור","נתפורר ונפל");
assertRejectedPair("KRU13083","KRU13085","הפקיר","נתפורר ונפל");
assertRejectedPair("KRU13282","KRU13283","נתעוור, נסתמא","שם");
assertRejectedPair("KRU14548","KRU14549","הכלים, ציער","נכנע");
assertRejectedPair("KRU14778","KRU14779","הלך סחור סחור","בא בעלילה");
assertRejectedPair("KRU14778","KRU14779","הערים","בא בעלילה");
assertRejectedPair("KRU15499","KRU15500","נתרחק","חילק");
assertRejectedPair("KRU15499","KRU15500","נתרחק","היה מחולק בדעות");
assertRejectedPair("KRU15499","KRU15500","נסע בספינה","חילק");
assertRejectedPair("KRU15499","KRU15500","נסע בספינה","היה מחולק בדעות");
assertRejectedPair("KRU15499","KRU15500","שבת","חילק");
assertRejectedPair("KRU15499","KRU15500","שבת","היה מחולק בדעות");
assertRejectedPair("KRU15499","KRU15500","דחה, הסיח את הדעת","חילק");
assertRejectedPair("KRU15499","KRU15500","דחה, הסיח את הדעת","היה מחולק בדעות");
assertRejectedPair("KRU15510","KRU15511","בעל חי בתחלת ימי בגרותו","מין בגד");
assertRejectedPair("KRU15723","KRU15724","חיתוך","בריכה");
assertRejectedPair("KRU15723","KRU15724","חוט נפרד","בריכה");
assertRejectedPair("KRU15849","KRU15850","הצמיח צמח","שיכל (את הידים)");
assertRejectedPair("KRU16157","KRU16159","שנַים","נִיפּוּלָה, פַּת נִיפּוּלִין לחם המתפורר");
assertRejectedPair("KRU16285","KRU16286","עשה מזהיר ומבהיק","הבין");
assertRejectedPair("KRU16338","KRU16339","יצק","ירא");
assertRejectedPair("KRU16400","KRU16401","חלק <","צלילות הדעת");
assertRejectedPair("KRU16603","KRU16604","איבה","נחר");
assertRejectedPair("KRU16831","KRU16832","הניח, השאיר","עמד, היה קיים");
assertRejectedPair("KRU16831","KRU16832","הציג, שם","עמד, היה קיים");
assertRejectedPair("KRU17029","KRU17030","בוצר ענבים","אשכול שעומד ליקטף");
assertRejectedPair("KRU17222","KRU17223","עיר־חוף בצפון א״י","מעיר קיסרי");
assertRejectedPair("KRU17539","KRU17540","דייק ביותר","כנ״ל 3. פס׳ ק״י ע״ב: כל דקפיד קפדי בהדיה. אִיקְּפַד, אִיתְקְפַד אתפ׳, 1) נתכווץ ונתקצר");
assertRejectedPair("KRU17635","KRU17636","כובס","מבצר");
assertRejectedPair("KRU17636","KRU17637","מבצר","חולי קושי הנשימה");
assertRejectedPair("KRU18103","KRU18104","כיבס וניקה","נסמך, בטח");
assertDeferredPair("KRU08098","KRU08099","נתבולל, נבלע","טבע ונשקע");
assertDeferredPair("KRU09012","KRU09013","מעוגל","כלי חרס עגול");
assertDeferredPair("KRU09584","KRU09585","התקבץ והתכנס","קיבץ");
assertDeferredPair("KRU11392","KRU11393","הוריד, כפף","השפיל");
assertDeferredPair("KRU13087","KRU13089","היה לבעל מום","פַּעל, טימא");
assertDeferredPair("KRU13946","KRU13947","נהפך ונשתנה","העביר");
assertDeferredPair("KRU16045","KRU16046","התפנק והתעדן","פינק");
assertDeferredPair("KRU17781","KRU17782","גרד","התגרד");
assertRejectedPair("KRU18339","KRU18341","הלקה ברצועה","רצע וניקב במרצע");
assertRejectedPair("KRU18712","KRU18713","1) נשב, נישוב","נשמט");
assertRejectedPair("KRU18803","KRU18804","חימם","הדליק");
assertRejectedPair("KRU18937","KRU18938","עובר אורח","אורחה");
assertRejectedPair("KRU18937","KRU18938","עובר אורח","שארי בשר, קרובים");
assertRejectedPair("KRU19032","KRU19033","יסוד","שש");
assertRejectedPair("KRU19306","KRU19307","רבית","יחס, מנה, גבול");
assertRejectedPair("KRU19444","KRU19445","קרצף, סרק","מתח");
assertRejectedPair("KRU19935","KRU19936","מיץ","שארית, פסולת");
assertRejectedPair("KRU19960","KRU19961","איתא במשנה","עשן, קיטור");
assertRejectedPair("KRU19960","KRU19961","איתא במשנה","צחנה, ריח רע");
assertRejectedPair("KRU19991","KRU19993","נעשה נפוח, צבה","הבריא");
assertDeferredPair("KRU01084","KRU01085","איתא; איתמר.","יש");
assertRejectedPair("KRU00161","KRU00162","עוגן","עי׳ בָּאיָין. תנח׳ בוב׳ אמור כ״ז: מי שהוא יוצא ואגוז בידו הכל יודעים שהוא נוצה.");
assertRejectedPair("KRU00206","KRU00360","כנ״ל. ב״מ ע״ז ע״א: אוגיר אגורי.","גל");
assertRejectedPair("KRU02052","KRU02053","שדרכו להאריך","עי׳ אַרְכוֹן. ב״ב קס״ד ע״ב: בשנת פלוני ארכן.");
assertRejectedPair("KRU02628","KRU02629","חיות הבית","עי׳ בָּיְיתוֹס. תוס׳ יומא א׳ י״ד: מרתא בת בייתות.");
assertRejectedPair("KRU02813","KRU02814","מין אגס","עי׳ בְּכָא. ברכ׳ ה׳ ע״ב: חזייה דהוה בכי ר׳ אליעזר.");
assertRejectedPair("KRU02814","KRU02815","עי׳ בְּכָא. ברכ׳ ה׳ ע״ב: חזייה דהוה בכי ר׳ אליעזר.","ע״ז י״א ע״ב: יריד שבעין בכי; מעשרות ה׳ ח׳: שום בעל בכי.");
assertRejectedPair("KRU03406","KRU03408","בשודא דדייני, בשבועה דאורייתא.","ט״ש צא״ת בור שחת, דומא טיט היון, שאול צלמות, ארץ תחתית.");
assertRejectedPair("KRU03634","KRU03691","שם איש","עי׳ גָּדַשׁ 1. ב״ק פ״ו מ״ג: המגדש בתוך שדה חבירו שלא ברשות.");
assertRejectedPair("KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","בור");
assertRejectedPair("KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","מקום גבוה, גובה");
assertRejectedPair("KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","גוף, חתיכה");
assertRejectedPair("KRU04512","KRU04514","הקיף","עי׳ גִּפֵּף 1. סנה׳ פ״ב ע״ב: גפתה לאמא.");

function assertCrossReferencePair(a,b,word,display){
 const records=ctx.HEBREW_DICTIONARY.entries.filter(entry=>[a,b].includes(entry.rid));
 assert.equal(records.length,2, 'both source records for '+a+'/'+b+' must exist');
 const groups=merge([{word,records}],word);
 const group=groups.find(g=>g.items.some(item=>item.e.rid===a)&&g.items.some(item=>item.e.rid===b));
 assert(group, 'the exact source-backed cross-reference '+a+'/'+b+' should consolidate');
 assert.equal(group.text,display, 'the cross-reference should display the attested lexical meaning');
 assert(ctx.HebrewMeaningConsolidation.reviewedSenseSegmentPairRefs.has([a,b].sort().join('|')));
}
assertCrossReferencePair('KRU10149','KRU02874','לְחוֹד','לבד, בפני עצמו, בפני עצמם');
assertCrossReferencePair('KRU03031','KRU03030','בָּסִיס','יסוד, כֵּן');
assertCrossReferencePair('KRU03534','KRU03537','גְּבוּרָא','גבורה');
assertCrossReferencePair('KRU03663','KRU03665','גַּדֵּל','גידל, חינך');
assertCrossReferencePair('KRU04512','KRU04514','גפף','חיבק');
assertCrossReferencePair('KRU10709','KRU11527','מַה נַּפְשְׁךָ','כרצונך, בין כך ובין כך');

console.log('PASS: shared Hebrew meaning consolidation preserves exact source wording, labels, source records, and phrase boundaries.');
