// Curated groups for the current Dutch Christmas collection. All new pages
// remain in the full selection until their pictures have been reviewed.
const kerstGroepen = {
  dieren: new Set(['kerst-rode-panda', 'kerst-konijnen-post', 'kerst-pinguin-schaatsen', 'kerst-koala-zomer']),
  knutselen: new Set(['deense-gevlochten-kerstharten', 'surprise-minipop-maakt-een-kerstster-op-de-veranda']),
  versiering: new Set(['christmas-tree-with-ornaments', 'cozy-gingerbread-house-in-snow', 'nutcracker-soldier-standing-guard-at-christmas', 'santa-claus-delivering-presents-by-sleigh']),
};
const keuze = document.getElementById('kerstkeuze');
const aantal = document.getElementById('kerst-aantal');
const kaarten = Array.from(document.querySelectorAll('#colorings .theme-card'), kaart => ({
  kaart,
  slug: kaart.querySelector('.theme-picture').pathname.split('/').filter(Boolean).pop(),
}));

function toonKerstselectie() {
  const groep = kerstGroepen[keuze.querySelector('input:checked').value];
  let zichtbaar = 0;
  for (const { kaart, slug } of kaarten) {
    kaart.hidden = Boolean(groep && !groep.has(slug));
    if (!kaart.hidden) zichtbaar++;
  }
  aantal.textContent = zichtbaar + (zichtbaar === 1 ? ' kleurplaat' : ' kleurplaten');
}

keuze.addEventListener('change', toonKerstselectie);
keuze.hidden = false;
toonKerstselectie();
