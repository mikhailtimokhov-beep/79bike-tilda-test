// «Перенос», 04.11.2026 — SEO-261103-01 (SEO-URGENT-01, claude/seo-gsc-not-done-2026-11-03.md).
// Правки разметки и текстов поверх src/falcon (прототип «Сайтов»), чтобы утренняя синхронизация src их не стирала.
// Цены в Offer и sameAs не трогаем (Q-49 Б, Q-56). Значения характеристик = models.js (payloadKg 120, Surge V 115 — решения Михаила 26.10 и 28.10).

const FAQ_FROM = "с гарантией, запчастями и русскоязычной поддержкой";
const FAQ_TO = "с гарантией, сервисом и оригинальными запчастями в России";

// текстовые правки данных (применяются к исходнику файла до выполнения)
// 12.12.2026 SEO-разбор падения трафика (Михаил: «внедряй все SEO-рекомендации»): title, description и H1 главной, GT и Pro —
// те же значения, что 12.12 выставлены в настройках страниц Тильды (чтобы перенос сборки их не откатил).
const SEO_1212 = [
  ['"title": "Электромотоциклы и электроэндуро 79BIKE — купить в Москве"', '"title": "Электробайки и электромотоциклы Falcon 79BIKE — купить в Москве"'],
  ['"description": "Официальный магазин 79BIKE с быстрой доставкой по РФ: электромотоциклы и электроэндуро Falcon, Lynx и Y-Volt. Шоурум и тест-драйв в Москве, запчасти в наличии."', '"description": "Официальный магазин 79BIKE: электромотоциклы Falcon Pro, GT, Lite и электроэндуро Lynx Trail. Шоурум и тест-драйв в Москве, доставка по России, рассрочка."'],
  ['"h1check": "Электромотоциклы 79BIKE"', '"h1check": "Электромотоциклы и электробайки 79BIKE"'],
  ['"title": "Купить Falcon GT — электромотоцикл 17 кВт | 79BIKE"', '"title": "Falcon GT — купить электромотоцикл 79BIKE, цена"'],
  ['"description": "Falcon GT в официальном магазине 79BIKE: 17 кВт, 610 Н·м, 95 км/ч, батарея 40 Ач. Цена 372 000 ₽, официальная гарантия, рассрочка, доставка по России."', '"description": "Falcon GT: 17 кВт, 95 км/ч, батарея 72 В 40 Ач, 69 кг. Цена 372 000 ₽. Официальный магазин 79BIKE: тест-драйв в Москве, доставка по России, рассрочка."'],
  ['"title": "Купить Falcon Pro — лёгкий электромотоцикл | 79BIKE"', '"title": "Falcon Pro — купить электромотоцикл 79BIKE, цена"'],
  ['"description": "Falcon Pro в официальном магазине 79BIKE: 10 кВт, 90 км/ч, 59 кг, батарея 35 Ач. Подходит новичкам. Цена 310 000 ₽, официальная гарантия."', '"description": "Falcon Pro: 10 кВт, 90 км/ч, 59 кг — самый лёгкий Falcon, подходит новичкам. Цена 310 000 ₽. Тест-драйв в Москве, доставка по России, рассрочка."'],
];

export function fixDataText(rel, text) {
  if (rel === "data/content.js" || rel === "data/seo.js") text = text.split(FAQ_FROM).join(FAQ_TO);
  if (rel === "data/seo.js") for (const [a, b] of SEO_1212) { if (!text.includes(a)) throw new Error("SEO 12.12: не найдено " + a.slice(0, 60)); text = text.split(a).join(b); }
  return text;
}

function setProp(o, name, value) {
  for (const p of o.additionalProperty || []) if (p && p.name === name) p.value = value;
}

// правки объектов window.SEO_LD (после выполнения data/seo.js)
export function fixSeoLd(L) {
  if (!L) return L;
  // 06.11 «Перенос», SEO-261105-02 / SEO-261106-01 (ПРОВЕРЕНО Контролёр-261105-05): у /lynx-x (продажи с 2027) нет Product — BreadcrumbList, FAQPage, VideoObject остаются
  if (Array.isArray(L["model:lynx-x"])) L["model:lynx-x"] = L["model:lynx-x"].filter((o) => !(o && o["@type"] === "Product"));
  // 08.11 «Перенос», SEO-261107-01 п. 4 / SEO-261108-01 п. 3: VideoObject ролика Lynx X (первый в списке видео страницы, content.js «lynx-x»)
  if (Array.isArray(L["model:lynx-x"]) && !L["model:lynx-x"].some((o) => o && o["@type"] === "VideoObject")) L["model:lynx-x"].push({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: "Falcon Lynx X — 26 кВт на бездорожье",
    description: "Первые кадры Lynx X: прыжки, повороты и каменистый трейл. Старт продаж в России — 2027 год.",
    thumbnailUrl: ["https://static.tildacdn.com/tila3762-6561-4330-b164-343032383030/fb0443.webp"],
    uploadDate: "2026-11-01T12:00:00+03:00",
    duration: "PT20S",
    embedUrl: "https://kinescope.io/embed/vz5NznzgB8GvpnUSntuhTf",
    url: "https://falcon-bike.ru/lynx-x",
    publisher: { "@type": "Organization", name: "79BIKE", url: "https://falcon-bike.ru/" }
  });
  for (const [key, list] of Object.entries(L)) {
    for (const o of list || []) {
      if (!o || typeof o !== "object") continue;
      if (/^model:/.test(key) && o["@type"] === "Product") {
        delete o.category; // GSC «Данные о товарах продавца»: category как текст — ошибка
        if (key === "model:pro") delete o.color; // 242 символа
        if (key === "model:lynx-trail" || key === "model:lynx-x") setProp(o, "Максимальная нагрузка", 120);
        if (key === "model:surge-v") { setProp(o, "Максимальная скорость", 115); o.color = "Белый графит, Серый графит"; }
        if (typeof o.color === "string" && o.color.length > 100) delete o.color;
      }
      if ((key === "home" || key === "contacts") && o.paymentAccepted !== undefined) delete o.paymentAccepted;
    }
  }
  return L;
}
