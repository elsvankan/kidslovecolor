(function () {
  'use strict';

  var dataElement = document.getElementById('coloringPageData');
  var PAGE;

  try {
    PAGE = JSON.parse(dataElement ? dataElement.textContent : '{}');
  } catch (error) {
    console.error('Kleurplaatgegevens konden niet worden gelezen:', error);
    return;
  }

  if (!PAGE.slug || !PAGE.image) {
    console.error('Kleurplaatgegevens zijn onvolledig.');
    return;
  }

  var chinese = PAGE.language === 'zh-Hans';
  var english = PAGE.language === 'en';
  var spanish = PAGE.language === 'es';
  var localized = chinese || english || spanish;
  var actionCopy = chinese ? {
    popupBlocked: '打印窗口被拦截了。请下载 PDF 或 JPG，再打开文件打印。',
    printOpened: '已打开打印窗口。',
    pdfBusy: '正在生成 PDF…',
    pdfWaiting: '请稍候，正在生成 PDF。',
    pdfReady: 'PDF 下载已开始。祝你涂色愉快！',
    pdfError: '暂时无法生成 PDF。请下载 JPG 图片，打开后即可打印。',
    pdfButton: '下载 PDF',
    jpgReady: 'JPG 下载已开始。祝你涂色愉快！'
  } : english ? {
    popupBlocked: 'Allow pop-ups to open the print window.',
    printOpened: 'The print window is open.',
    pdfBusy: 'Creating PDF…',
    pdfWaiting: 'Your PDF is being prepared.',
    pdfReady: 'Your PDF download has started.',
    pdfError: 'The PDF could not be created. Choose Print coloring page, then Save as PDF.',
    pdfButton: 'Download PDF',
    jpgReady: 'Your JPG download has started.'
  } : spanish ? {
    popupBlocked: 'Permite las ventanas emergentes para imprimir o descarga el PDF.',
    printOpened: 'Se ha abierto la ventana de impresión.',
    pdfBusy: 'Preparando el PDF…',
    pdfWaiting: 'Enseguida estará listo tu PDF.',
    pdfReady: 'Ha empezado la descarga del PDF.',
    pdfError: 'No se ha podido crear el PDF. Pulsa «Imprimir dibujo» y selecciona «Guardar como PDF».',
    pdfButton: 'Descargar PDF',
    jpgReady: 'Ha empezado la descarga del JPG.'
  } : {
    popupBlocked: 'Sta pop-ups toe om de kleurplaat te kunnen printen.',
    printOpened: 'Het afdrukvenster is geopend.',
    pdfBusy: 'PDF maken…',
    pdfWaiting: 'Even wachten, we maken je PDF.',
    pdfReady: 'Je PDF is gedownload. Veel kleurplezier!',
    pdfError: 'De PDF lukte niet. Gebruik Print kleurplaat en kies “Opslaan als PDF”.',
    pdfButton: 'Download PDF',
    jpgReady: 'Je JPG-download begint. Veel kleurplezier!'
  };
  var measurementId = 'G-SKLBTW5Z87';
  var preferenceKey = 'klc-detail-statistics-v1';
  var disableKey = 'ga-disable-' + measurementId;
  var analyticsAllowed = false;
  var analyticsStarted = false;

  function startAnalytics() {
    if (analyticsStarted) return;
    analyticsStarted = true;

    var landing = new URL(window.location.href);
    var campaign = new URLSearchParams();
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id'].forEach(function (key) {
      var value = landing.searchParams.get(key);
      if (value && /^[a-z0-9_. -]{1,100}$/i.test(value)) campaign.set(key, value);
    });
    landing.search = campaign.toString();
    landing.hash = '';
    var referrer = document.referrer ? new URL(document.referrer) : null;
    var advertisingDenied = {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'};

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', Object.assign({analytics_storage: 'denied'}, advertisingDenied));
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      page_location: landing.href,
      page_referrer: referrer ? referrer.origin + '/' : '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    track('coloring_open');

    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);
  }

  function setupAnalytics(status) {
    if (!status || !status.parentNode) return;
    var choice;
    try { choice = window.localStorage.getItem(preferenceKey); } catch (error) { /* Storage may be blocked. */ }

    var preferences = document.createElement('details');
    preferences.innerHTML =
      '<summary>Statistieken op kleurplaatpagina’s</summary>' +
      '<p>Met jouw toestemming gebruiken we Google Analytics om bezoeken, downloads en printacties op kleurplaatpagina’s te tellen. Je kunt altijd gratis blijven printen en downloaden.</p>' +
      '<p><a href="/privacy">Privacybeleid</a></p>' +
      '<div class="actions"><button type="button" class="button button-secondary">Toestaan</button>' +
      '<button type="button" class="button button-secondary">Weigeren</button></div>' +
      '<p role="status"></p>';
    var buttons = preferences.querySelectorAll('button');
    var feedback = preferences.querySelector('[role="status"]');
    var summary = preferences.querySelector('summary');

    function applyChoice(value) {
      analyticsAllowed = value === 'allow';
      window[disableKey] = !analyticsAllowed;
      feedback.textContent = analyticsAllowed ? 'Statistieken staan aan.' :
        value === 'deny' ? 'Statistieken staan uit.' : '';
      if (analyticsAllowed) startAnalytics();
    }

    function remember(value) {
      try { window.localStorage.setItem(preferenceKey, value); } catch (error) { /* Honor the choice on this page. */ }
      applyChoice(value);
      preferences.open = false;
      summary.focus();
    }

    preferences.open = choice !== 'allow' && choice !== 'deny';
    buttons[0].addEventListener('click', function () { remember('allow'); });
    buttons[1].addEventListener('click', function () { remember('deny'); });
    window.addEventListener('storage', function (event) {
      if (event.key === preferenceKey || event.key === null) applyChoice(event.newValue);
    });
    status.insertAdjacentElement('afterend', preferences);
    applyChoice(choice);
  }

  function track(eventName, extra) {
    if (!analyticsAllowed || typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, Object.assign({
      coloring_slug: PAGE.slug,
      coloring_title: PAGE.title,
      coloring_category: PAGE.category,
      coloring_difficulty: PAGE.difficulty,
      content_language: 'nl',
      interaction_source: 'detail_page'
    }, extra || {}));
  }

  function setStatus(message) {
    var status = document.getElementById('actionStatus');
    if (status) status.textContent = message;
  }

  function absoluteImageUrl() {
    return new URL(PAGE.image, window.location.origin).href;
  }

  function escapeAttribute(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function printColoring() {
    var printWindow = window.open('', '_blank', 'width=800,height=900');
    var isLandscape = PAGE.orientation === 'landscape';
    var pageSize = isLandscape ? 'A4 landscape' : 'A4 portrait';
    var paperWidth = isLandscape ? '297mm' : '210mm';
    var paperHeight = isLandscape ? '210mm' : '297mm';
    if (!printWindow) {
      setStatus(actionCopy.popupBlocked);
      return;
    }

    printWindow.document.write(
      '<!doctype html><html lang="' + (localized ? PAGE.language : 'nl') + '"><head><meta charset="UTF-8"/>' +
      '<title>' + escapeAttribute(PAGE.title) + ' – KidsLoveColor</title>' +
      '<style>@page{size:' + pageSize + ';margin:0}*{box-sizing:border-box;margin:0;padding:0}' +
      'html,body{background:#fff;height:' + paperHeight + ';overflow:hidden;width:' + paperWidth + '}' +
      'body{padding:8mm}img{display:block;height:100%;object-fit:contain;width:100%}</style></head>' +
      '<body><img src="' + escapeAttribute(absoluteImageUrl()) + '" alt="' + escapeAttribute(PAGE.alt) + '"/>' +
      '<script>var i=document.querySelector("img");function p(){window.print();window.onafterprint=function(){window.close()}}' +
      'if(i.complete){p()}else{i.onload=p}<\/script></body></html>'
    );
    printWindow.document.close();
    track('coloring_print');
    setStatus(actionCopy.printOpened);
  }

  function loadJsPdf() {
    if (window.jspdf) return Promise.resolve(window.jspdf);
    return new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      script.onload = function () { resolve(window.jspdf); };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function downloadPdf() {
    var button = document.getElementById('detailPdf');
    if (button) {
      button.disabled = true;
      button.textContent = actionCopy.pdfBusy;
    }
    setStatus(actionCopy.pdfWaiting);

    try {
      if (chinese || spanish) {
        const { saveColoringPdf } = await import('./a4-pdf.js');
        await saveColoringPdf(absoluteImageUrl(), PAGE.pdfFilename || (PAGE.slug + '-kidslovecolor.pdf'));
        track('coloring_download', {download_format: 'pdf'});
        setStatus(actionCopy.pdfReady);
        return;
      }
      var jspdf = await loadJsPdf();
      var response = await fetch(absoluteImageUrl());
      if (!response.ok) throw new Error('Afbeelding niet beschikbaar');
      var blob = await response.blob();
      var dataUrl = await new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      var isLandscape = PAGE.orientation === 'landscape';
      var doc = new jspdf.jsPDF({orientation: isLandscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4'});
      var imageSize = doc.getImageProperties(dataUrl);
      var pageWidth = isLandscape ? 297 : 210;
      var pageHeight = isLandscape ? 210 : 297;
      var scale = Math.min((pageWidth - 16) / imageSize.width, (pageHeight - 16) / imageSize.height);
      var imageWidth = imageSize.width * scale;
      var imageHeight = imageSize.height * scale;
      doc.addImage(dataUrl, 'JPEG', (pageWidth - imageWidth) / 2, (pageHeight - imageHeight) / 2, imageWidth, imageHeight);
      doc.save(PAGE.pdfFilename || (PAGE.slug + '-kidslovecolor.pdf'));
      track('coloring_download', {download_format: 'pdf'});
      setStatus(actionCopy.pdfReady);
    } catch (error) {
      console.error('PDF download:', error);
      setStatus(actionCopy.pdfError);
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = actionCopy.pdfButton;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var printButton = document.getElementById('detailPrint');
    var downloadLink = document.getElementById('detailDownload');
    var pdfButton = document.getElementById('detailPdf');

    if (printButton) printButton.addEventListener('click', printColoring);
    if (pdfButton) pdfButton.addEventListener('click', downloadPdf);
    if (downloadLink) {
      downloadLink.addEventListener('click', function () {
        track('coloring_download', {download_format: 'jpg'});
        setStatus(actionCopy.jpgReady);
      });
    }

    if (!localized) setupAnalytics(document.getElementById('actionStatus'));
  });
}());
