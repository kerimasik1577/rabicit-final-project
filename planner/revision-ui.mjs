import { revision, catalog, progress, checkpoint, restore, limit } from './replan.mjs?v=guide';
import { formatDistance } from './plan.mjs?v=guide';
import { distanceBetween } from '../radar/places.mjs?v=guide';

const $=id=>document.getElementById(id);
const names=keys=>keys.map(k=>catalog[k].name).join(', ');
const signed=n=>n>0?'+'+n:String(n);
const storageKey='rabicit:revision:v1';

export function recoverTrip(initial) {
  try {
    const saved=JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && saved.token===history.state?.revision && saved.query===location.search) {
      return restore(initial,saved.data);
    }
  } catch { /* A damaged or blocked entry never prevents opening the original trip. */ }
}

function saveTrip(plan) {
  try {
    const token=Date.now();
    sessionStorage.setItem(storageKey,JSON.stringify({token,query:location.search,data:checkpoint(plan)}));
    history.replaceState({...history.state,revision:token},'');
    return true;
  } catch { return false; }
}

function comparison(label, plan, current) {
  const row=plan.stops.map(s=>s.name).join(' → ');
  return `<section class="rv-route ${current?'rv-new':''}">
    <div><b>${label}</b><strong>${plan.total} dk</strong></div>
    <p>${formatDistance(plan.metres)} · ${plan.travel} dk yol + ${plan.visits} dk ziyaret · ${plan.density}/100 yoğunluk</p>
    <div class="rv-order">${row}</div></section>`;
}

export function installRevision(snapshot, accept) {
  const dialog=$('revision');
  const time=$('rv-time'),stay=$('rv-stay'),keep=$('rv-keep'),path=$('rv-path');
  const apply=$('rv-apply'),status=$('rv-status');
  let state,ctx,picked,proposal;
  function configure() {
    const done=[...$('rv-visited').querySelectorAll('input:checked')].map(b=>b.value);
    const {plan,position,step,metres,started,gpsMinutes}=state;
    const tracking=gpsMinutes!==null;
    const used=progress(plan,step,metres,started,gpsMinutes);
    if (tracking) used.done=done;
    ctx=revision(plan,position,used);
    proposal=null;
    apply.disabled=true;
    $('rv-content').hidden=!!ctx.error;
    status.textContent='';
    if (ctx.error) {
      $('rv-location').textContent=ctx.error;
      return;
    }
    const here=tracking?'GPS konumun':step?plan.stops[step-1].name+' sonrası':
      started?'Yürüyüş konumun':(plan.transfer||plan.origin).name;
    $('rv-location').textContent=here+' · '+used.spent+' dk geçti'+
      (tracking?' (GPS takibi)':' (simülasyon, planlanan ziyaretler dahil)')+
      (ctx.offset>=1?' · En yakın yol noktası '+Math.round(ctx.offset)+' m uzakta.':'')+
      (ctx.done.length?' Tamamlananlar · '+names(ctx.done):'');
    keep.replaceChildren(new Option('Sadece kale',''));
    for (const k of ctx.pending) if (k!=='kale') keep.add(new Option(catalog[k].name,k));
    keep.value=ctx.defaults.keep;
    stay.value=ctx.defaults.stay;
    time.value=ctx.defaults.minutes;
    path.value=ctx.defaults.path;
    picked=[];
    render();
  }

  function render() {
    const result=ctx.preview({minutes:time.valueAsNumber,stay:Number(stay.value),
      path:path.value,keep:keep.value,extras:picked});
    const preview=$('rv-preview');
    const offers=$('rv-offers');
    $('rv-picked').innerHTML=picked.map(key=>`<button type="button" data-remove="${key}" aria-label="${catalog[key].name} seçimini kaldır">✓ ${catalog[key].name} ×</button>`).join('');
    offers.replaceChildren();
    proposal=null;
    apply.disabled=true;
    if (result.error) {
      status.textContent=result.error;
      preview.textContent=result.error;
      return;
    }
    const {previous,plan,skipped,warnings,allTime}=result;
    const delta=plan.total-previous.total;
    let html=comparison('Mevcut rota',previous,false)+comparison('Yeni rota',plan,true);
    html+=`<div class="rv-changes"><b>${delta?signed(delta)+' dk':'Aynı süre'} · ${signed(Math.round(plan.metres-previous.metres))} m</b>
      <p>Son durak · Ankara Kalesi${keep.value?' · Sabit durak · '+catalog[keep.value].name:''}</p>`;
    if (skipped.length) html+='<p class="rv-warn">Çıkarılacak · '+names(skipped)+'</p>';
    if (picked.length) html+='<p>Eklenecek · '+names(picked)+'</p>';
    if (warnings.length) html+='<p class="rv-warn">Şimdi yola çıkarsan ziyaret veya gişe saatine uymayabilir · '+names(warnings)+'</p>';
    if (allTime>plan.options.minutes && allTime<=limit) {
      html+=`<button type="button" data-budget="${allTime}">Tümünü kor · Süreyi ${allTime} dk yap</button>`;
    }
    if (plan.left<0 && skipped.length && plan.total<=limit) {
      html+=`<button type="button" data-budget="${plan.total}">En az ${plan.total} dk ayır</button>`;
    }
    preview.innerHTML=html+'</div>';
    for (const offer of result.offers) {
      const {key,extraWalk,crowd,over}=offer;
      const note=over?over+' dk daha gerekir':offer.skipped.length?'Çıkar · '+names(offer.skipped):'Süreye sığıyor';
      const card=document.createElement('article');
      card.innerHTML=`<strong>${catalog[key].name}</strong>
        <p>${signed(extraWalk)} dk yol · ${stay.value} dk ziyaret · ${crowd.label} (%${crowd.score})${offer.note ? " · "+offer.note : ""}</p>
        <div><small class="${over||offer.skipped.length?'rv-warn':''}">${note}</small>
        <button type="button" data-pick="${key}" aria-label="${catalog[key].name} rotama ekle">+ Rotama ekle</button></div>`;
      offers.append(card);
    }
    if (!result.offers.length) offers.textContent=picked.length===3?
      'Üç durak seçtin. Farklı bir öneri için birini kaldır.':'Şu anda yakınında eklenebilecek başka durak yok.';
    const blocked=warnings.some(k=>picked.includes(k));
    status.textContent=plan.left<0?'En az '+plan.total+' dk gerekiyor · '+(-plan.left)+' dk eksik':
      blocked?'Saatleri uygun olmayan öneriyi kaldır.':plan.stops.length+' durak · '+plan.left+' dk kalır';
    proposal=plan.left<0 || blocked ? null : plan;
    apply.disabled=!proposal;
  }

  function open(options={}) {
    state=snapshot();
    const visited=$('rv-visited');
    visited.hidden=state.gpsMinutes===null;
    visited.querySelector('div').innerHTML=visited.hidden?'':state.plan.stops.filter(s=>s.key!=='kale')
      .map(s=>`<label><input type="checkbox" value="${s.key}"> ${s.name}</label>`).join('');
    if (!visited.hidden) {
      for (const field of visited.querySelectorAll('input')) field.checked=state.gpsDone.includes(field.value);
    }
    visited.open=!visited.hidden;
    configure();
    if (options.path && !ctx.error) { path.value=options.path; render(); }
    dialog.showModal();
    dialog.scrollTop=0;
    if (options.offers && !ctx.error) {
      $('rv-title').focus({preventScroll:true});
      $('rv-title').scrollIntoView({block:'nearest'});
    }
  }

  $('rv-visited').onchange=()=>{
    const last=time.value, duration=stay.value, preference=path.value, pin=keep.value;
    configure();
    if (ctx.error) return;
    time.value=last;
    stay.value=duration;
    if (ctx.pending.includes(pin)) keep.value=pin;
    path.value=preference;
    render();
  };
  time.oninput=render;
  for (const field of [keep,stay,path]) field.onchange=render;
  dialog.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    const data=button.dataset;
    if ('cancel' in data) return dialog.close();
    if (button.id==='rv-reset') return configure();
    if (button===apply && proposal) {
      if (state.gpsMinutes!==null) {
        const latest=snapshot().position;
        if (!latest || distanceBetween(latest,state.position)>35) {
          status.textContent='Konum değişti. Kapatıp güncel konumla yeniden planla.';
          apply.disabled=true;
          return;
        }
      }
      const saved=saveTrip(proposal);
      accept(proposal);
      dialog.close();
      $('revision-note').textContent='Rota güncellendi. '+(proposal.completed.length?'Tamamlananlar · '+names(proposal.completed)+'. ':'')+
        (saved?'':'Sekme kaydı kapalı. Yenileyince ilk plan açılır.');
      return;
    }
    if (data.delay) time.value=Math.max(0,Number(time.value)-Number(data.delay));
    if (data.budget) time.value=data.budget;
    if (data.pick) picked.push(data.pick);
    if (data.remove) picked=picked.filter(k=>k!==data.remove);
    render();
    if (data.pick || data.remove || data.budget) {
      $('rv-preview').scrollIntoView({block:'nearest'});
    }
  });
  $('revise').onclick=$('sim-replan').onclick=()=>open();
  $('suggest').onclick=()=>open({offers:true});
  return path=>open({path});
}
