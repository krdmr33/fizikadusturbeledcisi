/* Atlas Memory: reviewed public physics facts + optional, device-only AI answers.
   Never uploads conversations, and never treats an unchecked answer as a reviewed fact. */
(function(){
"use strict";
const LANGS=["az","en","tr","ru","fr"];
// Each entry: a stable identifier, exact equivalent questions, reviewed answers in five languages.
const rows=[
["doppler",["Doppler effekti nədir?|Doppler effekti izah et|Doppler effekti haqqında məlumat ver","What is Doppler effect?|What is the Doppler effect?|Explain Doppler effect","Doppler etkisi nedir?|Doppler etkisi açıkla","Что такое эффект Доплера?|Объясни эффект Доплера","Qu'est-ce que l'effet Doppler ?|Explique effet Doppler"],[
"Doppler effekti mənbə ilə müşahidəçinin nisbi hərəkəti nəticəsində müşahidə edilən tezliyin dəyişməsidir. Məsələn, yaxınlaşan təcili yardım maşınının sireninin tonu yüksəlir, uzaqlaşanda alçalır. Səsdə hərəkət edən mənbə dalğa uzunluğunu dəyişə bilər; yalnız müşahidəçi hərəkət edirsə, mühitdəki dalğa uzunluğu dəyişmir, amma müşahidə olunan tezlik dəyişir.",
"The Doppler effect is the change in observed frequency due to relative motion of source and observer. An approaching siren sounds higher in pitch and a receding one lower. For sound, a moving source can change wavelength in the medium; motion of the observer alone changes the received frequency, not the wavelength in the medium.",
"Doppler etkisi kaynak ile gözlemcinin bağıl hareketi nedeniyle gözlenen frekansın değişmesidir. Yaklaşan sirenin sesi daha tiz, uzaklaşanın daha pes duyulur. Seste hareketli kaynak ortamdaki dalga boyunu değiştirebilir; yalnız gözlemci hareket ederse ortamdaki dalga boyu değişmez, alınan frekans değişir.",
"Эффект Доплера — изменение наблюдаемой частоты из-за относительного движения источника и наблюдателя. Приближающаяся сирена звучит выше, удаляющаяся — ниже. Для звука движущийся источник может менять длину волны в среде; движение только наблюдателя меняет принимаемую частоту, но не длину волны в среде.",
"L'effet Doppler est la variation de la fréquence observée due au mouvement relatif de la source et de l'observateur. Une sirène qui approche paraît plus aiguë, puis plus grave lorsqu'elle s'éloigne. Pour le son, une source mobile peut modifier la longueur d'onde dans le milieu ; le mouvement de l'observateur seul modifie la fréquence reçue, pas la longueur d'onde dans le milieu."
]],
["moon",[
"Ay niyə Yer ətrafında orbitdə qalır?|Ay niyə Yerə düşmür?|Ay niyə yerin ətrafında fırlanır?|Ay niyə Yer ətrafında orbitdə qalır? Qısa izah et.|Ay niyə Yer ətrafında orbitdə qalır? 3 cümlə ilə izah et.",
"Why does the Moon stay in orbit around Earth?|Why doesn't the Moon fall to Earth?",
"Ay neden Dünya'nın yörüngesinde kalır?|Ay neden Dünya'ya düşmez?",
"Почему Луна остаётся на орбите Земли?|Почему Луна не падает на Землю?",
"Pourquoi la Lune reste-t-elle en orbite autour de la Terre ?|Pourquoi la Lune ne tombe-t-elle pas sur la Terre ?"
],[
"Yerin cazibə qüvvəsi Ayı Yerə doğru təcilləndirir, Ayın toxunan istiqamətdəki sürəti isə onun daim Yerə doğru sərbəst düşərkən səthi qaçırmasına səbəb olur. Beləliklə, Ay orbitdə hərəkət edir. Sürət qüvvə deyil; cazibə qüvvəsi orbitdə mərkəzəyönlü təcil yaradır.",
"Earth's gravity accelerates the Moon toward Earth. Its tangential velocity means it continually falls toward Earth while missing the surface. Gravity supplies the centripetal acceleration; velocity is not a force that balances gravity.",
"Dünya'nın kütleçekimi Ay'ı Dünya'ya doğru ivmelendirir. Ay'ın teğetsel hızı nedeniyle sürekli serbest düşerken yüzeyi ıskalar ve yörüngede kalır. Hız kuvvet değildir; merkezcil ivmeyi kütleçekimi sağlar.",
"Гравитация Земли ускоряет Луну по направлению к Земле. Благодаря касательной скорости Луна постоянно свободно падает, но не достигает поверхности. Скорость не является силой; центростремительное ускорение создаёт гравитация.",
"La gravitation terrestre accélère la Lune vers la Terre. Sa vitesse tangentielle lui permet de tomber continuellement sans atteindre la surface. La vitesse n'est pas une force ; la gravitation fournit l'accélération centripète."
]],
["inertia",["Ətalət nədir?|Ətaləti izah et","What is inertia?|Explain inertia","Eylemsizlik nedir?|Eylemsizliği açıkla","Что такое инерция?|Объясни инерцию","Qu'est-ce que l'inertie ?|Explique l'inertie"],[
"Ətalət cismin sürətini dəyişməyə müqavimət göstərməsi xassəsidir. Nəticə qüvvəsi sıfır olduqda cisim ətalət hesablama sistemində sükunətdə qalır və ya düzxətli bərabərsürətli hərəkət edir. Kütlə ətalətin ölçüsüdür.",
"Inertia is resistance to a change in velocity. With zero net force, an object at rest stays at rest and an object in motion maintains constant velocity in an inertial frame. Mass measures inertia.",
"Eylemsizlik hız değişimine karşı dirençtir. Net kuvvet sıfırsa, eylemsiz bir referans sisteminde cisim durur ya da sabit hızla hareket eder. Kütle eylemsizliğin ölçüsüdür.",
"Инерция — свойство тела сопротивляться изменению скорости. В инерциальной системе при нулевой равнодействующей тело сохраняет покой или постоянную скорость. Масса — мера инертности.",
"L'inertie est la résistance au changement de vitesse. Dans un référentiel inertiel, si la force résultante est nulle, le corps reste au repos ou conserve une vitesse constante. La masse mesure l'inertie."
]],
["mass-weight",["Kütlə ilə çəkinin fərqi nədir?|Kütlə ilə çəki arasındakı fərq nədir?|Kütlə və çəki fərqi","What is the difference between mass and weight?|Difference between mass and weight","Kütle ile ağırlık arasındaki fark nedir?|Kütle ve ağırlık farkı","Чем отличается масса от веса?|В чём разница между массой и весом?","Quelle est la différence entre masse et poids ?|Différence entre masse et poids"],[
"Kütlə cismin ətalət ölçüsüdür, vahidi kq-dır. Məktəb fizikasında çəki cismin dayağa və ya asqıya təsir etdiyi qüvvədir, vahidi N-dur. Sükunətdə və ya sabit sürətlə hərəkətdə, başqa şaquli qüvvə yoxdursa, P = mg. Sərbəst düşmədə görünən çəki sıfır ola bilər, kütlə dəyişmir.",
"Mass measures inertia in kilograms. Gravitational weight is mg in newtons; apparent weight is the force on a support or suspension. In free fall apparent weight can be zero even though gravity acts and mass is unchanged.",
"Kütle eylemsizliğin ölçüsüdür (kg). Yerçekimi ağırlığı mg ile bulunur (N); görünen ağırlık ise desteğe veya askıya uygulanan kuvvettir. Serbest düşmede görünen ağırlık sıfır olabilir, kütle değişmez.",
"Масса — мера инертности (кг). Вес тела — сила, с которой оно действует на опору или подвес (Н). В покое без иных вертикальных сил P = mg. В свободном падении вес может быть нулевым, а масса сохраняется.",
"La masse mesure l'inertie (kg). Le poids gravitationnel vaut mg (N) ; le poids apparent est la force sur un support ou une suspension. En chute libre, le poids apparent peut être nul sans changement de masse."
]],
["sky",["Göy niyə mavidir?|Səma niyə mavidir?|Göy üzü niyə mavidir?","Why is the sky blue?","Gökyüzü neden mavidir?|Gökyüzü neden mavi?","Почему небо голубое?|Почему небо синее?","Pourquoi le ciel est-il bleu ?|Pourquoi le ciel est bleu ?"],[
"Günəş işığı atmosferdən keçərkən hava molekullarında səpilir. Qısa dalğa uzunluqlu işıq uzun dalğalı işıqdan daha güclü səpilir (Reley səpilməsi). Gözümüzə müxtəlif istiqamətlərdən daha çox mavi işıq çatdığı üçün göyü mavi görürük.",
"Air molecules scatter sunlight. Shorter visible wavelengths scatter much more strongly than longer ones (Rayleigh scattering). Blue light reaches our eyes from many directions, making the sky look blue.",
"Hava molekülleri Güneş ışığını saçar. Kısa dalga boyları uzun dalga boylarına göre daha güçlü saçılır (Rayleigh saçılması). Farklı yönlerden gözümüze ulaşan mavi ışık gökyüzünü mavi gösterir.",
"Молекулы воздуха рассеивают солнечный свет. Короткие волны рассеиваются сильнее длинных (рэлеевское рассеяние). Голубой свет приходит к глазам со многих направлений, поэтому небо кажется голубым.",
"Les molécules de l'air diffusent la lumière solaire. Les courtes longueurs d'onde sont davantage diffusées que les longues (diffusion de Rayleigh). La lumière bleue nous parvient de nombreuses directions."
]],
["vacuum-sound",["Kosmosda səs yayılırmı?|Kosmosda niyə səs yoxdur?|Səs vakuumda yayıla bilərmi?","Can sound travel in space?|Why is there no sound in space?|Can sound travel in a vacuum?","Uzayda ses yayılır mı?|Ses boşlukta yayılır mı?","Распространяется ли звук в вакууме?|Почему в космосе нет звука?","Le son se propage-t-il dans le vide ?|Pourquoi n'entend-on pas de son dans l'espace ?"],[
"Səs mexaniki dalğadır: yayılmaq üçün maddi mühitə ehtiyacı var. İdeal vakuumda titrəyişləri ötürən zərrəciklər olmadığı üçün səs yayılmır. Elektromaqnit dalğaları, məsələn işıq və radio dalğaları, vakuumda yayıla bilir.",
"Sound is a mechanical wave that needs a material medium. An ideal vacuum has no particles to carry the vibration, so sound cannot propagate there. Light and radio waves are electromagnetic and can travel in vacuum.",
"Ses maddesel ortam gerektiren mekanik bir dalgadır. İdeal boşlukta titreşimi iletecek parçacık yoktur, bu yüzden ses yayılmaz. Işık ve radyo dalgaları boşlukta yayılabilir.",
"Звук — механическая волна, требующая материальной среды. В идеальном вакууме нет частиц, передающих колебания, поэтому звук не распространяется. Свет и радиоволны могут распространяться в вакууме.",
"Le son est une onde mécanique qui nécessite un milieu matériel. Dans un vide idéal, aucune particule ne transmet les vibrations. La lumière et les ondes radio peuvent se propager dans le vide."
]],
["weightless",["Astronavtlar orbitdə niyə çəkisiz görünür?|Astronavtlar niyə çəkisiz olur?|Kosmosda çəkisizlik niyə yaranır?","Why do astronauts float in orbit?|Why are astronauts weightless in orbit?","Astronotlar yörüngede neden ağırlıksız görünür?|Astronotlar neden havada süzülür?","Почему космонавты невесомы на орбите?|Почему возникает невесомость на орбите?","Pourquoi les astronautes flottent-ils en orbite ?|Pourquoi les astronautes sont-ils en apesanteur ?"],[
"Orbitdə Yerin cazibəsi hələ də təsir edir. Astronavt və kosmik gəmi birlikdə sərbəst düşdüyü üçün dayağın normal qüvvəsi çox kiçik olur. Bu mikroqravitasiya vəziyyətində astronavtın görünən çəkisi sıfıra yaxınlaşır.",
"Earth's gravity still acts in orbit. Astronaut and spacecraft fall together, so the support force is very small. This microgravity produces near-zero apparent weight, not the absence of gravity.",
"Yörüngede Dünya'nın kütleçekimi hâlâ etkilidir. Astronot ve uzay aracı birlikte serbest düşer, destek kuvveti çok küçülür. Bu mikro yerçekimi durumu görünen ağırlığı sıfıra yaklaştırır.",
"Земная гравитация действует и на орбите. Космонавт и корабль вместе свободно падают, поэтому сила реакции опоры почти отсутствует. Микрогравитация означает почти нулевой вес, а не отсутствие гравитации.",
"La gravitation terrestre agit encore en orbite. L'astronaute et le vaisseau tombent ensemble, donc la réaction du support est très faible. Cette microgravité entraîne un poids apparent presque nul, pas l'absence de gravitation."
]],
["newton2",["Nyutonun ikinci qanunu nədir?|Nyutonun 2-ci qanunu|Nyutonun ikinci qanunu","What is Newton's second law?|Newton's second law","Newton'un ikinci yasası nedir?|Newton'un ikinci yasası","Что такое второй закон Ньютона?|Второй закон Ньютона","Quelle est la deuxième loi de Newton ?|Deuxième loi de Newton"],[
"Ətalət sistemində sabit kütləli cismə təsir edən qüvvələrin vektor cəmi onun kütləsi ilə təcilinin hasilinə bərabərdir: ΣF = ma. Təcil nəticə qüvvəsinin istiqamətindədir. F — N, m — kq, a — m/s².",
"In an inertial frame for constant mass, the net force equals mass times acceleration: ΣF = ma. Acceleration points in the direction of the net force. F is in N, m in kg, and a in m/s².",
"Eylemsiz sistemde sabit kütle için net kuvvet kütle ile ivmenin çarpımıdır: ΣF = ma. İvmenin yönü net kuvvet yönündedir. F: N, m: kg, a: m/s².",
"В инерциальной системе для постоянной массы равнодействующая сил равна произведению массы на ускорение: ΣF = ma. Ускорение направлено вдоль равнодействующей. F — Н, m — кг, a — м/с².",
"Dans un référentiel inertiel, pour une masse constante, la résultante des forces vaut ΣF = ma. L'accélération a la direction de la force résultante. F en N, m en kg, a en m/s²."
]],
["kinetic",["Kinetik enerji nədir?|Kinetik enerjinin düsturu|Kinetik enerji düsturu","What is kinetic energy?|Kinetic energy formula","Kinetik enerji nedir?|Kinetik enerji formülü","Что такое кинетическая энергия?|Формула кинетической энергии","Qu'est-ce que l'énergie cinétique ?|Formule de l'énergie cinétique"],[
"Kinetik enerji cismin hərəkəti ilə bağlı enerjidir. Klassik mexanikada Eₖ = mv²/2; alternativ olaraq Eₖ = p²/(2m). SI vahidi J-dir (joule). Kütlə sabitdirsə, sürət iki dəfə artanda kinetik enerji dörd dəfə artır.",
"Kinetic energy is energy of motion. In classical mechanics Eₖ = mv²/2 = p²/(2m). Its SI unit is the joule (J). At fixed mass, doubling the speed quadruples kinetic energy.",
"Kinetik enerji hareket enerjisidir. Klasik mekanikte Eₖ = mv²/2 = p²/(2m). SI birimi joule (J). Kütle sabitse hız iki katına çıktığında enerji dört katına çıkar.",
"Кинетическая энергия — энергия движения. В классической механике Eₖ = mv²/2 = p²/(2m). Единица СИ — джоуль (Дж). При постоянной массе удвоение скорости увеличивает энергию в четыре раза.",
"L'énergie cinétique est l'énergie du mouvement. En mécanique classique Eₖ = mv²/2 = p²/(2m), en joules (J). À masse constante, doubler la vitesse quadruple l'énergie."
]],
["momentum",["İmpuls nədir?|Cismin impulsu nədir?|İmpulsun düsturu","What is momentum?|Momentum formula","Momentum nedir?|Momentum formülü","Что такое импульс тела?|Формула импульса тела","Qu'est-ce que la quantité de mouvement ?|Formule de la quantité de mouvement"],[
"Cismin impulsu klassik mexanikada kütlə ilə sürət vektorunun hasilidir: p = mv. Vektor kəmiyyətdir, vahidi kq·m/s-dir. Xarici qüvvələrin nəticə impulsu sıfır olduqda sistemin ümumi impulsu saxlanır.",
"Classical momentum is mass times velocity: p = mv. It is a vector measured in kg·m/s. Total momentum of a system is conserved if the net external impulse is zero.",
"Klasik momentum kütle ile hız vektörünün çarpımıdır: p = mv. Birimi kg·m/s olan vektörel büyüklüktür. Net dış itme sıfırsa toplam momentum korunur.",
"В классической механике импульс тела p = mv — векторная величина, единица кг·м/с. Если суммарный импульс внешних сил равен нулю, полный импульс системы сохраняется.",
"En mécanique classique, la quantité de mouvement p = mv est vectorielle, en kg·m/s. Elle se conserve pour un système si l'impulsion extérieure résultante est nulle."
]],
["speed",["Sürət nədir?|Sürətin düsturu|Sürət necə tapılır?","What is speed?|Speed formula|How do you calculate speed?","Sürat nedir?|Sürat formülü","Что такое скорость?|Формула скорости","Qu'est-ce que la vitesse ?|Formule de la vitesse"],[
"Orta yol sürəti v_ort = S/t: ümumi gedilən yol ümumi zamana bölünür. Düzxətli bərabərsürətli hərəkətdə bu, sabit sürətdir. SI vahidi m/s-dir. Sürət vektoru üçün yerdəyişmə və istiqamət də nəzərə alınır.",
"Average speed is total distance divided by total time, v = s/t. For constant-speed motion this gives the speed. Its SI unit is m/s; velocity is a vector based on displacement and direction.",
"Ortalama sürat toplam yolun toplam zamana bölümüdür: v = s/t. Sabit süratli harekette bu sabit sürati verir. SI birimi m/s; hız vektörü için yer değiştirme ve yön kullanılır.",
"Средняя путевая скорость равна отношению пути ко времени: v = s/t. При равномерном движении она постоянна. Единица — м/с. Для векторной скорости учитывают перемещение и направление.",
"La vitesse moyenne scalaire est la distance totale divisée par la durée : v = s/t. Elle est constante en mouvement uniforme. Son unité SI est m/s ; la vitesse vectorielle tient compte du déplacement et de la direction."
]],
["pressure",["Təzyiq nədir?|Təzyiqin düsturu|Təzyiq necə hesablanır?","What is pressure?|Pressure formula","Basınç nedir?|Basınç formülü","Что такое давление?|Формула давления","Qu'est-ce que la pression ?|Formule de la pression"],[
"Təzyiq səthə perpendikulyar təsir edən qüvvənin səth sahəsinə nisbətidir: p = F⊥/S (orta təzyiq). Vahidi paskal (Pa = N/m²). Sakit, sabit sıxlıqlı mayedə dərinlikdən yaranan əlavə təzyiq ρgh-dir.",
"Average pressure is perpendicular force per area: p = F⊥/A. Its SI unit is the pascal (Pa = N/m²). In a static fluid of constant density the additional hydrostatic pressure is ρgh.",
"Ortalama basınç yüzeye dik kuvvetin alana oranıdır: p = F⊥/A. Birimi pascal (Pa = N/m²). Durgun, sabit yoğunluklu sıvıda derinlikten kaynaklanan ek basınç ρgh'dir.",
"Среднее давление равно нормальной силе на единицу площади: p = F⊥/S. Единица — паскаль (Па = Н/м²). В покоящейся жидкости постоянной плотности добавочное давление равно ρgh.",
"La pression moyenne est la force perpendiculaire par unité d'aire : p = F⊥/S. Unité : pascal (Pa = N/m²). Dans un fluide immobile de masse volumique constante, la surpression hydrostatique vaut ρgh."
]],
["density",["Sıxlıq nədir?|Sıxlığın düsturu|Sıxlıq necə tapılır?","What is density?|Density formula","Yoğunluk nedir?|Yoğunluk formülü","Что такое плотность?|Формула плотности","Qu'est-ce que la masse volumique ?|Formule de la masse volumique"],[
"Orta sıxlıq cismin kütləsinin həcminə nisbətidir: ρ = m/V. SI vahidi kq/m³-dür. Eyni kütlədə həcm böyük olduqca orta sıxlıq kiçik olur.",
"Average density is mass divided by volume: ρ = m/V, in kg/m³. For the same mass, a larger volume means lower average density.",
"Ortalama yoğunluk kütlenin hacme oranıdır: ρ = m/V, birimi kg/m³. Aynı kütlede hacim büyürse ortalama yoğunluk azalır.",
"Средняя плотность — отношение массы к объёму: ρ = m/V, единица кг/м³. При одинаковой массе больший объём означает меньшую среднюю плотность.",
"La masse volumique moyenne est le rapport masse/volume : ρ = m/V, en kg/m³. À masse égale, un volume plus grand donne une masse volumique moyenne plus faible."
]],
["current",["Elektrik cərəyanı nədir?|Cərəyan şiddəti nədir?|Cərəyan şiddətinin düsturu","What is electric current?|Electric current formula","Elektrik akımı nedir?|Akım formülü","Что такое электрический ток?|Формула силы тока","Qu'est-ce que le courant électrique ?|Formule de l'intensité du courant"],[
"Elektrik cərəyanı elektrik yüklərinin nizamlı hərəkətidir. Orta cərəyan şiddəti I = Δq/Δt; SI vahidi amperdir (A = C/s). Sabit cərəyanda I = q/t.",
"Electric current is the flow of electric charge. Average current is I = Δq/Δt; the SI unit is the ampere (A = C/s). For steady current I = q/t.",
"Elektrik akımı elektrik yükünün akışıdır. Ortalama akım I = Δq/Δt; birimi amper (A = C/s). Sabit akımda I = q/t.",
"Электрический ток — упорядоченное движение электрических зарядов. Средняя сила тока I = Δq/Δt, единица ампер (А = Кл/с). Для постоянного тока I = q/t.",
"Le courant électrique est un déplacement de charges électriques. L'intensité moyenne vaut I = Δq/Δt, en ampères (A = C/s). Pour un courant constant, I = q/t."
]],
["voltage",["Gərginlik nədir?|Gərginliyin düsturu|Gərginlik necə tapılır?","What is voltage?|Voltage formula","Gerilim nedir?|Gerilim formülü","Что такое напряжение?|Формула напряжения","Qu'est-ce que la tension électrique ?|Formule de la tension"],[
"Gərginlik iki nöqtə arasındakı elektrik potensialları fərqidir. Elektrostatik sahədə U = A/q (sahənin gördüyü işin yükə nisbəti). Vahidi volt (V = J/C). Omik müqavimətdə U = IR.",
"Voltage is electric potential difference between two points. In an electrostatic field, U = W/q for work done by the field per charge. Its unit is V = J/C. For an ohmic resistor, U = IR.",
"Gerilim iki nokta arasındaki elektrik potansiyeli farkıdır. Elektrostatik alanda U = W/q (alanın birim yük başına işi). Birimi V = J/C. Omik dirençte U = IR.",
"Напряжение — разность электрических потенциалов. В электростатическом поле U = A/q — работа поля на единицу заряда. Единица В = Дж/Кл. Для омического резистора U = IR.",
"La tension est la différence de potentiel électrique entre deux points. Dans un champ électrostatique U = W/q, travail du champ par unité de charge. Unité V = J/C. Pour un conducteur ohmique, U = RI."
]],
["frequency",["Tezlik nədir?|Tezliyin düsturu|Periodla tezlik əlaqəsi","What is frequency?|Frequency formula|Relationship between frequency and period","Frekans nedir?|Frekans formülü","Что такое частота?|Формула частоты","Qu'est-ce que la fréquence ?|Formule de la fréquence"],[
"Tezlik bir saniyədə tamamlanan rəqslərin və ya dövrlərin sayıdır. Period T bir tam rəqsin müddətidir; f = 1/T. Vahidi hersdir (Hz = s⁻¹).",
"Frequency is the number of cycles per second. The period T is the time for one cycle; f = 1/T. The SI unit is hertz (Hz = s⁻¹).",
"Frekans saniyedeki çevrim sayısıdır. Periyot T bir çevrimin süresidir; f = 1/T. Birimi hertz (Hz = s⁻¹).",
"Частота — число циклов в секунду. Период T — продолжительность одного цикла; f = 1/T. Единица герц (Гц = с⁻¹).",
"La fréquence est le nombre de cycles par seconde. La période T est la durée d'un cycle ; f = 1/T. Unité : hertz (Hz = s⁻¹)."
]],
["light-speed",["İşığın sürəti nə qədərdir?|İşıq sürəti neçədir?|Vakuumda işığın sürəti","What is the speed of light?|Speed of light in vacuum","Işığın hızı nedir?|Boşlukta ışık hızı","Какова скорость света?|Скорость света в вакууме","Quelle est la vitesse de la lumière ?|Vitesse de la lumière dans le vide"],[
"Vakuumda işığın sürəti c = 299 792 458 m/s, təxminən 3·10⁸ m/s-dir. Bu qiymət dəqiq müəyyən edilmiş sabitdir. Adi şəffaf mühitdə işığın faza sürəti v = c/n ilə ifadə olunur.",
"The speed of light in vacuum is exactly c = 299,792,458 m/s, about 3 × 10⁸ m/s. In an ordinary transparent medium the phase speed is v = c/n.",
"Boşlukta ışık hızı tam olarak c = 299 792 458 m/s, yaklaşık 3·10⁸ m/s'dir. Olağan şeffaf ortamda faz hızı v = c/n'dir.",
"Скорость света в вакууме точно равна c = 299 792 458 м/с, приблизительно 3·10⁸ м/с. В обычной прозрачной среде фазовая скорость v = c/n.",
"La vitesse de la lumière dans le vide est exactement c = 299 792 458 m/s, soit environ 3·10⁸ m/s. Dans un milieu transparent ordinaire, la vitesse de phase vaut v = c/n."
]],
["energy",["Enerjinin saxlanması qanunu nədir?|Enerjinin saxlanması qanunu","What is conservation of energy?|Law of conservation of energy","Enerjinin korunumu yasası nedir?|Enerjinin korunumu","Что такое закон сохранения энергии?|Закон сохранения энергии","Qu'est-ce que la conservation de l'énergie ?|Loi de conservation de l'énergie"],[
"İzolyasiya olunmuş sistemin ümumi enerjisi sabit qalır. Enerji bir formadan başqa formaya çevrilə bilər. Sürtünmə mexaniki enerjini daxili enerjiyə çevirə bilər; ümumi enerji itmir.",
"The total energy of an isolated system remains constant. Energy can change form. Friction can convert mechanical energy to internal energy; total energy is not lost.",
"Yalıtılmış bir sistemin toplam enerjisi sabit kalır. Enerji biçim değiştirebilir. Sürtünme mekanik enerjiyi iç enerjiye dönüştürebilir; toplam enerji kaybolmaz.",
"Полная энергия изолированной системы постоянна. Энергия может переходить из одной формы в другую. Трение превращает механическую энергию во внутреннюю, не уничтожая полную энергию.",
"L'énergie totale d'un système isolé reste constante. L'énergie peut changer de forme. Les frottements peuvent transformer l'énergie mécanique en énergie interne sans faire disparaître l'énergie totale."
]],
["power",["Güc nədir?|Gücün düsturu|Mexaniki güc nədir?","What is mechanical power?|Power formula","Mekanik güç nedir?|Güç formülü","Что такое механическая мощность?|Формула мощности","Qu'est-ce que la puissance mécanique ?|Formule de la puissance"],[
"Orta mexaniki güc görülən işin həmin işə sərf olunan zamana nisbətidir: P = A/t. Ani güc P = F·v (vektorların skalyar hasili). Vahidi vattdır (W = J/s).",
"Average mechanical power is work per time: P = W/t. Instantaneous power is the dot product P = F·v. Unit: watt (W = J/s).",
"Ortalama mekanik güç yapılan işin zamana oranıdır: P = W/t. Anlık güç P = F·v (skaler çarpım). Birimi watt (W = J/s).",
"Средняя механическая мощность — работа за единицу времени: P = A/t. Мгновенная мощность P = F·v (скалярное произведение). Единица ватт (Вт = Дж/с).",
"La puissance mécanique moyenne est le travail par unité de temps : P = W/t. La puissance instantanée P = F·v (produit scalaire). Unité watt (W = J/s)."
]],
["refraction",["İşığın sınması nədir?|İşıq niyə sınır?","What is refraction?|Why does light refract?","Işığın kırılması nedir?|Işık neden kırılır?","Что такое преломление света?|Почему свет преломляется?","Qu'est-ce que la réfraction ?|Pourquoi la lumière se réfracte-t-elle ?"],[
"İşıq fərqli sındırma əmsallı mühitlərin sərhədindən keçəndə istiqaməti dəyişə bilər. Snell qanunu n₁sinθ₁ = n₂sinθ₂; bucaqlar normala görə ölçülür. Tezlik sərhəddə dəyişmir, faza sürəti və dalğa uzunluğu dəyişir.",
"Light can change direction when crossing a boundary between media of different refractive indices. Snell's law: n₁sinθ₁ = n₂sinθ₂, angles measured from the normal. Frequency stays the same while phase speed and wavelength change.",
"Işık farklı kırılma indisli ortamların sınırını geçerken yön değiştirebilir. Snell yasası n₁sinθ₁ = n₂sinθ₂; açılar normale göre ölçülür. Frekans sabit kalır, faz hızı ve dalga boyu değişir.",
"Свет может менять направление на границе сред с разными показателями преломления. Закон Снеллиуса: n₁sinθ₁ = n₂sinθ₂; углы отсчитывают от нормали. Частота неизменна, фазовая скорость и длина волны меняются.",
"La lumière peut changer de direction en traversant deux milieux d'indices différents. Loi de Snell : n₁sinθ₁ = n₂sinθ₂, angles mesurés depuis la normale. La fréquence reste constante ; vitesse de phase et longueur d'onde changent."
]],
["heat-temperature",["İstiliklə temperaturun fərqi nədir?|İstilik və temperatur fərqi","What is the difference between heat and temperature?|Difference between heat and temperature","Isı ve sıcaklık arasındaki fark nedir?|Isı ve sıcaklık farkı","Чем отличается теплота от температуры?|Разница между теплотой и температурой","Quelle est la différence entre chaleur et température ?|Différence entre chaleur et température"],[
"Temperatur cismin istilik vəziyyətini xarakterizə edir, SI vahidi kelvindir (K). İstilik isə temperatur fərqinə görə sistemlər arasında ötürülən enerjidir, vahidi J-dir. Temperaturun eyni olması sistemlərin daxili enerjilərinin də eyni olması demək deyil.",
"Temperature describes thermal state (SI: K). Heat is energy transferred because of a temperature difference (J), not energy stored inside an object. Equal temperatures do not imply equal internal energies.",
"Sıcaklık ısıl durumu belirtir (SI: K). Isı sıcaklık farkı nedeniyle aktarılan enerjidir (J), cismin içinde depolanan enerji değildir. Eşit sıcaklık eşit iç enerji anlamına gelmez.",
"Температура характеризует тепловое состояние (К). Количество теплоты — энергия, переданная из-за разности температур (Дж), а не энергия, хранящаяся в теле. Равные температуры не означают равные внутренние энергии.",
"La température décrit l'état thermique (K). La chaleur est un transfert d'énergie dû à une différence de température (J), pas une énergie stockée dans le corps. Des températures égales n'impliquent pas des énergies internes égales."
]]
];
const norm=(s,l)=>String(s).normalize("NFC").toLocaleLowerCase(l==="az"?"az-AZ":l==="tr"?"tr-TR":l).normalize("NFD").replace(/\p{M}/gu,"").replace(/[əı]/g,c=>c==="ə"?"e":"i").replace(/[’‘]/g,"'").replace(/\s+/g," ").trim().replace(/[?!.…]+$/u,"").trim();
const reviewed=new Map();
for(const [id,questions,answers] of rows){
 for(let i=0;i<LANGS.length;i++){
  const lang=LANGS[i];
  for(const q of questions[i].split("|"))reviewed.set(lang+":"+norm(q,lang),{id,answer:answers[i]});
 }
}
// Only named, standalone conceptual queries, not free-form user conversations.
// These extra topics may grow with future reviewed editions of the catalog.
const topics=[
["photoelectric",["fotoeffekt","photoelectric effect","fotoelektrik olay","фотоэффект","effet photoélectrique"]],
["archimedes",["Arximed qüvvəsi","buoyant force","kaldırma kuvveti","архимедова сила","poussée d'Archimède"]],
["bernoulli",["Bernulli qanunu","Bernoulli's principle","Bernoulli ilkesi","закон Бернулли","principe de Bernoulli"]],
["resonance",["rezonans","resonance","rezonans","резонанс","résonance"]],
["diffraction",["difraksiya","diffraction","kırınım","дифракция","diffraction"]],
["interference",["interferensiya","interference","girişim","интерференция","interférence"]],
["polarization",["polyarlaşma","polarization","polarizasyon","поляризация","polarisation"]],
["entropy",["entropiya","entropy","entropi","энтропия","entropie"]],
["induction",["elektromaqnit induksiyası","electromagnetic induction","elektromanyetik indüksiyon","электромагнитная индукция","induction électromagnétique"]],
["acceleration",["təcil","acceleration","ivme","ускорение","accélération"]],
["friction",["sürtünmə qüvvəsi","friction","sürtünme kuvveti","сила трения","force de frottement"]],
["wavelength",["dalğa uzunluğu","wavelength","dalga boyu","длина волны","longueur d'onde"]],
["gravity",["qravitasiya","gravity","kütleçekimi","гравитация","gravitation"]],
["capacitance",["elektrik tutumu","capacitance","kapasitans","электроёмкость","capacité électrique"]],
["quantum",["kvant mexanikası","quantum mechanics","kuantum mekaniği","квантовая механика","mécanique quantique"]]
];
const candidates=new Map();
for(const [id,terms] of topics)for(let i=0;i<LANGS.length;i++){
 const l=LANGS[i],t=terms[i],phrases={az:[t+" nədir",t+" haqqında məlumat ver",t+" izah et"],en:["What is "+t,"Explain "+t],tr:[t+" nedir",t+" açıkla"],ru:["Что такое "+t,"Объясни "+t],fr:["Qu'est-ce que "+t,"Explique "+t]}[l];
 for(const q of phrases)candidates.set(l+":"+norm(q,l),l+":"+id);
}
const termByKey=new Map(topics.flatMap(([id,terms])=>LANGS.map((l,i)=>[l+":"+id,norm(terms[i],l)])));
const approvedKeys=new Set(candidates.values()),KEY="pa34-physics-memory-v1",PREF="pa34-physics-memory-enabled",TTL=30*86400000,MAX=80;
const allowedModels=new Set(["Gemma 4","GLM 4.7 Flash"]);
const sensitive=/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\s().-]*){10,}|https?:\/\/|www\.|<[^>]+>|(?:password|parol|şifrə|mot de passe|пароль)\s*[:=]|\b(?:suicide|self.harm|bomb|weapon|explosive|pornograph|intihar|bomba|silah|porno|самоубий|оружие|порнограф|suicide|bombe|arme|pornographie)\b/iu;
const validAnswer=a=>typeof a==="string"&&a.length>=25&&a.length<=2500&&!sensitive.test(a)&&!/<think>|\[object Object\]/i.test(a)&&/[.!?)]$/u.test(a.trim());
function relevant(key,answer){
 const term=termByKey.get(key),l=key.split(":")[0];
 if(!term)return false;
 const tokens=term.split(/\s+/).filter(x=>x.length>=4);
 return tokens.length>0&&tokens.every(t=>norm(answer,l).includes(t.slice(0,Math.max(4,Math.floor(t.length*.8)))));
}
const now=()=>Date.now();
let inMemory=Object.create(null);
let enabled=true;
try{enabled=localStorage.getItem(PREF)!=="no"}catch{}
function pull(){
 let data;
 try{data=JSON.parse(localStorage.getItem(KEY)||"{}")}catch{data=inMemory}
 const clean=Object.create(null),cutoff=now()-TTL;
 for(const [id,x] of Object.entries(data&&typeof data==="object"?data:{})){
  if(approvedKeys.has(id)&&x&&Number.isFinite(x.saved)&&x.saved>=cutoff&&x.saved<=now()&&allowedModels.has(x.model)&&validAnswer(x.answer)&&relevant(id,x.answer))clean[id]={answer:x.answer,model:x.model,saved:x.saved};
 }
 return clean;
}
function save(data){
 const limited=Object.fromEntries(Object.entries(data).sort((a,b)=>b[1].saved-a[1].saved).slice(0,MAX));
 inMemory=limited;
 try{localStorage.setItem(KEY,JSON.stringify(limited))}catch{}
}
function candidate(question,lang){return LANGS.includes(lang)?candidates.get(lang+":"+norm(question,lang))||null:null}
function find(question,lang){
 if(!LANGS.includes(lang))return null;
 const item=reviewed.get(lang+":"+norm(question,lang));
 if(item)return {answer:item.answer,mode:"knowledge",reviewed:true};
 if(!enabled)return null;
 const key=candidate(question,lang),entry=key&&pull()[key];
 return entry?{answer:entry.answer,mode:"memory",model:entry.model}:null;
}
function remember(question,lang,result){
 const key=candidate(question,lang);
 if(!enabled||!key||result?.mode!=="ai"||result.truncated!==false||!allowedModels.has(result.model)||!validAnswer(result.answer)||!relevant(key,result.answer))return false;
 const data=pull();data[key]={answer:result.answer.trim(),model:result.model,saved:now()};save(data);return true;
}
function clear(){inMemory=Object.create(null);try{localStorage.removeItem(KEY)}catch{}}
function setEnabled(value){enabled=!!value;try{localStorage.setItem(PREF,enabled?"yes":"no")}catch{}if(!enabled)clear()}
if(enabled){const clean=pull();try{localStorage.setItem(KEY,JSON.stringify(clean))}catch{}}
window.PA34Knowledge=Object.freeze({find,candidate,remember,clear,setEnabled,isEnabled:()=>enabled,count:()=>enabled?Object.keys(pull()).length:0,reviewedCount:rows.length});
})();
