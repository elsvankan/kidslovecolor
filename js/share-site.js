(() => {
  const strip = document.querySelector('[data-share-site]');
  if (!strip) return;

  const button = strip.querySelector('button');
  const label = button.querySelector('span');
  const status = strip.querySelector('[role="status"]');
  const manual = strip.querySelector('label');
  const input = manual.querySelector('input');
  const lang = document.documentElement.lang;
  const home = new URL(lang === 'nl' ? '/' : '/' + lang, 'https://www.kidslovecolor.com');
  home.search = 'utm_source=share&utm_medium=referral&utm_campaign=deel_mee';
  const data = { title: 'KidsLoveColor', text: button.dataset.message, url: home.href };
  const native = typeof navigator.share === 'function' &&
    (typeof navigator.canShare !== 'function' || navigator.canShare(data));
  const title = native ? button.dataset.share : button.dataset.copy;
  label.textContent = title;
  // Only the anniversary sentence is temporary. Keep the invitation evergreen.
  strip.querySelector('[data-anniversary]').hidden = Date.now() >= Date.UTC(2027, 0, 27);
  strip.hidden = false;

  let reset;
  button.addEventListener('click', async () => {
    if (native) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(home.href);
      manual.hidden = true;
      status.textContent = label.textContent = button.dataset.copied;
      clearTimeout(reset);
      reset = setTimeout(() => {
        label.textContent = title;
        status.textContent = '';
      }, 2600);
    } catch {
      input.value = home.href;
      manual.hidden = false;
      input.focus();
      input.select();
    }
  });
})();
