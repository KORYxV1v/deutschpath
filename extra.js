/* Nursing topics added on top of the 10 original ones: title|titleDe, v = words, d = dialogue (speaker|de|ar) */
DP.pflege(`
#T النظافة الشخصية للمريض|Körperpflege
v die Körperpflege=العناية بنظافة الجسم;die Waschschüssel=طشت الغسيل;das Handtuch=الفوطة;die Mundpflege=العناية بالفم;sich waschen=يغسل نفسه;eincremen=يدهن كريم
d Du|Ich helfe Ihnen jetzt beim Waschen.|هساعدك تغسل دلوقتي.
d Patient|Das Wasser ist zu kalt.|المية ساقعة أوي.
d Du|Entschuldigung, ich mache es wärmer.|آسف، هدفيها.
d Du|Möchten Sie sich das Gesicht selbst waschen?|تحب تغسل وشك بنفسك؟
d Patient|Ja, das kann ich noch allein.|أيوه، دي لسه أقدر أعملها لوحدي.
#T الأكل والشرب|Essen und Trinken reichen
v die Schonkost=أكل خفيف;die Trinkmenge=كمية الشرب;der Schnabelbecher=كوباية بمصاصة (للمرضى);die Schluckstörung=صعوبة البلع;nüchtern=صايم;das Essen anreichen=يأكّل المريض
d Du|Haben Sie heute schon etwas getrunken?|شربت حاجة النهارده؟
d Patient|Nur eine Tasse Tee.|فنجان شاي بس.
d Du|Sie sollten mehr trinken.|المفروض تشرب أكتر.
d Du|Morgen müssen Sie vor der Untersuchung nüchtern bleiben.|بكرة لازم تكون صايم قبل الفحص.
d Patient|Darf ich Wasser trinken?|ينفع أشرب مية؟
d Du|Ich frage den Arzt und sage Ihnen Bescheid.|هسأل الدكتور وأقولك.
#T الحركة ونقل المريض|Mobilisation
v die Mobilisation=تحريك المريض;der Rollstuhl=الكرسي المتحرك;der Rollator=المشاية بعجل;das Aufstehen=القيام;die Bremse=الفرامل;sich aufsetzen=يقعد (من النوم)
d Du|Wir stehen jetzt langsam zusammen auf.|هنقوم دلوقتي سوا بالراحة.
d Patient|Mir ist ein bisschen schwindelig.|حاسس بدوخة شوية.
d Du|Dann bleiben Sie kurz sitzen.|يبقى خليك قاعد شوية.
d Du|Die Bremsen am Rollstuhl sind fest.|فرامل الكرسي متقفلة.
d Patient|Gut, jetzt geht es wieder.|تمام، دلوقتي بقيت كويس.
#T الوقاية من السقوط|Sturzprophylaxe
v der Sturz=الوقعة;das Sturzrisiko=خطر الوقوع;die Klingel=جرس النداء;das Bettgitter=حاجز السرير;rutschfest=مانع للانزلاق;stürzen=يقع
d Du|Bitte klingeln Sie, bevor Sie aufstehen.|لو سمحت رن الجرس قبل ما تقوم.
d Patient|Ich will Sie nicht stören.|مش عايز أتعبك.
d Du|Sie stören nicht. Ihre Sicherheit ist wichtig.|مفيش تعب. أمانك مهم.
d Du|Ziehen Sie bitte die rutschfesten Socken an.|البس الشراب المانع للتزحلق لو سمحت.
d Patient|Gut, ich klingle das nächste Mal.|ماشي، المرة الجاية هرن.
#T الوقاية من قرح الفراش|Dekubitusprophylaxe
v der Dekubitus=قرحة الفراش;die Lagerung=وضعية المريض;umlagern=يغير وضعية المريض;die Rötung=الاحمرار;die Ferse=كعب الرجل;das Steißbein=عضمة العصعص
d Du|Ich muss Sie jetzt auf die linke Seite drehen.|لازم أقلبك دلوقتي على جنبك الشمال.
d Patient|Schon wieder?|تاني؟
d Du|Ja, so vermeiden wir ein Druckgeschwür.|أيوه، كده بنمنع قرحة الضغط.
d Du|Am Steißbein sehe ich eine Rötung.|شايف احمرار عند العصعص.
d Du|Ich dokumentiere das und informiere die Pflegefachkraft.|هسجل ده وأبلغ الممرضة المسؤولة.
#T النظافة ومنع العدوى|Hygiene und Infektionsschutz
v die Händedesinfektion=تطهير الإيد;der Handschuh=الجوانتي;der Mundschutz=الكمامة;der Schutzkittel=المريلة الواقية;die Isolation=العزل;desinfizieren=يطهر
d Kollegin|Hast du dir die Hände desinfiziert?|طهرت إيدك؟
d Du|Ja, vor und nach jedem Patienten.|أيوه، قبل وبعد كل مريض.
d Kollegin|Zimmer 3 ist ein Isolationszimmer.|أوضة ٣ أوضة عزل.
d Du|Dann ziehe ich Kittel, Handschuhe und Mundschutz an.|يبقى هلبس المريلة والجوانتي والكمامة.
d Kollegin|Genau. Und wirf alles im Zimmer weg.|بالظبط. وارمي كل حاجة جوه الأوضة.
#T إعطاء الأدوية|Medikamentengabe
v die Dosis=الجرعة;die Verordnung=أمر العلاج المكتوب;der Beipackzettel=النشرة;die Wechselwirkung=تداخل الأدوية;verabreichen=يدي (دوا);die Unverträglichkeit=عدم التحمل
d Du|Wie heißen Sie und wann sind Sie geboren?|اسمك إيه وتاريخ ميلادك إيه؟
d Patient|Erika Schmidt, am dritten Mai 1948.|إيريكا شميت، ٣ مايو ١٩٤٨.
d Du|Danke. Hier ist Ihre Tablette gegen den Bluthochdruck.|شكرًا. اتفضلي قرص الضغط.
d Patient|Muss ich sie vor dem Essen nehmen?|آخده قبل الأكل؟
d Du|Nein, nach dem Frühstück mit einem Glas Wasser.|لا، بعد الفطار بكوباية مية.
#T السكر في الدم|Blutzucker und Diabetes
v der Blutzucker=سكر الدم;die Unterzuckerung=هبوط السكر;das Insulin=الإنسولين;der Pen=قلم الإنسولين;der Teststreifen=شريط القياس;zittrig=بيرتعش
d Patient|Ich fühle mich zittrig und schwitze.|حاسس إني برتعش وعرقان.
d Du|Ich messe sofort Ihren Blutzucker.|هقيس سكرك حالًا.
d Du|Der Wert ist sehr niedrig. Trinken Sie bitte diesen Saft.|القراءة واطية أوي. اشرب العصير ده لو سمحت.
d Du|In fünfzehn Minuten messe ich noch einmal.|هقيس تاني بعد ربع ساعة.
d Du|Ich informiere auch den Arzt.|وهبلغ الدكتور كمان.
#T التنفس والأكسجين|Atmung und Sauerstoff
v die Atmung=التنفس;die Sauerstoffsättigung=نسبة تشبع الأكسجين;die Nasenbrille=خرطوم الأكسجين للأنف;das Inhalationsgerät=جهاز البخار;der Auswurf=البلغم;abhusten=يطلع البلغم
d Patient|Ich bekomme schlecht Luft.|مش عارف آخد نفسي.
d Du|Setzen Sie sich bitte aufrecht hin.|اقعد مفرود لو سمحت.
d Du|Ihre Sättigung ist bei 89 Prozent.|التشبع عندك ٨٩ في المية.
d Du|Ich rufe sofort den Arzt.|هنادي الدكتور حالًا.
d Patient|Bitte bleiben Sie bei mir.|خليك جنبي لو سمحت.
d Du|Ich bleibe bei Ihnen. Atmen Sie ruhig.|أنا معاك. اتنفس بهدوء.
#T الإخراج|Ausscheidung
v der Urin=البول;der Stuhlgang=التبرز;die Bettpfanne=القصرية;der Katheter=القسطرة;die Verstopfung=الإمساك;die Ausscheidung=الإخراج
d Du|Hatten Sie heute schon Stuhlgang?|اتبرزت النهارده؟
d Patient|Nein, seit drei Tagen nicht.|لا، من تلات أيام.
d Du|Haben Sie Bauchschmerzen?|عندك وجع في بطنك؟
d Patient|Ein bisschen.|شوية.
d Du|Ich notiere das und spreche mit dem Arzt.|هسجل ده وأكلم الدكتور.
#T قبل وبعد العملية|Vor und nach der Operation
v die Einverständniserklärung=إقرار الموافقة;die Narkose=البنج;der Aufwachraum=أوضة الإفاقة;die Drainage=الدرنقة;die Thrombose=الجلطة الوريدية;die Thrombosestrümpfe=شرابات منع الجلطة
d Du|Haben Sie seit Mitternacht etwas gegessen?|أكلت حاجة من نص الليل؟
d Patient|Nein, nichts.|لا، ولا حاجة.
d Du|Bitte legen Sie Schmuck und Brille ab.|اقلع الدهب والنضارة لو سمحت.
d Du|Nach der Operation sind Sie im Aufwachraum.|بعد العملية هتبقى في أوضة الإفاقة.
d Patient|Wer informiert meine Familie?|مين هيبلغ أهلي؟
d Du|Der Arzt ruft Ihre Tochter an.|الدكتور هيتصل ببنتك.
#T تقييم الألم|Schmerzerfassung
v die Schmerzskala=مقياس الألم;stechend=ألم زي الطعن;dumpf=ألم تقيل ومكتوم;ziehend=ألم شادد;ausstrahlen=الألم بيسمّع;nachlassen=يخف
d Du|Wie stark sind die Schmerzen von null bis zehn?|الألم قد إيه من صفر لعشرة؟
d Patient|Ungefähr sieben.|حوالي سبعة.
d Du|Ist der Schmerz stechend oder dumpf?|الألم زي الطعن ولا مكتوم؟
d Patient|Stechend, und er strahlt ins Bein aus.|زي الطعن، وبيسمّع في رجلي.
d Du|Ich hole Ihr Schmerzmittel nach Anordnung.|هجيب المسكن حسب أمر الدكتور.
#T كلام مع أهل المريض|Gespräch mit Angehörigen
v der Angehörige=القريب (من أهل المريض);die Besuchszeit=ميعاد الزيارة;die Vollmacht=التوكيل;die Auskunft=المعلومة / الإفادة;sich Sorgen machen=يقلق;Bescheid geben=يبلغ
d Angehörige|Wie geht es meinem Vater?|والدي عامل إيه؟
d Du|Er hat gut geschlafen und heute etwas gegessen.|نام كويس وأكل حاجة النهارده.
d Angehörige|Was sagen die Untersuchungen?|الفحوصات بتقول إيه؟
d Du|Darüber darf nur der Arzt Auskunft geben.|ده الدكتور بس اللي يقدر يقوله.
d Du|Ich sage ihm Bescheid, dass Sie hier sind.|هبلغه إن حضرتك هنا.
`);
DP.passages({
A1:[{title:"Laras Tag",text:"Lara kommt aus Jordanien. Sie ist Krankenschwester und lernt Deutsch. Am Morgen steht sie um sechs Uhr auf und trinkt Tee. Dann fährt sie mit dem Bus ins Krankenhaus. Am Abend lernt sie eine Stunde und geht um elf Uhr ins Bett.",
q:[["من أين لارا؟","من الأردن","من مصر","من لبنان"],["بتشتغل إيه؟","ممرضة","دكتورة","مدرسة"],["بتروح الشغل بإيه؟","بالأتوبيس","بالقطر","بالعجلة"],["بتقوم الساعة كام؟","ستة","سبعة","خمسة"]]},
{title:"Der Deutschkurs",text:"Der Deutschkurs beginnt am Montag um achtzehn Uhr. Er ist in Zimmer 12. Der Kurs kostet achtzig Euro im Monat. Die Lehrerin heißt Frau Becker. Bitte bringen Sie ein Heft mit.",
q:[["الكورس بيبدأ إمتى؟","الاتنين ١٨:٠٠","الجمعة ١٨:٠٠","الاتنين ٨:٠٠"],["تمنه كام في الشهر؟","٨٠ يورو","١٨ يورو","١٢ يورو"],["المطلوب تجيب إيه؟","كراسة","كمبيوتر","صورة"],["اسم المدرسة إيه؟","السيدة بيكر","السيدة فيبر","السيدة مولر"]]}],
A2:[{title:"Eine Reise nach Berlin",text:"Letzten Sommer ist Karim nach Berlin geflogen. Er hat dort eine Woche bei einem Freund gewohnt. Zuerst haben sie das Brandenburger Tor besichtigt, danach waren sie in einem Museum. Am letzten Tag hat es stark geregnet, deshalb sind sie zu Hause geblieben.",
q:[["كريم سافر إزاي؟","بالطيارة","بالقطر","بالعربية"],["قعد فين؟","عند صاحبه","في فندق","في بيت طلبة"],["قعد قد إيه؟","أسبوع","شهر","يومين"],["ليه فضلوا في البيت آخر يوم؟","عشان المطر","عشان كان تعبان","عشان المتحف قافل"]]},
{title:"E-Mail von der Arbeit",text:"Liebe Frau Nabil, die Besprechung am Donnerstag beginnt nicht um neun, sondern um zehn Uhr. Bitte bringen Sie den Dienstplan mit. Außerdem müssen alle neuen Mitarbeiter bis Freitag das Formular abgeben. Mit freundlichen Grüßen, Thomas Wagner",
q:[["الاجتماع بقى الساعة كام؟","عشرة","تسعة","تمانية"],["مطلوب تجيب إيه؟","جدول الورديات","العقد","الباسبور"],["آخر ميعاد للاستمارة؟","الجمعة","الخميس","الاتنين"],["مين المطلوب منه الاستمارة؟","كل الموظفين الجداد","الدكاترة","المدير"]]}],
B1:[{title:"Arbeiten im Schichtdienst",text:"Viele Pflegekräfte arbeiten im Schichtdienst. Das hat Vorteile: Man hat manchmal unter der Woche frei und bekommt für Nachtschichten eine Zulage. Andererseits ist der Schlaf oft unregelmäßig, und am Wochenende sieht man Freunde seltener. Fachleute empfehlen, nach der Nachtschicht in einem dunklen Zimmer zu schlafen und feste Mahlzeiten einzuhalten.",
q:[["إيه ميزة الورديات المذكورة؟","بدل مادي لورديات الليل","إجازة كل ويك إند","شغل أقل"],["إيه العيب المذكور؟","النوم مش منتظم","المرتب قليل","مفيش إجازة"],["الخبراء بينصحوا بإيه بعد وردية الليل؟","النوم في أوضة ضلمة","الرياضة على طول","شرب القهوة"],["النص بيتكلم عن مين؟","طاقم التمريض","الطلبة","السواقين"]]},
{title:"Online lernen",text:"Immer mehr Menschen lernen Sprachen mit dem Handy. Die Programme sind praktisch, weil man überall üben kann, sogar im Bus. Allerdings reicht eine App allein meistens nicht aus. Wer gut sprechen möchte, sollte auch mit echten Menschen reden, zum Beispiel in einem Kurs oder mit einem Tandempartner.",
q:[["ليه البرامج عملية؟","تقدر تتمرن في أي مكان","مجانية دايمًا","بتدي شهادة"],["هل التطبيق لوحده كفاية؟","غالبًا لأ","أيوه دايمًا","النص مقالش"],["اللي عايز يتكلم كويس يعمل إيه؟","يتكلم مع ناس حقيقيين","يقرا أكتر بس","يغير التطبيق"],["إيه مثال المكان المذكور؟","الأتوبيس","المطبخ","المكتبة"]]}],
B2:[{title:"Pflegekräfte aus dem Ausland",text:"Deutschland fehlen in der Pflege viele Fachkräfte. Deshalb werben Kliniken gezielt Personal aus dem Ausland an. Die Bewerberinnen und Bewerber müssen ihren Abschluss anerkennen lassen und in der Regel Deutschkenntnisse auf dem Niveau B2 nachweisen; die Regeln unterscheiden sich jedoch je nach Bundesland und Verfahren. Kritiker bemängeln, dass die Einarbeitung oft zu kurz sei. Gute Kliniken begleiten neue Mitarbeitende deshalb über mehrere Monate.",
q:[["ليه المستشفيات بتستقطب من برة؟","عشان فيه نقص في العمالة المؤهلة","عشان المرتبات قليلة برة","عشان القانون بيلزمها"],["إيه المستوى المطلوب عادة حسب النص؟","B2، والقواعد بتختلف","A1","C2 دايمًا"],["النقاد بينتقدوا إيه؟","إن تدريب البداية قصير","إن الامتحان سهل","إن العقود طويلة"],["المستشفيات الكويسة بتعمل إيه؟","بتتابع الجداد كذا شهر","بتلغي المعادلة","بتقلل الورديات"]]},
{title:"Künstliche Intelligenz im Krankenhaus",text:"Programme mit künstlicher Intelligenz können große Datenmengen auswerten und zum Beispiel auf Veränderungen der Vitalzeichen hinweisen. Befürworter sehen darin eine Entlastung für das Personal. Skeptiker warnen hingegen, dass zu viele Fehlalarme die Aufmerksamkeit verringern und dass sensible Patientendaten geschützt werden müssen. Die Verantwortung für Entscheidungen bleibt bei den Menschen.",
q:[["البرامج تقدر تعمل إيه حسب النص؟","تنبه لتغير العلامات الحيوية","تعمل العمليات","تكتب الروشتة لوحدها"],["المؤيدين شايفين إيه؟","تخفيف العبء عن الطاقم","توفير في المرتبات","إلغاء التمريض"],["المتشككين بيحذروا من إيه؟","الإنذارات الغلط الكتير","إن الجهاز بطيء","إن المرضى مش هيدفعوا"],["المسؤولية على مين؟","على البشر","على البرنامج","على الشركة بس"]]}]
});
