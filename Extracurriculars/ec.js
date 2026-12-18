/* Extracurricular Finder — logic. Backend contract unchanged:
   POST https://sat-backend-n13d.onrender.com/api/opportunities {major, interests[], city, country} */
(function () {
  'use strict';
  var API = 'https://sat-backend-n13d.onrender.com/api/opportunities';
  var BASE = 'https://sat-backend-n13d.onrender.com/';
  var LS = { saved: 'chetta_ec_saved', recent: 'chetta_ec_recent', cache: 'chetta_ec_cache', loc: 'chetta_ec_loc' };
  var CACHE_TTL = 3 * 24 * 3600 * 1000;

  /* ---------- i18n ---------- */
  var D = {
    en: {
      eye: 'Discover', h1a: 'Find activities that', h1b: 'actually move the needle', sub: 'Real clubs, programs and organizations near you, matched to your major and interests.',
      p1: 'Real organizations', p2: 'Matched to your major', p3: 'Saved on this device',
      tab_search: 'Find', tab_saved: 'Saved',
      s1: 'Major', s2: 'Interests', s3: 'Location',
      q1: "What's your intended major?", q1s: "Pick the closest one, you can fine-tune later.", major_ph: 'Type your major',
      q2: 'What are you interested in?', q2s: 'Choose as many as fit you.', picked: 'selected',
      q3: 'Where are you based?', q3s: "We'll look for opportunities near you.", city: 'City', country: 'Country', city_ph: 'e.g. Tashkent', country_ph: 'e.g. Uzbekistan',
      next: 'Next →', back: '← Back', find: 'Find opportunities',
      e_major: 'Please select (or type) your intended major.', e_int: 'Pick at least one interest.', e_loc: 'Please fill in city and country.',
      recent: 'Recent searches', cancel: 'Cancel',
      l1: 'Searching local organizations…', l2: 'Matching opportunities to your interests…', l3: 'Checking what is available near {city}…', l4: 'Finalizing your results…',
      l_wait: 'Free servers need a moment to wake up. Hang tight, this can take up to a minute.', l_retry: 'Connection hiccup, retrying ({n}/{m})…',
      found1: '{n} opportunity found', found: '{n} opportunities found', none: 'No opportunities found', none_s: 'Try broadening your interests or a nearby city.',
      shown: 'showing {n}', new_search: 'New search', refresh: 'Refresh', cached: 'Saved results · {t}', fresh: 'just now', ago_m: '{n} min ago', ago_h: '{n} h ago', ago_d: '{n} d ago',
      f_ph: 'Filter results…', f_all: 'All', sort_match: 'Best match', sort_az: 'A to Z', sort_web: 'Has website first', f_none: 'Nothing matches your filter.',
      visit: 'Visit site →', more: 'Read more', less: 'Show less', source: 'Source', save: 'Save', unsave: 'Remove from saved', saved_toast: 'Saved to your list', removed_toast: 'Removed from saved',
      saved_h: 'Your saved opportunities', saved_empty: 'Nothing saved yet', saved_empty_s: 'Tap the bookmark on any result to keep it here.', clear_saved: 'Clear all', confirm_clear: 'Remove all saved opportunities?',
      err_h: 'Something went wrong', err_s: "We couldn't reach the search service. Please try again in a moment.", try_again: 'Try again',
      odd_h: 'Unexpected response format', odd_s: "The search completed, but the response didn't match any expected format.",
      untitled: 'Untitled opportunity', checking: 'Checking your plan…', print: 'Print',
      lock_h: 'This is a Pro feature', lock_p: 'The Extracurricular Finder is available on the Pro plan.', lock_b: 'View Pricing →', lock_l: 'Maybe later',
      email: 'email', phone: 'phone',
      m_Computer_Science: 'Computer Science', m_Pre_Med: 'Pre-Med', m_Economics: 'Economics', m_Public_Policy: 'Public Policy', m_Engineering: 'Engineering', m_Biology: 'Biology', m_Mathematics: 'Mathematics', m_Psychology: 'Psychology', m_Business: 'Business', m_Law: 'Law', m_Linguistics: 'Linguistics', m_Political_Science: 'Political Science', m_Environmental_Science: 'Environmental Science', m_Physics: 'Physics', m_Other: 'Other',
      i_coding: 'Coding & Robotics', i_coding_d: 'Building apps, robots, or software projects.', i_debate: 'Debate & Public Speaking', i_debate_d: 'Arguing, persuading, and speaking on stage.',
      i_research: 'Research', i_research_d: 'Digging into a topic and writing it up.', i_service: 'Community Service', i_service_d: 'Volunteering and giving back locally.',
      i_music: 'Music & Performing Arts', i_music_d: 'Singing, playing an instrument, or acting.', i_art: 'Visual Arts', i_art_d: 'Drawing, painting, photography, design.',
      i_biz: 'Entrepreneurship', i_biz_d: 'Starting projects, pitching ideas, running a club.', i_sport: 'Sports & Athletics', i_sport_d: 'Team sports, individual training, competition.',
      i_env: 'Environmental Action', i_env_d: 'Sustainability projects and climate initiatives.', i_write: 'Writing & Journalism', i_write_d: 'Reporting, blogging, or creative writing.',
      i_lead: 'Leadership', i_lead_d: 'Running clubs, organizing events, mentoring others.', i_comp: 'Competitions', i_comp_d: 'Olympiads, hackathons, case competitions.'
    },
    uz: {
      eye: 'Kashf eting', h1a: 'Haqiqatan ham foyda beradigan', h1b: 'faoliyatlarni toping', sub: "Yashash joyingiz yaqinidagi haqiqiy klublar, dasturlar va tashkilotlar, mutaxassisligingiz va qiziqishlaringizga mos.",
      p1: 'Haqiqiy tashkilotlar', p2: 'Mutaxassisligingizga mos', p3: 'Qurilmangizda saqlanadi',
      tab_search: 'Qidirish', tab_saved: 'Saqlanganlar',
      s1: 'Mutaxassislik', s2: 'Qiziqishlar', s3: 'Joylashuv',
      q1: 'Qaysi mutaxassislikni tanlamoqchisiz?', q1s: "Eng yaqinini tanlang, keyin aniqlashtirishingiz mumkin.", major_ph: 'Mutaxassislikni kiriting',
      q2: 'Nimalarga qiziqasiz?', q2s: 'Mos keladiganlarining hammasini tanlang.', picked: 'tanlandi',
      q3: 'Qayerda yashaysiz?', q3s: 'Sizga yaqin imkoniyatlarni qidiramiz.', city: 'Shahar', country: 'Davlat', city_ph: 'masalan, Toshkent', country_ph: "masalan, O'zbekiston",
      next: 'Keyingi →', back: '← Orqaga', find: 'Imkoniyatlarni topish',
      e_major: 'Iltimos, mutaxassislikni tanlang yoki kiriting.', e_int: 'Kamida bitta qiziqishni tanlang.', e_loc: 'Shahar va davlatni kiriting.',
      recent: "So'nggi qidiruvlar", cancel: 'Bekor qilish',
      l1: 'Mahalliy tashkilotlar qidirilmoqda…', l2: 'Imkoniyatlar qiziqishlaringizga moslanmoqda…', l3: '{city} yaqinidagi imkoniyatlar tekshirilmoqda…', l4: 'Natijalar yakunlanmoqda…',
      l_wait: "Bepul server uyg'onishi uchun biroz vaqt kerak. Kuting, bu bir daqiqagacha cho'zilishi mumkin.", l_retry: 'Ulanishda uzilish, qayta urinilmoqda ({n}/{m})…',
      found1: '{n} ta imkoniyat topildi', found: '{n} ta imkoniyat topildi', none: 'Imkoniyat topilmadi', none_s: "Qiziqishlaringizni kengaytiring yoki yaqin shaharni sinab ko'ring.",
      shown: "{n} ta ko'rsatilmoqda", new_search: 'Yangi qidiruv', refresh: 'Yangilash', cached: 'Saqlangan natijalar · {t}', fresh: 'hozirgina', ago_m: '{n} daqiqa oldin', ago_h: '{n} soat oldin', ago_d: '{n} kun oldin',
      f_ph: 'Natijalarni saralash…', f_all: 'Hammasi', sort_match: 'Eng mos', sort_az: 'A dan Z gacha', sort_web: 'Avval sayti borlari', f_none: 'Filtrga mos natija yo\'q.',
      visit: 'Saytga o\'tish →', more: "Ko'proq o'qish", less: "Kamroq ko'rsatish", source: 'Manba', save: 'Saqlash', unsave: "Saqlanganlardan o'chirish", saved_toast: "Ro'yxatingizga saqlandi", removed_toast: "Saqlanganlardan o'chirildi",
      saved_h: 'Saqlangan imkoniyatlaringiz', saved_empty: "Hali hech narsa saqlanmagan", saved_empty_s: "Natijadagi xatcho'pni bosing, u shu yerda saqlanadi.", clear_saved: 'Hammasini tozalash', confirm_clear: "Barcha saqlanganlar o'chirilsinmi?",
      err_h: "Xatolik yuz berdi", err_s: "Qidiruv xizmatiga ulanib bo'lmadi. Birozdan so'ng qayta urinib ko'ring.", try_again: 'Qayta urinish',
      odd_h: "Kutilmagan javob formati", odd_s: "Qidiruv yakunlandi, ammo javob kutilgan formatga mos kelmadi.",
      untitled: 'Nomsiz imkoniyat', checking: 'Tarifingiz tekshirilmoqda…', print: 'Chop etish',
      lock_h: 'Bu Pro funksiya', lock_p: "Ekstrakurrikulyar qidiruvchi Pro tarifida mavjud.", lock_b: "Narxlarni ko'rish →", lock_l: 'Keyinroq',
      email: 'email', phone: 'telefon',
      m_Computer_Science: 'Kompyuter fanlari', m_Pre_Med: 'Tibbiyot (Pre-Med)', m_Economics: 'Iqtisodiyot', m_Public_Policy: 'Davlat siyosati', m_Engineering: 'Muhandislik', m_Biology: 'Biologiya', m_Mathematics: 'Matematika', m_Psychology: 'Psixologiya', m_Business: 'Biznes', m_Law: 'Huquq', m_Linguistics: 'Tilshunoslik', m_Political_Science: 'Siyosatshunoslik', m_Environmental_Science: 'Ekologiya', m_Physics: 'Fizika', m_Other: 'Boshqa',
      i_coding: 'Dasturlash va robototexnika', i_coding_d: 'Ilovalar, robotlar yoki dasturiy loyihalar yaratish.', i_debate: 'Munozara va notiqlik', i_debate_d: "Bahslashish, ishontirish va sahnada so'zlash.",
      i_research: 'Tadqiqot', i_research_d: 'Mavzuni chuqur o\'rganish va yozib chiqish.', i_service: 'Jamoat xizmati', i_service_d: "Ko'ngillilik va mahalliy hamjamiyatga yordam.",
      i_music: "Musiqa va sahna san'ati", i_music_d: "Kuylash, cholg'u chalish yoki aktyorlik.", i_art: "Tasviriy san'at", i_art_d: 'Rasm, fotosurat, dizayn.',
      i_biz: 'Tadbirkorlik', i_biz_d: "Loyiha boshlash, g'oya taqdim etish, klub boshqarish.", i_sport: 'Sport', i_sport_d: 'Jamoaviy sport, individual mashg\'ulot, musobaqa.',
      i_env: 'Ekologik faoliyat', i_env_d: 'Barqarorlik va iqlim tashabbuslari.', i_write: 'Yozuvchilik va jurnalistika', i_write_d: 'Reportaj, blog yoki ijodiy yozuv.',
      i_lead: 'Liderlik', i_lead_d: "Klub boshqarish, tadbir tashkil qilish, boshqalarga ustozlik.", i_comp: 'Musobaqalar', i_comp_d: 'Olimpiadalar, xakatonlar, keys-chempionatlar.'
    },
    ru: {
      eye: 'Открывайте', h1a: 'Находите занятия, которые', h1b: 'действительно работают', sub: 'Реальные клубы, программы и организации рядом с вами, подобранные под вашу специальность и интересы.',
      p1: 'Реальные организации', p2: 'Под вашу специальность', p3: 'Хранится на устройстве',
      tab_search: 'Поиск', tab_saved: 'Сохранённые',
      s1: 'Специальность', s2: 'Интересы', s3: 'Город',
      q1: 'Какую специальность вы выбираете?', q1s: 'Выберите ближайшую, позже можно уточнить.', major_ph: 'Введите специальность',
      q2: 'Чем вы интересуетесь?', q2s: 'Выберите всё, что вам подходит.', picked: 'выбрано',
      q3: 'Где вы живёте?', q3s: 'Мы поищем возможности рядом с вами.', city: 'Город', country: 'Страна', city_ph: 'напр., Ташкент', country_ph: 'напр., Узбекистан',
      next: 'Далее →', back: '← Назад', find: 'Найти возможности',
      e_major: 'Выберите или введите специальность.', e_int: 'Выберите хотя бы один интерес.', e_loc: 'Укажите город и страну.',
      recent: 'Недавние запросы', cancel: 'Отмена',
      l1: 'Ищем местные организации…', l2: 'Подбираем возможности под ваши интересы…', l3: 'Проверяем, что доступно рядом: {city}…', l4: 'Завершаем подборку…',
      l_wait: 'Бесплатному серверу нужно время, чтобы проснуться. Подождите, это может занять до минуты.', l_retry: 'Сбой соединения, повторяем ({n}/{m})…',
      found1: 'Найдена {n} возможность', found: 'Найдено возможностей: {n}', none: 'Ничего не найдено', none_s: 'Расширьте интересы или попробуйте соседний город.',
      shown: 'показано {n}', new_search: 'Новый поиск', refresh: 'Обновить', cached: 'Сохранённые результаты · {t}', fresh: 'только что', ago_m: '{n} мин назад', ago_h: '{n} ч назад', ago_d: '{n} дн назад',
      f_ph: 'Фильтр результатов…', f_all: 'Все', sort_match: 'Лучшее совпадение', sort_az: 'А–Я', sort_web: 'Сначала с сайтом', f_none: 'По вашему фильтру ничего нет.',
      visit: 'Открыть сайт →', more: 'Читать далее', less: 'Свернуть', source: 'Источник', save: 'Сохранить', unsave: 'Убрать из сохранённых', saved_toast: 'Сохранено в ваш список', removed_toast: 'Убрано из сохранённых',
      saved_h: 'Ваши сохранённые возможности', saved_empty: 'Пока ничего не сохранено', saved_empty_s: 'Нажмите на закладку у любого результата, чтобы сохранить его здесь.', clear_saved: 'Очистить всё', confirm_clear: 'Удалить все сохранённые возможности?',
      err_h: 'Что-то пошло не так', err_s: 'Не удалось связаться с сервисом поиска. Попробуйте ещё раз чуть позже.', try_again: 'Повторить',
      odd_h: 'Неожиданный формат ответа', odd_s: 'Поиск завершён, но ответ не совпал ни с одним ожидаемым форматом.',
      untitled: 'Возможность без названия', checking: 'Проверяем ваш тариф…', print: 'Печать',
      lock_h: 'Это функция Pro', lock_p: 'Поиск внеклассных занятий доступен на тарифе Pro.', lock_b: 'Посмотреть цены →', lock_l: 'Позже',
      email: 'email', phone: 'телефон',
      m_Computer_Science: 'Информатика', m_Pre_Med: 'Медицина (Pre-Med)', m_Economics: 'Экономика', m_Public_Policy: 'Государственная политика', m_Engineering: 'Инженерия', m_Biology: 'Биология', m_Mathematics: 'Математика', m_Psychology: 'Психология', m_Business: 'Бизнес', m_Law: 'Право', m_Linguistics: 'Лингвистика', m_Political_Science: 'Политология', m_Environmental_Science: 'Экология', m_Physics: 'Физика', m_Other: 'Другое',
      i_coding: 'Программирование и робототехника', i_coding_d: 'Приложения, роботы и программные проекты.', i_debate: 'Дебаты и публичные выступления', i_debate_d: 'Спорить, убеждать и выступать на сцене.',
      i_research: 'Исследования', i_research_d: 'Углубиться в тему и оформить результат.', i_service: 'Волонтёрство', i_service_d: 'Помогать своему сообществу.',
      i_music: 'Музыка и сценическое искусство', i_music_d: 'Пение, музыкальные инструменты, актёрство.', i_art: 'Изобразительное искусство', i_art_d: 'Рисунок, живопись, фотография, дизайн.',
      i_biz: 'Предпринимательство', i_biz_d: 'Запускать проекты, питчить идеи, вести клуб.', i_sport: 'Спорт', i_sport_d: 'Командные виды, тренировки, соревнования.',
      i_env: 'Экологическая активность', i_env_d: 'Проекты устойчивого развития и климата.', i_write: 'Писательство и журналистика', i_write_d: 'Репортажи, блоги, творческое письмо.',
      i_lead: 'Лидерство', i_lead_d: 'Руководить клубами, организовывать события, наставлять.', i_comp: 'Соревнования', i_comp_d: 'Олимпиады, хакатоны, кейс-чемпионаты.'
    }
  };
  function lang() { var l = 'en'; try { l = localStorage.getItem('cl') || 'en'; } catch (e) {} return D[l] ? l : 'en'; }
  function t(k, v) {
    var s = (D[lang()][k] != null ? D[lang()][k] : D.en[k]); if (s == null) return k;
    if (v) for (var p in v) s = s.split('{' + p + '}').join(v[p]);
    return s;
  }

  /* ---------- data ---------- */
  var MAJORS = [['Computer Science', '💻'], ['Pre-Med', '⚕️'], ['Economics', '📊'], ['Public Policy', '🏛️'], ['Engineering', '⚙️'], ['Biology', '🧬'], ['Mathematics', '➗'], ['Psychology', '🧠'], ['Business', '💼'], ['Law', '⚖️'], ['Linguistics', '🗣️'], ['Political Science', '🌐'], ['Environmental Science', '🌱'], ['Physics', '⚛️'], ['Other', '✏️']];
  var INTERESTS = [
    ['Coding & Robotics', '💻', 'coding', ['#2563eb', '#eff6ff']], ['Debate & Public Speaking', '🎤', 'debate', ['#7c3aed', '#f5f3ff']],
    ['Research', '🔬', 'research', ['#16a34a', '#f0fdf4']], ['Community Service', '🤝', 'service', ['#d97706', '#fffbeb']],
    ['Music & Performing Arts', '🎵', 'music', ['#db2777', '#fdf2f8']], ['Visual Arts', '🎨', 'art', ['#7c3aed', '#f5f3ff']],
    ['Entrepreneurship', '🚀', 'biz', ['#d97706', '#fffbeb']], ['Sports & Athletics', '🏅', 'sport', ['#16a34a', '#f0fdf4']],
    ['Environmental Action', '🌍', 'env', ['#16a34a', '#f0fdf4']], ['Writing & Journalism', '✍️', 'write', ['#db2777', '#fdf2f8']],
    ['Leadership', '🧭', 'lead', ['#2563eb', '#eff6ff']], ['Competitions', '🏆', 'comp', ['#d97706', '#fffbeb']]
  ];
  var PAL = [['#2563eb', '#eff6ff'], ['#16a34a', '#f0fdf4'], ['#d97706', '#fffbeb'], ['#7c3aed', '#f5f3ff'], ['#db2777', '#fdf2f8']];

  /* ---------- state ---------- */
  var S = { view: 'form', tab: 'search', step: 1, major: '', majorOther: '', interests: [], results: null, raw: null, query: null, cachedAt: 0, filter: '', cat: '', sort: 'match', open: {}, ctl: null, timer: null, planReady: false };
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rd(k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function isPro() { return window.chettaPlan === 'pro' || window.chettaPlan === 'lifetime'; }
  function toast(m) { var el = $('xcToast'); if (!el) return; el.textContent = m; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('on'); }, 1800); }

  /* ---------- result helpers (tolerate any backend shape) ---------- */
  function listFrom(d) {
    if (Array.isArray(d)) return d; if (!d || typeof d !== 'object') return null;
    var ks = ['results', 'opportunities', 'data', 'items', 'matches', 'activities'];
    for (var i = 0; i < ks.length; i++) if (Array.isArray(d[ks[i]])) return d[ks[i]];
    for (var k in d) if (d[k] && typeof d[k] === 'object') { var n = listFrom(d[k]); if (n) return n; }
    return null;
  }
  function siteOf(r) {
    var v = String(r.website || r.url || r.link || r.site || '').trim();
    if (!v || /^(n\/a|na|none|null|-)$/i.test(v)) return '';
    return /^https?:\/\//i.test(v) ? v : 'https://' + v;
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : ''; }
  function keyOf(r) { return (String(r.name || r.title || '') + '|' + String(r.organization || r.org || '')).toLowerCase(); }
  function tagsOf(r) { return r.category ? [String(r.category)] : (Array.isArray(r.tags) ? r.tags.map(String) : []); }
  function accent(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return PAL[Math.abs(h) % PAL.length]; }

  /* ---------- render: form ---------- */
  function majorLabel(en) { return t('m_' + en.replace(/[\s-]+/g, '_')); }
  function renderSteps() {
    var names = [t('s1'), t('s2'), t('s3')], h = '';
    for (var i = 1; i <= 3; i++) {
      var cls = i === S.step ? 'on' : (i < S.step ? 'done' : '');
      h += '<div class="xc-dot ' + cls + '"><b>' + (i < S.step ? '✓' : i) + '</b><span>' + names[i - 1] + '</span></div>';
      if (i < 3) h += '<div class="xc-bar' + (i < S.step ? ' done' : '') + '"></div>';
    }
    $('xcSteps').innerHTML = h;
  }
  function renderStep() {
    renderSteps();
    var h = '';
    if (S.step === 1) {
      h = '<div class="xc-title">' + t('q1') + '</div><div class="xc-sub">' + t('q1s') + '</div><div class="xc-grid" role="radiogroup">' +
        MAJORS.map(function (m) { return '<button type="button" class="xc-opt' + (S.major === m[0] ? ' sel' : '') + '" role="radio" aria-checked="' + (S.major === m[0]) + '" data-major="' + esc(m[0]) + '"><span class="ico">' + m[1] + '</span><span class="lb">' + esc(majorLabel(m[0])) + '</span><span class="rd"></span></button>'; }).join('') + '</div>' +
        '<div id="xcOther" style="margin-top:.9rem;display:' + (S.major === 'Other' ? 'block' : 'none') + '"><input class="xc-input" id="xcMajorOther" maxlength="80" placeholder="' + esc(t('major_ph')) + '" value="' + esc(S.majorOther) + '"></div>' +
        '<div class="xc-err" id="xcErr"></div><div class="xc-actions"><button class="xc-btn pri" id="xcNext">' + t('next') + '</button></div>';
    } else if (S.step === 2) {
      h = '<div class="xc-title">' + t('q2') + '</div><div class="xc-sub">' + t('q2s') + '</div><div class="xc-grid">' +
        INTERESTS.map(function (it) {
          var sel = S.interests.indexOf(it[0]) > -1;
          return '<button type="button" class="xc-opt xc-int' + (sel ? ' sel' : '') + '" aria-pressed="' + sel + '" data-int="' + esc(it[0]) + '"><span class="top"><span class="ib" style="background:' + it[3][1] + '">' + it[1] + '</span><span class="lb">' + esc(t('i_' + it[2])) + '</span><span class="rd"></span></span><span class="ds">' + esc(t('i_' + it[2] + '_d')) + '</span></button>';
        }).join('') + '</div><div class="xc-err" id="xcErr"></div>' +
        '<div class="xc-actions"><button class="xc-btn ghost" id="xcBack">' + t('back') + '</button><span class="xc-count" id="xcCnt">' + S.interests.length + ' ' + t('picked') + '</span><button class="xc-btn pri" id="xcNext" style="flex:none;min-width:150px">' + t('next') + '</button></div>';
    } else {
      var loc = rd(LS.loc, {});
      h = '<div class="xc-title">' + t('q3') + '</div><div class="xc-sub">' + t('q3s') + '</div><div class="xc-row">' +
        '<div><label class="xc-lbl" for="xcCity">📍 ' + t('city') + '</label><input class="xc-input" id="xcCity" autocomplete="address-level2" placeholder="' + esc(t('city_ph')) + '" value="' + esc(S.city != null ? S.city : (loc.city || '')) + '"></div>' +
        '<div><label class="xc-lbl" for="xcCountry">' + t('country') + '</label><input class="xc-input" id="xcCountry" autocomplete="country-name" placeholder="' + esc(t('country_ph')) + '" value="' + esc(S.country != null ? S.country : (loc.country || '')) + '"></div></div>' +
        '<div class="xc-err" id="xcErr"></div><div class="xc-actions"><button class="xc-btn ghost" id="xcBack">' + t('back') + '</button><button class="xc-btn pri" id="xcGo">🔎 ' + t('find') + '</button></div>';
    }
    $('xcStep').innerHTML = h;
    renderRecent();
  }
  function renderRecent() {
    var el = $('xcRecent'), rec = rd(LS.recent, []);
    if (!el) return;
    if (!rec.length || S.step !== 1) { el.innerHTML = ''; return; }
    el.innerHTML = '<h4>' + t('recent') + '</h4><div class="xc-chips">' + rec.map(function (q, i) {
      var known = MAJORS.some(function (m) { return m[0] === q.major; });
      return '<button class="xc-chip" data-recent="' + i + '">🕘 ' + esc(known ? majorLabel(q.major) : q.major) + ' · ' + esc(q.city) + '</button>';
    }).join('') + '</div>';
  }
  function showErr(m) { var e = $('xcErr'); if (e) { e.textContent = m; e.classList.add('on'); } }
  function resolvedMajor() { return S.major === 'Other' ? (S.majorOther || '').trim() : S.major; }

  /* ---------- views ---------- */
  function setView(v) {
    if (v !== 'saved') S.prev = v === 'loading' ? 'loading' : v;
    S.view = v;
    ['xcForm', 'xcLoad', 'xcRes', 'xcSavedView'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
    var map = { form: 'xcForm', loading: 'xcLoad', results: 'xcRes', saved: 'xcSavedView' };
    $(map[v]).style.display = 'block';
    $('xcRecentWrap').style.display = v === 'form' ? 'block' : 'none';
    document.querySelectorAll('.xc-tab').forEach(function (b) { b.classList.toggle('on', (b.dataset.tab === 'saved') === (v === 'saved')); });
    if (v !== 'loading') clearInterval(S.timer);
  }
  function updateBadge() { var n = rd(LS.saved, []).length, b = $('xcBadge'); if (b) { b.textContent = n || ''; b.dataset.n = n; } }

  /* ---------- search ---------- */
  function qKey(q) { return [q.major, q.interests.slice().sort().join(','), q.city, q.country].join('|').toLowerCase(); }
  function ageStr(ts) {
    var m = Math.floor((Date.now() - ts) / 60000);
    if (m < 2) return t('fresh'); if (m < 60) return t('ago_m', { n: m });
    var h = Math.floor(m / 60); if (h < 48) return t('ago_h', { n: h });
    return t('ago_d', { n: Math.floor(h / 24) });
  }
  function startSearch(q, force) {
    if (!isPro()) return gate();
    S.query = q; S.filter = ''; S.cat = ''; S.sort = 'match'; S.open = {};
    wr(LS.loc, { city: q.city, country: q.country });
    var rec = rd(LS.recent, []).filter(function (x) { return qKey(x) !== qKey(q); });
    rec.unshift(q); wr(LS.recent, rec.slice(0, 5));

    var cache = rd(LS.cache, {}), hit = cache[qKey(q)];
    if (!force && hit && Date.now() - hit.at < CACHE_TTL && Array.isArray(hit.list)) {
      S.results = hit.list; S.raw = null; S.cachedAt = hit.at; renderResults(); setView('results'); return;
    }
    runFetch(q);
  }
  function runFetch(q) {
    if (S.ctl) try { S.ctl.abort(); } catch (e) {}
    var ctl = S.ctl = (window.AbortController ? new AbortController() : null);
    setView('loading');
    var msgs = [t('l1'), t('l2'), t('l3', { city: q.city }), t('l4')], mi = 0, t0 = Date.now(), retryNote = '';
    function paint() {
      $('xcLt').textContent = msgs[mi];
      $('xcLs').textContent = retryNote || (Date.now() - t0 > 12000 ? t('l_wait') : '');
      document.querySelectorAll('#xcDots span').forEach(function (s, i) { s.classList.toggle('on', i <= mi); });
    }
    paint(); clearInterval(S.timer);
    S.timer = setInterval(function () { mi = Math.min(mi + 1, msgs.length - 1); paint(); }, 3200);
    var MAX = 3;
    function attempt(n) {
      retryNote = n > 1 ? t('l_retry', { n: n, m: MAX }) : '';
      fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ major: q.major, interests: q.interests, city: q.city, country: q.country }), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { if (!r.ok) { var e = new Error('status ' + r.status); e.status = r.status; throw e; } return r.json(); })
        .then(function (data) {
          if (ctl && ctl.signal.aborted) return;
          clearInterval(S.timer);
          var list = listFrom(data);
          S.raw = data; S.results = list; S.cachedAt = 0;
          if (list && list.length) { var c = rd(LS.cache, {}); c[qKey(q)] = { at: Date.now(), list: list }; var ks = Object.keys(c).sort(function (a, b) { return c[b].at - c[a].at; }); ks.slice(8).forEach(function (k) { delete c[k]; }); wr(LS.cache, c); }
          renderResults(); setView('results');
        })
        .catch(function (err) {
          if (err && err.name === 'AbortError') return;
          if (n < MAX && (!err.status || err.status >= 500 || err.status === 429)) { retryNote = t('l_retry', { n: n + 1, m: MAX }); paint(); setTimeout(function () { if (!ctl || !ctl.signal.aborted) attempt(n + 1); }, 2500 * n); return; }
          clearInterval(S.timer); showError();
        });
    }
    attempt(1);
  }
  function showError() {
    S.results = undefined;
    $('xcResBody').innerHTML = '<div class="xc-state err"><div class="ic">⚠️</div><b>' + t('err_h') + '</b><p>' + t('err_s') + '</p><button class="xc-btn ghost sm" data-act="retry">' + t('try_again') + '</button></div>';
    $('xcResHead').innerHTML = ''; $('xcResTools').innerHTML = '';
    setView('results');
  }

  /* ---------- render: cards & results ---------- */
  function cardHtml(r, saved) {
    var name = r.name || r.title || t('untitled'), org = r.organization || r.org || '', tags = tagsOf(r), k = keyOf(r);
    var a = accent(String(tags[0] || name)), site = safeUrl(siteOf(r));
    var cObj = (r.contact && typeof r.contact === 'object') ? r.contact : (r.contact_value || r.contactValue) ? { type: r.contact_type || r.contactType, value: r.contact_value || r.contactValue } : null;
    var contact = '';
    if (cObj && cObj.value) {
      var ct = String(cObj.type || 'contact').toLowerCase(), v = String(cObj.value), isE = ct === 'email' || /@/.test(v), isP = ct === 'phone' || ct === 'tel';
      var href = isE ? 'mailto:' + v : isP ? 'tel:' + v.replace(/[^\d+]/g, '') : safeUrl(siteOf({ website: v }));
      var icons = { email: '✉️', phone: '📞', tel: '📞', instagram: '📷', telegram: '💬', whatsapp: '💬', linkedin: '💼', facebook: '📘', twitter: '🐦', x: '🐦' };
      contact = '<div class="xc-ct">' + (icons[ct] || '📇') + ' <em>' + esc(isE ? t('email') : isP ? t('phone') : ct) + ':</em> ' + (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(v) + '</a>' : esc(v)) + '</div>';
    }
    var src = r.source || r.data_source || r.dataSource || r.origin || '';
    var desc = r.description ? String(r.description) : '';
    var open = S.open[k], long = desc.length > 190;
    var bm = '<svg viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z"/></svg>';
    return '<article class="xc-res" style="--a:' + a[0] + ';--p:' + a[1] + '" data-k="' + esc(k) + '">' +
      '<div class="xc-top"><div class="xc-av">' + esc((org || name).trim().charAt(0).toUpperCase() || '?') + '</div><div><div class="xc-nm">' + esc(name) + '</div><div class="xc-org">' + esc(org) + (r.distance ? ' · ' + esc(r.distance) : '') + '</div></div>' +
      '<button class="xc-save' + (saved ? ' on' : '') + '" data-save="' + esc(k) + '" aria-label="' + esc(saved ? t('unsave') : t('save')) + '" title="' + esc(saved ? t('unsave') : t('save')) + '">' + bm + '</button></div>' +
      (desc ? '<div class="xc-ds' + (open ? ' open' : '') + '">' + esc(desc) + '</div>' + (long ? '<button class="xc-more" data-more="' + esc(k) + '">' + (open ? t('less') : t('more')) + '</button>' : '') : '') +
      contact + (src ? '<div class="xc-src">' + t('source') + ': ' + esc(src) + '</div>' : '') +
      '<div class="xc-meta">' + tags.map(function (g) { return '<span class="xc-tag">' + esc(g) + '</span>'; }).join('') + (site ? '<a class="xc-visit" href="' + esc(site) + '" target="_blank" rel="noopener noreferrer">' + t('visit') + '</a>' : '') + '</div></article>';
  }
  function applyFilters(list) {
    var q = S.filter.trim().toLowerCase(), out = list.filter(function (r) {
      if (!r || typeof r !== 'object') return false;
      if (S.cat && tagsOf(r).indexOf(S.cat) < 0) return false;
      if (!q) return true;
      return (String(r.name || r.title || '') + ' ' + String(r.organization || r.org || '') + ' ' + String(r.description || '') + ' ' + tagsOf(r).join(' ')).toLowerCase().indexOf(q) > -1;
    });
    if (S.sort === 'az') out.sort(function (a, b) { return String(a.name || a.title || '').localeCompare(String(b.name || b.title || '')); });
    else if (S.sort === 'web') out.sort(function (a, b) { return (siteOf(b) ? 1 : 0) - (siteOf(a) ? 1 : 0); });
    return out;
  }
  function renderResults() {
    var list = S.results;
    if (list === null) {
      $('xcResHead').innerHTML = '<div class="t">' + t('odd_h') + '</div><div class="sp"><button class="xc-btn ghost sm" data-act="new">' + t('new_search') + '</button></div>'; $('xcResTools').innerHTML = '';
      $('xcResBody').innerHTML = '<div class="xc-state"><div class="ic">🧩</div><b>' + t('odd_h') + '</b><p>' + t('odd_s') + '</p><pre style="text-align:left;white-space:pre-wrap;word-break:break-word;font-size:.72rem;max-height:240px;overflow:auto;color:var(--xc-dim)">' + esc(JSON.stringify(S.raw, null, 2)) + '</pre></div>'; return;
    }
    list = list.filter(function (r) { return r && typeof r === 'object'; });
    var head = '<div class="t">' + (list.length ? t(list.length === 1 ? 'found1' : 'found', { n: list.length }) : t('none')) + '</div>' +
      (S.cachedAt ? '<span class="xc-cached">⚡ ' + t('cached', { t: ageStr(S.cachedAt) }) + '</span>' : '') +
      '<div class="sp">' + (S.cachedAt ? '<button class="xc-btn ghost sm" data-act="refresh">↻ ' + t('refresh') + '</button>' : '') + '<button class="xc-btn ghost sm" data-act="new">' + t('new_search') + '</button></div>';
    $('xcResHead').innerHTML = head;
    if (!list.length) { $('xcResTools').innerHTML = ''; $('xcResBody').innerHTML = '<div class="xc-state"><div class="ic">🔍</div><b>' + t('none') + '</b><p>' + t('none_s') + '</p></div>'; return; }
    var cats = {}; list.forEach(function (r) { tagsOf(r).forEach(function (g) { cats[g] = (cats[g] || 0) + 1; }); });
    var cl = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).slice(0, 8);
    $('xcResTools').innerHTML = '<div class="xc-tools"><div class="xc-search"><input class="xc-input" id="xcFilter" type="search" placeholder="' + esc(t('f_ph')) + '" value="' + esc(S.filter) + '"></div>' +
      '<select class="xc-select" id="xcSort" aria-label="sort"><option value="match"' + (S.sort === 'match' ? ' selected' : '') + '>' + t('sort_match') + '</option><option value="az"' + (S.sort === 'az' ? ' selected' : '') + '>' + t('sort_az') + '</option><option value="web"' + (S.sort === 'web' ? ' selected' : '') + '>' + t('sort_web') + '</option></select></div>' +
      (cl.length > 1 ? '<div class="xc-chips" style="margin-bottom:1rem"><button class="xc-chip' + (S.cat ? '' : ' on') + '" data-cat="">' + t('f_all') + '</button>' + cl.map(function (c) { return '<button class="xc-chip' + (S.cat === c ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div>' : '');
    paintList();
  }
  function paintList() {
    var saved = rd(LS.saved, []).map(function (x) { return x.key; }), list = applyFilters((S.results || []).filter(Boolean));
    $('xcResBody').innerHTML = list.length ? '<div class="xc-list">' + list.map(function (r) { return cardHtml(r, saved.indexOf(keyOf(r)) > -1); }).join('') + '</div>' : '<div class="xc-state"><div class="ic">🔍</div><b>' + t('f_none') + '</b></div>';
  }
  function renderSaved() {
    var sv = rd(LS.saved, []);
    $('xcSavedBody').innerHTML = '<div class="xc-head"><div class="t">' + t('saved_h') + '</div>' + (sv.length ? '<div class="sp"><button class="xc-btn ghost sm" data-act="print">🖨 ' + t('print') + '</button><button class="xc-btn ghost sm" data-act="clearsaved">' + t('clear_saved') + '</button></div>' : '') + '</div>' +
      (sv.length ? '<div class="xc-list">' + sv.map(function (x) { return cardHtml(x.item, true); }).join('') + '</div>' : '<div class="xc-state"><div class="ic">🔖</div><b>' + t('saved_empty') + '</b><p>' + t('saved_empty_s') + '</p></div>');
  }
  function toggleSave(k) {
    var sv = rd(LS.saved, []), i = sv.findIndex(function (x) { return x.key === k; });
    if (i > -1) { sv.splice(i, 1); toast(t('removed_toast')); }
    else {
      var pool = (S.results || []).concat(sv.map(function (x) { return x.item; })), item = pool.filter(function (r) { return r && keyOf(r) === k; })[0];
      if (!item) return; sv.unshift({ key: k, item: item, at: Date.now() }); toast(t('saved_toast'));
    }
    wr(LS.saved, sv); updateBadge();
    if (S.view === 'saved') renderSaved(); else document.querySelectorAll('.xc-save[data-save="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]').forEach(function (b) { b.classList.toggle('on', i < 0); });
  }

  /* ---------- gate + boot ---------- */
  function gate() {
    var o = $('upgradeOv'); if (!o) return;
    var box = o.querySelector('.auth-box');
    if (box) { var h = box.querySelector('h3'), p = box.querySelector('p'), b1 = box.querySelector('.auth-btn'), b2 = $('upgrade-maybe-later-btn'); if (h) h.textContent = t('lock_h'); if (p) p.textContent = t('lock_p'); if (b1) b1.textContent = t('lock_b'); if (b2) b2.textContent = t('lock_l'); }
    o.classList.add('open');
  }
  function warm() { if (warm.done) return; warm.done = true; try { fetch(BASE, { mode: 'no-cors', cache: 'no-store' }).catch(function () {}); } catch (e) {} }
  function initECPage() {
    S.planReady = true;
    var main = $('xcMain'), chk = $('xcCheck');
    if (chk) chk.style.display = 'none';
    if (isPro()) { main.style.display = ''; $('upgradeOv').classList.remove('open'); if (!S.booted) { S.booted = true; renderStep(); updateBadge(); } warm(); }
    else { main.style.display = 'none'; var b = $('upgrade-maybe-later-btn'); if (b) b.setAttribute('onclick', "document.getElementById('upgradeOv').classList.remove('open');window.location.href='/'"); gate(); }
  }
  window.initECPage = initECPage;
  window.onChettaPlanReady = initECPage;

  /* ---------- events ---------- */
  function bind() {
    var root = $('xcRoot');
    root.addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-major]'))) { S.major = el.dataset.major; document.querySelectorAll('[data-major]').forEach(function (b) { var on = b.dataset.major === S.major; b.classList.toggle('sel', on); b.setAttribute('aria-checked', on); }); $('xcOther').style.display = S.major === 'Other' ? 'block' : 'none'; if (S.major === 'Other') $('xcMajorOther').focus(); return; }
      if ((el = e.target.closest('[data-int]'))) { var v = el.dataset.int, i = S.interests.indexOf(v); if (i > -1) S.interests.splice(i, 1); else S.interests.push(v); el.classList.toggle('sel', i < 0); el.setAttribute('aria-pressed', i < 0); $('xcCnt').textContent = S.interests.length + ' ' + t('picked'); return; }
      if ((el = e.target.closest('[data-recent]'))) { var q = rd(LS.recent, [])[+el.dataset.recent]; if (q) { S.major = MAJORS.some(function (m) { return m[0] === q.major; }) ? q.major : 'Other'; S.majorOther = S.major === 'Other' ? q.major : ''; S.interests = q.interests.slice(); S.city = q.city; S.country = q.country; startSearch(q); } return; }
      if (e.target.closest('#xcNext')) { if (S.step === 1) { if (S.major === 'Other') S.majorOther = $('xcMajorOther').value; if (!resolvedMajor()) return showErr(t('e_major')); S.step = 2; } else if (S.step === 2) { if (!S.interests.length) return showErr(t('e_int')); S.step = 3; } renderStep(); return; }
      if (e.target.closest('#xcBack')) { S.step = Math.max(1, S.step - 1); renderStep(); return; }
      if (e.target.closest('#xcGo')) { submit(); return; }
      if ((el = e.target.closest('[data-save]'))) { toggleSave(el.dataset.save); return; }
      if ((el = e.target.closest('[data-more]'))) { var k = el.dataset.more; S.open[k] = !S.open[k]; var card = el.closest('.xc-res'); card.querySelector('.xc-ds').classList.toggle('open', !!S.open[k]); el.textContent = S.open[k] ? t('less') : t('more'); return; }
      if ((el = e.target.closest('[data-cat]'))) { S.cat = el.dataset.cat; document.querySelectorAll('[data-cat]').forEach(function (b) { b.classList.toggle('on', b.dataset.cat === S.cat); }); paintList(); return; }
      if ((el = e.target.closest('[data-act]'))) {
        var a = el.dataset.act;
        if (a === 'new') { S.step = 1; renderStep(); setView('form'); }
        else if (a === 'refresh' && S.query) startSearch(S.query, true);
        else if (a === 'retry' && S.query) runFetch(S.query);
        else if (a === 'cancel') { if (S.ctl) try { S.ctl.abort(); } catch (er) {} S.step = 3; renderStep(); setView('form'); }
        else if (a === 'print') window.print();
        else if (a === 'clearsaved') { if (confirm(t('confirm_clear'))) { wr(LS.saved, []); updateBadge(); renderSaved(); } }
        return;
      }
      if ((el = e.target.closest('.xc-tab'))) { if (el.dataset.tab === 'saved') { renderSaved(); setView('saved'); } else setView(S.prev || 'form'); return; }
    });
    root.addEventListener('input', function (e) {
      if (e.target.id === 'xcFilter') { S.filter = e.target.value; clearTimeout(bind._t); bind._t = setTimeout(paintList, 120); }
      else if (e.target.id === 'xcMajorOther') S.majorOther = e.target.value;
    });
    root.addEventListener('change', function (e) { if (e.target.id === 'xcSort') { S.sort = e.target.value; paintList(); } });
    root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.target.id === 'xcCity')) { $('xcCountry').focus(); } else if (e.key === 'Enter' && e.target.id === 'xcCountry') submit(); else if (e.key === 'Enter' && e.target.id === 'xcMajorOther') $('xcNext').click(); });
  }
  function submit() {
    var city = $('xcCity').value.trim(), country = $('xcCountry').value.trim();
    S.city = city; S.country = country;
    if (!resolvedMajor() || !S.interests.length) return showErr(t('e_int'));
    if (!city || !country) return showErr(t('e_loc'));
    startSearch({ major: resolvedMajor(), interests: S.interests.slice(), city: city, country: country });
  }

  /* ---------- language switch ---------- */
  function applyStatic() {
    document.querySelectorAll('[data-xc]').forEach(function (el) { el.textContent = t(el.dataset.xc); });
    var c = $('xcCheckTxt'); if (c) c.textContent = t('checking');
  }
  function relang() {
    applyStatic();
    if (S.booted) { renderStep(); if (S.view === 'results' && S.results !== undefined) renderResults(); else if (S.view === 'saved') renderSaved(); }
  }
  function wrapSetLang() { var o = window.setLang; if (typeof o === 'function' && !o.__xc) { var w = function () { var r = o.apply(this, arguments); setTimeout(relang, 0); return r; }; w.__xc = 1; window.setLang = w; } }

  document.addEventListener('DOMContentLoaded', function () {
    bind(); applyStatic(); wrapSetLang(); setTimeout(wrapSetLang, 600);
    window.addEventListener('storage', function (e) { if (e.key === 'cl') relang(); });
    if (isPro()) initECPage();
    else setTimeout(function () { if (!S.planReady) initECPage(); }, 6000);
  });
})();
