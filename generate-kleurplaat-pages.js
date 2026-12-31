#!/usr/bin/env node
/**
 * generate-kleurplaat-pages.js
 *
 * Generates static HTML files for each coloring page at /kleurplaat/[slug]/index.html
 * These pages are fully indexable detail pages with proper image metadata for
 * search engines, Pinterest and other social platforms.
 *
 * Run: node generate-kleurplaat-pages.js
 * Then: git add kleurplaat/ && git commit -m "Regenerate kleurplaat pages" && git push
 */

const fs = require('fs');
const path = require('path');
const { THEMES, chineseColoringSlugs, englishColoringSlugs, spanishColoringSlugs, coloringDetailPath } = require('./lib/theme-pages.cjs');

const BASE_URL = 'https://www.kidslovecolor.com';
const categoryNames = {
  dieren: 'Dieren', voertuigen: 'Voertuigen', sprookjes: 'Sprookjes',
  ruimte: 'Ruimte', oceaan: 'Oceaan', natuur: 'Natuur', eten: 'Eten',
  beroepen: 'Beroepen', seizoenen: 'Seizoenen', mandala: 'Mandala',
  actualiteiten: 'Actualiteiten', kawaii: 'Kawaii', prinsessen: 'Prinsessen', sport: 'Sport',
  feestdagen: 'Feestdagen', letters: 'Letters', gezichten: 'Gezichten', manga: 'Manga',
  stoere_detailwerelden: 'Stoere detailwerelden', cozy: 'Cozy & Knus', surprise_minipoppen: 'Meisjes en minipoppen',
};
const difficultyNames = { easy: 'Makkelijk', medium: 'Gemiddeld', hard: 'Uitdagend' };

const chineseDifficulty = { easy: '简单', medium: '中等', hard: '有挑战' };

const englishDifficulty = { easy: 'Easy', medium: 'Medium', hard: 'Challenging' };

const localizedSlugs = { en: englishColoringSlugs, zh: chineseColoringSlugs, es: spanishColoringSlugs };
const detailLanguages = {
  nl: {
    htmlLang: 'nl', home: '/', homeLabel: 'Home', name: 'Nederlands', og: 'nl_NL',
    difficulty: difficultyNames, pageLabel: 'Gratis Kleurplaat', intro: 'Gratis printbare kleurplaat',
    brand: 'KidsLoveColor home', breadcrumbs: 'Broodkruimel',
    print: 'Print deze kleurplaat', pdf: 'Download PDF', jpg: 'Download als JPG',
    footer: 'Gratis kleurplaten voor thuis en op school',
  },
  en: {
    htmlLang: 'en', home: '/en', homeLabel: 'Home', name: 'English', og: 'en_US',
    difficulty: englishDifficulty, pageLabel: 'Free Coloring Page', intro: 'Free printable coloring page',
    brand: 'KidsLoveColor home', breadcrumbs: 'Breadcrumbs', source: 'Source',
    back: 'More dinosaur coloring pages', browse: 'Browse all dinosaur coloring pages',
    print: 'Print coloring page', pdf: 'Download PDF', jpg: 'Download JPG',
    footer: 'Free coloring pages for home and school',
  },
  zh: {
    htmlLang: 'zh-Hans', home: '/zh', homeLabel: '首页', name: '简体中文', og: 'zh_CN',
    difficulty: chineseDifficulty, pageLabel: '免费涂色页', intro: '免费打印涂色页',
    brand: 'KidsLoveColor 首页', breadcrumbs: '页面路径', source: '资料来源',
    back: '更多恐龙涂色页', browse: '查看全部恐龙涂色页',
    print: '打印这张涂色页', pdf: '下载 PDF', jpg: '下载 JPG',
    footer: '适合在家和学校使用的免费涂色页',
  },
  es: {
    htmlLang: 'es', home: '/es', homeLabel: 'Inicio', name: 'Español', og: 'es_ES',
    difficulty: { easy: 'Fácil', medium: 'Intermedio', hard: 'Difícil' },
    pageLabel: 'Dibujo para colorear gratis', intro: 'Dibujo gratis para imprimir',
    brand: 'Inicio de KidsLoveColor', breadcrumbs: 'Ruta de navegación', source: 'Fuente',
    print: 'Imprimir dibujo', pdf: 'Descargar PDF', jpg: 'Descargar JPG',
    footer: 'Dibujos para colorear gratis en casa y en clase',
  },
};

function renderDetail(page, language = 'nl') {
  const { slug, img, category, downloadName, imageWidth = 1055, imageHeight = 1491 } = page;
  const spanish = language === 'es';
  const localized = language !== 'nl';
  if (localized && (!localizedSlugs[language].has(slug) || !page[language]?.title ||
      !page[language].description || !page[language].altText || page.hidden)) {
    throw new Error(`Missing published ${language} metadata for ${slug}`);
  }
  const nl = page.nl || {};
  const content = localized ? page[language] : nl;
  const title = content.title || slug;
  const desc = content.description || 'Gratis kleurplaat voor kinderen.';
  const copy = detailLanguages[language];
  const { htmlLang, home, homeLabel, og, pageLabel } = copy;
  const dutchPath = coloringDetailPath(slug, 'nl');
  const alternatesForSlug = Object.entries(detailLanguages)
    .filter(([key]) => key === 'nl' || localizedSlugs[key].has(slug))
    .map(([key, info]) => ({ ...info, url: coloringDetailPath(slug, key) }));
  const alternates = alternatesForSlug.length > 1
    ? alternatesForSlug.map(({htmlLang: alternate, url}) => `
  <link rel="alternate" hreflang="${alternate}" href="${BASE_URL}${url}"/>`).join('') +
      `
  <link rel="alternate" hreflang="x-default" href="${BASE_URL}${dutchPath}"/>`
    : '';
  const languageLinks = alternatesForSlug.filter(alternate => alternate.htmlLang !== htmlLang)
    .map(alternate => ` · <a href="${alternate.url}" lang="${alternate.htmlLang}" hreflang="${alternate.htmlLang}">${alternate.name}</a>`).join('');

  // Image URL: img is like '../img/kleurplaten/foo.jpg' → absolute URL
  const imgFile = img.replace('../img/kleurplaten/', '');
  const imgPath = `/img/kleurplaten/${imgFile}`;
  const imgUrl = `${BASE_URL}/img/kleurplaten/${imgFile}`;
  const pageUrl = BASE_URL + coloringDetailPath(slug, language);
  const letterStyle = category === 'letters' && ['surprise', 'dino'].includes(page.letterStyle) ? page.letterStyle : '';
  const themeKey = letterStyle && !spanish ? undefined
    : page.collections?.find(key => THEMES[key]) || Object.keys(THEMES).find(key => THEMES[key].category === category);
  const rescueCollection = page.collections?.includes('mini_reddingshelden');
  const categoryName = themeKey ? THEMES[themeKey].copy[language].label
    : rescueCollection ? 'Mini Reddingshelden' : categoryNames[category] || category;
  const categoryQuery = rescueCollection ? 'mini_reddingshelden' : category;
  const newsEdition = category === 'actualiteiten' && nl.newsExplainer && !localized;
  const categoryHref = newsEdition ? '/vandaag-op-aarde' : themeKey ? THEMES[themeKey].paths[language] : `/?cat=${categoryQuery}${letterStyle ? '&stijl=' + letterStyle + '#main' : ''}`;
  const difficultyName = copy.difficulty[page.difficulty] || page.difficulty;
  const collectionAnchor = spanish && letterStyle === 'dino' ? '#dinoletters' : '#colorings';
  const collectionName = themeKey === 'kerst' ? 'Navidad' : categoryName.toLowerCase();
  const backLabel = spanish ? `Más dibujos de ${collectionName}`
    : copy.back || (newsEdition ? 'Meer verhalen op Vandaag op Aarde' : `Bekijk meer ${categoryName.toLowerCase()} kleurplaten`);
  const browseLabel = spanish ? (letterStyle === 'dino' ? 'Ver las letras de la A a la Z' : `Ver todos los dibujos de ${collectionName}`) : copy.browse;
  const actionData = JSON.stringify({ slug, title, category, difficulty: page.difficulty, image: imgPath, alt: content.altText || title, orientation: page.orientation || 'portrait', pdfFilename: `${downloadName || slug}-kidslovecolor.pdf`, ...(localized ? { language: htmlLang } : {}) }).replace(/</g, '\\u003c');
  const breadcrumb = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: homeLabel, item: BASE_URL + home },
      { '@type': 'ListItem', position: 2, name: categoryName, item: BASE_URL + categoryHref },
      { '@type': 'ListItem', position: 3, name: title, item: pageUrl },
    ],
  });
  const imageSchema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    '@id': `${pageUrl}#image`,
    name: `${title} – ${pageLabel}`,
    description: desc,
    contentUrl: imgUrl,
    thumbnailUrl: `${BASE_URL}/img/kleurplaten/thumbs/${imgFile}`,
    encodingFormat: 'image/jpeg',
    width: imageWidth,
    height: imageHeight,
    license: 'https://creativecommons.org/licenses/by-nc/4.0/',
    acquireLicensePage: `${BASE_URL}/#over-ons`,
    creditText: 'KidsLoveColor',
    creator: { '@type': 'Organization', name: 'KidsLoveColor', url: BASE_URL },
  });
  const newsHtml = !localized && nl.newsExplainer ? `
    <section class="news-context" aria-labelledby="news-context-title">
      <h2 id="news-context-title">Het verhaal achter deze kleurplaat</h2>
      <p>${escapeHtml(nl.newsExplainer)}</p>
      ${nl.newsArticle ? nl.newsArticle.split(/\n\s*\n/).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('') : ''}
      ${Array.isArray(nl.newsFacts) ? `<h3>Drie weetjes</h3><ul>${nl.newsFacts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('')}</ul>` : ''}
      ${nl.newsQuestion ? `<p><strong>Praatvraag:</strong> ${escapeHtml(nl.newsQuestion)}</p>` : ''}
      ${newsEdition ? `<p><a href="/vandaag-op-aarde#${encodeURIComponent(slug)}">Bekijk de bronnen en de voorbeeldfoto bij dit verhaal</a></p>` : ''}
    </section>` : '';

  const speciesNote = localized && page.scientificName && page.learningFact?.[language] && page.referenceUrl ? `
        <aside class="trust-note">
          <strong>${escapeHtml(page.scientificName)}</strong>
          <p>${escapeHtml(page.learningFact[language])} <a href="${escapeHtml(page.referenceUrl)}" rel="external">${copy.source}</a></p>
        </aside>` : '';
  const html = `<!DOCTYPE html>
<html lang="${htmlLang}" prefix="og: https://ogp.me/ns#">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${escapeHtml(title)} – ${pageLabel} | KidsLoveColor.com</title>
  <meta name="description" content="${escapeHtml(desc)}"/>
  <link rel="canonical" href="${pageUrl}"/>${alternates}

  <!-- Open Graph / Pinterest -->
  <meta property="og:type"        content="article"/>
  <meta property="og:url"         content="${pageUrl}"/>
  <meta property="og:title"       content="${escapeHtml(title)} – ${pageLabel}"/>
  <meta property="og:description" content="${escapeHtml(desc)}"/>
  <meta property="og:image"       content="${imgUrl}"/>
  <meta property="og:image:width" content="${imageWidth}"/>
  <meta property="og:image:height" content="${imageHeight}"/>
  <meta property="og:site_name"   content="KidsLoveColor"/>
  <meta property="og:locale"      content="${og}"/>

  <!-- Twitter Card -->
  <meta name="twitter:card"        content="summary_large_image"/>
  <meta name="twitter:title"       content="${escapeHtml(title)} – ${pageLabel}"/>
  <meta name="twitter:description" content="${escapeHtml(desc)}"/>
  <meta name="twitter:image"       content="${imgUrl}"/>

  <!-- Structured data -->
  <script type="application/ld+json">${breadcrumb}</script>
  <script type="application/ld+json">${imageSchema}</script>
  <style>
    :root { --ink:#342d38; --muted:#746a77; --paper:#fbf8f6; --rose:#c96d91; --raspberry:#a94f73; --blush:#f3dbe4; --lavender:#e8e0f2; --line:#ded4dc; }
    * { box-sizing:border-box; }
    body { margin:0; color:var(--ink); background:var(--paper); font-family:"Avenir Next","Trebuchet MS",Arial,sans-serif; line-height:1.55; }
    a { color:var(--raspberry); }
    .site-header { background:#fff; border-bottom:1px solid var(--line); }
    .header-inner { width:min(1120px,calc(100% - 32px)); margin:auto; min-height:78px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .brand img { display:block; width:94px; height:auto; }
    .back-link { font-weight:700; text-decoration:none; }
    main { width:min(1120px,calc(100% - 32px)); margin:26px auto 56px; }
    .breadcrumbs { color:var(--muted); font-size:.92rem; margin-bottom:18px; }
    .breadcrumbs a { color:inherit; }
    .page-grid { display:grid; grid-template-columns:minmax(0,1.05fr) minmax(290px,.75fr); gap:clamp(28px,5vw,64px); align-items:start; }
    .coloring-card { background:#fff; border:1px solid var(--line); border-radius:22px; padding:18px; box-shadow:0 16px 44px rgba(52,45,56,.08); }
    .coloring-card img { display:block; width:100%; height:auto; border-radius:12px; }
    .eyebrow { color:var(--raspberry); font-weight:800; letter-spacing:.08em; text-transform:uppercase; font-size:.76rem; }
    h1,h2,h3 { font-family:Georgia,"Times New Roman",serif; line-height:1.12; }
    h1 { margin:.45rem 0 1rem; font-size:clamp(2rem,5vw,3.55rem); font-weight:500; overflow-wrap:anywhere; hyphens:auto; }
    h2 { margin-top:2rem; font-size:1.45rem; }
    .lead { color:var(--muted); font-size:1.08rem; }
    .badges { display:flex; flex-wrap:wrap; gap:8px; margin:18px 0; }
    .badge { background:var(--lavender); border-radius:999px; padding:7px 12px; font-size:.86rem; font-weight:700; }
    .actions { display:grid; gap:10px; margin:24px 0; }
    .button { display:flex; align-items:center; justify-content:center; min-height:48px; border:0; border-radius:999px; padding:12px 18px; font:inherit; font-weight:800; text-decoration:none; cursor:pointer; }
    .button-primary { color:#fff; background:var(--raspberry); }
    .button-secondary { color:var(--ink); background:var(--blush); }
    .trust-note,.news-context { margin-top:24px; border-left:4px solid var(--rose); background:#fff; border-radius:0 16px 16px 0; padding:18px 20px; }
    .trust-note p,.news-context p:last-child { margin-bottom:0; }
    .news-context { grid-column:1/-1; }
    footer { border-top:1px solid var(--line); padding:24px 16px; text-align:center; color:var(--muted); background:#fff; }
    @media (max-width:760px) { .page-grid { grid-template-columns:1fr; } .page-copy { order:-1; } .header-inner { min-height:68px; } }
    ${spanish ? `h1 { font-size:clamp(1.75rem,4vw,2.85rem); text-wrap:balance; hyphens:none; }
    .coloring-card { margin:0; }
    @media (max-width:760px) { .coloring-card { padding:10px; } }
    ` : ''}@media print {
      @page { size:A4 ${page.orientation === 'landscape' ? 'landscape' : 'portrait'}; margin:8mm; }
      body { background:#fff; }
      .site-header,.breadcrumbs,.page-copy,.news-context,footer { display:none !important; }
      main { width:auto; margin:0; }
      .page-grid { display:block; }
      .coloring-card { border:0; box-shadow:none; padding:0; }
      .coloring-card img { width:100%; max-height:${page.orientation === 'landscape' ? 194 : 281}mm; object-fit:contain; border-radius:0; }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <a class="brand" href="${home}" aria-label="${copy.brand}"><img src="/img/logo.svg" alt="KidsLoveColor"/></a>
      <a class="back-link" href="${escapeHtml(categoryHref)}">${escapeHtml(backLabel)}</a>
    </div>
  </header>
  <main>
    <nav class="breadcrumbs" aria-label="${copy.breadcrumbs}">
      <a href="${home}">${homeLabel}</a> · <a href="${escapeHtml(categoryHref)}">${categoryName}</a> · ${escapeHtml(title)}${languageLinks}
    </nav>
    <article class="page-grid">
      <figure class="coloring-card">
        <img src="${imgPath}" width="${imageWidth}" height="${imageHeight}" alt="${escapeHtml(content.altText || title)}" fetchpriority="high"/>
      </figure>
      <div class="page-copy">
        <span class="eyebrow">${copy.intro}</span>
        <h1>${escapeHtml(title)}</h1>
        <p class="lead">${escapeHtml(desc)}</p>
        <div class="badges"><span class="badge">${categoryName}</span><span class="badge">${difficultyName}</span><span class="badge">A4 · ${imageWidth} × ${imageHeight} px</span></div>
        <div class="actions">
          <button class="button button-primary" id="detailPrint" type="button">${copy.print}</button>
          <button class="button button-secondary" id="detailPdf" type="button">${copy.pdf}</button>
          <a class="button button-secondary" id="detailDownload" href="${imgPath}" download${downloadName ? `="${escapeHtml(downloadName)}.jpg"` : ''}>${copy.jpg}</a>
          ${localized ? `<a class="button button-secondary" href="${categoryHref}${collectionAnchor}">${escapeHtml(browseLabel)}</a>` : `<a class="button button-secondary" href="/?kleurplaat=${slug}">Open in de kleurplatengalerij</a>`}
        </div>
        <p id="actionStatus" role="status" aria-live="polite"></p>${localized ? speciesNote : `
        <aside class="trust-note">
          <strong>Zelf kiezen en meteen printen</strong>
          <p>KidsLoveColor is intuïtief en reclamevrij. Kinderen kunnen zelf een kleurplaat uitzoeken en veilig printen.</p>
        </aside>`}
      </div>
      ${newsHtml}
    </article>
  </main>
  <footer>© KidsLoveColor · ${copy.footer}</footer>
  <script type="application/json" id="coloringPageData">${actionData}</script>
  <script src="/js/coloring-detail.js${spanish ? '?v=20261231-es' : language === 'en' ? '?v=20261117-en' : ''}" defer></script>
</body>
</html>`;

  return `${html.replace(/[ \t]+$/gm, '').trimEnd()}\n`;
}

function main() {
  const dataRaw = fs.readFileSync(path.join(__dirname, 'js/data.js'), 'utf8');
  const coloringsMatch = dataRaw.match(/const COLORINGS\s*=\s*(\[[\s\S]*?\n\];)/);
  if (!coloringsMatch) throw new Error('COLORINGS not found');
  const colorings = eval(coloringsMatch[1]);
  const newOnly = process.argv.includes('--new-only');
  const language = process.argv.find(arg => arg.startsWith('--lang='))?.slice(7) || 'nl';
  if (!Object.hasOwn(detailLanguages, language)) throw new Error(`Unsupported language: ${language}`);
  const translatedSlugs = localizedSlugs[language];
  const syncRoutes = process.argv.includes('--sync-routes');
  if (translatedSlugs && syncRoutes) throw new Error('Localized detail generation does not synchronize Dutch rewrites');
  const requestedSlugs = new Set(process.argv.filter(argument => argument.startsWith('--slug=')).map(argument => argument.slice(7)));
  for (const slug of requestedSlugs) {
    if (!colorings.some(page => page.slug === slug)) throw new Error(`Unknown coloring slug: ${slug}`);
    if (translatedSlugs && !translatedSlugs.has(slug)) throw new Error(`No ${language} detail page configured for ${slug}`);
  }
  let created = 0;
  for (const page of colorings) {
    if (requestedSlugs.size && !requestedSlugs.has(page.slug)) continue;
    if (translatedSlugs && !translatedSlugs.has(page.slug)) continue;
    const directory = path.join(__dirname, coloringDetailPath(page.slug, language).slice(1));
    const filename = path.join(directory, 'index.html');
    if (newOnly && fs.existsSync(filename)) continue;
    fs.mkdirSync(directory, {recursive: true});
    fs.writeFileSync(filename, renderDetail(page, language), 'utf8');
    created++;
  }
  if (syncRoutes) syncVercelRewrites(colorings);
  console.log(`Generated ${created} kleurplaat pages; ${syncRoutes ? 'route synchronization explicitly requested' : 'Vercel routes unchanged'}.`);
}

function syncVercelRewrites(colorings) {
  const vercelPath = path.join(__dirname, 'vercel.json');
  const config = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  const unrelated = (config.rewrites || []).filter((rule) => !rule.source.startsWith('/kleurplaat/'));
  const coloringRules = colorings.map(({ slug }) => ({
    source: `/kleurplaat/${slug}`,
    destination: `/kleurplaat/${slug}/index.html`,
  }));
  config.rewrites = [
    ...unrelated,
    ...coloringRules,
    { source: '/kleurplaat/(.*)', destination: '/index.html' },
  ];
  fs.writeFileSync(vercelPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = { renderDetail };
if (require.main === module) main();
