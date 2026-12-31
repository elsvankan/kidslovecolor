'use strict';

const THEMES = {
  dinosaurussen: {
    paths: { nl: '/dinosaurussen', en: '/en/dinosaurs', fr: '/fr/dinosaures', es: '/es/dinosaurios', zh: '/zh/dinosaurs' },
    letterCollectionLabels: { nl: 'Dinoletters A–Z', en: 'Dinosaur letters A–Z', fr: 'Lettres dinosaures A–Z', es: 'Letras de dinosaurios A–Z', zh: '恐龙字母 A–Z' },
    downloadPack: {
      url: '/downloads/dinosaurussen-5-kleurplaten-a4-v1.pdf',
      slugs: ['stegosaurus-stenops-tussen-varens', 'ankylosaurus-magniventris-op-ontdekking', 'diplodocus-carnegii-bij-de-rivier', 'parasaurolophus-walkeri-varenvallei', 'iguanodon-bernissartensis-bosrand'],
      copy: {
        nl: { heading: 'Vijf dino’s, één printpakket', description: 'Vijf verschillende dinosaurussen in één PDF. Print het hele pakket of kies je favoriete pagina’s. Gratis en zonder account.', button: 'Download het gratis dinopakket', format: 'PDF · 5 A4-pagina’s' },
        en: {
          heading: 'Which dinosaur is on which page?',
          description: '1.\u00a0Stegosaurus · 2.\u00a0Ankylosaurus · 3.\u00a0Diplodocus · 4.\u00a0Parasaurolophus · 5.\u00a0Iguanodon. In the print dialog, choose a page number or print all five.',
          quickLink: 'Download 5-page PDF', button: 'Download the free dinosaur pack', format: 'PDF · 5 A4 pages'
        },
        fr: { heading: 'Cinq dinosaures dans un seul fichier', description: 'Cinq dinosaures différents dans un PDF. Imprimez tout le pack ou choisissez vos pages préférées. Gratuit, sans compte.', button: 'Télécharger le pack de dinosaures gratuit', format: 'PDF · 5 pages A4' },
        es: { heading: 'Cinco dinosaurios en un solo archivo', description: 'Cinco dinosaurios diferentes en un PDF. Imprime el conjunto completo o elige tus páginas favoritas. Gratis y sin cuenta.', button: 'Descargar el pack de dinosaurios gratis', format: 'PDF · 5 páginas A4' },
        zh: { heading: '五种恐龙，一套可打印涂色页', description: '五种不同恐龙，合在一个 PDF 中。可打印整套，也可选择喜欢的页面。免费，无需注册。', button: '免费下载恐龙涂色套装', format: 'PDF · 5 页 A4' }
      }
    },
    copy: {
      nl: {
        label: 'Dinosaurussen', title: 'Gratis dinosaurus kleurplaten – Print & Download', heading: 'Dinosaurussen om te kleuren',
        description: 'Gratis dinosaurus kleurplaten met echte soortnamen: Stegosaurus, Ankylosaurus en Diplodocus. Kies een plaat, download een A4-PDF of print direct.',
        eyebrow: 'Een kleine reis naar de prehistorie', hero: 'Van rugplaten tot lange staarten.',
        intro: 'Ontdek dino’s met rugplaten, hoorns of een lange nek. Bij platen met echte soorten vind je de wetenschappelijke namen en korte weetjes.',
        choose: 'Kies jouw dinosaurus', all: 'Alle kleurplaten', gallery: 'Kies een dinosaurus kleurplaat',
        open: 'Bekijk, print of download PDF', download: 'Download JPG', fact: 'Ontdek deze soort', source: 'Bron',
        promise: ['Gratis te downloaden', 'Geen reclame of registratie', 'Witte vlakken om zelf te kleuren'],
        questions: 'Veelgestelde vragen', faq: [
          ['Zijn deze dinosaurus kleurplaten gratis?', 'Ja. Je kunt ze zonder account downloaden en printen voor persoonlijk gebruik thuis of in de klas.'],
          ['Waar staan de soortnamen?', 'Bij de plaat vind je de wetenschappelijke namen. Op een deel van de platen kun je de namen ook inkleuren.']
        ],
        related: 'Nog meer om te ontdekken', animals: 'Dieren', nature: 'Natuur', space: 'Ruimte', story: 'Vandaag op Aarde', languages: 'Kies je taal', footer: 'Gemaakt door een moeder en dochter. Gratis kleuren, thuis en op school.'
      },
      en: {
        label: 'Dinosaurs', title: 'Free Dinosaur Coloring Pages – 5-Page PDF & A–Z', heading: 'Dinosaur coloring pages',
        description: 'Print a Stegosaurus, download five dinosaur coloring pages in one free PDF or pick a dinosaur letter from A to Z. No sign-up needed.',
        eyebrow: 'Free printables', hero: 'Which dinosaur has a club at the end of its tail?',
        intro: 'Compare the tails on the first two pages of the PDF. You can color in the names, too. Looking for the first letter of your name? Try the dinosaur alphabet.',
        choose: 'Pick a dinosaur', all: 'All coloring pages', gallery: 'Choose a dinosaur coloring page',
        open: 'View, print or download PDF', download: 'Download JPG', fact: 'Meet this species', source: 'Source',
        promise: ['Free downloads', 'No ads or registration', 'White spaces for your colors'],
        questions: 'Frequently asked questions', faq: [
          ['Are these dinosaur coloring pages free?', 'Yes. Download and print without an account for personal use at home or in the classroom.'],
          ['Where can I find the species names?', 'Look next to the coloring page for the scientific names. Some pages also have names you can color in.']
        ],
        related: 'More to explore', animals: 'Animals', nature: 'Nature', space: 'Space', story: 'Today on Earth', languages: 'Choose your language', footer: 'Made by a mom and daughter. Free coloring at home and at school.'
      },
      fr: {
        label: 'Dinosaures', title: 'Coloriages de Dinosaures Gratuits – Imprimer et Télécharger', heading: 'Des dinosaures à colorier',
        description: 'Coloriages de dinosaures gratuits avec de vrais noms : Stegosaurus, Ankylosaurus et Diplodocus. Téléchargez un PDF A4 ou imprimez directement.',
        eyebrow: 'Un petit voyage dans la préhistoire', hero: 'Des plaques dorsales aux longues queues.',
        intro: 'Découvre des dinosaures à plaques dorsales, à cornes ou à long cou. Pour les espèces réelles, retrouve le nom scientifique et un détail à observer.',
        choose: 'Choisis ton dinosaure', all: 'Tous les coloriages', gallery: 'Choisis un coloriage de dinosaure',
        open: 'Voir, imprimer ou télécharger le PDF', download: 'Télécharger le JPG', fact: 'Découvrir cette espèce', source: 'Source',
        promise: ['Téléchargements gratuits', 'Sans publicité ni inscription', 'Des espaces blancs à colorier'],
        questions: 'Questions fréquentes', faq: [
          ['Ces coloriages de dinosaures sont-ils gratuits ?', 'Oui. Téléchargez et imprimez sans compte pour un usage personnel à la maison ou en classe.'],
          ['Où trouver les noms des espèces ?', 'Les noms scientifiques sont indiqués à côté du coloriage. Sur certaines planches, tu peux aussi colorier les noms.']
        ],
        related: 'Encore plus à découvrir', animals: 'Animaux', nature: 'Nature', space: 'Espace', story: 'Aujourd’hui sur Terre', languages: 'Choisir la langue', footer: 'Créé par une maman et sa fille. Coloriages gratuits à la maison et à l’école.'
      },
      es: {
        label: 'Dinosaurios', title: 'Dibujos de Dinosaurios para Colorear Gratis – Imprimir y Descargar', heading: 'Dinosaurios para colorear',
        description: 'Dibujos de dinosaurios gratis con nombres reales: Stegosaurus, Ankylosaurus y Diplodocus. Descarga un PDF A4 o imprime tu favorito.',
        eyebrow: 'Un pequeño viaje a la prehistoria', hero: 'De placas dorsales a largas colas.',
        intro: 'Descubre dinosaurios con placas en el lomo, cuernos o cuellos largos. Los dibujos de especies reales incluyen sus nombres científicos y un dato breve.',
        choose: 'Elige tu dinosaurio', all: 'Todos los dibujos', gallery: 'Elige un dinosaurio para colorear',
        open: 'Ver, imprimir o descargar PDF', download: 'Descargar JPG', fact: 'Descubre esta especie', source: 'Fuente',
        promise: ['Descargas gratis', 'Sin anuncios ni registro', 'Espacios blancos para colorear'],
        questions: 'Preguntas frecuentes', faq: [
          ['¿Son gratis estos dibujos de dinosaurios?', 'Sí. Puedes descargarlos e imprimirlos sin cuenta para uso personal en casa o en clase.'],
          ['¿Dónde aparecen los nombres de las especies?', 'Los nombres científicos aparecen junto a cada dibujo de una especie real. En algunos dibujos también puedes colorear los nombres.']
        ],
        related: 'Más para descubrir', animals: 'Animales', nature: 'Naturaleza', space: 'Espacio', story: 'Hoy en la Tierra', languages: 'Elige tu idioma', footer: 'Creado por una madre y su hija. Colorear gratis en casa y en clase.'
      },
      zh: {
        label: '恐龙', title: '免费恐龙涂色页 – 打印与下载', heading: '一起来给恐龙涂色',
        description: '带有真实学名的免费恐龙涂色页：剑龙、甲龙和梁龙。选择喜欢的恐龙，下载 A4 PDF 或直接打印。',
        eyebrow: '一次小小的史前之旅', hero: '从背上的骨板到长长的尾巴。',
        intro: '认识背上有骨板、头上有角或脖子很长的恐龙。描绘真实物种的涂色页附有学名和简短的趣味知识。',
        choose: '选择你的恐龙', all: '所有涂色页', gallery: '选择一张恐龙涂色页',
        open: '查看、打印或下载 PDF', download: '下载 JPG', fact: '认识这个物种', source: '资料来源',
        promise: ['免费下载', '无广告，无需注册', '留白区域供你涂色'],
        questions: '常见问题', faq: [
          ['这些恐龙涂色页免费吗？', '是的。无需账户即可下载和打印，供家庭或课堂中的个人使用。'],
          ['在哪里可以看到物种的学名？', '真实物种的学名列在涂色页旁。部分图画上的学名也可以涂色。']
        ],
        related: '继续探索', animals: '动物', nature: '自然', space: '太空', story: '今天的地球', languages: '选择语言', footer: '由一位妈妈和女儿一起制作。在家和学校都可以免费涂色。'
      }
    }
  }
};

THEMES.prinsessen = {
  category: 'prinsessen',
  paths: { nl: '/prinsessen' },
  galleryPaths: { nl: '/#categorieen' },
  heroSlug: 'princess-with-a-magic-wand-and-stars',
  copy: {
    nl: {
      label: 'Prinsessen',
      title: 'Prinsessen kleurplaten – Gratis printen en PDF downloaden',
      heading: 'Prinsessen kleurplaten om zelf te kleuren',
      description: 'Gratis kleurplaten van prinsessen, kastelen en zeemeerminnen. Kies een eenvoudige of gedetailleerde plaat en download de A4-pdf.',
      eyebrow: 'EEN KROON, EEN TOVERSTOK EN JOUW FANTASIE',
      hero: 'Van grote kleurvlakken tot kleine sterren.',
      intro: 'Kleur een prinses met een toverstok, een kasteel, een zeemeermin of een maantuin. Kies uit de hele collectie en download je favoriete kleurplaat gratis als A4-pdf.',
      choose: 'Kies jouw prinses',
      all: 'Bekijk andere categorieën',
      gallery: 'Kies een prinsessen kleurplaat',
      open: 'Bekijk, print of download PDF',
      download: 'Download JPG',
      source: 'Meer informatie',
      promise: ['Gratis te downloaden', 'Geen reclame of registratie', 'Witte vlakken om zelf te kleuren'],
      guide: 'Zo kies je een passende kleurplaat',
      steps: [
        'Grote vlakken en dikke lijnen? Kies de prinses met toverstok of de kleine chibi-prinses.',
        'Zin in meer details? De lezende maanprinses en de prinses met gieter hebben bloemen, sterren en versieringen.'
      ],
      learn: 'Maak er jouw eigen sprookje van',
      learnText: 'Waar leest de maanprinses over? Welke bloemen groeien in haar tuin? En wat gebeurt er als het toverstokje een nieuwe kleur krijgt? Verzin samen een verhaal terwijl je kleurt. Je hoeft geen voorbeeld na te maken: een blauwe jurk, groene sterren of een regenboogkroon mogen allemaal.',
      questions: 'Veelgestelde vragen',
      faq: [
        ['Kan ik deze prinsessen kleurplaten gratis printen?', 'Ja. Open een plaat en gebruik de printknop of download de PDF. Je hoeft geen account aan te maken. De platen zijn bedoeld voor persoonlijk gebruik thuis en in de klas.'],
        ['Welke prinsessen kleurplaat is makkelijk?', 'De prinses met toverstok en de chibi-prinses hebben duidelijke lijnen en grote vlakken. De maantuin en de lezende prinses hebben meer details. Kies wat je kind leuk vindt; leeftijd alleen bepaalt niet welke plaat past.'],
        ['Welke sprookjesscènes kan ik kleuren?', 'Kijk in de collectie voor prinsessen, kastelen, zeemeerminnen en andere sprookjesscènes.']
      ],
      related: 'Nog meer om te ontdekken',
      animals: 'Dieren', nature: 'Natuur', space: 'Ruimte', story: 'Vandaag op Aarde',
      languages: 'Taal van deze selectie',
      footer: 'Gemaakt door een moeder en dochter. Gratis kleuren, thuis en op school.'
    }
  }
};

THEMES.kerst = {
  downloadPack: {
    "url": "/downloads/kerst-30-kleurplaten-a4-v1.pdf",
    "copy": {
      "nl": {
        "heading": "30 kerstkleurplaten in één PDF",
        "description": "Kies uit tien makkelijke platen, tien van gemiddeld niveau en tien met veel details.",
        "button": "Download het kerstpakket",
        "format": "PDF · 30 A4-pagina’s"
      },
      "en": {
        "heading": "30 Christmas coloring pages in one PDF",
        "description": "Pick from ten easy pages, ten medium pages and ten detailed scenes.",
        "button": "Download the Christmas pack",
        "format": "PDF · 30 A4 pages"
      },
      "fr": {
        "heading": "30 coloriages de Noël en un PDF",
        "description": "Choisissez parmi dix dessins faciles, dix de niveau moyen et dix scènes détaillées.",
        "button": "Télécharger les coloriages",
        "format": "PDF · 30 pages A4"
      },
      "es": {
        "heading": "30 dibujos de Navidad en un PDF",
        "description": "Elige entre diez dibujos fáciles, diez de nivel medio y diez escenas llenas de detalles.",
        "button": "Descargar el paquete navideño",
        "format": "PDF · 30 páginas A4"
      },
      "zh": {
        "heading": "30 张圣诞涂色页合集",
        "description": "简单、中等和精细三个难度各有十张，可选择喜欢的页面打印。",
        "button": "下载圣诞涂色合集",
        "format": "PDF · 30 页 A4"
      }
    }
  },
  "paths": {
    "nl": "/kerst",
    "en": "/en/christmas",
    "fr": "/fr/noel",
    "es": "/es/navidad",
    "zh": "/zh/christmas"
  },
  "heroSlug": "kerst-rode-panda",
  "difficultyOrder": ["easy", "medium", "hard"],
  "compactHero": true,
  "bodyClass": "christmas-theme",
  "stylesheet": "/css/christmas.css?v=20261208",
  "copy": {
    "nl": {
      "label": "Kerst",
      "title": "Kerstkleurplaten – Gratis printen en PDF downloaden",
      "heading": "Kerst om zelf in te kleuren",
      "description": "Gratis kerstkleurplaten met kerstbomen, dieren, een peperkoekhuis en een minipop. Kies een plaat en print of download de A4-PDF.",
      "intro": "De rode panda hangt de ballen in de boom. De konijnen brengen de kerstpost rond. Welke scène leg jij op de kleurtafel?",
      "choose": "Kies een kerstkleurplaat",
      "all": "Bekijk andere categorieën",
      "gallery": "Alle kerstkleurplaten",
      "questions": "Over deze kerstcollectie",
      "faq": [
        [
          "Zijn de kerstkleurplaten gratis?",
          "Ja. Je kunt elke plaat zonder account printen of als A4-PDF downloaden voor persoonlijk gebruik thuis of in de klas."
        ],
        [
          "Komt er nog meer bij?",
          "Nieuwe kerstplaten komen bij deze collectie. Makkelijke en uitdagende platen staan door elkaar."
        ]
      ],
      "homeHeading": "Maak de kerst gezellig",
      "homeText": "Kerstpost, kerstbomen en kleine winteravonturen om zelf te kleuren.",
      "homeLink": "Bekijk de kerstkleurplaten",
      "hero": "",
      "eyebrow": "",
      "promise": [],
      "open": "Bekijk, print of download PDF",
      "download": "Download JPG",
      "related": "Nog meer om te kleuren",
      "animals": "Dieren",
      "nature": "Natuur",
      "space": "Ruimte",
      "story": "Vandaag op Aarde",
      "languages": "Kies je taal",
      "footer": "Gemaakt door een moeder en dochter. Gratis kleuren, thuis en op school."
    },
    "en": {
      "label": "Christmas",
      "title": "Free Christmas Coloring Pages – Print and Download PDF",
      "heading": "Christmas in your own colors",
      "description": "Free Christmas coloring pages with trees, animals, a gingerbread house and a mini doll. Print a page or download an A4 PDF.",
      "intro": "From Christmas mail to a decorated tree, choose a festive page for your colors.",
      "choose": "Choose a Christmas coloring page",
      "all": "Explore other categories",
      "gallery": "All Christmas coloring pages",
      "questions": "About this Christmas collection",
      "faq": [
        [
          "Are the Christmas coloring pages free?",
          "Yes. Print each page or download an A4 PDF without an account for personal use at home or in class."
        ],
        [
          "Will more pages be added?",
          "New Christmas pages join this collection. Easy and challenging pages are mixed together."
        ]
      ],
      "homeHeading": "Make Christmas colorful",
      "homeText": "Christmas mail, decorated trees and little winter adventures to color.",
      "homeLink": "Explore Christmas coloring pages",
      "hero": "",
      "eyebrow": "",
      "promise": [],
      "open": "View, print or download PDF",
      "download": "Download JPG",
      "related": "More to color",
      "animals": "Animals",
      "nature": "Nature",
      "space": "Space",
      "story": "Today on Earth",
      "languages": "Choose your language",
      "footer": "Made by a mom and daughter. Free coloring at home and at school."
    },
    "fr": {
      "label": "Noël",
      "title": "Coloriages de Noël gratuits – Imprimer et télécharger en PDF",
      "heading": "Noël aux couleurs de ton choix",
      "description": "Coloriages de Noël gratuits : sapins, animaux, maison en pain d’épices et mini-poupée surprise. Imprime un coloriage ou télécharge le PDF A4.",
      "intro": "Du courrier de Noël au sapin décoré, choisis une scène à colorier.",
      "choose": "Choisir un coloriage de Noël",
      "all": "Découvrir les autres catégories",
      "gallery": "Tous les coloriages de Noël",
      "questions": "À propos de cette collection de Noël",
      "faq": [
        [
          "Les coloriages de Noël sont-ils gratuits ?",
          "Oui. Imprimez chaque dessin ou téléchargez le PDF A4 sans compte pour un usage personnel à la maison ou en classe."
        ],
        [
          "Y aura-t-il d’autres coloriages ?",
          "Les nouveaux coloriages de Noël rejoignent cette collection. Les dessins faciles alternent avec des scènes plus détaillées."
        ]
      ],
      "homeHeading": "Un Noël plein de couleurs",
      "homeText": "Courrier de Noël, sapins décorés et petites aventures d’hiver à colorier.",
      "homeLink": "Découvrir les coloriages de Noël",
      "hero": "",
      "eyebrow": "",
      "promise": [],
      "open": "Voir, imprimer ou télécharger le PDF",
      "download": "Télécharger le JPG",
      "related": "Encore plus de coloriages",
      "animals": "Animaux",
      "nature": "Nature",
      "space": "Espace",
      "story": "Aujourd’hui sur Terre",
      "languages": "Choisir la langue",
      "footer": "Créé par une maman et sa fille. Coloriages gratuits à la maison et à l’école."
    },
    "es": {
      "label": "Navidad",
      "title": "Dibujos de Navidad para colorear gratis – Imprimir y PDF",
      "heading": "La Navidad con tus colores",
      "description": "Dibujos navideños gratis con árboles, animales, una casita de jengibre y una minimuñeca. Imprime o descarga el PDF A4.",
      "intro": "Del correo navideño al árbol decorado, elige una escena para colorear.",
      "choose": "Elegir un dibujo navideño",
      "all": "Explorar otras categorías",
      "gallery": "Todos los dibujos navideños",
      "questions": "Sobre esta colección navideña",
      "faq": [
        [
          "¿Son gratis los dibujos navideños?",
          "Sí. Imprime cada dibujo o descarga el PDF A4 sin cuenta para uso personal en casa o en clase."
        ],
        [
          "¿Habrá más dibujos?",
          "Los nuevos dibujos navideños se añaden a esta colección. Los dibujos sencillos se alternan con escenas más detalladas."
        ]
      ],
      "homeHeading": "Una Navidad llena de color",
      "homeText": "Correo navideño, árboles decorados y pequeñas aventuras de invierno para colorear.",
      "homeLink": "Ver dibujos de Navidad",
      "hero": "",
      "eyebrow": "",
      "promise": [],
      "open": "Ver, imprimir o descargar PDF",
      "download": "Descargar JPG",
      "related": "Más para colorear",
      "animals": "Animales",
      "nature": "Naturaleza",
      "space": "Espacio",
      "story": "Hoy en la Tierra",
      "languages": "Elige tu idioma",
      "footer": "Creado por una madre y su hija. Colorear gratis en casa y en clase."
    },
    "zh": {
      "label": "圣诞节",
      "title": "免费圣诞节涂色页 – 打印与下载 A4 PDF",
      "heading": "圣诞节涂色时光",
      "description": "免费圣诞节涂色页，包括圣诞树、动物、姜饼屋和迷你娃娃。选择喜欢的图画，打印或下载 A4 PDF。",
      "intro": "从圣诞邮递到装饰圣诞树，选一张喜欢的图画来涂色。",
      "choose": "选择圣诞节涂色页",
      "all": "探索其他分类",
      "gallery": "所有圣诞节涂色页",
      "questions": "关于圣诞节涂色合集",
      "faq": [
        [
          "这些圣诞节涂色页免费吗？",
          "是的。无需注册即可打印或下载 A4 PDF，供家庭或课堂中的个人使用。"
        ],
        [
          "还会添加新的涂色页吗？",
          "新的圣诞节涂色页会加入本合集，不同难度的涂色页交替展示。"
        ]
      ],
      "homeHeading": "一起为圣诞节添色彩",
      "homeText": "圣诞邮递、装饰好的圣诞树和冬日小冒险，等你来涂色。",
      "homeLink": "浏览圣诞节涂色页",
      "hero": "",
      "eyebrow": "",
      "promise": [],
      "open": "查看、打印或下载 PDF",
      "download": "下载 JPG",
      "related": "更多涂色页",
      "animals": "动物",
      "nature": "自然",
      "space": "太空",
      "story": "今天的地球",
      "languages": "选择语言",
      "footer": "由一位妈妈和女儿一起制作。在家和学校都可以免费涂色。"
    }
  }
};

// Keep published URLs stable when titles or descriptions change.
const spanishPaths = require('./spanish-detail-slugs.json');
const spanishColoringSlugs = new Set(Object.keys(spanishPaths));

const chineseColoringSlugs = new Set([
  'stegosaurus-stenops-tussen-varens',
  'psittacosaurus-mongoliensis-bij-varens',
  'triceratops-edmontosaurus-bij-de-rivier',
]);

const englishColoringSlugs = new Set([
  'stegosaurus-stenops-tussen-varens',
  'psittacosaurus-mongoliensis-bij-varens',
  'triceratops-edmontosaurus-bij-de-rivier',
]);

function coloringDetailPath(slug, language) {
  if (language === 'es' && spanishColoringSlugs.has(slug)) return `/es/dibujo-para-colorear/${spanishPaths[slug]}`;
  if (language === 'en' && englishColoringSlugs.has(slug)) return `/en/coloring-page/${slug}`;
  const prefix = language === 'zh' && chineseColoringSlugs.has(slug) ? '/zh' : '';
  return `${prefix}/kleurplaat/${slug}`;
}

module.exports = { THEMES, chineseColoringSlugs, englishColoringSlugs, spanishColoringSlugs, coloringDetailPath };
