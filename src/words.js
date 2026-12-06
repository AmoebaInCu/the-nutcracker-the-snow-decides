"use strict";
// Russian is also the source language for room names and tutorial text.
const words = new Map(`
ПОБЕДА|VICTORY|ЖЕҢІС
Ты выиграл! Поздравляю!|You won! Congratulations!|Жеңдің! Құттықтаймыз!
Далее|Next|Келесі
В главное меню|Main menu|Басты мәзірге
РОЖДЕСТВЕНСКАЯ СКАЗКА|A CHRISTMAS TALE|РОЖДЕСТВО ЕРТЕГІСІ
Начать игру|New game|Жаңа ойын
Продолжить игру|Continue game|Ойынды жалғастыру
Эпизоды|Episodes|Бөлімдер
Магазин|Costume shop|Киім дүкені
Настройки|Settings|Баптаулар
Назад|Back|Артқа
Главное меню|Main menu|Басты мәзір
С начала эпизода|Restart episode|Бөлімді қайта бастау
От контрольной точки|Retry from checkpoint|Сақталған жерден бастау
Продолжить|Resume|Жалғастыру
Музыка|Music|Музыка
Звуковые эффекты|Sound effects|Дыбыс әсерлері
Язык|Language|Тіл
Полный экран|Fullscreen|Толық экран
Включить|Enable|Қосу
Выключить|Disable|Өшіру
Маршрут|Route|Бағыт
Для жюри · 3–10 мин|Jury · 3–10 min|Қазылар алқасына · 3–10 мин
Полный · 10–15 мин|Full · 10–15 min|Толық · 10–15 мин
Выбери костюм|Choose an outfit|Киім таңда
Кристаллы|Crystals|Кристалдар
Парадный мундир|Parade uniform|Салтанатты мундир
Небо Казахстана|Kazakhstan Sky|Қазақстан аспаны
Лунный иней|Moonfrost|Ай қырауы
Надето|Equipped|Үстінде
Надеть|Wear|Кию
Купить|Buy|Сатып алу
Не хватает кристаллов|More crystals needed|Кристалл жеткіліксіз
Ищи кристаллы на верхних уступах у фонарей.|Climb the ledges above the lanterns to find crystals.|Кристалл табу үшін шамдардың үстіндегі биік алаңдарға көтеріл.
Начать эпизод|Start episode|Бөлімді бастау
Начать сначала|Start over|Қайта бастау
Пройден|Complete|Аяқталды
Сохранено|Saved|Сақталды
Пройди предыдущий эпизод|Finish the previous episode|Алдыңғы бөлімді аяқта
Выбери эпизод|Choose an episode|Бөлімді таңда
Сохранения хранятся в этом браузере.|Progress is saved in this browser.|Ойын барысы осы браузерде сақталады.
Начать новое прохождение?|Start a new game?|Жаңа ойын бастайсың ба?
Прогресс эпизодов начнётся заново. Кристаллы и костюмы сохранятся.|Episode progress will reset. Your crystals and outfits will stay.|Бөлімдер басынан басталады. Кристалдарың мен киімдерің сақталады.
КАНУН РОЖДЕСТВА|CHRISTMAS EVE|РОЖДЕСТВО ҚАРСАҢЫ
Двенадцать ударов|Twelve chimes|Сағат он екіні соқты
В полночь подарок Дроссельмейера ожил в руках Мари. Семиглавый Мышиный король разбил Звезду Рождества на три осколка. Зажги путевые фонари и помоги Щелкунчику собрать звезду.|At midnight, Drosselmeyer’s gift came alive in Marie’s hands. The seven-headed Mouse King shattered the Christmas Star. Light the lanterns and help the Nutcracker recover its three pieces.|Түн ортасында Дроссельмейердің сыйлығына Маридің қолында жан бітіп, қимылдай бастады. Жеті басты Тышқан патша Рождество жұлдызын үшке бөлді. Жол бойындағы шамдарды жағып, Жаңғақ шаққышқа жұлдыздың бөлшектерін жинауға көмектес.
В зимнюю деревню|Enter the village|Қысқы ауылға аттану
АНТРАКТ|INTERMISSION|ҮЗІЛІС
Пауза|Paused|Үзіліс
Сабля — J, снежок — H, стена — I, буря — K, ловушка — L. Стрелки — ходьба, пробел — прыжок.|J swings the sabre, H throws a snowball, I builds a wall, K calls a storm and L lays a trap. Arrows move, Space jumps.|J — қылыш сермеу, H — қар лақтыру, I — қардан қорған тұрғызу, K — боран шақыру, L — тұзақ құру. Бағыттауыштармен жүр, бос орын пернесімен секір.
ПОГАС ФОНАРЬ|THE LANTERN WENT OUT|ШАМ СӨНДІ
Метель стихает|The blizzard subsides|Боран басылды
Зажжённые огни сохраняются. Фонарщик проводит тебя к ближайшему огню.|Your lanterns are still lit. The lamplighter can take you back to the last one.|Жаққан шамдарың сөнген жоқ. Шамшы сені соңғы шамға дейін шығарып салады.
ЗВЕЗДА РОЖДЕСТВА|THE CHRISTMAS STAR|РОЖДЕСТВО ЖҰЛДЫЗЫ
Снова светло|Light returns|Айнала нұрға бөленді
Мышиный король снял корону. Когда-то он был забытой игрушкой. Щелкунчик протянул ему руку, а Мари повесила собранную звезду на ёлку.|The Mouse King laid down his crown. Once, he too was a forgotten toy. The Nutcracker offered his hand and Marie placed the star on the tree.|Тышқан патша тәжін шешті. Ол да бір кезде ұмыт қалған ойыншық еді. Жаңғақ шаққыш оған қолын созды, ал Мари жұлдызды шыршаның ұшына қадады.
Время|Time|Уақыт
Зимняя деревня|Winter Village|Қысқы ауыл
Площадь часов|Clock Square|Сағат алаңы
Санный тракт|Sleigh Road|Шана жолы
Ярмарка|Winter Fair|Жәрмеңке
Дом фонарщика|Lamplighter’s House|Шамшының үйі
Ледяной замок|Frozen Castle|Мұз қамал
Ледяной мост|Ice Bridge|Мұз көпір
Галерея зеркал|Mirror Gallery|Айналар галереясы
Зимний сад|Winter Garden|Қысқы бақ
Северная башня|North Tower|Солтүстік мұнара
Ворота голема|Golem’s Gate|Голем қақпасы
Королевство Мышиного короля|Mouse Kingdom|Тышқан патшалығы
Дозорная тропа|Watchman’s Trail|Қарауыл соқпағы
Перевал ветров|Wind Pass|Желді асу
Арсенал|Armoury|Қару-жарақ қоймасы
Белый бастион|White Bastion|Ақ бекініс
Тронный зал|Throne Room|Тақ залы
Иди вправо стрелкой → или клавишей D.|Move right with → or D.|Оңға жүру үшін → немесе D пернесін бас.
Перепрыгни через флажок — пробел или ↑.|Jump over the flag with Space or ↑.|Жалаушадан секіру үшін бос орын немесе ↑ пернесін бас.
Подойди к соломенной мыши и ударь саблей (J).|Walk up to the straw mouse and swing your sabre (J).|Сабан тышқанға жақындап, қылышыңмен ұр (J).
Попади снежком в дальнюю мишень (H).|Hit the far target with a snowball (H).|Алыстағы нысанаға қар лақтыр (H).
Стрелок впереди. Поставь стену (I), чтобы остановить снаряд.|An archer! Build a snow wall (I) to stop the shot.|Алда садақшы бар. Оғын тоқтату үшін қардан қорған тұрғыз (I).
Поймай следующий снаряд щитом-бурей (K).|Catch the next shot with your storm shield (K).|Келесі оқты боран қалқанымен тос (K).
Установи ловушку (L) на пути тренировочной мыши.|Set a trap (L) in the practice mouse’s path.|Жаттығу тышқанының жолына тұзақ құр (L).
Зажги все звёздные фонари и иди к воротам →|Light every star lantern and head for the gate →|Жұлдызды шамдардың бәрін жағып, қақпаға бар →
Корона погасла! Атакуй.|The crown is dark! Strike now.|Тәждің нұры сөнді! Шабуылда.
Фонарь зажжён • контрольная точка|Lantern lit • checkpoint|Шам жанды • ойын сақталды
Найди пропущенный фонарь|Find the missing lantern|Қалып қойған шамды тап
Победи мышей у ворот|Defeat the mice at the gate|Қақпа түбіндегі тышқандарды жең
Осколок Звезды получен|Star fragment recovered|Жұлдыздың бір бөлшегі табылды
Мышиный капитан|Mouse Captain|Тышқан капитаны
Снежный голем|Snow Golem|Қар големі
Семиглавый Мышиный король|Seven-headed Mouse King|Жеті басты Тышқан патша
Снежная броня • Попади снежком (H)|Snow armour • Hit it with a snowball (H)|Қар сауыт • Қар лақтырып тигіз (H)
Приблизься и вызови бурю (K)|Get close and call a storm (K)|Жақындап, боран шақыр (K)
Поставь ловушку (L) перед боссом|Lay a trap (L) in front of the boss|Қарсыластың алдына тұзақ құр (L)
Укройся от залпа и контратакуй.|Take cover, then counterattack.|Оқтан тасаланып, қарсы шабуылға шық.
Обучение|Tutorial|Жаттығу
снежок|snowball|қар
сабля|sabre|қылыш
стена|wall|қорған
буря|storm|боран
ловушка|trap|тұзақ
Прошлый раз|Last time|Өткен жолы
Игровое поле|Game field|Ойын алаңы
Сенсорное управление|Touch controls|Сенсорлық басқару
`.trim().split('\n').map(row=>{const [ru,en,kk]=row.split('|');return [ru,{en,kk}]}));
function tr(key){return words.get(key)?.[profile.lang] ?? key}
