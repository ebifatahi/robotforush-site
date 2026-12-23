const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = __dirname;
const SRC = path.join(ROOT, "content", "pages");
const NOTICE = "<!-- این فایل خودکار ساخته می‌شود. برای تغییر، فقط content/pages را ویرایش کنید. -->";

const HEADER = `<header class="top">
  <a class="brand" href="/"><i>🤖</i> روبات‌فروش</a>
  <input type="checkbox" id="mn" class="mn-t"><label for="mn" class="mn-b" aria-label="منو">☰</label>
  <nav class="mn"><a href="/">صفحه‌ی اصلی</a><a href="/#features">امکانات</a><a href="/#plans">پلن‌ها</a><a href="/booking/">ربات نوبت‌دهی</a><a href="/booking/salon/">نوبت‌دهی آرایشگاه</a><a href="/guide/">راهنما</a><a href="/about/">درباره ما</a><a href="/contact/">تماس</a></nav>
  <a class="btn sm" href="tg://resolve?domain=ebiefgh62">شروع کن</a>
</header>`;

const FOOTER = `<footer><a href="/guide/">راهنما</a> · <a href="/booking/">ربات نوبت‌دهی</a> · <a href="/booking/salon/">نوبت‌دهی آرایشگاه</a> · <a href="/about/">درباره ما</a> · <a href="/contact/">تماس</a> · <a href="tg://resolve?domain=robotforush">کانال تلگرام</a> · <a href="/terms/">قوانین</a> · <a href="/privacy/">حریم خصوصی</a><br>© روبات‌فروش · robotforush.ir</footer>`;

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".md"));

for (const file of files) {
  const { data, content } = matter(fs.readFileSync(path.join(SRC, file), "utf8"));
  const out = String(data.path || "");

  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(out)) {
    throw new Error(`${file}: مسیر نامعتبر "${out}"`);
  }
  if (!data.title || !data.heading) {
    throw new Error(`${file}: title و heading لازم است`);
  }

  const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
${NOTICE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(data.title)}</title>
<meta name="description" content="${esc(data.description)}">
<link rel="canonical" href="https://robotforush.ir/${out}">
<link rel="stylesheet" href="/style.css?v=11">
</head>
<body>
${HEADER}
<main>
<article class="block article">
<h1 class="art-title">${esc(data.heading)}</h1>
${marked.parse(content)}
</article>
</main>
${FOOTER}
<script src="/widget.js?v=1" defer></script>
</body>
</html>
`;

  const dir = path.join(ROOT, out);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log("built:", out);
}
