// デザイン2 質問と答えで読む。最初に質問を並べ、1問ずつ答えていく
import { reqTable, applyForm, applyFacts, telBlock } from './view.js';
import { icon } from './icons.js';

export const FONTS = 'https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@600;800&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap';

const pad = (n) => String(n).padStart(2, '0');

export function render(H) {
  const qs = questions(H);
  return `${hero(H, qs)}
<div class="qa-body">
  <nav class="qa-idx" aria-label="質問の一覧"><p>QUESTIONS</p><ol>${qs.map((q, i) => `<li><a href="#qa-${q.id}" data-idx="${q.id}"><span>${pad(i + 1)}</span>${q.short}</a></li>`).join('')}</ol></nav>
  <div class="qa-list">${qs.map((q, i) => block(q, i)).join('')}</div>
</div>
${req(H)}`;
}

let spy;
export function mount(root) {
  spy?.disconnect();
  const links = new Map([...root.querySelectorAll('[data-idx]')].map((a) => [a.dataset.idx, a]));
  spy = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-now'));
      links.get(e.target.dataset.q)?.classList.add('is-now');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  root.querySelectorAll('.qa[data-q]').forEach((el) => spy.observe(el));
}

// 最初の画面の背景。交差点の路面標示を上から見た図面（線の色は配色に合わせて変わる）
function plan() {
  const bars = (x0, y0, n, w, h, gx, gy) => Array.from({ length: n }, (_, i) => `<rect x="${x0 + i * gx}" y="${y0 + i * gy}" width="${w}" height="${h}"/>`).join('');
  const dim = (x1, y1, x2, y2, label, tx, ty) => `<g class="qa-plan__dim"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><text x="${tx}" y="${ty}">${label}</text></g>`;
  return `<svg class="qa-hero__plan" viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <g class="qa-plan__road">
    <path d="M0 520H1080V0M1380 0V520H1600M0 820H1080V900M1380 900V820H1600"/>
  </g>
  <g class="qa-plan__flow">
    <path d="M0 670H900M1470 670H1600M1230 0V420M1230 910V900"/>
    <path d="M0 595H900M0 745H900M1470 595H1600M1470 745H1600"/>
  </g>
  <g class="qa-plan__paint">
    ${bars(950, 528, 7, 96, 22, 0, 42)}
    ${bars(1088, 430, 7, 22, 72, 42, 0)}
    <rect x="918" y="522" width="10" height="148"/>
    <rect x="1232" y="508" width="146" height="10"/>
    <path d="M700 632h70v-14l36 20-36 20v-14h-70z"/>
    <path d="M540 558h60v-12l30 18-30 18v-12h-60z M600 564v-26h12l-18-30-18 30h12v20z"/>
    <path d="M330 632l60-20 60 20-60 20z" class="qa-plan__line"/>
    <path d="M330 557l60-20 60 20-60 20z" class="qa-plan__line"/>
  </g>
  ${dim(240, 520, 240, 595, '3.5m', 252, 565)}
  ${dim(950, 494, 1046, 494, '4.0m', 974, 484)}
  ${dim(918, 852, 1380, 852, '15.0m', 1120, 880)}
  <g class="qa-plan__title"><rect x="1290" y="40" width="270" height="96"/><path d="M1290 76H1560M1390 76V136"/>
    <text x="1302" y="66">路面標示 平面図</text><text x="1302" y="112">S=1:200</text><text x="1402" y="112">交差点 No.12</text></g>
</svg>`;
}

function hero(H, qs) {
  const { img, P } = H;
  const pic = P.cut
    ? `<figure class="qa-hero__cut" data-rv="300">${img(P.cut, 'fetchpriority="high"')}</figure>`
    : `<figure class="qa-hero__ph" data-rv="300">${img(P.hero, 'fetchpriority="high"')}</figure>`;
  return `<section class="qa-hero" data-sec="top">
  ${plan()}
  <div class="qa-hero__txt">
    <p class="qa-hero__k" data-rv>ライン企画工業 採用情報</p>
    <h1 class="tx" data-t="d2.catch" style="--len:${(H.len('d2.catch') + 0.6).toFixed(2)}">${H.TL('d2.catch').map((l, i) => `<span data-rv="${80 + i * 120}">${l}</span>`).join('')}</h1>
    <p class="qa-hero__lead" data-rv="320">${H.T('d2.lead')}</p>
  </div>
  ${pic}
  <ol class="qa-hero__qs">${qs.map((q, i) => `<li data-rv="${420 + i * 50}"><a href="#qa-${q.id}"><span>Q${i + 1}</span>${q.short}</a></li>`).join('')}</ol>
  <div class="qa-hero__lines" aria-hidden="true"></div>
</section>`;
}

function block(q, i) {
  return `<article class="qa qa--${q.id}${q.dark ? ' is-dark' : ''}" id="qa-${q.id}" data-q="${q.id}" data-sec="${q.sec}"${q.i ? ` data-i="${q.i}"` : ''}>
  <header class="qa__q"><span class="qa__no">Q.${pad(i + 1)}</span><h2 data-rv>${q.q}</h2></header>
  <p class="qa__a" data-rv="120"><span class="qa__mark">A.</span><span>${q.a}</span></p>
  <div class="qa__body">${q.body}</div>
</article>`;
}

function questions(H) {
  const { on, f, order, pay, honest, perks, voices, team, insta } = H;
  const list = [];
  if (order.length) {
    list.push({
      id: 'job', sec: 'job', short: 'どんな仕事？', q: H.T('d2.q.job'),
      a: order.length > 1 ? '道路の白線を描く「施工」と、工事を受けて段取りを組む「営業」の2つです。' : `${H.JOBS[order[0]].name}の仕事です。`,
      body: jobBody(H),
    });
  }
  const payJobs = order.filter((j) => pay[j]);
  if (payJobs.length || on('annual') || on('bonus')) {
    list.push({
      id: 'pay', sec: 'pay', short: '給料はいくら？', q: H.T('d2.q.pay'), dark: true,
      a: payJobs.length ? payJobs.map((j) => `${H.JOBS[j].name}は${pay[j]}`).join('。') + 'です。' : '面接で、くわしくお話しします。',
      body: payBody(H),
    });
  }
  if (on('holiday') || on('hours')) {
    list.push({
      id: 'rest', sec: 'rest', short: '休みはある？', q: H.T('d2.q.rest'), i: 'holiday',
      a: on('holiday') ? `あります。1年で${f('holidayDays')}日です。` : '週休2日と祝日、夏と年末年始に休みがあります。',
      body: restBody(H),
    });
  }
  if (on('nightWork')) {
    list.push({
      id: 'night', sec: 'rest', short: '夜の仕事は？', q: H.T('d2.q.night'), dark: true, i: 'nightWork',
      a: `あります。月${f('nightTimes', '○')}回ほどです。`,
      body: nightBody(H),
    });
  }
  if (H.jobOn.crew || H.expSales) {
    list.push({
      id: 'exp', sec: 'job', short: '未経験でも？', q: H.T('d2.q.exp'),
      a: H.jobOn.crew ? 'できます。施工スタッフは、未経験から始めた人が多い仕事です。' : H.expSales,
      body: expBody(H),
    });
  }
  if (perks.length) {
    list.push({
      id: 'perk', sec: 'perk', short: '福利厚生は？', q: H.T('d2.q.perk'), dark: true,
      a: `${perks.length}つあります。`, body: perkBody(H),
    });
  }
  if (voices.length || team.length || insta.length) {
    list.push({
      id: 'people', sec: 'people', short: 'どんな人がいる？', q: H.T('d2.q.people'),
      a: team.length && on('staff') ? `社員は${f('staffN')}名です。${on('age') ? `平均年齢は${f('ageAvg')}歳。` : ''}` : '職人と、段取りを組む営業。いろいろな年齢の人がいます。',
      body: peopleBody(H),
    });
  }
  if (honest.length) {
    list.push({
      id: 'hard', sec: 'rest', short: '大変なことは？', q: H.T('d2.q.hard'), dark: true,
      a: '先に書いておきます。', body: hardBody(H),
    });
  }
  list.push({
    id: 'apply', sec: 'apply', short: '応募のしかた', q: H.T('d2.q.apply'),
    a: on('tel') ? '電話を1本ください。「求人を見ました」で大丈夫です。' : 'フォームから送ってください。3つ書くだけです。',
    body: applyBody(H),
  });
  return list;
}

function jobBody(H) {
  const { order, img, P, JOBS: J, on, quota, expSales, DAYS } = H;
  const tile = (j) => `<div class="qa-job" data-i="${j === 'sales' ? 'jobSales' : 'jobCrew'}" data-rv>
    <figure>${img(P[j], 'loading="lazy"')}${j === 'sales' && on('salesFirst') ? '<span class="qa-sticker" data-i="salesFirst">いちばん<br>来てほしい</span>' : ''}</figure>
    <div class="qa-job__txt">
      <h3>${J[j].name}</h3>
      <p>${J[j].what}</p>
      <ol>${J[j].steps.map(([t], k) => `<li><span>${k + 1}</span>${t}</li>`).join('')}</ol>
      ${j === 'sales' && (quota || expSales) ? `<p class="qa-job__note">${[quota && `<span data-i="quota">${quota}</span>`, expSales && `<span data-i="expSales">${expSales}</span>`].filter(Boolean).join('')}</p>` : ''}
      ${on('transfer') ? '<p class="qa-job__note"><span data-i="transfer">転勤はありません</span></p>' : ''}
    </div>
  </div>`;
  const dayList = (title, rows) => `<div><h4>${title}</h4><ol>${rows.map(([t, a]) => `<li><time>${t}</time>${a}</li>`).join('')}</ol></div>`;
  return `<div class="qa-jobs${order.length === 1 ? ' is-one' : ''}">${order.map(tile).join('')}</div>
  ${on('days') ? `<div class="qa-days" data-i="days"><p class="qa-sub">${H.T('d2.days')}<small>社員の方の実際の1日に差し替えます</small></p><div class="qa-days__in">${H.jobOn.sales ? dayList('営業', DAYS.sales) : ''}${H.jobOn.crew ? dayList('施工（夜の工事の日）', DAYS.night) : ''}</div></div>` : ''}`;
}

function meter(H, j) {
  const a = j === 'sales' ? 'paySalesMin' : 'payCrewMin';
  const b = j === 'sales' ? 'paySalesMax' : 'payCrewMax';
  const lo = H.n(a); const hi = H.n(b);
  const MIN = 15; const MAX = 50;
  const pct = (v) => Math.max(0, Math.min(100, ((v - MIN) / (MAX - MIN)) * 100));
  const ok = lo !== null && hi !== null && hi >= lo;
  return `<div class="qa-meter${ok ? '' : ' is-empty'}" data-i="${j === 'sales' ? 'paySales' : 'payCrew'}" data-rv>
    <p class="qa-meter__job">${H.JOBS[j].name}</p>
    <p class="qa-meter__v"><b>${H.f(a)}</b><small>万</small><i>〜</i><b>${H.f(b)}</b><small>万円</small><span>月給</span></p>
    <div class="qa-meter__track" style="--a:${ok ? pct(lo) : 30}%;--b:${ok ? pct(hi) : 72}%"><i></i>${[15, 20, 25, 30, 35, 40, 45, 50].map((t) => `<span style="--t:${pct(t)}%">${t}</span>`).join('')}</div>
  </div>`;
}

function payBody(H) {
  const { on, f, order, pay, allow } = H;
  const rows = [];
  if (on('bonus')) rows.push(['bonus', '賞与', f('bonusTxt')]);
  if (on('raise')) rows.push(['raise', '昇給', f('raiseTxt')]);
  if (on('overPay')) rows.push(['overPay', '残業代', '全額支給。固定残業代はありません']);
  if (on('nightPay')) rows.push(['nightPay', '夜の工事の手当', `1回 ${f('nightYen')}円`]);
  if (on('take')) rows.push(['take', '手取りの目安', `入社1年目で月${f('takeYen')}万円くらい`]);
  return `${order.filter((j) => pay[j]).map((j) => meter(H, j)).join('')}
  ${on('annual') ? `<div class="qa-receipts" data-i="annual">${[['ex1Who', 'ex1Yen'], ['ex2Who', 'ex2Yen']].map(([w, y], i) => `<div class="qa-receipt" data-rv="${i * 120}"><p class="qa-receipt__h">年収の例</p><p class="qa-receipt__who">${f(w, '入社○年目')}</p><p class="qa-receipt__v">${f(y, '○○○')}<small>万円</small></p></div>`).join('')}<p class="qa-small">実際の社員の方の数字をもとにした例です</p></div>` : ''}
  ${rows.length ? `<table class="qa-ledger"><tbody>${rows.map(([i, k, v]) => `<tr data-i="${i}"><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>` : ''}
  ${allow.length ? `<ul class="qa-chips" data-i="alQual">${allow.map((a) => `<li>${a}</li>`).join('')}</ul>` : ''}`;
}

function restBody(H) {
  const { on, f, n, holidayBits } = H;
  const N = Math.max(0, Math.min(365, n('holidayDays') ?? 0));
  const R = 70; const C = 2 * Math.PI * R;
  const ring = on('holiday') ? `<figure class="qa-ring" data-i="holiday" data-rv>
    <svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="${R}" class="qa-ring__bg"/><circle cx="90" cy="90" r="${R}" class="qa-ring__fg" style="stroke-dasharray:${(C * N) / 365} ${C}"/></svg>
    <figcaption><b>${f('holidayDays')}</b><span>/ 365日</span></figcaption>
  </figure>` : '';
  const facts = [['', '休み', holidayBits.join('、')]];
  if (on('paidHour')) facts.push(['paidHour', '有給', '1時間ずつ取れます。特別休暇もあります']);
  if (on('care')) facts.push(['care', '育児・介護', '出産育児休暇、介護休暇、慶弔休暇']);
  if (on('hours')) facts.push(['hours', '勤務時間', `${f('hoursTxt')}（実働8時間）`]);
  if (on('overtime')) facts.push(['overtime', '残業', `月平均${f('overtimeH')}時間`]);
  return `<div class="qa-rest">${ring}<dl class="qa-facts">${facts.map(([i, k, v]) => `<div${i ? ` data-i="${i}"` : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
  ${on('holiday') ? '<p class="qa-small">従業員30〜99人の会社の年間休日は、平均111.2日です（厚生労働省「令和7年就労条件総合調査」）</p>' : ''}`;
}

function nightBody(H) {
  const { on, f } = H;
  const pos = (h) => `${(h / 24) * 100}%`;
  return `<div class="qa-24" data-rv>
    <div class="qa-24__row"><span class="qa-24__l">ふだんの日</span><div class="qa-24__bar"><i class="day" style="left:${pos(7.5)};width:${pos(9)}"></i></div></div>
    <div class="qa-24__row"><span class="qa-24__l">夜の工事の日</span><div class="qa-24__bar"><i class="night" style="left:${pos(16)};width:${pos(8)}"></i><i class="night" style="left:0;width:${pos(4)}"></i></div></div>
    <div class="qa-24__axis">${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => `<span style="left:${pos(h)}">${h}</span>`).join('')}</div>
  </div>
  <ul class="qa-points">
    <li>交通の少ない夜に、道路を止めて工事をします。16:00に集まり、翌4:00ごろ解散です</li>
    <li>夜の工事の次の日は、休みか遅い出勤です</li>
    ${on('nightPay') ? `<li data-i="nightPay">1回ごとに${f('nightYen')}円の手当がつきます</li>` : ''}
  </ul>`;
}

function expBody(H) {
  const { on, img } = H;
  const steps = [
    ['はじめ', '先輩の班に入る', 'コーンの並べ方や機械の扱いから。わからないことは、その場で聞けます'],
    ['慣れてきたら', '機械をまかされる', '線を引く機械や、塗料を溶かす釜を受け持ちます'],
    ['その先', '資格を取って、班をまとめる', on('bLic') ? '路面標示施工技能士などの資格は、受験料も講習費も会社が出します' : '路面標示施工技能士などの資格に挑戦できます'],
  ];
  return `<div class="qa-exp"><div><p class="qa-small qa-small--top">育ち方の例です。実際の流れに合わせて直します</p><ol class="qa-stairs">${steps.map(([when, t, d], i) => `<li style="--i:${i}" data-rv="${i * 140}"><span class="qa-stairs__w">${when}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol>
  ${on('since') ? `<p class="qa-fact" data-i="since"><b>32</b><span>名</span>路面標示施工技能士（溶融）の資格をもつ社員の数です</p>` : ''}
  </div><figure class="qa-exp__ph" data-rv>${img(H.P.side, 'loading="lazy"')}</figure></div>`;
}

function perkBody(H) {
  return `<ul class="qa-perks">${H.perks.map((p, i) => `<li data-i="${p.id}" data-rv="${(i % 4) * 70}">${icon(p.icon)}<b>${p.t}</b>${p.d ? `<span>${p.d}</span>` : ''}</li>`).join('')}</ul>`;
}

function peopleBody(H) {
  const { team, voices, insta, img, P, awards } = H;
  return `${team.length ? `<div class="qa-team" data-i="${H.on('staff') ? 'staff' : 'age'}">${team.map((t) => `<div data-rv><b>${t.v}</b><small>${t.unit}</small><span>${t.label}</span></div>`).join('')}</div>` : ''}
  ${voices.length ? `<div class="qa-chat" data-i="voices">${voices.map((v, i) => `<div class="qa-chat__msg${i % 2 ? ' is-r' : ''}" data-rv="${i * 120}"><p class="qa-chat__q">${v.q}は？</p><p class="qa-chat__a">${v.a}</p><p class="qa-chat__by">${v.name}<span>${v.role}　${v.year}</span></p></div>`).join('')}<p class="qa-small">社員の声は見本の文です。社員アンケートの答えに差し替えます</p></div>` : ''}
  <figure class="qa-team__ph" data-rv>${img(P.team, 'loading="lazy"')}</figure>
  ${insta.length ? `<ul class="qa-insta" data-i="insta">${insta.map((x) => `<li>${img(x.name, 'loading="lazy"')}<span>${x.cap}</span></li>`).join('')}</ul>` : ''}
  ${awards.length ? `<ul class="qa-awards">${awards.map((a) => `<li data-i="${a.id}"><b>${a.t}</b><span>${a.when ? `${a.when}　` : ''}${a.d}</span></li>`).join('')}</ul>` : ''}`;
}

function hardBody(H) {
  return `<ul class="qa-hard">${H.honest.map((h, i) => `<li data-i="${h.id}" data-rv="${i * 100}"><span class="qa-hard__sign" aria-hidden="true">!</span><div><b>${h.t}</b><p>${h.d}</p></div></li>`).join('')}</ul>`;
}

function applyBody(H) {
  const facts = applyFacts(H);
  return `<div class="qa-apply">
    <div>${telBlock(H, 'qa-tel')}${facts.length ? `<ul class="qa-points">${facts.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}</div>
    ${applyForm(H, 'qa-form')}
  </div>`;
}

function req(H) {
  const { order, JOBS: J } = H;
  if (!order.length) return '';
  return `<section class="qa-req" data-sec="req">
  <h2>募集要項</h2>
  ${order.map((j, i) => `<details class="qa-req__d"${i === 0 ? ' open' : ''}><summary>${J[j].name}</summary>${reqTable(j, H, 'qa-table')}</details>`).join('')}
</section>`;
}
