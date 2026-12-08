// Curated groups for the current Dutch Christmas collection. All new pages
// remain in the full selection until their pictures have been reviewed.
const kerstGroepen = {
  dieren: new Set([
    'de-kerstsok-van-muis',
    'de-duif-met-het-kersttakje',
    'de-ster-op-de-slaapmuts',
    'de-kersttipi-van-poes',
    'een-wintervogel-bij-de-kerstkrans',
    'de-pakjeskano',
    'de-trom-van-de-kerstparade',
    'de-mol-met-de-kerstlantaarn',
    'wintervogels-rond-de-kerstboom',
    'kerst-rode-panda', 'kerst-konijnen-post', 'kerst-pinguin-schaatsen', 'kerst-koala-zomer']),
  knutselen: new Set([
    'kerstbootje-in-de-fles',
    'kerstkoekjes-aan-een-lint',
    'een-kerstster-vouwen',
    'de-kersttrui-aan-de-lijn',
    'kerstavond-bij-de-boekbinder',
    'de-werkplaats-van-de-glasblazer',
    'de-grote-kerstquilt',
    'deense-gevlochten-kerstharten', 'surprise-minipop-maakt-een-kerstster-op-de-veranda']),
  versiering: new Set([
    'wanten-aan-een-lint',
    'de-wiebelende-pudding',
    'een-strik-om-de-gieter',
    'drie-klokken-aan-een-strik',
    'het-kerstlicht-in-de-sneeuw',
    'kerstlicht-in-de-kas',
    'de-bus-naar-het-kerstfeest',
    'de-ster-boven-het-kerststalletje',
    'de-kerstmarkt-op-de-binnenplaats',
    'het-mechaniek-van-de-kerstcarrousel',
    'kerstconcert-in-de-serre',
    'een-kerststraat-van-glas',
    'de-kersttafel-in-vogelvlucht',
    'kerstpost-over-de-sluis',
    'christmas-tree-with-ornaments', 'cozy-gingerbread-house-in-snow', 'nutcracker-soldier-standing-guard-at-christmas', 'santa-claus-delivering-presents-by-sleigh']),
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
