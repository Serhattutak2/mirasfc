/* ============================================================
   MİRAS FC — v5.2 · Çok dil ve kültür
   - Diller: Türkçe, English, Deutsch, Español, 中文 (menü + ayarlar).
   - Kültür: karakterin büyüdüğü ülkenin kültürüne göre anne, baba,
     kardeş, arkadaş, sevgili ve çocuk isimleri.
   - Oyun dili seçilince yeni hayatın varsayılan ülkesi o dilin ülkesi
     olur (EN → İngiltere, DE → Almanya, ES → İspanya, ZH → Çin).
   - Karakter ekranında: seçtiğin ülkenin diline tek dokunuşla geç.
   - Çin Süper Ligi eklendi (eski kayıtlara da otomatik eklenir).
   ============================================================ */
(function () {
  /* ---------- 1) Çin ---------- */
  COUNTRIES.push({ n: 'Çin', k: 'a', e: .9, tax: .45, inh: 0, nb: 2, euro: 2, el: 1, lang: 'zh', tiers: [{ n: 'Çin Süper Ligi', size: 16 }] });
  CLUBS1['Çin'] = [['Shanghai Port', 69, '#c8102e', '#ffffff', 70, 'Şanghay'], ['Shanghai Shenhua', 69, '#1d3f8f', '#ffffff', 85, 'Şanghay'], ['Chengdu Rongcheng', 68, '#c8102e', '#f2c500', 75, 'Chengdu'], ['Beijing Guoan', 68, '#0a7a3d', '#ffffff', 90, 'Pekin'], ['Shandong Taishan', 67, '#ef7d00', '#ffffff', 85, 'Jinan'], ['Tianjin Jinmen Tiger', 65, '#0057a8', '#ffffff', 60, 'Tianjin'], ['Zhejiang FC', 64, '#0a7a3d', '#ffffff', 55, 'Hangzhou'], ['Wuhan Three Towns', 64, '#1d3f8f', '#f2c500', 45, 'Wuhan'], ['Henan FC', 63, '#c8102e', '#111111', 65, 'Zhengzhou'], ['Changchun Yatai', 62, '#ef7d00', '#1d3f8f', 55, 'Changchun'], ['Qingdao Hainiu', 62, '#c8102e', '#1d3f8f', 45, 'Qingdao'], ['Yunnan Yukun', 61, '#0a7a3d', '#f2c500', 40, 'Kunming'], ['Meizhou Hakka', 61, '#c8102e', '#ffffff', 40, 'Meizhou'], ['Shenzhen Peng City', 60, '#1d3f8f', '#ffffff', 40, 'Shenzhen'], ['Qingdao West Coast', 60, '#5fa8d3', '#ffffff', 30, 'Qingdao'], ['Dalian Yingbo', 60, '#1d3f8f', '#c8102e', 50, 'Dalian']];
  NAMES.zh = { f: ['Wei', 'Lei', 'Hao', 'Jun', 'Peng', 'Tao', 'Yang', 'Bin', 'Xin', 'Long', 'Kai', 'Yu', 'Ming', 'Feng', 'Jie', 'Zhen', 'Bo', 'Rui'], l: ['Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhao', 'Wu', 'Zhou', 'Xu', 'Sun', 'Ma', 'Zhu', 'Hu', 'Guo', 'Lin', 'He'] };
  BIAS['Çin'] = -3; RICHQ['Çin'] = 1; NTCOL['Çin'] = ['#de2910', '#ffde00']; REGION['Çin'] = 'asia';
  function addCountryToWorld(ci) {
    if (!g || !g.w || g.w[ci.n]) return;
    const used = {}; Object.values(g.w).flat(2).forEach(c => { used[c.n] = 1; });
    let id = Math.max(0, ...Object.values(g.w).flat(2).map(c => c.id || 0)) + 1;
    const X = []; for (const r of CLUBS1[ci.n]) X.push({ id: id++, n: r[0], s: r[1], b: r[1], c1: r[2], c2: r[3], fan: r[4], city: r[5] });
    g.w[ci.n] = [X]; g.wid = Math.max(g.wid || 0, id);
    try { reindex(); } catch (e) { }
  }

  /* ---------- 2) kültüre göre isimler ---------- */
  /* mo: baba kuşağı erkek · fo: anne kuşağı kadın · my: genç erkek · fy: genç kadın */
  const CULT = {
    tr: { mo: FN_M.slice(), fo: FN_F.slice(), my: KID_M.slice(), fy: KID_F.slice(), p: PARTNER.slice(), fr: FRIEND_N.slice() },
    en: { mo: ['David', 'Paul', 'Mark', 'Steven', 'Gary', 'Andrew', 'Richard', 'Ian', 'Neil', 'Simon', 'Martin', 'Kevin'], fo: ['Susan', 'Karen', 'Julie', 'Sarah', 'Claire', 'Helen', 'Lisa', 'Emma', 'Joanne', 'Nicola', 'Rachel', 'Louise'], my: ['Jack', 'Harry', 'Oliver', 'George', 'Charlie', 'Alfie', 'Noah', 'Leo', 'Freddie', 'Theo', 'Archie', 'Oscar'], fy: ['Olivia', 'Amelia', 'Isla', 'Ava', 'Lily', 'Grace', 'Sophie', 'Freya', 'Poppy', 'Ella', 'Mia', 'Evie'], fr: ['Danny', 'Ryan', 'Scott', 'Lee', 'Wayne', 'Craig', 'Jamie', 'Shaun', 'Liam', 'Dean', 'Tom', 'Callum'] },
    de: { mo: ['Thomas', 'Michael', 'Andreas', 'Stefan', 'Frank', 'Jürgen', 'Klaus', 'Uwe', 'Matthias', 'Markus', 'Ralf', 'Peter'], fo: ['Sabine', 'Petra', 'Andrea', 'Claudia', 'Monika', 'Susanne', 'Birgit', 'Katrin', 'Anja', 'Heike', 'Nicole', 'Martina'], my: ['Lukas', 'Leon', 'Finn', 'Jonas', 'Paul', 'Elias', 'Noah', 'Felix', 'Ben', 'Moritz', 'Emil', 'Anton'], fy: ['Mia', 'Emma', 'Hannah', 'Lea', 'Sophie', 'Lena', 'Marie', 'Clara', 'Lina', 'Ella', 'Leonie', 'Johanna'], fr: ['Tobias', 'Dennis', 'Sven', 'Patrick', 'Marco', 'Jan', 'Kai', 'Timo', 'Daniel', 'Florian', 'Basti', 'Max'] },
    es: { mo: ['José', 'Antonio', 'Manuel', 'Francisco', 'Juan', 'Javier', 'Carlos', 'Miguel', 'Rafael', 'Fernando', 'Luis', 'Pedro'], fo: ['María', 'Carmen', 'Ana', 'Isabel', 'Pilar', 'Dolores', 'Rosa', 'Teresa', 'Lucía', 'Marta', 'Elena', 'Cristina'], my: ['Hugo', 'Martín', 'Lucas', 'Mateo', 'Leo', 'Pablo', 'Álvaro', 'Daniel', 'Alejandro', 'Diego', 'Marcos', 'Iker'], fy: ['Lucía', 'Sofía', 'Martina', 'Paula', 'Julia', 'Valeria', 'Alba', 'Carla', 'Noa', 'Irene', 'Sara', 'Daniela'], fr: ['Sergio', 'Rubén', 'Adrián', 'Raúl', 'Iván', 'Óscar', 'Jorge', 'Nacho', 'Dani', 'Rober', 'Toni', 'Quique'] },
    it: { mo: ['Giuseppe', 'Giovanni', 'Antonio', 'Mario', 'Luigi', 'Franco', 'Roberto', 'Paolo', 'Massimo', 'Stefano', 'Sergio', 'Claudio'], fo: ['Maria', 'Anna', 'Giuseppina', 'Rosa', 'Lucia', 'Francesca', 'Paola', 'Laura', 'Elena', 'Silvia', 'Giulia', 'Teresa'], my: ['Leonardo', 'Francesco', 'Lorenzo', 'Alessandro', 'Mattia', 'Tommaso', 'Gabriele', 'Riccardo', 'Edoardo', 'Andrea', 'Pietro', 'Marco'], fy: ['Sofia', 'Aurora', 'Giulia', 'Ginevra', 'Alice', 'Beatrice', 'Emma', 'Vittoria', 'Chiara', 'Martina', 'Greta', 'Sara'], fr: ['Davide', 'Simone', 'Fabio', 'Luca', 'Matteo', 'Daniele', 'Federico', 'Nicola', 'Alberto', 'Enrico', 'Ciro', 'Gigi'] },
    fr: { mo: ['Philippe', 'Pierre', 'Jean', 'Michel', 'Alain', 'Patrick', 'Thierry', 'Christophe', 'Laurent', 'Éric', 'Pascal', 'Olivier'], fo: ['Isabelle', 'Nathalie', 'Sylvie', 'Catherine', 'Valérie', 'Sandrine', 'Christine', 'Véronique', 'Sophie', 'Céline', 'Martine', 'Anne'], my: ['Gabriel', 'Raphaël', 'Léo', 'Louis', 'Jules', 'Adam', 'Arthur', 'Hugo', 'Lucas', 'Nathan', 'Théo', 'Noé'], fy: ['Jade', 'Louise', 'Emma', 'Alice', 'Chloé', 'Léa', 'Manon', 'Inès', 'Camille', 'Zoé', 'Lina', 'Rose'], fr: ['Kevin', 'Julien', 'Mehdi', 'Yanis', 'Antoine', 'Romain', 'Florian', 'Bastien', 'Karim', 'Nico', 'Seb', 'Max'] },
    pt: { mo: ['José', 'João', 'Antônio', 'Francisco', 'Carlos', 'Paulo', 'Pedro', 'Luiz', 'Marcos', 'Roberto', 'Sérgio', 'Márcio'], fo: ['Maria', 'Ana', 'Francisca', 'Antônia', 'Adriana', 'Juliana', 'Márcia', 'Fernanda', 'Patrícia', 'Aline', 'Sandra', 'Cláudia'], my: ['Miguel', 'Arthur', 'Gael', 'Heitor', 'Davi', 'Bernardo', 'Théo', 'Gabriel', 'Ravi', 'Samuel', 'Lucas', 'Pedro'], fy: ['Helena', 'Alice', 'Laura', 'Maria', 'Valentina', 'Heloísa', 'Cecília', 'Júlia', 'Lívia', 'Manuela', 'Isabela', 'Sofia'], fr: ['Thiago', 'Rafa', 'Diego', 'Bruno', 'Felipe', 'Igor', 'Caio', 'Gui', 'Juninho', 'Léo', 'Dudu', 'Biel'] },
    el: { mo: ['Giorgos', 'Dimitris', 'Konstantinos', 'Nikos', 'Ioannis', 'Christos', 'Panagiotis', 'Vasilis', 'Kostas', 'Spyros', 'Stavros', 'Michalis'], fo: ['Maria', 'Eleni', 'Katerina', 'Vasiliki', 'Sofia', 'Angeliki', 'Georgia', 'Dimitra', 'Eirini', 'Despina', 'Anna', 'Christina'], my: ['Giorgos', 'Kostas', 'Nikos', 'Alexandros', 'Thanos', 'Petros', 'Stelios', 'Andreas', 'Manolis', 'Lefteris', 'Pavlos', 'Antonis'], fy: ['Eleni', 'Maria', 'Ioanna', 'Zoi', 'Despoina', 'Danai', 'Myrto', 'Athina', 'Konstantina', 'Christina', 'Anastasia', 'Evangelia'], fr: ['Thodoris', 'Babis', 'Takis', 'Sakis', 'Lakis', 'Makis', 'Fotis', 'Giannis', 'Mimis', 'Tasos', 'Vangelis', 'Sotiris'] },
    sr: { mo: ['Dragan', 'Zoran', 'Goran', 'Milan', 'Nenad', 'Slobodan', 'Miroslav', 'Dejan', 'Branko', 'Zlatko', 'Ivica', 'Željko'], fo: ['Jelena', 'Snežana', 'Gordana', 'Vesna', 'Dragana', 'Ljiljana', 'Marija', 'Ivana', 'Branka', 'Mirjana', 'Tanja', 'Biljana'], my: ['Luka', 'Marko', 'Nikola', 'Stefan', 'Filip', 'Ivan', 'Petar', 'Matej', 'Vuk', 'David', 'Lazar', 'Ante'], fy: ['Mia', 'Sara', 'Lana', 'Ana', 'Mila', 'Ena', 'Petra', 'Lea', 'Nina', 'Teodora', 'Katarina', 'Iva'], fr: ['Duško', 'Boban', 'Saša', 'Mićo', 'Đole', 'Bane', 'Pera', 'Žika', 'Mile', 'Toni', 'Kiki', 'Jovan'] },
    ar: { mo: ['Mohammed', 'Ahmed', 'Abdullah', 'Ali', 'Hassan', 'Khalid', 'Saeed', 'Ibrahim', 'Yousef', 'Mahmoud', 'Omar', 'Mustafa'], fo: ['Fatima', 'Aisha', 'Mariam', 'Khadija', 'Noura', 'Huda', 'Amal', 'Samira', 'Layla', 'Zainab', 'Salma', 'Rania'], my: ['Omar', 'Youssef', 'Adam', 'Hamza', 'Zayed', 'Karim', 'Rayan', 'Faris', 'Tariq', 'Sami', 'Nasser', 'Ziad'], fy: ['Lina', 'Sara', 'Malak', 'Jana', 'Yasmin', 'Reem', 'Lama', 'Nour', 'Hala', 'Dana', 'Farah', 'Aya'], fr: ['Fahad', 'Majed', 'Bader', 'Waleed', 'Hamad', 'Sultan', 'Fawaz', 'Turki', 'Nawaf', 'Talal', 'Mansour', 'Jassim'] },
    ja: { mo: ['Hiroshi', 'Takashi', 'Kazuo', 'Makoto', 'Kenji', 'Satoshi', 'Masahiro', 'Akira', 'Yoshio', 'Tetsuya', 'Shinji', 'Osamu'], fo: ['Yoko', 'Keiko', 'Naoko', 'Yumiko', 'Tomoko', 'Akiko', 'Kumiko', 'Mayumi', 'Noriko', 'Kazuko', 'Yuko', 'Emiko'], my: ['Haruto', 'Sota', 'Yuto', 'Riku', 'Ren', 'Hinata', 'Minato', 'Kaito', 'Daiki', 'Takumi', 'Sora', 'Yamato'], fy: ['Yui', 'Hina', 'Sakura', 'Mei', 'Aoi', 'Rin', 'Yuna', 'Mio', 'Koharu', 'Himari', 'Akari', 'Saki'], fr: ['Kenta', 'Shota', 'Ryota', 'Yusuke', 'Kohei', 'Tomoya', 'Naoki', 'Daisuke', 'Shun', 'Taro', 'Jun', 'Koji'] },
    ko: { mo: ['Young-soo', 'Jung-ho', 'Sung-min', 'Dong-hyun', 'Sang-hoon', 'Jae-won', 'Kwang-ho', 'Myung-soo', 'Chul-soo', 'Byung-hoon', 'Seok-jin', 'Ho-jin'], fo: ['Mi-kyung', 'Eun-joo', 'Hye-jin', 'Young-hee', 'Kyung-hee', 'Soo-jin', 'Jung-ah', 'Min-jung', 'Sun-young', 'Mi-sook', 'Ji-young', 'Hyun-joo'], my: ['Min-jun', 'Seo-jun', 'Do-yun', 'Ha-jun', 'Ji-ho', 'Joo-won', 'Eun-woo', 'Yoon-woo', 'Si-woo', 'Ji-hoon', 'Gun-woo', 'Woo-jin'], fy: ['Seo-yeon', 'Ji-woo', 'Ha-eun', 'Seo-yun', 'Min-seo', 'Ji-yoo', 'Yoon-seo', 'Chae-won', 'Su-ah', 'Ji-an', 'Da-eun', 'Ye-eun'], fr: ['Tae-yang', 'Hyun-woo', 'Jin-ho', 'Sung-ho', 'Dong-wook', 'Min-ho', 'Kyu-hyun', 'Jae-hyun', 'Seung-woo', 'Joon-ho', 'Woo-sung', 'Ki-tae'] },
    zh: { mo: ['Jianguo', 'Weiguo', 'Zhiqiang', 'Jianjun', 'Guoqiang', 'Hongwei', 'Jianhua', 'Yongqiang', 'Dehua', 'Haitao', 'Xiaoming', 'Zhiwei'], fo: ['Xiulan', 'Guiying', 'Yuzhen', 'Lihua', 'Hongmei', 'Xiaoyan', 'Li Na', 'Jing', 'Yan', 'Ping', 'Fang', 'Hui'], my: ['Haoran', 'Yuxuan', 'Zihan', 'Yichen', 'Junjie', 'Zirui', 'Haoyu', 'Mingxuan', 'Zhiyuan', 'Tianyi', 'Yifan', 'Jiahao'], fy: ['Yuxi', 'Zixuan', 'Xinyi', 'Yutong', 'Shiyu', 'Ruoxi', 'Mengyao', 'Yiyun', 'Xiaoxiao', 'Jiayi', 'Siqi', 'Wanting'], fr: ['Da Wei', 'Xiao Long', 'Ah Jie', 'Lao Zhang', 'Xiao Hu', 'Ming Hao', 'Kai', 'Peng', 'Tao', 'Lei', 'Bin', 'Hao'] },
  };
  const put = (arr, v) => { arr.length = 0; v.forEach(x => arr.push(x)); };
  window.cultOf = ct => { const ci = COUNTRIES.find(c => c.n === ct); return ci && CULT[ci.lang] ? ci.lang : 'tr'; };
  window.cultApply = function (ct) {
    const c = CULT[cultOf(ct)] || CULT.tr;
    put(FN_M, c.mo); put(FN_F, c.fo); put(KID_M, c.my); put(KID_F, c.fy); put(PARTNER, c.p || c.fy.concat(c.fo.slice(6))); put(FRIEND_N, c.fr || c.my);
  };
  const _ns = newState;
  newState = function (o) { try { cultApply(o && o.ct); } catch (e) { } return _ns.apply(this, arguments); };
  const _go = go;
  go = function (i) {
    const s = ld(i); if (s && s.ct) try { cultApply(s.ct); } catch (e) { }
    const r = _go.apply(this, arguments);
    try { if (g) { const before = !!g.w && !g.w['Çin']; COUNTRIES.forEach(addCountryToWorld); if (before) sv(); } } catch (e) { console.error(e); }
    return r;
  };

  /* ---------- 3) dile göre varsayılan ülke ---------- */
  const LANG_CT = { tr: 'Türkiye', en: 'İngiltere', de: 'Almanya', es: 'İspanya', zh: 'Çin' };
  const CT_LANG = { 'Türkiye': 'tr', 'İngiltere': 'en', 'ABD': 'en', 'Almanya': 'de', 'İspanya': 'es', 'Arjantin': 'es', 'Meksika': 'es', 'Çin': 'zh' };
  const _nw = nw;
  nw = function (i) {
    const r = _nw.apply(this, arguments);
    if (scr === 'new' && NC && !NC.ct0) { NC.ct0 = 1; const ct = LANG_CT[LANG] || 'Türkiye'; NC.ct = ct; NC.grow = ct; if ($('nc')) $('nc').value = ct; if ($('ng')) $('ng').value = ct; const ny = $('ny'); if (ny) ny.value = ''; newScr(); }
    return r;
  };
  const _mk = mk;
  mk = function () {
    try {
      const ny = $('ny'), ct = ($('ng') && $('ng').value) || NC.grow;
      if (ny && !ny.value.trim() && ct && ct !== 'Türkiye') { const cs = (CLUBS1[ct] || []).map(r => r[5]).filter(Boolean); if (cs.length) ny.value = cs[0]; }
    } catch (e) { }
    return _mk.apply(this, arguments);
  };
  /* karakter ekranı: ülkenin diline geç */
  const _nsc = newScr;
  newScr = function () {
    const r = _nsc.apply(this, arguments);
    try {
      const ng = $('ng'), ct = ng && ng.value, L = CT_LANG[ct];
      if (L && L !== LANG && !document.getElementById('langsug')) {
        const d = document.createElement('div'); d.id = 'langsug'; d.className = 'm';
        d.innerHTML = `<button class="chip" onclick="langSwitch20('${L}')">${LANG_INFO[L][0]} <span>Oyun dilini değiştir</span>: <b data-notr>${LANG_INFO[L][1]}</b></button>`;
        ng.after(d); if (typeof i18nApply === 'function') i18nApply(d);
      }
    } catch (e) { }
    return r;
  };
  window.langSwitch20 = function (l) {
    const keep = {}; ['nn', 'nc', 'ng', 'ny', 'nf'].forEach(id => { const e = $(id); if (e) keep[id] = e.value; });
    setLang(l); try { if (VOX) VOX.vl = null; } catch (e) { }
    if (scr === 'new') { newScr(); Object.keys(keep).forEach(id => { const e = $(id); if (e) e.value = keep[id]; }); } else if (scr === 'menu' || !g) menu(); else draw();
  };

  /* ---------- 4) dil seçici: menü ve ayarlar ---------- */
  window.langChips20 = (after) => LANGS.map(l => `<button class="chip ${LANG === l ? 'on' : ''}" data-notr onclick="setLang('${l}');try{VOX.vl=null}catch(e){};${after}">${LANG_INFO[l][0]} ${LANG_INFO[l][1]}</button>`).join('');
  const _menu = menu;
  menu = function () {
    const r = _menu.apply(this, arguments);
    try { const L = document.querySelector('#app .wrap .langs'); if (L) { L.innerHTML = langChips20('menu()'); L.style.flexWrap = 'wrap'; L.style.justifyContent = 'center'; } } catch (e) { }
    return r;
  };
  const _so = setOpen;
  setOpen = function () {
    const r = _so.apply(this, arguments);
    try { const el = document.getElementById('setp'); const L = el && [...el.querySelectorAll('.langs')].find(x => /setLang\('tr'\)/.test(x.innerHTML)); if (L) { L.innerHTML = langChips20("setOpen();if(scr==='menu')menu();else draw()"); L.style.flexWrap = 'wrap'; } } catch (e) { }
    return r;
  };
  document.title = 'Miras FC: A Football Life';
})();

(function () { const _sl = setLang; setLang = function () { const r = _sl.apply(this, arguments); try { setTimeout(() => window.guideRefresh19 && window.guideRefresh19(), 60); } catch (e) { } return r; }; })();
