// Проверка первого экрана главной Falcon: кнопки «Подобрать байк по росту» и «Сравнить модели»
// не пересекаются с карточками моделей, видны целиком, ведут на podbor/compare с клавиатуры.
// Запуск: node scripts/check-falcon-hero.mjs <базовый URL главной> [папка для скринов]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.argv[2] || "http://127.0.0.1:8765/index.html";
const SHOTS = process.argv[3] || "";
const W = [390, 639, 640, 641, 768, 999, 1000, 1001, 1024, 1280, 1348, 1440, 1920, 2048];
const browser = await chromium.launch();
let fail = 0; const rows = [];
for (const w of W) {
  const page = await browser.newPage({ viewport: { width: w, height: 936 }, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const rect = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
    const cta = document.querySelector(".fh__cta"); const btns = [...document.querySelectorAll(".fh__cta .btn")];
    const cards = [...document.querySelectorAll(".fh__models .fh__m, .fh__models > *")];
    const side = document.querySelector(".fh__side") || cta.parentElement;
    const inter = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
    let maxI = 0; for (const b of btns) for (const c of cards) maxI = Math.max(maxI, inter(rect(b), rect(c)));
    const ctaR = rect(cta); let ctaCard = 0; for (const c of cards) ctaCard = Math.max(ctaCard, inter(ctaR, rect(c)));
    const clipped = btns.map((b) => b.scrollWidth > b.clientWidth + 1 || rect(b).r > rect(side).r + 1);
    // клик по внешним краям кнопок попадает в саму кнопку
    const edgeOk = btns.every((b) => { document.documentElement.style.scrollBehavior = "auto"; b.scrollIntoView({ block: "center", behavior: "instant" }); const q = rect(b); const pts = [[q.l + 3, q.t + q.h / 2], [q.r - 3, q.t + q.h / 2]];
      return pts.every(([x, y]) => { const el = document.elementFromPoint(x, y); return el && (el === b || b.contains(el)); }); });
    return { btns: btns.map((b) => ({ text: b.textContent.trim(), href: b.getAttribute("href"), ...rect(b) })), maxI, ctaCard, clipped, edgeOk,
      hscroll: document.documentElement.scrollWidth > innerWidth, cardsN: cards.length };
  });
  const ok = r.maxI === 0 && r.ctaCard === 0 && !r.clipped.some(Boolean) && r.edgeOk && !r.hscroll && r.btns.length === 2 && r.cardsN > 0;
  if (!ok) fail++;
  rows.push(`${w}px: ${ok ? "OK" : "FAIL"} пересечение кнопка×карточка=${r.maxI.toFixed(1)} px², блок CTA×карточки=${r.ctaCard.toFixed(1)}, обрезка=${r.clipped}, края кликабельны=${r.edgeOk}, гор.прокрутка=${r.hscroll}, кнопки=${r.btns.map((b) => `${b.text}→${b.href} ${b.w.toFixed(0)}×${b.h.toFixed(0)}`).join(" | ")}`);
  if (SHOTS) { const el = await page.$(".fh__panel") || await page.$(".fh"); await el.screenshot({ path: `${SHOTS}/hero-${w}.png` }); }
  await page.close();
}
// клавиатура: Tab до кнопок и Enter
for (const [w, i, want] of [[1440, 0, "podbor"], [1440, 1, "compare"], [390, 0, "podbor"], [390, 1, "compare"]]) {
  const page = await browser.newPage({ viewport: { width: w, height: 936 } });
  await page.goto(BASE, { waitUntil: "networkidle" });
  const target = page.locator(".fh__cta .btn").nth(i);
  let reached = false;
  for (let k = 0; k < 80; k++) { await page.keyboard.press("Tab"); if (await target.evaluate((e) => e === document.activeElement)) { reached = true; break; } }
  let url = "";
  if (reached) { await Promise.all([page.waitForURL(new RegExp(want), { timeout: 5000 }).catch(() => {}), page.keyboard.press("Enter")]); url = page.url(); }
  const ok = reached && url.includes(want); if (!ok) fail++;
  rows.push(`клавиатура ${w}px кнопка ${i + 1}: ${ok ? "OK" : "FAIL"} (фокус=${reached}, переход=${url})`);
  await page.close();
}
await browser.close();
console.log(rows.join("\n")); console.log(fail ? `ПРОВАЛОВ: ${fail}` : "ВСЁ ЗЕЛЁНОЕ"); process.exit(fail ? 1 : 0);
