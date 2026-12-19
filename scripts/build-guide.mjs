// Run from the repository root with Node 20+ after updating content, photos or stops.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {sites} from '../planner/plan.mjs';
import {details} from '../guide/content.mjs';
import {stops} from '../culture/bank.mjs';
const photos=JSON.parse(readFileSync('guide/photos.json','utf8'));
const esc=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const number=key=>String(stops.findIndex(s=>s.key===key)+1).padStart(2,'0');
function picture(item,i,total) {
  const credit=item.author==='Radosław Botev' ? '<a href="https://www.forumviatoris.org.pl/">Radosław Botev</a>' : esc(item.author);
  return `<figure ${i?'hidden':''}>
      <a class="photo" href="../guide/photos/${item.file}" target="_blank" rel="noopener" title="Fotoğrafı yeni sekmede büyüt">
        <img src="../guide/photos/${item.file}" alt="${esc(item.caption)}" ${i?'':'fetchpriority="high"'}>
      </a>
      <figcaption><strong>${i+1}/${total} · ${esc(item.caption)}</strong>
        <span>${credit} · <a href="${esc(item.source)}" title="${esc(item.title)}">Wikimedia Commons</a> · <a href="${esc(item.terms)}">${esc(item.license)}</a> · WebP sürümü</span>
      </figcaption>
    </figure>`;
}
function nearby(key) {
  return `<a class="near" data-near href="./${key}.html">
      <img src="../guide/photos/${key}.webp" width="110" height="86" alt="" loading="lazy">
      <span><small>${sites[key].type}</small>${sites[key].name}</span><b aria-hidden="true">→</b></a>`;
}
function page(s) {
  const {key,name,type,lat,lng}=s;
  const [area,minutes,story,look,hours,fee,source,siblings]=details[key];
  const images=photos[key];
  const map='https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lng+'#map=18/'+lat+'/'+lng;
  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#fbf9f1">
  <meta name="description" content="${esc(s.desc)}">
  <title>${name} · RabiCit Ankara Rehberi</title>
  <link rel="icon" href="../planner/mark.svg">
  <link rel="stylesheet" href="../guide/detail.css">
  <link rel="stylesheet" href="../culture/passport.css">
</head>
<body data-place="${key}">
  <header><div class="wrap">
    <a class="brand" href="../"><img src="../planner/mark.svg" alt="" width="32" height="36">RabiCit</a>
    <a id="go-back" href="../#duraklar">← Tüm duraklar</a>
    <button data-book>Kültür pasaportu</button>
  </div></header>
  <main class="wrap">
    <div class="intro">
      <div class="gallery" aria-label="Mekân fotoğrafları">
        ${images.map((item,i)=>picture(item,i,images.length)).join('\n        ')}
        ${images.length>1?'<div class="arrows"><button aria-label="Önceki fotoğraf" data-step="-1">←</button><button aria-label="Sonraki fotoğraf" data-step="1">→</button></div>':''}
      </div>
      <section class="story">
        <div class="eyebrow">DURAK ${number(key)} / ${stops.length} &nbsp; · &nbsp; ${type}</div>
        <h1>${name}</h1>
        <a class="location" href="${esc(map)}" target="_blank" rel="noopener">${area} ↗</a>
        <p>${story}</p>
        <div class="time">Önerilen ziyaret &nbsp; <b>${minutes} dk</b></div>
        <div class="actions">
          <a class="plan" id="add" href="../?keep=${key==='kale'?'':key}#plan">${key==='kale'?'Kale gezisi planla':'Rotamda sabitle'} →</a>
          <button data-quiz="${key}">Görsel quiz</button>
        </div>
        <small id="plan-note">Ziyaret önerisi rehber amaçlıdır. Planlayıcıda seçtiğin süre geçerlidir.</small>
      </section>
    </div>
    <div class="notes">
      <section class="visit">
        <h2>Ziyaret bilgileri</h2>
        <div id="hours" aria-live="polite">${hours||'Güncel saatler için ziyaret kaynağına bak.'}</div>
        <p>${fee}</p>
        <small>19 Aralık 2026 · Saat ve ücretler değişebilir.</small>
        <a href="${esc(source)}" target="_blank" rel="noopener">Bilgi kaynağı ↗</a>
        <a id="schedule" hidden target="_blank" rel="noopener">Ziyaret sayfası ↗</a>
      </section>
      <section class="clue">
        <div class="eyebrow">KEŞİF NOTU</div>
        <h2>Yakından bak</h2><p>${look}</p>
        <a href="${esc(map)}" target="_blank" rel="noopener">Haritada göster ↗</a>
      </section>
    </div>
    <h2>Yakındaki duraklar</h2>
    <div class="more">${siblings.map(nearby).join('')}</div>
    <footer>RabiCit · Ankara Kalesi ve çevresi <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap katkıcıları</a></footer>
  </main>
  <script type="module" src="../guide/detail.mjs"></script>
  <script type="module" src="../culture/passport.mjs"></script>
</body>
</html>
`;
}
mkdirSync('duraklar',{recursive:true});
for (const stop of Object.values(sites)) {
  const html=page(stop).split('\n').map(line=>line.trimEnd()).join('\n');
  const path='duraklar/'+stop.key+'.html';
  if (process.argv.includes('--check')) {
    if (readFileSync(path,'utf8')!==html) throw new Error('Regenerate '+path);
  } else writeFileSync(path,html);
}
