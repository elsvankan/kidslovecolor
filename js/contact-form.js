(function () {
  'use strict';

  const copy = {
    nl: {
      sending: 'Even versturen…', request: 'Dank je! Je aanvraag is verstuurd.', contact: 'Dank je! Je bericht is verstuurd.',
      invalid: 'Controleer de ingevulde velden.', error: 'Versturen lukt nu niet. Je tekst staat er nog. Probeer het later opnieuw.',
      uncertain: 'We konden de verzending niet bevestigen. Je tekst staat er nog. Verstuur hem niet meteen opnieuw.',
    },
    en: {
      sending: 'Sending…', request: 'Thank you! Your request was sent.', contact: 'Thank you! Your message was sent.',
      invalid: 'Please check the fields.', error: 'We couldn’t send this. Your text is still here. Please try again later.',
      uncertain: 'We couldn’t confirm delivery. Your text is still here. Please wait before trying again.',
    },
    fr: {
      sending: 'Envoi…', request: 'Merci ! Votre demande a été envoyée.', contact: 'Merci ! Votre message a été envoyé.',
      invalid: 'Vérifiez les champs remplis.', error: 'Envoi impossible. Votre texte est toujours là. Réessayez plus tard.',
      uncertain: 'Nous n’avons pas pu confirmer l’envoi. Votre texte est toujours là. Attendez avant de réessayer.',
    },
    es: {
      sending: 'Enviando…', request: '¡Gracias! Tu solicitud se ha enviado.', contact: '¡Gracias! Tu mensaje se ha enviado.',
      invalid: 'Revisa los campos.', error: 'No se ha podido enviar. Tu texto sigue aquí. Inténtalo más tarde.',
      uncertain: 'No pudimos confirmar el envío. Tu texto sigue aquí. Espera antes de volver a intentarlo.',
    },
    zh: {
      sending: '正在发送…', request: '谢谢！您的申请已发送。', contact: '谢谢！您的消息已发送。',
      invalid: '请检查填写的内容。', error: '发送失败。您填写的内容还在，请稍后重试。',
      uncertain: '暂时无法确认是否已发送。您填写的内容还在，请勿立即重复提交。',
    },
  };

  const limits = { name: 100, email: 254, subject: 160, message: 4000, idea: 180, details: 2000 };

  function readForm(fields, isRequest) {
    const source = location.origin + location.pathname;
    const website = fields.website.value;
    if (isRequest) {
      const notify = fields.notify.checked;
      return {
        type: 'coloring-request', website, source: source + '#kleurplaat-aanvragen',
        idea: fields.idea.value.trim(), age: fields.age.value, difficulty: fields.difficulty.value,
        details: fields.details.value.trim(), notify, email: notify ? fields.email.value.trim() : '',
      };
    }
    return {
      type: 'contact', website, source,
      name: fields.name.value.trim(), email: fields.email.value.trim(),
      subject: fields.subject.value.trim(), message: fields.message.value.trim(),
    };
  }

  async function send(payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let submitted = false;
    try {
      const response = await fetch('/api/send-message', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'prepare', payload }), signal: controller.signal,
        referrerPolicy: 'origin', redirect: 'error',
      });
      if (!response.ok) return response.status === 400 ? 'invalid' : 'error';
      const { form } = await response.json();
      if (!form?.access_key) return 'error';

      // Web3Forms expects a browser submission. Use only the validated fields
      // and the fixed provider endpoint. Never retry an unconfirmed POST.
      const body = new FormData();
      for (const [key, value] of Object.entries(form)) body.append(key, value);
      submitted = true;
      const receipt = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { Accept: 'application/json' }, body,
        credentials: 'omit', referrerPolicy: 'origin', redirect: 'error', signal: controller.signal,
      });
      if (receipt.status >= 400 && receipt.status < 500) return 'error';
      const result = await receipt.json();
      if (receipt.ok && result?.success === true) return 'success';
      return result?.success === false ? 'error' : 'uncertain';
    } catch {
      return submitted ? 'uncertain' : 'error';
    } finally {
      clearTimeout(timeout);
    }
  }

  document.querySelectorAll('[data-coloring-request], [data-contact-form]').forEach((form) => {
    const isRequest = form.hasAttribute('data-coloring-request');
    const lang = form.dataset.lang || 'nl';
    const labels = copy[lang] || copy.nl;
    const fields = form.elements;
    const button = form.querySelector('[type="submit"]');
    const status = form.querySelector('[data-request-status], [data-contact-status]');
    const buttonHtml = button.innerHTML;
    const inputs = form.querySelectorAll('input, textarea, select');
    for (const [name, length] of Object.entries(limits)) {
      if (fields.namedItem(name)) fields.namedItem(name).maxLength = length;
    }

    function syncEmail() {
      if (isRequest) fields.email.required = fields.notify.checked;
    }
    syncEmail();
    if (isRequest) fields.notify.addEventListener('change', syncEmail);

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled || !form.reportValidity()) return;

      const payload = readForm(fields, isRequest);
      button.disabled = true;
      inputs.forEach(input => { input.disabled = true; });
      button.textContent = labels.sending;
      status.textContent = labels.sending;
      let outcome;
      try {
        outcome = await send(payload);
        if (outcome !== 'success') {
          status.textContent = labels[outcome];
          return;
        }

        form.reset();
        syncEmail();
        status.textContent = isRequest ? labels.request : labels.contact;
        // A blocked analytics script must never turn a sent message into a retry.
        try {
          if (typeof window.gtag === 'function') {
            if (isRequest) window.gtag('event', 'coloring_request_sent', { request_language: lang });
            else window.gtag('event', 'contact_form_sent', { form_language: lang });
          }
        } catch { /* Delivery has already been confirmed. */ }
      } finally {
        inputs.forEach(input => { input.disabled = false; });
        button.innerHTML = buttonHtml;
        if (outcome === 'uncertain') setTimeout(() => { button.disabled = false; }, 10000);
        else button.disabled = false;
      }
    });
    button.disabled = false;
  });
})();
