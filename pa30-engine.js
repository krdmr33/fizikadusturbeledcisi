/* PhysAtlas V30: lightweight, private multilingual question analysis. */
const PA30 = (() => {
  const langs=['az','en','ru','tr','fr'];
  const normalize = value => String(value||'').toLowerCase().replace(/ə/g,'e').replace(/ı/g,'i').replace(/ё/g,'е').normalize('NFD').replace(/\p{M}/gu,'').replace(/(\p{L})\1{2,}/gu,'$1').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
  const words = s => normalize(s).split(' ').filter(Boolean);
  const group = (az,en,ru,tr,fr) => ({az,en,ru,tr,fr});
  const text = {
    greet:group('Salam! 🙂 Nə barədə danışaq?','Hello! 🙂 What would you like to talk about?','Привет! 🙂 О чём поговорим?','Selam! 🙂 Ne hakkında konuşalım?','Salut ! 🙂 De quoi veux-tu parler ?'),
    informal:group('Hə, buradayam! 😄 Nə demək istəyirsən?','Hey! 😄 What’s on your mind?','Я здесь! 😄 Что хочешь сказать?','Buradayım! 😄 Ne demek istiyorsun?','Je suis là ! 😄 Qu’est-ce que tu veux dire ?'),
    how:group('Kömək etməyə hazıram! Fizikada nəyi öyrənirsən?','I’m ready to help! What are you learning in physics?','Готов помочь! Что изучаешь по физике?','Yardım etmeye hazırım! Fizikte ne öğreniyorsun?','Je suis prêt à aider ! Qu’étudies-tu en physique ?'),
    meyxana:group('Meyxana istəyirsən? Buyur, fizika mövzusunda balaca bir bənd:\n\nSürət yolu zamana bölər,\nQüvvə təcili hərəkətə gətirər.\nDüsturun şərtini yoxla hər zaman,\nFizika sirrini açar hər insan.','Here is a short original physics rhyme:\nDistance over time, speed in sight;\nCheck your units, get it right.','Вот короткий стишок о физике:\nПуть на время раздели,\nСкорость верную найди.','İşte kısa bir fizik tekerlemesi:\nYolu zamana böl, hızı bul,\nBirimi kontrol et, doğruyu bul.','Voici un petit vers de physique :\nLa distance divisée par le temps,\nDonne la vitesse, tout simplement.'),
    cat:group('Pişiklər barədə soruşursan? Məsələn, pişiklərin havada necə çevrilməsi bucaq impulsunun qorunması ilə bağlı maraqlı fizika nümunəsidir. Nəyi bilmək istəyirsən?','Are you asking about cats? A cat turning in midair is an interesting example of angular momentum. What would you like to know?','Ты спрашиваешь о кошках? Переворот кошки в воздухе — интересный пример сохранения момента импульса. Что именно хочешь узнать?','Kedileri mi soruyorsun? Kedinin havada dönmesi açısal momentumla ilgili ilginç bir örnektir. Neyi merak ediyorsun?','Tu parles des chats ? Leur retournement en l’air illustre le moment cinétique. Que veux-tu savoir ?'),
    help:group('Əlbəttə. Hansı hissə çətindir? Mövzunun adını, düsturu və ya məsələni yaz; birlikdə addım-addım baxaq.','Of course. Which part is difficult? Share a topic, formula or problem and we can work through it.','Конечно. Что вызывает трудности? Напиши тему, формулу или задачу.','Elbette. Hangi kısım zor? Konuyu, formülü veya soruyu yaz; adım adım inceleyelim.','Bien sûr. Quelle partie est difficile ? Écris le sujet, la formule ou le problème.'),
    identity:group('Mən PhysAtlas Assistant-əm. Fizika, düsturlar və məsələlər üzrə yerli, qayda əsaslı köməkçiyəm. İnternetdə özüm axtarmıram və səhv edə bilərəm.','I’m PhysAtlas Assistant, a local, rule-based physics helper. I don’t browse the web and can make mistakes.','Я PhysAtlas Assistant, локальный помощник по физике на основе правил. Не ищу в интернете и могу ошибаться.','Ben PhysAtlas Assistant, yerel ve kural tabanlı fizik yardımcısıyım. İnternette arama yapamam ve hata yapabilirim.','Je suis PhysAtlas Assistant, un assistant local de physique fondé sur des règles. Je ne navigue pas sur Internet et peux me tromper.'),
    thanks:group('Buyur! Başqa sualın varsa, yaza bilərsən.','You’re welcome! Feel free to ask another question.','Пожалуйста! Можешь задать другой вопрос.','Rica ederim! Başka bir soru sorabilirsin.','Avec plaisir ! Tu peux poser une autre question.'),
    capabilities:group('Mövzuları izah edə, düsturları tapa, kəmiyyətləri hesablaya və müəyyən danışıq ifadələrini anlaya bilirəm. Sualını sərbəst şəkildə yaz; əmin olmasam, dəqiqləşdirməyini istəyəcəyəm.','I can explain physics, find formulas, calculate quantities and recognize some everyday phrases. If unsure, I will ask for clarification.','Я объясняю физику, нахожу формулы, вычисляю величины и понимаю некоторые разговорные выражения. При необходимости уточню вопрос.','Fiziği açıklayabilir, formülleri bulabilir, büyüklükleri hesaplayabilir ve bazı günlük ifadeleri anlayabilirim. Emin değilsem sorunu netleştirmeni isterim.','Je peux expliquer la physique, trouver des formules, calculer des grandeurs et reconnaître certaines expressions familières. Si nécessaire, je te demanderai de préciser.'),
    bye:group('Sağ ol! Dərslərində uğurlar.','Goodbye! Good luck with your studies.','До свидания! Удачи в учёбе.','Görüşürüz! Derslerinde başarılar.','Au revoir ! Bonne chance dans tes études.'),
    joke:group('Kiçik fizika zarafatı: Elektron niyə həmişə mənfi danışır? Çünki yükü mənfidir.','A little physics joke: Why is the electron so negative? Because of its charge.','Физическая шутка: почему электрон настроен отрицательно? У него отрицательный заряд.','Küçük fizik şakası: Elektron neden bu kadar negatif? Yükü yüzünden.','Petite blague : pourquoi l’électron est-il si négatif ? À cause de sa charge.'),
    clarify:group('Bunu dəqiq müəyyən edə bilmədim. Sualı bir az başqa sözlərlə yaz və ya hansı anlayışı nəzərdə tutduğunu de.','I’m not sure I understood. Could you rephrase or name the concept you mean?','Не уверен, что понял. Переформулируй вопрос или назови понятие.','Tam anlayamadım. Soruyu başka sözlerle yazabilir veya kavramın adını belirtebilirsin.','Je ne suis pas sûr d’avoir compris. Reformule ou précise la notion.'),
    compare:group('Bu anlayışları müqayisə edək. Düsturların fərqli tətbiq şərtlərinə diqqət et.','Let’s compare these concepts. Notice the different conditions for the formulas.','Сравним эти понятия. Обрати внимание на условия применения формул.','Bu kavramları karşılaştıralım. Formüllerin uygulama koşullarına dikkat et.','Comparons ces notions. Observe les conditions d’application des formules.'),
    info:group('Sualına uyğun məlumatı tapdım. Tətbiq şərtlərini də oxu.','I found relevant information. Check the conditions of application too.','Нашёл подходящее объяснение. Проверь условия применения.','Uygun bilgiyi buldum. Uygulama koşullarını da kontrol et.','J’ai trouvé une explication pertinente. Vérifie aussi les conditions d’application.'),
    follow:group('Əvvəlki anlayışa yenidən baxaq:','Let’s revisit the previous concept:','Вернёмся к предыдущему понятию:','Önceki kavrama tekrar bakalım:','Revenons à la notion précédente :')
  };
  const greets=['salam','slm','selam','hello','helo','hallo','hi','hey','hrllo','hii','merhaba','привет','прив','здравствуйте','bonjour','salut','coucou','good morning','good evening','good afternoon','sup','salaam','salamlar','salam aleykum','sabahiniz xeyir','sabah xeyir','axsamin xeyir','iyi gunler','bonsoir'];
  const concepts=[
    {q:/^(?:(?:what is|define|explain|tell me about|что такое|объясни|qu est ce que|explique) )?(?:etalet|inersiya|inertsiya|inertia|инерция|eylemsizlik|inertie)(?: (?:nedir|nedi|ne demek|nece izah olunur|nedemek|nedir anlat))?$/u, a:group('Ətalət — cismin sürətinin dəyişməsinə qarşı xüsusiyyətidir. Nəticə qüvvə sıfırdırsa, cisim sükunətdə qalır və ya sabit sürətlə düzxətli hərəkət edir. Bu, Nyutonun birinci qanunudur.','Inertia is the tendency of an object to resist changes in velocity. With zero net force it stays at rest or moves at constant velocity. This is Newton’s first law.','Инерция — сохранение скорости тела при нулевой равнодействующей силе. Это первый закон Ньютона.','Eylemsizlik, cismin hızındaki değişime direnme özelliğidir. Net kuvvet sıfırsa cisim durur veya sabit hızla hareket eder.','L’inertie est la tendance d’un corps à conserver sa vitesse lorsque la résultante des forces est nulle.')},
    {q:/^(?:(?:what is|explain|tell me about|что такое|объясни|explique) )?(?:nyut[o]?n(?:un)? (?:qanunu|qanunlari)|niyuton(?:un)? qanunlari|newton(?: s)? laws?|(?:закон|законы) ньютона|newton yasalar[i]?|lois? de newton)(?: (?:nedir|nedi|izah et|anlat))?$/u, a:group('Nyutonun üç qanunu: 1. Nəticə qüvvə sıfır olduqda sürət dəyişmir. 2. Sabit kütləli cisim üçün Fₙₑₜ = ma. 3. İki cisim bir-birinə modulca bərabər və istiqamətcə əks qüvvə ilə təsir edir; bu qüvvələr fərqli cisimlərə tətbiq olunur.','Newton’s three laws: 1. Zero net force means constant velocity. 2. For constant mass, F_net = ma. 3. Two interacting bodies exert equal and opposite forces on each other, on separate bodies.','Три закона Ньютона: 1. При нулевой равнодействующей скорость постоянна. 2. Для постоянной массы F = ma. 3. Взаимные силы равны по модулю и противоположны, приложены к разным телам.','Newton’un üç yasası: 1. Net kuvvet sıfırsa hız sabittir. 2. Sabit kütle için F = ma. 3. Etkileşen iki cisme eşit büyüklükte, zıt yönlü kuvvetler etki eder.','Trois lois de Newton : 1. Résultante nulle, vitesse constante. 2. À masse constante, F = ma. 3. Deux corps en interaction exercent des forces opposées de même norme, appliquées à des corps distincts.')},
    {q:/^(?:(?:what is|define|explain|что такое|qu est ce que) )?(?:suret|surat|speed|скорость|hiz|vitesse)(?: (?:nedir|nedi|ne demek|nedemek))?$/u,a:group('Sürət cismin nə qədər tez hərəkət etdiyini göstərir. Bərabərsürətli hərəkətdə v = s/t; orta yol sürəti isə ümumi yolun ümumi zamana nisbətidir. SI vahidi m/s-dir.','Speed describes how fast an object moves. For uniform motion v = s/t; average speed is total distance divided by total time. SI unit: m/s.','Скорость показывает, как быстро движется тело. При равномерном движении v = s/t; средняя путевая скорость — весь путь, делённый на всё время. Единица СИ: м/с.','Sürat, cismin ne kadar hızlı hareket ettiğini gösterir. Düzgün harekette v = s/t; ortalama sürat toplam yolun toplam zamana oranıdır. Birim m/s.','La vitesse indique la rapidité du mouvement. Pour un mouvement uniforme, v = s/t ; la vitesse moyenne est la distance totale divisée par la durée totale. Unité SI : m/s.')},
    {q:/^(?:(?:what is|define|explain|что такое|qu est ce que) )?(?:enerji|energy|энергия|energie)(?: (?:nedir|nedi|ne demek|nece tapilir|nece tapim))?$/u,a:group('Enerji fiziki sistemin iş görə bilmək qabiliyyətini xarakterizə edir. SI vahidi joul (J). Düstur enerji növündən asılıdır: kinetik Eₖ = mv²/2, cazibə potensial enerjisi Eₚ = mgh (sabit g yaxınlaşmasında).','Energy is a physical quantity associated with the capacity to do work. SI unit: joule (J). The formula depends on the form: kinetic energy = mv²/2; gravitational potential energy = mgh near Earth for constant g.','Энергия характеризует способность системы совершать работу. Единица — джоуль (Дж). Формула зависит от вида: кинетическая mv²/2, потенциальная mgh при постоянном g.','Enerji iş yapabilme kapasitesiyle ilişkili fiziksel büyüklüktür. Birimi joule (J). Kinetik enerji mv²/2, sabit g için yerçekimi potansiyel enerjisi mgh.','L’énergie est liée à la capacité d’un système à effectuer un travail. Unité : joule (J). Énergie cinétique mv²/2 ; potentielle de pesanteur mgh si g est constant.')}
  ];
  const basicCompare=group('Kütlə cismin ətalət ölçüsüdür, SI vahidi kg-dır. Çəki isə cismin dayağa və ya asqıya təsir etdiyi qüvvədir, vahidi N-dur. Sükunətdə və ya sabit sürətlə hərəkətdə P = mg (başqa şaquli qüvvə yoxdursa). Kütlə adətən sabitdir, çəki təcilə və qravitasiya sahəsinə görə dəyişə bilər.','Mass measures inertia, in kg. Weight here means the force on a support or suspension, in N. At rest or constant velocity with no additional vertical force, P = mg. Mass remains the same while the apparent weight can vary with acceleration and gravity.','Масса — мера инертности, в кг. Вес тела — сила, с которой тело действует на опору или подвес, в Н. При покое или равномерном движении без других вертикальных сил P = mg. Вес может меняться при ускорении, масса — нет.','Kütle eylemsizliğin ölçüsüdür, birimi kg. Burada ağırlık cismin desteğe veya askıya uyguladığı kuvvettir, birimi N. Başka düşey kuvvet yoksa durgunlukta veya sabit hızda P = mg. Kütle sabit kalırken görünen ağırlık değişebilir.','La masse mesure l’inertie, en kg. Ici, le poids apparent est la force exercée sur un support ou une suspension, en N. Au repos ou à vitesse constante sans autre force verticale, P = mg. La masse reste constante tandis que le poids apparent peut varier.');
  const canonical=[
    /\/(?:nyuton-qanunlari|newtons-laws)\/#formula-1$/u,
    /\/(?:nyuton-qanunlari|newtons-laws)\/#formula-([2-9]|1[0-9])$/u,
    /\/(?:enerji|energy)\/#formula-[12]$/u,
    /\/(?:elektrik-yuku-ve-sahesi|electric-charge-and-field)\/#formula-7$/u,
    /\/(?:elastiklik-ve-surtunme-quvvesi|elasticity-and-friction)\/#formula-5$/u,
    /\/(?:duzxetli-berabersuretli-hereket|uniform-linear-motion)\/#formula-1$/u,
    /\/(?:aerohidrostatika|fluid-statics)\/#formula-1$/u
  ];
  const informal=/^(?:(?:ae|ay|ala|ey|hey|a|oi|yo) +)?(?:pisiy|pisik|pishik|qaqa|qaqas|qardas|dostum|brat|bro|dude|kanka|abi|kardes|брат|бро|друг|frero|mec)(?: +(?:burdasan|necesen|necese|ne var|hey|sal[a]?m))?$/u;
  const commonStop=new Set(words('qaqa qaqas qardas dostum salam hello hey hrllo selam merhaba bonjour xais xahis deyersen deyə bilərsən zəhmət zehmet zəhmet xahiş tapım tapmaq tapılır tapilir tapilirsa tapilir ki nedi nədı nedi neydi necəki gərək gereksə etməli etmeliyem istiyirem istəyirəm отличия отличается отличаются отличается разницу arasında bulunur bulurum bulunabilir hesaplanır hesaplanir trouve calcule calculate nə ne nədir nəyi necə niyə nəyə hansı hansıdır hansısa mənə mən sən bir bu bunu belə həmin olan olur olsa edər necədir izah izahını et elə eliyə bilərsən başa sal deyə de demək danış ver göstər yaz tap hesabla düstur düsturu düsturunu düsturlar formula formulu nə deməkdir xahiş zəhmət olmasa misal nümunə barədə haqqında ilə üçün və da də mı mi ki görə arası arasındakı fərq fərqi compare difference versus vs what why how where which who is are am was were the a an me my could would should can you please tell explain show about of for and with in on at to from as by this that these those it its do does did work works use used applications formula formulas equation equations example examples calculate find help understand что чем как почему когда где какой какая какие это значит означает из в на и или для по к с со о об мне ты расскажи объясни объяснение формула формулы пример примеры найти вычисли решить разница отличие между пожалуйста nedir ne neden nasıl hangi kim bu şu o ben bana sen için ile ve veya bir olan anlat açıkla göster nedemek demek formül formülü formülleri hesapla örnek örneği fark farkı arasındaki hakkında que quoi quel quelle quels quelles pourquoi comment qui est sont le la les un une des de du d l dans en à avec pour par et ou ce cette ces cela ça moi tu vous explique expliquer dis donne montre formule formules équation exemple exemples calculer trouver différence entre aide svp'));
  const follow = /^(?:(?:bes|peki|and|et|а|ну) )?(?:niye|nece|daha etrafli|basa sal|izah et|bunu izah et|bunun dusturu|dusturunu de|dusturu nedir|vahidi|vahidi nedir|numune|misal|bir de izah et|daha sade(?: izah et)?|why|how|explain more|explain it|its formula|formula|unit|units|example|simpler|more details|почему|как|объясни|подробнее|формула|единица|пример|проще|neden|nasil|acikla|ornek|formulu|birimi|daha basit|pourquoi|comment|explique|exemple|formule|unite|plus simplement|plus de details)$/u;
  const comparison=/(?:ferq|muqayise|difference|compare|versus|разниц|отлич|сравни|fark|karsilastir|compar|difference)/u;
  function distanceOne(a,b) {
    if(a===b)return true;
    if(Math.abs(a.length-b.length)>1)return false;
    if(a.length===b.length){let diff=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])diff.push(i);return diff.length===1||diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]}
    if(a.length>b.length)[a,b]=[b,a];
    let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i)===b.slice(i+1);
  }
  function conversation(raw,lang) {
    let s=normalize(raw);
    if(!s||/[=+*/\d]/u.test(raw))return null;
    if(!informal.test(s))s=s.replace(/^(?:ae|ay|ala|qaqa|qaqas|qardas|dostum|bro|brat|kanka|abi|hey|ey) +(?=\S)/u,'').replace(/ +(?:qaqa|qardas|dostum|bro|kanka|abi)$/u,'');
    const short=words(s);
    const askIntro={
      az:/^(?:salam )?(?:senden |sene )?(?:fizikaya aid |fizikadan |fizika ile bagli )?(?:bir )?(?:sual|sey) (?:(?:sorusmaq|vermek) ist(?:e|i)yirem|sorusacam|sorusacagam)$/u,
      en:/^(?:(?:hello|hi|hey) )?(?:i (?:have|want to ask|would like to ask) (?:you )?(?:a )?(?:physics question|question about physics|question))$/u,
      tr:/^(?:merhaba |selam )?(?:sana )?(?:fizikle ilgili |fizik hakkinda )?(?:bir )?soru sormak istiyorum$/u,
      ru:/^(?:привет )?(?:я )?(?:хочу задать|можно задать|у меня) (?:тебе )?вопрос(?: по физике)?$/u,
      fr:/^(?:bonjour |salut )?(?:je (?:veux|voudrais) (?:te )?poser une question|j ai une question)(?: (?:de|sur la) physique)?$/u
    };
    if(askIntro[lang]?.test(s))return group("Salam! Əlbəttə, buyur — fizika sualını yaz, birlikdə baxaq.","Of course! Write your physics question and let's work through it.","Конечно! Напиши свой вопрос по физике, разберёмся вместе.","Tabii! Fizik sorunu yaz, birlikte bakalım.","Bien sûr ! Écris ta question de physique, nous allons l’examiner.")[lang];
    if(/(?:kutle|mass|masse|масс)/u.test(s)&&/(?:ceki|weight|poids|вес|agirlik)/u.test(s)&&comparison.test(s))return basicCompare[lang];
    if(/^(?:(?:what is|define|explain|что такое|qu est ce que) )?(?:gerginlik|gerginliyi|voltaj|voltage|напряжение|gerilim|gerilimi|tension)(?: (?:nedir|nedi|nece tapim|nece tapilir|formula|dusturu|formulu|nasil bulunur|как найти|formule))?$/u.test(s))return group('Gərginlik iki nöqtə arasındakı elektrik potensialları fərqidir. U = A/q (elektrik sahəsinin gördüyü iş / yük), omik müqavimət üçün U = IR. SI vahidi voltdur (V).','Voltage is the potential difference between two points. U = W/q (work done by the electric field per charge); across an ohmic resistor, U = IR. SI unit: volt (V).','Напряжение — разность электрических потенциалов. U = A/q (работа поля на единицу заряда); для омического сопротивления U = IR. Единица — вольт (В).','Gerilim iki nokta arasındaki elektrik potansiyel farkıdır. U = W/q (elektrik alanının birim yük başına işi), omik dirençte U = IR. Birim volt (V).','La tension est la différence de potentiel électrique entre deux points. U = W/q (travail du champ par charge), et pour une résistance ohmique U = RI. Unité : volt (V).')[lang];
    for(const c of concepts)if(c.q.test(s))return c.a[lang];
    if(greets.includes(s)||short.length===1&&s.length>=4&&greets.some(t=>t.length>=4&&distanceOne(s,t)))return text.greet[lang];
    if(informal.test(s))return text.informal[lang];
    if(/^(?:(?:ae|ay|ala|qaqa|bro|hey) )?(?:necesen|necesiz|netersen|netersiz|ne var ne yox|ne var|ne xeber|neynirsen|neyniyirsen|nec gedir|nece gedir|how are you|how s it going|what s up|sup|как дела|как ты|nasilsin|naber|ne haber|ca va|comment ca va)$/u.test(s))return text.how[lang];
    if(/^(?:cox sag ol|cox sagol|sag ol|sagol|tesekkur|tesekkurler|tesekkur edirem|thank you|thanks|thx|спасибо|благодарю|tesekkur ederim|sagolasin|merci|merci beaucoup)(?: .{0,25})?$/u.test(s))return text.thanks[lang];
    if(/^(?:helelik|gorusenedek|gorusuruk|xudahafiz|bye|goodbye|see you|пока|до свидания|hoscakal|gorusuruz|au revoir|a bientot)$/u.test(s))return text.bye[lang];
    if(/^(?:sen )?(?:ne bacarirsan|ne bilirsən|ne bilirsen|ne ede bilersen|neye komek edirsən|neye komek edirsen|what can you do|what do you know|что ты умеешь|что ты знаешь|ne yapabilirsin|neler biliyorsun|que peux tu faire|que sais tu faire)$/u.test(s))return text.capabilities[lang];
    if(/^(?:(?:bir|mene|please|s il te plait) )?(?:zarafat|letife|anekdot|joke|blague|espri|шутку|анекдот)(?: (?:de|danis|ele|et|soyle|yap|please))?$/u.test(s)||/^(?:tell me a joke|raconte une blague|расскажи анекдот|расскажи шутку|bir espri yap)$/u.test(s))return text.joke[lang];
    if(/^(?:salam|hello|hi|hey|привет|selam|merhaba|bonjour|salut) (?:necesen|nece sen|necesiz|how are you|как дела|nasilsin|ca va)(?: .{0,15})?$/u.test(s))return text.how[lang];
    if(/^(?:ae |ay |ala |qaqa |bir |mene |gel )*(?:meyxana|meyhana|mehana|meykhana|meyxane|meyhana)(?: (?:de|yaz|soyle|soylede|el[eə]|oxu|de gorek|de da|deye bilersen|n[eə]dir|nedir))?$/u.test(s))return text.meyxana[lang];
    if(/^(?:pisik|pisiy|cat|cats|кот|кошка|kedi|chat|chats)(?: (?:nedir|ne demek|what is|ne|что это))?$/u.test(s))return text.cat[lang];
    if(/^(?:komek et|komek ele|mene komek et|mene yardim et|basa dusmurem|neyniyim|ne edim|need help|help me|i don t understand|i need help|помоги|не понимаю|yardim et|anlamadim|aide moi|je ne comprends pas)$/u.test(s))return text.help[lang];
    if(/^(?:sen nesen|sen kimsən|sen kimsen|sen robot[s]?an|who are you|what are you|are you a robot|кто ты|ты робот|sen kimsin|sen robot musun|qui es tu|tu es un robot)$/u.test(s))return text.identity[lang];
    if(/^(?:burdasan|buradasan|esidirsən|esidirsen|məni esidirsen|meni esidirsen|are you there|you there|ты здесь|burada misin|tu es la)$/u.test(s))return text.informal[lang];
    if(/^(?:yaxsi|ela|super|ok|okay|tamam|oldu|basa dusdum|anladim|got it|understood|great|понял|понятно|хорошо|anladim|tamamdir|d accord|compris|superbe)$/u.test(s))return text.thanks[lang];
    if(/^(?:ne |niye |niyə |why |pourquoi |почему |neden )?(?:goy|sema|sky|небо|gokyuzu|ciel)(?: .*?)?(?:mavi|goy|blue|голуб|син|mavi|bleu)(?: .*?)?$/u.test(s)||/^(?:why is the sky blue|why is the sky blue in the day|почему небо голубое|gokyuzu neden mavi|pourquoi le ciel est bleu)$/u.test(s))return group('Atmosferdəki molekullar qısa dalğa uzunluqlu işığı daha güclü səpir. Günəş işığının mavi hissəsi səmanın müxtəlif istiqamətlərindən gözümüzə çatır. Buna Reyli səpilməsi deyilir.','Air molecules scatter shorter wavelengths of sunlight more strongly; blue light reaches our eyes from many directions. This is Rayleigh scattering.','Молекулы воздуха сильнее рассеивают коротковолновый свет. Голубой свет приходит к нам с разных направлений; это рэлеевское рассеяние.','Hava molekülleri kısa dalga boylu ışığı daha fazla saçar. Mavi ışık gözümüze farklı yönlerden gelir; buna Rayleigh saçılması denir.','Les molécules de l’air diffusent davantage les courtes longueurs d’onde. La lumière bleue arrive de nombreuses directions : c’est la diffusion de Rayleigh.')[lang];
    return null;
  }
  // Index actual titles, formula labels, descriptions and topic names, not fabricated word counts.
  const cache=new WeakMap();
  const tokenSet=s=>new Set(words(s).filter(w=>w.length>=2&&!commonStop.has(w)&&!/^\d+$/.test(w)));
  const suffixes={
    az:['larinin','lerinin','lardan','lerden','larina','lerine','larin','lerin','liginin','liyinin','liginden','liyinden','imiz','imiz','umuz','unuz','iniz','lardan','lardan','lar','ler','inda','inde','unda','unde','inin','unun','inin','nin','nun','dan','den','tan','ten','liq','lik','luq','luk','dir','dur','dir','dur','ini','unu','ini','si','su','si','in','un','im','um','da','de','ta','te','i','u','a','e'],
    en:['ations','ation','ments','ment','ingly','ing','edly','ed','ies','es','s'],
    ru:['иями','ями','ами','ого','ему','ому','ыми','ими','иях','иях','ение','ения','ениям','ость','ости','остей','иями','иях','ая','яя','ое','ее','ые','ие','ий','ый','ой','ов','ев','ам','ям','ах','ях','ом','ем','ой','ей','у','ю','а','я','ы','и','е','о'],
    tr:['larinin','lerinin','lardan','lerden','larina','lerine','larin','lerin','lari','leri','imiz','unuz','iniz','indan','inden','undan','unden','nin','nun','dan','den','lar','ler','dir','dur','lik','luk','inde','inda','de','da','in','un','i','u','a','e'],
    fr:['ements','ement','ations','ation','iques','ique','euses','euse','aux','es','er','ent','s','e']
  };
  function forms(t,lang){const r=[t];if(lang==='az'&&/(?:liyi|lugu|liyi|lugu|liyini|lugunu)$/.test(t))r.push(t.replace(/(?:liyi|liyini)$/,'lik').replace(/(?:lugu|lugunu)$/,'luq'));for(const s of suffixes[lang]||[])if(t.endsWith(s)&&t.length-s.length>=3)r.push(t.slice(0,-s.length));return [...new Set(r)]}
  const aliases={
    az:[['qravitasiya','cazibe'],['gravitasiya','cazibe'],['cekim','cazibe'],['qaldirici','arximed'],['arximedes','arximed'],['tormalama','tormozlanma'],['voltaj','gerginlik'],['suretlilik','suret'],['ivme','tecil'],['enerjisi','enerji'],['inqersiya','etalet'],['inertsiya','etalet'],['inertia','etalet'],['frekans','tezlik'],['impulsu','impuls'],['doyunme','qaynama'],['hiz','suret'],['surat','suret'],['nyutn','nyuton'],['niyuton','nyuton'],['nyutonun','nyuton']],
    en:[['gravity','gravitation'],['velocity','speed'],['voltage','tension'],['buoyancy','archimedes'],['resistor','resistance'],['airbag','momentum'],['deceleration','braking'],['spring','elasticity']],
    ru:[['гравитация','тяготение'],['вольтаж','напряжение'],['плавучесть','архимед'],['инерция','инертность'],['торможение','замедление']],
    tr:[['yercekimi','cekim'],['voltaj','gerilim'],['surat','hiz'],['frekans','siklik'],['kaldirma','arsimet']],
    fr:[['gravite','gravitation'],['velocite','vitesse'],['voltage','tension'],['flottabilite','archimede'],['freinage','deceleration']]
  };
  function build(rows,lang){
    if(cache.has(rows))return cache.get(rows);
    const post=new Map(), docs=[];
    rows.forEach((row,id)=>{
      const fields=[tokenSet(row[0]),tokenSet(row[1]),tokenSet((row[3]||[]).map(x=>x[0]).join(' ')),tokenSet(row[2])];
      const map=new Map();
      fields.forEach((set,j)=>{for(const t of set)for(const f of forms(t,lang)){const score=[12,3,7,1.7][j]*(f===t?1:.75);map.set(f,Math.max(score,map.get(f)||0))}});
      for(const [t,w] of map){if(!post.has(t))post.set(t,[]);post.get(t).push([id,w])}
      docs.push({row,flat:normalize(row[0]),title:fields[0],topic:fields[1],canonical:canonical.some(re=>re.test(row[4]))})
    });
    const buckets=new Map();for(const t of post.keys())if(t.length>=4&&post.get(t).some(x=>x[1]>=5)){const n=t.length;if(!buckets.has(n))buckets.set(n,[]);buckets.get(n).push(t)}
    const idx={post,docs,buckets};cache.set(rows,idx);return idx;
  }
  function analyze(raw,lang,rows,previous=[]){
    const s=normalize(raw).replace(/^(?:salam|hello|hi|hey|qaqa|ae|ay|ala|qardas|dostum|kanka|abi|merhaba|bonjour|salut|привет) +/u,'').replace(/ +(?:qaqa|qardas|dostum|bro|kanka|abi)$/u,'');if(!s)return {kind:'none'};
    if(previous.length&&follow.test(s))return {kind:'follow',rows:previous.slice(0,2)};
    const isCompare=comparison.test(s);
    const idx=build(rows,lang);
    const terms=[...tokenSet(s)].slice(0,32);
    if(!terms.length)return {kind:'none'};
    const votes=new Map(), evidence=new Map(), titleVotes=new Map();
    for(const t of terms){
      let variants=new Map(forms(t,lang).map(x=>[x,x===t?1:.85]));
      for(const [from,to] of aliases[lang]||[])if(t===normalize(from))variants.set(normalize(to),.8);
      if(![...variants.keys()].some(x=>idx.post.has(x))&&t.length>=4&&t.length<=25){
        const candidates=[];for(let n=t.length-1;n<=t.length+1;n++)for(const x of idx.buckets.get(n)||[])if(distanceOne(t,x)){candidates.push(x);if(candidates.length>2)break}
        if(candidates.length===1)variants.set(candidates[0],.65);
      }
      const termVotes=new Map();
      for(const [v,weight] of variants){
        const list=idx.post.get(v);if(!list)continue;
        const idf=Math.log(1+(rows.length+1)/(list.length+1));
        for(const [id,w] of list){if(idx.docs[id].flat===v){titleVotes.set(id,Math.max(titleVotes.get(id)||0,60*weight));}let q=w*weight*idf;termVotes.set(id,Math.max(q,termVotes.get(id)||0))}
      }
      for(const [id,v] of termVotes){votes.set(id,(votes.get(id)||0)+v);if(v>=6){let st=evidence.get(id)||new Set();st.add(t);evidence.set(id,st)}}
    }
    let ranked=[...votes].map(([id,score])=>{const d=idx.docs[id], hits=evidence.get(id)?.size||0;const exact=d.flat.length>3&&(' '+s+' ').includes(' '+d.flat+' ');const topicHit=terms.some(t=>d.topic.has(t)&&!d.title.has(t));const simple=terms.every(t=>forms(t,lang).some(x=>d.title.has(x)||d.flat.includes(x)));const preferred=d.canonical&&simple&&!topicHit?50:0;return {id,score:score+(exact?35:0)+(titleVotes.get(id)||0)+preferred,hits,exact}}).filter(x=>x.hits>=1&&x.score>=17&&(terms.length<3||x.hits>=Math.ceil(terms.length*.45)||x.exact)).sort((a,b)=>b.score-a.score||b.hits-a.hits);
    if(!ranked.length)return {kind:'none'};
    const top=ranked[0];
    if(isCompare){const used=evidence.get(top.id)||new Set();const next=ranked.find(x=>x.id!==top.id&&idx.docs[x.id].flat!==idx.docs[top.id].flat&&[...(evidence.get(x.id)||[])].some(t=>!used.has(t)));if(next)return {kind:'compare',rows:[idx.docs[top.id].row,idx.docs[next.id].row]}}
    if(top.hits===1&&!top.exact&&terms.length>=4)return {kind:'none'};
    // Return at most two complementary cards; don't flood with similarly named results.
    const result=[idx.docs[top.id].row];const next=ranked.find(x=>x.score>=top.score*.84&&x.hits>=2&&idx.docs[x.id].flat!==idx.docs[top.id].flat);if(next)result.push(idx.docs[next.id].row);
    return {kind:'info',rows:result};
  }
  // A search hit is not necessarily an answer. Auto mode accepts only a
  // direct definition/formula/unit request whose entire subject matches a card.
  const prefixes={
    az:/^(?:salam |qaqa |dostum )*(?:(?:izah et|mene de|mene izah et|nedir) )?/u,
    en:/^(?:(?:hello|hi|hey) )?(?:(?:what is|what are|define|explain|tell me about|formula for|unit of|what is the formula for|what is the unit of) )?(?:the )?/u,
    ru:/^(?:(?:что такое|объясни|формула|единица измерения) )?/u,
    tr:/^(?:(?:merhaba|selam) )?(?:(?:acikla|anlat) )?/u,
    fr:/^(?:(?:bonjour|salut) )?(?:(?:qu est ce que|quelle est la formule de|quelle est l unite de|definis|explique|formule de|unite de) )?(?:le |la |les |l )?/u
  };
  const endings={
    az:/ (?:nedir|nedi|ne demek|ne demekdir|nece tapilir|nece tapim|dusturu(?: nedir)?|vahidi(?: nedir)?|izah et)$/u,
    en:/ (?:definition|formula|unit|units)$/u,
    ru:/ (?:формула|единица измерения)$/u,
    tr:/ (?:nedir|ne demek|nedemek|nasil bulunur|formulu(?: nedir)?|birimi(?: nedir)?|anlat|acikla)$/u,
    fr:/ (?:definition|formule|unite)$/u
  };
  function directQuestion(raw,lang,title){
    const subject=normalize(raw).replace(prefixes[lang]||/^$/u,'').replace(endings[lang]||/^$/u,'');
    const label=normalize(title).replace(lang==='fr'?/^(?:le |la |les |l )/u:/^$/u,'');
    if(!subject||!label)return false;
    if(subject===label)return true;
    const a=words(subject),b=words(label);
    if(a.length!==b.length)return false;
    return a.every((word,i)=>word===b[i]||
      (aliases[lang]||[]).some(([from,to])=>word===from&&b[i]===to)||
      (word.length>=4&&b[i].length>=4&&forms(word,lang).includes(b[i])));
  }
  return {normalize,conversation,analyze,text,distanceOne,directQuestion};
})();
