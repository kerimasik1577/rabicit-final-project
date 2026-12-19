import { edges, points, modelHour, ankaraHour } from './network.mjs?v=guide';

function color(value) {
  if (value<25) return '#119f80';
  if (value<40) return '#74bb3b';
  if (value<55) return '#f1c419';
  if (value<70) return '#fc8820';
  if (value<85) return '#ef452c';
  return '#bd124b';
}

// Render each visible segment once. Haloes and cores use the same model as routing.
export function attachHeat(L,map,hour=ankaraHour()) {
  modelHour(hour);
  const pane=map.createPane('density');
  pane.style.zIndex='390';
  pane.style.pointerEvents='none';
  const canvas=L.DomUtil.create('canvas','leaflet-zoom-hide',pane);
  const toggle=document.getElementById('heat-toggle');
  const legend=document.getElementById('heat-legend');
  const clock=document.getElementById('heat-hour');
  let enabled=true;
  function draw() {
    if (!enabled) return;
    const size=map.getSize(), scale=Math.min(window.devicePixelRatio || 1,2);
    const top=map.containerPointToLayerPoint([0,0]);
    L.DomUtil.setPosition(canvas,top);
    canvas.style.width=size.x+'px';
    canvas.style.height=size.y+'px';
    canvas.width=size.x*scale;
    canvas.height=size.y*scale;
    const ctx=canvas.getContext('2d');
    ctx.scale(scale,scale);
    const coords=points.map(p=>map.latLngToContainerPoint(p));
    const bands=new Map();
    const width=Math.max(2,Math.min(18,4*2**(map.getZoom()-15)));
    for (const {a,b,density} of edges) {
      const p=coords[a],q=coords[b];
      if (Math.max(p.x,q.x)<-40 || Math.min(p.x,q.x)>size.x+40 || Math.max(p.y,q.y)<-40 || Math.min(p.y,q.y)>size.y+40) continue;
      const key=color(density);
      if (!bands.has(key)) bands.set(key,new Path2D());
      const path=bands.get(key);
      path.moveTo(p.x,p.y); path.lineTo(q.x,q.y);
    }
    ctx.lineCap=ctx.lineJoin='round';
    for (const [radius,opacity] of [[2.7,.12],[1.7,.20],[1,.60]]) {
      ctx.lineWidth=width*radius;
      ctx.globalAlpha=opacity;
      for (const [stroke,path] of bands) {
        ctx.strokeStyle=stroke;
        ctx.stroke(path);
      }
    }
    clock.textContent=bands.size?String(hour).padStart(2,'0')+':00 · Simülasyon':'Kapsama alanı dışında';
  }
  function show() {
    toggle.setAttribute('aria-pressed',String(enabled));
    canvas.hidden=legend.hidden=!enabled;
    draw();
  }
  toggle.onclick=()=>{ enabled=!enabled; show(); };
  map.on('moveend resize zoomend',draw);
  show();
}
