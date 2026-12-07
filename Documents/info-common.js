/* Shared helpers for document detail pages: id -> content kind, official sources, UI strings */
window.DOC_KIND = {
  passport: 'passport', transcripts: 'transcripts', english: 'langtest', language: 'langtest',
  statement: 'statement', motivation: 'statement', sop: 'statement', gs: 'gs',
  bank: 'funds', funds: 'funds', letters: 'letters', reference: 'letters',
  cas: 'admission', admission: 'admission', ipa: 'admission', loa: 'admission', coe: 'admission',
  pal: 'pal', cv: 'cv', insurance: 'insurance', oshc: 'insurance',
  physical: 'medical', medical: 'medical', police: 'police'
};
window.DOC_SRC = {
  usa: ['travel.state.gov', 'https://travel.state.gov'],
  uk: ['gov.uk/student-visa', 'https://www.gov.uk/student-visa'],
  china: ['cs.mfa.gov.cn', 'https://cs.mfa.gov.cn'],
  hongkong: ['immd.gov.hk', 'https://www.immd.gov.hk'],
  singapore: ['ica.gov.sg', 'https://www.ica.gov.sg'],
  canada: ['canada.ca', 'https://www.canada.ca/en/immigration-refugees-citizenship.html'],
  australia: ['immi.homeaffairs.gov.au', 'https://immi.homeaffairs.gov.au'],
  japan: ['mofa.go.jp', 'https://www.mofa.go.jp'],
  korea: ['hikorea.go.kr', 'https://www.hikorea.go.kr'],
  uae: ['icp.gov.ae', 'https://icp.gov.ae']
};
window.DOC_UI = {
  en: { back: 'Documents', what: 'What is it?', steps: 'How to get it', tips: 'Tips', facts: 'At a glance', status: 'Status', dest: 'Destination', timing: 'Typical timing', source: 'Official source', related: 'More documents for', notice: 'Requirements change often. Always confirm the latest rules with your university and the official government website.', missing: 'Document not found', missing_sub: 'This document does not exist or the link is wrong.', back_all: 'Back to Documents', open: 'Open' },
  uz: { back: 'Hujjatlar', what: 'Bu nima?', steps: 'Qanday olinadi', tips: 'Maslahatlar', facts: 'Qisqacha', status: 'Holati', dest: "Yo'nalish", timing: 'Odatdagi muddat', source: 'Rasmiy manba', related: 'Yana hujjatlar:', notice: "Talablar tez-tez o'zgaradi. Eng so'nggi qoidalarni doim universitetingiz va rasmiy hukumat saytida tasdiqlang.", missing: 'Hujjat topilmadi', missing_sub: "Bu hujjat mavjud emas yoki havola noto'g'ri.", back_all: 'Hujjatlarga qaytish', open: 'Ochish' },
  ru: { back: 'Документы', what: 'Что это?', steps: 'Как получить', tips: 'Советы', facts: 'Коротко', status: 'Статус', dest: 'Направление', timing: 'Обычные сроки', source: 'Официальный источник', related: 'Ещё документы:', notice: 'Требования часто меняются. Всегда проверяйте актуальные правила в вашем университете и на официальном сайте правительства.', missing: 'Документ не найден', missing_sub: 'Такого документа нет или ссылка неверна.', back_all: 'Назад к документам', open: 'Открыть' }
};
