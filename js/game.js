// 羅德島放置錄：核心引擎
(function () {
  const R = window.RI;
  const { I, SK, A, E, AREAS, CLS, ELITE_GOLD, SHOP, NONCOMBAT, GATHER, ARTISAN_PRES, GEMS, HUNT_AREAS, FISH_SPECIAL, FISH_JUNK, FARM, PLOTS, POT, OBSTACLES, SPELLS, CURSES, AURAS, TACTICS, DUNGEONS, PETS, BOUNTY_SHOP, SLAYER_TIERS, FAM, SYNERGY, TOWN_RES, TOWN_B, TOWN_DONATE, TOWN_TRADE, TOWN_TASKS } = R;
  const TOWN_TICK = 5 * 60000;
  const OPS = window.RI_OPS, BASE = window.RI_BASE || {}, BASE_ROOMS = window.RI_BASE_ROOMS || [];
  const SAVE_KEY = 'rhodesIdle.save.v2';
  const VERSION = 2;
  const MAX_LV = 99;

  // ── 經驗表 ──
  const XP_TABLE = [0, 0];
  { let pts = 0; for (let l = 1; l < 120; l++) { pts += Math.floor(l + 300 * Math.pow(2, l / 7)); XP_TABLE[l + 1] = Math.floor(pts / 4); } }
  function levelOf(xp) { let l = 1; while (l < MAX_LV && xp >= XP_TABLE[l + 1]) l++; return l; }
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pickW = (list) => { const tot = list.reduce((s, x) => s + x[1], 0); let r = Math.random() * tot; for (const x of list) if ((r -= x[1]) < 0) return x; return list[list.length - 1]; };

  // ── 狀態 ──
  function newState() {
    const skills = {};
    for (const k in SK) skills[k] = { xp: 0 };
    skills.hitpoints.xp = XP_TABLE[10];
    const farm = { open: {}, plots: {} };
    for (const k in PLOTS) { farm.open[k] = PLOTS[k].free; farm.plots[k] = Array(PLOTS[k].n).fill(null); }
    return {
      v: VERSION, created: Date.now(), last: Date.now(),
      gold: 5000, orundum: 0,
      bank: { '7001': 3, 'food1': 15, 'g_guard1': 1, 'seed_crop1': 6, 'seed_herb1': 4, 'bone1': 10 },
      skills, mastery: {}, pool: {},
      action: null, combat: null, hp: 100,
      food: 'food1', foods: ['food1', null, null], foodSlot: 0, styles: { melee: 'attack', ranged: 'accurate', magic: 'magic' }, spell: 'sp1',
      equip: {}, tactics: [], prayer: 0, pot: {},
      slayer: { task: null, tier: 0 },
      ops: { char_002_amiya: { lv: 1, elite: 0, pot: 1 } }, squad: ['char_002_amiya'],
      upgrades: {}, farm, train: { built: {}, nb: {}, pillar: null, elite: null }, cook: { sel: {}, p: {} }, passive: null, ancient: null, tarot: {}, bonfire: null, pets: {},
      loot: [], dungeons: {}, kills: {}, found: {}, pity: 0,
      stats: { actions: 0, kills: 0, deaths: 0, goldEarned: 0, pulls: 0, dungeons: 0, steals: 0, stuns: 0, harvests: 0 },
      opts: { notifyDrops: true }, milestones: {}, petMap12: 1, ammoGift: 1,
      bankLock: {}, bankTab: {}, gloves: {}, curse: null, aura: null, qn: [0, 0, 0], cn: [0, 0, 0], enh: { own: {}, eq: [null, null, null] }, altSel: {}, raid: null, raidCoins: 0, raidUp: {}, raidBest: 0, eqSet: 0, eqSets: [null, {}, {}], base: { rooms: {}, mood: {} },
      summon: { slots: [null, null], marks: {} }, fishUnlock: {}, rocks: {}, event: null,
      town: { last: Date.now(), pop: 6, res: { food: 150, build: 120, stone: 80, metal: 0, med: 0 }, b: { dorm: 1, farm: 1 }, tax: 10, tasks: {}, ticks: 0, health: 100, deity: null, bio: { grass: { land: 10, b: { dorm: 1, farm: 1 } } } },
    };
  }
  let S = newState();
  let clock = Date.now();

  // ── 事件 ──
  const listeners = [];
  function emit(type, data) { for (const f of listeners) f(type, data); }
  let batch = null;
  function notify(kind, text, icon) { if (batch) { if (kind === 'op' || kind === 'pet') batch.notes.push(text); return; } emit('toast', { kind, text, icon }); }

  // ── 修飾值 ──
  let modCache = null;
  function invalidate() { modCache = null; if (P) recalc(); }
  function halfNeg(o) { const r = {}; for (const k in o) r[k] = o[k] < 0 ? o[k] / 2 : o[k]; return r; } // 梅沃爾：演習關卡精通 99，負面效果減半
  // 梅沃爾統計：各技能動作次數與花費時間、一般統計
  function stat(k, v) { S.stats[k] = (S.stats[k] || 0) + (v == null ? 1 : v); }
  function skStat(sk, ms) { const o = S.stats.sk || (S.stats.sk = {}), r = o[sk] || (o[sk] = [0, 0]); r[0]++; r[1] += ms; }
  function addMods(m, src) { for (const k in src) if (typeof src[k] === 'number') m[k] = (m[k] || 0) + src[k]; }
  function mods() {
    if (modCache) return modCache;
    const m = {};
    // 梅沃爾：關卡加成需要前面每一關都已建造才生效；被動支柱需 10 關全部建造
    let full = true;
    for (let slot = 0; slot < OBSTACLES.length; slot++) { const ob = OBSTACLES[slot].find(o => o.id === S.train.built[slot]); if (!ob) { full = false; break; } addMods(m, masteryLv('training', ob.id) >= 99 ? halfNeg(ob.mods) : ob.mods); }
    if (full && S.train.pillar) { const pl = R.PILLARS.find(p => p.id === S.train.pillar); if (pl) addMods(m, pl.mods); const pe = S.train.elite && R.ELITE_PILLARS.find(p => p.id === S.train.elite); if (pe) addMods(m, pe.mods); }
    for (const p of PETS) if (S.pets[p.id]) addMods(m, p.mods);
    // 塔羅占卜（梅沃爾 Astrology）：每顆星的加成 × 該星等級
    for (const a of A.tarot) {
      const t = S.tarot[a.id]; if (!t) continue;
      ['s', 'u'].forEach(kd => (kd === 's' ? a.std : a.uq).forEach(([, mm], j) => { const lv = t[kd][j] || 0; if (lv) for (const k in mm) m[k] = (m[k] || 0) + mm[k] * lv; }));
    }
    // 合劑：有對應加成鍵的直接套用（只在該技能進行時才會消耗次數）
    for (const sc in S.pot) { const it = I[S.pot[sc].id], d = it && POT[it.potion]; if (d && d.mk) m[d.mk] = (m[d.mk] || 0) + it.val; }
    m['int:mining'] = (m['int:mining'] || 0) + 5 * upg('drill');
    m['int:salvage'] = (m['int:salvage'] || 0) + 5 * upg('hook');
    m['int:hunting'] = (m['int:hunting'] || 0) + 5 * upg('trap') + (upg('trap') >= 7 ? 5 : 0);
    m['int:factory'] = (m['int:factory'] || 0) + 8 * upg('factoryLv');
    m['pres:workshop'] = (m['pres:workshop'] || 0) + 4 * upg('workshopLv');
    SHOP.forEach(u => { if (u.mods && upg(u.id)) addMods(m, u.mods); }); // 神殿地城解鎖的商店升級
    // 戰鬥被動欄（梅沃爾王庭之霧解鎖）：只取該物品的被動效果
    if (S.passive && I[S.passive] && I[S.passive].gear && I[S.passive].gear.mods) addMods(m, I[S.passive].gear.mods);
    // 召喚物與協同
    const eqF = S.summon.slots.filter(s => s && s.n > 0).map(s => s.id);
    eqF.forEach(id => addMods(m, FAM[id].mods));
    SYNERGY.forEach(sy => { if (eqF.includes(sy.a) && eqF.includes(sy.b) && synOk(sy)) addMods(m, sy.mods); });
    // 城鎮建築的永久加成
    TOWN_B.forEach(b => { const n = S.town.b[b.id] || 0; if (n && b.mods) for (const k in b.mods) m[k] = (m[k] || 0) + b.mods[k] * n; });
    // 裝備：斗篷、手套（有剩餘次數才生效）、首飾
    for (const slot in S.equip) {
      const it = I[S.equip[slot]]; if (!it || !it.gear) continue;
      if (it.glove && !(S.gloves[it.id] > 0)) continue;
      if (it.cons && !(S.cn[S.eqSet] > 0)) continue;
      if (it.capeMax) R.CAPES.forEach(c => { if (I[c.id].capeOf) addMods(m, I[c.id].gear.mods); });
      if (it.gear.mods) addMods(m, it.gear.mods);
    }
    // 據點強化元件
    (S.enh.eq || []).forEach(id => { const en = id && R.ENH.find(x => x.id === id); if (en) addMods(m, en.mods); });
    // 基建派駐
    const bb = baseBonus(); for (const k in bb) m[k] = (m[k] || 0) + bb[k];
    return (modCache = m);
  }
  const mod = (k) => mods()[k] || 0;

  // ── 倉庫 ──
  function have(id) { return id === 'GOLD' ? S.gold : (S.bank[id] || 0); }
  function bankMax() { return 40 + upg('bank') * 8 + mod('bankSlots'); }
  function bankUsed() { return Object.keys(S.bank).length; }
  function canAdd(id) { return id === 'GOLD' || S.bank[id] > 0 || bankUsed() < bankMax(); }
  function add(id, n) {
    if (!n) return true;
    if (id === 'GOLD') { S.gold += n; if (n > 0) { S.stats.goldEarned += n; if (batch) batch.gold += n; } return true; }
    if (n > 0 && !canAdd(id)) return false;
    S.bank[id] = (S.bank[id] || 0) + n;
    if (S.bank[id] <= 0) delete S.bank[id];
    if (n > 0) { S.found[id] = true; if (batch) batch.items[id] = (batch.items[id] || 0) + n; }
    return true;
  }
  function addOrundum(n) { S.orundum += n; if (batch) batch.orundum += n; }
  function upg(id) { return S.upgrades[id] || 0; }

  // ── 經驗與精通 ──
  function skillLv(k) { return levelOf(S.skills[k].xp); }
  function xpMult(k) {
    let p = mod('xp:' + k);
    if (SK[k].type !== 'combat') { p += mod('xpAll'); if (bonfireOn()) p += S.bonfire.boost * 100; p += potVal('xp', k); }
    return 1 + p / 100;
  }
  function addXP(k, xp, raw) {
    const before = skillLv(k);
    xp = raw ? xp : xp * xpMult(k);
    S.skills[k].xp += xp;
    if (batch) batch.xp[k] = (batch.xp[k] || 0) + xp;
    const after = skillLv(k);
    if (after > before) {
      notify('lv', SK[k].name + ' 升到 ' + after + ' 級', SK[k].icon);
      for (let l = before + 1; l <= after; l++) if (l % 10 === 0 && !S.milestones[k + l]) { S.milestones[k + l] = 1; addOrundum(50); notify('lv', SK[k].name + ' 達到 ' + l + ' 級：合成玉 +50', 'assets/item/DIAMOND_SHD.png'); }
      if (SK[k].type === 'combat') invalidate();
    }
  }
  const mKey = (skill, id) => skill + ':' + id;
  function masteryXP(skill, id) { return S.mastery[mKey(skill, id)] || 0; }
  function masteryLv(skill, id) { return levelOf(masteryXP(skill, id)); }
  function mItems(skill) { return skill === 'farming' ? FARM : (A[skill] || []); }
  function poolMax(skill) { return Math.round((mItems(skill).length * 500000 || 1) * (1 + mod('poolCap') / 100)); } // 梅沃爾：每個項目 500,000
  function poolPct(skill) { return (S.pool[skill] || 0) / poolMax(skill); }
  function poolCP(skill, i) { return poolPct(skill) >= [0.1, 0.25, 0.5, 0.95][i]; }
  // 梅沃爾：每個技能的精通池檢查點效果都不同（照各技能原作對應）
  const MX5 = ['精通經驗 +5%', { mxp: 5 }];
  const PCP = {
    _: [MX5, ['動作間隔 −3%', { int: 3 }], ['雙倍機率 +5%', { dbl: 5 }], ['材料保留 +10%', { pres: 10 }]],
    salvage: [MX5, ['雙倍機率 +5%', { dbl: 5 }], ['出售回收物資時龍門幣 +50%', { sellGold: 50 }], ['取得醫療箱時數量 +1', { nest: 1 }]],
    hunting: [MX5, ['不再釣到雜物', { noJunk: 1 }], ['雙倍機率 +5%', { dbl: 5 }], ['釣到特殊收穫時，25% 機率再得一件', { spExtra: 25 }]],
    power: [MX5, ['動作間隔 −10%', { int: 10 }], ['燃燒時得到燃料基礎售價 25% 的龍門幣', { burnGold: 25 }], ['所有技能精通經驗 +5%', { mxpAll: 5 }]],
    cooking: [MX5, ['雙倍機率 +5%', { dbl: 5 }], ['材料保留 +10%', { pres: 10 }], ['所有料理回復量 +10%', { heal: 10 }]],
    mining: [MX5, ['礦脈重生時間 −10%', { rockResp: 10 }], ['動作間隔 −0.2 秒', { intSec: 0.2 }], ['礦脈耐久 +10', { rockHp: 10 }]],
    workshop: [MX5, ['材料保留 +5%', { pres: 5 }], ['材料保留 +5%', { pres: 5 }], ['雙倍機率 +10%', { dbl: 10 }]],
    intel: [['隱匿值 +30、技能經驗 +3%', { stealth: 30, xp: 3 }], ['動作間隔 −0.2 秒、精通經驗 +3%', { intSec: 0.2, mxp: 3 }], ['龍門幣 +100%', { gold: 100 }], ['隱匿值 +100、區域專屬掉落機率 ×3', { stealth: 100, areaU: 3 }]],
    farming: [MX5, ['作物不會枯萎', { noDie: 1 }], ['收成數量 +5%', { yield: 5 }], ['生長時間 −10%', { grow: 10 }]],
    fletching: [MX5, ['製作彈藥時每次 +1', { plusAm: 1 }], ['製作弩矢時每次 +1', { plusBo: 1 }], ['動作間隔 −0.2 秒', { intSec: 0.2 }]],
    crafting: [MX5, ['材料保留 +5%', { pres: 5 }], ['動作間隔 −0.2 秒', { intSec: 0.2 }], ['製作戒指／項鍊時每次 +1', { plusJw: 1 }]],
    refining: [MX5, ['精煉結晶時基礎經驗 +150%', { runeXp: 150 }], ['材料保留 +10%', { pres: 10 }], ['精煉結晶（含複合結晶）時每次 +5', { plusRune: 5 }]],
    pharmacy: [MX5, ['技能經驗 +3%', { xp: 3 }], ['材料保留 +5%', { pres: 5 }], ['雙倍機率 +10%', { dbl: 10 }]],
    training: [MX5, ['演習獲得的龍門幣 +10%', { gold: 10 }], ['演習建造的材料與龍門幣費用 −10%', { cost: 10 }], ['演習建造的材料費用 −15%', { icost: 15 }]],
    summon: [MX5, ['製作一、二階召喚協議時憑證 −1', { shard12: 1 }], ['材料保留 +10%', { pres: 10 }], ['製作數量 +10、三階協議憑證 −1', { plusSum: 10, shard3: 1 }]],
    tarot: [MX5, ['星塵機率 +5%', { dust: 5 }], ['金色星塵機率 +3%', { gdust: 3 }], ['星塵機率 +2%、金色星塵機率 +2%', { dust: 2, gdust: 2 }]],
  };
  const pcpList = skill => PCP[skill] || PCP._;
  function poolCPText(skill) { return pcpList(skill).map(x => x[0]); }
  // 目前已達成的檢查點效果加總
  function pcp(skill, k) { const L = pcpList(skill); let v = 0; for (let i = 0; i < 4; i++) if (L[i][1][k] && poolCP(skill, i)) v += L[i][1][k]; return v; }
  // 梅沃爾各技能的「項目精通」效果（取代通用公式）
  function mfx(sk, ml) {
    const n10 = Math.floor(ml / 10), m99 = ml >= 99;
    switch (sk) {
      case 'salvage': return { dbl: n10 * 5, intSec: m99 ? 0.2 : 0 };
      case 'hunting': return { dbl: ml * 0.4 };
      case 'power': return { int: ml * 0.1 };
      case 'mining': return { dbl: m99 ? 15 : n10 };
      case 'workshop': return { pres: [10, 30, 50, 70, 90].filter(x => ml >= x).length * 5 + (m99 ? 10 : 0), dbl: [20, 40, 60, 80].filter(x => ml >= x).length * 5 + (m99 ? 10 : 0) };
      case 'fletching': case 'crafting': case 'pharmacy': return { pres: ml * 0.2 + (m99 ? 5 : 0) };
      case 'training': return { int: n10 * 3 };
      case 'cooking': case 'refining': case 'summon': case 'farming': case 'intel': return {};
      default: return { int: Math.min(9, n10), dbl: ml * 0.2 + (m99 ? 5 : 0), pres: ml >= 50 ? 5 : 0 };
    }
  }
  // 梅沃爾：發電站（Firemaking）燃料精通 99 → 所有技能精通經驗 +0.25%；精通池 95% → +5%
  function mxpAll() { let v = pcp('power', 'mxpAll'); for (const a of A.power || []) if (masteryLv('power', a.id) >= 99) v += 0.25; return v; }
  // 梅沃爾精通經驗：[(已解鎖項目 × 總精通/最大總精通) + (項目精通等級 × 項目數/10)] × 動作秒數 × 0.5 × (1 + 加成)
  const mTotCache = {};
  function masteryTotals(skill) {
    const lv = skillLv(skill), c = mTotCache[skill];
    if (c && c.lv === lv) return c;
    const acts = mItems(skill); let unlocked = 0, tot = 0;
    for (const a of acts) { if (lv >= (a.lv || 1)) unlocked++; tot += masteryLv(skill, a.id); }
    return (mTotCache[skill] = { lv, unlocked, tot, n: acts.length || 1 });
  }
  const GOLBIN = 'enemy_1002_nsabr';
  function addMastery(skill, id, timeSec) {
    const k = mKey(skill, id), T = masteryTotals(skill), ml = masteryLv(skill, id);
    const x = (T.unlocked * T.tot / (T.n * MAX_LV) + ml * T.n / 10) * timeSec * 0.5 * (1 + (mod('masteryXP') + mod('mxp:' + skill) + pcp(skill, 'mxp') + mxpAll()) / 100);
    const before = ml;
    S.mastery[k] = (S.mastery[k] || 0) + x;
    S.pool[skill] = Math.min(poolMax(skill), (S.pool[skill] || 0) + x * (skillLv(skill) >= 99 ? 0.5 : 0.25));
    if (timeSec >= 0.5) rollPet('ty', timeSec * (1 + poolPct(skill)) * skillLv(skill) / 25e6);
    if (S.mastery[k] >= 104273167) rollPet('saki', 1);
    const after = levelOf(S.mastery[k]);
    if (after > before) { delete mTotCache[skill]; if (skill === 'training' && after >= 99) modCache = null; if (!batch && after % 10 === 0) emit('mastery', { skill, id }); }
  }
  function rollToken(skill) { const id = 'mtok_' + skill; if (I[id] && Math.random() < masteryTotals(skill).unlocked / 18500) produce(id, 1); }
  function claimTokens(skill, n) {
    const id = 'mtok_' + skill, per = poolMax(skill) * 0.001; let used = 0;
    while (used < n && have(id) > 0 && (S.pool[skill] || 0) + per <= poolMax(skill)) { add(id, -1); S.pool[skill] = (S.pool[skill] || 0) + per; used++; }
    if (!used) notify('warn', '精通池已滿，無法再使用'); else notify('lv', SK[skill].name + '精通池 +' + Math.round(per * used).toLocaleString(), I[id].icon);
    emit('refresh'); save(); return used;
  }
  function spendPool(skill, id, levels) {
    const k = mKey(skill, id);
    let n = 0;
    while (n < levels) {
      const lv = levelOf(S.mastery[k] || 0); if (lv >= MAX_LV) break;
      const need = XP_TABLE[lv + 1] - (S.mastery[k] || 0);
      if ((S.pool[skill] || 0) < need) break;
      S.pool[skill] -= need; S.mastery[k] = XP_TABLE[lv + 1]; n++; delete mTotCache[skill];
    }
    if (!n) notify('warn', '精通池經驗不足'); else save();
    emit('refresh');
  }

  // ── 合劑 ──
  function potScopeFor(type) { return POT[type].scope; }
  function potVal(type, skill) {
    const scope = POT[type].scope;
    const p = S.pot[scope]; if (!p) return 0;
    const it = I[p.id]; if (it.potion !== type) return 0;
    if (skill && !potApplies(scope, skill)) return 0;
    return it.val;
  }
  function potApplies(scope, skill) {
    if (scope === 'combat') return skill === 'combat';
    if (scope === 'gather') return GATHER.includes(skill);
    if (scope === 'artisan') return ARTISAN_PRES.includes(skill);
    if (scope === 'skill') return SK[skill] && SK[skill].type !== 'combat';
    return scope === skill;
  }
  function usePotion(id) {
    const it = I[id]; if (!it || !it.potion || have(id) < 1) return;
    add(id, -1); stat('potsUsed');
    S.pot[it.scope] = { id, charges: it.charges + mod('potCharges') };
    invalidate(); notify('lv', '使用 ' + it.name, it.icon); emit('refresh'); save();
  }
  function chargePot(skill) {
    for (const scope in S.pot) {
      if (!potApplies(scope, skill)) continue;
      if (Math.random() * 100 < mod('potPres')) continue; // 塔羅：合劑次數保留
      const p = S.pot[scope];
      if (--p.charges <= 0) {
        if (have(p.id) > 0) { add(p.id, -1); stat('potsUsed'); p.charges = I[p.id].charges + mod('potCharges'); }
        else { delete S.pot[scope]; invalidate(); notify('warn', I[p.id].name + ' 已用完'); }
      }
    }
  }
  // 梅沃爾：合劑階級依精通（1／20／50／90）；倉庫中 3 瓶低階可換 1 瓶高階（需要該階的精通等級）
  function potTier(t) { const ml = masteryLv('pharmacy', 'pot_' + t); return R.POT_TIER_ML.filter(x => ml >= x).length; }
  function potOut(a) { if (a.pot) a.out[0] = 'pot_' + a.pot + potTier(a.pot); return a.out[0]; }
  function upgradePot(id) {
    const it = I[id]; if (!it || !it.potion || it.tier >= 3) return;
    const need = R.POT_TIER_ML[it.tier + 1];
    if (masteryLv('pharmacy', 'pot_' + it.potion) < need) { notify('warn', '需要該合劑的精通等級 ' + need); return; }
    const n = Math.floor(have(id) / 3); if (n < 1) { notify('warn', '需要 3 瓶才能升階'); return; }
    const nid = 'pot_' + it.potion + (it.tier + 2);
    if (!canAdd(nid)) { notify('warn', '倉庫已滿'); return; }
    add(id, -3 * n); add(nid, n); notify('lv', I[nid].name + ' ×' + n, I[nid].icon); emit('refresh'); save();
  }

  // ── 寵物 ──
  function rollPet(src, chanceMul) {
    const pet = PETS.find(p => p.src === src && !S.pets[p.id]);
    if (!pet) return;
    if (Math.random() < chanceMul) { S.pets[pet.id] = true; invalidate(); notify('pet', '夥伴加入：' + pet.name + '！', pet.icon); }
  }
  function rollPetById(id, chance) { const pet = PETS.find(p => p.id === id); if (pet && !S.pets[id] && Math.random() < chance) { S.pets[id] = true; invalidate(); notify('pet', '夥伴加入：' + pet.name + '！', pet.icon); } }

  // ── 技能動作 ──
  function findAct(skill, id) { return skill === 'altmagic' ? R.ALT_MAGIC.find(a => a.id === id) : (A[skill] || []).find(a => a.id === id); }
  function actInterval(a) {
    let t = a.time;
    const ml = masteryLv(a.skill, a.id);
    // 梅沃爾盜竊：基礎 3 秒，對象精通 50 −0.2 秒、精通池 25% −0.2 秒，其餘為百分比縮減
    t -= mod('intSec:' + a.skill);
    if (a.skill === 'intel') { t -= (ml >= 50 ? 0.2 : 0) + pcp('intel', 'intSec'); t *= 1 - Math.min(60, mod('int:intel')) / 100; return Math.max(0.5, t) * 1000; }
    const mf = mfx(a.skill, ml);
    t -= (mf.intSec || 0) + pcp(a.skill, 'intSec');
    let red = (mf.int || 0) + mod('int:' + a.skill) + mod('int:all') + pcp(a.skill, 'int');
    t *= 1 - Math.min(60, red) / 100;
    return Math.max(0.5, t) * 1000;
  }
  // ── 釣魚 ──
  function fishAreaOpen(id) { const ar = HUNT_AREAS.find(x => x.id === id); return !!ar && (!ar.need || !!S.fishUnlock[id]); }
  function fishRoll(a) {
    const ar = HUNT_AREAS.find(x => x.id === a.area), ml = masteryLv('hunting', a.id);
    const special = Math.min(1, ar.special + ((ml >= 50 ? 3 : 0) + mod('fishSp')) / 100);
    const junk = ml >= 65 || pcp('hunting', 'noJunk') ? 0 : Math.min(ar.junk, 1 - special);
    return { special, junk, fish: Math.max(0, 1 - special - junk) };
  }
  function unlockFish(id) {
    const it = I[id]; if (!it || it.use !== 'unlockFish' || have(id) < 1) return;
    const ar = HUNT_AREAS.find(x => x.id === it.area);
    if (S.fishUnlock[ar.id]) { notify('warn', ar.name + ' 已經解鎖'); return; }
    S.fishUnlock[ar.id] = true; add(id, -1);
    notify('lv', '解鎖釣場：' + ar.name, it.icon);
  }
  function huntInterval(a) {
    const t = rnd(a.tmin * 10, a.tmax * 10) / 10;
    return actInterval(Object.assign({}, a, { time: t }));
  }
  function doubleChance(a) {
    let c = (mfx(a.skill, masteryLv(a.skill, a.id)).dbl || 0) + mod('dbl:' + a.skill) + mod('dbl:all') + pcp(a.skill, 'dbl') + (a.station ? stationDbl(a.station) : 0);
    if (GATHER.includes(a.skill)) c += potVal('gather', a.skill);
    return Math.min(100, c) / 100;
  }
  function presChance(a) {
    let c = mod('pres:' + a.skill) + pcp(a.skill, 'pres') + (mfx(a.skill, masteryLv(a.skill, a.id)).pres || 0);
    if (ARTISAN_PRES.includes(a.skill)) c += potVal('art', a.skill);
    return Math.min(80, c) / 100;
  }
  function burnChance(a) {
    // 梅沃爾：基礎成功 70%，每級精通 +0.6%，精通 50 級時 100%
    let c = Math.max(0, 30 - masteryLv('cooking', a.id) * 0.6 - mod('cookSucc')) * (1 - (mod('burn') + potVal('cook', 'cooking')) / 100);
    return Math.max(0, c) / 100;
  }
  // 梅沃爾炊事站：烤爐／燉鍋每級完美 +1%、雙倍 +0／1／2%；火堆提高經驗，最後一級完美 +3%
  const STATION_UP = { fire: 'cFire', furnace: 'cFurnace', pot: 'cPot' }, FIRE_XP = [0, 5, 10, 15, 20, 30, 40, 50, 60, 70];
  function stationDbl(st) { return st === 'fire' ? 0 : [0, 0, 1, 2][upg(STATION_UP[st])]; }
  // 梅沃爾完美烹調：精通 10～90 每 10 級 +5%、精通 99 再 +50%（最多 95%），另加炊事站升級
  function perfectChance(a) {
    if (!a.station) return 0;
    const ml = masteryLv('cooking', a.id), n = upg(STATION_UP[a.station]);
    const c = Math.min(45, Math.floor(ml / 10) * 5) + (ml >= 99 ? 50 : 0) + (a.station === 'fire' ? (n >= 9 ? 3 : 0) : n) + mod('perfect');
    return Math.min(100, c) / 100;
  }
  function fireXpMul(a) { return a.station === 'fire' ? 1 + FIRE_XP[upg('cFire')] / 100 : 1; }
  // 梅沃爾被動烹調：主動烹調時，另外兩個炊事站若已選好料理，會以 5 倍時間自動烹調（無經驗、無精通、必定成功、不會雙倍或完美）
  function cookPassive(dt, active) {
    for (const st of ['fire', 'furnace', 'pot']) {
      if (st === active) continue;
      const id = S.cook.sel[st], b = id && findAct('cooking', id); if (!b || skillLv('cooking') < b.lv) continue;
      const iv = actInterval(b) * 5; S.cook.p[st] = (S.cook.p[st] || 0) + dt;
      while (S.cook.p[st] >= iv) {
        S.cook.p[st] -= iv;
        if (!(b.in || []).every(([x, n]) => have(x) >= n) || !canAdd(b.out[0])) { S.cook.p[st] = 0; break; }
        b.in.forEach(([x, n]) => add(x, -n)); add(b.out[0], b.out[1]);
      }
    }
  }
  function setCookSel(st, id) { S.cook.sel[st] = S.cook.sel[st] === id ? null : id; emit('refresh'); save(); }
  // 梅沃爾隱匿值：技能等級 + 對象精通等級（精通 99 再 +75）+ 精通池 10% +30 / 95% +100 + 其他加成
  function stealthOf(a) { const ml = masteryLv('intel', a.id); return skillLv('intel') + ml + (ml >= 99 ? 75 : 0) + pcp('intel', 'stealth') + mod('stealth') + potVal('thief', 'intel'); }
  function areaUniqueChance() { return (pcp('intel', 'areaU') || 1) / 500; }
  function stealGold(a) { return 1 + masteryLv('intel', a.id) / 100 + pcp('intel', 'gold') / 100 + (mod('gold') + mod('gold:intel')) / 100; }
  // 梅沃爾：min(1, (100+隱匿)/(100+察覺))，隱匿 ≥ 察覺即必定成功
  function stealChance(a) { return Math.min(1, (100 + stealthOf(a)) / (100 + a.per)); }
  // 梅沃爾：專屬物品機率 (100+隱匿)/(10000×察覺)；物品加倍 min(1, 隱匿/(4×察覺))，與其他雙倍來源相加
  function uniqueChance(a) { return (100 + stealthOf(a)) / (10000 * a.per); }
  function stealDoubleChance(a) { return Math.min(1, stealthOf(a) / (4 * a.per) + (mod('dbl:intel') + mod('dbl:all')) / 100); }
  function canDo(a, quiet) {
    if (skillLv(a.skill) < a.lv) return false;
    if (a.gold && S.gold < a.gold) return false;
    for (const [id, n] of a.in || []) if (have(id) < n) return false;
    if (a.skill === 'hunting' && !fishAreaOpen(a.area)) return false;
    if (a.skill === 'summon' && marks(a.id) < 1) return false;
    return true;
  }
  function raidBusy() { if (S.raid) { notify('warn', '突襲演習進行中，請先撤退'); return true; } return false; }
  function startSkill(skill, id) {
    if (raidBusy()) return;
    if (skill === 'training') return startTraining();
    const a = findAct(skill, id);
    if (!a) return;
    // 梅沃爾 Multi-Tree：同時回收兩種物資
    if (skill === 'salvage' && upg('multiTree') && S.action && S.action.skill === 'salvage') {
      if (id === S.action.id2) { S.action.id2 = null; S.action.iv = actInterval(findAct('salvage', S.action.id)); emit('action'); return; }
      if (id === S.action.id) { if (S.action.id2) { S.action.id = S.action.id2; S.action.id2 = null; S.action.iv = actInterval(findAct('salvage', S.action.id)); emit('action'); } else stopAction(); return; }
      if (!canDo(a)) { notify('warn', '等級不足'); return; }
      S.action.id2 = id; S.action.iv = Math.max(actInterval(findAct('salvage', S.action.id)), actInterval(a)); emit('action'); return;
    }
    if (S.action && S.action.skill === skill && S.action.id === id) { stopAction(); return; }
    if (!canDo(a)) { notify('warn', skillLv(skill) < a.lv ? '等級不足' : skill === 'summon' && marks(a.id) < 1 ? '尚未發現「' + FAM[a.id].name + '」的印記：先進行' + FAM[a.id].skills.map(s => s === 'combat' ? '作戰' : SK[s].name).join('或') : '材料不足'); return; }
    if (a.station) S.cook.sel[a.station] = id;
    stopAction(true);
    S.action = { skill, id, progress: 0, iv: skill === 'hunting' ? huntInterval(a) : actInterval(a) };
    emit('action');
  }
  function stopAction(silent) {
    const wasCombat = !!S.combat; S.combat = null; S.action = null; if (wasCombat && P) recalc();
    if (!silent) emit('action');
  }
  function produce(id, n) {
    if (!add(id, n)) { notify('warn', '倉庫已滿：無法存放 ' + I[id].name); return false; }
    return true;
  }
  // ── 召喚印記（梅沃爾 Summoning Marks）──
  // 在召喚物對應的技能完成有經驗的動作時有機率發現：機率 = 動作秒數 ÷ ((階級＋1)² × 200)，已裝備該召喚物時 ×2.5（作戰 ×2）
  // 發現第 1 個印記後，要先得到一份該召喚協議才會繼續發現；印記 1／6／16／31／46／61 個時升到 Lv 1～6
  const MARK_CUM = [1, 6, 16, 31, 46, 61], ART_SEC = { workshop: 1.7, fletching: 1.3, crafting: 1.65, refining: 1.7, pharmacy: 1.7 };
  function famTier(f) { return f.lv < 25 ? 1 : f.lv < 60 ? 2 : 3; }
  function marks(id) { return (S.summon.marks || {})[id] || 0; }
  function markLv(id) { const m = marks(id); return MARK_CUM.filter(x => m >= x).length; }
  function rollMark(sk, sec) {
    if (sk === 'summon' || !sec) return;
    for (const id in FAM) {
      const f = FAM[id]; if (!f.skills.includes(sk) || skillLv('summon') < f.lv) continue;
      const m = marks(id); if (m >= 61 || (m >= 1 && !S.found[id])) continue;
      const eq = S.summon.slots.some(s => s && s.id === id) ? (sk === 'combat' ? 2 : 2.5) : 1;
      if (Math.random() < sec / (Math.pow(famTier(f) + 1, 2) * 200) * eq) {
        const lv0 = markLv(id); (S.summon.marks || (S.summon.marks = {}))[id] = m + 1;
        if (markLv(id) > lv0) { notify('lv', (m ? '印記升級：' : '發現召喚印記：') + f.name + '（Lv ' + markLv(id) + '）', f.icon); if (Object.keys(FAM).every(x => markLv(x) >= 4)) rollPet('mark', 1); }
      }
    }
  }
  function markSec(a, sec) { return ART_SEC[a.skill] || (a.skill === 'cooking' ? a.time * 0.85 : a.skill === 'power' ? a.time * 0.6 : sec); }
  // ── 礦石耐久（梅沃爾 Rock HP）：上限 5＋精通等級，每 10 秒回 1；挖空後要等重生 ──
  function rockMax(a) { return 5 + masteryLv('mining', a.id) + pcp('mining', 'rockHp') + mod('rockHp'); }
  function rock(a) {
    const r = S.rocks[a.id] || (S.rocks[a.id] = { hp: rockMax(a), t: clock }), mx = rockMax(a);
    if (r.hp < mx) { const g = Math.floor((clock - r.t) / 10000); if (g > 0) { r.hp = Math.min(mx, r.hp + g); r.t += g * 10000; } } else r.t = clock;
    return r;
  }
  function rockResp(a) { return a.resp * 1000 * (1 - pcp('mining', 'rockResp') / 100); }
  function completeSkill(a) {
    if (!canDo(a)) return 'mat';
    const sk = a.skill, ivSec = S.action.iv / 1000;
    // 情報蒐集
    if (sk === 'intel') {
      if (Math.random() > stealChance(a)) {
        S.stats.stuns++; S.action.stun = 3000; chargePot('intel');
        // 梅沃爾：偷竊失敗受到對象最大傷害以內的傷害（可被傷害減免降低），需要料理與自動進食
        const p = getP(), dmg = Math.max(1, Math.floor(rnd(1, a.maxHit || 10) * (1 - p.dr / 100)));
        S.hp -= dmg; S.stats.intelDmg = (S.stats.intelDmg || 0) + dmg; autoEat();
        if (S.hp <= 0) { S.hp = p.maxHp; notify('warn', '情報蒐集失手，被「' + (a.name || a.id) + '」打倒，已停止（不會遺失物品）'); stopAction(); return 'dead'; }
        return 'stun';
      }
      S.stats.steals++;
      add('GOLD', Math.round(rnd(1, a.gold) * stealGold(a)));
      const mul = Math.random() < stealDoubleChance(a) ? 2 : 1;
      if (Math.random() < 0.75) { const id = a.loot[Math.floor(Math.random() * a.loot.length)]; if (!produce(id, (I[id].cat === 'seed' ? rnd(1, 3) : 1) * mul)) return 'full'; }
      if (a.unique && Math.random() < uniqueChance(a) && produce(a.unique, 1)) notify('op', '取得專屬掉落：' + I[a.unique].name, I[a.unique].icon);
      const ar = R.INTEL_AREAS.find(x => x.id === a.area);
      if (ar) for (const u of ar.uniques) if (Math.random() < areaUniqueChance() && produce(u, 1)) notify('op', '取得區域專屬掉落：' + I[u].name, I[u].icon);
      skStat(sk, S.action.iv); addXP(sk, a.xp * (1 + pcp('intel', 'xp') / 100)); addMastery(sk, a.id, ivSec); rollToken(sk); rollMark(sk, ivSec); chargePot('intel'); useGlove(sk); useCons(sk); useSummonFor('intel'); rollPet(sk, ivSec * skillLv(sk) / 25e6);
      S.stats.actions++;
      return 'ok';
    }
    const pres = a.in && Math.random() < presChance(a);
    if (!pres) { for (const [id, n] of a.in || []) add(id, -n); if (a.gold) add('GOLD', -a.gold); }
    let mult = Math.random() < doubleChance(a) ? 2 : 1, xpMul = 1;
    potOut(a);
    const [oid, q] = a.out;
    if (oid === 'GOLD') {
      add('GOLD', Math.round(q * (1 + 0.08 * upg('tradeLv') + mod('tradeGold') / 100) * mult));
      if (a.orundum && Math.random() < a.orundum[0]) addOrundum(a.orundum[1]);
    } else if (oid === 'OP') {
      recruitRoll(a);
    } else if (sk === 'hunting') {
      // 照原作：一次動作只會得到「魚／雜物／特殊」其中一種
      const r = fishRoll(a), roll = Math.random();
      if (roll < r.special) {
        const g = pickW(FISH_SPECIAL); if (!produce(g[0], g[2])) return 'full';
        if (!batch) notify('drop', '特殊收穫：' + I[g[0]].name + (g[2] > 1 ? ' ×' + g[2] : ''), I[g[0]].icon);
        if (Math.random() * 100 < pcp(sk, 'spExtra')) { const g2 = pickW(FISH_SPECIAL); produce(g2[0], g2[2]); }
      } else if (roll < r.special + r.junk) {
        if (!produce(FISH_JUNK[Math.floor(Math.random() * FISH_JUNK.length)], 1)) return 'full';
        xpMul = 1 / a.xp;
      } else {
        let n = q * mult * (1 + mod('mul:hunting'));
        if (masteryLv(sk, a.id) >= 99) n = Math.max(2, n);
        if (!produce(oid, n)) return 'full';
      }
      if (a.strXp && xpMul === 1) addXP('strength', a.strXp);
    } else if (a.burn && Math.random() < burnChance(a)) {
      if (!produce('burnt', 1)) return 'full';
      mult = 0;
    } else if (sk === 'power') {
      if (Math.random() < 0.4 && !produce('ash', mult)) return 'full';
      const bg = pcp('power', 'burnGold'); if (bg && a.in && a.in[0]) add('GOLD', Math.floor((I[a.in[0][0]].sell || 0) * bg / 100)); // 梅沃爾精通池 50%
      if (Math.random() * 100 < mod('gemPower')) { const g = pickW(GEMS); produce(g[0], g[2]); }
    } else if (sk === 'tarot') {
      // 梅沃爾：每次研究 5% 機率得到星塵、2% 機率得到金色星塵
      if (Math.random() < 0.05 + pcp('tarot', 'dust') / 100 && !produce('stardust', mult + mod('plus:tarot'))) return 'full';
      if (Math.random() < 0.02 + pcp('tarot', 'gdust') / 100) produce('golddust', mult);
    } else {
      let n = (q + mod('base:' + sk)) * mult * (1 + mod('mul:' + sk));
      const ml = masteryLv(sk, a.id);
      // 梅沃爾符文製作：每次精煉的結晶數依精通（15／30／45／60／75／90／99 → 2／3／4／5／6／7／11）
      if (a.multi) n = (q + mod('base:' + sk) + [15, 30, 45, 60, 75, 90].filter(x => ml >= x).length + (ml >= 99 ? 4 : 0) + pcp(sk, 'plusRune')) * mult * (1 + mod('mul:' + sk));
      if (sk === 'summon') n += (5 * Math.floor(Math.max(0, skillLv(sk) - a.lv) / 10) + pcp(sk, 'plusSum') + (ml >= 99 ? 10 : 0)) * mult;
      if (sk === 'fletching') n += (/^am\d/.test(oid) ? pcp(sk, 'plusAm') : /^bo\d/.test(oid) ? pcp(sk, 'plusBo') : 0) * mult;
      if (sk === 'crafting' && I[oid].gear && ['ring', 'amulet'].includes(I[oid].gear.slot)) n += pcp(sk, 'plusJw') * mult;
      if (!PCP[sk] && GATHER.includes(sk) && pcp(sk, 'pres') && Math.random() < 0.1) n++;
      n += mod('plus:' + sk); // 梅沃爾：斗篷的額外數量不受雙倍影響
      if (Math.random() * 100 < mod('plusP:' + sk) + (sk === 'mining' ? potVal('swing', 'mining') : 0)) n++;
      if (sk === 'factory' && oid === '3003' && Math.random() * 100 < potVal('seegold', 'factory')) n++;
      const outId = sk === 'cooking' && I['perf_' + oid] && Math.random() < perfectChance(a) ? 'perf_' + oid : oid;
      if (!produce(outId, n)) return 'full';
    }
    if (sk === 'mining' && (Math.random() < 0.01 + mod('gemP') / 100 || mod('gemAll'))) { const g = pickW(GEMS); produce(g[0], g[2]); }
    if (sk === 'salvage' && Math.random() < 0.005 + (mod('nestP') + potVal('nest', 'salvage')) / 100) produce('nest', 1 + pcp('salvage', 'nest'));
    if (sk === 'salvage' && a.lv >= 68 && Math.random() * 100 < mod('dustSalvage')) produce('stardust', mult);
    // 梅沃爾元素合劑／塔羅：精煉結晶時額外得到隨機結晶
    if (sk === 'refining' && I[oid].cat === 'rune') {
      const ep = S.pot.refining && I[S.pot.refining.id].potion === 'elem' ? I[S.pot.refining.id] : null;
      if (ep && Math.random() * 100 < ep.val) produce('rn' + rnd(1, 4), [2, 4, 6, 8][ep.tier]);
      if (Math.random() * 100 < mod('elemP')) produce('rn' + rnd(1, 4), 1);
    }
    if (sk === 'pharmacy' && a.pot && Math.random() * 100 < potVal('herbpot', 'pharmacy')) produce('pot_' + a.pot + rnd(1, 4), 1);
    addXP(sk, a.xp * (a.burn && !mult ? 0.2 : 1) * xpMul * fireXpMul(a) * (1 + (pcp(sk, 'xp') + (sk === 'refining' && I[oid] && I[oid].cat === 'rune' ? pcp(sk, 'runeXp') : 0)) / 100));
    // 梅沃爾召喚：精通每 10 級非憑證材料 −5%、精通 50／99 憑證 −1；精通池 25%／95% 依階級憑證 −1（以退還方式計算）
    if (sk === 'summon' && !pres && FAM[a.id]) {
      const ml = masteryLv(sk, a.id), tier = famTier(FAM[a.id]), sh = (ml >= 50 ? 1 : 0) + (ml >= 99 ? 1 : 0) + (tier <= 2 ? pcp(sk, 'shard12') : pcp(sk, 'shard3')), p = Math.floor(ml / 10) * 5 / 100;
      for (const [id, n] of a.in) { if (/^sh\d$/.test(id)) { if (sh) add(id, Math.min(n - 1, sh)); } else if (p) { const r = n * p; add(id, Math.floor(r) + (Math.random() < r % 1 ? 1 : 0)); } }
    }
    addMastery(sk, a.id, SK[sk].type === 'artisan' ? a.time : ivSec); // 梅沃爾：加工類以基礎時間計
    rollToken(sk); rollMark(sk, markSec(a, ivSec));
    if (sk === 'mining' && a.resp) { const r = rock(a); if (!(Math.random() * 100 < mod('rockNoDmg'))) r.hp--; if (r.hp <= 0) { r.hp = rockMax(a); r.t = clock; S.action.resp = rockResp(a); S.stats.rockDep = (S.stats.rockDep || 0) + 1; } }
    chargePot(sk);
    useGlove(sk); useCons(sk);
    useSummonFor(sk);
    rollPet(sk, ivSec * skillLv(sk) / 25e6);
    S.stats.actions++; skStat(sk, S.action.iv);
    if (!batch) emit('done', { skill: sk, id: a.id });
    return 'ok';
  }
  // ── 非戰鬥源石技藝（梅沃爾 Alt. Magic）──
  const HEAT_CAT = '基礎';
  function altReady(sp, quiet) {
    const warn = m => { if (!quiet) notify('warn', m); return false; };
    if (skillLv('arts') < sp.lv) return warn('源石技藝等級不足');
    if (!runesOk(sp.runes)) return warn('術式結晶不足');
    const sel = S.altSel[sp.kind];
    if (sp.kind === 'learn' || sp.kind === 'alch') { if (!sel || have(sel) < 1 || S.bankLock[sel]) return warn('請先選擇倉庫中的物品（鎖定的物品不可使用）'); }
    if (sp.kind === 'r2r') { if (!sel || !R.FISH_JUNK.includes(sel) || have(sel) < 1) return warn('請先選擇倉庫中的釣魚雜物'); }
    if ((sp.kind === 'r2r2' || sp.kind === 'urn') && have(sp.input[0]) < sp.input[1]) return warn('需要 ' + I[sp.input[0]].name);
    if (sp.kind === 'heat') { const w = findAct('workshop', sel); if (!w || w.cat !== HEAT_CAT) return warn('請先選擇加工站「基礎」配方'); if (skillLv('workshop') < w.lv) return warn('加工站等級不足'); if (!w.in.every(([id, n]) => have(id) >= n)) return warn('配方材料不足'); }
    return true;
  }
  function startAlt(id) {
    if (raidBusy()) return;
    const sp = findAct('altmagic', id); if (!sp) return;
    if (S.action && S.action.skill === 'altmagic' && S.action.id === id) { stopAction(); return; }
    if (!altReady(sp)) return;
    stopAction(true); S.action = { skill: 'altmagic', id, progress: 0, iv: 2000 }; emit('action');
  }
  function setAltSel(kind, id) { S.altSel[kind] = id; emit('refresh'); save(); }
  function completeAlt(sp) {
    if (!altReady(sp, true)) return 'mat';
    const sel = S.altSel[sp.kind];
    if (sp.kind === 'learn') { add(sel, -1); if (!produce('3141', 1)) return 'full'; }
    else if (sp.kind === 'alch') { add(sel, -1); add('GOLD', Math.floor((I[sel].sell || 0) * sp.pct / 100 * (1 + mod('gold') / 100))); }
    else if (sp.kind === 'bone') { if (!produce(sp.out || 'bone1', 3)) return 'full'; }
    else if (sp.kind === 'urn') { if (!canAdd(sp.out)) return 'full'; add(sp.input[0], -sp.input[1]); produce(sp.out, 1); }
    else if (sp.kind === 'r2r' || sp.kind === 'r2r2') { if (sp.kind === 'r2r') add(sel, -1); else add(sp.input[0], -sp.input[1]); const g = R.GEMS[Math.floor(Math.random() * R.GEMS.length)]; if (!produce(g[0], g[2])) return 'full'; }
    else if (sp.kind === 'heat') { const w = findAct('workshop', sel); w.in.forEach(([id, n]) => add(id, -n)); if (!produce(w.out[0], w.out[1] * sp.n * (Math.random() < doubleChance(w) ? 2 : 1))) return 'full'; }
    payRunes(sp.runes);
    addXP('arts', sp.xp);
    S.stats.actions++; skStat('altmagic', S.action.iv || 2000);
    if (!batch) emit('done', { skill: 'altmagic', id: sp.id });
    return 'ok';
  }
  function advanceAlt(dt) {
    const sp = findAct('altmagic', S.action.id); if (!sp) { stopAction(); return; }
    S.action.progress += dt;
    while (S.action && S.action.progress >= S.action.iv) {
      S.action.progress -= S.action.iv;
      const r = completeAlt(sp);
      if (r === 'mat') { notify('warn', '材料或結晶用完，已停止'); stopAction(); return; }
      if (r === 'full') { notify('warn', '倉庫已滿，已停止'); stopAction(); return; }
    }
  }
  function advanceSkill(dt) {
    if (S.action.skill === 'training') return advanceTraining(dt);
    if (S.action.skill === 'altmagic') return advanceAlt(dt);
    const a = findAct(S.action.skill, S.action.id);
    if (!a) { stopAction(); return; }
    if (a.skill === 'intel') regen(dt); // 生命在非作戰時也會回復
    if (S.action.stun) { const s = Math.min(dt, S.action.stun); S.action.stun -= s; dt -= s; if (S.action.stun > 0) return; S.action.stun = 0; }
    if (S.action.resp) { const s = Math.min(dt, S.action.resp); S.action.resp -= s; dt -= s; if (S.action.resp > 0) return; S.action.resp = 0; }
    if (a.station) cookPassive(dt, a.station);
    S.action.progress += dt;
    while (S.action && S.action.progress >= S.action.iv) {
      S.action.progress -= S.action.iv;
      const r = completeSkill(a);
      if (r === 'mat') { notify('warn', '材料不足，已停止'); stopAction(); return; }
      if (r === 'full') { notify('warn', '倉庫已滿，已停止'); stopAction(); return; }
      if (r === 'dead' || !S.action) return;
      const b = S.action.id2 && findAct('salvage', S.action.id2);
      if (b && completeSkill(b) === 'full') { notify('warn', '倉庫已滿，已停止'); stopAction(); return; }
      S.action.iv = a.skill === 'hunting' ? huntInterval(a) : b ? Math.max(actInterval(a), actInterval(b)) : actInterval(a);
      if (r === 'stun') { S.action.progress = 0; if (!batch) emit('stun'); return; }
      if (!canDo(a)) { notify('warn', '材料用完，已停止'); stopAction(); return; }
    }
  }

  // ── 發電站：無人機加速 ──
  function bonfireOn() { return S.bonfire && S.bonfire.until > clock; }
  function lightBonfire(actId) {
    const a = findAct('power', actId);
    if (!a || skillLv('power') < a.lv) return;
    const free = potVal('heat', 'power') > 0; // 梅沃爾控溫合劑：點燃篝火免費
    if (!free && have(a.fuel) < 10) { notify('warn', '需要 10 個' + I[a.fuel].name); return; }
    if (free) chargePot('power'); else add(a.fuel, -10);
    S.bonfire = { until: clock + 10 * 60000, boost: a.boost, fuel: a.fuel };
    invalidate(); notify('lv', '無人機加速啟動：基建技能經驗 +' + Math.round(a.boost * 100) + '%，持續 10 分鐘', I[a.fuel].icon);
    emit('refresh'); save();
  }

  // ── 戰術演習 ──
  function courseList() { return Object.keys(S.train.built).map(Number).sort((a, b) => a - b).map(s => OBSTACLES[s].find(o => o.id === S.train.built[s])); }
  function buildObstacle(id) {
    const ob = OBSTACLES.flat().find(o => o.id === id);
    if (skillLv('training') < ob.lv) { notify('warn', '戰術演習等級不足'); return; }
    if (S.train.built[ob.slot] === id) return;
    const nb = (S.train.nb = S.train.nb || {}), im = 1 - Math.min(40, 4 * (nb[id] || 0)) / 100; // 梅沃爾：每建造同一關一次，材料費 −4%（最多 −40%）
    const cm = 1 - trainCostPct(id) / 100, ci = 1 - trainCostPct(id, true) / 100, gc = Math.ceil(ob.buildGold * cm), mc = ob.cost.map(([m, n]) => [m, Math.ceil(n * ci * im)]);
    if (S.gold < gc || !mc.every(([m, n]) => have(m) >= n)) { notify('warn', '建造材料不足'); return; }
    add('GOLD', -gc); mc.forEach(([m, n]) => add(m, -n));
    S.train.built[ob.slot] = id; nb[id] = (nb[id] || 0) + 1; invalidate();
    notify('lv', '建造完成：' + ob.name, ob.icon); emit('refresh'); save();
  }
  function trainCostPct(id, items) { const ml = id ? masteryLv('training', id) : 0; return Math.min(mod('trainCost') + pcp('training', 'cost') + (items ? pcp('training', 'icost') : 0) + (ml >= 80 ? 10 : 0) + (ml >= 95 ? 10 : 0), upg('trainEnh') ? 100 : 95); } // 梅沃爾：演習材料減免上限 95%（強化後 100%）
  function obCostMul(id) { return 1 - Math.min(40, 4 * ((S.train.nb || {})[id] || 0)) / 100; }
  function buildPillar(id) {
    const pl = R.PILLARS.find(p => p.id === id); if (!pl || S.train.pillar === id) return;
    if (skillLv('training') < 99) { notify('warn', '需要戰術演習 99 級'); return; }
    if (OBSTACLES.some((_, s) => !S.train.built[s])) { notify('warn', '需要 10 個關卡都已建造'); return; }
    const cm = 1 - trainCostPct() / 100, gc = Math.ceil(pl.gold * cm);
    if (S.gold < gc || !pl.cost.every(([m, n]) => have(m) >= n)) { notify('warn', '建造材料不足'); return; }
    add('GOLD', -gc); pl.cost.forEach(([m, n]) => add(m, -n));
    S.train.pillar = id; invalidate(); notify('lv', '被動支柱建造完成：' + pl.name, pl.icon); emit('refresh'); save();
  }
  // 菁英支柱：獨立欄位，需先建好一般支柱
  function buildElitePillar(id) {
    const pl = R.ELITE_PILLARS.find(p => p.id === id); if (!pl || S.train.elite === id) return;
    if (skillLv('training') < 99 || !S.train.pillar) { notify('warn', '需要戰術演習 99 級且已建造一般被動支柱'); return; }
    const cm = 1 - trainCostPct() / 100, gc = Math.ceil(pl.gold * cm);
    if (S.gold < gc || !pl.cost.every(([m, n]) => have(m) >= n)) { notify('warn', '建造材料不足'); return; }
    add('GOLD', -gc); pl.cost.forEach(([m, n]) => add(m, -n));
    S.train.elite = id; invalidate(); notify('lv', '菁英支柱建造完成：' + pl.name, pl.icon); emit('refresh'); save();
  }
  function destroyObstacle(slot) { delete S.train.built[slot]; invalidate(); if (S.action && S.action.skill === 'training') stopAction(); emit('refresh'); save(); }
  function startTraining() {
    if (raidBusy()) return;
    if (S.action && S.action.skill === 'training') { stopAction(); return; }
    if (!courseList().length) { notify('warn', '請先建造至少一個演習關卡'); return; }
    stopAction(true);
    const ob = courseList()[0];
    S.action = { skill: 'training', id: 'course', idx: 0, progress: 0, iv: obInterval(ob) };
    emit('action');
  }
  function obInterval(ob) { return actInterval({ skill: 'training', id: ob.id, time: ob.time }); }
  function advanceTraining(dt) {
    const list = courseList();
    if (!list.length) { stopAction(); return; }
    S.action.progress += dt;
    while (S.action && S.action.progress >= S.action.iv) {
      S.action.progress -= S.action.iv;
      const ob = list[S.action.idx % list.length];
      addXP('training', ob.xp); add('GOLD', Math.round(ob.gold * (1 + (mod('trainGold') + pcp('training', 'gold')) / 100))); addMastery('training', ob.id, S.action.iv / 1000); chargePot('training');
      rollPet('training', S.action.iv / 1000 * skillLv('training') / 25e6);
      S.stats.actions++; skStat('training', S.action.iv);
      S.action.idx = (S.action.idx + 1) % list.length;
      S.action.iv = obInterval(list[S.action.idx]);
      if (!batch) emit('done', { skill: 'training', id: ob.id });
    }
  }

  // ── 塔羅占卜 ──
  function tarotState(id) { const t = S.tarot[id] || (S.tarot[id] = { s: [0, 0, 0], u: [0, 0, 0] }); while (t.u.length < 3) t.u.push(0); return t; }
  // 梅沃爾：一般星 10×2^n 星塵（最多 8 級）、特殊星 50×2^n 金色星塵（最多 5 級）
  const tarotMax = kind => kind === 's' ? 8 : 5;
  function tarotCost(kind, lv) { return kind === 's' ? 10 * Math.pow(2, lv) : 50 * Math.pow(2, lv); }
  function tarotNeed(kind, j) { return (kind === 's' ? R.TAROT_STD_ML : R.TAROT_UQ_ML)[j]; }
  function tarotUpgrade(id, kind, j) {
    const t = tarotState(id), lv = t[kind][j];
    if (lv >= tarotMax(kind)) return;
    const a = findAct('tarot', id);
    if (skillLv('tarot') < a.lv) { notify('warn', '塔羅占卜等級不足'); return; }
    const need = tarotNeed(kind, j);
    if (masteryLv('tarot', id) < need) { notify('warn', '需要該牌陣的精通等級 ' + need); return; }
    const cur = kind === 's' ? 'stardust' : 'golddust', c = tarotCost(kind, lv);
    if (have(cur) < c) { notify('warn', I[cur].name + '不足'); return; }
    add(cur, -c); t[kind][j]++; invalidate(); emit('refresh'); save();
  }

  // ── 苗圃 ──
  function plotUnlockCost(type) { const i = S.farm.open[type] - PLOTS[type].free; return { gold: Math.round(5000 * Math.pow(3, i)), lv: Math.min(90, (i + 1) * 15) }; }
  function unlockPlot(type) {
    if (S.farm.open[type] >= PLOTS[type].n) return;
    const c = plotUnlockCost(type);
    if (skillLv('farming') < c.lv) { notify('warn', '苗圃種植需達 ' + c.lv + ' 級'); return; }
    if (S.gold < c.gold) { notify('warn', '龍門幣不足'); return; }
    S.gold -= c.gold; S.farm.open[type]++; emit('refresh'); save();
  }
  function plant(type, idx, cropId, compost) {
    const c = FARM.find(f => f.id === cropId);
    if (!c || c.type !== type || S.farm.plots[type][idx]) return;
    if (skillLv('farming') < c.lv) { notify('warn', '苗圃種植等級不足'); return; }
    if (have(c.seed) < c.seedQty) { notify('warn', '需要 ' + c.seedQty + ' 個' + I[c.seed].name); return; }
    const useC = compost && have('compost') > 0;
    add(c.seed, -c.seedQty); if (useC) add('compost', -1);
    S.farm.plots[type][idx] = { crop: cropId, t0: Date.now(), compost: useC };
    addXP('farming', c.xp * 0.5);
    emit('refresh'); save();
  }
  // 梅沃爾：精通池 95% 生長時間 −10%；作物精通 99 再 −10%
  function growTime(c) { return c.time * (1 - (pcp('farming', 'grow') + (masteryLv('farming', c.id) >= 99 ? 10 : 0)) / 100); }
  function plotReady(p) { const c = FARM.find(f => f.id === p.crop); return Date.now() - p.t0 >= growTime(c); }
  function harvest(type, idx) {
    const p = S.farm.plots[type][idx]; if (!p || !plotReady(p)) return null;
    const c = FARM.find(f => f.id === p.crop);
    S.farm.plots[type][idx] = null;
    // 梅沃爾：未施肥 50% 枯萎；精通 50 級或精通池 25% 後不再枯萎
    const fml = masteryLv('farming', c.id);
    if (!p.compost && fml < 50 && !pcp('farming', 'noDie') && Math.random() < 0.5) { notify('warn', c.name + ' 枯萎了……（使用營養液噴灑器可避免）'); emit('refresh'); save(); return 0; }
    const yieldP = 1 + (mod('farmYield') + (p.compost ? 50 : 0) + fml + pcp('farming', 'yield') + (fml >= 99 ? 20 : 0)) / 100; // 梅沃爾：精通每級提高收成
    let n = c.type === 'tree' ? c.prod[1] : (c.type === 'allot' ? rnd(5, 12) : rnd(3, 8));
    n = Math.max(1, Math.round(n * yieldP));
    if (Math.random() * 100 < mod('dbl:farming') + mod('dbl:all')) n *= 2; // 梅沃爾豐收合劑／塔羅：苗圃雙倍
    if (!add(c.prod[0], n)) { S.farm.plots[type][idx] = p; notify('warn', '倉庫已滿'); return null; }
    chargePot('farming');
    addXP('farming', c.xp * n * 0.6); useCons('farming'); S.stats.harvests++;
    addMastery('farming', c.id, c.time / 1000 * n / (c.type === 'tree' ? 10 : 3)); rollToken('farming');
    // 梅沃爾：精通 16 級起，收成作物與藥草時有機會取回種苗
    if (c.type !== 'tree' && fml >= 16) { const back = rnd(0, Math.floor(fml / 15)); if (back) add(c.seed, back); }
    rollPet('farming', 1 - Math.pow(1 - c.time / 1000 * skillLv('farming') / 25e6, n)); // 梅沃爾：每單位收成擲一次
    notify('drop', '收成 ' + I[c.prod[0]].name + ' ×' + n, I[c.prod[0]].icon);
    emit('refresh'); save();
    return n;
  }
  function harvestAll() { for (const t in PLOTS) S.farm.plots[t].forEach((p, i) => { if (p && plotReady(p)) harvest(t, i); }); }
  function makeCompost(n) { n = Math.min(n, Math.floor(have('ash') / 10)); if (n <= 0) { notify('warn', '需要 10 個爐渣'); return; } add('ash', -10 * n); add('compost', n); emit('refresh'); save(); }

  // ── 招募／尋訪 ──
  const POOL = { 3: [], 4: [], 5: [], 6: [] };
  for (const id in OPS) if (id !== 'char_002_amiya') POOL[OPS[id].r].push(id);
  function gainOp(id) {
    const o = OPS[id];
    let msg;
    if (!S.ops[id]) { S.ops[id] = { lv: 1, elite: 0, pot: 1 }; msg = '新幹員加入：' + o.name; }
    else if (S.ops[id].pot < 6) { S.ops[id].pot++; msg = o.name + ' 潛能提升至 ' + S.ops[id].pot; }
    else { const g = { 3: 10, 4: 30, 5: 120, 6: 300 }[o.r]; addOrundum(g); msg = o.name + '（潛能已滿）轉為合成玉 ' + g; }
    invalidate();
    notify('op', msg, 'assets/avatar/' + id + '.png');
    return msg;
  }
  function pickRarity(w) { const tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot; for (let i = 0; i < w.length; i++) if ((r -= w[i]) < 0) return i + 3; return 3; }
  function recruitRoll(a) {
    const lv = skillLv('recruit'), w = a.w.slice();
    w[1] += lv * 0.15; w[2] += lv * 0.05; w[3] += lv * 0.01;
    const list = POOL[pickRarity(w)];
    gainOp(list[Math.floor(Math.random() * list.length)]);
  }
  function gachaOnce() {
    S.stats.pulls++;
    const six = 2 + Math.max(0, S.pity - 49) * 2, roll = Math.random() * 100;
    const r = roll < six ? 6 : roll < six + 8 ? 5 : roll < six + 58 ? 4 : 3;
    S.pity = r === 6 ? 0 : S.pity + 1;
    const list = POOL[r], id = list[Math.floor(Math.random() * list.length)];
    const isNew = !S.ops[id];
    gainOp(id);
    return { id, r, isNew };
  }
  function gacha(n) {
    const useT = Math.min(have('7003'), n), cost = (n - useT) * 600;
    if (S.orundum < cost) { notify('warn', '合成玉不足'); return null; }
    add('7003', -useT); S.orundum -= cost;
    const res = []; for (let i = 0; i < n; i++) res.push(gachaOnce());
    save(); return res;
  }

  // ── 幹員 ──
  function opStats(id) {
    const o = OPS[id], st = S.ops[id], ph = o.ph[st.elite];
    const t = ph.max > 1 ? (st.lv - 1) / (ph.max - 1) : 0, [a0, a1] = ph.a, pb = 1 + (st.pot - 1) * 0.03;
    return { hp: Math.round((a0[0] + (a1[0] - a0[0]) * t) * pb), atk: Math.round((a0[1] + (a1[1] - a0[1]) * t) * pb), def: Math.round((a0[2] + (a1[2] - a0[2]) * t) * pb), bat: ph.bat };
  }
  function lvCost(id) { const st = S.ops[id]; const exp = Math.floor(100 + 6 * Math.pow(st.lv, 1.35) * (1 + st.elite)); return { exp, gold: Math.floor(exp * 0.6) }; }
  function expAvail() { return ['2001', '2002', '2003', '2004'].reduce((s, id) => s + have(id) * I[id].exp, 0); }
  function spendExp(st, need) {
    let buf = st.xpBuf || 0;
    for (const id of ['2001', '2002', '2003', '2004']) while (buf < need && have(id) > 0) { add(id, -1); buf += I[id].exp; }
    if (buf < need) { st.xpBuf = buf; return false; }
    st.xpBuf = buf - need; return true;
  }
  function levelUp(id, times) {
    const st = S.ops[id], o = OPS[id];
    let n = 0;
    while (n < times && st.lv < o.ph[st.elite].max) {
      const c = lvCost(id);
      if (S.gold < c.gold || (st.xpBuf || 0) + expAvail() < c.exp) break;
      spendExp(st, c.exp); add('GOLD', -c.gold); st.lv++; n++;
    }
    if (!n) notify('warn', st.lv >= o.ph[st.elite].max ? '已達目前精英階段等級上限' : '作戰記錄或龍門幣不足');
    invalidate(); emit('refresh'); save();
    return n;
  }
  function eliteCost(id) { const st = S.ops[id], o = OPS[id], next = o.ph[st.elite + 1]; return next ? { gold: ELITE_GOLD[o.r][st.elite], mats: next.cost } : null; }
  function canElite(id) { const st = S.ops[id], o = OPS[id], c = eliteCost(id); return !!c && st.lv >= o.ph[st.elite].max && S.gold >= c.gold && c.mats.every(([m, n]) => have(m) >= n); }
  function elite(id) {
    if (!canElite(id)) { notify('warn', '條件不足：需滿級並備齊材料'); return; }
    const st = S.ops[id], c = eliteCost(id);
    add('GOLD', -c.gold); c.mats.forEach(([m, n]) => add(m, -n)); st.elite++; st.lv = 1;
    notify('op', OPS[id].name + ' 晉升至精英階段 ' + st.elite, 'assets/avatar/' + id + '.png');
    invalidate(); emit('refresh'); save();
  }
  // ── 基建派駐（明日方舟基建：幹員進駐設施發揮基建技能，工作消耗心情，宿舍恢復）──
  const MOOD_MAX = 24;
  function moodOf(id) { const v = S.base.mood[id]; return v == null ? MOOD_MAX : v; }
  function baseSkillsOf(id) {
    const st = S.ops[id]; if (!st) return [];
    const r = [];
    for (const slot of BASE[id] || []) { let cur = null; for (const b of slot) if (st.elite > b[0] || (st.elite === b[0] && st.lv >= b[1])) cur = b; if (cur) r.push(cur); }
    return r;
  }
  function baseRoomOf(id) { for (const r in S.base.rooms) if (S.base.rooms[r].includes(id)) return r; return null; }
  function baseEffect(s) { return s[4] === 'DORMITORY' ? s[5] * 5 : s[5] * 0.3; }
  function baseBonus() {
    const b = {};
    for (const room in S.base.rooms) for (const id of S.base.rooms[room]) {
      if (!S.ops[id] || moodOf(id) <= 0) continue;
      for (const s of baseSkillsOf(id)) { if (s[4] !== room) continue; for (const t of s[6].split(',')) { const k = t === 'town' ? 'townTax' : 'int:' + t; b[k] = (b[k] || 0) + baseEffect(s); } }
    }
    for (const k in b) b[k] = Math.round(Math.min(10, b[k]) * 10) / 10; // 基建派駐（方舟特色）每項上限 10%，避免與精通、斗篷等梅沃爾加成疊到上限
    return b;
  }
  function baseAssign(room, id) {
    const def = BASE_ROOMS.find(r => r.id === room); if (!def || !S.ops[id]) return;
    const L = S.base.rooms[room] = S.base.rooms[room] || [];
    if (L.includes(id)) return;
    if (L.length >= def.n) { notify('warn', def.name + ' 已滿（' + def.n + ' 人）'); return; }
    baseUnassign(id, true); L.push(id); invalidate(); emit('refresh'); save();
  }
  function baseUnassign(id, quiet) {
    for (const r in S.base.rooms) { const i = S.base.rooms[r].indexOf(id); if (i >= 0) S.base.rooms[r].splice(i, 1); }
    if (!quiet) { invalidate(); emit('refresh'); save(); }
  }
  function dormRate() { let r = 2; for (const id of S.base.rooms.DORMITORY || []) for (const s of baseSkillsOf(id)) if (s[4] === 'DORMITORY') r += s[5]; return r; }
  function baseTick(dt) {
    const h = dt / 3600000; let flip = false; const tired = [];
    for (const room in S.base.rooms) {
      const L = S.base.rooms[room]; if (!L.length) continue;
      const rec = room === 'DORMITORY' ? dormRate() : 0;
      for (const id of L) { const m0 = moodOf(id), m1 = room === 'DORMITORY' ? Math.min(MOOD_MAX, m0 + rec * h) : Math.max(0, m0 - h); if ((m0 > 0) !== (m1 > 0)) { flip = true; if (m1 <= 0) tired.push(id); } S.base.mood[id] = m1; }
    }
    if (!flip) return;
    invalidate();
    if (tired.length) {
      const txt = '心情耗盡、停止發揮基建技能：' + tired.map(id => OPS[id].name).join('、');
      if (S.opts.autoRotate) baseRotate(true);
      if (batch) { if (!S.opts.autoRotate) batch.notes.push(txt); } else if (!S.opts.autoRotate) notify('warn', txt);
    }
  }
  // 換班：心情低（< 12）的工作幹員與宿舍／待命中心情 ≥ 12 的幹員交換，優先挑有對應技能者
  function baseRotate(quiet) {
    const dorm = S.base.rooms.DORMITORY = S.base.rooms.DORMITORY || [];
    const dn = (BASE_ROOMS.find(x => x.id === 'DORMITORY') || { n: 5 }).n;
    let moved = 0;
    for (const r of BASE_ROOMS) {
      if (r.id === 'DORMITORY') continue;
      const L = S.base.rooms[r.id] || [];
      const score = c => baseSkillsOf(c).filter(s => s[4] === r.id).reduce((s, b) => s + baseEffect(b), 0);
      for (let i = 0; i < L.length; i++) {
        const id = L[i]; if (moodOf(id) >= 12) continue;
        const pool = Object.keys(S.ops).filter(c => { const rr = baseRoomOf(c); return (!rr || rr === 'DORMITORY') && moodOf(c) >= 12; }).sort((a, b) => score(b) - score(a) || moodOf(b) - moodOf(a));
        const c = pool[0]; if (!c || (moodOf(id) > 0 && score(c) < score(id))) continue;
        const di = dorm.indexOf(c); if (di >= 0) dorm.splice(di, 1);
        L[i] = c; if (dorm.length < dn) dorm.push(id);
        moved++;
      }
    }
    invalidate();
    if (!quiet) { notify(moved ? 'lv' : 'warn', moved ? '換班完成：' + moved + ' 名幹員' : '沒有需要或可以換班的幹員（替補需心情 ≥ 12）'); emit('refresh'); save(); }
    return moved;
  }

  function squadSlots() { return 4 + upg('squad'); }
  function setSquad(list) { S.squad = list.filter(id => S.ops[id]).slice(0, squadSlots()); invalidate(); emit('refresh'); save(); }

  // ── 裝備 ──
  function shLocked() { return S.combat && S.combat.dungeon && R.SH_RUNS.find(x => x.id === S.combat.dungeon) && !upg('shSwap') ? (notify('warn', '據點作戰中無法更換裝備與食物（需要商店的「據點換裝許可」）'), true) : false; }
  function equip(id) {
    const it = I[id]; if (!it || !it.gear || have(id) < 1) return;
    if (shLocked()) return;
    const g = it.gear;
    if (g.skill === 'all') { if (g.req && Object.keys(SK).some(k => skillLv(k) < 99)) { notify('warn', '需要所有技能 99 級'); return; } }
    else if (skillLv(g.skill) < g.req) { notify('warn', '需要' + SK[g.skill].name + ' ' + g.req + ' 級'); return; }
    const old = S.equip[g.slot];
    if (STK[g.slot]) { // 彈藥／消耗品整組放入欄位
      const n = have(id), qi = S.eqSet, arr = S[STK[g.slot]];
      if (old && old !== id && !add(old, arr[qi] || 0)) { notify('warn', '倉庫已滿'); return; }
      add(id, -n); arr[qi] = (old === id ? arr[qi] || 0 : 0) + n; S.equip[g.slot] = id; invalidate(); emit('refresh'); save(); return;
    }
    add(id, -1);
    if (old && !add(old, 1)) { add(id, 1); notify('warn', '倉庫已滿'); return; }
    S.equip[g.slot] = id; invalidate(); emit('refresh'); save();
  }
  // 裝備組（梅沃爾 Equipment Sets）：未使用的組保管其裝備，不佔倉庫
  function eqSetCount() { return 1 + upg('eqSet'); }
  function switchSet(n) {
    if (n === S.eqSet || n < 0 || n >= eqSetCount()) return;
    if (shLocked()) return;
    if (S.combat && S.combat.dungeon && !upg('dgSwap')) { notify('warn', '地城中無法切換裝備組（需要商店的「地城換裝許可」）'); return; }
    S.eqSets[S.eqSet] = S.equip; S.equip = S.eqSets[n] || {}; S.eqSets[n] = null; S.eqSet = n;
    invalidate(); emit('refresh'); save();
  }
  const STK = { quiver: 'qn', consumable: 'cn' };
  function unequip(slot) { const id = S.equip[slot]; if (!id || shLocked()) return; if (!add(id, STK[slot] ? S[STK[slot]][S.eqSet] || 0 : 1)) { notify('warn', '倉庫已滿'); return; } delete S.equip[slot]; if (STK[slot]) S[STK[slot]][S.eqSet] = 0; invalidate(); emit('refresh'); save(); }
  // 消耗品：進行對應動作時消耗 1 個（梅沃爾）
  function useCons(sk) {
    const id = S.equip.consumable; if (!id || !I[id].cons.includes(sk) || !(S.cn[S.eqSet] > 0)) return;
    if (Math.random() * 100 < mod('consPres')) return; // 菁英支柱：消耗品保留
    if (--S.cn[S.eqSet] <= 0) { S.cn[S.eqSet] = 0; delete S.equip.consumable; invalidate(); if (P) recalc(); notify('warn', I[id].name + ' 用完了', I[id].icon); }
  }
  // 手套次數（梅沃爾：每次購買 +500 次；進行對應技能才消耗）
  function useGlove(sk) {
    const id = S.equip.gloves; if (!id || I[id].glove !== sk || !(S.gloves[id] > 0)) return;
    if (--S.gloves[id] <= 0) { invalidate(); notify('warn', I[id].name + ' 的次數已用完', I[id].icon); }
  }
  function buyCape(id) {
    const c = R.CAPES.find(x => x.id === id); if (!c) return;
    if (c.skill === 'all' ? Object.keys(SK).some(k => skillLv(k) < 99) : c.skill === 'comp' ? completion().total < 1 : skillLv(c.skill) < 99) { notify('warn', c.skill === 'comp' ? '需要完成度 100%' : '技能等級不足'); return; }
    if (S.gold < c.price) { notify('warn', '龍門幣不足'); return; }
    if (!canAdd(id)) { notify('warn', '倉庫已滿'); return; }
    S.gold -= c.price; add(id, 1); notify('lv', '購買：' + I[id].name, I[id].icon); save(); emit('refresh');
  }
  function buyGlove(id) {
    const g = R.GLOVES.find(x => x[0] === id); if (!g) return;
    if (S.gold < g[4]) { notify('warn', '龍門幣不足'); return; }
    const owned = have(id) > 0 || Object.values(S.equip).includes(id) || S.eqSets.some(s => s && Object.values(s).includes(id));
    if (!owned && !canAdd(id)) { notify('warn', '倉庫已滿'); return; }
    S.gold -= g[4]; if (!owned) add(id, 1); S.gloves[id] = (S.gloves[id] || 0) + 500; invalidate();
    notify('lv', I[id].name + ' 次數 +500（共 ' + S.gloves[id] + '）', I[id].icon); save(); emit('refresh');
  }
  function combatType() { const w = S.equip.weapon; return w ? I[w].gear.style : 'melee'; }
  // 梅沃爾：槍械（本作狙擊模組）用彈藥、弩用弩矢、投擲武器不用彈藥
  function weaponAmmo() { const w = S.equip.weapon && I[S.equip.weapon].gear; if (!w || w.style !== 'ranged') return null; return w.noAmmo ? 'none' : (w.ammo || 'arrow'); }
  function ammoFits() { const q = S.equip.quiver && I[S.equip.quiver], wa = weaponAmmo(); return !!q && wa !== 'none' && (wa === null || (q.ammo === true ? 'arrow' : q.ammo) === wa); }

  // ── 作戰數值 ──
  let P = null;
  function eqSum() {
    const s = { acc: 0, str: 0, rstr: 0, mdmg: 0, def: 0, dr: 0, hp: 0, regen: 0, spd: 0 };
    const noAmmo = !ammoFits();
    for (const slot in S.equip) { if (slot === 'quiver' && noAmmo) continue; const g = I[S.equip[slot]].gear; for (const k in s) s[k] += g[k] || 0; }
    return s;
  }
  function tacticMods(type) { const m = {}; S.tactics.forEach(t => { const tc = TACTICS.find(x => x.id === t); if (tc.style && type && tc.style !== type) return; for (const k in tc.mods) if (typeof tc.mods[k] === 'number') m[k] = (m[k] || 0) + tc.mods[k]; }); return m; }
  function recalc() {
    let hp = 0, atk = 0, def = 0;
    S.squad.forEach(id => { const s = opStats(id); hp += s.hp; atk += s.atk; def += s.def; });
    const leader = S.squad[0] ? OPS[S.squad[0]].cls : null;
    const eq = eqSum(), type = combatType(), tm = tacticMods(type), st = S.styles[type];
    // 塔羅：裝備加成 +%（梅沃爾 Terra／Syllia／Arachi）
    eq.str = Math.floor(eq.str * (1 + mod('eqStr') / 100)); eq.rstr = Math.floor(eq.rstr * (1 + mod('eqRstr') / 100)); eq.mdmg = eq.mdmg * (1 + mod('eqMdmg') / 100);
    const lv = k => skillLv(k) + mod('hid:' + k); // 塔羅：隱藏等級
    // 編隊加成（方舟特色）：改為有上限的百分比，避免取代梅沃爾以裝備與等級為主的成長（滿編 5 名頂級幹員約 +13% 命中與傷害、+8% 閃避）
    const atkP = Math.min(15, atk / 300) / 100, defP = Math.min(10, def / 200) / 100, hpB = Math.min(100, Math.floor(hp / 150)), atkB = 0, defB = 0;
    // 合劑（梅沃爾）：近戰命中／近戰力量只對近戰有效；輔助合劑只對同類攻擊有效
    const pv = t => potVal(t, 'combat');
    const accP = 1 + (mod('acc') + (tm.acc || 0) + (type === 'melee' ? pv('acc') : type === 'ranged' ? pv('rassist') : pv('massist'))) / 100;
    const hitP = 1 + (mod('maxhit') + mod('mh:' + type) + (tm.maxhit || 0) + (type === 'melee' ? pv('str') : type === 'ranged' ? pv('rstr') : pv('mdmg'))) / 100;
    const evaP = 1 + (mod('eva') + (tm.eva || 0)) / 100;
    let acc, maxHit, interval = 2400, xpTo;
    const meleeHit = (eff, b) => Math.floor(10 * (1.3 + eff / 10 + b / 80 + eff * b / 640));
    if (type === 'melee') {
      acc = (lv('attack') + 8 + (st === 'attack' ? 3 : 0)) * (64 + eq.acc + atkB);
      maxHit = meleeHit(lv('strength') + 8 + (st === 'strength' ? 3 : 0), eq.str + Math.floor(atkB / 2));
      xpTo = st;
    } else if (type === 'ranged') {
      acc = (lv('ranged') + 8 + (st === 'accurate' ? 3 : 0)) * (64 + eq.acc + atkB);
      maxHit = meleeHit(lv('ranged') + 8, eq.rstr + Math.floor(atkB / 2));
      interval = st === 'rapid' ? 2200 : 2600;
      xpTo = st === 'long' ? 'ranged+defence' : 'ranged';
    } else {
      const sp = SPELLS.find(s => s.id === S.spell) || SPELLS[0], an = ancientOn();
      acc = (lv('arts') + 8 + 3) * (64 + eq.acc + atkB);
      maxHit = an ? an.max : Math.floor(sp.max * (1 + (eq.mdmg + (tm.mdmg || 0)) / 100) * (1 + lv('arts') / 200));
      interval = 3000;
      xpTo = st === 'defmagic' ? 'arts+defence' : 'arts';
    }
    acc *= accP * (1 + atkP); maxHit = Math.floor(maxHit * hitP * (1 + atkP));
    const evaMelee = (lv('defence') + 8 + ((type === 'melee' && st === 'defence') || st === 'long' || st === 'defmagic' ? 3 : 0)) * (64 + eq.def + defB) * evaP;
    const evaMagic = (Math.floor(lv('defence') * 0.3 + lv('arts') * 0.7) + 8) * (64 + Math.floor(eq.def / 2) + defB) * evaP;
    let dr = eq.dr + Math.min(5, Math.floor(def / 400)) + mod('dr') + potVal('dr', 'combat') + (tm.dr || 0);
    if (leader === 'WARRIOR') maxHit = Math.floor(maxHit * 1.06);
    if (leader === 'TANK') dr += 4;
    if (leader === 'SNIPER') interval *= 0.93;
    if (leader === 'CASTER') acc *= 1.12;
    interval *= 1 - eq.spd / 100;
    // 增益術式（梅沃爾 Auroras）：僅源石技藝攻擊時生效
    const au = auraOn(type), fx = au ? au.fx : {};
    let evaM = evaMelee * (1 + defP) * (1 + ((fx.eva || 0) + (fx.mEva0 || 0) + pv('def') + pv('rassist')) / 100), evaG = evaMagic * (1 + defP) * (1 + ((fx.mEva || 0) + pv('massist')) / 100);
    if (au) { interval = (interval - (fx.intMs || 0)) * (1 - (fx.intPct || 0) / 100); maxHit = Math.floor(maxHit * (1 + (fx.mMax || 0) / 100)) + (fx.maxFlat || 0); }
    dr = Math.max(0, Math.min(75, dr) - em('pdr'));
    // 梅沃爾侵蝕（Affliction）：每層最大生命 −1%，最多 50 層
    const maxHp = Math.max(10, Math.floor((lv('hitpoints') * 10 + eq.hp + hpB + mod('hp')) * (1 - ((S.combat && S.combat.aff) || 0) / 100)));
    // 懸賞區域效果（梅沃爾 Slayer Area Effects），可被「區域效果抵銷」減輕
    const ca = S.combat ? (S.combat.evArea ? AREAS.find(a => a.id === S.combat.evArea) : !S.combat.dungeon ? areaOf(S.combat.enemy) : null) : null, neg = mod('slayNeg'), af = {};
    if (ca && ca.fx) for (const k in ca.fx) af[k] = k === 'eHeal' ? ca.fx[k] : Math.max(0, ca.fx[k] - neg);
    if (af.acc) acc *= 1 - af.acc / 100;
    if (af.int) interval *= 1 + af.int / 100;
    if (af.eva) { evaM *= 1 - af.eva / 100; evaG *= 1 - af.eva / 100; }
    if (af.mEva && type !== 'magic') evaG *= 1 - af.mEva / 100;
    const regenMul = (1 + (eq.regen + mod('regen') + (tm.regen || 0)) / 100) * (1 - (af.regen || 0) / 100);
    const wpn = S.equip.weapon && I[S.equip.weapon].gear.special;
    P = { type, style: st, xpTo, maxHp, acc: Math.floor(acc), evaMelee: Math.floor(evaM), evaMagic: Math.floor(evaG), maxHit: Math.max(1, maxHit), minHit: (fx.minHit || 0) + Math.floor(maxHit * mod('minHitPct') / 100), life: (fx.life || 0) + mod('lifesteal') + mod('life:' + type), special: wpn || null, ancient: type === 'magic' ? ancientOn() : null, aura: au, dr, interval, leader, atk, def, hp, regenMul, eq, tm, afx: af };
    if (S.hp > maxHp) S.hp = maxHp;
    return P;
  }
  function getP() { return P || recalc(); }
  // 「黑暗降臨」每輪選擇的敵人修正（整個事件累加）
  function em(k) { if (!S.combat || !S.combat.event || !S.event) return 0; let v = 0; (S.event.mods || []).forEach(id => { const m = R.EV_MODS.find(x => x.id === id); if (m && m.k === k) v += m.v; }); return v; }
  function ebuf(e) { const c = S.combat; return c && c.ebuff > 0 && E[c.enemy] === e ? c.ebuffV || 0 : 0; }
  function eDr(e) { return Math.max(0, epas(e, 'dr') + em('dr') + ebuf(e) - mod('eDrNeg')); }
  const bookEq = () => Object.values(S.equip).includes('book_eli');
  function auraOn(type) { if (type !== 'magic' || !S.aura) return null; const a = AURAS.find(x => x.id === S.aura); return a && skillLv('arts') >= a.lv && (!a.book || bookEq()) ? a : null; }
  function auraRunes(a) { return bookEq() ? a.runes.map(([id, n], i) => [id, i ? n : Math.max(1, n - 1)]) : a.runes; }
  function curseFx(e) { const c = S.combat; if (!c || !c.cursed || E[c.enemy] !== e || e.ccImmune) return {}; const cu = CURSES.find(x => x.id === c.cursed); return cu ? cu.fx : {}; }
  // 法杖提供的結晶不消耗（梅沃爾元素法杖）
  function freeRunes() { const w = S.equip.weapon && I[S.equip.weapon]; return (w && w.gear.freeRunes) || []; }
  // 複合結晶（梅沃爾 Combination Runes）：不足的部分以同時含有該結晶的複合結晶補上，一個可同時抵兩種
  const COMBO_IDS = Object.keys(I).filter(id => I[id].combo);
  function runePlan(list) {
    const fr = freeRunes(), need = {}, use = {};
    list.forEach(([id, n]) => { if (!fr.includes(id)) need[id] = (need[id] || 0) + n; });
    for (const id in need) { const u = Math.min(have(id), need[id]); if (u) use[id] = u; need[id] -= u; }
    for (const c of COMBO_IDS) { const [a, b] = I[c].combo, d = Math.max(need[a] || 0, need[b] || 0); if (!d) continue; const u = Math.min(have(c), d); if (!u) continue; use[c] = u; if (need[a]) need[a] = Math.max(0, need[a] - u); if (need[b]) need[b] = Math.max(0, need[b] - u); }
    return Object.values(need).every(v => v <= 0) ? use : null;
  }
  function runesOk(list) { return !!runePlan(list); }
  function payRunes(list) { if (!(Math.random() * 100 < mod('runePres') + (S.action && S.action.combat ? potVal('rune', 'combat') : 0) + (S.action && S.action.skill === 'altmagic' ? mod('runePresAlt') : 0))) { const u = runePlan(list) || {}; for (const id in u) add(id, -u[id]); } }
  function setCurse(id) { if (id && S.ancient) { notify('warn', '古代源石技藝不能搭配弱化術式（比照梅沃爾）'); return; } if (id && skillLv('arts') < CURSES.find(x => x.id === id).lv) { notify('warn', '源石技藝等級不足'); return; } S.curse = S.curse === id ? null : id; if (S.combat) S.combat.cursed = null; invalidate(); emit('refresh'); save(); }
  function setAura(id) { if (id && skillLv('arts') < AURAS.find(x => x.id === id).lv) { notify('warn', '源石技藝等級不足'); return; }
    if (id && AURAS.find(x => x.id === id).book && !bookEq() && S.aura !== id) { notify('warn', '需要裝備「艾利之書」'); return; } S.aura = S.aura === id ? null : id; invalidate(); emit('refresh'); save(); }
  function hitChance(acc, eva) { return acc < eva ? 0.5 * acc / eva : 1 - 0.5 * eva / acc; }
  const BEATS = { melee: 'ranged', ranged: 'magic', magic: 'melee' };
  function triangle(pt, et) { return BEATS[pt] === et ? 1 : BEATS[et] === pt ? -1 : 0; }
  function playerHitChance(e) {
    const p = getP();
    const cf = curseFx(e);
    const eva = e.eva * (1 + (em('eva') + ebuf(e)) / 100) * (p.type === 'magic' ? (e.type === 'magic' ? 1.15 : 0.9) : 1) * (1 - ((p.type === 'magic' ? cf.eMEva || 0 : 0) + (cf.eEva || 0)) / 100);
    const h = hitChance(p.acc, eva);
    return potVal('luck', 'combat') ? 1 - (1 - h) * (1 - h) : h; // 梅沃爾鑽石幸運合劑：命中擲兩次取較好
  }
  function enemyHitChance(e) {
    const p = getP(), cf = curseFx(e);
    const acc = e.acc * (p.leader === 'SUPPORT' ? 0.92 : 1) * (1 - (cf.eAcc || 0) / 100) * (1 + em('acc') / 100);
    return hitChance(acc, e.type === 'magic' ? p.evaMagic : p.evaMelee);
  }
  function enemyMaxHit(e) {
    const p = getP(), tri = triangle(p.type, e.type);
    const enr = S.combat && E[S.combat.enemy] === e && S.combat.ehp < e.hp / 2 ? 1 + epas(e, 'enrage') / 100 : 1;
    let m = e.maxHit * (1 + em('maxHit') / 100) * enr * (1 - (e.pure ? 0 : p.dr) / 100) * (tri > 0 ? 0.8 : tri < 0 ? 1.2 : 1) * (1 - (curseFx(e).eMax || 0) / 100);
    if (p.tm && S.tactics.some(t => TACTICS.find(x => x.id === t).mods.prot === e.type)) m *= 0.4;
    return Math.max(1, Math.floor(m));
  }
  function playerMaxHit(e) { const p = getP(); if (p.ancient) return p.ancient.max; const tri = triangle(p.type, e.type), task = S.slayer && S.slayer.task && E[S.slayer.task.enemy] === e; return Math.max(1, Math.floor(p.maxHit * (tri > 0 ? 1.1 : tri < 0 ? 0.85 : 1) * (task ? 1 + mod('slayerDmg') / 100 : 1) * (S.combat && S.combat.dungeon ? 1 + mod('dgDmg') / 100 : 1) * (S.combat && !S.combat.dungeon && (areaOf(S.combat.enemy) || {}).slayerLv ? 1 + mod('slayAreaDmg') / 100 : 1))); }

  // ── 作戰流程 ──
  function areaOf(eid) { return AREAS.find(a => a.enemies.includes(eid)); }
  function canFight(eid) {
    const ar = areaOf(eid);
    if (ar && ar.slayerLv && skillLv('bounty') < ar.slayerLv) return '需要懸賞 ' + ar.slayerLv + ' 級';
    if (ar && ar.needDg && !(S.dungeons[ar.needDg] > 0)) return '需先通關「' + dgById(ar.needDg).name + '」';
    if (ar && ar.needItem && !Object.values(S.equip).includes(ar.needItem)) return '需要裝備「' + I[ar.needItem].name + '」';
    return null;
  }
  function beginCombat(c) {
    stopAction(true); invalidate(); recalc();
    if (S.hp <= 0) S.hp = P.maxHp;
    S.action = { combat: true };
    S.combat = c; recalc();
    spawn(c);
    emit('action');
  }
  function spawn(c) { if (!c.dungeon) { const why = canFight(c.enemy); if (why) { notify('warn', why + '，作戰停止'); stopAction(); return; } } const e = E[c.enemy]; if (e.randType) e.type = ['melee', 'ranged', 'magic'][rnd(0, 2)]; if (e.mistBoss && c.readyIdx !== c.idx) { c.pause = 'boss'; c.readyIdx = c.idx; } if (c.aff || c.evArea !== c.lastArea) { c.aff = 0; c.lastArea = c.evArea; recalc(); } c.ehp = e.hp; c.pT = P.interval; c.eT = e.interval * 1000 * (1 - em('spd') / 100); c.spawn = 0; c.cursed = null; c.cn = 0; c.stun = 0; c.ps = { dots: [] }; c.eslow = null; c.edot = null; }
  function startCombat(eid) {
    if (raidBusy()) return;
    const why = canFight(eid); if (why) { notify('warn', why); return; }
    if (combatType() === 'magic' && !hasRunes()) { notify('warn', '術式結晶不足，無法施放源石技藝'); return; }
    beginCombat({ enemy: eid, log: [] });
  }
  function dungeonUnlocked(d) { if (d.slayerLv && skillLv('bounty') < d.slayerLv) return false; if (d.combatLv && combatLevel() < d.combatLv) return false; return !d.prev || (S.dungeons[d.prev] || 0) > 0; }
  function startDungeon(did) {
    if (raidBusy()) return;
    const d = dgById(did);
    if (!dungeonUnlocked(d)) { notify('warn', d.slayerLv && skillLv('bounty') < d.slayerLv ? '需要懸賞 ' + d.slayerLv + ' 級' : d.combatLv && combatLevel() < d.combatLv ? '需要戰鬥等級 ' + d.combatLv : '需先通關前一個地城'); return; }
    if (d.dyn === 'mist') { const q = mistQueue(d); beginCombat({ enemy: q[0], dungeon: did, idx: 0, queue: q, log: [] }); return; }
    beginCombat({ enemy: d.enemies[0], dungeon: did, idx: 0, log: [] });
  }
  // 梅沃爾 Into the Mist：20 隻隨機受侵蝕敵人＋三個首領階段
  function mistQueue(d) { const q = []; for (let i = 0; i < d.poolN; i++) q.push(d.pool[Math.floor(Math.random() * d.pool.length)]); return q.concat(d.enemies); }
  function resumeCombat() { if (S.combat && S.combat.pause === 'boss') { S.combat.pause = null; emit('action'); } }
  // 傳說書：首次通關時取得；之後可在完成度頁重新領取
  function giveLore(dg) { R.LORE.filter(l => l[2] === dg).forEach(([id]) => { if (add(id, 1)) { S.found[id] = true; notify('op', '取得傳說書「' + I[id].name + '」', I[id].icon); } }); }
  function loreOpen(id) { const l = R.LORE.find(x => x[0] === id); return !!l && (S.dungeons[l[2]] || 0) > 0; }
  function claimLore(id) { if (!loreOpen(id) || have(id) > 0) return; add(id, 1); emit('refresh'); save(); }
  // ── 黑暗降臨（梅沃爾 Impending Darkness Event）──
  const EVT = () => R.EVENT;
  function eventOpen() { return (S.dungeons.dgE || 0) > 0 && skillLv('bounty') >= EVT().slayerLv; }
  function evChoices() { const left = R.EV_MODS.filter(m => !(S.event.mods || []).includes(m.id)); const out = []; while (out.length < 3 && left.length) out.push(left.splice(Math.floor(Math.random() * left.length), 1)[0].id); return out; }
  function evQueue() {
    const q = [];
    EVT().areas.forEach(aid => {
      const ar = AREAS.find(a => a.id === aid), n = rnd(5, 8), pick = () => ar.enemies[Math.floor(Math.random() * ar.enemies.length)];
      for (let i = 0; i < n - 1; i++) q.push([pick(), aid]);
      q.push(['mb_' + pick(), aid]);
    });
    q.push([S.event.round >= EVT().rounds ? 'bane_final' : 'bane', null]);
    return q;
  }
  function startEvent() {
    if (raidBusy()) return;
    if (!eventOpen()) { notify('warn', !(S.dungeons.dgE > 0) ? '需先通關「王庭之霧」' : '需要懸賞 ' + EVT().slayerLv + ' 級'); return; }
    if (!S.event) S.event = { round: 1, mods: [], q: null, idx: 0, choice: null };
    if (!S.event.q) { if (!S.event.choice) S.event.choice = evChoices(); emit('refresh'); notify('warn', '請先選擇第 ' + S.event.round + ' 輪的敵人修正'); return; }
    if (combatType() === 'magic' && !hasRunes()) { notify('warn', '術式結晶不足，無法施放源石技藝'); return; }
    const [en, ar] = S.event.q[S.event.idx];
    beginCombat({ enemy: en, dungeon: 'dgF', event: true, evArea: ar, idx: S.event.idx, log: [] });
  }
  function chooseEvMod(id) {
    if (!S.event || !S.event.choice || !S.event.choice.includes(id)) return;
    S.event.mods.push(id); S.event.choice = null; S.event.q = evQueue(); S.event.idx = 0;
    startEvent(); emit('refresh'); save();
  }
  function quitEvent() { if (S.combat && S.combat.event) stopAction(); S.event = null; emit('refresh'); save(); }
  function eventKill(c) {
    const ev = S.event; ev.idx++; c.idx = ev.idx;
    if (ev.idx < ev.q.length) { [c.enemy, c.evArea] = ev.q[ev.idx]; return; }
    const r = ev.round, rw = EVT().rewards[r - 1];
    if (rw && add(rw, 1)) { S.found[rw] = true; notify('lv', '「黑暗降臨」第 ' + r + ' 輪完成：' + I[rw].name, I[rw].icon); }
    if (r >= EVT().rounds) {
      S.dungeons.dgF = (S.dungeons.dgF || 0) + 1; S.stats.dungeons++;
      if (S.dungeons.dgF === 1) { addOrundum(EVT().firstClear); giveLore('dgF'); }
      rollPetById(EVT().pet, 1); // 梅沃爾 Bone：完成事件必定取得
      notify('op', '「黑暗降臨」完成！', EVT().icon);
      S.event = null;
    } else { ev.round++; ev.q = null; ev.idx = 0; ev.choice = evChoices(); notify('warn', '第 ' + ev.round + ' 輪開始前，請選擇一個敵人修正', EVT().icon); }
    stopAction(); if (!batch) emit('refresh');
  }
  // ── 據點（梅沃爾 Strongholds）──
  function dgById(id) { return id === 'dgF' ? R.EVENT : DUNGEONS.find(x => x.id === id) || R.SH_RUNS.find(x => x.id === id); }
  function shLock(sid, t) {
    const sh = R.STRONGHOLDS.find(s => s.id === sid);
    if (sh.reqDg && (S.dungeons[sh.reqDg] || 0) < sh.reqDgN) return '需通關「' + dgById(sh.reqDg).name + '」' + sh.reqDgN + ' 次（目前 ' + (S.dungeons[sh.reqDg] || 0) + ' 次）';
    if (sh.slayerLv && skillLv('bounty') < sh.slayerLv) return '需要懸賞 ' + sh.slayerLv + ' 級';
    if (t === 0) return null;
    const need = R.ENH.filter(x => x.sh === sid && x.tier === t - 1);
    return need.every(x => S.enh.eq.includes(x.id)) ? null : '需裝備「' + R.STRONGHOLDS.find(s => s.id === sid).name + '」的三枚' + R.SH_TIER[t - 1].name + '強化元件';
  }
  function startStronghold(sid, t) {
    if (raidBusy()) return;
    const why = shLock(sid, t); if (why) { notify('warn', why); return; }
    const d = dgById(sid + ':' + t);
    if (combatType() === 'magic' && !hasRunes()) { notify('warn', '術式結晶不足，無法施放源石技藝'); return; }
    beginCombat({ enemy: d.enemies[0], dungeon: d.id, idx: 0, log: [] });
  }
  function gainEnh(id) {
    const en = R.ENH.find(x => x.id === id), had = S.enh.own[id] || 0;
    S.enh.own[id] = had + 1;
    if (had) { add('GOLD', 5000 * (en.tier + 1)); notify('drop', '重複的強化元件「' + en.name + '」已換成 ' + (5000 * (en.tier + 1)).toLocaleString() + ' 龍門幣'); }
    else notify('op', '獲得強化元件：' + en.name + '（' + en.desc + '）');
  }
  function setEnh(id, slot) {
    if (S.combat && S.combat.dungeon && R.SH_RUNS.find(x => x.id === S.combat.dungeon)) { notify('warn', '據點作戰中無法更換強化元件'); return; }
    if (id) {
      const en = R.ENH.find(x => x.id === id); if (!en || !S.enh.own[id]) return;
      S.enh.eq = S.enh.eq.map(x => x === id ? null : x);
      if (en.slot >= 0) slot = en.slot; else if (slot == null) { slot = S.enh.eq.indexOf(null); if (slot < 0) slot = 0; }
    }
    if (slot < 0 || slot > 2) return;
    S.enh.eq[slot] = id || null; invalidate(); emit('refresh'); save();
  }
  // 梅沃爾自動進食三階：門檻 20/30/40%、效率 60/80/100%、吃到 40/60/80% 為止（本作第一階免費）
  const AUTO_EAT = [[0.2, 0.6, 0.4], [0.3, 0.8, 0.6], [0.4, 1, 0.8]];
  function autoEatTier() { return AUTO_EAT[Math.min(2, upg('autoEat'))]; }
  function autoEatThreshold() { return autoEatTier()[0]; }
  function autoEat() {
    const f = nextFood(); const [th, eff0, until] = autoEatTier(), eff = eff0 * (1 - ((P && P.afx.eat) || 0) / 100);
    if (!(S.hp < P.maxHp * th)) return;
    const eff2 = eff * (1 + potVal('famish', 'combat') / 100), pres = mod('foodPres') + potVal('famish', 'combat');
    while (S.hp < P.maxHp * until && f && have(f) > 0) { if (!(Math.random() * 100 < pres)) add(f, -1); const h0 = S.hp; S.hp = Math.min(P.maxHp, S.hp + Math.max(1, Math.round(foodHeal(f) * eff2))); stat('eaten'); stat('healed', S.hp - h0); }
  }
  function eat() {
    const f = nextFood();
    if (!f || have(f) <= 0) { notify('warn', '沒有可食用的料理'); return; }
    getP(); if (!(Math.random() * 100 < mod('foodPres'))) add(f, -1); const h0 = S.hp; S.hp = Math.min(P.maxHp, S.hp + foodHeal(f)); stat('eaten'); stat('healed', S.hp - h0); emit('hp');
  }
  // 梅沃爾：炊事精通 99 的料理回復 +20%、炊事精通池 95% 全部料理 +10%（相加）
  function foodRecipe(f) { const b = I[f].perf || f; return A.cooking.find(x => x.out[0] === b); }
  function foodHeal(f) { const r = foodRecipe(f); return Math.round(I[f].heal * (1 + (mod('foodHeal') + (r && masteryLv('cooking', r.id) >= 99 ? 20 : 0) + pcp('cooking', 'heal')) / 100)); }
  // 料理欄 3 格（梅沃爾）：目前選用的料理吃完時自動換到下一格
  function syncFood() { if (!S.foods) S.foods = [S.food || null, null, null]; if (S.food && !S.foods.includes(S.food)) S.foods[S.foodSlot || 0] = S.food; S.food = S.foods[S.foodSlot || 0] || null; }
  function nextFood() { syncFood(); if (S.food && have(S.food) > 0) return S.food; for (let i = 1; i <= 3; i++) { const j = ((S.foodSlot || 0) + i) % 3, f = S.foods[j]; if (f && have(f) > 0) { S.foodSlot = j; S.food = f; return f; } } return S.food; }
  function setFood(id, slot) {
    if (shLocked()) return; syncFood();
    const k = S.foods.indexOf(id);
    if (slot == null) slot = k >= 0 ? k : S.foods.indexOf(null) >= 0 ? S.foods.indexOf(null) : (S.foodSlot || 0);
    if (k >= 0 && k !== slot) S.foods[k] = null;
    S.foods[slot] = id; S.foodSlot = slot; S.food = id; syncFood(); emit('refresh'); save();
  }
  function selectFoodSlot(i) { syncFood(); S.foodSlot = i; syncFood(); emit('refresh'); save(); }
  function unequipFood(i) { if (shLocked()) return; syncFood(); S.foods[i] = null; S.food = null; syncFood(); emit('refresh'); save(); }
  function clog(c, t) { if (batch) return; c.log.unshift(t); if (c.log.length > 7) c.log.pop(); }
  function spell() { return ancientOn() || SPELLS.find(s => s.id === S.spell) || SPELLS[0]; }
  // 古代源石技藝：需通關指定地城若干次（梅沃爾 Ancient Magicks）
  function ancientOk(an) { return !!an && skillLv('arts') >= an.lv && (S.dungeons[an.dg] || 0) >= an.n; }
  function ancientOn() { if (combatType() !== 'magic' || !S.ancient) return null; const an = R.ANCIENT.find(x => x.id === S.ancient); return ancientOk(an) ? an : null; }
  function setAncient(id) {
    const an = R.ANCIENT.find(x => x.id === id);
    if (an && S.ancient !== id && !ancientOk(an)) { notify('warn', skillLv('arts') < an.lv ? '源石技藝等級不足' : '需通關「' + dgById(an.dg).name + '」' + an.n + ' 次（目前 ' + (S.dungeons[an.dg] || 0) + ' 次）'); return; }
    S.ancient = S.ancient === id ? null : id; if (S.ancient) { S.curse = null; if (S.combat) S.combat.cursed = null; }
    invalidate(); emit('refresh'); save();
  }
  function hasRunes() { return runesOk(spell().runes); }
  function tacticCost() { return S.tactics.reduce((s, t) => s + TACTICS.find(x => x.id === t).cost, 0); }
  function giveCombatXP(d) {
    const to = P.xpTo;
    if (to.includes('+')) { const [a, b] = to.split('+'); addXP(a, d * 0.2); addXP(b, d * 0.2); } else addXP(to, d * 0.4);
    addXP('hitpoints', d * 0.133);
    if (S.tactics.length) addXP('command', d / 30 * tacticCost()); // 梅沃爾：每點傷害 1/30 × 啟用中祈禱的基礎點數
  }
  // 梅沃爾戰鬥夥伴：每次命中（多段攻擊只算第一下）以「攻擊間隔秒數 × 等級 ÷ 25,000,000」擲骰
  function petHit(e) {
    const sec = P.interval / 1000, ch = k => sec * skillLv(k) / 25e6;
    P.xpTo.split('+').forEach(k => rollPet(k, ch(k)));
    rollPet('hitpoints', ch('hitpoints'));
    if (S.tactics.length) rollPet('command', ch('command'));
    const tk = S.slayer.task; if (tk && tk.enemy === e.id) rollPet('bounty', ch('bounty'));
  }
  function playerAttack(c, e) {
    if (P.type === 'magic') {
      if (!hasRunes()) { notify('warn', '術式結晶用完，作戰停止'); stopAction(); return false; }
      payRunes(spell().runes);
      // 增益術式：每次攻擊消耗結晶；結晶不足即解除
      if (P.aura) { if (runesOk(auraRunes(P.aura))) payRunes(auraRunes(P.aura)); else { notify('warn', '結晶不足，已解除' + P.aura.name); S.aura = null; invalidate(); recalc(); } }
      // 弱化術式：第一次攻擊與之後每 3 次攻擊施放一次
      const cu = !P.ancient && S.curse && CURSES.find(x => x.id === S.curse);
      c.cn = (c.cn || 0) + 1;
      if (cu && skillLv('arts') >= cu.lv && (c.cn - 1) % 3 === 0) {
        if (runesOk(cu.runes)) { payRunes(cu.runes); if (c.cursed !== cu.id) clog(c, '施放 ' + cu.name); c.cursed = cu.id; }
        else { notify('warn', '結晶不足，已解除' + cu.name); S.curse = null; c.cursed = null; }
      }
    }
    if (S.tactics.length) {
      const cost = tacticCost();
      if (S.prayer < cost) { S.tactics = []; invalidate(); recalc(); notify('warn', '指揮點數耗盡，戰術已解除'); }
      else if (!(Math.random() * 100 < mod('prayPres') + potVal('divine', 'combat'))) S.prayer -= Math.max(1, Math.ceil(cost * (1 - mod('prayCost') / 100) * (1 + (P.afx.pray || 0) / 100)) - mod('prayFlat')); // 梅沃爾神聖合劑：保留指揮點數
    }
    // 彈藥（梅沃爾：遠程攻擊每次消耗 1 發，可被保留）
    if (P.type === 'ranged' && weaponAmmo() !== 'none') {
      if (!S.equip.quiver || !(S.qn[S.eqSet] > 0)) { notify('warn', '沒有彈藥，作戰停止（請在「彈藥」欄裝備' + (weaponAmmo() === 'bolt' ? '弩矢' : '彈藥') + '）'); stopAction(); return false; }
      if (!ammoFits()) { notify('warn', weaponAmmo() === 'bolt' ? '弩只能使用弩矢，作戰停止' : '狙擊模組不能使用弩矢，作戰停止'); stopAction(); return false; }
      if (!(Math.random() * 100 < mod('ammoPres') + potVal('ammo', 'combat')) && --S.qn[S.eqSet] <= 0) { notify('warn', I[S.equip.quiver].name + ' 用完了'); delete S.equip.quiver; S.qn[S.eqSet] = 0; invalidate(); recalc(); }
    }
    // 武器特殊攻擊（梅沃爾：依機率取代一般攻擊）
    // 古代源石技藝：固定傷害、不觸發武器特殊攻擊
    const an = P.ancient, sp = !an && P.special && Math.random() * 100 < P.special.chance ? P.special : null;
    const hits = an ? an.hits : sp ? sp.hits : 1, cf = an ? {} : curseFx(e), mh = playerMaxHit(e), ps = pst(c);
    const weak = ps.weak && ps.weak.n > 0 ? 1 - ps.weak.pct / 100 : 1, sure = (sp && sp.sure) || (an && an.sureAcc && P.acc > an.sureAcc);
    const taken = c.stun > 0 ? 1.3 : 1, edr = eDr(e), rf = epas(e, 'reflect'); // 梅沃爾：暈眩／凍結中的目標受到傷害 +30%
    let landed = false;
    if (sp) clog(c, '特殊攻擊：' + sp.name);
    // 梅沃爾王庭之霧首領／恐懼之器：只會受到與自身相同攻擊類型的傷害
    const immune = (e.styleLock && P.type !== e.type) || c.eimm > 0;
    if (immune) { clog(c, c.eimm > 0 ? e.name + ' 隱沒在迷霧中，免疫傷害' : e.name + ' 免疫你的攻擊類型（需要' + { melee: '近戰', ranged: '遠程', magic: '源石技藝' }[e.type] + '）'); if (!batch) emit('hit', { who: 'p', dmg: 0 }); }
    for (let h = 0; h < (immune ? 0 : hits) && c.ehp > 0; h++) {
      if (sure || Math.random() < playerHitChance(e)) {
        let dmg = Math.floor(rnd(an ? 1 : Math.min(mh, Math.max(1, P.minHit)), mh) * (sp ? sp.mult : 1) * (1 + (cf.eTaken || 0) / 100) * weak * taken * (1 - edr / 100));
        if (!landed) petHit(e); landed = true; rollMark('combat', P.interval / 1000);
        if (cf.conf) dmg += Math.min(10000, Math.floor(c.ehp * cf.conf / 100)); // 梅沃爾 Confusion／Decay：剩餘生命百分比，上限 10K
        dmg = Math.max(1, dmg);
        const d = Math.min(dmg, c.ehp);
        c.ehp -= dmg; giveCombatXP(d); stat('dmgDealt', d); if (dmg > (S.stats.maxHitDealt || 0)) S.stats.maxHitDealt = dmg;
        if (P.life) S.hp = Math.min(P.maxHp, S.hp + Math.floor(d * P.life / 100));
        clog(c, '你造成 ' + dmg + ' 點傷害');
        if (rf) S.hp = Math.max(1, S.hp - Math.floor(dmg * rf / 100)); // 敵人被動「荊棘」
        if (!batch) emit('hit', { who: 'p', dmg });
      } else { clog(c, '你的攻擊被閃避'); if (!batch) emit('hit', { who: 'p', dmg: 0 }); }
    }
    if (sp && sp.stun && c.ehp > 0 && !e.ccImmune) { c.stun = (c.stun || 0) + sp.stun; clog(c, E[c.enemy].name + ' 暈眩了'); }
    if (landed && c.ehp > 0 && !e.ccImmune && Math.random() * 100 < mod('stunHit:' + P.type)) { c.stun = (c.stun || 0) + 1; clog(c, e.name + ' 暈眩了'); } // 近戰力量之盾
    if (an && landed && c.ehp > 0) applyAncient(c, e, an);
    if (ps.weak && ps.weak.n > 0) ps.weak.n--;
    if (P.leader === 'MEDIC') S.hp = Math.min(P.maxHp, S.hp + P.maxHp * 0.0075);
    chargePot('combat');
    famCombat(c);
    return true;
  }

  // ── 召喚協議 ──
  function useFam(i) {
    const s = S.summon.slots[i]; if (!s) return;
    const f = FAM[s.id];
    if (!(Math.random() * 100 < mod('famPres'))) s.n--; addXP('summon', f.useXp); addMastery('summon', s.id, 0.4);
    if (s.n <= 0) { S.summon.slots[i] = null; invalidate(); notify('warn', '召喚協議用完：' + f.name, f.icon); if (!batch) emit('refresh'); }
  }
  function useSummonFor(sk) { S.summon.slots.forEach((s, i) => { if (s && FAM[s.id].skills.includes(sk)) useFam(i); }); synCharge(sk); }
  function synCharge(sk) {
    const sy = activeSynergies()[0]; if (!sy) return;
    if (!Object.keys(sy.mods).some(k => sk === 'combat' ? !k.includes(':') || k.startsWith('hid:') : k.endsWith(':' + sk))) return;
    S.summon.slots.forEach((s, i) => { if (s && (s.id === sy.a || s.id === sy.b)) useFam(i); });
  }
  function famMaxHit(f) { return Math.floor(f.dmg * (1 + skillLv('summon') / 100)); }
  function famCombat(c) {
    S.summon.slots.forEach((s, i) => {
      if (!s) return; const f = FAM[s.id]; if (!f.combat) return;
      if (f.dmg && c.ehp > 0) {
        if (Math.random() < 0.85) { const d = rnd(1, famMaxHit(f)); c.ehp -= d; clog(c, f.name + ' 造成 ' + d + ' 點傷害'); }
        else clog(c, f.name + ' 的攻擊落空');
      }
      useFam(i);
    });
    synCharge('combat');
  }
  function equipFam(id, slot) {
    const n = have(id); if (!FAM[id] || n < 1) return;
    const other = S.summon.slots[1 - slot];
    if (other && other.id === id) { notify('warn', '另一個欄位已裝備同一種召喚物'); return; }
    const cur = S.summon.slots[slot];
    if (cur && cur.id !== id) add(cur.id, cur.n);
    add(id, -n);
    S.summon.slots[slot] = { id, n: n + (cur && cur.id === id ? cur.n : 0) };
    invalidate(); emit('refresh'); save();
  }
  function unequipFam(slot) {
    const s = S.summon.slots[slot]; if (!s) return;
    if (!add(s.id, s.n)) { notify('warn', '倉庫已滿'); return; }
    S.summon.slots[slot] = null; invalidate(); emit('refresh'); save();
  }
  function synOk(sy) { return markLv(sy.a) >= famTier(FAM[sy.b]) + 1 && markLv(sy.b) >= famTier(FAM[sy.a]) + 1; }
  function activeSynergies() {
    const ids = S.summon.slots.filter(Boolean).map(s => s.id);
    // 梅沃爾：協同效果需要雙方的印記等級 ≥ 對方階級＋1
    return SYNERGY.filter(sy => ids.includes(sy.a) && ids.includes(sy.b) && synOk(sy));
  }

  // ── 城鎮建設 ──
  const bCount = id => S.town.b[id] || 0;
  function townCap() { return 1000 + skillLv('town') * 200; }
  // 梅沃爾季節：每季 3 天（城鎮演算 864 次）
  function season() { return R.SEASONS[Math.floor((S.town.ticks || 0) / R.SEASON_TICKS) % 4]; }
  function seasonLeft() { return R.SEASON_TICKS - ((S.town.ticks || 0) % R.SEASON_TICKS); }
  function worship() { return Math.min(2000, TOWN_B.reduce((s, b) => s + ((b.fx || {}).worship || 0) * bCount(b.id), 0)); }
  // 信仰效果：信仰值百分比達到檢查點即生效；祂的季節時正面效果加倍
  function deityFx() {
    const d = S.town.deity && R.DEITIES.find(x => x.id === S.town.deity), out = { prod: {}, cost: 0, happy: 0, edu: 0 };
    if (!d) return out;
    const pct = worship() / 20, bonus = season().id === d.season ? 2 : 1;
    d.cps.forEach(([at, fx]) => {
      if (at === 0 ? pct >= 5 : pct < at) return;
      for (const r in fx.prod || {}) out.prod[r] = (out.prod[r] || 0) + fx.prod[r] * (fx.prod[r] > 0 ? bonus : 1);
      if (fx.cost) out.cost = Math.min(50, Math.max(out.cost, fx.cost * bonus));
      out.happy += (fx.happy || 0) * bonus; out.edu += (fx.edu || 0) * bonus;
    });
    return out;
  }
  function townStats() {
    const T = S.town, sea = season(), df = deityFx();
    let house = 10, need = 0, happy = 10, edu = 0, bHealth = 0, power = 0, tax = 0, built = 0;
    const prod = {}; for (const r in TOWN_RES) prod[r] = 0;
    TOWN_B.forEach(b => {
      const n = bCount(b.id); if (!n) return; built += n;
      need += b.w * n;
      const fx = b.fx || {};
      house += (fx.house || 0) * n; happy += (fx.happy || 0) * n; edu += (fx.edu || 0) * n; bHealth += (fx.health || 0) * n; power += (fx.power || 0) * n; tax += (fx.tax || 0) * n;
    });
    happy -= T.tax * 1.5; happy += mod('townHappy'); edu += mod('townEdu');
    happy = happy * (1 + sea.happy / 100) + df.happy; edu = edu * (1 + sea.edu / 100) + df.edu;
    let health = (T.health == null ? 100 : T.health) + bHealth;
    if (T.res.food <= 0) health -= 40;
    happy = Math.max(0, Math.min(100, happy)); edu = Math.max(0, Math.min(100, edu)); health = Math.max(0, Math.min(100, health));
    const eff = need ? Math.min(1, T.pop / need) : 1;
    const mult = eff * (1 + happy / 200 + edu / 200 + power / 100) * (1 + mod('townProd') / 100);
    house = Math.max(1, Math.floor(house * health / 100)); // 梅沃爾：健康決定可容納的人口上限
    // 地形：建築產量依所在地形、季節與信仰調整
    for (const bio in T.bio || {}) {
      const bm = R.BIOMES.find(x => x.id === bio); if (!bm) continue;
      for (const bid in T.bio[bio].b) { const b = TOWN_B.find(x => x.id === bid), n = T.bio[bio].b[bid]; if (!b || !n || !b.prod) continue; for (const r in b.prod) prod[r] += b.prod[r] * n * mult * Math.max(0, 1 + ((bm.mul[r] || 0) + (sea.prod[r] || 0) + (df.prod[r] || 0)) / 100); }
    }
    const use = { food: T.pop * 0.5, med: T.pop * 0.04 };
    const net = {}; for (const r in TOWN_RES) net[r] = prod[r] - (use[r] || 0);
    tax += mod('townTax');
    const gold = Math.round(T.pop * T.tax * (1 + tax / 100) * (1 + sea.gold / 100));
    const xp = (10 + T.pop * 3 + built * 2) * (1 + edu / 100);
    return { house, need, eff, happy, edu, health, power, tax, mult, prod, use, net, gold, xp, built, cap: townCap(), season: sea, deity: df, worship: worship() };
  }
  function townTick() {
    const T = S.town, st = townStats(), cap = st.cap;
    for (const r in TOWN_RES) T.res[r] = Math.max(0, Math.min(cap, T.res[r] + st.net[r]));
    if (T.pop > st.house) T.pop = Math.max(1, T.pop - Math.ceil((T.pop - st.house) * 0.2));
    if (T.res.food > 0) { if (T.pop < st.house) T.pop = Math.min(st.house, T.pop + Math.max(1, Math.ceil((st.house - T.pop) * 0.2))); }
    else T.pop = Math.max(1, Math.floor(T.pop * 0.9));
    // 梅沃爾：城鎮 15 級起，每次演算 25% 機率健康 −1%（最低 20%）
    if (skillLv('town') >= 15 && Math.random() < 0.25) T.health = Math.max(20, (T.health == null ? 100 : T.health) - 1);
    if (st.gold > 0) add('GOLD', st.gold);
    addXP('town', st.xp);
    rollPet('town', 0.002);
    T.ticks++;
  }
  // 以藥品恢復健康：每 1% 花費每次演算藥品產量的 10%（至少 5）
  function healCost() { return Math.max(5, Math.ceil(townStats().prod.med * 0.1)); }
  function townHeal() {
    const T = S.town, c = healCost(); let k = 0;
    while (T.health < 100 && T.res.med >= c) { T.res.med -= c; T.health++; k++; }
    if (!k) { notify('warn', T.health >= 100 ? '健康已滿' : '藥品不足（每 1% 需 ' + c + '）'); return; }
    notify('lv', '健康 +' + k + '%', TOWN_RES.med.icon); emit('refresh'); save();
  }
  function setDeity(id) {
    const T = S.town; if (T.deity === id) return;
    const c = T.deity ? 50000000 : 0;
    if (S.gold < c) { notify('warn', '更換信仰需要 ' + c.toLocaleString() + ' 龍門幣'); return; }
    S.gold -= c; T.deity = id; notify('lv', '開始信仰：' + R.DEITIES.find(x => x.id === id).name); emit('refresh'); save();
  }
  function landUsed(bio) { const x = S.town.bio[bio]; return x ? Object.values(x.b).reduce((s, n) => s + n, 0) : 0; }
  function landOwned() { return Object.values(S.town.bio).reduce((s, x) => s + x.land, 0); }
  function landCost() { return Math.round(500 * Math.pow(1.04, landOwned())); }
  function townBuyLand(bio, n) {
    const bm = R.BIOMES.find(x => x.id === bio); if (!bm) return;
    if (skillLv('town') < bm.lv) { notify('warn', '需要城鎮建設 Lv ' + bm.lv); return; }
    const x = S.town.bio[bio] || (S.town.bio[bio] = { land: 0, b: {} }); let k = 0;
    while (k < (n || 1) && x.land < bm.max && S.gold >= landCost()) { S.gold -= landCost(); x.land++; k++; }
    if (!k) { notify('warn', x.land >= bm.max ? bm.name + '已達土地上限' : '龍門幣不足'); return; }
    emit('refresh'); save();
  }  function townCatchUp() {
    const T = S.town, now = Date.now();
    casualCheck();
    let n = Math.floor((now - T.last) / TOWN_TICK);
    if (n <= 0) return;
    T.last += n * TOWN_TICK;
    n = Math.min(n, Math.floor(offlineCap() / TOWN_TICK));
    for (let i = 0; i < n; i++) townTick();
    if (!batch) { emit('town'); save(); }
  }
  function townCost(b) {
    const n = bCount(b.id), c = {};
    const red = mod('townCost') + deityFx().cost;
    for (const k in b.cost) c[k] = Math.ceil(b.cost[k] * Math.pow(1.18, n) * (k === 'gold' ? 1 : Math.max(0.2, 1 - red / 100))); // 梅沃爾：斗篷不影響龍門幣費用
    return c;
  }
  function townCanPay(c) { for (const k in c) if ((k === 'gold' ? S.gold : S.town.res[k]) < c[k]) return false; return true; }
  function townBuild(id, bio) {
    const b = TOWN_B.find(x => x.id === id); if (!b) return;
    bio = bio || 'grass'; const bm = R.BIOMES.find(x => x.id === bio), bx = S.town.bio[bio];
    if (skillLv('town') < b.lv) { notify('warn', '城鎮建設等級不足'); return; }
    if (!bm || skillLv('town') < bm.lv) { notify('warn', '尚未開放此地形'); return; }
    if (!bx || landUsed(bio) >= bx.land) { notify('warn', (bm ? bm.name : '') + '沒有空地，請先開墾土地'); return; }
    if (bCount(id) >= b.max) { notify('warn', '已達建造上限'); return; }
    const c = townCost(b);
    if (!townCanPay(c)) { notify('warn', '資源不足'); return; }
    for (const k in c) { if (k === 'gold') S.gold -= c[k]; else S.town.res[k] -= c[k]; }
    S.town.b[id] = bCount(id) + 1; bx.b[id] = (bx.b[id] || 0) + 1;
    addXP('town', 20 + b.lv * 4);
    if (b.mods) invalidate();
    emit('refresh'); save();
  }
  function townDonate(id, n) {
    const d = TOWN_DONATE.find(x => x[0] === id); if (!d) return;
    const [, r, rate] = d, room = townCap() - S.town.res[r];
    n = Math.min(n, have(id), Math.ceil(room / rate));
    if (n <= 0) { notify('warn', room <= 0 ? TOWN_RES[r].name + '已達儲存上限' : '倉庫中沒有' + I[id].name); return; }
    add(id, -n); S.town.res[r] = Math.min(townCap(), S.town.res[r] + n * rate);
    emit('refresh'); save();
  }
  function townTrade(i, n) {
    const [r, cost, id, lv, qty] = TOWN_TRADE[i];
    if (skillLv('town') < lv) { notify('warn', '城鎮建設等級不足'); return; }
    n = Math.min(n, Math.floor(S.town.res[r] / cost));
    if (n <= 0) { notify('warn', TOWN_RES[r].name + '不足'); return; }
    if (!add(id, n * (qty || 1))) { notify('warn', '倉庫已滿'); return; }
    S.town.res[r] -= n * cost;
    emit('refresh'); save();
  }
  // 擊破與經驗任務從任務系統開始時起算（梅沃爾：任務出現後才計算）
  function tBase() { const T = S.town; if (!T.tbase) { T.tbase = { k: Object.assign({}, S.kills), x: {} }; for (const sk in S.skills) T.tbase.x[sk] = S.skills[sk].xp; } return T.tbase; }
  // 藥劑任務：同一種藥劑的任何階級都可以繳交（先扣低階）
  const potFam = id => /^pot_.+[1-4]$/.test(id) ? [1, 2, 3, 4].map(n => id.replace(/[1-4]$/, n)).filter(x => I[x]) : [id];
  const haveFam = id => potFam(id).reduce((s, x) => s + have(x), 0);
  function takeFam(id, n) { for (const x of potFam(id)) { const k = Math.min(n, have(x)); if (k > 0) { add(x, -k); n -= k; } } }
  function taskProg(t, i) {
    const [id] = t.req[i], B = tBase();
    if (t.kind === 'items') return haveFam(id);
    if (t.kind === 'kill') return (S.kills[id] || 0) - (t.base != null ? t.base : (B.k[id] || 0));
    if (t.kind === 'xp') return S.skills[id].xp - (B.x[id] != null ? B.x[id] : 0);
    if (t.kind === 'b') return bCount(id);
    return 0;
  }
  function payTaskReward(rw) {
    if (rw.gold) add('GOLD', rw.gold);
    if (rw.orundum) addOrundum(rw.orundum);
    if (rw.coin) add('bounty', rw.coin);
    if (rw.txp) addXP('town', rw.txp);
    for (const r in rw.res || {}) S.town.res[r] = Math.min(townCap(), S.town.res[r] + rw.res[r]);
    (rw.items || []).forEach(([i, n]) => add(i, n));
  }
  function taskDone(t) {
    if (t.req) return t.req.every((r, i) => taskProg(t, i) >= r[1]);
    const T = S.town;
    if (t.kind === 'pop') return T.pop >= t.n;
    if (t.kind === 'b') return bCount(t.key) >= t.n;
    if (t.kind === 'lv') return skillLv('town') >= t.n;
    const st = townStats();
    if (t.kind === 'happy') return st.happy >= t.n;
    if (t.kind === 'edu') return st.edu >= t.n;
    return false;
  }
  function claimTask(id) {
    const t = TOWN_TASKS.find(x => x.id === id);
    if (!t || S.town.tasks[id] || !taskDone(t)) return;
    const rw = t.reward;
    if (rw.items && rw.items.some(([i]) => !canAdd(i))) { notify('warn', '倉庫已滿'); return; }
    S.town.tasks[id] = 1;
    if (t.kind === 'items') t.req.forEach(([i, n]) => takeFam(i, n));
    payTaskReward(rw);
    notify('lv', '城鎮任務完成：' + t.txt, TOWN_B[0].icon);
    emit('refresh'); save();
  }
  // ── 城鎮隨機任務（梅沃爾 Casual Tasks：每 5 小時派發一個，最多同時 5 個）──
  const CASUAL_MS = 5 * 3600 * 1000;
  function casual() { const T = S.town; return T.casual || (T.casual = { list: [], next: Date.now() + CASUAL_MS, seq: 0 }); }
  function genCasual() {
    const C = casual(), cur = new Set(C.list.map(x => x.key)), opts = [];
    Object.keys(S.kills).forEach(id => { const e = E[id]; if (e && S.kills[id] > 0 && !e.sh && !e.orig && !e.boss && !canFight(id)) opts.push({ key: 'k:' + id, kind: 'kill', id, n: (1 + Math.floor(Math.random() * 5)) * 10 }); });
    ['salvage', 'mining', 'hunting', 'cooking', 'workshop', 'refining', 'fletching'].forEach(sk => (A[sk] || []).forEach(a => { const o = a.out && a.out[0]; if (o && I[o] && skillLv(sk) >= (a.lv || 1) && S.found[o]) opts.push({ key: 'i:' + o, kind: 'items', id: o, n: (R.GATHER.includes(sk) ? 50 : 10) * (1 + Math.floor(Math.random() * 4)) }); }));
    const pool = opts.filter(o => !cur.has(o.key)); if (!pool.length) return;
    const o = pool[Math.floor(Math.random() * pool.length)];
    C.list.push(Object.assign(o, { id2: 'c' + (++C.seq), req: [[o.id, o.n]], base: o.kind === 'kill' ? S.kills[o.id] || 0 : null }));
  }
  function casualCheck() { const C = casual(), now = Date.now(); let k = 0; while (now >= C.next && k++ < 6) { if (C.list.length < 5) genCasual(); C.next += CASUAL_MS; } if (now >= C.next) C.next = now + CASUAL_MS; }
  function casualReward() { const lv = Math.min(98, skillLv('town')), txp = Math.round((XP_TABLE[lv + 1] - XP_TABLE[lv]) * 0.09); return { txp, gold: txp * 5, coin: 50 * skillLv('bounty') }; }
  function casualSkipCost() { const lv = skillLv('town'); return Math.min(10000000, Math.max(1000, lv >= 99 ? 10000000 : XP_TABLE[lv + 1] - S.skills.town.xp)); }
  function claimCasual(id) {
    const C = casual(), t = C.list.find(x => x.id2 === id); if (!t || !taskDone(t)) return;
    if (t.kind === 'items') t.req.forEach(([i, n]) => takeFam(i, n));
    const rw = casualReward(); payTaskReward(rw); C.list = C.list.filter(x => x !== t); C.done = (C.done || 0) + 1;
    notify('lv', '隨機任務完成：城鎮經驗 +' + rw.txp.toLocaleString() + '、龍門幣 +' + rw.gold.toLocaleString(), TOWN_B[0].icon); emit('refresh'); save();
  }
  function skipCasual(id) {
    const C = casual(), t = C.list.find(x => x.id2 === id), c = casualSkipCost(); if (!t) return;
    if (S.gold < c) { notify('warn', '略過需要 ' + c.toLocaleString() + ' 龍門幣'); return; }
    S.gold -= c; C.list = C.list.filter(x => x !== t); emit('refresh'); save();
  }
  // 貓咪驛站夥伴（梅沃爾 Malcs Cats）
  function buyPet(id) {
    const p = PETS.find(x => x.id === id); if (!p || !p.buy || S.pets[id]) return;
    if (skillLv('town') < p.buy.lv || bCount('cats') < p.buy.n) { notify('warn', '需要城鎮建設 Lv ' + p.buy.lv + '，並蓋好 ' + p.buy.n + ' 座貓咪驛站'); return; }
    if (S.gold < p.buy.gold) { notify('warn', '龍門幣不足'); return; }
    S.gold -= p.buy.gold; S.pets[id] = true; invalidate(); notify('pet', '夥伴加入：' + p.name + '！', p.icon); emit('refresh'); save();
  }
  function setTax(v) { S.town.tax = Math.max(0, Math.min(25, v)); emit('refresh'); save(); }
  function addLoot(id, n) {
    if (mod('autoLoot') && add(id, n)) return; // 拾荒項鍊
    // 梅沃爾：戰利品欄 100 格，超過時最舊的消失；未購買「戰利品堆疊」時只有骨類會堆疊
    const s = (upg('lootStack') || I[id].prayer) && S.loot.find(x => x[0] === id);
    if (s) s[1] += n; else { S.loot.push([id, n]); if (S.loot.length > LOOT_CAP) { const k = S.loot.findIndex(x => !I[x[0]].prayer); S.loot.splice(k < 0 ? 0 : k, 1); } }
    if (batch) batch.loot = true;
  }
  const LOOT_CAP = 100;
  function lootAll() { S.loot = S.loot.filter(([id, n]) => !add(id, n)); if (S.loot.length) notify('warn', '倉庫已滿，部分戰利品未能拾取'); emit('refresh'); save(); }
  function killEnemy(c, e) {
    S.kills[e.id] = (S.kills[e.id] || 0) + 1; S.stats.kills++; useCons('combat');
    if (e.id === GOLBIN && S.kills[e.id] + (S.stats.raidKills || 0) >= 42069) rollPet('golbin', 1);
    let g = Math.floor(e.lv * (3 + Math.random() * 6) * (e.boss ? 4 : 1) * (1 + (mod('gold') + mod('goldCombat') + (P.tm.gold || 0)) / 100));
    if (P.leader === 'PIONEER') g = Math.floor(g * 1.12);
    add('GOLD', g);
    addLoot(e.bone, 1);
    if (e.shard) addLoot(e.shard[0], rnd(e.shard[1], e.shard[2])); // 神殿地城碎片
    const drops = [];
    if (!c.dungeon || e.sh) { // 梅沃爾：據點內的敵人照常掉落一般戰利品
      const ar = areaOf(e.base || e.id);
      const loot = e.loot || (ar && ar.loot);
      const rate = e.dropRate != null ? e.dropRate : 0.75;
      if (loot && Math.random() < rate) {
        let [id, , a, b] = pickW(loot);
        let n = rnd(a, b); if (Math.random() < ((P.tm.loot || 0) + mod('lootDbl')) / 100) n *= 2;
        // 梅沃爾幸運藥草合劑：掉落的藥草種苗直接變成藥草
        if (I[id].seedOf && /^herb/.test(I[id].seedOf) && Math.random() * 100 < potVal('luckyherb', 'combat')) id = I[id].seedOf;
        addLoot(id, n); drops.push([id, n]);
      }
      if (ar && ar.pet) rollPetById(ar.pet, ar.petP);
      if (ar && ar.rec && Math.random() < ar.rec[1]) { addLoot(ar.rec[0], 1); drops.push([ar.rec[0], 1]); }
      if (e.orundum) addOrundum(rnd(e.orundum[0], e.orundum[1]));
    }
    // 懸賞
    const t = S.slayer.task;
    if (t && t.enemy === e.id) {
      t.left--; add('bounty', Math.round(SLAYER_TIERS[t.tier].coin * (1 + mod('slayCoin') / 100))); addXP('bounty', e.hp / 10);
      if (t.left <= 0) {
        add('bounty', Math.round(SLAYER_TIERS[t.tier].coin * 5 * (1 + mod('slayCoin') / 100)));
        notify('lv', '懸賞完成！賞金 +' + SLAYER_TIERS[t.tier].coin * 5, I.bounty.icon);
        S.slayer.task = null;
        if (upg('autoTask')) { newTask(t.tier, true); const nt = S.slayer.task; if (nt && upg('autoFight') && S.opts.autoFight !== false && !c.dungeon && !canFight(nt.enemy)) { c.enemy = nt.enemy; c.nextEnemy = true; notify('lv', '自動懸賞作戰：前往 ' + E[nt.enemy].name, E[nt.enemy].icon); } }
      }
    }
    if (!batch && S.opts.notifyDrops) drops.forEach(([id, n]) => notify('drop', I[id].name + ' ×' + n, I[id].icon));
    clog(c, '擊破 ' + e.name + '，龍門幣 +' + g);
    // 地城
    if (c.event) eventKill(c);
    else if (c.dungeon) {
      const d = dgById(c.dungeon), list = () => c.queue || d.enemies;
      c.idx++;
      if (c.idx >= list().length) {
        S.dungeons[d.id] = (S.dungeons[d.id] || 0) + 1; S.stats.dungeons++;
        if (S.dungeons[d.id] === 1) { addOrundum(d.firstClear); add('7003', 1); notify('op', '首次通關「' + d.name + '」！合成玉 +' + d.firstClear + '、尋訪憑證 ×1', d.icon); }
        const [id, , a, b] = pickW(d.reward); const n = rnd(a, b); addLoot(id, n);
        addOrundum(rnd(20, 60));
        if (d.gold) add('GOLD', rnd(d.gold[0], d.gold[1]));
        if (d.chest) addLoot(d.chest, 1);
        (d.extra || []).forEach(([x, p, q]) => { if (Math.random() < p) addLoot(x, q); });
        if (S.dungeons[d.id] === 1) giveLore(d.id);
        if (d.petAt && S.dungeons[d.id] >= d.petAt) rollPetById(d.pet, 1); // 梅沃爾 Pablo：通關 5 次必定取得
        if (d.dyn === 'mist') { c.queue = mistQueue(d); c.readyIdx = null; }
        if (d.mist && S.dungeons[d.id] === 1) notify('op', '解鎖「戰鬥被動欄」：可放入一件模組，只取其被動效果（比照梅沃爾 Into the Mist）', d.icon);
        R.ANCIENT.forEach(an => { if (an.dg === d.id && S.dungeons[d.id] === an.n) notify('op', '解鎖古代源石技藝「' + an.name + '」', an.icon); });
        notify('lv', '「' + d.name + '」通關：' + I[id].name + ' ×' + n, d.icon);
        if (d.sh) {
          if (d.tier < 2) { const opts = R.ENH.filter(x => x.sh === d.sh && x.tier === d.tier); gainEnh(opts[Math.floor(Math.random() * opts.length)].id); }
          else { if (Math.random() < 0.01) gainEnh(d.sh + '_sup'); rollPetById(R.STRONGHOLDS.find(s => s.id === d.sh).pet, 0.02); }
        } else if (d.pet && !d.petAt) rollPetById(d.pet, d.petChance || 0.04);
        c.idx = 0;
      }
      c.enemy = list()[c.idx];
    }
    c.spawn = Math.max(500, 1500 - mod('respawnMs'));
  }
  // 玩家身上的狀態（敵人特殊攻擊造成）：暈眩／凍結／沉睡、遲滯、削弱、持續傷害
  function pst(c) { return c.ps || (c.ps = { dots: [] }); }
  function epas(e, k) { return (e.pas || []).reduce((s, p) => s + (p.k === k ? p.v : 0), 0); }
  function playerDied(c, e) {
    S.stats.deaths++; S.hp = P.maxHp; S.loot = [];
    // 梅沃爾死亡懲罰：隨機選一個裝備欄位，該欄位的裝備永久遺失（約 6/14 機率）
    const slots = Object.keys(R.GEAR_SLOTS), sl = P.tm.protect || c.event ? null : slots[Math.floor(Math.random() * 14)], lost = sl && S.equip[sl]; // 梅沃爾有 14 個欄位：以 14 格擲骰，維持相同的遺失機率
    if (lost) { delete S.equip[sl]; if (STK[sl]) S[STK[sl]][S.eqSet] = 0; invalidate(); if (batch) batch.notes.push('陣亡時遺失裝備：' + I[lost].name); }
    notify('warn', '作戰失敗：被 ' + e.name + ' 擊退，戰利品遺失' + (lost ? '，並遺失了 ' + I[lost].name : ''));
    if (batch) batch.died = e.name;
    stopAction();
  }
  // 敵人攻擊：依機率發動特殊攻擊（梅沃爾 Monster Special Attacks）
  function enemyAttack(c, e) {
    const ps = pst(c), rg = epas(e, 'regen') + em('regen');
    if (rg && c.ehp < e.hp) c.ehp = Math.min(e.hp, c.ehp + Math.floor(e.hp * rg / 100));
    let sp = null;
    if (e.sp && e.sp.length) { let r = Math.random() * 100; for (const s of e.sp) if ((r -= s.chance) < 0) { sp = s; break; } }
    if (c.eimm > 0) c.eimm--;
    if (c.ebuff > 0) c.ebuff--;
    if (sp && sp.buff && c.ebuff > 0) sp = null; // 已生效時改為一般攻擊
    if (sp && sp.immune && c.eimm > 0) sp = null; // 霧行已生效時改為一般攻擊
    if (sp) clog(c, e.name + ' 使用「' + sp.name + '」');
    if (sp && sp.immune) { c.eimm = sp.immune; clog(c, e.name + ' 遁入迷霧，暫時免疫所有傷害'); }
    if (sp && sp.buff) { c.ebuff = sp.buff[1]; c.ebuffV = sp.buff[0]; clog(c, e.name + ' 隱入迷霧：閃避、傷害減免提高，攻擊加快'); }
    const hits = sp && (sp.selfHeal || sp.immune || sp.buff) ? 0 : (sp && sp.hits) || 1, taken = ps.stun > 0 || ps.freeze > 0 ? 1.3 : ps.sleep > 0 ? 1.2 : 1;
    let landed = 0;
    for (let h = 0; h < hits; h++) {
      if ((sp && sp.sure) || Math.random() < enemyHitChance(e)) {
        const dmg = Math.max(1, Math.floor(rnd(1, enemyMaxHit(e)) * ((sp && sp.mult) || 1) * taken));
        S.hp -= dmg; landed += dmg; stat('dmgTaken', dmg); clog(c, e.name + ' 造成 ' + dmg + ' 點傷害');
        if (mod('reflect') && c.ehp > 0) c.ehp -= Math.floor(dmg * mod('reflect') / 100); // 塔羅／首飾：反彈傷害
        if (!batch) emit('hit', { who: 'e', dmg });
        autoEat();
        if (S.hp > 0 && P.tm.redeem && S.hp < P.maxHp * 0.1) { S.hp = Math.min(P.maxHp, S.hp + Math.floor(P.maxHp * P.tm.redeem / 100)); clog(c, '緊急救援：回復生命'); }
        if (S.hp <= 0) { playerDied(c, e); return false; }
      } else { clog(c, e.name + ' 的攻擊被閃避'); if (!batch) emit('hit', { who: 'e', dmg: 0 }); }
    }
    if (sp && landed) {
      if (sp.stun) { ps.stun = Math.max(ps.stun || 0, sp.stun); clog(c, '你被暈眩了'); }
      if (sp.freeze) { ps.freeze = Math.max(ps.freeze || 0, sp.freeze); clog(c, '你被凍結了'); }
      if (sp.sleep) { ps.sleep = Math.max(ps.sleep || 0, sp.sleep); clog(c, '你陷入沉睡'); }
      if (sp.dot && !(sp.dotChance && Math.random() * 100 >= sp.dotChance)) { const tot = Math.floor(enemyMaxHit(e) * sp.dot[1] / 100); ps.dots.push({ name: sp.dot[0], left: sp.dot[2], per: Math.max(1, Math.round(tot / sp.dot[2])) }); clog(c, '你陷入' + sp.dot[0] + '狀態'); }
      if (sp.slow) ps.slow = { pct: sp.slow[0], n: sp.slow[1] };
      if (sp.weak) ps.weak = { pct: sp.weak[0], n: sp.weak[1] };
      if (sp.heal) { const hv = Math.floor(landed * sp.heal / 100); c.ehp = Math.min(e.hp, c.ehp + hv); clog(c, e.name + ' 回復 ' + hv + ' 點生命'); }
      if (sp.sleepBelow && S.hp < P.maxHp * sp.sleepBelow / 100) { ps.sleep = Math.max(ps.sleep || 0, 2); clog(c, '你陷入沉睡'); }
    }
    if (sp && sp.selfHeal) { const hv = Math.floor(e.hp * sp.selfHeal / 100); c.ehp = Math.min(e.hp, c.ehp + hv); clog(c, e.name + ' 回復 ' + hv + ' 點生命'); }
    // 梅沃爾侵蝕：每次攻擊（不論命中與否）依機率疊一層，最多 50 層
    const ac = (e.afflict || 0) + (e.afflict || c.event ? em('aff') : 0);
    if (ac && (c.aff || 0) < 50 && Math.random() * 100 < ac) { c.aff = (c.aff || 0) + 1; recalc(); }
    return true;
  }
  // 持續傷害：玩家每秒結算一次；敵人灼燒（古代源石技藝「點燃」）每 0.5 秒結算
  function tickDots(c, e, ms) {
    const ps = c.ps;
    if (ps && ps.dots.length) {
      ps.dotT = (ps.dotT || 0) + ms;
      while (ps.dotT >= 1000 && ps.dots.length) {
        ps.dotT -= 1000; let d = 0;
        ps.dots.forEach(x => { d += x.per; x.left--; }); ps.dots = ps.dots.filter(x => x.left > 0);
        S.hp -= d; clog(c, '持續傷害 ' + d + ' 點'); autoEat();
        if (S.hp <= 0) { playerDied(c, e); return false; }
      }
      if (!ps.dots.length) ps.dotT = 0;
    }
    if (c.edot) { c.edot.t = (c.edot.t || 0) + ms; while (c.edot && c.edot.t >= 500) { c.edot.t -= 500; c.ehp -= c.edot.per; if (--c.edot.left <= 0) c.edot = null; } }
    return true;
  }
  function applyAncient(c, e, an) {
    if (an.eSlow) c.eslow = { pct: an.eSlow[0], n: an.eSlow[1] };
    if (an.eStun && Math.random() * 100 < an.eStun) { c.stun = (c.stun || 0) + 1; clog(c, e.name + ' 暈眩了'); }
    if (an.eFreeze && Math.random() * 100 < an.eFreeze[0]) { c.stun = (c.stun || 0) + an.eFreeze[1]; clog(c, e.name + ' 被凍結了'); }
    if (an.eBurn && Math.random() * 100 < an.eBurn && !c.edot) { c.edot = { left: 5, per: Math.max(1, Math.floor(c.ehp * 0.15 / 5)) }; clog(c, e.name + ' 開始灼燒'); }
  }
  function advanceCombat(dt) {
    const c = S.combat;
    if (!c) { stopAction(); return; }
    if (!P) recalc();
    while (dt > 0 && S.action && S.combat) {
      const e = E[c.enemy];
      if (c.pause) return; // 梅沃爾：首領階段開始前暫停戰鬥，讓你更換裝備
      if (c.spawn > 0) {
        const s = Math.min(dt, c.spawn); c.spawn -= s; dt -= s; regen(s);
        if (c.spawn <= 0) spawn(c);
        continue;
      }
      const step = Math.min(dt, c.pT, c.eT);
      c.pT -= step; c.eT -= step; dt -= step; regen(step);
      if (!tickDots(c, e, step)) return;
      if (c.ehp <= 0) { killEnemy(c, e); continue; }
      if (c.pT <= 0) {
        const ps = pst(c), k = ps.stun > 0 ? 'stun' : ps.freeze > 0 ? 'freeze' : ps.sleep > 0 ? 'sleep' : null;
        if (k) { ps[k]--; clog(c, { stun: '你處於暈眩', freeze: '你被凍結', sleep: '你正在沉睡' }[k] + '，無法行動'); c.pT += P.interval; }
        else {
          if (!playerAttack(c, e)) return;
          if (P.leader === 'SPECIAL' && c.ehp > 0 && Math.random() < 0.06) playerAttack(c, e);
          let iv = P.interval; if (ps.slow && ps.slow.n > 0) { iv *= 1 + ps.slow.pct / 100; ps.slow.n--; }
          c.pT += iv;
        }
        if (c.ehp <= 0) { killEnemy(c, e); continue; }
      }
      if (c.eT <= 0) {
        if (e.ccImmune) { c.stun = 0; c.eslow = null; }
        let iv = e.interval * 1000 * (1 - (em('spd') + ebuf(e)) / 100); if (c.eslow && c.eslow.n > 0) { iv *= 1 + c.eslow.pct / 100; c.eslow.n--; }
        c.eT += iv;
        if (P.afx.eHeal && c.ehp > 0 && (c.et = (c.et || 0) + 1) % P.afx.eHeal[1] === 0) { c.ehp = Math.min(e.hp, Math.floor(c.ehp * (1 + P.afx.eHeal[0] / 100))); clog(c, e.name + ' 回復了生命'); }
        if (c.stun > 0) { c.stun--; clog(c, e.name + ' 無法行動'); }
        else if (!enemyAttack(c, e)) return;
      }
    }
  }  let regenAcc = 0;
  function regen(ms) {
    regenAcc += ms;
    while (regenAcc >= 10000) {
      regenAcc -= 10000; const p = getP();
      const mul = p.regenMul * (S.action && S.action.combat ? 1 + potVal('regen', 'combat') / 100 : 1);
      if (!(p.afx.regen >= 100)) S.hp = Math.min(p.maxHp, S.hp + Math.max(1, Math.floor(p.maxHp * 0.01 * mul)) + mod('regenFlat')); // 修正：之前誤把生命設為回復量
    }
  }

  // ── 突襲演習（梅沃爾 Golbin Raid）──
  // 公平模式：所有作戰等級從 1 開始（生命 10），每清完一波 +1；雙方攻擊速度 ×2；自動進食固定二階；不使用本體裝備、合劑、召喚與夥伴加成
  const RAID_K = window.RAID_K || { hp: 6, hw: 20, s: 3, mh: 0.5 };
  const RAID_POOL_GATE = w => w < 10 ? 3 : w < 20 ? 5 : 6;
  const raidUpg = k => (S.raidUp && S.raidUp[k]) || 0;
  function raidMods() { const m = {}; (S.raid.mods || []).forEach(([k, v]) => { m[k] = (m[k] || 0) + v; }); return m; }
  function raidP() {
    const r = S.raid, lv = r.lv, m = raidMods(), eq = { acc: 0, str: 0, rstr: 0, mdmg: 0, def: 0, dr: 0, hp: 0 };
    for (const s in r.eq) { const g = I[r.eq[s]].gear; for (const k in eq) eq[k] += g[k] || 0; }
    const w = r.eq.weapon && I[r.eq.weapon].gear, type = w ? w.style : 'melee';
    if (!w) { eq.acc += 10; eq.str += 8; } // 起始武器：制式短刀
    const meleeHit = (eff, b) => Math.floor(10 * (1.3 + eff / 10 + b / 80 + eff * b / 640));
    let maxHit = type === 'magic' ? Math.floor((20 + lv * 2.6) * (1 + eq.mdmg / 100)) : meleeHit(lv + 8, type === 'ranged' ? eq.rstr : eq.str);
    maxHit = Math.floor(maxHit * (1 + (m.maxhit || 0) / 100));
    const acc = Math.floor((lv + 8) * (64 + eq.acc) * (1 + (m.acc || 0) / 100)), eva = Math.floor((lv + 8) * (64 + eq.def) * (1 + (m.eva || 0) / 100));
    const maxHp = Math.floor((lv + 9) * 10 * (1 + (m.hp || 0) / 100)) + eq.hp;
    return { type, acc, eva, maxHit: Math.max(1, maxHit), maxHp, dr: Math.min(75, eq.dr + (m.dr || 0)), interval: (type === 'magic' ? 3000 : 2400) / 2, m };
  }
  function raidEnemy(w) {
    const d = R.RAID.diffs[S.raid.diff], m = raidMods(), glv = w + Math.floor(w / 8), id = R.RAID.enemies[Math.floor(Math.random() * R.RAID.enemies.length)];
    const meleeHit = (eff, b) => Math.floor(10 * (1.3 + eff / 10 + b / 80 + eff * b / 640));
    return { id, name: E[id].name, icon: E[id].icon, type: E[id].type, lv: glv,
      hp: Math.floor((glv + 9) * RAID_K.hp * d.hp * (1 + (m.eHp || 0) / 100) * (1 + w / RAID_K.hw)),
      acc: Math.floor((glv + 8) * (64 + 3 * w) * d.mul * (1 - (m.eAcc || 0) / 100)), eva: Math.floor((glv + 8) * (64 + 3 * w) * d.mul),
      maxHit: Math.floor(meleeHit(glv + 8, RAID_K.s * w) * RAID_K.mh * d.mul * (1 - (m.eMax || 0) / 100)), interval: 1200 };
  }
  function raidCoins(waves, diff) { return waves >= 3 ? Math.floor(R.RAID.diffs[diff].coin * 3.6 * waves * Math.floor(2 + waves / 4) * Math.floor(1 + waves / 15)) : 0; }
  function raidGearOpts(w) {
    const gate = RAID_POOL_GATE(w);
    const pool = Object.keys(I).filter(id => { const it = I[id]; return it.gear && !it.capeOf && !it.capeMax && !it.glove && !it.ammo && it.gear.tier <= gate; });
    const out = []; while (out.length < 2 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out.map(id => ({ kind: 'gear', id }));
  }
  function raidModOpts() {
    const d = R.RAID.diffs[S.raid.diff], pick = l => l[Math.floor(Math.random() * l.length)];
    return [0, 1, 2].map(() => ({ kind: 'mod', set: [...Array(d.pos)].map(() => pick(R.RAID.pos)).concat([...Array(d.neg)].map(() => pick(R.RAID.neg))) }));
  }
  function raidOffer() {
    const r = S.raid;
    if (r.diff > 0 && (r.wave === 0 || r.wave % 10 === 0) && r.modWave !== r.wave) { r.choice = raidModOpts(); r.modWave = r.wave; if (r.wave > 0) r.pendingGear = 1; return; }
    if (r.wave === 0) { r.choice = null; return; }
    r.choice = raidGearOpts(r.wave).concat([{ kind: 'food', n: 5 + r.wave, heal: 40 + 8 * r.wave }]);
  }
  function startRaid(diff) {
    if (S.raid) return;
    const prev = S.action && !S.action.combat ? JSON.parse(JSON.stringify(S.action)) : null;
    S.combat = null;
    S.raid = { diff, wave: 0, lv: 1, kills: 0, eq: {}, mods: [], food: (S.pets.char_263_skadi ? 20 : 10) + 5 * raidUpg('rFood'), heal: 30, start: Date.now(), prev, left: 2, spawn: 0, e: null, log: [] };
    if (S.pets.char_172_svrash) S.raid.eq.weapon = 'g_guard3';
    S.raid.hp = raidP().maxHp;
    S.action = { raid: true };
    raidOffer(); raidSpawn(); emit('action'); emit('refresh'); save();
  }
  function raidSpawn() { const r = S.raid; r.e = raidEnemy(r.wave + 1); r.ehp = r.e.hp; const p = raidP(); r.pT = p.interval; r.eT = r.e.interval; r.spawn = 0; }
  function raidChoose(i) {
    const r = S.raid; if (!r || !r.choice) return; const o = r.choice[i]; if (!o) return;
    if (o.kind === 'mod') o.set.forEach(([k, v]) => r.mods.push([k, v]));
    else if (o.kind === 'gear') { r.eq[I[o.id].gear.slot] = o.id; }
    else if (o.kind === 'food') { if (o.heal > r.heal) { r.heal = o.heal; r.food = o.n; } else r.food += o.n; }
    r.choice = null; if (r.wave === 0 && r.diff > 0 && !r.started) { r.started = 1; }
    if (r.pendingGear) { r.pendingGear = 0; raidOffer(); }
    const p = raidP(); r.hp = Math.min(r.hp, p.maxHp); emit('refresh'); save();
  }
  function raidLog(t) { if (batch) return; const r = S.raid; r.log.unshift(t); if (r.log.length > 7) r.log.pop(); }
  function raidEat(p) {
    const r = S.raid; if (r.hp >= p.maxHp * 0.3) return; // 自動進食二階：低於 30% 時吃，效率 80%，吃到 60%
    while (r.hp < p.maxHp * 0.6 && r.food > 0) { r.food--; r.hp = Math.min(p.maxHp, r.hp + Math.round(r.heal * 0.8)); }
  }
  function endRaid(reason) {
    const r = S.raid; if (!r) return;
    const coins = raidCoins(r.wave, r.diff);
    S.raidCoins = (S.raidCoins || 0) + coins; S.raidBest = Math.max(S.raidBest || 0, r.wave);
    const elapsed = Date.now() - r.start, prev = r.prev;
    S.raid = null; S.action = null;
    notify('lv', '突襲演習結束（' + reason + '）：完成 ' + r.wave + ' 波，演習信用 +' + coins.toLocaleString(), R.RAID.coinIcon);
    // 梅沃爾：突襲期間其他技能處於「離線模式」，結束後補算進度
    if (prev) { S.action = prev; S.action.progress = 0; runOffline(elapsed); } else { emit('action'); emit('refresh'); save(); }
  }
  function advanceRaid(dt) {
    const r = S.raid; if (!r) { stopAction(); return; }
    if (batch || r.choice || r.paused) return; // 突襲只在線上進行；選擇時暫停
    const p = raidP();
    while (dt > 0 && S.raid) {
      if (r.spawn > 0) { const s = Math.min(dt, r.spawn); r.spawn -= s; dt -= s; if (r.spawn <= 0) raidSpawn(); continue; }
      const e = r.e, step = Math.min(dt, r.pT, r.eT); r.pT -= step; r.eT -= step; dt -= step;
      const tri = triangle(p.type, e.type);
      if (r.pT <= 0) {
        r.pT += p.interval;
        if (Math.random() < hitChance(p.acc, e.eva)) { const dmg = rnd(1, Math.floor(p.maxHit * (tri > 0 ? 1.1 : tri < 0 ? 0.85 : 1))); r.ehp -= dmg; raidLog('你造成 ' + dmg + ' 點傷害'); } else raidLog('你的攻擊被閃避');
        if (r.ehp <= 0) {
          r.kills++; r.left--; S.stats.raidKills = (S.stats.raidKills || 0) + 1; raidLog('擊破 ' + e.name);
          if (r.left <= 0) { r.wave++; r.lv++; r.left = Math.floor(2 + r.wave / 4); raidLog('第 ' + r.wave + ' 波完成'); raidOffer(); r.hp = Math.min(raidP().maxHp, r.hp); }
          r.spawn = Math.max(500, 3000 - 100 * raidUpg('rSpawn')); r.e = null; if (r.choice) return; continue;
        }
      }
      if (r.eT <= 0) {
        r.eT += e.interval;
        if (Math.random() < hitChance(e.acc, p.eva)) { const dmg = rnd(1, Math.max(1, Math.floor(e.maxHit * (1 - p.dr / 100) * (tri > 0 ? 0.8 : tri < 0 ? 1.2 : 1)))); r.hp -= dmg; raidLog(e.name + ' 造成 ' + dmg + ' 點傷害'); raidEat(p);
          if (r.hp <= 0) { endRaid('陣亡'); return; } }
      }
    }
  }
  function raidPause() { if (S.raid) { S.raid.paused = !S.raid.paused; emit('refresh'); save(); } }
  function buyRaid(id) {
    const u = R.RAID.shop.find(x => x.id === id); if (!u) return; S.raidUp = S.raidUp || {};
    const n = S.raidUp[id] || 0; if (n >= u.max) return; const c = u.price(n);
    if ((S.raidCoins || 0) < c) { notify('warn', '演習信用不足'); return; }
    if (u.item) { if (!add(u.item, 1)) { notify('warn', '倉庫已滿'); return; } S.raidCoins -= c; notify('drop', '獲得' + I[u.item].name, I[u.item].icon); emit('refresh'); save(); return; }
    S.raidCoins -= c; S.raidUp[id] = n + 1; if (u.pet) { S.pets[u.pet] = true; invalidate(); notify('pet', '夥伴加入：' + PETS.find(p => p.id === u.pet).name + '！', PETS.find(p => p.id === u.pet).icon); }
    emit('refresh'); save();
  }

  // ── 懸賞 ──
  function combatLevel() {
    const l = k => skillLv(k);
    const base = 0.25 * (l('defence') + l('hitpoints') + Math.floor(l('command') / 2));
    return Math.floor(base + Math.max(0.325 * (l('attack') + l('strength')), 0.325 * Math.floor(l('ranged') * 1.5), 0.325 * Math.floor(l('arts') * 1.5)));
  }
  function newTask(tier, quiet) {
    const t = SLAYER_TIERS[tier];
    if (!t) return;
    if (t.sreq && skillLv('bounty') < t.sreq) { notify('warn', '懸賞等級需達 ' + t.sreq); return; }
    const cost = quiet ? 0 : t.cost; // 梅沃爾：任務完成後自動接續同階任務不收費
    if (cost && have('bounty') < cost) { notify('warn', '合約賞金不足：接取' + t.name + '懸賞需要 ' + cost.toLocaleString()); return; }
    const cands = AREAS.filter(a => a.kind === 'main' || (a.kind === 'slayer' && skillLv('bounty') >= a.slayerLv && (!a.needItem || have(a.needItem) > 0 || Object.values(S.equip).includes(a.needItem)))).flatMap(a => a.enemies).filter(id => { const e = E[id]; return e.lv >= t.minLv && e.lv <= t.maxLv && !e.boss; });
    if (!cands.length) return;
    const eid = cands[Math.floor(Math.random() * cands.length)];
    if (cost) add('bounty', -cost); // 梅沃爾：接取懸賞需支付懸賞幣
    S.slayer.task = { enemy: eid, left: rnd(t.count[0], t.count[1]), tier };
    S.slayer.tier = tier;
    if (!quiet) notify('lv', '新懸賞：擊破 ' + E[eid].name + ' ×' + S.slayer.task.left, E[eid].icon);
    emit('refresh'); save();
  }
  // 梅沃爾：延長目前懸賞（費用約為新任務一半），增加 階級×10＋懸賞等級÷5 隻
  function extendTask() {
    const tk = S.slayer.task; if (!tk) return; const t = SLAYER_TIERS[tk.tier];
    if (have('bounty') < t.ext) { notify('warn', '合約賞金不足：延長需要 ' + t.ext); return; }
    add('bounty', -t.ext); const n = (tk.tier + 1) * 10 + Math.floor(skillLv('bounty') / 5); tk.left += n;
    notify('lv', '懸賞延長：+' + n + ' 隻', E[tk.enemy].icon); emit('refresh'); save();
  }
  function buyBounty(id) {
    const b = BOUNTY_SHOP.find(x => x.id === id);
    if (b.once && upg(id)) return;
    if (have('bounty') < b.price) { notify('warn', '合約賞金不足'); return; }
    add('bounty', -b.price);
    if (b.item) add(b.id, 1); else S.upgrades[id] = 1;
    emit('refresh'); save();
  }

  // ── 指揮 ──
  function bury(id, n) {
    const it = I[id]; n = Math.min(n, have(id)); if (!it.prayer || n <= 0) return;
    add(id, -n); S.prayer += it.prayer * n; addXP('command', it.cmdXp * n);
    emit('refresh'); save();
  }
  function toggleTactic(id) {
    const tc = TACTICS.find(x => x.id === id);
    const i = S.tactics.indexOf(id);
    if (i >= 0) S.tactics.splice(i, 1);
    else { if (skillLv('command') < tc.lv) { notify('warn', '指揮等級不足'); return; } if (S.prayer <= 0) { notify('warn', '沒有指揮點數，請先收容識別物'); return; } if (S.tactics.length >= 2) { notify('warn', '最多同時啟用 2 個戰術（比照梅沃爾），請先關閉一個'); return; } S.tactics.push(id); }
    invalidate(); emit('refresh'); save();
  }

  // ── 倉庫使用 ──
  function useItem(id) {
    const it = I[id]; if (!it || have(id) < 1) return;
    if (it.use === 'mtok') { claimTokens(it.mtok, 1); return; }
    if (it.use === 'orundum180') { add(id, -1); addOrundum(180); notify('lv', '合成玉 +180', I['4002'].icon); }
    else if (it.use === 'openNest') {
      add(id, -1); const lv = skillLv('farming');
      const pool = FARM.filter(f => f.lv <= lv + 10);
      const f = pool[Math.floor(Math.random() * pool.length)], n = rnd(1, 4); add(f.seed, n);
      notify('drop', I[f.seed].name + ' ×' + n, I[f.seed].icon);
    } else if (it.use === 'openChest') {
      add(id, -1); const pool = [...Object.values(R.LINES).map(l => l[1]), ...Object.values(R.LINES).map(l => l[2]), '30073', '30083', '30093', '30103'];
      const m = pool[Math.floor(Math.random() * pool.length)], n = rnd(1, 3); add(m, n);
      notify('drop', I[m].name + ' ×' + n, I[m].icon);
    } else if (it.use === 'godChest') {
      const [x, , a, b] = pickW(it.loot); if (!canAdd(x)) { notify('warn', '倉庫已滿'); return; }
      add(id, -1); const q = rnd(a, b); add(x, q); notify(I[x].gear ? 'op' : 'drop', I[x].name + ' ×' + q, I[x].icon);
    } else if (it.use === 'purse') {
      add(id, -1); const g = rnd(it.goldR[0], it.goldR[1]); add('GOLD', g); notify('drop', '龍門幣 +' + g.toLocaleString(), 'assets/item/GOLD.png');
    } else if (it.use === 'unlockFish') unlockFish(id);
    else if (it.potion) usePotion(id);
    else if (it.prayer) bury(id, 1);
    emit('refresh'); save();
  }

  // ── 物品升級（梅沃爾 Item Upgrades）──
  function upgradesFrom(id) { return R.UPGRADES.filter(u => u.from[0][0] === id); }
  function upgradeItem(to, n) {
    const u = R.UPGRADES.find(x => x.id === to); if (!u) return;
    let k = 0;
    for (; k < Math.max(1, n || 1); k++) { if (S.gold < u.gold || !u.from.every(([x, q]) => have(x) >= q) || !canAdd(to)) break; S.gold -= u.gold; u.from.forEach(([x, q]) => add(x, -q)); add(to, 1); }
    if (!k) { notify('warn', '升級材料或龍門幣不足'); return; }
    notify('lv', '物品升級：' + I[to].name + (k > 1 ? ' ×' + k : ''), I[to].icon); emit('refresh'); save();
  }
  // ── 戰鬥被動欄（梅沃爾 Combat Passive Slot：通關王庭之霧後解鎖）──
  function passiveOk(id) { const it = I[id], g = it && it.gear; return !!g && !!g.mods && Object.keys(g.mods).length > 0 && !['weapon', 'cape', 'quiver', 'consumable', 'gloves'].includes(g.slot); }
  function setPassive(id) {
    if (!(S.dungeons.dgE > 0)) { notify('warn', '需先通關「王庭之霧」'); return; }
    if (shLocked()) return;
    if (id && (!passiveOk(id) || have(id) < 1)) { notify('warn', '這件模組沒有可放入被動欄的被動效果'); return; }
    if (id && Object.values(S.equip).includes(id)) { notify('warn', '不能與已裝備的模組重複'); return; }
    const old = S.passive; if (old && !add(old, 1)) { notify('warn', '倉庫已滿'); return; }
    if (id) add(id, -1); S.passive = id || null; invalidate(); emit('refresh'); save();
  }
  // ── 主迴圈 ──
  function step(dt) {
    if (!S.action) { regen(dt); return; }
    if (S.action.raid) advanceRaid(dt); else if (S.action.combat) advanceCombat(dt); else advanceSkill(dt);
  }
  function advance(dt) { while (dt > 0) { const s = Math.min(dt, 1000); clock += s; baseTick(s); step(s); dt -= s; } }
  function tick() {
    const now = Date.now();
    const dt = now - S.last;
    S.last = now;
    if (dt > 60000) { runOffline(dt); return; }
    if (dt > 0) advance(dt);
    townCatchUp();
  }
  function offlineCap() { return 24 * 3600 * 1000; } // 梅沃爾固定 24 小時
  function runOffline(dt) {
    const capped = Math.min(dt, offlineCap());
    const before = S.action ? JSON.parse(JSON.stringify(S.action)) : null;
    batch = { gold: 0, orundum: 0, items: {}, xp: {}, notes: [], died: null, loot: false };
    clock = Date.now() - capped;
    invalidate(); recalc();
    const t0 = performance.now();
    advance(capped);
    townCatchUp();
    clock = Date.now();
    const res = batch; batch = null;
    res.ms = dt; res.capped = capped < dt; res.calc = Math.round(performance.now() - t0); res.action = before;
    emit('offline', res); emit('action'); save();
  }

  // ── 商店 ──
  function shopCost(u) { const n = upg(u.id); return n < u.costs.length ? u.costs[n] : null; }
  function shopReqOk(u) { if (u.reqDg && (S.dungeons[u.reqDg] || 0) < (u.reqDgN || 1)) return false; if (!u.req) return true; return skillLv(u.req[0]) >= u.req[1][upg(u.id)]; }
  function shopMats(u) { return u.mats ? u.mats[upg(u.id)] || null : null; }
  function buyUpgrade(id) {
    const u = SHOP.find(x => x.id === id), c = shopCost(u);
    if (c == null) return;
    if (!shopReqOk(u)) { notify('warn', u.reqDg && (S.dungeons[u.reqDg] || 0) < (u.reqDgN || 1) ? '需先通關「' + dgById(u.reqDg).name + '」' + (u.reqDgN > 1 ? u.reqDgN + ' 次' : '') : '技能等級不足'); return; }
    if (S.gold < c) { notify('warn', '龍門幣不足'); return; }
    const mt = shopMats(u); if (mt && !mt.every(([m, n]) => have(m) >= n)) { notify('warn', '材料不足'); return; }
    if (mt) mt.forEach(([m, n]) => add(m, -n));
    S.gold -= c; S.upgrades[id] = upg(id) + 1;
    notify('lv', '購買：' + u.name + ' ' + S.upgrades[id] + ' 級', u.icon);
    invalidate(); save(); emit('refresh');
  }
  function buyItem(id, n) {
    const b = R.BUY.find(x => x.id === id), cost = b.price * n;
    if (S.gold < cost) { notify('warn', '龍門幣不足'); return; }
    if (!canAdd(id)) { notify('warn', '倉庫已滿'); return; }
    S.gold -= cost; add(id, n); save(); emit('refresh');
  }
  const SALV_OUT = new Set((A.salvage || []).map(a => a.out[0]));
  function sellPrice(id) { return Math.floor((I[id].sell || 0) * (SALV_OUT.has(id) ? 1 + pcp('salvage', 'sellGold') / 100 : 1)); }
  function sell(id, n) {
    if (S.bankLock[id]) { notify('warn', I[id].name + ' 已鎖定，無法出售'); return; }
    n = Math.min(n, have(id));
    if (n <= 0) return;
    add(id, -n); add('GOLD', sellPrice(id) * n); stat('sold', n); stat('soldGold', sellPrice(id) * n);
    emit('refresh'); save();
  }

  function sellMany(ids) {
    let g = 0, k = 0;
    for (const id of ids) { const n = have(id); if (S.bankLock[id] || !n || !I[id] || !I[id].sell || id === 'GOLD') continue; add(id, -n); add('GOLD', sellPrice(id) * n); g += sellPrice(id) * n; k++; stat('sold', n); }
    stat('soldGold', g);
    if (k) notify('lv', '出售 ' + k + ' 種物品，獲得 ' + g.toLocaleString() + ' 龍門幣', 'assets/item/GOLD.png');
    emit('refresh'); save(); return g;
  }
  function toggleLock(id) { if (S.bankLock[id]) delete S.bankLock[id]; else S.bankLock[id] = 1; emit('refresh'); save(); }
  function setBankTab(id, t) { if (t > 0) S.bankTab[id] = t; else delete S.bankTab[id]; emit('refresh'); save(); }

  // ── 存檔 ──
  function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }
  function migrate(o) {
    const base = newState();
    const needPetMap = o.petMap12 === undefined, needAmmo = o.ammoGift === undefined;
    for (const k in base) if (o[k] === undefined) o[k] = base[k];
    for (const k in SK) if (!o.skills[k]) o.skills[k] = { xp: 0 };
    for (const k in PLOTS) { if (!o.farm.plots[k]) { o.farm.plots[k] = Array(PLOTS[k].n).fill(null); o.farm.open[k] = PLOTS[k].free; } }
    for (const k in base.stats) if (o.stats[k] === undefined) o.stats[k] = 0;
    // v12：夥伴改為依官方基建技能對應，舊夥伴轉移到同一技能的新夥伴
    const PET_MAP = { char_285_medic2: 'char_4232_hbound', char_286_cast3: 'char_311_mudrok', char_501_durin: 'char_4143_sensi', char_4136_phonor: 'char_284_spot', char_4106_bryota: 'char_4119_wanqin', char_4045_heidi: 'char_349_chiave', char_4015_spuria: 'char_4164_tecno', char_4123_ela: 'char_181_flower', char_4119_wanqin: 'char_130_doberm', char_4010_etlchi: 'char_109_fmout', char_291_aglina: 'char_4106_bryota' };
    // v23：狙擊攻擊改為需要彈藥，舊存檔贈送 1,500 發制式蝕刻彈（已裝備狙擊武器者直接放入彈藥欄）
    if (needAmmo) { o.ammoGift = 1; const w = o.equip && o.equip.weapon; if (w && I[w] && I[w].gear.style === 'ranged' && !o.equip.quiver) { o.equip.quiver = 'am1'; o.qn[o.eqSet || 0] = 1500; } else o.bank.am1 = (o.bank.am1 || 0) + 1500; }
    // v38：梅沃爾同時最多 2 個祈禱；合劑改為一種一個配方，舊的分階精通合併；塔羅特殊星改為 3 顆
    if (o.tactics && o.tactics.length > 2) o.tactics = o.tactics.slice(0, 2);
    if (!o.potMerge38) { o.potMerge38 = 1; R.POTIONS.forEach(([t]) => { let mx = 0; [1, 2, 3].forEach(k => { const key = 'pharmacy:pot_' + t + k; if (o.mastery[key]) { mx = Math.max(mx, o.mastery[key]); delete o.mastery[key]; } }); if (mx) o.mastery['pharmacy:pot_' + t] = Math.max(o.mastery['pharmacy:pot_' + t] || 0, mx); }); }
    for (const id in (o.tarot || {})) { const t = o.tarot[id]; if (t && t.u) while (t.u.length < 3) t.u.push(0); }
    // v39：原創的「宿舍廚具」改為梅沃爾三種炊事站，退還已花費的龍門幣；城鎮改為地形與健康制；法術改為梅沃爾 20 種
    if (o.upgrades && o.upgrades.kitchen) { o.gold += [5000, 40000, 200000].slice(0, o.upgrades.kitchen).reduce((s, v) => s + v, 0); delete o.upgrades.kitchen; }
    if (!o.town.bio) { const tot = Object.values(o.town.b || {}).reduce((s, n) => s + n, 0); o.town.bio = { grass: { land: Math.max(10, tot), b: Object.assign({}, o.town.b) } }; }
    if (o.town.health == null) o.town.health = 100;
    if (o.town.deity === undefined) o.town.deity = null;
    if (!o.cook || !o.cook.sel) o.cook = { sel: {}, p: {} };
    if (o.train && o.train.elite === undefined) o.train.elite = null;
    // v40：召喚印記。舊存檔已簽訂過的召喚協議直接給 16 個印記（Lv 3），其餘照規則重新發現
    if (!o.summon.marks) { o.summon.marks = {}; Object.keys(FAM).forEach(id => { if ((o.found && o.found[id]) || (o.mastery && o.mastery['summon:' + id] > 0)) o.summon.marks[id] = 16; }); }
    if (!o.rocks) o.rocks = {};
    if (!o.foods) { o.foods = [o.food || null, null, null]; o.foodSlot = 0; }
    if (o.upgrades && o.upgrades.autoLoot) { delete o.upgrades.autoLoot; o.bank.jw_loot = (o.bank.jw_loot || 0) + 1; o.found.jw_loot = true; } // 自動拾取改為拾荒項鍊
    if (o.slayer && o.slayer.task && o.slayer.task.tier > 4) o.slayer.task.tier = 4;
    if (o.slayer && o.slayer.tier > 4) o.slayer.tier = 4;
    if (!o.spell39) { o.spell39 = 1; const al = levelOf((o.skills.arts || { xp: 0 }).xp); const best = SPELLS.filter(s => s.lv <= al).pop(); o.spell = best ? best.id : 'sp1'; }
    if (needPetMap) { const old = o.pets; o.pets = {}; for (const k in old) o.pets[PET_MAP[k] || k] = old[k]; o.petMap12 = 1; }
    // v12：離線上限改為固定 24 小時，退還「離線作業延長」費用
    if (o.upgrades && o.upgrades.offline) { delete o.upgrades.offline; o.gold = (o.gold || 0) + 100000; }
    return o;
  }
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
    if (!raw) { S = newState(); invalidate(); S.hp = recalc().maxHp; return false; }
    try { S = migrate(JSON.parse(raw)); } catch (e) { console.error(e); S = newState(); }
    invalidate(); recalc(); clock = Date.now();
    return true;
  }
  function exportSave() { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
  function importSave(str) {
    const o = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
    if (!o || !o.skills || !o.bank) throw new Error('格式錯誤');
    S = migrate(o); S.last = Date.now(); invalidate(); recalc(); save(); emit('reload');
  }
  function reset() { S = newState(); invalidate(); S.hp = recalc().maxHp; save(); emit('reload'); }

  function monsterLog() { return Object.keys(E).filter(id => !E[id].sh && !E[id].orig); }
  function completion() {
    const ids = Object.keys(I), en = Object.keys(E).filter(id => !E[id].sh && !E[id].orig);
    const items = ids.filter(id => S.found[id]).length / ids.length;
    const sk = Object.keys(SK).reduce((s, k) => s + skillLv(k), 0) / (Object.keys(SK).length * MAX_LV);
    let mt = 0, mn = 0; for (const s of [...Object.keys(A), 'farming']) for (const a of mItems(s)) { mt += masteryLv(s, a.id); mn += MAX_LV; }
    const mastery = mt / mn;
    const mons = en.filter(id => S.kills[id]).length / en.length;
    const pets = PETS.filter(p => S.pets[p.id]).length / PETS.length;
    const ops = Object.keys(S.ops).length / Object.keys(OPS).length;
    return { items, sk, mastery, mons, pets, ops, total: (items + sk + mastery + mons + pets + ops) / 6 };
  }

  window.G = {
    get S() { return S; }, get P() { return getP(); }, get clock() { return clock; },
    XP_TABLE, MAX_LV, levelOf, skillLv, masteryLv, masteryXP, have, upg, mods, mod, bankMax, bankUsed,
    poolMax, poolPct, poolCP, poolCPText, spendPool, fishRoll, fishAreaOpen,
    on: f => listeners.push(f), emit, notify,
    findAct, actInterval, doubleChance, presChance, burnChance, stealChance, uniqueChance, stealDoubleChance, areaUniqueChance, buyCape, buyGlove, setCurse, setAura, curseFx, startAlt, setAltSel, altReady, startRaid, endRaid, raidChoose, raidPause, buyRaid, raidP, raidCoins, stealGold, stealthOf, canDo, startSkill, stopAction, xpMult,
    lightBonfire, bonfireOn, courseList, buildObstacle, destroyObstacle, tarotState, tarotCost, tarotUpgrade, tarotNeed, tarotMax, potTier, potOut, upgradePot, weaponAmmo, ammoFits, runePlan, foodHeal,
    plotUnlockCost, unlockPlot, plant, plotReady, harvest, harvestAll, makeCompost,
    startCombat, startDungeon, dungeonUnlocked, buildPillar, obCostMul, startStronghold, shLock, setEnh, dgById, canFight, eat, playerHitChance, enemyHitChance, enemyMaxHit, playerMaxHit, recalc, triangle, combatType, combatLevel,
    autoEatThreshold, lootAll, newTask, extendTask, buyBounty, bury, toggleTactic, tacticCost, hasRunes, spell, equip, unequip, eqSum, useItem, usePotion, potVal,
    opStats, lvCost, levelUp, eliteCost, canElite, elite, squadSlots, setSquad, expAvail, gacha,
    shopCost, shopReqOk, buyUpgrade, buyItem, sell, canAdd,
    claimTokens, mItems, moodOf, baseSkillsOf, baseRoomOf, baseEffect, baseBonus, baseAssign, baseUnassign, baseRotate, dormRate, MOOD_MAX, eqSetCount, switchSet, sellMany, toggleLock, setBankTab,
    tick, save, load, exportSave, importSave, reset, completion, offlineCap,
    equipFam, unequipFam, activeSynergies, famMaxHit,
    townStats, townCost, townCanPay, townBuild, townDonate, townTrade, taskDone, claimTask, setTax, townCap, TOWN_TICK,
    season, seasonLeft, worship, deityFx, setDeity, townHeal, healCost, landUsed, landOwned, landCost, townBuyLand,
    marks, markLv, famTier, synOk, taskProg, tBase, casual, casualReward, casualSkipCost, claimCasual, skipCasual, buyPet, bookEq, rock, rockMax, rockResp, MARK_CUM, buildElitePillar, setCookSel, perfectChance, stationDbl, fireXpMul, setAncient, ancientOk, ancientOn, upgradesFrom, upgradeItem, passiveOk, setPassive, shopMats, epas, pst,
    setStyle(s) { S.styles[combatType()] = s; invalidate(); emit('refresh'); save(); },
    setSpell(id) { const sp = SPELLS.find(x => x.id === id); if (skillLv('arts') < sp.lv) { notify('warn', '源石技藝等級不足'); return; } S.spell = id; S.ancient = null; invalidate(); emit('refresh'); save(); },
    setFood, selectFoodSlot, unequipFood, foodRecipe, LOOT_CAP, areaOf, resumeCombat, loreOpen, claimLore, invalidate, monsterLog, pcp, mfx, growTime, sellPrice, mxpAll, eventOpen, startEvent, chooseEvMod, quitEvent, trainCostPct, eDr, em,
  };
})();
