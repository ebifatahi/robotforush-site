const fs = require("fs");
const path = require("path");
const matter = require("gray-matter");
const { marked } = require("marked");

const ROOT = __dirname;
const SRC = path.join(ROOT, "content", "pages");
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "content", "site.json"), "utf8"));
const NOTICE = "<!-- این فایل خودکار ساخته می‌شود. برای تغییر، فقط content/pages را ویرایش کنید. -->";
const GUIDE_START = "<!-- guide-list:start -->";
const GUIDE_END = "<!-- guide-list:end -->";

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function renderHeader() {
  const menu = SITE.menu.map((i) => `<a href="${esc(i.url)}">${esc(i.label)}</a>`).join("");
  return `<header class="top">
  <a class="brand" href="/"><i>🤖</i> روبات‌فروش</a>
  <input type="checkbox" id="mn" class="mn-t"><label for="mn" class="mn-b" aria-label="منو">☰</label>
  <nav class="mn">${menu}</nav>
  <a class="btn sm" href="${esc(SITE.cta.url)}">${esc(SITE.cta.label)}</a>
</header>`;
}

function renderFooter() {
  const links = SITE.footer.map((i) => `<a href="${esc(i.url)}">${esc(i.label)}</a>`).join(" ");
  return `<footer>${links}<br>${esc(SITE.copyright)}</footer>`;
}

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

// ۱) خواندن همهٔ صفحه‌های Markdown یک‌بار
const pages = fs
  .readdirSync(SRC)
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(SRC, file), "utf8"));
    return { file, data, content };
  });

// ۲) فهرست خودکار مقاله‌های راهنما (هر صفحه‌ای که مسیرش با guide/ شروع شود)
const guideItems = pages
  .filter((p) => String(p.data.path || "").startsWith("guide/") && p.data.path !== "guide/")
  .sort(
    (a, b) =>
      (a.data.order ?? 999) - (b.data.order ?? 999) ||
      String(a.data.heading).localeCompare(String(b.data.heading), "fa")
  )
  .map((p) => `- [${p.data.heading}](/${p.data.path})`)
  .join("\n");

// ۳) ساختن صفحه‌های Markdown
for (const p of pages) {
  const { file, data, content } = p;
  const out = String(data.path || "");

  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(out)) {
    throw new Error(`${file}: مسیر نامعتبر "${out}"`);
  }
  if (!data.title || !data.heading) {
    throw new Error(`${file}: title و heading لازم است`);
  }

  let body = content;
  if (body.includes(GUIDE_START) && body.includes(GUIDE_END)) {
    body = body.replace(
      /<!-- guide-list:start -->[\s\S]*?<!-- guide-list:end -->/,
      () => `${GUIDE_START}\n\n${guideItems}\n\n${GUIDE_END}`
    );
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
${renderHeader()}
<main>
<article class="block article">
<h1 class="art-title">${esc(data.heading)}</h1>
${marked.parse(body)}
</article>
</main>
${renderFooter()}
<script src="/widget.js?v=1" defer></script>
</body>
</html>
`;

  const dir = path.join(ROOT, out);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log("built:", out);
}

// ۴) به‌روزرسانی هدر و فوتر در همهٔ صفحه‌های HTML
let updated = 0;
const skipped = [];

for (const file of walkHtml(ROOT)) {
  const before = fs.readFileSync(file, "utf8");
  let html = before;

  if (/<header[\s\S]*?<\/header>/.test(html)) {
    html = html.replace(/<header[\s\S]*?<\/header>/, () => renderHeader());
  } else {
    skipped.push(path.relative(ROOT, file) + " (بدون header)");
  }

  if (/<footer[\s\S]*?<\/footer>/.test(html)) {
    html = html.replace(/<footer[\s\S]*?<\/footer>/, () => renderFooter());
  } else {
    skipped.push(path.relative(ROOT, file) + " (بدون footer)");
  }

  if (html !== before) {
    fs.writeFileSync(file, html);
    updated++;
    console.log("chrome updated:", path.relative(ROOT, file));
  }
}

console.log(`تعداد فایل‌های به‌روزشده: ${updated}`);
if (skipped.length) console.log("هشدار:", skipped.join("، "));
