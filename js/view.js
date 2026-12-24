// 見本のページ本体。選ぶ画面の右側（iframe）でも、単独でも開ける
import { COMPANY, JOBS, PHOTOS, ALT, DAYS, VOICES, INSTA } from './schema.js';
import { load, loadSaved, clean, esc, shareHash, KEY } from './state.js';
import { textOf, TEXTS } from './texts.js';

const root = document.getElementById('root');
const inFrame = window.self !== window.top;
document.documentElement.classList.toggle('in-frame', inFrame);

let S = load();
let current = null; // { id, mod }
let rendered = false;

// ---------- デザインが共通で使う道具 ----------
function helpers(s) {
  const on = (id) => !!s.on[id];
  const raw = (k) => String(s.v[k] || '').trim();
  const f = (k, ph = '○○') => (raw(k)
    ? `<span class="vk" data-k="${k}">${esc(raw(k))}</span>`
    : `<mark class="vb" data-k="${k}">${ph}</mark>`);
  // 見出しと文章。書いた文がなければサンプル。押すと選ぶ画面で書き換えられるよう data-t を付ける
  const tokens = (html) => html.replace(/\{年間休日\}/g, f('holidayDays')).replace(/\{夜の回数\}/g, f('nightTimes', '○'));
  const TL = (key, def = 0) => textOf(s, key, def).split('\n').map((l) => tokens(esc(l)));
  // いちばん長い行の文字数（半角は半分ほど）。いちばん大きい見出しは、これが1行に収まる大きさまで縮める
  const len = (key, def = 0) => Math.max(1, ...textOf(s, key, def).split('\n').map((l) => [...l].reduce((n, c) => n + (c.charCodeAt(0) > 0xff ? 1 : 0.56), 0)));
  const T = (key, def = 0) => (TEXTS[key]?.group === 'main'
    ? `<span class="tx tx--fit" data-t="${key}" style="--len:${len(key, def).toFixed(2)}">${TL(key, def).join('<br>')}</span>`
    : `<span class="tx" data-t="${key}">${TL(key, def).join('<br>')}</span>`);
  const jobsT = Object.fromEntries(Object.entries(JOBS).map(([j, J]) => [j, {
    ...J,
    what: T(`job.${j}.what`),
    steps: J.steps.map((_, i) => [T(`job.${j}.s${i + 1}`), T(`job.${j}.s${i + 1}d`)]),
    fit: J.fit.map((_, i) => T(`job.${j}.fit${i + 1}`)),
  }]));
  const daysT = Object.fromEntries(Object.entries(DAYS).map(([k, rows]) => [k, rows.map((_, i) => [T(`day.${k}.${i + 1}t`), T(`day.${k}.${i + 1}`), T(`day.${k}.${i + 1}d`)])]));
  const P = PHOTOS[s.pick.faces] || PHOTOS.show;
  const img = (name, attrs = '') => (name
    ? `<img src="img/${name}.webp" alt="${esc(ALT[name] || '')}" decoding="async" ${attrs}>`
    : '');
  const jobOn = { sales: on('jobSales'), crew: on('jobCrew') };
  const order = (on('salesFirst') ? ['sales', 'crew'] : ['crew', 'sales']).filter((j) => jobOn[j]);
  const range = (a, b) => `月給 ${f(a)}万〜${f(b)}万円`;
  const pay = { sales: on('paySales') ? range('paySalesMin', 'paySalesMax') : '', crew: on('payCrew') ? range('payCrewMin', 'payCrewMax') : '' };

  const quota = {
    none: '個人のノルマはありません',
    team: '個人のノルマはなく、会社全体の目標だけです',
    yes: '個人の目標があります',
    hide: '',
    '': '<mark class="vb" data-k="quota">ノルマの有無</mark>',
  }[s.pick.quota] ?? '';
  const expSales = { any: '業界の経験は問いません', exp: '路面標示や建設の営業経験がある方', hide: '' }[s.pick.expSales] ?? '';

  const allow = [['alQual', '資格手当'], ['alSkill', '技能手当'], ['alPost', '役職手当'], ['alCommute', '通勤手当'], ['alMove', '現場への移動費']]
    .filter(([id]) => on(id)).map(([, l]) => l);
  if (raw('alOther')) allow.push(`<span class="vk" data-k="alOther">${esc(raw('alOther'))}</span>`);

  const perkDefs = [
    ['bIns', '社会保険完備', '雇用・労災・健康・厚生年金', 'shield'],
    ['bLic', '資格の費用は全額会社負担', '受験料も講習費も。路面標示施工技能士、施工管理技士など', 'cert'],
    ['bRetire', '退職金制度', '長く働く人のために', 'coin'],
    ['bGear', '作業服・保護具を支給', '夏の暑さ対策の装備も', 'helmet'],
    ['bHealth', '年1回の健康診断', '', 'heart'],
    ['bTrain', '新人研修・技術研修', '先輩の班に入って覚えます', 'book'],
    ['bCar', '車で通勤できる', '駐車場があります', 'car'],
    ['bSalesCar', '営業は社用車で移動', '', 'car'],
    ['bTrip', '社員旅行・レクリエーション', '釣り大会、年度末の打ち上げなど', 'flag'],
  ];
  const perks = perkDefs.filter(([id]) => on(id)).map(([id, t, d, icon]) => ({ id, t, d, icon }));
  for (const k of ['perkX1', 'perkX2']) if (raw(k)) perks.push({ id: k, t: `<span class="vk" data-k="${k}">${esc(raw(k))}</span>`, d: '', icon: 'plus' });

  const awardDefs = [
    ['aSubsidy', '2026.12', '埼玉県の新技術・新製品開発支援補助金に採択', '路面標示のAIアシストユニットを開発しています'],
    ['aUniv', '2026', '東京工芸大学 芸術学部とデザイン研究', '看板や公共の場所にデザインを持ち込む取り組み'],
    ['aTayou', '2025.12', '埼玉県「多様な働き方実践企業」に認定', '時間単位の有給、特別休暇、仕事と育児・介護の両立'],
    ['aAlly', '2025.11', '埼玉県「アライチャレンジ企業」に登録', '性の多様性を尊重する会社として県に登録'],
    ['aSdgs', '2025.10', '埼玉県SDGsパートナーに登録', '資格を取る社員を増やす目標を掲げています'],
    ['aMaster', '', '社員が「建設マスター」に', '優れた技能者として国土交通大臣から表彰'],
  ];
  const awards = awardDefs.filter(([id]) => on(id)).map(([id, when, t, d]) => ({ id, when, t, d }));

  const holidayBits = [];
  if (on('offDays')) holidayBits.push(f('offDaysTxt', '休みの曜日'));
  if (on('longOff')) holidayBits.push(`夏休み ${f('summerDays', '○')}日、年末年始 ${f('winterDays', '○')}日`);
  else holidayBits.push('夏期休暇、年末年始休暇');

  const n = (k) => { const x = parseFloat(raw(k).replace(/[^\d.]/g, '')); return Number.isFinite(x) ? x : null; };

  const honest = [];
  if (on('nightWork')) honest.push({ id: 'nightWork', t: T('hard.night'), d: `${T('hard.nightD')}${on('nightPay') ? `1回ごとに${f('nightYen')}円の手当がつきます。` : ''}` });
  if (on('season')) honest.push({ id: 'season', t: T('hard.season'), d: T('hard.seasonD') });
  if (on('busy')) honest.push({ id: 'busy', t: T('hard.busy'), d: T('hard.busyD') });

  const insta = on('insta') ? INSTA.filter(([, , faces]) => s.pick.faces === 'show' || !faces).map(([name, cap]) => ({ name, cap })) : [];
  const voices = on('voices') ? VOICES.map((v, i) => {
    const k = `voice.${i + 1}`;
    return { sales: v.role.startsWith('営業'), q: T(`${k}.q`), a: T(`${k}.a`), name: T(`${k}.name`), role: T(`${k}.role`), year: T(`${k}.year`) };
  }) : [];
  const team = [];
  if (on('staff')) team.push({ k: 'staffN', label: '社員', v: f('staffN'), unit: '名' });
  if (on('age')) {
    team.push({ k: 'ageAvg', label: '平均年齢', v: f('ageAvg'), unit: '歳' });
    team.push({ k: 'age20', label: '20代', v: f('age20', '○'), unit: '名' });
    team.push({ k: 'age30', label: '30代', v: f('age30', '○'), unit: '名' });
  }

  return { s, on, raw, f, n, P, img, alt: (name) => ALT[name] || '', order, jobOn, pay, quota, expSales, allow, perks, awards, holidayBits, honest, insta, voices, team, DAYS: daysT, JOBS: jobsT, COMPANY, esc, T, TL, len };
}

// 募集要項。中身は3案で同じで、見た目だけ各デザインのCSSで変える
export function reqRows(job, H) {
  const { on, f, pay, expSales, perks, holidayBits } = H;
  const rows = [];
  rows.push(['仕事', job === 'sales'
    ? '営業・施工管理（国や市、県警、元請けからの工事の受注、見積もり、段取り、現場の確認）'
    : '路面標示の施工（白線や文字を描く、古い線を消す）']);
  rows.push(['雇用', '正社員']);
  if (pay[job]) rows.push(['給与', `${pay[job]}${job === 'sales' ? '（経験や資格を考えて決めます）' : '（基本給に技能手当を含む）'}`, job === 'sales' ? 'paySales' : 'payCrew']);
  const money = [];
  if (on('bonus')) money.push(`賞与 ${f('bonusTxt')}`);
  if (on('raise')) money.push(`昇給 ${f('raiseTxt')}`);
  if (money.length) rows.push(['賞与・昇給', money.join('、')]);
  if (H.allow.length) rows.push(['手当', H.allow.join('、') + (on('nightPay') && job === 'crew' ? `、夜の工事の手当（1回 ${f('nightYen')}円）` : '')]);
  rows.push(['勤務地', `本社（${COMPANY.address}）${job === 'crew' ? 'から各現場へ' : ''}${on('transfer') ? '。転勤はありません' : ''}`]);
  if (on('hours')) rows.push(['勤務時間', `${f('hoursTxt')}（実働8時間）${job === 'crew' && on('nightWork') ? `。夜の工事の日は16:00〜翌4:00（月${f('nightTimes', '○')}回ほど）` : ''}`]);
  if (on('overtime')) rows.push(['残業', `月平均${f('overtimeH')}時間${on('overPay') ? '。残業代は全額支給' : ''}`]);
  if (on('holiday')) rows.push(['休日', `年間休日${f('holidayDays')}日。${holidayBits.join('、')}`]);
  rows.push(['応募資格', job === 'sales'
    ? `普通自動車免許${expSales ? `。${expSales}` : ''}`
    : '18〜59歳。未経験の方も歓迎、普通自動車免許']);
  if (perks.length) rows.push(['待遇', perks.map((p) => p.t).join('、')]);
  return rows;
}

export function reqTable(job, H, cls = 'req') {
  return `<table class="${cls}"><tbody>${reqRows(job, H).map(([k, v, i]) => `<tr${i ? ` data-i="${i}"` : ''}><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
}

// 応募フォーム（見本なので送らない）
export function applyForm(H, cls = 'af') {
  const { on, order, JOBS: J } = H;
  if (!on('form')) return '';
  return `<form class="${cls}" data-demo-form data-i="form" novalidate>
  <label><span>お名前</span><input name="n" autocomplete="off" placeholder="山田 太郎"></label>
  <label><span>電話番号</span><input name="t" inputmode="tel" autocomplete="off" placeholder="090-0000-0000"></label>
  <fieldset><legend>気になる仕事</legend>
    ${order.map((j, i) => `<label class="${cls}__r"><input type="radio" name="j" ${i === 0 ? 'checked' : ''}><span>${J[j].name}</span></label>`).join('')}
    <label class="${cls}__r"><input type="radio" name="j"><span>まだ決めていない</span></label>
  </fieldset>
  ${on('visit') ? `<label class="${cls}__c"><input type="checkbox" name="v"><span>まずは話を聞くだけ、見学だけ</span></label>` : ''}
  <button type="submit">この内容で送る</button>
  <p class="${cls}__msg" role="status" hidden>見本なので、送信はされません。</p>
</form>`;
}

export function applyFacts(H) {
  const { on, f } = H;
  const out = [];
  if (on('reply')) out.push(`${f('replyDays', '○')}営業日以内に担当者からお電話します`);
  if (on('visit')) out.push('話を聞くだけ、見学だけでも大丈夫です');
  if (on('resume')) out.push('履歴書は面接の当日で大丈夫です');
  if (on('saturday')) out.push('土曜の面接もできます');
  if (on('line')) out.push('LINEでも受け付けています');
  return out;
}

export function telBlock(H, cls = 'tel') {
  const { on, f } = H;
  if (!on('tel')) return '';
  return `<a class="${cls}" href="tel:${COMPANY.tel.replace(/-/g, '')}" data-i="tel"><span class="${cls}__no">${COMPANY.tel}</span><span class="${cls}__hr">受付 ${f('telHours', '○○〜○○')}</span></a>`;
}

// 今のHP（line-planning.com）と同じヘッダーとフッター。採用情報以外は、写し（site/）のページへ
const LOGO = 'site/wp-content/uploads/2025/09/%E3%83%A9%E3%82%A4%E3%83%B3%E4%BC%81%E7%94%BB%E5%B7%A5%E6%A5%AD%E6%A0%AA%E5%BC%8F%E4%BC%9A%E7%A4%BE-1884-x-430-px';
const NAV = [
  ['ホーム', 'site/'], ['会社案内', 'site/company/'], ['事業内容', 'site/business-content/'], ['施工実績', 'site/topics/'],
  ['採用情報', '#top', ['中途採用', '新卒採用']], ['ギャラリー', 'site/gallery/'],
];
const FOOT_NAV = [['ホーム', 'site/'], ['事業内容', 'site/business-content/'], ['施工実績', 'site/topics/'], ['ギャラリー', 'site/gallery/'], ['会社案内', 'site/company/'], ['採用情報', '#top'], ['プライバシーポリシー', 'site/privacypolicy/']];

const logoImg = (attrs = '') => `<img src="${LOGO}.png" srcset="${LOGO}-300x68.png 300w, ${LOGO}-768x175.png 768w, ${LOGO}-1024x234.png 1024w, ${LOGO}-1536x351.png 1536w, ${LOGO}.png 1884w" sizes="(max-width: 959px) 50vw, 800px" width="1884" height="430" alt="${COMPANY.name}" ${attrs}>`;
const gnav = () => `<ul class="lp-gnav">${NAV.map(([t, href, sub]) => `<li${href === '#top' ? ' class="is-current"' : ''}><a href="${href}"${href === '#top' ? ' aria-current="page"' : ''}><span>${t}</span></a>${sub ? `<ul class="lp-sub">${sub.map((x) => `<li><a href="#top"><span>${x}</span></a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`;

function siteHeader() {
  return `<div class="lp-obs" aria-hidden="true"></div>
<header class="lp-hd">
  <div class="lp-hd__in">
    <a class="lp-hd__logo" href="site/" title="${COMPANY.name}">${logoImg('fetchpriority="high"')}</a>
    <nav class="lp-hd__nav" aria-label="サイト">${gnav()}</nav>
    <button type="button" class="lp-hd__icon" data-lp="search" aria-label="検索ボタン">&#xe92e;</button>
    <button type="button" class="lp-hd__icon" data-lp="menu" aria-label="メニューボタン" aria-controls="lp-sp" aria-expanded="false">&#xe91b;</button>
  </div>
</header>
<div class="lp-fx" inert><div class="lp-hd__in"><a class="lp-hd__logo" href="site/">${logoImg('loading="lazy"')}</a><nav class="lp-hd__nav">${gnav()}</nav></div></div>
<div class="lp-sp" id="lp-sp" role="dialog" aria-label="メニュー">
  <div class="lp-sp__ov" data-lp="close"></div>
  <div class="lp-sp__in">
    <button type="button" class="lp-sp__close" data-lp="close" aria-label="閉じる">&#xe920;</button>
    <p class="lp-sp__ttl">MENU</p>
    <ul>${NAV.map(([t, href, sub]) => `<li><a href="${href}">${t}</a></li>${(sub || []).map((x) => `<li class="is-child"><a href="#top">${x}</a></li>`).join('')}`).join('')}</ul>
  </div>
</div>`;
}

function siteFooter() {
  return `<div class="lp-ftblock">
  <div class="lp-ftblock__in">
    <div class="lp-ftblock__l"><img src="site/wp-content/uploads/2025/06/LOGO.png" width="942" height="234" alt="${COMPANY.name}" loading="lazy"><p>〒338-0014 ${COMPANY.address}<br>TEL：${COMPANY.tel}(代) 　FAX：048-853-0439</p></div>
    <div class="lp-ftblock__r"><img src="site/wp-content/uploads/2025/06/JCASM-1024x239.jpg" width="1024" height="239" alt="JCASM" loading="lazy"><p>一般社団法人<br>全国道路標識・標示業協会 会員</p></div>
  </div>
</div>
<footer class="lp-ft">
  <ul class="lp-ft__nav">${FOOT_NAV.map(([t, href]) => `<li><a href="${href}">${t}</a></li>`).join('')}</ul>
  <p class="lp-ft__copy"><span lang="en">&copy;</span> Copyright(C)2025 ${COMPANY.name} All Rights Reserved.</p>
</footer>
<a class="lp-pagetop" href="#top" aria-label="ページの先頭へ">&#xe912;</a>`;
}

// ヘッダーの動き。パソコンは少し下がると上に細いヘッダーが出る。スマホはメニューが右から出る
let hdObs;
function mountSite() {
  hdObs?.disconnect();
  const obs = root.querySelector('.lp-obs');
  if (obs) {
    hdObs = new IntersectionObserver(([e]) => document.documentElement.toggleAttribute('data-scrolled', !e.isIntersecting));
    hdObs.observe(obs);
  }
}
const spMenu = (open) => {
  root.querySelector('.lp-sp')?.classList.toggle('is-open', open);
  root.querySelector('[data-lp="menu"]')?.setAttribute('aria-expanded', String(open));
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-lp]');
  if (b?.dataset.lp === 'menu') spMenu(true);
  if (b?.dataset.lp === 'close') spMenu(false);
  if (b?.dataset.lp === 'search') {
    const t = document.createElement('div');
    t.className = 'lp-note';
    t.setAttribute('role', 'status');
    t.textContent = '見本では検索は使えません';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2200);
  }
  if (e.target.closest('.lp-sp a')) spMenu(false);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') spMenu(false); });

// ---------- 描く ----------
function loadCss(link, href) {
  if (link.getAttribute('href') === href) return Promise.resolve();
  return new Promise((res) => {
    const t = setTimeout(res, 1500);
    link.addEventListener('load', () => { clearTimeout(t); res(); }, { once: true });
    link.href = href;
  });
}

let seq = 0;
async function render() {
  const my = ++seq;
  const id = S.design;
  const mod = await import(`./d${id}.js`);
  if (my !== seq) return;
  if (current?.id !== id) {
    document.getElementById('dfont').href = mod.FONTS;
    await loadCss(document.getElementById('dcss'), `css/d${id}.css`);
    if (my !== seq) return;
    document.documentElement.dataset.design = id;
    current = { id, mod };
    rendered = false;
  }
  const H = helpers(S);
  const y = window.scrollY;
  const again = rendered;
  if (again) document.documentElement.classList.add('no-tr');
  root.innerHTML = siteHeader() + `<main id="top" class="d${id}" data-pal="${S.pal?.[id] || 'a'}">${mod.render(H)}</main>` + siteFooter();
  if (again) window.scrollTo(0, y);
  mod.mount?.(root, H);
  mountSite();
  reveal(again);
  if (again) requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.remove('no-tr')));
  rendered = true;
}

let io;
function reveal(instant) {
  io?.disconnect();
  const els = [...root.querySelectorAll('[data-rv]')];
  if (document.documentElement.classList.contains('still')) { els.forEach((el) => el.classList.add('in')); return; }
  if (instant) {
    const h = window.innerHeight;
    els.forEach((el) => { if (el.getBoundingClientRect().top < h * 1.1) el.classList.add('in'); });
  }
  const watch = new Map();
  io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      (watch.get(e.target) || []).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight * 0.95) return;
        setTimeout(() => el.classList.add('in'), Number(el.dataset.rv) || 0);
      });
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
  els.filter((el) => !el.classList.contains('in')).forEach((el) => {
    const clipped = getComputedStyle(el).clipPath !== 'none';
    const target = clipped ? el.parentElement : el;
    if (!watch.has(target)) watch.set(target, []);
    watch.get(target).push(el);
    io.observe(target);
  });
  // 外側の要素がすでに見えていて、中身があとから画面に入る場合
  const late = () => {
    const h = window.innerHeight * 0.92;
    let left = 0;
    els.forEach((el) => {
      if (el.classList.contains('in')) return;
      left += 1;
      if (el.getBoundingClientRect().top < h) setTimeout(() => el.classList.add('in'), Number(el.dataset.rv) || 0);
    });
    if (!left) window.removeEventListener('scroll', onScroll);
  };
  let tick = false;
  const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; late(); }); } };
  window.removeEventListener('scroll', reveal.prev || (() => {}));
  reveal.prev = onScroll;
  window.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(late);
}

function focusOn(sec, k) {
  const kk = CSS.escape(k);
  const target = (k && (root.querySelector(`[data-k="${kk}"]`) || root.querySelector(`[data-i="${kk}"]`) || root.querySelector(`[data-t="${kk}"]`))) || root.querySelector(`[data-sec="${CSS.escape(sec)}"]`);
  if (!target) return;
  const block = target.closest('[data-i]') || target;
  // ページの頭は、今のHPと同じヘッダーが丸ごと見えるところまで戻す。ほかは上に固定されるヘッダーの分だけ空ける
  const fixed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-fix')) || 0;
  const top = !k && sec === 'top' ? 0 : block.getBoundingClientRect().top + window.scrollY - (k ? window.innerHeight * 0.28 : fixed);
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  if (k) {
    const el = target.closest('[data-i]') || target;
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  }
}

// 選ぶ画面からの知らせ（同じサイトからだけ受け取る）
window.addEventListener('message', (e) => {
  if (!inFrame || e.source !== window.parent) return;
  if (e.origin !== location.origin || !e.data || typeof e.data !== 'object') return;
  if (e.data.type === 'state') {
    const designChanged = e.data.state?.design !== S.design;
    S = clean(e.data.state);
    render().then(() => { if (designChanged) window.scrollTo(0, 0); });
  }
  if (e.data.type === 'focus') focusOn(String(e.data.sec || ''), String(e.data.k || ''));
  if (e.data.type === 'ping' && inFrame) window.parent.postMessage({ type: 'ready' }, location.origin);
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-demo-form]');
  if (!form) return;
  e.preventDefault();
  const msg = form.querySelector('[role="status"]');
  if (msg) msg.hidden = false;
});

// 選ぶ画面の中では、見出しや文章を押すと、選ぶ画面でその文を書き換えられる
document.addEventListener('click', (e) => {
  if (!inFrame) return;
  const t = e.target.closest('[data-t]');
  if (!t || e.target.closest('[data-k]')) return;
  e.preventDefault();
  window.parent.postMessage({ type: 'editText', key: t.dataset.t }, location.origin);
});

// ページ内リンクは # を書き換えずに動かす（共有リンクの #s= を消さないため）
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented) return;
  const href = a.getAttribute('href');
  if (href.startsWith('tel:') && !matchMedia('(pointer:coarse)').matches) e.preventDefault();
  if (!href.startsWith('#')) return;
  e.preventDefault();
  const el = href === '#top' ? null : document.getElementById(href.slice(1));
  if (el) el.scrollIntoView({ behavior: 'smooth' });
  else window.scrollTo({ top: 0, behavior: 'smooth' });
});

if (!inFrame) {
  const band = document.createElement('div');
  band.className = 'demo-band';
  band.innerHTML = 'デザイン確認用の見本です。実際の求人ではありません。<a href="./">選ぶ画面へ</a>';
  document.body.prepend(band);
  document.documentElement.classList.add('has-band');
}

const q = new URLSearchParams(location.search);
// ?still で動きを止めて全部出す（確認用の画面撮り）
if (q.has('still')) document.documentElement.classList.add('no-tr', 'still');
if (['1', '2', '3'].includes(q.get('d'))) S.design = Number(q.get('d'));

// 今のHPの写し（site/）から「採用情報」で戻ってきたとき、同じ見本を開けるよう覚えておく
const remember = () => {
  if (inFrame) return;
  try { sessionStorage.setItem('lp-view', `${q.has('live') ? '?live' : ''}${location.hash.startsWith('#s=') ? location.hash : ''}`); } catch { /* 保存できない設定のとき */ }
};
remember();

// 選ぶ画面の「大きく開く」から開いたページ（?live）は、選ぶ画面で変えた内容をそのまま追いかける
if (!inFrame && q.has('live')) {
  S = loadSaved() || S;
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY || !e.newValue) return;
    let next;
    try { next = clean(JSON.parse(e.newValue)); } catch { return; }
    const designChanged = next.design !== S.design;
    S = next;
    history.replaceState(null, '', `?live${shareHash(S)}`);
    remember();
    render().then(() => { if (designChanged) window.scrollTo(0, 0); });
  });
}
render();
if (inFrame) window.parent.postMessage({ type: 'ready' }, location.origin);
