// 羅德島放置錄：介面
(function () {
  const R = window.RI, G = window.G, OPS = window.RI_OPS, BASE_ROOMS = window.RI_BASE_ROOMS || [];
  const { I, SK, A, E, AREAS, CLS, CLASS_PASSIVE, SHOP, BUY, CATS, NONCOMBAT, HUNT_AREAS, FARM, PLOTS, POT, GEAR_SLOTS, OBSTACLES, SPELLS, CURSES, AURAS, TACTICS, DUNGEONS, PETS, BOUNTY_SHOP, SLAYER_TIERS, TAROT_UNIQUE, FAM, SYNERGY, TOWN_RES, TOWN_B, TOWN_DONATE, TOWN_TRADE, TOWN_TASKS } = R;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(n) { n = Math.floor(n); if (Math.abs(n) >= 1e8) return (n / 1e8).toFixed(2) + '億'; if (Math.abs(n) >= 1e5) return (n / 1e4).toFixed(1) + '萬'; return n.toLocaleString('zh-Hant'); }
  function fmtT(ms) { const s = Math.max(0, Math.round(ms / 1000)); if (s < 60) return s + ' 秒'; const m = Math.floor(s / 60); if (m < 60) return m + ' 分 ' + (s % 60) + ' 秒'; const h = Math.floor(m / 60); return h + ' 小時 ' + (m % 60) + ' 分'; }
  const sec = ms => (ms / 1000).toFixed(2).replace(/\.?0+$/, '') + ' 秒';
  const pct = v => (v * 100).toFixed(1).replace(/\.0$/, '') + '%';
  function ic(id, q, size) {
    const it = I[id]; if (!it) return '';
    return `<span class="ic r${it.r} ${size || ''}${it.cat === 'seed' ? ' seed' : ''}" data-tip="${id}"><img src="${it.icon}" alt="${esc(it.name)}" loading="lazy">${it.mtok || it.capeOf ? `<img class="ovl" src="${SK[it.mtok || it.capeOf].icon}" alt="">` : ''}${it.ovl ? `<img class="ovl" src="${it.ovl}" alt="">` : ''}${it.potion ? `<span class="tier">${['I', 'II', 'III'][it.tier]}</span>` : it.mlv ? `<span class="tier">Lv${it.mlv}</span>` : it.perf ? '<span class="tier perf">★</span>' : ''}${q != null ? `<span class="q">${fmt(q)}</span>` : ''}</span>`;
  }
  const stars = r => `<span class="stars r${r}">${'★'.repeat(r)}</span>`;
  const TYPE_NAME = { melee: '近戰', ranged: '遠程', magic: '法術' };
  const typeBadge = t => `<span class="tbadge ${t}">${TYPE_NAME[t]}</span>`;

  let page = localStorage.getItem('rhodesIdle.page') || 'skill:salvage';
  let tab = {};

  // ═════ 側欄 ═════
  function renderSidebar() {
    const S = G.S;
    const nav = (id, icon, name, extra) => `<button class="nav ${page === id ? 'on' : ''}" data-act="go" data-page="${id}"><img src="${icon}" alt=""><span class="nm">${name}</span>${extra || ''}</button>`;
    const sk = (k) => {
      const run = S.action && ((S.action.skill === k) || (S.action.combat && ['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'arts'].includes(k) && false));
      const target = ['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'arts'].includes(k) ? 'combat' : k === 'command' ? 'command' : k === 'bounty' ? 'bounty' : 'skill:' + k;
      return `<button class="nav ${page === target && (target.startsWith('skill:') || ['command', 'bounty'].includes(target)) ? 'on' : ''}" data-act="go" data-page="${target}"><img src="${SK[k].icon}" alt=""><span class="nm">${SK[k].name}</span>${run ? '<i class="run"></i>' : ''}<span class="lv" data-sklv="${k}">${G.skillLv(k)}/99</span></button>`;
    };
    const farmReady = Object.keys(PLOTS).some(t => G.S.farm.plots[t].some(p => p && G.plotReady(p)));
    $('#sidebar').innerHTML = `
      <div class="nav-h">總覽</div>
      ${nav('bank', 'assets/item/randomMaterial_1.png', '倉庫', `<span class="lv" data-bankcap></span>`)}
      ${nav('shop', 'assets/item/GOLD.png', '商店')}
      ${nav('ops', 'assets/item/p_char_002_amiya.png', '幹員編隊')}
      ${nav('base', 'assets/item/AP_BASE.png', '基建派駐')}
      ${nav('gacha', 'assets/item/TKT_GACHA.png', '尋訪')}
      ${nav('completion', 'assets/item/act1lock_point_reward.png', '完成度')}
      ${nav('stats', 'assets/item/STORY_REVIEW_COIN.png', '統計')}
      ${nav('settings', 'assets/item/mod_unlock_token.png', '設定與存檔')}
      <div class="nav-h">作戰</div>
      ${nav('combat', 'assets/skill/skcom_born_up.png', '作戰', S.action && S.action.combat ? '<i class="run"></i>' : '')}
      ${nav('raid', R.RAID.icon, '突襲演習', S.raid ? '<i class="run"></i>' : '')}
      ${['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'arts'].map(sk).join('')}
      <button class="nav ${page === 'skill:altmagic' ? 'on' : ''}" data-act="go" data-page="skill:altmagic"><img src="assets/skill/amiya3_1.png" alt=""><span class="nm">非戰鬥技藝</span>${S.action && S.action.skill === 'altmagic' ? '<i class="run"></i>' : ''}<span class="lv">${G.skillLv('arts')}/99</span></button>
      ${['command', 'bounty'].map(sk).join('')}
      <div class="nav-h">基建與生活</div>
      ${NONCOMBAT.map(k => k === 'farming' && farmReady ? sk(k).replace('</span><span class="lv"', '</span><i class="ready">收成</i><span class="lv"') : sk(k)).join('')}
      <div class="nav-foot mute">明日方舟同人放置遊戲・素材版權屬鷹角網絡／悠星</div>`;
  }

  // ═════ 頁面分派 ═════
  function go(p) {
    page = p; localStorage.setItem('rhodesIdle.page', p);
    closeMenu(); render(); $('#page').scrollTop = 0;
  }
  function render() {
    renderSidebar();
    const el = $('#page');
    const st = el.scrollTop;
    let html = '';
    try {
      if (page.startsWith('skill:')) html = renderSkill(page.slice(6));
      else html = ({ bank: renderBank, shop: renderShop, ops: renderOps, base: renderBase, gacha: renderGacha, completion: renderCompletion, stats: renderStats, settings: renderSettings, combat: renderCombat, raid: renderRaid, command: renderCommand, bounty: renderBounty }[page] || renderBank)();
    } catch (e) { console.error(e); html = '<div class="card">頁面發生錯誤：' + esc(e.message) + '</div>'; }
    const ae = document.activeElement, aeId = ae && ae.id && el.contains(ae) ? ae.id : null, selS = aeId ? ae.selectionStart : 0, selE = aeId ? ae.selectionEnd : 0;
    el.innerHTML = html;
    if (page === 'bank') applyBankFilter();
    if (aeId) { const n = document.getElementById(aeId); if (n) { n.focus(); try { n.setSelectionRange(selS, selE); } catch (er) { } } }
    el.scrollTop = st;
    renderNow(); live(); bars();
  }
  let rq = 0;
  function rerender() { if (rq) return; rq = (document.hidden ? setTimeout : requestAnimationFrame)(() => { rq = 0; render(); }); }

  // ═════ 技能頁共用 ═════
  function skillHead(k) {
    const S = G.S, xp = S.skills[k].xp, lv = G.skillLv(k), a = G.XP_TABLE[lv], b = G.XP_TABLE[lv + 1];
    const m = Math.round((G.xpMult(k) - 1) * 100);
    const pet = PETS.find(p => p.src === k);
    let pool = '';
    if (G.mItems(k).length) {
      const pp = G.poolPct(k);
      pool = `<div class="pool"><div class="dim small">精通池 <b class="num">${fmt(S.pool[k] || 0)}</b> / ${fmt(G.poolMax(k))}（${pct(pp)}）</div>
        <div class="bar blue"><i style="width:${Math.min(100, pp * 100)}%"></i>${[10, 25, 50, 95].map(x => `<b class="cp" style="left:${x}%"></b>`).join('')}</div>
        <div class="cps">${G.poolCPText(k).map((t, i) => `<span class="${G.poolCP(k, i) ? 'ok' : 'mute'}">${[10, 25, 50, 95][i]}%：${t}</span>`).join('')}</div>${MFX_TXT[k] || MFX_TXT._ ? `<div class="small dim" style="margin-top:4px">項目精通：${MFX_TXT[k] || MFX_TXT._}</div>` : ''}</div>`;
    }
    const pots = Object.keys(S.pot).filter(sc => { const it = I[S.pot[sc].id]; return potScopeHit(sc, k); }).map(sc => `<span class="potchip">${ic(S.pot[sc].id, null, 's')}${I[S.pot[sc].id].txt}・剩 ${S.pot[sc].charges} 次</span>`).join('');
    return `<div class="card sk-head-card"><div class="sk-head"><img src="${SK[k].icon}" alt="">
      <div class="info"><div class="row" style="justify-content:space-between"><b style="font-size:18px">${SK[k].name}</b><span class="lvbig" data-sklv2="${k}">Lv ${lv}</span></div>
      <div class="bar big"><i data-skbar="${k}" style="width:${lv >= 99 ? 100 : (xp - a) / (b - a) * 100}%"></i><span class="lbl" data-skxp="${k}">${lv >= 99 ? fmt(xp) + ' XP' : fmt(xp - a) + ' / ' + fmt(b - a)}</span></div>
      <div class="dim small">${SK[k].desc}${m ? `　<span class="acc">經驗加成 +${m}%</span>` : ''}</div></div></div>
      ${pool}
      <div class="row small" style="margin-top:6px">${pet ? `<span class="petchip ${S.pets[pet.id] ? '' : 'locked'}"><img src="${pet.icon}" alt="">${S.pets[pet.id] ? pet.name + '：' + modText(pet.mods) : '夥伴：？？？'}</span>` : ''}${pots}</div></div>`;
  }
  function potScopeHit(sc, k) {
    if (sc === 'gather') return R.GATHER.includes(k); if (sc === 'artisan') return R.ARTISAN_PRES.includes(k);
    if (sc === 'skill') return SK[k].type !== 'combat'; if (sc === 'combat') return k === 'combat'; return sc === k;
  }
  const MOD_NAME = { xpAll: '基建技能經驗 +{v}%', gold: '作戰龍門幣 +{v}%', acc: '命中 +{v}%', maxhit: '最大傷害 +{v}%', eva: '閃避 +{v}%', dr: '傷害減免 +{v}', hp: '最大生命 +{v}', regen: '生命回復 +{v}%', stealth: '情報隱匿 +{v}', farmYield: '收成 +{v}%', masteryXP: '精通經驗 +{v}%', burn: '燒焦機率 −{v}%', loot: '掉落 +{v}%', mdmg: '源石技藝傷害 +{v}%', townTax: '城鎮稅收 +{v}%', fishSp: '釣魚特殊收穫機率 +{v}%', lifesteal: '吸血 +{v}%', slayNeg: '懸賞區域負面效果 −{v}%', prayPres: '戰術保留 +{v}%', prayFlat: '戰術每次消耗 −{v}', goldCombat: '作戰龍門幣 +{v}%', famPres: '召喚協議保留 +{v}%', consPres: '消耗品保留 +{v}%', bankSlots: '倉庫格數 +{v}', potPres: '藥劑次數保留 +{v}%', minHitPct: '最小傷害 +{v}%', reflect: '反彈傷害 {v}%', ammoPres: '彈藥保留 +{v}%', regenFlat: '每次回復額外 +{v}', perfect: '完美烹調 +{v}%', lootDbl: '作戰雙倍掉落 +{v}%', townProd: '城鎮產量 +{v}%', townHappy: '城鎮幸福 +{v}', townEdu: '城鎮教育 +{v}', slayCoin: '懸賞幣 +{v}%', runePres: '結晶保留 +{v}%', hid: '', trainCost: '演習建造費用 −{v}%', prayCost: '戰術消耗 −{v}%', townCost: '城鎮建材費用 −{v}%' };
  function modText(m) {
    return Object.keys(m).map(k => {
      const v = m[k]; let t;
      if (MOD_NAME[k]) t = MOD_NAME[k].replace('{v}', v);
      else { const [kind, s] = k.split(':'); const n = s === 'all' ? '所有技能' : SK[s] ? SK[s].name : s; t = ({ xp: n + '經驗 +' + v + '%', int: n + '間隔 −' + v + '%', dbl: n + '雙倍 +' + v + '%', pres: n + '保留 +' + v + '%', life: ({ melee: '近戰', ranged: '遠程', magic: '源石技藝' }[s] || n) + '吸血 +' + v + '%', hid: ({ attack: '近戰命中', strength: '近戰力量', ranged: '遠程', magic: '源石技藝' }[s] || n) + '隱藏等級 +' + v, plus: n + '額外 +' + v + '%' })[kind] || (k + ' ' + v); }
      return v < 0 ? `<span class="bad">${t.replace('+-', '−').replace('−-', '+')}</span>` : t;
    }).join('、');
  }
  function actName(a) { return a.name || (I[a.out[0]] ? I[a.out[0]].name : a.id); }
  function actIcon(a) { return a.icon || (I[a.out[0]] ? I[a.out[0]].icon : ''); }
  function curPanel(k) {
    const S = G.S;
    if (!S.action || S.action.skill !== k) return `<div class="card cur-card"><div class="dim">目前沒有進行中的動作，點選下方項目開始。</div></div>`;
    if (k === 'training') {
      const list = G.courseList(), ob = list[S.action.idx % list.length];
      return `<div class="card cur-card hl"><div class="cur-act"><img class="big-ic" src="${ob.icon}" alt=""><div>
        <b>演習中：${ob.name}</b>（第 ${S.action.idx % list.length + 1} / ${list.length} 關）
        <div class="bar big" style="margin:6px 0"><i data-prog="training:course"></i></div>
        <div class="dim small">間隔 ${sec(S.action.iv)}・經驗 ${ob.xp}・龍門幣 ${ob.gold}</div>
        <button class="btn sm" data-act="stop">停止</button></div></div></div>`;
    }
    const a = G.findAct(k, S.action.id);
    const ml = G.masteryLv(k, a.id), mx = G.masteryXP(k, a.id), m0 = G.XP_TABLE[ml], m1 = G.XP_TABLE[ml + 1];
    const extra = [];
    extra.push('雙倍 ' + pct(G.doubleChance(a)));
    if (a.in) extra.push('保留 ' + pct(G.presChance(a)));
    if (a.burn) extra.push('燒焦 ' + pct(G.burnChance(a)));
    if (a.station) extra.push('完美 ' + pct(G.perfectChance(a)));
    if (S.action.id2) { const b = G.findAct(k, S.action.id2); extra.push('雙樹：' + actName(b)); }
    if (k === 'intel') extra.push('成功率 ' + pct(G.stealChance(a)), '失手傷害最高 ' + a.maxHit, '<span data-ihp></span>');
    if (k === 'mining' && a.resp) extra.push('<span data-rock></span>', '重生 ' + (G.rockResp(a) / 1000) + ' 秒');
    if (k === 'hunting') { const r = G.fishRoll(a); extra.push('漁獲 ' + pct(r.fish), '雜物 ' + pct(r.junk), '特殊 ' + pct(r.special)); }
    return `<div class="card cur-card hl"><div class="cur-act">${a.out && I[a.out[0]] && !a.icon ? ic(a.out[0], G.have(a.out[0]), 'l') : `<img class="big-ic" src="${actIcon(a)}" alt="">`}<div>
      <div class="row" style="justify-content:space-between"><b>${actName(a)}</b><button class="btn sm" data-act="stop">停止</button></div>
      <div class="bar big" style="margin:6px 0"><i data-prog="${k}:${a.id}"></i><span class="lbl" data-stun></span></div>
      <div class="dim small">間隔 ${k === 'hunting' ? a.tmin + '～' + a.tmax + ' 秒' : sec(G.actInterval(a))}・經驗 ${a.xp}・${extra.join('・')}</div>
      <div class="mastery"><span class="small">精通 <b data-mlv="${k}:${a.id}">${ml}</b></span><div class="bar"><i style="width:${ml >= 99 ? 100 : (mx - m0) / (m1 - m0) * 100}%"></i></div>
        <button class="btn sm" data-act="pool" data-skill="${k}" data-id="${a.id}" data-n="1" ${ml >= 99 ? 'disabled' : ''}>精通池 +1</button><button class="btn sm" data-act="pool" data-skill="${k}" data-id="${a.id}" data-n="10" ${ml >= 99 ? 'disabled' : ''}>+10</button></div>
    </div></div></div>`;
  }
  function inputsHtml(a) {
    return (a.in || []).map(([id, n]) => `<span class="req ${G.have(id) >= n ? '' : 'bad'}">${ic(id, null, 's')}<span><span data-have="${id}">${fmt(G.have(id))}</span>/${n}</span></span>`).join('') + (a.gold ? `<span class="req ${G.S.gold >= a.gold ? '' : 'bad'}"><img src="assets/item/GOLD.png" style="width:22px;height:22px" alt="">${fmt(a.gold)}</span>` : '');
  }
  function actCard(a, opts) {
    opts = opts || {};
    const S = G.S, on = S.action && S.action.skill === a.skill && (S.action.id === a.id || S.action.id2 === a.id);
    const lock = G.skillLv(a.skill) < a.lv;
    const ml = G.masteryLv(a.skill, a.id);
    const outQ = a.out && I[a.out[0]] ? G.have(a.out[0]) : null;
    return `<button class="act ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="${opts.act || 'start'}" data-skill="${a.skill}" data-id="${a.id}">
      <div class="top">${a.out && I[a.out[0]] && !a.icon ? ic(a.out[0]) : `<img class="aic" src="${actIcon(a)}" alt="">`}
        <div style="min-width:0;flex:1"><div class="nm">${actName(a)}${a.out && a.out[1] > 1 && I[a.out[0]] ? ' ×' + a.out[1] : ''}</div>
        <div class="meta">${lock ? `<span class="bad">需要 Lv ${a.lv}</span>` : `Lv ${a.lv}・${a.tmin ? a.tmin + '～' + a.tmax : (a.time)} 秒・${a.xp} XP`}${outQ != null && !lock ? `・持有 <span data-have="${a.out[0]}">${fmt(outQ)}</span>` : ''}</div></div>
        ${!lock ? `<span class="mtag" title="精通等級">${ml}</span>` : ''}</div>
      ${opts.extra || ''}
      ${a.in || a.gold ? `<div class="ins">${inputsHtml(a)}</div>` : ''}
      ${on ? `<div class="bar pbar"><i data-prog="${a.skill}:${a.id}"></i></div>` : ''}
    </button>`;
  }
  function tabsHtml(key, list) {
    if (!tab[key] || !list.includes(tab[key])) tab[key] = list[0];
    return `<div class="tabs">${list.map(t => `<button class="${tab[key] === t ? 'on' : ''}" data-act="tab" data-key="${key}" data-v="${esc(t)}">${t}</button>`).join('')}</div>`;
  }

  // ═════ 技能頁 ═════
  function renderAlt() {
    const S = G.S, lv = G.skillLv('arts'), cur = S.action && S.action.skill === 'altmagic' ? G.findAct('altmagic', S.action.id) : null;
    const items = Object.keys(S.bank).filter(id => id !== 'GOLD' && S.bank[id] > 0 && !S.bankLock[id]).sort((a, b) => (I[b].sell || 0) - (I[a].sell || 0));
    const heat = A.workshop.filter(w => w.cat === '基礎');
    const opt = (kind, list, label) => `<select data-altsel="${kind}"><option value="">— 選擇${label} —</option>${list.map(([v, t]) => `<option value="${v}" ${S.altSel[kind] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
    const itemOpts = items.map(id => [id, I[id].name + '（持有 ' + fmt(S.bank[id]) + '・售價 ' + fmt(I[id].sell || 0) + '）']);
    let html = `<h1 class="ph">非戰鬥源石技藝 <small>源石技藝 Lv ${lv}・經驗計入「源石技藝」・每次 2 秒（比照梅沃爾 Alt. Magic）</small></h1>`;
    html += cur ? `<div class="card cur-card hl"><div class="cur-act"><img class="big-ic" src="${cur.icon}" alt=""><div><div class="row" style="justify-content:space-between"><b>${cur.name}</b><button class="btn sm" data-act="stop">停止</button></div><div class="bar big" style="margin:6px 0"><i data-prog="altmagic:${cur.id}"></i></div><div class="dim small">${cur.desc}・經驗 ${cur.xp}</div></div></div></div>` : `<div class="card cur-card"><div class="dim">目前沒有施放中的術式。</div></div>`;
    html += `<div class="card"><div class="small dim">轉換／鍊金用的物品（鎖定的物品不會出現）</div>${opt('learn', itemOpts, '入門術式的物品')} ${opt('alch', itemOpts, '鍊金的物品')}<div class="small dim" style="margin-top:6px">廢品變現 I 的雜物</div>${opt('r2r', R.FISH_JUNK.filter(id => S.bank[id] > 0).map(id => [id, I[id].name + '（持有 ' + fmt(S.bank[id]) + '）']), '釣魚雜物')}<div class="small dim" style="margin-top:6px">速熔術式的配方</div>${opt('heat', heat.map(w => [w.id, I[w.out[0]].name + '（' + w.in.map(([i, n]) => I[i].name + '×' + n).join('＋') + '・加工站 Lv ' + w.lv + '）']), '配方')}</div>`;
    html += `<div class="acts">${R.ALT_MAGIC.map(sp => { const on = cur && cur.id === sp.id, lock = lv < sp.lv; return `<button class="act ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="alt" data-id="${sp.id}"><div class="top"><img class="aic" src="${sp.icon}" alt=""><div style="min-width:0;flex:1"><div class="nm">${sp.name}</div><div class="meta">${lock ? `<span class="bad">需要 Lv ${sp.lv}</span>` : `Lv ${sp.lv}・2 秒・${sp.xp} XP`}</div></div></div><div class="meta">${sp.desc}</div><div class="ins">${sp.runes.map(([id, n]) => `<span class="req ${G.have(id) >= n ? '' : 'bad'}">${ic(id, null, 's')}${n}</span>`).join('')}</div>${on ? `<div class="bar pbar"><i data-prog="altmagic:${sp.id}"></i></div>` : ''}</button>`; }).join('')}</div>`;
    return html;
  }
  function renderSkill(k) {
    if (k === 'altmagic') return renderAlt();
    const head = skillHead(k);
    if (k === 'farming') return head + renderFarming();
    if (k === 'training') return head + curPanel(k) + renderTraining();
    if (k === 'tarot') return head + curPanel(k) + renderTarot();
    if (k === 'town') return head + renderTown();
    let body = '';
    const acts = A[k];
    if (k === 'summon') {
      const cats = [...new Set(acts.map(a => a.cat))];
      body = famPanel() + tabsHtml(k, cats) + `<div class="dim small" style="margin-bottom:8px">每次簽訂得到 25 次協議（技能等級每高出該協議 10 級，多 5 次）。憑證可在商店購買。作戰召喚物在你每次攻擊時協助（有傷害的會追加攻擊），基建召喚物在對應技能每完成一次動作時協助；每次協助都會給予召喚協議經驗。</div>` +
        `<div class="acts">${acts.filter(a => a.cat === tab[k]).map(a => actCard(a, { extra: `<div class="meta">${famDesc(FAM[a.id])}</div>${markHtml(FAM[a.id])}` })).join('')}</div>`;
    } else if (k === 'hunting') {
      body = HUNT_AREAS.map(ar => {
        const open = G.fishAreaOpen(ar.id), list = acts.filter(a => a.area === ar.id);
        const info = `漁獲 ${pct(ar.fish)}・雜物 ${pct(ar.junk)}・特殊 ${pct(ar.special)}${ar.note ? '・' + ar.note : ''}`;
        return `<div class="sec-h">${ar.name}<small>${info}</small></div>
          ${open ? `<div class="acts">${list.map(a => actCard(a)).join('')}</div>` : `<div class="card dim small">${ic(ar.need, null, 's')} 尚未解鎖：在倉庫使用「${I[ar.need].name}」即可前往（釣魚時的特殊收穫）。可釣到：${list.map(a => a.name + '（Lv ' + a.lv + '）').join('、')}</div>`}`;
      }).join('') + `<div class="card small dim"><b>釣魚精通</b>：每級雙倍漁獲機率 +0.4%；Lv 50 特殊收穫 +3%；Lv 65 不再釣到雜物；Lv 99 每次至少 2 隻。<br>雜物只給 1 點經驗；特殊收穫給予與該魚種相同的經驗。<br>特殊收穫：${R.FISH_SPECIAL.map(s => ic(s[0], null, 's')).join('')}</div>`;
    } else if (k === 'power') {
      const S = G.S;
      const bf = G.bonfireOn() ? `<div class="acc">無人機加速運作中：基建技能經驗 +${Math.round(S.bonfire.boost * 100)}%，剩餘 <span data-bonfire>${fmtT(S.bonfire.until - G.clock)}</span></div>` : '<div class="dim">尚未啟動無人機加速。消耗 10 個燃料即可啟動 10 分鐘。</div>';
      body = `<div class="card"><b>無人機加速</b>${bf}<div class="row" style="margin-top:8px">${acts.map(a => `<button class="btn sm" data-act="bonfire" data-id="${a.id}" ${G.skillLv('power') < a.lv ? 'disabled' : ''}>${ic(a.fuel, null, 's')} ${I[a.fuel].name}×10（+${Math.round(a.boost * 100)}%）</button>`).join('')}</div></div>
        <div class="acts">${acts.map(a => actCard(a)).join('')}</div>`;
    } else if (k === 'intel') {
      const auc = G.areaUniqueChance();
      body = R.INTEL_AREAS.map(ar => {
        const list = acts.filter(a => a.area === ar.id), open = G.skillLv(k) >= ar.lv;
        return `<div class="sec-h">${ar.name}<small>Lv ${ar.lv}・區域專屬掉落（每件 ${(auc * 100).toFixed(1)}%）${ar.uniques.map(u => ic(u, null, 's')).join('')}</small></div>
          <div class="acts">${list.map(a => actCard(a, { extra: G.skillLv(k) >= a.lv ? `<div class="meta">察覺 ${a.per}・隱匿 ${Math.round(G.stealthOf(a))}・成功率 <b class="${G.stealChance(a) > 0.8 ? 'ok' : ''}">${pct(G.stealChance(a))}</b>・物品加倍 ${pct(G.stealDoubleChance(a))}・龍門幣 1～${Math.round(a.gold * G.stealGold(a))}${a.unique ? `・專屬 ${(G.uniqueChance(a) * 100).toFixed(3)}%` : ''}</div><div class="ins">${a.loot.map(id => ic(id, null, 's')).join('')}${a.unique ? '<span class="dim small">｜專屬</span>' + ic(a.unique, null, 's') : ''}</div>` : '' })).join('')}</div>`;
      }).join('') + `<div class="card small dim"><b>情報蒐集（比照梅沃爾盜竊）</b>：成功率 =（100＋隱匿）÷（100＋察覺）。隱匿 = 技能等級＋對象精通等級（精通 99 再 +75）＋加成。<br>精通每級龍門幣 +1%；精通 50 動作間隔 −0.2 秒。專屬掉落機率 =（100＋隱匿）÷（10000×察覺）；區域專屬掉落每件 1/500，精通池 95% 時 ×3。</div>`;
    } else if (k === 'cooking') {
      const S = G.S, STN = [['fire', '灶台', 'cFire', '火堆升級提高烹調經驗（最高 +70%），最後一級完美機率 +3%'], ['furnace', '烤爐', 'cFurnace', '每級完美機率 +1%、雙倍機率 +0／1／2%'], ['pot', '燉鍋', 'cPot', '每級完美機率 +1%、雙倍機率 +0／1／2%']];
      body = '<div class="dim small" style="margin-bottom:8px">比照梅沃爾：三個炊事站各自選定一道料理。主動烹調時，另外兩站已選定的料理會以 5 倍時間「被動烹調」（無經驗、無精通、不燒焦也不會完美）。精通每 10 級完美機率 +5%（最多 45%），精通 99 再 +50%；完美料理回復量 +10%。炊事站升級在商店。</div>' + STN.map(([st, nm, up, note]) => {
        const list = acts.filter(a => a.station === st), sel = S.cook.sel[st], n = G.upg(up);
        return `<div class="sec-h">${nm} <small>升級 Lv ${n}・${note}${sel ? '・已選：' + actName(G.findAct('cooking', sel)) : ''}</small></div>
          <div class="acts">${list.map(a => actCard(a, { extra: `<div class="meta">回復 ${I[a.out[0]].heal}・完美 ${pct(G.perfectChance(a))}${I['perf_' + a.out[0]] ? '（' + I['perf_' + a.out[0]].heal + '）' : ''} ${G.skillLv('cooking') < a.lv ? '' : `<span role="button" tabindex="0" class="btn sm ${sel === a.id ? 'pri' : ''}" data-act="cookSel" data-st="${st}" data-id="${a.id}">${sel === a.id ? '已選為被動' : '選為被動'}</span>`}</div>` })).join('')}</div>`;
      }).join('');
    } else if (k === 'workshop' || k === 'crafting' || k === 'pharmacy' || k === 'fletching' || k === 'refining') {
      const cats = [...new Set(acts.map(a => a.cat))];
      if (k === 'pharmacy') acts.forEach(a => G.potOut(a));
      body = tabsHtml(k, cats) + (k === 'crafting' ? '<div class="dim small" style="margin-bottom:8px">模組即裝備：在倉庫點選後可裝備，提供作戰數值。主武器（近衛／狙擊／術師模組）決定攻擊類型。</div>' : '') +
        `<div class="acts">${acts.filter(a => a.cat === tab[k]).map(a => actCard(a, { extra: (k === 'crafting' || k === 'fletching' || k === 'refining') && I[a.out[0]].gear ? `<div class="meta">${gearLine(a.out[0])}</div>` : k === 'pharmacy' ? `<div class="meta">${I[a.out[0]].txt}・${I[a.out[0]].charges} 次${I[a.out[0]].tier < 3 ? '・<span class="dim">精通 ' + R.POT_TIER_ML[I[a.out[0]].tier + 1] + ' 起改做 ' + R.ROMAN[I[a.out[0]].tier + 1] + ' 階</span>' : ''}</div>` : '' })).join('')}</div>`;
    } else {
      body = `<div class="acts">${acts.map(a => actCard(a)).join('')}</div>`;
      if (k === 'mining') body = '<div class="dim small" style="margin-bottom:8px">每次採掘有 1% 機率額外挖到源石結晶（含至純源石）。</div>' + body;
      if (k === 'salvage') body = '<div class="dim small" style="margin-bottom:8px">每次回收有 0.5% 機率找到進貨通行證（可開出種苗）。' + (G.upg('multiTree') ? '<span class="acc">已購買雙線回收：進行中再點另一項即可同時回收兩種（間隔取較長者，兩種都得到物資與經驗）。</span>' : '商店的「雙線回收」可同時回收兩種物資（比照梅沃爾 Multi-Tree）。') + '</div>' + body;
      if (k === 'recruit') body = '<div class="dim small" style="margin-bottom:8px">招募等級越高，出現高星幹員的機率越高。重複幹員會提升潛能。</div>' + body;
    }
    return head + curPanel(k) + body;
  }
  function gearLine(id) {
    const g = I[id].gear;
    const p = [];
    if (g.acc) p.push('命中 +' + g.acc); if (g.str) p.push('近戰強度 +' + g.str); if (g.rstr) p.push('遠程強度 +' + g.rstr); if (g.mdmg) p.push('技藝傷害 +' + g.mdmg + '%');
    if (g.special) p.push('特殊攻擊「' + g.special.name + '」' + g.special.desc); if (g.def) p.push('防禦 +' + g.def); if (g.dr) p.push('減傷 +' + g.dr); if (g.hp) p.push('生命 +' + g.hp); if (g.regen) p.push('回復 +' + g.regen + '%'); if (g.spd) p.push(g.spd > 0 ? '攻速 +' + g.spd + '%' : '攻擊間隔 +' + (-g.spd) + '%'); if (g.noAmmo) p.push('不使用彈藥'); else if (g.style === 'ranged') p.push(g.ammo === 'bolt' ? '使用弩矢' : '使用彈藥'); if (I[id].ammo) p.push(I[id].ammo === 'bolt' ? '搭配弩' : '搭配狙擊模組'); if (g.freeRunes) p.push('不消耗' + g.freeRunes.map(r => I[r].name).join('、'));
    const it = I[id], req = g.skill === 'all' ? (g.req ? '需所有技能 99' : '需完成度 100%') : '需' + SK[g.skill].name + ' ' + g.req;
    if (it.capeOf || it.capeMax || it.glove || (g.mods && it.desc)) p.push(it.desc.replace(/（需有剩餘次數.*$/, ''));
    if (it.glove) p.push('剩餘 ' + fmt(G.S.gloves[id] || 0) + ' 次');
    return `${GEAR_SLOTS[g.slot]}${g.style ? '・' + TYPE_NAME[g.style] : ''}・${req}・${p.join('、')}`;
  }

  // 召喚印記
  function markHtml(f) {
    const m = G.marks(f.id), lv = G.markLv(f.id), nx = G.MARK_CUM[lv];
    return `<div class="meta">印記 <b class="${lv ? 'acc' : 'bad'}">Lv ${lv}</b>（${m}${nx ? '／' + nx : ''}）・第 ${G.famTier(f)} 階・${lv ? '' : '尚未發現，'}在${famSkills(f)}時發現${m >= 1 && !G.S.found[f.id] ? '・<span class="bad">先簽訂一份才會繼續發現</span>' : ''}</div>`;
  }
  // 召喚協議
  const famSkills = f => f.skills.map(s => s === 'combat' ? '作戰' : SK[s].name).join('、');
  function famDesc(f) { return `協助：${famSkills(f)}・<span class="acc">${modText(f.mods)}${f.dmg ? `・追加攻擊最大 ${G.famMaxHit(f)}` : ''}</span>`; }
  function famPanel() {
    const S = G.S, act = G.activeSynergies().map(s => s.name);
    const slot = i => {
      const s = S.summon.slots[i];
      if (!s) return `<div class="it"><span class="ic empty"></span><div class="info"><b>欄位 ${i + 1}：空</b><div class="d">從倉庫選擇召喚協議裝備。</div></div><button class="btn sm pri" data-act="famSlot" data-slot="${i}">裝備</button></div>`;
      const f = FAM[s.id];
      return `<div class="it">${ic(s.id)}<div class="info"><b>${f.name}</b> <span class="small">剩 <b class="acc">${fmt(s.n)}</b> 次</span><div class="d">${famDesc(f)}</div></div><div class="row"><button class="btn sm" data-act="famSlot" data-slot="${i}">更換</button><button class="btn sm" data-act="famUn" data-slot="${i}">卸下</button></div></div>`;
    };
    return `<div class="card"><b>召喚欄位</b><div class="shop" style="margin-top:8px">${slot(0)}${slot(1)}</div>
      <details style="margin-top:8px"><summary class="small">協同效果（同時裝備兩個指定召喚物；比照梅沃爾，雙方印記等級需 ≥ 對方階級＋1）</summary><div class="small">${(() => { const eq = S.summon.slots.filter(Boolean).map(s => s.id); const L = eq.length ? SYNERGY.filter(sy => eq.includes(sy.a) || eq.includes(sy.b)) : SYNERGY.filter(sy => !sy.gen); return (eq.length ? '<div class="dim">列出與目前裝備召喚物相關的 ' + L.length + ' 組（全部共 ' + SYNERGY.length + ' 組）</div>' : '<div class="dim">裝備召喚物後會列出相關的協同組合（全部共 ' + SYNERGY.length + ' 組）</div>') + L.map(sy => `<div class="${act.includes(sy.name) ? 'ok' : 'dim'}">${act.includes(sy.name) ? '▶ ' : ''}${sy.name}：${FAM[sy.a].name} ＋ ${FAM[sy.b].name} → ${modText(sy.mods)}${G.synOk(sy) ? '' : '<span class="bad">（印記不足：需 ' + FAM[sy.a].name + ' Lv ' + (G.famTier(FAM[sy.b]) + 1) + '、' + FAM[sy.b].name + ' Lv ' + (G.famTier(FAM[sy.a]) + 1) + '）</span>'}</div>`).join(''); })()}</div></details></div>`;
  }
  function famModal(slot) {
    const list = Object.keys(G.S.bank).filter(id => I[id].fam);
    openModal(`<h2>召喚欄位 ${slot + 1}</h2>${list.length ? list.map(id => `<div class="row card">${ic(id, G.have(id))}<div style="flex:1;min-width:0"><b>${I[id].name}</b><div class="small dim">${famDesc(FAM[id])}</div></div><button class="btn sm pri" data-act="famEq" data-id="${id}" data-slot="${slot}">裝備</button></div>`).join('') : '<div class="dim">倉庫中沒有召喚協議。可在「召喚協議」技能簽訂。</div>'}
      <button class="btn" data-act="close">關閉</button>`);
  }

  // 城鎮建設
  function townCostHtml(c) {
    return Object.keys(c).map(k => k === 'gold'
      ? `<span class="req ${G.S.gold >= c[k] ? '' : 'bad'}"><img src="assets/item/GOLD.png" alt="">${fmt(c[k])}</span>`
      : `<span class="req ${G.S.town.res[k] >= c[k] ? '' : 'bad'}"><img src="${TOWN_RES[k].icon}" alt="">${fmt(c[k])}</span>`).join('');
  }
  function bEffect(b) {
    const p = [];
    if (b.prod) for (const r in b.prod) p.push(`每次演算 +${b.prod[r]} ${TOWN_RES[r].name}`);
    const fx = b.fx || {};
    if (fx.house) p.push('居住上限 +' + fx.house); if (fx.happy) p.push('幸福 +' + fx.happy + '%'); if (fx.edu) p.push('教育 +' + fx.edu + '%');
    if (fx.health) p.push('健康 +' + fx.health + '%'); if (fx.worship) p.push('信仰 +' + fx.worship); if (fx.power) p.push('生產 +' + fx.power + '%'); if (fx.tax) p.push('稅收 +' + fx.tax + '%');
    if (b.mods) p.push('<span class="acc">羅德島：' + modText(b.mods) + '</span>');
    if (b.w) p.push('需人手 ' + b.w);
    return p.join('・') + '（每座）';
  }
  function deityTxt(fx) {
    const p = []; for (const r in fx.prod || {}) p.push(TOWN_RES[r].name + '產量 ' + (fx.prod[r] > 0 ? '+' : '') + fx.prod[r] + '%');
    if (fx.cost) p.push('建材費用 −' + fx.cost + '%'); if (fx.happy) p.push('幸福 +' + fx.happy + '%'); if (fx.edu) p.push('教育 +' + fx.edu + '%');
    return p.join('、');
  }
  function renderTown() {
    const S = G.S, T = S.town, st = G.townStats(), lv = G.skillLv('town');
    const sgn = v => (v >= 0 ? '+' : '−') + fmt(Math.abs(v));
    let html = `<div class="card"><div class="kv town-kv">
      <span>人口</span><span><b>${fmt(T.pop)}</b> / ${fmt(st.house)}</span>
      <span>人手需求</span><span>${fmt(st.need)}（效率 <b class="${st.eff < 1 ? 'bad' : 'ok'}">${pct(st.eff)}</b>）</span>
      <span>幸福</span><span>${Math.round(st.happy)}%</span><span>教育</span><span>${Math.round(st.edu)}%</span>
      <span>健康</span><span class="${st.health < 50 ? 'bad' : ''}">${Math.round(st.health)}%</span><span>生產倍率</span><span>×${st.mult.toFixed(2)}</span>
      <span>稅率</span><span><select id="taxSel" aria-label="稅率">${[0, 5, 10, 15, 20, 25].map(v => `<option value="${v}" ${T.tax === v ? 'selected' : ''}>${v}%</option>`).join('')}</select></span>
      <span>每次稅收</span><span>${fmt(st.gold)} 龍門幣</span>
      <span>每次經驗</span><span>${fmt(st.xp)}</span><span>下次演算</span><span data-towntick>—</span>
      <span>季節</span><span><b>${st.season.name}</b>（剩 ${G.seasonLeft()} 次演算）</span><span>信仰值</span><span>${fmt(st.worship)} / 2000（${(st.worship / 20).toFixed(1)}%）</span></div>
      <div class="small acc" style="margin-top:4px">${st.season.name}季：${st.season.txt}</div>
      <div class="row" style="margin-top:6px"><button class="btn sm" data-act="townHeal" ${T.health >= 100 ? 'disabled' : ''}>用藥品恢復健康（每 1% 需 ${G.healCost()} 藥品）</button></div>
      <div class="small dim" style="margin-top:6px">每 5 分鐘演算一次（離線照算，上限同離線作業）。居民每人每次消耗 0.5 糧食；缺糧時健康 −40%、人口流失。比照梅沃爾：城鎮 15 級起每次演算 25% 機率健康 −1%（最低 20%），健康決定可容納的人口；用藥品恢復。稅率越高，幸福越低（每 1% −1.5 幸福）。每季 3 天輪替。</div></div>
      <div class="sec-h">資源 <small>儲存上限 ${fmt(st.cap)}（隨等級提升）</small></div>
      <div class="tres">${Object.keys(TOWN_RES).map(r => `<div class="tr"><img src="${TOWN_RES[r].icon}" alt=""><div><b>${TOWN_RES[r].name}</b><div class="num">${fmt(T.res[r])}</div><div class="small ${st.net[r] < 0 ? 'bad' : 'ok'}">${sgn(st.net[r])}/次</div></div></div>`).join('')}</div>`;
    const dei = T.deity && R.DEITIES.find(x => x.id === T.deity), wp = st.worship / 20;
    html += `<div class="sec-h">信仰 <small>建造祈禱所與神像累積信仰值；達到檢查點後生效，祂的季節時正面效果加倍。首次選擇免費，之後更換 50,000,000 龍門幣</small></div><div class="shop">${R.DEITIES.map(d => `<div class="it ${T.deity === d.id ? 'done' : ''}"><img src="${d.icon}" alt=""><div class="info"><b>${d.name}</b> <span class="small dim">${R.SEASONS.find(s => s.id === d.season).name}季加倍</span><div class="d">${d.cps.map(([at, fx]) => `<span class="${T.deity === d.id && (at === 0 ? wp < 5 : wp >= at) ? 'ok' : 'dim'}">${at === 0 ? '未滿 5%' : at + '%'}：${deityTxt(fx)}</span>`).join('<br>')}</div></div>${T.deity === d.id ? '<span class="ok small">信仰中</span>' : `<button class="btn sm" data-act="deity" data-id="${d.id}">${T.deity ? '改信（50M）' : '信仰'}</button>`}</div>`).join('')}</div>`;
    const bio = tab.biome || 'grass';
    html += `<div class="sec-h">地形 <small>建築要蓋在已開墾的土地上，地形會改變產量；開墾費用 ${fmt(G.landCost())} 龍門幣／格</small></div><div class="tabs">${R.BIOMES.map(b => { const x = T.bio[b.id]; return `<button class="${bio === b.id ? 'on' : ''}" data-act="tab" data-key="biome" data-v="${b.id}" ${lv < b.lv ? 'disabled title="需要 Lv ' + b.lv + '"' : ''}>${b.name} ${x ? G.landUsed(b.id) + '/' + x.land : lv < b.lv ? 'Lv ' + b.lv : '0/0'}</button>`; }).join('')}</div>`;
    const bm = R.BIOMES.find(b => b.id === bio), bx = T.bio[bio] || { land: 0, b: {} };
    html += `<div class="card small"><b>${bm.name}</b>：${Object.keys(bm.mul).map(r => TOWN_RES[r].name + (bm.mul[r] > 0 ? ' +' : ' ') + bm.mul[r] + '%').join('、')}・土地 ${G.landUsed(bio)}/${bx.land}（上限 ${bm.max}）
      <button class="btn sm" data-act="buyLand" data-id="${bio}" data-n="1" ${lv < bm.lv || bx.land >= bm.max ? 'disabled' : ''}>開墾 1 格</button><button class="btn sm" data-act="buyLand" data-id="${bio}" data-n="5" ${lv < bm.lv || bx.land >= bm.max ? 'disabled' : ''}>開墾 5 格</button>
      ${Object.keys(bx.b).filter(id => bx.b[id]).length ? '<div class="dim">此地建築：' + Object.keys(bx.b).filter(id => bx.b[id]).map(id => TOWN_B.find(b => b.id === id).name + ' ×' + bx.b[id]).join('、') + '</div>' : ''}</div>`;
    html += `<div class="sec-h">建築 <small>已建 ${st.built} 座・蓋在「${bm.name}」</small></div><div class="shop">${TOWN_B.map(b => {
      const n = S.town.b[b.id] || 0, lock = lv < b.lv, full = n >= b.max, c = G.townCost(b), noLand = G.landUsed(bio) >= bx.land;
      return `<div class="it ${lock ? 'lock' : ''}"><img src="${b.icon}" alt=""><div class="info"><b>${b.name}</b> <span class="small dim">${n}/${b.max}</span><div class="d">${bEffect(b)}</div>
        ${lock ? `<div class="small bad">需要城鎮建設 Lv ${b.lv}</div>` : full ? '' : `<div class="ins">${townCostHtml(c)}</div>`}</div>
        ${full ? '<span class="ok small">已滿</span>' : `<button class="btn sm" data-act="townBuild" data-id="${b.id}" ${lock || noLand || !G.townCanPay(c) ? 'disabled' : ''}>${noLand ? '沒有空地' : '建造'}</button>`}</div>`;
    }).join('')}</div>`;
    const donate = TOWN_DONATE.filter(([id]) => G.have(id) > 0);
    html += `<div class="sec-h">物資交流</div><div class="card"><b>捐贈倉庫物資</b> <span class="small dim">把材料轉成城鎮資源</span>
      ${donate.length ? `<div class="shop" style="margin-top:6px">${donate.map(([id, r, rate]) => `<div class="it">${ic(id, G.have(id))}<div class="info"><b>${I[id].name}</b><div class="d">1 個 → ${rate} ${TOWN_RES[r].name}</div></div><div class="row"><button class="btn sm" data-act="donate" data-id="${id}" data-n="10">×10</button><button class="btn sm" data-act="donate" data-id="${id}" data-n="999999">全部</button></div></div>`).join('')}</div>` : `<div class="small dim">倉庫中沒有可捐贈的物資。可捐：${TOWN_DONATE.map(([id]) => I[id].name).join('、')}</div>`}</div>
      <div class="card"><b>城鎮物資換購</b> <span class="small dim">用城鎮資源換取倉庫物品</span><div class="shop" style="margin-top:6px">${TOWN_TRADE.map(([r, cost, id, tlv, qty], i) => `<div class="it ${lv < tlv ? 'lock' : ''}">${ic(id)}<div class="info"><b>${I[id].name}</b>${I[id].cons ? `<div class="small dim">${esc(I[id].desc.split('。')[0])}</div>` : ''}<div class="d">${cost} ${TOWN_RES[r].name} → ${qty || 1} 個${lv < tlv ? `・<span class="bad">需 Lv ${tlv}</span>` : ''}</div></div><div class="row"><button class="btn sm" data-act="townTrade" data-i="${i}" data-n="1" ${lv < tlv ? 'disabled' : ''}>×1</button><button class="btn sm" data-act="townTrade" data-i="${i}" data-n="10" ${lv < tlv ? 'disabled' : ''}>×10</button></div></div>`).join('')}</div></div>`;
    const rwText = rw => [rw.orundum ? '合成玉 ' + rw.orundum : '', rw.gold ? '龍門幣 ' + fmt(rw.gold) : '', rw.coin ? '懸賞幣 ' + fmt(rw.coin) : '', rw.txp ? '城鎮經驗 ' + fmt(rw.txp) : '', ...Object.keys(rw.res || {}).map(r => TOWN_RES[r].name + ' ' + fmt(rw.res[r])), ...(rw.items || []).map(([id, n]) => I[id].name + ' ×' + n)].filter(Boolean).join('、');
    const reqHtml = t => t.req ? '<div class="d">' + t.req.map(([id, n], i) => { const p = Math.max(0, G.taskProg(t, i)); return `<span class="${p >= n ? 'ok' : ''}">${t.kind === 'items' ? I[id].name : t.kind === 'kill' ? E[id].name : t.kind === 'xp' ? SK[id].name + ' 經驗' : TOWN_B.find(b => b.id === id).name}：${fmt(Math.min(p, n))} / ${fmt(n)}</span>`; }).join('<br>') + '</div>' : '';
    const tt = tab.ttier || 'base', TT = R.TASK_TIERS, cs = G.casual();
    const tierDone = k => TOWN_TASKS.filter(x => x.tier === k && T.tasks[x.id]).length, tierAll = k => TOWN_TASKS.filter(x => x.tier === k).length;
    html += `<div class="sec-h">城鎮任務 <small>主線 ${Object.keys(T.tasks).length}/${TOWN_TASKS.length}・比照梅沃爾 Township Tasks：繳交的物品會被收走；擊破與經驗從任務系統開始後起算</small></div>
      <div class="tabs"><button class="${tt === 'base' ? 'on' : ''}" data-act="tab" data-key="ttier" data-v="base">建設目標 ${tierDone(-1)}/${tierAll(-1)}</button>${TT.map((x, i) => `<button class="${tt === String(i) ? 'on' : ''}" data-act="tab" data-key="ttier" data-v="${i}">${x.name} ${tierDone(i)}/${tierAll(i)}</button>`).join('')}<button class="${tt === 'casual' ? 'on' : ''}" data-act="tab" data-key="ttier" data-v="casual">隨機任務 ${cs.list.length}/5</button></div>`;
    if (tt === 'casual') {
      const rw = G.casualReward(), sk = G.casualSkipCost();
      html += `<div class="card small dim">每 5 小時派發一個隨機任務（最多同時 5 個，離線也會累積）。獎勵隨城鎮等級提升：目前每個任務 ${rwText(rw)}。下一個任務：${fmtT(Math.max(0, cs.next - Date.now()))} 後</div><div class="shop">${cs.list.length ? cs.list.map(c => { const ok = G.taskDone(c); return `<div class="it">${c.kind === 'kill' ? `<img src="${E[c.id].icon}" alt="">` : ic(c.id)}<div class="info"><b>${c.kind === 'kill' ? '擊破 ' + E[c.id].name + ' ×' + c.n : '繳交 ' + I[c.id].name + ' ×' + c.n}</b>${reqHtml(c)}</div><div class="row"><button class="btn sm ${ok ? 'pri' : ''}" data-act="claimCasual" data-id="${c.id2}" ${ok ? '' : 'disabled'}>${ok ? '領取' : '未達成'}</button><button class="btn sm" data-act="skipCasual" data-id="${c.id2}" title="略過需要 ${fmt(sk)} 龍門幣">略過</button></div></div>`; }).join('') : '<div class="small dim">目前沒有隨機任務。</div>'}</div>`;
    } else {
      const k = tt === 'base' ? -1 : +tt;
      html += `<div class="shop">${TOWN_TASKS.filter(x => x.tier === k).map(t => {
        const got = T.tasks[t.id], ok = !got && G.taskDone(t);
        return `<div class="it ${got ? 'done' : ''}"><img src="assets/avatar/${got ? 'trap_595_xb2otph2' : 'trap_587_xb2sqr'}.png" alt=""><div class="info"><b>${t.txt}</b>${got ? '' : reqHtml(t)}<div class="d">獎勵：${rwText(t.reward)}</div></div>
          ${got ? '<span class="ok small">已領取</span>' : `<button class="btn sm ${ok ? 'pri' : ''}" data-act="claim" data-id="${t.id}" ${ok ? '' : 'disabled'}>${ok ? '領取' : '未達成'}</button>`}</div>`;
      }).join('')}</div>`;
    }
    const cats = PETS.filter(p => p.buy);
    html += `<div class="sec-h">貓咪驛站 <small>蓋好貓咪驛站後可購買貓咪夥伴（比照梅沃爾 Malcs Cats）・目前 ${S.town.b.cats || 0} 座</small></div><div class="shop">${cats.map(p => { const own = S.pets[p.id], ok = lv >= p.buy.lv && (S.town.b.cats || 0) >= p.buy.n; return `<div class="it ${own ? 'done' : ok ? '' : 'lock'}"><img src="${p.icon}" alt=""><div class="info"><b>${p.name}</b><div class="d">${modText(p.mods)}</div><div class="small ${ok ? 'dim' : 'bad'}">需要城鎮 Lv ${p.buy.lv}、貓咪驛站 ${p.buy.n} 座・${fmt(p.buy.gold)} 龍門幣</div></div>${own ? '<span class="ok small">已擁有</span>' : `<button class="btn sm" data-act="buyPet" data-id="${p.id}" ${ok && S.gold >= p.buy.gold ? '' : 'disabled'}>購買</button>`}</div>`; }).join('')}</div>`;
    return html;
  }

  // 苗圃
  function renderFarming() {
    const S = G.S;
    let html = `<div class="card"><div class="row" style="justify-content:space-between"><div><b>營養液噴灑器</b>：持有 ${ic('compost', G.have('compost'), 's')}　爐渣 ${ic('ash', G.have('ash'), 's')}<div class="dim small">10 個爐渣 → 1 個營養液噴灑器（官方效果：種植槽掉落 ×1.5）。種植時使用：不會枯萎、收成 +50%。</div></div>
      <div class="row"><button class="btn sm" data-act="compost" data-n="1">製作 1</button><button class="btn sm" data-act="compost" data-n="10">製作 10</button><button class="btn pri sm" data-act="harvestAll">全部收成</button></div></div>
      <label class="chk"><input type="checkbox" id="useCompost" ${tab.compost !== false ? 'checked' : ''}> 種植時使用營養液噴灑器</label></div>`;
    for (const t in PLOTS) {
      const crops = FARM.filter(f => f.type === t);
      html += `<div class="sec-h">${PLOTS[t].name}<small>需 ${crops[0].seedQty} 個種苗／格</small></div><div class="plots">`;
      S.farm.plots[t].forEach((p, i) => {
        if (i >= S.farm.open[t]) {
          if (i === S.farm.open[t]) { const c = G.plotUnlockCost(t); html += `<div class="plot locked"><div class="dim">未開放</div><button class="btn sm" data-act="unlockPlot" data-t="${t}">開放（${fmt(c.gold)} 龍門幣・Lv ${c.lv}）</button></div>`; }
          return;
        }
        if (!p) {
          html += `<div class="plot"><div class="dim small">空地</div><div class="seeds">${crops.map(c => `<button class="seedbtn ${G.skillLv('farming') < c.lv || G.have(c.seed) < c.seedQty ? 'off' : ''}" data-act="plant" data-t="${t}" data-i="${i}" data-c="${c.id}" title="${c.name}（Lv ${c.lv}，${fmtT(c.time)}）">${ic(c.seed, G.have(c.seed), 's')}</button>`).join('')}</div></div>`;
        } else {
          const c = FARM.find(f => f.id === p.crop), ready = G.plotReady(p);
          html += `<div class="plot ${ready ? 'ready' : ''}"><div class="row">${ic(c.prod[0] in I ? c.prod[0] : c.seed, null, 's')}<b>${c.name}</b>${p.compost ? '<span class="tag2">噴灑器</span>' : ''}</div>
            <div class="bar"><i data-plotbar="${t}:${i}"></i></div><div class="small dim" data-plot="${t}:${i}"${ready ? ' data-done="1"' : ''}>${ready ? '可以收成' : fmtT(G.growTime(c) - (Date.now() - p.t0))}</div>
            ${ready ? `<button class="btn pri sm" data-act="harvest" data-t="${t}" data-i="${i}">收成</button>` : ''}</div>`;
        }
      });
      html += `</div><div class="dim small">可種：${crops.map(c => `${c.name}（Lv ${c.lv}・${fmtT(G.growTime(c))}・精通 ${G.masteryLv('farming', c.id)}・產出 ${I[c.prod[0]].name}）`).join('、')}</div>`;
    }
    return html;
  }
  // 演習
  function renderTraining() {
    const S = G.S, lv = G.skillLv('training'), cm = 1 - G.trainCostPct() / 100;
    let html = `<div class="card"><div class="row" style="justify-content:space-between"><div><b>演習路線</b><div class="dim small">依序演練已建造的關卡；建造後的被動效果永久生效（不需在演習中）。比照梅沃爾：關卡加成需前面每一關都已建造才生效；每建造同一關一次，材料費 −4%（最多 −40%）。</div></div>
      <button class="btn pri" data-act="train">${S.action && S.action.skill === 'training' ? '停止演習' : '開始演習'}</button></div></div><div class="obst">`;
    OBSTACLES.forEach((pair, slot) => {
      const lockLv = pair[0].lv, built = S.train.built[slot], open = !built || tab.obOpen === slot, bo = built && pair.find(o => o.id === built);
      const obCard = ob => `<div class="ob ${built === ob.id ? 'on' : ''}"><img src="${ob.icon}" alt=""><div class="info"><b>${ob.name}</b>
          <div class="small dim">${ob.time} 秒・${ob.xp} XP・${ob.gold} 龍門幣</div><div class="small acc">${modText(ob.mods)}</div>
          ${built === ob.id ? `<button class="btn sm" data-act="obOpen" data-slot="${slot}">${open ? '收起' : '更換（' + pair.length + ' 選 1）'}</button> <button class="btn sm red" data-act="destroy" data-slot="${slot}">拆除</button>` : `<div class="ins">${ob.cost.map(([m, n0]) => { const n = Math.ceil(n0 * (1 - G.trainCostPct(ob.id, true) / 100) * G.obCostMul(ob.id)); return `<span class="req ${G.have(m) >= n ? '' : 'bad'}">${ic(m, null, 's')}${n}</span>`; }).join('')}<span class="req ${S.gold >= Math.ceil(ob.buildGold * (1 - G.trainCostPct(ob.id) / 100)) ? '' : 'bad'}"><img src="assets/item/GOLD.png" style="width:22px;height:22px" alt="">${fmt(Math.ceil(ob.buildGold * (1 - G.trainCostPct(ob.id) / 100)))}</span></div>
          <button class="btn sm" data-act="build" data-id="${ob.id}" ${lv < lockLv ? 'disabled' : ''}>${built ? '改建' : '建造'}</button>`}</div></div>`;
      html += `<div class="oslot ${lv < lockLv ? 'lock' : ''}"><div class="sh">第 ${slot + 1} 關 <small>${lv < lockLv ? '需要 Lv ' + lockLv : built ? '已建造' : '未建造・' + pair.length + ' 選 1'}</small></div>
        ${bo ? obCard(bo) : ''}${open ? pair.filter(o => o !== bo).map(obCard).join('') : ''}</div>`;
    });
    html += '</div>';
    const full = OBSTACLES.every((_, s) => S.train.built[s]);
    html += `<div class="sec-h">被動支柱 <small>演習 99 級、10 關全部建造後可建；同時只能啟用一座，更換需重新付費</small></div><div class="obst"><div class="oslot ${lv < 99 || !full ? 'lock' : ''}"><div class="sh">支柱 <small>${lv < 99 ? '需要 Lv 99' : !full ? '需建造全部 10 關' : S.train.pillar ? '已啟用' : '未建造'}</small></div>
      ${R.PILLARS.map(p => `<div class="ob ${S.train.pillar === p.id ? 'on' : ''}"><img src="${p.icon}" alt="" style="width:56px;height:56px;object-fit:contain;background:#111215;padding:6px"><div class="info"><b>${p.name}</b><div class="small acc">${p.desc}</div>
        ${S.train.pillar === p.id ? '<span class="ok small">啟用中</span>' : `<div class="ins">${p.cost.map(([m, n]) => `<span class="req ${G.have(m) >= n ? '' : 'bad'}">${ic(m, null, 's')}${fmt(n)}</span>`).join('')}<span class="req ${S.gold >= Math.ceil(p.gold * cm) ? '' : 'bad'}"><img src="assets/item/GOLD.png" style="width:22px;height:22px" alt="">${fmt(Math.ceil(p.gold * cm))}</span></div>
        <button class="btn sm" data-act="pillar" data-id="${p.id}" ${lv < 99 || !full ? 'disabled' : ''}>建造</button>`}</div></div>`).join('')}</div></div>`;
    html += `<div class="sec-h">菁英支柱 <small>需先建好一般支柱；與一般支柱同時生效（梅沃爾資料片《使者王座》的 Elite Pillars）</small></div><div class="obst"><div class="oslot ${lv < 99 || !S.train.pillar ? 'lock' : ''}"><div class="sh">菁英支柱 <small>${!S.train.pillar ? '需先建造一般支柱' : S.train.elite ? '已啟用' : '未建造'}</small></div>
      ${R.ELITE_PILLARS.map(p => `<div class="ob ${S.train.elite === p.id ? 'on' : ''}"><img src="${p.icon}" alt="" style="width:56px;height:56px;object-fit:contain;background:#111215;padding:6px"><div class="info"><b>${p.name}</b><div class="small acc">${p.desc}</div>
        ${S.train.elite === p.id ? '<span class="ok small">啟用中</span>' : `<div class="ins">${p.cost.map(([m, n]) => `<span class="req ${G.have(m) >= n ? '' : 'bad'}">${ic(m, null, 's')}${fmt(n)}</span>`).join('')}<span class="req ${S.gold >= Math.ceil(p.gold * cm) ? '' : 'bad'}"><img src="assets/item/GOLD.png" style="width:22px;height:22px" alt="">${fmt(Math.ceil(p.gold * cm))}</span></div>
        <button class="btn sm" data-act="elitePillar" data-id="${p.id}" ${lv < 99 || !S.train.pillar ? 'disabled' : ''}>建造</button>`}</div></div>`).join('')}</div></div>`;
    return html;
  }
  // 塔羅
  function renderTarot() {
    const S = G.S;
    let html = `<div class="card small">持有 ${ic('stardust', G.have('stardust'), 's')} 流光之沙　${ic('golddust', G.have('golddust'), 's')} 事相結晶。<span class="dim">比照梅沃爾占星：每次解讀 5% 機率得到流光之沙、2% 機率得到事相結晶。每個牌陣 6 顆星：一般星在精通 1／40／80 解鎖，最多 8 級（流光之沙 10、20、40…）；特殊星在精通 20／60／99 解鎖，最多 5 級（事相結晶 50、100、200…）。逆位牌以倒置的牌面呈現。</span></div><div class="tarots">`;
    const star = (a, t, kd, j, txt, mm) => {
      const lv = t[kd][j] || 0, mx = G.tarotMax(kd), need = G.tarotNeed(kd, j), open = G.masteryLv('tarot', a.id) >= need, v0 = mm[Object.keys(mm)[0]];
      const shown = txt.replace(/\{v\}/g, lv * v0);
      return `<div class="tm ${kd === 'u' ? 'uq' : ''} ${open ? '' : 'mute'}"><span>${open ? shown : '精通 ' + need + ' 解鎖：' + txt.replace(/\{v\}/g, mx * v0) + '（滿級）'}</span><span class="lvdots">${'◆'.repeat(lv)}${'◇'.repeat(mx - lv)}</span>${open && lv < mx ? `<button class="btn sm" data-act="tarotUp" data-id="${a.id}" data-k="${kd}" data-j="${j}">${G.tarotCost(kd, lv)} ${kd === 's' ? '沙' : '結晶'}</button>` : ''}</div>`;
    };
    A.tarot.forEach(a => {
      const t = G.tarotState(a.id), on = S.action && S.action.skill === 'tarot' && S.action.id === a.id, lock = G.skillLv('tarot') < a.lv;
      html += `<div class="tarot ${on ? 'on' : ''} ${lock ? 'lock' : ''}"><button class="tcard" data-act="start" data-skill="tarot" data-id="${a.id}"><img src="${a.icon}" alt="" class="${a.rev ? 'rev' : ''}"><b>${a.name}</b><span class="small dim">${lock ? '需要 Lv ' + a.lv : 'Lv ' + a.lv + '・精通 ' + G.masteryLv('tarot', a.id)}</span><span class="small dim">${a.skills.map(k => SK[k].name).join('・')}</span>${on ? `<div class="bar pbar"><i data-prog="tarot:${a.id}"></i></div>` : ''}</button>
        <div class="tmods">${a.std.map(([txt, mm], j) => star(a, t, 's', j, txt, mm)).join('')}${a.uq.map(([txt, mm], j) => star(a, t, 'u', j, txt, mm)).join('')}</div></div>`;
    });
    return html + '</div>';
  }

  // ═════ 作戰 ═════
  function renderCombat() {
    const S = G.S, P = G.recalc(), c = S.combat;
    const e = c ? E[c.enemy] : null;
    const leader = S.squad[0];
    const type = P.type;
    const styles = type === 'melee' ? [['attack', '攻擊'], ['strength', '強度'], ['defence', '防禦']] : type === 'ranged' ? [['accurate', '精準'], ['rapid', '速射'], ['long', '遠距']] : [['magic', '標準'], ['defmagic', '防禦施法']];
    const foods = Object.keys(S.bank).filter(id => I[id].heal);
    const t = S.slayer.task;
    let html = `<h1 class="ph">作戰 <small>戰鬥等級 ${G.combatLevel()}</small></h1>
    <div class="fight">
      <div class="fighter" id="fP">
        <div class="who"><img src="${leader ? 'assets/avatar/' + leader + '.png' : 'assets/avatar/char_002_amiya.png'}" alt=""><div style="flex:1;min-width:0"><b>羅德島小隊</b> ${typeBadge(type)}<div class="small dim">${leader ? CLASS_PASSIVE[OPS[leader].cls] : '尚未編隊'}</div></div></div>
        <div class="bar hp"><i id="pHP"></i><span class="lbl" id="pHPt"></span></div>
        <div class="bar" style="margin-top:4px"><i id="pAtk" class="atkbar"></i></div><div class="small bad" id="pStatus"></div>
        <div class="style-sel" style="margin-top:8px">${styles.map(([k, n]) => `<button class="${P.style === k ? 'on' : ''}" data-act="style" data-v="${k}">${n}</button>`).join('')}</div>
        ${type === 'magic' ? `<div class="spells">${SPELLS.map(sp => `<button class="spell ${S.spell === sp.id && !P.ancient ? 'on' : ''} ${G.skillLv('arts') < sp.lv ? 'lock' : ''}" data-act="spell" data-id="${sp.id}" title="${sp.name}：Lv ${sp.lv}，最大傷害 ${sp.max}"><img src="${sp.icon}" alt=""><span>${sp.name}</span><span class="ins">${sp.runes.map(([r, n]) => ic(r, n, 's')).join('')}</span></button>`).join('')}</div>
          <div class="small dim" style="margin:6px 0 2px">古代源石技藝（固定傷害，不受加成影響；不能搭配弱化術式、武器特殊攻擊無效；需通關指定地城）${P.ancient ? '：<b class="acc">' + P.ancient.name + '</b>・' + P.ancient.desc : ''}</div><div class="spells">${R.ANCIENT.map(an => `<button class="spell ${S.ancient === an.id ? 'on' : ''} ${G.ancientOk(an) ? '' : 'lock'}" data-act="ancient" data-id="${an.id}" title="${an.name}：Lv ${an.lv}・${an.desc}・需通關「${G.dgById(an.dg).name}」${an.n} 次（目前 ${S.dungeons[an.dg] || 0} 次）"><img src="${an.icon}" alt=""><span>${an.name}</span><span class="ins">${an.runes.map(([r, n]) => ic(r, n, 's')).join('')}</span></button>`).join('')}</div>
          ${[['弱化術式', CURSES, 'curse', S.curse, '每 3 次攻擊施放一次'], ['增益術式', AURAS, 'aura', S.aura, '每次攻擊消耗結晶']].map(([h, list, k, cur, note]) => `<div class="small dim" style="margin:6px 0 2px">${h}（${note}，再點一次取消）${cur ? '：<b class="acc">' + list.find(x => x.id === cur).name + '</b>・' + list.find(x => x.id === cur).desc : ''}</div><div class="spells">${list.map(x => `<button class="spell ${cur === x.id ? 'on' : ''} ${G.skillLv('arts') < x.lv ? 'lock' : ''}" data-act="${k}" data-id="${x.id}" title="${x.name}：Lv ${x.lv}，${x.desc}"><img src="${x.icon}" alt=""><span>${x.name}</span><span class="ins">${x.runes.map(([r, n]) => ic(r, n, 's')).join('')}</span></button>`).join('')}</div>`).join('')}` : ''}
        <div class="stats">
          <span>攻擊間隔 <b>${sec(P.interval)}</b></span><span>最大傷害 <b>${e ? G.playerMaxHit(e) : P.maxHit}</b></span>
          <span>命中值 <b>${fmt(P.acc)}</b></span><span>命中率 <b>${e ? pct(G.playerHitChance(e)) : '—'}</b></span>
          <span>閃避 <b>${fmt(P.evaMelee)}</b></span><span>技藝閃避 <b>${fmt(P.evaMagic)}</b></span>
          <span>傷害減免 <b>${P.dr}%</b></span><span>指揮點數 <b data-prayer>${fmt(S.prayer)}</b></span>
        </div>
        <div class="row" style="margin-top:8px">
          ${[0, 1, 2].map(i => { const f = (S.foods || [])[i]; return `<span class="foodslot ${(S.foodSlot || 0) === i ? 'on' : ''}" role="button" tabindex="0" data-act="foodSlot" data-i="${i}" title="料理欄 ${i + 1}">${f ? ic(f, G.have(f), 's') + '<span class="small">+' + G.foodHeal(f) + '</span><span class="x" role="button" data-act="foodOff" data-i="' + i + '" title="卸下">×</span>' : '<span class="small dim">空</span>'}</span>`; }).join('')}
          <select id="foodSel" aria-label="放入料理"><option value="">放入料理到目前欄位…</option>${foods.map(id => `<option value="${id}">${I[id].name}（+${G.foodHeal(id)}）×${fmt(G.have(id))}</option>`).join('')}</select>
          <button class="btn sm" data-act="eat">進食</button>
          <span class="small dim">自動進食：生命 &lt; ${Math.round(G.autoEatThreshold() * 100)}%</span>
        </div>
        ${S.tactics.length ? `<div class="row small" style="margin-top:6px">戰術：${S.tactics.map(id => { const tc = TACTICS.find(x => x.id === id); return `<span class="potchip"><img src="${tc.icon}" alt="">${tc.name}</span>`; }).join('')}</div>` : ''}
        ${S.pot.combat ? `<div class="row small" style="margin-top:6px"><span class="potchip">${ic(S.pot.combat.id, null, 's')}${I[S.pot.combat.id].txt}・剩 ${S.pot.combat.charges}</span></div>` : ''}
      </div>
      <div class="fighter" id="fE">${e ? `
        <div class="who"><img src="${e.icon}" alt=""><div style="flex:1"><b>${e.name}</b> ${typeBadge(e.type)}<div class="small dim">Lv ${e.lv}${c.event ? '・「黑暗降臨」第 ' + S.event.round + '/' + R.EVENT.rounds + ' 輪・第 ' + (c.idx + 1) + '/' + S.event.q.length + ' 戰' + (c.evArea ? '（' + AREAS.find(a => a.id === c.evArea).name + '）' : '') : c.dungeon ? (G.dgById(c.dungeon).sh ? '・據點「' : '・地城「') + G.dgById(c.dungeon).name + '」第 ' + (c.idx + 1) + '/' + (c.queue || G.dgById(c.dungeon).enemies).length + ' 戰' : ''}</div></div>
          <button class="btn red sm" data-act="stop">撤退</button></div>
        ${c.pause === 'boss' ? `<div class="card" style="border-color:var(--gold);margin:6px 0"><b>首領階段即將開始</b><div class="small">${e.name} 只會受到<b>${typeName(e.type)}</b>傷害。戰鬥已暫停，可先切換裝備組、戰術與料理，準備好再開始。</div><button class="btn pri sm" data-act="resume" style="margin-top:6px">開始首領階段</button></div>` : ''}${e.styleLock && c.pause !== 'boss' ? `<div class="small warn">只受${typeName(e.type)}傷害</div>` : ''}
        <div class="bar hp e"><i id="eHP"></i><span class="lbl" id="eHPt"></span></div>
        <div class="bar" style="margin-top:4px"><i id="eAtk" class="atkbar e"></i></div><div class="small acc" id="eStatus"></div>
        <div class="stats"><span>最大傷害 <b>${G.enemyMaxHit(e)}</b></span><span>命中率 <b>${pct(G.enemyHitChance(e))}</b></span><span>攻擊間隔 <b>${e.interval} 秒</b></span><span>相剋 <b>${['劣勢', '—', '優勢'][G.triangle(type, e.type) + 1]}</b></span></div>${espHtml(e)}
        <div class="clog" id="clog"></div>` : `<div class="dim" style="padding:20px 0;text-align:center">尚未出擊。從下方選擇作戰區域與敵人。<br><span class="small">相剋：近戰 → 遠程 → 法術 → 近戰</span></div>`}
      </div>
    </div>`;
    // 裝備
    const nSets = G.eqSetCount();
    html += `<div class="sec-h">裝備模組 <small>點欄位更換・<span class="bad">陣亡時有機率隨機遺失一件模組</span>${nSets > 1 ? '' : '・商店可購買額外裝備組'}</small></div>${nSets > 1 ? `<div class="row" style="margin-bottom:6px">${Array.from({ length: nSets }, (_, i) => `<button class="btn sm ${i === S.eqSet ? 'pri' : ''}" data-act="eqset" data-i="${i}">裝備組 ${i + 1}</button>`).join('')}</div>` : ''}<div class="equip">${Object.keys(GEAR_SLOTS).map(s => {
      const id = S.equip[s];
      return `<button class="eslot" data-act="slot" data-slot="${s}">${id ? ic(id, s === 'quiver' ? S.qn[S.eqSet] || 0 : s === 'consumable' ? S.cn[S.eqSet] || 0 : null) : '<span class="ic empty"></span>'}<span class="small">${GEAR_SLOTS[s]}</span><span class="small dim">${id ? I[id].name : '空'}</span></button>`;
    }).join('')}</div>`;
    if (S.dungeons.dgE > 0) html += `<div class="row" style="margin-top:6px"><button class="eslot" data-act="passiveSlot">${S.passive ? ic(S.passive) : '<span class="ic empty"></span>'}<span class="small">戰鬥被動欄</span><span class="small dim">${S.passive ? I[S.passive].name : '空'}</span></button><span class="small dim">只取模組的被動效果，不計數值（比照梅沃爾王庭之霧解鎖的 Combat Passive Slot）</span></div>`;
    html += `<div class="sec-h">召喚物 <small>每次攻擊消耗 1 次協議</small></div>` + famPanel();
    // 戰利品
    html += `<div class="sec-h">戰利品 <small>${S.loot.length}/${G.LOOT_CAP} ${G.mod('autoLoot') ? '・拾荒項鍊：自動拾取' : ''}${G.upg('lootStack') ? '・可堆疊' : '・超過 ' + G.LOOT_CAP + ' 格時最舊的會消失'}</small></div>
      <div class="card"><div class="grid-items loot">${S.loot.length ? S.loot.map(([id, n]) => `<div class="slot">${ic(id, n)}</div>`).join('') : '<span class="dim small" style="grid-column:1/-1">尚無戰利品。陣亡時未拾取的戰利品會遺失。</span>'}</div>
      ${S.loot.length ? '<button class="btn pri sm" data-act="lootAll" style="margin-top:8px">全部拾取</button>' : ''}</div>`;
    if (t) html += `<div class="card small">懸賞任務：${E[t.enemy].name} 剩 <b>${t.left}</b> 隻（${SLAYER_TIERS[t.tier].name}）<button class="btn sm" data-act="fight" data-id="${t.enemy}">前往</button></div>`;
    // 區域
    const cats = ['主線作戰', '芯片與強敵', '懸賞區域', '地城', '據點'];
    html += tabsHtml('combatArea', cats);
    if (tab.combatArea === '據點') {
      const own = S.enh.own, eq = S.enh.eq, ENHS = R.ENH;
      const enhName = id => { const en = ENHS.find(x => x.id === id); return en ? en.name : ''; };
      html += `<div class="card small dim">比照梅沃爾「據點」：固定敵人、三種難度。據點敵人造成<b class="bad">純粹傷害</b>（無視傷害減免）。通關標準／強化難度必得一枚該難度的強化元件（重複的換成龍門幣）；進入強化難度需裝備同一據點的三枚標準元件，卓越難度需三枚強化元件。卓越難度有 1% 機率得到卓越元件（可放任一欄），也只有卓越難度會出現夥伴。</div>`;
      html += `<div class="sec-h">強化元件欄 <small>●／▲／■ 各放入對應欄位，卓越元件◆ 可放任一欄</small></div><div class="row" style="gap:8px;flex-wrap:wrap">${[0, 1, 2].map(k => `<div class="card" style="flex:1;min-width:180px;margin:0"><b>${['左欄 ●', '中欄 ▲', '右欄 ■'][k]}</b><div class="small">${eq[k] ? enhName(eq[k]) + `<div class="dim">${ENHS.find(x => x.id === eq[k]).desc}</div><button class="btn sm" data-act="enhOff" data-i="${k}">卸下</button>` : '<span class="dim">空</span>'}</div></div>`).join('')}</div>`;
      html += R.STRONGHOLDS.map(s => {
        const mine = ENHS.filter(x => x.sh === s.id);
        return `<div class="sec-h">${s.name}<small>夥伴：${S.pets[s.pet] ? s.petName : '？？？'}</small></div><div class="enemies">${R.SH_TIER.map((tt, t) => {
          const run = G.dgById(s.id + ':' + t), why = G.shLock(s.id, t), n = S.dungeons[run.id] || 0, boss = E[run.enemies[run.enemies.length - 1]];
          return `<div class="enemy ${why ? 'lock' : ''} ${c && c.dungeon === run.id ? 'on' : ''}"><img src="${s.icon}" alt=""><div class="info"><b>${tt.name}</b><br>${run.enemies.length} 戰・首領 Lv ${boss.lv}（生命 ${fmt(boss.hp)}、最大傷害 ${boss.maxHit}）・通關 ${n} 次<br>${n ? '' : '首次通關：合成玉 ' + run.firstClear + '、尋訪憑證<br>'}${why ? `<span class="bad">${why}</span>` : ''}</div><button class="btn sm" data-act="shStart" data-id="${s.id}" data-i="${t}" ${why ? 'disabled' : ''}>進入</button></div>`;
        }).join('')}</div><div class="small" style="margin:4px 0 10px">${mine.map(en => `<span class="chip ${own[en.id] ? '' : 'dim'}" style="display:inline-block;margin:2px 6px 2px 0">${own[en.id] ? `<button class="btn sm ${eq.includes(en.id) ? 'pri' : ''}" data-act="enhOn" data-id="${en.id}" title="${esc(en.desc)}">${en.name.replace(s.name + '・', '')}</button> <span class="dim">${en.desc}</span>` : `${en.name.replace(s.name + '・', '')}：？？？`}</span>`).join('<br>')}</div>`;
      }).join('');
    } else if (tab.combatArea === '地城') {
      html += `<div class="enemies">${DUNGEONS.map(d => {
        const ok = G.dungeonUnlocked(d), n = S.dungeons[d.id] || 0, pet = PETS.find(p => p.id === d.pet);
        return `<div class="enemy ${ok ? '' : 'lock'} ${c && c.dungeon === d.id ? 'on' : ''}"><img src="${d.icon}" alt=""><div class="info"><b>${d.name}</b>${d.side ? ' <span class="small dim">支線</span>' : ''}${d.dyn === 'mist' ? '<br><span class="small">' + d.poolN + ' 隻隨機「受侵蝕」高階敵人＋三個首領階段（每階段只受單一攻擊類型傷害，開始前會暫停讓你換裝）</span><br>' : ''}${d.dyn === 'mist' ? d.poolN + d.enemies.length : d.enemies.length} 戰・推薦 Lv ${E[d.enemies[d.enemies.length - 1]].lv}・通關 ${n} 次<br>${n ? '' : '首次通關：合成玉 ' + d.firstClear + '、尋訪憑證' + (d.mist ? '、解鎖戰鬥被動欄' : '') + '<br>'}${d.gold ? '通關：龍門幣 ' + fmt(d.gold[0]) + (d.gold[1] > d.gold[0] ? '～' + fmt(d.gold[1]) : '') + (d.chest ? '、' + I[d.chest].name : '') + '<br>' : ''}${d.god ? '敵人掉落' + I['gs_' + d.god].name + '<br>' : ''}${ok ? '' : `<span class="bad">${d.slayerLv && G.skillLv('bounty') < d.slayerLv ? '需懸賞 ' + d.slayerLv : d.combatLv && G.combatLevel() < d.combatLv ? '需戰鬥等級 ' + d.combatLv : '需先通關「' + G.dgById(d.prev).name + '」'}</span><br>`}${d.pet ? '夥伴：' + (S.pets[d.pet] ? pet.name : '？？？') + (d.petAt ? '（通關 ' + d.petAt + ' 次必得）' : '') : ''}</div>
          <button class="btn sm" data-act="dungeon" data-id="${d.id}" ${ok ? '' : 'disabled'}>進入</button></div>`;
      }).join('')}</div>` + eventHtml();
    } else {
      const areas = AREAS.filter(a => tab.combatArea === '主線作戰' ? /^a\d/.test(a.id) : tab.combatArea === '芯片與強敵' ? ['chip', 'elite'].includes(a.id) : a.kind === 'slayer');
      html += areas.map(a => `<div class="sec-h">${a.name}<small>${a.sub}</small></div><div class="enemies">${a.enemies.map(id => enemyCard(E[id], a)).join('')}</div>`).join('');
    }
    return html;
  }
  function espHtml(e) {
    const sp = e.sp || [], pa = e.pas || [];
    if (!sp.length && !pa.length) return '';
    return `<div class="small esp" style="margin-top:6px">${sp.map(s => `<div><b>⚔ ${s.name}</b> <span class="dim">${s.desc}</span></div>`).join('')}${pa.map(p => `<div><b class="acc">◆ ${p.name}</b> <span class="dim">${p.desc}</span></div>`).join('')}</div>`;
  }
  function enemyCard(e, a) {
    const S = G.S, on = S.combat && S.combat.enemy === e.id && !S.combat.dungeon;
    const why = G.canFight(e.id);
    return `<div class="enemy ${on ? 'on' : ''} ${why ? 'lock' : ''}"><img src="${e.icon}" alt="" loading="lazy"><div class="info"><b>${e.name}${e.boss ? ' <span class="tag2">首領</span>' : e.elite ? ' <span class="tag2">精英</span>' : ''}</b>
      Lv ${e.lv} ${typeBadge(e.type)}・生命 ${fmt(e.hp)}<br>對你最大傷害 ${G.enemyMaxHit(e)}・你的命中 ${pct(G.playerHitChance(e))}<br>${(e.sp || []).length || (e.pas || []).length ? '<span class="small dim" title="' + esc((e.sp || []).map(s => s.name + '：' + s.desc).concat((e.pas || []).map(p => p.name + '：' + p.desc)).join('\n')) + '">特殊：' + (e.sp || []).map(s => s.name).concat((e.pas || []).map(p => p.name)).join('、') + '</span><br>' : ''}擊破 ${fmt(S.kills[e.id] || 0)}${S.slayer.task && S.slayer.task.enemy === e.id ? ' <span class="acc">懸賞目標</span>' : ''}</div>
      <div class="row"><button class="btn sm" data-act="fight" data-id="${e.id}" ${why ? 'disabled title="' + why + '"' : ''}>${on ? '作戰中' : '出擊'}</button><button class="btn sm" data-act="drops" data-id="${e.id}">掉落</button></div></div>`;
  }
  // 梅沃爾「掉落」：顯示敵人的掉落表
  function dropsModal(id) {
    const e = E[id], ar = G.areaOf(e.base || e.id), loot = e.loot || (ar && ar.loot) || [], rate = e.dropRate != null ? e.dropRate : 0.75, tot = loot.reduce((s, x) => s + x[1], 0);
    const row = (x, p, q) => `<div class="row">${ic(x, null, 's')}<span style="flex:1">${I[x].name}${q ? ' ×' + q : ''}</span><b>${p}</b></div>`;
    openModal(`<h2>${e.name} 的掉落</h2><div class="small dim">擊破必得骨類；其餘戰利品有 ${pct(rate)} 機率從下表抽一件。地城中的敵人（據點除外）不掉一般戰利品，只在通關時給獎勵。</div>
      <div class="card">${e.bone ? row(e.bone, '100%') : ''}${e.shard ? row(e.shard[0], '100%', e.shard[1] + '～' + e.shard[2]) : ''}${loot.map(([x, w, a, b]) => row(x, (rate * w / tot * 100).toFixed(2) + '%', a === b ? a : a + '～' + b)).join('')}${ar && ar.rec ? row(ar.rec[0], (ar.rec[1] * 100).toFixed(2) + '%') : ''}</div>
      <button class="btn" data-act="close">關閉</button>`);
  }
  function passiveModal() {
    const S = G.S, list = Object.keys(S.bank).filter(id => G.passiveOk(id));
    openModal(`<h2>戰鬥被動欄</h2><div class="small dim">放入的模組只提供被動效果（首飾的被動、神殿套組的附加效果等），不計命中、力量等數值；不能放主武器、斗篷、手套、彈藥與消耗品。</div>
      ${S.passive ? `<div class="card">目前：${ic(S.passive)} ${I[S.passive].name}<div class="small dim">${gearLine(S.passive)}</div><button class="btn sm" data-act="passiveSet" data-id="">取下</button></div>` : ''}
      ${list.length ? list.map(id => `<div class="row card">${ic(id, G.have(id))}<div style="flex:1;min-width:0"><b>${I[id].name}</b><div class="small dim">${gearLine(id)}</div></div><button class="btn sm pri" data-act="passiveSet" data-id="${id}">放入</button></div>`).join('') : '<div class="dim">倉庫中沒有具備被動效果的模組。</div>'}
      <button class="btn" data-act="close">關閉</button>`);
  }
  function slotModal(slot) {
    const S = G.S;
    const list = Object.keys(S.bank).filter(id => I[id].gear && I[id].gear.slot === slot).sort((a, b) => I[b].gear.tier - I[a].gear.tier);
    openModal(`<h2>${GEAR_SLOTS[slot]}</h2>
      ${S.equip[slot] ? `<div class="card">目前：${ic(S.equip[slot])} ${I[S.equip[slot]].name}<div class="small dim">${gearLine(S.equip[slot])}</div><button class="btn sm" data-act="unequip" data-slot="${slot}">卸下</button></div>` : ''}
      ${list.length ? list.map(id => `<div class="row card">${ic(id, G.have(id))}<div style="flex:1;min-width:0"><b>${I[id].name}</b><div class="small dim">${gearLine(id)}</div></div><button class="btn sm pri" data-act="equip" data-id="${id}">裝備</button></div>`).join('') : '<div class="dim">倉庫中沒有此欄位的裝備。' + ({ cape: '技能斗篷可在商店購買（技能 99 級）。', gloves: '技能手套可在商店購買。', amulet: '可在「模組工坊」的「首飾」製作。', ring: '可在「模組工坊」的「首飾」製作。', quiver: '彈藥可在「彈藥加工」製作；狙擊攻擊每次消耗 1 發。', consumable: '消耗品可在「城鎮建設」的交易所換取；進行對應動作時每次消耗 1 個。' }[slot] || '可在「模組工坊」打造。') + '</div>'}
      <button class="btn" data-act="close">關閉</button>`);
  }

  // ═════ 突襲演習 ═════
  function raidOptHtml(o, i) {
    let body;
    if (o.kind === 'gear') body = `${ic(o.id)}<div style="flex:1;min-width:0"><b>${I[o.id].name}</b><div class="small dim">${gearLine(o.id).replace(/・需[^・]+/, '')}</div></div>`;
    else if (o.kind === 'food') body = `<img class="aic" src="${R.RAID.foodIcon}" alt=""><div style="flex:1"><b>蜜餅 ×${o.n}</b><div class="small dim">每個回復 ${o.heal}（比目前好就替換，否則增加數量）</div></div>`;
    else body = `<div style="flex:1">${o.set.map(([k, v, txt]) => `<div class="${v > 0 === !/^e/.test(k) ? 'ok' : 'bad'}">${txt}</div>`).join('')}</div>`;
    return `<button class="card row" style="text-align:left;width:100%" data-act="raidPick" data-i="${i}">${body}</button>`;
  }
  function renderRaid() {
    const S = G.S, r = S.raid, up = S.raidUp || {};
    let html = `<h1 class="ph">突襲演習 <small>比照梅沃爾 Golbin Raid・演習信用 <b>${fmt(S.raidCoins || 0)}</b>・最佳紀錄 ${S.raidBest || 0} 波</small></h1>`;
    if (!r) {
      html += `<div class="card"><div class="small dim">公平模式：所有作戰等級從 1 開始，每清完一波 +1；不使用本體的裝備、合劑、召喚物與夥伴加成。雙方攻擊速度 ×2，自動進食固定為二階。每清完一波可從隨機選項中挑一件模組或一批蜜餅；普通／困難難度在開始與每 10 波時選一組正負修正。陣亡或撤退時依完成波數獲得演習信用（第 3 波起）。<br>突襲期間其他技能暫停，結束後會補算這段時間的進度。</div>
        <div class="row" style="margin-top:8px">${R.RAID.diffs.map(d => `<button class="btn pri" data-act="raidStart" data-i="${d.id}">${d.name}<span class="small">（信用 ×${d.coin}・敵人生命 ×${d.hp}）</span></button>`).join('')}</div></div>`;
    } else {
      const p = G.raidP();
      html += `<div class="card"><div class="row" style="justify-content:space-between"><b>${R.RAID.diffs[r.diff].name}・第 ${r.wave + 1} 波（作戰等級 ${r.lv}）・本波剩 ${r.left} 名</b><span><button class="btn sm" data-act="raidPause">${r.paused ? '繼續' : '暫停'}</button> <button class="btn sm red" data-act="raidQuit">撤退</button></span></div>
        <div class="small dim">擊破 ${r.kills}・目前可得信用 ${fmt(G.raidCoins(r.wave, r.diff))}・蜜餅 ${r.food}（每個回復 ${r.heal}）</div></div>`;
      if (r.choice) html += `<div class="sec-h">${r.choice[0].kind === 'mod' ? '選擇一組修正' : '第 ' + r.wave + ' 波完成：選擇一項'}</div>${r.choice.map(raidOptHtml).join('')}`;
      html += `<div class="fight"><div class="side"><b>羅德島小隊</b><div class="bar hp"><i id="rpHP"></i></div><div class="small" id="rpHPt"></div><div class="bar atk"><i id="rpAtk"></i></div>
          <div class="small dim">${TYPE_NAME[p.type]}・命中 ${fmt(p.acc)}・最大傷害 ${p.maxHit}・閃避 ${fmt(p.eva)}・減傷 ${p.dr}%</div></div>
        <div class="side">${r.e ? `<b><img src="${r.e.icon}" style="width:28px;height:28px;vertical-align:middle" alt=""> ${r.e.name} Lv ${r.e.lv}</b>` : '<b>…</b>'}<div class="bar hp e"><i id="reHP"></i></div><div class="small" id="reHPt"></div><div class="bar atk"><i id="reAtk"></i></div>
          ${r.e ? `<div class="small dim">${TYPE_NAME[r.e.type]}・最大傷害 ${r.e.maxHit}</div>` : ''}</div></div>
        <div class="card small" id="raidLog"></div>
        <div class="sec-h">突襲裝備</div><div class="equip">${Object.keys(GEAR_SLOTS).filter(s => !['cape', 'gloves', 'quiver', 'consumable'].includes(s)).map(s => `<div class="eslot">${r.eq[s] ? ic(r.eq[s]) : '<span class="ic empty"></span>'}<span class="small">${GEAR_SLOTS[s]}</span><span class="small dim">${r.eq[s] ? I[r.eq[s]].name : s === 'weapon' ? '制式短刀' : '空'}</span></div>`).join('')}</div>
        ${r.mods.length ? `<div class="small dim">修正：${r.mods.map(([k, v]) => (R.RAID.pos.concat(R.RAID.neg).find(x => x[0] === k && x[1] === v) || [, , k])[2]).join('、')}</div>` : ''}`;
    }
    html += `<div class="sec-h">演習商店 <small>只影響突襲演習</small></div><div class="shop">${R.RAID.shop.map(u => { const n = up[u.id] || 0, c = u.price(n); return `<div class="it">${u.item ? ic(u.item) : `<img src="${u.pet ? 'assets/avatar/' + u.pet + '.png' : R.RAID.coinIcon}" alt="">`}<div class="info"><b>${u.name}</b> ${u.item ? '' : `<span class="small dim">${n}/${u.max}</span>`}<div class="d">${u.desc}</div></div>${n >= u.max ? '<span class="ok small">已購買</span>' : `<button class="btn sm" data-act="raidBuy" data-id="${u.id}" ${(S.raidCoins || 0) < c ? 'disabled' : ''}>${fmt(c)}</button>`}</div>`; }).join('')}</div>`;
    return html;
  }

  // ═════ 指揮 ═════
  function renderCommand() {
    const S = G.S;
    const bones = ['bone1', 'bone2', 'bone3'];
    return skillHead('command') + `<div class="card"><b>指揮點數：<span data-prayer>${fmt(S.prayer)}</span></b><div class="dim small">擊破敵人會掉落識別物。收容識別物可獲得指揮點數與經驗；作戰中每次攻擊依啟用的戰術消耗點數。比照梅沃爾：最多同時啟用 2 個戰術；指揮經驗 = 每點傷害 1/30 × 啟用中戰術的點數合計。紀念章（模組工坊製作，以聖化術式加持）可換取大量指揮點數。</div>
      <div class="acts" style="margin-top:10px">${bones.map(id => `<div class="act">${ic(id, G.have(id))}<b>${I[id].name}</b><div class="meta">每個：點數 +${I[id].prayer}・經驗 +${I[id].cmdXp}</div>
      <div class="row"><button class="btn sm" data-act="bury" data-id="${id}" data-n="1">收容 1</button><button class="btn sm" data-act="bury" data-id="${id}" data-n="10">收容 10</button><button class="btn sm" data-act="bury" data-id="${id}" data-n="999999">全部</button></div></div>`).join('')}</div></div>
      <div class="sec-h">戰術 <small>每次攻擊消耗 ${G.tacticCost()} 點</small></div>
      <div class="acts">${TACTICS.map(tc => { const on = S.tactics.includes(tc.id), lock = G.skillLv('command') < tc.lv; return `<button class="act ${on ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="tactic" data-id="${tc.id}"><div class="top"><img class="aic" src="${tc.icon}" alt=""><div><div class="nm">${tc.name} ${tc.style ? typeBadge(tc.style) : ''}</div><div class="meta">${tc.style && on && tc.style !== G.combatType() ? '<span class="bad">目前攻擊類型不符，無效果</span>・' : ''}${lock ? '<span class="bad">需要 Lv ' + tc.lv + '</span>' : 'Lv ' + tc.lv + '・每次攻擊 ' + tc.cost + ' 點'}</div></div></div><div class="meta acc">${tc.desc}</div></button>`; }).join('')}</div>`;
  }
  // ═════ 懸賞 ═════
  function renderBounty() {
    const S = G.S, t = S.slayer.task;
    return skillHead('bounty') + `<div class="card">${t ? `<div class="row"><img src="${E[t.enemy].icon}" style="width:56px;height:56px;object-fit:contain" alt=""><div style="flex:1"><b>目前懸賞：${E[t.enemy].name}</b><div>剩餘 <b class="acc">${t.left}</b> 隻・難度 ${SLAYER_TIERS[t.tier].name}・每隻賞金 ${SLAYER_TIERS[t.tier].coin}</div></div><button class="btn pri sm" data-act="fight" data-id="${t.enemy}">前往作戰</button></div>` : '<div class="dim">目前沒有懸賞任務。</div>'}
      <div class="row" style="margin-top:10px">${t ? `<button class="btn sm pri" data-act="extendTask" ${G.have('bounty') < SLAYER_TIERS[t.tier].ext ? 'disabled' : ''}>延長任務（+${(t.tier + 1) * 10 + Math.floor(G.skillLv('bounty') / 5)} 隻・${SLAYER_TIERS[t.tier].ext} 賞金）</button>` : ''}${SLAYER_TIERS.map((tt, i) => `<button class="btn sm" data-act="task" data-i="${i}" ${G.skillLv('bounty') < tt.sreq || G.have('bounty') < tt.cost ? 'disabled' : ''}>${t ? '更換' : '接取'}${tt.name}懸賞（懸賞 ${tt.sreq}+・${tt.cost ? fmt(tt.cost) + ' 賞金' : '免費'}）</button>`).join('')}</div>
      ${G.upg('autoFight') ? `<div class="row small" style="margin-top:6px"><button class="btn sm ${S.opts.autoFight !== false ? 'pri' : ''}" data-act="autoFightTgl">自動懸賞作戰：${S.opts.autoFight !== false ? '開' : '關'}</button></div>` : ''}<div class="small dim" style="margin-top:6px">合約賞金：${ic('bounty', G.have('bounty'), 's')}　懸賞等級提升後可進入「懸賞區域」與高階地城。比照梅沃爾：接取、更換或延長懸賞都要付合約賞金（簡易免費；完成後自動接續同階任務不收費）。</div></div>
      <div class="sec-h">懸賞商店</div><div class="shop">${BOUNTY_SHOP.map(b => `<div class="it">${b.item ? ic(b.id) : `<img src="${b.icon}" alt="">`}<div class="info"><b>${b.name}</b><div class="d">${b.desc || I[b.id].desc || ''}</div><div class="small">價格：${b.price} 賞金</div></div><button class="btn sm" data-act="bountyBuy" data-id="${b.id}" ${b.once && G.upg(b.id) ? 'disabled' : ''}>${b.once && G.upg(b.id) ? '已購買' : '兌換'}</button></div>`).join('')}</div>`;
  }

  // ═════ 倉庫 ═════
  const BANK_TABS = 9;
  const SORTS = { cat: '類別', value: '總價值', name: '名稱', qty: '數量' };
  function renderBank() {
    const S = G.S, ids = Object.keys(S.bank), bt = +(tab.btab || 0), sort = S.opts.bankSort || 'cat', sel = tab.sel || (tab.sel = new Set());
    let value = 0; ids.forEach(id => value += G.sellPrice(id) * S.bank[id]);
    const tabOf = id => Math.min(BANK_TABS - 1, S.bankTab[id] || 0);
    const cnt = Array(BANK_TABS).fill(0); ids.forEach(id => cnt[tabOf(id)]++);
    const catOrder = Object.keys(CATS);
    const cmp = { cat: (a, b) => catOrder.indexOf(I[a].cat) - catOrder.indexOf(I[b].cat), value: (a, b) => (I[b].sell || 0) * S.bank[b] - (I[a].sell || 0) * S.bank[a], name: (a, b) => I[a].name.localeCompare(I[b].name, 'zh-Hant'), qty: (a, b) => S.bank[b] - S.bank[a] }[sort];
    const sorted = ids.slice().sort(cmp);
    const slot = id => `<button class="slot${S.bankLock[id] ? ' locked' : ''}${sel.has(id) ? ' sel' : ''}" data-act="${tab.sellMode ? 'bsel' : 'item'}" data-id="${id}" data-t="${tabOf(id)}" data-name="${esc(I[id].name)}">${ic(id)}<span class="n" data-have="${id}">${fmt(S.bank[id])}</span>${S.bankLock[id] ? '<span class="lock">鎖</span>' : ''}</button>`;
    let html = `<h1 class="ph">倉庫 <small>${G.bankUsed()} / ${G.bankMax()} 格・總值 ${fmt(value)} 龍門幣</small></h1>
      <div class="bank-tools"><input id="bankSearch" type="search" placeholder="搜尋物品（跨分頁）" value="${esc(tab.bankQ || '')}" autocomplete="off">
      <select id="bankSort">${Object.keys(SORTS).map(k => `<option value="${k}" ${k === sort ? 'selected' : ''}>排序：${SORTS[k]}</option>`).join('')}</select>
      <button class="btn sm ${tab.sellMode ? 'pri' : ''}" data-act="sellMode">${tab.sellMode ? '結束出售模式' : '出售模式'}</button></div>
      <div class="btabs">${cnt.map((n, i) => `<button class="btn sm ${i === bt ? 'pri' : ''}" data-act="btab" data-t="${i}">${i ? i + 1 : '主分頁'} <span class="dim">${n}</span></button>`).join('')}</div>`;
    if (tab.sellMode) {
      let sv = 0; sel.forEach(id => { if (S.bank[id]) sv += G.sellPrice(id) * S.bank[id]; });
      html += `<div class="card row sellbar"><span>已選 <b>${sel.size}</b> 種・價值 <b class="acc">${fmt(sv)}</b> 龍門幣</span><button class="btn sm" data-act="bselAll">全選目前顯示（不含鎖定）</button><button class="btn sm" data-act="bselNone">清除</button><button class="btn sm red" data-act="bsellSel" ${sel.size ? '' : 'disabled'}>全部出售</button></div>`;
    }
    html += '<div id="bankBody">';
    if (sort === 'cat') { for (const c of catOrder) { const l = sorted.filter(id => I[id].cat === c); if (l.length) html += `<div class="bsec"><div class="sec-h">${CATS[c]}</div><div class="grid-items">${l.map(slot).join('')}</div></div>`; } }
    else html += `<div class="bsec"><div class="grid-items" style="margin-top:10px">${sorted.map(slot).join('')}</div></div>`;
    html += `<div class="card dim" id="bankNone" hidden>${ids.length ? '這裡沒有物品。' : '倉庫是空的。'}</div></div>`;
    html += '<div class="small dim" style="margin-top:8px">鎖定的物品不會被出售。在物品視窗可鎖定或移到其他分頁；搜尋會找遍所有分頁。</div>';
    return html;
  }
  function applyBankFilter() {
    const box = $('#bankBody'); if (!box) return;
    const q = (tab.bankQ || '').trim().toLowerCase(), bt = String(+(tab.btab || 0));
    $$('.slot', box).forEach(s => { s.hidden = q ? !s.dataset.name.toLowerCase().includes(q) : s.dataset.t !== bt; });
    $$('.bsec', box).forEach(sc => { sc.hidden = !$$('.slot', sc).some(s => !s.hidden); });
    const none = $('#bankNone'); if (none) none.hidden = $$('.slot', box).some(s => !s.hidden);
  }
  function usesOf(id) {
    const r = [];
    for (const s in A) for (const a of A[s]) if ((a.in || []).some(x => x[0] === id)) r.push(SK[s].name + '：' + actName(a));
    for (const o in OPS) OPS[o].ph.forEach((p, i) => { if (p.cost.some(x => x[0] === id)) r.push('精英化：' + OPS[o].name + ' 精' + i); });
    return r;
  }
  // 梅沃爾各技能的項目精通效果說明
  const MFX_TXT = {
    _: '每 10 級動作間隔 −1%（最多 −9%）；每級雙倍機率 +0.2%，精通 99 再 +5%；精通 50 材料保留 +5%',
    salvage: '每 10 級雙倍機率 +5%；精通 99 動作間隔 −0.2 秒',
    hunting: '每級雙倍機率 +0.4%；精通 50 特殊收穫 +3%；精通 65 不再釣到雜物；精通 99 每次至少 2 個',
    power: '每級動作間隔 −0.1%；精通 99 所有技能精通經驗 +0.25%（每種燃料各自計算）',
    cooking: '每級成功率 +0.6%；每 10 級完美機率 +5%；精通 99 完美機率 +50%、該料理回復量 +20%',
    mining: '每級礦脈耐久 +1；每 10 級雙倍機率 +1%，精通 99 為 15%',
    workshop: '精通 10／30／50／70／90 各材料保留 +5%，20／40／60／80 各雙倍機率 +5%；精通 99 兩者再各 +10%',
    intel: '每級隱匿值 +1、龍門幣 +1%；精通 50 動作間隔 −0.2 秒；精通 99 隱匿值 +75',
    farming: '每級收成 +1%；精通 50 起不需營養液也不會枯萎；精通 99 收成 +20%、生長時間 −10%',
    fletching: '每級材料保留 +0.2%；精通 99 再 +5%',
    crafting: '每級材料保留 +0.2%；精通 99 再 +5%',
    pharmacy: '每級材料保留 +0.2%，精通 99 再 +5%；精通 1／20／50／90 依序產出 I～IV 階合劑',
    refining: '每次精煉的結晶數：精通 15／30／45／60／75／90／99 時為 2／3／4／5／6／7／11',
    training: '每 10 級該關卡間隔 −3%；精通 80、95 各建造費用 −10%；精通 99 該關卡負面效果減半',
    summon: '每 10 級非憑證材料 −5%；精通 50、99 各憑證 −1；精通 99 製作數量 +10',
  };
  function typeName(t) { return { melee: '近戰', ranged: '遠程', magic: '源石技藝' }[t]; }
  // 梅沃爾 Impending Darkness Event
  function eventHtml() {
    const S = G.S, EV = R.EVENT, ev = S.event, ok = G.eventOpen(), n = S.dungeons.dgF || 0, c = S.combat, pet = PETS.find(p => p.id === EV.pet);
    let h = `<div class="sec-h">${EV.name}<small>事件・通關 ${n} 次</small></div><div class="card"><div class="row" style="gap:10px;align-items:flex-start"><img src="${EV.icon}" alt="" style="width:56px;height:56px;border-radius:6px"><div style="flex:1" class="small">
      共 ${EV.rounds} 輪。每輪開始時從三個敵人修正中選一個（整個事件累加），接著依序清完 ${EV.areas.map(x => AREAS.find(y => y.id === x).name).join('、')}（每區 5～8 隻隨機敵人，最後一隻是生命、減傷、攻速、命中、閃避都提高的<b>霧中首領</b>；懸賞區域效果照常生效），最後擊敗<b>恐懼之器</b>（攻擊類型隨機、只受同類型傷害）。<br>
      獎勵：第 1～4 輪依序得到 ${EV.rewards.map(r => I[r].name).join('、')}；完成第 5 輪必得夥伴${S.pets[EV.pet] ? '「' + pet.name + '」' : '（？？？）'}${n ? '' : '、傳說書與合成玉 ' + EV.firstClear}。<br>
      <span class="dim">陣亡為安全死亡（不會遺失裝備），進度保留；撤退即暫停，之後從同一隻敵人繼續。</span>
      ${ok ? '' : `<br><span class="bad">${S.dungeons.dgE > 0 ? '需懸賞 ' + EV.slayerLv : '需先通關「王庭之霧」'}</span>`}</div></div>`;
    if (ev) {
      h += `<div class="small" style="margin-top:6px">目前：第 <b>${ev.round}</b> 輪${ev.q ? '・第 ' + (ev.idx + 1) + '/' + ev.q.length + ' 戰' : ''}${ev.mods.length ? '・已選修正：' + ev.mods.map(id => { const m = R.EV_MODS.find(x => x.id === id); return '<span class="chip">' + m.name + '：' + m.txt + '</span>'; }).join(' ') : ''}</div>`;
      if (ev.choice) h += `<div class="small" style="margin-top:6px"><b>選擇第 ${ev.round} 輪的敵人修正：</b></div><div class="row" style="gap:6px;flex-wrap:wrap">${ev.choice.map(id => { const m = R.EV_MODS.find(x => x.id === id); return `<button class="btn sm" data-act="evMod" data-id="${id}"><b>${m.name}</b> <span class="small">${m.txt}</span></button>`; }).join('')}</div>`;
    }
    h += `<div class="row" style="margin-top:8px;gap:6px"><button class="btn pri sm" data-act="evStart" ${ok && !(c && c.event) && !(ev && ev.choice) ? '' : 'disabled'}>${ev ? '繼續' : '開始'}</button>${ev ? '<button class="btn red sm" data-act="evQuit">放棄事件</button>' : ''}</div></div>`;
    return h;
  }
  function loreModal(id) {
    const it = I[id];
    openModal(`<div class="row">${ic(id, null, 'l')}<div><h2 style="margin:0">${it.name}</h2><div class="dim small">傳說書</div></div></div><div style="white-space:pre-wrap;line-height:1.9;margin-top:10px">${esc(it.lore)}</div>`);
  }
  function itemModal(id) {
    const it = I[id], n = G.have(id), uses = usesOf(id);
    const btns = [];
    if (it.gear) btns.push(`<button class="btn pri sm" data-act="equip" data-id="${id}">裝備</button>`);
    if (it.heal) btns.push(`<button class="btn sm" data-act="setFood" data-id="${id}">設為作戰料理</button>`);
    if (it.lore) btns.push(`<button class="btn pri sm" data-act="readLore" data-id="${id}">閱讀</button>`);
    if (it.potion) btns.push(`<button class="btn pri sm" data-act="use" data-id="${id}">使用（${it.charges} 次）</button>`);
    if (it.potion && it.tier < 3) btns.push(`<button class="btn sm" data-act="potUp" data-id="${id}" ${G.have(id) < 3 || G.masteryLv('pharmacy', 'pot_' + it.potion) < R.POT_TIER_ML[it.tier + 1] ? 'disabled' : ''}>升階：3 瓶換 1 瓶 ${R.ROMAN[it.tier + 1]}（需精通 ${R.POT_TIER_ML[it.tier + 1]}）</button>`);
    if (it.prayer) btns.push(`<button class="btn sm" data-act="bury" data-id="${id}" data-n="999999">全部收容</button>`);
    if (it.use) btns.push(`<button class="btn pri sm" data-act="use" data-id="${id}">使用／打開</button>`);
    if (it.mtok) btns.push(`<button class="btn sm" data-act="tokAll" data-id="${id}">全部使用</button>`);
    btns.push(`<button class="btn sm" data-act="lock" data-id="${id}">${G.S.bankLock[id] ? '解除鎖定' : '鎖定'}</button>`);
    if (it.fam) [0, 1].forEach(i => btns.push(`<button class="btn ${i ? '' : 'pri'} sm" data-act="famEq" data-id="${id}" data-slot="${i}">裝備到欄位 ${i + 1}</button>`));
    openModal(`<div class="row">${ic(id, null, 'l')}<div><h2 style="margin:0">${it.name}</h2><div class="dim small">${CATS[it.cat] || ''}・持有 ${fmt(n)}・單價 ${fmt(G.sellPrice(id))} 龍門幣</div></div></div>
      ${it.desc ? `<p class="dim">${it.desc}</p>` : ''}${it.heal ? `<p>回復生命 ${it.heal}</p>` : ''}${it.gear ? `<p class="small">${gearLine(id)}</p>` : ''}${it.potion ? `<p class="small acc">${it.txt}</p>` : ''}${it.fam ? `<p class="small">${famDesc(FAM[id])}</p>` : ''}
      ${uses.length ? `<details><summary class="small">用途（${uses.length}）</summary><div class="small dim">${uses.slice(0, 40).join('<br>')}</div></details>` : ''}
      ${G.upgradesFrom(id).map(u => { const ok = G.S.gold >= u.gold && u.from.every(([x, q]) => G.have(x) >= q); return `<div class="card small"><b>升級為 ${I[u.id].name}</b>${I[u.id].gear ? '<div class="dim">' + gearLine(u.id) + '</div>' : ''}<div class="ins">${u.from.map(([x, q]) => `<span class="req ${G.have(x) >= q ? '' : 'bad'}">${ic(x, null, 's')}${q}</span>`).join('')}<span class="req ${G.S.gold >= u.gold ? '' : 'bad'}"><img src="assets/item/GOLD.png" style="width:22px;height:22px" alt="">${fmt(u.gold)}</span></div><button class="btn sm pri" data-act="upItem" data-id="${u.id}" data-src="${id}" data-n="1" ${ok ? '' : 'disabled'}>升級</button>${!I[u.id].gear ? `<button class="btn sm" data-act="upItem" data-id="${u.id}" data-src="${id}" data-n="1000" ${ok ? '' : 'disabled'}>全部升級</button>` : ''}</div>`; }).join('')}
      ${it.use === 'godChest' ? `<details><summary class="small">可能開出</summary><div class="ins">${it.loot.map(([x, w]) => `<span class="req" title="${I[x].name}">${ic(x, null, 's')}${(w / it.loot.reduce((s, l) => s + l[1], 0) * 100).toFixed(1)}%</span>`).join('')}</div></details>` : ''}
      <div class="row" style="margin:10px 0">${btns.join('')}</div>
      <div class="row" style="margin-bottom:8px"><span class="small">分頁：</span>${Array.from({ length: BANK_TABS }, (_, i) => `<button class="btn sm ${(G.S.bankTab[id] || 0) === i ? 'pri' : ''}" data-act="mvtab" data-id="${id}" data-t="${i}">${i + 1}</button>`).join('')}</div>
      ${G.S.bankLock[id] ? '<div class="small dim">已鎖定，無法出售。</div>' : ''}${it.sell && !G.S.bankLock[id] ? `<div class="row"><span class="small">出售：</span><button class="btn sm" data-act="sell" data-id="${id}" data-n="1">1</button><button class="btn sm" data-act="sell" data-id="${id}" data-n="10">10</button><button class="btn sm" data-act="sell" data-id="${id}" data-n="${Math.max(0, n - 1)}">保留 1</button><button class="btn sm red" data-act="sell" data-id="${id}" data-n="${n}">全部（${fmt(n * it.sell)}）</button></div>` : ''}
      <div style="margin-top:12px"><button class="btn" data-act="close">關閉</button></div>`);
  }

  // ═════ 商店 ═════
  const skOk = u => !u.req || G.skillLv(u.req[0]) >= u.req[1][G.upg(u.id)];
  function renderShop() {
    const S = G.S;
    const groups = [...new Set(SHOP.map(u => u.group))];
    let html = '<h1 class="ph">商店</h1>';
    groups.forEach(g => {
      html += `<div class="sec-h">${g}</div><div class="shop">${SHOP.filter(u => u.group === g).map(u => {
        const c = G.shopCost(u), lv = G.upg(u.id), ok = G.shopReqOk(u), mt = c != null && G.shopMats(u), mOk = !mt || mt.every(([m, n]) => G.have(m) >= n);
        return `<div class="it"><img src="${u.icon}" alt=""><div class="info"><b>${u.name}</b> <span class="small dim">${lv}/${u.costs.length}</span><div class="d">${u.desc}</div>${c != null && u.req ? `<div class="small ${skOk(u) ? 'dim' : 'bad'}">需要${SK[u.req[0]].name} Lv ${u.req[1][lv]}</div>` : ''}${c != null && u.reqDg ? `<div class="small ${(S.dungeons[u.reqDg] || 0) >= (u.reqDgN || 1) ? 'dim' : 'bad'}">需通關「${G.dgById(u.reqDg).name}」${u.reqDgN > 1 ? u.reqDgN + ' 次' : ''}</div>` : ''}${mt ? `<div class="ins">${mt.map(([m, n]) => `<span class="req ${G.have(m) >= n ? '' : 'bad'}">${ic(m, null, 's')}${fmt(n)}</span>`).join('')}</div>` : ''}</div>
          ${c == null ? '<span class="ok small">已滿級</span>' : `<button class="btn sm" data-act="buyUp" data-id="${u.id}" ${S.gold < c || !ok || !mOk ? 'disabled' : ''}>${fmt(c)}</button>`}</div>`;
      }).join('')}</div>`;
    });
    // 技能斗篷（梅沃爾：技能 99 級，1,000,000）
    const capeOk = c => c.skill === 'all' ? Object.keys(SK).every(k => G.skillLv(k) >= 99) : c.skill === 'comp' ? G.completion().total >= 1 : G.skillLv(c.skill) >= 99;
    html += `<div class="sec-h">技能斗篷 <small>技能達 99 級後可購買，裝備在「斗篷」欄</small></div><div class="shop">${R.CAPES.map(c => `<div class="it">${ic(c.id)}<div class="info"><b>${I[c.id].name}</b><div class="d">${I[c.id].desc}</div>${capeOk(c) ? '' : `<div class="small bad">${c.skill === 'all' ? '需要所有技能 99 級' : c.skill === 'comp' ? '需要完成度 100%' : '需要' + SK[c.skill].name + ' Lv 99'}</div>`}</div>
      <button class="btn sm" data-act="buyCape" data-id="${c.id}" ${S.gold < c.price || !capeOk(c) ? 'disabled' : ''}>${fmt(c.price)}</button></div>`).join('')}</div>`;
    html += `<div class="sec-h">技能手套 <small>每次購買 +500 次使用・裝備在「手套」欄，進行對應技能時消耗</small></div><div class="shop">${R.GLOVES.map(g => `<div class="it">${ic(g[0])}<div class="info"><b>${I[g[0]].name}</b><div class="d">${g[5]}・剩餘 ${fmt(S.gloves[g[0]] || 0)} 次</div></div>
      <button class="btn sm" data-act="buyGlove" data-id="${g[0]}" ${S.gold < g[4] ? 'disabled' : ''}>${fmt(g[4])}</button></div>`).join('')}</div>`;
    html += `<div class="sec-h">物資</div><div class="shop">${BUY.map(b => `<div class="it">${ic(b.id)}<div class="info"><b>${I[b.id].name}</b><div class="d">單價 ${fmt(b.price)}・持有 <span data-have="${b.id}">${fmt(G.have(b.id))}</span></div></div>
      <div class="row"><button class="btn sm" data-act="buy" data-id="${b.id}" data-n="1">×1</button><button class="btn sm" data-act="buy" data-id="${b.id}" data-n="10">×10</button></div></div>`).join('')}</div>`;
    return html;
  }

  // ═════ 幹員 ═════
  function renderOps() {
    const S = G.S, slots = G.squadSlots();
    let hp = 0, atk = 0, def = 0;
    S.squad.forEach(id => { const s = G.opStats(id); hp += s.hp; atk += s.atk; def += s.def; });
    let html = `<h1 class="ph">幹員編隊 <small>${Object.keys(S.ops).length} / ${Object.keys(OPS).length} 名</small></h1>
      <div class="card"><div class="sec-h" style="margin-top:0">作戰編隊 <small>第一位為隊長，提供職業被動</small></div><div class="squad">`;
    for (let i = 0; i < slots; i++) {
      const id = S.squad[i];
      if (id) { const o = OPS[id], st = S.ops[id]; html += `<button class="opc r${o.r}" data-act="op" data-id="${id}">${i === 0 ? '<span class="lead">隊長</span>' : ''}<span class="elite">精${st.elite}</span><img src="assets/avatar/${id}.png" alt=""><span class="nm">${o.name}</span><span class="sub">Lv ${st.lv}・${CLS[o.cls].name}</span></button>`; }
      else html += `<div class="opc empty">空位</div>`;
    }
    html += `</div><div class="small dim" style="margin-top:8px">編隊合計：生命 ${fmt(hp)}・攻擊 ${fmt(atk)}・防禦 ${fmt(def)}　→ 作戰加成：命中與最大傷害 +${(Math.min(15, atk / 300)).toFixed(1)}%（上限 15%）、閃避 +${(Math.min(10, def / 200)).toFixed(1)}%（上限 10%）、最大生命 +${Math.min(100, Math.floor(hp / 150))}（上限 100）、減傷 +${Math.min(5, Math.floor(def / 400))}%（上限 5%）</div>
      ${S.squad[0] ? `<div class="small acc">${CLASS_PASSIVE[OPS[S.squad[0]].cls]}</div>` : ''}</div>`;
    const list = Object.keys(S.ops).sort((a, b) => OPS[b].r - OPS[a].r || S.ops[b].elite - S.ops[a].elite || S.ops[b].lv - S.ops[a].lv);
    html += `<div class="sec-h">全部幹員 <small>作戰記錄經驗 ${fmt(G.expAvail())}</small></div><div class="squad">${list.map(id => { const o = OPS[id], st = S.ops[id]; return `<button class="opc r${o.r} ${S.squad.includes(id) ? 'insq' : ''}" data-act="op" data-id="${id}"><span class="elite">精${st.elite}</span><img src="assets/avatar/${id}.png" alt="" loading="lazy"><span class="nm">${o.name}</span>${stars(o.r)}<span class="sub">Lv ${st.lv}・潛${st.pot}</span></button>`; }).join('')}</div>`;
    return html;
  }
  function opModal(id) {
    const S = G.S, o = OPS[id], st = S.ops[id], s = G.opStats(id), ph = o.ph[st.elite], c = G.lvCost(id), ec = G.eliteCost(id);
    const inSq = S.squad.includes(id);
    openModal(`<div class="op-detail"><img src="assets/avatar/${id}.png" alt=""><div><h2 style="margin:0 0 4px">${o.name} ${stars(o.r)}</h2>
      <div class="kv"><span>職業</span><span>${CLS[o.cls].name}</span><span>精英階段</span><span>${st.elite}</span><span>等級</span><span>${st.lv} / ${ph.max}</span><span>潛能</span><span>${st.pot}</span>
      <span>生命</span><span>${s.hp}</span><span>攻擊</span><span>${s.atk}</span><span>防禦</span><span>${s.def}</span></div>
      <div class="small acc" style="margin-top:6px">${CLASS_PASSIVE[o.cls]}（隊長時生效）</div></div></div>
      <div class="card" style="margin-top:12px"><b>升級</b> <span class="small dim">下一級：經驗 ${fmt(c.exp)}・龍門幣 ${fmt(c.gold)}（儲存經驗 ${fmt(st.xpBuf || 0)}）</span>
        <div class="row" style="margin-top:6px"><button class="btn sm" data-act="lvup" data-id="${id}" data-n="1">+1</button><button class="btn sm" data-act="lvup" data-id="${id}" data-n="10">+10</button><button class="btn sm pri" data-act="lvup" data-id="${id}" data-n="999">升到最高</button></div></div>
      ${ec ? `<div class="card"><b>精英化 ${st.elite} → ${st.elite + 1}</b> <span class="small dim">需等級 ${ph.max}・龍門幣 ${fmt(ec.gold)}</span>
        <div class="mat-list">${ec.mats.map(([m, n]) => `<div class="m">${ic(m)}<span class="${G.have(m) >= n ? 'ok' : 'bad'}">${fmt(G.have(m))}/${n}</span></div>`).join('')}</div>
        <button class="btn pri sm" data-act="elite" data-id="${id}" ${G.canElite(id) ? '' : 'disabled'}>精英化</button></div>` : '<div class="card dim small">已達最高精英階段。</div>'}
      ${baseCard(id)}
      <div class="row">${inSq ? `<button class="btn sm" data-act="sqOut" data-id="${id}">移出編隊</button>${S.squad[0] !== id ? `<button class="btn sm" data-act="sqLead" data-id="${id}">設為隊長</button>` : ''}` : `<button class="btn pri sm" data-act="sqIn" data-id="${id}" ${S.squad.length >= G.squadSlots() ? 'disabled' : ''}>加入編隊</button>`}<button class="btn sm" data-act="close">關閉</button></div>`);
  }

  // ═════ 基建派駐 ═════
  const roomName = r => (BASE_ROOMS.find(x => x.id === r) || {}).name || '';
  const bIcon = s => `<img class="bsk" src="assets/bskill/${s[3]}.png" alt="">`;
  function bEffTxt(s) {
    if (s[4] === 'DORMITORY') return `宿舍心情恢復 +${s[5]}/小時、宿舍炊事間隔 −${(s[5] * 5).toFixed(1).replace(/\.0$/, '')}%`;
    const v = (s[5] * 0.3).toFixed(1).replace(/\.0$/, '');
    return s[6].split(',').map(t => t === 'town' ? '城鎮稅收 +' + v + '%' : SK[t].name).join('、').replace(/([^%])$/, '$1 間隔 −' + v + '%');
  }
  function moodBar(id) { const m = G.moodOf(id); return `<div class="bar mood ${m < 6 ? 'red' : 'green'}" title="心情 ${m.toFixed(1)}/24"><i style="width:${m / G.MOOD_MAX * 100}%"></i></div>`; }
  function baseCard(id) {
    const st = G.S.ops[id], L = window.RI_BASE[id] || [], room = G.baseRoomOf(id), act = G.baseSkillsOf(id);
    const rows = L.map(slot => slot.map(b => { const on = act.includes(b); const ok = st.elite > b[0] || (st.elite === b[0] && st.lv >= b[1]); return `<div class="bskl ${on ? '' : 'mute'}">${bIcon(b)}<div><b>${b[2]}</b> <span class="small dim">${roomName(b[4])}${ok ? '' : `・精${b[0]} Lv ${b[1]} 解鎖`}</span><div class="small">${bEffTxt(b)}</div></div></div>`; }).join('')).join('');
    return `<div class="card"><b>基建技能</b> <span class="small dim">${room ? '進駐中：' + roomName(room) : '未進駐'}・心情 ${G.moodOf(id).toFixed(1)}/24</span>${moodBar(id)}${rows || '<div class="small dim">沒有基建技能。</div>'}</div>`;
  }
  function bonusTxt(k, v) { return k === 'townTax' ? `城鎮稅收 +${v}%` : `${SK[k.slice(4)].name} 動作間隔 −${v}%`; }
  function renderBase() {
    const S = G.S, bb = G.baseBonus(), n = Object.values(S.base.rooms).reduce((s, l) => s + l.length, 0);
    let html = `<h1 class="ph">基建派駐 <small>進駐 ${n} 名</small></h1>
      <div class="card small">幹員進駐設施後發揮其<b>官方基建技能</b>（只有與該設施相符的技能生效，未解鎖的技能需精英化或升級）。工作中每小時消耗 1 點心情（上限 24），心情歸零就無法發揮技能；進駐宿舍每小時恢復 <b>${G.dormRate().toFixed(2).replace(/\.?0+$/, '')}</b> 點。同一技能的加成上限 20%。幹員進駐時仍可出擊作戰。</div>
      <div class="card"><b>目前加成</b><div class="small" style="margin-top:4px">${Object.keys(bb).length ? Object.keys(bb).map(k => `<span class="tag2">${bonusTxt(k, bb[k])}</span>`).join(' ') : '<span class="dim">尚無加成：讓擁有對應基建技能的幹員進駐。</span>'}</div>
      <div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="btn sm pri" data-act="baseRotate">一鍵換班</button><label class="chk small"><input type="checkbox" id="autoRotate" ${S.opts.autoRotate ? 'checked' : ''}> 自動換班（有幹員心情耗盡時，自動與宿舍中心情 ≥ 12 的幹員交換，離線時也會進行）</label></div></div><div class="base-grid">`;
    for (const r of BASE_ROOMS) {
      const L = S.base.rooms[r.id] || [];
      html += `<div class="card room"><div class="row"><img class="bsk l" src="${r.icon}" alt=""><div><b>${r.name}</b> <span class="small dim">${L.length}/${r.n}</span><div class="small dim">${r.desc}</div></div></div><div class="squad">`;
      for (let i = 0; i < r.n; i++) {
        const id = L[i];
        if (id) { const sk = G.baseSkillsOf(id).filter(s => s[4] === r.id); html += `<button class="opc r${OPS[id].r}" data-act="baseOut" data-id="${id}" title="點擊撤離"><img src="assets/avatar/${id}.png" alt=""><span class="nm">${OPS[id].name}</span>${moodBar(id)}<span class="sub">${sk.length ? sk.map(s => s[2]).join('・') : '無對應技能'}</span></button>`; }
        else html += `<button class="opc empty" data-act="baseAdd" data-room="${r.id}">＋ 進駐</button>`;
      }
      html += '</div></div>';
    }
    return html + '</div>';
  }
  function baseModal(room) {
    const S = G.S, r = BASE_ROOMS.find(x => x.id === room);
    const score = id => G.baseSkillsOf(id).filter(s => s[4] === room).reduce((s, b) => s + G.baseEffect(b), 0);
    const list = Object.keys(S.ops).sort((a, b) => score(b) - score(a) || G.moodOf(b) - G.moodOf(a) || OPS[b].r - OPS[a].r);
    openModal(`<h2>進駐${r.name}</h2><div class="small dim">${r.desc}。有對應技能的幹員排在前面。</div><div class="squad" style="margin-top:10px">${list.map(id => {
      const sk = G.baseSkillsOf(id).filter(s => s[4] === room), cur = G.baseRoomOf(id);
      return `<button class="opc r${OPS[id].r}" data-act="baseIn" data-room="${room}" data-id="${id}"><img src="assets/avatar/${id}.png" alt="" loading="lazy"><span class="nm">${OPS[id].name}</span>${moodBar(id)}<span class="sub ${sk.length ? 'ok' : ''}">${sk.length ? sk.map(s => s[2]).join('・') : '無對應技能'}</span>${cur ? `<span class="sub">（${roomName(cur)}）</span>` : ''}</button>`;
    }).join('')}</div><div style="margin-top:10px"><button class="btn" data-act="close">關閉</button></div>`);
  }

  // ═════ 尋訪 ═════
  let lastPulls = null;
  function renderGacha() {
    const S = G.S;
    const six = Object.keys(OPS).filter(id => OPS[id].r === 6);
    return `<h1 class="ph">尋訪</h1><div class="banner"><b style="font-size:18px">標準尋訪</b><div class="small dim">每次 600 合成玉或 1 張尋訪憑證。6★ 2%・5★ 8%・4★ 50%・3★ 40%。連續 50 次未出 6★ 後，每次 +2%。</div>
      <div class="ops">${six.map(id => `<img src="assets/avatar/${id}.png" alt="${OPS[id].name}" title="${OPS[id].name}" loading="lazy">`).join('')}</div>
      <div class="row"><span class="chip"><img src="assets/item/DIAMOND_SHD.png" alt="">${fmt(S.orundum)}</span><span class="chip"><img src="assets/item/TKT_GACHA.png" alt="">${fmt(G.have('7003'))}</span><span class="small dim">保底計數 ${S.pity}</span></div>
      <div class="row" style="margin-top:10px"><button class="btn pri" data-act="pull" data-n="1">尋訪一次</button><button class="btn pri" data-act="pull" data-n="10">尋訪十次</button></div></div>
      ${lastPulls ? `<div class="pulls">${lastPulls.map(p => `<div class="pull r${p.r}">${p.isNew ? '<span class="new">NEW</span>' : ''}<img src="assets/avatar/${p.id}.png" alt=""><div class="nm">${OPS[p.id].name}</div>${stars(p.r)}</div>`).join('')}</div>` : ''}
      <div class="small dim" style="margin-top:12px">合成玉來源：技能每 10 級、首領與地城、貿易站高級訂單、至純源石（倉庫使用）、潛能已滿的重複幹員。</div>`;
  }

  // ═════ 完成度 ═════
  function renderCompletion() {
    const S = G.S, c = G.completion();
    const row = (n, v) => `<div class="crow"><span>${n}</span><div class="bar"><i style="width:${v * 100}%"></i></div><b>${pct(v)}</b></div>`;
    const total = Object.keys(SK).reduce((s, k) => s + G.skillLv(k), 0);
    let html = `<h1 class="ph">完成度 <small>${pct(c.total)}</small></h1><div class="card">${row('技能等級', c.sk)}${row('精通', c.mastery)}${row('物品收集', c.items)}${row('敵人擊破', c.mons)}${row('夥伴', c.pets)}${row('幹員', c.ops)}</div>`;
    // 梅沃爾 Completion Log：技能／精通／物品／敵人／夥伴＋傳說書
    html += tabsHtml('comp', ['技能', '物品', '敵人', '夥伴', '傳說書']);
    const k = tab.comp;
    if (k === '技能') html += `<div class="sec-h">技能 <small>總等級 ${total}</small></div><div class="sklist">${Object.keys(SK).map(s => `<div class="skl"><img src="${SK[s].icon}" alt=""><span>${SK[s].name}</span><b>${G.skillLv(s)}</b></div>`).join('')}</div>`;
    else if (k === '物品') {
      const groups = {}; Object.keys(I).forEach(id => { const g = I[id].cat || 'misc'; (groups[g] = groups[g] || []).push(id); });
      html += `<div class="small dim">未取得的物品以剪影顯示；滑過圖示可看名稱與來源。</div>` + Object.keys(groups).map(g => { const L = groups[g], got = L.filter(id => S.found[id]).length; return `<div class="sec-h">${CATS[g] || g} <small>${got}/${L.length}</small></div><div class="grid-items">${L.map(id => `<div class="slot ${S.found[id] ? '' : 'unfound'}">${ic(id)}</div>`).join('')}</div>`; }).join('');
    } else if (k === '敵人') {
      const log = new Set(G.monsterLog()), seen = new Set(), card = id => { const e = E[id]; seen.add(id); const n = S.kills[id] || 0; return `<div class="opc ${n ? '' : 'lockpet'}" data-act="drops" data-id="${id}" style="cursor:pointer"><img src="${e.icon}" alt=""><span class="nm">${n ? e.name : '？？？'}</span><span class="sub">${n ? '擊破 ' + fmt(n) : 'Lv ' + e.lv}</span></div>`; };
      const sect = (name, ids) => { ids = ids.filter(id => log.has(id) && !seen.has(id)); if (!ids.length) return ''; return `<div class="sec-h">${name} <small>${ids.filter(id => S.kills[id]).length}/${ids.length}</small></div><div class="squad">${ids.map(card).join('')}</div>`; };
      html += `<div class="small dim">點敵人可查看掉落。王庭之霧的受侵蝕敵人與黑暗降臨的霧中首領屬於變體，不另計入。</div>`;
      html += AREAS.map(a => sect(a.name, a.enemies)).join('') + DUNGEONS.map(d => sect('地城：' + d.name, d.enemies)).join('') + R.SH_RUNS.map(d => sect('據點：' + d.name, d.enemies)).join('');
      html += sect('其他', [...log]);
    } else if (k === '夥伴') html += `<div class="sec-h">夥伴 <small>${PETS.filter(p => S.pets[p.id]).length}/${PETS.length}</small></div><div class="squad">${PETS.map(p => `<div class="opc ${S.pets[p.id] ? '' : 'lockpet'}"><img src="${p.icon}" alt=""><span class="nm">${S.pets[p.id] ? p.name : '？？？'}</span><span class="sub">${({ dungeon: '地城', raid: '突襲演習', stronghold: '據點', area: '懸賞區域', golbin: '擊破整合運動士兵', mark: '召喚印記', ty: '精通', saki: '精通（隱藏）', cat: '貓咪驛站' })[p.src] || (SK[p.src] ? SK[p.src].name : p.src)}</span>${S.pets[p.id] ? `<span class="sub acc">${modText(p.mods)}</span>` : ''}</div>`).join('')}</div>`;
    else html += `<div class="small dim">比照梅沃爾 Lore：首次通關指定地城時取得傳說書。已解鎖的書隨時可在這裡閱讀；賣掉後也能在這裡重新領取。</div><div class="shop">${R.LORE.map(([id, nm, dg]) => { const open = G.loreOpen(id), d = G.dgById(dg); return `<div class="it">${ic(id)}<div class="info"><b>${open ? nm : '？？？'}</b><div class="d">${open ? '已解鎖' : '首次通關「' + d.name + '」後解鎖'}</div></div>${open ? `<button class="btn sm pri" data-act="readLore" data-id="${id}">閱讀</button>${G.have(id) ? '' : `<button class="btn sm" data-act="claimLore" data-id="${id}">領取</button>`}` : ''}</div>`; }).join('')}</div>`;
    return html;
  }
  // ═════ 統計（梅沃爾 Statistics）═════
  function renderStats() {
    const S = G.S, st = S.stats, sk = st.sk || {};
    const ft = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' 小時 ' + m + ' 分' : m ? m + ' 分 ' + (s % 60) + ' 秒' : s + ' 秒'; };
    const kv = list => `<div class="card kv">${list.map(([a, b]) => `<span>${a}</span><span>${typeof b === 'number' ? fmt(Math.round(b)) : b}</span>`).join('')}</div>`;
    let html = `<h1 class="ph">統計</h1>`;
    html += `<div class="sec-h">一般</div>` + kv([['總動作次數', st.actions || 0], ['累計龍門幣', st.goldEarned || 0], ['出售物品數', st.sold || 0], ['出售所得龍門幣', st.soldGold || 0], ['使用合劑', st.potsUsed || 0], ['尋訪次數', st.pulls || 0], ['收成次數', st.harvests || 0]]);
    html += `<div class="sec-h">作戰</div>` + kv([['擊破敵人', st.kills || 0], ['陣亡次數', st.deaths || 0], ['地城通關', st.dungeons || 0], ['造成傷害', st.dmgDealt || 0], ['最高單擊傷害', st.maxHitDealt || 0], ['受到傷害', st.dmgTaken || 0], ['進食次數', st.eaten || 0], ['料理回復生命', st.healed || 0]]);
    html += `<div class="sec-h">情報與採掘</div>` + kv([['情報成功', st.steals || 0], ['被識破', st.stuns || 0], ['情報失手受到傷害', st.intelDmg || 0], ['礦脈耗盡次數', st.rockDep || 0]]);
    const rows = Object.keys(sk).filter(k => SK[k] || k === 'altmagic').sort((x, y) => sk[y][1] - sk[x][1]);
    html += `<div class="sec-h">技能 <small>動作次數與花費時間（v40 起開始記錄）</small></div><div class="card kv">${rows.length ? rows.map(k => `<span>${k === 'altmagic' ? '轉化術式' : SK[k].name}</span><span>${fmt(sk[k][0])} 次・${ft(sk[k][1])}</span>`).join('') : '<span class="dim">尚無紀錄</span><span></span>'}</div>`;
    html += `<div class="sec-h">擊破最多的敵人</div><div class="card kv">${Object.keys(S.kills).filter(id => E[id]).sort((x, y) => S.kills[y] - S.kills[x]).slice(0, 10).map(id => `<span>${E[id].name}</span><span>${fmt(S.kills[id])}</span>`).join('') || '<span class="dim">尚無紀錄</span><span></span>'}</div>`;
    return html;
  }

  // ═════ 設定 ═════
  function renderSettings() {
    const S = G.S;
    return `<h1 class="ph">設定與存檔</h1><div class="card"><label class="chk"><input type="checkbox" id="optDrops" ${S.opts.notifyDrops ? 'checked' : ''}> 顯示戰鬥掉落通知</label>
      <div class="small dim" style="margin-top:6px">存檔自動儲存在這台裝置的瀏覽器中（每 10 秒與離開頁面時）。離線時會依「離線作業」上限（目前 ${G.offlineCap() / 3600000} 小時）結算進度。</div></div>
      <div class="card"><b>匯出存檔</b><div class="small dim">複製下列文字即可在其他裝置匯入（電腦與手機互轉）。</div><textarea id="expTxt" readonly></textarea><button class="btn sm" data-act="export">產生／複製</button></div>
      <div class="card"><b>匯入存檔</b><textarea id="impTxt" placeholder="貼上存檔文字"></textarea><button class="btn sm pri" data-act="import">匯入</button></div>
      <div class="card"><b>重新開始</b><div class="small dim">清除這台裝置上的進度，無法復原。</div><button class="btn sm red" data-act="reset">刪除存檔並重新開始</button></div>
      <div class="card small dim">本作為明日方舟同人放置遊戲，玩法架構參照放置類 RPG。圖示與名稱版權屬上海鷹角網絡／悠星網路，素材取自公開的遊戲資源鏡像。</div>`;
  }

  // ═════ 目前動作（頂欄）═════
  function renderNow() {
    const S = G.S, el = $('#nowAction');
    if (!S.action) { el.innerHTML = '<div class="t"><div class="dim">閒置中</div></div>'; return; }
    if (S.action.raid) { el.innerHTML = `<img src="${R.RAID.icon}" alt=""><div class="t"><div>突襲演習：第 ${S.raid.wave + 1} 波</div><div class="bar hp e"><i id="nowE"></i></div></div>`; return; }
    if (S.action.combat) { const e = E[S.combat.enemy]; el.innerHTML = `<img src="${e.icon}" alt=""><div class="t"><div>作戰：${e.name}</div><div class="bar hp e"><i id="nowE"></i></div></div>`; return; }
    if (S.action.skill === 'training') { el.innerHTML = `<img src="${SK.training.icon}" alt=""><div class="t"><div>戰術演習</div><div class="bar"><i data-prog="training:course"></i></div></div>`; return; }
    const a = G.findAct(S.action.skill, S.action.id);
    el.innerHTML = `<img src="${actIcon(a)}" alt=""><div class="t"><div>${a.skill === 'altmagic' ? '非戰鬥技藝' : SK[a.skill].name}：${actName(a)}</div><div class="bar"><i data-prog="${a.skill}:${a.id}"></i></div></div>`;
  }

  // ═════ 即時更新 ═════
  function bars() {
    const S = G.S;
    if (S.action && !S.action.combat && !S.action.raid) {
      const key = S.action.skill + ':' + S.action.id, w = Math.min(100, S.action.progress / S.action.iv * 100) + '%';
      $$('[data-prog]').forEach(el => { el.style.width = el.dataset.prog === key ? w : '0%'; });
      const st = $('[data-stun]'); if (st) st.textContent = S.action.stun ? '被識破！暫停 ' + (S.action.stun / 1000).toFixed(1) + ' 秒' : S.action.resp ? '礦脈枯竭，重生中 ' + (S.action.resp / 1000).toFixed(1) + ' 秒' : '';
      const rk = $('[data-rock]'); if (rk && S.action.skill === 'mining') { const a = G.findAct('mining', S.action.id), r = G.rock(a); rk.textContent = '礦脈耐久 ' + r.hp + ' / ' + G.rockMax(a); }
      const ih = $('[data-ihp]'); if (ih) ih.textContent = '生命 ' + Math.max(0, Math.floor(S.hp)) + ' / ' + G.P.maxHp;
    }
    if (S.raid) {
      const r = S.raid, p = G.raidP(), set = (id, w) => { const el = document.getElementById(id); if (el) el.style.width = Math.max(0, Math.min(100, w)) + '%'; };
      set('rpHP', r.hp / p.maxHp * 100); set('reHP', r.e ? r.ehp / r.e.hp * 100 : 0); set('nowE', r.e ? r.ehp / r.e.hp * 100 : 0);
      set('rpAtk', r.e ? 100 - r.pT / p.interval * 100 : 0); set('reAtk', r.e ? 100 - r.eT / r.e.interval * 100 : 0);
      const pt = $('#rpHPt'); if (pt) pt.textContent = Math.max(0, Math.floor(r.hp)) + ' / ' + p.maxHp;
      const et = $('#reHPt'); if (et) et.textContent = r.e ? Math.max(0, r.ehp) + ' / ' + r.e.hp : '下一個敵人出現中…';
      const lg = $('#raidLog'); if (lg) lg.innerHTML = r.log.map(x => `<div>${esc(x)}</div>`).join('');
      const key = [r.wave, r.kills, !!r.choice, r.food, r.e && r.e.id, r.paused].join('|');
      if (page === 'raid' && key !== raidKey) { raidKey = key; render(); }
    }
    if (S.combat) {
      const P = G.P, c = S.combat, e = E[c.enemy];
      const set = (id, w) => { const el = document.getElementById(id); if (el) el.style.width = Math.max(0, Math.min(100, w)) + '%'; };
      set('pHP', S.hp / P.maxHp * 100); set('eHP', c.spawn > 0 ? 0 : c.ehp / e.hp * 100); set('nowE', c.spawn > 0 ? 0 : c.ehp / e.hp * 100);
      set('pAtk', 100 - c.pT / P.interval * 100); set('eAtk', c.spawn > 0 ? 0 : 100 - c.eT / (e.interval * 1000) * 100);
      const pt = $('#pHPt'); if (pt) pt.textContent = Math.max(0, Math.floor(S.hp)) + ' / ' + P.maxHp;
      const et = $('#eHPt'); if (et) et.textContent = c.spawn > 0 ? '下一個敵人出現中…' : Math.max(0, c.ehp) + ' / ' + e.hp;
      const ps = c.ps || {}, st = [];
      if (ps.stun > 0) st.push('暈眩 ' + ps.stun + ' 回合'); if (ps.freeze > 0) st.push('凍結 ' + ps.freeze + ' 回合'); if (ps.sleep > 0) st.push('沉睡 ' + ps.sleep + ' 回合');
      if (ps.slow && ps.slow.n > 0) st.push('遲滯 ' + ps.slow.n + ' 回合'); if (ps.weak && ps.weak.n > 0) st.push('削弱 ' + ps.weak.n + ' 回合');
      (ps.dots || []).forEach(d => st.push(d.name + ' ' + d.left + ' 秒'));
      if (c.aff) st.push('侵蝕 ' + c.aff + ' 層（最大生命 −' + c.aff + '%）');
      const pe = $('#pStatus'); if (pe) pe.textContent = st.length ? '狀態：' + st.join('、') : '';
      const es = []; if (c.stun > 0) es.push('無法行動 ' + c.stun + ' 回合'); if (c.eslow && c.eslow.n > 0) es.push('遲滯 ' + c.eslow.n + ' 回合'); if (c.edot) es.push('灼燒');
      const ee = $('#eStatus'); if (ee) ee.textContent = es.length ? '狀態：' + es.join('、') : '';
    } else if (page === 'combat') {
      const P = G.P; const el = document.getElementById('pHP'); if (el) el.style.width = (G.S.hp / P.maxHp * 100) + '%';
      const pt = $('#pHPt'); if (pt) pt.textContent = Math.floor(G.S.hp) + ' / ' + P.maxHp;
    }
  }
  let lastCombatKey = '', raidKey = '';
  function live() {
    const S = G.S;
    $('[data-gold]').textContent = fmt(S.gold);
    $('[data-orundum]').textContent = fmt(S.orundum);
    const bc = $('[data-bankcap]'); if (bc) bc.textContent = G.bankUsed() + '/' + G.bankMax();
    $$('[data-have]').forEach(el => { el.textContent = fmt(G.have(el.dataset.have)); });
    $$('[data-sklv]').forEach(el => { el.textContent = G.skillLv(el.dataset.sklv) + '/99'; });
    $$('[data-skxp]').forEach(el => {
      const k = el.dataset.skxp, xp = S.skills[k].xp, lv = G.skillLv(k), a = G.XP_TABLE[lv], b = G.XP_TABLE[lv + 1];
      el.textContent = lv >= 99 ? fmt(xp) + ' XP' : fmt(xp - a) + ' / ' + fmt(b - a);
      const bar = $(`[data-skbar="${k}"]`); if (bar) bar.style.width = (lv >= 99 ? 100 : (xp - a) / (b - a) * 100) + '%';
    });
    $$('[data-prayer]').forEach(el => el.textContent = fmt(S.prayer));
    $$('[data-plot]').forEach(el => {
      const [t, i] = el.dataset.plot.split(':'), p = S.farm.plots[t][+i]; if (!p) return;
      const c = FARM.find(f => f.id === p.crop), left = G.growTime(c) - (Date.now() - p.t0);
      el.textContent = left <= 0 ? '可以收成' : fmtT(left);
      const bar = $(`[data-plotbar="${t}:${i}"]`); if (bar) bar.style.width = Math.min(100, (Date.now() - p.t0) / G.growTime(c) * 100) + '%';
      if (left <= 0 && !el.dataset.done) { el.dataset.done = 1; rerender(); }
    });
    const bf = $('[data-bonfire]'); if (bf) { const l = S.bonfire ? S.bonfire.until - G.clock : 0; if (l <= 0) rerender(); else bf.textContent = fmtT(l); }
    const tt = $('[data-towntick]'); if (tt) tt.textContent = fmtT(S.town.last + G.TOWN_TICK - Date.now());
    const cl = $('#clog'); if (cl && S.combat) cl.innerHTML = S.combat.log.map(t => `<div>${esc(t)}</div>`).join('');
    // 作戰中敵人切換時重繪
    if (S.combat) { const key = S.combat.enemy + ':' + (S.combat.idx || 0); if (page === 'combat' && key !== lastCombatKey) { lastCombatKey = key; rerender(); } }
  }

  // ═════ 通知、彈窗 ═════
  function toast(kind, text, icon) {
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.innerHTML = (icon ? `<img src="${icon}" alt="">` : '') + `<span>${esc(text)}</span>`;
    box.appendChild(el);
    while (box.children.length > 5) box.firstChild.remove();
    setTimeout(() => el.remove(), kind === 'op' || kind === 'pet' ? 5000 : 2600);
  }
  function openModal(html) { $('#modalBox').innerHTML = html; $('#modal').hidden = false; }
  function closeModal() { $('#modal').hidden = true; }
  function offlineModal(r) {
    const items = Object.entries(r.items).filter(([, n]) => n > 0);
    const xp = Object.entries(r.xp).filter(([, n]) => n >= 1);
    let act = '閒置';
    if (r.action) { const fa = r.action.skill && G.findAct(r.action.skill, r.action.id); act = r.action.combat ? '作戰' : r.action.raid ? '突襲演習' : r.action.skill === 'training' ? '戰術演習' : r.action.skill === 'altmagic' ? '非戰鬥技藝' + (fa ? '：' + fa.name : '') : (SK[r.action.skill] ? SK[r.action.skill].name : '') + (fa ? '：' + actName(fa) : ''); }
    openModal(`<h2>歡迎回來，博士</h2><div class="dim">離開了 ${fmtT(r.ms)}${r.capped ? `（只結算 ${G.offlineCap() / 3600000} 小時）` : ''}・離線時進行：${act}</div>
      ${r.died ? `<p class="bad">作戰中被 ${esc(r.died)} 擊退，小隊已撤回。</p>` : ''}
      ${r.gold ? `<p>龍門幣 +${fmt(r.gold)}</p>` : ''}${r.orundum ? `<p>合成玉 +${fmt(r.orundum)}</p>` : ''}
      ${items.length ? `<div class="gains">${items.map(([id, n]) => ic(id, n)).join('')}</div>` : ''}
      ${xp.length ? `<div class="small">${xp.map(([k, n]) => `${SK[k].name} +${fmt(n)} XP`).join('・')}</div>` : ''}
      ${r.notes.length ? (() => { const cnt = new Map(); r.notes.forEach(t => cnt.set(t, (cnt.get(t) || 0) + 1)); return `<div class="small acc">${[...cnt].slice(0, 12).map(([t, n]) => esc(t) + (n > 1 ? ' ×' + n : '')).join('<br>')}</div>`; })() : ''}
      ${r.loot ? '<p class="small">有戰利品等待拾取（作戰頁面）。</p>' : ''}
      ${!items.length && !xp.length && !r.gold ? '<p class="dim">這段期間沒有進行任何動作。</p>' : ''}
      <button class="btn pri" data-act="close" style="margin-top:10px">繼續</button>`);
  }

  // ═════ 互動 ═════
  function closeMenu() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); }
  $('#menuBtn').addEventListener('click', () => { $('#sidebar').classList.toggle('open'); $('#scrim').classList.toggle('open'); });
  $('#scrim').addEventListener('click', closeMenu);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#nowAction').addEventListener('click', () => { const S = G.S; if (!S.action) return; go(S.action.combat ? 'combat' : 'skill:' + S.action.skill); });
  document.addEventListener('change', e => {
    if (e.target.id === 'foodSel' && e.target.value) G.setFood(e.target.value, G.S.foodSlot || 0);
    if (e.target.dataset.altsel) G.setAltSel(e.target.dataset.altsel, e.target.value || null);
    if (e.target.id === 'optDrops') { G.S.opts.notifyDrops = e.target.checked; G.save(); }
    if (e.target.id === 'useCompost') tab.compost = e.target.checked;
    if (e.target.id === 'taxSel') G.setTax(+e.target.value);
    if (e.target.id === 'autoRotate') { G.S.opts.autoRotate = e.target.checked; G.save(); }
    if (e.target.id === 'bankSort') { G.S.opts.bankSort = e.target.value; G.save(); render(); }
  });
  document.addEventListener('input', e => { if (e.target.id === 'bankSearch') { tab.bankQ = e.target.value; applyBankFilter(); } });
  let SRC = null;
  function buildSources() {
    SRC = {};
    const put = (id, t) => { if (!I[id]) return; (SRC[id] || (SRC[id] = [])).includes(t) || SRC[id].push(t); };
    for (const s in A) for (const a of A[s]) {
      if (a.pot) [1, 2, 3, 4].forEach(k => put('pot_' + a.pot + k, SK[s].name + (k > 1 ? '（精通 ' + R.POT_TIER_ML[k - 1] + ' 起，或 3 瓶低階升階）' : '')));
      else if (a.out && a.out[0] !== 'GOLD' && a.out[0] !== 'OP' && a.out[0] !== 'NPC') put(a.out[0], SK[s].name + (a.name ? '：' + a.name : ''));
      if (s === 'intel') { (a.loot || []).forEach(x => put(Array.isArray(x) ? x[0] : x, '情報蒐集：' + a.name)); [].concat(a.unique || []).forEach(x => put(x, '情報蒐集：' + a.name + '（稀有）')); }
    }
    (R.INTEL_AREAS || []).forEach(a => (a.uniques || []).forEach(x => put(x, '情報區域：' + a.name)));
    (GATHER_EXTRA()).forEach(([id, t]) => put(id, t));
    AREAS.forEach(a => (a.loot || []).forEach(x => put(x[0], '作戰區域：' + a.name)));
    for (const k in E) { const e = E[k]; if (e.sh || e.orig) continue; (e.loot || []).forEach(x => put(x[0], '敵人：' + e.name)); if (e.bone) put(e.bone, '擊敗敵人'); }
    DUNGEONS.forEach(d => (d.reward || []).forEach(x => put(x[0], '地城：' + d.name)));
    (R.SH_RUNS || []).forEach(d => (d.reward || []).forEach(x => put(x[0], '據點：' + d.name)));
    (FARM || []).forEach(f => f.prod && put(f.prod[0], '種植：' + f.name));
    (BUY || []).forEach(b => put(b.id, '商店購買'));
    (TOWN_TRADE || []).forEach(t => put(t[2], '城鎮交易'));
    (TOWN_TASKS || []).forEach(t => ((t.reward || {}).items || []).forEach(x => put(x[0], '城鎮任務：' + t.txt)));
    ((R.RAID || {}).shop || []).forEach(u => u.item && put(u.item, '突襲演習商店'));
    const chest = [...Object.values(R.LINES).map(l => l[1]), ...Object.values(R.LINES).map(l => l[2]), '30073', '30083', '30093', '30103'];
    chest.forEach(x => put(x, '打開寶箱類物品'));
    FARM.forEach(f => put(f.seed, '打開進貨通行證'));
    (R.CAPES || []).forEach(c => put(c.id, c.skill === 'all' ? '商店購買（全技能 99 級）' : c.skill === 'comp' ? '商店購買（完成度 100%）' : '商店購買（' + SK[c.skill].name + ' 99 級）'));
    (R.GLOVES || []).forEach(g => put(g[0], '商店購買'));
    for (const k in SK) put('mtok_' + k, SK[k].name + '（依精通進度隨機獲得）');
    (R.ALT_MAGIC || []).forEach(sp => { if (sp.kind === 'learn') put('3141', '轉化術式：' + sp.name); if (sp.kind === 'bone') put(sp.out || 'bone1', '轉化術式：' + sp.name); if (/^r2r/.test(sp.kind)) (R.GEMS || []).forEach(g => put(g[0], '轉化術式：' + sp.name)); if (sp.kind === 'urn') put(sp.out, '非戰鬥源石技藝：' + sp.name); });
    AREAS.forEach(a => a.rec && put(a.rec[0], '作戰區域：' + a.name + '（稀有）'));
    put('7003', '地城首次通關');
    (BOUNTY_SHOP || []).forEach(b => b.item && put(b.id, '懸賞商店'));    put('bounty', '完成懸賞任務'); put('golddust', SK.tarot.name + '（2% 機率）'); put('stardust', SK.tarot.name + '（5% 機率）'); ['rn1', 'rn2', 'rn3', 'rn4'].forEach(r => put(r, '元素合劑（精煉時）')); put('burnt', SK.cooking.name + '（失敗）'); put('compost', '苗圃：以 10 爐渣製作');
  }
  function GATHER_EXTRA() {
    const r = [];
    (R.GEMS || []).forEach(g => r.push([g[0], '源石採掘（額外掉落）']));
    (R.FISH_SPECIAL || []).forEach(g => r.push([g[0], SK.hunting.name + '（特殊漁獲）']));
    (R.FISH_JUNK || []).forEach(g => r.push([g, SK.hunting.name + '（雜物）']));
    r.push(['nest', SK.salvage.name + '（稀有）']);
    return r;
  }
  function sourcesOf(id) { if (!SRC) buildSources(); return SRC[id] || []; }
  function tipHtml(id) {
    const it = I[id]; if (!it) return '';
    const eff = [];
    if (it.desc) eff.push(`<div class="dim">${it.desc}</div>`);
    if (it.heal) eff.push(`<div>回復生命 ${it.heal}</div>`);
    if (it.gear) eff.push(`<div>${gearLine(id)}</div>`);
    if (it.potion && it.txt) eff.push(`<div class="acc">${it.txt}</div>`);
    if (it.fam) eff.push(`<div>${famDesc(FAM[id])}</div>`);
    return `<b class="r${it.r}">${esc(it.name)}</b><div class="dim">${CATS[it.cat] || ''}${it.sell ? '・單價 ' + fmt(it.sell) : ''}</div>${eff.join('')}${(() => { const src = sourcesOf(id); return src.length ? `<div class="tip-src">來源：${src.slice(0, 5).map(esc).join('、')}${src.length > 5 ? `　等 ${src.length} 處` : ''}</div>` : ''; })()}<div class="tip-n">倉庫：${fmt(G.have(id))}</div>`;
  }
  const tipEl = document.createElement('div'); tipEl.id = 'itip'; tipEl.hidden = true; document.body.appendChild(tipEl);
  let tipFor = null;
  function showTip(el) {
    tipFor = el; tipEl.innerHTML = tipHtml(el.dataset.tip); tipEl.hidden = false;
    const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    let x = Math.min(window.innerWidth - w - 6, Math.max(6, r.left + r.width / 2 - w / 2)), y = r.top - h - 6;
    if (y < 6) y = r.bottom + 6;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  function hideTip() { tipFor = null; tipEl.hidden = true; }
  document.addEventListener('mouseover', e => {
    if (!matchMedia('(hover: hover)').matches) return;
    const el = e.target.closest('.ic[data-tip]');
    if (el && el !== tipFor) showTip(el); else if (!el && tipFor) hideTip();
  });
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('click', e => {
    const el = e.target.closest('.ic[data-tip]');
    if (el && !e.target.closest('[data-act]')) { if (tipFor === el && !matchMedia('(hover: hover)').matches) hideTip(); else showTip(el); return; }
    if (tipFor) hideTip();
  }, true);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const d = b.dataset, S = G.S;
    switch (d.act) {
      case 'go': go(d.page); break;
      case 'tab': tab[d.key] = d.v; render(); break;
      case 'start': G.startSkill(d.skill, d.id); break;
      case 'stop': G.stopAction(); break;
      case 'pool': G.spendPool(d.skill, d.id, +d.n); break;
      case 'bonfire': G.lightBonfire(d.id); break;
      case 'train': G.startSkill('training'); break;
      case 'build': G.buildObstacle(d.id); break;
      case 'destroy': if (confirm('拆除後被動效果會消失，重建需要再次支付費用。確定拆除？')) G.destroyObstacle(+d.slot); break;
      case 'tarotUp': G.tarotUpgrade(d.id, d.k, +d.j); break;
      case 'potUp': G.upgradePot(d.id); if (G.have(d.id) > 0) itemModal(d.id); else closeModal(); break;
      case 'plant': G.plant(d.t, +d.i, d.c, tab.compost !== false); break;
      case 'harvest': G.harvest(d.t, +d.i); break;
      case 'harvestAll': G.harvestAll(); break;
      case 'unlockPlot': G.unlockPlot(d.t); break;
      case 'compost': G.makeCompost(+d.n); break;
      case 'fight': G.startCombat(d.id); if (page !== 'combat') go('combat'); break;
      case 'dungeon': G.startDungeon(d.id); break;
      case 'resume': G.resumeCombat(); render(); break;
      case 'evStart': G.startEvent(); render(); break;
      case 'evMod': G.chooseEvMod(d.id); render(); break;
      case 'evQuit': if (confirm('確定放棄「黑暗降臨」？目前的輪數與修正都會清空（已得到的獎勵保留）。')) { G.quitEvent(); render(); } break;
      case 'readLore': loreModal(d.id); break;
      case 'claimLore': G.claimLore(d.id); render(); break;
      case 'style': G.setStyle(d.v); break;
      case 'spell': G.setSpell(d.id); break;
      case 'curse': G.setCurse(d.id); break;
      case 'aura': G.setAura(d.id); break;
      case 'alt': G.startAlt(d.id); break;
      case 'raidStart': G.startRaid(+d.i); break;
      case 'pillar': G.buildPillar(d.id); break;
      case 'shStart': G.startStronghold(d.id, +d.i); break;
      case 'enhOn': G.setEnh(d.id); break;
      case 'enhOff': G.setEnh(null, +d.i); break;
      case 'raidPick': G.raidChoose(+d.i); break;
      case 'raidPause': G.raidPause(); break;
      case 'raidQuit': if (confirm('確定撤退？將依目前完成的波數結算演習信用。')) G.endRaid('撤退'); break;
      case 'raidBuy': G.buyRaid(d.id); break;
      case 'eat': G.eat(); break;
      case 'foodSlot': G.selectFoodSlot(+d.i); break;
      case 'foodOff': G.unequipFood(+d.i); break;
      case 'drops': dropsModal(d.id); return;
      case 'lootAll': G.lootAll(); break;
      case 'slot': slotModal(d.slot); return;
      case 'equip': G.equip(d.id); closeModal(); break;
      case 'unequip': G.unequip(d.slot); closeModal(); break;
      case 'bury': G.bury(d.id, +d.n); if (!$('#modal').hidden) closeModal(); break;
      case 'tactic': G.toggleTactic(d.id); break;
      case 'task': G.newTask(+d.i); break;
      case 'extendTask': G.extendTask(); break;
      case 'bountyBuy': G.buyBounty(d.id); break;
      case 'item': itemModal(d.id); return;
      case 'obOpen': tab.obOpen = tab.obOpen === +d.slot ? null : +d.slot; break;
      case 'btab': tab.btab = +d.t; tab.bankQ = ''; break;
      case 'sellMode': tab.sellMode = !tab.sellMode; tab.sel = new Set(); break;
      case 'bsel': { const s = tab.sel || (tab.sel = new Set()); if (S.bankLock[d.id]) { toast('warn', I[d.id].name + ' 已鎖定'); return; } if (s.has(d.id)) s.delete(d.id); else s.add(d.id); break; }
      case 'bselAll': { const s = tab.sel || (tab.sel = new Set()); $$('#bankBody .slot').forEach(x => { if (!x.hidden && !S.bankLock[x.dataset.id]) s.add(x.dataset.id); }); break; }
      case 'bselNone': tab.sel = new Set(); break;
      case 'bsellSel': if (confirm('確定出售已選的 ' + tab.sel.size + ' 種物品（全部數量）？')) { G.sellMany([...tab.sel]); tab.sel = new Set(); } break;
      case 'lock': G.toggleLock(d.id); itemModal(d.id); return;
      case 'mvtab': G.setBankTab(d.id, +d.t); itemModal(d.id); break;
      case 'eqset': G.switchSet(+d.i); break;
      case 'baseAdd': baseModal(d.room); return;
      case 'baseIn': G.baseAssign(d.room, d.id); closeModal(); break;
      case 'baseOut': G.baseUnassign(d.id); break;
      case 'baseRotate': G.baseRotate(); break;
      case 'tokAll': G.claimTokens(I[d.id].mtok, 1e9); if (G.have(d.id) > 0) itemModal(d.id); else closeModal(); break;
      case 'autoFightTgl': S.opts.autoFight = S.opts.autoFight === false; G.save(); break;
      case 'sell': G.sell(d.id, +d.n); if (G.have(d.id) > 0) itemModal(d.id); else closeModal(); break;
      case 'use': G.useItem(d.id); if (G.have(d.id) > 0 && !I[d.id].potion) itemModal(d.id); else closeModal(); break;
      case 'setFood': G.setFood(d.id); toast('lv', '已設為作戰料理：' + I[d.id].name, I[d.id].icon); break;
      case 'buyUp': G.buyUpgrade(d.id); break;
      case 'buyCape': G.buyCape(d.id); break;
      case 'buyGlove': G.buyGlove(d.id); break;
      case 'buy': G.buyItem(d.id, +d.n); break;
      case 'op': opModal(d.id); return;
      case 'lvup': G.levelUp(d.id, +d.n); opModal(d.id); break;
      case 'elite': G.elite(d.id); opModal(d.id); break;
      case 'sqIn': G.setSquad([...S.squad, d.id]); opModal(d.id); break;
      case 'sqOut': G.setSquad(S.squad.filter(x => x !== d.id)); opModal(d.id); break;
      case 'sqLead': G.setSquad([d.id, ...S.squad.filter(x => x !== d.id)]); opModal(d.id); break;
      case 'pull': { const r = G.gacha(+d.n); if (r) { lastPulls = r; render(); } break; }
      case 'close': closeModal(); break;
      case 'export': { const t = $('#expTxt'); t.value = G.exportSave(); t.select(); try { navigator.clipboard.writeText(t.value); toast('lv', '已複製存檔文字'); } catch (er) { } break; }
      case 'import': try { G.importSave($('#impTxt').value); toast('lv', '匯入成功'); } catch (er) { toast('warn', '匯入失敗：' + er.message); } break;
      case 'famSlot': famModal(+d.slot); return;
      case 'famEq': G.equipFam(d.id, +d.slot); closeModal(); break;
      case 'famUn': G.unequipFam(+d.slot); break;
      case 'townBuild': G.townBuild(d.id, tab.biome || 'grass'); break;
      case 'buyLand': G.townBuyLand(d.id, +d.n); break;
      case 'deity': if (!S.town.deity || confirm('更換信仰需要 50,000,000 龍門幣，確定？')) G.setDeity(d.id); break;
      case 'townHeal': G.townHeal(); break;
      case 'elitePillar': G.buildElitePillar(d.id); break;
      case 'ancient': G.setAncient(d.id); break;
      case 'cookSel': G.setCookSel(d.st, d.id); break;
      case 'upItem': G.upgradeItem(d.id, +d.n); if (G.have(d.src) > 0) itemModal(d.src); else closeModal(); break;
      case 'passiveSlot': passiveModal(); return;
      case 'passiveSet': G.setPassive(d.id || null); closeModal(); break;
      case 'donate': G.townDonate(d.id, +d.n); break;
      case 'townTrade': G.townTrade(+d.i, +d.n); break;
      case 'claim': G.claimTask(d.id); break;
      case 'claimCasual': G.claimCasual(d.id); break;
      case 'skipCasual': G.skipCasual(d.id); break;
      case 'buyPet': G.buyPet(d.id); break;
      case 'reset': if (confirm('確定要刪除這台裝置上的存檔並重新開始？此動作無法復原。')) G.reset(); break;
    }
    if (!['close'].includes(d.act)) rerender();
  });

  // ═════ 事件 ═════
  G.on((type, data) => {
    if (type === 'toast') { toast(data.kind, data.text, data.icon); if (data.kind === 'lv' || data.kind === 'pet') rerender(); }
    else if (type === 'action' || type === 'refresh' || type === 'reload' || type === 'mastery') rerender();
    else if (type === 'offline') offlineModal(data);
    else if (type === 'town') { if (page === 'skill:town') rerender(); }
    else if (type === 'hit' && page === 'combat') { const el = document.getElementById(data.who === 'p' ? 'fE' : 'fP'); if (el && data.dmg) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); } }
  });

  // ═════ 啟動 ═════
  const loaded = G.load();
  render();
  if (!loaded) openModal(`<h2>歡迎來到羅德島，博士</h2><p>這是一款明日方舟主題的放置遊戲。選擇左側技能開始採集、加工、作戰；所有動作在離開頁面後仍會依離線時間結算。</p>
    <ul class="small"><li>先在「廢墟回收」「源石採掘」「釣魚」累積材料。</li><li>「宿舍炊事」做料理，作戰時回復生命。</li><li>到「作戰」頁裝備模組（倉庫已有一件近衛模組「可替換刀具套裝」）、挑戰切爾諾伯格的敵人。</li><li>累積合成玉到「尋訪」招募幹員，編入隊伍提升作戰能力。</li></ul>
    <button class="btn pri" data-act="close">開始</button>`);
  G.tick();
  function frame() { G.tick(); bars(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  setInterval(() => { if (document.hidden) G.tick(); live(); }, 300);
  setInterval(() => G.save(), 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); else G.tick(); });
  window.addEventListener('pagehide', () => G.save());
})();
