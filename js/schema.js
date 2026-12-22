// 見本サイトの中身と、先方に答えてもらう質問。3つのデザインと選ぶ画面は、すべてここを読む。
// src: hw=ハローワークの求人 / pub=今のサイトや県の公表 / confirm=仮 / blank=書いてもらう / sample=見本の文

export const COMPANY = {
  name: 'ライン企画工業株式会社',
  tel: '048-853-3005',
  address: '埼玉県さいたま市中央区上峰3-13-24',
  access: 'JR埼京線 与野本町駅・南与野駅から徒歩15分ほど',
  founded: 1968,
};

export const DESIGNS = [
  { id: 1, name: '雑誌のように読む', en: 'MAGAZINE', lead: '会社の広報誌のように、表紙、特集、インタビューの順に読ませます。腰を据えて読む人に向いています。', thumb: 'img/thumb-1.webp' },
  { id: 2, name: '質問と答えで読む', en: 'Q&A', lead: '給料、休み、夜の工事。応募の前に気になることを、質問と答えで先に見せます。スマホでさっと読む人向け。', thumb: 'img/thumb-2.webp' },
  { id: 3, name: '2つの仕事を見比べる', en: '2 LANES', lead: '営業と施工を左右の車線に並べ、1日の流れや給料を見比べられます。今のサイトにいちばん近い色です。', thumb: 'img/thumb-3.webp' },
];

// 3案それぞれの配色。見本の右上や「デザインを選ぶ」でワンクリックで切り替える
// sw は切り替えボタンに出す色（地、文字、差し色）
export const PALETTES = {
  1: [
    { id: 'a', name: '紙と橙', sw: ['#f1f2ee', '#15191d', '#e8561c'] },
    { id: 'b', name: '紺と青緑', sw: ['#f2f5f6', '#0f2438', '#319391'] },
    { id: 'c', name: '夜の黒と黄', sw: ['#15181b', '#eceee8', '#f2c200'] },
    { id: 'd', name: '白と赤', sw: ['#fbfbf9', '#1a1a1a', '#d8261c'] },
  ],
  2: [
    { id: 'a', name: '黄と墨', sw: ['#f5c400', '#121314', '#f6f6f1'] },
    { id: 'b', name: '青緑と紺', sw: ['#5cc6c1', '#0b2236', '#f3f6f6'] },
    { id: 'c', name: '橙と紺', sw: ['#ff8a3d', '#10202f', '#f7f5f2'] },
    { id: 'd', name: '空色と墨', sw: ['#9ad6f2', '#121314', '#f5f7f8'] },
  ],
  3: [
    { id: 'a', name: '紺（今のサイト）', sw: ['#0b2540', '#319391', '#f0a21b'] },
    { id: 'b', name: '深い青緑', sw: ['#0d3b3c', '#4fc0b4', '#f2b134'] },
    { id: 'c', name: '黒と橙', sw: ['#16191d', '#5bc0be', '#ff8a3d'] },
    { id: 'd', name: '明るい青', sw: ['#1d4e89', '#3fb5b1', '#f6b73c'] },
  ],
};

export const SRC = {
  hw: '今の求人票',
  pub: 'サイトに出ている',
  confirm: '仮の内容',
  blank: 'ご記入ください',
  sample: '見本の文',
};

// 質問。toggle=載せる/載せない、fields=書き込み欄、choice=どれか1つ、cards=1つずつ載せる/載せない
export const STEPS = [
  {
    id: 'design', title: 'デザインを選ぶ', sec: 'top',
    lead: '作りの違う3つの見本です。押すと右の見本が切り替わります。あとから何度でも変えられます。',
  },
  {
    id: 'taste', title: 'デザインの好み', sec: 'top', when: (st) => st.pick.dnone === 'yes',
    lead: '3つの見本に近いものが無いときは、好みを教えてください。分かるところだけで大丈夫です。右の見本は仮のものです。',
    qs: [
      { t: 'choice', id: 'tNear', label: '3つの中で、いちばん近いのは', src: '', def: '', opts: [['1', '1 雑誌'], ['2', '2 質問と答え'], ['3', '3 2つの仕事'], ['0', 'どれも違う']] },
      { t: 'cards', label: '雰囲気（いくつでも）', src: '', def: false, items: [['tmSincere', 'まじめで誠実'], ['tmFriendly', '親しみやすい'], ['tmStrong', '力強い'], ['tmBright', '明るく元気'], ['tmCalm', '落ち着いて上品'], ['tmTech', '技術の会社らしく']] },
      { t: 'choice', id: 'tColor', label: '色', src: '', def: '', opts: [['site', '今のサイトに合わせる（紺と青緑）'], ['bright', '明るい色'], ['calm', '落ち着いた色'], ['white', '白を多めにすっきり'], ['any', 'おまかせ']] },
      { t: 'choice', id: 'tPhoto', label: '写真の見せ方', src: '', def: '', opts: [['big', '大きく1枚ずつ'], ['many', 'たくさん並べる'], ['few', '少なめで文字中心'], ['any', 'おまかせ']] },
      { t: 'choice', id: 'tType', label: '文字', src: '', def: '', opts: [['read', '読みやすさを第一に'], ['impact', '見出しは大きく目立つように'], ['any', 'おまかせ']] },
      { t: 'choice', id: 'tMotion', label: '動き', src: '', def: '', opts: [['more', '多めに動かす'], ['less', '控えめに'], ['none', '動かさない']] },
      { t: 'text', label: 'いいなと思うサイト（あれば）', desc: '採用ページでも、ほかの業種のサイトでも大丈夫です', fields: [{ k: 'tRef1', ph: 'サイトの名前かURL', wide: true }, { k: 'tRef2', ph: 'サイトの名前かURL', wide: true }] },
      { t: 'note', k: 'noteTaste', label: 'こうはしたくない、ということ', sub: '例 派手すぎるのは困る、若者向けに寄せすぎない' },
    ],
  },
  {
    id: 'words', title: '見出しと文章', sec: 'top',
    lead: '見本の見出しや文章は、どれもサンプルです。サンプルを押して選ぶか、そのまま書き換えてください。',
  },
  {
    id: 'job', title: '募集する仕事', sec: 'job',
    lead: '載せる仕事と、仕事の説明で出すことを選んでください。',
    qs: [
      { t: 'toggle', id: 'jobSales', label: '営業・施工管理を募集する', desc: '国や市、県警、元請けから工事を受け、見積もりと段取りをする仕事', on: true, src: 'pub' },
      { t: 'toggle', id: 'jobCrew', label: '施工スタッフを募集する', desc: '白線や「止まれ」を描き、古い線を消す仕事', on: true, src: 'hw' },
      { t: 'toggle', id: 'salesFirst', label: '営業を「いちばん来てほしい仕事」として前に出す', desc: '見出しや並び順で営業を先に見せます', on: true, src: 'confirm' },
      { t: 'choice', id: 'quota', label: '営業のノルマ', src: 'blank', def: '', opts: [['none', '個人のノルマはなし'], ['team', '会社全体の目標だけ'], ['yes', 'あり'], ['hide', '載せない']] },
      { t: 'choice', id: 'expSales', label: '営業の経験', src: 'confirm', def: 'any', opts: [['any', '業界の経験は問わない'], ['exp', '経験のある人だけ'], ['hide', '載せない']] },
      { t: 'toggle', id: 'transfer', label: '転勤なし', desc: '本社から各現場へ向かいます', on: true, src: 'confirm' },
      { t: 'toggle', id: 'days', label: '1日の流れ（例）', desc: '営業の1日と、夜の工事の日の1日。あとで社員の方の実際の1日に差し替えます', on: true, src: 'sample' },
      { t: 'note', k: 'noteJob' },
    ],
  },
  {
    id: 'pay', title: 'お給料', sec: 'pay',
    lead: '応募する人がいちばん見るところです。数字が入っていない欄を埋めてください。載せたくないものは「載せない」に。',
    qs: [
      { t: 'toggle', id: 'payCrew', label: '施工スタッフの月給', on: true, src: 'hw', desc: '基本給24万〜35万円に技能手当を足した額', fields: [{ k: 'payCrewMin', def: '24.5', unit: '万円', num: true }, { sep: '〜' }, { k: 'payCrewMax', def: '36.5', unit: '万円', num: true }] },
      { t: 'toggle', id: 'paySales', label: '営業・施工管理の月給', on: true, src: 'blank', fields: [{ k: 'paySalesMin', unit: '万円', num: true, ph: '例 28' }, { sep: '〜' }, { k: 'paySalesMax', unit: '万円', num: true, ph: '例 40' }] },
      {
        t: 'toggle', id: 'annual', label: '年収の例', on: true, src: 'blank', desc: '実際の社員の方の数字をもとに「例」として載せます',
        fields: [
          { k: 'ex1Who', def: '営業 入社3年目 28歳', wide: true }, { k: 'ex1Yen', pre: '年収', unit: '万円', num: true, ph: '例 450' }, { br: true },
          { k: 'ex2Who', def: '施工 入社10年目 38歳 職長', wide: true }, { k: 'ex2Yen', pre: '年収', unit: '万円', num: true, ph: '例 520' },
        ],
      },
      { t: 'toggle', id: 'take', label: '手取りの例（月）', on: false, src: 'blank', desc: '入社1年目の手取りの目安', fields: [{ k: 'takeYen', pre: '月', unit: '万円くらい', num: true, ph: '例 21' }] },
      { t: 'toggle', id: 'bonus', label: '賞与', on: true, src: 'hw', fields: [{ k: 'bonusTxt', def: '年2回（前年実績 2.2か月分）', wide: true }] },
      { t: 'toggle', id: 'raise', label: '昇給', on: true, src: 'hw', fields: [{ k: 'raiseTxt', def: '年1回 2%〜', wide: true }] },
      { t: 'toggle', id: 'overPay', label: '残業代は全額支給（固定残業代なし）', on: true, src: 'hw' },
      { t: 'toggle', id: 'nightPay', label: '夜の工事の手当', on: true, src: 'blank', fields: [{ k: 'nightYen', pre: '1回', unit: '円', num: true, ph: '例 3000' }] },
      { t: 'cards', label: '載せる手当', src: 'pub', items: [['alQual', '資格手当'], ['alSkill', '技能手当'], ['alPost', '役職手当'], ['alCommute', '通勤手当'], ['alMove', '現場への移動費']], extra: [{ k: 'alOther', ph: 'ほかの手当（例 家族手当、住宅手当）' }] },
      { t: 'note', k: 'notePay' },
    ],
  },
  {
    id: 'rest', title: '休みと働き方', sec: 'rest',
    lead: '休みの数は今の求人票の数字を入れてあります。曜日や長い休みの日数を足すと、ぐっと具体的になります。',
    qs: [
      { t: 'toggle', id: 'holiday', label: '年間休日', on: true, src: 'hw', fields: [{ k: 'holidayDays', def: '124', unit: '日', num: true }] },
      { t: 'toggle', id: 'offDays', label: '休みの曜日', on: true, src: 'blank', fields: [{ k: 'offDaysTxt', ph: '例 土日、祝日', wide: true }] },
      { t: 'toggle', id: 'longOff', label: '長い休み', on: true, src: 'blank', fields: [{ k: 'summerDays', pre: '夏', unit: '日', num: true, ph: '5' }, { k: 'winterDays', pre: '年末年始', unit: '日', num: true, ph: '6' }] },
      { t: 'toggle', id: 'paidHour', label: '有給を1時間ずつ取れる、特別休暇あり', on: true, src: 'pub', desc: '埼玉県「多様な働き方実践企業」の認定で公表している内容' },
      { t: 'toggle', id: 'care', label: '育児・介護の休み', on: true, src: 'pub', desc: '出産育児休暇、介護休暇、慶弔休暇' },
      { t: 'toggle', id: 'hours', label: '勤務時間', on: true, src: 'pub', fields: [{ k: 'hoursTxt', def: '7:30〜16:30 または 8:30〜17:30', wide: true }] },
      { t: 'toggle', id: 'overtime', label: '残業（月平均）', on: true, src: 'hw', fields: [{ k: 'overtimeH', def: '20', unit: '時間', num: true }] },
      { t: 'toggle', id: 'nightWork', label: '夜の工事がある', on: true, src: 'blank', desc: '交通の少ない夜に道路を止めて工事をする日（16:00〜翌4:00）', fields: [{ k: 'nightTimes', pre: '月', unit: '回ほど', num: true, ph: '4' }] },
      { t: 'toggle', id: 'busy', label: '年度末（1〜3月）は忙しいと先に書く', on: true, src: 'confirm' },
      { t: 'toggle', id: 'season', label: '夏は暑く、冬は寒いと先に書く', on: true, src: 'confirm' },
      { t: 'note', k: 'noteRest' },
    ],
  },
  {
    id: 'perk', title: '福利厚生', sec: 'perk',
    lead: '載せるものを押して選んでください。ここにない制度は下の欄に書き足せます。',
    qs: [
      {
        t: 'cards', label: '載せる福利厚生', src: 'pub', items: [
          ['bIns', '社会保険完備', '雇用・労災・健康・厚生年金'],
          ['bLic', '資格の費用は全額会社負担', '路面標示施工技能士、施工管理技士など'],
          ['bRetire', '退職金制度', ''],
          ['bGear', '作業服・保護具を支給', '夏の暑さ対策の装備も'],
          ['bHealth', '年1回の健康診断', ''],
          ['bTrain', '新人研修・技術研修', '先輩の班に入って覚えます'],
          ['bCar', '車で通勤できる', '駐車場あり'],
          ['bSalesCar', '営業は社用車で移動', ''],
          ['bTrip', '社員旅行・レクリエーション', '釣り大会、年度末の打ち上げなど'],
        ], extra: [{ k: 'perkX1', ph: '書き足す（例 住宅手当 月1万円）' }, { k: 'perkX2', ph: '書き足す' }],
      },
      { t: 'note', k: 'notePerk' },
    ],
  },
  {
    id: 'people', title: '会社と人', sec: 'people',
    lead: '応募する人は「年の近い先輩がいるか」をよく見ます。社員の数と年齢が入ると安心につながります。',
    qs: [
      { t: 'choice', id: 'faces', label: '社員の顔が写った写真', src: 'confirm', def: 'show', opts: [['show', '出す'], ['back', '後ろ姿や手元だけ'], ['none', '出さない']], desc: '押すと見本の写真が入れ替わります' },
      { t: 'toggle', id: 'staff', label: '社員の数', on: true, src: 'blank', fields: [{ k: 'staffN', unit: '名', num: true, ph: '例 46' }] },
      { t: 'toggle', id: 'age', label: '平均年齢と、20代・30代の人数', on: true, src: 'blank', fields: [{ k: 'ageAvg', pre: '平均', unit: '歳', num: true, ph: '42' }, { k: 'age20', pre: '20代', unit: '名', num: true, ph: '6' }, { k: 'age30', pre: '30代', unit: '名', num: true, ph: '9' }] },
      { t: 'toggle', id: 'voices', label: '社員の声（3人）', on: true, src: 'sample', desc: '今は見本の文です。社員アンケートの答えに差し替えます' },
      { t: 'toggle', id: 'insta', label: '社内の写真（Instagram）', on: true, src: 'pub', desc: '打ち上げ、高校での講習、グリーンベルトの施工、ラーメン' },
      { t: 'toggle', id: 'since', label: '創業1968年、資格をもつ社員の数', on: true, src: 'pub', desc: '路面標示施工技能士（溶融）32名' },
      {
        t: 'cards', label: '載せる取り組み', src: 'pub', items: [
          ['aSubsidy', '県の補助金に採択', '路面標示のAIアシストユニットの開発（2026年12月）'],
          ['aUniv', '東京工芸大学とデザイン研究', ''],
          ['aTayou', '「多様な働き方実践企業」', '埼玉県が認定（2025年12月）'],
          ['aAlly', '「アライチャレンジ企業」', '埼玉県に登録（2025年11月）'],
          ['aSdgs', '埼玉県SDGsパートナー', '2025年10月 登録'],
          ['aMaster', '社員が「建設マスター」に', '国土交通大臣の表彰'],
        ],
      },
      { t: 'note', k: 'notePeople' },
    ],
  },
  {
    id: 'apply', title: '応募の受け方', sec: 'apply',
    lead: '応募のしやすさで、来る人の数が変わります。受け付けられる方法だけ残してください。',
    qs: [
      { t: 'toggle', id: 'tel', label: '電話で受け付ける', on: true, src: 'pub', desc: '048-853-3005', fields: [{ k: 'telHours', pre: '受付', ph: '例 平日 8:30〜17:30', wide: true }] },
      { t: 'toggle', id: 'form', label: '応募フォーム', on: true, src: 'confirm', desc: 'お名前、電話番号、気になる仕事の3つだけ' },
      { t: 'toggle', id: 'line', label: 'LINEで受け付ける', on: false, src: 'confirm' },
      { t: 'toggle', id: 'visit', label: '話を聞くだけ、見学だけもOK', on: true, src: 'confirm' },
      { t: 'toggle', id: 'resume', label: '履歴書は面接の当日でOK', on: true, src: 'confirm' },
      { t: 'toggle', id: 'reply', label: '連絡までの日数', on: true, src: 'blank', fields: [{ k: 'replyDays', unit: '営業日以内にお電話', num: true, ph: '2' }] },
      { t: 'toggle', id: 'saturday', label: '土曜の面接', on: false, src: 'confirm' },
      { t: 'note', k: 'noteApply' },
    ],
  },
  {
    id: 'done', title: '確認して送る', sec: 'top',
    lead: '選んだ内容と、書き込んだ数字の一覧です。よければ下のボタンから送ってください。',
  },
];

// ここから下はデザインが使う文。先方が選ぶものではない

export const JOBS = {
  sales: {
    name: '営業・施工管理', en: 'SALES & SITE MANAGEMENT',
    what: '国や市、県警、元請けの会社から工事の相談を受け、図面と現地を見て見積もりを作ります。受注したら、どの班がいつ入るか、交通規制や資材の手配まで段取りを組み、仕上がりを確かめるまでが仕事です。',
    steps: [['相談を受ける', '役所や元請けから工事の相談。図面と現地を見る'], ['見積もり', '数量を拾い、見積もりと入札の書類を整える'], ['段取り', '班の割り振り、交通規制、資材の手配'], ['確かめる', '現場で安全と出来を見て、写真と書類に残す']],
    fit: ['人と話すのが苦にならない', '段取りを考えるのが好き', '車の運転が好き'],
  },
  crew: {
    name: '施工スタッフ', en: 'ROAD MARKING CREW',
    what: '溶かした塗料で白線や「止まれ」の文字を描く路面標示と、古い線を消す作業です。先輩の班に入り、機械の扱いから覚えます。交通量の少ない夜に工事をする日もあります。',
    steps: [['積み込み', '資材と機械を積んで現場へ'], ['規制', 'コーンを並べて安全を確保'], ['描く', '線の位置を出し、溶かした塗料で描く'], ['開ける', '線が固まったら規制を外す']],
    fit: ['体を動かす仕事がしたい', '自分の仕事が形に残るのがうれしい', '手に職をつけたい'],
  },
};

export const DAYS = {
  sales: [
    ['8:30', '出社', '今日の現場と、役所との打合せの予定を確かめる'],
    ['9:30', '現場へ', '職長と段取りと安全を確かめる。規制の位置もここで決める'],
    ['11:00', '打合せ', '役所で次の工事の打合せ。図面を見ながら工期を相談'],
    ['13:00', '書類', '事務所で見積もりと施工計画を作る'],
    ['15:30', '確認', '現場に戻り、線の幅や位置、記録の写真を確かめる'],
    ['17:30', '退社', '明日の段取りを班に伝えて終わり'],
  ],
  night: [
    ['16:00', '集合', '資材と機械を積み込み、今夜の段取りを確かめる'],
    ['18:00', '移動', '班ごとに現場へ。食事と休憩'],
    ['21:00', '規制', '交通量が減ったら、コーンを並べて規制をかける'],
    ['22:00', '施工', '古い線を消し、溶かした塗料で描き直す'],
    ['3:00', '開放', '線が固まったのを確かめて規制を外す'],
    ['4:00', '解散', '会社に戻って解散。翌日は休みか遅い出勤'],
  ],
};

export const VOICES = [
  { name: '山田 太郎', role: '営業・施工管理', year: '入社3年目', q: '入社を決めた理由', a: '前の会社は土日も電話が鳴っていました。ここは休みがはっきりしていて、1年の予定が立てやすいのが決め手です。' },
  { name: '佐藤 一郎', role: '施工スタッフ 職長', year: '入社12年目', q: 'うれしかったこと', a: '自分の班で描いた交差点を、家族を乗せて通ったとき。子どもに「これパパが描いたの？」と言われました。' },
  { name: '鈴木 花子', role: '施工スタッフ', year: '入社2年目', q: '入ってみて違ったこと', a: '職人の世界は怖いと思っていましたが、聞けば何でも教えてくれます。資格の勉強の時間も取ってもらえました。' },
];

export const INSTA = [
  ['ig-party', '年度末の打ち上げ', true],
  ['ig-school', '高校での講習。校章を道路に描きました', false],
  ['ig-green', 'グリーンベルトの施工', false],
  ['ig-ramen', '現場のあとのラーメン', false],
];

// 顔を出す・後ろ姿だけ・出さない で写真を入れ替える
export const PHOTOS = {
  show: { hero: 'crew-road', sales: 'pair-point', crew: 'crew-night', work: 'walk-crew', night: 'pair-night', team: 'meeting', cut: 'cut-pusher', side: 'intro' },
  back: { hero: 'walk-crew', sales: 'boots-line', crew: 'paint-close', work: 'eq-spray', night: 'newroad-night', team: 'aerial', cut: '', side: 'eq-stencil' },
  none: { hero: 'newroad-day', sales: 'bikelane', crew: 'chevron-night', work: 'eq-truck', night: 'chevron-night', team: 'hq', cut: '', side: 'paint-close' },
};

export const ALT = {
  'crew-road': '高速道路で白線を引く施工スタッフ2人',
  'pair-point': '現場で指差し確認をする2人',
  'crew-night': '夜の現場で白線を引く施工スタッフ',
  'walk-crew': '新しい道路を歩いて現場に向かう班',
  'pair-night': '夜の現場で段取りを確かめる2人',
  meeting: '第60期 経営計画発表会の集合写真',
  'boots-line': '白線を引く機械と作業靴',
  'paint-close': '溶かした塗料で描いたばかりの白線',
  'eq-spray': '路面に色を吹き付ける手元',
  'newroad-night': '夜の新しい道路に引いた白線',
  aerial: '上空から見た本社と資材置き場',
  'newroad-day': '白線を引き終えた新しい道路',
  bikelane: '自転車レーンの青い路面標示',
  'chevron-night': '夜の道路に描いた矢印の標示',
  hq: 'さいたま市中央区上峰の本社',
  'eq-truck': '路面標示の作業車',
  'eq-stencil': '型板を使って記号を描く作業',
  intro: '白線を引く機械を押す施工スタッフ',
  'cut-pusher': '白線を引く機械を押す施工スタッフ',
  'ig-party': '年度末の打ち上げ',
  'ig-school': '高校での講習で道路に描いた校章',
  'ig-green': 'グリーンベルトの施工',
  'ig-ramen': '現場のあとのラーメン',
};

// 状態の初期値を質問から作る
export function defaults() {
  const s = { design: 1, step: 0, on: {}, v: {}, pick: { dnone: '' }, note: {}, t: {}, pal: { 1: 'a', 2: 'a', 3: 'a' } };
  for (const st of STEPS) {
    for (const q of st.qs || []) {
      if (q.t === 'toggle') s.on[q.id] = !!q.on;
      if (q.t === 'choice') s.pick[q.id] = q.def;
      if (q.t === 'cards') for (const [id] of q.items) s.on[id] = q.def !== false;
      for (const f of q.fields || []) if (f.k) s.v[f.k] = f.def || '';
      for (const f of q.extra || []) s.v[f.k] = '';
    }
  }
  return s;
}

// いま見せるステップ（「この中にない」のときだけ好みの質問が入る）
export function visibleSteps(s) {
  return STEPS.filter((st) => !st.when || st.when(s));
}

// 載せる設定なのにまだ空いている欄（1つの質問に欄が2つあっても1か所と数える）
export function blanks(s) {
  const list = [];
  for (const st of visibleSteps(s)) {
    for (const q of st.qs || []) {
      if (q.t === 'choice' && q.src === 'blank' && !s.pick[q.id]) list.push({ step: st.id, k: q.id, label: q.label });
      if (q.t !== 'toggle' || !s.on[q.id]) continue;
      const empty = (q.fields || []).find((f) => f.k && !String(s.v[f.k] || '').trim());
      if (empty) list.push({ step: st.id, k: empty.k, label: q.label });
    }
  }
  return list;
}
