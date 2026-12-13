// 羅德島放置錄：遊戲資料
// 玩法架構參照放置類 RPG（技能 1～99、精通、精通池、倉庫、作戰三角、指揮、懸賞、地城、苗圃、演習、占卜、寵物），主題全面換成明日方舟。
// 圖示皆為明日方舟官方遊戲素材（鏡像自 yuanyan3060/ArknightsGameResource）。
(function () {
  const I = {};
  const P = (p) => 'assets/' + p + '.png';
  function item(id, name, icon, r, sell, cat, extra) {
    I[id] = Object.assign({ id, name, icon: icon.includes('/') ? P(icon) : P('item/' + icon), r, sell, cat }, extra || {});
    return I[id];
  }
  const CATS = { mat: '基礎材料', chip: '芯片', raw: '漁獲', food: '料理', fuel: '燃料', rune: '術式結晶', gear: '模組', potion: '合劑', summon: '召喚協議', seed: '種苗', crop: '作物', herb: '藥草', bone: '識別物', exp: '作戰記錄', loot: '情報收藏', misc: '其他' };

  // ═════ 材料 ═════
  const LINES = { G: ['30011', '30012', '30013', '30014'], BOSS: ['30061', '30062', '30063', '30064'], RUSH: ['30031', '30032', '30033', '30034'], STRG: ['30021', '30022', '30023', '30024'], IRON: ['30041', '30042', '30043', '30044'], KETONE: ['30051', '30052', '30053', '30054'] };
  const LNAME = { G: ['源岩', '固源岩', '固源岩組', '提純源岩'], BOSS: ['破損裝置', '裝置', '全新裝置', '改量裝置'], RUSH: ['酯原料', '聚酸酯', '聚酸酯組', '聚酸酯塊'], STRG: ['代糖', '糖', '糖組', '糖聚塊'], IRON: ['異鐵碎片', '異鐵', '異鐵組', '異鐵塊'], KETONE: ['雙酮', '酮凝集', '酮凝集組', '酮陣列'] };
  const tierSell = [0, 2, 10, 45, 220, 1100];
  for (const c in LINES) LINES[c].forEach((id, i) => item(id, LNAME[c][i], 'MTL_SL_' + c + (i + 1), i + 1, tierSell[i + 1], 'mat'));
  item('30073', '扭轉醇', 'MTL_SL_ALCOHOL1', 3, 55, 'mat'); item('30074', '白馬醇', 'MTL_SL_ALCOHOL2', 4, 240, 'mat');
  item('30083', '輕錳礦', 'MTL_SL_MANGANESE1', 3, 55, 'mat'); item('30084', '三水錳礦', 'MTL_SL_MANGANESE2', 4, 240, 'mat');
  item('30093', '研磨石', 'MTL_SL_PG1', 3, 60, 'mat'); item('30094', '五水研磨石', 'MTL_SL_PG2', 4, 250, 'mat');
  item('30103', 'RMA70-12', 'MTL_SL_RMA7012', 3, 60, 'mat'); item('30104', 'RMA70-24', 'MTL_SL_RMA7024', 4, 250, 'mat');
  item('30115', '聚合劑', 'MTL_SL_PP', 5, 1200, 'mat'); item('30125', '雙極納米片', 'MTL_SL_BN', 5, 1200, 'mat'); item('30135', 'D32鋼', 'MTL_SL_DS', 5, 1300, 'mat');
  item('3141', '源石碎片', 'MTL_DIAMOND_SHD', 2, 3, 'mat', { desc: '源石精煉的原料，可提煉成各種術式結晶。' });
  item('4002', '至純源石', 'DIAMOND', 6, 0, 'misc', { desc: '可在倉庫中使用，兌換 180 合成玉。', use: 'orundum180' });

  const CLS = {
    PIONEER: { name: '先鋒', code: 'PIO', n: 1, key: 'pioneer' }, WARRIOR: { name: '近衛', code: 'GRD', n: 2, key: 'guard' },
    TANK: { name: '重裝', code: 'TNK', n: 3, key: 'tank' }, SNIPER: { name: '狙擊', code: 'SNP', n: 4, key: 'sniper' },
    CASTER: { name: '術師', code: 'CST', n: 5, key: 'caster' }, MEDIC: { name: '醫療', code: 'MED', n: 6, key: 'medic' },
    SUPPORT: { name: '輔助', code: 'SUP', n: 7, key: 'supporter' }, SPECIAL: { name: '特種', code: 'SPC', n: 8, key: 'special' },
  };
  for (const k in CLS) {
    const c = CLS[k];
    item('32' + c.n + '1', c.name + '芯片', 'MTL_ASC_' + c.code + '1', 3, 300, 'chip');
    item('32' + c.n + '2', c.name + '芯片組', 'MTL_ASC_' + c.code + '2', 4, 900, 'chip');
    item('32' + c.n + '3', c.name + '雙芯片', 'MTL_ASC_' + c.code + '3', 5, 3000, 'chip');
  }
  item('32001', '芯片助劑', 'MTL_ASC_DI', 4, 1000, 'chip');
  item('3003', '赤金', 'MTL_GOLD3', 4, 40, 'misc', { desc: '可在貿易站換成龍門幣。' });
  item('2001', '基礎作戰記錄', 'sprite_exp_card_t1', 2, 20, 'exp', { exp: 200 });
  item('2002', '初級作戰記錄', 'sprite_exp_card_t2', 3, 45, 'exp', { exp: 400 });
  item('2003', '中級作戰記錄', 'sprite_exp_card_t3', 4, 110, 'exp', { exp: 1000 });
  item('2004', '高級作戰記錄', 'sprite_exp_card_t4', 5, 230, 'exp', { exp: 2000 });
  item('7001', '招聘許可', 'TKT_RECRUIT', 4, 0, 'misc');
  item('7003', '尋訪憑證', 'TKT_GACHA', 5, 0, 'misc', { desc: '可進行一次標準尋訪。' });
  item('bounty', '合約賞金', 'act5d1_point_conbounty', 4, 0, 'misc', { desc: '完成懸賞任務獲得，可在懸賞商店兌換。' });
  item('stardust', '流光之沙', 'act35side_token_dust', 3, 15, 'misc', { desc: '塔羅占卜的產物，用來強化牌陣。' });
  item('golddust', '事相結晶', 'RETRO_COIN', 5, 200, 'misc', { desc: '稀有的占卜產物，可解鎖牌陣的特殊效果。' });
  item('ash', '爐渣', 'act17mini_token_ash', 1, 1, 'misc', { desc: '發電站燃燒後的殘渣，可在苗圃組裝成營養液噴灑器。' });
  item('compost', '營養液噴灑器', 'avatar/trap_548_xb2spk', 2, 10, 'misc', { desc: '種植時使用：不會枯萎，收成 +50%。' });
  item('nest', '進貨通行證', 'act21side_token_permesso', 3, 20, 'misc', { desc: '可在倉庫中打開，獲得隨機種苗。', use: 'openNest' });
  item('chest', '寶箱寄居磐蟹的殼', 'enemy/enemy_7068_xbchst', 4, 100, 'misc', { desc: '可在倉庫中打開，獲得隨機材料。', use: 'openChest' });

  // ═════ 燃料（發電站）═════
  item('fuel1', '劣質燃料', 'act28side_token_box', 1, 2, 'fuel');
  item('3112', '碳', 'MTL_BASE_SL1', 2, 6, 'fuel');
  item('3113', '碳素', 'MTL_BASE_SL2', 3, 25, 'fuel');
  item('3114', '碳素組', 'MTL_BASE_SL3', 4, 90, 'fuel');
  item('fuel5', '損壞的源石燈', 'act41side_token_light', 4, 160, 'fuel');

  // ═════ 術式結晶（源石精煉）═════
  const RUNES = [['rn1', '晶化源石', 'act38d1_token_coin', 1], ['rn2', '汐斯塔的黑曜石', 'token_Obsidian', 2], ['rn3', '晶體元件', 'MTL_SL_OC3', 3], ['rn4', '晶體電路', 'MTL_SL_OC4', 4], ['rn5', '晶體電子單元', 'MTL_SL_OEU', 5], ['rn6', '燒結核凝晶', 'MTL_SL_SHJ', 5]];
  RUNES.forEach(([id, n, ic, r], i) => item(id, n, ic, r, [2, 4, 8, 15, 30, 60][i], 'rune', { desc: '施放源石技藝所需的術式結晶。' }));
  // 複合結晶（梅沃爾 Combination Runes）：一個可同時抵一個兩種結晶
  const COMBOS = [['rc1', '類凝結核', 'MTL_SL_JH', 'rn1', 'rn2', 10], ['rc2', '手性屈光體', 'MTL_SL_QGT', 'rn1', 'rn3', 20], ['rc3', '轉質鹽組', 'MTL_SL_ZY', 'rn2', 'rn3', 30],
    ['rc4', '轉質鹽聚塊', 'MTL_SL_ZYK', 'rn1', 'rn4', 40], ['rc5', '重相位對映體', 'MTL_SL_DYT', 'rn2', 'rn4', 50], ['rc6', '聚能動力單元', 'MTL_SL_DJ4', 'rn3', 'rn4', 60]];
  COMBOS.forEach(([id, n, ic, a, b], i) => item(id, n, ic, Math.min(5, 2 + Math.floor(i / 2)), [8, 9, 10, 11, 12, 13][i], 'rune', { combo: [a, b], desc: '複合結晶：施法時一個可同時抵 1 個' + I[a].name + '與 1 個' + I[b].name + '（比照梅沃爾複合符文）。' }));

  // ═════ 釣魚（水棲生物；等級／捕獲間隔／經驗照搬原作對應魚種）═════
  // [id, 名稱, 官方敵人圖, 等級, 最短秒, 最長秒, 經驗, 售價, 釣場, 對應原作魚種, 說明]
  const FISH = [
    ['raw1', '岩殼蟹', 'enemy_7006_xbcrab', 1, 4, 8, 5, 2, 'f1', 'Shrimp', '外形酷似岩石的蟹類。生息演算中可做成蟹肉料理。'],
    ['raw2', '噪鱗', 'enemy_7066_xbpffr', 5, 4, 8, 10, 4, 'f2', 'Sardine', '會吐泡泡的鱗獸，水面的氣泡有毒。'],
    ['raw3', '沼澤鉗獸', 'enemy_1287_ducrb', 8, 3, 8, 12, 5, 'f3', 'Blowfish', '維多利亞南部沼澤大量出沒的鉗獸。'],
    ['raw4', '鉗獸', 'enemy_1100_scorpn', 20, 4, 10, 20, 9, 'f4', 'Trout', '卡西米爾長河大湖中常見的鉗獸。'],
    ['raw5', '狂暴沼澤鉗獸', 'enemy_1287_ducrb_2', 30, 3, 10, 25, 16, 'f3', 'Poison Fish', '比一般鉗獸更具攻擊性的沼澤鉗獸。'],
    ['raw6', '殘暴鉗獸', 'enemy_1100_scorpn_2', 35, 4, 10, 40, 20, 'f4', 'Salmon', '更具攻擊性的雄性鉗獸。'],
    ['raw7', '結晶岩殼蟹', 'enemy_7006_xbcrab_2', 40, 4, 11, 50, 30, 'f1', 'Lobster', '外殼結了一層透明結晶的岩殼蟹。'],
    ['raw8', '吉兆飛鱗', 'enemy_10045_parrot', 50, 5, 12, 80, 36, 'f5', 'Swordfish', '繁殖期會躍出鹽層滑翔的雌性飛鱗。'],
    ['raw9', '暗潮鉗獸', 'enemy_1178_dscorp', 50, 5, 12, 100, 40, 'f4', 'Anglerfish', '逃進城市排水系統、適應黑暗的鉗獸。'],
    ['raw10', '「鉗鉗生風」', 'enemy_7015_xbcrab2', 60, 5, 12, 120, 55, 'f1', 'Crab', '背上能馱起兩隻岩殼蟹的巨大岩殼蟹。'],
    ['raw11', '狂噪鱗', 'enemy_7072_xbfrog', 65, 6, 15, 130, 70, 'f2', 'Carp', '在水中很少有人敢挑戰的強悍鱗獸。'],
    ['raw12', '撼地鹽鱗', 'enemy_10046_pshark', 70, 7, 15, 150, 90, 'f6', 'Shark', '在鹽漠中游動的大型鹽鱗，平常性情溫順。'],
    ['raw13', '暗潮鉗獸·α', 'enemy_1178_dscorp_2', 75, 8, 15, 300, 80, 'f4', 'Cave Fish', '更適應黑暗、也更殘暴的暗潮鉗獸。'],
    ['raw14', '噩兆飛鱗', 'enemy_10045_parrot_2', 85, 9, 25, 495, 160, 'f5', 'Manta Ray', '繁殖期會躍出鹽層滑翔的雄性飛鱗。'],
    ['raw15', '裂地鹽鱗', 'enemy_10046_pshark_2', 95, 10, 25, 575, 190, 'f6', 'Whale', '一擊足以使古老鹽層崩解的大型鹽鱗。'],
    // 原作「蠻族漁場」：同時獲得強度經驗，無法烹調
    ['lf1', '引浪獸', 'enemy_4049_muston', 20, 3, 10, 20, 10, 'f7', 'Leaping Trout', '漂浮在水上賽道的悠閒生物。', { str: 10 }],
    ['lf2', '「水上明珠」引浪獸', 'enemy_4049_muston_2', 35, 3, 12, 40, 20, 'f7', 'Leaping Salmon', '受到驚擾後會用身體攪亂水流。', { str: 15 }],
    ['lf3', '「超級鉗」鹽水健身客', 'enemy_4048_mubarn_2', 70, 4, 12, 100, 50, 'f7', 'Leaping Broad Fish', '深感自己肢體力量不足的岩殼蟹。', { str: 25 }],
    // 原作「秘密區域」：恐魚無法食用
    ['sf1', '掠海漂移體', 'enemy_2025_syufo', 15, 3, 10, 25, 40, 'f8', 'Seahorse', '已初步適應天空環境的恐魚。無法食用，可交給研究部門換取龍門幣。'],
    ['sf2', '骨海漂流體', 'enemy_2021_syfish', 45, 7, 15, 100, 175, 'f8', 'Skeleton Fish', '從大群骨骸中誕生的恐魚。無法食用，可收容以取得指揮點數。', { bone: true }],
  ];
  FISH.forEach(([id, n, ic, lv, , , , sell, , , d, ex]) => item(id, n, 'enemy/' + ic, Math.min(6, 1 + Math.floor(lv / 20)), sell, ex && ex.bone ? 'bone' : 'raw',
    Object.assign({ desc: d + (/^raw/.test(id) ? '可在宿舍炊事烹調。' : '') }, ex && ex.bone ? { prayer: 6, cmdXp: 25 } : {})));
  // 雜物（原作 Junk：只給 1 經驗）
  const FISH_JUNK = ['junk1', 'junk2', 'junk3', 'junk4', 'junk5'];
  item('junk1', '軟木瓶塞', 'act20mini_token_cork', 1, 1, 'misc', { desc: '釣魚時釣到的雜物：漂在水面的紅酒瓶塞。' });
  item('junk2', '天空氧氣瓶', 'act47side_token_bottle', 1, 1, 'misc', { desc: '釣魚時釣到的雜物：被丟進水裡的飲料瓶。' });
  item('junk3', '卷宗管理員的鑰匙', 'act13side_token_key', 1, 1, 'misc', { desc: '釣魚時釣到的雜物：不知道是哪扇門的鑰匙。' });
  item('junk4', '寵物營養罐頭', 'act13mini_token_can', 1, 1, 'misc', { desc: '釣魚時釣到的雜物：泡過水的罐頭。' });
  item('junk5', '「小心地滑」', 'act1break_milestone_point', 1, 1, 'misc', { desc: '釣魚時釣到的雜物：普通的標識牌。' });
  item('garum', '鹽鱗咸鱗汁', 'act39side_token_garum', 5, 2500, 'loot', { desc: '鹽漠海盜的日常飲品，也是他們認可的硬通貨。釣魚的特殊收穫（對應原作「海盜遺失的戒指」），也是咸鱗汁推薦者的專屬掉落。' });
  item('fpass', '參賽認證', 'act1multi_token_cap', 4, 1500, 'misc', { desc: '在倉庫中使用：取得水上賽道的參賽資格（解鎖釣場）。釣魚的特殊收穫。', use: 'unlockFish', area: 'f7' });
  item('fpost', '奇景明信片', 'act15d5_token_postcard', 4, 50, 'misc', { desc: '在倉庫中使用：照著明信片上的取景地找到秘密釣場。釣魚的特殊收穫。', use: 'unlockFish', area: 'f8' });

  // ═════ 料理 ═════
  const FOODS = [
    ['food1', '熱騰騰大包', 'ap_supply_lt_100_2024_6', 50], ['food2', '熔爐炒飯', 'ap_supply_lt_100_2025_1', 80],
    ['food3', '速凍宮保羽獸丁', 'ap_supply_lt_100_2022_2', 120], ['food4', '香辣火爐', 'ap_supply_lt_100_2023_3', 160],
    ['food5', '海底撈麵', 'ap_supply_lt_120_2025_7', 200], ['food6', '冷鏈雪鱗', 'ap_supply_lt_100_2026_3', 250],
    ['food7', '喀蘭炭烤肉排佐松露醬', 'ap_supply_lt_100_2022_3', 300], ['food8', '皇家蓮花餅', 'ap_supply_lt_100_2025_2', 370],
    ['food9', '量大管飽甜品拼盤', 'ap_supply_lt_120_2025_2', 460],
    ['food10', '木瓜葉餡餅', 'ap_supply_lt_100_2023_5', 100], ['food11', '黑白糯芋糕', 'ap_supply_lt_100_2026_4', 140],
    ['food12', '金糖年糕', 'ap_supply_lt_100_2023_4', 225], ['food13', '脆殼糖油果', 'ap_supply_lt_100_2024_4', 335],
    ['food14', '香脆桃酥餅', 'ap_supply_lt_100_2023_2', 415], ['food15', '1101生日糕點', 'ap_supply_lt_120_2025_1', 540],
    ['foodc1', '青菜蘿蔔罐頭', 'ap_supply_lt_100_2022_1', 70], ['foodc2', '午後田園茶點', 'ap_supply_lt_100_2024_3', 150],
    ['foodc3', '摘自畫卷的柿子', 'ap_supply_lt_100_2023_1', 230], ['foodc4', '雷姆必拓西瓜蛋糕', 'ap_supply_lt_100_2022_5', 340],
    ['foodc5', '阿米婭的生日蛋糕', 'ap_supply_lt_120_2024_6', 620]];
  FOODS.forEach(([id, n, ic, h]) => item(id, n, ic, Math.min(6, 1 + Math.floor(h / 110)), Math.round(h / 3), 'food', { heal: h }));
  item('burnt', '可食用立方體', 'ap_supply_lt_100_2022_4', 1, 0, 'food', { heal: 5, desc: '燒焦的料理……據說還能吃。' });

  // ═════ 苗圃 ═════
  const CROPS = [
    // [作物id, 名稱, 圖, 類別, 等級, 生長分鐘, 經驗, 種苗售價]
    ['crop1', '稻穀', 'avatar/trap_544_xb2fmr', 'allot', 1, 5, 8],
    ['crop2', '亞麻', 'avatar/trap_545_xb2fmf', 'allot', 15, 10, 16],
    ['crop3', '閃亮果實', 'avatar/trap_173_slfrut', 'allot', 30, 15, 28],
    ['crop4', '奇異黑光果實', 'avatar/trap_174_smfrut', 'allot', 50, 20, 45],
    ['crop5', '好看的蘑菇', 'act12d6_token_mushroom', 'allot', 70, 25, 70],
    ['herb1', '三生花', 'enemy/enemy_10206_muveg', 'herb', 5, 10, 12],
    ['herb2', '破石草', 'enemy/enemy_10204_mudia', 'herb', 20, 15, 22],
    ['herb3', '異種菌', 'enemy/enemy_10203_mumag', 'herb', 35, 20, 36],
    ['herb4', '大嘴捕食草', 'avatar/trap_1615_akftrt', 'herb', 50, 25, 55],
    ['herb5', '暴走食蟲花', 'enemy/enemy_10003_trwlpl', 'herb', 65, 30, 80],
    ['tree1', '觀賞植物', 'avatar/trap_590_xb2oflr', 'tree', 15, 60, 120],
    ['tree2', '自由的樹', 'enemy/enemy_10152_nstree', 'tree', 40, 180, 350],
    ['tree3', '巨蕈', 'avatar/trap_015_tree', 'tree', 65, 360, 800],
    // 比照梅沃爾作物數（作物 8、藥草 8、樹木 7）
    ['crop6', '卷心草', 'enemy/enemy_10065_ftzlc_2', 'allot', 8, 8, 12], ['crop7', '碩果', 'enemy/enemy_10002_trtrsl_2', 'allot', 40, 18, 36], ['crop8', '暴食之果', 'enemy/enemy_6009_nlkgtbs', 'allot', 85, 30, 95],
    ['herb6', '指路芽', 'enemy/enemy_10068_ftxsr', 'herb', 12, 12, 16], ['herb7', '灼藤', 'enemy/enemy_10067_ftsjc', 'herb', 42, 22, 46], ['herb8', '惡籠草', 'enemy/enemy_2152_shezlc', 'herb', 80, 35, 110],
    ['tree4', '樹盾', 'enemy/enemy_10069_ftlsj', 'tree', 28, 120, 220], ['tree5', '逐日的樹', 'enemy/enemy_10152_nstree_2', 'tree', 52, 240, 500], ['tree6', '古老藤蔓', 'enemy/enemy_2053_smgia2', 'tree', 78, 420, 1100], ['tree7', '樹牆', 'enemy/enemy_10069_ftlsj_2', 'tree', 90, 480, 1600],
  ];
  CROPS.sort((a, b) => ['allot', 'herb', 'tree'].indexOf(a[3]) - ['allot', 'herb', 'tree'].indexOf(b[3]) || a[4] - b[4]);
  const SEED_IC = { crop1: 'avatar/trap_546_xb2fmr2', crop2: 'avatar/trap_547_xb2fmf2' }; // 官方幼苗圖
  const FARM = [];
  CROPS.forEach(([id, n, ic, type, lv, min, xp], i) => {
    const isTree = type === 'tree';
    if (!isTree) item(id, n, ic, Math.min(5, 1 + Math.floor(lv / 18)), 4 + Math.floor(lv / 3), type === 'herb' ? 'herb' : 'crop');
    item('seed_' + id, n + '種苗', SEED_IC[id] || ic, Math.min(5, 1 + Math.floor(lv / 18)), 2 + Math.floor(lv / 4), 'seed', { seedOf: id });
    const prod = isTree ? { tree1: ['3112', 12], tree2: ['3113', 10], tree3: ['3114', 8], tree4: ['30031', 20], tree5: ['30032', 14], tree6: ['fuel5', 10], tree7: ['30074', 8] }[id] : [id, 1];
    FARM.push({ id, name: n, icon: I['seed_' + id].icon, type, lv, time: min * 60000, xp, seed: 'seed_' + id, seedQty: type === 'allot' ? 3 : type === 'herb' ? 2 : 1, prod });
  });
  // 梅沃爾作物區的產物可直接食用回復生命
  FARM.filter(f => f.type === 'allot').forEach(f => { I[f.id].heal = Math.round(15 + f.lv * 2.5); I[f.id].desc = '可直接當作戰料理食用，或拿去宿舍炊事。'; });
  const PLOTS = { allot: { name: '作物區', n: 6, free: 2 }, herb: { name: '藥草區', n: 6, free: 2 }, tree: { name: '樹木區', n: 4, free: 1 } };

  // ═════ 指揮（識別物）═════
  item('bone1', '無名的識別牌', 'act9d0_token_dogTag', 2, 5, 'bone', { prayer: 2, cmdXp: 4 });
  item('bone2', '游擊隊員徽章', 'act9d4_point_token', 3, 20, 'bone', { prayer: 6, cmdXp: 15 });
  item('bone3', '「勇氣」胸章', 'act2mainss_token_courage', 5, 150, 'bone', { prayer: 30, cmdXp: 80 });

  // ═════ 情報收藏（情報蒐集掉落）═════
  const LOOTS = [['lt1', '約翰老媽代金券', 'act12side_token_coupon', 2, 20], ['lt2', '紅松葉彩券', 'act9mini_token_ticket', 2, 35], ['lt3', '彼得海姆熱銷餅乾', 'act10d5_token_biscuit', 3, 60],
    ['lt4', '平安符', 'act14mini_token_fu', 3, 90], ['lt5', '藝術館集章卡', 'act32side_token_stamp', 3, 140], ['lt6', '老舊貴族領鑄幣', 'act11d0_token_currency', 4, 260],
    ['lt7', '梅什科競技證券', 'act13d5_token_securities', 4, 420], ['lt8', '沃倫姆德搜查令', 'act11d0_token_warrant', 5, 800], ['lt9', '匿名邀請函', 'act38side_token_ticket', 5, 1500],
    ['lt10', '有效情報值', 'act4d0_intelligencepoint', 6, 5000]];
  LOOTS.forEach(([id, n, ic, r, s]) => item(id, n, ic, r, s, 'loot'));

  // ═════ 合劑（醫療部藥劑；比照梅沃爾 Herblore：每種合劑只有一個配方，產出階級由精通決定，I/II/III/IV 於精通 1/20/50/90 解鎖）═════
  const POTIONS = [
    // [類型, 名稱, 圖, 等級, 藥草, 副材料, 效果說明, 每階數值, 每階次數, 範圍, 經驗, 直接套用的加成鍵]
    ['nest', '進貨許可藥劑', 'ap_supply_lt_100_2024_2', 1, 'herb1', [['seed_crop1', 2]], '廢墟回收找到進貨通行證機率 +{v}%', [5, 10, 15, 30], [50, 50, 75, 100], 'salvage', 5],
    ['acc', '精準合劑', 'ap_supply_lt_10', 5, 'herb1', [['bone1', 1]], '近戰命中 +{v}%', [8, 12, 15, 25], [20, 20, 20, 30], 'combat', 8],
    ['def', '防護合劑', 'ap_supply_lt_80', 10, 'herb1', [['raw1', 1]], '近戰／遠程閃避 +{v}%', [8, 12, 15, 25], [30, 30, 30, 40], 'combat', 10],
    ['rassist', '狙擊輔助合劑', 'ap_supply_lt_100_2024_5', 15, 'herb6', [['raw3', 1]], '狙擊時命中、遠程閃避 +{v}%', [4, 8, 12, 20], [15, 15, 15, 20], 'combat', 14],
    ['gather', '純淨鮮花露', 'ap_supply_lt_100_2024_1', 15, 'herb1', [['30011', 2]], '採掘／回收／釣魚雙倍機率 +{v}%', [5, 8, 12, 16], [15, 30, 45, 60], 'gather', 15],
    ['heat', '控溫合劑', 'ap_supply_lt_100_2025_3', 20, 'herb2', [['fuel1', 3]], '啟動無人機加速不消耗燃料', [1, 1, 1, 1], [5, 10, 15, 25], 'power', 18],
    ['cook', '八味草花露', 'ap_supply_lt_100_2026_2', 20, 'herb2', [['raw2', 2]], '燒焦機率 −{v}%', [30, 50, 75, 100], [15, 30, 45, 60], 'cooking', 18],
    ['massist', '術式輔助合劑', 'ap_supply_lt_100_2025_4', 25, 'herb2', [['bone2', 1]], '術式攻擊時命中、法術閃避 +{v}%', [4, 8, 12, 20], [15, 15, 15, 20], 'combat', 22],
    ['art', '工匠專注劑', 'ap_supply_lt_100_2025_5', 30, 'herb3', [['30012', 1]], '加工／工坊／精煉／藥劑／炊事 材料保留 +{v}%', [5, 10, 15, 20], [15, 30, 45, 60], 'artisan', 26],
    ['gcook', '慷慨廚師合劑', 'ap_supply_lt_100_2026_1', 32, 'herb3', [['raw8', 2]], '宿舍炊事雙倍機率 +{v}%', [10, 20, 30, 50], [15, 30, 40, 60], 'cooking', 28, 'dbl:cooking'],
    ['regen', '急性感染抑制劑', 'ap_supply_lt_120_2022_1', 35, 'herb3', [['rn2', 1]], '生命回復 +{v}%', [30, 60, 100, 150], [15, 25, 40, 60], 'combat', 31],
    ['seegold', '見金合劑', 'ap_supply_lt_120_2022_2', 36, 'herb3', [['3003', 1]], '製造赤金時 {v}% 機率額外 +1（不受雙倍影響）', [10, 20, 40, 75], [20, 30, 50, 80], 'factory', 33],
    ['fish', '漁夫寧神茶', 'ap_supply_lt_100_2026_5', 40, 'herb6', [['raw4', 2]], '釣魚雙倍機率 +{v}%', [3, 5, 8, 12], [5, 10, 15, 20], 'hunting', 36, 'dbl:hunting'],
    ['famish', '飽腹合劑', 'ap_supply_lt_120_2022_3', 40, 'herb3', [['crop2', 1]], '自動進食效率 +{v}%、進食時料理保留機率 +{v}%', [5, 10, 15, 25], [10, 20, 30, 40], 'combat', 38],
    ['sfletch', '精密加工合劑', 'ap_supply_lt_120_2022_4', 42, 'herb7', [['30041', 2]], '彈藥加工雙倍機率 +{v}%', [5, 10, 15, 25], [20, 30, 40, 50], 'fletching', 39, 'dbl:fletching'],
    ['ammo', '流光彈藥穩定劑', 'ap_supply_lt_120_2023_1', 42, 'herb7', [['30042', 1]], '彈藥保留 +{v}%', [10, 20, 30, 40], [15, 15, 15, 20], 'combat', 40],
    ['thief', '辣瓶樹水', 'ap_supply_lt_120_2023_3', 45, 'herb4', [['seed_crop2', 2]], '情報蒐集隱匿值 +{v}', [15, 30, 50, 75], [20, 30, 40, 50], 'intel', 41],
    ['rstr', '狙擊強化合劑', 'ap_supply_lt_120_2023_4', 45, 'herb7', [['raw5', 2]], '狙擊最大傷害 +{v}%', [5, 10, 15, 25], [5, 5, 5, 10], 'combat', 45],
    ['stardust', '秘沙合劑', 'ap_supply_lt_120_2024_2', 47, 'herb7', [['stardust', 1]], '塔羅占卜間隔 −{v}%', [3, 5, 10, 15], [5, 10, 15, 25], 'tarot', 47, 'int:tarot'],
    ['craft', '工坊專注合劑', 'ap_supply_lt_120_2024_3', 49, 'herb4', [['30052', 3]], '模組工坊雙倍機率 +{v}%', [5, 10, 15, 25], [10, 10, 10, 15], 'crafting', 41, 'dbl:crafting'],
    ['luckyherb', '幸運藥草合劑', 'ap_supply_lt_120_2024_4', 50, 'herb4', [['compost', 2]], '作戰掉落的藥草種苗有 {v}% 機率直接變成藥草', [10, 20, 30, 50], [8, 10, 15, 20], 'combat', 47],
    ['swing', '完美揮擊合劑', 'ap_supply_lt_120_2024_5', 53, 'herb4', [['30051', 2], ['30083', 1]], '源石採掘時 {v}% 機率額外 +1（不受雙倍影響）', [10, 20, 40, 80], [30, 50, 80, 100], 'mining', 53],
    ['necro', '召喚強化合劑', 'ap_supply_lt_120_2025_3', 55, 'herb4', [['bone2', 1], ['30061', 20]], '召喚協議基礎數量 +{v}', [1, 2, 3, 5], [15, 30, 45, 60], 'summon', 50, 'base:summon'],
    ['divine', '神聖合劑', 'ap_supply_lt_120_2025_4', 57, 'herb5', [['bone2', 2]], '指揮點數保留機率 +{v}%', [10, 15, 20, 35], [15, 20, 25, 30], 'combat', 51],
    ['str', '強攻合劑', 'ap_supply_lt_60', 60, 'herb5', [['raw9', 1], ['bone3', 1]], '近戰最大傷害 +{v}%', [1, 3, 6, 10], [5, 5, 5, 10], 'combat', 60],
    ['perf', '演習強化劑', 'ap_supply_lt_120_2025_5', 62, 'herb5', [['raw5', 1]], '戰術演習間隔 −{v}%', [4, 6, 8, 12], [10, 20, 30, 50], 'training', 61, 'int:training'],
    ['elem', '元素合劑', 'ap_supply_lt_120_2025_6', 63, 'herb5', [['rn3', 2]], '精煉結晶時 {v}% 機率額外得到隨機結晶', [5, 10, 25, 50], [20, 30, 40, 50], 'refining', 63],
    ['mdmg', '術式增幅合劑', 'ap_supply_lt_120_2025_8', 65, 'herb5', [['raw9', 1], ['crop3', 1]], '術式最大傷害 +{v}%', [1, 5, 10, 15], [5, 5, 5, 5], 'combat', 85],
    ['xp', '理智濃縮液', 'ap_supply_lt_120', 65, 'herb5', [['30013', 1]], '非戰鬥技能經驗 +{v}%', [3, 5, 8, 12], [15, 30, 45, 60], 'skill', 70],
    ['herbpot', '草藥學合劑', 'ap_supply_lt_120_2026_1', 71, 'herb5', [], '{v}% 機率額外得到一瓶隨機階級的同種合劑', [1, 2, 3, 6], [20, 30, 40, 60], 'pharmacy', 99],
    ['farm', '豐收合劑', 'ap_supply_lt_120_2023_2', 74, 'herb5', [['crop3', 2], ['crop1', 2]], '苗圃雙倍收成機率 +{v}%', [10, 15, 20, 30], [10, 10, 10, 10], 'farming', 112],
    ['rune', '結晶共振劑', 'ap_supply_lt_120_2026_3', 80, 'herb8', [['rn4', 2]], '作戰時術式結晶保留 +{v}%', [10, 15, 20, 30], [15, 15, 15, 20], 'combat', 120],
    ['luck', '鑽石幸運合劑', 'ap_supply_lt_120_2026_4', 85, 'herb8', [['4002', 1]], '命中判定擲兩次，取較好的結果', [1, 1, 1, 1], [5, 10, 15, 25], 'combat', 160],
    ['dr', '源石抑制合劑', 'ap_supply_lt_100', 90, 'herb8', [['raw14', 2], ['bone3', 1]], '傷害減免 +{v}', [2, 4, 6, 10], [10, 15, 20, 30], 'combat', 180],
  ];
  const POT = {}, POT_TIER_ML = [1, 20, 50, 90], ROMAN = ['I', 'II', 'III', 'IV'];
  POTIONS.forEach(([t, n, ic, lv, herb, sec, txt, vals, ch, scope, xp, mk]) => {
    [0, 1, 2, 3].forEach(k => {
      item('pot_' + t + (k + 1), n + ' ' + ROMAN[k], ic, Math.min(6, 3 + k), 20 + lv * (k + 1), 'potion', { potion: t, tier: k, val: vals[k], charges: ch[k], scope, txt: txt.replace(/\{v\}/g, vals[k]) });
    });
    POT[t] = { name: n, lv, herb, sec, scope, txt, vals, xp, mk };
  });
  // ═════ 模組（裝備）：圖示與名稱取自官方幹員模組 ═════
  const GEAR_SLOTS = { weapon: '主武器', armor: '重裝模組', medic: '醫療模組', vanguard: '先鋒模組', support: '輔助模組', special: '特種模組' };
  const GEAR_DEF = {
    WARRIOR: [['cutter', '可替換刀具套裝', '刻刀'], ['peacok', '斷罪之拳', '斷罪者'], ['flameb', '鏽損的斷刀', '炎客'], ['franka', '尖端鋁熱單元', '芙蘭卡'], ['chen', '羅德島制式劍', '陳'], ['nearl2', '耀陽鋒刃', '耀騎士臨光']],
    SNIPER: [['yuki', '手裡劍', '白雪'], ['shotst', '獵刀', '流星'], ['cuttle', '槍支調試工具組', '安哲拉'], ['toddi', '弩箭調試箱', '熔泉'], ['shwaz', '定製弩配件套裝', '黑'], ['angel', '能天使的傑作', '能天使']],
    CASTER: [['indigo', '法杖保養套裝', '深靛'], ['nights', '女巫的帽子', '夜煙'], ['qanik', '自製登山杖', '雪絨'], ['amiya', 'DWDB-221E', '阿米婭'], ['ebnhlz', '源石骰子收納盒', '黑鍵'], ['mostma', '鎖與匙之家', '莫斯提馬']],
    TANK: [['yak', '父親的袍子', '角峰'], ['snakek', '超強棒球套裝', '蛇屠箱'], ['nearl', '改良騎士盾牌', '臨光'], ['moeshd', '作戰靴', '可頌'], ['demkni', '閒置的拳擊手套', '塞雷婭'], ['nian', '混沌陣列', '年']],
    MEDIC: [['ccheal', '「請遵醫囑」', '嘉維爾'], ['myrrh', '「生命的短暫」', '末藥'], ['breeze', '外科醫療套組', '微風'], ['whispr', '古樸的急救箱', '絮雨'], ['cgbird', '「封閉的希望」', '夜鶯'], ['kalts', 'Mon2tr', '凱爾希']],
    PIONEER: [['blackd', '耐低溫通訊設備', '訊使'], ['scave', '「專屬餐具」', '清道夫'], ['grani', '騎警套裝', '格拉尼'], ['sddrag', '槍刃清潔套裝', '葦草'], ['siege', '「糖果盒」', '推進之王'], ['bpipe', '破城矛彈夾', '風笛']],
    SUPPORT: [['skgoat', '待確認的申請表', '地靈'], ['deepcl', '詭異的調色盤', '深海色'], ['otter', '咪波控制終端XP', '梅爾'], ['glacus', '外骨骼裝備', '格勞克斯'], ['aglina', '重力校準模組', '安潔莉娜'], ['mgllan', '專業無人機操作模組', '麥哲倫']],
    SPECIAL: [['gravel', '隱秘行動工具包', '礫'], ['strong', '精鋼刀具套組', '孑'], ['slchan', '「凌絕頂」', '崖心'], ['red', '神秘的道具包', '紅'], ['weedy', '仿生海龍改型', '溫蒂'], ['phatom', '克里斯汀小姐的毛氈', '傀影']],
  };
  const EQUIP_REQ = [0, 1, 10, 20, 30, 45, 60];
  const CRAFT_REQ = [0, 1, 10, 25, 40, 60, 80];
  function gearStats(cls, t) {
    switch (cls) {
      case 'WARRIOR': return { slot: 'weapon', style: 'melee', acc: 10 + t * 16, str: 8 + t * 14, skill: 'attack' };
      case 'SNIPER': return { slot: 'weapon', style: 'ranged', acc: 10 + t * 16, rstr: 8 + t * 13, skill: 'ranged' };
      case 'CASTER': return { slot: 'weapon', style: 'magic', acc: 10 + t * 16, mdmg: t * 5, skill: 'arts' };
      case 'TANK': return { slot: 'armor', def: 12 + t * 20, dr: t * 3, skill: 'defence' };
      case 'MEDIC': return { slot: 'medic', hp: t * 25, regen: t * 10, skill: 'hitpoints' };
      case 'PIONEER': return { slot: 'vanguard', def: 4 + t * 8, spd: t * 2, skill: 'defence' };
      case 'SUPPORT': return { slot: 'support', acc: 6 + t * 12, skill: 'attack' };
      case 'SPECIAL': return { slot: 'special', str: 4 + t * 9, rstr: 4 + t * 9, mdmg: t * 2, skill: 'strength' };
    }
  }
  for (const k in CLS) for (let t = 1; t <= 6; t++) {
    const g = gearStats(k, t);
    const [img, nm, op] = GEAR_DEF[k][t - 1];
    item('g_' + CLS[k].key + t, nm, 'equip/uniequip_002_' + img, t, [0, 30, 150, 600, 2400, 9000, 30000][t], 'gear',
      { gear: Object.assign(g, { tier: t, req: EQUIP_REQ[t], cls: k }), desc: CLS[k].name + '模組・第 ' + t + ' 階（原型：' + op + '的模組）' });
  }
  // 武器特殊攻擊（梅沃爾 Special Attacks：只有少數高階武器才有）
  const SPECIALS = {
    g_guard5: { name: '熱能過載', chance: 25, hits: 2, mult: 1, desc: '25% 機率連續攻擊 2 次' },
    g_guard6: { name: '耀陽裁決', chance: 20, hits: 3, mult: 0.8, sure: true, desc: '20% 機率發動 3 次必中攻擊，每次 80% 傷害' },
    g_sniper5: { name: '狙殺', chance: 25, hits: 1, mult: 1.5, sure: true, desc: '25% 機率發動必中攻擊，傷害 ×1.5' },
    g_sniper6: { name: '過載模式', chance: 20, hits: 5, mult: 0.45, desc: '20% 機率連射 5 次，每次 45% 傷害' },
    g_caster5: { name: '迴響', chance: 25, hits: 2, mult: 0.9, desc: '25% 機率施放 2 次，每次 90% 傷害' },
    g_caster6: { name: '時之鎖', chance: 20, hits: 1, mult: 1.2, stun: 1, desc: '20% 機率造成 120% 傷害並使敵人暈眩 1 回合' },
  };
  for (const id in SPECIALS) if (I[id]) { I[id].gear.special = SPECIALS[id]; I[id].desc += '。特殊攻擊「' + SPECIALS[id].name + '」：' + SPECIALS[id].desc; }
  // 梅沃爾 14 欄：主武器＋5 件護具（本作為 5 種模組）＋掛墜、飾品、手套、彈藥、斗篷、消耗品＋2 個召喚欄（召喚頁）
  Object.assign(GEAR_SLOTS, { amulet: '掛墜', ring: '飾品', gloves: '手套', quiver: '彈藥', cape: '斗篷', consumable: '消耗品' });
  // 技能斗篷（梅沃爾 Skillcape：技能 99 級，商店 1,000,000）——效果比照原作對應技能
  const CAPE_FX = {
    salvage: ['動作間隔 −15%', { 'int:salvage': 15 }], hunting: ['漁獲數量 ×2', { 'mul:hunting': 1 }], power: ['所有技能經驗 +5%', { xpAll: 5 }],
    cooking: ['炊事必定成功、動作間隔 −15%', { cookSucc: 100, 'int:cooking': 15 }], mining: ['每次採掘額外 +1（不受雙倍影響）', { 'plus:mining': 1 }],
    workshop: ['材料保留 +15%', { 'pres:workshop': 15 }], intel: ['動作間隔 −0.5 秒、龍門幣 +100%、隱匿值 +150', { 'intSec:intel': 0.5, 'gold:intel': 100, stealth: 150 }],
    farming: ['收成數量 +25%', { farmYield: 25 }], fletching: ['彈藥產量 ×2', { 'mul:fletching': 1 }], crafting: ['動作間隔 −0.5 秒', { 'intSec:crafting': 0.5 }],
    refining: ['雙倍機率 +15%、每次額外 +5 個結晶', { 'dbl:refining': 15, 'plus:refining': 5 }], pharmacy: ['合劑產量 ×2', { 'mul:pharmacy': 1 }],
    training: ['演習關卡建造費用 −20%', { trainCost: 20 }], tarot: ['流光之沙 +1', { 'plus:tarot': 1 }], factory: ['動作間隔 −15%', { 'int:factory': 15 }],
    trade: ['雙倍機率 +15%', { 'dbl:trade': 15 }], recruit: ['動作間隔 −15%', { 'int:recruit': 15 }], summon: ['材料保留 +20%、協議數量 +10', { 'pres:summon': 20, 'plus:summon': 10 }],
    town: ['建築費用 −15%', { townCost: 15 }], attack: ['命中加成 +40', {}, { acc: 40 }], strength: ['近戰力量加成 +20', {}, { str: 20 }],
    defence: ['防禦加成 +80', {}, { def: 80 }], hitpoints: ['每次回復額外 +10 生命', { regenFlat: 10 }], ranged: ['彈藥保留 +50%', { ammoPres: 50 }],
    arts: ['術式結晶保留 +30%', { runePres: 30 }], command: ['戰術點數消耗 −50%', { prayCost: 50 }], bounty: ['對懸賞目標傷害 +5%', { slayerDmg: 5 }],
  };
  const CAPES = [];
  for (const k in CAPE_FX) {
    const [txt, m, st] = CAPE_FX[k];
    item('cape_' + k, '專精斗篷・' + '{SK}', 'equip/uniequip_003_mostma', 6, 50000, 'gear', { capeOf: k, gear: Object.assign({ slot: 'cape', tier: 6, req: 99, skill: k, mods: m }, st || {}), desc: txt });
    CAPES.push({ id: 'cape_' + k, skill: k, price: 1000000 });
  }
  item('cape_max', '全能專精斗篷', 'equip/uniequip_003_mostma', 6, 500000, 'gear', { capeMax: true, gear: { slot: 'cape', tier: 6, req: 99, skill: 'all', acc: 40, str: 20, def: 80, mods: {} }, desc: '具備所有技能斗篷的效果。需要所有技能 99 級。' });
  item('cape_comp', '完成度勳章', 'item/itempack_gold_1', 6, 1000000, 'gear', { capeMax: true, gear: { slot: 'cape', tier: 6, req: 0, skill: 'all', acc: 40, str: 20, def: 80, dr: 5, mods: { poolCap: 25 } }, desc: '具備所有技能斗篷的效果，另外精通池上限 +25%、傷害減免 +5%。需要完成度 100%。' });
  CAPES.push({ id: 'cape_max', skill: 'all', price: 23000000 }, { id: 'cape_comp', skill: 'comp', price: 200000000 });
  // 技能手套（梅沃爾：購買一次得到 500 次使用；裝備時進行對應技能才消耗）
  const GLOVES = [
    ['gl_cook', '炊事手套', 'uniequip_002_sensi', 'cooking', 50000, '炊事成功率 +10%', { cookSucc: 10 }],
    ['gl_mine', '採掘手套', 'uniequip_002_humus', 'mining', 75000, '採掘產量 ×2', { 'mul:mining': 1 }],
    ['gl_ws', '加工手套', 'uniequip_002_robrta', 'workshop', 100000, '加工站經驗 +60%', { 'xp:workshop': 60 }],
    ['gl_intel', '情報手套', 'uniequip_002_chilc', 'intel', 100000, '情報蒐集隱匿值 +75', { stealth: 75 }],
    ['gl_gem', '礦石分揀手套', 'uniequip_002_rope', 'mining', 500000, '每次採掘必定額外獲得一個隨機礦石結晶', { gemAll: 1 }],
  ];
  GLOVES.forEach(([id, n, ic, sk, price, txt, m]) => item(id, n, 'equip/' + ic, 5, 0, 'gear', { glove: sk, gear: { slot: 'gloves', tier: 5, req: 1, skill: sk, mods: m }, desc: txt + '（需有剩餘次數；進行「{SK}」時每次消耗 1 次）。商店每次購買 +500 次。' }));
  // 消耗品（梅沃爾 Consumables：主要由城鎮交易所取得；裝備後每進行一次對應動作消耗 1 個，效果不隨數量疊加）
  const GATHER_SK = ['salvage', 'mining', 'hunting', 'intel', 'farming'], PROD_SK = ['cooking', 'workshop', 'crafting', 'fletching', 'refining', 'pharmacy', 'power', 'factory', 'summon'];
  const CONSUMABLES = [
    ['cs_gath', '技巧概要・採集篇', 'MTL_SKILL1', 2, GATHER_SK, '採集類技能（廢墟回收、源石採掘、釣魚、情報蒐集、苗圃種植）經驗 +5%', Object.fromEntries(GATHER_SK.map(k => ['xp:' + k, 5])), ['build', 60, 100, 5]],
    ['cs_prod', '技巧概要・製造篇', 'MTL_SKILL3', 3, PROD_SK, '製造類技能經驗 +5%', Object.fromEntries(PROD_SK.map(k => ['xp:' + k, 5])), ['stone', 60, 100, 10]],
    ['cs_cook', '秘製食譜', 'act36side_token_recipe', 2, ['cooking'], '宿舍炊事成功率 +10%、雙倍機率 +5%', { cookSucc: 10, 'dbl:cooking': 5 }, ['food', 50, 100, 8]],
    ['cs_flint', '燧石', 'act3mainss_token_flint', 2, ['power'], '發電站經驗 +10%', { 'xp:power': 10 }, ['build', 40, 100, 12]],
    ['cs_fur', '毛皮漁具套', 'act27side_token_fur', 3, ['hunting'], '釣魚雙倍機率 +5%', { 'dbl:hunting': 5 }, ['food', 60, 100, 15]],
    ['cs_petal', '乾燥花香包', 'act18mini_token_petals', 3, ['pharmacy'], '醫療部藥劑材料保留 +5%', { 'pres:pharmacy': 5 }, ['med', 40, 100, 20]],
    ['cs_sugar', '方糖', 'act33side_token_sugar', 3, ['combat'], '作戰：生命回復 +30%（每擊破 1 名敵人消耗 1 個）', { regen: 30 }, ['food', 80, 50, 25]],
    ['cs_mod', '模組強化包', 'itempack_mod_4', 4, ['combat'], '作戰：最大傷害 +3%、命中 +3%（每擊破 1 名敵人消耗 1 個）', { maxhit: 3, acc: 3 }, ['metal', 90, 50, 35]],
    ['cs_mod2', '精良模組強化包', 'itempack_mod_6', 5, ['combat'], '作戰：最大傷害 +6%、命中 +6%、傷害減免 +2%（每擊破 1 名敵人消耗 1 個）', { maxhit: 6, acc: 6, dr: 2 }, ['metal', 200, 50, 60]],
  ];
  CONSUMABLES.forEach(([id, n, ic, r, sk, txt, m, tr]) => item(id, n, ic, r, 2, 'gear', { cons: sk, gear: { slot: 'consumable', tier: r, req: tr[3], skill: 'town', mods: m }, desc: txt + '。裝備在「消耗品」欄，整組放入，進行對應動作時每次消耗 1 個。城鎮交易所取得。' }));
  // 掛墜／飾品（梅沃爾由工藝製作首飾；本作在模組工坊製作）
  const JEWELRY = [
    ['jw_a1', '魔方掛墜', 'uniequip_002_kafka', 'amulet', 15, { acc: 15, str: 5, rstr: 5 }, [['30052', 4], ['30012', 4]], 2000],
    ['jw_r1', '香薰耳墜', 'uniequip_002_melnte', 'ring', 25, { regen: 30, hp: 30 }, [['30022', 4], ['30032', 3]], 4000],
    ['jw_a2', '淡金墜飾', 'uniequip_003_glady', 'amulet', 40, { def: 25, dr: 2 }, [['30043', 3], ['30013', 3], ['30115', 1]], 12000],
    ['jw_r2', '結晶胸花', 'uniequip_002_hbisc2', 'ring', 55, { acc: 25, mdmg: 8 }, [['30053', 3], ['30125', 1], ['rn4', 30]], 25000],
    ['jw_r3', '三面的金幣', 'uniequip_002_thorn2', 'ring', 70, { mods: { gold: 15 } }, [['30063', 3], ['30135', 1], ['4002', 1]], 60000],
    ['jw_a3', '護身符', 'uniequip_003_hsguma', 'amulet', 85, { acc: 30, str: 12, rstr: 12, mdmg: 6, def: 20 }, [['30014', 3], ['30044', 2], ['30135', 2], ['4002', 1]], 150000],
  ];
  // v39：比照梅沃爾銀／金首飾（拓晶 Topaz／藍晶 Sapphire／赤晶 Ruby／翠晶 Emerald／鑽晶 Diamond），共 20 件
  const SILV = '30042', GOLDB = '30062', GEM_OF = [['rn1', 10], ['rn2', 10], ['rn3', 10], ['4002', 1], ['4002', 2]], GEM_LV = [10, 20, 25, 50, 80], GEM_N = ['拓晶', '藍晶', '赤晶', '翠晶', '鑽晶'];
  const CB = ['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'arts'];
  [['jw_sr1', 'ring', 0, 'glassb', { acc: 12 }], ['jw_sa1', 'amulet', 0, 'aurora', { mods: { 'hid:attack': 12 } }, '隱藏攻擊等級 +12'],
   ['jw_sr2', 'ring', 1, 'glaze', { def: 18 }], ['jw_sa2', 'amulet', 1, 'irene', { mods: { 'life:magic': 3 } }, '源石技藝攻擊吸血 +3%'],
   ['jw_sr3', 'ring', 2, 'halo', { acc: 3, str: 3 }], ['jw_sa3', 'amulet', 2, 'shining', { mods: { 'hid:strength': 8 } }, '隱藏強度等級 +8'],
   ['jw_sr4', 'ring', 3, 'kirara', { acc: 8, rstr: 8 }], ['jw_sa4', 'amulet', 3, 'sophia', { mods: { 'hid:ranged': 6, ammoPres: 5 } }, '隱藏狙擊等級 +6、彈藥保留 +5%'],
   ['jw_sr5', 'ring', 4, 'bubble', { dr: 1 }], ['jw_sa5', 'amulet', 4, 'elysm', { mods: { minHitPct: 10 } }, '最大傷害的 10% 加到最小傷害'],
   ['jw_ga1', 'amulet', 0, 'judge', { mods: { gold: 10 } }, '作戰龍門幣 +10%'], ['jw_gr2', 'ring', 1, 'almond', { mods: { reflect: 5 } }, '反彈受到傷害的 5%'],
   ['jw_ga3', 'amulet', 2, 'nightm', { mods: { regen: 20 } }, '生命回復 +20%'], ['jw_gr4', 'ring', 3, 'lisa', { mods: Object.fromEntries(CB.map(k => ['xp:' + k, 4])) }, '作戰技能經驗 +4%']]
    .forEach(([id, slot, g, ic, st, mtxt]) => { const gold = id[3] === 'g'; JEWELRY.push([id, (gold ? '金' : '銀') + GEM_N[g] + (slot === 'ring' ? '戒' : '項鍊'), 'uniequip_002_' + ic, slot, GEM_LV[g], st, [[gold ? GOLDB : SILV, 1], GEM_OF[g]], [500, 1200, 2500, 8000, 30000][g] * (gold ? 1.5 : 1), mtxt]); });
  JEWELRY.sort((a, b) => a[4] - b[4]);
  const JW_TXT = { acc: '命中', str: '近戰力量', rstr: '遠程力量', mdmg: '技藝傷害 %', def: '防禦', dr: '傷害減免 %', hp: '生命', regen: '回復 %' };
  JEWELRY.forEach(([id, n, ic, slot, lv, st, inp, gold, mtxt]) => {
    const txt = Object.keys(st).filter(k => k !== 'mods').map(k => JW_TXT[k] + ' +' + st[k]).concat(mtxt ? [mtxt] : st.mods ? ['作戰龍門幣 +' + st.mods.gold + '%'] : []).join('、');
    item(id, n, 'equip/' + ic, Math.min(6, 2 + Math.floor(lv / 20)), Math.round(gold / 3), 'gear', { gear: Object.assign({ slot, tier: 3, req: 1, skill: 'attack' }, st), desc: GEAR_SLOTS[slot] + '：' + txt });
  });
  // ═════ 技能 ═════
  const SK = {
    salvage: { name: '廢墟回收', icon: P('bskill/bskill_recycle_spd_cost1'), type: 'gather', desc: '在荒廢城區回收裝置、燃料與原料。偶爾會找到進貨通行證。' },
    hunting: { name: '釣魚', icon: P('bskill/bskill_ctrl_cost_aegir'), type: 'gather', desc: '在各地水域捕撈水棲生物。每次捕獲間隔在最短～最長之間隨機；可能釣到雜物或特殊收穫。' },
    power: { name: '發電站', icon: P('bskill/bskill_pow_spd1'), type: 'artisan', desc: '燃燒燃料發電。可點燃「無人機加速」提高所有基建技能經驗。' },
    cooking: { name: '宿舍炊事', icon: P('bskill/bskill_dorm_cook'), type: 'artisan', desc: '把漁獲與作物做成作戰時回復生命的料理。等級越高越不容易燒焦。' },
    mining: { name: '源石採掘', icon: P('bskill/bskill_man_originium1'), type: 'gather', desc: '採集源岩、源石碎片與各類礦物。偶爾挖到珍貴的源石結晶。' },
    workshop: { name: '加工站', icon: P('bskill/bskill_ws_p2'), type: 'artisan', desc: '依官方加工站配方把材料加工成高階材料與芯片。' },
    intel: { name: '情報蒐集', icon: P('bskill/bskill_meet_spd1'), type: 'thieving', desc: '向各地人物打聽情報、順手牽羊。失敗會被識破並暫停一段時間。' },
    farming: { name: '苗圃種植', icon: P('bskill/bskill_power_rec_spd_dorm_lv'), type: 'farming', desc: '在苗圃種下種苗，經過一段時間後收成。與其他動作同時進行。' },
    crafting: { name: '模組工坊', icon: P('bskill/bskill_ws_device'), type: 'artisan', desc: '用材料與芯片打造各職業模組（裝備）。' },
    fletching: { name: '彈藥加工', icon: P('bskill/bskill_train_sniper1'), type: 'artisan', desc: '用異鐵與材料加工狙擊用的彈藥。狙擊攻擊需要在「彈藥」欄裝備彈藥，每次攻擊消耗 1 發。' },
    refining: { name: '源石精煉', icon: P('bskill/bskill_ws_Crystalline'), type: 'artisan', desc: '把源石碎片精煉成施放源石技藝用的術式結晶。' },
    pharmacy: { name: '醫療部藥劑', icon: P('bskill/bskill_ws_evolve2'), type: 'artisan', desc: '以藥草調配各種合劑，提供作戰與技能加成。' },
    training: { name: '戰術演習', icon: P('bskill/bskill_ctrl_train_spd1'), type: 'agility', desc: '建造演習關卡並反覆演練。已建造的關卡提供永久被動效果。' },
    tarot: { name: '塔羅占卜', icon: P('bskill/bskill_ws_lolxh'), type: 'astrology', desc: '解讀塔羅牌陣，以流光之沙強化對應技能。' },
    factory: { name: '製造站', icon: P('bskill/bskill_man_gold1'), type: 'artisan', desc: '生產赤金、作戰記錄、招聘許可與芯片助劑。' },
    trade: { name: '貿易站', icon: P('bskill/bskill_tra_spd1'), type: 'artisan', desc: '接下訂單，用赤金換取龍門幣。' },
    recruit: { name: '公開招募', icon: P('bskill/bskill_hire_spd1'), type: 'artisan', desc: '消耗招聘許可招募新幹員。' },
    summon: { name: '召喚協議', icon: P('bskill/bskill_pow_spd_P'), type: 'artisan', desc: '以憑證與材料簽訂召喚協議。裝備在兩個召喚欄位後，召喚物會協助作戰或基建工作，每次協助消耗 1 次協議並給予經驗。' },
    town: { name: '城鎮建設', icon: P('bskill/bskill_tra_bd_cost1'), type: 'township', desc: '在荒野建立生息演算據點。每 5 分鐘演算一次：居民生產資源、繳納稅金，並為羅德島提供永久加成。離線時照常演算。' },
    attack: { name: '攻擊', icon: P('skill/skcom_powerstrike'), type: 'combat', desc: '提高近戰命中率，並決定可裝備的武器。' },
    strength: { name: '強度', icon: P('skill/skcom_atk_up'), type: 'combat', desc: '提高近戰最大傷害。' },
    defence: { name: '防禦', icon: P('skill/skcom_def_up'), type: 'combat', desc: '提高閃避，並決定可裝備的護具。' },
    hitpoints: { name: '生命', icon: P('skill/skcom_heal_self'), type: 'combat', desc: '提高最大生命值（每級 10 點）。' },
    ranged: { name: '狙擊', icon: P('skill/aprl_1'), type: 'combat', desc: '遠程攻擊的命中與傷害。' },
    arts: { name: '源石技藝', icon: P('skill/skcom_magic_rage'), type: 'combat', desc: '施放源石技藝，需要消耗術式結晶。' },
    command: { name: '指揮', icon: P('skill/skcom_charge_cost'), type: 'combat', desc: '收容識別物取得指揮點數，作戰時啟用戰術。' },
    bounty: { name: '懸賞', icon: P('skill/pedro_1'), type: 'combat', desc: '接取懸賞令獵殺指定敵人，獲得合約賞金，並開放懸賞區域。' },
  };
  const NONCOMBAT = Object.keys(SK).filter(k => SK[k].type !== 'combat');
  const GATHER = ['salvage', 'hunting', 'mining'];
  const ARTISAN_PRES = ['workshop', 'crafting', 'fletching', 'refining', 'pharmacy', 'cooking'];

  // ═════ 動作 ═════
  const A = {};
  function act(skill, o) { (A[skill] = A[skill] || []).push(o); o.skill = skill; if (!o.id) o.id = o.out[0]; return o; }
  // 廢墟回收（伐木）
  [['30061', 1, 3, 10], ['fuel1', 5, 3, 13], ['30021', 10, 3.2, 17], ['30031', 15, 3.2, 22], ['30062', 25, 3.6, 32], ['30022', 30, 3.8, 38],
   ['30032', 40, 4, 50], ['30073', 55, 5, 72], ['30103', 68, 5.5, 95], ['fuel5', 75, 6, 115], ['30063', 85, 6.5, 140]]
    .forEach(([id, lv, t, xp]) => act('salvage', { lv, time: t, xp, out: [id, 1] }));
  // 源石採掘
  [['30011', 1, 3, 7], ['3141', 1, 3, 5], ['30041', 5, 3, 10], ['30051', 12, 3.2, 15], ['3112', 20, 3.5, 22], ['30012', 30, 3.8, 32],
   ['30083', 40, 4.2, 45], ['30093', 50, 4.6, 58], ['3113', 60, 5, 72], ['30042', 70, 5, 85], ['30013', 85, 6, 120]]
    .forEach(([id, lv, t, xp], i) => act('mining', { lv, time: t, xp, out: [id, 1], resp: [5, 1, 5, 10, 10, 15, 15, 20, 30, 60, 120][i] })); // 梅沃爾礦石重生秒數（銅錫 5、鐵煤 10、銀金 15、秘銀 20、精金 30、符文 60、龍晶 120）
  const GEMS = [['4002', 5, 1], ['rn1', 40, 3], ['rn2', 30, 2], ['rn3', 20, 1], ['3141', 5, 10]];
  // 釣魚：8 個釣場對應原作 8 個本體釣場（魚／雜物／特殊機率照搬）
  const HUNT_AREAS = [
    { id: 'f1', name: '荒地淺灘', src: 'Shallow Shores', fish: 0.75, junk: 0.25, special: 0 },
    { id: 'f2', name: '荒地溪流', src: 'Shrapnel River', fish: 0.80, junk: 0.20, special: 0 },
    { id: 'f3', name: '維多利亞南部沼澤', src: 'Trench of Despair', fish: 0.70, junk: 0.28, special: 0.02 },
    { id: 'f4', name: '卡西米爾長河與暗渠', src: 'Lemvor Pier', fish: 0.70, junk: 0.29, special: 0.01 },
    { id: 'f5', name: '鹽漠航道', src: 'Open Waters', fish: 0.69, junk: 0.29, special: 0.02 },
    { id: 'f6', name: '鹽漠深層', src: 'Barren Ocean', fish: 0.90, junk: 0.10, special: 0 },
    { id: 'f7', name: '水上賽道', src: 'Barbarian Fishing', fish: 0.95, junk: 0.05, special: 0, need: 'fpass', note: '同時獲得強度經驗' },
    { id: 'f8', name: '明信片上的秘境', src: 'Secret Area', fish: 0.95, junk: 0, special: 0.05, need: 'fpost' },
  ];
  // 特殊收穫表（原作權重；源石類對應原作寶石）
  const FISH_SPECIAL = [['rn1', 1000, 1], ['rn2', 800, 1], ['rn3', 700, 1], ['3141', 500, 10], ['4002', 200, 1], ['chest', 125, 1], ['fpass', 25, 1], ['garum', 5, 1], ['fpost', 5, 1]];
  FISH.forEach(([id, n, ic, lv, tmin, tmax, xp, , area, src, , ex]) =>
    act('hunting', { id, name: n, icon: P('enemy/' + ic), lv, time: (tmin + tmax) / 2, tmin, tmax, xp, out: [id, 1], area, src, strXp: ex && ex.str || 0 }));
  // 宿舍炊事：每種可食用漁獲對應一道料理（依回復量排序）
  const COOK_OF = ['food1', 'food2', 'food10', 'food3', 'food11', 'food4', 'food5', 'food6', 'food12', 'food7', 'food13', 'food8', 'food14', 'food9', 'food15'];
  // v39：比照梅沃爾三種炊事站——火堆（烤漁獲，2～11 秒）、烤爐（固定 8 秒）、燉鍋（固定 7 秒）；經驗約為每秒 2.5＋0.35×等級
  const cookT = lv => Math.round((2 + 9 * Math.min(1, (lv - 1) / 94)) * 2) / 2, cookXp = (lv, t) => Math.round(t * (2.5 + 0.35 * lv));
  const cook = (lv, station, out, inp) => { const t = station === 'fire' ? cookT(lv) : station === 'furnace' ? 8 : 7; return act('cooking', { lv, time: t, xp: cookXp(lv, t) * (out[1] || 1), out, in: inp, burn: true, station }); };
  FISH.filter(f => /^raw/.test(f[0])).forEach(([rid, , , lv], i) => cook(lv, 'fire', [COOK_OF[i], 1], [[rid, 1]]));
  [['food_b1', '阿米婭的燒烤味餅乾', 'ap_item_amiya', 130], ['food_b2', '陳的燒烤味餅乾', 'ap_item_chen', 210], ['food_p1', '食堂例湯', 'act7d5_point_coupon', 120], ['food_p2', '「舉清輝」', 'ap_supply_lt_120_2026_5', 280], ['food_p3', '「拾秋實」', 'ap_supply_lt_120_2026_6', 400]]
    .forEach(([id, n, ic, h]) => item(id, n, ic, Math.min(6, 1 + Math.floor(h / 110)), Math.round(h / 3), 'food', { heal: h }));
  cook(5, 'pot', ['foodc1', 1], [['crop1', 2]]);
  cook(15, 'furnace', ['food_b1', 1], [['crop1', 2], ['30021', 1]]);
  cook(20, 'pot', ['food_p1', 1], [['raw4', 1], ['crop1', 2]]);
  cook(25, 'furnace', ['foodc2', 1], [['crop2', 2], ['30022', 1]]);
  cook(35, 'furnace', ['food_b2', 1], [['crop2', 2], ['30022', 1], ['crop3', 1]]);
  cook(40, 'pot', ['food_p2', 1], [['raw8', 1], ['crop3', 2]]);
  cook(45, 'furnace', ['foodc3', 1], [['crop4', 3]]);
  cook(60, 'pot', ['food_p3', 1], [['raw11', 1], ['crop4', 2], ['crop3', 1]]);
  cook(65, 'furnace', ['foodc4', 1], [['crop4', 2], ['30023', 1]]);
  cook(90, 'furnace', ['foodc5', 2], [['30024', 1], ['crop4', 3], ['crop5', 2]]);
  // 梅沃爾完美料理：回復 ×1.1、售價 ×1.5
  A.cooking.forEach(a => { const f = I[a.out[0]]; item('perf_' + f.id, '完美・' + f.name, f.icon.replace(/^assets\//, '').replace(/\.png$/, ''), Math.min(6, f.r + 1), Math.round(f.sell * 1.5), 'food', { heal: Math.round(f.heal * 1.1), perf: f.id, desc: '完美烹調的' + f.name + '（比照梅沃爾 Perfect Cook：回復 ×1.1）。' }); });
  // 發電站（生火）
  // 梅沃爾生火可燒 9 種木材；本作燃料為劣質燃料、碳系，以及可燃的酯類與醇類原料
  [['fuel1', 1, 2, 10, 0.03], ['30031', 10, 2.3, 18, 0.04], ['3112', 15, 2.5, 25, 0.05], ['30032', 25, 2.8, 40, 0.06], ['3113', 35, 3, 55, 0.07], ['30073', 45, 3.2, 80, 0.08], ['3114', 55, 3.5, 110, 0.09], ['fuel5', 75, 4, 170, 0.12], ['30074', 90, 4.5, 230, 0.14]]
    .forEach(([id, lv, t, xp, boost]) => act('power', { id: 'burn_' + id, name: '燃燒' + I[id].name, icon: I[id].icon, lv, time: t, xp, out: ['ash', 1], in: [[id, 1]], fuel: id, boost }));
  // 加工站（鍛造）
  Object.keys(LINES).forEach((c, i) => act('workshop', { lv: 1 + i * 2, time: 2.5, xp: 8, out: [LINES[c][1], 1], in: [[LINES[c][0], 3]], cat: '基礎' }));
  Object.keys(LINES).forEach((c, i) => act('workshop', { lv: 20 + i * 3, time: 3, xp: 26, out: [LINES[c][2], 1], in: [[LINES[c][1], c === 'G' ? 5 : 4]], cat: '基礎' }));
  act('workshop', { lv: 15, time: 3, xp: 20, out: ['3113', 1], in: [['3112', 3]], cat: '基礎' });
  act('workshop', { lv: 45, time: 3.5, xp: 50, out: ['3114', 1], in: [['3113', 3]], cat: '基礎' });
  [['30014', 45, [['30013', 4]]], ['30064', 48, [['30063', 1], ['30013', 2], ['30093', 1]]], ['30034', 51, [['30033', 2], ['30053', 1], ['30073', 1]]],
   ['30024', 54, [['30023', 2], ['30043', 1], ['30053', 1]]], ['30044', 57, [['30043', 2], ['30063', 1], ['30033', 1]]], ['30054', 60, [['30053', 2], ['30023', 1], ['30083', 1]]],
   ['30074', 63, [['30073', 1], ['30023', 1], ['30103', 1]]], ['30084', 66, [['30083', 2], ['30033', 1], ['30073', 1]]], ['30094', 69, [['30093', 1], ['30043', 1], ['30063', 1]]],
   ['30104', 72, [['30103', 1], ['30013', 2], ['30053', 1]]]]
    .forEach(([o, lv, inp]) => act('workshop', { lv, time: 4, xp: 72, out: [o, 1], in: inp, gold: 200, cat: '進階' }));
  [['30115', 80, [['30014', 1], ['30044', 1], ['30054', 1]]], ['30125', 85, [['30064', 1], ['30074', 2]]], ['30135', 90, [['30084', 1], ['30094', 1], ['30104', 1]]]]
    .forEach(([o, lv, inp]) => act('workshop', { lv, time: 5, xp: 210, out: [o, 1], in: inp, gold: 400, cat: '高級' }));
  for (const k in CLS) {
    const n = CLS[k].n;
    act('workshop', { lv: 35, time: 4, xp: 45, out: ['32' + n + '2', 1], in: [['32' + n + '1', 2]], gold: 300, cat: '芯片' });
    act('workshop', { lv: 70, time: 6, xp: 160, out: ['32' + n + '3', 1], in: [['32' + n + '2', 2], ['32001', 1]], gold: 600, cat: '芯片' });
  }
  // 模組工坊（工藝／鍛造裝備）
  const CLS_MATS = { WARRIOR: ['IRON', 'G', '30135'], TANK: ['G', 'BOSS', '30115'], SNIPER: ['RUSH', 'IRON', '30125'], CASTER: ['KETONE', 'STRG', '30125'],
    MEDIC: ['STRG', 'RUSH', '30115'], PIONEER: ['BOSS', 'STRG', '30115'], SUPPORT: ['KETONE', 'G', '30125'], SPECIAL: ['IRON', 'BOSS', '30135'] };
  for (const k in CLS) for (let t = 1; t <= 6; t++) {
    const [a, b, t5] = CLS_MATS[k], n = CLS[k].n, inp = [];
    if (t <= 4) { inp.push([LINES[a][t - 1], [8, 6, 4, 3][t - 1]], [LINES[b][t - 1], [6, 4, 3, 2][t - 1]]); }
    if (t === 3) inp.push(['32' + n + '1', 1]);
    if (t === 4) inp.push(['32' + n + '2', 1]);
    if (t === 5) inp.push([t5, 2], ['32' + n + '3', 1], [LINES[a][3], 2]);
    if (t === 6) inp.push([t5, 4], ['32' + n + '3', 2], ['4002', 1]);
    if (k === 'CASTER') inp.push(['rn' + t, 20]);
    act('crafting', { id: 'g_' + CLS[k].key + t, lv: CRAFT_REQ[t], time: [3, 4, 5, 6, 8, 10][t - 1], xp: [15, 40, 90, 180, 400, 900][t - 1], out: ['g_' + CLS[k].key + t, 1], in: inp, gold: [100, 500, 2000, 8000, 30000, 100000][t - 1], cat: CLS[k].name });
  }
  // 彈藥加工（梅沃爾 Fletching）：先做半成品（彈殼／弩矢桿），再組成彈藥；槍弩分開使用彈藥與弩矢
  item('fl_case', '蝕刻彈彈殼', 'act16side_token_bolt', 1, 1, 'mat', { desc: '彈藥的半成品（比照梅沃爾 Arrow Shafts）。在彈藥加工製作。' });
  item('fl_shaft', '機械零件', 'act12d0_token_components', 1, 1, 'mat', { desc: '弩矢的半成品（比照梅沃爾 Headless Bolts）。在彈藥加工製作。' });
  item('fl_string', '褐素纖維', 'MTL_SL_XW', 2, 6, 'mat', { desc: '用亞麻編成的弩弦（比照梅沃爾 Bowstring），在模組工坊製作，用來組裝弩。' });
  act('fletching', { id: 'fl_case', lv: 1, time: 1, xp: 1, out: ['fl_case', 15], in: [['30061', 1]], cat: '半成品' });
  act('fletching', { id: 'fl_shaft', lv: 10, time: 1, xp: 3, out: ['fl_shaft', 10], in: [['30061', 1], ['30041', 1]], cat: '半成品' });
  act('crafting', { id: 'fl_string', lv: 5, time: 2, xp: 8, out: ['fl_string', 1], in: [['crop2', 1]], cat: '材料' });
  const AMMO = [
    ['am1', '制式蝕刻彈', 'equip/uniequip_002_aprl', 1, 8, [['30011', 1]], 5],
    ['am2', '圖利斯卡亞炮彈', 'item/main16_dud', 15, 15, [['3112', 1]], 10],
    ['am3', '破牆榴彈', 'equip/uniequip_002_ash', 30, 24, [['30031', 2]], 16],
    ['am4', '輕機槍彈鏈', 'equip/uniequip_002_tachak', 45, 34, [['30042', 1], ['30032', 1]], 24],
    ['am5', '「律外」特種彈', 'equip/uniequip_002_phenxi', 60, 46, [['30043', 1], ['30052', 1]], 34],
    ['am6', '刺針式合金爆破彈', 'equip/uniequip_003_ash', 75, 60, [['30043', 2], ['30083', 1], ['rn3', 2]], 46],
  ];
  AMMO.forEach(([id, n, ic, lv, rstr, inp, xp], i) => {
    // 售價讓每小時淨收入落在同等級其他技能的中段（梅沃爾箭矢單價很低，主要用途是自己作戰消耗）
    item(id, n, ic, Math.min(6, i + 1), [1, 2, 3, 4, 6, 14][i], 'gear', { ammo: 'arrow', gear: { slot: 'quiver', tier: i + 1, req: lv, skill: 'ranged', rstr }, desc: '彈藥：遠程力量 +' + rstr + '。搭配狙擊模組（槍械）使用，每次攻擊消耗 1 發（整組放入彈藥欄）。' });
    act('fletching', { id, lv, time: 2, xp, out: [id, 15], in: [['fl_case', 15], ...inp], cat: '彈藥' });
  });
  // 弩矢（梅沃爾 Bolts）：只能搭配弩使用；同階遠程力量較高、每次只產出 10 發、材料較貴
  [['bo1', '制式弩矢', 'uniequip_002_meteo', 10, 10, [['30012', 1]], 8],
   ['bo2', '穿甲弩矢', 'uniequip_002_kroos2', 25, 19, [['3112', 1], ['30012', 1]], 14],
   ['bo3', '爆裂弩矢', 'uniequip_002_jesica', 40, 30, [['30042', 1], ['30032', 1]], 22],
   ['bo4', '源石弩矢', 'uniequip_002_archet', 55, 42, [['30043', 1], ['rn2', 2]], 31],
   ['bo5', '高能弩矢', 'uniequip_002_fartth', 70, 57, [['30043', 2], ['30053', 1]], 42],
   ['bo6', '深海特製弩矢', 'uniequip_003_archet', 85, 75, [['30044', 1], ['rn4', 2]], 58]].forEach(([id, n, ic, lv, rstr, inp, xp], i) => {
    item(id, n, 'equip/' + ic, Math.min(6, i + 1), [2, 3, 5, 7, 10, 20][i], 'gear', { ammo: 'bolt', gear: { slot: 'quiver', tier: i + 1, req: lv, skill: 'ranged', rstr }, desc: '弩矢：遠程力量 +' + rstr + '。只能搭配弩使用，每次攻擊消耗 1 發（整組放入彈藥欄）。' });
    act('fletching', { id, lv, time: 2.5, xp, out: [id, 10], in: [['fl_shaft', 10], ...inp], cat: '弩矢' });
  });
  // 弩（梅沃爾 Crossbows）：遠程主武器，使用弩矢；遠程力量高於同階狙擊模組，但攻擊間隔 +8%
  [['cb1', '輕型手弩', 'swllow', '灰喉', 8, [['30041', 8]]],
   ['cb2', '連發弩', 'bluep', '藍毒', 22, [['30042', 6], ['3112', 4]]],
   ['cb3', '獵弩', 'milu', '守林人', 38, [['30042', 10], ['30032', 4]]],
   ['cb4', '重弩', 'poca', '早露', 52, [['30043', 6], ['30052', 4]]],
   ['cb5', '月蝕弩', 'lunacu', '子月', 68, [['30044', 3], ['30053', 4]]],
   ['cb6', '遠牙長弩', 'fartth', '遠牙', 82, [['30044', 6], ['30083', 4], ['rn4', 15]]]].forEach(([id, n, ic, op, lv, inp], i) => {
    const t = i + 1;
    item(id, n, 'equip/' + (t === 6 ? 'uniequip_003_' : 'uniequip_002_') + ic, t, [25, 120, 450, 1700, 5500, 17000][i], 'gear', { gear: { slot: 'weapon', style: 'ranged', tier: t, req: EQUIP_REQ[t], skill: 'ranged', acc: 10 + t * 16, rstr: 10 + t * 15, spd: -8, ammo: 'bolt' }, desc: '弩：使用弩矢（原型：' + op + '的模組；比照梅沃爾弩）。攻擊間隔 +8%。' });
    act('fletching', { id, lv, time: 4, xp: [24, 60, 115, 200, 320, 500][i], out: [id, 1], in: [['fl_string', 1], ...inp], cat: '弩' });
  });
  // 投擲武器（梅沃爾 Throwing Knives）：遠程主武器，不需要也不會消耗彈藥，數值低於槍弩＋彈藥
  [['tk1', '制式飛刀', 'uniequip_002_ethan', 5, [['30041', 10], ['30061', 5]]],
   ['tk2', '迴旋飛刃', 'uniequip_002_sleach', 20, [['30042', 8], ['3112', 6]]],
   ['tk3', '鉤索飛爪', 'uniequip_002_snsant', 35, [['30042', 12], ['30032', 6]]],
   ['tk4', '投擲匕首組', 'uniequip_002_spuria', 50, [['30043', 8], ['30052', 6]]],
   ['tk5', '深海投叉', 'uniequip_002_glady', 65, [['30044', 4], ['30053', 6]]],
   ['tk6', '狼主飛刃', 'uniequip_002_texas2', 80, [['30044', 8], ['30083', 4], ['rn4', 20]]]].forEach(([id, n, ic, lv, inp], i) => {
    const t = i + 1;
    item(id, n, 'equip/' + ic, t, [20, 100, 400, 1500, 5000, 15000][i], 'gear', { gear: { slot: 'weapon', style: 'ranged', tier: t, req: EQUIP_REQ[t], skill: 'ranged', acc: 8 + t * 14, rstr: Math.round(8 + t * 13 + [8, 15, 24, 34, 46, 60][i] * 0.7), noAmmo: true }, desc: '投擲武器：不使用彈藥（比照梅沃爾飛刀）。' });
    act('fletching', { id, lv, time: 4, xp: [20, 50, 100, 180, 300, 480][i], out: [id, 1], in: inp, cat: '投擲武器' });
  });
  // 紀念章（梅沃爾 Urns：工藝製作，再以聖化術式加持，收容後得到大量指揮點數）
  item('urn1', '巡展紀念章', 'act1arkhub_token_seal', 3, 250, 'mat', { desc: '尚未加持的紀念章（比照梅沃爾 Small Urn）。以非戰鬥源石技藝「聖化術式 I」加持。' });
  item('urn1e', '陳小姐紀念獎牌', 'act12side_point_cmemomedal', 4, 500, 'bone', { prayer: 300, cmdXp: 300, desc: '加持過的紀念章（比照梅沃爾 Small Urn (Enchanted)）。收容後得到 300 指揮點數。' });
  item('urn2', '數據黑盒', 'act1bossrush_token_relic', 4, 550, 'mat', { desc: '尚未加持的紀念物（比照梅沃爾 Medium Urn）。以非戰鬥源石技藝「聖化術式 II」加持。' });
  item('urn2e', '魂靈書籤', 'rogue_4_token_bp', 5, 1100, 'bone', { prayer: 1000, cmdXp: 1000, desc: '加持過的紀念物（比照梅沃爾 Medium Urn (Enchanted)）。收容後得到 1,000 指揮點數。' });
  act('crafting', { id: 'urn1', lv: 50, time: 3, xp: 50, out: ['urn1', 1], in: [['30032', 1], ['ash', 15]], cat: '紀念章' });
  act('crafting', { id: 'urn2', lv: 85, time: 3, xp: 105, out: ['urn2', 1], in: [['30032', 1], ['ash', 25]], cat: '紀念章' });  JEWELRY.forEach(([id, , , , lv, , inp, gold]) => act('crafting', { id, lv, time: 4, xp: Math.round(10 + lv * lv / 8), out: [id, 1], in: inp, gold, cat: '首飾' }));
  // 源石精煉（符文）
  RUNES.forEach(([id], i) => act('refining', { lv: [1, 5, 15, 30, 50, 70][i], time: 2.5, xp: [5, 7, 10, 15, 22, 32][i], out: [id, 1], in: [['3141', 1]], multi: true, cat: '結晶' }));
  // 法杖（梅沃爾元素法杖／秘儀法杖）：源石技藝主武器，施法時指定結晶不消耗；傷害低於術師模組
  [['st1', '烈焰之杖', 'uniequip_002_skfire', 10, ['rn1'], [['3141', 40], ['30032', 3]]],
   ['st2', '山羊頭骨杖', 'uniequip_002_amgoat', 25, ['rn2'], [['3141', 80], ['30042', 4]]],
   ['st3', '雷霆之杖', 'uniequip_002_leizi', 40, ['rn3'], [['3141', 150], ['30033', 4]]],
   ['st4', '雙生秘儀杖', 'uniequip_002_absin', 55, ['rn1', 'rn2'], [['3141', 250], ['30043', 4], ['rn3', 50]]],
   ['st5', '星輝秘儀杖', 'uniequip_002_pasngr', 70, ['rn2', 'rn3'], [['3141', 400], ['30044', 2], ['rn4', 60]]],
   ['st6', '黃昏秘儀杖', 'uniequip_002_dusk', 85, ['rn3', 'rn4'], [['3141', 600], ['30115', 1], ['rn5', 80]]]].forEach(([id, n, ic, lv, free, inp], i) => {
    const t = i + 1;
    item(id, n, 'equip/' + ic, t, [30, 150, 500, 1800, 6000, 18000][i], 'gear', { gear: { slot: 'weapon', style: 'magic', tier: t, req: EQUIP_REQ[t], skill: 'arts', acc: 8 + t * 12, mdmg: t * 3, freeRunes: free }, desc: '法杖：施法時不消耗' + free.map(r => I[r].name).join('、') + '（比照梅沃爾' + (free.length > 1 ? '秘儀' : '元素') + '法杖）。' });
    act('refining', { id, lv, time: 4, xp: [25, 60, 120, 210, 340, 520][i], out: [id, 1], in: inp, cat: '法杖' });
  });
  // 複合結晶（梅沃爾：精煉等級 10～60，原料為 1 源石碎片＋兩種結晶各 2 個）
  COMBOS.forEach(([id, , , a, b, lv], i) => act('refining', { lv, time: 2.5, xp: [24, 28, 32, 36, 40, 44][i], out: [id, 1], in: [['3141', 1], [a, 2], [b, 2]], multi: true, cat: '複合結晶' }));
  // 術師裝備（梅沃爾 Wizard 套裝：學徒／熟練／專家各 4 件；本作放在四個模組欄位，提供術式傷害加成）
  const WIZ = [['wz_hat', '兜帽', 'support'], ['wz_boot', '靴', 'vanguard'], ['wz_bot', '下襬', 'special'], ['wz_robe', '法袍', 'armor']];
  const WIZ_IC = [['mint', 'pudd', 'greyy', 'beewax'], ['tomimi', 'sntlla', 'iris', 'delphn'], ['lin', 'heyak', 'lionhd', 'billro']];
  const WIZ_OP = [['薄綠', '布丁', '格雷伊', '蜜蠟'], ['特米米', '寒檀', '愛麗絲', '戴菲恩'], ['林', '霍爾海雅', '萊恩哈特', '卡涅利安']];
  ['學徒', '熟練', '專家'].forEach((tn, k) => WIZ.forEach(([id, pn, slot], j) => {
    const t = [1, 3, 5][k], lv = [[1, 4, 7, 11], [35, 39, 43, 47], [65, 69, 73, 77]][k][j];
    const st = slot === 'support' ? { acc: [8, 22, 40][k], mdmg: [1, 2, 4][k] } : slot === 'armor' ? { def: [16, 40, 72][k], mdmg: [2, 4, 6][k] } : slot === 'special' ? { def: [8, 22, 40][k], mdmg: [1, 3, 5][k] } : { def: [5, 14, 26][k], mdmg: [1, 2, 3][k] };
    const iid = id + (k + 1);
    item(iid, tn + '術師' + pn, 'equip/uniequip_002_' + WIZ_IC[k][j], t, [10, 150, 1500][k], 'gear', { gear: Object.assign({ slot, tier: t, req: [1, 40, 70][k], skill: 'arts', wiz: true }, st), desc: '術師裝備（原型：' + WIZ_OP[k][j] + '的模組；比照梅沃爾' + ['Acolyte', 'Adept', 'Expert'][k] + ' Wizard 套裝）。' });
    act('refining', { id: iid, lv, time: 3, xp: [[11, 14, 17, 21], [60, 64, 68, 72], [140, 144, 148, 152]][k][j], out: [iid, 1], in: [['rn' + (k + 1), [20, 50, 100][k]]].concat(k ? [[['30032', '30033'][k - 1], [3, 5][k - 1]]] : []), cat: '術師裝備' });
  }));
  // 醫療部藥劑（草藥學）
  // 梅沃爾：每次 2 秒、所有階級材料與經驗相同；產出階級依該合劑的精通等級
  POTIONS.forEach(([t, , , lv, herb, sec, , , , scope, xp]) => act('pharmacy', { id: 'pot_' + t, pot: t, lv, time: 2, xp, out: ['pot_' + t + '1', 1], in: [[herb, t === 'herbpot' ? 3 : 1], ...sec], cat: scope === 'combat' ? '作戰合劑' : '技能合劑' }));
  // 製造站
  act('factory', { lv: 1, time: 6, xp: 10, out: ['3003', 1] });
  act('factory', { lv: 5, time: 4, xp: 6, out: ['2001', 1] });
  act('factory', { lv: 10, time: 5, xp: 12, out: ['3141', 3], in: [['30012', 1]] }); // 照原作：製造站可用固源岩製造源石碎片
  act('factory', { lv: 18, time: 6, xp: 14, out: ['2002', 1] });
  act('factory', { lv: 25, time: 8, xp: 30, out: ['7001', 1], in: [['3003', 2], ['30062', 1]] });
  act('factory', { lv: 35, time: 9, xp: 28, out: ['2003', 1] });
  act('factory', { lv: 55, time: 12, xp: 50, out: ['2004', 1] });
  act('factory', { lv: 75, time: 20, xp: 200, out: ['32001', 1], in: [['3003', 10], ['30014', 1]] });
  // 貿易站：訂單價值為赤金售價的 1.5～2.4 倍；赤金由製造站免費產出，故不可讓這條鏈遠高於梅沃爾式技能收入
  [[1, 2, 1000, 8, 12], [20, 3, 1600, 10, 20], [40, 4, 2300, 12, 30], [60, 6, 3600, 15, 48], [80, 8, 5200, 18, 70], [90, 10, 6800, 20, 90], [99, 12, 8400, 22, 115]]
    .forEach(([lv, g, money, t, xp], i) => act('trade', { id: 'order' + (i + 1), name: '赤金訂單 ×' + g, icon: P('item/GOLD'), lv, time: t, xp, out: ['GOLD', Math.round(g * 40 * (1.5 + 0.15 * i))], in: [['3003', g]], orundum: lv >= 80 ? [0.1, 20] : null }));
  // 公開招募
  act('recruit', { id: 'rec1', name: '公開招募', icon: P('item/TKT_RECRUIT'), lv: 1, time: 30, xp: 40, out: ['OP', 1], in: [['7001', 1]], w: [80, 18, 2, 0] });
  act('recruit', { id: 'rec1b', name: '加急公開招募', icon: P('item/TKT_RECRUIT'), lv: 20, time: 40, xp: 85, out: ['OP', 1], in: [['7001', 2]], w: [55, 35, 9, 1] });
  act('recruit', { id: 'rec2', name: '高級資深招募', icon: P('item/TKT_RECRUIT'), lv: 40, time: 60, xp: 150, out: ['OP', 1], in: [['7001', 3]], w: [35, 45, 17, 3] });
  act('recruit', { id: 'rec3', name: '頂級資深招募', icon: P('item/TKT_RECRUIT'), lv: 70, time: 90, xp: 330, out: ['OP', 1], in: [['7001', 5]], w: [15, 45, 32, 8] });

  // ═════ 情報蒐集（盜竊）═════
  const SEEDS_LOW = ['seed_crop1', 'seed_herb1', 'seed_crop6', 'seed_herb6', 'seed_crop2', 'seed_herb2'];
  const SEEDS_MID = ['seed_crop3', 'seed_herb3', 'seed_tree1', 'seed_tree4', 'seed_crop4', 'seed_crop7', 'seed_herb7'];
  const SEEDS_HIGH = ['seed_herb4', 'seed_crop5', 'seed_herb5', 'seed_tree2', 'seed_tree5', 'seed_tree3', 'seed_tree6', 'seed_crop8', 'seed_herb8', 'seed_tree7'];
  // 對象專屬掉落（梅沃爾：每個對象各有專屬物品；第一個對象沒有，比照 Man）
  item('nu_iron', '工廠鐵片', 'act15d0_token_ironSheet', 3, 0, 'misc', { use: 'purse', goldR: [400, 1500], desc: '囚犯之間流通的「貨幣」。在倉庫中使用：換成 400～1,500 龍門幣。普通囚犯的專屬掉落。' });
  item('nu_spirit', '新釀烈刀子', 'act23side_token_spirit', 4, 1800, 'loot', { desc: '玉門特產的高純度烈酒。打手的專屬掉落，可賣出換取龍門幣。' });
  item('nu_fire', '狂歡煙花桶', 'randomMaterial_act38side', 4, 0, 'misc', { use: 'openChest', desc: '可在倉庫中打開，獲得隨機材料。禮花零售商的專屬掉落。' });
  item('nu_compass', '鏽蝕的羅盤', 'act17side_token_compass', 4, 3500, 'loot', { desc: '舊時代伊比利亞航海者的羅盤。流浪馴獸師的專屬掉落。' });
  item('nu_key', '制式器械零件', 'act12mini_token_component', 5, 6000, 'loot', { desc: '騎士團淘汰的武器零件，在卡西米爾的連鎖超市可以回收。無名獨立騎士的專屬掉落。' });
  item('nu_aid', '應急救援包', 'randomMaterial_act46side', 5, 0, 'misc', { use: 'openChest', desc: '可在倉庫中打開，獲得隨機材料。灰尾的專屬掉落。' });
  item('nu_tea', '罐裝晌午茶', 'act15side_token_tea', 5, 9000, 'loot', { desc: '尚蜀的特色罐裝飲料。山海眾散兵的專屬掉落。' });
  item('nu_coin', '賞金獵人金幣', '1stact', 6, 0, 'misc', { use: 'purse', goldR: [8000, 25000], desc: '賞金獵人迷信的幸運金幣。在倉庫中使用：換成 8,000～25,000 龍門幣。重犯的專屬掉落。' });
  // 區域專屬掉落（梅沃爾：每件 1/500，精通池 95% 時 ×3）
  item('au_medal', '終極企鵝勳章', 'act5d0_point_medal', 5, 4000, 'loot', { desc: '由大帝本人頒發的純金勳章。龍門外環的區域專屬掉落。' });
  item('raid_crate', '演習補給箱', 'randomMaterial_1', 4, 0, 'misc', { use: 'openChest', desc: '可在倉庫中打開，獲得隨機材料。突襲演習商店購買。' });
  item('au_crate', '羅德島補給箱', 'itempack_main_1', 4, 0, 'misc', { use: 'openChest', desc: '可在倉庫中打開，獲得隨機材料。敘拉古街區的區域專屬掉落。' });
  item('au_model', '騎士領紀念模型', 'act13side_token_model', 5, 8000, 'loot', { desc: '騎士之國的縮影。卡西米爾荒野的區域專屬掉落。' });
  item('au_purse', '「神秘動物的口袋」', 'randomMaterial_message4', 5, 0, 'misc', { use: 'purse', goldR: [5000, 20000], desc: '毛茸茸的背包口袋。在倉庫中使用：換成 5,000～20,000 龍門幣。暗巷黑市的區域專屬掉落。' });
  // [圖, 名稱, 等級, 經驗, 察覺（比照梅沃爾同等級對象）, 龍門幣上限, 一般掉落, 專屬掉落, 區域]
  item('nu_ticket', '薪水票', 'act10mini_token_ticket', 3, 1200, 'loot', { desc: '監獄裡流通的薪水票。射手囚犯的專屬掉落，可賣出換取龍門幣。' });
  item('nu_tape', '舊磁帶', 'act54side_token_tape', 4, 2500, 'loot', { desc: '錄著不明內容的舊磁帶。不法分子的專屬掉落。' });
  item('nu_record', '腐蝕的伊比利亞唱片', 'act18d3_token_record', 4, 5000, 'loot', { desc: '被海水泡過的唱片。潛水員的專屬掉落。' });
  item('nu_stone', '耶拉岡德之石', 'act14side_token_stone', 5, 15000, 'loot', { desc: '謝拉格聖山的石頭。碼頭水手的專屬掉落。' });
  const NPCS = [
    ['enemy_4005_musqrl', '鼷獸補給員', 1, 5, 110, 10, [...SEEDS_LOW.slice(0, 2), 'lt1'], null, 'ia1'],
    ['enemy_1116_liprr', '普通囚犯', 6, 9, 140, 25, [...SEEDS_LOW, 'lt1', 'lt2'], 'nu_iron', 'ia1'],
    ['enemy_1056_ganwar', '打手', 12, 14, 220, 45, [...SEEDS_LOW, 'lt2', 'bone1'], 'nu_spirit', 'ia1'],
    ['enemy_10032_cnvsnp', '禮花零售商', 20, 22, 265, 80, [...SEEDS_LOW, 'seed_crop3', 'lt3'], 'nu_fire', 'ia2'],
    ['enemy_10044_wintun', '咸鱗汁推薦者', 30, 32, 300, 120, [...SEEDS_MID, 'lt3', 'lt4'], 'garum', 'ia2'],
    ['enemy_1055_ganman', '西西里人', 40, 44, 420, 180, [...SEEDS_MID, 'lt4', 'lt5'], 'nest', 'ia2'],
    ['enemy_7074_xbtamr', '流浪馴獸師', 50, 58, 450, 250, [...SEEDS_MID, 'seed_herb4', 'lt5', 'lt6'], 'nu_compass', 'ia3'],
    ['enemy_1099_nbkght', '無名獨立騎士', 60, 75, 480, 340, [...SEEDS_HIGH, 'lt6', 'lt7'], 'nu_key', 'ia3'],
    ['enemy_1060_emouse', '灰尾', 70, 95, 600, 460, [...SEEDS_HIGH, 'lt7', 'lt8'], 'nu_aid', 'ia4'],
    ['enemy_1296_ymknif', '山海眾散兵', 80, 120, 715, 600, [...SEEDS_HIGH, 'lt8', 'lt9'], 'nu_tea', 'ia4'],
    ['enemy_1121_lifbos', '重犯', 90, 150, 820, 800, [...SEEDS_HIGH, 'lt9'], 'nu_coin', 'ia4'],
    // 比照梅沃爾對象數補齊（新對象排在原有 id 之後，介面依等級排序）
    ['enemy_1117_liiprr', '射手囚犯', 16, 18, 200, 55, [...SEEDS_LOW, 'lt2'], 'nu_ticket', 'ia1'],
    ['enemy_1159_swfmob', '不法分子', 25, 27, 280, 100, [...SEEDS_LOW, 'lt3'], 'nu_tape', 'ia2'],
    ['enemy_1158_divman', '潛水員', 45, 50, 440, 210, [...SEEDS_MID, 'lt4', 'lt5'], 'nu_record', 'ia2'],
    ['enemy_1160_hvyslr', '碼頭水手', 85, 135, 760, 700, [...SEEDS_HIGH, 'lt8', 'lt9'], 'nu_stone', 'ia4'],
  ];
  NPCS.forEach(([ic, n, lv, xp, per, gold, loot, unique, area], i) => act('intel', { id: 'npc' + (i + 1), name: n, icon: P('enemy/' + ic), lv, time: 3, xp, per, gold, loot, unique, area, out: ['NPC', 1], maxHit: Math.round(15 + lv * 2.2) })); // 梅沃爾：偷竊失敗會受到對象最大傷害以內的傷害
  A.intel.sort((a, b) => a.lv - b.lv);
  const INTEL_AREAS = [
    { id: 'ia1', name: '龍門外環', lv: 1, uniques: ['au_medal'] },
    { id: 'ia2', name: '敘拉古街區', lv: 20, uniques: ['au_crate'] },
    { id: 'ia3', name: '卡西米爾荒野', lv: 50, uniques: ['au_model'] },
    { id: 'ia4', name: '暗巷黑市', lv: 70, uniques: ['au_purse', 'lt10'] },
  ];
  // 塔羅占卜（梅沃爾 Astrology）：本體 11 個星座＋發現地圖擴充 1 個（對應製造站／貿易站），共 12 個。
  // 方舟只有 8 張塔羅牌圖，另外 4 個以「逆位」呈現（圖示倒置）。
  // 每個牌陣 6 顆星：一般星於精通 1/40/80 解鎖、最多 8 級（流光之沙 10×2^n）；特殊星於精通 20/60/99 解鎖、最多 5 級（事相結晶 50×2^n）。
  const sk2 = (a, b, k) => Object.assign({ [k + ':' + a]: 1 }, b ? { [k + ':' + b]: 1 } : {});
  const TAROT = [
    ['tarot1', '節制', 1, 0, 1, 5, ['salvage', 'farming'],
      [['廢墟回收、苗圃種植經驗 +{v}%', sk2('salvage', 'farming', 'xp')], ['廢墟回收、苗圃種植精通經驗 +{v}%', sk2('salvage', 'farming', 'mxp')], ['廢墟回收、苗圃種植雙倍機率 +{v}%', sk2('salvage', 'farming', 'dbl')]],
      [['回收找到進貨通行證機率 +{v}%', { nestP: 1 }], ['苗圃收成數量 +{v}%', { farmYield: 1 }], ['回收 Lv 68 以上的物資時 {v}% 機率得到流光之沙', { dustSalvage: 1 }]]],
    ['tarot2', '倒吊人', 2, 0, 10, 13, ['attack', 'workshop'],
      [['命中 +{v}%、攻擊經驗 +{v}%', { acc: 1, 'xp:attack': 1 }], ['加工站經驗、精通經驗 +{v}%', { 'xp:workshop': 1, 'mxp:workshop': 1 }], ['加工站雙倍機率 +{v}%', { 'dbl:workshop': 1 }]],
      [['隱藏攻擊等級 +{v}', { 'hid:attack': 1 }], ['加工站間隔 −{v}%', { 'int:workshop': 1 }], ['最大傷害的 {v}% 加到最小傷害', { minHitPct: 1 }]]],
    ['tarot3', '隱者', 3, 0, 20, 21, ['hunting', 'power'],
      [['釣魚、發電站經驗 +{v}%', sk2('hunting', 'power', 'xp')], ['釣魚、發電站精通經驗 +{v}%', sk2('hunting', 'power', 'mxp')], ['釣魚、發電站雙倍機率 +{v}%', sk2('hunting', 'power', 'dbl')]],
      [['釣魚特殊收穫機率 +{v}%', { fishSp: 1 }], ['釣魚、發電站間隔 −{v}%', sk2('hunting', 'power', 'int')], ['發電時 {v}% 機率得到隨機源石結晶', { gemPower: 1 }]]],
    ['tarot4', '星', 4, 0, 30, 29, ['strength', 'mining'],
      [['命中 +{v}%、強度經驗 +{v}%', { acc: 1, 'xp:strength': 1 }], ['源石採掘經驗、精通經驗 +{v}%', { 'xp:mining': 1, 'mxp:mining': 1 }], ['源石採掘雙倍機率 +{v}%', { 'dbl:mining': 1 }]],
      [['隱藏強度等級 +{v}、近戰力量加成 +{v}%', { 'hid:strength': 1, eqStr: 1 }], ['採掘時找到源石結晶機率 +{v}%', { gemP: 1 }], ['採掘時 {v}% 機率額外 +1', { 'plusP:mining': 1 }]]],
    ['tarot5', '教宗', 5, 0, 40, 37, ['hitpoints', 'cooking'],
      [['命中 +{v}%、生命經驗 +{v}%', { acc: 1, 'xp:hitpoints': 1 }], ['宿舍炊事經驗、精通經驗 +{v}%', { 'xp:cooking': 1, 'mxp:cooking': 1 }], ['宿舍炊事雙倍機率 +{v}%', { 'dbl:cooking': 1 }]],
      [['宿舍炊事間隔 −{v}%', { 'int:cooking': 1 }], ['吸血 +{v}%', { lifesteal: 1 }], ['料理回復量 +{v}%、進食時料理保留機率 +{v}%', { foodHeal: 1, foodPres: 1 }]]],
    ['tarot6', '力量', 6, 0, 45, 41, ['factory', 'trade'],
      [['製造站、貿易站經驗 +{v}%', sk2('factory', 'trade', 'xp')], ['製造站材料保留 +{v}%', { 'pres:factory': 1 }], ['製造站、貿易站精通經驗 +{v}%', sk2('factory', 'trade', 'mxp')]],
      [['貿易站訂單龍門幣 +{v}%', { tradeGold: 1 }], ['製造站間隔 −{v}%', { 'int:factory': 1 }], ['製造站、貿易站雙倍機率 +{v}%', sk2('factory', 'trade', 'dbl')]]],
    ['tarot7', '魔術師', 7, 0, 50, 45, ['ranged', 'fletching'],
      [['命中 +{v}%、狙擊經驗 +{v}%', { acc: 1, 'xp:ranged': 1 }], ['彈藥加工經驗、精通經驗 +{v}%', { 'xp:fletching': 1, 'mxp:fletching': 1 }], ['彈藥加工雙倍機率 +{v}%', { 'dbl:fletching': 1 }]],
      [['隱藏狙擊等級 +{v}、遠程力量加成 +{v}%', { 'hid:ranged': 1, eqRstr: 1 }], ['彈藥保留 +{v}%', { ammoPres: 1 }], ['彈藥加工時 {v}% 機率額外 +1', { 'plusP:fletching': 1 }]]],
    ['tarot8', '戰車', 8, 0, 60, 53, ['arts', 'refining'],
      [['命中 +{v}%、源石技藝經驗 +{v}%', { acc: 1, 'xp:arts': 1 }], ['源石精煉經驗、精通經驗 +{v}%', { 'xp:refining': 1, 'mxp:refining': 1 }], ['源石精煉雙倍機率 +{v}%', { 'dbl:refining': 1 }]],
      [['隱藏源石技藝等級 +{v}、術式傷害加成 +{v}%', { 'hid:arts': 1, eqMdmg: 1 }], ['非戰鬥源石技藝結晶保留 +{v}%', { runePresAlt: 1 }], ['精煉結晶時 {v}% 機率額外得到隨機結晶', { elemP: 1 }]]],
    ['tarot9', '隱者（逆位）', 3, 1, 70, 61, ['intel', 'training'],
      [['情報蒐集、戰術演習經驗 +{v}%', sk2('intel', 'training', 'xp')], ['情報蒐集、戰術演習精通經驗 +{v}%', sk2('intel', 'training', 'mxp')], ['情報蒐集雙倍機率 +{v}%', { 'dbl:intel': 1 }]],
      [['情報蒐集、戰術演習間隔 −{v}%', sk2('intel', 'training', 'int')], ['戰術演習龍門幣 +{v}%', { trainGold: 1 }], ['情報蒐集隱匿值 +{v}', { stealth: 10 }]]],
    ['tarot10', '戰車（逆位）', 8, 1, 80, 69, ['defence', 'bounty'],
      [['隱藏防禦等級 +{v}、防禦經驗 +{v}%', { 'hid:defence': 1, 'xp:defence': 1 }], ['懸賞經驗 +{v}%', { 'xp:bounty': 1 }], ['作戰龍門幣 +{v}%', { gold: 1 }]],
      [['合約賞金 +{v}%', { slayCoin: 1 }], ['在懸賞區域作戰時傷害 +{v}%', { slayAreaDmg: 1 }], ['反彈傷害 +{v}%', { reflect: 1 }]]],
    ['tarot11', '教宗（逆位）', 5, 1, 90, 77, ['command', 'crafting'],
      [['指揮經驗 +{v}%', { 'xp:command': 1 }], ['模組工坊經驗、精通經驗 +{v}%', { 'xp:crafting': 1, 'mxp:crafting': 1 }], ['模組工坊雙倍機率 +{v}%', { 'dbl:crafting': 1 }]],
      [['模組工坊間隔 −{v}%', { 'int:crafting': 1 }], ['模組工坊時 {v}% 機率額外 +1', { 'plusP:crafting': 1 }], ['指揮點數保留機率 +{v}%', { prayPres: 1 }]]],
    ['tarot12', '魔術師（逆位）', 7, 1, 95, 85, ['pharmacy', 'summon'],
      [['醫療部藥劑、召喚協議經驗 +{v}%', sk2('pharmacy', 'summon', 'xp')], ['醫療部藥劑、召喚協議精通經驗 +{v}%', sk2('pharmacy', 'summon', 'mxp')], ['醫療部藥劑、召喚協議雙倍機率 +{v}%', sk2('pharmacy', 'summon', 'dbl')]],
      [['醫療部藥劑、召喚協議間隔 −{v}%', sk2('pharmacy', 'summon', 'int')], ['合劑次數保留機率 +{v}%', { potPres: 1 }], ['召喚協議次數保留機率 +{v}%', { famPres: 1 }]]],
  ];
  const TAROT_STD_ML = [1, 40, 80], TAROT_UQ_ML = [20, 60, 99], TAROT_UNIQUE = [];
  TAROT.forEach(([id, name, card, rev, lv, xp, skills, std, uq]) => act('tarot', { id, name, icon: P('item/tarot_' + card), rev: !!rev, lv, time: 3, xp, out: ['stardust', 1], skills, std, uq }));
  // ═════ 戰術演習（敏捷）═════
  // 每格兩個選擇；mods 為永久被動
  const OBST = [
    [['TR-2 定向瞄準', 'tr_02', 5, 8, 20, { 'int:salvage': 3 }, [['30061', 20]]], ['TR-4 小隊先鋒', 'tr_04', 5, 8, 20, { 'int:mining': 3 }, [['30011', 20]]]],
    [['TR-1 戰地醫療', 'tr_01', 6, 14, 30, { 'regen': 15 }, [['food1', 10]]], ['TR-7 戰鬥技巧', 'tr_07', 6, 14, 30, { 'xp:cooking': 5 }, [['30021', 30]]]],
    [['TR-3 精確打擊', 'tr_03', 7, 20, 45, { 'acc': 4 }, [['30062', 20]]], ['TR-6 範圍殺傷', 'tr_06', 7, 20, 45, { 'maxhit': 3 }, [['30042', 20]]]],
    [['源石冰晶地帶', 'main_06-11', 8, 28, 70, { 'int:hunting': 4, 'xp:hunting': 3 }, [['3112', 30]]], ['龍門城區', 'main_05-02', 8, 28, 70, { 'stealth': 8 }, [['30022', 20]]]],
    [['龍門近衛局訓練場', 'act12side_s04', 9, 36, 100, { 'eva': 5 }, [['30013', 10]]], ['萊茵生命實驗室', 'act25side_tr01', 9, 36, 100, { 'pres:pharmacy': 5, 'xp:pharmacy': 3 }, [['30023', 10]]]],
    [['企鵝物流倉庫', 'main_02-04', 10, 46, 140, { 'gold': 8 }, [['3003', 15]]], ['羅德島甲板', 'main_07-02', 10, 46, 140, { 'xpAll': 3, 'int:training': -3 }, [['30053', 10]]]],
    [['卡西米爾賽場', 'act13d5_tr01', 11, 58, 190, { 'dr': 3 }, [['30043', 12]]], ['敘拉古暗巷', 'act38side_ex04', 11, 58, 190, { 'stealth': 12, 'gold': -3 }, [['30033', 12]]]],
    [['炎國山道', 'camp_r_11', 12, 70, 250, { 'dbl:all': 2 }, [['30014', 4]]], ['烏薩斯凍原', 'main_08-01', 12, 70, 250, { 'hp': 60 }, [['30044', 4]]]],
    [['伊比利亞海岸', 'act17side_01', 13, 84, 320, { 'farmYield': 15, 'xp:farming': 5 }, [['30024', 4]]], ['薩爾貢岩漠', 'act17d0_tr01', 13, 84, 320, { 'masteryXP': 5 }, [['30054', 4]]]],
    [['切爾諾伯格', 'camp_01', 15, 110, 420, { 'xpAll': 5, 'maxhit': 3 }, [['30115', 2]]], ['卡茲戴爾', 'act33side_tr01', 15, 110, 420, { 'acc': 6, 'eva': 6 }, [['30135', 2]]]],
  ];
  // 每格選擇數比照梅沃爾本體（3、4、6、6、6、6、5、7、6、5，共 54 個）
  const OBST_EXTRA = [
    [['TR-5 掩體構築', 'tr_05', 5, 8, 20, { 'int:intel': 3 }, [['30031', 20]]]],
    [['TR-8 撤離路線', 'tr_08', 6, 14, 30, { 'int:fletching': 3 }, [['30041', 30]]], ['TR-9 據點防守', 'tr_09', 6, 14, 30, { 'xp:workshop': 5 }, [['30051', 30]]]],
    [['TR-10 狙擊陣地', 'tr_10', 7, 20, 45, { 'xp:fletching': 5, 'int:fletching': 2 }, [['30032', 20]]], ['TR-11 攔截作戰', 'tr_11', 7, 20, 45, { 'stealth': 6, 'xp:intel': 3 }, [['30052', 20]]], ['TR-12 法術支援', 'tr_12', 7, 20, 45, { 'xp:refining': 5, 'int:refining': 2 }, [['30012', 20]]], ['TR-13 醫療後撤', 'tr_13', 7, 20, 45, { 'regen': 25, 'eva': -2 }, [['30022', 20]]]],
    [['切爾諾伯格外圍', 'main_00-01', 8, 28, 70, { 'xp:salvage': 4, 'int:salvage': 2 }, [['3112', 30]]], ['龍門貧民區', 'main_01-07', 8, 28, 70, { 'gold': 5, 'stealth': -5 }, [['30062', 20]]], ['龍門下水道', 'main_01-12', 8, 28, 70, { 'int:mining': 4 }, [['30032', 20]]], ['近衛局大樓', 'main_02-08', 8, 28, 70, { 'acc': 3, 'eva': 2 }, [['30012', 20]]]],
    [['廢棄工業區', 'main_03-04', 9, 36, 100, { 'pres:workshop': 4, 'xp:workshop': 3 }, [['30063', 10]]], ['切城中心', 'main_03-08', 9, 36, 100, { 'pres:crafting': 4, 'xp:crafting': 3 }, [['30033', 10]]], ['龍門市中心', 'main_04-04', 9, 36, 100, { 'gold': 6, 'xp:trade': 3 }, [['30043', 10]]], ['天災信使營地', 'main_04-10', 9, 36, 100, { 'hp': 30, 'regen': 20 }, [['30053', 10]]]],
    [['烏薩斯學生自治團', 'main_05-10', 10, 46, 140, { 'xp:cooking': 5, 'pres:cooking': 5 }, [['30063', 15]]], ['龍門外環高速', 'main_06-04', 10, 46, 140, { 'dbl:all': 2, 'gold': -3 }, [['30023', 15]]], ['近衛局訓練營', 'main_07-11', 10, 46, 140, { 'maxhit': 4, 'acc': -2 }, [['30043', 15]]], ['羅德島艦橋', 'main_07-16', 10, 46, 140, { 'masteryXP': 3 }, [['30013', 15]]]],
    [['烏薩斯軍營', 'main_08-08', 11, 58, 190, { 'dr': 2, 'hp': 40 }, [['30063', 12]]], ['切城核心區', 'main_08-16', 11, 58, 190, { 'maxhit': 5, 'eva': -3 }, [['30023', 12]]], ['萊塔尼亞邊境', 'main_09-05', 11, 58, 190, { 'xp:refining': 5, 'pres:refining': 5 }, [['30053', 12]]]],
    [['維多利亞廢墟', 'main_09-15', 12, 70, 250, { 'xp:salvage': 5, 'xp:mining': 5 }, [['30064', 4]]], ['倫蒂尼姆地下', 'main_10-07', 12, 70, 250, { 'stealth': 15, 'xp:intel': 4 }, [['30034', 4]]], ['卡茲戴爾舊城', 'main_11-08', 12, 70, 250, { 'regen': 50, 'hp': 40 }, [['30024', 4]]], ['倫蒂尼姆核心', 'main_11-15', 12, 70, 250, { 'xp:summon': 5, 'pres:summon': 5 }, [['30054', 4]]], ['黎博利山林', 'camp_r_06', 12, 70, 250, { 'farmYield': 10, 'xp:farming': 3 }, [['30044', 4]]]],
    [['薩卡茲營地', 'main_12-06', 13, 84, 320, { 'acc': 5, 'maxhit': 2 }, [['30014', 4]]], ['盧西恩之塔', 'main_12-17', 13, 84, 320, { 'xp:pharmacy': 5, 'pres:pharmacy': 5 }, [['30064', 4]]], ['雷姆必拓礦坑', 'main_13-08', 13, 84, 320, { 'dbl:mining': 5, 'xp:mining': 3 }, [['30034', 4]]], ['巴別塔遺址', 'main_13-16', 13, 84, 320, { 'masteryXP': 4, 'gold': -4 }, [['30044', 4]]]],
    [['特里蒙塔', 'main_14-07', 15, 110, 420, { 'gold': 10, 'xpAll': 2 }, [['30125', 2]]], ['米諾斯神殿', 'main_14-15', 15, 110, 420, { 'eva': 8, 'dr': 2 }, [['30115', 2]]], ['終局作戰', 'camp_r_01', 15, 110, 420, { 'xpAll': 4, 'masteryXP': 2, 'gold': -5 }, [['30135', 2]]]],
  ];
  OBST_EXTRA.forEach((l, i) => OBST[i].push(...l));
  // 被動支柱（梅沃爾 Passive Pillars）：演習 99 級且 10 關都已建造後可建；同時只能啟用一座，每次更換都要重新付費
  const PILLARS = [
    { id: 'pl1', name: '作戰支柱', icon: P('bskill/bskill_train_guard2'), mods: { eva: 10, regenFlat: 10, respawnMs: 200, slayNeg: 5 }, desc: '閃避 +10%、每次回復額外 +10 生命、敵人重生時間 −0.2 秒、懸賞區域效果抵銷 5%' },
    { id: 'pl2', name: '技藝支柱', icon: P('bskill/bskill_train_all'), mods: { masteryXP: 2, 'dbl:all': 3, farmYield: 10 }, desc: '精通經驗 +2%、所有技能雙倍機率 +3%、苗圃收成 +10%' },
    { id: 'pl3', name: '慷慨支柱', icon: P('bskill/bskill_tra_limit_cost'), mods: { gold: 10, bankSlots: 10, potCharges: 5 }, desc: '龍門幣收入 +10%（不含出售）、倉庫格數 +10、合劑每瓶次數 +5' },
  ];
  PILLARS.forEach(p => { p.gold = 50000000; p.cost = [['3003', 5000], ['30013', 5000]]; });
  // 菁英支柱（梅沃爾 Elite Passive Pillars）：另一個獨立欄位，需先建好一般支柱
  const ELITE_PILLARS = [
    { id: 'pe1', name: '衝突菁英支柱', icon: P('bskill/bskill_train_guard2'), mods: { lifesteal: 10, slayNeg: 35, prayPres: 25, prayFlat: 3, regen: 50, goldCombat: 350 }, desc: '吸血 +10%、懸賞區域效果抵銷 35%、戰術點數保留 +25%、戰術每次消耗 −3（至少 1）、生命回復 +50%、作戰龍門幣 +350%' },
    { id: 'pe2', name: '稟賦菁英支柱', icon: P('bskill/bskill_tra_limit_cost'), mods: { famPres: 20, consPres: 20, bankSlots: 50, potPres: 20, 'plus:summon': 20 }, desc: '召喚協議保留 +20%、消耗品保留 +20%、倉庫格數 +50、合劑次數保留 +20%、簽訂協議數量 +20' },
    { id: 'pe3', name: '專精菁英支柱', icon: P('bskill/bskill_train_all'), mods: { masteryXP: 8, 'int:all': 3, gold: 40, 'dbl:all': 8 }, desc: '精通經驗 +8%、非作戰技能間隔 −3%、龍門幣收入 +40%、所有技能雙倍機率 +8%' },
  ];
  ELITE_PILLARS.forEach(p => { p.gold = 250000000; p.cost = [['30063', 10000], ['30014', 10000]]; });
  const OBSTACLES = OBST.map((pair, slot) => pair.map(([name, ic, t, xp, gold, mods, cost], k) => ({ id: 'ob' + slot + k, slot, name, icon: 'assets/stage/' + ic + '.jpg', time: t, xp, gold, mods, cost, buildGold: [500, 2000, 6000, 15000, 40000, 90000, 180000, 350000, 600000, 1000000][slot], lv: slot === 0 ? 1 : slot * 10 })));

  // ═════ 源石技藝（法術）═════
  // v39：比照梅沃爾 20 種標準法術（風／水／地／火 × 打擊・彈・爆・波動・湧流，等級與最大傷害照搬）
  const SP_EL = [['風', ['leizi_2', 'mint_1', 'mint_2', 'aglina_1', 'aglina_2']], ['水', ['sbell2_2', 'skadi2_1', 'skadi2_2', 'iris_2', 'skadi2_3']], ['地', ['dusk_1', 'dusk_2', 'ling_1', 'ling_2', 'dusk_3']], ['火', ['skfire_2', 'lava2_2', 'ifrit_2', 'amgoat_3', 'ifrit_3']]];
  const SP_TIER = [['之打擊', [1, 3, 6, 10], [20, 45, 70, 95], k => [['rn1', k + 1]]], ['之彈', [14, 16, 19, 23], [90, 105, 120, 135], k => [['rn1', 2], ['rn2', k + 1]]],
    ['之爆', [28, 30, 33, 37], [130, 145, 160, 175], k => [['rn2', 2], ['rn3', k + 1]]], ['之波動', [43, 45, 48, 52], [170, 185, 200, 215], k => [['rn3', 3], ['rn4', k + 1]]],
    ['之湧流', [57, 61, 64, 70], [210, 225, 240, 255], k => [['rn4', 3], ['rn5', k + 1]]]];
  const SPELLS = [];
  SP_TIER.forEach(([sfx, lvs, mx, rn], t) => SP_EL.forEach(([el, ics], k) => SPELLS.push({ name: el + sfx, icon: P('skill/' + ics[t]), lv: lvs[k], max: mx[k], runes: rn(k) })));
  SPELLS.sort((a, b) => a.lv - b.lv).forEach((s, i) => s.id = 'sp' + (i + 1));
  // 古代源石技藝（梅沃爾 Ancient Magicks）：固定傷害，不受最大傷害加成影響；不能使用弱化術式，武器特殊攻擊無效。需通關指定地城才能使用
  const ANCIENT = [
    { id: 'an1', name: '裂風', icon: P('skill/ebnhlz_1'), lv: 70, hits: 3, max: 175, sureAcc: 20000, runes: [['rn5', 6], ['rn6', 2], ['rc1', 2]], dg: 'd5', n: 25, desc: '3 次攻擊，每次最大 175；命中值超過 20,000 時必中' },
    { id: 'an2', name: '冰錐齊射', icon: P('skill/ebnhlz_2'), lv: 74, hits: 5, max: 170, eSlow: [20, 3], runes: [['rn5', 6], ['rn6', 3], ['rc3', 2]], dg: 'd5', n: 25, desc: '5 次攻擊，每次最大 170；敵人攻擊間隔 +20%，持續 3 回合' },
    { id: 'an3', name: '點燃', icon: P('skill/surtr_2'), lv: 82, hits: 1, max: 680, eBurn: 10, runes: [['rn5', 8], ['rn6', 3], ['rc6', 2]], dg: 'd5', n: 25, desc: '最大 680 傷害；10% 機率使敵人灼燒（2.5 秒內受到目前生命 15% 的傷害）' },
    { id: 'an4', name: '陣風', icon: P('skill/logos_1'), lv: 86, hits: 4, max: 200, eStun: 10, sureAcc: 20000, runes: [['rn5', 8], ['rn6', 4], ['rc2', 3]], dg: 'dgA', n: 25, desc: '4 次攻擊，每次最大 200；10% 機率暈眩敵人；命中值超過 20,000 時必中' },
    { id: 'an5', name: '霜噬', icon: P('skill/logos_2'), lv: 90, hits: 1, max: 750, eFreeze: [30, 2], runes: [['rn5', 10], ['rn6', 4], ['rc5', 3]], dg: 'dgB', n: 25, desc: '最大 750 傷害；30% 機率凍結敵人 2 回合' },
    { id: 'an6', name: '地震', icon: P('skill/ling_3'), lv: 94, hits: 2, max: 540, eSlow: [50, 1], runes: [['rn5', 10], ['rn6', 5], ['rc4', 3]], dg: 'dgC', n: 25, desc: '2 次攻擊，每次最大 540；敵人攻擊間隔 +50%，持續 1 回合' },
    { id: 'an7', name: '焚化', icon: P('skill/surtr_3'), lv: 98, hits: 14, max: 63, sureAcc: 20000, runes: [['rn5', 12], ['rn6', 6], ['rc6', 4]], dg: 'dgD', n: 25, desc: '14 次攻擊，每次最大 63；命中值超過 20,000 時必中' },
  ];
  // 非戰鬥源石技藝（梅沃爾 Alt. Magic）：每次 2 秒，經驗計入源石技藝
  const ALT_MAGIC = [
    { id: 'alt_learn', name: '入門術式', icon: P('skill/amiya3_1'), lv: 1, xp: 5, kind: 'learn', runes: [['rn1', 1]], desc: '把選擇的物品轉換為 1 個源石碎片' },
    { id: 'alt_heat1', name: '速熔術式 I', icon: P('skill/lava2_1'), lv: 5, xp: 8, kind: 'heat', n: 1, runes: [['rn1', 1], ['rn2', 2]], desc: '直接完成選擇的加工站「基礎」配方 ×1（不需龍門幣）' },
    { id: 'alt_alch1', name: '源石鍊金 I', icon: P('skill/absin_1'), lv: 10, xp: 10, kind: 'alch', pct: 40, runes: [['rn2', 3]], desc: '把選擇的物品轉換為其售價 40% 的龍門幣' },
    { id: 'alt_bone', name: '識別物鑄造', icon: P('skill/amgoat_1'), lv: 18, xp: 12, kind: 'bone', runes: [['rn2', 1], ['rn1', 1]], desc: '產生 3 個無名的識別牌' },
    { id: 'alt_heat2', name: '速熔術式 II', icon: P('skill/lava2_1'), lv: 25, xp: 15, kind: 'heat', n: 2, runes: [['rn1', 1], ['rn3', 3]], desc: '直接完成選擇的加工站「基礎」配方，產量 ×2' },
    { id: 'alt_alch2', name: '源石鍊金 II', icon: P('skill/absin_1'), lv: 35, xp: 18, kind: 'alch', pct: 100, runes: [['rn3', 4]], desc: '把選擇的物品轉換為其售價 100% 的龍門幣' },
    { id: 'alt_heat3', name: '速熔術式 III', icon: P('skill/lava2_1'), lv: 50, xp: 22, kind: 'heat', n: 3, runes: [['rn2', 2], ['rn4', 3]], desc: '直接完成選擇的加工站「基礎」配方，產量 ×3' },
    { id: 'alt_r2r1', name: '廢品變現 I', icon: P('skill/weedy_2'), lv: 48, xp: 21, kind: 'r2r', runes: [['rn1', 1], ['rn2', 2]], desc: '把選擇的釣魚雜物轉換為隨機一種源石結晶（比照梅沃爾 Rags to Riches I）' },
    { id: 'alt_bone2', name: '識別物鑄造 II', icon: P('skill/amgoat_2'), lv: 56, xp: 24, kind: 'bone', out: 'bone2', runes: [['rn3', 2], ['rn2', 1]], desc: '產生 3 個游擊隊員徽章（比照梅沃爾 Blessed Offering）' },
    { id: 'alt_r2r2', name: '廢品變現 II', icon: P('skill/weedy_2'), lv: 70, xp: 32, kind: 'r2r2', input: ['30011', 1], runes: [['rn2', 2], ['rn4', 2]], desc: '把 1 個源岩轉換為隨機一種源石結晶（比照梅沃爾 Rags to Riches II）' },
    { id: 'alt_alch3', name: '源石鍊金 III', icon: P('skill/absin_1'), lv: 76, xp: 39, kind: 'alch', pct: 160, runes: [['rn5', 2], ['rn3', 2]], desc: '把選擇的物品轉換為其售價 160% 的龍門幣' },
    { id: 'alt_holy1', name: '聖化術式 I', icon: P('skill/cgbird_2'), lv: 40, xp: 25, kind: 'urn', input: ['urn1', 1], out: 'urn1e', runes: [['rn2', 5], ['rn3', 5]], desc: '加持 1 個巡展紀念章，收容後得到 300 指揮點數（比照梅沃爾 Holy Invocation I）' },
    { id: 'alt_holy2', name: '聖化術式 II', icon: P('skill/cgbird_3'), lv: 80, xp: 55, kind: 'urn', input: ['urn2', 1], out: 'urn2e', runes: [['rn4', 8], ['rn5', 7]], desc: '加持 1 個數據黑盒，收容後得到 1,000 指揮點數（比照梅沃爾 Holy Invocation II）' },
    { id: 'alt_heat4', name: '速熔術式 IV', icon: P('skill/lava2_1'), lv: 75, xp: 30, kind: 'heat', n: 4, runes: [['rn3', 2], ['rn5', 3]], desc: '直接完成選擇的加工站「基礎」配方，產量 ×4' },
  ];
  ALT_MAGIC.sort((a, b) => a.lv - b.lv);
  ALT_MAGIC.forEach(a => { a.skill = 'altmagic'; });
  // 弱化術式（梅沃爾 Curses）：只能搭配源石技藝攻擊，每 3 次攻擊自動施放一次並消耗結晶
  const CURSES = [
    ['cu_bl1', '眩光術式', 'folivo_2', 10, 0, { eAcc: 5 }, '敵人命中 −5%', [['rn2', 2], ['rn1', 1]]],
    ['cu_ss1', '破法術式', 'chiave_2', 15, 0, { eMEva: 5 }, '敵人法術閃避 −5%', [['rn2', 1], ['rn1', 1], ['rn3', 1]]],
    ['cu_wk1', '衰弱術式', 'tinman_1', 20, 0, { eMax: 5 }, '敵人最大傷害 −5%', [['rn3', 3], ['rn1', 1]]],
    ['cu_an1', '脆弱術式', 'ela_3', 30, 0, { eTaken: 5 }, '敵人受到傷害 +5%', [['rn3', 2], ['rn2', 1]]],
    ['cu_bl2', '眩光術式', 'folivo_2', 30, 1, { eAcc: 10 }, '敵人命中 −10%', [['rn3', 3], ['rn2', 1]]],
    ['cu_ss2', '破法術式', 'chiave_2', 35, 1, { eMEva: 10 }, '敵人法術閃避 −10%', [['rn3', 2], ['rn2', 2], ['rn4', 1]]],
    ['cu_wk2', '衰弱術式', 'tinman_1', 40, 1, { eMax: 10 }, '敵人最大傷害 −10%', [['rn4', 3], ['rn2', 1]]],
    ['cu_cf', '精神侵蝕', 'haini_1', 45, 0, { conf: 2 }, '命中時額外造成敵人剩餘生命 2% 的傷害', [['rn4', 3], ['rn3', 2], ['rn2', 1]]],
    ['cu_an2', '脆弱術式', 'ela_3', 50, 1, { eTaken: 10 }, '敵人受到傷害 +10%', [['rn4', 3], ['rn3', 2]]],
    ['cu_bl3', '眩光術式', 'folivo_2', 50, 2, { eAcc: 15 }, '敵人命中 −15%', [['rn4', 4], ['rn3', 2], ['rn5', 1]]],
    ['cu_ss3', '破法術式', 'chiave_2', 55, 2, { eMEva: 15 }, '敵人法術閃避 −15%', [['rn4', 3], ['rn3', 3], ['rn5', 1]]],
    ['cu_wk3', '衰弱術式', 'tinman_1', 60, 2, { eMax: 15 }, '敵人最大傷害 −15%', [['rn5', 3], ['rn4', 2]]],
    ['cu_an3', '脆弱術式', 'ela_3', 70, 2, { eTaken: 15 }, '敵人受到傷害 +15%', [['rn5', 4], ['rn4', 3]]],
    ['cu_dc', '源石侵蝕', 'botany_1', 80, 0, { conf: 2.5, eEva: 10 }, '命中時額外造成敵人剩餘生命 2.5% 的傷害、敵人閃避 −10%', [['rn6', 2], ['rn5', 1], ['rn4', 3]]],
  ].map(([id, name, ic, lv, tier, fx, desc, runes]) => ({ id, name: name + (tier || /[123]$/.test(id) ? ' ' + ['I', 'II', 'III'][tier] : ''), icon: P('skill/' + ic), lv, tier, fx, desc, runes }));
  // 增益術式（梅沃爾 Auroras）：只能搭配源石技藝攻擊，每次攻擊消耗結晶
  const AURAS = [
    ['au_sg1', '迅捷術式', 'skcom_quickattack', 15, 0, { eva: 5, intMs: 100 }, '閃避 +5%、攻擊間隔 −0.1 秒', [['rn2', 3], ['rn1', 1]]],
    ['au_fy1', '怒火術式', 'mlynar_1', 25, 0, { mEva: 5, maxFlat: 25 }, '法術閃避 +5%、最大傷害 +25', [['rn3', 3], ['rn1', 1]]],
    ['au_fv1', '汲取術式', 'nightm_1', 35, 0, { mEva0: 5, life: 5 }, '近戰閃避 +5%、吸血 5%', [['rn3', 3], ['rn2', 1]]],
    ['au_sg2', '迅捷術式', 'skcom_quickattack', 40, 1, { eva: 10, intMs: 200 }, '閃避 +10%、攻擊間隔 −0.2 秒', [['rn4', 4], ['rn2', 2]]],
    ['au_cr', '能量結晶', 'sktok_flame', 40, 0, { mMax: 10 }, '源石技藝最大傷害 +10%', [['rn3', 3], ['rn4', 3], ['rn2', 3]]],
    ['au_ch1', '充能術式', 'akkord_1', 45, 0, { minHit: 10 }, '最小傷害 +10', [['rn3', 2], ['rn4', 2], ['rn2', 1]]],
    ['au_fy2', '怒火術式', 'mlynar_1', 50, 1, { mEva: 10, maxFlat: 50 }, '法術閃避 +10%、最大傷害 +50', [['rn4', 4], ['rn3', 2]]],
    ['au_fv2', '汲取術式', 'nightm_1', 60, 1, { mEva0: 10, life: 10 }, '近戰閃避 +10%、吸血 10%', [['rn5', 4], ['rn3', 2]]],
    ['au_ch2', '充能術式', 'akkord_1', 70, 1, { minHit: 20 }, '最小傷害 +20', [['rn5', 3], ['rn4', 3], ['rn3', 2]]],
    ['au_cs', '純淨結晶', 'sktok_sglink', 85, 0, { intPct: 2, eva: 15, mEva: 15 }, '攻擊間隔 −2%、所有閃避 +15%', [['rn6', 3], ['rn5', 4], ['rn4', 4]]],
  ].map(([id, name, ic, lv, tier, fx, desc, runes]) => ({ id, name: name + (/[12]$/.test(id) ? ' ' + ['I', 'II'][tier] : ''), icon: P('skill/' + ic), lv, tier, fx, desc, runes }));
  // ═════ 指揮戰術（祈禱）═════
  const TACTICS = [
    { id: 'tc1', name: '戰地鼓舞', icon: P('skill/sktok_mercha'), lv: 1, cost: 1, mods: { acc: 5 }, desc: '命中值 +5%' },
    { id: 'tc2', name: '堅守模式', icon: P('skill/hpsts_1'), lv: 5, cost: 1, mods: { eva: 5 }, desc: '閃避值 +5%' },
    { id: 'tc3', name: '全力以赴', icon: P('skill/lisa_1'), lv: 10, cost: 1, mods: { maxhit: 5 }, desc: '最大傷害 +5%' },
    { id: 'tc4', name: '無畏招架', icon: P('skill/morgan_2'), lv: 20, cost: 2, mods: { prot: 'melee' }, desc: '近戰傷害 −60%' },
    { id: 'tc5', name: '群體迷彩', icon: P('skill/zebra_2'), lv: 25, cost: 2, mods: { prot: 'ranged' }, desc: '遠程傷害 −60%' },
    { id: 'tc6', name: '固守模式', icon: P('skill/asbest_1'), lv: 30, cost: 2, mods: { prot: 'magic' }, desc: '法術傷害 −60%' },
    { id: 'tc7', name: '急救', icon: P('skill/nearl_1'), lv: 40, cost: 1, mods: { regen: 100 }, desc: '生命回復 +100%' },
    { id: 'tc8', name: '專注轟擊', icon: P('skill/ashlok_2'), lv: 50, cost: 2, mods: { acc: 10, maxhit: 8 }, desc: '命中值 +10%、最大傷害 +8%' },
    { id: 'tc9', name: '回收利用', icon: P('skill/sktok_lhfarm'), lv: 60, cost: 2, mods: { gold: 20, loot: 10 }, desc: '龍門幣 +20%、掉落雙倍機率 10%' },
    { id: 'tc10', name: '武器附魔', icon: P('skill/skcom_enchant'), lv: 70, cost: 2, mods: { mdmg: 15 }, desc: '源石技藝傷害 +15%' },
    { id: 'tc11', name: '凱爾希的指令', icon: P('skill/kalts_3'), lv: 85, cost: 3, mods: { acc: 15, maxhit: 12, eva: 10 }, desc: '命中 +15%、最大傷害 +12%、閃避 +10%' },
    // 依攻擊類型生效的分階戰術（比照梅沃爾 Sharp Eye／Mystic Will／Rock Skin 等，style 不符時無效果）
    { id: 'tc12', name: '狙擊指示 I', icon: P('skill/kroos_1'), lv: 8, cost: 1, style: 'ranged', mods: { acc: 5, maxhit: 3 }, desc: '遠程：命中 +5%、最大傷害 +3%' },
    { id: 'tc13', name: '術式共鳴 I', icon: P('skill/nymph_1'), lv: 12, cost: 1, style: 'magic', mods: { acc: 5, mdmg: 3 }, desc: '源石技藝：命中 +5%、傷害 +3%' },
    { id: 'tc14', name: '重裝防線 I', icon: P('skill/hsguma_2'), lv: 16, cost: 1, mods: { dr: 2 }, desc: '傷害減免 +2%' },
    { id: 'tc15', name: '強攻指令 I', icon: P('skill/siege_2'), lv: 18, cost: 1, style: 'melee', mods: { maxhit: 8 }, desc: '近戰：最大傷害 +8%' },
    { id: 'tc16', name: '戰場洞察 I', icon: P('skill/texas2_1'), lv: 22, cost: 1, style: 'melee', mods: { acc: 10 }, desc: '近戰：命中 +10%' },
    { id: 'tc17', name: '物資保護', icon: P('skill/gravel_1'), lv: 26, cost: 2, mods: { protect: 1 }, desc: '陣亡時不會遺失裝備（比照梅沃爾 Protect Item）' },
    { id: 'tc18', name: '狙擊指示 II', icon: P('skill/archet_2'), lv: 30, cost: 2, style: 'ranged', mods: { acc: 10, maxhit: 6 }, desc: '遠程：命中 +10%、最大傷害 +6%' },
    { id: 'tc19', name: '術式共鳴 II', icon: P('skill/pasngr_2'), lv: 33, cost: 2, style: 'magic', mods: { acc: 10, mdmg: 6 }, desc: '源石技藝：命中 +10%、傷害 +6%' },
    { id: 'tc20', name: '重裝防線 II', icon: P('skill/mudrok_3'), lv: 37, cost: 2, mods: { dr: 4 }, desc: '傷害減免 +4%' },
    { id: 'tc21', name: '強攻指令 II', icon: P('skill/thorns_3'), lv: 40, cost: 2, style: 'melee', mods: { maxhit: 12 }, desc: '近戰：最大傷害 +12%' },
    { id: 'tc22', name: '戰場洞察 II', icon: P('skill/texas2_2'), lv: 43, cost: 2, style: 'melee', mods: { acc: 15 }, desc: '近戰：命中 +15%' },
    { id: 'tc23', name: '狙擊指示 III', icon: P('skill/ash_3'), lv: 53, cost: 2, style: 'ranged', mods: { acc: 15, maxhit: 10 }, desc: '遠程：命中 +15%、最大傷害 +10%' },
    { id: 'tc24', name: '術式共鳴 III', icon: P('skill/ling_3'), lv: 56, cost: 2, style: 'magic', mods: { acc: 15, mdmg: 10 }, desc: '源石技藝：命中 +15%、傷害 +10%' },
    { id: 'tc25', name: '緊急救援', icon: P('skill/f12yin_2'), lv: 62, cost: 2, mods: { redeem: 30 }, desc: '受到攻擊後生命低於 10% 時，回復 30% 最大生命（比照梅沃爾 Redemption）' },
    { id: 'tc26', name: '騎士守則', icon: P('skill/svash2_2'), lv: 66, cost: 2, style: 'melee', mods: { acc: 10, maxhit: 8, eva: 8 }, desc: '近戰：命中 +10%、最大傷害 +8%、閃避 +8%' },
    { id: 'tc27', name: '狙擊指示 IV', icon: P('skill/angel_3'), lv: 71, cost: 3, style: 'ranged', mods: { acc: 20, maxhit: 14 }, desc: '遠程：命中 +20%、最大傷害 +14%' },
    { id: 'tc28', name: '術式共鳴 IV', icon: P('skill/mostma_3'), lv: 76, cost: 3, style: 'magic', mods: { acc: 20, mdmg: 14 }, desc: '源石技藝：命中 +20%、傷害 +14%' },
    { id: 'tc29', name: '重裝防線 III', icon: P('skill/nian_3'), lv: 80, cost: 2, mods: { dr: 6 }, desc: '傷害減免 +6%' },
    { id: 'tc30', name: '赤霄・絕影', icon: P('skill/chen_3'), lv: 83, cost: 3, style: 'melee', mods: { acc: 20, maxhit: 16, eva: 10 }, desc: '近戰：命中 +20%、最大傷害 +16%、閃避 +10%（比照梅沃爾 Piety）' },
    { id: 'tc31', name: '終端狙擊', icon: P('skill/cqbw_3'), lv: 87, cost: 3, style: 'ranged', mods: { acc: 20, maxhit: 18, eva: 10 }, desc: '遠程：命中 +20%、最大傷害 +18%、閃避 +10%（比照梅沃爾 Rigour）' },
    { id: 'tc32', name: '源石洞察', icon: P('skill/aglina_3'), lv: 91, cost: 3, style: 'magic', mods: { acc: 20, mdmg: 18, eva: 10 }, desc: '源石技藝：命中 +20%、傷害 +18%、閃避 +10%（比照梅沃爾 Augury）' },
  ];

  // ═════ 敵人 ═════
  const E = {};
  function guessType(n) { return /術|巫|法|吟唱|輕語|飄航|血巫|浮海/.test(n) ? 'magic' : /弩|狙|射|炮|投|噴吐|偵察|雞尾酒/.test(n) ? 'ranged' : 'melee'; }
  function enemy(id, name, lv, opt) {
    opt = opt || {};
    const m = opt.boss ? 4 + lv / 12 : opt.elite ? 1.6 : 1; // 首領生命隨等級提高（梅沃爾高階首領需打 1～5 分鐘）
    E[id] = Object.assign({
      id, name, lv, icon: P('enemy/' + id), type: opt.type || guessType(name),
      hp: Math.round((20 + lv * 12) * m),
      maxHit: Math.round((2 + lv * 2.1) * (opt.boss ? 1.3 + lv / 100 : opt.elite ? 1.15 : 1)),
      acc: Math.round((lv + 8) * (64 + lv * 1.25)),
      eva: Math.round((lv + 8) * (64 + lv * 1.2) * (opt.elite ? 1.1 : 1)),
      interval: opt.boss ? 2.8 : 2.6, bone: opt.boss ? 'bone3' : lv >= 40 ? 'bone2' : 'bone1',
    }, opt);
  }
  const AREAS = [];
  const T = (n) => Object.values(LINES).map(l => l[n - 1]);
  const L = (ids, w, a, b) => ids.map(id => [id, w, a, b]);
  function area(id, name, sub, list, loot, rec, extra) {
    list.forEach(([eid, n, lv, o]) => enemy(eid, n, lv, o));
    AREAS.push(Object.assign({ id, name, sub, enemies: list.map(x => x[0]), loot, rec, kind: 'main' }, extra || {}));
  }
  area('a1', '切爾諾伯格', '序章～第一章', [
    ['enemy_1007_slime', '源石蟲', 1], ['enemy_1000_gopro', '獵狗', 3], ['enemy_1002_nsabr', '士兵', 5], ['enemy_1003_ncbow', '弩手', 7],
    ['enemy_1011_wizard', '術師', 10], ['enemy_1015_litamr', '輕甲衛兵', 12], ['enemy_1006_shield', '重裝防禦者', 15, { elite: true }]],
    [...L(T(1), 20, 1, 2), ...L(T(2), 3, 1, 1), ['3141', 8, 1, 3]], ['2001', 0.15]);
  area('a2', '龍門外環', '第二～三章', [
    ['enemy_1027_mob', '暴徒', 17], ['enemy_1028_mocock', '雞尾酒投擲者', 19], ['enemy_1030_wteeth', '拾荒者', 21], ['enemy_1014_rogue', '雙持劍士', 23],
    ['enemy_1029_shdsbr', '機動盾兵', 26], ['enemy_1032_katar', '拳刃武士', 29], ['enemy_1035_haxe', '武裝人員', 33, { elite: true }]],
    [...L(T(1), 8, 2, 3), ...L(T(2), 16, 1, 2), ...L(T(3), 2, 1, 1), ['3112', 6, 1, 3]], ['2002', 0.15]);
  area('a3', '龍門市區', '第四～五章', [
    ['enemy_1043_zomsbr', '宿主士兵', 35], ['enemy_1037_lunsbr', '特戰士兵', 37], ['enemy_1038_lunmag', '特戰術師', 40], ['enemy_1039_breakr', '破陣者', 43],
    ['enemy_1045_hammer', '粉碎攻堅手', 47, { elite: true }], ['enemy_1042_frostd', '寒霜', 51, { elite: true, type: 'magic' }]],
    [...L(T(2), 14, 2, 3), ...L(T(3), 6, 1, 1), ['30073', 4, 1, 1], ['30083', 4, 1, 1]], ['2003', 0.12]);
  area('a4', '切爾諾伯格核心城', '第六～七章', [
    ['enemy_1064_snsbr', '雪怪小隊', 53], ['enemy_1065_snwolf', '霜牙', 55], ['enemy_1068_snmage', '雪怪術師', 58], ['enemy_1069_icebrk', '雪怪小隊鑿冰人', 61, { elite: true }],
    ['enemy_1071_dftman', '薩卡茲刀兵', 64], ['enemy_1072_dlancer', '薩卡茲穿刺手', 67, { elite: true }], ['enemy_1075_dmgswd', '薩卡茲魔劍士', 70, { elite: true }]],
    [...L(T(3), 10, 1, 2), ['30073', 5, 1, 2], ['30083', 5, 1, 2], ['30093', 5, 1, 1], ['30103', 5, 1, 1], ...L(T(4), 1, 1, 1)], ['2003', 0.2]);
  area('a5', '烏薩斯', '第八～九章', [
    ['enemy_1107_uoffcr', '感染者糾察官', 73], ['enemy_1108_uterer', '烏薩斯裂獸', 76], ['enemy_1109_uabone', '烏薩斯突襲弩手', 79], ['enemy_1110_uamord', '烏薩斯著鎧術師', 83],
    ['enemy_1111_ucommd', '烏薩斯突擊者', 87, { elite: true }], ['enemy_1114_rgrdmn', '薩卡茲宿主百夫長', 91, { elite: true }], ['enemy_1113_empace', '帝國前鋒精銳', 95, { elite: true }]],
    [...L(T(3), 8, 2, 3), ['30093', 5, 1, 2], ['30103', 5, 1, 2], ...L(T(4), 3, 1, 1), ['30074', 2, 1, 1], ['30084', 2, 1, 1], ['30094', 2, 1, 1], ['30104', 2, 1, 1], ['30115', 0.3, 1, 1], ['30125', 0.3, 1, 1], ['30135', 0.3, 1, 1]], ['2004', 0.15]);
  // 芯片搜索
  const chipPairs = [['enemy_1013_airdrp', '空降兵', 30, [1, 7]], ['enemy_1024_mortar', '炮手', 38, [4, 5]], ['enemy_1010_demon', '薩卡茲大劍手', 46, [2, 8]], ['enemy_1022_dmage', '薩卡茲術師', 54, [3, 6]],
    ['enemy_1013_airdrp_2', '空降組長', 62, [1, 7]], ['enemy_1024_mortar_2', '炮擊組長', 66, [4, 5]], ['enemy_1010_demon_2', '薩卡茲大劍組長', 70, [2, 8]], ['enemy_1022_dmage_2', '薩卡茲術師組長', 74, [3, 6]]];
  chipPairs.forEach(([id, n, lv, pr]) => {
    const hi = lv >= 60, loot = [];
    pr.forEach(c => { loot.push(['32' + c + '1', hi ? 10 : 14, 1, hi ? 2 : 1]); if (hi) loot.push(['32' + c + '2', 4, 1, 1]); });
    loot.push(['32001', hi ? 0.6 : 0.3, 1, 1]);
    enemy(id, n, lv, { loot, dropRate: 0.45, elite: hi });
  });
  AREAS.push({ id: 'chip', name: '芯片搜索', sub: 'PR 系列：各敵人掉落兩種職業芯片', enemies: chipPairs.map(x => x[0]), kind: 'main' });
  // 強敵（單體首領，可反覆挑戰）
  [['enemy_1001_bigbo', '大鮑勃', 18], ['enemy_1511_mdrock', '泥岩', 48], ['enemy_1513_dekght', '腐敗騎士', 62], ['enemy_1509_mousek', '「鼠王」', 74]].forEach(([id, n, lv], i) => {
    const loot = [...L(lv < 30 ? T(2) : lv < 55 ? T(3) : T(4), 10, 1, 2)];
    for (let c = 1; c <= 8; c++) loot.push(['32' + c + (lv < 50 ? '1' : '2'), 1.2, 1, 1]);
    enemy(id, n, lv, { boss: true, loot, dropRate: 1, orundum: [5 + i * 5, 15 + i * 10] });
  });
  AREAS.push({ id: 'elite', name: '強敵', sub: '可反覆挑戰的首領，掉落芯片與合成玉', enemies: ['enemy_1001_bigbo', 'enemy_1511_mdrock', 'enemy_1513_dekght', 'enemy_1509_mousek'], kind: 'main' });
  // 懸賞區域
  area('s1', '深海禁區', '懸賞 Lv20 開放：海嗣棲息地', [
    ['enemy_1147_dshond', '殼海狂奔者', 45], ['enemy_1148_dssbr', '底海滑動者', 50], ['enemy_1149_dsbow', '脊海噴吐者', 55], ['enemy_1150_dsjely', '浮海飄航者', 60],
    ['enemy_1151_dslntc', '缽海收割者', 66, { elite: true }], ['enemy_1153_dsexcu', '始海穿刺者', 72, { elite: true }]],
    [...L(T(3), 10, 2, 3), ...L(T(4), 2, 1, 1), ['30115', 0.4, 1, 1], ['rn4', 6, 3, 8], ['4002', 0.15, 1, 1]], ['2003', 0.25], { kind: 'slayer', slayerLv: 20 });
  area('s2', '異質裂隙', '懸賞 Lv50 開放：源石異變生物', [
    ['enemy_1131_sbeast', '變異沙地獸', 62], ['enemy_1132_sarchn', '變異岩蛛', 68], ['enemy_1133_harchn', '變異巨岩蛛', 76, { elite: true }],
    ['enemy_1187_krghd', '爪獸', 82], ['enemy_10127_rkmbst', '異質裂獸', 90, { elite: true }]],
    [...L(T(4), 6, 1, 2), ['30115', 1.2, 1, 1], ['30125', 1.2, 1, 1], ['30135', 1.2, 1, 1], ['rn5', 6, 3, 8], ['4002', 0.3, 1, 1]], ['2004', 0.25], { kind: 'slayer', slayerLv: 50 });
  // 梅沃爾懸賞區域：區域效果（fx）與入場裝備（needItem）。效果可被「懸賞區域效果抵銷」減輕
  const SLAYER_GEAR = [
    ['sl_mirror', '鏡面防護盾', 'uniequip_003_hsguma', 'armor', { def: 40, dr: 2, skill: 'defence' }, '鏡面迷宮的入場裝備（比照梅沃爾 Mirror Shield）'],
    ['sl_hood', '防沙護目組', 'uniequip_002_sesa', 'support', { acc: 20, skill: 'attack' }, '鹽風荒原的入場裝備（比照梅沃爾 Desert Hat）'],
    ['sl_ring', '高地通訊環', 'uniequip_002_silent', 'ring', { hp: 30, regen: 10, skill: 'hitpoints' }, '高地哨站的入場裝備（比照梅沃爾 Magical Ring）'],
    ['sl_lamp', '熾熱提燈', 'uniequip_002_ifrit', 'special', { str: 15, rstr: 15, mdmg: 4, skill: 'strength' }, '迷霧荒地的入場裝備（比照梅沃爾 Blazing Lantern）'],
    ['sl_boots', '攀登靴', 'uniequip_002_texas', 'vanguard', { def: 20, spd: 2, skill: 'defence' }, '險峻山巔的入場裝備（比照梅沃爾 Climbing Boots）'],
  ];
  SLAYER_GEAR.forEach(([id, n, ic, slot, st, desc], i) => item(id, n, 'equip/' + ic, 4, 0, 'gear', { gear: Object.assign({ slot, tier: 3, req: [10, 50, 60, 80, 85][i] }, st), desc: desc + '。懸賞商店購買。' }));
  const SL = (lv, k) => [...L(T(k), 10, 1, 3), ...(k < 4 ? L(T(k + 1), 2, 1, 1) : [['30115', 0.6, 1, 1], ['30125', 0.6, 1, 1], ['30135', 0.6, 1, 1]]), ['rn' + Math.min(6, 2 + Math.floor(lv / 25)), 6, 2, 6], ['4002', lv / 400, 1, 1]];
  area('s3', '荒廢礦坑', '懸賞 Lv1・區域效果：命中 −10%', [
    ['enemy_1004_mslime', '酸液源石蟲', 10], ['enemy_1021_bslime', '高能源石蟲', 16], ['enemy_1016_diaman', '磐蟹', 22], ['enemy_1009_lurker', '潛伏者', 28], ['enemy_1018_aoemag', '高階術師', 34, { elite: true }]],
    SL(30, 2), ['2002', 0.2], { kind: 'slayer', slayerLv: 1, fx: { acc: 10 } });
  area('s4', '游擊隊林地', '懸賞 Lv1・區域效果：攻擊間隔 +10%', [
    ['enemy_1077_sotihd', '游擊隊獵犬', 14], ['enemy_1078_sotisc', '游擊隊戰士', 20], ['enemy_1079_sotisp', '游擊隊狙擊手', 26], ['enemy_1080_sotidp', '游擊隊傳令兵', 32], ['enemy_1081_sotisd', '游擊隊盾衛', 38, { elite: true }]],
    SL(35, 2), ['2002', 0.2], { kind: 'slayer', slayerLv: 1, fx: { int: 10 } });
  area('s5', '鏡面迷宮', '懸賞 Lv10・需裝備鏡面防護盾・區域效果：閃避 −15%', [
    ['enemy_1139_hologc', '全息幻影', 45], ['enemy_1019_jshoot', '隱形弩手', 55], ['enemy_1023_jmage', '隱形術師', 65], ['enemy_1008_ghost', '幽靈', 75], ['enemy_1070_iced', '虛幻', 90, { elite: true, type: 'magic' }]],
    SL(80, 4), ['2004', 0.25], { kind: 'slayer', slayerLv: 10, needItem: 'sl_mirror', fx: { eva: 15 } });
  area('s6', '騎士競技場', '懸賞 Lv30・區域效果：戰術消耗 +20%', [
    ['enemy_1101_plkght', '呼嘯騎士團學徒', 36], ['enemy_1102_sdkght', '持盾獨立騎士', 44, { elite: true }], ['enemy_1103_wdkght', '沸血騎士團學徒', 50, { elite: true }], ['enemy_1104_lfkght', '鋒盔騎士團學徒', 58, { elite: true }]],
    SL(55, 3), ['2003', 0.2], { kind: 'slayer', slayerLv: 30, fx: { pray: 20 } });
  area('s7', '萊塔尼亞符文廢墟', '懸賞 Lv45・區域效果：非源石技藝攻擊時法術閃避 −50%', [
    ['enemy_1086_ltsodr', '萊塔尼亞叛兵', 50], ['enemy_1087_ltwolf', '冬靈獵犬', 55], ['enemy_1088_ltsmer', '萊塔尼亞輕語者', 62], ['enemy_1051_norwiz', '編制術師', 66], ['enemy_1089_ltlntc', '冬靈血巫', 72, { elite: true }]],
    SL(70, 3), ['2003', 0.25], { kind: 'slayer', slayerLv: 45, fx: { mEva: 50 } });
  area('s8', '鹽風荒原', '懸賞 Lv50・需裝備防沙護目組・區域效果：自動進食效率 −30%', [
    ['enemy_1093_ccsbr', '提亞卡烏戰士', 56], ['enemy_1094_ccspm', '提亞卡烏投矛手', 61], ['enemy_1095_ccripr', '提亞卡烏好戰者', 66], ['enemy_1096_ccwitch', '提亞卡烏巫術師', 72], ['enemy_1098_cchmpn', '提亞卡烏勇士', 79, { elite: true }]],
    SL(75, 3), ['2004', 0.2], { kind: 'slayer', slayerLv: 50, needItem: 'sl_hood', fx: { eat: 30 } });
  area('s9', '高地哨站', '懸賞 Lv60・需裝備高地通訊環・區域效果：敵人每 5 回合回復目前生命的 20%', [
    ['enemy_1046_agent', '步兵', 62], ['enemy_1047_sagent', '狙擊步兵', 67], ['enemy_1049_eagent', '特工', 74, { elite: true }], ['enemy_1048_hirman', '碎岩者', 80, { elite: true }], ['enemy_1054_norshd', '重裝防禦者-N型', 87, { elite: true }]],
    SL(85, 4), ['2004', 0.25], { kind: 'slayer', slayerLv: 60, needItem: 'sl_ring', fx: { eHeal: [20, 5] } });
  area('s10', '荒蕪畸變區', '懸賞 Lv70・區域效果：生命回復 −100%', [
    ['enemy_1134_diamd', '源石畸變體', 72, { elite: true }], ['enemy_1137_plasm', '畸變贅生物', 78], ['enemy_1138_tumor', '畸變惡性瘤', 84], ['enemy_1130_infstr', '畸變體傀儡', 90], ['enemy_1135_redman', '「紅標」根除者', 97, { elite: true }]],
    SL(95, 4), ['2004', 0.3], { kind: 'slayer', slayerLv: 70, fx: { regen: 100 } });
  area('s11', '迷霧荒地', '懸賞 Lv80・需裝備熾熱提燈・區域效果：命中 −40%', [
    ['enemy_1140_merhd', '戰術獵犬', 86], ['enemy_1141_merbow', '戰術弩手', 92], ['enemy_1142_mershd', '戰術防禦者', 98, { elite: true }], ['enemy_1143_merrpg', '反裝甲步兵', 104, { type: 'ranged' }], ['enemy_1144_merlgd', '戰爭幽靈', 110, { elite: true }]],
    SL(110, 4), ['2004', 0.35], { kind: 'slayer', slayerLv: 80, needItem: 'sl_lamp', fx: { acc: 40 } });
  area('s12', '險峻山巔', '懸賞 Lv85・需裝備攀登靴・區域效果：閃避 −60%', [
    ['enemy_1084_sotidm', '游擊隊薩卡茲戰士', 96, { elite: true }], ['enemy_1112_emppnt', '帝國炮火先兆者', 102, { elite: true, type: 'ranged' }], ['enemy_1085_sotiwz', '游擊隊薩卡茲術師', 106, { elite: true }], ['enemy_1074_dbskar', '薩卡茲積怨者', 112, { elite: true, type: 'magic' }], ['enemy_1076_bsthmr', '爆破攻堅手', 118, { elite: true }]],
    SL(120, 4), ['2004', 0.4], { kind: 'slayer', slayerLv: 85, needItem: 'sl_boots', fx: { eva: 60 } });
  // 依懸賞等級排序（梅沃爾懸賞區域的開放順序）
  { const sl = AREAS.filter(a => a.kind === 'slayer').sort((a, b) => a.slayerLv - b.slayerLv); const rest = AREAS.filter(a => a.kind !== 'slayer'); AREAS.length = 0; AREAS.push(...rest, ...sl); }
  // 首領（地城用）
  const BOSSES = [['enemy_1500_skulsr', '碎骨', 24], ['enemy_1507_mephi', '梅菲斯特', 36], ['enemy_1508_faust', '浮士德', 44], ['enemy_1505_frstar', '霜星', 56],
    ['enemy_1502_crowns', '弒君者', 66], ['enemy_1504_cqbw', 'W', 76], ['enemy_1506_patrt', '愛國者', 88], ['enemy_1503_talula', '塔露拉', 99],
    ['enemy_1556_dsbish', '瑪利圖斯，「海嗣」', 100], ['enemy_1571_mirbst', '狂躁異質裂獸', 105]];
  BOSSES.forEach(([id, n, lv]) => enemy(id, n, lv, { boss: true, type: { enemy_1507_mephi: 'magic', enemy_1508_faust: 'ranged', enemy_1505_frstar: 'magic', enemy_1504_cqbw: 'ranged', enemy_1503_talula: 'magic', enemy_1556_dsbish: 'magic' }[id] || 'melee' }));
  const DUNGEONS = [
    { id: 'd1', name: '切城突圍', icon: P('enemy/enemy_1500_skulsr'), enemies: ['enemy_1007_slime', 'enemy_1002_nsabr', 'enemy_1011_wizard', 'enemy_1006_shield', 'enemy_1500_skulsr'], reward: [...L(T(2), 10, 3, 6), ['3141', 10, 10, 20]], pet: 'char_4000_jnight' },
    { id: 'd2', name: '龍門暗巷', icon: P('enemy/enemy_1507_mephi'), enemies: ['enemy_1027_mob', 'enemy_1028_mocock', 'enemy_1032_katar', 'enemy_1035_haxe', 'enemy_1507_mephi', 'enemy_1508_faust'], reward: [...L(T(3), 10, 2, 4), ['30073', 5, 2, 3], ['30083', 5, 2, 3]], pet: 'char_4093_frston' },
    { id: 'd3', name: '冬痕', icon: P('enemy/enemy_1505_frstar'), enemies: ['enemy_1064_snsbr', 'enemy_1065_snwolf', 'enemy_1068_snmage', 'enemy_1069_icebrk', 'enemy_1505_frstar'], reward: [...L(T(3), 8, 3, 5), ...L(T(4), 3, 1, 2), ['rn3', 6, 20, 40]], pet: 'char_4042_lumen' },
    { id: 'd4', name: '卡茲戴爾殘影', icon: P('enemy/enemy_1504_cqbw'), enemies: ['enemy_1071_dftman', 'enemy_1072_dlancer', 'enemy_1075_dmgswd', 'enemy_1502_crowns', 'enemy_1504_cqbw'], reward: [...L(T(4), 8, 1, 3), ['30115', 1, 1, 1], ['30125', 1, 1, 1], ['30135', 1, 1, 1]], pet: 'char_250_phatom' },
    { id: 'd5', name: '燃燒的切爾諾伯格', icon: P('enemy/enemy_1503_talula'), enemies: ['enemy_1111_ucommd', 'enemy_1114_rgrdmn', 'enemy_1113_empace', 'enemy_1506_patrt', 'enemy_1503_talula'], reward: [...L(T(4), 6, 2, 4), ['30115', 3, 1, 2], ['30125', 3, 1, 2], ['30135', 3, 1, 2], ['4002', 1, 1, 1]], pet: 'char_003_kalts' },
    { id: 'd6', name: '深海教會', icon: P('enemy/enemy_1556_dsbish'), slayerLv: 60, enemies: ['enemy_1150_dsjely', 'enemy_1151_dslntc', 'enemy_1153_dsexcu', 'enemy_1556_dsbish'], reward: [['30115', 4, 1, 3], ['30125', 4, 1, 3], ['30135', 4, 1, 3], ['rn6', 6, 20, 50], ['4002', 2, 1, 2]], pet: 'char_4087_ines' },
    { id: 'd7', name: '異質核心', icon: P('enemy/enemy_1571_mirbst'), slayerLv: 80, enemies: ['enemy_1133_harchn', 'enemy_1187_krghd', 'enemy_10127_rkmbst', 'enemy_1571_mirbst'], reward: [['30115', 4, 2, 4], ['30125', 4, 2, 4], ['30135', 4, 2, 4], ['4002', 3, 1, 3]], pet: 'char_4064_mlynar' },
  ];
  // 支線地城（梅沃爾：不在主線解鎖鏈上的地城）
  const SIDE_DUNGEONS = [
    { id: 'd8', name: '廢棄礦區', icon: P('enemy/enemy_1001_bigbo'), enemies: ['enemy_1000_gopro', 'enemy_1003_ncbow', 'enemy_1015_litamr', 'enemy_1030_wteeth', 'enemy_1001_bigbo'], reward: [...L(T(1), 12, 3, 6), ['30011', 10, 10, 25], ['fuel1', 6, 10, 20]], pet: 'char_285_medic2', firstClear: 200 },
    { id: 'd9', name: '泥岩小隊', icon: P('enemy/enemy_1511_mdrock'), enemies: ['enemy_1043_zomsbr', 'enemy_1045_hammer', 'enemy_1024_mortar', 'enemy_1010_demon', 'enemy_1511_mdrock'], reward: [...L(T(3), 10, 2, 4), ['30012', 8, 10, 20], ['3113', 6, 5, 10]], pet: 'char_2013_cerber', firstClear: 500 },
    { id: 'd10', name: '腐敗騎士', icon: P('enemy/enemy_1513_dekght'), enemies: ['enemy_1131_sbeast', 'enemy_1022_dmage', 'enemy_1013_airdrp_2', 'enemy_1132_sarchn', 'enemy_1513_dekght'], reward: [...L(T(4), 8, 1, 2), ['30073', 5, 2, 4], ['30083', 5, 2, 4], ['rn4', 6, 20, 40]], pet: 'char_423_blemsh', firstClear: 800 },
    { id: 'd11', name: '鼠王的地下水道', icon: P('enemy/enemy_1509_mousek'), enemies: ['enemy_1107_uoffcr', 'enemy_1024_mortar_2', 'enemy_1010_demon_2', 'enemy_1022_dmage_2', 'enemy_1509_mousek'], reward: [...L(T(4), 8, 2, 3), ['30115', 2, 1, 1], ['30125', 2, 1, 1], ['30135', 2, 1, 1], ['3003', 6, 5, 10]], pet: 'char_4080_lin', firstClear: 1000 },
  ];
  DUNGEONS.forEach((d, i) => { d.firstClear = 300 + i * 150; d.prev = i && !d.slayerLv ? DUNGEONS[i - 1].id : null; });
  SIDE_DUNGEONS.forEach(d => { d.prev = null; d.side = true; DUNGEONS.push(d); });

  // ═════ 寵物（技能夥伴）═════
  const PETS = [
    ['char_4232_hbound', '旅骨', 'salvage', { 'xp:salvage': 5 }], ['char_311_mudrok', '泥岩', 'mining', { 'xp:mining': 5 }],
    ['char_376_therex', 'THRM-EX', 'power', { 'xp:power': 5 }], ['char_4143_sensi', '森西', 'cooking', { 'burn': 10 }],
    ['char_4091_ulika', 'U-Official', 'hunting', { 'dbl:hunting': 5 }], ['char_284_spot', '斑點', 'workshop', { 'pres:workshop': 3 }],
    ['char_499_kaitou', '折光', 'intel', { 'stealth': 10 }], ['char_4119_wanqin', '萬頃', 'farming', { 'farmYield': 10 }],
    ['char_349_chiave', '賈維', 'crafting', { 'pres:crafting': 3 }], ['char_4164_tecno', '特克諾', 'refining', { 'xp:refining': 5 }],
    ['char_181_flower', '調香師', 'pharmacy', { 'pres:pharmacy': 3 }], ['char_130_doberm', '杜賓', 'training', { 'int:training': 5 }],
    ['char_109_fmout', '遠山', 'tarot', { 'xp:tarot': 5 }], ['char_204_platnm', '白金', 'fletching', { 'xp:fletching': 5 }], ['char_4106_bryota', '蒼苔', 'factory', { 'int:factory': 5 }],
    ['char_4000_jnight', '正義騎士號', 'dungeon', { 'gold': 5 }], ['char_4093_frston', 'Friston-3', 'dungeon', { 'dr': 2 }],
    ['char_4042_lumen', '流明', 'dungeon', { 'regen': 20 }], ['char_250_phatom', '傀影', 'dungeon', { 'maxhit': 3 }],
    ['char_003_kalts', '凱爾希', 'dungeon', { 'acc': 4 }], ['char_4087_ines', '伊內絲', 'dungeon', { 'eva': 4 }],
    ['char_4064_mlynar', '瑪恩納', 'dungeon', { 'maxhit': 5 }],
    ['char_285_medic2', 'Lancet-2', 'dungeon', { 'regen': 15 }], ['char_2013_cerber', '刻俄柏', 'dungeon', { 'acc': 3 }],
    ['char_423_blemsh', '瑕光', 'dungeon', { 'dr': 2 }], ['char_4080_lin', '林', 'dungeon', { 'gold': 5 }],
  ].map(([id, name, src, mods]) => ({ id, name, src, mods, icon: P('avatar/' + id) }));

  // ═════ 據點（梅沃爾 Strongholds）═════
  // 固定敵人、三種難度（標準／強化／卓越）；據點敵人造成「純粹傷害」（無視傷害減免）
  // 通關標準／強化必得一枚對應難度的強化元件；進入更高難度需裝備前一難度的三枚元件；夥伴只會在卓越難度出現
  const SH_TIER = [{ name: '標準', hp: 1, mh: 0.85, acc: 1, lt: 3 }, { name: '強化', hp: 1.6, mh: 1.15, acc: 1.15, lt: 4 }, { name: '卓越', hp: 2.5, mh: 1.5, acc: 1.3, lt: 4 }];
  const SHAPES = ['●', '▲', '■'];
  const STRONGHOLDS = [
    { id: 's1', name: '整合運動據點', lv: [40, 60, 80], enemies: ['enemy_1035_haxe', 'enemy_1029_shdsbr', 'enemy_1037_lunsbr', 'enemy_1039_breakr', 'enemy_1500_skulsr'], pet: 'char_112_siege', petName: '推進之王',
      enh: [[{ gold: 3 }, '作戰龍門幣 +3%'], [{ maxhit: 3 }, '最大傷害 +3%'], [{ xpAll: 2 }, '非作戰技能經驗 +2%']], sup: [{ gold: 6, maxhit: 6, xpAll: 4, acc: 5 }, '作戰龍門幣 +6%、最大傷害 +6%、非作戰技能經驗 +4%、命中 +5%'] },
    { id: 's2', name: '源石技藝研究所', lv: [55, 75, 95], enemies: ['enemy_1038_lunmag', 'enemy_1022_dmage', 'enemy_1068_snmage', 'enemy_1110_uamord', 'enemy_1505_frstar'], pet: 'char_134_ifrit', petName: '伊芙利特',
      enh: [[{ runePres: 2 }, '術式結晶保留 +2%'], [{ maxhit: 3 }, '最大傷害 +3%'], [{ 'dbl:all': 1 }, '所有技能雙倍機率 +1%']], sup: [{ runePres: 4, maxhit: 6, 'dbl:all': 2, eva: 5 }, '術式結晶保留 +4%、最大傷害 +6%、雙倍機率 +2%、閃避 +5%'] },
    { id: 's3', name: '龍門狙擊陣地', lv: [65, 85, 105], enemies: ['enemy_1024_mortar_2', 'enemy_1109_uabone', 'enemy_1013_airdrp_2', 'enemy_1149_dsbow', 'enemy_1504_cqbw'], pet: 'char_010_chen', petName: '陳',
      enh: [[{ acc: 3 }, '命中 +3%'], [{ masteryXP: 2 }, '精通經驗 +2%'], [{ dgDmg: 3 }, '對地城／據點敵人傷害 +3%']], sup: [{ acc: 6, masteryXP: 4, dgDmg: 6, ammoPres: 5 }, '命中 +6%、精通經驗 +4%、對地城／據點敵人傷害 +6%、彈藥保留 +5%'] },
    { id: 's4', name: '烏薩斯前線', lv: [75, 95, 115], enemies: ['enemy_1107_uoffcr', 'enemy_1108_uterer', 'enemy_1111_ucommd', 'enemy_1113_empace', 'enemy_1506_patrt'], pet: 'char_115_headbr', petName: '凜冬',
      enh: [[{ eva: 3 }, '閃避 +3%'], [{ dr: 1 }, '傷害減免 +1%'], [{ hp: 2 }, '最大生命 +2%']], sup: [{ eva: 6, dr: 2, hp: 4, regen: 20 }, '閃避 +6%、傷害減免 +2%、最大生命 +4%、生命回復 +20%'] },
  ];
  const ENH = [], SH_RUNS = [];
  function addSH(s) {
    s.icon = s.icon || P('enemy/' + s.enemies[s.enemies.length - 1]);
    [0, 1].forEach(t => s.enh.forEach(([m, txt], k) => ENH.push({ id: s.id + '_' + t + '_' + k, sh: s.id, tier: t, slot: k, name: s.name + '・' + SH_TIER[t].name + SHAPES[k], mods: Object.fromEntries(Object.entries(m).map(([a, v]) => [a, v * (t + 1)])), desc: txt.replace(/\d+/, d => d * (t + 1)) })));
    ENH.push({ id: s.id + '_sup', sh: s.id, tier: 2, slot: -1, name: s.name + '・卓越◆', mods: s.sup[0], desc: s.sup[1] });
    SH_TIER.forEach((tt, t) => {
      const ids = s.enemies.map((bid, i) => {
        const b = E[bid], boss = s.flat ? !!b.boss : i === s.enemies.length - 1, id = bid + '@' + s.id + t;
        enemy(id, b.name, s.lv[t] + (boss ? 5 : s.flat ? 0 : i * 2), { boss, type: b.type, icon: b.icon, sh: s.id, pure: true, base: bid, sp: b.sp, pas: b.pas });
        const e = E[id]; e.hp = Math.round(e.hp * tt.hp * (boss && s.bossHp ? s.bossHp : 1)); e.maxHit = Math.round(e.maxHit * tt.mh); e.acc = Math.round(e.acc * tt.acc); e.eva = Math.round(e.eva * tt.acc);
        return id;
      });
      SH_RUNS.push({ id: s.id + ':' + t, sh: s.id, tier: t, name: s.name + '（' + tt.name + '）', icon: s.icon, enemies: ids, gold: s.gold, reward: t < 2 ? L(T(tt.lt), 10, 1 + t, 3 + t * 2) : [...L(T(4), 10, 3, 6), ['30115', 3, 1, 2], ['30125', 3, 1, 2], ['30135', 3, 1, 2], ['4002', 1, 1, 1]], firstClear: [400, 800, 1500][t] * (s.fcMul || 1) });
    });
  }
  STRONGHOLDS.forEach(addSH);
  STRONGHOLDS.forEach(s => PETS.push({ id: s.pet, name: s.petName, src: 'stronghold', mods: { maxhit: 2, dr: 1 }, icon: P('avatar/' + s.pet) }));

  // ═════ 突襲演習（梅沃爾 Golbin Raid）═════
  const RAID = {
    coinIcon: P('item/SOCIAL_PT'), foodIcon: P('item/act12d6_token_pancake'), icon: P('skill/skcom_atk_up'),
    diffs: [{ id: 0, name: '簡單', coin: 0.5, hp: 0.75, pos: 0, neg: 0, mul: 1 }, { id: 1, name: '普通', coin: 1, hp: 1, pos: 1, neg: 1, mul: 1 }, { id: 2, name: '困難', coin: 1.5, hp: 1.25, pos: 1, neg: 2, mul: 1.1 }],
    // 正面／負面修正（梅沃爾：開始時與每 10 波各得一組）
    pos: [['acc', 5, '命中 +5%'], ['maxhit', 5, '最大傷害 +5%'], ['eva', 5, '閃避 +5%'], ['hp', 10, '最大生命 +10%'], ['dr', 2, '傷害減免 +2%'], ['eAcc', 5, '整合運動命中 −5%'], ['eMax', 5, '整合運動最大傷害 −5%'], ['eHp', 5, '整合運動生命 −5%']],
    neg: [['acc', -5, '命中 −5%'], ['maxhit', -5, '最大傷害 −5%'], ['eva', -5, '閃避 −5%'], ['hp', -10, '最大生命 −10%'], ['eAcc', -5, '整合運動命中 +5%'], ['eMax', -5, '整合運動最大傷害 +5%'], ['eHp', -5, '整合運動生命 +5%']],
    enemies: ['enemy_1002_nsabr', 'enemy_1003_ncbow', 'enemy_1011_wizard', 'enemy_1006_shield', 'enemy_1027_mob', 'enemy_1014_rogue', 'enemy_1029_shdsbr', 'enemy_1013_airdrp', 'enemy_1035_haxe', 'enemy_1039_breakr'],
    shop: [
      { id: 'rFood', name: '口糧加成', desc: '開始時蜜餅 +5（每級）', price: n => 1500, max: 20 },
      { id: 'rCrate', name: '演習補給箱', desc: '可在倉庫打開，獲得隨機材料（比照原作 Golbin Crate，可重複購買）', price: n => 1000, max: Infinity, item: 'raid_crate' },
      { id: 'rSpawn', name: '快速集結', desc: '敵人出現間隔 −0.1 秒（每級）', price: n => 20000 + 20000 * n, max: 5 },
      { id: 'rPet1', name: '夥伴：銀灰', desc: '突襲開始時直接持有第 3 階近衛模組（比照原作 Jerry the Giraffe）', price: n => 100000, max: 1, pet: 'char_172_svrash' },
      { id: 'rPet2', name: '夥伴：斯卡蒂', desc: '突襲開始時蜜餅 ×10（比照原作 Preston the Platypus 的起始物資加成）', price: n => 100000, max: 1, pet: 'char_263_skadi' },
    ],
  };
  PETS.push({ id: 'char_172_svrash', name: '銀灰', src: 'raid', mods: {}, icon: P('avatar/char_172_svrash') }, { id: 'char_263_skadi', name: '斯卡蒂', src: 'raid', mods: {}, icon: P('avatar/char_263_skadi') });
  const CLASS_PASSIVE = {
    PIONEER: '先鋒：擊破敵人時龍門幣 +12%', WARRIOR: '近衛：最大傷害 +6%', TANK: '重裝：傷害減免額外 +4', SNIPER: '狙擊：攻擊間隔 −7%',
    CASTER: '術師：命中值 +12%', MEDIC: '醫療：每次攻擊回復 0.75% 最大生命', SUPPORT: '輔助：敵人命中值 −8%', SPECIAL: '特種：6% 機率追加一次攻擊',
  };
  const ELITE_GOLD = { 3: [10000], 4: [15000, 60000], 5: [20000, 120000], 6: [30000, 180000] };

  // ═════ 商店 ═════
  const SHOP = [
    { id: 'drill', group: '工具', name: '源石鑽頭', desc: '源石採掘間隔 −5%（每級）', icon: P('bskill/bskill_man_limit_cost5'), costs: [3000, 20000, 90000, 350000, 1200000], req: ['mining', [1, 10, 30, 50, 70]] },
    { id: 'hook', group: '工具', name: '回收鉤爪', desc: '廢墟回收間隔 −5%（每級）', icon: P('bskill/bskill_recycle_spd_cost4'), costs: [3000, 20000, 90000, 350000, 1200000], req: ['salvage', [1, 10, 30, 50, 70]] },
    { id: 'trap', group: '工具', name: '蟹籠', desc: '釣魚捕獲間隔 −5%（每級；第 7 級 −10%，合計 −40%）', icon: P('bskill/bskill_ctrl_aegir'), costs: [100, 1000, 5000, 20000, 75000, 300000, 2000000], req: ['hunting', [1, 10, 20, 35, 50, 60, 80]] },
    // v39：比照梅沃爾三種炊事站升級（取代原創的「宿舍廚具」）
    { id: 'cFire', group: '炊事站', name: '火堆', desc: '火堆料理經驗 +5／10／15／20／30／40／50／60／70%；最後一級完美機率 +3%', icon: P('bskill/bskill_dorm_senshi'), costs: [20000, 40000, 70000, 100000, 150000, 200000, 300000, 500000, 1000000], req: ['cooking', [1, 10, 25, 35, 45, 55, 60, 75, 90]], mats: ['30061', '30021', '30062', '30022', '30032', '30073', '30103', 'fuel5', '30063'].map((id, i) => [[id, [50, 100, 150, 200, 250, 300, 400, 500, 1000][i]]]) },
    { id: 'cFurnace', group: '炊事站', name: '烤爐', desc: '烤爐料理完美機率 +1／2／3%、雙倍機率 +0／1／2%', icon: P('bskill/bskill_man_spd1'), costs: [50000, 300000, 1500000], req: ['cooking', [15, 30, 50]], mats: [[['30012', 50]], [['30043', 60]], [['30014', 80]]] },
    { id: 'cPot', group: '炊事站', name: '燉鍋', desc: '燉鍋料理完美機率 +1／2／3%、雙倍機率 +0／1／2%', icon: P('bskill/bskill_dorm_cook'), costs: [80000, 500000, 2500000], req: ['cooking', [25, 50, 75]], mats: [[['30022', 50]], [['30033', 60]], [['30024', 80]]] },
    { id: 'workshopLv', group: '工具', name: '加工站升級', desc: '加工時材料保留 +4%（每級）', icon: P('bskill/bskill_ws_p3'), costs: [8000, 60000, 300000], req: ['workshop', [1, 25, 50]] },
    { id: 'factoryLv', group: '工具', name: '製造站升級', desc: '製造間隔 −8%（每級）', icon: P('bskill/bskill_man_spd1'), costs: [8000, 60000, 300000], req: ['factory', [1, 25, 50]] },
    { id: 'tradeLv', group: '工具', name: '貿易站升級', desc: '訂單龍門幣 +8%（每級）', icon: P('bskill/bskill_tra_long1'), costs: [8000, 60000, 300000], req: ['trade', [1, 25, 50]] },
    { id: 'bank', group: '一般', name: '倉庫擴充', desc: '倉庫格數 +8（每級）', icon: P('bskill/bskill_man_spd_limit1'), costs: Array.from({ length: 30 }, (_, i) => Math.round(2000 * Math.pow(1.35, i) / 100) * 100), req: null },
    { id: 'autoEat', group: '一般', name: '自動進食', desc: '自動進食升階（第一階免費）：門檻 20% → 30% → 40%，回復效率 60% → 80% → 100%，吃到 40% → 60% → 80% 為止', icon: P('bskill/bskill_dorm_bd_dungeon'), costs: [50000, 400000], req: null },
    { id: 'eqSet', group: '一般', name: '額外裝備組', desc: '多一組可隨時切換的裝備模組組合（最多 3 組）。未使用的組會保管其模組，不佔倉庫', icon: P('bskill/bskill_train_defender1'), costs: [20000, 600000], req: null },
    { id: 'dgSwap', group: '一般', name: '地城換裝許可', desc: '允許在地城作戰途中切換裝備組', icon: P('bskill/bskill_man_spd_variable21'), costs: [1500000], req: null },
    { id: 'shSwap', group: '一般', name: '據點換裝許可', desc: '允許在據點作戰途中更換裝備、食物與裝備組（比照梅沃爾 Stronghold Equipment Swapping）', icon: P('bskill/bskill_man_spd_add2'), costs: [30000000], req: null },
    { id: 'squad', group: '一般', name: '編隊擴充', desc: '編隊欄位 +1（基本 4 名）', icon: P('bskill/bskill_ctrl_felyne'), costs: [50000, 500000], req: null },
    { id: 'multiTree', group: '工具', name: '雙重回收', desc: '可同時回收兩種物資（比照梅沃爾 Multi-Tree）：間隔取兩者較長者，每次兩種都獲得物資與經驗', icon: P('bskill/bskill_recycle_spd_cost4'), costs: [1000000], req: null },
    { id: 'gHaste', group: '神殿升級', name: '永續急速', desc: '模組工坊、彈藥加工基礎間隔 −15%（需通關「高塔殘響」）', icon: P('enemy/enemy_1548_ltniak'), costs: [50000000], req: null, reqDg: 'dgA', mods: { 'int:crafting': 15, 'int:fletching': 15 } },
    { id: 'gKnow', group: '神殿升級', name: '擴展知識', desc: '醫療部、源石精煉基礎間隔 −15%（需通關「雪祀深處」）', icon: P('enemy/enemy_2039_syskad'), costs: [50000000], req: null, reqDg: 'dgB', mods: { 'int:pharmacy': 15, 'int:refining': 15 } },
    { id: 'gNature', group: '神殿升級', name: '自然之主', desc: '源石採掘、廢墟回收基礎間隔 −15%（需通關「大地之鞭」）', icon: P('enemy/enemy_2057_smkght'), costs: [50000000], req: null, reqDg: 'dgC', mods: { 'int:mining': 15, 'int:salvage': 15 } },
    { id: 'gControl', group: '神殿升級', name: '掌控之藝', desc: '宿舍炊事、發電站、加工站基礎間隔 −15%（需通關「萬火歸一」）', icon: P('enemy/enemy_1563_fthlgj'), costs: [50000000], req: null, reqDg: 'dgD', mods: { 'int:cooking': 15, 'int:power': 15, 'int:workshop': 15 } },
  ];
  const BUY = [
    { id: '7001', price: 5000 }, { id: '32001', price: 25000 }, { id: 'food1', price: 40 }, { id: '3141', price: 8 },
    { id: 'seed_crop1', price: 30 }, { id: 'seed_herb1', price: 60 }, { id: 'seed_tree1', price: 600 }, { id: 'bone1', price: 30 },
  ];
  const BOUNTY_SHOP = [
    { id: 'autoTask', name: '懸賞自動續約', desc: '完成懸賞後自動接取同難度新任務', icon: P('item/1stact'), price: 1000, once: true },
    { id: '7003', name: '尋訪憑證', price: 600, item: true },
    { id: '32001', name: '芯片助劑', price: 150, item: true },
    { id: '4002', name: '至純源石', price: 800, item: true },
    { id: 'bone3', name: '「勇氣」胸章', price: 60, item: true },
    { id: 'sl_mirror', name: '鏡面防護盾', price: 1000, item: true }, { id: 'sl_hood', name: '防沙護目組', price: 4000, item: true }, { id: 'sl_ring', name: '高地通訊環', price: 6000, item: true },
    { id: 'sl_lamp', name: '熾熱提燈', price: 10000, item: true }, { id: 'sl_boots', name: '攀登靴', price: 15000, item: true },
  ];
  const SLAYER_TIERS = [
    { name: '簡易', minLv: 1, maxLv: 30, count: [10, 30], coin: 3, sreq: 1 },
    { name: '一般', minLv: 25, maxLv: 60, count: [20, 50], coin: 6, sreq: 25 },
    { name: '困難', minLv: 50, maxLv: 85, count: [30, 70], coin: 10, sreq: 50 },
    { name: '精英', minLv: 75, maxLv: 120, count: [40, 90], coin: 16, sreq: 75 },
    { name: '大師', minLv: 95, maxLv: 145, count: [50, 100], coin: 25, sreq: 85 },
  ];
  // 梅沃爾：接取／更換懸賞與延長任務都付合約賞金（懸賞幣）；本作賞金產量約為原作 1/10，價格同比例縮小。「傳奇」以上屬資料片，不收錄
  [[0, 10], [200, 80], [500, 270], [1500, 640], [2500, 1250]].forEach(([c, x], i) => { SLAYER_TIERS[i].cost = c; SLAYER_TIERS[i].ext = x; });

  // ═════ 召喚協議（召喚）═════
  item('sh1', '資質憑證', 'LGG_SHD', 3, 4, 'misc', { desc: '簽訂召喚協議用的憑證。可在商店購買。' });
  item('sh2', '採購憑證', 'EXGG_SHD', 4, 10, 'misc', { desc: '簽訂中階召喚協議用的憑證。可在商店購買。' });
  item('sh3', '情報憑證', 'REP_COIN', 4, 25, 'misc', { desc: '簽訂高階召喚協議用的憑證。可在商店購買。' });
  item('sh4', '高級憑證', 'HGG_SHD', 5, 60, 'misc', { desc: '簽訂頂級召喚協議用的憑證。可在商店購買。' });
  const FAMS = [
    // [key, 名稱, 官方召喚物圖, 等級, 協助的技能（combat=作戰）, 被動, 召喚物傷害, 憑證, 數量, 副材料, 數量]
    ['healrb', '醫療探機', 'token_10000_silent_healrb', 1, ['combat'], { regen: 40, hp: 20 }, 0, 'sh1', 6, 'herb1', 2],
    ['otter', '機械水獺', 'token_10004_otter_motter', 5, ['salvage'], { 'dbl:salvage': 5, 'xp:salvage': 3 }, 0, 'sh1', 6, '30061', 6],
    ['crab', '磐蟹護衛隊', 'token_10014_bstalk_crab', 10, ['combat'], { dr: 3, eva: 4 }, 0, 'sh1', 8, 'raw1', 3],
    ['drone', '龍騰.F', 'token_10005_mgllan_drone1', 15, ['combat'], { acc: 6 }, 25, 'sh1', 8, '30041', 5],
    ['bird', '幻影', 'token_10003_cgbird_bird', 20, ['intel'], { stealth: 15, 'xp:intel': 4 }, 0, 'sh2', 5, 'lt2', 1],
    ['lasher', '發條羽獸', 'token_10036_lasher_mcbird', 25, ['combat'], { acc: 4 }, 40, 'sh2', 5, '30031', 4],
    ['sand', '沙地獸', 'token_10034_ray_sndbst', 30, ['mining'], { 'dbl:mining': 6, 'xp:mining': 3 }, 0, 'sh2', 6, '30012', 3],
    ['doll', '詛咒娃娃', 'token_10006_vodfox_doll', 35, ['combat'], { eva: 8, acc: 3 }, 0, 'sh2', 6, 'rn2', 10],
    ['tentac', '觸手', 'token_10001_deepcl_tentac', 40, ['hunting'], { 'dbl:hunting': 3, 'xp:hunting': 4 }, 0, 'sh2', 8, 'raw4', 3],
    ['crane', '小螺帽', 'token_10045_alanna_crane', 42, ['workshop', 'factory'], { 'pres:workshop': 5, 'int:factory': 5 }, 0, 'sh2', 8, '30042', 3],
    ['dusk', '「小自在」', 'token_10015_dusk_drgn', 45, ['crafting'], { 'pres:crafting': 5, 'xp:crafting': 5 }, 0, 'sh3', 5, '30022', 4],
    ['hypnos', '眠獸', 'token_10021_blkngt_hypnos', 50, ['cooking'], { 'dbl:cooking': 5, 'xp:cooking': 5 }, 0, 'sh3', 5, 'crop4', 4],
    ['wolf', '狼群', 'token_10028_vigil_wolf', 55, ['combat'], { acc: 5 }, 90, 'sh3', 6, 'raw6', 3],
    ['oblisk', '沙之碑', 'token_10011_beewax_oblisk', 58, ['refining', 'power'], { 'xp:refining': 6, 'xp:power': 6 }, 0, 'sh3', 6, '3113', 4],
    ['cannon', '工程蓄水炮', 'token_10009_weedy_cannon', 60, ['combat'], { maxhit: 4 }, 110, 'sh3', 7, '30043', 2],
    ['sword', '「耀陽」', 'token_10019_nearl2_sword', 65, ['combat'], { maxhit: 5, dr: 2 }, 130, 'sh3', 8, '30013', 3],
    ['soul1', '「清平」', 'token_10020_ling_soul1', 70, ['pharmacy', 'tarot'], { 'pres:pharmacy': 6, 'xp:tarot': 6 }, 0, 'sh4', 3, 'herb4', 3],
    ['soul2', '「逍遙」', 'token_10020_ling_soul2', 74, ['combat'], { eva: 10, dr: 3 }, 0, 'sh4', 3, '30053', 2],
    ['soul3', '「弦驚」', 'token_10020_ling_soul3', 78, ['combat'], { acc: 8 }, 170, 'sh4', 4, '30033', 2],
    ['twin', '鏡中虛影', 'token_10007_phatom_twin', 82, ['intel', 'trade', 'recruit'], { stealth: 20, 'xp:trade': 6, 'xp:recruit': 6 }, 0, 'sh4', 4, 'lt6', 1],
    ['mon3tr', 'Mon3tr', 'token_10002_kalts_mon3tr', 88, ['combat'], { regen: 60 }, 240, 'sh4', 5, '30014', 1],
    ['dedant', '斯卡蒂的海嗣', 'token_10017_skadi2_dedant', 95, ['combat'], { maxhit: 8, hp: 80 }, 200, 'sh4', 6, '30024', 1],
  ];
  const FAM = {};
  // 售價＝材料成本＋目標淨收入（同等級技能中段：每小時約 1.5 萬＋等級×600），避免召喚協議成為賺錢捷徑
  FAMS.forEach(([k, n, tok, lv, skills, mods, dmg, sh, shn, sec, secn]) => {
    const id = 'fam_' + k, combat = skills[0] === 'combat';
    item(id, n, 'avatar/' + tok, Math.min(6, 2 + Math.floor(lv / 20)), Math.max(1, Math.round(((I[sh].sell || 0) * shn + (I[sec].sell || 0) * secn + (12000 + lv * 550) / 720) / 25)), 'summon', { fam: true, desc: '召喚協議：裝備在召喚欄位後生效，每次協助消耗 1 次。' });
    FAM[id] = { id, name: n, icon: P('avatar/' + tok), lv, skills, combat, mods, dmg, useXp: Math.max(1, Math.round(lv / 6)) };
    act('summon', { id, lv, time: 5, xp: Math.round(8 + lv * 1.6), out: [id, 25], in: [[sh, shn], [sec, secn]], cat: combat ? '作戰召喚物' : '基建召喚物' });
  });
  const SYNERGY = [
    { a: 'fam_soul1', b: 'fam_soul2', name: '清平逍遙', mods: { xpAll: 3, regen: 30 } },
    { a: 'fam_soul2', b: 'fam_soul3', name: '歲相', mods: { maxhit: 5, eva: 5 } },
    { a: 'fam_healrb', b: 'fam_mon3tr', name: '醫療支援', mods: { regen: 80, dr: 3 } },
    { a: 'fam_wolf', b: 'fam_lasher', name: '獸群圍獵', mods: { acc: 8 } },
    { a: 'fam_otter', b: 'fam_tentac', name: '水岸搜索', mods: { fishSp: 6 } },
    { a: 'fam_otter', b: 'fam_sand', name: '荒野勘探', mods: { 'dbl:mining': 4, 'dbl:salvage': 4 } },
    { a: 'fam_drone', b: 'fam_cannon', name: '火力壓制', mods: { acc: 5, maxhit: 3 } },
  ];
  BUY.push({ id: 'sh1', price: 40 }, { id: 'sh2', price: 150 }, { id: 'sh3', price: 600 }, { id: 'sh4', price: 2000 });

  // ═════ 城鎮建設（生息演算據點）═════
  const TOWN_RES = {
    food: { name: '糧食', icon: P('avatar/trap_618_xb2fostr') }, build: { name: '木材', icon: P('avatar/trap_635_xb2owdp') },
    stone: { name: '石材', icon: P('avatar/trap_636_xb2ostnp') }, metal: { name: '鐵礦石', icon: P('avatar/trap_637_xb2oirnp') }, med: { name: '藥品', icon: P('avatar/trap_619_xb2omkstr') },
  };
  const TOWN_B = [
    // id, 名稱, 圖, 城鎮等級, 上限, 需要人手, 每次演算產出, 效果, 對羅德島的永久加成（每座）, 基本造價
    { id: 'dorm', name: '基地建築', ic: 'trap_591_xb2orm', lv: 1, max: 30, w: 0, fx: { house: 8 }, cost: { build: 30, stone: 15, gold: 500 } },
    { id: 'bench', name: '簡約長椅', ic: 'trap_612_xb2obch', lv: 1, max: 10, w: 0, fx: { happy: 2 }, cost: { build: 20, gold: 300 } },
    { id: 'farm', name: '便攜式種植槽', ic: 'trap_400_xbfarm', lv: 1, max: 25, w: 2, prod: { food: 10 }, cost: { build: 25, gold: 400 } },
    { id: 'wood', name: '木料加工廠', ic: 'trap_567_xb2chm2', lv: 1, max: 25, w: 2, prod: { build: 8 }, cost: { stone: 20, gold: 400 } },
    { id: 'quarry', name: '石料加工廠', ic: 'trap_566_xb2chm', lv: 5, max: 25, w: 2, prod: { stone: 6 }, cost: { build: 30, gold: 600 } },
    { id: 'fountain', name: '澄澈清泉', ic: 'trap_610_xb2ofnt', lv: 8, max: 10, w: 0, fx: { happy: 4 }, cost: { stone: 40, build: 20, gold: 1500 } },
    { id: 'medic', name: '藥品供給站', ic: 'trap_584_xb2mkstr', lv: 10, max: 15, w: 2, prod: { med: 3 }, fx: { health: 3 }, cost: { build: 40, stone: 30, gold: 2000 } },
    { id: 'plant', name: '清幽盆栽', ic: 'trap_611_xb2oppt', lv: 12, max: 10, w: 0, fx: { happy: 3 }, cost: { build: 30, food: 30, gold: 1200 } },
    { id: 'metal', name: '金屬加工廠', ic: 'trap_564_xb2txtl', lv: 15, max: 25, w: 3, prod: { metal: 4 }, cost: { build: 50, stone: 50, gold: 3000 } },
    { id: 'kitchen', name: '食品加工廠', ic: 'trap_562_xb2bbq', lv: 20, max: 20, w: 4, prod: { food: 28 }, cost: { build: 80, metal: 20, gold: 6000 } },
    { id: 'depot', name: '補給車出發站台', ic: 'trap_615_xb2osta', lv: 20, max: 10, w: 2, fx: { tax: 15 }, cost: { build: 60, metal: 30, gold: 8000 } },
    { id: 'power', name: '能源增幅裝置', ic: 'trap_609_xb2opwr', lv: 25, max: 10, w: 1, fx: { power: 4 }, cost: { metal: 60, stone: 40, gold: 12000 } },
    { id: 'school', name: '「基建能手」', ic: 'trap_595_xb2otph', lv: 30, max: 10, w: 2, fx: { edu: 6 }, cost: { build: 80, med: 30, gold: 15000 } },
    { id: 'tools', name: '工具供給站', ic: 'trap_620_xb2ohwstr', lv: 35, max: 5, w: 2, mods: { 'dbl:all': 1 }, cost: { metal: 120, build: 100, gold: 40000 } },
    { id: 'armory', name: '裝備供給站', ic: 'trap_632_xb2oeqstr', lv: 40, max: 5, w: 2, mods: { hp: 15, dr: 1 }, cost: { metal: 150, stone: 120, gold: 60000 } },
    { id: 'core', name: '核心能源基站', ic: 'trap_638_xb2oafkp', lv: 50, max: 5, w: 4, mods: { xpAll: 1, masteryXP: 1 }, cost: { metal: 250, stone: 200, med: 80, gold: 120000 } },
  ];
  TOWN_B.forEach(b => { b.icon = P('avatar/' + b.ic); });
  // 倉庫物資 → 城鎮資源
  const TOWN_DONATE = [['crop1', 'food', 3], ['crop2', 'food', 5], ['crop3', 'food', 8], ['raw1', 'food', 3], ['raw2', 'food', 5], ['raw3', 'food', 7],
    ['fuel1', 'build', 2], ['30061', 'build', 3], ['3112', 'build', 5], ['30011', 'stone', 2], ['30012', 'stone', 8], ['30041', 'metal', 2], ['30042', 'metal', 8], ['herb1', 'med', 3], ['herb2', 'med', 6]];
  // 城鎮資源 → 倉庫物資 [資源, 數量, 物品, 城鎮等級]
  const TOWN_TRADE = [['food', 25, 'food1', 1], ['build', 40, '3112', 5], ['stone', 30, '30012', 10], ['metal', 30, '30042', 15], ['med', 25, 'herb3', 25], ['metal', 120, '3003', 30, 10], ['food', 150, 'food6', 40]];
  CONSUMABLES.forEach(c => { const [r, cost, qty, lv] = c[7]; TOWN_TRADE.push([r, cost, c[0], lv, qty]); });
  const TOWN_TASKS = [
    { id: 't1', kind: 'pop', n: 10, txt: '人口達到 10', reward: { gold: 2000, items: [['7001', 1]] } },
    { id: 't2', kind: 'b', key: 'farm', n: 3, txt: '擁有 3 座便攜式種植槽', reward: { orundum: 50 } },
    { id: 't3', kind: 'pop', n: 25, txt: '人口達到 25', reward: { orundum: 100, items: [['sh1', 20]] } },
    { id: 't4', kind: 'happy', n: 20, txt: '幸福度達到 20%', reward: { gold: 8000 } },
    { id: 't5', kind: 'b', key: 'quarry', n: 5, txt: '擁有 5 座石料加工廠', reward: { items: [['sh2', 10]] } },
    { id: 't6', kind: 'lv', n: 20, txt: '城鎮建設達到 Lv 20', reward: { orundum: 150, items: [['7003', 1]] } },
    { id: 't7', kind: 'pop', n: 60, txt: '人口達到 60', reward: { orundum: 200, items: [['sh3', 10]] } },
    { id: 't8', kind: 'edu', n: 30, txt: '教育度達到 30%', reward: { items: [['2003', 10]] } },
    { id: 't9', kind: 'b', key: 'tools', n: 1, txt: '建造工具供給站', reward: { items: [['32001', 1]] } },
    { id: 't10', kind: 'pop', n: 120, txt: '人口達到 120', reward: { orundum: 300, items: [['7003', 2]] } },
    { id: 't11', kind: 'lv', n: 50, txt: '城鎮建設達到 Lv 50', reward: { items: [['4002', 2]] } },
    { id: 't12', kind: 'b', key: 'core', n: 1, txt: '建造核心能源基站', reward: { orundum: 500, items: [['sh4', 10]] } },
    { id: 't13', kind: 'pop', n: 200, txt: '人口達到 200', reward: { items: [['7003', 3]] } },
    { id: 't14', kind: 'lv', n: 80, txt: '城鎮建設達到 Lv 80', reward: { orundum: 600, items: [['4002', 5]] } },
  ];
  PETS.push(
    { id: 'char_2023_ling', name: '令', src: 'summon', mods: { 'xp:summon': 5 }, icon: P('avatar/char_2023_ling') },
    { id: 'char_2025_shu', name: '黍', src: 'town', mods: { townTax: 10 }, icon: P('avatar/char_2025_shu') });

  // ═════ v39：新作戰區域（梅沃爾本體 11 個作戰區域；本作主線 9 區＋芯片＋強敵）═════
  area('a6', '哥倫比亞・特里蒙', 'Lv 30～55', [
    ['enemy_1326_cbagen', '特里蒙城防軍', 30], ['enemy_1250_lyengs_2', '萊茵生命高級工程科成員', 34, { type: 'magic' }], ['enemy_1326_cbagen_2', '特里蒙城防軍隊長', 38], ['enemy_1340_bthtbw', '賞金獵人弩手', 42, { elite: true }],
    ['enemy_1341_bthtms', '賞金獵人擾亂者', 46, { elite: true, type: 'magic' }], ['enemy_1413_mmstck', '賞金獵人「騎士」', 50, { elite: true }], ['enemy_1255_lybgpa_2', 'R-31a 重型動力裝甲', 55, { elite: true }]],
    [...L(T(2), 14, 2, 3), ...L(T(3), 6, 1, 1), ['30073', 3, 1, 1], ['30083', 3, 1, 1]], ['2003', 0.12]);
  area('a7', '炎國・尚蜀', 'Lv 50～75', [
    ['enemy_1195_sfyin', '磨礱', 50], ['enemy_1197_sfshu', '俗心', 54], ['enemy_1203_sfhu', '烹泉', 58, { type: 'ranged' }], ['enemy_1199_sfjin', '身觀', 62, { elite: true }],
    ['enemy_1201_sfzhi', '墨浪', 66, { elite: true, type: 'magic' }], ['enemy_1205_sfpin', '青花', 70, { elite: true, type: 'ranged' }], ['enemy_1209_sfden', '清明', 75, { elite: true, type: 'magic' }]],
    [...L(T(3), 10, 1, 2), ['30073', 5, 1, 2], ['30083', 5, 1, 2], ['30093', 4, 1, 1], ...L(T(4), 1, 1, 1)], ['2003', 0.2]);
  area('a8', '維多利亞・倫蒂尼姆', 'Lv 85～110', [
    ['enemy_1286_dumcy', '特別行動隊士兵', 85], ['enemy_1289_dubmb', '深池弩炮手', 89], ['enemy_1167_dubow', '深池狙擊手', 93], ['enemy_1176_dusocr', '深池塑能術師', 97, { elite: true }],
    ['enemy_1170_dushld', '深池重甲衛士', 101, { elite: true }], ['enemy_1273_stmgun', '倫蒂尼姆城防自行炮', 105, { elite: true }], ['enemy_1274_stmram', '蒸汽戰車', 110, { elite: true }]],
    [...L(T(4), 6, 1, 2), ['30115', 1, 1, 1], ['30125', 1, 1, 1], ['30135', 1, 1, 1], ['rn5', 5, 3, 8], ['4002', 0.3, 1, 1]], ['2004', 0.25]);
  area('a9', '卡茲戴爾', 'Lv 100～125', [
    ['enemy_1229_darmy', '薩卡茲王庭軍戰士', 100], ['enemy_1012_dcross', '薩卡茲狙擊手', 104, { elite: true }], ['enemy_1275_dwlock', '薩卡茲王庭軍術師', 108, { elite: true }], ['enemy_1225_dkmage', '薩卡茲子裔鏈術師', 112, { elite: true, type: 'magic' }],
    ['enemy_1226_dklord', '薩卡茲子裔集恨者', 116, { elite: true }], ['enemy_1271_nhkodo', '薩卡茲枯朽吞噬者', 120, { elite: true }], ['enemy_1272_nhtank', '薩卡茲枯朽戰車', 125, { elite: true }]],
    [...L(T(4), 5, 2, 3), ['30115', 2, 1, 1], ['30125', 2, 1, 1], ['30135', 2, 1, 1], ['rn6', 5, 3, 8], ['4002', 0.5, 1, 1]], ['2004', 0.35]);
  { const sl = AREAS.filter(a => a.kind === 'slayer'), rest = AREAS.filter(a => a.kind !== 'slayer'); AREAS.length = 0; AREAS.push(...rest, ...sl); }

  // ═════ v39：模組數據（物品升級材料）═════
  item('modtok1', '模組數據塊', 'mod_unlock_token', 5, 5000, 'misc', { desc: '升級第 6 階模組至 Lv 2 的材料。神殿地城寶箱、懸賞商店取得。' });
  item('modtok2', '數據增補條', 'mod_update_token_1', 5, 8000, 'misc', { desc: '升級模組至 Lv 3 的材料。「王庭之霧」與神殿首領掉落。' });
  item('modtok3', '數據增補儀', 'mod_update_token_2', 6, 20000, 'misc', { desc: '升級模組至 Lv 3 的材料。「王庭之霧」通關時有機率獲得。' });
  const UPGRADES = [];
  // 梅沃爾物品升級：第 6 階模組 → Lv 2（數值 ×1.15）→ Lv 3（數值 ×1.3）
  const UPK = ['acc', 'str', 'rstr', 'mdmg', 'def', 'dr', 'hp', 'regen'];
  for (const k in CLS) {
    const b = 'g_' + CLS[k].key + '6', bi = I[b];
    [[2, 1.15, 65], [3, 1.3, 70]].forEach(([lv, m, req]) => {
      const g = Object.assign({}, bi.gear, { req, tier: 6 + lv / 10 }); UPK.forEach(s => { if (g[s]) g[s] = Math.round(g[s] * m); });
      item(b + (lv === 2 ? 'b' : 'c'), bi.name + ' Lv' + lv, bi.icon.replace(/^assets\//, '').replace(/\.png$/, ''), 6, Math.round(bi.sell * m * 2), 'gear', { gear: g, mlv: lv, desc: bi.desc + '・升級 Lv ' + lv + '（數值 ×' + m + '）' });
    });
    UPGRADES.push({ id: b + 'b', from: [[b, 1], ['modtok1', 2]], gold: 500000 }, { id: b + 'c', from: [[b + 'b', 1], ['modtok2', 4], ['modtok3', 1]], gold: 2000000 });
  }

  // ═════ v39：四神殿地城與王庭之霧（梅沃爾 Air／Water／Earth／Fire God Dungeon、Into the Mist）═════
  const GODS = [
    { k: 'air', id: 'dgA', name: '高塔殘響', god: '巫王', boss: 'enemy_1548_ltniak', prev: 'd5', req: 70, style: 'SNIPER',
      en: [['enemy_1241_ltmage', '高塔術師', 100], ['enemy_1086_ltsodr_2', '萊塔尼亞叛兵組長', 101], ['enemy_1088_ltsmer_2', '萊塔尼亞吟唱者', 102], ['enemy_1241_ltmage_2', '歷戰高塔術師', 104], ['enemy_1244_ltssch_2', '殘黨資深陣地術師', 106, { elite: true }],
        ['enemy_1089_ltlntc_2', '冬靈血巫大師', 108, { elite: true }], ['enemy_1379_ltncdt', '殘黨樂團指揮家', 110, { elite: true, type: 'magic' }], ['enemy_1379_ltncdt_2', '巫王樂團指揮家', 112, { elite: true, type: 'magic' }], ['enemy_1548_ltniak', '赫爾昏佐倫，「巫王」', 115, { boss: true, type: 'magic' }]],
      gear: [['回響之弩', '003_shwaz'], ['樂章護甲', '002_highmo'], ['安魂曲', '002_hmau'], ['疾風步履', '002_windft'], ['指揮棒', '003_ebnhlz'], ['黑鍵', '004_ebnhlz']], bonus: { mods: { eva: 2 } }, btxt: '閃避 +2%',
      special: { name: '風暴箭雨', chance: 25, hits: 3, mult: 0.6, sure: true, desc: '25% 機率發動 3 次必中射擊，每次 60% 傷害' } },
    { k: 'water', id: 'dgB', name: '雪祀深處', god: '伊莎瑪拉', boss: 'enemy_2039_syskad', prev: 'dgA', req: 75, style: 'CASTER',
      en: [['enemy_1067_snslime', '冰爆源石蟲', 106], ['enemy_1190_krgbow', '冰原獵人', 107, { type: 'ranged' }], ['enemy_1189_krgaxe_2', '冰原戰士隊長', 108], ['enemy_1192_krgscr', '冰原術師', 110], ['enemy_1193_krgbsk', '冰原狂戰士', 112, { elite: true }],
        ['enemy_1194_krgmtr', '山雪鬼', 114, { elite: true }], ['enemy_1384_winfrz_2', '沉眠高山馱獸', 116, { elite: true }], ['enemy_10076_mpgrou_2', '「風雪中的影子」', 118, { elite: true, type: 'ranged' }], ['enemy_2039_syskad', '伊莎瑪拉，腐化之心', 121, { boss: true, type: 'magic' }]],
      gear: [['霜語之杖', '003_skadi'], ['冰原鎧', '002_skadi'], ['雪祭聖物', '002_slbell'], ['踏雪靴', '002_bgsnow'], ['祭司面具', '003_mizuki'], ['深海之心', '002_mizuki']], bonus: { mdmg: 2 }, btxt: '技藝傷害 +2%',
      special: { name: '冰封', chance: 20, hits: 1, mult: 1.3, stun: 1, desc: '20% 機率造成 130% 傷害並使敵人凍結 1 回合' } },
    { k: 'earth', id: 'dgC', name: '大地之鞭', god: '哈蘭杜汗', boss: 'enemy_2057_smkght', prev: 'dgB', req: 80, style: 'WARRIOR',
      en: [['enemy_1090_mdsnpr', '泥岩小隊擲能者', 112, { elite: true, type: 'ranged' }], ['enemy_1091_mdhmmr', '泥岩小隊踐行者', 113, { elite: true }], ['enemy_1172_dugago', '守墓石像', 114, { elite: true }], ['enemy_1091_mdhmmr_2', '泥岩小隊踐行者組長', 116, { elite: true }], ['enemy_10078_mprein', '固化源石巨像', 118, { elite: true }],
        ['enemy_1172_dugago_2', '憤怒的守墓石像', 120, { elite: true }], ['enemy_1092_mdgint_2', '巫術巨像', 122, { elite: true, type: 'magic' }], ['enemy_10078_mprein_2', '活性源石巨像', 124, { elite: true }], ['enemy_2057_smkght', '哈蘭杜汗，大地之鞭', 127, { boss: true }]],
      gear: [['裂岩戰錘', '003_demkni'], ['岩盾', '003_nian'], ['泥岩之心', '002_mudrok'], ['山脈護脛', '002_cement'], ['礦石羅盤', '002_quercu'], ['地脈晶核', '002_horn']], bonus: { dr: 1 }, btxt: '傷害減免 +1',
      special: { name: '大地震擊', chance: 20, hits: 1, mult: 1.6, stun: 1, desc: '20% 機率造成 160% 傷害並使敵人暈眩 1 回合' } },
    { k: 'fire', id: 'dgD', name: '萬火歸一', god: '萬火', boss: 'enemy_1563_fthlgj', prev: 'dgC', req: 85, style: 'WARRIOR',
      en: [['enemy_1305_mhslim_2', '熾焰源石蟲', 118], ['enemy_1290_duflm', '深池引火者', 119, { type: 'ranged' }], ['enemy_1288_duskls', '深池逐火戰士', 120], ['enemy_1290_duflm_2', '深池引火者隊長', 122, { type: 'ranged' }], ['enemy_1173_duspfr', '深池焚毀者', 124, { elite: true, type: 'magic' }],
        ['enemy_1292_duskld', '深池逐火護衛', 125, { elite: true }], ['enemy_1129_spklr_2', '無羈的「盛怒」', 126, { elite: true }], ['enemy_1537_mhrors', '火龍', 128, { boss: true, type: 'magic' }], ['enemy_1563_fthlgj', '「萬火歸一」', 133, { boss: true, type: 'magic' }]],
      gear: [['焚天刃', '003_flamtl'], ['熔岩甲', '002_flamtl'], ['不滅之焰', '002_firwhl'], ['炎翼', '003_phenxi'], ['烈陽旗', '002_sunbr'], ['火種', '002_lava2']], bonus: { str: 6, rstr: 6 }, btxt: '近戰／遠程力量 +6',
      special: { name: '焚天', chance: 25, hits: 2, mult: 1, desc: '25% 機率連續攻擊 2 次' } },
  ];
  const GOD_SLOTS = [['weapon'], ['armor', 'TANK'], ['medic', 'MEDIC'], ['vanguard', 'PIONEER'], ['support', 'SUPPORT'], ['special', 'SPECIAL']];
  GODS.forEach(g => {
    g.en.forEach(([eid, n, lv, o]) => enemy(eid, n, lv, Object.assign({ shard: ['gs_' + g.k, 8, 13] }, o || {})));
    item('gs_' + g.k, g.name + '碎片', 'act26side_token_fragmenta', 5, 50, 'misc', { ovl: P('enemy/' + g.boss), desc: '「' + g.name + '」的敵人掉落。100 個可在物品視窗升級為' + g.name + '寶箱（比照梅沃爾神殿碎片）。' });
    const loot = [['rn6', 30, 30, 80], ['30115', 12, 1, 3], ['30125', 12, 1, 3], ['30135', 12, 1, 3], ['4002', 8, 1, 2], ['modtok1', 6, 1, 1]];
    g.gear.forEach(([nm, ic], i) => {
      const [slot, cls] = GOD_SLOTS[i], id = 'god_' + g.k + i;
      const st = Object.assign(gearStats(i ? cls : g.style, 7.5), i ? g.bonus : {}, { slot, tier: 7, req: g.req });
      if (st.mods) st.mods = Object.assign({}, st.mods);
      item(id, g.name + '・' + nm, 'equip/uniequip_' + ic, 6, 40000, 'gear', { gear: st, desc: g.name + '套組（比照梅沃爾神殿裝備）' + (i ? '・附加' + g.btxt : '') });
      if (!i) { st.special = g.special; I[id].desc += '。特殊攻擊「' + g.special.name + '」：' + g.special.desc; }
      loot.push([id, 3, 1, 1]);
    });
    item('gc_' + g.k, g.name + '寶箱', 'itempack_main_1', 6, 20000, 'misc', { ovl: P('enemy/' + g.boss), use: 'godChest', loot, desc: '在倉庫打開：隨機獲得「' + g.name + '」套組模組、模組數據塊或高階材料。' });
    UPGRADES.push({ id: 'gc_' + g.k, from: [['gs_' + g.k, 100]], gold: 5000 });
    DUNGEONS.push({ id: g.id, name: g.name, icon: P('enemy/' + g.boss), enemies: g.en.map(x => x[0]), reward: [['rn6', 10, 30, 60], ['30115', 4, 1, 3], ['30125', 4, 1, 3], ['30135', 4, 1, 3], ['4002', 2, 1, 2], ['modtok2', 1, 1, 1]], gold: [100000, 150000], chest: 'gc_' + g.k, firstClear: 1500, prev: g.prev, god: g.k });
  });
  [['enemy_1267_nhpbr', '薩卡茲枯朽戰士', 125], ['enemy_1268_nhnrs', '薩卡茲枯朽術師', 126], ['enemy_1229_darmy_2', '薩卡茲王庭軍精銳戰士', 128], ['enemy_1275_dwlock_2', '薩卡茲王庭軍精銳術師', 130, { elite: true }], ['enemy_1364_spnaxe', '薩卡茲骸骨鞭笞者', 132, { elite: true }],
    ['enemy_1226_dklord_2', '薩卡茲子裔集怒者', 134, { elite: true }], ['enemy_1272_nhtank_2', '尖端薩卡茲枯朽戰車', 136, { elite: true }], ['enemy_2089_skzjkl', '奎隆，摩訶薩埵權化', 138, { boss: true }], ['enemy_2082_skzdd', '博卓卡斯替，聖衛銃騎', 140, { boss: true, type: 'ranged' }], ['enemy_2081_skztxs', '特雷西斯，黑冠尊主', 145, { boss: true }]]
    .forEach(([eid, n, lv, o]) => enemy(eid, n, lv, o));
  DUNGEONS.push({ id: 'dgE', name: '王庭之霧', icon: P('enemy/enemy_2081_skztxs'), enemies: ['enemy_1267_nhpbr', 'enemy_1268_nhnrs', 'enemy_1229_darmy_2', 'enemy_1275_dwlock_2', 'enemy_1364_spnaxe', 'enemy_1226_dklord_2', 'enemy_1272_nhtank_2', 'enemy_2089_skzjkl', 'enemy_2082_skzdd', 'enemy_2081_skztxs'],
    reward: [['modtok2', 10, 1, 2], ['4002', 6, 2, 4], ['rn6', 6, 60, 120]], extra: [['modtok3', 0.25, 1]], gold: [1000000, 1000000], firstClear: 3000, prev: 'dgD', combatLv: 90, mist: true });
  BOUNTY_SHOP.push({ id: 'modtok1', name: '模組數據塊', price: 2500, item: true });

  // ═════ v39：敵人特殊攻擊與被動（梅沃爾 Monster Special Attacks／Passives）═════
  const ESP = {
    smash: ['重擊', 20, { mult: 1.5 }, '20% 機率：造成 150% 傷害'],
    combo: ['連擊', 20, { hits: 2, mult: 0.8 }, '20% 機率：連續攻擊 2 次，每次 80% 傷害'],
    stun: ['震盪打擊', 15, { stun: 1 }, '15% 機率：命中時使你暈眩 1 回合（無法攻擊、受到傷害 +30%）'],
    bleed: ['撕裂', 20, { dot: ['流血', 60, 5] }, '20% 機率：命中時使你流血，5 秒內共受到其最大傷害 60% 的傷害'],
    snipe: ['精準狙擊', 20, { sure: 1, mult: 1.25 }, '20% 機率：必中攻擊，傷害 ×1.25'],
    barrage: ['掃射', 15, { hits: 3, mult: 0.5 }, '15% 機率：連射 3 次，每次 50% 傷害'],
    poison: ['毒素', 20, { dot: ['中毒', 80, 10] }, '20% 機率：命中時使你中毒，10 秒內共受到其最大傷害 80% 的傷害'],
    slow: ['遲滯射擊', 20, { slow: [30, 3] }, '20% 機率：命中時你的攻擊間隔 +30%，持續 3 回合'],
    burn: ['灼燒', 25, { dot: ['灼燒', 50, 3] }, '25% 機率：命中時使你灼燒，3 秒內共受到其最大傷害 50% 的傷害'],
    freeze: ['凍結', 15, { freeze: 1 }, '15% 機率：命中時使你凍結 1 回合（無法攻擊、受到傷害 +30%）'],
    sleep: ['催眠', 12, { sleep: 2 }, '12% 機率：命中時使你沉睡 2 回合（無法攻擊、受到傷害 +20%）'],
    drain: ['汲取', 20, { heal: 100 }, '20% 機率：回復造成傷害 100% 的生命'],
    weaken: ['削弱', 20, { weak: [20, 3] }, '20% 機率：命中時你的最大傷害 −20%，持續 3 回合'],
  };
  const EPAS = { dr: ['堅甲', '受到的傷害 −{v}%'], regen: ['再生', '每次攻擊時回復 {v}% 最大生命'], enrage: ['狂怒', '生命低於一半時最大傷害 +{v}%'], reflect: ['荊棘', '反彈受到傷害的 {v}%'] };
  const mkSp = (k, o) => Object.assign({ k, name: ESP[k][0], chance: ESP[k][1], desc: ESP[k][3] }, ESP[k][2], o || {});
  const mkPas = (k, v) => ({ k, v, name: EPAS[k][0], desc: EPAS[k][1].replace('{v}', v) });
  const KW = [[/源石蟲|毒|腐|枯朽/, 'poison'], [/冰|霜|雪|凍|寒/, 'freeze'], [/火|焰|焚|燃|熾/, 'burn'], [/狙|弩/, 'snipe'], [/吞噬|收割|血巫|吸/, 'drain'], [/穿刺|刀|劍|鞭|撕|狂奔/, 'bleed'], [/錘|粉碎|破陣|巨像|戰車|攻堅|石像/, 'stun'], [/吟唱|輕語|巫/, 'weaken']];
  const SP_POOL = { melee: ['smash', 'combo', 'stun', 'bleed'], ranged: ['snipe', 'barrage', 'poison', 'slow'], magic: ['burn', 'freeze', 'sleep', 'drain', 'weaken'] };
  const hsh = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const BOSS_SP = {
    enemy_1548_ltniak: [[{ name: '終末樂章', chance: 20, hits: 4, mult: 0.6, sure: 1, desc: '20% 機率：4 次必中攻擊，每次 60% 傷害' }, mkSp('weaken'), mkSp('sleep')], [mkPas('reflect', 10), mkPas('regen', 0.3)]],
    enemy_2039_syskad: [[mkSp('freeze'), mkSp('drain'), { name: '腐化之心', chance: 20, dot: ['腐化', 120, 10], desc: '20% 機率：命中時 10 秒內共受到其最大傷害 120% 的傷害' }], [mkPas('regen', 0.5)]],
    enemy_2057_smkght: [[{ name: '大地之鞭', chance: 20, mult: 1.8, stun: 1, desc: '20% 機率：造成 180% 傷害並使你暈眩 1 回合' }, mkSp('combo'), mkSp('bleed')], [mkPas('dr', 25)]],
    enemy_1537_mhrors: [[mkSp('burn'), mkSp('smash')], [mkPas('enrage', 30)]],
    enemy_1563_fthlgj: [[{ name: '萬火歸一', chance: 25, hits: 3, mult: 0.7, dot: ['灼燒', 60, 3], desc: '25% 機率：3 次攻擊，每次 70% 傷害並使你灼燒' }, mkSp('burn'), mkSp('barrage')], [mkPas('enrage', 40), mkPas('dr', 10)]],
    enemy_2089_skzjkl: [[{ name: '摩訶薩埵', chance: 20, mult: 2, desc: '20% 機率：造成 200% 傷害' }, mkSp('stun'), mkSp('combo')], [mkPas('regen', 0.3)]],
    enemy_2082_skzdd: [[mkSp('snipe'), { name: '聖衛鳴鐘', chance: 20, hits: 4, mult: 0.55, desc: '20% 機率：連射 4 次，每次 55% 傷害' }, mkSp('slow')], [mkPas('dr', 20)]],
    enemy_2081_skztxs: [[{ name: '黑冠', chance: 20, hits: 3, mult: 0.8, sure: 1, desc: '20% 機率：3 次必中攻擊，每次 80% 傷害' }, mkSp('weaken'), mkSp('stun', { chance: 10 }), mkSp('bleed', { chance: 10 })], [mkPas('dr', 15), mkPas('enrage', 30)]],
    enemy_1503_talula: [[mkSp('burn', { chance: 30 }), mkSp('combo')], [mkPas('enrage', 30)]],
    enemy_1505_frstar: [[mkSp('freeze'), mkSp('slow', { desc: '20% 機率：命中時你的攻擊間隔 +30%，持續 3 回合' })], [mkPas('dr', 10)]],
    enemy_1507_mephi: [[mkSp('drain'), mkSp('weaken')], [mkPas('regen', 0.5)]],
  };
  for (const id in E) {
    const e = E[id]; if (e.base) continue;
    if (BOSS_SP[id]) { [e.sp, e.pas] = BOSS_SP[id]; continue; }
    const n = e.boss ? 3 : e.elite ? 2 : e.lv >= 15 ? 1 : 0; e.sp = []; e.pas = [];
    if (!n) continue;
    const keys = [], kw = KW.find(([re]) => re.test(e.name)), pool = SP_POOL[e.type], h = hsh(id);
    if (kw) keys.push(kw[1]);
    for (let i = 0; keys.length < n && i < 12; i++) { const k = pool[(h + i * 3) % pool.length]; if (!keys.includes(k)) keys.push(k); }
    e.sp = keys.map(k => mkSp(k));
    if (e.boss) { const k = ['dr', 'regen', 'enrage', 'reflect'][h % 4]; e.pas.push(mkPas(k, { dr: 15, regen: 0.3, enrage: 30, reflect: 10 }[k])); }
    else if (e.elite && e.lv >= 40) { const k = /盾|重裝|重甲|裝甲|戰車|巨像|石像/.test(e.name) ? 'dr' : ['dr', 'regen', 'enrage', 'reflect'][h % 4]; e.pas.push(mkPas(k, { dr: 10, regen: 0.2, enrage: 20, reflect: 5 }[k])); }
  }
  for (const id in E) { const e = E[id]; if (e.base) { e.sp = E[e.base].sp; e.pas = E[e.base].pas; } }
  // ═════ v40：王庭之霧照梅沃爾 Into the Mist 重做 ═════
  // 20 隻從高階敵人隨機抽出的「受侵蝕」敵人（受到傷害 −20%、每次攻擊 70% 機率疊一層侵蝕：最大生命 −1%，最多 50 層，擊破後清空），再接三個首領階段
  // 首領階段只能用與首領相同的攻擊類型造成傷害，每個階段開始前暫停，讓你更換裝備組
  const mkVar = (pre, id, o) => { const b = E[id]; E[pre + id] = Object.assign({}, b, { id: pre + id, orig: id, pas: (b.pas || []).slice() }, o); return pre + id; };
  const AFF_PAS = { k: 'dr', v: 20, name: '受侵蝕', desc: '受到的傷害 −20%；每次攻擊 70% 機率使你疊一層「侵蝕」（最大生命 −1%，最多 50 層）' };
  const MIST_POOL = Object.values(E).filter(e => !e.base && !e.orig && !e.boss && e.lv >= 85 && e.lv <= 140 && AREAS.some(a => a.enemies.includes(e.id))).map(e => mkVar('aff_', e.id, { name: '受侵蝕的' + e.name, afflict: 70, pas: [...(e.pas || []), AFF_PAS] }));
  {
    const d = DUNGEONS.find(x => x.id === 'dgE'), bosses = d.enemies.slice(-3);
    E.enemy_2081_skztxs.type = 'magic'; // 梅沃爾三階段分別為近戰、遠程、魔法
    bosses.forEach(id => Object.assign(E[id], { styleLock: true, afflict: 70, mistBoss: true }));
    Object.assign(d, { dyn: 'mist', slayerLv: 90, poolN: 20, enemies: bosses, pool: MIST_POOL, gold: [1000000, 1000000], petAt: 5, pet: 'char_4134_cetsyr', books: ['lore_dawn', 'lore_end'] });
  }
  // ═════ v40：「黑暗降臨」事件（梅沃爾 Impending Darkness Event，本體最終地城）═════
  // 5 輪；每輪開始選一個敵人修正（之後整個事件都生效、會累加）；每輪依序清完 4 個高階懸賞區域（每區 5～8 隻隨機敵人，最後一隻是「霧中首領」），再擊敗「恐懼之器」
  const EV_AREAS = ['s9', 's10', 's11', 's12'];
  const MB_PAS = { k: 'dr', v: 20, name: '霧中首領', desc: '生命 +20%、受到的傷害 −20%、攻擊間隔 −20%、命中與閃避 +20%' };
  AREAS.filter(a => EV_AREAS.includes(a.id)).forEach(a => a.enemies.forEach(id => mkVar('mb_', id, { name: E[id].name + '（霧中首領）', hp: Math.round(E[id].hp * 1.2), interval: +(E[id].interval * 0.8).toFixed(2), acc: Math.round(E[id].acc * 1.2), eva: Math.round(E[id].eva * 1.2), pas: [...(E[id].pas || []), MB_PAS] })));
  const BANE_SP = [
    { name: '脆弱心智', chance: 30, mult: 0.65, weak: [30, 3], desc: '30% 機率：造成 65% 傷害，命中時你的傷害 −30%，持續 3 回合' },
    { name: '霧行', chance: 20, immune: 3, desc: '20% 機率：遁入迷霧，接下來 3 回合免疫你的所有傷害（已生效時改為一般攻擊）' },
    { name: '窒息', chance: 20, sure: 1, mult: 0.3, dot: ['窒息', 200, 4], sleepBelow: 50, desc: '20% 機率：必中，4 秒內共受到其最大傷害 200% 的傷害；你的生命低於一半時沉睡 2 回合' },
    { name: '壓倒之力', chance: 30, hits: 8, mult: 0.8, dot: ['灼燒', 60, 3], dotChance: 20, desc: '30% 機率：8 次攻擊，每次 80% 傷害；20% 機率使你灼燒' },
  ];
  const BANE_PAS = [{ k: 'dr', v: 50, name: '侵蝕之力', desc: '受到的傷害 −50%；每次攻擊必定疊一層侵蝕；只會受到與自身相同攻擊類型的傷害；免疫暈眩、凍結、沉睡、遲滯與弱化術式' }];
  // 恐懼之器每次出現都隨機一種攻擊類型（梅沃爾 Bane 的攻擊類型隨機）；第 5 輪為強化版
  [['bane', 150], ['bane_final', 160]].forEach(([id, lv], i) => {
    enemy(id, '恐懼之器' + (i ? '・終焉' : ''), lv, { boss: 1, type: 'magic', icon: P('enemy/enemy_1536_ncrmcr'), styleLock: true, afflict: 100, ccImmune: true, randType: true, sp: BANE_SP, pas: BANE_PAS, bone: 'bone3' });
    Object.assign(E[id], i ? { hp: 24000, maxHit: 760 } : { hp: 16000, maxHit: 700 }); // 梅沃爾 Bane：16,000 生命
  });
  const EV_MODS = [
    { id: 'em1', name: '狂暴', txt: '敵人最大傷害 +10%', k: 'maxHit', v: 10 }, { id: 'em2', name: '堅韌', txt: '敵人受到的傷害 −10%', k: 'dr', v: 10 },
    { id: 'em3', name: '迅捷', txt: '敵人攻擊間隔 −10%', k: 'spd', v: 10 }, { id: 'em4', name: '精準', txt: '敵人命中 +20%', k: 'acc', v: 20 },
    { id: 'em5', name: '靈巧', txt: '敵人閃避 +20%', k: 'eva', v: 20 }, { id: 'em6', name: '再生', txt: '敵人每次攻擊回復 0.5% 最大生命', k: 'regen', v: 0.5 },
    { id: 'em7', name: '蔓延', txt: '敵人每次攻擊額外 20% 機率疊一層侵蝕', k: 'aff', v: 20 }, { id: 'em8', name: '破甲', txt: '你的傷害減免 −5%', k: 'pdr', v: 5 },
  ];
  // 力量之盾與力量之戒（依序為第 1～4 輪獎勵）
  item('sh_melee', '近戰力量之盾', 'equip/uniequip_003_hsguma', 6, 1000000, 'gear', { gear: { slot: 'armor', tier: 8, req: 99, skill: 'defence', dr: 9, mods: { 'mh:melee': 10, 'stunHit:melee': 10, eDrNeg: 5 } }, desc: '近戰最大傷害 +10%、近戰命中時 10% 機率使敵人暈眩、敵人受到的傷害減免 −5%。' });
  item('sh_ranged', '遠程力量之盾', 'equip/uniequip_003_hsguma', 6, 1000000, 'gear', { gear: { slot: 'armor', tier: 8, req: 99, skill: 'defence', dr: 9, mods: { 'mh:ranged': 10, eDrNeg: 5 } }, desc: '遠程最大傷害 +10%、敵人受到的傷害減免 −5%。' });
  item('sh_magic', '源石技藝力量之盾', 'equip/uniequip_003_hsguma', 6, 1000000, 'gear', { gear: { slot: 'armor', tier: 8, req: 99, skill: 'defence', dr: 9, mods: { 'mh:magic': 10, eDrNeg: 5 } }, desc: '源石技藝最大傷害 +10%、敵人受到的傷害減免 −5%。' });
  item('ring_power', '力量之戒', 'equip/uniequip_002_silent', 6, 1000000, 'gear', { gear: { slot: 'ring', tier: 8, req: 99, skill: 'attack', mods: { minHitPct: 5, eDrNeg: 5 } }, desc: '最大傷害的 5% 加到最小傷害、敵人受到的傷害減免 −5%。' });
  const EVENT = { id: 'dgF', name: '黑暗降臨', icon: P('enemy/enemy_1536_ncrmcr'), prev: 'dgE', slayerLv: 85, areas: EV_AREAS, rounds: 5, rewards: ['sh_melee', 'sh_ranged', 'sh_magic', 'ring_power'], pet: 'char_4133_logos', book: 'lore_dark', firstClear: 5000 };
  PETS.push({ id: 'char_4134_cetsyr', name: '「文明的存續」', src: 'dungeon', mods: { maxhit: 2 }, icon: P('avatar/char_4134_cetsyr') }, { id: 'char_4133_logos', name: '邏各斯', src: 'dungeon', mods: { eDrNeg: 1 }, icon: P('avatar/char_4133_logos') });
  // ═════ v41：暗水（梅沃爾 Dark Waters，通關王庭之霧後的懸賞 90 區域）═════
  // 區域效果：你的攻擊間隔 +40%。三種敵人各有「迷霧閃避」（2 回合內閃避、受到的傷害減免 +30%，攻擊間隔 −30%）
  const ELUDE = { name: '迷霧閃避', chance: 50, buff: [30, 2], desc: '50% 機率：2 回合內閃避 +30%、傷害減免 +30%、攻擊間隔 −30%（已生效時改為一般攻擊）' };
  const DW = [
    ['enemy_1438_dspred_2', '深海掠食者', 128, 'melee', { name: '連續撲殺', chance: 50, hits: 2, mult: 1, desc: '50% 機率：連續攻擊 2 次' }, 'tidal'],
    ['enemy_1440_dselec_2', '深海放電者', 131, 'ranged', { name: '衝擊波', chance: 50, mult: 1.25, stun: 1, desc: '50% 機率：造成 125% 傷害，命中時使你暈眩 1 回合' }, 'shock'],
    ['enemy_1437_dsfull_2', '深海溢流者', 134, 'magic', { name: '深淵詛咒', chance: 50, mult: 1, weak: [30, 3], desc: '50% 機率：命中時你的傷害 −30%，持續 3 回合' }, 'ocean'],
  ];
  const DW_W = {
    tidal: ['潮汐之刃', 'WARRIOR', 'equip/uniequip_002_deepcl', { name: '潮汐', chance: 25, hits: 2, mult: 0.9, sure: true, desc: '25% 機率發動 2 次必中攻擊，每次 90% 傷害' }],
    shock: ['衝擊波', 'SNIPER', 'equip/uniequip_002_breeze', { name: '震盪射擊', chance: 25, hits: 1, mult: 1.6, stun: 1, desc: '25% 機率造成 160% 傷害並使敵人暈眩 1 回合' }],
    ocean: ['海之歌', 'CASTER', 'equip/uniequip_002_bubble', { name: '海潮詠唱', chance: 25, hits: 3, mult: 0.55, sure: true, desc: '25% 機率發動 3 次必中術式，每次 55% 傷害' }],
  };
  DW.forEach(([id, nm, lv, ty, sp, wk]) => {
    enemy(id, nm, lv, { elite: true, type: ty, sp: [ELUDE, sp], pas: [{ k: 'dr', v: 25, name: '深海甲殼', desc: '受到的傷害 −25%' }] });
    item('dws_' + wk, DW_W[wk][0] + '碎片', 'act26side_token_fragmenta', 5, 2000, 'misc', { ovl: P('enemy/' + id), desc: '暗水的「' + nm + '」掉落。50 個＋龍門幣 300 萬可在物品視窗升級為「' + DW_W[wk][0] + '」（比照梅沃爾暗水碎片）。' });
    const [wn, cls, ic, spc] = DW_W[wk], g = Object.assign(gearStats(cls, 8.2), { tier: 8, req: 90 }); for (const k in g) if (typeof g[k] === 'number') g[k] = Math.round(g[k]);
    item('dw_' + wk, wn, ic, 6, 3200000, 'gear', { gear: g, desc: '暗水碎片打造的武器（比照梅沃爾 Tidal Edge／Shockwave／Ocean Song）。特殊攻擊「' + spc.name + '」：' + spc.desc });
    I['dw_' + wk].gear.special = spc;
    UPGRADES.push({ id: 'dw_' + wk, from: [['dws_' + wk, 50]], gold: 3000000 });
  });
  area('s13', '暗水', '懸賞 Lv90・需通關「王庭之霧」・區域效果：攻擊間隔 +40%', DW.map(([id, nm, lv, ty]) => [id, nm, lv, { elite: true, type: ty }]),
    [...SL(130, 4), ...DW.map(x => ['dws_' + x[5], 20, 1, 1])], ['2004', 0.4], { kind: 'slayer', slayerLv: 90, needDg: 'dgE', fx: { int: 40 }, pet: 'char_1012_skadi2', petP: 1 / 7500 });
  DW.forEach(([id, , , , sp, wk]) => { E[id].loot = [...SL(130, 4), ['dws_' + wk, 20, 1, 1]]; E[id].sp = [ELUDE, sp]; E[id].pas = [{ k: 'dr', v: 25, name: '深海甲殼', desc: '受到的傷害 −25%' }]; });
  PETS.push({ id: 'char_1012_skadi2', name: '濁心斯卡蒂', src: 'area', mods: { int: 2 }, icon: P('avatar/char_1012_skadi2') });
  // ═════ v41：眾神據點（梅沃爾 Stronghold of the Gods：通關王庭之霧 5 次、懸賞 95）═════
  {
    const mobs = GODS.map(g => g.en[7][0]), gods = GODS.map(g => g.boss), mist = DUNGEONS.find(x => x.id === 'dgE').enemies;
    const s5 = { id: 's5', name: '眾神據點', lv: [140, 160, 180], flat: true, bossHp: 1.5, gold: [1000000, 1000000], fcMul: 2, reqDg: 'dgE', reqDgN: 5, slayerLv: 95,
      enemies: [...mobs.flatMap(m => Array(10).fill(m)), ...gods, ...mist], icon: P('enemy/enemy_2081_skztxs'), pet: 'char_1035_wisdel', petName: '維什戴爾',
      enh: [[{ maxhit: 3 }, '最大傷害 +3%'], [{ dr: 1 }, '傷害減免 +1%'], [{ masteryXP: 2 }, '精通經驗 +2%']], sup: [{ maxhit: 6, dr: 2, masteryXP: 4, hp: 4 }, '最大傷害 +6%、傷害減免 +2%、精通經驗 +4%、最大生命 +4%'] };
    STRONGHOLDS.push(s5); addSH(s5);
    PETS.push({ id: s5.pet, name: s5.petName, src: 'stronghold', mods: { maxhit: 2, dr: 1 }, icon: P('avatar/' + s5.pet) });
  }
  // ═════ v42：補齊梅沃爾本體夥伴 ═════
  [
    // 戰鬥技能夥伴：每次造成傷害時依攻擊間隔與等級擲骰（梅沃爾 Bruce／Lil Ron／Leonardo／Finn／Marahute／Salem／Monk-ey／Asura）
    ['char_1028_texas2', '緘默德克薩斯', 'attack', { 'hid:attack': 3 }], ['char_350_surtr', '史爾特爾', 'strength', { 'hid:strength': 3 }],
    ['char_2026_yu', '余', 'defence', { dr: 1 }], ['char_293_thorns', '棘刺', 'hitpoints', { hp: 10 }],
    ['char_340_shwaz', '黑', 'ranged', { ammoPres: 5 }], ['char_1016_agoat2', '純燼艾雅法拉', 'arts', { runePres: 5 }],
    ['char_4040_rockr', '洛洛', 'command', { prayPres: 5 }], ['char_4065_judge', '斥罪', 'bounty', { slayCoin: 20 }],
    // 神殿地城（梅沃爾 Aquarias／Norman／Erran／Ren：通關時 1/150）
    ['char_4027_heyak', '霍爾海雅', 'dungeon', { 'dbl:all': 1 }, 'dgA'], ['char_1031_slent2', '淬羽赫默', 'dungeon', { prayPres: 3 }, 'dgB'],
    ['char_2024_chyue', '重岳', 'dungeon', { dr: 1 }, 'dgC'], ['char_2014_nian', '年', 'dungeon', { maxhit: 2 }, 'dgD'],
    ['char_4014_lunacu', '子月', 'area', { eva: 5 }],            // 梅沃爾 Peri：險峻山巔每次擊破 1/7500
    ['char_4019_ncdeer', '九色鹿', 'golbin', { lootDbl: 1 }],     // 梅沃爾 Golden Golbin：累計擊破 42,069 名整合運動士兵
    ['char_4048_doroth', '多蘿西', 'mark', { famPres: 10 }],      // 梅沃爾 Mark：所有召喚印記達到 Lv 4
    ['char_4046_ebnhlz', '黑鍵', 'ty', { masteryXP: 3 }],         // 梅沃爾 Ty：獲得精通經驗的動作擲骰
    ['char_4110_delphn', '戴菲恩', 'saki', { masteryXP: 1 }],     // 梅沃爾 Saki：任一項目精通經驗達到 120 級（104,273,167）
    // 城鎮「貓咪驛站」購買（梅沃爾 Malcs Cats 的六隻貓）
    ['char_4041_chnut', '褐果', 'cat', { 'xp:town': 2 }, null, [35, 1]], ['char_4004_pudd', '布丁', 'cat', { townProd: 2 }, null, [35, 2]],
    ['char_308_swire', '詩懷雅', 'cat', { 'dbl:all': 1 }, null, [40, 4]], ['char_4098_vvana', '薇薇安娜', 'cat', { townHappy: 2 }, null, [60, 6]],
    ['char_1019_siege2', '維娜・維多利亞', 'cat', { gold: 5 }, null, [80, 8]], ['char_478_kirara', '綺良', 'cat', { townEdu: 2 }, null, [95, 10]],
  ].forEach(([id, name, src, mods, dg, buy]) => {
    PETS.push({ id, name, src, mods, icon: P('avatar/' + id), buy: buy ? { gold: 1000000, lv: buy[0], n: buy[1] } : undefined });
    if (dg) { const d = DUNGEONS.find(x => x.id === dg); d.pet = id; d.petChance = 1 / 150; }
  });
  { const s12 = AREAS.find(a => a.id === 's12'); s12.pet = 'char_4014_lunacu'; s12.petP = 1 / 7500; }
  TOWN_B.push({ id: 'cats', name: '貓咪驛站', ic: 'trap_555_xb2cbp', icon: P('avatar/trap_555_xb2cbp'), lv: 35, max: 10, w: 1, fx: { happy: 1 }, cost: { build: 60, stone: 40, gold: 3700 }, desc: '可在城鎮購買貓咪夥伴（比照梅沃爾 Malcs Cats）' });

  // ═════ v42：第三階增益術式（梅沃爾 Tier III Auroras：需裝備「艾利之書」）═════
  item('book_eli', '艾利之書', 'equip/uniequip_002_nights', 5, 150000, 'gear', { gear: { slot: 'armor', mdmg: 10, def: 18, tier: 3, req: 1, skill: 'arts' }, desc: '源石技藝副手。裝備時增益術式的第一種結晶消耗 −1，並可使用第三階增益術式（比照梅沃爾 Book of Eli）。卡茲戴爾殘影通關時 1/230 掉落。' });
  DUNGEONS.find(x => x.id === 'd4').extra = [...(DUNGEONS.find(x => x.id === 'd4').extra || []), ['book_eli', 1 / 230, 1]];
  [['au_sg3', '迅捷術式 III', 'skcom_quickattack', 65, { eva: 15, intMs: 300 }, '閃避 +15%、攻擊間隔 −0.3 秒', [['rn5', 5], ['rn3', 3]]],
    ['au_fy3', '怒火術式 III', 'mlynar_1', 75, { mEva: 15, maxFlat: 75 }, '法術閃避 +15%、最大傷害 +75', [['rn5', 5], ['rn4', 3]]],
    ['au_fv3', '汲取術式 III', 'nightm_1', 85, { mEva0: 15, life: 15 }, '近戰閃避 +15%、吸血 15%', [['rn6', 5], ['rn4', 3]]],
    ['au_ch3', '充能術式 III', 'akkord_1', 95, { minHit: 40 }, '最小傷害 +40', [['rn6', 4], ['rn5', 4], ['rn4', 3]]],
  ].forEach(([id, name, ic, lv, fx, desc, runes]) => AURAS.push({ id, name, icon: P('skill/' + ic), lv, tier: 2, fx, desc: desc + '（需裝備艾利之書）', runes, book: true }));
  AURAS.sort((a, b) => a.lv - b.lv);

  // ═════ v42：召喚協同補齊（梅沃爾本體幾乎每一對召喚物都有協同效果）═════
  {
    const ids = Object.keys(FAM), have = new Set(SYNERGY.map(s => [s.a, s.b].sort().join('|')));
    const GATH = ['salvage', 'mining', 'hunting', 'intel', 'farming'], ART = ['workshop', 'crafting', 'fletching', 'refining', 'pharmacy', 'cooking'];
    const CB = [{ acc: 4, maxhit: 2 }, { dr: 1, eva: 4 }, { regen: 30, hp: 20 }, { lifesteal: 3 }, { maxhit: 3 }, { acc: 6 }, { eva: 6 }, { lootDbl: 2 }, { slayCoin: 10 }, { reflect: 5 }, { gold: 5 }];
    const kinds = sk => GATH.includes(sk) ? ['dbl', 'int', 'xp'] : ART.includes(sk) ? ['pres', 'dbl', 'xp', 'int'] : ['xp', 'int'];
    const VAL = { dbl: 3, int: 3, xp: 4, pres: 4 };
    let h = 0;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const a = FAM[ids[i]], b = FAM[ids[j]]; h++;
      if (have.has([a.id, b.id].sort().join('|'))) continue;
      const m = {};
      [...new Set([...a.skills, ...b.skills].filter(s => s !== 'combat'))].forEach((sk, k) => { const ks = kinds(sk), ty = ks[(h + k) % ks.length]; m[ty + ':' + sk] = VAL[ty]; });
      if (a.combat || b.combat) { const c = CB[(h * 7) % CB.length]; for (const x in c) m[x] = (m[x] || 0) + (a.combat && b.combat ? c[x] : Math.ceil(c[x] / 2)); }
      SYNERGY.push({ a: a.id, b: b.id, name: a.name + '×' + b.name, mods: m, gen: true });
    }
  }

  // ═════ v42：城鎮主線任務（梅沃爾 Township Main Tasks：簡單／普通／困難／非常困難／菁英）═════
  TOWN_TASKS.forEach(x => { x.tier = -1; });
  const TASK_TIERS = [
    { name: '簡單', lo: 1, hi: 30, gq: 100, aq: 25, kq: 25, xq: 5000, gold: 5000, coin: 50, el: [1, 25], g: 2, bq: 3, bossq: 5, rec: '2003', recq: 3 },
    { name: '普通', lo: 20, hi: 50, gq: 300, aq: 75, kq: 50, xq: 50000, gold: 25000, coin: 250, el: [15, 50], g: 3, bq: 6, bossq: 10, rec: '2003', recq: 10 },
    { name: '困難', lo: 40, hi: 70, gq: 1000, aq: 200, kq: 150, xq: 500000, gold: 500000, coin: 1500, el: [40, 80], g: 4, bq: 10, bossq: 25, rec: '2004', recq: 5 },
    { name: '非常困難', lo: 60, hi: 85, gq: 3000, aq: 500, kq: 400, xq: 2000000, gold: 5000000, coin: 4000, el: [70, 110], g: 5, bq: 15, bossq: 50, rec: '2004', recq: 15 },
    { name: '菁英', lo: 80, hi: 99, gq: 8000, aq: 1500, kq: 1000, xq: 10000000, gold: 10000000, coin: 8000, el: [95, 135], g: 6, bq: 20, bossq: 100, rec: '4002', recq: 5 },
  ];
  {
    const band = (sk, T) => (A[sk] || []).filter(a => a.out && I[a.out[0]] && a.out[0] !== 'GOLD' && a.lv >= T.lo && a.lv <= T.hi).sort((x, y) => x.lv - y.lv).map(a => a.out[0]);
    const pick = (arr, k, off) => { const u = [...new Set(arr)]; if (!u.length) return []; const out = []; for (let i = 0; i < k && i < u.length; i++) out.push(u[Math.floor(((i + off * 0.5) * u.length) / k) % u.length]); return [...new Set(out)]; };
    const nm = id => I[id].name;
    const killable = [...new Set(AREAS.flatMap(a => a.enemies))].filter(id => E[id] && !E[id].orig && !E[id].sh);
    const bosses = DUNGEONS.filter(d => !d.sh).map(d => d.enemies[d.enemies.length - 1]).filter(id => E[id]);
    const XPG = [['salvage', 'mining', 'hunting'], ['cooking', 'power', 'workshop'], ['crafting', 'fletching', 'refining'], ['pharmacy', 'intel', 'farming'], ['summon', 'tarot', 'training']];
    const CLS = ['pioneer', 'guard', 'tank', 'sniper', 'caster', 'medic', 'supporter', 'special'];
    TASK_TIERS.forEach((T, ti) => {
      let n = 0; const push = (kind, req, txt, rw) => TOWN_TASKS.push({ id: 'm' + ti + '_' + (++n), tier: ti, kind, req, txt, reward: Object.assign({ gold: T.gold }, rw) });
      const next = TASK_TIERS[ti + 1] || T;
      // 繳交採集物（4）
      ['salvage', 'mining', 'hunting'].forEach((sk, k) => { const it = pick(band(sk, T), 2, k); if (it.length) push('items', it.map(id => [id, T.gq]), '', { items: [['mtok_' + sk, 2 + ti * 2]] }); });
      { const it = ['salvage', 'mining', 'hunting'].map(sk => band(sk, T).slice(-1)[0]).filter(Boolean); push('items', it.map(id => [id, Math.round(T.gq / 2)]), '', { coin: T.coin }); }
      // 繳交加工品（5）
      ['cooking', 'workshop', 'refining', 'fletching', 'pharmacy'].forEach((sk, k) => { const it = pick(band(sk, T), 3, k); if (it.length) push('items', it.map(id => [id, sk === 'pharmacy' ? Math.max(5, Math.round(T.aq / 5)) : T.aq]), '', { items: [['mtok_' + sk, 2 + ti * 2]] }); });
      // 繳交模組（1）
      { const cs = [0, 1, 2, 3].map(k => CLS[(k + ti * 2) % CLS.length]).map(c => 'g_' + c + T.g).filter(id => I[id]); if (cs.length) push('items', cs.map(id => [id, 1]), '', { items: [['modtok' + Math.min(3, 1 + Math.floor(ti / 2)), 1 + ti]] }); }
      // 召喚協議（1）
      { const fs2 = Object.values(FAM).filter(x => x.lv >= T.lo && x.lv <= T.hi).slice(0, 2).map(x => x.id); if (fs2.length) push('items', fs2.map(id => [id, T.aq]), '', { items: [['sh' + Math.min(4, ti + 1), 10 + ti * 5]] }); }
      // 擊破敵人（5）
      { const es = killable.filter(id => E[id].lv >= T.el[0] && E[id].lv <= T.el[1]).sort((a, b) => E[a].lv - E[b].lv);
        for (let k = 0; k < 5 && es.length; k++) { const a = es[Math.floor(k * es.length / 5)], b = es[Math.floor((k + 0.5) * es.length / 5)]; const req = [...new Set([a, b])].map(id => [id, E[id].boss || E[id].elite ? Math.ceil(T.kq / 15) * 5 : T.kq]); push('kill', req, '', { coin: T.coin, items: [[T.rec, T.recq]] }); } }
      // 擊破地城首領（1）
      { const bs = bosses.filter(id => E[id].lv >= T.el[0] && E[id].lv <= T.el[1] + 20).slice(0, 2); if (bs.length) push('kill', bs.map(id => [id, T.bossq]), '', { coin: T.coin * 2, items: [['7003', 1 + ti]] }); }
      // 技能經驗（2）
      [XPG[ti], XPG[(ti + 2) % 5]].forEach(g => push('xp', g.map(sk => [sk, T.xq]), '', { orundum: [50, 100, 200, 300, 500][ti] }));
      // 建築（2）
      TOWN_B.filter(b => b.lv <= T.hi && b.max >= T.bq && !(b.fx && b.fx.worship)).slice(ti * 2, ti * 2 + 2).forEach(b => push('b', [[b.id, Math.min(b.max, T.bq)]], '', { res: { build: 100 * (ti + 1), stone: 60 * (ti + 1) } }));
    });
    TOWN_TASKS.forEach(x => {
      if (x.tier < 0 || x.txt) return;
      x.txt = x.kind === 'items' ? '繳交 ' + x.req.map(([id, q]) => nm(id) + ' ×' + q.toLocaleString()).join('、')
        : x.kind === 'kill' ? '擊破 ' + x.req.map(([id, q]) => E[id].name + ' ×' + q.toLocaleString()).join('、')
          : x.kind === 'xp' ? '獲得 ' + x.req.map(([sk]) => SK[sk].name).join('、') + ' 經驗各 ' + x.req[0][1].toLocaleString()
            : '擁有 ' + x.req.map(([id, q]) => q + ' 座' + TOWN_B.find(b => b.id === id).name).join('、');
    });
  }
  SHOP.push({ id: 'trainEnh', group: '一般', name: '演習費用減免強化', desc: '演習關卡的材料費用減免上限由 95% 提高到 100%（比照梅沃爾 Agility Item Cost Reduction Enhancement）', icon: P('bskill/bskill_train_all'), costs: [250000000], req: ['training', [99]], reqDg: 'dgE', reqDgN: 5 });
  // 傳說書（梅沃爾 Lore）：首次通關指定地城時取得，可在倉庫閱讀；內容為本作原創
  const LORE = [
    ['lore_past', '燃燒的過去', 'd5', '切爾諾伯格陷落之前，移動城市的引擎從未停歇。有人說天災只是自然，有人說它是一封寫給大地的回信。羅德島的檔案室裡，第一份紀錄只有一句話：「我們來得太晚。」\n\n但晚到的人也能選擇不再離開。'],
    ['lore_air', '高塔的回聲', 'dgA', '巫王把聲音藏進塔的每一層磚縫。登塔的人會聽見自己的名字被念出，一次比一次溫柔，直到他忘記自己為何而來。\n\n回聲終會散去，留下的只有攀登的人。'],
    ['lore_water', '雪祀之歌', 'dgB', '雪原上的祭司說，海是倒過來的天空。伊莎瑪拉在冰層下唱歌，歌聲讓凍土裂開，也讓信徒的心變得與冰一樣澄澈而寒冷。'],
    ['lore_earth', '大地之鞭', 'dgC', '哈蘭杜汗的騎士相信，大地記得每一道車轍。當他們舉起鞭子，不是為了驅趕牲口，而是提醒群山：它們也曾在戰火中移動。'],
    ['lore_fire', '萬火歸一', 'dgD', '火焰沒有國籍。它從薩爾貢的沙丘燒到烏薩斯的凍原，最後在一個名字前停下。那名字被所有火焰共同記住，也被所有灰燼共同遺忘。'],
    ['lore_hero', '最初的英雄與未知的惡', 'd7', '異質核心深處，有一段不屬於任何文明的訊號。博士在筆記邊緣寫下：「它不是在呼救，而是在倒數。」那一頁的其餘部分被撕去了。'],
    ['lore_dawn', '新的黎明', 'dgE', '王庭的霧散去時，倖存者看見的不是勝利，而是一片終於能看清的廢墟。他們開始搬石頭——為了讓下一個走進來的人，不必再迷路。'],
    ['lore_end', '終結的開始', 'dgE', '在霧的最深處，有人留下一行字：「當你讀到這裡，就代表霧不再保護你了。」字跡很新，像是剛寫下不久。'],
    ['lore_dark', '黑暗降臨', 'dgF', '恐懼並不需要形體。它借用了一副軀殼，學會了我們的語言，只為了問一個問題：「你們為什麼還不放棄？」\n\n羅德島的回答，寫在每一張還亮著燈的作戰記錄上。'],
  ];
  LORE.forEach(([id, n, dg, txt]) => item(id, n, 'item/act20side_token_book', 4, 0, 'misc', { lore: txt, loreDg: dg, use: 'read', desc: '傳說書：首次通關「' + (DUNGEONS.find(x => x.id === dg) || { name: '黑暗降臨' }).name + '」時取得。可在倉庫閱讀，也可在完成度頁隨時重讀。' }));

  // ═════ v39：城鎮信仰、季節、地形（梅沃爾 Township Worship／Seasons／Biomes）═════
  TOWN_B.push({ id: 'shrine', name: '祈禱所', ic: 'trap_617_xb2otml', lv: 10, max: 20, w: 1, fx: { worship: 20 }, cost: { stone: 40, build: 40, gold: 3000 }, icon: P('avatar/trap_617_xb2otml') },
    { id: 'statue', name: '神像', ic: 'trap_594_xb2ostn', lv: 40, max: 16, w: 0, fx: { worship: 100, happy: 1 }, cost: { stone: 200, metal: 80, gold: 50000 }, icon: P('avatar/trap_594_xb2ostn') });
  // 每季 3 天（城鎮演算 864 次），春→夏→秋→冬
  const SEASONS = [
    { id: 'spring', name: '春', happy: 50, edu: 50, gold: 0, prod: { food: 25, med: 25 }, txt: '幸福 +50%、教育 +50%、糧食與藥品產量 +25%' },
    { id: 'summer', name: '夏', happy: 0, edu: 25, gold: 25, prod: { stone: -25, metal: -25 }, txt: '教育 +25%、稅收 +25%、石材與鐵礦石產量 −25%' },
    { id: 'fall', name: '秋', happy: 0, edu: 0, gold: 0, prod: { build: 25 }, txt: '木材產量 +25%' },
    { id: 'winter', name: '冬', happy: -50, edu: -50, gold: -50, prod: { stone: 25, metal: 25, food: -25, med: -25, build: -25 }, txt: '幸福 −50%、教育 −50%、稅收 −50%、石材與鐵礦石 +25%、糧食／藥品／木材 −25%' },
  ];
  const SEASON_TICKS = 864;
  // 信仰：與四座神殿地城的神祇對應（梅沃爾 Aeris／Glacia／Terran／Ragnar）；信仰值上限 2000，達到 5／25／50／85／95% 時解鎖效果，祂的季節效果加倍
  const DEITIES = [['aeris', '巫王', 'enemy_1548_ltniak', 'spring', 'food', 'med'], ['glacia', '伊莎瑪拉', 'enemy_2039_syskad', 'winter', 'metal', 'stone'], ['terran', '哈蘭杜汗', 'enemy_2057_smkght', 'fall', 'build', 'stone'], ['ragnar', '萬火', 'enemy_1563_fthlgj', 'summer', 'metal', 'food']]
    .map(([id, name, ic, season, a, b]) => ({ id, name, icon: P('enemy/' + ic), season, cps: [[0, { prod: { [a]: -10 } }], [5, { prod: { [a]: 10 } }], [25, { cost: 15 }], [50, { prod: { [a]: 25, [b]: 15 } }], [85, { prod: { [b]: 25 }, happy: 10 }], [95, { cost: 25, edu: 10 }]] }));
  // 地形：每座建築都蓋在某個地形上，地形改變該建築的資源產量
  const BIOMES = [['grass', '草原', 1, { food: 25 }], ['forest', '森林', 1, { build: 25 }], ['mount', '山地', 1, { stone: 25, metal: 10 }], ['water', '水域', 1, { food: 10, med: 10 }],
    ['swamp', '沼澤', 15, { med: 50, food: -25 }], ['valley', '谷地', 15, { food: 10, build: 10, stone: 10, metal: 10, med: 10 }], ['arid', '荒漠平原', 15, { metal: 25, stone: 25, food: -25 }],
    ['jungle', '叢林', 35, { build: 50, med: 25, food: -10 }], ['desert', '沙漠', 35, { stone: 50, metal: 25, food: -50 }], ['snow', '雪原', 35, { metal: 50, food: -50 }]].map(([id, name, lv, mul]) => ({ id, name, lv, mul, max: 40 }));
  // v40：梅沃爾拾荒項鍊（Amulet of Looting）：裝備後戰利品自動存入倉庫；原作從蜘蛛森林寶箱 4.55% 開出，這裡放在「龍門暗巷」的通關獎勵
  item('jw_loot', '拾荒項鍊', 'equip/uniequip_002_bpipe', 4, 780, 'gear', { gear: { slot: 'amulet', tier: 3, req: 1, skill: 'attack', mods: { autoLoot: 1 } }, desc: '裝備後，作戰戰利品自動存入倉庫（比照梅沃爾 Amulet of Looting）。沒有作戰數值。' });
  { const d = DUNGEONS.find(x => x.id === 'd2'), tot = d.reward.reduce((s, r) => s + r[1], 0); d.reward.push(['jw_loot', +(tot * 0.0477).toFixed(2), 1, 1]); }
  SHOP.push({ id: 'lootStack', group: '一般', name: '戰利品堆疊', desc: '戰利品欄中的同種物品會堆疊（未購買時，只有素材骨類會堆疊）。比照梅沃爾 Loot Container Stacking', icon: P('bskill/bskill_man_limit_cost1'), costs: [75000000], req: null, reqDg: 'dgD', mats: [[['bounty', 25000], ['jw_loot', 5]]] });
  // 精通代幣（梅沃爾 Mastery Token）：每個有精通的技能一種，使用後精通池 +0.1% 上限
  for (const id in I) if (I[id].name.includes('{SK}') || (I[id].desc || '').includes('{SK}')) { const k = I[id].capeOf || I[id].glove; I[id].name = I[id].name.replace('{SK}', SK[k].name); I[id].desc = I[id].desc.replace('{SK}', SK[k].name); }
  ['farming', ...Object.keys(A)].forEach(k => { if (SK[k] && !I['mtok_' + k]) item('mtok_' + k, SK[k].name + '精通代幣', 'MTL_SKILL2', 3, 0, 'misc', { mtok: k, use: 'mtok', desc: '使用後「' + SK[k].name + '」精通池增加上限的 0.1%。' }); });
  BOUNTY_SHOP.push({ id: 'autoFight', name: '自動懸賞作戰', desc: '自動接取的新懸賞會直接切換為作戰目標（地城中不會切換；可在懸賞頁關閉）', icon: P('item/1stact'), price: 3000, once: true });
  window.RI = { I, SK, A, E, AREAS, CLS, CLASS_PASSIVE, ELITE_GOLD, SHOP, BUY, CATS, LINES, NONCOMBAT, GATHER, ARTISAN_PRES, GEMS, HUNT_AREAS, FISH_SPECIAL, FISH_JUNK,
    FARM, PLOTS, INTEL_AREAS, CAPES, GLOVES, POT, POTIONS, GEAR_SLOTS, OBSTACLES, SPELLS, CURSES, AURAS, ALT_MAGIC, RAID, TACTICS, DUNGEONS, PETS, BOUNTY_SHOP, SLAYER_TIERS, TAROT_UNIQUE, TAROT_STD_ML, TAROT_UQ_ML, POT_TIER_ML, ROMAN,
    FAM, SYNERGY, TOWN_RES, TOWN_B, TOWN_DONATE, TOWN_TRADE, TOWN_TASKS, CONSUMABLES, STRONGHOLDS, SH_TIER, ENH, SH_RUNS, PILLARS, ELITE_PILLARS, EVENT, EV_MODS, LORE, MIST_POOL, TASK_TIERS, ANCIENT, UPGRADES, ESP, SEASONS, SEASON_TICKS, DEITIES, BIOMES, GODS };
})();
