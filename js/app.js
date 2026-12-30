/**
 * KidsLoveColor — Main Application
 * ===================================
 * Handles: rendering, search, filter, modal, print, download,
 *          dynamic SEO (meta title/description/canonical),
 *          structured data injection (ImageObject per page)
 * Languages: nl (Dutch), en (English), fr (French), es (Spanish), zh (Chinese)
 */

// -------------------------------------------------------
// STATE
// -------------------------------------------------------
const _htmlLang = document.documentElement.lang;
let currentLang = ['nl','en','fr','es','zh'].includes(_htmlLang) ? _htmlLang : 'nl';

// Fix image paths: subpages (en/fr/es/zh) keep the ../ prefix; root (nl) strips it
const _IS_SUBPAGE = currentLang !== 'nl';
function resolveImgPath(img) {
  if (!img) return null;
  return _IS_SUBPAGE ? img : img.replace(/^\.\.\//, '');
}

// Kleine JPEG-variant voor kaartjes in de grid (zie watermark.py) —
// scheelt honderden KB per kaartje t.o.v. de volledige afdrukkwaliteit-JPEG.
function resolveThumbPath(img) {
  const resolved = resolveImgPath(img);
  if (!resolved || resolved.endsWith('.svg')) return resolved;
  return resolved.replace(/\/([^/]+)$/, '/thumbs/$1');
}

let activeCategory  = 'all';
let searchQuery     = '';
let currentColoring = null;
let selectedCountry = 'all';
let gridHasExpanded = false;
let shuffledCategoryItems = null;
let letterStyle = '';
const letterStyles = ['surprise', 'dino'];

// Base URL map for canonical / schema
const BASE_URL_MAP = {
  nl: 'https://www.kidslovecolor.com/',
  en: 'https://www.kidslovecolor.com/en',
  fr: 'https://www.kidslovecolor.com/fr',
  es: 'https://www.kidslovecolor.com/es',
  zh: 'https://www.kidslovecolor.com/zh',
};
const BASE_URL = BASE_URL_MAP[currentLang] || 'https://www.kidslovecolor.com/';

// -------------------------------------------------------
// TRANSLATIONS
// -------------------------------------------------------
const t = (key) => TRANSLATIONS[currentLang]?.[key] || TRANSLATIONS.nl[key] || key;

function coloringAnalyticsParams(item, source, extra = {}) {
  const ld = item[currentLang] || item.nl;
  return {
    coloring_slug: item.slug,
    coloring_title: ld.title,
    coloring_category: item.category,
    coloring_difficulty: item.difficulty,
    content_language: currentLang,
    interaction_source: source,
    ...extra,
  };
}

function trackColoringEvent(eventName, item, source, extra = {}) {
  if (typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, coloringAnalyticsParams(item, source, extra));
}

const TRANSLATIONS = {
  nl: {
    all_pages:          'Alle kleurplaten',
    search_placeholder: 'Zoek kleurplaten...',
    print_btn:          'Afdrukken',
    download_btn:       'JPG',
    download_pdf_btn:   'PDF',
    pdf_generating:     'PDF maken...',
    pdf_error:          'PDF mislukt. Gebruik Afdrukken → Opslaan als PDF.',
    close:              'Sluiten',
    difficulty_easy:    'Makkelijk',
    difficulty_medium:  'Gemiddeld',
    difficulty_hard:    'Moeilijk',
    no_results_title:   'Geen kleurplaten gevonden',
    no_results_text:    'Probeer een andere zoekterm of selecteer een andere categorie.',
    result_count:       '{n} gratis kleurplaten',
    result_count_one:   '1 gratis kleurplaat',
    free_label:         '100% Gratis',
    ad_label:           'Advertentie',
    license_note:       'Gratis voor persoonlijk gebruik',
    section_heading:    'Printbare Kleurplaten',
    free_coloring_page: 'Gratis kleurplaat',
    keywords_label:     'Zoektermen',
    license_text:       'CC0 Gratis',
    popup_alert:        'Sta pop-ups toe om af te drukken.',
    no_img_alert:       'Geen afbeelding beschikbaar.',
    print_tagline:      '🎨 Gratis kleurplaten voor kinderen — kidslovecolor.com',
    card_aria:          'Gratis kleurplaat: {title}, categorie {cat}, moeilijkheid {diff}',
    all_free_label:     'Alle gratis kleurplaten',
    free_cat_label:     'Gratis {label} kleurplaten',
    all_countries_label:      'Alle landen',
    filter_by_country_label:  'Filter op land:',
    newly_added_heading:      'Nieuw toegevoegd',
    load_more_new:            'Meer nieuwe kleurplaten bekijken',
    load_more_results:        'Meer resultaten bekijken',
    choose_category:          'Kies een categorie',
    all_letters: 'Alle letterkleurplaten',
  },
  en: {
    all_pages:          'All coloring pages',
    search_placeholder: 'Search coloring pages...',
    print_btn:          'Print',
    download_btn:       'JPG',
    download_pdf_btn:   'PDF',
    pdf_generating:     'Creating PDF...',
    pdf_error:          'PDF failed. Use Print → Save as PDF instead.',
    close:              'Close',
    difficulty_easy:    'Easy',
    difficulty_medium:  'Medium',
    difficulty_hard:    'Hard',
    no_results_title:   'No coloring pages found',
    no_results_text:    'Try a different search term or select another category.',
    result_count:       '{n} free coloring pages',
    result_count_one:   '1 free coloring page',
    free_label:         '100% Free',
    ad_label:           'Advertisement',
    license_note:       'Free for personal use',
    section_heading:    'Printable Coloring Pages',
    free_coloring_page: 'Free coloring page',
    keywords_label:     'Keywords',
    license_text:       'CC0 Free',
    popup_alert:        'Please allow pop-ups to print.',
    no_img_alert:       'No image available.',
    print_tagline:      '🎨 Free coloring pages for kids — kidslovecolor.com',
    card_aria:          'Free coloring page: {title}, category {cat}, difficulty {diff}',
    all_free_label:     'All free coloring pages',
    free_cat_label:     'Free {label} coloring pages',
    all_countries_label:      'All countries',
    filter_by_country_label:  'Filter by country:',
    newly_added_heading:      'Newly added',
    load_more_new:            'View more new coloring pages',
    load_more_results:        'View more results',
    choose_category:          'Choose a category',
    all_letters: 'All letter coloring pages',
  },
  fr: {
    all_pages:          'Toutes les pages à colorier',
    search_placeholder: 'Rechercher des pages à colorier...',
    print_btn:          'Imprimer',
    download_btn:       'JPG',
    download_pdf_btn:   'PDF',
    pdf_generating:     'Création PDF...',
    pdf_error:          'PDF échoué. Utilisez Imprimer → Enregistrer en PDF.',
    close:              'Fermer',
    difficulty_easy:    'Facile',
    difficulty_medium:  'Moyen',
    difficulty_hard:    'Difficile',
    no_results_title:   'Aucune page à colorier trouvée',
    no_results_text:    'Essayez un autre terme de recherche ou sélectionnez une autre catégorie.',
    result_count:       '{n} pages à colorier gratuites',
    result_count_one:   '1 page à colorier gratuite',
    free_label:         '100% Gratuit',
    ad_label:           'Publicité',
    license_note:       'Gratuit pour usage personnel',
    section_heading:    'Pages à Colorier Imprimables',
    free_coloring_page: 'Page à colorier gratuite',
    keywords_label:     'Mots-clés',
    license_text:       'CC0 Gratuit',
    popup_alert:        'Veuillez autoriser les fenêtres contextuelles pour imprimer.',
    no_img_alert:       'Aucune image disponible.',
    print_tagline:      '🎨 Pages à colorier gratuites pour enfants — kidslovecolor.com',
    card_aria:          'Page à colorier gratuite : {title}, catégorie {cat}, difficulté {diff}',
    all_free_label:     'Toutes les pages à colorier gratuites',
    free_cat_label:     'Pages à colorier {label} gratuites',
    all_countries_label:      'Tous les pays',
    filter_by_country_label:  'Filtrer par pays :',
    newly_added_heading:      'Nouveautés',
    load_more_new:            'Voir plus de nouveaux coloriages',
    load_more_results:        'Voir plus de résultats',
    choose_category:          'Choisir une catégorie',
    all_letters: 'Tous les coloriages de lettres',
  },
  es: {
    all_pages:          'Todas las páginas para colorear',
    search_placeholder: 'Buscar páginas para colorear...',
    print_btn:          'Imprimir',
    download_btn:       'JPG',
    download_pdf_btn:   'PDF',
    pdf_generating:     'Creando PDF...',
    pdf_error:          'PDF fallido. Use Imprimir → Guardar como PDF.',
    close:              'Cerrar',
    difficulty_easy:    'Fácil',
    difficulty_medium:  'Medio',
    difficulty_hard:    'Difícil',
    no_results_title:   'No se encontraron páginas para colorear',
    no_results_text:    'Prueba con un término de búsqueda diferente o selecciona otra categoría.',
    result_count:       '{n} páginas para colorear gratis',
    result_count_one:   '1 página para colorear gratis',
    free_label:         '100% Gratis',
    ad_label:           'Publicidad',
    license_note:       'Gratis para uso personal',
    section_heading:    'Páginas para Colorear Imprimibles',
    free_coloring_page: 'Página para colorear gratis',
    keywords_label:     'Palabras clave',
    license_text:       'CC0 Gratis',
    popup_alert:        'Por favor, permite las ventanas emergentes para imprimir.',
    no_img_alert:       'No hay imagen disponible.',
    print_tagline:      '🎨 Páginas para colorear gratis para niños — kidslovecolor.com',
    card_aria:          'Página para colorear gratis: {title}, categoría {cat}, dificultad {diff}',
    all_free_label:     'Todas las páginas para colorear gratis',
    free_cat_label:     'Páginas para colorear de {label} gratis',
    all_countries_label:      'Todos los países',
    filter_by_country_label:  'Filtrar por país:',
    newly_added_heading:      'Recién añadidos',
    load_more_new:            'Ver más dibujos nuevos',
    load_more_results:        'Ver más resultados',
    choose_category:          'Elegir una categoría',
    all_letters: 'Todas las letras para colorear',
  },
  zh: {
    all_pages:          '所有涂色页',
    search_placeholder: '搜索涂色页...',
    print_btn:          '打印',
    download_btn:       '下载 JPG',
    download_pdf_btn:   '下载 PDF',
    pdf_generating:     '生成中…',
    pdf_error:          '暂时无法生成 PDF。请下载 JPG 图片，打开后即可打印。',
    pdf_ready:          '已开始下载 PDF。打开文件后即可打印。',
    jpg_ready:          '已开始下载 JPG 图片。',
    print_opened:       '已打开打印窗口。',
    close:              '关闭',
    difficulty_easy:    '简单',
    difficulty_medium:  '中等',
    difficulty_hard:    '困难',
    no_results_title:   '未找到涂色页',
    no_results_text:    '请尝试其他搜索词或选择其他类别。',
    result_count:       '{n} 张免费涂色页',
    result_count_one:   '1 张免费涂色页',
    free_label:         '100% 免费',
    ad_label:           '广告',
    license_note:       '免费供个人使用',
    section_heading:    '可打印涂色页',
    free_coloring_page: '免费涂色页',
    keywords_label:     '关键词',
    license_text:       'CC0 免费',
    popup_alert:        '打印窗口被拦截了。请下载 PDF 或 JPG，再打开文件打印。',
    no_img_alert:       '没有可用的图片。',
    print_tagline:      '🎨 免费儿童涂色页 — kidslovecolor.com',
    card_aria:          '免费涂色页：{title}，类别 {cat}，难度 {diff}',
    all_free_label:     '所有免费涂色页',
    free_cat_label:     '免费{label}涂色页',
    all_countries_label:      '所有国家',
    filter_by_country_label:  '按国家筛选：',
    newly_added_heading:      '最新添加',
    load_more_new:            '查看更多新涂色页',
    load_more_results:        '查看更多结果',
    choose_category:          '选择类别',
    all_letters: '全部字母涂色页',
  },
};

// -------------------------------------------------------
// INIT
// -------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // Older cached homepages did not include the shared form script or a
  // method attribute. Block native GET before loading the new handler.
  const legacyForm = document.querySelector('[data-coloring-request]:not([method])');
  if (legacyForm) {
    legacyForm.addEventListener('submit', event => event.preventDefault());
    const script = document.createElement('script');
    script.src = '/js/contact-form.js?v=20261225-forms';
    document.head.appendChild(script);
  }
  initializeGridViewFromUrl();
  updateSpotlight = setupHomeSpotlight();
  renderCategories();
  renderCountryFilter();
  setupSearch();
  setupGalleryControls();
  renderGrid();
  setupModal();
  setupScrollTop();
  updateLangUI();
  setupMobileSearch();
  setupRandomEarthGlobe();
  hideEmptyAdBanners();
  if (activeCategory === 'all') injectColoringPageSchema();
  else updateSEO(activeCategory);

  // Restore URL from 404.html SPA redirect (for /kleurplaat/SLUG direct visits)
  const spaPendingPath = sessionStorage.getItem('spa_path');
  if (spaPendingPath) {
    sessionStorage.removeItem('spa_path');
    history.replaceState({}, '', spaPendingPath);
  }

  // Auto-open modal when visiting /kleurplaat/SLUG directly
  const slugMatch = window.location.pathname.match(/^\/kleurplaat\/([^/]+)$/);
  if (slugMatch) {
    const item = COLORINGS.find(c => c.slug === slugMatch[1]);
    if (item) openModal(item.id, 'direct_link');
  } else {
    // Fallback: handle ?kleurplaat=SLUG from older static page redirects
    const kpParam = new URLSearchParams(window.location.search).get('kleurplaat');
    if (kpParam) {
      const item = COLORINGS.find(c => c.slug === kpParam);
      if (item) {
        if (currentLang !== 'zh') history.replaceState({}, '', '/kleurplaat/' + kpParam);
        openModal(item.id, 'legacy_link');
      }
    }
  }
});

// -------------------------------------------------------
// HOMEPAGE SPOTLIGHT
// -------------------------------------------------------
// The same Amsterdam date drives the homepage and the New Year gallery.
// Use local calendar fields so a visitor's device time zone doesn't change the switch.
function yearTurn(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Amsterdam', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
  }).formatToParts(now);
  const { month, day, hour, minute, second } = Object.fromEntries(
    parts.map(({ type, value }) => [type, Number(value)])
  );
  const phase = month === 12 && day >= 27 ? 'eve'
    : month === 1 && day <= 7 ? 'january' : 'regular';
  const untilMidnight = (86400 - hour * 3600 - minute * 60 - second) * 1000 - now.getMilliseconds();
  return { phase, untilMidnight };
}

const yearTurnCopy = {
  nl: {
    eve: ['Nog even', 'aftellen…', 'Ssst… De klok staat op vijf voor twaalf. Eén vosje slaapt al. Wordt het wakker van het vuurwerk boven de gracht?', 'Oud & nieuw kleuren'],
    january: ['Gelukkig', 'nieuwjaar!', 'Welke kleur krijgt de eerste zon van het jaar? Geef het klavertjevier van het geluksvarkentje ook die kleur.', 'Nieuwjaarskleurplaten'],
  },
  en: {
    eve: ['Counting', 'down…', 'Shhh… The clock says five to twelve and one little fox is fast asleep. Will the fireworks over the canal wake it up?', 'Color New Year’s Eve'],
    january: ['Happy', 'New Year!', 'What color is the first sunrise of the year? Use that color for the lucky pig’s four-leaf clover, too.', 'New Year coloring pages'],
  },
  fr: {
    eve: ['Bientôt', 'minuit…', 'Chut… Encore cinq minutes et un renardeau dort déjà. Le feu d’artifice au-dessus du canal va-t-il le réveiller ?', 'Coloriages du réveillon'],
    january: ['Bonne', 'année !', 'Quelle couleur choisis-tu pour le premier soleil de l’année ? Colorie aussi le trèfle à quatre feuilles du petit cochon avec ce crayon.', 'Coloriages du Nouvel An'],
  },
  es: {
    eve: ['Cuenta', 'atrás…', 'Shhh… Ya casi es medianoche y un zorrito se ha dormido. ¿Lo despertarán los fuegos artificiales sobre el canal?', 'Dibujos de Nochevieja'],
    january: ['¡Feliz', 'Año Nuevo!', '¿De qué color será el primer amanecer del año? Usa ese mismo color para el trébol de cuatro hojas del cerdito de la suerte.', 'Dibujos de Año Nuevo'],
  },
  zh: {
    eve: ['跨年夜，', '一起倒数！', '嘘……快到午夜了，一只小狐狸已经睡着了。运河上空的烟花会把它吵醒吗？', '跨年涂色页'],
    january: ['新年第一天，', '元旦快乐！', '小企鹅把日历翻到了一月一日。给新年的第一轮太阳涂上颜色，再用同一支画笔涂一涂日历上的数字 1 吧！', '元旦涂色页'],
  },
};

let updateSpotlight;
let homePhase = yearTurn().phase;
const yearTurnPicks = {
  eve: [1142, 1139, 1140, 1138, 1136, 1132],
  january: currentLang === 'zh' ? [1114, 1118, 1130, 1125, 1135, 1133] : [1118, 1135, 1130, 1125, 1114, 1133],
  regular: [1148, 1147],
};

function setupHomeSpotlight() {
  const hero = document.getElementById('homeSpotlight');
  if (!hero) return;
  const heading = hero.querySelector('h1');
  const intro = hero.querySelector('p');
  const action = hero.querySelector('.tafel-button');
  const label = action.querySelector('span');
  const papers = document.getElementById('homePapers');
  const original = {
    heading: [...heading.childNodes], intro: intro.textContent,
    href: action.getAttribute('href'), label: label.textContent,
  };

  function show(isHomepage) {
    papers.hidden = !isHomepage;
    const phase = isHomepage ? homePhase : 'browse';
    if (hero.dataset.phase === phase) return;
    hero.dataset.phase = phase;
    const copy = yearTurnCopy[currentLang][phase];
    if (copy) {
      const accent = document.createElement('em');
      accent.textContent = copy[1];
      heading.replaceChildren(copy[0] + ' ', accent);
      intro.textContent = copy[2];
      label.textContent = copy[3];
      action.href = '?cat=nieuwjaar#main';
    } else {
      heading.replaceChildren(...original.heading);
      intro.textContent = original.intro;
      label.textContent = original.label;
      action.href = original.href;
    }

    if (!isHomepage) return;
    papers.querySelectorAll('a').forEach(link => link.remove());
    yearTurnPicks[phase].slice(0, 2).forEach((id, index) => {
      const item = COLORINGS.find(row => row.id === id && !row.hidden);
      if (!item) return;
      const link = document.createElement('a');
      link.className = 'tafel-sheet ' + (index ? 'right' : 'left');
      link.href = '/kleurplaat/' + item.slug;
      const image = document.createElement('img');
      image.alt = (item[currentLang] || item.nl).altText;
      image.width = 400;
      image.height = 565;
      image.fetchPriority = 'high';
      image.src = resolveThumbPath(item.img);
      image.addEventListener('error', () => { image.src = resolveImgPath(item.img); }, { once: true });
      link.append(image);
      papers.append(link);
    });
  }

  let timer;
  function refresh() {
    const { phase, untilMidnight } = yearTurn();
    homePhase = phase;
    show(isHomepagePreview());
    window.clearTimeout(timer);
    timer = window.setTimeout(refresh, untilMidnight + 50);
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  return show;
}

function getHomepageCategoryPreviews(items) {
  const usedImages = new Set();
  return Object.entries(CATEGORIES).flatMap(([key, category]) => {
    if (key === 'all' || key === 'nieuw' || key === 'actualiteiten') return [];
    const matches = items.filter(item => itemMatchesCategory(item, key));
    if (!matches.length) return [];
    // Keep Christmas in its own tile without repeating it across the homepage.
    const other = key === 'kerst' ? [] : matches.filter(item => !itemMatchesCategory(item, 'kerst'));
    const candidates = other.length ? other : matches;
    const unused = candidates.filter(item => !usedImages.has(item.img));
    const pool = unused.length ? unused : candidates;
    const item = pool[Math.floor(Math.random() * pool.length)];
    usedImages.add(item.img);
    return [{
      key,
      item,
      label: (category[currentLang] || category.nl).label,
      href: category.landingPaths?.[currentLang]
        || (currentLang === 'nl' ? '/' : '/' + currentLang + '/') + '?cat=' + encodeURIComponent(key) + '#main',
    }];
  });
}

function updateHomepageCategories(isHomepage, items) {
  updateSpotlight?.(isHomepage);
  const section = document.getElementById('categorieen');
  if (!section) return;
  section.hidden = !isHomepage;

  const grid = document.getElementById('homeCategoryGrid');
  if (!isHomepage || !grid || grid.childElementCount) return;
  for (const { item, label, href } of getHomepageCategoryPreviews(items)) {
    const link = document.createElement('a');
    link.className = 'home-category-card';
    link.href = href;

    const heading = document.createElement('span');
    heading.textContent = label;

    const image = document.createElement('img');
    const original = resolveImgPath(item.img);
    const thumbnail = resolveThumbPath(item.img);
    image.src = thumbnail;
    image.alt = '';
    image.width = 400;
    image.height = 566;
    image.loading = 'lazy';
    image.decoding = 'async';
    if (thumbnail !== original) {
      image.addEventListener('error', () => { image.src = original; }, { once: true });
    }

    link.append(heading, image);
    grid.append(link);
  }
}

function getGridPageSize() {
  return window.matchMedia('(max-width: 700px)').matches ? 6 : 8;
}

function initializeGridViewFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('cat');
  const query = params.get('q');
  const style = params.get('stijl');

  if (category && CATEGORIES[category] && category !== 'actualiteiten') {
    activeCategory = category;
  }
  if (activeCategory === 'letters' && letterStyles.includes(style)) letterStyle = style;
  if (query) searchQuery = query.trim();

  // A direct browse/category/search URL is an overview, not the compact home preview.
  gridHasExpanded = params.get('view') === 'all'
    || activeCategory !== 'all'
    || Boolean(searchQuery);
}

function isHomepagePreview() {
  return activeCategory === 'all'
    && !searchQuery
    && selectedCountry === 'all'
    && !gridHasExpanded;
}

function updateGridUrl() {
  const params = new URLSearchParams();
  if (activeCategory !== 'all') params.set('cat', activeCategory);
  if (activeCategory === 'letters' && letterStyle) params.set('stijl', letterStyle);
  if (searchQuery) params.set('q', searchQuery);
  if (activeCategory === 'all' && !searchQuery && gridHasExpanded) params.set('view', 'all');
  const query = params.toString();
  history.replaceState(
    { cat: activeCategory, q: searchQuery, view: gridHasExpanded ? 'all' : '' },
    '',
    window.location.pathname + (query ? '?' + query : '')
  );
}

function itemMatchesCategory(item, category) {
  if (!category || category === 'all') return true;
  if (category === 'nieuw') return false;
  return item.category === category
    || (Array.isArray(item.collections) && item.collections.includes(category));
}

function setupGalleryControls() {
  const grid = document.getElementById('coloringGrid');
  if (!grid || document.getElementById('galleryActions')) return;

  const actions = document.createElement('div');
  actions.className = 'gallery-actions';
  actions.id = 'galleryActions';
  actions.innerHTML = [
    '<button class="gallery-more-button" id="loadMoreColorings" type="button"></button>',
    '<button class="gallery-category-button" id="chooseCategory" type="button">' + t('choose_category') + ' <span aria-hidden="true">↑</span></button>'
  ].join('');
  grid.insertAdjacentElement('afterend', actions);

  document.getElementById('loadMoreColorings')?.addEventListener('click', () => {
    const firstNewIndex = getGridPageSize();
    gridHasExpanded = true;
    updateGridUrl();
    renderGrid();
    grid.querySelectorAll('.coloring-card')[firstNewIndex]?.focus({ preventScroll: true });
  });

  document.getElementById('chooseCategory')?.addEventListener('click', () => {
    const categoryNav = document.querySelector('.category-nav');
    categoryNav?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => categoryNav?.querySelector('.cat-btn')?.focus(), 450);
  });

  let mobileLayout = getGridPageSize() === 6;
  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      const nextMobileLayout = getGridPageSize() === 6;
      if (isHomepagePreview() && nextMobileLayout !== mobileLayout) {
        mobileLayout = nextMobileLayout;
        renderGrid();
      }
    }, 160);
  });
}

// -------------------------------------------------------
// DYNAMIC SEO — update meta tags when category/search changes
// -------------------------------------------------------
function updateSEO(cat) {
  const catData = CATEGORIES[cat] || CATEGORIES.all;
  const langData = catData[currentLang] || catData.nl;

  // Title
  const title = langData.pageTitle || CATEGORIES.all[currentLang]?.pageTitle || CATEGORIES.all.nl.pageTitle;
  document.title = title;
  const titleEl = document.getElementById('pageTitle');
  if (titleEl) titleEl.textContent = title;

  // Meta description
  const desc = langData.metaDesc || CATEGORIES.all[currentLang]?.metaDesc || CATEGORIES.all.nl.metaDesc;
  const metaDescEl = document.getElementById('metaDesc');
  if (metaDescEl) metaDescEl.setAttribute('content', desc);
  const allMetaDesc = document.querySelector('meta[name="description"]');
  if (allMetaDesc) allMetaDesc.setAttribute('content', desc);

  // OG tags
  setMeta('og:title',            title);
  setMeta('og:description',      desc);
  setMeta('twitter:title',       title);
  setMeta('twitter:description', desc);

  // Canonical URL
  const canonicalUrl = cat === 'all'
    ? BASE_URL
    : CATEGORIES[cat]?.landingPaths?.[currentLang]
      ? 'https://www.kidslovecolor.com' + CATEGORIES[cat].landingPaths[currentLang]
      : BASE_URL + '?cat=' + encodeURIComponent(cat);
  const canonicalEl = document.getElementById('canonical');
  if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);
  const canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink) canonicalLink.setAttribute('href', canonicalUrl);

  // H2 section heading
  const h2 = document.getElementById('sectionHeading');
  if (h2) h2.textContent = langData.h2 || t('section_heading');

  // Category intro text
  const intro = document.getElementById('categoryIntro');
  if (intro && langData.intro) intro.textContent = langData.intro;

  // Breadcrumb
  updateBreadcrumb(cat);

  // Re-inject schema for current filtered set
  injectColoringPageSchema(cat);
}

function setMeta(property, content) {
  let el = document.querySelector(`meta[property="${property}"]`)
        || document.querySelector(`meta[name="${property}"]`);
  if (el) el.setAttribute('content', content);
}

// -------------------------------------------------------
// BREADCRUMB
// -------------------------------------------------------
function updateBreadcrumb(cat) {
  const catItem = document.getElementById('breadcrumbCategory');
  const catName = document.getElementById('breadcrumbCategoryName');
  if (!catItem || !catName) return;

  if (cat && cat !== 'all') {
    const catData = CATEGORIES[cat];
    const label   = catData ? (catData[currentLang]?.label || catData.nl.label) : cat;
    catName.textContent = label;
    catItem.style.display = '';
  } else {
    catItem.style.display = 'none';
  }
}

// -------------------------------------------------------
// STRUCTURED DATA — ImageObject per coloring page
// -------------------------------------------------------
function injectColoringPageSchema(cat) {
  const existing = document.getElementById('coloringSchemaScript');
  if (existing) existing.remove();

  const items = cat === 'letters' ? getGridColorings() : COLORINGS.filter(item =>
    item.category !== 'actualiteiten'
    && !item.hidden
    && itemMatchesCategory(item, cat)
  );

  const langData = (item) => item[currentLang] || item.nl;
  const listName = {
    nl: 'Gratis Printbare Kleurplaten voor Kinderen',
    en: 'Free Printable Coloring Pages for Kids',
    fr: 'Pages à Colorier Gratuites pour Enfants',
    es: 'Páginas para Colorear Gratis para Niños',
    zh: '免费儿童涂色页',
  };
  const freeLabel = {
    nl: 'Gratis Kleurplaat',
    en: 'Free Coloring Page',
    fr: 'Page à Colorier Gratuite',
    es: 'Página para Colorear Gratis',
    zh: '免费涂色页',
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'name': listName[currentLang] || listName.nl,
    'numberOfItems': items.length,
    'itemListElement': items.map((item, i) => {
      const ld = langData(item);
      const imgUrl = `https://kidslovecolor.com/${item.img.replace(/^\.\.\//,'').replace(/^svg\//,'svg/')}`;
      return {
        '@type': 'ListItem',
        'position': i + 1,
        'item': {
          '@type': 'ImageObject',
          '@id': `${BASE_URL}?kleurplaat=${item.slug}`,
          'name': `${ld.title} – ${freeLabel[currentLang] || freeLabel.nl}`,
          'description': ld.description || '',
          'contentUrl': imgUrl,
          'encodingFormat': item.img.endsWith('.svg') ? 'image/svg+xml' : 'image/png',
          'license': 'https://creativecommons.org/publicdomain/zero/1.0/',
          'acquireLicensePage': 'https://kidslovecolor.com/disclaimer',
          'keywords': ld.keywords || '',
          'representativeOfPage': i === 0,
        }
      };
    })
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id   = 'coloringSchemaScript';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

// -------------------------------------------------------
// CATEGORY NAV
// -------------------------------------------------------
function renderCategories() {
  const nav = document.getElementById('categoryNav');
  if (!nav) return;

  const categoryEntries = Object.entries(CATEGORIES)
    .filter(([key]) => key !== 'actualiteiten');
  const detailWorldIndex = categoryEntries.findIndex(([key]) => key === 'stoere_detailwerelden');
  if (detailWorldIndex > -1) {
    const [detailWorldCategory] = categoryEntries.splice(detailWorldIndex, 1);
    categoryEntries.splice(2, 0, detailWorldCategory);
  }

  nav.innerHTML = categoryEntries
    .map(([key, cat]) => {
      const label = cat[currentLang]?.label || cat.nl.label;
      const titleAttr = key === 'all'
        ? t('all_free_label')
        : t('free_cat_label').replace('{label}', label.toLowerCase());
      if (cat.landingPaths?.[currentLang]) {
        return `<a class="cat-btn" href="${cat.landingPaths[currentLang]}" title="${titleAttr}">${label}</a>`;
      }
      return `<button
        class="cat-btn ${key === activeCategory ? 'active' : ''}"
        data-cat="${key}"
        aria-pressed="${key === activeCategory}"
        title="${titleAttr}"
      >
        ${label}
      </button>`;
    }).join('');

  nav.querySelectorAll('button.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      letterStyle = '';
      activeCategory = btn.dataset.cat;
      shuffledCategoryItems = null;
      selectedCountry = 'all';
      gridHasExpanded = true;
      nav.querySelectorAll('.cat-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.cat === activeCategory);
        b.setAttribute('aria-pressed', b.dataset.cat === activeCategory);
      });
      renderCountryFilter();
      updateSEO(activeCategory);
      updateGridUrl();
      renderGrid();
      const main = document.getElementById('main');
      main?.focus({ preventScroll: true });
      main?.scrollIntoView({ block: 'start' });
    });
  });
}

// -------------------------------------------------------
// COUNTRY FILTER (alleen zichtbaar bij categorie "In het Nieuws")
// -------------------------------------------------------
function renderCountryFilter() {
  const intro = document.getElementById('categoryIntro');
  if (!intro || typeof NEWS_REGIONS === 'undefined') return;

  let bar = document.getElementById('countryFilterBar');

  if (activeCategory !== 'actualiteiten') {
    if (bar) bar.style.display = 'none';
    return;
  }

  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'countryFilterBar';
    bar.className = 'country-filter-bar';
    intro.insertAdjacentElement('afterend', bar);
  }
  bar.style.display = '';

  const allLabel = t('all_countries_label');
  const options = [`<option value="all">${allLabel}</option>`]
    .concat(Object.entries(NEWS_REGIONS).map(([code, region]) => {
      const label = region[currentLang] || region.nl;
      const selected = selectedCountry === code ? 'selected' : '';
      return `<option value="${code}" ${selected}>${region.flag} ${label}</option>`;
    }))
    .join('');

  bar.innerHTML = `
    <label for="countryFilterSelect">${t('filter_by_country_label')}</label>
    <select id="countryFilterSelect">${options}</select>
  `;

  document.getElementById('countryFilterSelect').addEventListener('change', (e) => {
    selectedCountry = e.target.value;
    gridHasExpanded = true;
    renderGrid();
  });
}

// -------------------------------------------------------
// GRID RENDER
// -------------------------------------------------------
function getGridColorings() {
  const isNew = activeCategory === 'nieuw';
  const newestFirst = activeCategory === 'all' || isNew;
  const alphabet = activeCategory === 'letters';
  if (!newestFirst && !alphabet && shuffledCategoryItems) return shuffledCategoryItems;

  const items = COLORINGS.filter(item => item.category !== 'actualiteiten' && !item.hidden
    && (newestFirst || itemMatchesCategory(item, activeCategory)));
  if (newestFirst || activeCategory === 'op-verzoek') {
    items.sort((a, b) => b.id - a.id);
    return isNew ? items.slice(0, 24) : items;
  }

  if (alphabet) {
    return items.filter(item => !letterStyle || item.letterStyle === letterStyle).sort((a, b) => {
      const first = a.letter || 'ZZ';
      const second = b.letter || 'ZZ';
      return first.localeCompare(second, 'en')
        || letterStyles.indexOf(a.letterStyle) - letterStyles.indexOf(b.letterStyle)
        || b.id - a.id;
    });
  }

  // Keep this order until the visitor selects a category again.
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  if (activeCategory === 'nieuwjaar' && homePhase !== 'regular') {
    // Lead with the featured pages, then keep the usual mixed gallery.
    const picks = yearTurnPicks[homePhase];
    const rank = item => picks.includes(item.id) ? picks.indexOf(item.id) : picks.length;
    items.sort((a, b) => rank(a) - rank(b));
  }
  shuffledCategoryItems = items;
  return items;
}

function updateLetterStyles() {
  const controls = document.getElementById('letterStyles');
  if (!controls) return;
  controls.hidden = activeCategory !== 'letters' || !letterStyle;
  if (!controls.hidden) {
    controls.innerHTML = `<a class="cat-btn" href="?cat=letters#main">${t('all_letters')}</a>`;
  }
}

function renderGrid() {
  const grid    = document.getElementById('coloringGrid');
  const noRes   = document.getElementById('noResults');
  const counter = document.getElementById('resultCount');
  if (!grid) return;
  updateLetterStyles();

  const filtered = getGridColorings().filter(item => {
    const matchCountry = activeCategory !== 'actualiteiten' || selectedCountry === 'all'
                        || item.country === selectedCountry;
    const ld          = item[currentLang] || item.nl;
    const searchIn    = (ld.title + ' ' + ld.keywords + ' ' + item.category).toLowerCase();
    const matchSearch = !searchQuery || searchIn.includes(searchQuery.toLowerCase());
    return matchCountry && matchSearch;
  });

  const isDefaultHomepage = isHomepagePreview();
  const visibleItems = isDefaultHomepage ? filtered.slice(0, getGridPageSize()) : filtered;
  grid.classList.toggle('home-latest-grid', isDefaultHomepage);
  updateHomepageCategories(isDefaultHomepage, filtered);
  const breadcrumb = document.getElementById('breadcrumbNav');
  if (breadcrumb) breadcrumb.hidden = isDefaultHomepage;
  const chooseCategory = document.getElementById('chooseCategory');
  if (chooseCategory) chooseCategory.hidden = isDefaultHomepage;
  const intro = document.getElementById('categoryIntro');
  if (intro) intro.hidden = isDefaultHomepage;
  const heading = document.getElementById('sectionHeading');
  if (heading && isDefaultHomepage) heading.textContent = t('newly_added_heading');
  else if (heading && activeCategory === 'all') heading.textContent = t('section_heading');

  if (counter) {
    counter.hidden = isDefaultHomepage;
    counter.textContent = filtered.length === 1
      ? t('result_count_one')
      : t('result_count').replace('{n}', filtered.length);
  }

  if (filtered.length === 0) {
    grid.innerHTML = '';
    const actions = document.getElementById('galleryActions');
    if (actions) actions.hidden = true;
    if (noRes) {
      noRes.innerHTML = `
        <div class="no-results-icon" aria-hidden="true">🎨</div>
        <h3>${t('no_results_title')}</h3>
        <p>${t('no_results_text')}</p>`;
      noRes.classList.add('visible');
    }
    return;
  }

  if (noRes) noRes.classList.remove('visible');

  grid.innerHTML = visibleItems.map((item, index) => {
    const beginsGroup = activeCategory === 'letters' && !letterStyle
      && (index === 0 || item.letter !== visibleItems[index - 1].letter);
    const heading = beginsGroup ? `<h3 class="letter-group-heading">${item.letter || '1–10'}</h3>` : '';
    return heading + renderCard(item);
  }).join('');

  const actions = document.getElementById('galleryActions');
  const moreButton = document.getElementById('loadMoreColorings');
  if (actions) actions.hidden = false;
  if (moreButton) {
    moreButton.textContent = t('load_more_new');
    moreButton.hidden = !isDefaultHomepage || visibleItems.length >= filtered.length;
  }

  // Attach card events
  grid.querySelectorAll('.coloring-card').forEach(card => {
    const id = parseInt(card.dataset.id);

    card.addEventListener('click', (e) => {
      if (!e.target.closest('.overlay-btn')) openModal(id, 'grid');
    });
    card.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('.overlay-btn')) {
        e.preventDefault();
        openModal(id, 'grid');
      }
    });

    const printBtn = card.querySelector('[data-action="print"]');
    if (printBtn) printBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = COLORINGS.find(c => c.id === id);
      if (item) printColoring(item, 'grid');
    });

    const dlBtn = card.querySelector('[data-action="download"]');
    if (dlBtn) dlBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = COLORINGS.find(c => c.id === id);
      if (item) downloadColoring(item, 'grid');
    });
  });
}

// -------------------------------------------------------
// CARD TEMPLATE
// -------------------------------------------------------
function renderCard(item) {
  const ld        = item[currentLang] || item.nl;
  const catKey    = item.category;
  const cat       = CATEGORIES[catKey];
  const catLabel  = cat ? (cat[currentLang]?.label || cat.nl.label) : catKey;
  const diffLabel = t('difficulty_' + item.difficulty);
  const diffClass = 'difficulty-' + item.difficulty;

  const altText = ld.altText || `${t('free_coloring_page')} ${ld.title} – KidsLoveColor`;
  const imgSrc      = resolveImgPath(item.img) || `data:image/svg+xml,${encodeURIComponent(placeholderSVG(ld.title))}`;
  const thumbSrc    = resolveThumbPath(item.img) || imgSrc;

  const printLabel    = `${t('print_btn')} – ${ld.title}`;
  const downloadLabel = `${t('download_btn')} – ${ld.title}`;
  const cardAria      = t('card_aria')
    .replace('{title}', ld.title)
    .replace('{cat}',   catLabel)
    .replace('{diff}',  diffLabel);

  return `<article
    class="coloring-card"
    data-id="${item.id}"
    data-category="${catKey}"
    data-slug="${item.slug}"
    role="listitem"
    tabindex="0"
    aria-label="${cardAria}"
  >
    <div class="card-thumbnail">
      <img
        src="${thumbSrc}"
        onerror="this.onerror=null;this.src='${imgSrc}';"
        alt="${altText}"
        loading="lazy"
        decoding="async"
        width="300"
        height="424"
        title="${ld.title} – ${t('free_coloring_page')}"
      />
      <div class="card-overlay" aria-hidden="true">
        <button class="overlay-btn" data-action="print"    title="${printLabel}"    aria-label="${printLabel}">🖨️</button>
        <button class="overlay-btn" data-action="download" title="${downloadLabel}" aria-label="${downloadLabel}">⬇️</button>
      </div>
    </div>
    <div class="card-info">
      <h3 class="card-title">${ld.title}</h3>
      <div class="card-meta">
        <span class="card-category">
          <span aria-hidden="true">${cat?.icon || ''}</span>
          <span>${catLabel}</span>
        </span>
        <span class="card-difficulty ${diffClass}" aria-label="${diffLabel}">${diffLabel}</span>
      </div>
    </div>
  </article>`;
}

function placeholderSVG(title) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
    <rect width="300" height="300" fill="#f3f0ff"/>
    <rect x="60" y="60" width="180" height="180" rx="12" fill="none" stroke="#c4b5fd" stroke-width="3" stroke-dasharray="10,6"/>
    <text x="150" y="155" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#9ca3af">📷</text>
    <text x="150" y="175" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#c4b5fd">${title}</text>
  </svg>`;
}

// -------------------------------------------------------
// SEARCH
// -------------------------------------------------------
function setupSearch() {
  const input = document.getElementById('searchInput');
  if (!input) return;
  input.placeholder = t('search_placeholder');
  input.value = searchQuery;
  let debounceTimer;
  input.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchQuery = e.target.value.trim();
      gridHasExpanded = activeCategory !== 'all' || Boolean(searchQuery);
      updateGridUrl();
      renderGrid();
    }, 220);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      input.value = '';
      searchQuery = '';
      gridHasExpanded = activeCategory !== 'all';
      updateGridUrl();
      renderGrid();
    }
  });
}

// -------------------------------------------------------
// MODAL
// -------------------------------------------------------
function setupModal() {
  const overlay = document.getElementById('modalOverlay');
  if (!overlay) return;

  if (currentLang === 'zh') {
    window.addEventListener('popstate', () => {
      const slug = new URLSearchParams(location.search).get('kleurplaat');
      const item = slug && COLORINGS.find(c => c.slug === slug);
      if (item) openModal(item.id, 'direct_link');
      else if (currentColoring) closeModal();
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.getElementById('modalClose')?.addEventListener('click', closeModal);
  document.getElementById('modalPrint')?.addEventListener('click', () => {
    if (currentColoring) printColoring(currentColoring, 'modal');
  });
  document.getElementById('modalDownload')?.addEventListener('click', () => {
    if (currentColoring) downloadColoring(currentColoring, 'modal');
  });
  document.getElementById('modalDownloadPdf')?.addEventListener('click', () => {
    if (currentColoring) downloadPdf(currentColoring, 'modal');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal();
  });
}

function setModalStatus(key = '') {
  const status = document.getElementById('modalActionStatus');
  if (status) status.textContent = key ? t(key) : '';
}

function openModal(id, source = 'unknown') {
  const item = COLORINGS.find(c => c.id === id);
  if (!item) return;
  currentColoring = item;

  const ld      = item[currentLang] || item.nl;
  const cat     = CATEGORIES[item.category];
  const catLabel= cat ? (cat[currentLang]?.label || cat.nl.label) : item.category;
  const imgSrc  = resolveImgPath(item.img) || `data:image/svg+xml,${encodeURIComponent(placeholderSVG(ld.title))}`;
  const altText = ld.altText || `${t('free_coloring_page')} ${ld.title}`;

  const modalTitle = document.getElementById('modalTitle');
  const modalImg   = document.getElementById('modalImg');
  const modalMeta  = document.getElementById('modalMeta');

  if (modalTitle) modalTitle.textContent = ld.title;
  if (modalImg) {
    modalImg.src   = imgSrc;
    modalImg.alt   = altText;
    modalImg.title = ld.title + ' – ' + t('free_coloring_page');
  }
  if (modalMeta) {
    const keywords = (ld.keywords || '').split(' ').filter(Boolean).slice(0, 8);
    modalMeta.innerHTML = `
      <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.6rem;">
        <span aria-hidden="true">${cat?.icon || ''}</span>
        ${catLabel} &nbsp;·&nbsp;
        <span aria-label="${t('difficulty_' + item.difficulty)}">${t('difficulty_' + item.difficulty)}</span>
        &nbsp;·&nbsp;
        <span title="${t('license_note')}">${t('license_text')}</span>
      </div>
      ${ld.newsExplainer ? `<p class="news-explainer">📰 ${ld.newsExplainer}</p>`
        : ld.description ? `<p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:0.6rem;">${ld.description}</p>` : ''}
      <div class="modal-tags" aria-label="${t('keywords_label')}">
        ${keywords.map(kw => `<span class="tag">${kw}</span>`).join('')}
      </div>`;
  }

  const overlay = document.getElementById('modalOverlay');
  overlay?.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => { if (currentColoring === item) modalTitle?.focus(); }, 100);

  if (currentLang === 'zh') {
    overlay.querySelector('.modal').scrollTop = 0;
    setModalStatus();
    const url = new URL(location.href);
    if (url.searchParams.get('kleurplaat') !== item.slug) {
      url.searchParams.set('kleurplaat', item.slug);
      history.pushState({ modal: item.slug }, '', url);
    }
  } else {
    history.pushState({ modal: item.slug }, '', '/kleurplaat/' + item.slug);
  }

  trackColoringEvent('coloring_open', item, source);
  injectSingleImageSchema(item);
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay?.classList.remove('open');
  document.body.style.overflow = '';
  if (currentLang === 'zh' && currentColoring) {
    document.querySelector(`.coloring-card[data-id="${currentColoring.id}"]`)?.focus({ preventScroll: true });
  }
  currentColoring = null;
  if (currentLang === 'zh') {
    const url = new URL(location.href);
    if (!url.searchParams.has('kleurplaat')) return;
    if (history.state?.modal) return history.back();
    url.searchParams.delete('kleurplaat');
    history.replaceState({}, '', url);
    return;
  }
  if (window.location.pathname.startsWith('/kleurplaat/')) {
    history.pushState({}, '', '/');
  } else {
    history.back();
  }
}

// -------------------------------------------------------
// SINGLE IMAGE SCHEMA (open modal)
// -------------------------------------------------------
function injectSingleImageSchema(item) {
  const existing = document.getElementById('singleImageSchema');
  if (existing) existing.remove();

  const ld     = item[currentLang] || item.nl;
  const imgUrl = `https://kidslovecolor.com/${item.img.replace(/^\.\.\//,'').replace(/^svg\//,'svg/')}`;
  const freeLabel = {
    nl: 'Gratis Kleurplaat', en: 'Free Coloring Page',
    fr: 'Page à Colorier Gratuite', es: 'Página para Colorear Gratis', zh: '免费涂色页',
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type':    'ImageObject',
    '@id':      `https://kidslovecolor.com/kleurplaat/${item.slug}`,
    'name':     `${ld.title} – ${freeLabel[currentLang] || freeLabel.nl}`,
    'description': ld.description || '',
    'contentUrl':  imgUrl,
    'encodingFormat': item.img.endsWith('.svg') ? 'image/svg+xml' : 'image/png',
    'license':    'https://creativecommons.org/publicdomain/zero/1.0/',
    'keywords':   ld.keywords || '',
    'isPartOf': { '@id': BASE_URL + '#webpage' }
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id   = 'singleImageSchema';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

// -------------------------------------------------------
// PRINT
// -------------------------------------------------------
function printColoring(item, source = 'unknown') {
  const ld      = item[currentLang] || item.nl;
  const imgSrc  = resolveImgPath(item.img) || '';
  const printWin = window.open('', '_blank', 'width=800,height=900');
  if (!printWin) {
    if (currentLang === 'zh') {
      if (currentColoring !== item) openModal(item.id, source);
      setModalStatus('popup_alert');
    } else alert(t('popup_alert'));
    return;
  }

  const absImgSrc = imgSrc.startsWith('http')
    ? imgSrc
    : window.location.origin + '/' + imgSrc.replace(/^\.\.\//,'');

  printWin.document.write(`<!DOCTYPE html>
<html lang="${currentLang}">
<head>
  <meta charset="UTF-8"/>
  <title>${ld.title} – KidsLoveColor.com</title>
  <style id="pageSize">
    @page { size: A4 portrait; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 210mm; height: 297mm; overflow: hidden; background: white; }
    img { width: 210mm; height: 297mm; object-fit: contain; display: block; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <img src="${absImgSrc}" alt="${ld.altText || ld.title}"/>
  <script>
    var img = document.querySelector('img');
    function doPrint() {
      if (img.naturalWidth > img.naturalHeight) {
        document.getElementById('pageSize').textContent =
          '@page { size: A4 landscape; margin: 0; } * { margin:0; padding:0; box-sizing:border-box; } ' +
          'html, body { width: 297mm; height: 210mm; overflow: hidden; background: white; } ' +
          'img { width: 297mm; height: 210mm; object-fit: contain; display: block; } ' +
          '@media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }';
      }
      window.print();
      window.onafterprint = function() { window.close(); };
    }
    if (img.complete) { doPrint(); } else { img.onload = doPrint; }
  <\/script>
</body>
</html>`);
  printWin.document.close();
  if (currentLang === 'zh' && currentColoring === item) setModalStatus('print_opened');
  trackColoringEvent('coloring_print', item, source);
}

// -------------------------------------------------------
// DOWNLOAD
// -------------------------------------------------------
function downloadColoring(item, source = 'unknown') {
  if (!item.img) { alert(t('no_img_alert')); return; }
  const ld   = item[currentLang] || item.nl;
  const link = document.createElement('a');
  link.href     = resolveImgPath(item.img);
  link.download = (item.downloadName || item.slug) + (item.img.endsWith('.svg') ? '.svg' : '.jpg');
  link.setAttribute('aria-label', `${ld.altText || ld.title} – download`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (currentLang === 'zh' && currentColoring === item) {
    setModalStatus('jpg_ready');
  }
  trackColoringEvent('coloring_download', item, source, {
    download_format: item.img.endsWith('.svg') ? 'svg' : 'jpg',
  });
}

// -------------------------------------------------------
// PDF DOWNLOAD
// -------------------------------------------------------
function loadJsPdf() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    s.onload  = () => resolve(window.jspdf);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function downloadPdf(item, source = 'unknown') {
  const btn = document.getElementById('modalDownloadPdf');
  if (btn) { btn.disabled = true; btn.textContent = t('pdf_generating'); }

  try {
    if (currentLang === 'zh') {
      setModalStatus('pdf_generating');
      const { saveColoringPdf } = await import('./a4-pdf.js');
      await saveColoringPdf(resolveImgPath(item.img), (item.downloadName || item.slug) + '.pdf');
      if (currentColoring === item) setModalStatus('pdf_ready');
      trackColoringEvent('coloring_download', item, source, { download_format: 'pdf' });
      return;
    }
    const jspdf = await loadJsPdf();
    const { jsPDF } = jspdf;

    const imgSrc = resolveImgPath(item.img) || '';
    const absImgSrc = imgSrc.startsWith('http')
      ? imgSrc
      : window.location.origin + '/' + imgSrc.replace(/^\.\.\//,'');

    const response = await fetch(absImgSrc);
    if (!response.ok) throw new Error('fetch ' + response.status);
    const blob = await response.blob();
    const dataUrl = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload  = () => res(reader.result);
      reader.onerror = rej;
      reader.readAsDataURL(blob);
    });

    const { width, height } = await new Promise((res, rej) => {
      const probe = new Image();
      probe.onload  = () => res({ width: probe.naturalWidth, height: probe.naturalHeight });
      probe.onerror = rej;
      probe.src = dataUrl;
    });
    const landscape = width > height;

    const doc = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
    const pageW = landscape ? 297 : 210;
    const pageH = landscape ? 210 : 297;
    const scale = Math.min((pageW - 16) / width, (pageH - 16) / height);
    const imageWidth = width * scale;
    const imageHeight = height * scale;
    doc.addImage(dataUrl, 'JPEG', (pageW - imageWidth) / 2, (pageH - imageHeight) / 2, imageWidth, imageHeight);
    doc.save((item.downloadName || item.slug) + '.pdf');
    trackColoringEvent('coloring_download', item, source, {
      download_format: 'pdf',
    });
  } catch (e) {
    console.error('PDF download:', e);
    if (currentLang === 'zh') {
      if (currentColoring === item) setModalStatus('pdf_error');
    } else alert(t('pdf_error'));
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = t('download_pdf_btn'); }
  }
}

// -------------------------------------------------------
// SCROLL TO TOP
// -------------------------------------------------------
function setupScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// -------------------------------------------------------
// MOBILE SEARCH TOGGLE
// -------------------------------------------------------
function setupMobileSearch() {
  const btn       = document.getElementById('mobileSearchBtn');
  const searchDiv = document.querySelector('.header-search');
  const headerTop = document.querySelector('.header-top');
  if (!btn || !searchDiv) return;

  btn.addEventListener('click', () => {
    const isOpen = searchDiv.classList.toggle('mobile-open');
    headerTop?.classList.toggle('search-expanded', isOpen);
    btn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) document.getElementById('searchInput')?.focus();
  });

  // Close mobile search when Escape is pressed
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchDiv.classList.contains('mobile-open')) {
      searchDiv.classList.remove('mobile-open');
      headerTop?.classList.remove('search-expanded');
      btn.setAttribute('aria-expanded', 'false');
      btn.focus();
    }
  });
}

// -------------------------------------------------------
// RANDOM EARTH VIEW
// -------------------------------------------------------
function setupRandomEarthGlobe() {
  const globe = document.querySelector('[data-earth-globe]');
  if (!globe) return;

  const views = [
    'earth-north-america.webp',
    'earth-americas.webp',
    'earth-europe-africa.webp',
    'earth-africa.webp',
    'earth-asia.webp',
  ];
  const randomIndex = Math.floor(Math.random() * views.length);

  globe.addEventListener('load', () => globe.classList.add('is-ready'), { once: true });
  globe.src = `/img/vandaag-op-aarde/globes/${views[randomIndex]}`;
}

// -------------------------------------------------------
// HIDE EMPTY AD BANNERS
// -------------------------------------------------------
function hideEmptyAdBanners() {
  document.querySelectorAll('.ad-banner').forEach(banner => {
    if (!banner.querySelector('ins.adsbygoogle')) {
      const wrapper = banner.closest('[role="complementary"]') || banner.parentElement;
      if (wrapper) wrapper.style.display = 'none';
    }
  });
}

// -------------------------------------------------------
// LANGUAGE SWITCHER UI
// -------------------------------------------------------
function updateLangUI() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    const btnLang = btn.dataset.lang || btn.getAttribute('hreflang');
    btn.classList.toggle('active', btnLang === currentLang);
    btn.setAttribute('aria-current', btnLang === currentLang ? 'true' : 'false');
  });
}
