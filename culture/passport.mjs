import {stops, byKey} from './bank.mjs';
import {passport, attempt} from './progress.mjs';

const book = passport();
const dialog = document.createElement('dialog');
dialog.id = 'cp';
dialog.setAttribute('aria-labelledby','cp-title');
document.body.append(dialog);
const number = stop => String(stop.panel+1).padStart(2,'0');
const date = time => new Date(time).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});
const storageNote = () => book.temporary
  ? '<p class="cp-alert">Tarayıcı kaydı kapalı. Yeni sonuçlar yalnızca bu sayfa açıkken korunur.</p>'
  : '<p class="cp-small">Sonuçların bu cihazdaki tarayıcıya kaydedilir. Site verilerini silersen pasaportun sıfırlanır.</p>';
const disclaimer = 'Temsili restoran kuponu. İşletmelerde geçmez, nakit değeri yoktur.';
const onMap = !!document.getElementById('map');

// Use the guide's second photograph for questions about specific details.
const detailPhotos = {
  kale:[1,2], arslan:[1,2], sulu:[1], bayram:[0],
  augustus:[0,1,2], hamam:[2], ulucanlar:[0,1,2]
};
function art(s,index) {
  const suffix = detailPhotos[s.key]?.includes(index) ? '-2' : '';
  const src = new URL(`../guide/photos/${s.key}${suffix}.webp`,import.meta.url);
  return `<img class="cp-art" style="object-fit:cover" alt="${s.panel<18?s.name:s.alt}" src="${src}">`;
}

function display(title, eyebrow, html, quiz=false) {
  dialog.classList.toggle('cp-compact',quiz);
  dialog.innerHTML = `<div class="cp-head"><div><div class="cp-label">${eyebrow}</div>
    <h2 id="cp-title" tabindex="-1">${title}</h2></div>
    <button class="cp-close" data-close aria-label="Kapat">×</button></div>${html}`;
  if (!dialog.open) {
    window.dispatchEvent(new Event('culture:open'));
    dialog.showModal();
  }
  dialog.scrollTop = 0;
  dialog.querySelector('#cp-title').focus({preventScroll:true});
}

function ticket(stop,record) {
  return `<article class="cp-ticket">
    <div><b>%10</b>DEMO</div><section><strong>${stop.name}</strong>
    <small>RC-06-${number(stop)} · ${date(record.earned)}</small>
    <p>${disclaimer}</p></section></article>`;
}

function collection(rewards=false) {
  const records = stops.map(stop => ({stop,record:book.read(stop.key)}));
  const earned = records.filter(r => r.record?.earned);
  const count = earned.length;
  const total = records.reduce((sum,r)=>sum+(r.record?.best || 0),0);
  const header = `<div class="cp-summary">
    <div><b>${count} / ${stops.length} damga</b><span>${total} / ${stops.length*3} doğru · En iyi sonuçlar</span></div>
    <div class="cp-track"><div style="width:${count/stops.length*100}%"></div></div>
    ${count===stops.length?'Tebrikler, Ankara koleksiyonunu tamamladın!':'Bir durakta 3 soruyu da doğru yanıtla, damganı ve temsili %10 restoran kuponunu kazan.'}
    </div>
    <div class="cp-tabs"><button data-book aria-pressed="${!rewards}">Duraklar (${stops.length})</button>
    <button data-rewards aria-pressed="${rewards}">Ödüllerim (${count})</button></div>`;
  const content = rewards
    ? count ? earned.map(({stop,record})=>ticket(stop,record)).join('')
      : '<p>Henüz kuponun yok. Ankara Kalesi’nden başlayarak ilk damganı kazanabilirsin.</p><button class="cp-action" data-quiz="kale">Ankara Kalesi quizini aç →</button>'
    : `<div class="cp-grid">${records.map(({stop,record})=>`
      <button data-quiz="${stop.key}">
        <img class="cp-art" src="${new URL(`../guide/photos/${stop.key}.webp`, import.meta.url)}" alt="" width="480" height="320" style="height:auto;object-fit:cover">
        <span class="cp-no">${number(stop)}</span>
        ${record?.earned?'<span class="cp-stamp">✓ 3/3</span>':''}
        <strong>${stop.name}</strong>
        <small>${record?.earned?'Damga · '+date(record.earned):record?'En iyi '+record.best+'/3 · Tekrar dene':'Quizi başlat →'}</small>
      </button>`).join('')}</div>`;
  display('Kültür pasaportu','RabiCit · Ankara',header+storageNote()+content);
}

export function openQuiz(key) {
  const stop = byKey.get(key);
  if (!stop) return;
  const run = attempt(stop,book);
  function question(index) {
    const q = run.questions[index];
    display(stop.name,`Görsel quiz · Soru ${index+1} / 3`,`
      <div class="cp-question">
        <div class="cp-picture">${art(stop,index)}</div>
        <div><h3>${q.prompt}</h3>
        <div class="cp-choices">${q.choices.map((choice,i)=>`<button><span>${'ABC'[i]}</span>${choice}</button>`).join('')}</div>
        <div class="cp-feedback" role="status"></div>
        <button class="cp-action" id="cp-next" hidden>${index===2?'Sonucu gör':'Sonraki soru'} →</button>
        </div></div>
        <div class="cp-links"><button data-book>Pasaportum</button><button data-close>${onMap?'Haritaya dön':'Geziye dön'}</button></div>`,true);
    const buttons = [...dialog.querySelectorAll('.cp-choices button')];
    const next = dialog.querySelector('#cp-next');
    buttons.forEach((btn,i) => {
      btn.onclick = () => {
        const outcome = run.answer(index,q.choices[i]);
        if (!outcome) return;
        buttons.forEach((button,j) => {
          button.disabled = true;
          if (q.choices[j]===q.answer) button.classList.add('cp-right');
          else if (j===i) button.classList.add('cp-wrong');
        });
        const feedback = dialog.querySelector('.cp-feedback');
        feedback.innerHTML = `<b>${outcome.right?'Doğru!':'Doğru yanıt · '+q.answer}</b> ${q.why}`;
        next.hidden = false;
        next.onclick = () => outcome.result ? result(stop,outcome.result) : question(index+1);
        next.focus();
      };
    });
  }
  question(0);
}

function result(stop,record) {
  const perfect = record.last === 3;
  display(stop.name,'Quiz sonucu · '+record.attempts+'. deneme',`
    <div class="cp-result">
      <div class="cp-score">${record.last}/3</div>
      <div><h3>${perfect?'Damgan hazır!':record.earned?'Damgan sende kalıyor':'Bir kez daha dene'}</h3>
      <p>En iyi puanın ${record.best}/3. ${record.earned?'Bu durağın kuponu Ödüllerim’de.':'Üç doğruyla bu durağın damgasını ve temsili %10 kuponunu açabilirsin.'}</p></div>
    </div>
    ${record.earned?ticket(stop,record):''}
    ${storageNote()}
    <div class="cp-links"><button data-quiz="${stop.key}">Tekrar dene</button>
    <button data-book>Pasaportum</button>${record.earned?'<button data-rewards>Ödüllerim</button>':''}</div>
    <button data-close class="cp-action">${onMap?'Haritaya dön':'Geziye dön'} →</button>`,true);
}

// Capture quiz clicks inside Leaflet popups before Leaflet stops propagation.
document.addEventListener('click',event=>{
  const button = event.target.closest('[data-quiz],[data-book],[data-rewards],#cp [data-close]');
  if (!button) return;
  event.preventDefault();
  if (button.hasAttribute('data-quiz')) openQuiz(button.dataset.quiz);
  else if (button.hasAttribute('data-close')) dialog.close();
  else collection(button.hasAttribute('data-rewards'));
},true);

function linked() {
  if (location.hash==='#pasaport') collection();
}
dialog.addEventListener('close',()=>{
  if (location.hash==='#pasaport') history.replaceState(null,'',location.pathname+location.search);
});
window.addEventListener('hashchange',linked);
linked();
