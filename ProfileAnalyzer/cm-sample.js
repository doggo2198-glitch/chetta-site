/* Example report shown by "See example report". Numbers are shared; text is per language. */
(function () {
  var N = {
    overall: 71,
    traits: { intellectualCuriosity: 74, selfDirectedInitiative: 78, resilienceAdaptability: 69, communityContribution: 58, academicDiscipline: 82, strategicSelfAwareness: 66 },
    sections: { academics: 79, activities: 62, awards: 55, essays: 68, context: 60 }
  };
  var TXT = {
    en: {
      name: "The Builder", tag: "Spiky applicant", adesc: "Strong self-driven projects and discipline, with less community leadership so far.",
      assessment: "You present a strong academic base: top marks, a solid SAT and good English. Your standout is the college-prep tool you built for classmates, which shows real initiative. The weak spots are honest ones: your activities are short and low in weekly hours, your awards are mostly inside your own school, and your essay talks about test prep instead of why you want to study economics. Fix those three and the profile reads very differently.",
      tr: ["Builds things to answer questions, not just for grades.", "Started a tool for 300 peers without being asked.", "Handled a school change; limited evidence of recovering from failure.", "Impact is real but narrow, mostly one group.", "Unbroken top marks across all years.", "Knows the gap in test scores but has not linked projects to the major."],
      sec: [
        ["Your record is consistent and your English is verified. A 1410 SAT is solid but below the typical range of the most selective schools.", ["Consistent top grades", "Verified English"], ["SAT below top-school median"]],
        ["One standout project, but most activities ended after grade 10 and weekly hours are low.", ["Built a tool used by 300 peers"], ["Short, low-hour commitments"]],
        ["Awards exist but are mostly internal to your school, which readers weigh lightly.", ["Recognition from your school"], ["No regional or national result yet"]],
        ["Clear writing and a good opening scene, but the story is about test prep rather than ideas you care about.", ["Strong opening", "Clear structure"], ["Topic is too narrow"]],
        ["Context about your school's grading would help readers interpret your perfect average.", ["Self-taught English"], ["Missing grading context"]]
      ],
      st: ["Top grades across every year", "English proficiency reached without tutoring", "Real initiative: a tool used by 300 peers"],
      wk: ["Activities ended early with few weekly hours", "Essay centers on test prep, not your intended major", "Awards are mostly inside your own school"],
      rec: [
        ["Link your project to economics", "Add a small data analysis to your tool (e.g. what predicts student progress) and write about it. It ties your strongest activity to your major.", "high", "30 days", "activities"],
        ["Rewrite the essay around one idea", "Pick one question you can't stop thinking about and tell the story through a specific moment. Cut the test-prep narrative to one sentence.", "high", "this week", "essays"],
        ["Add a school-context note", "Two sentences on how your school grades (how many students get top marks) so a perfect average is read correctly.", "medium", "this week", "context"],
        ["Aim for one outside result", "Enter one regional or national competition in economics or math this year.", "medium", "90 days", "awards"]
      ],
      daily: ["Write 100 words on the first bug that really annoyed you in your tool.", "List 3 questions about money or markets that you wonder about.", "Find one national competition and write down its deadline.", "Read one page of an economics article and note one idea.", "Write the 2-sentence school-context note."],
      notes: "A reach but realistic with strong essays and a stronger test score.",
      missing: ["Hours per week for each activity", "Recommender strength"], honesty: "This review uses only what was entered. A real application also depends on recommendations and interviews that aren't visible here.",
      notesText: { fit: "Your self-driven projects fit well.", gap: "The gap is the standardized-test range and outside recognition.", tip: "Raise your SAT and add one external result." }
    },
    uz: {
      name: "Quruvchi", tag: "Yo'nalgan abituriyent", adesc: "Kuchli mustaqil loyihalar va intizom, jamiyatdagi yetakchilik hozircha kamroq.",
      assessment: "Sizda kuchli akademik asos bor: a'lo baholar, yaxshi SAT va ingliz tili. Eng ajralib turadigani — sinfdoshlar uchun yaratgan tayyorgarlik vositangiz, bu haqiqiy tashabbusni ko'rsatadi. Zaif joylar esa ochiq aytiladi: faoliyatlaringiz qisqa va haftalik soatlar kam, mukofotlar asosan maktab ichida, inshoyingiz iqtisodiyotni nega o'qimoqchiligingiz haqida emas, test tayyorgarligi haqida. Shu uchtasini tuzatsangiz, profil butunlay boshqacha ko'rinadi.",
      tr: ["Faqat baho uchun emas, savollarga javob topish uchun narsalar yaratadi.", "So'ralmasdan 300 tengdosh uchun vosita yaratdi.", "Maktab almashtirishga moslashdi; muvaffaqiyatsizlikdan tiklanish dalili kam.", "Ta'sir haqiqiy, lekin tor — asosan bitta guruhga.", "Barcha yillarda uzluksiz a'lo baholar.", "Test balidagi bo'shliqni biladi, lekin loyihalarni yo'nalishga bog'lamagan."],
      sec: [
        ["Natijalaringiz izchil, ingliz tili tasdiqlangan. 1410 SAT yaxshi, lekin eng tanlovli maktablarning odatiy oralig'idan past.", ["Izchil a'lo baholar", "Tasdiqlangan ingliz tili"], ["SAT top maktablar medianidan past"]],
        ["Bitta ajoyib loyiha bor, lekin ko'p faoliyatlar 10-sinfdan keyin to'xtagan va haftalik soatlar kam.", ["300 tengdosh foydalanadigan vosita"], ["Qisqa, kam soatli faoliyatlar"]],
        ["Mukofotlar bor, lekin asosan maktab ichida — komissiya ularga kam baho beradi.", ["Maktabdan e'tirof"], ["Viloyat yoki milliy natija yo'q"]],
        ["Yozuv aniq va boshlanishi yaxshi, lekin hikoya g'oyalar haqida emas, test tayyorgarligi haqida.", ["Kuchli boshlanish", "Aniq tuzilma"], ["Mavzu juda tor"]],
        ["Maktabingizda baholash haqidagi kontekst mukammal o'rtacha bahoni to'g'ri tushunishga yordam beradi.", ["Mustaqil o'rganilgan ingliz tili"], ["Baholash konteksti yo'q"]]
      ],
      st: ["Barcha yillarda a'lo baholar", "Ingliz tili repetitorsiz o'zlashtirilgan", "Haqiqiy tashabbus: 300 tengdosh vositasi"],
      wk: ["Faoliyatlar erta to'xtagan, haftalik soatlar kam", "Insho yo'nalishingiz emas, test tayyorgarligi haqida", "Mukofotlar asosan maktab ichida"],
      rec: [
        ["Loyihangizni iqtisodiyotga bog'lang", "Vositangizga kichik ma'lumotlar tahlili qo'shing (masalan, o'quvchi o'sishini nima belgilaydi) va u haqida yozing. Bu eng kuchli faoliyatingizni yo'nalishingizga bog'laydi.", "high", "30 days", "activities"],
        ["Inshoni bitta g'oya atrofida qayta yozing", "To'xtay olmaydigan bitta savolni tanlang va aniq lahza orqali hikoya qiling. Test tayyorgarligini bitta gapga qisqartiring.", "high", "this week", "essays"],
        ["Maktab konteksti izohini qo'shing", "Maktabingizda baholash haqida ikki gap (nechta o'quvchi a'lo oladi), shunda mukammal o'rtacha to'g'ri o'qiladi.", "medium", "this week", "context"],
        ["Bitta tashqi natijaga intiling", "Shu yil iqtisodiyot yoki matematikadan bitta viloyat yoki milliy tanlovda qatnashing.", "medium", "90 days", "awards"]
      ],
      daily: ["Vositangizdagi sizni eng bezovta qilgan birinchi xato haqida 100 so'z yozing.", "Pul yoki bozorlar haqida qiziqtirgan 3 ta savolni yozing.", "Bitta milliy tanlovni toping va muddatini yozib qo'ying.", "Iqtisodiy maqolaning bir sahifasini o'qing va bitta g'oyani yozing.", "Maktab konteksti haqida 2 gapli izohni yozing."],
      missing: ["Har bir faoliyat uchun haftalik soatlar", "Tavsiyanoma beruvchining kuchi"], honesty: "Bu baholash faqat kiritilgan ma'lumotlarga asoslanadi. Haqiqiy ariza tavsiyanomalar va suhbatlarga ham bog'liq, ularni bu yerda ko'rib bo'lmaydi.",
      notesText: { fit: "Mustaqil loyihalaringiz yaxshi mos keladi.", gap: "Bo'shliq — test oralig'i va tashqi e'tirofda.", tip: "SAT'ni oshiring va bitta tashqi natija qo'shing." }
    },
    ru: {
      name: "Строитель", tag: "Яркий абитуриент", adesc: "Сильные самостоятельные проекты и дисциплина, лидерства в сообществе пока меньше.",
      assessment: "У вас крепкая учебная база: высшие оценки, хороший SAT и английский. Главное, что выделяет вас, — платформа для подготовки, которую вы сделали для одноклассников: это настоящая инициатива. Слабые места называем честно: активности короткие и с малым числом часов в неделю, награды в основном внутри школы, а эссе о подготовке к тестам, а не о том, почему вы хотите изучать экономику. Исправьте эти три пункта — и профиль будет выглядеть совсем иначе.",
      tr: ["Создаёт вещи, чтобы отвечать на вопросы, а не только ради оценок.", "Без просьб сделал инструмент для 300 сверстников.", "Справился со сменой школы; мало свидетельств восстановления после неудач.", "Влияние реальное, но узкое — в основном одна группа.", "Непрерывно высшие оценки все годы.", "Знает пробел в тестах, но не связал проекты с направлением."],
      sec: [
        ["Ваш результат стабилен, английский подтверждён. SAT 1410 хорош, но ниже обычного диапазона самых селективных вузов.", ["Стабильно высокие оценки", "Подтверждённый английский"], ["SAT ниже медианы топ-вузов"]],
        ["Есть один выдающийся проект, но большинство активностей закончились после 10 класса, а часов в неделю мало.", ["Инструмент для 300 сверстников"], ["Короткие активности с малым числом часов"]],
        ["Награды есть, но в основном внутришкольные — комиссии придают им небольшой вес.", ["Признание в школе"], ["Нет регионального или национального результата"]],
        ["Ясный текст и хорошее начало, но история о подготовке к тестам, а не об идеях, которые вам важны.", ["Сильное начало", "Чёткая структура"], ["Слишком узкая тема"]],
        ["Контекст о системе оценок в вашей школе поможет правильно прочитать идеальный средний балл.", ["Английский выучен самостоятельно"], ["Нет контекста об оценивании"]]
      ],
      st: ["Высшие оценки все годы", "Английский достигнут без репетитора", "Настоящая инициатива: инструмент для 300 сверстников"],
      wk: ["Активности закончились рано, часов в неделю мало", "Эссе о подготовке к тестам, а не о вашем направлении", "Награды в основном внутри школы"],
      rec: [
        ["Свяжите проект с экономикой", "Добавьте в инструмент небольшой анализ данных (например, что влияет на прогресс учеников) и напишите об этом. Так сильнейшая активность свяжется с вашим направлением.", "high", "30 days", "activities"],
        ["Перепишите эссе вокруг одной идеи", "Выберите один вопрос, о котором не можете не думать, и расскажите через конкретный момент. Сократите тему тестов до одного предложения.", "high", "this week", "essays"],
        ["Добавьте заметку о контексте школы", "Два предложения о том, как оценивают в вашей школе (сколько учеников получают высший балл), чтобы идеальный средний балл читался верно.", "medium", "this week", "context"],
        ["Получите один внешний результат", "В этом году поучаствуйте в одном региональном или национальном конкурсе по экономике или математике.", "medium", "90 days", "awards"]
      ],
      daily: ["Напишите 100 слов о первой ошибке, которая вас по-настоящему раздосадовала в вашем инструменте.", "Запишите 3 вопроса о деньгах или рынках, которые вас интересуют.", "Найдите один национальный конкурс и запишите срок подачи.", "Прочитайте страницу экономической статьи и запишите одну идею.", "Напишите заметку из 2 предложений о контексте школы."],
      missing: ["Часов в неделю по каждой активности", "Сила рекомендателей"], honesty: "Эта оценка опирается только на введённые данные. Реальная заявка зависит и от рекомендаций и интервью, которых здесь не видно.",
      notesText: { fit: "Ваши самостоятельные проекты хорошо подходят.", gap: "Пробел — диапазон тестов и внешнее признание.", tip: "Повысьте SAT и добавьте один внешний результат." }
    }
  };
  function build(L) {
    var X = TXT[L], keys = Object.keys(N.traits), secKeys = ["academics", "activities", "awards", "essays", "context"];
    var traits = {}; keys.forEach(function (k, i) { traits[k] = { score: N.traits[k], summary: X.tr[i] }; });
    var sections = {}; secKeys.forEach(function (k, i) {
      sections[k] = { provided: true, score: N.sections[k], summary: X.sec[i][0], positives: X.sec[i][1].map(function (x) { return { title: x, detail: "" }; }), concerns: X.sec[i][2].map(function (x) { return { title: x, detail: "" }; }) };
    });
    return {
      assessment: X.assessment, overallScore: N.overall, archetype: { name: X.name, tagline: X.tag, description: X.adesc },
      traits: traits, sections: sections, strengths: X.st, weaknesses: X.wk,
      recommendations: X.rec.map(function (r) { return { title: r[0], detail: r[1], impact: r[2], timeframe: r[3], category: r[4] }; }),
      dailyActions: X.daily, schoolNotes: [], dataQuality: { completeness: 72, missing: X.missing }, honestyNote: X.honesty
    };
  }
  window.CM_SAMPLE = { en: build("en"), uz: build("uz"), ru: build("ru") };
})();
