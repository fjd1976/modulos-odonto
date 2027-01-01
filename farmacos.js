// Panel de fármacos: se abre deslizando el dedo hacia la izquierda, o con la pestaña del borde derecho.
// Los datos NO están acá ni en el repositorio: los da el servidor (datosFarmacos) y queda una copia en el celular.
// Al abrir el panel se fija si hay datos más nuevos, así un cambio en los fármacos llega sin reinstalar ni publicar la app.
// No lee ni guarda nada del paciente: las condiciones elegidas viven solo en la pantalla.
(function(){
'use strict';
var CLAVE='mq_farmacos',CADA=5*60000,ANCHO='(min-width:900px)';
var css='body,body *{touch-action:pan-y pinch-zoom}.vistaP,.vistaP *{touch-action:auto}'+
'#farAb{position:fixed;right:0;top:44%;z-index:6;width:26px;height:108px;padding:0;border:0;border-radius:10px 0 0 10px;background:var(--az);color:#fff;font:14px Arial,Helvetica,sans-serif;display:grid;place-items:center;box-shadow:-2px 2px 8px rgba(0,0,0,.25);cursor:pointer}'+
'#farAb::before{content:"";position:absolute;inset:0 0 0 -14px}#farAb span{writing-mode:vertical-rl;transform:rotate(180deg)}.fab #farAb{display:none}'+
'#farV{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:15;opacity:0;pointer-events:none;transition:opacity .22s;touch-action:none}'+
'#far{position:fixed;top:0;right:0;bottom:0;width:92%;max-width:440px;z-index:16;background:#fff;display:flex;flex-direction:column;transform:translateX(100%);visibility:hidden;transition:transform .22s,visibility .22s;font-size:15px;line-height:1.4;padding-top:env(safe-area-inset-top)}'+
'.fab #far{transform:none;visibility:visible;box-shadow:-6px 0 24px rgba(0,0,0,.25)}.fab #farV{opacity:1;pointer-events:auto}'+
'.farr #far{visibility:visible}.farr #far,.farr #farV{transition:none}'+
'@media(prefers-reduced-motion:reduce){#far,#farV{transition:none}}'+
'@media '+ANCHO+'{#farV{display:none}#far,.fab #far{width:420px;box-shadow:none;border-left:1px solid #dfe3ea}#vMain.fab{padding-right:420px}}'+
'#far button,#far summary{cursor:pointer;color:inherit;font-family:inherit}#far button:focus-visible,#far summary:focus-visible,#farAb:focus-visible{outline:3px solid #60a5fa;outline-offset:1px}'+
'#far svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}'+
'#far .fh{display:flex;align-items:center;justify-content:space-between;padding:6px 14px;border-bottom:1px solid #dfe3ea;color:var(--az)}#far h2{margin:0;font-size:18px}'+
'#farX{border:0;background:none;width:44px;height:44px;margin-right:-10px}'+
'#farC{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px}'+
'#far .fp{margin:0;padding:9px 14px calc(9px + env(safe-area-inset-bottom));border-top:1px solid #dfe3ea;font-size:13px;color:#374151;background:#fff8e1}#far .fp span{display:block}'+
'#far .fm{display:flex;border:1px solid var(--az);border-radius:8px;overflow:hidden}#far .fm button{flex:1;border:0;background:#fff;color:var(--az);min-height:44px;font-size:15px}#far .fm [aria-pressed=true]{background:var(--az);color:#fff}'+
'#far .fs{width:100%;display:flex;align-items:center;gap:10px;text-align:left;background:var(--az2);border:1px solid #c5d0e4;border-radius:8px;padding:10px 12px;margin-top:12px}#far .fs span{flex:1;min-width:0}#far .fs small{display:block;color:#4b5563;font-size:13px}#far .fs b{font-size:16px;overflow-wrap:anywhere}'+
'#far .fo{display:flex;flex-wrap:wrap;gap:6px;padding-top:10px}#far .fo button{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:8px 11px;min-height:44px;font-size:14px;text-align:left}#far .fo [aria-pressed=true]{background:var(--az);color:#fff;border-color:var(--az)}'+
'#far .fq{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px;border-bottom:1px solid #dfe3ea}#far .fq button{border:0;background:none;display:grid;justify-items:center;gap:3px;padding:8px 0;font-size:13px;color:#5b6470;border-bottom:3px solid transparent}#far .fq [aria-pressed=true]{color:var(--az);border-color:var(--az);font-weight:bold}'+
'#far .fa{background:#fef3c7;color:#6b4600;border-radius:8px;padding:9px 11px;margin:12px 0 0;font-size:14px}'+
'#far section{margin-top:18px}#far h3{display:flex;align-items:center;gap:7px;font-size:15px;margin:0;color:var(--c,var(--az))}'+
'#far .e-si{--c:#15803d}#far .e-cuidado{--c:#8a5a00}#far .e-no{--c:#b91c1c}#far .e-nada{--c:#5b6470}'+
'#far details{border-bottom:1px solid #dfe3ea}#far summary{list-style:none;padding:11px 0;display:grid;gap:2px}#far summary::-webkit-details-marker{display:none}#far summary b{font-size:16px}'+
'#far .por{color:var(--c);font-size:14px}#far .mas{margin:0 0 10px;color:#5b6470;font-size:13px}#far .nota{margin:4px 0 0;color:#5b6470;font-size:13px}';

var I={si:'<path d="M4 12.5l5 5L20 6.5"/>',cuidado:'<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.1"/>',no:'<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',nada:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12h7"/>',
  dolor:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',infeccion:'<rect x="3" y="8.5" width="18" height="7" rx="3.5"/><path d="M12 8.5v7"/>',profilaxis:'<path d="M12 3l7.5 3v5.5c0 4.5-3 7.8-7.5 9.5-4.5-1.7-7.5-5-7.5-9.5V6z"/>',
  anestesia:'<path d="M18 3l3 3M19.5 4.5L16 8M9 8l7 7M14 6l4 4-8.5 8.5H5.5v-4zM5.5 18.5L3 21"/>',flecha:'<path d="M6 9.5l6 6 6-6"/>',cerrar:'<path d="M6 6l12 12M18 6L6 18"/>'};
var G=[['dolor','Dolor'],['infeccion','Infección'],['profilaxis','Profilaxis'],['anestesia','Anestesia']];
var T={si:'Podés dar',cuidado:'Con cuidado',no:'No dar',nada:'Sin dato'};
var DED='Es una deducción: la fuente no lo dice con esas palabras.';
var D=null,ver_='',pedido=0,pidiendo=false,aviso='';
var modo='paciente',cond=['sano'],grupo='dolor',farmaco='',abierto=false;

function ico(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[n]+'</svg>'}
function C(id){return D.condiciones.filter(function(c){return c.id===id})[0]}
function min(t){return t.replace(/^[A-ZÁÉÍÓÚÑ](?=[a-záéíóúñ ])/,function(x){return x.toLowerCase()})}

// ---------------- datos
// Solo se acepta un archivo completo y coherente; si no, se sigue con la copia anterior.
function sirve(d){try{var ids={};
  d.farmacos.forEach(function(f){if(!f.id||!f.n||!f.d||!G.some(function(x){return x[0]===f.g})||!Array.isArray(f.f))throw 0;ids[f.id]=1});
  if(!d.farmacos.length||!d.profilaxis||!d.condiciones.some(function(c){return c.id==='sano'}))return false;
  d.condiciones.forEach(function(c){if(!c.id||!c.n)throw 0;Object.keys(c.r).forEach(function(k){if(!ids[k]||!c.r[k].t||['si','cuidado','no'].indexOf(c.r[k].e)<0)throw 0})});
  return true}catch(e){return false}}
function poner(d,v){D=d;ver_=v;cond=cond.filter(C);if(!cond.length)cond=['sano'];
  if(!d.farmacos.some(function(f){return f.id===farmaco}))farmaco=d.farmacos[0].id}
function pedir(){if(pidiendo||!S.tok||(D&&!aviso&&Date.now()-pedido<CADA))return;pidiendo=true;
  function fin(a){pidiendo=false;aviso=a;pintar()}
  google.script.run.withSuccessHandler(function(r){pedido=Date.now();
    if(!r||!r.datos)return fin(D&&r&&r.v===ver_?'':'No se pudo revisar si hay cambios.');
    if(!sirve(r.datos))return fin('Llegaron datos con un error y no se usaron.');
    poner(r.datos,r.v);ls(CLAVE,JSON.stringify({v:r.v,datos:r.datos}));fin('')})
  .withFailureHandler(function(){fin('No se pudo revisar si hay cambios.')}).datosFarmacos(S.tok,ver_)}

// ---------------- qué se puede dar
// Manda la regla más estricta. Si una condición permite y otra no dice nada, baja a "con cuidado".
function veredicto(f,cs){
  if(cs[0].id==='sano'&&!cs[0].r[f.id])return {e:'si',l:f.x?[{t:f.x}]:[]};
  var hay=cs.filter(function(c){return c.r[f.id]}),fal=cs.filter(function(c){return !c.r[f.id]});
  if(!hay.length)return {e:'nada',l:[]};
  var peor=['no','cuidado','si'].filter(function(e){return hay.some(function(c){return c.r[f.id].e===e})})[0];
  var l=hay.filter(function(c){return peor==='si'||c.r[f.id].e!=='si'}).map(function(c){var r=c.r[f.id];return {t:r.t,f:r.f,ded:r.ded,c:cs.length>1?c.n:''}});
  if(peor!=='no')fal.forEach(function(c){l.push({t:'sin dato.',c:c.n})});
  return {e:peor==='si'&&fal.length?'cuidado':peor,l:l}}
function renglon(t,d,l,mas){return '<details><summary><b>'+esc(t)+'</b>'+(d?'<span>'+esc(d)+'</span>':'')+
  l.map(function(x){return '<span class="por">'+esc(x.c?x.c+': '+min(x.t):x.t)+'</span>'}).join('')+'</summary>'+
  mas.filter(Boolean).map(function(x){return '<p class="mas">'+esc(x)+'</p>'}).join('')+'</details>'}
function fuentes(l,b){var s=l.map(function(x){return x.f}).concat(b).filter(function(x,i,a){return x&&a.indexOf(x)===i});return s.length?'Fuente: '+s.join(' · '):''}
function bloques(orden,r){return orden.map(function(e){return r[e].length?'<section class="e-'+e+'"><h3>'+ico(e)+T[e]+'</h3>'+(e==='nada'?'<p class="nota">No quiere decir que se pueda: falta el dato.</p>':'')+r[e].join('')+'</section>':''}).join('')}
function op(k,id,on,n){return '<button type="button" data-'+k+'="'+esc(id)+'" aria-pressed="'+on+'">'+esc(n)+'</button>'}
function sel(s,b){return '<button type="button" class="fs" data-lista="1" aria-expanded="'+abierto+'"><span><small>'+esc(s)+'</small><b>'+esc(b)+'</b></span>'+ico('flecha')+'</button>'}
function av(t){return '<p class="fa">'+esc(t)+'</p>'}
function porPaciente(){var r={si:[],cuidado:[],no:[],nada:[]},cs=cond.map(C),nino=cond.indexOf('nino')>=0,sano=cond[0]==='sano';
  D.farmacos.filter(function(f){return f.g===grupo}).forEach(function(f){var v=veredicto(f,cs),dar=v.e==='si'||v.e==='cuidado',d=dar&&!nino?f.d:''; // en niños nunca se muestra la dosis de adulto
    r[v.e].push(renglon(f.n,d,v.l,[d&&!sano?f.x:'',d&&!sano?'Arriba va la dosis de adulto sano; lo de color manda para este paciente.':'',dar&&nino?'Dosis de adulto oculta: en niños se calcula por peso.':'',v.l.some(function(x){return x.ded})?DED:'',fuentes(v.l,d?f.f:[])]))});
  return sel('Paciente',cs.map(function(c){return c.n}).join(' + '))+
    (abierto?'<div class="fo">'+D.condiciones.map(function(c){return op('cond',c.id,cond.indexOf(c.id)>=0,c.n)}).join('')+'</div>':'')+
    '<div class="fq">'+G.map(function(x){return '<button type="button" data-grupo="'+x[0]+'" aria-pressed="'+(x[0]===grupo)+'">'+ico(x[0])+x[1]+'</button>'}).join('')+'</div>'+
    (grupo==='profilaxis'?av(D.profilaxis):'')+cs.filter(function(c){return c.aviso}).map(function(c){return av(c.aviso)}).join('')+bloques(['si','cuidado','no','nada'],r)}
function porFarmaco(){var r={si:[],cuidado:[],no:[],nada:[]},f=D.farmacos.filter(function(x){return x.id===farmaco})[0];
  D.condiciones.filter(function(c){return c.id!=='sano'}).forEach(function(c){var l=c.r[f.id];r[l?l.e:'nada'].push(renglon(c.n,'',l?[l]:[],[l&&l.ded?DED:'',l?fuentes([l],[]):c.aviso]))});
  return sel(G.filter(function(x){return x[0]===f.g})[0][1]+' · adulto sano: '+f.d,f.n)+
    (abierto?G.map(function(x){return '<section><h3>'+x[1]+'</h3><div class="fo">'+D.farmacos.filter(function(y){return y.g===x[0]}).map(function(y){return op('farmaco',y.id,y.id===farmaco,y.n+(x[0]==='profilaxis'?' (profilaxis)':''))}).join('')+'</div></section>'}).join(''):'')+
    (f.x?av(f.x):'')+bloques(['no','cuidado','si','nada'],r)}
function pintar(){var h;
  if(D)h='<div class="fm" role="group" aria-label="Buscar por">'+op('modo','paciente',modo==='paciente','Por paciente')+op('modo','farmaco',modo==='farmaco','Por fármaco')+'</div>'+(modo==='paciente'?porPaciente():porFarmaco());
  else h=pidiendo?'<p class="nota">Buscando los datos...</p>':'<p class="fa">No se pudieron traer los datos de fármacos.</p><button type="button" class="b" data-otra="1" style="color:#fff">Probar de nuevo</button>';
  g('farC').innerHTML=h;
  var f=new Date(+ver_);g('farP').textContent=D?'Datos del '+('0'+f.getDate()).slice(-2)+'/'+('0'+(f.getMonth()+1)).slice(-2)+'/'+f.getFullYear()+'.'+(aviso?' '+aviso:''):''}

// ---------------- abrir y cerrar
var P,V,M,ancha=window.matchMedia(ANCHO),hist=false;
function estaAb(){return M.classList.contains('fab')}
function visual(b){M.classList.toggle('fab',b);P.inert=!b;g('farAb').setAttribute('aria-expanded',b)}
function abrir(){if(estaAb())return;visual(true);pedir();pintar();
  // En el celular, "Atrás" cierra el panel en vez de salir de la app.
  if(!ancha.matches&&!hist){history.pushState({far:1},'');hist=true}}
function cerrar(){if(!estaAb())return;visual(false);if(hist){hist=false;history.back()}}
window.addEventListener('popstate',function(){if(hist){hist=false;visual(false)}});

// El panel sigue al dedo. Lo que empieza a 20 px o menos del borde se deja para el gesto "Atrás" del celular.
var t=null,freno=0;
function corre(el){for(;el&&el!==document.body;el=el.parentElement)if(el.scrollWidth>el.clientWidth+1&&/auto|scroll/.test(getComputedStyle(el).overflowX))return true;return false}
function tapado(){return ['hoja','modal','cargando'].some(function(i){var d=g(i).style.display;return d&&d!=='none'})}
function bajo(e){t=null;if(!e.isPrimary||e.pointerType==='mouse'||ancha.matches||M.classList.contains('oculto')||tapado())return;
  if(e.clientX<20||e.clientX>window.innerWidth-20||(window.visualViewport&&visualViewport.scale>1.05))return;
  if(e.target===document.activeElement&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return; // está moviendo el cursor del texto
  if(corre(e.target))return;
  t={x:e.clientX,y:e.clientY,ab:estaAb(),w:P.offsetWidth,on:false,t:e.timeStamp,dx:0}}
function mueve(e){if(!t||!e.isPrimary)return;var dx=e.clientX-t.x,dy=e.clientY-t.y;
  if(!t.on){if(Math.abs(dx)+Math.abs(dy)<12)return;if(Math.abs(dx)<1.5*Math.abs(dy)||(t.ab?dx<0:dx>0)){t=null;return}
    t.on=true;M.classList.add('farr');if(!t.ab)pintar()}
  t.dx=dx;var q=Math.min(1,Math.max(0,(t.ab?1:0)-dx/t.w));P.style.transform='translateX('+(1-q)*100+'%)';V.style.opacity=q}
function suelta(e){if(!t)return;var s=t;t=null;if(!s.on)return;M.classList.remove('farr');P.style.transform=V.style.opacity='';freno=e.timeStamp;
  var ida=s.ab?s.dx:-s.dx,vel=ida/Math.max(1,e.timeStamp-s.t);
  if(e.type==='pointerup'&&(ida>s.w*.3||(ida>40&&vel>.4)))s.ab?cerrar():abrir()}

// ---------------- arranque
document.addEventListener('DOMContentLoaded',function(){
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);M=g('vMain');
  M.insertAdjacentHTML('beforeend','<button type="button" id="farAb" aria-expanded="false" aria-controls="far"><span>Fármacos</span></button><div id="farV"></div>'+
    '<aside id="far" aria-label="Fármacos"><div class="fh"><h2>Fármacos</h2><button type="button" id="farX" aria-label="Cerrar el panel">'+ico('cerrar')+'</button></div><div id="farC"></div>'+
    '<div class="fp">Hecha por una IA con material de estudio. Falta la revisión de un profesional: verificá antes de indicar.<span id="farP"></span></div></aside>');
  P=g('far');V=g('farV');P.inert=true;
  try{var c=JSON.parse(ls(CLAVE)||'null');if(c&&sirve(c.datos))poner(c.datos,c.v)}catch(e){}
  g('farAb').onclick=function(){abrir();g('farX').focus()};g('farX').onclick=cerrar;V.onclick=cerrar;
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!tapado())cerrar()});
  document.addEventListener('pointerdown',bajo);document.addEventListener('pointermove',mueve);document.addEventListener('pointerup',suelta);document.addEventListener('pointercancel',suelta);
  // Un deslizamiento que termina sobre un botón no cuenta como toque.
  document.addEventListener('click',function(e){if(freno&&e.timeStamp-freno<80){e.stopPropagation();e.preventDefault()}freno=0},true);
  g('farC').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,arriba=false;
    if(d.otra){pedir()}else if(d.modo){modo=d.modo;abierto=false;arriba=true}else if(d.lista)abierto=!abierto;else if(d.grupo)grupo=d.grupo;
    else if(d.farmaco){farmaco=d.farmaco;abierto=false;arriba=true}
    else if(d.cond){if(d.cond==='sano')cond=['sano'];else{var i=cond.indexOf(d.cond);if(i>=0)cond.splice(i,1);else cond=cond.filter(function(x){return x!=='sano'}).concat(d.cond);if(!cond.length)cond=['sano']}}
    pintar();if(arriba)g('farC').scrollTop=0});
});
})();
