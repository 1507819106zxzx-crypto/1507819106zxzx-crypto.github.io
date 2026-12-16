// Keep game prompts short enough for a 320 px portrait screen.
export const words = {
  zh:{
    lang:'简中',language:'选择语言',location:'海棠里  ·  入夜',name:'灯熄之前',
    pitch:'去桥上取水，躲开红灯笼下的尸群。林溪在 1 号楼等你。',
    standard:'送水',overrun:'尸潮 · 取电池',web:'18+  ·  试玩不计入 Play 闭测',join:'报名安卓闭测',
    soundOn:'开启声音',soundOff:'关闭声音',pause:'暂停',continue:'继续',back:'主菜单',retry:'再来一次',next:'挑战尸潮',
    walk:'移动',click:'也可点地面或金色路标',sprint:'冲刺',bell:'闹钟',lure:'放下闹钟引开尸群，限用一次',hearts:'生命',energy:'体力',
    goals:['搜桥上的木箱','穿过红灯笼下的门楼','取东侧背包里的电池','去 1 号楼找林溪'],
    rush:'点「冲刺」切换跑步，点「前往」赶路',rushKeys:'按住 Shift 冲刺，用 Q 放闹钟',go:'前往',pauseMobile:'点路标或右下方的「前往」，到达后会自动搜取或交付。拖动左侧可以自己走。点「冲刺」切换跑步。闹钟能引开尸群，只能用一次。',verbs:['取水','过门','取电池','交给她'],marker:'前往当前目标',
    first:'点金色路标前进，也可用方向键',touch:'点金色路标或拖动左侧移动',water:'拿到水了。向南穿过门楼。',gate:'进小区后往左走',gateHard:'先往右找背包',cell:'电池到手，去西侧 1 号楼',warn:'被发现了！冲刺或用闹钟引开它们。',hurt:'受伤了，快离开这里！',blocked:'这里过不去，试试路面',ring:'闹钟响了，趁现在离开',
    pauseText:'拖动左侧、用方向键或点地面移动。靠近目标按 E，或直接点金色路标。按住 Shift 冲刺。Q 放下闹钟引开尸群，只有一次机会。',
    won:'灯还亮着',lost:'陷入尸群',time:'灯灭了',quiet:'林溪  ·  1 号楼',thanks:'“水收到了！我给你留了盏灯，快进来吧。”',thanksHard:'“水和电池都到了。你看，楼道灯又亮了！”',
    tip:'过门后放下闹钟，引开尸群。趁它们追着声音走，赶快冲向 1 号楼。',late:'沿公路向南，穿过两盏红灯笼。点路标可以绕过障碍。',result:'用时 {s} 秒   ·   受伤 {h} 次',best:'本次最快 {s} 秒',load:'正在点灯…',again:'加载失败，点此重试',unavailable:'声音暂不可用'
  },
  en:{
    lang:'EN',language:'Language',location:'HAITANG  ·  DUSK',name:'LAST LIGHT',
    pitch:'Find water on the bridge. Slip past the dead under the red lanterns and get it to Lin Xi at Tower 1.',
    standard:'Water run',overrun:'Horde + battery',web:'18+  ·  Web play doesn’t enroll you.',join:'Join the Android test',
    soundOn:'Turn sound on',soundOff:'Turn sound off',pause:'Paused',continue:'Resume',back:'Menu',retry:'Retry',next:'Try the horde',
    walk:'Move',click:'Or click the street or gold marker',sprint:'Sprint',bell:'Alarm',lure:'Drop a decoy alarm once',hearts:'Health',energy:'Stamina',
    goals:['Search the crate on the bridge','Pass beneath the red lanterns','Get the battery from the bag to the east','Find Lin Xi at Tower 1'],
    rush:'Tap Sprint to run, then Go to move',rushKeys:'Hold Shift to sprint, Q drops the alarm',go:'Go',pauseMobile:'Tap Go or the gold marker to move and interact. Drag on the left to steer. Tap Sprint to toggle running. Use your one alarm to draw the dead away.',verbs:['Water','Gate','Battery','Deliver'],marker:'Move to the objective',
    first:'Click the gold marker or use the arrow keys',touch:'Tap the gold marker or drag on the left',water:'Water found. Head south.',gate:'Through the gate. Turn left.',gateHard:'Check the bag on the right',cell:'Battery found. Head west to Tower 1.',warn:'Spotted! Sprint or drop your alarm.',hurt:'Hit! Keep moving.',blocked:'Blocked. Pick a spot on the road.',ring:'Alarm set. Move away now!',
    pauseText:'Drag on the left, use arrows or tap the ground. Use E up close or tap the gold marker. Hold Shift to sprint. Press Q once to leave a ringing alarm behind.',
    won:'Lights on',lost:'Caught',time:'Blackout',quiet:'LIN XI  ·  TOWER 1',thanks:'“You made it! I left the light on for you. Come in out of the rain.”',thanksHard:'“Water and a battery! Look, the lights are back on in the hall.”',
    tip:'Drop your alarm on the far side of the gate. Sprint for Tower 1 while the dead follow the sound.',late:'Head south under the two red lanterns. Tap the marker to find a way around obstacles.',result:'Time {s} s   ·   Hits {h}',best:'Session best {s} s',load:'Lighting the street…',again:'Could not load. Tap to retry.',unavailable:'Sound unavailable'
  },
  ja:{
    lang:'日本',language:'言語',location:'海棠里  ·  夕暮れ',name:'灯が消える前に',
    pitch:'橋で水を拾おう。赤い提灯の下のゾンビをかわして、1号棟のリン・シーに届けよう。',
    standard:'水を届ける',overrun:'大群と電池',web:'18歳以上 · 体験版はテスト対象外',join:'Android のテストに参加',
    soundOn:'音をオンにする',soundOff:'音をオフにする',pause:'一時停止',continue:'再開',back:'メニュー',retry:'もう一度',next:'大群に挑む',
    walk:'移動',click:'地面か金色の印をクリック',sprint:'走る',bell:'時計',lure:'目覚まし時計を置いておびき寄せる。一度だけ',hearts:'残り体力',energy:'スタミナ',
    goals:['橋の木箱を探る','赤い提灯の門をくぐる','東のかばんから電池を取る','1号棟でリン・シーを探す'],
    rush:'「走る」をオンにして「進む」をタップ',rushKeys:'Shift で走る。Q で時計を置く',go:'進む',pauseMobile:'「進む」か金色の印をタップすると、目的地で自動で行動する。左側をドラッグして移動。「走る」で速さを切り替える。時計で一度だけ敵をおびき寄せられる。',verbs:['水を取る','通過','電池','渡す'],marker:'目的地へ向かう',
    first:'金色の印か矢印キーで移動',touch:'金色の印をタップ、または左側をドラッグ',water:'水を入手。南へ進もう。',gate:'門をくぐったら左へ',gateHard:'右のかばんを探ろう',cell:'電池を入手。西側の1号棟へ。',warn:'見つかった！走るか、時計で引きつけよう。',hurt:'負傷した！ここを離れよう。',blocked:'通れない。道を選んで。',ring:'時計を置いた。今のうちに離れよう。',
    pauseText:'左側をドラッグ、矢印キー、または地面をタップして移動。近くで E を押すか、金色の印をタップ。Shift 長押しで走る。Q で時計を一度だけ置ける。',
    won:'灯は消えない',lost:'囲まれた',time:'消灯',quiet:'リン・シー  ·  1号棟',thanks:'「水をありがとう！灯りをつけて待ってたよ。早く中に入って。」',thanksHard:'「水も電池も届いた！ほら、廊下の灯りが戻ったよ。」',
    tip:'門を抜けたら時計を置き、敵が音に気を取られている間に走り抜けよう。',late:'南へ進み、二つの赤い提灯の下へ。金色の印をタップすれば障害物を避けられるよ。',result:'時間 {s} 秒   ·   負傷 {h} 回',best:'今回の最速 {s} 秒',load:'点灯中…',again:'読み込めません。タップで再試行。',unavailable:'音を再生できません'
  },
  ru:{
    lang:'RU',language:'Язык',location:'ХАЙТАН  ·  СУМЕРКИ',name:'ДО ТЕМНОТЫ',
    pitch:'Возьми воду на мосту. Обойди мертвецов у красных фонарей. Линь Си ждёт у дома 1.',
    standard:'За водой',overrun:'Орда и батарея',web:'18+  ·  Демо не входит в тест Play',join:'Тест на Android',
    soundOn:'Включить звук',soundOff:'Выключить звук',pause:'Пауза',continue:'Продолжить',back:'Меню',retry:'Ещё раз',next:'В толпу',
    walk:'Идти',click:'Или нажми на дорогу или метку',sprint:'Бег',bell:'Звонок',lure:'Один раз оставить будильник для отвлечения',hearts:'Здоровье',energy:'Силы',
    goals:['Обыщи ящик на мосту','Пройди под красными фонарями','Возьми батарею в сумке на востоке','Найди Линь Си у дома 1'],
    rush:'Включи «Бег», затем нажми «Идти»',rushKeys:'Зажми Shift для бега, Q для звонка',go:'Идти',pauseMobile:'Нажми «Идти» или веди пальцем слева. «Бег» включается касанием. Один раз можно отвлечь толпу звонком.',verbs:['Вода','Ворота','Батарея','Отдать'],marker:'Идти к цели',
    first:'Нажми на золотую метку или используй стрелки',touch:'Нажми на метку или веди пальцем слева',water:'Вода у тебя. Иди на юг.',gate:'За воротами иди налево.',gateHard:'Проверь сумку справа',cell:'Батарея у тебя. Иди на запад к дому 1.',warn:'Тебя заметили! Беги или оставь будильник.',hurt:'Ранение! Не останавливайся.',blocked:'Не пройти. Выбери место на дороге.',ring:'Будильник тикает. Беги!',
    pauseText:'Веди пальцем слева, жми стрелки или выбери место на дороге. Нажми E у цели или коснись метки. Для бега держи Shift. Один раз нажми Q, чтобы оставить будильник.',
    won:'Свет горит',lost:'В окружении',time:'Свет погас',quiet:'ЛИНЬ СИ  ·  ДОМ 1',thanks:'«Спасибо за воду! Я оставила свет для тебя. Заходи, прячься от дождя».',thanksHard:'«Вода и батарея! Смотри, в подъезде снова горит свет!»',
    tip:'Оставь будильник за воротами. Беги, пока толпа идёт на звук.',late:'Иди на юг под два красных фонаря. Нажми на метку, чтобы обойти преграды.',result:'Время {s} с   ·   Удары {h}',best:'Лучшее время {s} с',load:'Зажигаем огни…',again:'Ошибка загрузки. Нажми ещё раз.',unavailable:'Звук недоступен'
  }
};
export const language = key => Object.prototype.hasOwnProperty.call(words,key) ? key : 'en';
