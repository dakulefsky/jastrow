(function(root){
 'use strict';
 const normalize=value=>root.HebrewLookup.normalize(String(value||''));
 const labelKey=value=>normalize(String(value||'').replace(/\b\d+\b/g,'').trim());

 const homonymNumber=value=>{
  const text=String(value||'').trim(),sup=text.match(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/);
  if(sup)return Number([...sup[0]].map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)).join(''));
  const arabic=text.match(/(?:^|\s)(\d+)$/);
  if(arabic)return Number(arabic[1]);
  const roman=text.match(/(?:^|\s)(I{1,3}|IV|V|VI|VII|VIII|IX|X)$/i);
  if(roman)return ({I:1,II:2,III:3,IV:4,V:5,VI:6,VII:7,VIII:8,IX:9,X:10})[roman[1].toUpperCase()]||null;
  return null;
 };
 const homonymCompatible=(a,b,knownNumbers)=>{
  if(a!==null&&b!==null)return a===b;
  if(a===null&&b===null)return true;
  return (knownNumbers?.size||0)<=1;
 };

 const dictionaryHomonymsByForm=new Map();
 for(const entry of root.HEBREW_DICTIONARY?.entries||[])for(const form of [entry.word,...(entry.alt||[])]){
  const key=normalize(form),number=homonymNumber(form);
  if(!key||number===null)continue;
  if(!dictionaryHomonymsByForm.has(key))dictionaryHomonymsByForm.set(key,new Set());
  dictionaryHomonymsByForm.get(key).add(number);
 }
 // Exact Hebrew alternatives may be listed in a different order by the
 // source records. Normalize punctuation and order only; preserve word order
 // within each phrase and never infer synonyms from shared words.
 const canonicalMeaningKey=value=>[...new Set(String(value||'').split(/[;,]/).map(normalize).filter(Boolean))].sort().join(' | ');
 const splitAlternatives=value=>{
  const out=[];let current='',depth=0;
  for(const ch of String(value||'')){
   if(ch==='(')depth++;
   else if(ch===')')depth=Math.max(0,depth-1);
   if((ch===','||ch===';')&&depth===0){if(normalize(current))out.push(current.trim());current='';}
   else current+=ch;
  }
  if(normalize(current))out.push(current.trim());
  return out;
 };
 const itemMeaning=item=>item.displayMeaning||item.p.meaning||item.p.text||'';
 // Each approved synonym is scoped to exact source records and exact Hebrew glosses.
 // Similar wording alone never merges Hebrew senses.
 const reviewedSynonymPairs=new Set([
  // These are source-specific equivalences reviewed against the original Hebrew definitions.
  ['KRU03116','KRU15803','מי שמפקידין אצלו','נאמן, שומר'],
  ['KRU03661','KRU03664','קלע וסבך חוטים או שערות וכדומה','עשה מעשה גדיל, קלע'],
  ['KRU06890','KRU06892','שנה, עשה שוב','שב ועשה'],
  ['KRU07618','KRU07619','כהה','תרג׳ עמ׳ ה׳ כ׳ (חושך יום ה׳): חשוך יומא דעתיד למיתי.'],
  ['KRU15532','KRU15533','העריץ ועבד לאלהות','עבד לאלהות'],
  ['KRU15825','KRU15827','נבקע','נפקע'],
  ['KRU02835','KRU02882','השחית','שחק, קילקל'],
  ['KRU14546','KRU16290','על אחריותי','אני מקבל עלי את האחריות'],
  ['KRU15796','KRU15797','ביקע, הפריד','חילק'],
  ['KRU00145','KRU04650','בהזדמנות','על ידי המשך הדבור, דרך אגב'],
  ['KRU02736','KRU02892','מקום הבליעה בגרון','פנים הגרון'],
  // KRU09162 / KRU09163: same straightening sense; the latter retains additional distinct senses.
  ['KRU09162','KRU09163','עשה ישר ומכוון','1) עשה ישר']
 ].map(([a,b,x,y])=>{
  const ids=[a,b].sort().join('|'),glosses=[normalize(x),normalize(y)].sort().join(' | ');
  return ids+'::'+glosses;
 }));
 // Source-reviewed false positives for the candidate queue. This registry never changes runtime meanings.
 const reviewedNonSynonymPairs=new Map([


  ["KRU02691","KRU02692","ירוש׳ שבי׳ פ״ו ל״ו ע״ג: ביריי רבתא.","שם אמורא","Different proper-name classes: the first record identifies a place, while the second explicitly identifies an Amora."],
  ["KRU18231","KRU18232","ריכך, עשה רך","כנ״ל. תרג׳ איוב כ״ג ט״ז (הרך לבי): רכך לבבי. אִתְרַכֵּךְ אתפ׳, נעשה רך","Different grammatical voice and meaning: 'to make soft' is causative/transitive; 'to become soft' is intransitive/reflexive."],
  ["KRU07060","KRU07061","שם עיר בארץ ישראל","שם אמורא","Different referents: Haifa is a town; the other record is a personal name of an Amora."],
  ["KRU02827","KRU02828","1) ילד בפעם הראשונה","ליקט בכורים","Different senses and forms: bearing for the first time is not the Hifil act of plucking first fruits."],
  ["KRU00180","KRU04150","פ״י, כתת","אפע׳, שמר, הגין","Different meanings: crushing versus covering/protecting; shared headword normalization is insufficient."],
  ["KRU00207","KRU00208","שכר","חולין ק״ד ע״ב: אגרא חמוה דר׳ אבא.","Reward versus a proper personal name; these are distinct homonymous senses."],
  ["KRU00372","KRU00373","אוזן","נאד","Ear versus skin bag; distinct lexical meanings."],
  ["KRU00372","KRU00373","אוזן","הדום, שרפרף","Ear versus footstool; distinct lexical meanings."],
  ["KRU00467","KRU00468","שטר מכירה או מתנה","פקעת","Contract/deed versus skein; distinct lexical meanings."],
  ["KRU00585","KRU00586","יסוד","שם עיר בגליל","Foundation versus a town in Galilee; distinct lexical meanings."],
  ["KRU00594","KRU00595","אכסניא","בעל אכסניא","Inn versus innkeeper; related concepts but not synonyms."],
  ["KRU00722","KRU00724","חג של עכו״ם","איזו","Heathen holiday versus the interrogative 'which?'; distinct homonymous forms."],
  ["KRU00728","KRU00729","שם אמורא","מערב","Personal name of an Amora versus 'west'; distinct lexical meanings."],
  ["KRU00751","KRU00752","שליח","תל, גבעה","Messenger versus hill; distinct lexical meanings."],
  ["KRU00848","KRU00850","בר׳ י״ח ע״ב: אימא לה לאימא; ירוש׳ נדה פ״א מ״ט ע״א: אבא טבי ואימה טביתה.","פלך לטויה","Mother versus distaff; distinct lexical meanings."],
  ["KRU00985","KRU00986","אגודה, חבילה","שר של מעלה, מלאך","Bunch/bundle versus angel; distinct lexical meanings."],
  ["KRU01073","KRU01074","נשואין","חפרפרת","Matrimony versus mole; distinct homonymous senses."],
  ["KRU01341","KRU01342","– אמונה","הר בצפונה של א״י","Faith/trust versus Mount Amanus; distinct lexical meanings."],
  ["KRU01562","KRU01563","בגד","ציון לדרך וגבול","Robe/garment versus landmark/boundary marker; distinct lexical meanings."],
  ["KRU01660","KRU01661","תורן","רפסודה, דוברה","Mast-yard versus raft/float; distinct objects."],
  ["KRU01687","KRU01690","– אַף אֵלָהֵין ובפרט, ומה גם","שם מלאך","Conjunctive/emphatic 'how much rather' versus the name of an angel; distinct senses."],
  ["KRU01755","KRU01756","הדום, שרפרף","מרדעת, אוכף","Footstool versus saddle; distinct objects."],
  ["KRU01989","KRU01991","דרך","אור","Way/path versus light; distinct meanings."],
  ["KRU01989","KRU01991","אורח","אור","Guest versus light; distinct meanings."],
  ["KRU02026","KRU02027","נעשה ארוך","תקן, הכין","To grow longer versus to prepare; distinct verbal meanings."],
  ["KRU02026","KRU02027","נעשה ארוך","נקה","To grow longer versus to cleanse; distinct verbal meanings."],
  ["KRU02581","KRU02582","צנור","יחי!","Duct/channel versus the exclamation 'long live!'; unrelated meanings."],
  ["KRU02788","KRU02789","אות שניה של אלף בית","בית","The letter Bet versus a house/receptacle; distinct homonymous senses."],
  ["KRU02788","KRU02789","אות שניה של אלף בית","בת, מדת הלח","The letter Bet versus a liquid measure; distinct homonymous senses."],
  ["KRU02859","KRU02860","ציר הדלת","אלון","Door hinge versus oak tree; distinct meanings."],
  ["KRU02859","KRU02860","ציר הדלת","פרי האלון","Door hinge versus acorn; distinct meanings."],
  ["KRU02859","KRU02860","שן המפתח","אלון","Key-bit versus oak tree; distinct meanings."],
  ["KRU02859","KRU02860","שן המפתח","פרי האלון","Key-bit versus acorn; distinct meanings."],
  ["KRU02827","KRU02828","1) ילד בפעם הראשונה","בשל (הפרי)","Bearing for the first time versus fruit ripening/maturing; different senses."],
  ["KRU02827","KRU02828","1) ילד בפעם הראשונה","ביכר","Bearing for the first time versus recognizing something as first-born; different grammatical senses."],
  ["KRU02827","KRU02828","1) ילד בפעם הראשונה","כנ״ל. בכור׳ פ״ג מ״ב: המבכירות מניקות.","The first-time-bearing sense is not equivalent to the separate firstborn/citation sense in the Hifil entry."]
,
  ["KRU02878","KRU02879","הרבה","אלף","Quantity adjective 'many/much' versus the numeral one thousand; not synonymous."],
  ["KRU02897","KRU02898","1) עצר, חסם","בעט","To stop or block versus to kick; distinct actions."],
  ["KRU03078","KRU03080","התעקם באמצע ונטה לנפול","הכה ברגל, סרב","Bending/leaning versus kicking or refusing; distinct senses."],
  ["KRU03083","KRU03084","1) פ״י שאל","פיהק","To ask/inquire versus to yawn; unrelated meanings."],
  ["KRU03092","KRU03093","מצופה או סגור במתכת מרכב מבדיל ועופרת","בעץ (שם מתכת)","Tinned or coated with metal versus tin as a metal; adjective/material distinction."],
  ["KRU03133","KRU03135","שרף","פער פיו","To burn versus to open one's mouth wide; distinct verbs."],
  ["KRU03209","KRU03210","ברכה קטנה","בקי","A small pond versus an expert; unrelated senses."],
  ["KRU03228","KRU03229","עדר בקר, רפת הבקר","פחזות, זדון","Cattle herd/cattle-yard versus rashness and malice; distinct meanings."],
  ["KRU03235","KRU03236","1) שדה מחוץ למקום המושב","בן","An outside field versus son/offspring; distinct nouns."],
  ["KRU03293","KRU03294","שם אבן טובה","אור הבוקר","A precious stone versus morning light; distinct referents."],
  ["KRU03441","KRU03442","בשר, גוף","בשורה","Flesh/body versus tidings; unrelated meanings."],
  ["KRU03530","KRU03531","כל ארץ ישראל חוץ מירושלים והמקדש","שם מקום","The land outside Jerusalem and the Temple versus a place-name; distinct senses."],
  ["KRU03545","KRU03546","גבוה","שם צמח","Tall/high versus a plant name; distinct meanings."],
  ["KRU03662","KRU03664","בא בשנים, נהיה גדול","עשה מעשה גדיל, קלע","Growing older versus plaiting/braiding; distinct verbal senses."],
  ["KRU03742","KRU03743","שם מקום","צנור, תעלה","A place-name versus a pipe/channel; distinct referents."],
  ["KRU03862","KRU03863","גדוד","כותל","A troop/band versus a wall; unrelated nouns."],
  ["KRU03936","KRU03937","דבורה","שם עוף טורף","A bee versus a bird of prey; distinct animals."],
  ["KRU03993","KRU03994","נתח, חתיכה","עדר צאן","A piece/portion versus a flock of sheep; distinct meanings."],
  ["KRU04029","KRU04030","גבור","אבר הזכרות","A strong man/hero versus the male organ; distinct senses."],
  ["KRU04039","KRU04040","מין גרגר זרעונים","צמח מר וחריף, מין לענה","A seed/grain versus a bitter herb/wormwood; distinct plants."],
  ["KRU04071","KRU04072","זר","נואף","A stranger versus an adulterer; distinct social categories."],
  ["KRU04118","KRU04119","שנות האדם, תקופת החיים, חבורת אנשים שנולדו בזמן אחד","לשון הפעמון","Age/cohort versus a bell clapper; unrelated meanings."],
  ["KRU04153","KRU04154","מטָעה במגרש העיר","שם נהר","A garden plot within a town versus a river-name; distinct referents."],
  ["KRU04171","KRU04172","מקורב, רגיל אצל־","בעל אחות האשה","An intimate/familiar person versus a brother-in-law; related social context but not synonyms."],
  ["KRU04202","KRU04203","מין חולי","חץ","A disease versus an arrow/projectile; distinct meanings."],
  ["KRU04312","KRU04313","שם מדינה (באירופא)","התגלות","The country of the Gauls versus revelation; unrelated senses."],
  ["KRU04383","KRU04384","שלם","כלייה","Complete/perfect versus destruction; distinct meanings."],
  ["KRU04399","KRU04401","בלע משקה","חפר בור","To sip/suck up liquid versus to dig a pit; distinct actions."],
  ["KRU04435","KRU04436","זנב","גניבה","Tail versus theft/stolen object; unrelated senses."],
  ["KRU04557","KRU04558","זולל וסובא, להוט אחרי שתיה","בהשאלה: להוט אחרי תשמיש","A glutton/drinker versus sexual appetite; distinct senses."],
  ["KRU04579","KRU04580","חלק הגוף מן הצואר עד החזה","אשה שנתיהדה","The throat/neck region versus a woman who converted; distinct meanings."],
  ["KRU04649","KRU04650","מאכל הלעוס החוזר מן הקיבה אל הפה, גֵרה","על ידי המשך הדבור, דרך אגב","Cud/regurgitated food versus an incidental aside in speech; unrelated meanings."],
  ["KRU04653","KRU04654","הוציא, הרחיק, נתן גט לאשה","העלה, משך למעלה","To expel/divorce versus to hoist/pull upward; distinct actions."],
  ["KRU04870","KRU04871","מנהיג ונשיא","מקום","A leader/chief versus a place; distinct meanings."],
  ["KRU04926","KRU04928","מין חולי בעין","מוץ","An eye disease versus chaff; unrelated nouns."],
  ["KRU05060","KRU05061","האח!","צער","An exclamation ('Ah!') versus grief/sorrow; distinct meanings."],
  ["KRU05113","KRU05114","יושב בדירה","גר","A lodger versus a proselyte; distinct social/legal categories."],
  ["KRU05145","KRU05146","שמא, אולי","עובדה","Perhaps/maybe versus a fact; distinct meanings."],
  ["KRU05203","KRU05204","שמחה","כאב דוקר בעין","Joy versus a stabbing pain in the eye; unrelated meanings."],
  ["KRU05234","KRU05235","זֵר","רפת","A crown/wreath versus a stable; unrelated objects."],
  ["KRU05682","KRU05683","כראוי","אוגן, שפה לכלי","Properly/appropriately versus the rim of a vessel; distinct meanings."],
  ["KRU05714","KRU05715","עלה התמר","שם מקום","A palm leaf versus a place-name; distinct referents."],
  ["KRU05777","KRU05778","זה, זאת","איזה?","This/that (demonstrative) versus which? (interrogative); distinct grammatical meanings."],
  ["KRU05954","KRU05955","קבל הנאה ותועלת","פיעל, הֶהֱנָה הפ׳, גרם הנאה","To enjoy/benefit versus to cause another to benefit; different valency and voice."],
  ["KRU06019","KRU06020","נציב","אצטדין למרוץ","A governor/official versus a race-course; unrelated meanings."],
  ["KRU14875","KRU14876","עשה ערימה, גדש","התחכם, עשה בערמה","Heap/pile up versus act cunningly; the shared consonantal form is homonymous."],
  ["KRU14875","KRU14876","עשה ערימה, גדש","נעשה חכם","To heap up versus become prudent/wise; distinct senses and forms."],
  ["KRU17544","KRU17546","נקפא ונקרש","עי׳ קִיפָה. ספרא שמיני פרק ג׳ פרשה ד׳: צירן ורוטבן ואת הקפה שלהן.","To coagulate/become thick versus the separate Kippa² food/liquid term; distinct homonymous senses."],
  ["KRU03133","KRU03135","פנה והסיר","פער פיו","To clear/remove versus to open the mouth wide; distinct actions and source examples."],
  ["KRU03293","KRU03294","שם אבן טובה","אבות פ״ד מ״ח: ר׳ יוחנן בן ברוקא אמר כל המחלל; עיר׳ פ״ח מ״ב: ברוקה.","A gemstone name versus the personal name of Rabbi Yohanan ben Broka; distinct homonymous referents."],
  ["KRU03441","KRU03442","אדם","בשורה","Mortal person versus tidings/news; distinct meanings."],
  ["KRU03530","KRU03531","זמן קצוב, הנקודה שממנו מתחיל או גומר דבר","שם מקום","A time limit/boundary versus a place name; distinct senses."],
  ["KRU03545","KRU03546","נבחר","שם צמח","Excellent/selected versus the name of a plant; distinct lexical meanings."],
  ["KRU03634","KRU03691","שם איש","צָבור","A personal name versus the adjective 'heaped/piled'; distinct meanings."],
  ["KRU03660","KRU03661","בא בשנים","קלע וסבך חוטים או שערות וכדומה","To become of age versus to plait threads or hair; unrelated actions."],
  ["KRU03862","KRU03863","גדוד","מעפורת, אדרת שמתכסים בה להנצל מאבק","A troop/band versus a protective garment or duster; distinct objects."],
  ["KRU03887","KRU03888","1) גוף","נחזור לעניננו (בתלמוד: אחרי שהופסק הענין ע״י שקלא וטריא) a talmudical term גוּפא used for taking up a text or subject after an interruption by a discussion: returning to our subject | גוּפא <","The noun 'body/substance' versus the Talmudic discourse marker 'returning to our subject'; distinct lexical and discourse functions."],
  ["KRU03937","KRU03938","שם עוף טורף","אוצר, גנזך","A bird of prey versus a treasury/storehouse; distinct referents."],
  ["KRU04071","KRU04072","גר","נואף","A convert/proselyte versus an adulterer; distinct meanings."],
  ["KRU04120","KRU04121","שנולד בזמן אחד","קנה, סוף, בד נבוב","Being born at the same time versus a reed/cane or hollow stalk; distinct senses."],
  ["KRU04120","KRU04121","שנולד בזמן אחד","שם עצם פרטי","Being of the same age versus a personal name; distinct senses."],
  ["KRU04172","KRU04173","בעל אחות האשה","צד, שכנות","A specific kinship relation (wife's sister's husband) versus side/neighborhood; distinct meanings."],
  ["KRU04172","KRU04173","בעל אחות האשה","בהשאלה: דרך, אופן","A specific kinship relation versus the transferred sense 'way/manner'; distinct meanings."],
  ["KRU04185","KRU04186","חיבוק","זר, מסגרת","An embrace versus a rim/frame/railing; distinct senses."],
  ["KRU04185","KRU04186","סתימה","זר, מסגרת","Closing/sealing versus a rim/frame/railing; distinct senses."],
  ["KRU04202","KRU04203","מין חולי","שתיל","A disease versus a plant shoot/sapling; distinct referents."],
  ["KRU04202","KRU04203","מין חולי","תוצאה (מה שיוצא מדבר)","A disease versus the result/consequence of an act; distinct meanings."],
  ["KRU04312","KRU04313","שם מדינה (בחצי אי אזיא)","התגלות","Galatia, a geographical region, versus revelation; distinct meanings."],
  ["KRU04383","KRU04384","שלם","החלט","Perfect/complete versus a concluded decision; distinct meanings."],
  ["KRU04383","KRU04384","כליל","כלייה","The adverb 'entirely' versus destruction/annihilation; related wording does not make them equivalent."],
  ["KRU04383","KRU04384","כליל","החלט","The adverb 'entirely' versus a concluded decision; distinct grammatical and semantic functions."],
  ["KRU04389","KRU04390","גמל","שם מקום","Camel versus the place name Gamala; distinct homonymous senses."],
  ["KRU04389","KRU04390","גמל","יומא י״ח ע״א: יהושע בן גמלא.","Camel versus the personal name Gamla/Gamliel; distinct homonymous senses."],
  ["KRU04389","KRU04390","צמד","שם מקום","A teaming arrangement versus the place name Gamala; distinct senses."],
  ["KRU04389","KRU04390","צמד","יומא י״ח ע״א: יהושע בן גמלא.","A teaming arrangement versus the personal name Gamla/Gamliel; distinct senses."],
  ["KRU04389","KRU04390","גשר צר","שם מקום","A narrow bridge versus the place name Gamala; distinct referents."],
  ["KRU04389","KRU04390","גשר צר","יומא י״ח ע״א: יהושע בן גמלא.","A narrow bridge versus the personal name Gamla/Gamliel; distinct referents."],
  ["KRU04435","KRU04436","זנב","מרמה","A tail versus deception/fallacy; distinct meanings."],
  ["KRU04579","KRU04580","גרעין החרוב","אשה שנתיהדה","A carob seed versus a woman who converted to Judaism; distinct meanings."],
  ["KRU04583","KRU04584","שם מקום","מה שנגרד מהכלי","A place name versus material scraped from a utensil; distinct senses."],
  ["KRU04970","KRU04973","נתרגל","1) דרך ודרס","Getting accustomed versus treading/threshing/disregarding; distinct meanings."],
  ["KRU05145","KRU05146","שמא, אולי","מכסה","Perhaps/maybe versus a cover; distinct meanings."],
  ["KRU05228","KRU05229","מגודלים","מוט כפול","Grown/adult versus a double pole; distinct referents."],
  ["KRU05234","KRU05235","זֵר","דירה","A crown/wreath versus a dwelling; distinct meanings."],
  ["KRU05469","KRU05470","דור","מין אבן טובה","Generation versus a precious stone; distinct meanings."],
  ["KRU05469","KRU05470","שורה","מין אבן טובה","A row/line versus a precious stone; distinct meanings."],
  ["KRU05469","KRU05470","מדורה","מין אבן טובה","A pyre/fire versus a precious stone; distinct meanings."],
  ["KRU05469","KRU05471","דור","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.","Generation versus a court/yard in the cited Esther passage; distinct senses."],
  ["KRU05469","KRU05471","דור","פסח׳ כ״ו ע״א: אסא דרא.","Generation versus dampness in the cited Pesachim passage; distinct senses."],
  ["KRU05470","KRU05471","מין אבן טובה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.","A precious stone versus a court/yard; distinct meanings."],
  ["KRU05470","KRU05471","מין אבן טובה","פסח׳ כ״ו ע״א: אסא דרא.","A precious stone versus dampness; distinct meanings."],
  ["KRU05870","KRU05871","תרג׳ מש׳ כ״ג ז׳ (כן הוא): הכן הוא.","הזמנה, התכוננות","'Thus' in the cited proverb versus preparation/designation; distinct senses."],
  ["KRU05870","KRU05871","תרג׳ מש׳ כ״ג ז׳ (כן הוא): הכן הוא.","ציון הדרכים לערי מקלט","'Thus' versus marking roads to cities of refuge; distinct meanings."],
  ["KRU06294","KRU06295","קטן","שם אמוראים","Small/little versus names of Amoraim; distinct meanings."],
  ["KRU06396","KRU06397","שם אמורא","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <","A personal name of an Amora versus the cited summons expression; distinct senses."],
  ["KRU06396","KRU06397","זמן","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <","Time versus the cited summons expression; distinct meanings."],
  ["KRU06396","KRU06397","פעם …","פסיק״ר כ״ג־כ״ד: אייתין זימנא וכו׳ <","An occurrence/occasion versus the cited summons expression; distinct meanings."],
  ["KRU06415","KRU06416","נאד","חיבור וקישור","A skin-bag versus connection/binding; distinct senses."],
  ["KRU06415","KRU06416","נאד","חיוב, התחייבות","A skin-bag versus obligation/commitment; distinct meanings."],
  ["KRU06415","KRU06416","כבל","חיבור וקישור","A chain versus connection/binding; related imagery does not establish synonymy."],
  ["KRU06415","KRU06416","כבל","חיוב, התחייבות","A chain versus obligation/commitment; distinct meanings."],
  ["KRU06613","KRU06614","דוד","שמות אמוראים","An uncle versus names of Amoraim; distinct meanings."],
  ["KRU06976","KRU06977","מסביב","תפוח","Around/surrounding versus an apple/apple-tree; distinct meanings."],
  ["KRU06976","KRU06977","מסביב","פעמון","Around/surrounding versus a bell; distinct meanings."],
  ["KRU07059","KRU07060","שטף","שם עיר בארץ ישראל","An inundation/flow versus a town in the Land of Israel; distinct meanings."],
  ["KRU07060","KRU07061","שם עיר בארץ ישראל","שבת נ״ט ע״א: חיפה דמליח ולא קמיח ולא עפיץ.","Haifa, a town, versus untanned skin in the cited Shabbat passage; distinct meanings."],
  ["KRU07124","KRU07125","מתוק","חומץ","Sweetness versus vinegar; opposing and distinct meanings."],
  ["KRU07125","KRU07127","חומץ","חול","Vinegar versus sand; distinct meanings."],
  ["KRU07125","KRU07127","חומץ","מין עוף","Vinegar versus a bird/Phoenix; distinct meanings."],
  ["KRU07154","KRU07155","תרג׳ ירוש׳ בר׳ ט״ז ז׳ (שור): חלוצא; יב״ע שם שם י״ד (ברד): חלוצה.","אלמנה שהיבם שלה מאן לקחתה וחלצה לו נעלו כדין","A cited place-name/form versus a widow released by the halitzah ceremony; distinct referents."],
  ["KRU07219","KRU07220","נצר","הפך","A shoot/sprout versus reversal/turning back; distinct meanings."],
  ["KRU07219","KRU07220","גומא","הפך","A reed versus reversal/turning back; distinct meanings."],
  ["KRU07568","KRU07569","הכריז חרם ונדוי","הקדיש","To proclaim a ban/excommunication versus to consecrate/dedicate; distinct legal actions."],
  ["KRU07568","KRU07569","פרס רשת","הקדיש","To spread a net versus to consecrate/dedicate; unrelated actions."],
  ["KRU04988","KRU04989","נורא","מורא ופחד","Adjective describing something awe-inspiring versus the noun fear; related root, distinct grammatical meaning."],
  ["KRU04995","KRU04996","ירא","מורא ופחד","The participial/adjectival sense 'fearing' is not the noun 'fear'; preserve the grammatical distinction."],
  ["KRU07107","KRU07108","נחש","כנוי","Snake versus nickname/by-name; unrelated lexical meanings despite similar consonants."],
  ["KRU07811","KRU07812","אדם שאין להבחין בו אם זכר הוא או נקבה","גוף מתנועע מעצמו","A person of indeterminate sex versus a self-moving body; distinct definitions."],
  ["KRU08011","KRU08012","משמר, מצפה","טריינוס קיסר רומי","Guard/watch versus the Roman emperor Trajan; distinct lexical/entity senses."],
  ["KRU08391","KRU08392","הספיד","תקע והריע","To lament versus to sound an alarm/shout; different vocal actions."],
  ["KRU09012","KRU09013","כאשר","כלי חרס עגול","The conjunction 'when/as' versus a round earthenware vessel; unrelated homonymous senses."],
  ["KRU09355","KRU09356","כפה בבנין","אבן","An architectural arch/vault versus a stone; distinct concrete meanings."],
  ["KRU09623","KRU09624","נעשה חוור","התבייש","To grow pale versus to feel ashamed; related possible reactions but not equivalent meanings."],
  ["KRU10892","KRU10893","מוֹרָא שָׁמַיִם יראת אלהים","שוטה (בל׳ יונית)","Fear of the Lord versus the Greek-derived sense 'stupid'; unrelated meanings."],
  ["KRU11989","KRU11990","נוהג היה לומר","פנינה, אבן טובה.","'He used to say' versus pearl/jewel; a verbal expression versus an object."],
  ["KRU12328","KRU12329","הִבִּיט ·– האיר","צף וצמח","To look/shine/illuminate versus to float and sprout/grow; distinct actions."],
  ["KRU12489","KRU12490","אמר, דיבר","היה ישן ונרדם","To say/speak versus to sleep/slumber; unrelated verbal meanings."],
  ["KRU13083","KRU13084","ניטל ממנו האיסור","נשר ונפל","To become permitted versus to fall off/drop; distinct legal and physical meanings."],
  ["KRU13253","KRU13254","הניע והסיע","שטה מדרך הישר","To shake/swing versus to go astray; different actions."],
  ["KRU05469","KRU05471","שורה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.","A row/line versus the court/yard in the Esther passage; distinct senses."],
  ["KRU07944","KRU07945","טיפה","שם אמורא","A drop is a common noun; the other record is explicitly a personal name of an Amora."],
  ["KRU08328","KRU08329","עלה","דפיקה","עלה means a leaf; דפיקה is a knock or rapping sound. These are unrelated lexical meanings."],
  ["KRU08328","KRU08329","עלה","שם מקום","עלה means a leaf; the other gloss explicitly identifies a place name."],
  ["KRU08643","KRU08644","יכול אני","אחד מלגיונות הרומאים","יכול אני means 'I can'; the other entry names a Roman military cohort (Joviani)."],
  ["KRU08991","KRU08992","חלת דבש","שם מקום","A honeycomb is an object; the other entry is a place name."],
  ["KRU09350","KRU09351","שבלים קלויות","בגדי פשתן","Roasted ears of grain and linen garments are different objects."],
  ["KRU10028","KRU10029","כלי צמר","מין כלי קטן","Woollen garments/material are not a small vessel."],
  ["KRU10061","KRU10062","מדת הלח","תוס׳ יומא ב׳ ז׳: שמעון בן לוגא (שהש״ר ג׳ ו׳: לוגה).","A liquid measure is distinct from the personal name Shimon ben Luga."],
  ["KRU10611","KRU10612","חנם","מזיגה, תמיסה","חנם means 'for nothing/free of charge'; מזיגה/תמיסה means a mixture or solution."],
  ["KRU10727","KRU10728","מהיכן, מנין?","מתנה","The interrogative 'whence/from where?' is not the noun 'gift'."],
  ["KRU10864","KRU10865","מוץ","מוֹצָאֵי יוֹם טוֹב לילה שאחרי תום החג","Chaff is a plant husk; the other entry names the night following a festival."],
  ["KRU10864","KRU10865","מקום סמוך לירושלים","מוֹצָאֵי יוֹם טוֹב לילה שאחרי תום החג","Motsa, a place near Jerusalem, is distinct from the night following a festival."],
  ["KRU11788","KRU11790","ערב יום","טוב ומעולה","ערב יום means the eve of a day; טוב ומעולה means good or excellent."],
  ["KRU07635","KRU07636","רופף","זמם","The gloss 'loose/weak' is an adjective/state; זמם means to plan or plot. They are distinct meanings."],
  ["KRU08375","KRU08376","יפה, טוב","יופי","יפה/טוב is adjectival ('nice, good'); יופי is the noun 'beauty'. Preserve the grammatical distinction."],
  ["KRU08722","KRU08736","ביסס ובנה","1) חבש","To establish/build is not to bind or bandage; the verbs describe different actions."],
  ["KRU09359","KRU09360","השתחויה","1) בנין בצורת קשת, קמרון","Prostration/bowing is distinct from an architectural arch or vault."],
  ["KRU09399","KRU09400","מלתעה","דְאַקְלִידָא שן המפתח","A molar is a tooth; a key-bit is a part of a key. The shared tooth imagery does not make them synonyms."],
  ["KRU11779","KRU11780","ממין, מסוג, תמצית","מין פרי","'Of a kind/nature, essence' is not the wild-strawberry plant."],
  ["KRU12454","KRU12455","יפה, נאה","בארץ ישראל","Handsome/beautiful is an adjective; the other entry is a place in the Land of Israel."],
  ["KRU12461","KRU12462","כסא אורג","פ״מ ס״ז ע״א: את ונוולא אחי.","A weaver's loom/seat is an object; the other record identifies a personal name in a citation."],
  ["KRU12496","KRU12497","האות הי״ד בא״ב","דג","The fourteenth letter of the alphabet is not a fish."],
  ["KRU12831","KRU12833","הבעיר אש בתנור","עלה","Lighting a fire in an oven is distinct from going up/rising."],
  ["KRU13124","KRU13125","היה שבֵע","צבה, נעשה נפוח","Being satisfied is distinct from swelling/becoming bloated."],
  ["KRU13106","KRU13613","זקנה","מצפה","Old age is distinct from a watchpost/lookout."],
  ["KRU13106","KRU13613","זקנה","צפיה, תקוה","Old age is distinct from hope or expectation."],
  ["KRU13667","KRU13668","כסא","שכר","A stool/chair is an object; שכר means wages or salary."],
  ["KRU13830","KRU13835","ארוחה, משתה","עונש","A meal/feast is distinct from punishment or visitation."],
  ["KRU14885","KRU14887","שפשף את הגרון","הועיד, הזמין","Gargling is distinct from appointing, summoning, or inviting."],
  ["KRU14958","KRU14959","נטלטל ממקום למקום","בלה מזוקן","Being moved from place to place is distinct from becoming worn out with age."],
  ["KRU15180","KRU15181","נוח","1) נתרבה","Resting/being at ease is distinct from increasing or growing."],
  ["KRU15437","KRU15439","בור","פרי","A pit/cistern is distinct from fruit."],
  ["KRU15437","KRU15439","בור","תועלת, הנאה, שימוש","A pit/cistern is distinct from usufruct, benefit, or use."],
  ["KRU04995","KRU04996","ירא","אלהות, יראה","The first is an adjectival/participial 'fearing' sense; the second is a separate homonymous noun sense ('deity/fear')."],
  ["KRU05469","KRU05471","שורה","פסח׳ כ״ו ע״א: אסא דרא.","A row/line is distinct from the 'damp' sense in the Pesachim citation."],
  ["KRU05469","KRU05471","מדורה","תרג׳ אסת׳ ו׳ ה׳ (והמן עומד בחצר): המן קאים בדרא.","A pyre/fire is distinct from a court/yard in the Esther citation."],
  ["KRU05469","KRU05471","מדורה","פסח׳ כ״ו ע״א: אסא דרא.","A pyre/fire is distinct from the dampness sense in the Pesachim citation."],
  ["KRU09355","KRU09356","כפה בבנין","אבן טובה","An architectural arch/vault is distinct from a precious stone; these are separately numbered homonymous entries."],
  ["KRU09355","KRU09356","כפה בבנין","חוף","An architectural arch/vault is distinct from a shore/beach."],
  ["KRU09355","KRU09356","גובה הגל","אבן","The crest/height of a wave is distinct from a stone."],
  ["KRU09355","KRU09356","גובה הגל","אבן טובה","The crest/height of a wave is distinct from a precious stone."],
  ["KRU09355","KRU09356","גובה הגל","חוף","The crest/height of a wave is distinct from a shore/beach."],
  ["KRU09069","KRU09070","שמות אמוראים","חול׳ מ״ט ע״א; ישמעאל כהנא מסייע כהני.","A list of Amoraim's names is distinct from the priest/כהנא citation; the shared headword is homonymous."],
  ["KRU09399","KRU09400","שן בכלל","דְאַקְלִידָא שן המפתח","A tooth in general is distinct from the bit/ward of a key; shared tooth imagery does not make the objects synonymous."],
  ["KRU09623","KRU09624","ירד מערכו","התבייש","To fall in value is distinct from to feel ashamed; these are separate verbal senses."],
  ["KRU09623","KRU09624","בייש","התבייש","To put someone to shame is causative/transitive, while to feel ashamed is reflexive/intransitive."],
  ["KRU13083","KRU13084","ביטל את האיסור, לא נהג איסור","נשר ונפל","To annul a prohibition or cease observing it is distinct from falling off."],
  ["KRU13083","KRU13084","הפקיר","נשר ונפל","To abandon or make ownerless is distinct from falling off."],
  ["KRU13083","KRU13085","ניטל ממנו האיסור","נתפורר ונפל","Becoming permitted is distinct from crumbling and falling; legal status versus physical change."],
  ["KRU13083","KRU13085","ביטל את האיסור, לא נהג איסור","נתפורר ונפל","Annulment/non-observance of a prohibition is distinct from crumbling and falling."],
  ["KRU13083","KRU13085","הפקיר","נתפורר ונפל","Making ownerless is distinct from crumbling and falling."],
  ["KRU13282","KRU13283","נתעוור, נסתמא","שם","Becoming blind is distinct from putting/placing; distinct homonymous verbal meanings."],
  ["KRU14548","KRU14549","הכלים, ציער","נכנע","Insulting or vexing is distinct from submitting/yielding."],
  ["KRU14778","KRU14779","הלך סחור סחור","בא בעלילה","Going around/circumventing is distinct from seeking a pretext against someone."],
  ["KRU14778","KRU14779","הערים","בא בעלילה","Outwitting is distinct from seeking a pretext against someone; related pragmatic context does not establish synonymy."],
  ["KRU15499","KRU15500","נתרחק","חילק","'To go away' is distinct from 'to divide'."],
  ["KRU15499","KRU15500","נתרחק","היה מחולק בדעות","'To go away' is distinct from 'to differ in opinions'."],
  ["KRU15499","KRU15500","נסע בספינה","חילק","'To go to sea' is distinct from 'to divide'."],
  ["KRU15499","KRU15500","נסע בספינה","היה מחולק בדעות","'To go to sea' is distinct from 'to differ in opinions'."],
  ["KRU15499","KRU15500","שבת","חילק","'To rest from work' is distinct from 'to divide'."],
  ["KRU15499","KRU15500","שבת","היה מחולק בדעות","'To rest from work' is distinct from 'to differ in opinions'."],
  ["KRU15499","KRU15500","דחה, הסיח את הדעת","חילק","'To divert/put off' is distinct from 'to divide'."],
  ["KRU15499","KRU15500","דחה, הסיח את הדעת","היה מחולק בדעות","'To divert/put off' is distinct from 'to differ in opinions'."],
  ["KRU15510","KRU15511","בעל חי בתחלת ימי בגרותו","מין בגד","An animal at the beginning of maturity is distinct from a kind of garment."],
  ["KRU15723","KRU15724","חיתוך","בריכה","Cutting apart is distinct from a pool."],
  ["KRU15723","KRU15724","חוט נפרד","בריכה","A separated thread is distinct from a pool."],
  ["KRU15849","KRU15850","הצמיח צמח","שיכל (את הידים)","Sprouting/germinating is distinct from exchanging."],
  ["KRU16157","KRU16159","שנַים","נִיפּוּלָה, פַּת נִיפּוּלִין לחם המתפורר","The number two is distinct from a crumbly kind of bread."],
  ["KRU16285","KRU16286","עשה מזהיר ומבהיק","הבין","Making something bright/shining is distinct from understanding."],
  ["KRU16338","KRU16339","יצק","ירא","Pouring is distinct from worrying."],
  ["KRU16400","KRU16401","חלק <","צלילות הדעת","A part/share is distinct from clarity of mind."],
  ["KRU16603","KRU16604","איבה","נחר","Enmity is distinct from roughness/harshness."],
  ["KRU16831","KRU16832","הניח, השאיר","עמד, היה קיים","Leaving something over is distinct from standing/existing."],
  ["KRU16831","KRU16832","הציג, שם","עמד, היה קיים","Placing something is distinct from standing/existing."],
  ["KRU17029","KRU17030","בוצר ענבים","אשכול שעומד ליקטף","A grape harvester is a person; a ripe cluster is the fruit."],
  ["KRU17222","KRU17223","עיר־חוף בצפון א״י","מעיר קיסרי","The city of Caesarea is distinct from the adjective/demonym Caesarean."],
  ["KRU17539","KRU17540","דייק ביותר","כנ״ל 3. פס׳ ק״י ע״ב: כל דקפיד קפדי בהדיה. אִיקְּפַד, אִיתְקְפַד אתפ׳, 1) נתכווץ ונתקצר","Being strict is distinct from becoming contracted/shortened."],
  ["KRU17635","KRU17636","כובס","מבצר","A fuller is a person/occupation; a fort is a structure."],
  ["KRU17636","KRU17637","מבצר","חולי קושי הנשימה","A fort is distinct from asthma."],
  ["KRU18103","KRU18104","כיבס וניקה","נסמך, בטח","Cleansing is distinct from relying/trusting."],
  ["KRU18339","KRU18341","הלקה ברצועה","רצע וניקב במרצע","Lashing with a strap is distinct from piercing an ear with an awl; these are separate numbered senses."],
  ["KRU18712","KRU18713","1) נשב, נישוב","נשמט","Jastrow's first sense is blowing/breeze; Krupnik's sense is slipping out of place. A separate Jastrow sense concerns slipping, so this exact pair is a cross-sense false positive."],
  ["KRU18803","KRU18804","חימם","הדליק","Heating something is distinct from lighting/igniting a fire."],
  ["KRU18937","KRU18938","עובר אורח","אורחה","A passer-by/traveller is a person; a caravan is a travelling group."],
  ["KRU18937","KRU18938","עובר אורח","שארי בשר, קרובים","A passer-by/traveller is distinct from relatives/kin."],
  ["KRU19032","KRU19033","יסוד","שש","A foundation/base is distinct from the numeral six."],
  ["KRU19306","KRU19307","רבית","יחס, מנה, גבול","Interest/usury is distinct from ratio, measure, or limit."],
  ["KRU19444","KRU19445","קרצף, סרק","מתח","Currying/combing an animal is distinct from stretching/straining."],
  ["KRU19935","KRU19936","מיץ","שארית, פסולת","Juice is distinct from residue/waste."],
  ["KRU19960","KRU19961","איתא במשנה","עשן, קיטור","A phrase meaning 'it is stated in the Mishnah' is distinct from smoke/steam."],
  ["KRU19960","KRU19961","איתא במשנה","צחנה, ריח רע","A phrase meaning 'it is stated in the Mishnah' is distinct from stench/bad smell."],
  ["KRU19991","KRU19993","נעשה נפוח, צבה","הבריא","Becoming swollen is distinct from recovering/getting well."],
  ["KRU03212","KRU09687","ירוש׳ חגי׳ א׳ ע״ה ע״ד: מעשה בר׳ יוחנן בן ברוקה ור״א חסמא וכו׳ והקבילו ר׳ יהושע בבקיעין ועי׳ פְּקִיעִין.","(נוסף לשמות כמה מקומות בארץ ישראל)","A specific place-name (B'kiin) is not equivalent to the element כפר prefixed to numerous place-names."],
  ["KRU18803","KRU18805","חימם","1) עי׳ הִשְׁחִין. כת׳ י׳ ע״ב: תמרי משחנן וכו׳. 2) דגר","The Hifil 'to heat' is distinct from the separate senses 'to hatch' and 'to get warm'."],
  ["KRU19032","KRU19033","יסוד, מסד","ששה","Foundation/base is distinct from the numeral six; homonymous headwords."],
  ["KRU19306","KRU19307","רבית","מדה וגבול","Interest/usury is distinct from measure/proportion/limit."],
  ["KRU19444","KRU19445","הזוקף את השער","מתח והושיט","Currying/combing an animal is distinct from stretching/reaching out."],
  ["KRU19489","KRU19490","נתרגל ונסתגל","1) עי׳ אַשְׁרֵשׁ. תרג׳ תה׳ פ׳ י׳ (ותשרש שרשיה): ושרשתא שורשיהון. 2) עקר מן השורש","Becoming accustomed is distinct from uprooting/taking root; the latter entry has separate derived senses."],
  ["KRU19935","KRU19936","מיץ, עסיס","עיקר, שארית","Juice/essence is distinct from the main part or remainder/residue."],
  ["KRU19960","KRU19961","שנינו במשנה","עשן","The phrase 'it is stated in the Mishnah' is distinct from smoke."],
  ["KRU19960","KRU19961","שנינו במשנה","ריח רע <","The phrase 'it is stated in the Mishnah' is distinct from stench/bad smell."],
  ["KRU00537","KRU00538","עי׳ עוּר. ירוש׳ ע״ז פ״ב מ׳ ע״ד: אור דשערין.","אש","The first record is an obscure cross-reference for the barley/עור form; it is distinct from אור meaning fire."],
  ["KRU00537","KRU00538","עי׳ עוּר. ירוש׳ ע״ז פ״ב מ׳ ע״ד: אור דשערין.","ערב","The barley/עור cross-reference is distinct from the separate evening sense of אוֹר."],
  ["KRU00558","KRU00559","[אוּרֵיה] עי׳ עוּר. ירוש׳ שבי׳ פ״ג ל״ד ע״ד: אנא חמית משך דחיוי עבד אורי וכו׳.","שם אמורא","The obscure אוריה/עור cross-reference is not the personal name Uri, an Amora."],
  ["KRU00697","KRU00699","איתא.","ירוש׳ עיר׳ פ״ג כ״א ע״ב: אי אידא אי אידא.","The abbreviation איתא ('it is stated') is distinct from the interrogative/pronominal אי in the cited expression."],
  ["KRU00697","KRU00699","איתא.","לא, אין","The abbreviation איתא is distinct from the negative particle אי ('not')."],
  ["KRU00697","KRU00699","איתא.","מכי׳ מס׳ דפסחא ו׳ ח׳: אי ביום ההוא יכול מבעוד יום.","The abbreviation איתא is distinct from the conditional particle אי ('if')."],
  ["KRU00697","KRU00699","איתא.","או","The abbreviation איתא is distinct from the disjunctive conjunction אי ('or')."],
  ["KRU00697","KRU00700","איתא.","מה״ת, או","The abbreviation איתא is distinct from the conjunction אֵי ('or')."],
  ["KRU00336","KRU00337","אומר, אומרים.","הוא","The abbreviation for 'says/they say' is distinct from the pronoun 'he'."],
  ["KRU00336","KRU00337","אומר, אומרים.","ההוא","The abbreviation for 'says/they say' is distinct from the demonstrative 'that one'."],
  ["KRU04719","KRU04720","דברים.","זאב","The abbreviation דברים (Devarim) is distinct from זאב (wolf)."],
  ["KRU05575","KRU05576","הוה אמינא.","שם האות החמישית באלף־בית","The Talmudic phrase הוה אמינא is distinct from the name of the fifth Hebrew letter."],
  ["KRU05761","KRU05762","השם יתברך.","שם האות החמישית באלפבית","The honorific השם יתברך is distinct from the name of the fifth Hebrew letter."],
  ["KRU06755","KRU06756","חולין.","התאים (החג) ליום מסויים","The abbreviation חולין is distinct from the verb meaning 'to fit the festival to a particular day'."],
  ["KRU06755","KRU06756","חולין.","היה שייך, התיחס, הוטל","The abbreviation חולין is distinct from the verbal sense 'to belong, relate, be imposed'."],
  ["KRU06755","KRU06756","חולין.","היה מתוק","The abbreviation חולין is distinct from the verbal sense 'to be sweet'."],
  ["KRU06755","KRU06758","חולין.","ימי המעשה","The abbreviation חולין is distinct from ימי המעשה (weekdays)."],
  ["KRU08437","KRU08438","ידים.","רגל הקדמית בבע״ח","The abbreviation ידים is distinct from an animal's forefoot."],
  ["KRU08452","KRU08454","יהושע.","מלת קריאה לצער","The abbreviation יהושע is distinct from an exclamation of distress."],
  ["KRU08484","KRU08485","יורה דעה.","האות העשירית שבאלפבית","The title יורה דעה is distinct from the tenth Hebrew letter, יו״ד."],
  ["KRU09013","KRU09016","כלי חרס עגול","כדאמרינן, כדאיתמר.","A round earthenware vessel is distinct from the Aramaic abbreviation כדאמרינן/כדאיתמר."],
  ["KRU09076","KRU09077","כולו.","חלון קטן, אשנב","The abbreviation כולו is distinct from a small window/aperture."],
  ["KRU09434","KRU09435","כלומר.","כעס","The abbreviation כלומר ('that is') is distinct from anger."],
  ["KRU09888","KRU09889","כתובות.","חבורה","The tractate abbreviation כתובות is distinct from a group/company."],
  ["KRU10317","KRU10318","לית מאן דפליג; למאן דאמר.","שם האות הי״ב באלפבית","The Talmudic phrase למאן דאמר is distinct from the name of the twelfth Hebrew letter, למ״ד."],
  ["KRU12469","KRU12470","נוטריקון.","החריד","The abbreviation נוטריקון is distinct from the verb 'to frighten'."],
  ["KRU14131","KRU14138","עדיות.","סמרטוט לבדיקת הנדה","The tractate abbreviation עדיות is distinct from a rag used for checking menstrual status."],
  ["KRU14183","KRU14184","עובדיה.","שק","The biblical name עובדיה is distinct from a sack/bag."],
  ["KRU14183","KRU14184","עובדיה.","קמט, כפל","The biblical name עובדיה is distinct from a fold/crease."],
  ["KRU14788","KRU14789","ערכין.","מין עוף דורס","The tractate abbreviation ערכין is distinct from a bird of prey."],
  ["KRU19949","KRU19950","תנחומא.","הניח, הקיל, הביא רוחה","The Midrash Tanchuma abbreviation is distinct from the verbal sense 'to ease/relieve'."],
  ["KRU19949","KRU19951","תנחומא.","נאנח","The Midrash Tanchuma abbreviation is distinct from the verb 'to sigh'."],
  ["KRU20061","KRU20062","תרגום.","האכיל אתרוגים","The abbreviation תרגום is distinct from the verb 'to feed etrogim'."],
  ["KRU20061","KRU20063","תרגום.","עשה את הדבר מבהיק","The abbreviation תרגום is distinct from the verb 'to make something shine/bright'."],
  ["KRU00321","KRU00322","אהלות.","מין צמח","The tractate abbreviation אהלות is distinct from the name of a plant (saltwort)."],
  ["KRU06415","KRU06416","כנ״ל 1. ירוש׳ בר׳ פ״ט י״ג ע״ג: אין עבר ההן זיקא בכסיל מחריב העולם.","חיבור וקישור","The cited זיקא entry is a wind-related lexical sense, distinct from connection/joining."],
  ["KRU06415","KRU06416","כנ״ל 1. ירוש׳ בר׳ פ״ט י״ג ע״ג: אין עבר ההן זיקא בכסיל מחריב העולם.","חיוב, התחייבות","The wind-related זיקא sense is distinct from obligation/commitment."],
  ["KRU06415","KRU06416","כנ״ל 2. תענ׳ כ״ד ע״א: נשב זיקא.","חיבור וקישור","The expression 'the wind blew' is distinct from connection/joining."],
  ["KRU06415","KRU06416","כנ״ל 2. תענ׳ כ״ד ע״א: נשב זיקא.","חיוב, התחייבות","The expression 'the wind blew' is distinct from obligation/commitment."],
  ["KRU06654","KRU06655","חגיגה.","חג הסוכות","The abbreviation חגיגה (tractate Chagigah) is distinct from the festival of Sukkot."],
  ["KRU06654","KRU06655","חגיגה.","קרבן","The abbreviation חגיגה (tractate Chagigah) is distinct from a sacrificial offering."],
  ["KRU07526","KRU07528","כנ״ל 4. סוכה ע״ב ע״א: כפת תמרים אימא חרותא.","יצאנית","The cited חרותא date-palm reference is distinct from a prostitute."],
  ["KRU10281","KRU10282","לכאורה.","הנה והנה, לכאן ולכאן","The abbreviation לכאורה ('apparently') is distinct from 'here and there/to and fro'."],
  ["KRU10281","KRU10283","לכאורה.","עסיס צמח המשמש לצבע","The abbreviation לכאורה is distinct from plant juice used as dye."],
  ["KRU13242","KRU13425","פיעל, כנ״ל 1. ע״ז פ״ג מ״ז: סיידה וכיירה וכו׳.","שיד","The verb סייד (to plaster/whitewash) is distinct from the noun שיד (lime material)."],
  ["KRU13242","KRU13425","פיעל, כנ״ל 1. ע״ז פ״ג מ״ז: סיידה וכיירה וכו׳.","מין סם להשיר את השערות","The verb סייד (to plaster/whitewash) is distinct from a depilatory substance."],
  ["KRU18492","KRU18493","׳ שביעית.","לקח בשבי","The abbreviation שביעית is distinct from the verb phrase 'to take captive'."],
  ["KRU07748","KRU07749","טהרות.","נפ׳,·– נִטְהַר נעשה טהור","The tractate abbreviation טהרות is distinct from the verb נִטְהַר ('became clean')."],
  ["KRU07748","KRU07750","טהרות.","היה בהיר","The tractate abbreviation טהרות is distinct from the verbal sense 'was bright/clear'."],
  ["KRU07748","KRU07750","טהרות.","היה טהור","The tractate abbreviation טהרות is distinct from the verbal sense 'was clean/pure'."],
  ["KRU07748","KRU07750","טהרות.","פנה והלך","The tractate abbreviation טהרות is distinct from the verbal sense 'turned away and went'."],
  ["KRU07748","KRU07751","טהרות.","עצם פני הדבר","The tractate abbreviation טהרות is distinct from the noun meaning 'the very surface/essence of the thing'."],
  ["KRU00001","KRU00002","אל ארך אפים.","אין אומרים אל ארך אפים.","The phrase אל ארך אפים is distinct from the separate statement אין אומרים אל ארך אפים ('we do not say...')."],
  ["KRU16632","KRU16633","קאמר.","(מלה שלא ניתנה להתרגם, באה בראש הבינוני הארמי)","The abbreviation קאמר ('he says') is distinct from the grammatical particle קא prefixed to an Aramaic participle."],
  ["KRU14875","KRU14876","עשה ערימה, גדש","כנ״ל. מכות כ״ג ע״ב: ודילמא איערומא מיערמא.","To heap/pile up is distinct from the separate sense of acting craftily/deceiving; shared normalized headword does not establish synonymy."],



  ["KRU02327","KRU02328","ברוך השם; בעזרת השם.","וב״ש ברוך הוא וברוך שמו.","The abbreviations have different expansions: 'Baruch Hashem/Be'ezrat Hashem' versus 'Baruch Hu u'Varuch Shemo'; they are not equivalent lexical meanings."],
  ["KRU03144","KRU03145","בעל תשובה; בעלי תריסין.","וב״ל ע״ת בין עשה תשובה ובין לא עשה תשובה.","The first record abbreviates 'penitent' / 'shield-bearers'; the second is a separate phrase about whether one repented or not."],
  ["KRU00161","KRU00162","עוגן","עי׳ בָּאיָין. תנח׳ בוב׳ אמור כ״ז: מי שהוא יוצא ואגוז בידו הכל יודעים שהוא נוצה.","An anchor/grappling object is distinct from the אגוז mentioned as an item carried in the Midrashic passage; the second entry is a cross-reference to בָּאיָין, not the nautical object."],
  ["KRU00206","KRU00360","כנ״ל. ב״מ ע״ז ע״א: אוגיר אגורי.","גל","The cited phrase אוגיר אגורי concerns hiring workers; it is distinct from גל, a heap/mound."],
  ["KRU02052","KRU02053","שדרכו להאריך","עי׳ אַרְכוֹן. ב״ב קס״ד ע״ב: בשנת פלוני ארכן.","'Long-tongued' is an adjectival description; the second is a dated historical term/name cited as ארכן. The shared consonants do not establish equivalence."],
  ["KRU02628","KRU02629","חיות הבית","עי׳ בָּיְיתוֹס. תוס׳ יומא א׳ י״ד: מרתא בת בייתות.","Domestic animals are distinct from the personal/family name in the citation (Marta bat Baytus)."],
  ["KRU02813","KRU02814","מין אגס","עי׳ בְּכָא. ברכ׳ ה׳ ע״ב: חזייה דהוה בכי ר׳ אליעזר.","A pear variety is distinct from the crying verb referenced by the cited Berakhot passage."],
  ["KRU02814","KRU02815","עי׳ בְּכָא. ברכ׳ ה׳ ע״ב: חזייה דהוה בכי ר׳ אליעזר.","ע״ז י״א ע״ב: יריד שבעין בכי; מעשרות ה׳ ח׳: שום בעל בכי.","The crying verb in the Berakhot citation is distinct from the place-name sense documented in the second entry."],
  ["KRU03406","KRU03408","בשודא דדייני, בשבועה דאורייתא.","ט״ש צא״ת בור שחת, דומא טיט היון, שאול צלמות, ארץ תחתית.","These are different abbreviation expansions: legal phrases in the first entry versus a list of biblical/underworld terms in the second."],
  ["KRU03634","KRU03691","שם איש","עי׳ גָּדַשׁ 1. ב״ק פ״ו מ״ג: המגדש בתוך שדה חבירו שלא ברשות.","A man's personal name is distinct from the verbal sense 'to heap/pile up' in the cited Bava Kamma passage."],
  ["KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","בור","The Aphel verbal form in the Berakhot citation is distinct from the noun בור ('pit'); verbal and nominal source senses are unrelated."],
  ["KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","מקום גבוה, גובה","The Aphel verbal form in the Berakhot citation is distinct from the noun meaning 'height/elevation'."],
  ["KRU03716","KRU03718","כנ״ל. ירוש׳ ברכ׳ א׳ ג׳ ע״ב: מגיב ליה חבריה.","גוף, חתיכה","The Aphel verbal form in the Berakhot citation is distinct from the noun meaning 'body/trunk/piece'."],
  ["KRU04512","KRU04514","הקיף","עי׳ גִּפֵּף 1. סנה׳ פ״ב ע״ב: גפתה לאמא.","KRU04512 sense 2 means 'to surround/encircle'; KRU04514 explicitly cross-refers to גִּפֵּף 1 and cites Sanhedrin 82b for 'גפתה לאמא', the distinct embrace sense. The separate KRU04512 sense 1 'חיבק' is not rejected."],
].map(([a,b,x,y,reason])=>{
  const ids=[a,b].sort().join('|'),glosses=[normalize(x),normalize(y)].sort().join(' | ');
  return [ids+'::'+glosses,reason];
 }));
 // Ambiguous Hebrew pairs retained for later source-level review; no runtime merge is implied.
 const deferredSynonymPairs=new Map([
  ["KRU12499","KRU12500","התרומם","התנופף ברוח","Deferred: the source meanings 'to rise/swing oneself' and 'to wave in the wind' are related motions but not demonstrably equivalent; the cited passages differ."],
  ["KRU03032","KRU03041","י׳, כנ״ל. כלי׳ פב״ד מ״ו: שלש בססיות הן; במ״ר י׳: יש להם קופליות מלמעלן ובסיסיות מלמטן.","עי׳ בְּסִיסִית. כלי׳ פכ״ד מ״ו: שלש בססיות הן.","Deferred: both entries point to the same Kelim passage and likely variant spellings, but neither supplies a clear standalone Hebrew definition; verify the exact lexical form before merging."],
  ["KRU03136","KRU03138","בערב שבת.","ב״ה בערב שבת בין השמשות.","Deferred: the second entry is explicitly numbered as a separate homonym and narrows the time to twilight; do not collapse it into the broader Friday-eve expression without stronger evidence."],
  ["KRU03979","KRU03980","גזירה לגזירה.","ל״ג גזירה לגזירה לא גזרינן.","Deferred: one entry gives the legal term while the other gives an abbreviated Talmudic rule statement; their relationship is not a demonstrated synonym pair."],
  ["KRU12079","KRU12080","עי׳ מְרַע. תרג׳ דהי״ב י״ח ל״ג (החליתי): אתמרעית.","תרג׳ יב״ע בר׳ י״ח א׳: מרע מכיבא. ועי׳ שְׁכִיב מְרַע.","Deferred: the first is explicitly an Itpeel verbal form ('to become sick') and the second is a separately numbered sick/sickness sense; preserve the grammatical and homonym distinction."],
  ["KRU13129","KRU13134","עי׳ הִסְבִּיר פָּנִים. תרג׳ איכה ה׳ י״ב (פני זקנים לא נהדרו): אפי סביא לא סברו.","עי׳ סֵבֶר פָּנִים. ויק״ר פ״ה: סבר אפוי דר׳ יודן.","Deferred: related 'showing/receiving with a face' expressions, but the second entry is explicitly numbered as another homonym and the source references do not prove identical lexical senses."],
  ["KRU19026","KRU19092","זיבת ליחה","ליחה האדוקה במעיים","Deferred: both glosses explain the same Pesachim 68a phrase, but one describes mucus discharge and the other mucus adhering in the intestines. The shared citation does not prove identical semantic scope."],
  ["KRU03025","KRU03026","כתוב׳ ק״ד ע״א: דמדליא ובסים אוירא; ר״ה כ״א ע״א: בסים תבשילא דבבלאי ביומא רבא דמערבא; תרג׳ יב״ע במדבר ל״ג כ״ח: דבסימין.","יין שנחמץ","Deferred: the first candidate part contains citations rather than a standalone Hebrew gloss, while the second explicitly means wine that has fermented. The English metadata points to different senses; do not merge without a clear Hebrew definition."],
  ["KRU06489","KRU06491","עי׳ זָמַם. תרג׳ יב״ע בר׳ י״ג ז׳: הוון זממין בעירהון; שם דב׳ כ״ה כ׳ (לא תחסום שור): לא תזממון פום תורא. אֵזֵּים אפ׳, עי׳ הֵזִים ( זָמַם ). ב״ק ע״ג: דאפכינהו ואזמינהו. אִתְּזַם, אִתְּזוֹם אתפ׳ עי׳ נִזְדַּמֵּם (זָמַּם). שם: אטבוחה דקא מיתזמי איתזום. אִתְזְמִים אתפ׳ נדהם תרג׳ יש׳ כ״ט ט׳ (השתעשעו): אתזמימו.","כנ״ל 2. תרג׳ יש׳ ל״ז כ״ט (ומתגי בשפתיך): וזמם בשפוותך; שבת קי״א ע״ב: קיטרא דזממא.","Deferred: KRU06491 is explicitly a separately numbered homonym and cross-refers to sense 2; KRU06489 contains several forms and meanings, so the shared headword alone cannot establish which sense is intended."],
  ["KRU17544","KRU17546","עי׳ נִכְפָּה 1. (כפה) ירוש׳ נד׳ פ״ח מ׳ ע״ג: דרגש נזקפת ואינה ניקפת.","עי׳ קִיפָה. ספרא שמיני פרק ג׳ פרשה ד׳: צירן ורוטבן ואת הקפה שלהן.","Deferred: both entries are cross-references to different headwords/forms with no shared explicit gloss; the relation cannot be resolved safely from these source lines alone."],
  ["KRU03025","KRU03026","חמוץ,","יין שנחמץ","Deferred: the Hebrew glosses 'sour/fermenting' and 'wine that has fermented' may describe the same lexical phenomenon, but the source examples differ. Do not merge until the exact intended sense is confirmed."],
  ["KRU04460","KRU04461","טמון, שמור","אוצר","Deferred: 'hidden/stored' and 'treasure/storehouse' are related but not demonstrably synonymous; preserve the distinction pending source-context review."],
  ["KRU10360","KRU10151","תמיד, בכל אופן","ירוש׳ גיט׳ פ״ד מ״ו ע״ב: לצמיתות – לחולטנית (ובדפוס ויניציא רפ״ג: לחולטנות).","Deferred: the citation-only Jastrow/Krupnik record is glossed 'finally, for ever' in the English metadata, while the other record has separate 'always' and 'still' senses. Compare the exact Hebrew source context before linking."],
  ["KRU10360","KRU10151","עדיין, בכל זאת","ירוש׳ גיט׳ פ״ד מ״ו ע״ב: לצמיתות – לחולטנית (ובדפוס ויניציא רפ״ג: לחולטנות).","Deferred: the 'still/nonetheless' sense may be distinct from the citation's 'permanently/for ever' meaning; preserve the numbered distinction."],
  ["KRU04997","KRU04995","עי׳ זַחְלָא. פסיק׳ זכור כ״ו ע״א: דחלא.","ירא","Deferred: one record is a see-reference/citation-only form and the other has an explicit 'fearing' gloss; verify whether this is a variant/cross-reference or a distinct sense."],
  ["KRU08098","KRU08099","נתבולל, נבלע","טבע ונשקע","Deferred: 'to be mixed/absorbed' and 'to sink/be submerged' may overlap in some contexts; compare the original examples before deciding."],
  ["KRU09012","KRU09013","מעוגל","כלי חרס עגול","Deferred: a rounded adjective and a round earthenware vessel may be related, but the noun/object sense is more specific."],
  ["KRU09584","KRU09585","התקבץ והתכנס","קיבץ","Deferred: Jastrow's reflexive/intransitive 'assemble, join' and Krupnik's transitive 'gather in' differ in voice and argument structure."],
  ["KRU11392","KRU11393","הוריד, כפף","השפיל","Deferred: bending/lowering and humbling share a semantic field but may represent different actions or senses."],
  ["KRU13087","KRU13089","היה לבעל מום","פַּעל, טימא","Deferred: becoming blemished/unfit is a resulting state; defiling is a causative action."],
  ["KRU13946","KRU13947","נהפך ונשתנה","העביר","Deferred: turning/changing and transferring/happening may overlap lexically but differ in transitivity and sense."],
  ["KRU16045","KRU16046","התפנק והתעדן","פינק","Deferred: being pampered/refined and pampering are related but differ in voice and argument structure."],
  ["KRU17781","KRU17782","גרד","התגרד","Deferred: currying/grooming an animal and scratching oneself are related actions but not safely identical."],
  ["KRU01084","KRU01085","איתא; איתמר.","יש","Deferred: the first gloss contains two alternatives ('איתא' and 'איתמר'); only one may correspond to 'יש'. The current Hebrew synonym registry cannot safely merge just one alternative without changing the displayed remainder. Preserve for Phase 2."],
].map(([a,b,x,y,reason])=>{
  const ids=[a,b].sort().join('|'),glosses=[normalize(x),normalize(y)].sort().join(' | ');
  return [ids+'::'+glosses,reason];
 }));
 // A cross-reference meaning can be one sense inside a larger numbered part.
 // This reviewed mapping resolves only that exact sub-sense; the other numbered
 // senses remain independent and the original full part stays attached.
 const reviewedSenseSegmentPairRecords=[
  {a:'KRU17474',b:'KRU17475',aMeaning:'הִקְנִיט הרגיז',bPrefix:'כנ״ל',display:'הִקְנִיט הרגיז'},
  {a:'KRU20037',b:'KRU20038',aMeaning:'הִתְקִיל נכשל',bPrefix:'נכשל',bSenseIndex:1,useFullText:true,display:'הִתְקִיל נכשל'},
  // KRU04418 is an explicit see-reference to KRU04454; both cite the same Gittin 68a phrase.
  {a:'KRU04454',b:'KRU04418',aMeaning:'הסיב לסעודה, שכב, ישן',bExactPrefix:'ע״י גְּנֵי',display:'הסיב לסעודה, שכב, ישן'},
  // Exact source-backed cross-reference expansions for citation-only Hebrew records.
  {"a":"KRU10149","b":"KRU02874","aMeaning":"לבד, בפני עצמו, בפני עצמם","bExactPrefix":"עי׳ לְחוֹד","display":"לבד, בפני עצמו, בפני עצמם"},
  {"a":"KRU03031","b":"KRU03030","aMeaning":"יסוד, כֵּן","bExactPrefix":"עי׳ בְּסַס","display":"יסוד, כֵּן"},
  {"a":"KRU03534","b":"KRU03537","aMeaning":"גבורה","bExactPrefix":"עי׳ גְּבוּרָא","display":"גבורה"},
  {"a":"KRU03663","b":"KRU03665","aMeaning":"גידל, חינך","bExactPrefix":"פַעל, כנ״ל","display":"גידל, חינך"},
  // KRU04514 points to KRU04512's Piel-1 embrace sense; keep Piel-2 "surround" distinct.
  {a:'KRU04512',b:'KRU04514',aMeaning:'חיבק',bExactPrefix:'עי׳ גִּפֵּף 1',display:'חיבק'},
  // KRU11527 is the prefixed form of the same ממה נפשך idiom and explicitly points to KRU10709.
  {a:'KRU10709',b:'KRU11527',aMeaning:'כרצונך, בין כך ובין כך',bExactPrefix:'עי׳ מַה נַּפְשְׁךָ',display:'כרצונך, בין כך ובין כך'},
];
 const reviewedSenseSegmentPairRefs=new Set(reviewedSenseSegmentPairRecords.map(pair=>[pair.a,pair.b].sort().join('|')));
 const splitNumberedSenseSegments=value=>{
  const text=String(value||''),matches=[...text.matchAll(/(?:^|\s)(\d+)\)\s*/g)];
  if(matches.length<2||!/^\s*1\)/.test(text))return null;
  return matches.map((match,index)=>{
   const start=match.index+match[0].length,end=matches[index+1]?.index??text.length;
   return text.slice(start,end).trim();
  }).filter(Boolean);
 };
 function pairKey(a,b){
  const ids=[a.e.rid,b.e.rid].sort().join('|');
  const glosses=[normalize(itemMeaning(a)),normalize(itemMeaning(b))].sort().join(' | ');
  return ids+'::'+glosses;
 }
 function equivalent(a,b){
  return canonicalMeaningKey(itemMeaning(a))===canonicalMeaningKey(itemMeaning(b))||reviewedSynonymPairs.has(pairKey(a,b));
 }
 function merge(sources,word){
  const groups=[],prepared=[];
  const sourceEntries=(sources||[]).flatMap(source=>source.records||[]);
  for(const source of sources||[])for(const entry of source.records||[])for(const part of entry.parts||[]){
   const label=labelKey(part.label),scope=normalize(source.word||word),homonym=homonymNumber(entry.word);
   const segmentPair=reviewedSenseSegmentPairRecords.find(pair=>pair.b===entry.rid&&sourceEntries.some(sourceEntry=>sourceEntry.rid===pair.a&&(sourceEntry.parts||[]).some(sourcePart=>normalize(sourcePart.meaning||sourcePart.text)===normalize(pair.aMeaning))));
   const text=segmentPair?.useFullText&&part.text?part.text:(part.meaning||part.text||'');
   if(!normalize(text))continue;
   const segments=segmentPair?splitNumberedSenseSegments(text):null;
   const targetIndex=segmentPair?.bSenseIndex??0;
   if(segmentPair?.bExactPrefix&&normalize(text).startsWith(normalize(segmentPair.bExactPrefix))){
    prepared.push({source,entry,part,text:segmentPair.display,label,scope,homonym,alternatives:splitAlternatives(segmentPair.display)});
   }else if(segmentPair&&segments?.length>targetIndex&&normalize(segments[targetIndex]).startsWith(normalize(segmentPair.bPrefix))){
    if(segmentPair.useFullText){
     const originalMeaning=part.meaning||'';
     if(normalize(originalMeaning)&&normalize(originalMeaning)!==normalize(segmentPair.display))prepared.push({source,entry,part,text:originalMeaning,label,scope,homonym,alternatives:splitAlternatives(originalMeaning)});
     prepared.push({source,entry,part,text:segmentPair.display,label,scope,homonym,alternatives:splitAlternatives(segmentPair.display)});
    }else{
     prepared.push({source,entry,part,text:segmentPair.display,label,scope,homonym,alternatives:splitAlternatives(segmentPair.display)});
     for(const [index,segment] of segments.entries())if(index!==targetIndex)prepared.push({source,entry,part,text:segment,label,scope,homonym,alternatives:splitAlternatives(segment)});
    }
   }else prepared.push({source,entry,part,text,label,scope,homonym,alternatives:splitAlternatives(text)});
  }
  // If two source parts share an exact Hebrew alternative, split those parts
  // into their individual alternatives for display. This allows a common
  // meaning to consolidate while an extra sense in the fuller gloss stays
  // separate. Original full parts remain attached to every resulting item.
  const homonymsByScope=new Map();
  for(const item of prepared){
   if(!homonymsByScope.has(item.scope))homonymsByScope.set(item.scope,new Set(dictionaryHomonymsByForm.get(item.scope)||[]));
   if(item.homonym!==null)homonymsByScope.get(item.scope).add(item.homonym);
  }
  const compatibleInScope=(scope,a,b)=>homonymCompatible(a,b,homonymsByScope.get(scope));
  const splitParts=new Set();
  for(let i=0;i<prepared.length;i++)for(let j=i+1;j<prepared.length;j++){
   const a=prepared[i],b=prepared[j];
   if(a.scope!==b.scope||!compatibleInScope(a.scope,a.homonym,b.homonym)||(a.label&&b.label&&a.label!==b.label))continue;
   const leftValues=[...new Set(a.alternatives.map(normalize).filter(Boolean))];
   const rightValues=[...new Set(b.alternatives.map(normalize).filter(Boolean))];
   const right=new Set(rightValues);
   const overlaps=leftValues.some(value=>right.has(value));
   const sameCompleteSet=leftValues.length===rightValues.length&&leftValues.every(value=>right.has(value));
   if(overlaps&&!sameCompleteSet){splitParts.add(i);splitParts.add(j);}
  }
  for(let index=0;index<prepared.length;index++){
   const {source,entry,part,text,label,scope,homonym,alternatives}=prepared[index];
   const displayMeanings=splitParts.has(index)?alternatives:[text];
   for(const displayMeaning of displayMeanings){
    const item={e:entry,p:part,selectedWord:source.word||undefined,displayMeaning};
    let group=groups.find(g=>g.scope===scope&&compatibleInScope(scope,g.homonym,homonym)&&(!g.label||!label||g.label===label)&&g.items.some(existing=>equivalent(existing,item)));
    if(!group){group={word:entry.word,text:displayMeaning,scope,label,homonym,items:[]};groups.push(group);}
    else if(group.homonym===null&&homonym!==null)group.homonym=homonym;
    if(!group.label)group.label=label;
    if(!group.items.some(x=>x.e.rid===entry.rid&&x.p===part&&normalize(itemMeaning(x))===normalize(displayMeaning))){
     group.items.push(item);
     const displayTexts=[],seen=new Set();
     for(const existing of group.items)for(const alternative of splitAlternatives(itemMeaning(existing))){
      const key=normalize(alternative);
      if(key&&!seen.has(key)){seen.add(key);displayTexts.push(alternative);}
     }
     group.displayTexts=displayTexts;
     group.text=group.displayTexts.join(', ');
    }
   }
  }
  return groups;
 }
 root.HebrewMeaningConsolidation={merge,normalize,labelKey,canonicalMeaningKey,splitAlternatives,reviewedSynonymPairs,reviewedNonSynonymPairs,deferredSynonymPairs,reviewedSenseSegmentPairRefs,pairKey,equivalent};
})(typeof window==='undefined'?globalThis:window);
