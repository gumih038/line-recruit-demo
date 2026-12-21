// デザイン1 雑誌のように読む。表紙、目次、特集、インタビュー、編集部から、の順
import { reqTable, applyForm, applyFacts, telBlock } from './view.js';

export const FONTS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Shippori+Mincho+B1:wght@600;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap';

const pad = (n) => String(n).padStart(2, '0');

export function render(H) {
  const pages = plan(H);
  return [cover(H, pages), toc(H, pages), jobs(H, pages), pay(H, pages), rest(H, pages), perk(H, pages), people(H, pages), apply(H), req(H)].join('');
}

// 載せる特集だけにページ番号を振る
function plan(H) {
  const { on, order, perks, voices, team, insta } = H;
  const list = [];
  let p = 4;
  const add = (id, t, d, len) => { list.push({ id, no: pad(p), t, d }); p += len; };
  if (order.length) add('job', '特集 ふたつの仕事', order.map((j) => H.JOBS[j].name).join('と、'), 6);
  if (on('paySales') || on('payCrew') || on('annual') || on('bonus')) add('pay', 'お金のことを、ぜんぶ', '月給の幅、年収の例、手当', 4);
  if (on('holiday') || on('hours')) add('rest', '休みは、年に何日？', '休みの数と、先に伝えたいこと', 4);
  if (perks.length) add('perk', '会社が用意していること', `福利厚生 ${perks.length}こ`, 2);
  if (voices.length || team.length || insta.length) add('people', voices.length ? '先輩3人に聞きました' : 'はたらく人たち', '社員の数と年齢、社内の写真', 6);
  add('apply', '編集部から', '応募のしかたと募集要項', 2);
  return { ...Object.fromEntries(list.map((x) => [x.id, x])), list };
}

const head = (pg, kicker) => `<header class="mg-run"><span class="mg-run__pg">P.${pg?.no || '00'}</span><span class="mg-run__k">${kicker}</span><span class="mg-run__t">LINE 採用特集号</span></header>`;

function cover(H, pages) {
  const { on, f, img, P, s } = H;
  const lines = [];
  if (on('jobSales') && on('salesFirst')) lines.push(['jobSales', '営業の席が、ひとつ空いています', pages.job]);
  if (on('payCrew')) lines.push(['payCrew', `施工スタッフ 月給${f('payCrewMin')}万円から`, pages.pay]);
  if (on('holiday')) lines.push(['holiday', `年間休日${f('holidayDays')}日のくらし`, pages.rest]);
  if (on('nightWork')) lines.push(['nightWork', '夜の工事のことも、先に書きました', pages.rest]);
  if (on('voices')) lines.push(['voices', '入社2年目と12年目に聞いた「ここで働く理由」', pages.people]);
  return `<section class="mg-cover" data-sec="top">
  <figure class="mg-cover__ph" data-rv>${img(P.hero, 'fetchpriority="high"')}<p class="mg-cover__free"><b>FREE</b>ご自由に<br>お取りください</p></figure>
  <div class="mg-cover__mast">
    <p class="mg-cover__issue"><span>採用特集号</span><span>第60期</span><span>2027 SPRING</span></p>
    <p class="mg-cover__title" aria-hidden="true">LINE</p>
    <p class="mg-cover__sub">ライン企画工業ではたらく人の本</p>
  </div>
  <div class="mg-cover__lines">
    <h1 class="mg-cover__main" data-rv="150">白線を描く人を、<br>探しています。</h1>
    <ul>${lines.map(([i, t, pg], n) => `<li data-i="${i}" data-rv="${300 + n * 90}"><span>${t}</span><em>P.${pg?.no || '--'}</em></li>`).join('')}</ul>
  </div>
  <div class="mg-cover__code" aria-hidden="true"><i></i><span>${s.pick.faces === 'show' ? '表紙 施工スタッフの2人' : '表紙 新しい道路の白線'}</span></div>
</section>`;
}

function toc(H, pages) {
  return `<section class="mg-toc">
  <div class="mg-toc__head" data-rv>
    <p class="mg-k">CONTENTS</p>
    <h2>目次</h2>
    <p>この号では、ライン企画工業ではたらくことを、給料や休みの数まで書きました。気になるページから読んでください。</p>
  </div>
  <ol class="mg-toc__list">${pages.list.map((p, i) => `<li data-rv="${i * 70}"><a href="#mg-${p.id}"><span class="mg-toc__no">${p.no}</span><span class="mg-toc__t">${p.t}<small>${p.d}</small></span></a></li>`).join('')}</ol>
</section>`;
}

function jobs(H, pages) {
  const { order, on, img, P, JOBS: J, pay, f, quota, expSales, DAYS } = H;
  if (!order.length) return '';
  const card = (j) => {
    const job = J[j];
    const facts = [];
    if (pay[j]) facts.push(['給与', pay[j], j === 'sales' ? 'paySales' : 'payCrew']);
    if (j === 'sales' && quota) facts.push(['ノルマ', quota, 'quota']);
    if (j === 'sales' && expSales) facts.push(['経験', expSales, 'expSales']);
    if (j === 'crew') facts.push(['経験', '未経験から始めた社員が多い仕事です', '']);
    if (on('transfer')) facts.push(['転勤', 'ありません', 'transfer']);
    return `<article class="mg-jc mg-jc--${j}" data-i="${j === 'sales' ? 'jobSales' : 'jobCrew'}" data-rv>
      ${j === 'sales' && on('salesFirst') ? '<p class="mg-stamp" data-i="salesFirst">いちばん<br>来てほしい</p>' : ''}
      <figure class="mg-jc__ph">${img(P[j], 'loading="lazy"')}</figure>
      <p class="mg-k">${job.en}</p>
      <h3>${job.name}</h3>
      <p class="mg-jc__what">${job.what}</p>
      <ol class="mg-jc__steps">${job.steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
      <dl class="mg-jc__facts">${facts.map(([k, v, i]) => `<div${i ? ` data-i="${i}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    </article>`;
  };
  const day = (key, title, rows) => `<div class="mg-day__col"><h4>${title}</h4><table><tbody>${rows.map(([t, a, d]) => `<tr><th>${t}</th><td><b>${a}</b>${d}</td></tr>`).join('')}</tbody></table></div>`;
  const days = on('days') ? `<div class="mg-day" data-i="days" data-rv>
    <h3 class="mg-day__h">ある日の時間割<small>例として載せています。社員の方の実際の1日に差し替えます</small></h3>
    <div class="mg-day__cols">
      ${H.jobOn.sales ? day('sales', '営業の1日', DAYS.sales) : ''}
      ${H.jobOn.crew ? day('night', '施工の1日（夜の工事の日）', DAYS.night) : ''}
    </div>
  </div>` : '';
  return `<section class="mg-sec mg-job" id="mg-job" data-sec="job">
  ${head(pages.job, 'FEATURE 01')}
  <div class="mg-job__open">
    <h2 class="mg-vt" data-rv>線を引く前に、<br>段取りがある。</h2>
    <figure class="mg-job__ph" data-rv="120">${img(P.work, 'loading="lazy"')}<figcaption>${H.alt(P.work)}。白線は、引く前の準備で仕上がりが決まります</figcaption></figure>
    <div class="mg-job__lede" data-rv="220">
      <p class="mg-drop">道路に描かれた白線や、「止まれ」「大型車両」の文字。こうした標示を、関東一円の高速道路や幹線道路で、古い線を消して描き直してきたのがライン企画工業です。</p>
      <p>仕事をくださるのはNEXCOや自治体、官公庁、警視庁や県警。1968年の創業から、役所から直接受ける元請けとして続いてきました。いま、この仕事を一緒にする人を${order.length > 1 ? '2つの仕事で' : ''}探しています。</p>
    </div>
  </div>
  <div class="mg-job__pair${order.length === 1 ? ' is-one' : ''}">${order.map(card).join('')}</div>
  ${days}
</section>`;
}

function rangeBar(H, a, b) {
  const lo = H.n(a); const hi = H.n(b);
  const MIN = 15; const MAX = 50;
  const pct = (v) => Math.max(0, Math.min(100, ((v - MIN) / (MAX - MIN)) * 100));
  const ok = lo !== null && hi !== null && hi >= lo;
  const style = ok ? `--a:${pct(lo)}%;--b:${pct(hi)}%` : '--a:30%;--b:70%';
  return `<div class="mg-bar${ok ? '' : ' is-empty'}" style="${style}"><i></i>${[20, 30, 40, 50].map((t) => `<span style="--t:${pct(t)}%">${t}万</span>`).join('')}</div>`;
}

function pay(H, pages) {
  const { on, f, order, JOBS: J, pay: P, allow } = H;
  if (!pages.pay) return '';
  const jobsWithPay = order.filter((j) => P[j]);
  const ledger = [];
  if (on('bonus')) ledger.push(['bonus', '賞与', f('bonusTxt')]);
  if (on('raise')) ledger.push(['raise', '昇給', f('raiseTxt')]);
  if (on('overPay')) ledger.push(['overPay', '残業代', '全額支給。固定残業代はありません']);
  if (on('nightPay')) ledger.push(['nightPay', '夜の工事の手当', `1回 ${f('nightYen')}円`]);
  if (allow.length) ledger.push(['alQual', '手当', allow.join('、')]);
  const models = on('annual') ? [['ex1Who', 'ex1Yen'], ['ex2Who', 'ex2Yen']] : [];
  return `<section class="mg-sec mg-pay" id="mg-pay" data-sec="pay">
  ${head(pages.pay, 'FEATURE 02')}
  <div class="mg-pay__top">
    <h2 class="mg-h" data-rv>お金のことを、<br>ぜんぶ書きます。</h2>
    <p class="mg-lede" data-rv="120">求人を見る人がいちばん知りたいのに、いちばん書かれていないのがお金のこと。この号では、月給の幅から手当まで、決まっていることを全部のせました。</p>
  </div>
  ${jobsWithPay.length ? `<div class="mg-pay__ranges">${jobsWithPay.map((j, i) => `<div class="mg-range" data-i="${j === 'sales' ? 'paySales' : 'payCrew'}" data-rv="${i * 120}">
      <p class="mg-range__job">${J[j].name}</p>
      <p class="mg-range__v">${P[j]}</p>
      ${rangeBar(H, j === 'sales' ? 'paySalesMin' : 'payCrewMin', j === 'sales' ? 'paySalesMax' : 'payCrewMax')}
    </div>`).join('')}</div>` : ''}
  ${models.length ? `<div class="mg-model" data-i="annual">${models.map(([w, y], i) => `<figure data-rv="${i * 140}"><figcaption>モデル年収 ${pad(i + 1)}</figcaption><p class="mg-model__who">${f(w, '入社○年目')}</p><p class="mg-model__v">${f(y, '○○○')}<small>万円</small></p></figure>`).join('')}
    <p class="mg-note">実際の社員の方の数字をもとにした例です</p></div>` : ''}
  ${on('take') ? `<p class="mg-take" data-i="take">入社1年目の手取りは、月${f('takeYen')}万円くらい。</p>` : ''}
  ${ledger.length ? `<dl class="mg-ledger">${ledger.map(([i, k, v]) => `<div data-i="${i}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
</section>`;
}

// 1年を7段×53列の暦に見立て、土日から先に塗り、残りは平日に均等に散らす（並びはイメージ）
function calendar(N) {
  const days = Array.from({ length: 365 }, (_, i) => ({ i, end: i % 7 === 0 || i % 7 === 6 }));
  const ends = days.filter((d) => d.end);
  const weekdays = days.filter((d) => !d.end);
  const on = new Set(ends.slice(0, Math.min(N, ends.length)).map((d) => d.i));
  const rest = Math.max(0, N - ends.length);
  for (let k = 0; k < rest; k += 1) on.add(weekdays[Math.floor(((k + 0.5) * weekdays.length) / rest)].i);
  return days.map((d) => on.has(d.i));
}

function rest(H, pages) {
  const { on, f, n, holidayBits, honest } = H;
  if (!pages.rest) return '';
  const N = Math.max(0, Math.min(365, Math.round(n('holidayDays') ?? 0)));
  const dots = calendar(N).map((on) => (on ? '<i class="on"></i>' : '<i></i>')).join('');
  const facts = [];
  facts.push(['', '休み', holidayBits.join('、')]);
  if (on('paidHour')) facts.push(['paidHour', '有給休暇', '1時間ずつ取れます。特別休暇もあります']);
  if (on('care')) facts.push(['care', '育児・介護', '出産育児休暇、介護休暇、慶弔休暇']);
  if (on('hours')) facts.push(['hours', '勤務時間', `${f('hoursTxt')}（実働8時間）`]);
  if (on('overtime')) facts.push(['overtime', '残業', `月平均${f('overtimeH')}時間`]);
  return `<section class="mg-sec mg-rest" id="mg-rest" data-sec="rest">
  ${head(pages.rest, 'FEATURE 03')}
  ${on('holiday') ? `<div class="mg-rest__big" data-i="holiday">
    <p class="mg-rest__num" data-rv>${f('holidayDays')}</p>
    <div class="mg-rest__txt" data-rv="160"><p class="mg-k">DAYS OFF</p><h2 class="mg-h">1年365日のうち、<br>休みは${f('holidayDays')}日。</h2></div>
  </div>
  <div class="mg-dots" aria-hidden="true">${dots}</div>
  <p class="mg-note">色のついた点が休みの日の数です（並び方はイメージ）</p>` : '<h2 class="mg-h">休みと、働き方</h2>'}
  <dl class="mg-facts">${facts.map(([i, k, v]) => `<div${i ? ` data-i="${i}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  ${honest.length ? `<aside class="mg-memo" data-rv>
    <p class="mg-memo__t">編集部メモ<span>入る前に知っておいてほしいこと</span></p>
    ${honest.map((h) => `<div data-i="${h.id}"><b>${h.t}</b><p>${h.d}</p></div>`).join('')}
  </aside>` : ''}
</section>`;
}

function perk(H, pages) {
  const { perks } = H;
  if (!pages.perk) return '';
  return `<section class="mg-sec mg-perk" id="mg-perk" data-sec="perk">
  ${head(pages.perk, 'FEATURE 04')}
  <h2 class="mg-h" data-rv>会社が<br>用意していること</h2>
  <ul class="mg-perk__list">${perks.map((p, i) => `<li data-i="${p.id}" data-rv="${(i % 3) * 90}"><span class="mg-perk__no">${pad(i + 1)}</span><b>${p.t}</b>${p.d ? `<span>${p.d}</span>` : ''}</li>`).join('')}</ul>
</section>`;
}

function people(H, pages) {
  const { voices, team, insta, on, img, P, awards } = H;
  if (!pages.people) return '';
  const [lead, ...rest] = voices;
  return `<section class="mg-sec mg-people" id="mg-people" data-sec="people">
  ${head(pages.people, 'INTERVIEW')}
  ${lead ? `<div class="mg-iv" data-i="voices">
    <h2 class="mg-h" data-rv>先輩3人に<br>聞きました。</h2>
    <blockquote class="mg-iv__lead" data-rv="120"><p>${lead.a}</p><footer><b>${lead.name}</b>${lead.role}　${lead.year}<span>Q. ${lead.q}</span></footer></blockquote>
    <div class="mg-iv__rest">${rest.map((v, i) => `<div data-rv="${i * 120}"><p class="mg-iv__q">Q. ${v.q}</p><p>${v.a}</p><p class="mg-iv__by"><b>${v.name}</b>${v.role}　${v.year}</p></div>`).join('')}</div>
    <p class="mg-note">社員の声は見本の文です。社員アンケートの答えに差し替えます</p>
  </div>` : ''}
  ${team.length ? `<div class="mg-team" data-i="${on('staff') ? 'staff' : 'age'}">${team.map((t) => `<div data-rv><p class="mg-team__v">${t.v}<small>${t.unit}</small></p><p class="mg-team__l">${t.label}</p></div>`).join('')}</div>` : ''}
  <figure class="mg-wide" data-rv>${img(P.team, 'loading="lazy"')}<figcaption>${P.team === 'meeting' ? '第60期 経営計画発表会（2026年10月）' : P.team === 'aerial' ? 'さいたま市中央区上峰の本社と資材置き場' : 'さいたま市中央区上峰の本社'}</figcaption></figure>
  ${insta.length ? `<div class="mg-scrap" data-i="insta"><p class="mg-k">FROM INSTAGRAM</p><ul>${insta.map((x, i) => `<li data-rv="${i * 90}"><figure>${img(x.name, 'loading="lazy"')}<figcaption>${x.cap}</figcaption></figure></li>`).join('')}</ul></div>` : ''}
  ${(on('since') || awards.length) ? `<div class="mg-news">
    ${on('since') ? `<p class="mg-news__since" data-i="since"><span>創業</span><b>1968</b><span>年</span><span class="mg-news__sep"></span><span>路面標示施工技能士（溶融）</span><b>32</b><span>名</span></p>` : ''}
    ${awards.length ? `<ul>${awards.map((a) => `<li data-i="${a.id}"><time>${a.when || '　'}</time><b>${a.t}</b><span>${a.d}</span></li>`).join('')}</ul>` : ''}
  </div>` : ''}
</section>`;
}

function apply(H) {
  const facts = applyFacts(H);
  return `<section class="mg-sec mg-apply" id="mg-apply" data-sec="apply">
  <div class="mg-apply__l">
    <p class="mg-k">FROM THE EDITORS</p>
    <h2 class="mg-h" data-rv>最後まで読んでくれて、<br>ありがとうございます。</h2>
    <p>少しでも気になったら、電話を1本ください。決まった話し方はありません。「求人を見ました」で大丈夫です。</p>
    ${facts.length ? `<ul class="mg-apply__facts">${facts.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
    ${telBlock(H, 'mg-tel')}
  </div>
  <div class="mg-apply__r">${applyForm(H, 'mg-form')}</div>
</section>`;
}

function req(H) {
  const { order, JOBS: J } = H;
  if (!order.length) return '';
  return `<section class="mg-req" data-sec="req">
  <h2>募集要項</h2>
  <div class="mg-req__cols${order.length === 1 ? ' is-one' : ''}">${order.map((j) => `<div><h3>${J[j].name}</h3>${reqTable(j, H, 'mg-table')}</div>`).join('')}</div>
</section>`;
}
