// Prácticas del Anexo I del Decreto 1424/25 y avisos al cargar. La lista y las letras salen de la hoja MODULOS;
// acá van solo los datos que usa la pantalla. Los avisos no frenan la carga ni cambian diagnóstico, práctica o letra.
// n: nombre nuevo sin tildes ni letra. v: nombre anterior. p: página del Anexo. q: cantidad de piezas [mínimo, máximo]. d: diagnósticos esperados.
// desde/hasta: edad en años cumplidos que admite (hasta no se incluye). av: aviso fijo al elegirla. ed: aviso propio de edad. ay: ayuda en la lista.
var REGLAS=[
{n:'EXTRACCION DENTARIA PIEZAS MULTIPLES (MAS DE TRES PIEZAS)',v:'EXTRACCION DENTARIA PIEZAS MULTIPLES (+3 - MOLARES)',p:28,q:[4,32],d:'K02.9 K08.3 K05.3 K04.5'},
{n:'ARREGLOS MAS DE CUATRO PIEZAS',v:'ARREGLOS MAS DE CUATRO PIEZAS QUIROFANO',p:28,q:[5,32],d:'K02.1 K02.9'},
{n:'OBTURACION DENTARIA MAS DE 4 PIEZAS',p:41,q:[5,32],d:'K02.1 K02.9'},
{n:'TRATAMIENTO A PACIENTES CON NEURODIVERGENCIAS BAJO ANESTESIA GENERAL',v:'TRATAMIENTO A PACIENTES CON NEURODIVERGENCIA BAJO ANESTESIA GENERAL',p:44},
{n:'EXTRACCION DENTARIA MULTIPLES',v:'EXTRACCION DENTARIA MULTIPLE (NO INCISIVOS)',p:40,q:[2,32],d:'K02.9 K08.3 K05.3 K04.5'},
{n:'ARREGLOS HASTA CUATRO PIEZAS',v:'ARREGLOS HASTA 4 PIEZAS',p:28,q:[1,4],d:'K02.1 K02.9'},
{n:'SECCION DE FRENILLO LINGUAL',p:27,d:'Q38.1'},
{n:'QUISTE DE MAXILAR, PIEZA DENTAL INCLUIDA',p:28,d:'K01.1 K01.0 K09.0 K04.8'},
{n:'GINGIVECTOMIA PARCIAL POR TUMORES',p:28,d:'D10.3'},
{n:'CIERRE DE FISTULA ORAL DEL SENO MAXILAR (BUCOANTRAL)',p:27},
{n:'FIJACION INTERDENTARIA',p:25,d:'S03.2 S02.5'},
{n:'HERIDAS COMPLEJAS DE LABIO',v:'HERIDA COMPLEJA DE LABIOS',p:41,d:'S01.5'},
{n:'DRENAJE DE ABSCESOS',p:44,d:'K04.7 K04.6 K12.2',av:'Requiere absceso y drenaje realizado, descriptos en la historia clínica.'},
{n:'TERCEROS MOLARES RETENIDOS CON RETENCION DE MUCOSA',p:44,d:'K01.1 K01.0'},
{n:'TERCEROS MOLARES RETENIDOS CON RETENCION OSEA',v:'TERCEROS MOLARES RETENIDOS OSEOS',p:44,d:'K01.1 K01.0'},
{n:'EXTRACCION DE CUERPO EXTRAÑO O SUTURA DE LENGUA',p:44,d:'S01.5 T18.0'},
{n:'BIOPSIA DE ENCIA',p:44,d:'D10.3'},
{n:'TRAUMATISMO DE AVULSION DENTARIA MENORES DE 6 AÑOS',v:'TRAUMATISMO DE AVULSION DENTARIA MENORES 6 AÑOS',p:44,hasta:6,d:'S03.2'},
{n:'TRAUMATISMO DE AVULSION DENTARIA MAYORES DE 6 AÑOS',v:'TRAUMATISMO DE AVULSION DENTARIA MAYORES 6 AÑOS',p:44,desde:6,d:'S03.2'},
{n:'RESOLUCION ENDODONTICA DE FRACTURAS RADICULARES',p:44,d:'S02.5',av:'Requiere fractura radicular diagnosticada y documentada.'},
{n:'TRATAMIENTO DE ENDODONCIA EN MENORES DE 12 AÑOS',p:44,hasta:12,ed:'Este ítem es solo para menores de 12 años.',d:'K04.0 K04.1 K04.4 K04.5'},
{n:'EXTRACCION DENTARIA HASTA 3 PIEZAS',p:40,q:[1,3],d:'K02.9 K08.3 K05.3 K04.5'},
{n:'EXTIRPACION DENTARIA',p:40,d:'K02.9 K08.3 K05.3 K04.5'},
{n:'INCISION Y DRENAJE DE LESION DENTARIA',p:40,d:'K04.7 K04.6 K12.2'},
{n:'FRACTURA SIMPLE',v:'FRACTURA SIMPLE DENTARIA',p:40,d:'S02.4 S02.6',av:'Se refiere a fractura de hueso, no de diente.',ay:'Es de hueso, no dentaria'},
{n:'REDUCCION INCRUENTA DE LUXACION DE MAXILAR',p:25,d:'S03.0'},
{n:'SUTURA DE ENCIA',p:28,d:'S01.5'},
{n:'BIOPSIA O SUTURA DE PALADAR',p:28,d:'D10.3 S01.5'},
{n:'INCISION Y DRENAJE DE PALADAR, ABSCESO',p:28,d:'K04.7 K04.6 K12.2'}];
// Nombre sin tildes (conserva la ñ) ni la letra final.
function normMod(t){return String(t||'').toUpperCase().replace(/\s*\([ABC]\)\s*$/,'').normalize('NFD').replace(/[\u0300-\u0302\u0304-\u036f]/g,'').normalize('NFC').trim()}
function regla(t){var n=normMod(t);return REGLAS.filter(function(r){return r.n===n||r.v===n})[0]||null}
// Edad en años cumplidos el día del tratamiento. null = no se sabe; NaN = fecha imposible.
function aniosEn(nac,dia){var a=String(nac||'').split('-'),b=String(dia||'').split('-');if(a.length!==3||b.length!==3)return null;
  var m=(b[0]-a[0])*12+(b[1]-a[1])-(+b[2]<+a[2]?1:0);return m<0?NaN:Math.floor(m/12)}
// x: {mod, anios, pz, dx}. Lo que no se sabe no avisa.
function avisosDe(x){var r=regla(x.mod),l=[],e=x.anios,n=parseInt(x.pz,10),c=String(x.dx||'').slice(0,5);
  if(e!=null&&!(e<=105))l.push('Revisá la edad o la fecha de nacimiento.');
  if(!r)return l;
  if(e!=null&&e>=0&&(e>=r.hasta||e<r.desde))l.push(r.ed||'La edad no coincide con el ítem elegido.');
  if(r.av)l.push(r.av);
  if(r.q&&n>0&&(n<r.q[0]||n>r.q[1]))l.push('La cantidad de piezas no coincide con el ítem elegido.');
  if(r.d&&/^[A-Z]\d\d\.\d$/.test(c)&&r.d.split(' ').indexOf(c)<0)l.push('Revisá diagnóstico y práctica: no parecen coincidir.');
  return l}
function pintarAvisos(id,l){g(id).innerHTML=l.map(function(t){return '<div class="msg a">'+esc(t)+'</div>'}).join('')}
// Opciones de diagnóstico: primero las sugeridas.
function opsDx(dx){function op(k){return '<option>'+k+' - '+CIE[k]+'</option>'}
  var otros=Object.keys(CIE).sort().filter(function(k){return dx.indexOf(k)<0}).map(op).join('');
  return '<option value="">Elegí el diagnóstico</option>'+(dx.length?'<optgroup label="Sugeridos para este módulo">'+dx.map(op).join('')+'</optgroup><optgroup label="Otros">'+otros+'</optgroup>':otros)+'<option value="Otro">Otro (escribirlo)</option>'}

// ------------------------------ pantalla de carga: diagnóstico y piezas (quedan solo en este equipo, para el parte)
function clavePre(id){return 'mq_pre_'+S.me+'_'+id}
function leerPre(id){try{return JSON.parse(ls(clavePre(id))||'null')||{}}catch(e){return {}}}
function guardarPre(id){var o={dx:g('fDx').value,pz:g('fPz').value};ls(clavePre(id),o.dx||o.pz?JSON.stringify(o):null)}
function ponerPre(o){g('fDx').value=o.dx||'';if(g('fDx').selectedIndex<0)g('fDx').value='';g('fPz').value=o.pz||'';avisosCarga()}
function cambioPract(){var r=regla(g('fMod').value),v=g('fDx').value;g('fDx').innerHTML=opsDx(r&&r.d?r.d.split(' '):[]);g('fDx').value=v;
  var q=!!(r&&r.q);g('fPzB').classList.toggle('oculto',!q);if(!q)g('fPz').value='';avisosCarga()}
function avisosCarga(){var h=S.hc||{};pintarAvisos('fAv',avisosDe({mod:g('fMod').value,anios:aniosEn(h.nac,h.fecha),pz:g('fPz').value,dx:g('fDx').value}))}
