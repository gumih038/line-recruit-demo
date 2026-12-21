// デザイン3 2つの仕事を見比べる。営業と施工を左右の車線に並べ、途中で合流して共通の話に入る
import { reqTable, applyForm, applyFacts, telBlock } from './view.js';
import { icon } from './icons.js';

export const FONTS = 'https://fonts.googleapis.com/css2?family=BIZ+UDPGothic:wght@400;700&family=Overpass:wght@600;800;900&display=swap';

let lane = null; // 見比べる / 営業だけ / 施工だけ。書き換えても保つ

export function render(H) {
  const { order } = H;
  const two = order.length > 1;
  if (!two) lane = null;
  const km = counter();
  return `<div class="ln" data-lane="${two ? (lane || 'both') : order[0] || 'both'}">
  ${hero(H)}
  ${two ? switcher(H) : ''}
  <div id="ln-compare">
    ${row(H, km, 'job', 'どんな仕事？', jobCol)}
    ${H.on('days') ? row(H, km, 'job', '1日の流れ', dayCol, 'days', '例として載せています。社員の方の実際の1日に差し替えます') : ''}
    ${H.pay.sales || H.pay.crew || H.on('annual') ? row(H, km, 'pay', '給料', payCol) : ''}
    ${row(H, km, 'job', '向いている人', fitCol)}
  </div>
  ${merge(H)}
  ${rest(H, km)}
  ${perk(H, km)}
  ${hard(H, km)}
  ${people(H, km)}
  ${apply(H, km)}
  ${req(H)}
</div>`;
}

export function mount(root) {
  const box = root.querySelector('.ln');
  if (!box) return;
  const btns = [...root.querySelectorAll('[data-lane-btn]')];
  if (!btns.length) return;
  const set = (v) => {
    lane = v;
    box.dataset.lane = v;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.laneBtn === v)));
  };
  if (!lane && matchMedia('(max-width: 760px)').matches) set(btns[1].dataset.laneBtn);
  else set(box.dataset.lane);
  btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.laneBtn)));
  root.querySelectorAll('[data-pick]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    set(a.dataset.pick);
    root.querySelector('#ln-compare')?.scrollIntoView({ behavior: 'smooth' });
  }));
}

function counter() {
  let k = 0;
  return () => String(++k).padStart(2, '0');
}

function hero(H) {
  const { order, img, P, JOBS: J, on } = H;
  const lanes = order.map((j, i) => `<div class="ln-hero__lane ln-hero__lane--${j}" data-i="${j === 'sales' ? 'jobSales' : 'jobCrew'}">
      <figure data-rv="${200 + i * 160}">${img(P[j], i === 0 ? 'fetchpriority="high"' : 'loading="lazy"')}</figure>
      <div class="ln-hero__cap" data-rv="${420 + i * 160}">
        <p class="ln-tag">LANE ${i + 1}${j === 'sales' && on('salesFirst') ? '<b data-i="salesFirst">いちばん来てほしい</b>' : ''}</p>
        <h2>${J[j].name}</h2>
        <p>${j === 'sales' ? '工事を受けて、段取りを組む' : '道路に、線と文字を描く'}</p>
        ${order.length > 1 ? `<a href="#ln-compare" data-pick="${j}">この仕事だけ見る</a>` : ''}
      </div>
    </div>`).join('');
  return `<section class="ln-hero${order.length < 2 ? ' is-one' : ''}" data-sec="top">
  <div class="ln-hero__top">
    <p class="ln-hero__k" data-rv>RECRUIT</p>
    <h1 data-rv="80">${order.length > 1 ? '2つの仕事で、<br>仲間を探しています。' : '一緒に働く仲間を、<br>探しています。'}</h1>
    <p class="ln-hero__lead" data-rv="200">${order.length > 1 ? '同じ道路の工事でも、営業と施工では1日の過ごし方も給料の出方も違います。左右に並べたので、見比べてから選んでください。' : '仕事の中身、1日の流れ、給料を、順に見てください。'}</p>
  </div>
  <div class="ln-hero__lanes">${lanes}${order.length > 1 ? '<span class="ln-hero__sign" aria-hidden="true">どっちに<br>進む？</span>' : ''}</div>
</section>`;
}

function switcher(H) {
  return `<div class="ln-switch">
  <p>表示</p>
  <div role="group" aria-label="見る仕事">
    <button type="button" data-lane-btn="both" aria-pressed="true">見比べる</button>
    ${H.order.map((j) => `<button type="button" data-lane-btn="${j}" aria-pressed="false" class="is-${j}">${H.JOBS[j].name}</button>`).join('')}
  </div>
</div>`;
}

function row(H, km, sec, title, colFn, i = '', note = '') {
  const cols = H.order.map((j) => `<div class="ln-col ln-col--${j}" data-rv="${j === H.order[0] ? 0 : 140}">${colFn(H, j)}</div>`).join('');
  return `<section class="ln-row" data-sec="${sec}"${i ? ` data-i="${i}"` : ''}>
  <header class="ln-row__h"><span class="ln-km"><small>KM</small>${km()}</span><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}</header>
  <div class="ln-cols${H.order.length < 2 ? ' is-one' : ''}">${cols}</div>
</section>`;
}

function laneHead(H, j) {
  return `<p class="ln-col__name">${H.JOBS[j].name}</p>`;
}

function jobCol(H, j) {
  const { JOBS: J, on, quota, expSales } = H;
  const chips = [];
  if (j === 'sales' && quota) chips.push(['quota', quota]);
  if (j === 'sales' && expSales) chips.push(['expSales', expSales]);
  if (j === 'crew') chips.push(['', '未経験から始めた人が多い仕事です']);
  if (on('transfer')) chips.push(['transfer', '転勤はありません']);
  return `${laneHead(H, j)}
  <p class="ln-what">${J[j].what}</p>
  <ol class="ln-steps">${J[j].steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
  ${chips.length ? `<ul class="ln-chips">${chips.map(([i, t]) => `<li${i ? ` data-i="${i}"` : ''}>${t}</li>`).join('')}</ul>` : ''}`;
}

function dayCol(H, j) {
  const rows = j === 'sales' ? H.DAYS.sales : H.DAYS.night;
  return `${laneHead(H, j)}<p class="ln-day__t">${j === 'sales' ? 'ふだんの1日' : '夜の工事の日'}</p>
  <ol class="ln-day">${rows.map(([t, a, d]) => `<li><time>${t}</time><div><b>${a}</b><span>${d}</span></div></li>`).join('')}</ol>`;
}

function payCol(H, j) {
  const { f, pay, on } = H;
  const ex = j === 'sales' ? ['ex1Who', 'ex1Yen'] : ['ex2Who', 'ex2Yen'];
  const range = j === 'sales' ? ['paySalesMin', 'paySalesMax'] : ['payCrewMin', 'payCrewMax'];
  return `${laneHead(H, j)}
  ${pay[j] ? `<div class="ln-pay" data-i="${j === 'sales' ? 'paySales' : 'payCrew'}"><p class="ln-pay__l">月給</p><p class="ln-pay__v"><b>${f(range[0])}</b><small>万</small><i>〜</i><b>${f(range[1])}</b><small>万円</small></p></div>` : '<p class="ln-pay__none">月給は面接でお話しします</p>'}
  ${on('annual') ? `<div class="ln-ex" data-i="annual"><p class="ln-ex__l">年収の例</p><p class="ln-ex__who">${f(ex[0], '入社○年目')}</p><p class="ln-ex__v">${f(ex[1], '○○○')}<small>万円</small></p></div>` : ''}
  ${j === 'crew' && on('nightPay') ? `<p class="ln-pay__add" data-i="nightPay">夜の工事の手当 1回 ${f('nightYen')}円</p>` : ''}`;
}

function fitCol(H, j) {
  return `${laneHead(H, j)}<ul class="ln-fit">${H.JOBS[j].fit.map((t) => `<li>${t}</li>`).join('')}</ul>`;
}

function merge(H) {
  const { order, on, f, allow } = H;
  const common = [];
  if (on('bonus')) common.push(['bonus', '賞与', f('bonusTxt')]);
  if (on('raise')) common.push(['raise', '昇給', f('raiseTxt')]);
  if (on('overPay')) common.push(['overPay', '残業代', '全額支給。固定残業代はありません']);
  if (on('take')) common.push(['take', '手取りの目安', `入社1年目で月${f('takeYen')}万円くらい`]);
  if (allow.length) common.push(['alQual', '手当', allow.join('、')]);
  return `<section class="ln-merge" data-sec="pay">
  ${order.length > 1 ? `<svg class="ln-merge__svg" viewBox="0 0 400 160" preserveAspectRatio="none" aria-hidden="true"><path d="M100 0 C100 70 200 80 200 160" /><path d="M300 0 C300 70 200 80 200 160" /></svg>` : ''}
  <div class="ln-merge__in">
    <p class="ln-k">MERGE</p>
    <h2 data-rv>ここから先は、<br>どちらの仕事も同じです。</h2>
    ${common.length ? `<dl class="ln-common">${common.map(([i, k, v]) => `<div data-i="${i}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
  </div>
</section>`;
}

function rest(H, km) {
  const { on, f, holidayBits } = H;
  if (!on('holiday') && !on('hours') && !on('overtime')) return '';
  const big = [];
  if (on('holiday')) big.push(['holiday', '年間休日', f('holidayDays'), '日']);
  if (on('overtime')) big.push(['overtime', '残業（月平均）', f('overtimeH'), '時間']);
  if (on('nightWork')) big.push(['nightWork', '夜の工事（1か月に）', f('nightTimes', '○'), '回ほど']);
  const facts = [['', '休み', holidayBits.join('、')]];
  if (on('hours')) facts.push(['hours', '勤務時間', `${f('hoursTxt')}（実働8時間）`]);
  if (on('paidHour')) facts.push(['paidHour', '有給', '1時間ずつ取れます。特別休暇もあります']);
  if (on('care')) facts.push(['care', '育児・介護', '出産育児休暇、介護休暇、慶弔休暇']);
  return `<section class="ln-sec ln-rest" data-sec="rest">
  <header class="ln-row__h"><span class="ln-km"><small>KM</small>${km()}</span><h2>休みと働き方</h2></header>
  <div class="ln-big">${big.map(([i, l, v, u], n) => `<div data-i="${i}" data-rv="${n * 110}"><p>${l}</p><b>${v}</b><small>${u}</small></div>`).join('')}</div>
  <dl class="ln-facts">${facts.map(([i, k, v]) => `<div${i ? ` data-i="${i}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  ${on('holiday') ? '<p class="ln-note">従業員30〜99人の会社の年間休日は、平均111.2日です（厚生労働省「令和7年就労条件総合調査」）</p>' : ''}
</section>`;
}

function perk(H, km) {
  const { perks } = H;
  if (!perks.length) return '';
  return `<section class="ln-sec ln-perk" data-sec="perk">
  <header class="ln-row__h"><span class="ln-km"><small>KM</small>${km()}</span><h2>福利厚生</h2></header>
  <ul class="ln-signs">${perks.map((p, i) => `<li data-i="${p.id}" data-rv="${(i % 5) * 60}"><span class="ln-signs__plate">${icon(p.icon)}</span><b>${p.t}</b>${p.d ? `<span>${p.d}</span>` : ''}</li>`).join('')}</ul>
</section>`;
}

function hard(H, km) {
  const { honest } = H;
  if (!honest.length) return '';
  return `<section class="ln-sec ln-hard" data-sec="rest">
  <header class="ln-row__h"><span class="ln-km"><small>KM</small>${km()}</span><h2>入る前に、知っておいてほしいこと</h2></header>
  <ul>${honest.map((h, i) => `<li data-i="${h.id}" data-rv="${i * 100}"><span class="ln-diamond" aria-hidden="true"><i></i></span><div><b>${h.t}</b><p>${h.d}</p></div></li>`).join('')}</ul>
</section>`;
}

function people(H, km) {
  const { team, voices, insta, img, P, awards, on } = H;
  if (!team.length && !voices.length && !insta.length && !awards.length && !on('since')) return '';
  return `<section class="ln-sec ln-people" data-sec="people">
  <header class="ln-row__h"><span class="ln-km"><small>KM</small>${km()}</span><h2>はたらく人と、会社のこと</h2></header>
  <div class="ln-people__top">
    <figure class="ln-people__ph" data-rv>${img(P.team, 'loading="lazy"')}</figure>
    <div>
      ${team.length ? `<div class="ln-team" data-i="${on('staff') ? 'staff' : 'age'}">${team.map((t) => `<div><b>${t.v}</b><small>${t.unit}</small><span>${t.label}</span></div>`).join('')}</div>` : ''}
      ${on('since') ? `<p class="ln-since" data-i="since">1968年創業。路面標示施工技能士（溶融）の資格をもつ社員が32名います。</p>` : ''}
    </div>
  </div>
  ${voices.length ? `<div class="ln-voices" data-i="voices">${voices.map((v, i) => `<figure class="ln-voice ln-voice--${v.role.startsWith('営業') ? 'sales' : 'crew'}" data-rv="${i * 120}"><p class="ln-voice__q">${v.q}</p><blockquote>${v.a}</blockquote><figcaption><b>${v.name}</b>${v.role}　${v.year}</figcaption></figure>`).join('')}</div><p class="ln-note">社員の声は見本の文です。社員アンケートの答えに差し替えます</p>` : ''}
  ${insta.length ? `<ul class="ln-insta" data-i="insta">${insta.map((x) => `<li><figure>${img(x.name, 'loading="lazy"')}<figcaption>${x.cap}</figcaption></figure></li>`).join('')}</ul>` : ''}
  ${awards.length ? `<ol class="ln-awards">${awards.map((a) => `<li data-i="${a.id}"><time>${a.when || '―'}</time><div><b>${a.t}</b><span>${a.d}</span></div></li>`).join('')}</ol>` : ''}
</section>`;
}

function apply(H, km) {
  const facts = applyFacts(H);
  return `<section class="ln-apply" data-sec="apply">
  <div class="ln-apply__l">
    <p class="ln-k">ENTRY</p>
    <h2 data-rv>まずは、話を<br>聞きに来ませんか。</h2>
    ${facts.length ? `<ul>${facts.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}
    ${telBlock(H, 'ln-tel')}
  </div>
  ${applyForm(H, 'ln-form')}
</section>`;
}

function req(H) {
  const { order, JOBS: J } = H;
  if (!order.length) return '';
  return `<section class="ln-req" data-sec="req">
  <h2>募集要項</h2>
  <div class="ln-cols ln-cols--req${order.length < 2 ? ' is-one' : ''}">${order.map((j) => `<div class="ln-col ln-col--${j}"><p class="ln-col__name">${J[j].name}</p>${reqTable(j, H, 'ln-table')}</div>`).join('')}</div>
</section>`;
}
