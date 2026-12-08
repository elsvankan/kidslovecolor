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
const letterStyles = ['', 'surprise', 'dino'];

// Base URL map for canonical / schema
const BASE_URL_MAP = {
  nl: 'https://kidslovecolor.com/',
  en: 'https://kidslovecolor.com/en/',
  fr: 'https://kidslovecolor.com/fr/',
  es: 'https://kidslovecolor.com/es/',
  zh: 'https://kidslovecolor.com/zh/',
};
const BASE_URL = BASE_URL_MAP[currentLang] || 'https://kidslovecolor.com/';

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
    letter_styles: ['Letterthema', 'Klassiek A–Z', 'Surprise Mini Poppen A–Z', 'Dino A–Z'],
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
    letter_styles: ['Letter theme', 'Classic A–Z', 'Surprise Mini Dolls A–Z', 'Dinosaurs A–Z'],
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
    letter_styles: ['Thème des lettres', 'Classique A–Z', 'Mini-poupées surprise A–Z', 'Dinosaures A–Z'],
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
    letter_styles: ['Tema de las letras', 'Clásicas A–Z', 'Minimuñecas sorpresa A–Z', 'Dinosaurios A–Z'],
  },
  zh: {
    all_pages:          '所有涂色页',
    search_placeholder: '搜索涂色页...',
    print_btn:          '打印',
    download_btn:       'JPG',
    download_pdf_btn:   'PDF',
    pdf_generating:     '生成PDF...',
    pdf_error:          'PDF失败。请使用打印 → 另存为PDF。',
    close:              '关闭',
    difficulty_easy:    '简单',
    difficulty_medium:  '中等',
    difficulty_hard:    '困难',
    no_results_title:   '未找到涂色页',
    no_results_text:    '请尝试其他搜索词或选择其他类别。',
    result_count:       '{n} 张免费涂色页',
    free_label:         '100% 免费',
    ad_label:           '广告',
    license_note:       '免费供个人使用',
    section_heading:    '可打印涂色页',
    free_coloring_page: '免费涂色页',
    keywords_label:     '关键词',
    license_text:       'CC0 免费',
    popup_alert:        '请允许弹出窗口以进行打印。',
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
    letter_styles: ['字母主题', '经典 A–Z', '惊喜迷你玩偶 A–Z', '恐龙 A–Z'],
  },
};

// -------------------------------------------------------
// INIT
// -------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initializeGridViewFromUrl();
  renderCategories();
  renderCountryFilter();
  setupSearch();
  setupGalleryControls();
  renderGrid();
  setupModal();
  setupScrollTop();
  setupColoringRequests();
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
        history.replaceState({}, '', '/kleurplaat/' + kpParam);
        openModal(item.id, 'legacy_link');
      }
    }
  }
});

// -------------------------------------------------------
// HOMEPAGE CATEGORY PREVIEWS
// -------------------------------------------------------
function getHomepageCategoryPreviews(newestItems) {
  return Object.entries(CATEGORIES).flatMap(([key, category]) => {
    if (key === 'all' || key === 'nieuw' || key === 'actualiteiten') return [];
    const item = newestItems.find(item => itemMatchesCategory(item, key));
    if (!item) return [];
    return [{
      key,
      item,
      label: (category[currentLang] || category.nl).label,
      href: category.landingPaths?.[currentLang]
        || (currentLang === 'nl' ? '/' : '/' + currentLang + '/') + '?cat=' + encodeURIComponent(key)
          + (key === 'letters' && item.letterStyle ? '&stijl=' + encodeURIComponent(item.letterStyle) : '') + '#main',
    }];
  });
}

function updateHomepageCategories(isHomepage, newestItems) {
  const christmas = document.getElementById('homeChristmas');
  if (christmas) christmas.hidden = !isHomepage;
  const section = document.getElementById('categorieen');
  if (!section) return;
  section.hidden = !isHomepage;
  const nav = document.querySelector('.category-nav');
  if (nav) nav.hidden = isHomepage;

  const grid = document.getElementById('homeCategoryGrid');
  if (!isHomepage || !grid || grid.childElementCount) return;
  const moreGrid = document.getElementById('moreCategoryGrid');
  const featured = new Set(['dinosaurussen', 'dieren', 'cozy', 'letters', 'surprise_minipoppen', 'beroepen']);
  for (const { key, item, label, href } of getHomepageCategoryPreviews(newestItems)) {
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
    const destination = moreGrid && !featured.has(key) ? moreGrid : grid;
    destination.append(link);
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
  if (h2) {
    const catIcon = (CATEGORIES[cat] || CATEGORIES.all).icon;
    h2.innerHTML = catIcon
      ? `<span aria-hidden="true">${catIcon}</span> ${langData.h2 || t('section_heading')}`
      : langData.h2 || t('section_heading');
  }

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
        return `<a class="cat-btn" href="${cat.landingPaths[currentLang]}" title="${titleAttr}">${cat.icon ? `<span class="cat-icon" aria-hidden="true">${cat.icon}</span>` : ''}${label}</a>`;
      }
      return `<button
        class="cat-btn ${key === activeCategory ? 'active' : ''}"
        data-cat="${key}"
        aria-pressed="${key === activeCategory}"
        title="${titleAttr}"
      >
        ${cat.icon ? `<span class="cat-icon" aria-hidden="true">${cat.icon}</span>` : ''}
        ${label}
      </button>`;
    }).join('');

  nav.querySelectorAll('button.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (activeCategory !== btn.dataset.cat) letterStyle = '';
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
  if (newestFirst) {
    items.sort((a, b) => b.id - a.id);
    return isNew ? items.slice(0, 24) : items;
  }

  if (alphabet) {
    return items.filter(item => (item.letterStyle || '') === letterStyle).sort((a, b) => {
      const first = a.letter || 'ZZ';
      const second = b.letter || 'ZZ';
      return first.localeCompare(second, 'en') || b.id - a.id;
    });
  }

  // Keep this order until the visitor selects a category again.
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  shuffledCategoryItems = items;
  return items;
}

function updateLetterStyles() {
  const controls = document.getElementById('letterStyles');
  if (!controls) return;
  controls.hidden = activeCategory !== 'letters';
  if (controls.hidden) return;

  const [label, ...options] = t('letter_styles');
  controls.setAttribute('aria-label', label);
  controls.innerHTML = letterStyles.map((style, index) => {
    const url = '?cat=letters' + (style ? '&amp;stijl=' + style : '') + '#main';
    const current = style === letterStyle ? ' aria-current="page"' : '';
    return `<a class="cat-btn" href="${url}"${current}>${options[index]}</a>`;
  }).join('');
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
    counter.textContent = t('result_count').replace('{n}', filtered.length);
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

  grid.innerHTML = visibleItems.map(item => renderCard(item)).join('');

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
  setTimeout(() => modalTitle?.focus(), 100);

  history.pushState({ modal: item.slug }, '', '/kleurplaat/' + item.slug);

  trackColoringEvent('coloring_open', item, source);
  injectSingleImageSchema(item);
}

function closeModal() {
  const overlay = document.getElementById('modalOverlay');
  overlay?.classList.remove('open');
  document.body.style.overflow = '';
  currentColoring = null;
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
  if (!printWin) { alert(t('popup_alert')); return; }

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
  const ld  = item[currentLang] || item.nl;
  const btn = document.getElementById('modalDownloadPdf');
  if (btn) { btn.disabled = true; btn.textContent = t('pdf_generating'); }

  try {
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
    alert(t('pdf_error'));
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
// COLORING PAGE REQUESTS
// -------------------------------------------------------
function setupColoringRequests() {
  const copy = {
    nl: { sending: 'Even versturen…', success: 'Dank je! Je aanvraag is veilig verstuurd.', error: 'Versturen lukt nu niet. Probeer het later opnieuw.', unavailable: 'Kleurplaten aanvragen is heel even gesloten. We openen het formulier snel weer.', emailRequired: 'Vul het e-mailadres van een ouder of leerkracht in als je op de hoogte wilt blijven.' },
    en: { sending: 'Sending…', success: 'Thank you! Your request was sent securely.', error: 'We cannot send your request right now. Please try again later.', unavailable: 'Coloring page requests are briefly closed. We will reopen the form soon.', emailRequired: 'Enter a parent or teacher email address if you would like an update.' },
    fr: { sending: 'Envoi…', success: 'Merci ! Votre demande a été envoyée en toute sécurité.', error: 'Impossible d’envoyer votre demande pour le moment. Réessayez plus tard.', unavailable: 'Les demandes de coloriages sont momentanément fermées. Le formulaire rouvrira bientôt.', emailRequired: 'Indiquez l’adresse e-mail d’un parent ou enseignant pour recevoir des nouvelles.' },
    es: { sending: 'Enviando…', success: '¡Gracias! Tu solicitud se ha enviado de forma segura.', error: 'No podemos enviar tu solicitud ahora. Inténtalo de nuevo más tarde.', unavailable: 'Las solicitudes están cerradas durante un momento. Volveremos a abrir el formulario pronto.', emailRequired: 'Introduce el correo de una persona adulta o docente si quieres recibir novedades.' },
    zh: { sending: '正在发送…', success: '谢谢！您的申请已安全发送。', error: '暂时无法发送申请，请稍后再试。', unavailable: '涂色页申请暂时关闭，我们会很快重新开放。', emailRequired: '如需接收进度通知，请填写家长或老师的电子邮箱。' },
  };

  document.querySelectorAll('[data-coloring-request]').forEach((form) => {
    const lang = form.dataset.lang || currentLang || 'nl';
    const labels = copy[lang] || copy.nl;
    const availabilityStatus = form.querySelector('[data-request-status]');
    const availabilityButton = form.querySelector('[type="submit"]');

    fetch('/api/send-message', { headers: { Accept: 'application/json' } })
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((data) => {
        if (!data.available) {
          if (availabilityButton) availabilityButton.disabled = true;
          if (availabilityStatus) availabilityStatus.textContent = labels.unavailable;
        }
      })
      .catch(() => {});

    form.addEventListener('input', (event) => {
      if (event.target === form.elements.email) form.elements.email.setCustomValidity('');
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const idea = form.elements.idea.value.trim();
      const email = form.elements.email.value.trim();
      const notify = form.elements.notify.checked;
      const status = form.querySelector('[data-request-status]');
      const button = form.querySelector('[type="submit"]');
      const originalButtonHtml = button?.innerHTML;

      if (notify && !email) {
        form.elements.email.setCustomValidity(labels.emailRequired);
        form.elements.email.reportValidity();
        return;
      }
      form.elements.email.setCustomValidity('');

      if (button) {
        button.disabled = true;
        button.textContent = labels.sending;
      }
      if (status) status.textContent = labels.sending;

      try {
        const response = await fetch('/api/send-message', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'coloring-request',
            idea,
            age: form.elements.age.value,
            difficulty: form.elements.difficulty.value,
            details: form.elements.details.value.trim(),
            email: notify ? email : '',
            notify,
            website: form.elements.website?.value || '',
            source: window.location.origin + window.location.pathname + '#kleurplaat-aanvragen',
          }),
        });
        if (!response.ok) throw new Error('send failed');

        form.reset();
        if (status) status.textContent = labels.success;
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'coloring_request_sent', { request_language: lang });
        }
      } catch {
        if (status) status.textContent = labels.error;
      } finally {
        if (button) {
          button.disabled = false;
          button.innerHTML = originalButtonHtml;
        }
      }
    });
  });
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
